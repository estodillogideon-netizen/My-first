import os, subprocess, json, re
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
WJ = json.load(open(os.path.join(HERE, 'words.json'))); WORDS = WJ['words']; END = WJ['end']
TL = open(os.path.join(HERE, 'timeline.ts')).read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 44100; DUR = END + 0.05; N = int(DUR * SR); T = np.arange(N) / SR
rng = np.random.default_rng(13)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def auto(keys): k = np.array(keys, float); return np.interp(T, k[:, 0], k[:, 1])
def put(bus, sig, t0):
    i = int(t0 * SR)
    if i >= len(bus): return
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(bus) - i); bus[i:i + n] += sig[:n]
def env(n, a, d, sustain=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (sustain + (1 - sustain) * np.exp(-t / max(d, 1e-4)))
    if rel: e *= np.clip((n / SR - t) / rel, 0, 1)
    return e
def saw(f, n, ph=0.0): return 2 * ((f * np.arange(n) / SR + ph) % 1.0) - 1
def words(rx, t0=0, t1=1e9): return [w[1] for w in WORDS if re.search(rx, w[0], re.I) and t0 <= w[1] <= t1]

# ---------------------------------------------------------------- instruments
def pluck(m, dur=1.4, bright=0.5):   # Karplus-Strong string (a dark harp / nylon pluck, not a bell)
    f = mf(m); P = int(SR / f); n = int(dur * SR); g = 0.996 - 0.004 * (1 - bright)
    x = np.zeros(n); x[:P] = lp(rng.uniform(-1, 1, P), 1500 + 5000 * bright)
    a = np.zeros(P + 2); a[0] = 1; a[P] = -g / 2; a[P + 1] = -g / 2
    y = lfilter([1], a, x); y = lp(y, 2600 + 3000 * bright); return y * env(n, 0.002, 9, 1, 0.15) / (np.abs(y).max() + 1e-9)
def padtone(ms, dur, att=1.2, rel=1.6, cut=1100):
    n = int(dur * SR); y = np.zeros(n)
    for m in ms:
        for det in (-0.09, 0.0, 0.08): y += saw(mf(m) * 2 ** (det / 12), n, rng.uniform())
    y = lp(y, cut, 3) / (3 * len(ms)); return y * env(n, att, 1e9, 1, rel)
def bassnote(m, dur=0.28, cut=520):
    n = int(dur * SR); y = saw(mf(m), n) + 0.5 * np.sin(2 * np.pi * mf(m - 12) * np.arange(n) / SR)
    return lp(y, cut, 3) * env(n, 0.004, 0.16, 0.25, 0.06)
def kick(level=1.0, f0=110, f1=42, d=0.32):
    n = int(0.6 * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t / 0.04)
    return level * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d)
def heartbeat(level=1.0): s = np.zeros(int(0.8 * SR)); s[:int(0.6 * SR)] += kick(level, 80, 38, 0.13); s[int(0.2 * SR):] += kick(0.7 * level, 75, 36, 0.12)[:int(0.6 * SR)]; return lp(s, 180)
def boom(level=1.0, d=2.8):
    n = int((d + 0.5) * SR); t = np.arange(n) / SR; f = 26 + 60 * np.exp(-t / 0.12)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.45))
    y += 0.35 * lp(rng.normal(0, 1, n), 900) * np.exp(-t / 0.35); return level * y / np.abs(y).max()
def stab(ms, level=1.0, d=1.6):   # dissonant string-ish stab
    n = int((d + 0.4) * SR); y = np.zeros(n)
    for m in ms:
        for det in (-0.12, 0.1): y += saw(mf(m) * 2 ** (det / 12), n, rng.uniform())
    y = lp(y, 2400, 2) * env(n, 0.01, d * 0.4, 0, 0.3); return level * y / np.abs(y).max()
