# 19 TUESDAY score v1 (2026-12-16). No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides,
# no risers - every note holds one fixed pitch; swells are volume only.
# Sol Vista is sunny: a bright marimba tune in C major (my own melody), plucked bass, soft pads, a light shaker. An UNDO is a quick falling
# three-note chime + air; a FORWARD is a rising chime. The same tune comes back every Tuesday (the joke). Old Leo and the dinner go quiet;
# the bubble is one low steady chord. Wednesday: a bell; beep, beep, dead; the burst; then the tune fast with comedy hits for everything
# that comes back; sorry is soft; the stare is silence; Click - white - and the tune's pickup leads straight back into the start (it loops).
# Writes code/public/tuesday/bed_v1.wav (ducked), bed_v1_free.wav and code/out/tu_audio/mix_v1.wav (voice + bed).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/tuesday'
WJ = json.load(open(f'{ROOT}/tuesday/words.json')); WORDS = WJ['words']; END = WJ['end']
TL = open(f'{ROOT}/code/src/videos/19_tuesday/timeline.ts').read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); rng = np.random.default_rng(19)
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
def chord(ms, t0, t1, att=1.0, rel=1.5, cut=900, level=1.0): put(pad, level * padtone(ms, max(0.2, t1 - t0) + rel, att, rel, cut), t0)
def marimba(m, level=1.0, d=0.45):   # wooden bar: fundamental + 4th partial, short
    n = int((d + 0.25) * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.4 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / (d * 0.12)) + 0.15 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (d * 0.4))
    return level * y * env(n, 0.002, 1e9, 1, 0.05)
def shaker(level=1.0):
    n = int(0.09 * SR); t = np.arange(n) / SR; return level * bp(rng.normal(0, 1, n), 5000, 11000) * np.exp(-t / 0.02) * env(n, 0.008, 1e9, 1, 0.02)
def undo_fx(t0, level=1.0):   # falling chime (three fixed notes) + a soft air swell
    for k, m in enumerate([91, 86, 79]): put(fx, celesta(m, 0.45 * level, 0.6), t0 + k * 0.06)
    put(fx, shimmer(0.25 * level, 0.6), t0 - 0.1)
def fwd_fx(t0, level=1.0):    # rising chime
    for k, m in enumerate([79, 84, 91]): put(fx, celesta(m, 0.45 * level, 0.6), t0 + k * 0.06)
    put(fx, shimmer(0.25 * level, 0.6), t0 - 0.05)
def beep(t0, m=93, d=0.12, level=0.5):
    n = int(d * SR); t = np.arange(n) / SR; put(fx, level * np.sin(2 * np.pi * mf(m) * t) * env(n, 0.003, 1e9, 1, 0.01), t0)
def pop(t0, level=0.6):       # a cartoon pop (short noise burst + a fixed low knock)
    n = int(0.25 * SR); t = np.arange(n) / SR; put(fx, level * (0.6 * bp(rng.normal(0, 1, n), 600, 4000) * np.exp(-t / 0.015) + np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.05)), t0)
def smash(t0, level=0.8):     # many vases at once: a thump + a shower of glass ticks
    n = int(1.6 * SR); t = np.arange(n) / SR; y = 0.6 * lp(rng.normal(0, 1, n), 900) * np.exp(-t / 0.12) + 0.6 * np.sin(2 * np.pi * 60 * t) * np.exp(-t / 0.2)
    for _ in range(140):
        i = rng.integers(0, int(1.1 * SR)); L = rng.integers(80, 400); y[i:i + L] += rng.uniform(0.05, 0.3) * hp(rng.normal(0, 1, L), 5000) * np.exp(-np.arange(L) / (L * 0.2)) * np.exp(-i / SR / 0.5)
    put(fx, level * y / np.abs(y).max(), t0)
