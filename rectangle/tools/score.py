# 18 THE RECTANGLE score v1 (2026-12-15). No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides,
# no risers - every note holds one fixed pitch; swells are volume only.
# Maple Falls is a music box: a small celesta tune in A minor (my own melody), soft warm pads, a plucked bass. The rectangle hums one
# steady cold chord. A disappearing is a soft bright shimmer (a fixed high chord, volume swell) + a low thump. DING is a clean two-note
# chime. Comedy beats get single dry notes. The end: the music thins out; "Please... swipe." - silence; the phone - one last ding.
# Writes code/public/rectangle/bed_v1.wav (ducked under the voice), bed_v1_free.wav and code/out/rect_audio/mix_v1.wav (voice + bed).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/rectangle'
WJ = json.load(open(f'{ROOT}/rectangle/words.json')); WORDS = WJ['words']; END = WJ['end']
TL = open(f'{ROOT}/code/src/videos/18_rectangle/timeline.ts').read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); rng = np.random.default_rng(18)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
bp = lambda x, a, b: hp(lp(x, b, 2), a, 2)
def put(bus, sig, t0):
    i = int(t0 * SR)
    if i >= len(bus): return
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(bus) - i); bus[i:i + n] += sig[:n]
def env(n, a, d, sus=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-t / max(d, 1e-4)))
    if rel: e *= np.clip((n / SR - t) / rel, 0, 1)
    return e
def W(rx, t0=0.0):
    for w in WORDS:
        if w[1] >= t0 - 0.05 and re.match(rx, w[0], re.I): return w[1]
    return t0
def celesta(m, level=1.0, d=1.4):   # music box / celesta: pure tone + a bright fixed overtone, fast decay
    n = int((d + 0.3) * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / (d * 0.18)) + 0.12 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (d * 0.5))
    return level * y * env(n, 0.002, 1e9, 1, 0.06)
def pluck(m, level=1.0, d=0.7):
    n = int((d + 0.2) * SR); t = np.arange(n) / SR; f = mf(m); y = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (d * 0.3))
    return level * y * env(n, 0.004, 1e9, 1, 0.05)
def padtone(ms, dur, att=1.5, rel=2.0, cut=900):
    n = int(dur * SR); y = np.zeros(n); t = np.arange(n) / SR
    for m in ms:
        for h, a in [(1, 1.0), (2, 0.3)]: y += a * np.sin(2 * np.pi * mf(m) * h * t + rng.uniform() * 6)
    return lp(y, cut, 2) / len(ms) * env(n, att, 1e9, 1, rel)
def thud(level=1.0, d=1.6):
    n = int((d + 0.5) * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 44 * t) * np.exp(-t / (d * 0.35)) + 0.3 * lp(rng.normal(0, 1, n), 400) * np.exp(-t / 0.12)
    return level * y / np.abs(y).max()
def ding(level=1.0):   # DING: two clean bell notes a fifth apart (fixed pitches), struck together then the top one rings
    n = int(2.4 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f, a, d in [(mf(88), 1.0, 0.9), (mf(95), 0.55, 0.6), (mf(88) * 2.76, 0.12, 0.15), (mf(76), 0.35, 1.2)]: y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    return level * y / np.abs(y).max() * env(n, 0.001, 1e9, 1, 0.1)
def shimmer(level=1.0, dur=1.4):   # a disappearing: a soft high fixed chord that swells and fades (volume only) + air
    n = int(dur * SR); t = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * mf(m) * t) for m, a in [(88, 1.0), (91, 0.7), (95, 0.6), (100, 0.35)])
    sw = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2; air = 0.3 * bp(rng.normal(0, 1, n), 3000, 9000) * sw
    return level * (y / 2.6 * sw + air)
def hum(dur, level=1.0):   # the rectangle: one steady cold chord (fixed partials), volume swell only
    n = int(dur * SR); t = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(55, 1.0), (110, 0.45), (164.8, 0.3), (220, 0.12), (1320, 0.02)])
    return level * y / 2.0 * env(n, 1.0, 1e9, 1, 0.8)
def tick(level=1.0):   # a dry wood-block tick (comedy beats, counting)
    n = int(0.2 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 1180 * t) * np.exp(-t / 0.018) + 0.3 * hp(rng.normal(0, 1, n), 3000) * np.exp(-t / 0.004)
    return level * y
def crash(level=1.0):   # the car crash (f_most): a muffled thump + broken-glass ticks, short
    n = int(1.6 * SR); t = np.arange(n) / SR; y = 0.8 * lp(rng.normal(0, 1, n), 700) * np.exp(-t / 0.18) + np.sin(2 * np.pi * 50 * t) * np.exp(-t / 0.25)
    for _ in range(40):
        i = rng.integers(int(0.05 * SR), int(0.9 * SR)); L = rng.integers(100, 500); y[i:i + L] += rng.uniform(0.1, 0.4) * hp(rng.normal(0, 1, L), 4000) * np.exp(-np.arange(L) / (L * 0.2))
    return level * y / np.abs(y).max()

