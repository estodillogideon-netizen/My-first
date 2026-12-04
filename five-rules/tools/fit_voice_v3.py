#!/usr/bin/env python3
"""5 Rules v3 (2026-12-04): the NEW narration (SCRIPT_v2_narration.txt = the old script + 10 lines in the silent parts) on the
OLD (v1) picture. Real time = the new voice; staging time = v1. Anchors pin every old phrase (start + end) to where the new voice
says it, so each new line plays over the v1 gap it was written for (the staging there runs a little slower). Every shot cut gets
its own anchor on a whole real frame, so camera + staging switch on the same frame.
in : five-rules/voice_align_raw_v3.json (pocketsphinx on the raw mp3), public/five_rules/voice_full_v3.wav (voice_roblox.sh),
     five-rules/tools/timeline_v1.ts (v1 staging: WORDS, SHOT_START, SHOT_REAL)
out: public/five_rules/voice_v3.wav, src/videos/06_five_rules/timeline.ts (v3), src/videos/06_five_rules/cuts_v3.json (score.py)"""
import json, os, re, difflib, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); CODE = os.path.join(ROOT, 'code')
STORY = os.path.join(CODE, 'src/videos/06_five_rules'); SPEED = 1.25; TAIL = 1.25   # seconds after the last word (door + fade)
V1 = open(os.path.join(HERE, 'timeline_v1.ts')).read()
blk = lambda name: json.loads(re.search(name + r'[^=]*= (\{.*?\}|\[.*?\]);\n', V1).group(1))
OLDW, START, REAL1 = blk('export const WORDS'), blk('SHOT_START'), blk('SHOT_REAL'); OLD_TOTAL = int(re.search(r'OLD_TOTAL = (\d+)', V1).group(1))
OLD_END = OLD_TOTAL / 30
norm = lambda w: re.sub(r"[^a-z']", '', w.lower())
new = [(re.sub(r'\(\d\)', '', w), a / SPEED, b / SPEED) for w, a, b in json.load(open(os.path.join(ROOT, 'five-rules/voice_align_raw_v3.json'))) if not w.startswith('<') and w != '[NOISE]']
old_tok = []   # one entry per alphabetic word of the old script (v1 WORDS hold punctuation-joined tokens like "town,")
for w, a, b in OLDW:
    parts = re.findall(r"[A-Za-z']+", w)
    for j, p in enumerate(parts): old_tok.append((norm(p), a, b, j == len(parts) - 1 and bool(re.search(r'[.,!?…]|\.\.\.', w))))
sm = difflib.SequenceMatcher(a=[t[0] for t in old_tok], b=[norm(w) for w, _, _ in new], autojunk=False)
pair = {}
for blk_ in sm.get_matching_blocks():
    for k in range(blk_.size): pair[blk_.a + k] = blk_.b + k
print(f'{len(pair)}/{len(old_tok)} old words found in the new voice')
# phrase anchors: one in the MIDDLE of every pause between two old phrases (old pause middle <-> new pause middle; a new line
# that sits in that pause is inside the new span). Smooth: the staging speed only changes between phrases.
ph, cur = [], None   # old phrases: (old start, old end, new start, new end)
for i, (w, a, b, punct) in enumerate(old_tok):
    if i not in pair: continue
    n = new[pair[i]]
    if cur is None: cur = [a, b, n[1], n[2]]
    cur[1], cur[3] = b, n[2]
    if punct: ph.append(tuple(cur)); cur = None
if cur: ph.append(tuple(cur))
anc = [(0.0, 0.0)] + [((ph[i][3] + ph[i + 1][2]) / 2, (ph[i][1] + ph[i + 1][0]) / 2) for i in range(len(ph) - 1)]
anc.append((ph[-1][3], ph[-1][1]))   # the old last word ('break?') ends where the new one does: Leo's lip-sync on camera
end_new = new[-1][2] + TAIL
anc.append((end_new, OLD_END))
anc = sorted(set((round(r, 4), round(o, 4)) for r, o in anc))
clean = [anc[0]]
for r, o in anc[1:]:
    if r > clean[-1][0] + 0.02 and o > clean[-1][1] + 0.005: clean.append((r, o))
anc = clean
R_, O_ = np.array([a[0] for a in anc]), np.array([a[1] for a in anc])
rate = np.diff(O_) / np.diff(R_)
print(f'{len(anc)} anchors; staging speed min {rate.min():.2f}x  max {rate.max():.2f}x  (1.0 = v1 speed)')
for i in np.argsort(rate)[:4]: print(f'   slowest {rate[i]:.2f}x at real {R_[i]:.2f}-{R_[i+1]:.2f}')
for i in np.argsort(rate)[-3:]: print(f'   fastest {rate[i]:.2f}x at real {R_[i]:.2f}-{R_[i+1]:.2f}')
# cut anchors on whole real frames
real_of = lambda os_: float(np.interp(os_, O_, R_))
cutf = {}
for k, c in sorted(START.items(), key=lambda x: x[1]):
    cutf[k] = 0 if c == 0 else int(round(real_of(c / 30) * 30))
