# score v2 (2026-12-10, user: "no wawang sound, that's cringe"): same arrangement as score.py, minus everything that wobbles or slides:
# no detuned (beating) saws, no reverse swells, no risers/whooshes, no choir vibrato / humming wobble, no tremolo, no screech, no creaks,
# no whispers, and the drone is a steady fifth (v1: 32.7 + 34.65 Hz = a 2 Hz "wa-wa" beat). Writes bed_v2.wav (ducked under voice_v3).
import os, subprocess, json, re
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
WJ = json.load(open(os.path.join(ROOT, '..', 'houses', 'words.json'))); WORDS = WJ['words']; END = WJ['end']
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
def words(rx, t0=0, t1=1e9): return [w[1] for w in WORDS if re.search(rx, re.sub(r'^\W+', '', w[0]), re.I) and t0 <= w[1] <= t1]

# ---------------------------------------------------------------- instruments
def pluck(m, dur=1.4, bright=0.5):   # Karplus-Strong string (a dark harp / nylon pluck, not a bell)
    f = mf(m); P = int(SR / f); n = int(dur * SR); g = 0.996 - 0.004 * (1 - bright)
    x = np.zeros(n); x[:P] = lp(rng.uniform(-1, 1, P), 1500 + 5000 * bright)
    a = np.zeros(P + 2); a[0] = 1; a[P] = -g / 2; a[P + 1] = -g / 2
    y = lfilter([1], a, x); y = lp(y, 2600 + 3000 * bright); return y * env(n, 0.002, 9, 1, 0.15) / (np.abs(y).max() + 1e-9)
def padtone(ms, dur, att=1.2, rel=1.6, cut=1100):
    n = int(dur * SR); y = np.zeros(n)
    for m in ms:
        y += 3 * (0.55 * saw(mf(m), n, rng.uniform()) + 0.45 * np.sin(2 * np.pi * mf(m) * np.arange(n) / SR))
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
        y += 2 * saw(mf(m), n, rng.uniform())
    y = lp(y, 2400, 2) * env(n, 0.01, d * 0.4, 0, 0.3); return level * y / np.abs(y).max()
def riser(dur, level=1.0, f0=180, f1=1400):
    return np.zeros(1)
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; f = f0 * (f1 / f0) ** (k ** 1.6)
    y = 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * np.sin(2 * np.pi * np.cumsum(f * 1.498) / SR)
    y += hp(rng.normal(0, 1, n), 1800) * 0.8; return level * y * k ** 2.2
def swell(ms, dur=2.0, level=1.0):   # reverse-reverb swell that ends ON the beat
    return np.zeros(1)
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
    return np.zeros(1)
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
    return np.zeros(1)
    n = int(dur * SR); t = np.arange(n) / SR; y = rng.normal(0, 1, n); f = 300 + 2500 * np.sin(np.pi * t / dur)
    out = np.zeros(n); seg = int(0.02 * SR)
    for i in range(0, n, seg): out[i:i + seg] = sosfilt(butter(2, [max(80, f[i] * 0.6), f[i] * 1.4], 'band', fs=SR, output='sos'), y[i:i + seg])
    return level * out / (np.abs(out).max() + 1e-9) * np.sin(np.pi * t / dur) ** 2