def hiss(t0, t1, level=0.4, lo=900, hi=5000, att=0.15, rel=0.2):   # running liquid (filtered noise, volume swell only)
    n = int((t1 - t0) * SR); put(fx, level * bp(rng.normal(0, 1, n), lo, hi) * env(n, att, 1e9, 1, rel), t0)

BEAT = 60 / 116
C, AMI, F, G = [48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]
TUNE = [(72, 0.5), (76, 0.5), (79, 1), (81, 0.5), (79, 0.5), (76, 1), (74, 0.5), (76, 0.5), (77, 1), (76, 0.5), (74, 0.5), (72, 1),
        (72, 0.5), (76, 0.5), (79, 1), (84, 1), (83, 0.5), (81, 0.5), (79, 1), (77, 0.5), (76, 0.5), (74, 1), (72, 1.5), (None, 0.5)]
BASS = [36, 33, 29, 31]
def tune(t0, t1, level=1.0, beat=BEAT, bass=True, shake=True, oct_=0, inst=marimba, start=0):
    t = t0; i = start; nb = 0.0
    while t < t1 - 0.08:
        m, d = TUNE[i % len(TUNE)]
        if m: put(mel, inst(m + oct_, level * (0.9 + 0.1 * rng.uniform())), t)
        if bass and abs(nb % 2) < 1e-6: put(mel, pluck(BASS[int(nb // 2) % 4], level * 0.55), t)
        if shake: put(fx, shaker(0.08 * level), t + d * beat * 0.5)
        t += d * beat; i += 1; nb += d
def chords(t0, t1, seq, level=0.5, each=BEAT * 4, cut=900):
    t = t0; k = 0
    while t < t1 - 0.2: chord(seq[k % len(seq)], t, min(t1, t + each), 0.25, 0.6, cut, level); t += each; k += 1

UNDO = [5.16, 7.344, 9.432, 11.72, 12.42, 13.112, 14.92, 15.72, 16.27, 16.66, 18.72, 53.15, 54.45]
FWD = [25.56, 27.692, 28.884, 30.69, 32.34, 35.922, 38.498, 56.81]
H = dict(fwd=83.76, wed=W(r'Wednesday', 84.5), beep1=87.25, beep2=87.81, dead=88.33, burst=89.77, vbreak=95.49, peed=97.17, forty=98.46, sec=99.96,
         hair1=101.39, hair2=102.43, flew=103.9, sorry=111.68, smile=114.35, click=117.88)
for tu in UNDO: undo_fx(tu)
for tf in FWD: fwd_fx(tf)
# a-b: the sunny town and the undos
tune(0.0, R['c_me'] - 0.05, 0.7); chords(0.0, R['c_me'], [C, AMI, F, G], 0.45)
# c: Leo's forward button - the tune again, a little brighter (an octave up, celesta)
tune(R['c_me'], R['d_problem'] - 0.05, 0.6, oct_=12, inst=celesta); chords(R['c_me'], R['d_problem'], [F, G, C, AMI], 0.45)
# d: the problem - minor, slower, no shaker; "I CAN'T" - a held low chord
tune(R['d_problem'], R['d_cant'] - 0.1, 0.5, beat=60 / 92, shake=False); chords(R['d_problem'], R['d_cant'], [AMI, F, AMI, G], 0.5, 60 / 92 * 4)
chord([33, 45, 52, 57], R['d_cant'], R['e_weird'], 0.2, 0.4, 600, 0.6)
# e: the same Tuesday again (the very same tune, the joke); the night: a soft pad and the clock
tune(R['e_weird'], R['e_never'] - 0.05, 0.6); chords(R['e_weird'], R['e_never'], [C, AMI, F, G], 0.45)
for t0 in np.arange(R['e_never'] + 0.1, R['e_except'], BEAT): put(fx, tick(0.18), t0)
chord([45, 52, 57, 64], R['e_never'], R['e_except'], 0.8, 0.5, 700, 0.5)
# e_except / f: Leo walks on while the town runs back; he grows old - the tune slow on celesta, tender
tune(R['e_except'], R['g_ask'] - 0.1, 0.45, beat=60 / 84, bass=True, shake=False, inst=celesta); chords(R['e_except'], R['g_ask'], [F, C, AMI, G], 0.45, 60 / 84 * 4)
# g: the dinner question - a few notes; the quiet: silence (hole below); curtains, teeth: low plucks; batteries: a thud and a low chord; the bubble: one steady chord
for k, m in enumerate([76, 74, 72]): put(mel, celesta(m, 0.35, 1.6), R['g_ask'] + 0.3 + k * 0.8)
chord([45, 52, 57], R['g_ask'], R['g_quiet'], 0.6, 0.3, 600, 0.45)
for k, tt in enumerate([R['g_curtains'] + 0.3, R['g_teeth'] + 0.3]): put(mel, pluck(40 - k * 2, 0.6), tt)
chord([40, 47, 52], R['g_curtains'], R['g_battery'], 0.4, 0.4, 500, 0.45)
put(fx, thud(0.5, 1.3), W(r'die', 73.5) + 0.05)
put(fx, hum(R['h_stupid'] - R['g_battery'] + 0.6, 0.6), R['g_battery'] + 0.3); chord([45, 52, 57, 64], R['g_out'], R['h_stupid'], 1.2, 0.6, 700, 0.5)
# h: "something stupid" - a steady pulse, a chord swelling (volume only) up to the press
for t0 in np.arange(R['h_stupid'] + 0.05, H['fwd'] - 0.05, BEAT / 2): put(fx, tick(0.16 + 0.12 * (t0 - R['h_stupid']) / (H['fwd'] - R['h_stupid'])), t0)
n = int((H['fwd'] - R['h_stupid']) * SR); sw = np.linspace(0, 1, n) ** 2; put(pad, 0.7 * padtone([43, 50, 55, 59, 62], n / SR + 0.3, 0.3, 0.3, 900)[:n] * sw, R['h_stupid'])
# the press: forward chime + a big hit; Wednesday: a bell
fwd_fx(H['fwd'], 1.4); put(fx, thud(0.8, 1.6), H['fwd']); chord([36, 48, 55, 60, 64], H['fwd'], R['h_wed'] + 0.4, 0.02, 0.8, 1400, 0.7)
put(fx, ding(0.9), H['wed'])
# beep... beep... dead (the music holds a low chord, then stops)
chord([41, 48, 53], R['h_beep'], H['dead'], 0.3, 0.2, 600, 0.4)
beep(H['beep1']); beep(H['beep2']); beep(H['dead'], 81, 0.18, 0.5); beep(H['dead'] + 0.2, 76, 0.45, 0.45)
# everything comes back: the bubble pops; then the tune fast and loud with every mistake landing
put(fx, thud(1.0, 2.0), H['burst']); smash(H['burst'] + 0.02, 0.6); put(fx, shimmer(0.7, 1.4), H['burst'] - 0.3)
chord([36, 43, 48, 55], H['burst'], R['h_pancakes'], 0.02, 0.6, 1200, 0.6)
tune(R['h_pancakes'], R['h_sorry'] - 0.05, 0.75, beat=60 / 138); chords(R['h_pancakes'], R['h_sorry'], [C, F, G, C], 0.5, 60 / 138 * 4)
for k in range(46): put(fx, thud(0.12, 0.35), 91.2 + k * 0.053 + rng.uniform(0, 0.04))   # pancakes landing
for k in range(30): put(fx, celesta(84 + (k % 5) * 2, 0.06, 0.2), 93.95 + k * 0.02)   # vases popping back (tiny ticks)
smash(H['vbreak'], 0.9)
hiss(H['peed'] + 0.05, H['forty'], 0.06); hiss(H['forty'], H['sec'], 0.18, 600, 4500, 0.4, 0.1); hiss(H['sec'], 100.5, 0.4, 300, 3500, 0.05, 0.25); put(fx, thud(0.6, 1.2), H['sec'])
pop(H['hair1'], 0.7); pop(H['hair2'], 0.8)
for k in range(70): put(fx, tick(0.12), H['flew'] + k * 0.028)   # teeth chattering
for k in range(8): put(fx, celesta(96, 0.05, 0.1), 106.6 + k * 0.33)   # the wipe squeak
# sorry: soft and warm; the stare: silence; the smile: three cheeky notes; the button up: one chime; Click: the forward chime, then the white
chords(R['h_sorry'], R['i_look'], [F, C], 0.5, 1.8, 700)
for k, m in enumerate([72, 76, 79]): put(mel, marimba(m, 0.5), H['smile'] + k * 0.16)
put(mel, celesta(84, 0.4, 1.2), 115.1)
chord([48, 55, 60], R['i_skip'], H['click'], 0.4, 0.2, 700, 0.35)
fwd_fx(H['click'], 1.5); put(fx, shimmer(0.8, 1.0), H['click'] - 0.05)
# the pickup back into bar one (the film loops into its own start)
for k, (m, d) in enumerate([(67, 0.5), (69, 0.5)]): put(mel, marimba(m, 0.65), END - 2 * BEAT * 0.5 + k * BEAT * 0.5)
mix = 0.55 * mel + 0.4 * pad + 0.85 * fx
ir = rng.normal(0, 1, int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR / 0.35); ir = lp(ir, 4500); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = hp(mix + 0.45 * fftconvolve(mix, ir)[:N], 30)
def hole(a, b, floor=0.0, ramp=0.12):
    i0, i1 = int(a * SR), int(b * SR); r = int(ramp * SR); g = np.ones(N); g[i0:i1] = floor
    g[max(0, i0 - r):i0] = np.linspace(1, floor, i0 - max(0, i0 - r)); g[i1:i1 + r] = np.linspace(floor, 1, len(g[i1:i1 + r])); return g
mix *= hole(R['g_quiet'] + 0.1, R['g_curtains'] - 0.05, 0.05, 0.3)       # the kitchen went quiet
mix *= hole(H['dead'] + 0.7, H['burst'] - 0.35, 0.0, 0.2)                # dead... silence before it all comes back
mix *= hole(R['i_look'] + 0.2, H['smile'] - 0.05, 0.0, 0.4)              # everyone stares
mix *= hole(H['click'] + 0.5, END - 0.6, 0.0, 0.25)                      # the white
vsr, v = wavfile.read(f'{PUB}/voice_v1.wav'); v = v.astype(float) / 32768.0; v = v if v.ndim == 1 else v.mean(1)
if vsr != SR: v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.3 * SR)); a2 = np.exp(-1 / (2.0 * SR)); s = 0.0
for i in range(0, N, 48):
    tgt = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tgt if tgt > s else a2 * s + (1 - a2) * tgt; g[i:i + 48] = s
duck = 10 ** (-5 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(f'{PUB}/bed_v1_free.wav', SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
bed = free * duck; wavfile.write(f'{PUB}/bed_v1.wav', SR, (np.stack([bed, bed], 1) * 32767).astype(np.int16))
vo = v / (np.abs(v).max() + 1e-9) * 0.89; m2 = vo + 0.42 * bed; m2 /= max(1.0, np.abs(m2).max() / 0.97)
os.makedirs(f'{ROOT}/code/out/tu_audio', exist_ok=True); wavfile.write(f'{ROOT}/code/out/tu_audio/mix_v1.wav', SR, (np.stack([m2, m2], 1) * 32767).astype(np.int16))
print('bed', round(DUR, 2), 'peak bed', round(float(np.abs(bed).max()), 3), 'mix peak', round(float(np.abs(m2).max()), 3))
