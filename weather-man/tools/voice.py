"""Weather Man (2026-12-22): copied from haunted-housewares/tools/voice.py, v2 recipe (Praat gender 1.10, atempo 1.25, gaps 0.13)."""
"""Search History (2026-12-19): copied from nightshift/tools/voice.py. Night Shift (2026-12-18): copied from tuesday/tools/voice.py (same Alex trick: asetrate pitch to Snowmen F0, speed 1.25, non-stop gaps).
"""
"""Glass Town (2026-12-13), copied from Snowmen; copy of houses/tools/voice.py: Lights Out voice trick (asetrate pitch, tempo 1.25), non-stop pauses (GAP)."""
"""Walking Houses: raw narration -> voice_full_v2.wav (v2, 2026-12-10: tempo 1.25 with ffmpeg atempo only, NO pitch shift: the v1 pitch
shift (rubberband pitch 1.15 + formants) made the voice sound doubled / chorused - the user heard it)
-> voice_v2.wav: NON-STOP (user): every pause between words longer than GAP is cut down to GAP. Writes houses/words.json
([[word, t0, t1, line]] in voice_v1 seconds) and prints the result."""
import json, os, re, subprocess, wave, numpy as np
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/weather'
TEMPO, PITCH, GAP, TAIL = 1.25, 1.15, 0.13, float(os.environ.get('TAIL', 1.6))   # v2 ending: 5.4 s after the last word (the sky breaks)
# v3 (2026-12-10, user: "like the voice of the first video"): the Lights Out voice = voice_roblox.sh trick: asetrate pitch 1.36 (a clean
# resample, no chorus - unlike the v1 rubberband shift), then atempo so the final speed stays exactly 1.25 -> every word time is the same as v2.
# Pitch 1.12, not 1.36: measured median F0 Lights Out 173.9 Hz; this narrator 155.3 Hz -> x1.12 = 174 Hz (x1.36 gave 207.8 Hz, too high)
PV = 1.19   # v1 Glass Town narrator (ElevenLabs Jarnathan, eleven v4): whole-file median F0 146 Hz -> x1.19 = 174 Hz (Snowmen voice_v1 173 Hz, Lights Out 173.9)
# v2 (2026-12-13, user: "change the voice use this alex"): ElevenLabs Alex (eleven v4), median F0 155.3 Hz -> x1.12 = 173.9 Hz (= Snowmen 173.9 Hz)
PV = 1.12 if (len(__import__('sys').argv) > 1 and __import__('sys').argv[1] == 'v2') else PV
# Paper Town (2026-12-15, user: "the voice pitch its same to the snowman"): this Alex take (Upbeat, eleven v4) is 180.3 Hz raw; Snowmen voice_v1 = 178.3 Hz
# (same f0.py measure) -> x0.989. Speed stays 1.25 (atempo = TEMPO / PV), so every word time is unchanged.
# The Rectangle (2026-12-15): this Alex take is 157.3 Hz raw -> target Snowmen 178.3 Hz
PV = float(__import__('os').environ.get('PV', 0.925))   # Haunted Housewares (2026-12-20): this Alex take 189.3 Hz raw; x0.942 measured 181.6 Hz -> x0.925 for Snowmen 178.3 Hz   # Search History (2026-12-19): this Alex take 158.9 Hz raw -> Snowmen 178.3 Hz
PV_NIGHTSHIFT = 1.008   # Night Shift (2026-12-18): this Alex take 172.1 Hz raw -> Snowmen 178.3 Hz
PV_TUESDAY = 0.964   # Tuesday (2026-12-15): this Alex take 184.9 Hz raw -> Snowmen 178.3 Hz   # 0.989 measured 183.6 Hz after processing -> 0.960
import sys
V = sys.argv[1] if len(sys.argv) > 1 else 'v1'
# v2 (2026-12-20, user: "the voice is now different"): asetrate x0.925 dropped pitch AND formants together - measured (Praat median / log-LTAS
# formant match against Snowmen voice_v1): v1 148.8 Hz with formants 20% too low (Search History 158.6 Hz, 4%). v2 = Praat "Change gender"
# (tools/gender.py, PSOLA, no chorus): formant shift x1.10, pitch median 157 -> 158.3 Hz, formants within 2.3% of Snowmen; then only atempo 1.25.
SRC = f'{PUB}/narrator_praat.wav' if V == 'v2' else f'{PUB}/narrator_raw.mp3'
AF = f'aresample=48000,atempo={TEMPO}' if V in ('v2', 'plain') else f'aresample=48000,asetrate={48000 * PV:.0f},aresample=48000,atempo={TEMPO / PV:.6f}'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-af', AF, '-ac', '1', '-ar', '48000', f'{PUB}/voice_full_{V}.wav'], check=True)
w = wave.open(f'{PUB}/voice_full_{V}.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32); w.close()
al = [(re.sub(r'\(\d\)', '', a), b / TEMPO, c / TEMPO) for a, b, c in json.load(open(f'{ROOT}/weather-man/voice_align_raw.json')) if not a.startswith('<') and a != '[NOISE]']
lines = [l.strip() for l in open(f'{ROOT}/weather-man/SCRIPT_align.txt').read().splitlines() if l.strip()]
toks = []
for n, l in enumerate(lines, 1):
    for t in l.split():
        m = len(re.findall(r"[A-Za-z']+", t))
        if m: toks.append((t, m, n))
assert sum(m for _, m, _ in toks) == len(al), (sum(m for _, m, _ in toks), len(al))
# keep [start of speech .. end of speech] of every word; squeeze the silence between words to GAP (10 ms fades at each cut)
segs, i, words = [], 0, []
for t, m, n in toks: words.append([t, al[i][1], al[i + m - 1][2], n]); i += m
words[0][1] = 0.07   # Weather Man: the aligner put "Ah..." at 0.31 s raw, but the sneeze starts at 0.09 s raw (energy) - keep the whole "Ah..."
out, cur, prevEnd = [], 0.0, None
F = int(0.01 * sr); fade = np.linspace(0, 1, F, dtype=np.float32)
def piece(a, b):
    s = x[int(a * sr):int(b * sr)].copy()
    if len(s) > 2 * F: s[:F] *= fade; s[-F:] *= fade[::-1]
    return s
# group words into runs whose inner gaps are <= GAP (kept as is); between runs the gap becomes GAP
# Tuesday: non-stop, small comic beats kept: before "Wednesday." and before "Click."
runs, r0 = [], 0
for k in range(1, len(words) + 1):
    if k == len(words) or words[k][1] - words[k - 1][2] > GAP: runs.append((r0, k)); r0 = k
def at(word, nth=1):
    c = 0
    for q, w_ in enumerate(words):
        if w_[0].lower().strip('.,!?"…') == word: c += 1
        if c == nth: return q
def idx(word, nth=1):
    c = 0
    for q, w_ in enumerate(words):
        if w_[0].lower().strip('.,!?"\u2026') == word.lower(): c += 1
        if c == nth: return q
    raise KeyError(word)
# Night Shift: non-stop, a few small comic / dramatic beats kept (seconds of silence before that word)
def seq(*ws):   # index of the first word of the phrase ws
    W = [w_[0].lower().strip('.,!?"\u2026') for w_ in words]; ws = [w.lower() for w in ws]
    for q in range(len(W) - len(ws) + 1):
        if W[q:q + len(ws)] == ws: return q
    raise KeyError(ws)
def line0(n): return next(q for q, w_ in enumerate(words) if w_[3] == n)   # first word of script line n
EXTRA = {seq('it', 'was', 'brittany'): 0.45,     # Weather Man (2026-12-22): small comic / dramatic beats only (non-stop)
         seq('lightning', 'hit'): 0.35,           # [BOOM]
         seq('happy', 'anniversary'): 0.3,
         seq('oh', 'and', 'me'): 0.4,
         seq('so', 'hi', 'dad'): 0.15}
for k, v in EXTRA.items(): print('pause', round(v, 2), 'before', words[k][0], '(line', words[k][3], ')')
# v3 (2026-12-23, user: "the voice its not clearly hear the word like 'the weather'"): the aligner's word edges were sometimes early/late, so a cut
# between runs threw away real speech (9 cuts, e.g. 0.28 s of "the weatherman", 0.21 s of "TSUNAMI / In", 0.77 s round "lightning").
# Now every run's edges come from the SOUND: extend each run outward while the 10 ms energy is above SIL (noise floor ~17, speech median ~1260),
# stopping only after 60 ms of real silence. Only true silence is ever removed; runs whose real silence is <= GAP stay joined as recorded.
SIL, QUIET = 90.0, 6
hop = sr // 100; E = np.sqrt(np.mean(x[:len(x) // hop * hop].reshape(-1, hop) ** 2, 1))
def speech_end(t, lim):    # last loud frame at/after t (before lim)
    i, q, last = int(t * 100), 0, int(t * 100)
    while i < min(len(E), int(lim * 100)):
        if E[i] >= SIL: last, q = i, 0
        else:
            q += 1
            if q >= QUIET: break
        i += 1
    return (last + 1) / 100
def speech_start(t, lim):  # first loud frame at/before t (after lim)
    i, q, first = int(t * 100), 0, int(t * 100)
    while i > max(0, int(lim * 100)):
        if E[i] >= SIL: first, q = i, 0
        else:
            q += 1
            if q >= QUIET: break
        i -= 1
    return first / 100
edges = []
for j, (a, b) in enumerate(runs):
    lo = words[runs[j - 1][1] - 1][2] if j else 0.0; hi = words[runs[j + 1][0]][1] if j + 1 < len(runs) else len(x) / sr
    s0 = max(lo, speech_start(words[a][1], lo) - 0.03); s1 = min(hi, max(words[b - 1][2], speech_end(words[b - 1][2], hi)) + 0.04)
    edges.append([s0, s1])
for j in range(1, len(edges)):   # never overlap
    if edges[j][0] < edges[j - 1][1]: m = (edges[j][0] + edges[j - 1][1]) / 2; edges[j - 1][1] = m; edges[j][0] = m
# merge runs whose real silence is short (keep the audio exactly as recorded), unless a comic beat is wanted there
blocks = []
for j, (a, b) in enumerate(runs):
    if blocks and runs[j][0] not in EXTRA and edges[j][0] - blocks[-1][3] <= GAP: blocks[-1][1] = b; blocks[-1][3] = edges[j][1]
    else: blocks.append([a, b, edges[j][0], edges[j][1]])
newW = []
for j, (a, b, s0, s1) in enumerate(blocks):
    if j: g = EXTRA.get(a, GAP); out.append(np.zeros(int(g * sr), np.float32)); cur += g
    off = cur - s0
    for q in range(a, b): newW.append([words[q][0], round(words[q][1] + off, 3), round(words[q][2] + off, 3), words[q][3]])
    seg = piece(s0, s1); out.append(seg); cur += len(seg) / sr
print('blocks', len(blocks))
y = np.concatenate(out + [np.zeros(int(TAIL * sr), np.float32)])
OUTV = os.environ.get('OUTV', V)
o = wave.open(f'{PUB}/voice_{OUTV}.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); o.close()
END = round(len(y) / sr, 3)
json.dump({'words': newW, 'end': END}, open(f'{ROOT}/weather-man/words.json', 'w'))
gaps = [newW[k][1] - newW[k - 1][2] for k in range(1, len(newW))]
print('runs', len(runs), 'END', END, 'speech end', newW[-1][2], 'words/s', round(len(newW) / newW[-1][2], 2), 'max gap', round(max(gaps), 3))
last = 0
for w_ in newW:
    if w_[3] != last: print(); print('%2d %6.2f' % (w_[3], w_[1]), end=' '); last = w_[3]
    print('%s@%.2f' % (w_[0], w_[1]), end=' ')
print()
