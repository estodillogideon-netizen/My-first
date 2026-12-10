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


# ================================================================ 11 THE 3 AM BUS — a horror bed under non-stop narration (2026-12-09)
# C minor / tritone drone, a slow wrong heartbeat, a broken music box for Mia, stabs on every "didn't blink", a running pulse for the
# escape, one warm swell when the bus doors open on the 200 kids, then dread again for the twist. Music sits ~12 dB under the voice.
def wpad(ms, t0, dur, lvl=0.45, cut=650, att=1.2): put(pad, lvl * padtone(ms, dur, att=att, cut=cut), t0)
def beats(t0, t1, period, lvl=0.5):
    t = t0
    while t < t1: put(drums, heartbeat(lvl), t); t += period
def sting(t, lvl=0.8, ms=(36, 42, 48, 49, 55)): put(fx, swell(CH['Cm'], 0.8, 0.3), t - 0.8); put(fx, stab(list(ms), lvl, 2.2), t); put(fx, boom(0.55 * lvl, 2.0), t)
# the long dark under everything
put(air, wind(END + 0.5, 0.3, 160, 700, 0.1), 0.0)
# HOOK 0-11.7: the bus creeps in
wpad([36, 43, 48], 0.0, 7.6, 0.5, 520, 2.5)
put(fx, riser(2.6, 0.12, 90, 400), 4.6)
wpad([36, 42, 48, 51], 7.3, 4.6, 0.5, 700, 0.6)
put(fx, swell(CH['Cm'], 1.0, 0.35), 9.0)
sting(W(r'^never', 9.5, 11.6, 10.2), 0.75)
# 200 KIDS 11.7-19.8: a broken music box
put(pl[0], 0.0 * np.zeros(10), 0)
LULLc = [(75, 1), (72, 1), (74, 1), (71, 1), (72, 2), (67, 2)]
def broken_box(t0, beat=0.5, lvl=0.3, det=0.0):
    t = t0
    for k, (m, b) in enumerate(LULLc): put(pl[k % 2], lvl * mbox(m - 12 + (det if k % 3 == 1 else 0), 2.0), t); t += b * beat
    return t
