#!/usr/bin/env python3
"""5 Rules — original background score, made from scratch (no samples) and timed to the narration (2026-12-04).
Mysterious + catchy: a ticking clock and a music-box hook in D minor (Dm - Bb - Gm - A) the ear can hum; a hit on every RULE n
and a heavier stab on every BROKEN; Leo's whistle plays the hook (rule 1); a growl + sniffs for the crack (2); a creak + a soft
choir for the kids behind the red door (3); an out-of-tune ice-cream jingle (4); a sad music box for Mom; a build to the scream
(5) then a hush ("Nobody turned around"); the biggest hit on "Thirty years ago"; the hook alone at the end.
usage: python3 src/videos/06_five_rules/score.py -> public/five_rules/bed.wav (music, ducked) + out/five_rules_mix_raw.wav"""
import os, re, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
# v2 (2026-12-04, nonstop narration): the pauses between lines are cut (five-rules/tools/tighten.py -> cuts.json). Every event is
# still written at its v1 (staging) time and mapped here: kept time slides left; an event inside a dropped pause is skipped,
# except fx (swells / booms leading INTO a cut), which keep their distance to the cut. SCORE_V=1 rebuilds the v1 bed.
V = int(os.environ.get('SCORE_V', '2'))
# v3 (the new narration with lines in the silent parts): no cuts, a smooth warp (cuts_v3.json anchors [real, staging]).
CUT = json.load(open(os.path.join(HERE, 'cuts.json' if V == 2 else 'cuts_v3.json'))) if V >= 2 else None
SEGS = [(a / 30, b / 30, r / 30) for a, b, r in CUT['segs']] if V == 2 else [(0.0, 1e9, 0.0)]
ANC = np.array(CUT['anchors']) if V >= 3 else None
def M(t, lead=False):   # v1 seconds -> final seconds (None = dropped)
    if ANC is not None:
        a0, a1 = ANC[-2], ANC[-1]; return float(np.interp(t, ANC[:, 1], ANC[:, 0])) if t <= a1[1] else a1[0] + (t - a1[1]) * (a1[0] - a0[0]) / (a1[1] - a0[1])
    for i, (a, b, r) in enumerate(SEGS):
        if t < b: return r + max(0.0, t - a) if t >= a or i == 0 else (r - (a - t) if lead else None)
    a, b, r = SEGS[-1]; return r + (t - a)
SR = 44100; DUR = (CUT['new_total'] / 30 + 0.03) if CUT else 75.7; N = int(DUR * SR); T = np.arange(N) / SR
rng = np.random.default_rng(9)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def auto(keys):  # [(t, gain), ...] -> per-sample gain curve (v1 times)
    k = np.array([(M(t, lead=True), g) for t, g in keys], float); return np.interp(T, k[:, 0], k[:, 1])
def put(bus, sig, t0):
    t0 = M(t0, lead=bus is fx)
    if t0 is None: return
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

# ---------------------------------------------------------------- harmony + hook (D minor, 110 BPM)
CH = {'Dm': [50, 53, 57], 'Bb': [46, 50, 53], 'Gm': [43, 50, 55, 58], 'A': [45, 52, 57, 61], 'F': [41, 53, 57, 60], 'C': [48, 52, 55, 60], 'Dm9': [38, 53, 57, 60, 64], 'Bbmaj7': [46, 53, 57, 62]}
ROOT_ = {'Dm': 38, 'Bb': 34, 'Gm': 43, 'A': 33, 'F': 41, 'C': 36, 'Dm9': 38, 'Bbmaj7': 34}
HOOK = {'Dm': [74, 77, 81, 77, 74, 77, 81, 82], 'Bb': [74, 77, 82, 77, 74, 77, 82, 81], 'Gm': [74, 79, 82, 79, 74, 79, 82, 81], 'A': [73, 76, 81, 76, 73, 76, 79, 76],
        'F': [72, 77, 81, 77, 72, 77, 81, 84], 'C': [72, 76, 79, 76, 72, 76, 79, 83]}
PROG = [('Dm', 'Dm'), ('Bb', 'Bb'), ('Gm', 'Gm'), ('A', 'A')]
BAR = 4 * 60 / 110

