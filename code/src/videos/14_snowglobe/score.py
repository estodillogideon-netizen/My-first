# 14 THE SNOW GLOBE score v1 (2026-12-11). No-wobble rules from 13 (the user: "no wawang sound"): no detune, no vibrato, no tremolo,
# no slides, no risers. A music-box lullaby (A minor waltz, my own tune) is the town's sound; when the globe is shaken it stops dead,
# a deep thud + glass rattle; then a steady pad + drone under the story with the music box coming back softly.
# Writes code/public/snowglobe/bed_v1.wav (ducked slow + shallow under the voice) and bed_v1_free.wav (unducked).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
WJ = json.load(open(os.path.join(CODE, '..', 'snow-globe', 'words.json'))); WORDS = WJ['words']; END = WJ['end']
TL = open(os.path.join(HERE, 'timeline.ts')).read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); T = np.arange(N) / SR; rng = np.random.default_rng(14)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def put(bus, sig, t0):
    i = int(t0 * SR)
    if i >= len(bus): return
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(bus) - i); bus[i:i + n] += sig[:n]
def env(n, a, d, sus=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-t / max(d, 1e-4)))
    if rel: e *= np.clip((n / SR - t) / rel, 0, 1)
    return e
def tine(m, level=1.0, d=1.8):   # music-box tine: a struck comb tooth (fundamental + steady inharmonic partials, fast decay of the highs)
    n = int((d + 0.2) * SR); t = np.arange(n) / SR; f = mf(m); y = np.zeros(n)
    for k, a, dd in [(1, 1.0, d), (2.0, 0.22, d * 0.4), (3.01, 0.12, d * 0.18), (5.4, 0.06, d * 0.06), (8.9, 0.03, 0.02)]:
        y += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / dd)
    y += 0.08 * hp(rng.normal(0, 1, n), 4000) * np.exp(-t / 0.004)   # the click of the pin
    return level * y * env(n, 0.001, 1e9, 1, 0.05)
def padtone(ms, dur, att=2.0, rel=2.5, cut=900):
    n = int(dur * SR); y = np.zeros(n); t = np.arange(n) / SR
    for m in ms:
        for h, a in [(1, 1.0), (2, 0.35), (3, 0.15), (4, 0.08)]: y += a * np.sin(2 * np.pi * mf(m) * h * t + rng.uniform() * 6)
    y = lp(y, cut, 2) / len(ms); return y * env(n, att, 1e9, 1, rel)
def thud(level=1.0, d=2.4):
    n = int((d + 0.5) * SR); t = np.arange(n) / SR; f = 30 + 55 * np.exp(-t / 0.09)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.4)); y += 0.3 * lp(rng.normal(0, 1, n), 600) * np.exp(-t / 0.25)
    return level * y / np.abs(y).max()
def clink(level=1.0):   # glass + tiny things rattling
    n = int(0.5 * SR); t = np.arange(n) / SR; f = rng.uniform(2500, 5200); y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.02)
    return level * y
def rumble(dur, level=1.0):   # low steady rumble (filtered noise, no pitch movement)
    n = int(dur * SR); y = lp(rng.normal(0, 1, n), 70, 4); y /= np.abs(y).max() + 1e-9; return level * y * env(n, 0.6, 1e9, 1, 0.8)

mbox = np.zeros(N); pad = np.zeros(N); fx = np.zeros(N)
# ---------------------------------------------------------------- the lullaby (3/4, 84 bpm), A minor
BEAT = 60 / 84
TUNE = [(69, 1), (72, 1), (76, 1), (74, 1), (72, 1), (71, 1), (69, 1), (72, 1), (76, 1), (81, 2), (79, 1), (77, 1), (76, 1), (74, 1), (72, 1), (71, 1), (69, 1), (68, 1), (69, 3),
        (76, 1), (77, 1), (79, 1), (81, 1), (79, 1), (77, 1), (76, 1), (74, 1), (72, 1), (71, 3), (72, 1), (74, 1), (76, 1), (74, 1), (72, 1), (71, 1), (69, 3)]
BASS = [45, 52, 57, 50, 53, 57, 45, 52, 57, 52, 56, 59]   # one per bar: A E A D F A ...
def lullaby(t0, t1, level=1.0, start=0):
    t = t0; i = start; bar = 0; beats = 0
    while t < t1:
        m, d = TUNE[i % len(TUNE)]; put(mbox, tine(m, level * (0.9 + 0.1 * rng.uniform())), t)
        if beats % 3 == 0: put(mbox, tine(BASS[bar % len(BASS)], level * 0.55, 2.4), t); bar += 1
        t += d * BEAT; i += 1; beats += d