broken_box(11.9, 0.52, 0.3); broken_box(16.1, 0.55, 0.26, -0.6)
wpad([32, 39, 44], 11.7, 8.3, 0.4, 500, 1.0)
# THE TOWN 19.8-28.1
wpad([36, 43, 47], 19.8, 5.4, 0.42, 560, 0.8)
for t in np.arange(19.9, 21.4, 0.36): put(fx, thud(0.35), t)   # the hammer
clock(23.2, 25.2, 1.0, 0.25)
put(fx, click(0.6), 25.6); put(fx, click(0.5), 26.0); put(fx, click(0.45), 26.4); put(fx, click(0.4), 26.8)   # lights off
put(fx, boom(0.35, 3.0), 27.1)
# ELI / MIA / NOAH 28.1-47.5: tender, then wrong
wpad([44, 51, 56, 60], 28.1, 5.0, 0.38, 900, 1.5)
broken_box(33.3, 0.42, 0.3)
wpad([41, 48, 53, 56], 33.2, 4.2, 0.38, 900, 0.6)
wpad([37, 44, 49, 52], 37.2, 3.8, 0.42, 700, 0.6)
sting(W(r'blinks', 40.5, 42.5, 41.4), 0.55, (37, 43, 49, 50))
wpad([36, 42, 48], 43.6, 4.0, 0.45, 600, 0.6)
put(fx, boom(0.45, 3.0), W(r'gone', 45, 47, 46.4))
# TONIGHT 47.5-61.3: heartbeat; the bus stops at my house
clock(47.5, 49.0, 1.0, 0.3)
beats(48.9, 61.2, 0.95, 0.5)
wpad([36, 43, 48, 51], 48.9, 6.0, 0.48, 650, 1.0)
wpad([35, 42, 47, 50], 54.5, 6.8, 0.5, 700, 1.0)
put(fx, riser(2.2, 0.2, 120, 900), W(r'behind', 59.5, 61.5, 60.1) - 2.1)
sting(W(r'behind', 59.5, 61.5, 60.1) + 0.45, 0.9)
# THE HOUSE 61.3-84.1: Mom, Dad, the windows
beats(61.4, 84.0, 0.72, 0.55)
wpad([36, 42, 48, 54], 61.3, 6.4, 0.5, 600, 0.3)
sting(W(r'^blink', 66, 68, 66.9) + 0.1, 0.8)
sting(W(r'^Dad', 69, 70.5, 69.33) + 0.05, 0.7, (34, 40, 46, 47))
wpad([34, 41, 46, 49], 69.3, 6.5, 0.5, 700, 0.3)
put(fx, riser(1.4, 0.2, 140, 800), 70.9)
sting(72.35, 0.75, (36, 42, 48, 49, 55, 61))
sting(W(r'blinked', 75.5, 77, 75.8) + 0.2, 0.6)
wpad([33, 40, 45, 48], 76.7, 7.5, 0.5, 600, 0.6)
put(fx, riser(3.0, 0.22, 100, 1200), 81.2)
# RUN 84.1-92: the rule broken; every door
put(fx, boom(0.9, 2.2), 84.15)
for t in np.arange(84.2, 91.9, 0.31): put(drums, 0.55 * kick(0.8, 95, 40, 0.18), t)
for t in np.arange(84.36, 91.9, 0.31): put(fx, 0.25 * thud(0.4), t)
wpad([36, 43, 48, 51], 84.1, 3.0, 0.5, 900, 0.1); wpad([39, 46, 51, 54], 87.0, 2.4, 0.55, 1000, 0.1); wpad([41, 48, 53, 56], 89.4, 2.6, 0.55, 1100, 0.1)
sting(W(r'opened', 87.5, 89, 88.3), 0.85)
put(fx, riser(1.8, 0.25, 160, 1400), 90.2)
# THE BUS 92-107.5: a warm swell (they're alive), then the driver
put(fx, boom(0.6, 2.5), 92.0)
put(pad, 0.6 * choir([48, 55, 60, 63], 6.0, 1.0, 1800), 92.8)
wpad([44, 51, 56, 60], 98.4, 4.0, 0.45, 1100, 0.8)
wpad([41, 48, 53, 56], 102.1, 5.4, 0.45, 1100, 0.8)
put(fx, swell(CH['F'], 1.2, 0.3), 103.6)
put(pl[0], 0.35 * mbox(72, 2.2), 103.85); put(pl[1], 0.3 * mbox(79, 2.2), 104.4)
# OUT OF TOWN 107.5-114.8: driving pulse, then the twist
for t in np.arange(107.6, 112.0, 0.36): put(bass, 0.6 * bassnote(36, 0.3), t)
wpad([36, 43, 48, 51], 107.5, 4.8, 0.45, 900, 0.3)
wpad([48, 55, 60], 110.3, 2.6, 0.35, 1200, 0.6)
sting(W(r'^blink', 113.5, 115, 113.9) + 0.1, 1.0, (36, 42, 48, 49, 54, 61))
wpad([33, 39, 45, 48], 114.0, 7.0, 0.55, 600, 0.3)
beats(114.8, 120.5, 0.6, 0.5)
put(fx, riser(3.0, 0.22, 100, 1100), 116.4)
put(fx, boom(0.7, 2.5), W(r'pulled', 119, 120.5, 119.5))
# END 120.8-: the last line, a dead music box, silence, one hit on "blinks"
wpad([36, 42, 48], 120.8, 2.4, 0.4, 500, 0.4)
broken_box(120.9, 0.38, 0.22, -0.8)
sting(W(r'blinks', 123, 125, 123.6) + 0.15, 0.9)