fr = sorted(cutf.values()); assert len(set(fr)) == len(fr), 'two cuts on one frame'
A = sorted(set([(r, o) for r, o in anc] + [(cutf[k] / 30, START[k] / 30) for k in START]))
A2 = [A[0]]
for r, o in A[1:]:   # drop phrase anchors that sit within 1.5 frames of a cut anchor (keep it monotonic)
    if r - A2[-1][0] < 0.05 and any(abs(r - cutf[k] / 30) < 1e-9 for k in START): A2[-1] = (r, o)
    elif r - A2[-1][0] >= 0.05: A2.append((r, o))
A = A2
assert all(A[i + 1][0] > A[i][0] and A[i + 1][1] > A[i][1] for i in range(len(A) - 1)), 'anchors not monotonic'
NEWF = int(np.ceil(end_new * 30)); END = NEWF / 30
lens = {k: (sorted(fr + [NEWF])[sorted(fr).index(cutf[k]) + 1] - cutf[k]) for k in START}
short = {k: n for k, n in lens.items() if n < 15}
print(f'{OLD_TOTAL} -> {NEWF} frames ({OLD_END:.2f} s -> {END:.2f} s); shots under 15 frames: {short or "none"}')
words_real = [[w, round(a, 3), round(b, 3)] for w, a, b in new]
head = V1.split('export const SHOT_REAL')[0]
head = head.replace('// 06 FIVE RULES v1', '// 06 FIVE RULES v3 (new narration with lines in the silent parts, on the v1 picture)').replace('GENERATED by five-rules/tools/make_timeline.py', 'GENERATED by five-rules/tools/fit_voice_v3.py (staging from make_timeline.py v1)')
head = re.sub(r'// \d+ shots, average [\d.]+ s\. Real time = staging time \(no warp\)\.', f'// {len(START)} shots. Real time = the v3 voice ({END:.2f} s); staging time = v1 ({OLD_END:.2f} s), warped by phrase anchors.', head)
SHOT_REAL = {k: cutf[k] / 30 for k in START}
out = head + f'''/** v1 shot starts in STAGING seconds (the set times its action in staging time) */
export const SHOT_STAGE: Record<string, number> = {json.dumps(REAL1)};
/** v3: where each shot starts in the final video (real seconds, whole frames) */
export const SHOT_REAL: Record<string, number> = {json.dumps(SHOT_REAL)};
/** the v3 voice, word by word (real seconds) */
export const WORDS_REAL: [string, number, number][] = {json.dumps(words_real)};
export const END_REAL = {END};
export const VOICE_END = {END};
/** [real s, staging s] anchors; warp is linear between them (exact at every cut) */
export const WARP: [number, number][] = {json.dumps([[r, o] for r, o in A])};
export const warp = (t: number) => {{ let i = 0; while (i + 2 < WARP.length && t >= WARP[i + 1][0]) i++; const [a0, b0] = WARP[i], [a1, b1] = WARP[i + 1]; return t === a0 ? b0 : b0 + (b1 - b0) * (t - a0) / (a1 - a0); }};
'''
open(os.path.join(STORY, 'timeline.ts'), 'w').write(out)
json.dump({'anchors': A, 'new_total': NEWF}, open(os.path.join(STORY, 'cuts_v3.json'), 'w'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(CODE, 'public/five_rules/voice_full_v3.wav'), '-af', f'apad,atrim=0:{END:.4f}', '-ac', '1', '-c:a', 'pcm_s16le', os.path.join(CODE, 'public/five_rules/voice_v3.wav')], check=True)
# where the NEW lines land in staging time (for mouths)
st = lambda t: float(np.interp(t, [a[0] for a in A], [a[1] for a in A]))
newlines = ["here's how", 'weird right', 'picky eater', "i didn't wave back", 'so i ran home', 'she just cries', 'silence', 'they walked right through me', "that's my face on the poster", 'welcome to maple hollow']
nw = [norm(w) for w, _, _ in new]
for L in newlines:
    t = [norm(x) for x in L.split()]
    for i in range(len(nw) - len(t) + 1):
        if nw[i:i + len(t)] == t: print(f'   NEW "{L}": real {new[i][1]:.2f}-{new[i + len(t) - 1][2]:.2f}  staging {st(new[i][1]):.2f}-{st(new[i + len(t) - 1][2]):.2f}'); break
print('wrote voice_v3.wav, timeline.ts v3, cuts_v3.json')