SH0 = R['a_shook'] + 0.62   # the shake (places.ts SHAKE0)
lullaby(0.15, SH0 - 0.05, 1.0)
# a pad under the town from the start
put(pad, padtone([57, 64, 69], R['a_shook'] + 1.0, 1.5, 0.8), 0.0)
# THE SHAKE: thud on the grab, rattling glass, the low rumble; then silence for a beat
put(fx, thud(1.0), R['a_shook'] + 0.5)
for k in range(26):
    put(fx, clink(0.25 * rng.uniform(0.4, 1)), SH0 + k * (R['a_max'] + 1.6 - SH0) / 26 + rng.uniform(0, 0.08))
put(fx, rumble(R['b_rumble'] - SH0 + 0.4, 0.55), SH0)
# b_rumble: "Once a year, the glass sky starts to rumble" - deep steady drone + pad, the rumble comes back under "rumble"
put(pad, padtone([45, 52], R['b_rule'] - R['b_rumble'] + 1.0, 1.0, 1.0, 400), R['b_rumble'])
rw = [w[1] for w in WORDS if re.match(r'rumble', w[0], re.I) and w[1] > R['b_rumble']][0]
put(fx, rumble(2.4, 0.7), rw - 0.9); put(fx, thud(0.5, 3.0), rw)
# ================================================================ the rest of the story (b_rule .. j_back)
def W(rx, t0=0.0):   # first word matching rx at or after t0 (start time)
    for w in WORDS:
        if w[1] >= t0 - 0.05 and re.match(rx, w[0], re.I): return w[1]
    return t0
def chord(ms, t0, t1, att=1.5, rel=2.0, cut=800, level=1.0): put(pad, level * padtone(ms, t1 - t0 + rel, att, rel, cut), t0)
def waves3(t0, hi=False, level=0.8):   # THE SIGN: three music-box notes on the three waves (E G A), the answer an octave up
    bs = []; s0 = t0
    for k in range(3): b0 = W(r'wave[,.\u2026]', s0); bs.append(b0); s0 = b0 + 0.2
    for k, b0 in enumerate(bs):
        m = [76, 79, 81][k] + (12 if hi else 0); put(mbox, tine(m, level, 2.6), b0); put(mbox, tine(m - 12, level * 0.45, 2.6), b0)
    return bs
# b: the rule - the rumble dies away under a low dark drone; the man floats up on one high held chord; the board: a slow lone phrase
chord([45, 52], R['b_rule'], R['b_picked'] + 0.5, 0.5, 1.5, 350, 1.0)
put(fx, rumble(2.2, 0.45), R['b_rule'])
chord([69, 76, 81], W(r'snow', R['b_picked']) - 0.2, R['b_nobody'] + 0.3, 1.2, 1.6, 2200, 0.7); chord([45, 57], R['b_picked'], R['b_nobody'] + 0.3, 1.0, 1.5, 400, 0.8)
for k, m in enumerate([76, 74, 72, 71]): put(mbox, tine(m, 0.5, 2.4), R['b_nobody'] + 0.15 + k * 0.5)
chord([45, 52, 60], R['b_nobody'], R['c_shake'] + 0.2, 0.8, 1.2, 600, 0.8)
# c: everybody's Shake rule - the lullaby, light and quick; it stops on "the sky looks back": a low thud and one deep held note
lullaby(R['c_shake'], R['c_looks'] - 0.15, 0.6, start=0)
for k, t0 in enumerate(np.arange(R['c_shake'], R['c_looks'], BEAT * 6)):
    put(pad, 0.6 * padtone([[57, 64, 69], [53, 60, 65], [50, 57, 62], [52, 59, 64]][k % 4], BEAT * 6 + 1.5, 0.4, 1.5, 900), t0)
put(fx, thud(0.6, 2.6), W(r'looks', R['c_looks'])); chord([33, 45], R['c_looks'], R['d_lily'] + 0.4, 0.2, 1.4, 300, 1.2)
# d: Lily and Sam - tender: slow lullaby over a warm pad; the sign (three notes) on the three waves
for k, (ms, t0, t1) in enumerate([([57, 60, 64], R['d_lily'], R['d_snowman']), ([53, 60, 65], R['d_snowman'], R['d_sign']), ([48, 55, 64], R['d_sign'], R['d_wave']), ([50, 57, 65], R['d_wave'], R['d_okay']), ([48, 55, 64, 72], R['d_okay'], R['e_night'])]):
    chord(ms, t0 - 0.3, t1 + 0.4, 1.0, 1.4, 800, 0.9)
