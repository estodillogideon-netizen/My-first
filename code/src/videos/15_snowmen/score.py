# 15 THE SNOWMEN score v1 (2026-12-12). No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides,
# no risers. Hollyridge's sound is a music-box waltz (D minor, my own tune); it stops dead whenever the snowmen move: a low drone,
# deep thuds, snow crunch. Steady pads only (fixed pitches). Writes code/public/snowmen/bed_v1.wav (ducked) and bed_v1_free.wav.
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
WJ = json.load(open(os.path.join(CODE, '..', 'snowmen', 'words.json'))); WORDS = WJ['words']; END = WJ['end']
TL = open(os.path.join(HERE, 'timeline.ts')).read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); T = np.arange(N) / SR; rng = np.random.default_rng(15)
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


def crunch(level=1.0, d=0.12):   # a footstep / hop in packed snow: short band noise, no pitch
    n = int((d + 0.05) * SR); t = np.arange(n) / SR; y = hp(lp(rng.normal(0, 1, n), 3200), 500) * np.exp(-t / (d * 0.35))
    y *= 1 + 0.6 * (rng.uniform(0, 1, n) > 0.92); return level * y / (np.abs(y).max() + 1e-9)
def bell(m, level=1.0, d=5.0):   # a far church bell: struck, inharmonic partials, steady pitch
    n = int((d + 0.3) * SR); t = np.arange(n) / SR; f = mf(m); y = np.zeros(n)
    for k, a, dd in [(0.5, 0.5, d), (1, 1.0, d * 0.8), (1.19, 0.45, d * 0.5), (1.5, 0.35, d * 0.35), (2.0, 0.3, d * 0.3), (2.52, 0.2, d * 0.2), (3.0, 0.12, d * 0.12)]:
        y += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / dd)
    return level * lp(y, 3000) * env(n, 0.002, 1e9, 1, 0.3) / 2.5
def tick(level=1.0):   # a dry woodblock tick
    n = int(0.08 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.008) + 0.4 * hp(rng.normal(0, 1, n), 2000) * np.exp(-t / 0.003); return level * y

mbox = np.zeros(N); pad = np.zeros(N); fx = np.zeros(N)
def W(rx, t0=0.0):   # first word matching rx at or after t0 (start time)
    for w in WORDS:
        if w[1] >= t0 - 0.05 and re.match(rx, w[0], re.I): return w[1]
    return t0
def chord(ms, t0, t1, att=1.5, rel=2.0, cut=800, level=1.0): put(pad, level * padtone(ms, t1 - t0 + rel, att, rel, cut), t0)
# ---------------------------------------------------------------- the Hollyridge waltz (3/4), D minor - my own tune
BEAT = 60 / 92
TUNE = [(74, 1), (77, 1), (81, 1), (79, 2), (77, 1), (76, 1), (77, 1), (74, 1), (73, 3), (74, 1), (76, 1), (77, 1), (79, 1), (81, 1), (82, 1), (81, 2), (77, 1), (74, 3),
        (81, 1), (82, 1), (84, 1), (82, 1), (81, 1), (79, 1), (77, 1), (76, 1), (74, 1), (73, 3), (74, 1), (77, 1), (76, 1), (74, 3)]
BASS = [50, 57, 46, 53, 45, 52, 50, 57, 55, 50, 45, 50]
def waltz(t0, t1, level=1.0, start=0, beat=BEAT, bass=True):
    t = t0; i = start; bar = 0; beats = 0
    while t < t1 - 0.1:
        m, d = TUNE[i % len(TUNE)]; put(mbox, tine(m, level * (0.9 + 0.1 * rng.uniform())), t)
        if bass and beats % 3 == 0: put(mbox, tine(BASS[bar % len(BASS)], level * 0.5, 2.4), t); bar += 1
        t += d * beat; i += 1; beats += d
