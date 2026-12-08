#!/usr/bin/env python3
"""Red Town — original horror score from scratch (no samples), timed to the narration (2026-12-08). Built from the Giant Town instruments.
A cold drone + wind under everything, a little out-of-tune children's chime (the town's rule), the town SIREN at nine (a rising and
falling air-raid wail), heavy hits when HE appears, a heartbeat in the woods, silence and a last stab on "Smiling".
A low drone under everything, a broken music-box LULLABY in A minor (the giant's song for its baby: it comes back when the twist lands),
wooden door KNOCKS on every knock, BOOMS for the footsteps, a heartbeat while we wait, a rip + rumble when the house is pulled out,
a sad choir for the family, silence before the door opens, a huge stab when it is taller than the house, the lullaby with choir when it
cries, a shimmer for "we made you small", the last knocks land and cut to black.
usage: python3 src/videos/09_red_town/score.py -> public/red_town/bed_v1.wav + out/red_town_mix_raw.wav"""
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
LULL = [76, 72, 69, 72, 71, 68, 64, 68, 69, 72, 76, 74, 72, 71, 69]   # A minor lullaby (music box), the giant's song
LULL_D = [0.5, 0.5, 1.0, 0.5, 0.5, 1.0, 0.5, 0.5, 1.0, 0.5, 0.5, 0.5, 0.5, 0.5, 1.5]
def lullaby(t0, beat=0.36, level=0.5, n=15, oct_=0, bus=None):
    t = t0
    for k in range(min(n, len(LULL))):
        m = LULL[k] + 12 * oct_ + (0.25 if k % 4 == 3 else 0)   # a little out of tune: an old music box
        put(bus if bus is not None else pl[k % 2], level * mbox(m, 1.6 + LULL_D[k]), t); t += LULL_D[k] * beat * 2
pad = np.zeros(N); pl = [np.zeros(N), np.zeros(N)]; bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N); drone = np.zeros(N); air = np.zeros(N)
CH = {'Am': [45, 52, 57, 60], 'F': [41, 48, 53, 57], 'Dm': [50, 53, 57], 'E': [40, 52, 56, 59], 'Bb5': [46, 53, 58], 'Cm': [48, 51, 55]}
pad = np.zeros(N); pl = [np.zeros(N), np.zeros(N)]; bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N); drone = np.zeros(N); air = np.zeros(N)
CH = {'Am': [45, 52, 57, 60], 'F': [41, 48, 53, 57], 'Dm': [50, 53, 57], 'E': [40, 52, 56, 59], 'Bb5': [46, 53, 58], 'Cm': [48, 51, 55]}
def HIT(t, ch='Am', lvl=0.8, d=2.0): put(fx, swell(CH[ch], 0.9, 0.45), t - 0.9); put(fx, boom(lvl, d), t)
def siren(dur, level=1.0, rise=2.6):   # an air-raid siren: two detuned rotor tones that rise, hold and fall; far away (lowpassed, a slow wobble)
    n = int(dur * SR); t = np.arange(n) / SR; k = np.clip(t / rise, 0, 1) ** 0.7 * np.clip((dur - t) / 1.8, 0, 1) ** 0.6
    f = 140 + 420 * k + 8 * np.sin(2 * np.pi * 0.35 * t); y = np.zeros(n)
    for mul, a in ((1.0, 1.0), (1.26, 0.7), (2.0, 0.3)): y += a * np.sin(2 * np.pi * np.cumsum(f * mul * 1.003) / SR) + a * 0.5 * np.sin(2 * np.pi * np.cumsum(f * mul * 0.997) / SR)
    y = lp(y, 1900, 2) * (0.85 + 0.15 * np.sin(2 * np.pi * 3.1 * t)); return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.4, 1e9, 1, 0.6)
CHIME = [74, 77, 74, 72, 74, 69, 70, 69]   # "red, red, go a-way" (D minor, a little out of tune)
def chime(t0, beat=0.42, level=0.4, n=8, oct_=0, bus=None):
    for k in range(min(n, len(CHIME))): put(bus if bus is not None else pl[k % 2], level * mbox(CHIME[k] + 12 * oct_ + (0.3 if k in (3, 6) else 0), 2.0), t0 + k * beat)
