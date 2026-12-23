# 23 THE WEATHER MAN score v1 (2026-12-23) - the v2 "bouncy" comedy style the user liked (search history v2 / haunted): a bouncy beat under almost
# every scene, a whistle lead on the tunes, cowbell / woodblock / shaker, "dun-dun-DUN" brass hits, xylophone runs on the gags, plus weather sound
# (wave crash, rain, wind, thunder - all filtered noise with volume-only envelopes).
# No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides, no risers - every note holds one fixed pitch;
# swells are volume only. One story silence: the breath after "chance of-" before the lightning BOOM.
# Mix: the bed is levelled (1 s RMS) and sits 5.0 dB under the voice; it ducks 2 dB while the narrator talks.
# Writes code/public/weather/bed_v1_free.wav and code/out/wm_audio/mix_v1.wav (voice v3 + bed).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/weather'
WJ = json.load(open(f'{ROOT}/weather-man/words.json')); WORDS = WJ['words']; END = WJ['end']
TL = open(f'{ROOT}/code/src/videos/23_weather/timeline.ts').read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); rng = np.random.default_rng(23)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
bp = lambda x, a, b: hp(lp(x, b, 2), a, 2)
mel = np.zeros(N); pad = np.zeros(N); fx = np.zeros(N); drm = np.zeros(N); amb = np.zeros(N)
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
    raise ValueError(rx)
# ---------------------------------------------------------------- instruments (all fixed pitch)
def celesta(m, level=1.0, d=1.4):
    n = int((d + 0.3) * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / (d * 0.18)) + 0.12 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (d * 0.5))
    return level * y * env(n, 0.002, 1e9, 1, 0.06)
def marimba(m, level=1.0, d=0.45):
    n = int((d + 0.25) * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.4 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / (d * 0.12)) + 0.15 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (d * 0.4))
    return level * y * env(n, 0.002, 1e9, 1, 0.05)
def pluck(m, level=1.0, d=0.7):
    n = int((d + 0.2) * SR); t = np.arange(n) / SR; f = mf(m); y = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (d * 0.3))
    return level * y * env(n, 0.004, 1e9, 1, 0.05)
def pizz(m, level=1.0):   # tiptoe pizzicato: very short pluck
    return pluck(m, level, 0.12)
def synbass(m, level=1.0, d=0.28):   # round fixed-pitch bass for the dance beats
    n = int((d + 0.1) * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return level * y * env(n, 0.005, d * 0.8, 0.0, 0.03)
def padtone(ms, dur, att=1.5, rel=2.0, cut=900):
    n = int(dur * SR); y = np.zeros(n); t = np.arange(n) / SR
    for m in ms:
        for h, a in [(1, 1.0), (2, 0.3)]: y += a * np.sin(2 * np.pi * mf(m) * h * t + rng.uniform() * 6)
    return lp(y, cut, 2) / len(ms) * env(n, att, 1e9, 1, rel)
def stab(ms, level=1.0, d=0.35):   # a short bright chord hit (brass-ish, fixed)
    n = int((d + 0.2) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in ms:
        for h, a in [(1, 1.0), (2, 0.5), (3, 0.3), (4, 0.15)]: y += a * np.sin(2 * np.pi * mf(m) * h * t)
    return level * lp(y / len(ms), 3500) * env(n, 0.01, d, 0.0, 0.05)
def thud(level=1.0, d=1.6):
    n = int((d + 0.5) * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 44 * t) * np.exp(-t / (d * 0.35)) + 0.3 * lp(rng.normal(0, 1, n), 400) * np.exp(-t / 0.12)
    return level * y / np.abs(y).max()
def ding(level=1.0, base=88):
    n = int(2.4 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f, a, d in [(mf(base), 1.0, 0.9), (mf(base + 7), 0.55, 0.6), (mf(base) * 2.76, 0.12, 0.15), (mf(base - 12), 0.35, 1.2)]: y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    return level * y / np.abs(y).max() * env(n, 0.001, 1e9, 1, 0.1)
def shimmer(level=1.0, dur=1.4):
    n = int(dur * SR); t = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * mf(m) * t) for m, a in [(86, 1.0), (89, 0.7), (93, 0.6), (98, 0.35)])
    sw = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2; air = 0.3 * bp(rng.normal(0, 1, n), 3000, 9000) * sw
    return level * (y / 2.6 * sw + air)
def tick(level=1.0, f=1180):
    n = int(0.2 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.018) + 0.3 * hp(rng.normal(0, 1, n), 3000) * np.exp(-t / 0.004)
    return level * y
def kick(level=1.0):   # fixed 55 Hz body + a click (no pitch drop)
    n = int(0.35 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.11) + 0.5 * np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.03) + 0.25 * hp(rng.normal(0, 1, n), 2000) * np.exp(-t / 0.003)
    return level * y
def snare(level=1.0):
    n = int(0.3 * SR); t = np.arange(n) / SR; y = 0.8 * bp(rng.normal(0, 1, n), 1200, 7000) * np.exp(-t / 0.07) + 0.6 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
    return level * y
def hat(level=1.0, d=0.03):
    n = int(0.12 * SR); t = np.arange(n) / SR; return level * hp(rng.normal(0, 1, n), 7000) * np.exp(-t / d)
def clap(level=1.0):   # three quick noise slaps
    n = int(0.3 * SR); t = np.arange(n) / SR; y = np.zeros(n); src = bp(rng.normal(0, 1, n), 900, 5000)
    for k, o in enumerate([0, 0.011, 0.022]): i = int(o * SR); y[i:] += src[:n - i] * np.exp(-np.arange(n - i) / SR / (0.008 if k < 2 else 0.09))
    return level * y / 2
def whoosh(dur, level=1.0, lo=300, hi=3000):   # moving air: filtered noise, volume swell only
    n = int(dur * SR); t = np.arange(n) / SR; sw = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return level * bp(rng.normal(0, 1, n), lo, hi) * sw
def snap(level=1.0):   # the CRACK: one dry snap + a woody knock
    n = int(0.5 * SR); t = np.arange(n) / SR; y = hp(rng.normal(0, 1, n), 1500) * np.exp(-t / 0.006) + 0.7 * np.sin(2 * np.pi * 320 * t) * np.exp(-t / 0.03) + 0.4 * np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.06)
    return level * y / np.abs(y).max()
def crowd(t0, t1, level=0.3, att=0.6, rel=0.8, lo=300, hi=2500):   # a crowd bed: many soft noise voices (no modulation)
    n = int((t1 - t0) * SR); y = bp(rng.normal(0, 1, n), lo, hi) + 0.4 * bp(rng.normal(0, 1, n), 2500, 6000)
    put(amb, level * y * env(n, att, 1e9, 1, rel), t0)
