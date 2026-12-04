#!/usr/bin/env python3
"""Lights Out — original background score, made from scratch (no samples) and timed to the narration (2026-12-04).
Scary but catchy: a minor-key pluck hook (Am - Am - F - E) that the ear can hum, a low drone that never stops, a pulse that
builds, heavy hits on the story beats (Mia taken, every 'Dead.', the Lantern Man, 'but one.'), a hush on 'Shhh', and a
major-key lift when Sam walks the 43 kids home. Ducked under the voice (bed ~12 dB under speech, per R6_VOICE_SOUND).
usage: python3 src/videos/05_lights_out/score.py  -> public/lights_out/bed.wav (music, ducked) + out/lights_out_mix.wav (voice + music)"""
import os, re, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SR = 44100; DUR = 101.6; N = int(DUR * SR); T = np.arange(N) / SR
rng = np.random.default_rng(9)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def auto(keys):  # [(t, gain), ...] -> per-sample gain curve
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

# ---------------------------------------------------------------- harmony + hook
CH = {'Am': [57, 60, 64], 'F': [53, 57, 60], 'E': [52, 56, 59], 'Dm': [50, 53, 57], 'C': [48, 55, 60, 64], 'G': [43, 55, 59, 62],
      'Am9': [45, 57, 60, 64, 71], 'Fmaj7': [41, 57, 60, 64], 'Bb': [46, 53, 58, 62]}
ROOT_ = {'Am': 45, 'F': 41, 'E': 40, 'Dm': 38, 'C': 48, 'G': 43, 'Am9': 45, 'Fmaj7': 41, 'Bb': 46}
HOOK = {'Am': [69, 76, 72, 76, 69, 76, 71, 76], 'Am2': [69, 76, 72, 76, 69, 77, 76, 72], 'F': [65, 72, 69, 72, 65, 72, 69, 72],
        'E': [64, 71, 68, 71, 64, 71, 68, 74], 'C': [72, 76, 79, 76, 72, 76, 79, 84], 'G': [71, 74, 79, 74, 71, 74, 79, 83],
        'Dm': [62, 69, 65, 69, 62, 69, 65, 69]}
MINOR = [('Am', 'Am'), ('Am', 'Am2'), ('F', 'F'), ('E', 'E')]; MAJOR = [('C', 'C'), ('G', 'G'), ('Am', 'Am'), ('F', 'F')]
BAR = 2.4; E8 = BAR / 8   # 100 BPM

pad = np.zeros(N); pl = [np.zeros(N), np.zeros(N)]; bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N); drone = np.zeros(N)

def section(t0, t1, prog=MINOR, hook=1.0, padg=1.0, bassg=0.0, kickg=0.0, octave=0, half=False, bright=0.5, cut=1100):
    bar = BAR * (2 if half else 1); e8 = bar / 8; t = t0; i = 0
    while t < t1 - 0.05:
        chord, hk = prog[i % len(prog)]; end = min(t + bar, t1)
        if padg: put(pad, padg * padtone(CH[chord], end - t + 1.4, att=0.9, rel=1.4, cut=cut), t)
        for k in range(8):
            tk = t + k * e8
            if tk >= t1 - 0.02: break
            if hook: put(pl[k % 2], hook * (0.85 if k % 2 else 1.0) * pluck(HOOK[hk][k] + 12 * octave, 1.6, bright), tk)
            if bassg and not half: put(bass, bassg * (1.0 if k % 2 == 0 else 0.6) * bassnote(ROOT_[chord]), tk)
            if bassg and half and k % 2 == 0: put(bass, bassg * bassnote(ROOT_[chord], 0.5), tk)
            if kickg and k in (0, 4): put(drums, kickg * kick(), tk)
        t += bar; i += 1