W = lambda rx, t0=0, t1=1e9: (words(rx, t0, t1) or [None])[0]

# ---- HOOK 0 - 12.4: the town, the rule, HIM, the rules, the woods, the siren at nine, he comes out
put(air, wind(12.6, 0.6, 220, 1000, 0.14), 0.0)
put(pad, 0.55 * padtone([50, 57, 58], 4.4, att=0.8, cut=520), 0.0); put(pad, 0.55 * padtone([46, 53, 57], 4.0, att=0.8, cut=520), 4.2)
chime(0.05, 0.36, 0.34, 8)
put(fx, stab([50, 51, 57], 0.35, 1.0), W(r'banned') + 0.02)
HIT(W(r'^him', 3, 4) + 0.02, 'Dm', 0.75, 2.0); put(fx, 0.5 * growl(1.4), W(r'^him', 3, 4) + 0.1)
for rx in (r'apples', r'shoes', r'stop'): tw = W(rx, 4, 8); put(fx, pluck(62, 1.2, 0.3) * 0.6, tw); put(fx, tick(0.3, 3000), tw)
put(fx, 0.6 * mbox(81, 1.8), W(r'yellow', 7, 8) + 0.05)
put(air, wind(4.0, 0.9, 300, 1600, 0.35), R['h_woods']); put(fx, creak(1.2, 0.35), R['h_woods'] + 0.6)
put(fx, riser(1.1, 0.3, 120, 700), W(r'sirens', 9, 10) - 1.0)
put(fx, siren(8.0, 0.75), W(r'sirens', 9, 10) - 0.05)
OUT = W(r'^out', 11, 12); put(fx, swell(CH['Dm'], 0.9, 0.5), OUT - 0.9); put(fx, boom(0.95, 2.4), OUT); put(fx, stab([38, 50, 51, 57, 58], 0.8, 1.6), OUT)
for k in range(4): put(drums, heartbeat(0.7), OUT + 0.9 + k * 0.85)

# ---- extra sounds for the rest of the film
def drip(level=1.0):   # a water drop: a short upward-gliding sine 'plip'
    n = int(0.18 * SR); t = np.arange(n) / SR; f = 900 + 1400 * (1 - np.exp(-t / 0.02)); return level * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)
def tear(dur=0.5, level=1.0):   # cloth / tape tearing: crackly band noise
    n = int(dur * SR); t = np.arange(n) / SR; y = sosfilt(butter(2, [1200, 6000], 'band', fs=SR, output='sos'), rng.normal(0, 1, n)) * (rng.uniform(0, 1, n) > 0.55)
    return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.01, 1e9, 1, 0.08)
def pulse(t0, t1, m=38, every=0.5, level=0.6):
    t = t0
    while t < t1: put(bass, level * bassnote(m, min(0.3, every * 0.7), 420), t); t += every