def roar(t0, dur, level=0.6):   # the cheer: a bright crowd swell + whistles at fixed pitches
    crowd(t0, t0 + dur, level, 0.25, 1.5, 500, 4000)
    for k in range(5):
        tt = t0 + 0.3 + k * 0.45 + rng.uniform(0, 0.2); m = int(rng.choice([96, 98, 100])); n = int(0.35 * SR)
        put(amb, 0.08 * level * np.sin(2 * np.pi * mf(m) * np.arange(n) / SR) * env(n, 0.03, 1e9, 1, 0.1), tt)
def chord(ms, t0, t1, att=1.0, rel=1.5, cut=900, level=1.0): put(pad, level * padtone(ms, max(0.2, t1 - t0) + rel, att, rel, cut), t0)

# ---------------------------------------------------------------- the tune (my own) + grooves
Dm, Bb, Gm, A7 = [50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]
F, C, Dm2, Bb2 = [41, 48, 53, 57], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62]
TUNE_M = [(69, 0.5), (70, 0.5), (69, 0.5), (65, 0.5), (62, 1), (None, 0.5), (64, 0.5), (65, 0.5), (67, 0.5), (65, 0.5), (64, 0.5), (61, 1.5),
          (None, 0.5), (69, 0.5), (70, 0.5), (72, 0.5), (74, 1), (72, 0.5), (70, 0.5), (69, 0.5), (67, 0.5), (65, 0.5), (64, 0.5), (62, 2)]
TUNE_J = [(72, 0.5), (74, 0.5), (72, 0.5), (69, 0.5), (65, 1), (None, 0.5), (67, 0.5), (69, 0.5), (70, 0.5), (69, 0.5), (67, 0.5), (64, 1.5),
          (None, 0.5), (72, 0.5), (74, 0.5), (76, 0.5), (77, 1), (76, 0.5), (74, 0.5), (72, 0.5), (70, 0.5), (69, 0.5), (67, 0.5), (65, 2)]