# a: the hook - the waltz over the town at dusk; it stops dead at "last night"; a drone; the turn = a deep thud + crunch
LN = W(r'last', 2.4); TURN = W(r'turned', R['a_turn']) - 0.1
waltz(0.1, LN - 0.05, 1.0); chord([50, 57, 62], 0.0, LN - 0.2, 1.2, 0.5, 900, 0.9)
chord([38, 45], LN, R['a_puddle'], 0.4, 1.0, 300, 1.2); put(fx, thud(0.9, 2.6), TURN + 0.3)
for k in range(10): put(fx, crunch(0.35, 0.1), TURN + 0.25 + k * 0.09 + rng.uniform(0, 0.03))
for k in range(9): put(fx, crunch(0.3), W(r'walked', R['a_inside'] - 0.6) - 0.2 + k * 0.18 + rng.uniform(0, 0.04)); put(fx, thud(0.15, 0.3), W(r'walked', R['a_inside'] - 0.6) - 0.2 + k * 0.18)
put(mbox, tine(74, 0.7, 4.0), W(r'Except', R['a_puddle'])); put(mbox, tine(62, 0.4, 4.0), W(r'Except', R['a_puddle']))
# b: the rule - the waltz back, warm (day); it stops on "rule:"; a dark held chord under "never go outside on the longest night"
RU = W(r'rule', R['b_rule'])
waltz(R['b_build'] + 0.1, RU, 0.65, start=0); chord([50, 57, 62, 65], R['b_build'], RU, 1.0, 0.6, 1000, 0.8)
put(mbox, tine(62, 0.6, 3.0), RU + 0.05); chord([38, 45, 50], R['b_night'] - 0.2, R['c_all'] + 0.2, 0.6, 0.8, 350, 1.2); put(fx, thud(0.5, 2.0), W(r'never', R['b_night']))
for k, m in enumerate([69, 68, 69]): put(mbox, tine(m, 0.4, 3.0), W(r'longest', R['b_night']) + k * 0.6)
# c: everybody's snowman - the waltz in F major, light and quick; a sneaky low line for Mrs. Pike
TUNE_F = [(m + 3 if m not in (73, 76) else m + 4, d) for m, d in TUNE]
def waltzF(t0, t1, level):
    t = t0; i = 0
    while t < t1 - 0.1: m, d = TUNE_F[i % len(TUNE_F)]; put(mbox, tine(m, level), t); t += d * BEAT * 0.8; i += 1
waltzF(R['c_all'] + 0.05, R['c_pike'] - 0.1, 0.6)
for k, (ms, t0, t1) in enumerate([([53, 60, 65, 69], R['c_all'], R['c_baker']), ([48, 55, 64, 67], R['c_baker'], R['c_mayor']), ([46, 53, 62, 65], R['c_mayor'], R['c_twins']), ([48, 55, 64, 67], R['c_twins'], R['c_pike'])]):
    chord(ms, t0 - 0.1, t1 + 0.2, 0.5, 0.8, 1000, 0.75)