# ---- HIM 12.4 - 24.6: the coat, the mask, the mark, nobody wakes up, fourteen houses
put(pad, 0.5 * padtone(CH['Dm'], 6.0, att=1.0, cut=600), 12.3); put(pad, 0.5 * padtone([46, 50, 53], 6.4, att=1.4, cut=560), 18.2)
HIT(W(r'coat', 12, 13) + 0.02, 'Dm', 0.7, 2.0)
put(fx, stab([62, 63, 69], 0.4, 1.2), W(r'smile', 14, 15) + 0.02); put(fx, creak(1.0, 0.3), W(r'carved', 14, 16))
pulse(15.9, 18.0, 38, 0.55, 0.5)
put(fx, thud(0.8), W(r'marks', 16, 18) + 0.1); put(fx, 0.45 * growl(1.0), W(r'handprint', 18, 19))
put(fx, stab([50, 51, 56], 0.5, 1.4), W(r'blood', 19, 20) + 0.02)
chime(20.2, 0.48, 0.26, 6, -1)
put(fx, boom(0.8, 2.4), W(r'fourteen', 22, 24) + 0.02); put(fx, 0.5 * heartbeat(0.6), 23.9)
# ---- MOM 24.6 - 33: the promise, the bandages, the locked door
put(pad, 0.45 * padtone(CH['F'], 4.6, att=1.2, cut=700), 24.5); put(pad, 0.45 * padtone(CH['Am'], 4.2, att=1.0, cut=700), 29.0)
lullaby(24.75, 0.32, 0.32, 15)
put(fx, click(0.9), W(r'locked', 32, 33) + 0.12); put(fx, knockfx(0.35), W(r'locked', 32, 33) + 0.12)
# ---- THE WOODS 33 - 60.4
for k, m in enumerate([57, 60, 64, 67, 64, 60, 57, 60, 64, 69, 64, 60]): put(pl[k % 2], 0.32 * pluck(m, 1.2, 0.4), 33.05 + k * 0.32)
put(pad, 0.45 * padtone([45, 52, 60], 4.3, att=0.6, cut=900), 33.0)
put(fx, tick(0.4), W(r'Biscuit', 35, 36)); pulse(35.6, 37.6, 45, 0.25, 0.4)
put(air, wind(6.0, 1.0, 250, 1300, 0.3), 37.5); put(pad, 0.5 * padtone([38, 45, 51], 5.0, att=1.5, cut=420), 37.6)
put(fx, siren(8.5, 0.7), W(r'sirens', 39, 41) - 0.1)
for k in range(5): put(drums, heartbeat(0.55 + 0.06 * k), 40.6 + k * 0.62)
TR = W(r'tripped', 41, 43); put(fx, thud(1.0), TR + 0.2); put(fx, boom(0.5, 1.2), TR + 0.2)
put(fx, tear(0.45, 0.6), W(r'ripped', 42, 44) - 0.05)
put(fx, swell([50, 51, 57], 1.2, 0.4), W(r'bleeding', 43, 45) - 0.6)
CR = W(r'cracked', 44, 46); put(fx, snapfx(1.0), CR + 0.08)
HIT(W(r'coat', 46, 47) + 0.02, 'Dm', 0.85, 2.4); put(fx, 0.5 * growl(2.2), 46.7)
put(fx, creak(1.4, 0.4), W(r'turning', 49, 50) - 0.2); put(fx, stab([38, 44, 50], 0.4, 1.4), W(r'mask', 48, 49))
for tw in (W(r'sniffed', 50, 51), W(r'once', 50.8, 51.6), W(r'twice', 51.5, 52.3)): put(fx, sniff(0.9), tw)
put(fx, riser(2.0, 0.35, 150, 1100), 52.6); put(pad, 0.5 * choir([62, 63, 68, 69], 3.4, 1.0, 1400), 53.6)
put(fx, stab([38, 50, 51, 57, 58], 0.8, 1.8), W(r'handprints', 54, 55)); put(fx, boom(0.8, 2.0), W(r'handprints', 54, 55))
for k in range(4): put(fx, thud(0.75), 56.95 + k * 0.72)
put(fx, stab([50, 56], 0.4, 1.0), W(r'street', 58, 59) + 0.05)
pulse(59.3, 60.35, 45, 0.13, 0.5); put(drums, heartbeat(0.7), 59.4); put(drums, heartbeat(0.7), 59.85)
# ---- THE ENDING 60.4 - end: the door, Mom, the peel, YELLOW, everyone but you, the coat, the mask, Smiling.
put(fx, creak(1.1, 0.5), W(r'opened', 60, 61) + 0.1); put(fx, click(0.6), W(r'opened', 60, 61))
put(pad, 0.4 * padtone(CH['F'], 6.0, att=1.0, cut=650), 61.0)
chime(W(r'Kai', 62, 64), 0.44, 0.22, 8)
put(fx, tear(0.9, 0.5), W(r'peeled', 65, 66) + 0.1)
put(fx, sniff(0.7), W(r'smelled', 67, 68) + 0.15)
SAW = W(r'saw', 69, 70); put(fx, riser(SAW and 71.7 - 69.0, 0.4, 120, 900), 69.0)
YE = W(r'yellow', 71.5, 72.3); put(fx, stab([50, 51, 57, 58, 63], 0.95, 2.0), YE); put(fx, boom(1.0, 2.6), YE)
put(pad, 0.55 * choir([50, 53, 56, 62], 5.8, 1.0, 1300), 72.4)
for tw in (W(r'fourteen', 75, 76.3), W(r'fourteen', 76.4, 77.2)): put(fx, boom(0.55, 1.4), tw); put(drums, heartbeat(0.55), tw + 0.3)
put(fx, 0.5 * growl(2.0), 78.8); put(fx, riser(1.8, 0.3, 100, 800), 78.9)
put(fx, stab([46, 52, 53], 0.6, 1.6), W(r'last', 80, 81) + 0.02)
put(pad, 0.5 * padtone([38, 44, 50], 5.5, att=0.8, cut=480), 80.9)
HIT(W(r'red', 82.5, 83.5), 'Bb5', 0.85, 2.2)
for k in range(6): put(fx, drip(0.5), 83.7 + k * 0.62 + 0.1 * (k % 2))
put(fx, riser(1.3, 0.3, 160, 1200), 84.5)
put(fx, stab([62, 63, 69], 0.6, 1.4), W(r'mask', 85.5, 86.4))
SM = W(r'Smiling', 86, 87.2)
put(fx, stab([38, 50, 51, 57, 58, 63], 1.0, 2.4), SM + 0.55); put(fx, boom(1.0, 2.6), SM + 0.55)
put(pl[0], 0.3 * mbox(CHIME[0] + 0.4, 2.5), SM + 0.6)