def servo(dur=1.2, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = 180 + 120 * np.sin(np.pi * t / dur)
    y = saw(1, n) * 0; y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + rng.normal(0, 0.3, n)
    return level * lp(y, 1400) * env(n, 0.05, 1e9, 1, 0.15)


# ================================================================ 13 THE WALKING HOUSES — bed under non-stop narration (2026-12-10)
# C minor / tritone drone, a slow wrong heartbeat, a broken music box for Mia, stabs on every "didn't blink", a running pulse for the
# escape, one warm swell when the bus doors open on the 200 kids, then dread again for the twist. Music sits ~12 dB under the voice.
def wpad(ms, t0, dur, lvl=0.45, cut=650, att=1.2): put(pad, lvl * padtone(ms, dur, att=att, cut=cut), t0)
def beats(t0, t1, period, lvl=0.5):
    t = t0
    while t < t1: put(drums, heartbeat(lvl), t); t += period
def sting(t, lvl=0.8, ms=(36, 42, 48, 49, 55)): put(fx, swell(CH['Cm'], 0.8, 0.3), t - 0.8); put(fx, stab(list(ms), lvl, 2.2), t); put(fx, boom(0.55 * lvl, 2.0), t)
# the bus's engine rumbling whenever the bus is near, creaking house, a sub pulse. Music sits ~8 dB under the voice (v1: 12).
def trem(ms, dur, level=1.0, cut=1400, rate=11.0, att=1.5):   # tremolo strings: detuned saws, fast bow tremolo, slow swell
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in ms:
        y += saw(mf(m), n, rng.random())
    y = lp(y, cut, 2)
    return level * y / (np.abs(y).max() + 1e-9) * env(n, att, 1e9, 1, 0.8)
def screech(dur, level=1.0, m0=84):   # high violin cluster (semitones apart), vibrato widening, crescendo to the end
    return np.zeros(1)
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n); grow = (t / dur) ** 1.6
    for k, m in enumerate((m0, m0 + 1, m0 + 2, m0 + 6)):
        y += np.sin(2 * np.pi * mf(m) * t + (0.4 + 2.5 * grow) * np.sin(2 * np.pi * (5.5 + k * 0.7) * t)) + 0.3 * saw(mf(m), n)
    y = lp(hp(y, 900), 6000); return level * y / (np.abs(y).max() + 1e-9) * (0.05 + 0.95 * grow) * env(n, 0.05, 1e9, 1, 0.08)
def whisper(dur, level=1.0):   # breathy syllables: band noise, a moving formant, 4-7 Hz syllable bursts
    return np.zeros(1)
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