# 0 - 9.5  hook from the first frame ("In this town, the lights go out at nine")
section(0.0, 9.5, hook=0.9, padg=0.8)
put(fx, swell(CH['Dm'], 1.6, 0.5), 5.13 - 1.6)                       # "the dark has hands."
put(fx, boom(0.7), 9.47)                                              # "...never come back."
# 9.8 - 28.6  the town's rules: bass + kick join (groove)
section(9.8, 19.0, hook=0.75, padg=0.6, bassg=0.7, kickg=0.0)
section(12.2, 19.0, hook=0, padg=0, bassg=0, kickg=0.55)
for tp in (19.07, 19.41, 19.73): put(fx, 0.45 * kick(1, 160, 60, 0.08), tp); put(fx, 0.25 * stab([81, 82], 1, 0.2), tp)   # Pop. Pop. Pop.
put(fx, stab([57, 58, 63], 0.55, 1.2), 20.86)                         # "died anyway."
section(21.7, 25.4, hook=0.0, padg=0.7, prog=[('Dm', 'Dm'), ('E', 'E')], cut=700)
for tp in (22.45, 23.74, 24.53): put(fx, 0.5 * heartbeat(1), tp)       # eats batteries / bulbs / candles
put(fx, riser(3.1, 0.35), 25.5); put(fx, boom(0.8), 28.62)            # "...before the clock strikes nine."
# 28.95 - 36.4  Sam + the duck + Duck Boy: the entertaining stretch (full groove)
section(28.95, 36.4, hook=0.85, padg=0.6, bassg=0.75, kickg=0.6, bright=0.6)
# 36.4 - 40.5  Grandpa
section(36.4, 40.6, prog=[('Dm', 'Dm'), ('E', 'E')], hook=0.5, padg=0.8, bassg=0.4, cut=800, half=True)
put(fx, riser(2.2, 0.3), 38.3)
# 40.9 - 45.7  Mia gets up; Dong x3; Click.
section(40.9, 45.75, hook=0.45, padg=0.6, bassg=0.6, bright=0.35)
for tp in (41.0, 41.75, 42.5, 43.2): put(fx, 0.45 * heartbeat(1), tp)
for tp in (43.95, 44.52, 45.09): put(fx, boom(0.75, 1.6), tp); put(fx, stab([45, 52, 57], 0.35, 1.4), tp)
# 45.73 "Click." -> silence ... 46.2 Mia taken: the big hit (music-only beat)
put(fx, swell(CH['Bb'] + [64], 0.45, 0.6), 46.2 - 0.45)
put(fx, boom(1.0, 3.2), 46.2); put(fx, stab([45, 46, 51, 52, 58], 0.9, 2.2), 46.2)
# 48 - 54.4  Dad / phone / neighbours: tense pulse, a stab on every "Dead."
section(48.0, 54.4, prog=[('Am', 'Am'), ('Bb', 'Am')], hook=0.0, padg=0.5, bassg=0.8, kickg=0.0, cut=900)
for tp in np.arange(48.0, 54.3, 0.6): put(drums, 0.4 * heartbeat(1), tp)
for tp in (49.65, 51.28, 53.75): put(fx, stab([57, 58, 64], 0.8, 0.9), tp); put(fx, boom(0.55, 1.2), tp)
# 54.4 - 57.4  "Every light in town was useless. Except one."
put(pad, 0.6 * padtone(CH['Dm'], 3.0, cut=600), 54.4)
put(pl[0], 0.8 * pluck(88, 2.5, 0.9), 56.85); put(pl[1], 0.5 * pluck(83, 2.5, 0.9), 57.0)   # a tiny glint of hope
put(fx, riser(2.0, 0.55), 57.5)                                       # crawling under the bed
# 59.45 - 72.9  the endless dark under the bed: wonder + dread
put(fx, boom(1.0, 4.0), 59.45)
put(pad, 0.9 * padtone(CH['Am9'], 3.3, att=0.3, cut=1500), 59.45); put(pad, 0.9 * padtone(CH['Fmaj7'], 3.2, cut=1500), 62.6)
put(pad, 0.9 * padtone(CH['C'], 3.6, cut=1700), 63.1 + 2.5); put(pad, padtone(CH['G'], 3.2, cut=1900), 68.2)
put(pad, 1.1 * padtone(CH['Am9'] + [76], 3.5, att=1.5, cut=2200), 66.3)   # every kid who ever disappeared — swell
put(pad, 0.8 * padtone(CH['Fmaj7'], 3.6, cut=1400), 69.5)              # holding them. Gently.
for k, m in enumerate([76, 72, 69, 71, 72, 76, 74, 72, 69, 64]): put(pl[k % 2], 0.35 * pluck(m, 2.2, 0.35), 60.2 + k * 1.15)
for tp in np.arange(59.9, 72.5, 1.2): put(drums, 0.28 * heartbeat(1), tp)
# 72.9 "Shhh." -> hush; 75.1 the Lantern Man
put(fx, swell(CH['Dm'] + [44], 2.0, 0.5), 75.1 - 2.0)
section(75.1, 81.7, prog=[('Am', 'Am'), ('E', 'E')], hook=0.6, padg=0.7, bassg=0.7, half=True, octave=-1, bright=0.3, cut=750)
for tp in np.arange(75.1, 81.6, 0.75): put(drums, 0.5 * heartbeat(1), tp)
put(fx, boom(0.9, 2.4), 77.19); put(fx, stab([40, 46, 52], 0.7, 1.6), 78.22)       # "Tall." / "Carrying a lantern."
put(fx, riser(2.3, 0.35), 79.1)
# 81.7 the twist: "The dark never took those kids. It hid them."
put(pad, 0.85 * padtone(CH['Fmaj7'], 2.4, att=0.05, cut=1600), 81.7); put(pad, 0.85 * padtone(CH['C'], 2.6, cut=1600), 84.1)
put(fx, swell(CH['Am9'], 1.2, 0.5), 83.5 - 1.2)
section(85.8, 89.05, prog=[('Dm', 'Dm'), ('E', 'E')], hook=0.7, padg=0.6, bassg=0.8, kickg=0.7, cut=1200)
put(fx, riser(3.2, 0.5), 85.85); put(fx, boom(1.0, 2.0), 89.06); put(fx, stab([57, 64, 69, 72], 0.6, 1.5), 89.06)   # "...but one."
# 89.99 - 95.4  he walks them home: major lift
section(89.99, 95.4, prog=MAJOR, hook=0.75, padg=0.75, bassg=0.55, kickg=0.45, bright=0.7, cut=1800)
# 95.44 - end  reprise of the opening hook, final sting on "Now you know why."
section(95.44, 98.4, hook=0.75, padg=0.7, bassg=0.5)
put(fx, boom(1.0, 3.0), 98.46); put(fx, stab([45, 51, 57, 58], 0.75, 2.4), 98.46); put(pl[0], 0.6 * pluck(57, 3.0, 0.3), 98.46)

