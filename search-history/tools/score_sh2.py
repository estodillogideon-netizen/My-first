# 21 SEARCH HISTORY score v2 (2026-12-19) - the user: "the music should entertaining also". v1 kept in score_sh.py.
# v2: a bouncy comedy beat under almost every scene (only the two story silences stay), a whistle lead on the tunes, cowbell/woodblock/
# shaker, "dun-dun-DUN" brass hits, xylophone runs (separate fixed notes) on the gags, and the bed sits 5.0 dB under the voice (v1: 6.5).
# Same no-wobble rules as v1: No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides,
# no risers - every note holds one fixed pitch; swells are volume only.
# A sunny suburban sitcom tune in F major (marimba + pluck bass) for the mornings, a music box for 2 A.M., a dreamy celesta for Emma,
# a tiptoe pizzicato for the plans and the disguise, a stomping groove for the halls, a solemn "pledge" chord for the reading,
# silence for the red part, a heartbeat for the look, a thud for the faint, and the big happy groove for "best day of my life".
# Mix: the bed is levelled (1 s RMS) and sits 6.5 dB under the voice; it ducks only 2 dB while he talks (the user: clearly audible).
# Writes code/public/searchhistory/bed_v1_free.wav and code/out/sh_audio/mix_v1.wav (voice + bed).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/searchhistory'
WJ = json.load(open(f'{ROOT}/search-history/words.json')); WORDS = WJ['words']; END = WJ['end']
TL = open(f'{ROOT}/code/src/videos/21_searchhistory/timeline.ts').read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); rng = np.random.default_rng(21)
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
# A: morning on Oak Lane: the sunny tune (marimba + whistle) on the bounce (118); the neighbour's forehead lights up: ding + xylo run
A1 = T['b_dad'] - 0.05
tune(0.0, A1, 60 / 118, SUN, marimba, 0.9, 0, None); lead(0.0, A1, 60 / 118, SUN, 0.32, 12, 2); bounce(0.0, A1, 118, 0.85, BASS_SUN, bell=True)
put(fx, ding(0.45, 91), 2.85); xrun(2.75, [77, 81, 84, 89], 0.04, 0.3)
# B: Dad screams - dun-dun-DUN; the text - three plinks on a light bounce; the dinner - an awkward tuba walk + woodblock, a two-note button
dun3(Wd(r'screaming', 4.0) - 0.05, 50, 1.0)
bounce(Wd(r'screaming', 4.0) + 0.9, T['b_dinner'] - 0.05, 112, 0.55, (38, 38, 41, 43))
for k, m in enumerate([72, 74, 76]): put(mel, pizz(m, 0.6), Wd(r'"how', 5.9) + k * 0.33)
put(fx, ding(0.35, 84), Wd(r'dinner', 7.0))
b = 60 / 96; t = T['b_dinner']; k = 0
while t < T['c_night'] - 0.2:
    put(mel, tuba([41, 36, 39, 36][k % 4], 0.7, 0.2), t); put(fx, woodblock(0.2, 1100 if k % 2 else 900), t + b / 2); t += b; k += 1