def riser(dur, level=1.0, f0=180, f1=1400):
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; f = f0 * (f1 / f0) ** (k ** 1.6)
    y = 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * np.sin(2 * np.pi * np.cumsum(f * 1.498) / SR)
    y += hp(rng.normal(0, 1, n), 1800) * 0.8; return level * y * k ** 2.2
def swell(ms, dur=2.0, level=1.0):   # reverse-reverb swell that ends ON the beat
    y = padtone(ms, dur, att=0.01, rel=0.05, cut=2200) * np.exp(-np.arange(int(dur * SR)) / SR / (dur * 0.35)); return level * y[::-1]

# ---------------------------------------------------------------- extra instruments
def tick(level=1.0, f=3200):
    n = int(0.05 * SR); t = np.arange(n) / SR; return level * hp(rng.normal(0, 1, n), f) * np.exp(-t / 0.006)
def mbox(m, dur=1.6, level=1.0):   # music box: sine + 3rd partial, fast decay, a little detune
    n = int(dur * SR); t = np.arange(n) / SR; f = mf(m) * 1.002
    y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.12) + 0.15 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.05)
    return level * y * env(n, 0.002, 0.55, 0.0, 0.1)
def whistle(ms, t0s, durs, level=1.0):   # a boy's whistle: sine + breath, vibrato, glide
    out = np.zeros(int((t0s[-1] + durs[-1] + 0.3) * SR))
    for m, a, d in zip(ms, t0s, durs):
        n = int(d * SR); t = np.arange(n) / SR; f = mf(m) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.05 * hp(rng.normal(0, 1, n), 3000)
        put(out, y * env(n, 0.03, 1e9, 1, 0.06), a)
    return level * out
def choir(ms, dur, level=1.0, cut=1600):   # "aah": stacked detuned sines with slow vibrato + formant-ish lowpass
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in ms:
        for det in (-0.07, 0.0, 0.06): y += np.sin(2 * np.pi * mf(m) * 2 ** (det / 12) * t + 0.03 * np.sin(2 * np.pi * 5 * t + det * 40))
    y = lp(y, cut, 2); return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.8, 1e9, 1, 1.0)
def growl(dur, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = lp(rng.normal(0, 1, n), 160, 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))
    y += 0.5 * saw(38, n) * lp(np.abs(rng.normal(0, 1, n)), 30); return level * lp(y, 300) / (np.abs(y).max() + 1e-9) * env(n, 0.15, 1e9, 1, 0.4)
def sniff(level=1.0):
    n = int(0.22 * SR); t = np.arange(n) / SR; y = sosfilt(butter(2, [700, 2600], 'band', fs=SR, output='sos'), rng.normal(0, 1, n)); return level * y / np.abs(y).max() * np.sin(np.pi * t / t[-1]) ** 2
def creak(dur=0.9, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = 90 + 60 * np.sin(2 * np.pi * 1.3 * t) ** 2; pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.97).astype(float)
    y = sosfilt(butter(2, [400, 1800], 'band', fs=SR, output='sos'), pulses + 0.05 * rng.normal(0, 1, n)); return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.05, 1e9, 1, 0.2)


def wind(dur, level=1.0, f0=500, f1=1800, rate=0.23):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n); m = 0.6 + 0.4 * np.sin(2 * np.pi * rate * t + 1) * np.sin(2 * np.pi * rate * 2.7 * t)
    y = sosfilt(butter(2, [f0, f1], 'band', fs=SR, output='sos'), x) * m; return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.6, 1e9, 1, 0.8)
def thud(level=1.0): return lp(kick(level, 140, 45, 0.12) + 0.4 * lp(rng.normal(0, 1, int(0.6 * SR)), 600) * np.exp(-np.arange(int(0.6 * SR)) / SR / 0.06), 900)
def snapfx(level=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR; y = hp(rng.normal(0, 1, n), 2500) * np.exp(-t / 0.025) + 0.6 * np.sin(2 * np.pi * 1800 * t * np.exp(-t * 8)) * np.exp(-t / 0.05)
    return level * y / np.abs(y).max()
def clank(level=1.0):
    n = int(1.2 * SR); t = np.arange(n) / SR; y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in ((420, 0.4), (1130, 0.25), (2270, 0.12), (3310, 0.08))); return level * y / np.abs(y).max()