mel = np.zeros(N); pad = np.zeros(N); fx = np.zeros(N)
def chord(ms, t0, t1, att=1.0, rel=1.5, cut=800, level=1.0): put(pad, level * padtone(ms, max(0.2, t1 - t0) + rel, att, rel, cut), t0)
# ---------------------------------------------------------------- the Maple Falls tune (A minor, music box) - my own
BEAT = 60 / 100
TUNE = [(76, 1), (72, 0.5), (74, 0.5), (76, 1), (79, 1), (77, 1.5), (76, 0.5), (74, 2), (72, 1), (74, 0.5), (76, 0.5), (77, 1), (74, 1), (76, 3), (None, 1),
        (81, 1), (79, 0.5), (77, 0.5), (76, 1), (72, 1), (74, 1), (71, 1), (69, 2), (72, 1), (71, 0.5), (69, 0.5), (68, 1), (71, 1), (69, 3), (None, 1)]
BASS = [45, 45, 41, 41, 48, 48, 40, 40]
def tune(t0, t1, level=1.0, beat=BEAT, bass=True, start=0, oct_=0):
    t = t0; i = start; b = 0; nb = 0.0
    while t < t1 - 0.1:
        m, d = TUNE[i % len(TUNE)]
        if m: put(mel, celesta(m + oct_, level * (0.9 + 0.1 * rng.uniform())), t)
        if bass and nb % 2 == 0: put(mel, pluck(BASS[b % len(BASS)] - 12, level * 0.5), t); b += 1
        t += d * beat; i += 1; nb += d
AM, FM, CM, EM = [57, 64, 69, 72], [53, 60, 65, 69], [48, 55, 60, 64], [52, 59, 64, 68]
def chords(t0, t1, seq, level=0.55, each=2.4):
    t = t0; k = 0
    while t < t1 - 0.2: chord(seq[k % len(seq)], t, min(t1, t + each), 0.6, 0.8, 900, level); t += each; k += 1
