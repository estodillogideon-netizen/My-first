"""Lights Out: make the final voice track + word timings.
in : public/lights_out/voice_full.wav (Roblox voice trick), lights-out/voice_align_raw.json (pocketsphinx, raw-mp3 seconds)
out: public/lights_out/voice_v1.wav (with silent music beats), src/videos/05_lights_out/words.json
The voice trick speeds up by exactly 1.25, so raw times / 1.25 = voice_full times."""
import json, re, wave, sys, numpy as np
ROOT = '/home/user/My-first'
SCRIPT = f'{ROOT}/lights-out/SCRIPT_v1_narration.txt'
GAPS = {17: 1.6, 28: 1.2, 33: 0.6}   # line number -> seconds of silence inserted after it (music beats)
TAIL = 3.0                            # music-only ending
al = [(re.sub(r'\(\d\)', '', w), a / 1.25, b / 1.25) for w, a, b in json.load(open(f'{ROOT}/lights-out/voice_align_raw.json')) if not w.startswith('<') and w != '[NOISE]']
lines = [l.strip() for l in open(SCRIPT).read().splitlines() if l.strip()]
w = wave.open(f'{ROOT}/code/public/lights_out/voice_full.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16); w.close()
i = 0; words = []; shift = 0.0; pieces = []; cur = 0
for n, l in enumerate(lines, 1):
    toks = l.replace('8:59', '8:59').split()
    norm = [t for t in re.findall(r"[A-Za-z']+", l.replace('8:59', 'eight fifty nine'))]
    seg = al[i:i + len(norm)]; i += len(norm)
    # display words = the script tokens; spread the aligned times over them (8:59 = 3 spoken words)
    if len(toks) == len(norm): times = [(s[1], s[2]) for s in seg]
    else:
        times = []; k = 0
        for t in toks:
            m = len(re.findall(r"[A-Za-z']+", t.replace('8:59', 'eight fifty nine'))) or 1
            times.append((seg[k][1], seg[k + m - 1][2])); k += m
    for t, (a, b) in zip(toks, times): words.append([t, round(a + shift, 3), round(b + shift, 3), n])
    if n in GAPS:
        nxt = al[i][1] if i < len(al) else seg[-1][2] + 0.3
        cut = int(sr * (seg[-1][2] + nxt) / 2)
        pieces.append(x[cur:cut]); pieces.append(np.zeros(int(sr * GAPS[n]), np.int16)); cur = cut; shift += GAPS[n]
pieces.append(x[cur:]); pieces.append(np.zeros(int(sr * TAIL), np.int16))
y = np.concatenate(pieces)
o = wave.open(f'{ROOT}/code/public/lights_out/voice_v1.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
json.dump({'words': words, 'end': round(len(y) / sr, 3), 'gaps': GAPS, 'tail': TAIL}, open(f'{ROOT}/code/src/videos/05_lights_out/words.json', 'w'))
print('voice_v1.wav', round(len(y) / sr, 2), 's;', len(words), 'words; last', words[-1])