# drone that never stops (A, with a slow-moving fifth)
lfo = 0.5 + 0.5 * np.sin(2 * np.pi * T / 9.0)
drone[:] = (np.sin(2 * np.pi * 55 * T) * 0.6 + np.sin(2 * np.pi * 82.4 * T + 1) * 0.25 * lfo + lp(rng.normal(0, 1, N), 220) * 0.4)

# ---------------------------------------------------------------- bus gains over time (hush on Click / Shhh, end fade)
G = auto([(0, 0), (0.05, 1), (45.75, 1), (45.85, 0.0), (46.15, 0.0), (46.2, 1), (72.9, 1), (73.5, 0.05), (74.6, 0.05), (75.1, 1), (100.6, 1), (101.55, 0)])
DR = auto([(0, 0), (1.5, 1), (45.75, 1), (45.85, 0.3), (72.9, 1), (73.5, 0.45), (75.1, 1), (99.5, 1), (101.55, 0)])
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
voice = readwav(os.path.join(ROOT, 'public/lights_out/voice_v1.wav'))[:N]; voice = np.pad(voice, (0, N - len(voice)))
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
writewav(os.path.join(ROOT, 'public/lights_out/bed.wav'), music)
mix = music + voice[None, :]
writewav(os.path.join(ROOT, 'out/lights_out_mix_raw.wav'), mix / max(1.0, np.abs(mix).max()))
print('music written; speech-weighted music/voice = %.1f dB' % (20 * np.log10(np.sqrt(np.mean(music.mean(0)[speech > 0] ** 2)) / v_rms)))