VANISH = [5.15, R['a_breakfast'] + 0.05, R['a_midnight'] + 0.12, W(r'wedding', 9.9) - 0.15]
# a: the hook - the hum swells with the rectangle; the tune starts once it is there; each disappearing: shimmer + thump
RON = W(r'glowing', 1.0)
put(fx, hum(R['b_ready'] - RON + 0.5, 0.55), RON)
tune(RON + 0.3, R['b_ready'] - 0.1, 0.55, bass=False)
chords(0.0, R['b_ready'], [AM, FM, CM, EM], 0.45)
for tv in VANISH: put(fx, shimmer(0.6, 1.1), tv - 0.35); put(fx, thud(0.45, 1.2), tv + 0.05)
# b: so we're ready - the tune with bass, light and dry; comedy hits get a tick
tune(R['b_ready'] + 0.05, R['b_tarp2'] - 0.1, 0.7)
chords(R['b_ready'], R['b_tarp2'], [AM, FM, CM, EM], 0.5)
for rx, t0 in [(r'indoors', 13), (r'rectangle', 16.8), (r'carpet', 20.8), (r'years', 23.5), (r'sky', 26.5), (r'town', 29.1)]: put(fx, tick(0.5), W(rx, t0) + 0.1)
# "The rectangle came anyway. The mayor didn't." - the tune stops; the hum; shimmer + thump
put(fx, hum(R['b_kevin'] - R['b_tarp2'] + 0.4, 0.6), R['b_tarp2']); chord([45, 52, 57], R['b_tarp2'], R['b_kevin'], 0.3, 0.5, 500, 0.6)
MG = W(r"didn't", 31) - 0.12; put(fx, shimmer(0.65, 1.1), MG - 0.35); put(fx, thud(0.5, 1.2), MG + 0.05)
# Kevin: a few plucked low notes (tension, comedy), a bat crack at each swing; "Kevin's gone": one high note
for k, m in enumerate([45, 45, 48, 47]): put(mel, pluck(m, 0.6), R['b_kevin'] + 0.15 + k * 0.6)
for sw in [W(r'fight', 32.4), W(r'baseball', 33.3)]: put(fx, tick(0.35), sw + 0.2)
put(mel, celesta(88, 0.35, 2.5), W(r"Kevin's", 34.3) + 0.3); chord([45, 52, 57, 60], R['b_bat'], R['c_weird'] + 0.2, 0.6, 0.6, 700, 0.55)
# c: weird stuff - the tune back, lighter (one octave up, no bass); the thumb: a soft swipe of air; the heart: three bright notes; "first": two notes
tune(R['c_weird'] + 0.05, R['c_ding'] - 0.1, 0.5, bass=False, oct_=0)
chords(R['c_weird'], R['c_ding'], [FM, CM, AM, EM], 0.45)
th = W(r'thumb', 38.5); n = int(1.2 * SR); put(fx, 0.25 * bp(rng.normal(0, 1, n), 800, 4000) * np.sin(np.pi * np.arange(n) / n) ** 2, th - 0.2)
for k, m in enumerate([84, 88, 91]): put(mel, celesta(m, 0.4, 1.2), W(r'heart', 40.5) + k * 0.18)
for k, m in enumerate([88, 84]): put(mel, celesta(m, 0.4, 1.4), W(r'"?first', 44) + k * 0.25)
# "And sometimes... DING." - the music stops dead before it, then DING; the town ducks: a low thump
DG = W(r'DING', 47); fade = int(0.35 * SR)
put(fx, ding(1.0), DG); put(fx, thud(0.4, 1.0), W(r'ducks', 48.5))
# the rule: a quiet low chord, the hum, a slow celesta line
put(fx, hum(R['d_leo'] - R['c_rule'] + 0.3, 0.5), R['c_rule']); chord([45, 52, 57, 60], R['c_rule'], R['d_leo'], 0.8, 0.6, 600, 0.6)
for k, m in enumerate([76, 74, 72, 71]): put(mel, celesta(m, 0.35, 2.0), R['c_rule'] + 0.4 + k * 0.85)
# d: Leo - the tune, warm, with bass (he's a kid who counts things: ticks on the numbers)
tune(R['d_leo'] + 0.05, R['d_grandma'] - 0.1, 0.6)
chords(R['d_leo'], R['d_grandma'], [AM, FM, CM, EM], 0.5)
for rx, t0 in [(r'thousand', 57.9), (r'twelve', 60.5)]: put(fx, tick(0.45), W(rx, t0) + 0.15)
# Grandma / Grandpa: slower, tender; the old TV: a soft low hum
tune(R['d_grandma'] + 0.1, R['d_tv'] - 0.1, 0.45, beat=60 / 80, bass=False)
chords(R['d_grandma'], R['e_dinner'], [FM, CM, AM, AM], 0.5, 3.0)
put(fx, hum(R['e_dinner'] - R['d_tv'], 0.3), R['d_tv'])
# e: dinner - the tune, then the blue: everything thins to the hum; "Dad looked up": silence; DING; empty chair: a lone high note over a low chord
tune(R['e_dinner'] + 0.1, W(r'turned', 72) - 0.1, 0.55)
chord(AM, R['e_dinner'], W(r'turned', 72), 0.6, 0.6, 800, 0.5)
put(fx, hum(R['e_ding'] - W(r'turned', 72) + 0.3, 0.7), W(r'turned', 72) - 0.2)
DD = W(r'DING', 74.8); put(fx, ding(1.1), DD); put(fx, shimmer(0.55, 1.0), DD - 0.25); put(fx, thud(0.5, 1.4), DD + 0.1)
chord([45, 52, 57, 60], R['e_empty'], R['f_find'], 1.0, 1.0, 500, 0.6)
for k, m in enumerate([88, 84, 81]): put(mel, celesta(m, 0.3, 2.5), R['e_empty'] + 0.6 + k * 0.9)
# f: watching it - a pulse (ticks at a steady 100 bpm, counting), low chords; laughed/cried: major then minor; the crash; 400: fast ticks; the sign drops: thumps
for t0 in np.arange(R['f_find'] + 0.1, R['f_most'], BEAT): put(fx, tick(0.22), t0)
chord(AM, R['f_find'], R['f_laughed'], 0.6, 0.6, 700, 0.55)
chord([48, 55, 60, 64], R['f_laughed'], W(r'It', 83.2), 0.2, 0.4, 900, 0.55); chord([45, 52, 57, 60], W(r'It', 83.2), R['f_most'], 0.2, 0.4, 700, 0.55)
put(fx, crash(0.7), R['f_most'] + 0.05); chord([41, 48, 53, 56], R['f_most'], R['f_400'], 0.1, 0.6, 600, 0.65)
put(fx, hum(R['g_basement'] - R['f_most'], 0.55), R['f_most'])
for t0 in np.arange(R['f_400'] + 0.1, R['f_sign'] - 0.1, BEAT / 4): put(fx, tick(0.2), t0)
chord([45, 51, 57], R['f_400'], R['f_sign'], 0.3, 0.6, 600, 0.6)
for rx, t0 in [(r'eleven', 91.2), (r'hundred', 92.5), (r'hundred', 93.4)]: put(fx, thud(0.45, 1.0), W(rx, t0) + 0.2)
chord([45, 52, 57], R['f_sign'], R['g_basement'], 0.6, 0.8, 500, 0.6)
# g: the basement - quiet; celesta alone, slow; "It came anyway": the hum grows; her face: a high held chord; flicker: soft shimmers
for k, m in enumerate([76, 72, 74, 71, 72, 69]): put(mel, celesta(m, 0.35, 2.2), R['g_basement'] + 0.3 + k * 0.55)
chord([45, 52, 57], R['g_basement'], R['g_anyway'], 0.8, 0.6, 500, 0.5)
put(fx, hum(R['h_never'] - R['g_anyway'] + 0.5, 0.85), R['g_anyway'] + 0.1); chord([45, 51, 57, 60], R['g_anyway'], R['h_grandma'], 0.6, 0.6, 700, 0.6)
for k in range(3): put(fx, shimmer(0.3, 0.8), W(r'flicker', 101.2) - 0.4 + k * 0.35)
# h: remembering Grandma - her tune, slow and warm; "someone is watching": it stops; "It's you.": only the hum; "Please... swipe.": silence
tune(R['h_grandma'] + 0.2, R['h_someone'] + 0.6, 0.4, beat=60 / 72, bass=False)
chords(R['h_grandma'], R['h_someone'] + 0.5, [FM, CM], 0.45, 1.8)
put(fx, hum(R['h_swipe'] - R['h_someone'] + 0.2, 0.6), R['h_someone'])
chord([45, 52, 57, 60, 64], R['h_someone'] + 0.3, R['h_swipe'], 0.8, 0.8, 600, 0.55)
# the end: the phone in the sky - one soft notification ding, then a last low chord
put(fx, ding(0.55), R['h_gone'] + 1.6); chord([45, 52, 57, 64], R['h_gone'] + 0.4, END - 0.2, 0.6, 1.4, 600, 0.55)
mix = 0.55 * mel + 0.4 * pad + 0.85 * fx
ir = rng.normal(0, 1, int(1.8 * SR)) * np.exp(-np.arange(int(1.8 * SR)) / SR / 0.45); ir = lp(ir, 4200); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = hp(mix + 0.55 * fftconvolve(mix, ir)[:N], 28)
# holes: the music stops right before each DING; "Dad looked up" holds its breath; "Please... swipe." to "You're still here" is silence
def hole(a, b, floor=0.0, ramp=0.12):
    i0, i1 = int(a * SR), int(b * SR); r = int(ramp * SR); g = np.ones(N); g[i0:i1] = floor
    g[max(0, i0 - r):i0] = np.linspace(1, floor, i0 - max(0, i0 - r)); g[i1:i1 + r] = np.linspace(floor, 1, len(g[i1:i1 + r])); return g