def knockfx(level=1.0, big=False):   # a fist on a wooden door: low thump + a short woody click
    n = int((0.9 if big else 0.35) * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(95 + 120 * np.exp(-t / 0.015)) / SR) * np.exp(-t / (0.12 if big else 0.05))
    y += 0.5 * sosfilt(butter(2, [500, 2500], 'band', fs=SR, output='sos'), rng.normal(0, 1, n)) * np.exp(-t / 0.012)
    if big: y += 0.6 * lp(rng.normal(0, 1, n), 300) * np.exp(-t / 0.25)
    return level * y / np.abs(y).max()
def click(level=1.0): n = int(0.04 * SR); return level * hp(rng.normal(0, 1, n), 2000) * np.exp(-np.arange(n) / SR / 0.004)
def shimmer(dur, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in (81, 84, 88, 93, 96): y += np.sin(2 * np.pi * mf(m) * t + rng.uniform() * 6) * (0.5 + 0.5 * np.sin(2 * np.pi * (6 + m % 5) * t))
    return level * y / np.abs(y).max() * env(n, dur * 0.6, 1e9, 1, dur * 0.35)
pad = np.zeros(N); pl = [np.zeros(N), np.zeros(N)]; bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N); drone = np.zeros(N); air = np.zeros(N)
CH = {'Am': [45, 52, 57, 60], 'F': [41, 48, 53, 57], 'Dm': [50, 53, 57], 'E': [40, 52, 56, 59], 'C': [48, 52, 55, 60], 'G': [43, 50, 55, 59], 'Bb5': [46, 53, 58], 'Cm': [48, 51, 55]}
def HIT(t, ch='Am', lvl=0.8, d=2.0): put(fx, swell(CH[ch], 0.9, 0.45), t - 0.9); put(fx, boom(lvl, d), t)
def W(rx, t0=0, t1=1e9, d=None):
    w = words(rx, t0, t1)
    if w: return w[0]
    assert d is not None, 'word not found: %s %s-%s' % (rx, t0, t1); return d

# A lullaby ("hush, little town") on a music box, A minor.  (midi, beats)
LULL = [(76, 1), (72, 1), (74, 1), (71, 1), (72, 2), (69, 2), (71, 1), (72, 1), (74, 1), (76, 1), (74, 2), (71, 2)]
def lullaby(t0, beat=0.42, level=0.35, n=99, tr=0, detune=0.0, bus=None):
    t = t0
    for k, (m, b) in enumerate(LULL[:n]):
        put(bus if bus is not None else pl[k % 2], level * mbox(m + tr + (detune * ((k * 7) % 3 - 1)), 1.8), t); t += b * beat
    return t
def clock(t0, t1, period=1.0, level=0.25):
    k = 0; t = t0
    while t < t1: put(fx, tick(level * (1 if k % 2 == 0 else 0.7), 3400 if k % 2 == 0 else 2600), t); t += period / 2; k += 1
def bell(m, level=1.0, d=4.0):   # church / clock bell: inharmonic partials
    n = int(d * SR); t = np.arange(n) / SR; f = mf(m); y = np.zeros(n)
    for mul, a, dd in ((0.5, 0.6, 1.0), (1.0, 1.0, 0.7), (1.19, 0.5, 0.5), (1.5, 0.35, 0.4), (2.0, 0.4, 0.3), (2.74, 0.2, 0.2)):
        y += a * np.sin(2 * np.pi * f * mul * t) * np.exp(-t / (d * dd * 0.45))
    return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.003, 1e9, 1)