BEAT2 = 60 / 66
def slow(t0, t1, level, start=0):
    t = t0; i = start
    while t < t1:
        m, d = TUNE[i % len(TUNE)]; put(mbox, tine(m, level, 2.4), t); t += d * BEAT2; i += 1
slow(R['d_lily'] + 0.1, R['d_wave'] - 0.6, 0.5, start=0)
waves3(R['d_wave'] - 0.3, False, 0.85)
put(mbox, tine(84, 0.4, 3.0), W(r'okay', R['d_okay'])); put(mbox, tine(72, 0.4, 3.0), W(r'okay', R['d_okay']))
# e: waving every night - sad and sparse; one lone note on "Nobody waves back"
chord([45, 52, 57, 60], R['e_night'], R['e_kids'], 1.2, 1.2, 700, 0.9); chord([41, 48, 57, 60], R['e_kids'] - 0.2, R['f_early'] + 0.2, 0.8, 1.2, 600, 0.9)
for k, m in enumerate([72, 71, 69, 64]): put(mbox, tine(m, 0.42, 2.6), R['e_night'] + 0.3 + k * BEAT2 * 1.5)
put(mbox, tine(76, 0.45, 3.0), W(r'wave', R['e_night']) + 0.05)
put(mbox, tine(69, 0.5, 3.5), W(r'Nobody', R['e_nobody']))
# f: this morning's Shake - the rumble, a steady low pulse (no pitch moves), thuds + glass on every hit; dead silence on "I looked up"
S2 = W(r'rumble', R['f_early']); UP = W(r'looked', R['f_up'])
put(fx, rumble(UP - S2 + 0.2, 0.75), S2 - 0.2)
for t0 in np.arange(S2 + 0.3, UP - 0.3, 60 / 110):
    put(fx, thud(0.32, 0.6), t0)
chord([33, 40, 45], S2, UP - 0.1, 0.6, 0.15, 250, 1.3)
for w0, lv in [(W(r'slid', R['f_bakery']), 0.8), (W(r'flying', R['f_gnomes']), 0.5), (W(r'screamed', R['f_doors']), 0.5), (W(r'tilted', R['f_ran']), 0.9), (W(r'sideways', R['f_side']), 1.0)]:
    put(fx, thud(lv, 2.0), w0)
    for k in range(8): put(fx, clink(0.22 * rng.uniform(0.4, 1)), w0 + rng.uniform(0, 0.9))
# g: the face and the finger - awe: one deep wide chord on "a face", the town's tune comes back slow and gentle with the finger
F0 = W(r'face', R['g_face'])
chord([33, 45, 52, 57, 64], F0 - 0.4, R['g_smile'], 0.8, 1.2, 1200, 1.2)
chord([36, 48, 55, 64, 67], W(r'smiling', R['g_smile']) - 0.3, R['g_finger'] + 0.4, 0.8, 1.5, 1400, 1.1)
for k, (ms, t0, t1) in enumerate([([41, 53, 60, 65, 69], R['g_finger'], R['g_tip']), ([36, 48, 55, 64], R['g_tip'], R['g_sam']), ([43, 50, 59, 62], R['g_sam'], R['g_name']), ([45, 57, 64, 69, 72], R['g_name'] - 0.1, R['h_gone'] + 0.2)]):
    chord(ms, t0 - 0.3, t1 + 0.3, 1.0, 1.5, 1100, 1.0)
slow(R['g_finger'] + 0.4, R['g_sam'] + 1.0, 0.5, start=19)
waves3(R['g_sam'] + 1.5, False, 0.85)
put(mbox, tine(81, 0.7, 4.0), W(r'Sam\.', R['g_name'])); put(mbox, tine(69, 0.45, 4.0), W(r'Sam\.', R['g_name']))
# h: the truth - warm: F C G Am under the lullaby; darker for the grown-ups hiding
for k, (ms, t0, t1) in enumerate([([41, 53, 60, 65], R['h_gone'], R['h_play']), ([48, 55, 64, 67], R['h_play'], R['h_adults']), ([45, 52, 57, 60], R['h_adults'], R['i_run'])]):
    chord(ms, t0 - 0.2, t1 + 0.3, 0.9, 1.2, 1000, 1.0)