pad = np.zeros(N); pl = [np.zeros(N), np.zeros(N)]; bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N); drone = np.zeros(N)
def section(t0, t1, prog=PROG, hook=1.0, padg=1.0, bassg=0.0, kickg=0.0, tickg=0.0, octave=0, half=False, box=False, cut=1100, detune=0.0):
    bar = BAR * (2 if half else 1); e8 = bar / 8; t = t0; i = 0
    while t < t1 - 0.05:
        chord, hk = prog[i % len(prog)]; end = min(t + bar, t1)
        if padg: put(pad, padg * padtone(CH[chord], end - t + 1.2, att=0.6, rel=1.2, cut=cut), t)
        for k in range(8):
            tk = t + k * e8
            if tk >= t1 - 0.02: break
            m = HOOK[hk][k] + 12 * octave + (detune * np.sin(tk * 3.1) if detune else 0)
            if hook: put(pl[k % 2], hook * (0.8 if k % 2 else 1.0) * (mbox(m, 1.4) if box else pluck(int(round(m)), 1.4, 0.55)), tk)
            if bassg and not half: put(bass, bassg * (1.0 if k % 2 == 0 else 0.55) * bassnote(ROOT_[chord]), tk)
            if bassg and half and k % 2 == 0: put(bass, bassg * bassnote(ROOT_[chord], 0.5), tk)
            if kickg and k in (0, 4): put(drums, kickg * kick(), tk)
            if kickg and k in (2, 6): put(drums, 0.35 * kickg * hp(rng.normal(0, 1, int(0.12 * SR)), 1500) * env(int(0.12 * SR), 0.001, 0.05), tk)
            if tickg: put(drums, tickg * tick(1.0 if k % 2 == 0 else 0.6, 3200 if k % 2 == 0 else 2400), tk)
        t += bar; i += 1
def RULEHIT(t, n): put(fx, swell(CH['Dm'] + [62], 0.9, 0.45), t - 0.9); put(fx, boom(0.75, 1.8), t); put(fx, 0.35 * mbox(74 + [0, 3, 7, 10, 12][n - 1], 2.0), t)
def BROKEN(t): put(fx, stab([50, 51, 56, 62], 0.7, 1.2), t); put(fx, boom(0.6, 1.2), t)