lfo = 0.5 + 0.5 * np.sin(2 * np.pi * T / 9.0)
drone[:] = (np.sin(2 * np.pi * 36.7 * T) * 0.5 + np.sin(2 * np.pi * 38.9 * T + 1) * 0.3 * lfo + np.sin(2 * np.pi * 73.4 * T) * 0.15 + lp(rng.normal(0, 1, N), 160) * 0.35)
G = auto([(0, 0), (0.05, 1), (60.25, 1), (60.45, 0.35), (61.0, 1), (68.6, 1), (68.85, 0.4), (71.6, 1), (86.1, 1), (86.4, 0.12), (86.48 + 0.5, 0.12), (86.48 + 0.55, 1), (END - 0.6, 1), (END, 0)])
DR = auto([(0, 0), (1.0, 0.6), (R['h_woods'], 0.8), (R['h_out'], 1.0), (END - 0.6, 1.0), (END, 0)])
AIR = auto([(0, 1), (END - 0.6, 1), (END, 0)])
def nz(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
L = 0.55 * nz(pad) + 0.75 * nz(pl[0]) + 0.5 * nz(pl[1]) + 0.55 * nz(bass) + 0.55 * nz(drums) + 0.7 * nz(fx)
Rr = 0.55 * nz(pad) + 0.5 * nz(pl[0]) + 0.75 * nz(pl[1]) + 0.55 * nz(bass) + 0.55 * nz(drums) + 0.7 * nz(fx)
dry = [L * G + 0.3 * nz(drone) * DR + 0.22 * nz(air) * AIR, Rr * G + 0.3 * nz(drone) * DR + 0.22 * nz(air) * AIR]
ir_n = int(2.6 * SR); ti = np.arange(ir_n) / SR
send = (0.5 * nz(pad) + 0.6 * nz(pl[0] + pl[1]) + 0.8 * nz(fx)) * G
wet = []
for ch in range(2):
    ir = lp(rng.normal(0, 1, ir_n), 4500) * np.exp(-ti / 0.55); ir[:int(0.012 * SR)] = 0
    w = fftconvolve(send, ir)[:N]; wet.append(w / (np.sqrt(np.mean(w ** 2)) + 1e-9))
mus = np.stack([hp(dry[c] + 0.55 * wet[c], 30) for c in range(2)])
def readwav(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
voice = readwav(os.path.join(ROOT, 'public/red_town/voice_v1.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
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
writewav(os.path.join(ROOT, 'public/red_town/bed_v1.wav'), music)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/red_town_mix_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