mix_pre = mix.copy()
mix *= hole(DG - 0.5, DG - 0.02, 0.0, 0.3); mix *= hole(W(r'looked', 73.4) - 0.1, DD - 0.02, 0.15, 0.25)
mix *= hole(W(r'Please', 109.2) - 0.3, R['h_gone'] + 1.5, 0.0, 0.5)
# put the dings back on top (they were cut by the holes' edges)
for tt, lv in [(DG, 1.0), (DD, 1.1)]: put(mix, 0.85 * ding(lv), tt)
vsr, v = wavfile.read(f'{PUB}/voice_v1.wav'); v = v.astype(float) / 32768.0; v = v if v.ndim == 1 else v.mean(1)
if vsr != SR: v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.3 * SR)); a2 = np.exp(-1 / (2.0 * SR)); s = 0.0
for i in range(0, N, 48):
    tgt = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tgt if tgt > s else a2 * s + (1 - a2) * tgt; g[i:i + 48] = s
duck = 10 ** (-4 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(f'{PUB}/bed_v1_free.wav', SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
bed = free * duck; wavfile.write(f'{PUB}/bed_v1.wav', SR, (np.stack([bed, bed], 1) * 32767).astype(np.int16))
vo = v / (np.abs(v).max() + 1e-9) * 0.89; m2 = vo + 0.42 * bed; m2 /= max(1.0, np.abs(m2).max() / 0.97)
os.makedirs(f'{ROOT}/code/out/rect_audio', exist_ok=True); wavfile.write(f'{ROOT}/code/out/rect_audio/mix_v1.wav', SR, (np.stack([m2, m2], 1) * 32767).astype(np.int16))
print('bed', round(DUR, 2), 'peak bed', round(float(np.abs(bed).max()), 3), 'mix peak', round(float(np.abs(m2).max()), 3))