# ================================================================ 13 THE WALKING HOUSES arrangement (2026-12-10)
# D minor. Heavy wooden footsteps for the houses, the hill's low HUMMING (a closed-mouth choir), a music box for Toby's tiny house,
# CRUNCH hits (wood + bone), a running pulse for the night they ran, a thin dawn for the morning, dread back for the last line.
def crunch(level=1.0):   # the mouth shutting: a deep boom + splintering wood (crackle bursts) + a wet low thud
    n = int(1.6 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(26):
        i = int((0.01 + 0.25 * rng.random() ** 2) * SR); m = int(0.03 * SR); y[i:i + m] += hp(rng.normal(0, 1, m), 1200) * np.exp(-np.arange(m) / SR / 0.008) * (0.4 + rng.random())
    y = 0.6 * y / (np.abs(y).max() + 1e-9) + boom(1.0, 1.8)[:n]
    y[:int(0.6 * SR)] += 0.7 * thud(1.0)
    return level * y / (np.abs(y).max() + 1e-9)
def glass(level=1.0):   # windows cracking: bright crackle + ring
    n = int(1.2 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(40): i = int(rng.random() ** 1.5 * 0.5 * SR); m = int(0.015 * SR); y[i:i + m] += hp(rng.normal(0, 1, m), 3500) * rng.random()
    for f in (2800, 3700, 5100): y += 0.15 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.3)
    return level * y / (np.abs(y).max() + 1e-9)
def step(level=1.0):   # one house foot landing: a big soft wooden thump + a creak tail
    y = lp(kick(level, 70, 30, 0.22), 300); c = creak(0.5, 0.25 * level); y[:len(c)] += c[:len(y)]; return y
def steps(t0, t1, period, lvl=0.5, jit=0.08):
    t = t0
    while t < t1: put(drums, step(lvl * (0.7 + 0.3 * rng.random())), t); t += period * (1 + jit * (rng.random() - 0.5))
def humming(t0, dur, lvl=0.5, ms=(38, 45, 50)):   # the hill: a huge closed-mouth hum, slow beating
    put(pad, lvl * padtone(list(ms), dur, att=1.5, rel=1.5, cut=480), t0)
CH['Dm'] = [50, 53, 57]
# under everything: night air
put(air, wind(END + 0.5, 0.2, 160, 600, 0.02), 0.0)
# HOOK 0-14.8
wpad([38, 45, 50, 53], 0.0, 5.0, 0.45, 600, 0.6); steps(0.1, 2.2, 0.68, 0.55); humming(1.2, 3.6, 0.35)
put(fx, riser(1.6, 0.16, 120, 700), W(r'^eaten', 4, 5) - 1.55); put(fx, crunch(0.95), W(r'^eaten', 4, 5) - 0.02)
put(pl[0], 0.4 * mbox(74, 2.2), W(r'^Except', 4.8, 5.6)); put(pl[1], 0.35 * mbox(69, 2.2), W(r'^mine', 5, 6))
put(fx, bell(50, 0.55, 5.0), W(r'^midnight', 6, 7) - 0.05)
wpad([38, 45, 50], 6.0, 4.0, 0.42, 520, 0.8)
put(fx, creak(1.3, 0.55), W(r'^stand', 6.5, 7.6) - 0.1); put(fx, creak(1.1, 0.5), W(r'^legs', 7.8, 8.8) - 0.3); steps(8.7, 10.2, 0.66, 0.55)
sting(W(r'^rule', 10, 11.2), 0.6, (38, 44, 50, 51))
steps(10.0, 13.0, 0.62, 0.6); wpad([37, 44, 49, 52], 10.6, 4.2, 0.45, 650, 0.4)
put(fx, whoosh(1.0, 0.35), W(r'^home', 13.6, 14.6) - 0.3); put(fx, boom(0.35, 2.5), W(r'^again', 14, 14.8))
# THE TOWN 14.8-29.1: the lullaby on a music box, a little playful, wrong underneath
lullaby(15.0, 0.4, 0.32); lullaby(19.9, 0.4, 0.28, tr=-2); wpad([41, 48, 53, 57], 14.8, 7.0, 0.34, 900, 0.8)
put(fx, swell(CH['Dm'], 0.6, 0.25), W(r'^dog', 20, 21.5) - 0.6)
steps(21.4, 24.3, 0.34, 0.5)   # the fire station running
wpad([38, 44, 50, 53], 24.4, 4.8, 0.45, 650, 0.4); put(fx, screech(2.4, 0.4, 84), W(r'^spider', 26, 28) - 2.2)
# TOBY 29.1-52.6: tender, then the warning
wpad([46, 53, 58, 62], 29.1, 7.0, 0.36, 950, 1.2); lullaby(29.4, 0.46, 0.3, tr=-4)
for t in words(r'^limp', 36, 38): put(drums, step(0.5), t)
wpad([41, 48, 53, 57], 36.2, 7.0, 0.36, 900, 0.6)
put(fx, boom(0.35, 2.4), W(r"^.Don't", 44.5, 45.5, 44.97))
wpad([38, 44, 50], 45.0, 7.6, 0.45, 600, 0.4); put(fx, riser(1.4, 0.14, 120, 600), W(r'^alive', 51, 52.5) - 1.35); sting(W(r'^alive', 51, 52.5), 0.55)
# THE HILL 52.6-63.4: the humming, low and slow, swelling; it stops dead on "Until last night"
humming(54.2, 8.6, 0.55); put(fx, swell(CH['Dm'], 1.2, 0.3), W(r'^Always', 61, 62.5) - 1.0)
put(fx, boom(0.5, 3.0), W(r'^Until', 62, 63))
# THE NIGHT THEY RAN 63.4-89
humming(63.5, 3.0, 0.75, (38, 45, 51)); put(fx, glass(0.7), W(r'^cracked', 65.5, 66.6))
put(fx, bell(50, 0.55, 4.0), W(r'^midnight', 66.5, 67.2)); sting(W(r'^stood', 67.5, 68.5), 0.7)
subpulse(70.0, 87.0, 0.48, 0.55); steps(70.0, 77.0, 0.3, 0.45); wpad([38, 45, 50, 53], 70.0, 9.0, 0.45, 900, 0.3)
put(fx, swell(CH['Dm'], 0.8, 0.3), W(r'^Hurry', 77, 78) - 0.8)
for t in words(r'^limp', 79.8, 82): put(drums, step(0.9), t); put(fx, creak(0.6, 0.5), t + 0.05)
put(fx, clank(0.6), W(r'^Plates', 81.5, 82.5)); put(fx, clank(0.45), W(r'^Plates', 81.5, 82.5) + 0.25)
wpad([37, 44, 49, 52], 81.4, 6.0, 0.48, 800, 0.3); put(fx, boom(0.4, 3.0), W(r'^alone', 87, 87.6))
# WATCHING 89-110: the humming loud, the mouth, the teeth, Max; then CRUNCH
humming(89.2, 10.0, 0.7, (38, 45, 50)); put(pad, 0.45 * trem([50, 51, 56], 10.0, 1.0, 1500, 11.0, 2.0), 89.5)
sting(W(r'^opened', 99, 99.8), 0.8); put(fx, boom(0.6, 3.0), W(r'^mouth', 101, 101.6))
put(fx, screech(2.0, 0.45, 86), W(r'^teeth', 103.3, 104) - 1.9); whispers(104.2, 108.6, 0.35)
put(fx, riser(1.2, 0.2, 140, 900), W(r'^CRUNCH', 109.6, 110.4) - 1.15); put(fx, crunch(1.0), W(r'^CRUNCH', 109.6, 110.4) - 0.02)
# MORNING 110.7-122.6: thin, pale, empty
wpad([50, 57, 62, 65], 110.9, 6.5, 0.3, 1400, 2.0); put(pl[0], 0.3 * mbox(74, 2.4), W(r'^Ours', 116.5, 117.2))
wpad([46, 53, 58, 61], 117.3, 5.3, 0.36, 900, 0.8); put(fx, boom(0.35, 2.5), W(r'^called', 119.4, 120))
# THE WORST PART 122.6-end
wpad([38, 44, 50], 122.6, 4.0, 0.45, 600, 0.4); sting(W(r'^leg', 126.5, 127), 0.65)
humming(127.4, 5.0, 0.7); put(fx, riser(1.0, 0.18, 120, 800), W(r'^fix$', 131.3, 131.8) - 0.95); sting(W(r'^fix$', 131.3, 131.8), 0.85)

# ---------------------------------------------------------------- mix
drone[:] += 0.35 * (np.sin(2 * np.pi * 36.71 * T) * 0.5 + 0.3 * np.sin(2 * np.pi * 55.0 * T) + lp(rng.normal(0, 1, N), 140) * 0.2)
G = auto([(0, 0), (0.04, 1), (END - 0.3, 1), (END + 0.04, 0)])
DR = auto([(0, 0.6), (110.5, 0.6), (111, 0.25), (122.4, 0.25), (122.9, 0.6), (END - 0.3, 0.6), (END + 0.04, 0)])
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
voice = readwav(os.path.join(ROOT, 'public/houses/voice_v3.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
w = int(0.03 * SR); vr = np.sqrt(np.convolve(voice ** 2, np.ones(w) / w, 'same'))
speech = (vr > 0.1 * np.percentile(vr[vr > 1e-4], 90)).astype(float)
# v2: slow, shallow duck (v1: 40 ms / 0.45 s / 7 dB pumped with every word = a 'wa-wa' of its own)
duck = np.empty(N); a, r, g = np.exp(-1 / (0.3 * SR)), np.exp(-1 / (2.0 * SR)), 0.0
for i in range(0, N, 64):
    s = speech[i]; g = (a if s > g else r) ** 64 * (g - s) + s; duck[i:i + 64] = g
duck_gain = 10 ** (-4 * duck / 20)
v_rms = np.sqrt(np.mean(voice[speech > 0] ** 2)); m_rms = np.sqrt(np.mean((mus.mean(0) * duck_gain)[speech > 0] ** 2))
music = mus * duck_gain * (v_rms / m_rms) * 10 ** (-8 / 20)
music = np.tanh(music * 1.2) / 1.2
def writewav(p, x):
    x = np.clip(x, -1, 1); st = x if x.ndim == 2 else np.stack([x, x])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', p], input=st.T.astype(np.float32).tobytes(), check=True)
writewav(os.path.join(ROOT, 'public/houses/bed_v2.wav'), music)
free = np.tanh(mus * (v_rms / m_rms) * 10 ** (-8 / 20) * 1.2) / 1.2   # music only: no ducking at all
writewav(os.path.join(ROOT, 'public/houses/bed_v2_free.wav'), free)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/houses_mix_v2_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
