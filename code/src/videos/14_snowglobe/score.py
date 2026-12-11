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
# the rest of the story: the lullaby softly over a steady pad (placeholder until the full staging)
lullaby(R['b_rule'], END - 0.5, 0.45, start=19)
for k, t0 in enumerate(np.arange(R['b_rule'], END, 12.0)):
    put(pad, padtone([[57, 64, 69], [53, 60, 65], [50, 57, 62], [52, 59, 64]][k % 4], 13.0, 2.5, 2.5, 700), t0)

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
