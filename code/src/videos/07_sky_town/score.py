#!/usr/bin/env python3
"""Sky Town — original background score from scratch (no samples), timed to the narration (2026-12-05).
Airy + wondering above the clouds (F major music-box hook, wind), darker for the rule, playful for Kai, soft for Grandpa,
tension + three SNAP hits on the bridge, a roaring fall, a burst of sunshine under the clouds (bright groove), the twist drops to a
drone with a huge stab on "cages", the hook alone for the sister, the last hit on "jump".
usage: python3 src/videos/07_sky_town/score.py -> public/sky_town/bed_v1.wav + out/sky_town_mix_raw.wav"""
import os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SR = 44100; DUR = 2484 / 30 + 0.03; N = int(DUR * SR); T = np.arange(N) / SR
rng = np.random.default_rng(9)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def auto(keys):  # [(t, gain), ...] -> per-sample gain curve (v1 times)
    k = np.array(keys, float); return np.interp(T, k[:, 0], k[:, 1])
def put(bus, sig, t0):
    i = int(t0 * SR);
    if i >= len(bus): return
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(bus) - i); bus[i:i + n] += sig[:n]
def env(n, a, d, sustain=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (sustain + (1 - sustain) * np.exp(-t / max(d, 1e-4)))
    if rel: e *= np.clip((n / SR - t) / rel, 0, 1)
    return e
def saw(f, n, ph=0.0): return 2 * ((f * np.arange(n) / SR + ph) % 1.0) - 1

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

# harmony: F major (bright, sky) / D minor (the rule, the twist), 104 BPM
CH = {'F': [53, 57, 60], 'C': [48, 52, 55, 60], 'Dm': [50, 53, 57], 'Bb': [46, 50, 53, 58], 'Gm': [43, 50, 55, 58], 'A': [45, 52, 57, 61], 'Am': [45, 52, 57],
      'D': [50, 54, 57, 62], 'G': [43, 50, 55, 59], 'Bm': [47, 54, 59], 'Fmaj7': [53, 57, 60, 64], 'Bbmaj7': [46, 53, 57, 62]}
ROOT_ = {'F': 41, 'C': 36, 'Dm': 38, 'Bb': 34, 'Gm': 43, 'A': 33, 'Am': 45, 'D': 38, 'G': 43, 'Bm': 35, 'Fmaj7': 41, 'Bbmaj7': 34}
HOOK = {'F': [77, 81, 84, 81, 79, 81, 84, 86], 'C': [76, 79, 84, 79, 77, 79, 84, 83], 'Dm': [74, 77, 81, 77, 76, 77, 81, 84], 'Bb': [74, 77, 82, 77, 74, 77, 81, 79],
        'Gm': [74, 79, 82, 79, 74, 79, 82, 81], 'A': [73, 76, 81, 76, 73, 76, 79, 76], 'D': [74, 78, 81, 78, 76, 78, 81, 83], 'G': [74, 79, 83, 79, 74, 79, 83, 81], 'Bm': [74, 78, 83, 78, 74, 78, 83, 81]}
SKY = [('F', 'F'), ('C', 'C'), ('Dm', 'Dm'), ('Bb', 'Bb')]
RULE = [('Dm', 'Dm'), ('Bb', 'Bb'), ('Gm', 'Gm'), ('A', 'A')]
SUN = [('D', 'D'), ('G', 'G'), ('Bm', 'Bm'), ('G', 'G')]
BAR = 4 * 60 / 104
pad = np.zeros(N); pl = [np.zeros(N), np.zeros(N)]; bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N); drone = np.zeros(N); air = np.zeros(N)
def section(t0, t1, prog=SKY, hook=1.0, padg=1.0, bassg=0.0, kickg=0.0, tickg=0.0, octave=0, half=False, box=False, cut=1100):
    bar = BAR * (2 if half else 1); e8 = bar / 8; t = t0; i = 0
    while t < t1 - 0.05:
        chord, hk = prog[i % len(prog)]; end = min(t + bar, t1)
        if padg: put(pad, padg * padtone(CH[chord], end - t + 1.2, att=0.6, rel=1.2, cut=cut), t)
        for k in range(8):
            tk = t + k * e8
            if tk >= t1 - 0.02: break
            m = HOOK[hk][k] + 12 * octave
            if hook: put(pl[k % 2], hook * (0.8 if k % 2 else 1.0) * (mbox(m, 1.4) if box else pluck(int(round(m)), 1.4, 0.6)), tk)
            if bassg and not half: put(bass, bassg * (1.0 if k % 2 == 0 else 0.55) * bassnote(ROOT_[chord]), tk)
            if bassg and half and k % 2 == 0: put(bass, bassg * bassnote(ROOT_[chord], 0.5), tk)
            if kickg and k in (0, 4): put(drums, kickg * kick(), tk)
            if kickg and k in (2, 6): put(drums, 0.35 * kickg * hp(rng.normal(0, 1, int(0.12 * SR)), 1500) * env(int(0.12 * SR), 0.001, 0.05), tk)
            if tickg: put(drums, tickg * tick(1.0 if k % 2 == 0 else 0.6, 3600 if k % 2 == 0 else 2600), tk)
        t += bar; i += 1