def hum(dur, f=55, level=1.0):   # machine hum: low saw through lowpass + 2nd harmonic wobble
    n = int(dur * SR); t = np.arange(n) / SR
    y = lp(saw(f, n) + 0.5 * saw(f * 2.01, n), 400) * (0.8 + 0.2 * np.sin(2 * np.pi * 2.3 * t))
    return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.3, 1e9, 1, 0.5)
def blip(m, level=1.0): n = int(0.09 * SR); t = np.arange(n) / SR; return level * np.sign(np.sin(2 * np.pi * mf(m) * t)) * np.exp(-t / 0.025) * 0.5
def beep(dur, m=93, level=1.0): n = int(dur * SR); t = np.arange(n) / SR; return level * 0.4 * np.sin(2 * np.pi * mf(m) * t) * env(n, 0.005, 1e9, 1, 0.05)
def ring(dur, level=1.0): n = int(dur * SR); t = np.arange(n) / SR; return level * 0.3 * np.sin(2 * np.pi * 4100 * t) * np.exp(-t / (dur * 0.4))
def whoosh(dur=0.7, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = rng.normal(0, 1, n); f = 300 + 2500 * np.sin(np.pi * t / dur)
    out = np.zeros(n); seg = int(0.02 * SR)
    for i in range(0, n, seg): out[i:i + seg] = sosfilt(butter(2, [max(80, f[i] * 0.6), f[i] * 1.4], 'band', fs=SR, output='sos'), y[i:i + seg])
    return level * out / (np.abs(out).max() + 1e-9) * np.sin(np.pi * t / dur) ** 2
def servo(dur=1.2, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = 180 + 120 * np.sin(np.pi * t / dur)
    y = saw(1, n) * 0; y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + rng.normal(0, 0.3, n)
    return level * lp(y, 1400) * env(n, 0.05, 1e9, 1, 0.15)


# ---------------------------------------------------------------- 0 - 8.3  midnight: the clock, the chime, the doors
put(air, wind(8.5, 0.35, 200, 800, 0.12), 0.0)
clock(0.0, 1.0, 1.0, 0.3)
put(fx, bell(57, 0.6, 4.5), 0.9); put(fx, bell(57, 0.35, 3.5), 2.4)
put(pad, 0.5 * padtone([45, 52, 60], 4.2, att=1.0, cut=600), 0.6)
put(pad, 0.5 * padtone([41, 48, 57], 3.6, att=0.8, cut=600), 4.6)
for k, t in enumerate((1.0, 1.7, 2.3, 2.9, 3.6, 4.3)): put(fx, creak(0.9, 0.22 - 0.02 * k), t + 0.05 * k)
lullaby(1.2, 0.42, 0.33, 12)
put(fx, riser(1.6, 0.18, 120, 600), 4.4)
for t in np.arange(1.6, 8.2, 0.58): put(drums, 0.45 * thud(0.25), t)   # the town's slow footsteps
put(fx, swell(CH['F'], 1.0, 0.35), 5.0)
put(pad, 0.45 * padtone([41, 48, 53, 57], 2.5, att=0.6, cut=700), 6.0)
put(fx, 0.5 * mbox(81, 2.0), W(r'remembers', 8, 11, 9.5))

# ---------------------------------------------------------------- 8.3 - 27.3  morning, then the examples (playful-creepy)
put(pad, 0.45 * padtone([48, 55, 60, 64], 2.6, att=0.3, cut=1400), 8.3)   # morning lift (C major)
put(fx, shimmer(1.6, 0.3), 8.3)
EX = [(10.6, 'Am'), (12.8, 'F'), (14.33, 'C'), (16.2, 'E'), (17.5, 'Am'), (20.0, 'Dm'), (21.87, 'F'), (24.0, 'E'), (25.0, 'Am')]
for i, (t0, c) in enumerate(EX):
    t1 = EX[i + 1][0] if i + 1 < len(EX) else 27.3
    put(bass, bassnote(CH[c][0] - 12 + 12, (t1 - t0) * 0.9, 380), t0)
    put(pad, 0.32 * padtone(CH[c], t1 - t0 + 0.4, att=0.25, rel=0.5, cut=900), t0)
    beat = 0.34; k = 0; t = t0
    while t < t1 - 0.1:   # pizzicato walking pattern
        m = CH[c][[0, 2, 1, 3, 2, 1][k % 6] % len(CH[c])] + 12
        put(pl[k % 2], (0.32 if k % 2 == 0 else 0.22) * pluck(m, 0.9, 0.4), t); t += beat; k += 1
    put(fx, 0.25 * mbox(CH[c][-1] + 24, 1.4), t0 + 0.02)
put(fx, 0.35 * tick(1.0, 2200), W(r'bread', 11, 14, 13.5))
put(fx, 0.25 * whoosh(0.5, 1), W(r'runs', 20, 21.6) - 0.1)
for k in range(8): put(drums, thud(0.25), 20.0 + k * 0.23)   # Kim's running feet
put(fx, 0.25 * knockfx(0.6), W(r'letters', 21, 24, 23.0) + 0.1)
put(fx, 0.4 * mbox(70, 2.0), W(r'nobody', 23, 25, 24.2) + 0.1)   # sour note
put(fx, swell(CH['Am'], 1.0, 0.3), 26.3)

# ---------------------------------------------------------------- 27.3 - 31.3  the rule
RULE = W(r'rule', 27, 29.5, 28.0)
put(fx, stab([45, 46, 52, 57], 0.75, 1.8), 27.3); put(fx, boom(0.6, 2.0), 27.3)
NEV = W(r'never', 28.5, 30, 28.75)
put(pad, 0.5 * choir([57, 60, 64], 2.6, 0.7, 1200), NEV)
put(fx, 0.35 * mbox(76, 2.2), NEV); put(fx, 0.3 * mbox(75.6, 2.2), NEV + 0.9)

# ---------------------------------------------------------------- 31.3 - 41.3  Kai (tender theme)
KT = [(45, 'Am'), (41, 'F'), (48, 'C'), (43, 'G'), (45, 'Am'), (41, 'F'), (40, 'E')]
for k, (b, c) in enumerate(KT):
    t0 = 31.3 + k * 1.43
    put(bass, 0.7 * bassnote(b, 1.3, 300), t0); put(pad, 0.38 * padtone(CH[c], 1.8, att=0.4, rel=0.8, cut=800), t0)
lullaby(31.35, 0.48, 0.24, 12, tr=-12)
put(fx, 0.25 * stab([57, 58, 64], 0.5, 1.2), W(r'Zombie', 36, 37.5, 36.6))
put(fx, 0.2 * tick(1.0, 2600), 38.1)

# ---------------------------------------------------------------- 41.3 - 50.2  the night, the stairs, following
HEAR = W(r'hear', 41.5, 42.6)
put(fx, creak(1.4, 0.4), HEAR + 0.1)
put(pad, 0.4 * padtone([45, 46, 52], 6.0, att=1.5, cut=420), 42.6)
clock(42.6, 46.6, 1.0, 0.15)
for k in range(6): put(drums, 0.9 * thud(0.35), 42.95 + k * 0.62)   # stairs
put(fx, 0.3 * creak(0.8, 0.5), 44.5)
put(fx, riser(2.2, 0.35, 120, 1200), W(r'followed', 48, 50, 48.6) - 1.6)
put(air, wind(3.4, 0.6, 300, 1500, 0.3), 46.7)
HIT(48.95, 'Dm', 0.85, 2.4)
for k in range(3): put(drums, heartbeat(0.55), 49.4 + k * 0.85)

# ---------------------------------------------------------------- 50.2 - 67.2  the factory
put(drone, hum(17.0, 55, 1.0), 50.2)
BPM = 0.43
for k in range(int(16.9 / BPM)):
    t = 50.2 + k * BPM
    put(drums, kick(0.55 if k % 2 == 0 else 0.3, 90, 40, 0.18), t)
    if k % 4 == 2: put(fx, 0.28 * clank(0.8), t + 0.02)
    if k % 2 == 1: put(fx, 0.18 * click(1.0), t)
for k in range(24): put(fx, 0.18 * knockfx(0.5), 50.4 + k * 0.29 + 0.05 * (k % 3))   # hammering
prog = ['Am', 'F', 'Dm', 'E']
for k in range(4): put(pad, 0.35 * padtone(CH[prog[k]], 1.85, att=0.3, rel=0.5, cut=700), 50.2 + k * 1.72); put(bass, 0.8 * bassnote(CH[prog[k]][0], 1.6, 320), 50.2 + k * 1.72)
for c, t in (('C', W(r'street', 53, 54.5, 53.3)), ('Am', W(r'school', 54, 55, 54.2)), ('F', W(r'kitchen', 54.5, 56, 55.0))): put(fx, 0.35 * mbox(CH[c][-1] + 12, 1.4), t)
put(fx, riser(1.2, 0.4, 150, 1300), 55.8)
MACH = W(r'machine', 56.5, 57.6, 56.98); HIT(MACH, 'Am', 0.95, 2.6)
put(fx, whoosh(0.8, 0.5), 57.95)
COP = W(r'Copies', 58.6, 60, 59.1); put(fx, stab([45, 51, 52, 58], 0.8, 1.8), COP); put(pad, 0.4 * choir([57, 60, 63], 2.8, 0.8, 1100), COP)
put(fx, bell(45, 0.75, 5.0), 61.99); put(fx, bell(45, 0.4, 4.0), 63.4)
put(pad, 0.4 * padtone([45, 52, 57], 5.0, att=0.8, cut=520), 62.0)
STAY = W(r'stay', 65, 67, 66.2); put(fx, stab([38, 44, 50], 0.65, 2.0), STAY); put(fx, boom(0.6, 2.0), STAY)

# ---------------------------------------------------------------- 67.2 - 76.6  crisis
for k in range(4): put(drums, heartbeat(0.7), 67.2 + k * 0.75)
put(pad, 0.4 * padtone([45, 46, 51], 2.6, att=0.3, cut=500), 67.2)
TURN = W(r'turned', 69.2, 70.5, 69.8); put(fx, servo(1.3, 0.55), TURN - 0.2); put(fx, riser(TURN + 0.9 - 69.0, 0.45, 100, 1400), 69.0)
ME = W(r'^me', 70.2, 71.6, 70.8); HIT(ME, 'Dm', 0.9, 2.2)
put(drone, hum(3.6, 110, 0.8), 71.8)   # beam hum
for k in range(4): put(drums, heartbeat(0.55), 71.9 + k * 0.62)
for k in range(14): put(fx, blip(84 + (k * 5) % 12, 0.3), 73.5 + k * 0.13)   # dream scan data
put(pad, 0.4 * choir([57, 60, 64], 1.9, 0.6, 1200), 73.5)
put(fx, beep(1.15, 93, 0.55), 75.42)   # flatline
for k in range(3): put(fx, 0.45 * stab([69, 70], 0.6, 0.25), 75.45 + k * 0.38)   # alarm
put(fx, riser(1.0, 0.45, 200, 2400), 75.65)
BOOM = R['t_boom'] + 0.15
put(fx, boom(1.0, 3.2), BOOM); put(fx, stab([33, 45, 46, 52], 1.0, 2.6), BOOM); put(fx, 0.6 * clank(1.0), BOOM + 0.05)
put(fx, ring(3.0, 0.4), 78.0)

# ---------------------------------------------------------------- 79 - end  asleep; the slippers
put(pad, 0.42 * padtone([48, 55, 60, 64], 4.4, att=1.2, cut=900), 79.0)
lullaby(79.3, 0.36, 0.3, 12)
put(fx, shimmer(2.5, 0.25), 79.0)
put(pad, 0.42 * padtone([45, 52, 57], 4.5, att=0.8, cut=520), 83.3)
lullaby(83.4, 0.4, 0.26, 7, detune=0.35)
ST = W(r'stairs', 84, 86, 84.83)
put(fx, stab([33, 45, 46, 52, 57], 0.85, 2.6), ST + 0.15); put(fx, boom(0.75, 2.6), ST + 0.15)

# ---------------------------------------------------------------- mix
drone[:] += 0.35 * (np.sin(2 * np.pi * 27.5 * T) * 0.5 + lp(rng.normal(0, 1, N), 140) * 0.3)
G = auto([(0, 0), (0.04, 1), (41.3, 1), (41.45, 0.35), (42.6, 1), (END - 0.6, 1), (END, 0)])
DR = auto([(0, 0.3), (8.3, 0.3), (8.5, 0.1), (27.2, 0.1), (27.4, 0.5), (50.1, 0.6), (50.3, 1.0), (76.7, 1.0), (77.5, 0.2), (END - 0.6, 0.2), (END, 0)])
AIR = auto([(0, 1), (END - 0.6, 1), (END, 0)])
def nz(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
L = 0.55 * nz(pad) + 0.75 * nz(pl[0]) + 0.5 * nz(pl[1]) + 0.5 * nz(bass) + 0.55 * nz(drums) + 0.7 * nz(fx)
Rr = 0.55 * nz(pad) + 0.5 * nz(pl[0]) + 0.75 * nz(pl[1]) + 0.5 * nz(bass) + 0.55 * nz(drums) + 0.7 * nz(fx)
dry = [L * G + 0.3 * nz(drone) * DR + 0.2 * nz(air) * AIR, Rr * G + 0.3 * nz(drone) * DR + 0.2 * nz(air) * AIR]
ir_n = int(2.6 * SR); ti = np.arange(ir_n) / SR
send = (0.5 * nz(pad) + 0.6 * nz(pl[0] + pl[1]) + 0.8 * nz(fx)) * G
wet = []
for ch in range(2):
    ir = lp(rng.normal(0, 1, ir_n), 4500) * np.exp(-ti / 0.6); ir[:int(0.012 * SR)] = 0
    w = fftconvolve(send, ir)[:N]; wet.append(w / (np.sqrt(np.mean(w ** 2)) + 1e-9))
mus = np.stack([hp(dry[c] + 0.55 * wet[c], 30) for c in range(2)])
def readwav(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
voice = readwav(os.path.join(ROOT, 'public/sleepwalk/voice_v1.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
w = int(0.03 * SR); vr = np.sqrt(np.convolve(voice ** 2, np.ones(w) / w, 'same'))
speech = (vr > 0.1 * np.percentile(vr[vr > 1e-4], 90)).astype(float)
duck = np.empty(N); a, r, g = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.45 * SR)), 0.0
for i in range(0, N, 64):
    s = speech[i]; g = (a if s > g else r) ** 64 * (g - s) + s; duck[i:i + 64] = g
duck_gain = 10 ** (-6 * duck / 20)
v_rms = np.sqrt(np.mean(voice[speech > 0] ** 2)); m_rms = np.sqrt(np.mean((mus.mean(0) * duck_gain)[speech > 0] ** 2))
music = mus * duck_gain * (v_rms / m_rms) * 10 ** (-12 / 20)
music = np.tanh(music * 1.2) / 1.2
def writewav(p, x):
    x = np.clip(x, -1, 1); st = x if x.ndim == 2 else np.stack([x, x])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', p], input=st.T.astype(np.float32).tobytes(), check=True)
writewav(os.path.join(ROOT, 'public/sleepwalk/bed_v1.wav'), music)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/sleepwalk_mix_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
