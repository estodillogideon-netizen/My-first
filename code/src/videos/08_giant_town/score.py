#!/usr/bin/env python3
"""Giant Town — original horror score from scratch (no samples), timed to the narration (2026-12-06).
A low drone under everything, a broken music-box LULLABY in A minor (the giant's song for its baby: it comes back when the twist lands),
wooden door KNOCKS on every knock, BOOMS for the footsteps, a heartbeat while we wait, a rip + rumble when the house is pulled out,
a sad choir for the family, silence before the door opens, a huge stab when it is taller than the house, the lullaby with choir when it
cries, a shimmer for "we made you small", the last knocks land and cut to black.
usage: python3 src/videos/08_giant_town/score.py -> public/giant_town/bed_v1.wav + out/giant_town_mix_raw.wav"""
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
def HIT(t, ch='Am', lvl=0.8, d=2.0): put(fx, swell(CH[ch], 0.9, 0.45), t - 0.9); put(fx, boom(lvl, d), t)

# ---- HOOK 0 - 8.1
put(air, wind(8.5, 0.7, 200, 900, 0.15), 0.0)
put(pad, 0.6 * padtone([45, 52, 53], 4.0, att=0.6, cut=500), 0.0); put(pad, 0.6 * padtone([41, 48, 49], 4.5, att=0.8, cut=500), 3.9)
lullaby(0.15, 0.3, 0.32, 6)
put(fx, 0.6 * growl(0.9), R['h_eyes'] + 0.05); put(fx, stab([45, 46, 52], 0.35, 0.8), R['h_eyes'] + 0.06)
for k in [R['h_knock'] + 0.12, R['h_knock'] + 0.42]: put(fx, knockfx(0.9), k)
put(fx, tick(0.6, 2400), R['h_clock'] + 0.13)
put(fx, creak(0.8, 0.45), R['h_open'] + 0.12); put(fx, stab([45, 51, 57, 58], 0.75, 1.4), R['h_open'] + 0.75); put(fx, boom(0.6, 1.4), R['h_open'] + 0.75)
put(fx, riser(1.0, 0.35), R['h_dont'] + 0.3); put(fx, creak(1.0, 0.5), R['h_dont'] + 1.1)
HIT(R['h_gone'], 'Am', 0.9, 2.4); put(air, wind(2.0, 0.6, 300, 1400, 0.5), R['h_gone'])
for tp in np.arange(R['h_why'] + 0.3, R['p_porter'], 0.62): put(fx, thud(0.45), tp)
put(fx, 0.5 * growl(1.0), R['h_why'] + 0.75)
# ---- THE PORTERS 8.1 - 12.4: quiet, the lullaby far away
put(pad, 0.5 * padtone(CH['Am'], 4.6, att=1.0, cut=600), R['p_porter']); lullaby(R['p_porter'] + 0.3, 0.32, 0.25, 9, 0)
put(fx, click(0.5), R['p_lock'] + 0.4); put(fx, click(0.4), R['p_lock'] + 0.5)
# ---- BOOM BOOM BOOM, the forest shaking 12.4 - 18.7
for k, b in enumerate(words(r'boom', 12, 14.5)): put(fx, boom(0.75 + 0.1 * k, 1.6), b); put(drums, kick(0.9, 70, 30, 0.4), b)
put(air, wind(4.5, 1.2, 150, 1200, 0.7), R['f_shake']); put(pad, 0.55 * padtone([45, 46, 52], 5.0, att=0.8, cut=450), R['f_shake'])
for tp in np.arange(R['g_out'] + 0.2, R['g_knock'] - 0.3, 0.88): put(fx, boom(0.45, 1.0), tp)
put(fx, 0.5 * growl(1.4), R['g_out'] + 0.3)
# ---- KNOCK KNOCK KNOCK at the Porters', the lights go off, the wait 18.7 - 23.5
for k in words(r'knock', 18.6, 19.95): put(fx, knockfx(0.95), k)
put(fx, click(0.8), (words(r'off', 19.9, 21.2) or [R['p_lights'] + 0.9])[0])
for tp in np.arange(R['p_hide'], R['g_grab'], 0.7): put(drums, 0.55 * heartbeat(1), tp)
put(fx, 0.35 * sniff(1), R['g_wait'] + 0.5); put(fx, 0.35 * sniff(1), R['g_wait'] + 0.8)
# ---- GRAB + PULL 23.5 - 26.7
put(fx, stab([45, 48, 51, 57], 0.8, 1.4), R['g_grab'] + 0.15); put(fx, creak(1.4, 0.7), R['g_grab'] + 0.6); put(fx, riser(1.0, 0.45, 150, 900), R['g_pull'] - 0.9)
put(fx, boom(1.0, 3.0), R['g_pull'] + 0.15); put(fx, 0.9 * growl(1.6), R['g_pull'] + 0.15); put(air, wind(2.0, 1.4, 120, 800, 1.5), R['g_pull'] + 0.1)
for k in range(10): put(fx, thud(0.25 + 0.03 * k), R['g_pull'] + 0.35 + k * 0.09)
put(fx, stab([57, 60, 63], 0.5, 0.6), R['k_gasp'] + 0.02)
# ---- THE FAMILY 26.7 - 30.1: sad choir, a toll on each name
put(pad, choir([57, 60, 64], 3.5, 0.55), R['p_mr']); 
for s_ in ('p_mr', 'p_mrs', 'p_kids', 'p_dog'): put(fx, 0.6 * mbox(57, 2.0), R[s_] + 0.05); put(fx, boom(0.3, 1.0), R[s_] + 0.05)
# ---- THE MORNING 30.1 - 33.7
put(air, wind(3.8, 0.5, 400, 1600, 0.2), R['m_hole']); lullaby(R['m_hole'] + 0.2, 0.3, 0.3, 10, 0)
# ---- LAST NIGHT 33.7 - 47.7
put(pad, 0.6 * padtone([45, 52, 53], 6.0, att=1.0, cut=450), R['n_house']); put(fx, tick(0.7, 2400), (words(r'three', 34.6, 35.95) or [35.0])[0])
for k in words(r'knock', 35.8, 37.15): put(fx, knockfx(1.0), k)
put(fx, stab([45, 51, 56], 0.6, 1.0), R['n_our'] + 0.15)
for tp in np.arange(R['n_mom'], R['n_bulge'], 0.5): put(drums, 0.6 * heartbeat(1.1), tp)
bk = (words(r'knock', 41.6, 42.4) or [R['n_bulge'] + 0.05])[0]; put(fx, knockfx(1.0, big=True), bk); put(fx, boom(1.0, 2.6), bk); put(fx, stab([33, 45, 46, 52], 0.9, 1.6), bk)
put(air, wind(1.6, 1.2, 100, 600, 3.0), R['n_shake']); put(fx, creak(1.4, 0.6), R['n_shake'] + 0.1)
for tp in np.arange(R['n_think'], R['n_open'] + 0.6, 0.85): put(drums, 0.5 * heartbeat(1), tp)
put(fx, creak(1.0, 0.7), R['n_open'] + 0.15)
# ---- THE GIANT AT THE DOOR 47.7 - 58.7
HIT(R['r_tall'], 'Am', 1.0, 3.0); put(fx, stab([33, 45, 52, 57, 58], 0.95, 2.2), R['r_tall'])
put(fx, stab([57, 63, 64], 0.6, 0.9), R['r_eyes'] + 0.15); put(fx, 0.8 * growl(1.4), R['r_teeth'] + 0.1)
put(fx, riser(R['r_stop'] - R['r_claw'], 0.6, 120, 1600), R['r_claw'])
put(fx, click(0.9), R['r_stop'] + 0.12)
for k in range(3): put(fx, 0.8 * sniff(1), R['r_sniff'] + 0.1 + k * 0.28)
put(pad, choir([57, 60, 64], 2.2, 0.5), R['r_cry'] + 0.2); lullaby(R['r_cry'] + 0.3, 0.33, 0.5, 15, 0)
# ---- THE TRUTH 58.7 - 80.7
put(pad, 0.5 * padtone(CH['F'], 4.0, cut=800), R['b_claw']); put(pad, 0.5 * padtone(CH['Am'], 4.2, cut=800), R['b_mine'] + 0.6)
put(fx, 0.6 * mbox(88, 2.2), R['b_claw'] + 1.2)
put(fx, boom(0.4, 1.2), R['t_knees'] + 0.4)
put(fx, swell([57, 60, 64, 69], 1.0, 0.6), R['t_flash'] - 1.0); put(fx, shimmer(1.2, 0.4), R['t_flash'])
put(pad, choir([57, 64, 69], 4.0, 0.45, 2000), R['t_flash'] + 0.1); lullaby(R['t_flash'] + 0.2, 0.3, 0.4, 13, 1)
sh = R['t_small'] + 0.55; put(fx, riser(0.6, 0.4, 600, 2600), sh - 0.6); put(fx, shimmer(1.2, 0.7), sh - 0.1); put(fx, boom(0.4, 1.0), sh)
put(pad, 0.5 * padtone(CH['F'], 2.5, cut=1000), R['t_keep']); put(fx, 0.5 * mbox(81, 1.2), R['t_keep'] + 0.6)
put(pad, 0.6 * padtone(CH['Dm'], 3.4, cut=700), R['t_never']); put(pad, 0.6 * padtone(CH['E'], 3.3, cut=700), R['t_baby'])
put(pad, choir([57, 60, 64, 69], 2.6, 0.6), R['t_hand'])
put(fx, stab([57, 58, 64], 0.7, 1.2), R['t_scream'] + 0.05)
put(fx, riser(2.0, 0.6, 100, 900), R['t_grow']); put(fx, 0.8 * growl(2.0), R['t_grow'] + 0.4); put(fx, creak(1.4, 0.5), R['t_grow'] + 0.5)
# ---- THE END 80.7 - end
lullaby(R['e_walk'] + 0.1, 0.33, 0.45, 15, -1); put(pad, 0.55 * padtone(CH['Am'], 3.6, cut=700), R['e_walk']); put(pad, 0.55 * padtone(CH['F'], 2.0, cut=700), R['e_town'] + 1.5)
put(fx, stab([45, 51, 57], 0.5, 1.0), R['e_eyes'] + 0.15); put(fx, stab([45, 51, 57], 0.6, 1.0), R['e_eyes'] + 0.5)
EK = [R['e_knock'] + d for d in (0.3, 0.62, 1.25, 1.55, 2.15, 2.45)]
for k, t_ in enumerate(EK): put(fx, knockfx(0.8 + 0.04 * k), t_)
put(fx, boom(1.0, 2.0), EK[-1]); put(fx, stab([33, 45, 52, 57, 58], 0.9, 1.6), EK[-1])

lfo = 0.5 + 0.5 * np.sin(2 * np.pi * T / 9.0)
drone[:] = (np.sin(2 * np.pi * 55.0 * T) * 0.5 + np.sin(2 * np.pi * 58.3 * T + 1) * 0.3 * lfo + np.sin(2 * np.pi * 110 * T) * 0.15 + lp(rng.normal(0, 1, N), 180) * 0.35)
G = auto([(0, 0), (0.05, 1), (R['n_open'] + 0.2, 1), (R['n_open'] + 0.4, 0.5), (R['r_tall'] - 0.05, 0.5), (R['r_tall'], 1), (END - 0.6, 1), (END, 0)])
DR = auto([(0, 0), (1.0, 0.8), (R['m_hole'], 0.8), (R['m_hole'] + 0.5, 0.3), (R['n_house'], 1.0), (R['t_flash'], 1.0), (R['t_flash'] + 0.3, 0.3), (R['t_never'], 0.8), (END - 0.6, 1.0), (END, 0)])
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
voice = readwav(os.path.join(ROOT, 'public/giant_town/voice_v1.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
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
writewav(os.path.join(ROOT, 'public/giant_town/bed_v1.wav'), music)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/giant_town_mix_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