put(mbox, tine(89, 0.45, 2.5), W(r'crown', R['c_mayor']))
for k, m in enumerate([50, 53, 50, 49, 50, 53, 56, 55]): put(mbox, tine(m, 0.55, 1.2), R['c_pike'] + 0.1 + k * 0.3)
chord([38, 44], R['c_pike'], R['d_leo'] + 0.2, 0.5, 0.8, 300, 0.9)
# d: Leo and the Puddle - tender and slow; the flashback warm; "the pretty ones walk": a hush; "He wasn't.": thud, silence
BEAT2 = 60 / 70
waltz(R['d_leo'] + 0.2, R['d_grandpa'] - 0.2, 0.45, start=0, beat=BEAT2, bass=False)
for (ms, t0, t1) in [([50, 57, 62, 65], R['d_leo'], R['d_tiny']), ([46, 53, 62, 65], R['d_tiny'], R['d_grandpa'])]: chord(ms, t0 - 0.2, t1 + 0.2, 1.0, 1.0, 800, 0.85)
chord([46, 53, 58, 62, 65], R['d_grandpa'] - 0.2, R['d_school'] + 0.2, 1.0, 1.0, 1200, 0.95)
for k, m in enumerate([77, 74, 70, 69]): put(mbox, tine(m, 0.5, 3.0), R['d_grandpa'] + 0.2 + k * 0.45)
chord([45, 52, 57, 60], R['d_school'], R['d_mom'] + 0.1, 0.4, 0.6, 600, 0.85); put(fx, thud(0.35, 1.0), W(r'Puddle', R['d_school']))
chord([38, 44, 50], R['d_mom'], R['d_said'] + 0.1, 0.2, 0.6, 400, 1.0); put(fx, thud(0.55, 1.2), W(r'knock', R['d_mom']))
chord([46, 53, 58, 62], R['d_said'] - 0.1, R['d_never'] + 0.1, 0.8, 0.8, 1000, 0.8)
chord([50, 57, 62], R['d_never'], R['d_joke'], 0.6, 0.8, 600, 0.55); put(mbox, tine(81, 0.35, 3.5), W(r'pretty', R['d_never'] + 1)); put(mbox, tine(80, 0.3, 3.5), W(r'walk', R['d_never']))
chord([50, 57], R['d_joke'], W(r'wasn', R['d_joke']) - 0.1, 0.5, 0.3, 500, 0.7)
HW = W(r'wasn', R['d_joke']); put(fx, thud(1.0, 3.0), HW); chord([26, 38], HW, R['e_closer'] + 0.3, 0.05, 0.8, 200, 1.4)
# e: every morning a little closer - a steady woodblock tick (fixed tempo) under a cold held chord; a thud on each step; noses: a dissonant cluster
for t0 in np.arange(R['e_closer'] + 0.2, R['e_ours'] - 0.3, 60 / 100): put(fx, tick(0.18), t0)
chord([50, 57, 62, 64], R['e_closer'], R['e_steps'] + 0.2, 1.0, 0.8, 700, 0.85)
for w in [W(r'step', R['e_steps']), W(r'two', R['e_steps'])]: put(fx, thud(0.7, 1.4), w); put(fx, crunch(0.6, 0.16), w)
chord([49, 56, 62, 63], R['e_steps'], R['e_noses'] + 0.1, 0.4, 0.8, 800, 0.9)
chord([49, 55, 61, 62, 68], R['e_noses'], R['e_ours'] + 0.1, 0.3, 0.6, 1400, 0.95); put(fx, thud(0.4, 1.2), W(r'pressed', R['e_noses']))
for k, m in enumerate([74, 77, 76, 74]): put(mbox, tine(m, 0.45, 3.0), R['e_ours'] + 0.2 + k * 0.65)
chord([46, 53, 58, 62], R['e_ours'], R['f_night'] + 0.2, 1.0, 1.0, 800, 0.8)
for k, m in enumerate([69, 70, 69, 65, 62]): put(mbox, tine(m, 0.38, 3.0), R['e_melt'] + 0.3 + k * 0.55)
# f: the longest night - deep night drone; the bell at midnight; they turn (thud + crunch), hop (crunch + soft thud), the doors (a wide dark chord)
chord([26, 38, 45], R['f_night'], R['f_mia'] + 0.2, 1.2, 1.0, 300, 1.2)
MN = W(r'midnight', R['f_midnight'])
for k in range(3): put(fx, bell(50, 0.55, 5.0), MN - 0.15 + k * 1.15)
FT = W(r'turned', R['f_midnight']) - 0.1; put(fx, thud(1.0, 3.0), FT + 0.2)
for k in range(16): put(fx, crunch(0.3, 0.1), FT + 0.15 + rng.uniform(0, 0.5))
FW = W(r'walked', R['f_walk']) - 0.2
for k in range(14): put(fx, crunch(0.3), FW + k * 0.17 + rng.uniform(0, 0.04)); put(fx, thud(0.18, 0.3), FW + k * 0.17)
chord([38, 45, 49, 56], W(r'opened', R['f_doors']) - 0.4, R['f_mia'] + 0.2, 0.6, 0.8, 900, 1.0)
for k, m in enumerate([74, 77, 81, 79]): put(mbox, tine(m, 0.5, 3.0), W(r'Mia', R['f_mia']) - 0.2 + k * 0.4)
chord([50, 57, 62, 65], R['f_mia'], R['f_lean'], 0.8, 0.5, 800, 0.8)
LN2 = W(r'leaned', R['f_lean']); chord([37, 49, 50, 56], R['f_lean'] - 0.1, R['g_yards'] + 0.2, 0.3, 0.6, 600, 1.1); put(fx, thud(0.6, 2.0), LN2)
# g: this morning - cold, high, sparse music box in D minor over a pale chord; a sharp high note on "blinked"; Mia's waltz slowed down for "Mia"
chord([50, 57, 62, 69], R['g_yards'], R['g_pink'] + 0.1, 1.0, 0.8, 1500, 0.75)
for k in range(9): put(mbox, tine([86, 81, 84, 79][k % 4], 0.3, 3.0), R['g_yards'] + 0.3 + k * 0.6)
chord([49, 56, 62, 65], R['g_pink'], R['g_mia'] + 0.2, 0.6, 0.8, 1000, 0.85)
BL = W(r'blinked', R['g_pink']); put(mbox, tine(93, 0.75, 3.0), BL); put(fx, thud(0.45, 1.4), BL)
waltz(R['g_mia'] + 0.2, R['h_wait'] - 0.3, 0.38, start=0, beat=60 / 52, bass=False); chord([38, 45, 50], R['g_mia'], R['h_wait'] + 0.2, 1.0, 0.8, 400, 1.0)
# h: the truth - one low wide chord that opens; a lone note for ours
chord([38, 45, 50, 53, 57, 60], R['h_wait'], R['h_ours'] + 0.2, 1.0, 0.8, 900, 1.05); put(fx, thud(0.5, 2.2), W(r'move', R['h_wait']))
chord([46, 53, 58, 62], R['h_ours'], R['i_worst'] + 0.1, 0.8, 0.6, 700, 0.8)
for k, m in enumerate([74, 72, 70, 69]): put(mbox, tine(m, 0.4, 3.0), R['h_ours'] + 0.3 + k * 0.6)
# i: what Mom did - a tense held chord; then the waltz in bright D major for the "perfect" one (too bright); it stops dead; the low hold
chord([38, 45, 51], R['i_worst'], R['i_new'] + 0.1, 0.4, 0.6, 450, 1.0); put(fx, thud(0.45, 1.2), W(r'worst', R['i_worst']))
for t0 in np.arange(R['i_mom'] + 0.1, R['i_new'] - 0.2, 60 / 100): put(fx, tick(0.14), t0)
TUNE_D = [(m + (1 if m % 12 in (5, 0) else 0), d) for m, d in TUNE]
t = R['i_new'] + 0.15; i = 0
while t < R['i_looking'] - 0.15: m, d = TUNE_D[i % len(TUNE_D)]; put(mbox, tine(m, 0.55), t); t += d * BEAT * 0.85; i += 1
chord([50, 57, 62, 66, 69], R['i_new'], R['i_looking'], 0.6, 0.2, 1500, 0.8)
put(fx, thud(0.8, 2.4), R['i_looking'] + 0.02); chord([37, 49, 50, 56], R['i_looking'], R['j_ugly'] + 0.3, 0.3, 0.8, 500, 1.1)
# j: the ending - the waltz once more, slow and alone; on "ugly" it turns round: a deep thud and a dead stop, a low ring-out
UG = W(r'ugly', R['j_ugly'])
waltz(R['j_ugly'] + 0.15, UG - 0.4, 0.45, start=0, beat=60 / 66, bass=False); chord([50, 57, 62, 65], R['j_ugly'], UG - 0.2, 1.0, 0.2, 800, 0.85)
put(fx, thud(1.1, 3.2), UG + 0.05); put(fx, crunch(0.6, 0.18), UG); chord([26, 38, 45], UG + 0.05, END + 0.05, 0.05, 2.0, 250, 1.3)
put(mbox, tine(62, 0.4, 5.0), UG + 0.9); put(mbox, tine(61, 0.3, 5.0), UG + 0.9)