lullaby(R['h_gone'] + 0.2, R['h_adults'] - 0.2, 0.42, start=0)
# i: Lily takes Max's place - a heartbeat while she runs, the sign on her waves, held tension as the finger turns, then light: the sky opens
for t0 in np.arange(R['i_run'] + 0.1, R['i_wave'], 60 / 96):
    put(fx, thud(0.42, 0.5), t0); put(fx, thud(0.22, 0.4), t0 + 0.22)
chord([45, 52, 57], R['i_run'], R['i_wave'] + 0.2, 0.6, 1.0, 500, 1.0)
chord([48, 55, 64, 67], R['i_wave'] - 0.2, R['i_stop'] + 0.3, 0.8, 1.0, 900, 0.9)
waves3(R['i_wave'], False, 0.9)
chord([40, 47, 52, 59], R['i_stop'], R['i_last'] + 0.3, 1.0, 1.2, 700, 1.0)
chord([45, 52, 57, 60, 64], R['i_last'], R['i_up'] + 0.3, 1.0, 1.4, 800, 1.0)
for k, m in enumerate([76, 74, 72, 71, 69]): put(mbox, tine(m, 0.42, 2.6), R['i_last'] + 0.6 + k * 0.62)
OP = W(r'opened', R['i_up'])
chord([45, 57, 61, 64, 69, 73], OP - 0.6, R['j_say'] + 0.6, 1.6, 2.0, 2600, 1.2)   # A major: the light pouring in
for k in range(14): put(mbox, tine([81, 85, 88, 93][k % 4], 0.3 * (0.6 + 0.4 * rng.uniform()), 2.0), OP + 0.4 + k * 0.17)
# j: the ending - the town's tune once more; the sign on Max's waves; the sky answers an octave up; ring out on A major
chord([45, 52, 57, 60], R['j_say'], R['j_max'], 1.2, 1.4, 700, 0.9)
slow(R['j_say'] + 0.3, R['j_max'] + 4.2, 0.45, start=0)
for k, (ms, t0, t1) in enumerate([([41, 53, 60, 65], R['j_max'], R['j_max'] + 2.4), ([48, 55, 64, 67], R['j_max'] + 2.4, R['j_max'] + 4.8), ([43, 50, 59, 62], R['j_max'] + 4.8, R['j_back'])]):
    chord(ms, t0 - 0.2, t1 + 0.3, 1.0, 1.2, 1000, 1.0)
waves3(R['j_max'] + 4.0, False, 0.85)
JB = W(r'waves', R['j_back'])
for k, m in enumerate([88, 91, 93]): put(mbox, tine(m, 0.7, 3.2), JB + k * 0.55); put(mbox, tine(m - 12, 0.35, 3.2), JB + k * 0.55)
chord([33, 45, 52, 57, 61, 64, 69], R['j_back'] - 0.2, END + 0.05, 1.2, 2.5, 1800, 1.2)
put(mbox, tine(57, 0.5, 5.0), END - 2.6); put(mbox, tine(69, 0.5, 5.0), END - 2.6); put(mbox, tine(73, 0.45, 5.0), END - 2.6); put(mbox, tine(76, 0.45, 5.0), END - 2.6)

mix = 0.55 * mbox + 0.35 * pad + 0.9 * fx
# room: a short dark reverb (exponential noise tail convolution, no modulation)
from scipy.signal import fftconvolve
ir = rng.normal(0, 1, int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR / 0.45); ir = lp(ir, 3500); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = mix + 0.6 * fftconvolve(mix, ir)[:N]
mix = hp(mix, 28)
# slow, shallow ducking under the voice (attack 0.3 s, release 2 s, 4 dB)
vsr, v = wavfile.read(os.path.join(CODE, 'public', 'snowglobe', 'voice_v1.wav')); v = v.astype(float); v = v / (32768.0 if np.abs(v).max() > 2 else 1.0); v = v if v.ndim == 1 else v.mean(1)
if vsr != SR: v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.3 * SR)); a2 = np.exp(-1 / (2.0 * SR)); s = 0.0
for i in range(0, N, 48):
    tgt = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tgt if tgt > s else a2 * s + (1 - a2) * tgt; g[i:i + 48] = s
duck = 10 ** (-4 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(os.path.join(CODE, 'public', 'snowglobe', 'bed_v1_free.wav'), SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
bed = free * duck; wavfile.write(os.path.join(CODE, 'public', 'snowglobe', 'bed_v1.wav'), SR, (np.stack([bed, bed], 1) * 32767).astype(np.int16))
print('bed', DUR, 'peak', np.abs(bed).max())