# ================================================================ v2 (2026-12-10): SCARIER. A horror layer on top of v1:
# tremolo strings (a low dissonant cluster that never resolves), a high screeching violin cluster before the reveals, whispers,
# the bus's engine rumbling whenever the bus is near, creaking house, a sub pulse. Music sits ~8 dB under the voice (v1: 12).
def trem(ms, dur, level=1.0, cut=1400, rate=11.0, att=1.5):   # tremolo strings: detuned saws, fast bow tremolo, slow swell
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in ms:
        for det in (-0.12, 0.0, 0.1): y += saw(mf(m) * 2 ** (det / 12), n, rng.random())
    y = lp(y, cut, 2) * (0.55 + 0.45 * np.abs(np.sin(np.pi * rate * t + rng.random())))
    return level * y / (np.abs(y).max() + 1e-9) * env(n, att, 1e9, 1, 0.8)
def screech(dur, level=1.0, m0=84):   # high violin cluster (semitones apart), vibrato widening, crescendo to the end
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n); grow = (t / dur) ** 1.6
    for k, m in enumerate((m0, m0 + 1, m0 + 2, m0 + 6)):
        y += np.sin(2 * np.pi * mf(m) * t + (0.4 + 2.5 * grow) * np.sin(2 * np.pi * (5.5 + k * 0.7) * t)) + 0.3 * saw(mf(m), n)
    y = lp(hp(y, 900), 6000); return level * y / (np.abs(y).max() + 1e-9) * (0.05 + 0.95 * grow) * env(n, 0.05, 1e9, 1, 0.08)
def whisper(dur, level=1.0):   # breathy syllables: band noise, a moving formant, 4-7 Hz syllable bursts
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n)
    syl = np.clip(np.sin(2 * np.pi * (4.5 + 2 * rng.random()) * t + 3 * np.sin(2 * np.pi * 0.7 * t)), 0, 1) ** 2
    y = sosfilt(butter(2, [1400, 5200], 'band', fs=SR, output='sos'), x) + 0.6 * sosfilt(butter(2, [600, 1500], 'band', fs=SR, output='sos'), x) * syl
    return level * hp(y * (0.25 + syl), 500) / (np.abs(y).max() + 1e-9) * env(n, 0.3, 1e9, 1, 0.4)
def engine(t0, t1, level=0.5, f=31.0):   # the old bus idling / rolling: low saw hum + rattle
    put(drone, level * hum(t1 - t0, f, 1.0), t0)
    n = int((t1 - t0) * SR); put(air, 0.4 * level * lp(rng.normal(0, 1, n), 220) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(n) / SR)) * env(n, 0.8, 1e9, 1, 0.8), t0)
def whispers(t0, t1, lvl=0.35):
    t = t0
    while t < t1: d = 1.0 + 1.5 * rng.random(); put(pl[int(rng.random() * 2)], whisper(d, lvl * (0.6 + 0.4 * rng.random())), t); t += d + 0.4 + 1.2 * rng.random()
def subpulse(t0, t1, period=1.9, lvl=0.6):
    t = t0
    while t < t1: put(bass, lvl * lp(kick(1.0, 55, 28, 0.9), 90), t); t += period
