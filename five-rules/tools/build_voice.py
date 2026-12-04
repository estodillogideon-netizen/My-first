"""5 Rules: final voice track + word timings.
in : code/public/five_rules/voice_full.wav (Roblox voice trick, speed x1.25), five-rules/voice_align_raw.json (pocketsphinx, raw-mp3 seconds)
out: code/public/five_rules/voice_v1.wav (with silent music beats), code/src/videos/06_five_rules/words.json"""
import json, re, wave, numpy as np
ROOT = '/home/user/My-first'
SCRIPT = f'{ROOT}/five-rules/SCRIPT_v1_narration.txt'
# line number -> seconds of silence after it (music beats: each rule's payoff lands, the twist breathes)
GAPS = {2: 0.8, 4: 0.5, 6: 0.8, 8: 1.0, 11: 1.2, 13: 0.8, 16: 0.6, 17: 1.0, 19: 0.4, 20: 1.6}
TAIL = 2.5
al = [(re.sub(r'\(\d\)', '', w), a / 1.25, b / 1.25) for w, a, b in json.load(open(f'{ROOT}/five-rules/voice_align_raw.json')) if not w.startswith('<') and w != '[NOISE]']
lines = [l.strip() for l in open(SCRIPT).read().splitlines() if l.strip()]
w = wave.open(f'{ROOT}/code/public/five_rules/voice_full.wav'); sr = w.getframerate(); ch = w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch)[:, 0].copy(); w.close()
i = 0; words = []; shift = 0.0; pieces = []; cur = 0
for n, l in enumerate(lines, 1):
    toks = [t for t in l.split() if re.search(r"[A-Za-z']", t)]
    seg = al[i:i + len(re.findall(r"[A-Za-z']+", l))]; i += len(seg); k = 0
    for t in toks:
        m = len(re.findall(r"[A-Za-z']+", t)); words.append([t, round(seg[k][1] + shift, 3), round(seg[k + m - 1][2] + shift, 3), n]); k += m
    if n in GAPS:
        nxt = al[i][1] if i < len(al) else seg[-1][2] + 0.3
        cut = int(sr * (seg[-1][2] + nxt) / 2)
        pieces.append(x[cur:cut]); pieces.append(np.zeros(int(sr * GAPS[n]), np.int16)); cur = cut; shift += GAPS[n]
pieces.append(x[cur:]); pieces.append(np.zeros(int(sr * TAIL), np.int16))
y = np.concatenate(pieces)
o = wave.open(f'{ROOT}/code/public/five_rules/voice_v1.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
json.dump({'words': words, 'end': round(len(y) / sr, 3), 'gaps': GAPS, 'tail': TAIL}, open(f'{ROOT}/code/src/videos/06_five_rules/words.json', 'w'))
print('voice_v1.wav', round(len(y) / sr, 2), 's;', len(words), 'words')
for n in range(1, len(lines) + 1):
    ws = [w for w in words if w[3] == n]; print(f'{n:2d} {ws[0][1]:6.2f}-{ws[-1][2]:6.2f}  {" ".join(w[0] for w in ws)}')