BASS_M = [38, 34, 31, 33]; BASS_J = [29, 36, 38, 34]
def tune(t0, t1, beat, notes=TUNE_M, inst=celesta, level=1.0, oct_=0, bass=None, start=0):
    t = t0; i = start; nb = 0.0
    while t < t1 - 0.08:
        m, d = notes[i % len(notes)]
        if m: put(mel, inst(m + oct_, level * (0.9 + 0.1 * rng.uniform())), t)
        if bass and abs(nb % 2) < 1e-6: put(mel, pluck(bass[int(nb // 2) % 4], level * 0.55), t)
        t += d * beat; i += 1; nb += d
def chords(t0, t1, seq, each, level=0.5, cut=900):
    t = t0; k = 0
    while t < t1 - 0.2: chord(seq[k % len(seq)], t, min(t1, t + each), 0.25, 0.6, cut, level); t += each; k += 1
def groove(t0, t1, bpm, level=1.0, bass=(38, 38, 41, 36), full=True, phase0=None):
    """a dance beat locked to t0 (beat 1 = t0): kick on 1-2-3-4 (four on the floor), clap on 2+4, hats on the 8ths, bass on 8ths"""
    b = 60 / bpm; k = 0; t = t0 if phase0 is None else phase0
    while t < t1 - 0.02:
        if t >= t0 - 1e-6:
            put(drm, kick(0.9 * level), t)
            if k % 2 == 1 and full: put(drm, clap(0.55 * level), t)
            put(drm, hat(0.18 * level), t + b / 2); put(drm, hat(0.1 * level, 0.015), t)
            bm = bass[(k // 4) % len(bass)]
            if full: put(mel, synbass(bm, 0.5 * level), t + b / 2); put(mel, synbass(bm + 12 if k % 4 == 3 else bm, 0.35 * level, 0.18), t)
        t += b; k += 1


# ---------------------------------------------------------------- my own tunes
F_, Bb_, C_, Dm_, Gm_ = [41, 48, 53, 57], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 65], [43, 50, 55, 58]
SUN = [(72, 0.5), (69, 0.5), (72, 0.5), (74, 0.5), (72, 1), (69, 0.5), (65, 0.5), (67, 0.5), (69, 0.5), (70, 0.5), (69, 0.5), (67, 1.5), (None, 0.5),
       (69, 0.5), (70, 0.5), (72, 0.5), (77, 1), (76, 0.5), (74, 0.5), (72, 0.5), (70, 0.5), (69, 0.5), (67, 0.5), (65, 2)]
BOX = [(74, 1), (77, 0.5), (76, 0.5), (74, 1), (69, 1), (70, 1), (69, 0.5), (67, 0.5), (65, 2), (62, 1), (65, 1), (64, 1), (61, 1), (62, 2)]
LOVE = [(76, 1.5), (77, 0.5), (79, 1), (76, 1), (74, 1.5), (72, 0.5), (74, 2), (72, 1.5), (74, 0.5), (76, 1), (72, 1), (69, 3), (None, 1)]
TIP = [(62, 0.5), (None, 0.5), (65, 0.5), (None, 0.5), (69, 0.5), (68, 0.5), (69, 0.5), (None, 0.5), (62, 0.5), (None, 0.5), (64, 0.5), (65, 0.5), (64, 1), (None, 1)]
BASS_SUN = [41, 46, 48, 41]; BASS_TIP = [38, 38, 33, 38]
def light_beat(t0, t1, bpm, level=0.5):
    """soft sitcom kit: kick on 1 and 3, snare-brush on 2 and 4, hats on the 8ths"""
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.02:
        if k % 2 == 0: put(drm, kick(0.55 * level), t)
        else: put(drm, snare(0.25 * level), t)
        put(drm, hat(0.12 * level), t + b / 2); t += b; k += 1
def clicks(t0, t1, rate=12, level=0.35):
    """phone typing: tiny fixed-pitch clicks"""
    t = t0
    while t < t1: put(fx, tick(level * (0.8 + 0.2 * rng.uniform()), 2400), t); t += 1 / rate * (0.85 + 0.3 * rng.uniform())
def heartbeat(t0, t1, bpm=72, level=0.7):
    b = 60 / bpm; t = t0
    while t < t1: put(drm, kick(level), t); put(drm, kick(0.6 * level), t + 0.22); t += b
def beeps(t0, n, level=0.35, m=93, gap=0.22):
    for k in range(n):
        nn = int(0.12 * SR); tt = np.arange(nn) / SR; put(fx, level * np.sin(2 * np.pi * mf(m) * tt) * env(nn, 0.004, 1e9, 1, 0.02), t0 + k * gap)


# ---------------------------------------------------------------- v2 instruments (all fixed pitch)
def whistle(m, level=1.0, d=0.3):   # a clean whistle lead: pure tone + a little breath, no vibrato
    n = int((d + 0.12) * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) + 0.08 * np.sin(2 * np.pi * 2 * f * t) + 0.05 * bp(rng.normal(0, 1, n), f * 0.9, min(f * 3, 18000))
    return level * y * env(n, 0.025, 1e9, 1, 0.08) * np.clip((d + 0.1 - t) / 0.08, 0, 1)
def woodblock(level=1.0, f=1250):
    n = int(0.12 * SR); t = np.arange(n) / SR; return level * (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t / 0.018)
def cowbell(level=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR; y = np.sign(np.sin(2 * np.pi * 540 * t)) + np.sign(np.sin(2 * np.pi * 800 * t))
    return level * 0.25 * bp(y, 400, 4000) * (np.exp(-t / 0.05) * 0.7 + 0.3 * np.exp(-t / 0.2))
def shaker(level=1.0):
    n = int(0.08 * SR); t = np.arange(n) / SR; return level * hp(rng.normal(0, 1, n), 5000) * np.minimum(1, t / 0.01) * np.exp(-t / 0.025)
def tuba(m, level=1.0, d=0.22):   # a short round low brass note (the comic "bomp"), fixed pitch
    n = int((d + 0.1) * SR); t = np.arange(n) / SR; f = mf(m); y = sum(a * np.sin(2 * np.pi * f * h * t) for h, a in [(1, 1.0), (2, 0.6), (3, 0.3), (4, 0.12)])
    return level * lp(y, 1400) * env(n, 0.012, d * 0.7, 0.0, 0.05)
def dun3(t0, root=50, level=0.9, gap=0.28):   # "dun - dun - DUN!"
    put(fx, stab([root, root + 7, root + 12], 0.6 * level, 0.18), t0); put(fx, stab([root - 1, root + 6, root + 11], 0.6 * level, 0.18), t0 + gap)
    put(fx, stab([root - 3, root + 3, root + 9, root + 12], level, 0.7), t0 + 2 * gap); put(drm, kick(0.8 * level), t0 + 2 * gap)
def xrun(t0, ms, step=0.045, level=0.45):   # a xylophone run: separate notes, each one fixed
    for k, m in enumerate(ms): put(fx, marimba(m, level, 0.18), t0 + k * step)
def bounce(t0, t1, bpm, level=1.0, bass=(41, 46, 48, 41), bell=False, block=False):
    """the comedy bounce: kick on 1 + the 'and' of 2 + 3, snare/clap on 2 and 4, shaker 16ths, octave-hopping staccato bass"""
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.02:
        put(drm, kick(0.75 * level), t) if k % 2 == 0 else (put(drm, snare(0.32 * level), t), put(drm, clap(0.3 * level), t))
        if k % 4 == 1: put(drm, kick(0.45 * level), t + b / 2)
        for q in range(4): put(drm, shaker((0.16 if q % 2 else 0.09) * level), t + q * b / 4)
        bm = bass[(k // 4) % len(bass)]; put(mel, tuba(bm, 0.55 * level, 0.16), t); put(mel, tuba(bm + 12, 0.32 * level, 0.1), t + b / 2)
        if bell and k % 2 == 1: put(fx, cowbell(0.22 * level), t + b / 2)
        if block: put(fx, woodblock(0.18 * level, 1250 if k % 2 else 950), t + 0.75 * b)
        t += b; k += 1
def lead(t0, t1, beat, notes, level=0.5, oct_=12, every=1):
    """whistle doubling of a tune (every=2: only the long notes, so it doesn't crowd the voice)"""
    t = t0; i = 0
    while t < t1 - 0.08:
        m, d = notes[i % len(notes)]
        if m and (every == 1 or d >= 1): put(mel, whistle(m + oct_ - 12, level, min(0.9, d * beat * 0.85)), t)
        t += d * beat; i += 1
T = R; Wd = lambda rx, t0=0.0: W(rx, t0)
# my own spooky-comedy tiptoe in D minor (pizzicato + celesta), and a warm grandpa tune
SPOOK = [(62, 0.5), (65, 0.5), (69, 0.5), (65, 0.5), (70, 1), (69, 0.5), (None, 0.5), (62, 0.5), (65, 0.5), (69, 0.5), (73, 0.5), (74, 1.5), (None, 0.5)]
WARM = [(65, 1), (69, 1), (72, 1.5), (70, 0.5), (69, 1), (67, 1), (65, 2)]
def flush(t0, level=0.6, dur=1.9):   # the toilet: a water rush (filtered noise, volume swell only) + a gurgle of fixed low plops
    n = int(dur * SR); t = np.arange(n) / SR; sw = np.minimum(1, t / 0.08) * np.exp(-t / (dur * 0.45))
    put(fx, level * (bp(rng.normal(0, 1, n), 250, 2200) + 0.5 * bp(rng.normal(0, 1, n), 1800, 6000)) * sw, t0)
    for k in range(5): nn = int(0.09 * SR); tt = np.arange(nn) / SR; put(fx, 0.25 * level * np.sin(2 * np.pi * [180, 150, 200, 140, 170][k] * tt) * np.exp(-tt / 0.025), t0 + 0.5 + k * 0.17)
def dingdong(t0, level=0.4): put(fx, ding(level, 84), t0); put(fx, ding(level * 0.9, 80), t0 + 0.42)
def alarm(t0, t1, level=0.25):   # the car alarm: two fixed tones alternating (no siren slide)
    t = t0; k = 0
    while t < t1:
        nn = int(0.15 * SR); tt = np.arange(nn) / SR; m = 88 if k % 2 == 0 else 84
        sq = np.sign(np.sin(2 * np.pi * mf(m) * tt)); put(fx, level * lp(sq, 4000) * env(nn, 0.004, 1e9, 1, 0.02), t); t += 0.17; k += 1
def tiptoe(t0, t1, bpm, level=0.6, bass=(38, 38, 45, 38), block=True):
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - 0.05:
        put(mel, pizz(bass[k % len(bass)], 0.55 * level), t)
        if block: put(fx, woodblock(0.13 * level, 1300 if k % 2 else 1000), t + b / 2)
        put(drm, shaker(0.08 * level), t + b / 2); t += b; k += 1


# ---------------------------------------------------------------- weather sounds (filtered noise, volume envelopes only)
def thunder(t0, level=0.7, dur=2.4):   # a crack + a long low rumble
    n = int(dur * SR); t = np.arange(n) / SR
    y = 0.9 * hp(rng.normal(0, 1, n), 1800) * np.exp(-t / 0.03) + lp(rng.normal(0, 1, n), 160, 2) * 6 * (np.minimum(1, t / 0.05) * np.exp(-t / (dur * 0.35)))
    put(fx, level * y / np.abs(y).max(), t0)
def crash(t0, level=0.8, dur=2.6):   # the wave: a big wash of water
    n = int(dur * SR); t = np.arange(n) / SR; sw = np.minimum(1, t / 0.12) * np.exp(-t / (dur * 0.4))
    put(fx, level * (bp(rng.normal(0, 1, n), 120, 1800) + 0.6 * bp(rng.normal(0, 1, n), 1800, 7000)) * sw, t0); put(fx, thud(0.6 * level, 1.2), t0)
def rain(t0, t1, level=0.12):
    n = int((t1 - t0) * SR); put(amb, level * (bp(rng.normal(0, 1, n), 2500, 9000) + 0.4 * bp(rng.normal(0, 1, n), 400, 1500)) * env(n, 0.5, 1e9, 1, 0.6), t0)
def wind(t0, t1, level=0.12):
    n = int((t1 - t0) * SR); put(amb, level * bp(rng.normal(0, 1, n), 150, 900) * env(n, 0.6, 1e9, 1, 0.8), t0)
def rumble(t0, dur, level=0.6):   # earthquake: low noise, volume swell only
    n = int(dur * SR); t = np.arange(n) / SR; put(fx, level * lp(rng.normal(0, 1, n), 120, 2) * 5 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7, t0)
def stomp(t0, level=0.8): put(fx, thud(level, 1.1), t0); put(drm, kick(0.8 * level), t0)
def splash(t0, level=0.45, dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR; put(fx, level * bp(rng.normal(0, 1, n), 500, 6000) * np.minimum(1, t / 0.01) * np.exp(-t / 0.18), t0)
def bubbles(t0, t1, level=0.2):   # separate fixed-pitch plips
    t = t0
    while t < t1: nn = int(0.06 * SR); tt = np.arange(nn) / SR; put(fx, level * np.sin(2 * np.pi * mf(int(rng.choice([84, 86, 88, 91, 93]))) * tt) * np.exp(-tt / 0.015), t); t += 0.09 + 0.12 * rng.uniform()
def crunch(t0, n=3, gap=0.32, level=0.4):
    for k in range(n): put(fx, snap(level), t0 + k * gap); put(fx, level * 0.6 * bp(rng.normal(0, 1, int(0.15 * SR)), 300, 3000) * np.exp(-np.arange(int(0.15 * SR)) / SR / 0.05), t0 + k * gap + 0.01)
def bomp2(t0, a=41, b=36, level=0.8): put(mel, tuba(a, level, 0.2), t0); put(mel, tuba(b, level, 0.38), t0 + 0.26)
def chant(t0, root=50, level=0.8): put(fx, stab([root, root + 7, root + 12], level, 0.22), t0); put(drm, kick(0.8 * level), t0); put(drm, clap(0.6 * level), t0)

# ---------------------------------------------------------------- my own tunes for this one
HERO = [(65, 0.5), (69, 0.5), (72, 1), (70, 0.5), (69, 0.5), (67, 1), (None, 0.5), (65, 0.5), (67, 0.5), (69, 0.5), (70, 1), (69, 0.5), (67, 0.5), (65, 2)]
SLY = [(62, 0.5), (None, 0.5), (65, 0.5), (64, 0.5), (62, 0.5), (None, 0.5), (69, 1), (68, 0.5), (69, 0.5), (65, 0.5), (62, 0.5), (64, 1), (None, 1)]
WED = [(72, 1), (77, 1.5), (76, 0.5), (77, 1), (79, 1), (76, 1.5), (74, 0.5), (72, 2), (74, 1), (76, 1), (77, 1), (72, 1), (70, 1), (69, 1), (65, 2)]
BASS_HERO = [41, 46, 48, 41]; BASS_SLY = [38, 38, 33, 38]

# ---- A (0 - 10.97): THE HOOK lands on frame 1: "Ah... TSUNAMI!" - stab + the wave crash; then the sunny tune on the full bounce (122)
put(fx, stab([53, 60, 65, 69, 72], 1.0, 0.5), Wd(r'TSUNAMI', 0.2)); put(drm, kick(1.0), Wd(r'TSUNAMI', 0.2)); crash(Wd(r'TSUNAMI', 0.2) + 0.55, 0.9, 2.8)
put(fx, tick(0.25, 1500), 0.04)
A0 = 1.0; A1 = T['d_flurry'] - 0.02
tune(A0, A1, 60 / 122, SUN, marimba, 0.85); lead(A0, A1, 60 / 122, SUN, 0.28, 12, 2); bounce(A0, A1, 122, 0.85, BASS_SUN, bell=True); chords(A0, A1, [F_, Dm_, Bb_, C_], 60 / 122 * 8, 0.18)
put(fx, stab([53, 57, 60, 65], 0.6, 0.25), Wd(r'pays', 4.5)); put(fx, ding(0.35, 89), Wd(r'Gary', 5.7)); dun3(Wd(r'Zero', 6.0), 53, 0.6)
put(fx, shimmer(0.4, 1.0), Wd(r'froze', 9.3)); xrun(Wd(r'froze', 9.3), [96, 93, 89, 84], 0.04, 0.25); put(fx, tick(0.4, 2600), Wd(r'cup', 10.3))
# ---- B (10.97 - 24.08): the forecasts come true - the bounce keeps going (124), a gag hit on every punchline
B0 = T['d_flurry']; B1 = T['g_hero'] - 0.02
tune(B0, B1, 60 / 124, SUN, marimba, 0.85, 0, None, 8); lead(B0, B1, 60 / 124, SUN, 0.26, 12, 2); bounce(B0, B1, 124, 0.85, BASS_SUN, bell=True, block=True)
xrun(Wd(r'McFlurries', 12.8), [77, 81, 84, 89, 93], 0.04, 0.3); bomp2(Wd(r'broken', 15.0))
for k in range(6): put(fx, woodblock(0.25, 1100 + 120 * (k % 3)), Wd(r'hailed', 16.6) + k * 0.16)
put(fx, stab([53, 60, 65], 0.7, 0.25), Wd(r'Costco', 17.0)); put(fx, ding(0.3, 86), Wd(r'fifty', 18.8)); put(mel, tuba(41, 0.7, 0.3), Wd(r'fifty', 18.8) + 0.25)
put(fx, whoosh(1.2, 0.35, 400, 3000), Wd(r'scattered', 21.5)); xrun(Wd(r'states', 22.4), [72, 76, 79, 84, 88], 0.05, 0.28); put(fx, stab([50, 57, 62, 65], 0.8, 0.3), Wd(r'Mid', 23.1))
# ---- C (24.08 - 33.5): "Gary was basically a superhero." - the hero tune on brass stabs; "Until Brittany." - the beat stops on a bomp; her sly tiptoe (104)
tune(T['g_hero'], T['g_brit'] - 0.05, 60 / 120, HERO, marimba, 0.9, 0, BASS_HERO); lead(T['g_hero'], T['g_brit'] - 0.05, 60 / 120, HERO, 0.32, 12, 1); bounce(T['g_hero'], T['g_brit'] - 0.05, 120, 0.85, BASS_HERO, bell=True)
put(fx, stab([53, 60, 65, 69], 0.8, 0.4), Wd(r'superhero', 25.0)); put(fx, shimmer(0.3, 0.9), Wd(r'superhero', 25.0))
bomp2(Wd(r'Brittany', 26.2), 41, 37, 0.8)
C0 = T['h_anchor']; C1 = T['i_hands'] - 0.02
tune(C0, C1, 60 / 104, SLY, pizz, 1.0, 0, BASS_SLY); bounce(C0, C1, 104, 0.6, BASS_SLY, block=True); lead(C0, C1, 60 / 104, SLY, 0.18, 24, 2)
put(fx, ding(0.3, 88), Wd(r'hair', 28.4)); put(fx, woodblock(0.3, 900), Wd(r'fanny', 29.6)); put(fx, woodblock(0.3, 1200), Wd(r'pack', 29.9))
put(fx, stab([50, 53, 57], 0.5, 0.25), Wd(r'"So', 31.2)); dun3(Wd(r'work', 32.9) - 0.1, 43, 0.6)
# ---- D (33.5 - 41.74): they hold hands - the town shakes: a rumble + thuds; the bounce back (122); xylo on the eyebrow + the backflip
rumble(Wd(r'hands', 34.3), 1.8, 0.55); stomp(Wd(r'shook', 35.5), 0.6)
D0 = Wd(r'barber', 36.3) - 0.1; D1 = T['j_look'] - 0.02
tune(D0, D1, 60 / 122, SUN, marimba, 0.8); bounce(D0, D1, 122, 0.8, BASS_SUN, bell=True)
for k in range(5): put(fx, tick(0.2, 2400), Wd(r'shaved', 36.7) + k * 0.06)
xrun(Wd(r'eyebrow', 37.5), [88, 84, 81, 77], 0.045, 0.3); xrun(Wd(r'backflip', 39.1), [72, 77, 81, 84, 89, 93], 0.04, 0.3); put(drm, kick(0.6), Wd(r'backflip', 39.1) + 0.3)
put(fx, shimmer(0.35, 0.9), Wd(r'survived', 40.9)); put(fx, ding(0.3, 89), Wd(r'survived', 40.9))
# ---- E (41.74 - 46.15): "Sorry, Wendy." - the beat drops out: a celesta love tune over a soft pad + tiptoe; "Nobody knew who Wendy was." - a pizz button
E0 = T['j_look']; E1 = T['k_kiss'] - 0.02
chord([41, 48, 53, 57], E0, E1, 0.5, 0.6, 1000, 0.4); tune(E0 + 0.1, E1, 0.55, LOVE, celesta, 0.6); tiptoe(E0, E1, 96, 0.45, (41, 41, 36, 41), False)
put(fx, shimmer(0.3, 1.2), Wd(r'"Sorry', 43.5)); put(mel, pizz(53, 0.8), Wd(r'was', 45.5) + 0.2); put(mel, pizz(48, 0.8), Wd(r'was', 45.5) + 0.45)
# ---- F (46.15 - 55.1): the kiss - shimmer; THE SNEEZE - stab + crash; the DMV underwater - bubbles on a tiptoe; Florida Man - the full bounce (128) + cowbell
put(fx, shimmer(0.45, 1.2), Wd(r'kissed', 46.9)); put(fx, ding(0.3, 91), Wd(r'cheek', 47.4))
put(fx, stab([53, 60, 65, 69, 72], 1.0, 0.45), Wd(r'sneeze', 48.3)); put(drm, kick(0.9), Wd(r'sneeze', 48.3)); crash(Wd(r'sneeze', 48.3) + 0.2, 0.7, 2.0)
F0 = T['k_dmv']; F1 = T['k_florida'] - 0.02
tune(F0, F1, 60 / 96, BOX, celesta, 0.55); tiptoe(F0, F1, 96, 0.6, (41, 41, 36, 41)); bubbles(F0 + 0.2, F1, 0.13); put(mel, tuba(34, 0.8, 0.4), Wd(r'Underwater', 51.0))
G0 = T['k_florida']; G1 = T['l_date'] - 0.02
tune(G0, G1, 60 / 128, SUN, marimba, 0.9); lead(G0, G1, 60 / 128, SUN, 0.3, 12, 2); bounce(G0, G1, 128, 0.95, BASS_SUN, bell=True, block=True)
splash(Wd(r'jet', 53.3), 0.4); xrun(Wd(r'Gulp', 54.6), [77, 81, 84, 89], 0.04, 0.3)
# ---- G (55.1 - 60.88): the date - a sweet two bars, then the volcano: dun-dun-DUN + thud; the HOA - stab; "six feet tall" - three woodblocks
chord([46, 53, 58, 62], T['l_date'], Wd(r'popped', 56.6) - 0.1, 0.2, 0.3, 1000, 0.35); tune(T['l_date'], Wd(r'popped', 56.6) - 0.1, 0.45, LOVE, celesta, 0.55)
dun3(Wd(r'volcano', 56.0) - 0.05, 43, 0.85); stomp(Wd(r'popped', 56.6), 0.7)
H0 = Wd(r'popped', 56.6) + 0.6; H1 = T['m_love'] - 0.02
tiptoe(H0, H1, 112, 0.65, (38, 38, 45, 38)); bounce(H0, H1, 112, 0.6, BASS_SLY)
put(fx, stab([50, 57, 62], 0.7, 0.25), Wd(r'HOA', 58.6)); put(fx, stab([49, 56, 61], 0.8, 0.3), Wd(r'fined', 58.9))
for k, rx in enumerate([r'six', r'feet', r'tall']): put(fx, woodblock(0.35, [900, 1050, 1250][k]), Wd(rx, 59.8))
# ---- H (60.88 - 70.26): "I love you, Brittany" - shimmer; the iguana rises - a heavy stomp march (84) + low brass; "Gerald." - dun-dun-DUN;
# "Ope, sorry" - a two-note bomp; the Taco Bell - stomp + crunch; "ate an entire Costco" - three crunches + a burp-bomp
put(fx, shimmer(0.4, 1.3), Wd(r'love', 62.0)); chord([41, 45, 48, 53], T['m_love'], T['m_rise'] - 0.05, 0.3, 0.4, 1100, 0.4)
I0 = T['m_rise']; I1 = T['n_mob'] - 0.02
b = 60 / 84; t = I0; k = 0
while t < I1 - 0.05:
    put(drm, kick(0.9), t); put(mel, tuba([29, 29, 31, 28][(k // 2) % 4], 0.8, 0.3), t)
    if k % 2 == 1: put(drm, snare(0.35), t); put(drm, clap(0.3), t)
    put(drm, shaker(0.1), t + b / 2); t += b; k += 1
chord([38, 45, 50], I0, I1, 0.6, 0.5, 600, 0.4); crash(I0 + 0.2, 0.5, 2.5); splash(Wd(r'rose', 64.2), 0.4, 1.4)
dun3(Wd(r'Gerald', 65.4), 41, 0.9)
bomp2(Wd(r'"Ope', 66.7), 46, 41, 0.85); stomp(Wd(r'stepped', 67.6) + 0.35, 0.9); crunch(Wd(r'Taco', 68.0) + 0.1, 2, 0.22, 0.35)
crunch(Wd(r'ate', 68.8), 3, 0.3, 0.4); put(mel, tuba(29, 0.9, 0.45), Wd(r'Costco', 69.5) + 0.25)
# ---- I (70.26 - 76.31): the mob - a stomping groove (118) with claps; a hit on each tool; the chant - a brass stab on every word
J0 = T['n_mob']; J1 = Wd(r'"GARY', 74.4) - 0.05
groove(J0, J1, 118, 0.75, (38, 38, 41, 36)); tune(J0, J1, 60 / 118, SLY, pizz, 0.9, 0, None)
put(fx, stab([50, 57, 62], 0.6, 0.2), Wd(r'Pitchforks', 71.5)); put(fx, whoosh(0.8, 0.3, 500, 4000), Wd(r'Leaf', 72.2)); bomp2(Wd(r'Roomba', 73.7), 41, 36, 0.8)
for k, rx in enumerate([r'"GARY', r'FIX', r'THE', r'WEATHER']): chant(Wd(rx, 74.4), [50, 52, 53, 57][k], 0.85)
crowd(T['n_mob'], T['o_kaboom'] + 0.5, 0.12)
# ---- J (76.31 - 83.3): DR. KABOOM - thunder + a villain dun-dun-DUN; her villain march in D minor (96); a stab on Cape / Mask / Fanny pack; "Weird." bomp
thunder(Wd(r'Kaboom', 77.0) - 0.15, 0.85); dun3(Wd(r'Kaboom', 77.0) + 0.1, 38, 0.95)
K0 = Wd(r'Evil', 78.1) - 0.1; K1 = T['o_sick'] - 0.02
tune(K0, K1, 60 / 96, SPOOK, pizz, 1.0, 0, BASS_TIP); bounce(K0, K1, 96, 0.7, (38, 38, 34, 33), block=True); chord([38, 45, 50, 53], K0, K1, 0.3, 0.4, 700, 0.35)
put(fx, stab([50, 53, 57], 0.6, 0.2), Wd(r'Cape', 79.2)); put(fx, stab([51, 54, 58], 0.6, 0.2), Wd(r'Mask', 79.7)); put(fx, stab([52, 55, 59], 0.7, 0.25), Wd(r'Fanny', 80.4))
bomp2(Wd(r'Weird', 81.3), 40, 35, 0.85)
wind(T['n_mob'], T['o_sick'], 0.1); rain(T['n_mob'], T['o_sick'], 0.08)
# "Brittany was out sick that day." - a little innocent music box + a cough-ish woodblock; then "took over Channel 4" - the villain march on the TV beat (100)
tune(T['o_sick'], T['p_live'] - 0.05, 0.5, BOX, celesta, 0.5); put(fx, woodblock(0.3, 700), Wd(r'sick', 82.5)); put(fx, woodblock(0.25, 650), Wd(r'sick', 82.5) + 0.15)
L0 = T['p_live']; L1 = T['q_prompt'] - 0.02
tune(L0, L1, 60 / 100, SPOOK, pizz, 0.9, 0, BASS_TIP); bounce(L0, L1, 100, 0.75, (38, 38, 34, 33), bell=True); put(fx, stab([38, 45, 50, 53], 0.8, 0.4), Wd(r'Channel', 83.8))
beeps(Wd(r'TV', 86.4), 2, 0.25, 93, 0.12); beeps(Wd(r'phone', 87.3), 3, 0.22, 98, 0.1); put(fx, ding(0.3, 84), Wd(r'card', 89.0)); put(mel, tuba(36, 0.7, 0.3), Wd(r'card', 89.0) + 0.25)
rain(T['p_screens'], T['p_bingo'], 0.1)
# ---- K (89.55 - 97.85): the teleprompter - the beat stops: a low chord, ticking, a heartbeat; "THE END OF THE WORLD" - a low dun-dun-DUN;
# Gary shaking - heartbeat faster; "chance of-" - silence (hole) for the breath before the BOOM
M0 = T['q_prompt']; M1 = Wd(r'of—', 96.4) + 0.25
chord([38, 44, 50], M0, M1, 0.4, 0.3, 500, 0.45); heartbeat(M0 + 0.2, M1, 80, 0.4); heartbeat(T['r_shake'], M1, 104, 0.3)
t = M0
while t < M1: put(fx, tick(0.25, 950), t); t += 0.5 if t < T['r_shake'] else 0.29
for k, rx in enumerate([r'THE', r'END', r'OF', r'THE', r'WORLD']): put(fx, stab([38 - k, 45 - k, 50 - k], 0.5 + 0.08 * k, 0.15), Wd(rx, 92.3 + 0.0 * k) if k == 0 else Wd(rx, 92.3))
dun3(Wd(r'WORLD', 92.9) + 0.12, 38, 0.9)
# ---- L (97.85 - 106.07): BOOM - thunder + the biggest stab; the mask flies - whoosh + xylo; "It was Brittany." - dun-dun-DUN; then a sad tuba walk
BOOM = Wd(r'hit', 98.3) - 0.03
thunder(BOOM, 1.0, 3.0); put(fx, stab([38, 45, 50, 57, 62], 1.0, 0.8), BOOM); put(drm, kick(1.0), BOOM); put(fx, snap(0.6), BOOM)
put(fx, whoosh(0.8, 0.4, 600, 5000), Wd(r'flew', 99.95)); xrun(Wd(r'flew', 99.95), [93, 89, 86, 81, 77], 0.045, 0.3)
dun3(Wd(r'Brittany', 101.4) - 0.3, 43, 1.0)
N0 = T['u_test']; N1 = T['v_wendy'] - 0.02
b = 60 / 96; t = N0; k = 0
while t < N1 - 0.1: put(mel, tuba([41, 40, 38, 36][k % 4], 0.6, 0.25), t); put(fx, woodblock(0.12, 1000), t + b / 2); t += b; k += 1
chord([38, 45, 50, 53], N0, N1, 0.4, 0.5, 700, 0.3); put(fx, stab([50, 53, 57], 0.6, 0.25), Wd(r'test', 105.4))
# ---- M (106.07 - 116.03): Wendy - the love tune (celesta + whistle) over a soft bounce; "GET AWAY FROM HER!" - thunder + a big stab per word;
# the tornado - wind whoosh; "Canada." - a ding + bomp; "The fanny pack stayed." - a little two-note pizz
O0 = T['v_wendy']; O1 = Wd(r'"GET', 110.9) - 0.05
chord([41, 48, 53, 57], O0, O1, 0.5, 0.4, 1100, 0.4); tune(O0, O1, 0.5, LOVE, celesta, 0.7); lead(O0, O1, 0.5, LOVE, 0.25, 12, 2); light_beat(O0 + 0.2, O1, 96, 0.55)
put(fx, shimmer(0.4, 1.2), Wd(r'crush', 108.4))
for k, rx in enumerate([r'"GET', r'AWAY', r'FROM', r'HER']): put(fx, stab([50 + k, 57 + k, 62 + k], 0.9, 0.22), Wd(rx, 110.9)); put(drm, kick(0.9), Wd(rx, 110.9)); thunder(Wd(rx, 110.9) + 0.02, 0.45, 1.4)
wind(T['v_wendy'], T['w_canada'], 0.12); rain(T['v_wendy'], T['w_tornado'], 0.1)
P0 = T['w_tornado']; P1 = T['x_parade'] - 0.02
put(fx, whoosh(2.0, 0.5, 200, 2500), P0 + 0.2); tiptoe(P0, P1, 120, 0.6, (38, 41, 43, 38)); bounce(P0, P1, 120, 0.6, BASS_SLY, block=True)
put(fx, ding(0.35, 86), Wd(r'Canada', 114.3)); put(fx, thud(0.4, 0.6), Wd(r'Canada', 114.3) + 0.05); bomp2(Wd(r'stayed', 115.5), 48, 41, 0.75)
# ---- N (116.03 - 127.02): the parade - the full festive bounce (124) + whistle + cowbell; "proposed" - a sweet chord;
# "YES." - thunder + shimmer + the big stab; the wedding - the wedding tune on marimba + whistle; "cloud" - a ding; "ring bearer" - stomp; "From Canada." - bomp
Q0 = T['x_parade']; Q1 = T['x_propose'] - 0.02
tune(Q0, Q1, 60 / 124, SUN, marimba, 0.9); lead(Q0, Q1, 60 / 124, SUN, 0.32, 12, 1); bounce(Q0, Q1, 124, 0.95, BASS_SUN, bell=True, block=True); roar(Q0, 1.6, 0.35)
xrun(Q0 + 0.02, [77, 81, 84, 89], 0.04, 0.3)
R0 = T['x_propose']; R1 = Wd(r'YES', 120.0) - 0.05
chord([41, 45, 48, 53], R0, R1, 0.3, 0.3, 1100, 0.45); tune(R0, R1, 0.45, LOVE, celesta, 0.6); heartbeat(R0 + 0.3, R1, 76, 0.25)
YES = Wd(r'YES', 120.0); thunder(YES - 0.15, 0.6, 2.0); put(fx, stab([53, 60, 65, 69, 72], 1.0, 0.6), YES); put(fx, shimmer(0.5, 1.4), YES); roar(YES + 0.1, 1.4, 0.4)
S0 = YES + 0.55; S1 = T['y_card'] - 0.02
tune(S0, S1, 0.5, WED, marimba, 0.85); lead(S0, S1, 0.5, WED, 0.3, 12, 2); bounce(S0, S1, 120, 0.7, BASS_SUN, bell=True); chords(S0, S1, [F_, Bb_, C_, F_], 4.0, 0.2, 1000)
put(fx, ding(0.35, 89), Wd(r'cloud', 123.1)); stomp(Wd(r'ring', 124.3), 0.55); put(fx, ding(0.3, 84), Wd(r'bearer', 124.6))
U0 = T['y_card']; U1 = T['z_sun'] - 0.02
tiptoe(U0, U1, 104, 0.6, (41, 41, 36, 41)); wind(U0, U1, 0.08); put(fx, stab([50, 53, 57], 0.5, 0.2), Wd(r'card', 125.7)); bomp2(Wd(r'Canada', 126.3), 41, 36, 0.8)
# ---- O (127.02 - 130.63): three perfect weeks - the sunny tune, the happiest bounce (126); "forgot" - the beat stops dead: dun-dun-DUN
V0 = T['z_sun']; V1 = Wd(r'forgot', 129.5) - 0.08
tune(V0, V1, 60 / 126, SUN, marimba, 0.95); lead(V0, V1, 60 / 126, SUN, 0.32, 12, 1); bounce(V0, V1, 126, 0.95, BASS_SUN, bell=True); put(fx, shimmer(0.35, 1.0), Wd(r'sunshine', 128.1))
dun3(Wd(r'forgot', 129.5) - 0.05, 43, 0.95); chord([38, 44, 50], V1, T['za_july'] - 0.05, 0.1, 0.3, 500, 0.4)
# ---- P (130.63 - 137.78): the Fourth of July - festive bounce (124); Blizzard - wind + stab; Earthquake - rumble + stomps; the pool volcano - dun + splash;
# Uncle Rick's fireworks - a rising run of separate notes, then snowballs - thuds + a bomp
W0 = T['za_july']; W1 = Wd(r'Blizzard', 133.1) - 0.05
tune(W0, W1, 60 / 124, SUN, marimba, 0.9); lead(W0, W1, 60 / 124, SUN, 0.3, 12, 2); bounce(W0, W1, 124, 0.9, BASS_SUN, bell=True); crowd(W0, W1 + 0.3, 0.1)
BL = Wd(r'Blizzard', 133.1); put(fx, stab([49, 56, 61], 0.9, 0.3), BL); put(drm, kick(0.8), BL); wind(BL, Wd(r'Earthquake', 133.8), 0.35); put(fx, whoosh(1.0, 0.5, 300, 4000), BL)
EQ = Wd(r'Earthquake', 133.8); put(fx, stab([45, 52, 57], 0.9, 0.3), EQ); rumble(EQ, 1.2, 0.7); stomp(EQ + 0.1, 0.6); stomp(EQ + 0.4, 0.5)
VP = Wd(r'volcano', 134.5); dun3(VP - 0.1, 41, 0.8); splash(VP + 0.55, 0.5, 1.0)
X0 = T['za_fire']; X1 = T['zb_turn'] - 0.02
bounce(X0, X1, 124, 0.7, BASS_SUN, block=True)
for k in range(5): put(fx, tick(0.3, 1400), Wd(r'fireworks', 136.2) + 0.05 + k * 0.03)
xrun(Wd(r'fireworks', 136.2) + 0.1, [72, 74, 77, 79, 81, 84, 86, 89], 0.05, 0.3)
SB = Wd(r'snowballs', 136.9); put(fx, snap(0.3), SB - 0.25)
for k in range(8): put(fx, thud(0.22, 0.25), SB + 0.1 + k * 0.09 + 0.03 * rng.uniform())
bomp2(SB + 0.3, 41, 36, 0.85)
wind(BL, X1, 0.1)
# ---- Q (137.78 - 143.78): everyone turns - the music stops: slow ticks + a low chord; "Frozen solid." - an icy shimmer; "Holding a hot dog." - bomp;
# "...Happy anniversary, Wendy." - the music box, very soft
Y0 = T['zb_turn']
chord([38, 44, 50], Y0, T['zb_happy'], 0.6, 0.4, 500, 0.4)
t = Y0 + 0.2
while t < T['zb_frozen'] - 0.05: put(fx, tick(0.28, 1000), t); t += 0.45
put(fx, shimmer(0.5, 1.4), Wd(r'Frozen', 139.7)); xrun(Wd(r'Frozen', 139.7), [96, 93, 91, 89, 86], 0.05, 0.25); put(fx, stab([50, 57, 62], 0.6, 0.3), Wd(r'Frozen', 139.7))
bomp2(Wd(r'dog', 141.5), 41, 36, 0.8)
tune(T['zb_happy'], T['zc_me'] - 0.05, 0.55, BOX, celesta, 0.45); chord([41, 48, 53, 57], T['zb_happy'], T['zc_me'], 0.5, 0.4, 900, 0.35)
# ---- R (143.78 - end): "Oh, and me? I'm Gerald." - dun-dun-DUN; the warm tune on a light bounce; "Wendy's my mom." - a shimmer; "So... hi, Dad." - the last button
dun3(Wd(r'Gerald', 144.8) - 0.3, 41, 0.9); splash(Wd(r'Gerald', 144.8) + 0.4, 0.3, 1.2)
Z0 = Wd(r'Gerald', 144.8) + 0.6; Z1 = Wd(r'hi', 148.5) - 0.1
tune(Z0, Z1, 0.55, WARM, marimba, 0.75); lead(Z0, Z1, 0.55, WARM, 0.25, 12, 2); light_beat(Z0, Z1, 104, 0.5); chord([41, 48, 53, 57], Z0, Z1, 0.4, 0.3, 1000, 0.3)
put(fx, shimmer(0.4, 1.3), Wd(r"Wendy's", 146.3))
put(fx, tick(0.25, 1300), Wd(r'So', 148.3)); put(fx, tick(0.25, 1300), Wd(r'So', 148.3) + 0.2)
DAD = Wd(r'Dad', 149.2); put(fx, stab([53, 60, 65, 69, 72], 1.0, 0.7), DAD + 0.25); put(drm, kick(0.9), DAD + 0.25); put(fx, ding(0.4, 89), DAD + 0.25)
xrun(DAD + 0.3, [77, 81, 84, 89, 93], 0.04, 0.3); chord([41, 48, 53, 57, 60], DAD + 0.25, END, 0.05, 0.8, 1100, 0.5)
# ---------------------------------------------------------------- mix
mix = 0.55 * mel + 0.4 * pad + 0.85 * fx + 0.7 * drm + 0.6 * amb
ir = rng.normal(0, 1, int(1.4 * SR)) * np.exp(-np.arange(int(1.4 * SR)) / SR / 0.3); ir = lp(ir, 4500); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = hp(mix + 0.4 * fftconvolve(mix - 0.7 * drm, ir)[:N], 30)
def hole(a, b, floor=0.0, ramp=0.12):
    i0, i1 = int(a * SR), int(b * SR); r = int(ramp * SR); g = np.ones(N); g[i0:i1] = floor
    g[max(0, i0 - r):i0] = np.linspace(1, floor, i0 - max(0, i0 - r)); g[i1:i1 + r] = np.linspace(floor, 1, len(g[i1:i1 + r])); return g
HOLES = [(M1 + 0.05, BOOM - 0.03, 0.06, 0.15)]
win = int(1.0 * SR); r2 = np.sqrt(np.convolve(mix ** 2, np.ones(win) / win, 'same')) + 1e-6
tgt = np.median(r2[r2 > 1e-3]); gl = np.clip(tgt / r2, 0.4, 3.0); gl = lp(gl, 0.6, 1); mix = mix * gl
for a, b_, fl, rp in HOLES: mix *= hole(a, b_, fl, rp)
mix *= np.clip((DUR - np.arange(N) / SR) / 0.6, 0, 1)
vsr, v = wavfile.read(f'{PUB}/voice_v3.wav'); v = v.astype(float) / 32768.0; v = v if v.ndim == 1 else v.mean(1)
assert vsr == SR, vsr
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.15 * SR)); a2 = np.exp(-1 / (0.8 * SR)); s = 0.0
for i in range(0, N, 48):
    tg = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tg if tg > s else a2 * s + (1 - a2) * tg; g[i:i + 48] = s
duck = 10 ** (-2 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(f'{PUB}/bed_v1_free.wav', SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
vo = v / (np.abs(v).max() + 1e-9) * 0.89; speech = e > thr
vr = np.sqrt(np.mean(vo[speech] ** 2)); bed = free * duck; br = np.sqrt(np.mean(bed[speech] ** 2))
k = vr / br * 10 ** (-5.0 / 20); m2 = vo + k * bed; pk = np.abs(m2).max(); m2 /= max(1.0, pk / 0.97)
os.makedirs(f'{ROOT}/code/out/wm_audio', exist_ok=True); wavfile.write(f'{ROOT}/code/out/wm_audio/mix_v1.wav', SR, (np.stack([m2, m2], 1) * 32767).astype(np.int16))
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('dur', round(DUR, 2), 'bed under voice dB', round(db(vo[speech]) - db(k * bed[speech]), 2), 'mix peak', round(float(pk), 3))