# HOOK 0 - 6.5: ticking clock + music box from frame 0
section(0.0, 6.4, box=True, hook=0.8, padg=0.55, tickg=0.5)
for i in range(5): put(fx, 0.3 * mbox(86 + [0, 2, 3, 5, 7][i], 0.6), 1.02 + i * 0.09)      # the five boxes pop
put(fx, swell(CH['Bb'], 1.2, 0.5), 3.13 - 1.2); put(fx, boom(0.8, 1.8), 3.13)            # "disappear."
put(fx, stab([62, 65, 69], 0.35, 0.8), 4.78)                                               # "all five."
# RULE 1 6.56 - 15.9: groove; the whistle plays the hook
RULEHIT(6.56, 1); section(6.56, 15.8, hook=0.6, padg=0.55, bassg=0.65, kickg=0.45, tickg=0.3)
put(fx, whistle([74, 77, 81, 77, 74, 79, 81], [0, 0.27, 0.54, 0.81, 1.08, 1.35, 1.62], [0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.5], 0.5), 9.58)
BROKEN(9.58)
put(fx, stab([49, 55, 61], 0.6, 1.3), 11.49); put(fx, riser(1.3, 0.25, 900, 300), 12.93)  # the shadows turn ... and turn away
# RULE 2 15.9 - 24.9
RULEHIT(15.92, 2); section(15.92, 19.2, hook=0.55, padg=0.5, bassg=0.6, kickg=0.4, tickg=0.3)
BROKEN(18.32)
for tp in np.arange(19.25, 20.7, 0.55): put(drums, 0.5 * heartbeat(1), tp)
put(fx, boom(0.9, 2.0), 20.71); put(fx, growl(2.3, 0.7), 20.7)
for tp in (21.91, 22.2, 22.4): put(fx, sniff(0.55), tp)
put(fx, kick(0.8, 90, 40, 0.2), 22.98); put(pad, 0.6 * padtone(CH['Gm'], 1.9, cut=700), 23.0)
# RULE 3 24.9 - 35.5: eerie, the door, the choir of kids, the music box for the girl
RULEHIT(24.88, 3); section(24.88, 28.1, prog=[('Dm', 'Dm'), ('A', 'A')], hook=0.45, padg=0.6, bassg=0.5, half=True, cut=800)
put(fx, creak(0.8, 0.5), 28.2); BROKEN(28.25)
put(pad, choir([62, 65, 69], 3.3, 0.9), 28.9); put(pad, choir([58, 62, 65], 3.2, 0.9), 32.1)
for k, m in enumerate([74, 77, 81, 82, 81, 77, 74]): put(pl[k % 2], 0.6 * mbox(m, 1.3), 31.87 + k * 0.32)
put(fx, swell(CH['A'], 1.0, 0.4), 35.5 - 1.0)
# RULE 4 35.5 - 46.1: the out-of-tune ice-cream jingle + stalking bass
RULEHIT(35.5, 4)
JING = [79, 84, 84, 83, 81, 79, 76, 79, 81, 79, 76, 72]
for k, m in enumerate(JING * 2): put(pl[k % 2], 0.55 * mbox(m - 12 + 0.35 * np.sin(k * 1.7), 0.7), 36.0 + k * 0.27)
section(35.5, 42.6, prog=[('Dm', 'Dm'), ('Bb', 'Bb')], hook=0, padg=0.45, bassg=0.7, kickg=0.0, half=True, cut=700)
for tp in np.arange(38.0, 42.6, 0.55): put(drums, 0.4 * heartbeat(1), tp)
BROKEN(40.57); put(fx, riser(1.1, 0.3), 41.5)
put(fx, stab([50, 56, 62, 63], 0.45, 1.0), 42.8); put(fx, boom(1.0, 2.4), 44.12); put(fx, stab([38, 44, 50, 51], 0.8, 1.8), 44.12)   # "...You're already mine."
# MOM 46.1 - 50.6: sad music box
put(pad, 0.7 * padtone(CH['Dm9'], 2.4, cut=900), 46.1); put(pad, 0.7 * padtone(CH['Bbmaj7'], 2.6, cut=900), 48.4)
for k, m in enumerate([81, 77, 74, 77, 79, 77, 74, 72, 74]): put(pl[k % 2], 0.5 * mbox(m, 1.6), 46.2 + k * 0.5)
# RULE 5 50.6 - 63: the build to the scream, then the hush
RULEHIT(50.61, 5); section(50.61, 57.0, hook=0.55, padg=0.6, bassg=0.75, kickg=0.55, tickg=0.45)
put(fx, riser(2.2, 0.55), 54.85)
put(fx, swell(CH['Dm'] + [62, 69], 0.5, 0.5), 57.06 - 0.5); put(fx, boom(1.0, 3.0), 57.06); BROKEN(57.06)
put(pad, 0.7 * padtone([50, 51, 57], 4.5, att=1.2, cut=600), 58.6)
put(fx, stab([49, 50, 56], 0.5, 1.0), 60.79)
# TWIST 63 - 70.8: the hook comes back quietly, the clue hits, the biggest hit on "Thirty years ago."
section(63.08, 67.8, box=True, hook=0.55, padg=0.5, tickg=0.45, bassg=0.4, half=True)
for i in range(5): put(fx, 0.35 * kick(1, 140, 50, 0.08), 63.6 + i * 0.16)                # the five boxes get crossed
put(fx, riser(1.4, 0.45), 64.75); put(fx, boom(0.8, 1.6), 66.14)
put(fx, swell(CH['Bb'] + [65, 70], 1.6, 0.6), 67.86 - 1.6); put(fx, boom(1.0, 3.4), 67.86); put(fx, stab([38, 50, 51, 57, 62], 0.95, 2.6), 67.86)
# END 70.8 - 75.7: the hook alone on the music box, last hit on "break?"
for k, m in enumerate([74, 77, 81, 77, 74, 77, 81, 82, 81]): put(pl[k % 2], 0.6 * mbox(m, 1.5), 70.83 + k * 0.272)
put(fx, boom(0.85, 2.6), 72.71); put(fx, stab([50, 53, 57, 63], 0.55, 2.2), 72.71); put(pl[0], 0.5 * mbox(62, 3.0), 72.71)