# under everything: an unresolved low string cluster (C, Db, Gb) breathing in and out
for t0 in np.arange(0.0, END - 2, 9.0): put(pad, 0.42 * trem([36, 37, 42], 9.6, 1.0, 700, 6.0, 3.0), t0)
# HOOK: the engine rumbling in, whispers on "hands", the screech climbing to "never"
engine(0.0, 11.7, 0.55); whispers(4.4, 7.4, 0.32); put(fx, screech(3.2, 0.5), 7.0); subpulse(0.5, 11.5, 2.2, 0.55)
# 200 KIDS: a children's hum of the lullaby, far away and out of tune
for k, (m, b) in enumerate(LULLc): put(pad, 0.22 * choir([m - 12 + (0.4 if k % 2 else -0.3)], 1.1 * b * 0.52 + 0.4, 1.0, 1300), 12.0 + sum(bb for _, bb in LULLc[:k]) * 0.52)
whispers(14.0, 19.5, 0.28)
# THE TOWN: whispers behind the shutters
whispers(22.0, 27.6, 0.3)
# NOAH: the screech on "never blinks"
put(fx, screech(2.6, 0.45, 86), W(r'blinks', 40.5, 42.5, 41.4) - 2.5)
# TONIGHT: the bus outside, sub pulse with the heartbeat, a long screech up to "behind you"
engine(48.6, 61.3, 0.5); subpulse(49.0, 61.0, 1.9, 0.6); put(fx, screech(5.5, 0.55), W(r'behind', 59.5, 61.5, 60.1) - 5.2)
# THE HOUSE: tremolo cluster swelling, creaks (Mom, the stairs), whispers at every window
put(pad, 0.5 * trem([48, 49, 54, 55], 8.0, 1.0, 1600, 12.0, 1.0), 61.3)
put(fx, creak(1.1, 0.5), 62.2); put(fx, creak(1.3, 0.55), 69.5); put(fx, creak(0.9, 0.45), 70.6)
put(pad, 0.5 * trem([46, 47, 52, 53], 8.5, 1.0, 1800, 13.0, 0.5), 70.0)
whispers(72.0, 80.0, 0.38); put(fx, screech(3.6, 0.5, 85), 72.3)
subpulse(76.5, 84.0, 1.4, 0.6)
# THE DRIVER: strings tighten before "Dad"
put(pad, 0.45 * trem([41, 42, 47], 5.0, 1.0, 1500, 12.0, 1.0), 101.5); put(fx, screech(2.4, 0.4, 83), W(r'^Dad', 103.5, 105, 104.02) - 2.3)
# OUT OF TOWN: the engine roaring, then the twist: screech + whispers to the end
engine(107.5, 121.0, 0.65, 34.0); put(fx, screech(3.4, 0.6), W(r'^blink', 113.5, 115, 113.9) - 3.2)
put(pad, 0.5 * trem([36, 37, 42, 43], 7.0, 1.0, 1700, 13.0, 0.3), 114.2); whispers(115.0, 120.5, 0.35)
# END: whispers under the last line, the screech into the final hit
whispers(120.8, 123.3, 0.4); put(fx, screech(2.8, 0.6, 86), W(r'blinks', 123, 125, 123.6) - 2.6)

# ---------------------------------------------------------------- mix
drone[:] += 0.35 * (np.sin(2 * np.pi * 32.7 * T) * 0.5 + 0.3 * np.sin(2 * np.pi * 34.65 * T) + 0.25 * np.sin(2 * np.pi * 46.2 * T) + lp(rng.normal(0, 1, N), 140) * 0.3)
G = auto([(0, 0), (0.04, 1), (END - 0.3, 1), (END + 0.04, 0)])
DR = auto([(0, 0.6), (92.0, 0.6), (92.5, 0.2), (107.5, 0.2), (108, 0.7), (END - 0.3, 0.7), (END + 0.04, 0)])
AIR = auto([(0, 1), (END - 0.3, 1), (END + 0.04, 0)])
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
voice = readwav(os.path.join(ROOT, 'public/bus/voice_v1.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
w = int(0.03 * SR); vr = np.sqrt(np.convolve(voice ** 2, np.ones(w) / w, 'same'))
speech = (vr > 0.1 * np.percentile(vr[vr > 1e-4], 90)).astype(float)
duck = np.empty(N); a, r, g = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.45 * SR)), 0.0
for i in range(0, N, 64):
    s = speech[i]; g = (a if s > g else r) ** 64 * (g - s) + s; duck[i:i + 64] = g
duck_gain = 10 ** (-7 * duck / 20)
v_rms = np.sqrt(np.mean(voice[speech > 0] ** 2)); m_rms = np.sqrt(np.mean((mus.mean(0) * duck_gain)[speech > 0] ** 2))
music = mus * duck_gain * (v_rms / m_rms) * 10 ** (-8 / 20)
music = np.tanh(music * 1.2) / 1.2
def writewav(p, x):
    x = np.clip(x, -1, 1); st = x if x.ndim == 2 else np.stack([x, x])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', p], input=st.T.astype(np.float32).tobytes(), check=True)
writewav(os.path.join(ROOT, 'public/bus/bed_v2.wav'), music)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/bus_mix_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