mix = 0.55 * mbox + 0.35 * pad + 0.9 * fx
from scipy.signal import fftconvolve
ir = rng.normal(0, 1, int(1.8 * SR)) * np.exp(-np.arange(int(1.8 * SR)) / SR / 0.5); ir = lp(ir, 3500); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = mix + 0.6 * fftconvolve(mix, ir)[:N]
mix = hp(mix, 28)
vsr, v = wavfile.read(os.path.join(CODE, 'public', 'snowmen', 'voice_v1.wav')); v = v.astype(float); v = v / (32768.0 if np.abs(v).max() > 2 else 1.0); v = v if v.ndim == 1 else v.mean(1)
if vsr != SR: v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.3 * SR)); a2 = np.exp(-1 / (2.0 * SR)); s = 0.0
for i in range(0, N, 48):
    tgt = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tgt if tgt > s else a2 * s + (1 - a2) * tgt; g[i:i + 48] = s
duck = 10 ** (-4 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(os.path.join(CODE, 'public', 'snowmen', 'bed_v1_free.wav'), SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
bed = free * duck; wavfile.write(os.path.join(CODE, 'public', 'snowmen', 'bed_v1.wav'), SR, (np.stack([bed, bed], 1) * 32767).astype(np.int16))
print('bed', DUR, 'peak', np.abs(bed).max())