# drone that never stops (D, with a slow-moving fifth)
lfo = 0.5 + 0.5 * np.sin(2 * np.pi * T / 9.0)
drone[:] = (np.sin(2 * np.pi * 73.4 * T) * 0.6 + np.sin(2 * np.pi * 110 * T + 1) * 0.25 * lfo + lp(rng.normal(0, 1, N), 220) * 0.4)

# ---------------------------------------------------------------- bus gains over time (hush on Click / Shhh, end fade)
G = auto([(0, 0), (0.05, 1), (58.4, 1), (58.9, 0.35), (62.6, 0.35), (63.08, 1), (74.2, 1), (75.6, 0)])   # hush: 'Nobody turned around'
DR = auto([(0, 0), (1.5, 1), (74.0, 1), (75.6, 0)])
def nz(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
L = 0.55 * nz(pad) + 0.75 * nz(pl[0]) + 0.5 * nz(pl[1]) + 0.55 * nz(bass) + 0.55 * nz(drums) + 0.7 * nz(fx)
R = 0.55 * nz(pad) + 0.5 * nz(pl[0]) + 0.75 * nz(pl[1]) + 0.55 * nz(bass) + 0.55 * nz(drums) + 0.7 * nz(fx)
dry = [L * G + 0.35 * nz(drone) * DR, R * G + 0.35 * nz(drone) * DR]
# reverb: stereo decaying-noise impulse (2.6 s), sends from pad / plucks / fx
ir_n = int(2.6 * SR); ti = np.arange(ir_n) / SR
send = (0.5 * nz(pad) + 0.6 * nz(pl[0] + pl[1]) + 0.8 * nz(fx)) * G
wet = []
for ch in range(2):
    ir = lp(rng.normal(0, 1, ir_n), 4500) * np.exp(-ti / 0.55); ir[:int(0.012 * SR)] = 0
    w = fftconvolve(send, ir)[:N]; wet.append(w / (np.sqrt(np.mean(w ** 2)) + 1e-9))
mus = np.stack([hp(dry[c] + 0.55 * wet[c], 30) for c in range(2)])

# ---------------------------------------------------------------- duck under the voice, set the level, write
def readwav(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
voice = readwav(os.path.join(ROOT, f'public/five_rules/voice_v{V}.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
w = int(0.03 * SR); vr = np.sqrt(np.convolve(voice ** 2, np.ones(w) / w, 'same'))
speech = (vr > 0.1 * np.percentile(vr[vr > 1e-4], 90)).astype(float)
duck = np.empty(N); a, r, g = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.45 * SR)), 0.0
for i in range(0, N, 64):   # envelope follower in 64-sample steps (fast enough in numpy-less python)
    s = speech[i]; g = (a if s > g else r) ** 64 * (g - s) + s; duck[i:i + 64] = g
duck_gain = 10 ** (-6 * duck / 20)   # -6 dB while he speaks
v_rms = np.sqrt(np.mean(voice[speech > 0] ** 2)); m_rms = np.sqrt(np.mean((mus.mean(0) * duck_gain)[speech > 0] ** 2))
music = mus * duck_gain * (v_rms / m_rms) * 10 ** (-12 / 20)   # music sits 12 dB under the voice while he speaks
music = np.tanh(music * 1.2) / 1.2
def writewav(p, x):
    x = np.clip(x, -1, 1); st = x if x.ndim == 2 else np.stack([x, x])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', p], input=st.T.astype(np.float32).tobytes(), check=True)
writewav(os.path.join(ROOT, 'public/five_rules/bed.wav' if V == 1 else f'public/five_rules/bed_v{V}.wav'), music)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/five_rules_mix_raw.wav' if V == 1 else f'out/five_rules_v{V}_mix_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