def HIT(t, ch='Dm', lvl=0.8): put(fx, swell(CH[ch], 0.9, 0.45), t - 0.9); put(fx, boom(lvl, 1.8), t)

# HOOK + WORLD 0 - 14.7: wind + the airy music-box hook; light groove from the bridges on
put(air, wind(15.5, 1.0), 0.0)
section(0.0, 6.4, box=True, hook=0.75, padg=0.55, cut=1500)
for k, m in enumerate([84, 81, 77, 72]): put(fx, 0.35 * mbox(m, 0.8), 4.0 + k * 0.16)          # the ball rolls off: uh-oh
put(fx, boom(0.45, 1.4), 5.9)                                                                 # the puff in the clouds
section(6.45, 14.72, hook=0.6, padg=0.5, bassg=0.5, kickg=0.35, tickg=0.25, cut=1600)
put(fx, 0.3 * mbox(91, 0.6), 13.4); put(fx, 0.3 * mbox(93, 0.6), 13.55)                         # the dog
# THE RULE 14.7 - 21.8
HIT(14.75, 'Dm', 0.7); section(14.75, 20.1, prog=RULE, hook=0.4, padg=0.6, bassg=0.5, half=True, cut=800)
put(fx, stab([50, 53, 57, 63], 0.5, 1.2), 16.3); put(fx, stab([49, 55, 61], 0.45, 1.0), 18.98)
put(fx, riser(1.0, 0.35), 19.65); put(fx, boom(0.95, 2.2), 20.7); put(fx, stab([38, 44, 50, 51], 0.7, 1.6), 20.7)
put(air, wind(3.0, 0.8, 300, 1200, 0.6), 20.4)
# KAI 21.8 - 27.5: playful
section(21.85, 27.45, hook=0.65, padg=0.45, bassg=0.65, kickg=0.45, tickg=0.3, cut=1800)
put(fx, 0.5 * riser(0.5, 0.4, 1200, 300), 23.05); put(fx, thud(0.9), 23.55)                   # the trip
put(fx, thud(0.4), 24.3)
# GRANDPA 27.5 - 36: soft pads + slow music box
put(pad, 0.7 * padtone(CH['Fmaj7'], 3.0, cut=900), 27.47); put(pad, 0.7 * padtone(CH['Bbmaj7'], 3.6, cut=900), 30.4)
for k, m in enumerate([81, 77, 72, 77, 79, 77, 72, 70, 72, 74]): put(pl[k % 2], 0.45 * mbox(m, 1.6), 27.6 + k * 0.48)
put(pad, 0.55 * padtone(CH['Dm'], 2.6, cut=800), 32.1); put(pad, 0.55 * padtone(CH['C'], 2.2, cut=800), 34.5)
put(fx, 0.4 * mbox(84, 2.4), 34.98)                                                          # "eyes"
# THE INCIDENT 36 - 44.9
section(35.97, 41.8, prog=RULE, hook=0.45, padg=0.5, bassg=0.6, kickg=0.4, tickg=0.35, half=False, cut=900)
put(air, wind(7.5, 1.6, 400, 2200, 0.9), 37.8); put(fx, swell(CH['Dm'], 1.2, 0.5), 38.03 - 1.2)
for k, s in enumerate((41.88, 42.42, 42.89)): put(fx, snapfx(0.9), s); put(fx, stab([50 + k, 56 + k, 62 + k], 0.55 + 0.15 * k, 0.5), s); put(fx, boom(0.5 + 0.15 * k, 0.8), s)
put(fx, riser(1.4, 0.55), 43.5)
# THE FALL 44.9 - 49.2: roaring wind, choir, heartbeat
put(air, wind(4.6, 2.2, 250, 3000, 1.6), 44.7)
put(pad, choir([62, 65, 69], 2.0, 0.6), 45.0); put(pad, choir([58, 62, 65], 2.4, 0.6), 46.9)
for tp in np.arange(46.4, 49.0, 0.62): put(drums, 0.5 * heartbeat(1), tp)
put(fx, swell(CH['D'] + [66, 69], 1.6, 0.7), 49.2 - 1.6)
# BELOW 49.2 - 62.9: sunshine
put(fx, boom(0.6, 2.0), 49.2); put(pad, choir([62, 66, 69, 74], 3.0, 0.7, 2200), 49.2)
section(49.25, 53.9, prog=SUN, box=True, hook=0.6, padg=0.6, cut=1800)
put(fx, 0.5 * riser(0.6, 0.4, 300, 1500), 53.9); put(fx, thud(1.0), 54.5); put(fx, boom(0.6, 1.0), 54.5)
section(55.3, 59.3, prog=SUN, hook=0.45, padg=0.55, bassg=0.5, half=True, cut=1400)
put(fx, 0.45 * mbox(86, 2.0), 58.58)                                                          # "Grandpa."
section(59.33, 62.9, prog=SUN, hook=0.65, padg=0.55, bassg=0.65, kickg=0.5, tickg=0.35, cut=2000)
# THE TWIST 62.9 - 71.8: drop to a drone, huge stab on "cages", chains
put(pad, 0.6 * padtone([50, 51, 57], 3.6, att=1.0, cut=600), 63.0)
for k, m in enumerate([74, 77, 81, 80]): put(pl[k % 2], 0.4 * mbox(m, 1.6), 64.0 + k * 0.55)
put(fx, riser(1.2, 0.5), 65.4); put(fx, swell(CH['Bb'] + [65, 70], 1.0, 0.6), 66.6 - 1.0); put(fx, boom(1.0, 3.2), 66.6); put(fx, stab([38, 50, 51, 57, 62], 0.95, 2.4), 66.6)
for k in range(4): put(fx, clank(0.35), 67.45 + k * 0.28)
put(pad, 0.65 * padtone(CH['Fmaj7'], 3.4, cut=1000), 68.7); put(pad, 0.65 * padtone(CH['C'], 2.0, cut=1100), 70.8)
put(fx, 0.45 * mbox(81, 2.0), 70.9); put(fx, 0.45 * mbox(84, 2.0), 71.2)
# THE ENDING 71.8 - 82.8: the hook alone for the sister, hit on "never look over the edge", the last hit on "jump"
put(air, wind(11.0, 0.8), 71.8)
for k, m in enumerate([77, 81, 84, 81, 79, 81, 84, 86, 84, 81, 77, 81]): put(pl[k % 2], 0.55 * mbox(m, 1.5), 72.0 + k * 0.29)
put(pad, 0.55 * padtone(CH['Dm'], 3.0, cut=900), 75.0); HIT(77.4, 'Dm', 0.6)
put(fx, riser(1.8, 0.55), 78.8); put(fx, swell(CH['F'] + [65, 72], 1.0, 0.7), 80.78 - 1.0)
put(fx, boom(0.95, 2.6), 80.78); put(fx, stab([41, 53, 57, 60, 65], 0.7, 2.0), 80.78); put(pl[0], 0.55 * mbox(77, 2.4), 80.78)

lfo = 0.5 + 0.5 * np.sin(2 * np.pi * T / 9.0)
drone[:] = (np.sin(2 * np.pi * 87.3 * T) * 0.5 + np.sin(2 * np.pi * 130.8 * T + 1) * 0.25 * lfo + lp(rng.normal(0, 1, N), 220) * 0.3)
G = auto([(0, 0), (0.05, 1), (62.8, 1), (63.3, 0.75), (81.5, 1), (82.8, 0)])
DR = auto([(0, 0), (1.5, 0.6), (49.0, 0.6), (49.3, 0.2), (62.8, 0.2), (63.2, 1.0), (68.5, 1.0), (69.0, 0.5), (81.5, 0.5), (82.8, 0)])
AIR = auto([(0, 1), (82.0, 1), (82.8, 0)])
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
voice = readwav(os.path.join(ROOT, 'public/sky_town/voice_v1.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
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
writewav(os.path.join(ROOT, 'public/sky_town/bed_v1.wav'), music)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/sky_town_mix_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