chord([46, 52, 58, 61], T['b_dinner'], T['c_night'] - 0.1, 0.3, 0.5, 900, 0.35)
put(mel, pizz(53, 0.8), Wd(r'dinner', 8.6) + 0.35); put(mel, pizz(48, 0.8), Wd(r'dinner', 8.6) + 0.6)
# C: 2 A.M. - the music box over a soft tiptoe pulse (pizz bass + woodblock, 84); typing clicks
tune(T['c_night'] + 0.1, T['c_emma'] - 0.1, 60 / 84, BOX, celesta, 0.6)
b = 60 / 84; t = T['c_night'] + 0.1; k = 0
while t < T['c_emma'] - 0.1: put(mel, pizz([38, 45, 43, 45][k % 4], 0.55), t); put(fx, woodblock(0.12, 1300), t + b / 2); t += b; k += 1
clicks(12.26, 13.93, 14, 0.3)
# Emma: the love tune (celesta + whistle on the long notes) on a soft brushed bounce (90); "hi" - ding; the face-plant - thud + a falling xylo run
tune(T['c_emma'], T['c_clock'] - 0.25, 60 / 90, LOVE, celesta, 0.65); lead(T['c_emma'], T['c_clock'] - 0.25, 60 / 90, LOVE, 0.22, 12, 2)
bounce(T['c_emma'] + 0.1, 19.5, 90, 0.45, (41, 38, 46, 48)); chords(T['c_emma'], T['c_clock'] - 0.1, [F_, Dm_, Bb_, C_], 60 / 90 * 4, 0.3, 1000)
put(fx, shimmer(0.4, 1.2), Wd(r'strawberries', 15.5)); put(fx, ding(0.3, 96), Wd(r'"hi"', 18.0))
xrun(19.3, [89, 86, 84, 81, 77, 74], 0.045, 0.35); put(fx, thud(0.8, 0.9), 19.62); put(fx, snap(0.25), 19.62)
# the clock: comic suspense - ticking + a staccato low pizz on every beat (120); "ruined my life" - dun-dun-DUN (low)
t = T['c_clock']; k = 0
while t < T['d_wash'] - 0.1: put(fx, tick(0.4, 1500 if k % 2 == 0 else 1100), t); put(mel, pizz([38, 38, 41, 37][(k // 2) % 4], 0.6), t); t += 0.5; k += 1
dun3(Wd(r'ruined', 21.0) - 0.3, 43, 0.85)
# D: the bathroom + makeup + INCOGNITO: the sunny tune, full bounce with cowbell (122); glow - shimmer; INCOGNITO - stab + xylo up; worse - thud + bomp
D1 = T['e_plan'] - 0.15
tune(T['d_wash'], D1, 60 / 122, SUN, marimba, 0.85, 0, None); lead(T['d_wash'], D1, 60 / 122, SUN, 0.3, 12, 2); bounce(T['d_wash'], D1, 122, 0.95, BASS_SUN, bell=True)
put(fx, shimmer(0.5, 1.2), Wd(r'glow', 24.0)); put(fx, stab([53, 57, 60, 65], 0.85, 0.4), Wd(r'"INCOGNITO"', 26.0)); xrun(Wd(r'"INCOGNITO"', 26.0) + 0.05, [72, 76, 79, 84, 88], 0.04, 0.35)
put(fx, thud(0.5, 0.7), Wd(r'worse', 27.5)); put(mel, tuba(34, 0.8, 0.35), Wd(r'worse', 27.5)); put(mel, tuba(29, 0.8, 0.5), Wd(r'worse', 27.5) + 0.3)
# E: the plan - spy pizzicato + woodblock bounce (104); "Bury" - stab; all night: an upbeat montage (the music box tune on marimba, 100) with
# a ding + clicks for each nice search; "Not even Google" - everything stops + thud; 6 A.M. - alarm beeps
tune(T['e_plan'], T['e_allnight'] - 0.05, 60 / 104, TIP, pizz, 0.95, 0, BASS_TIP); bounce(T['e_plan'], T['e_allnight'] - 0.05, 104, 0.6, (38, 38, 33, 38), block=True)
put(fx, stab([50, 57, 62], 0.7, 0.3), Wd(r'Bury', 29.5))
G0 = Wd(r'Google', 40.0) - 0.05
tune(T['e_allnight'], G0, 60 / 100, BOX, marimba, 0.75); bounce(T['e_allnight'], G0, 100, 0.65, (38, 46, 43, 45))
chords(T['e_allnight'], G0, [Dm_, Bb_, Gm_, [45, 52, 57, 61]], 60 / 100 * 4, 0.25, 800)
for k, s in enumerate(['e_s1', 'e_s2', 'e_s3', 'e_s4', 'e_s5']): put(fx, ding(0.24, 88 + [0, 2, 4, 5, 7][k]), T[s] + 0.12)
for s0, s1 in [(32.6, 33.45), (33.6, 34.3), (34.5, 35.45), (35.7, 37.35), (37.6, 38.8)]: clicks(s0, s1, 13, 0.22)
put(fx, thud(0.6, 0.6), G0 + 0.35); put(mel, tuba(31, 0.7, 0.4), G0 + 0.35)
b = 60 / 70; t = Wd(r'Three', 40.8)
while t < Wd(r'six', 42.2) - 0.1: put(mel, pizz(38, 0.5), t); put(fx, tick(0.25, 1300), t + b / 2); t += b
beeps(Wd(r'six', 42.2), 4, 0.35, 93, 0.2)
# F: the mirror - running: the four-on-the-floor groove (128) + whistle; "Times Square" - big stab + shimmer; "in red" - silence and a low hit;
# x47 - three dings; Mom - pizzicato on a light bounce; Toy Story - three celesta notes
F1 = Wd(r'Square', 47.0) + 0.5
groove(T['f_mirror'] + 0.3, F1, 128, 0.85, (41, 41, 46, 48)); tune(T['f_mirror'] + 0.3, F1, 60 / 128, SUN, marimba, 0.55, 12); lead(T['f_mirror'] + 0.3, F1, 60 / 128, SUN, 0.25, 12, 2)
put(fx, stab([53, 60, 65, 69, 72], 1.0, 0.8), Wd(r'Times', 46.8)); put(fx, shimmer(0.55, 1.6), Wd(r'Times', 46.8)); xrun(Wd(r'Times', 46.8), [77, 81, 84, 89, 93], 0.04, 0.3)
b = 60 / 100; t = F1
while t < Wd(r'red', 48.9) - 0.1: put(mel, pizz(50, 0.5), t); put(fx, tick(0.25, 900), t + b / 2); t += b
put(fx, thud(0.8, 1.4), Wd(r'red', 48.9)); chord([38, 44, 50], Wd(r'red', 48.9) + 0.2, T['f_mom'] - 0.1, 0.4, 0.5, 450, 0.45)
heartbeat(Wd(r'said', 49.3) + 0.4, Wd(r'forty', 52.0) - 0.1, 88, 0.4)
for k in range(3): put(fx, ding(0.3, 81 + 3 * k), Wd(r'forty', 52.0) + k * 0.28)
tune(T['f_mom'], Wd(r'"Toy', 55.9) - 0.1, 60 / 104, TIP, pizz, 0.85, 0, BASS_TIP); bounce(T['f_mom'], Wd(r'"Toy', 55.9) - 0.1, 104, 0.5, (38, 38, 33, 38), block=True)
for k, m in enumerate([69, 65, 62]): put(mel, celesta(m, 0.6, 1.2), Wd(r'"Toy', 55.9) + k * 0.3)
# G: the disguise - the spy tune on the full bounce with cowbell (108); "hostage" - dun-dun-DUN
tune(T['g_disguise'], Wd(r'hostage', 62.5) - 0.6, 60 / 108, TIP, pizz, 1.0, 0, BASS_TIP); lead(T['g_disguise'], Wd(r'hostage', 62.5) - 0.6, 60 / 108, TIP, 0.2, 24, 1)
bounce(T['g_disguise'], Wd(r'hostage', 62.5) - 0.6, 108, 0.85, (38, 38, 33, 36), bell=True)
dun3(Wd(r'hostage', 62.5) - 0.6, 50, 0.9); put(fx, thud(0.4, 0.6), Wd(r'hostage', 62.5) + 0.05)
# H: the halls (a war zone): the groove (124) with the sunny tune + whistle on top and cowbell; a stab + xylo on every adult's search;
# Grandma - a shimmer; "I'm her only grandson." - the groove stops, one sad celesta note
H1 = Wd(r"I'm", 77.0)
groove(T['h_halls'], H1 - 0.05, 124, 0.85, (41, 46, 48, 41)); tune(T['h_halls'], H1 - 0.05, 60 / 124, SUN, marimba, 0.6, 12); lead(T['h_halls'], H1 - 0.05, 60 / 124, SUN, 0.22, 12, 2)
b = 60 / 124; t = T['h_halls']; k = 0
while t < H1 - 0.1:
    if k % 2: put(fx, cowbell(0.18), t + b / 2)
    t += b; k += 1
for rx, t0 in [(r'"jobs', 66.0), (r'"is', 68.5), (r'"can', 70.5), (r'"is', 72.5)]: put(fx, stab([53, 57, 60, 65], 0.6, 0.3), Wd(rx, t0)); xrun(Wd(rx, t0) + 0.05, [81, 84, 88], 0.045, 0.25)
put(fx, shimmer(0.45, 1.3), Wd(r'Grandma', 74.1)); put(mel, celesta(62, 0.7, 2.0), H1 + 0.2); put(mel, celesta(57, 0.55, 2.4), H1 + 0.7)
# I: first period: the love tune on a soft pulse; the AC - whoosh; the hat - whoosh + pop + xylo up; the reading - a pompous march
# (snare rolls of separate hits + kick) under the pledge chords; the red part - silence; Emma turns - ticks; the look - heartbeat; faint - thuds
chord(F_, T['i_class'], T['i_ac'], 0.8, 0.5, 800, 0.35); tune(T['i_class'] + 0.3, T['i_ac'] - 0.1, 60 / 96, LOVE, celesta, 0.45)
b = 60 / 96; t = T['i_class'] + 0.3
while t < T['i_ac'] - 0.1: put(mel, pizz(41, 0.45), t); put(drm, shaker(0.1), t + b / 2); t += b
put(fx, whoosh(1.6, 0.4, 300, 2500), Wd(r'air', 82.0) - 0.2); put(fx, whoosh(0.9, 0.5, 600, 4000), Wd(r'hat', 83.3)); put(fx, snap(0.3), Wd(r'flew', 83.6)); xrun(Wd(r'flew', 83.6), [72, 76, 79, 84, 88, 91], 0.04, 0.35)
M0, M1 = Wd(r'started', 85.0), Wd(r'Together', 88.6) - 0.6
b = 60 / 100; t = M0; k = 0
while t < M1 - 0.05:
    put(drm, kick(0.5), t) if k % 2 == 0 else None
    put(drm, snare(0.22), t); put(drm, snare(0.12), t + b / 2); put(drm, snare(0.1), t + 3 * b / 4)
    put(mel, tuba([41, 48, 46, 48][k % 4], 0.5, 0.25), t); t += b; k += 1
for k, ch in enumerate([F_, C_, Dm_, Bb_, F_]): chord([m + 12 for m in ch], M1 + k * 0.75, M1 + 0.75 + k * 0.75, 0.15, 0.3, 1600, 0.6); put(drm, kick(0.6), M1 + k * 0.75); put(drm, snare(0.3), M1 + k * 0.75)
put(fx, thud(0.6, 1.0), Wd(r'red', 90.6))
t = T['j_turn']
while t < T['j_her'] - 0.1: put(fx, tick(0.4, 700), t); t += 0.5
chord([50, 56, 62], T['j_turn'], T['j_same'], 0.6, 0.4, 600, 0.4)
put(fx, shimmer(0.5, 1.4), Wd(r'"how', 95.0)); put(fx, ding(0.4, 89), Wd(r'Same', 96.9)); put(fx, ding(0.3, 96), Wd(r'Word', 97.9))
heartbeat(T['j_look'], 100.3, 76, 0.65); put(fx, thud(0.9, 1.2), 100.45); put(fx, thud(0.6, 1.0), 100.62); xrun(100.3, [84, 79, 76, 72, 67], 0.05, 0.3)
# K: the nurse: the music box on a soft pulse; loading - spinner ticks; "cute when he's dumb" - the love tune + whistle + shimmer;
# "Best day of my life" - the big groove (128) + cowbell + whistle tune, dun-dun-DUN-style stabs on jumped / screamed / hugged; update - clicks;
# the end - the last stab + a xylo run up
tune(T['k_nurse'] + 0.3, T['k_loading'], 60 / 84, BOX, celesta, 0.5, 0)
b = 60 / 84; t = T['k_nurse'] + 0.3
while t < T['k_loading'] - 0.1: put(mel, pizz(38, 0.45), t); put(fx, woodblock(0.1, 1300), t + b / 2); t += b
t = T['k_loading'] + 0.4
while t < T['k_cute'] - 0.1: put(fx, tick(0.3, 1900), t); t += 1 / 6
put(fx, shimmer(0.5, 1.4), T['k_cute'] + 0.1); tune(T['k_cute'] + 0.1, T['k_best'] - 0.05, 60 / 100, LOVE, celesta, 0.65); lead(T['k_cute'] + 0.1, T['k_best'] - 0.05, 60 / 100, LOVE, 0.22, 12, 2)
B0 = Wd(r'Best', 108.0); B1 = T['k_update'] + 0.1
groove(B0, B1, 128, 1.0, (41, 46, 48, 46)); tune(B0, B1, 60 / 128, SUN, marimba, 0.8, 12, BASS_SUN); lead(B0, B1, 60 / 128, SUN, 0.35, 12, 1)
b = 60 / 128; t = B0; k = 0
while t < B1 - 0.1:
    if k % 2: put(fx, cowbell(0.22), t + b / 2)
    t += b; k += 1
for rx, t0 in [(r'jumped', 109.6), (r'screamed', 110.6), (r'hugged', 111.4)]: put(fx, stab([53, 60, 65, 69], 0.75, 0.35), Wd(rx, t0)); put(drm, kick(0.6), Wd(rx, t0))
chord([53, 58, 62], B1, Wd(r'"what', 114.3), 0.2, 0.3, 900, 0.4); clicks(Wd(r'"what', 114.3), 115.55, 12, 0.35)
b = 60 / 100; t = B1
while t < 115.5: put(mel, pizz([53, 57, 60, 57][int((t - B1) / b) % 4], 0.45), t); t += b
put(fx, stab([53, 60, 65, 69, 72], 0.95, 0.7), 115.65); put(fx, ding(0.4, 89), 115.7); xrun(115.65, [77, 81, 84, 89, 93], 0.04, 0.35); put(drm, kick(0.8), 115.65)

# ---------------------------------------------------------------- mix
mix = 0.55 * mel + 0.4 * pad + 0.85 * fx + 0.7 * drm + 0.6 * amb
ir = rng.normal(0, 1, int(1.4 * SR)) * np.exp(-np.arange(int(1.4 * SR)) / SR / 0.3); ir = lp(ir, 4500); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = hp(mix + 0.4 * fftconvolve(mix - 0.7 * drm, ir)[:N], 30)
def hole(a, b, floor=0.0, ramp=0.12):
    i0, i1 = int(a * SR), int(b * SR); r = int(ramp * SR); g = np.ones(N); g[i0:i1] = floor
    g[max(0, i0 - r):i0] = np.linspace(1, floor, i0 - max(0, i0 - r)); g[i1:i1 + r] = np.linspace(floor, 1, len(g[i1:i1 + r])); return g
HOLES = [(Wd(r'silent', 92.0) - 0.1, T['j_turn'] + 0.1, 0.08, 0.15), (Wd(r'red', 48.9) + 1.0, Wd(r'said', 49.3) + 0.35, 0.35, 0.1)]
# levelling: 1 s RMS, gain to a constant target (slow, so hits still hit); holes applied after so the silences stay silent
win = int(1.0 * SR); r2 = np.sqrt(np.convolve(mix ** 2, np.ones(win) / win, 'same')) + 1e-6
tgt = np.median(r2[r2 > 1e-3]); gl = np.clip(tgt / r2, 0.4, 3.0); gl = lp(gl, 0.6, 1); mix = mix * gl
for a, b, fl, rp in HOLES: mix *= hole(a, b, fl, rp)
mix *= np.clip((DUR - np.arange(N) / SR) / 0.6, 0, 1)   # tail fade
vsr, v = wavfile.read(f'{PUB}/voice_v1.wav'); v = v.astype(float) / 32768.0; v = v if v.ndim == 1 else v.mean(1)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.15 * SR)); a2 = np.exp(-1 / (0.8 * SR)); s = 0.0
for i in range(0, N, 48):
    tg = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tg if tg > s else a2 * s + (1 - a2) * tg; g[i:i + 48] = s
duck = 10 ** (-2 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(f'{PUB}/bed_v2_free.wav', SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
vo = v / (np.abs(v).max() + 1e-9) * 0.89; speech = e > thr
vr = np.sqrt(np.mean(vo[speech] ** 2)); bed = free * duck; br = np.sqrt(np.mean(bed[speech] ** 2))
k = vr / br * 10 ** (-5.0 / 20); m2 = vo + k * bed; pk = np.abs(m2).max(); m2 /= max(1.0, pk / 0.97)
os.makedirs(f'{ROOT}/code/out/sh_audio', exist_ok=True); wavfile.write(f'{ROOT}/code/out/sh_audio/mix_v2.wav', SR, (np.stack([m2, m2], 1) * 32767).astype(np.int16))
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('dur', round(DUR, 2), 'bed under voice dB', round(db(vo[speech]) - db(k * bed[speech]), 2), 'mix peak', round(float(pk), 3))
