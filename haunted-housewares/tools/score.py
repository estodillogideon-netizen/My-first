# 22 HAUNTED HOUSEWARES score v1 (2026-12-20) - the v2 "bouncy" comedy style the user liked (search history v2): a bouncy beat under almost
# every scene, a whistle lead on the tunes, cowbell / woodblock / shaker, "dun-dun-DUN" brass hits, xylophone runs on the gags.
# No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides, no risers - every note holds one fixed pitch;
# swells are volume only. Story silences: "the whole house went quiet" and the breath before Mom's "...Don't."
# Mix: the bed is levelled (1 s RMS) and sits 5.0 dB under the voice; it ducks 2 dB while the narrator talks.
# Writes code/public/haunted/bed_v1_free.wav and code/out/hh_audio/mix_v1.wav (voice v2 + bed).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/haunted'
WJ = json.load(open(f'{ROOT}/haunted-housewares/words.json')); WORDS = WJ['words']; END = WJ['end']
TL = open(f'{ROOT}/code/src/videos/22_haunted/timeline.ts').read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); rng = np.random.default_rng(22)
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

# ---- A (0 - 29.9): the house. The hook lands on frame 1: a ding + the sunny tune on the bounce (120) with cowbell
A1 = T['d_open'] - 0.05
put(fx, ding(0.45, 89), 0.02); xrun(0.02, [77, 81, 84, 89], 0.035, 0.3)
tune(0.0, A1, 0.5, SUN, marimba, 0.9); lead(0.0, A1, 0.5, SUN, 0.3, 12, 2); bounce(0.0, A1, 120, 0.85, BASS_SUN, bell=True)
put(fx, stab([53, 57, 60, 65], 0.6, 0.3), Wd(r'Grandma', 5.0)); put(fx, snap(0.25), Wd(r'burning', 6.0))
put(fx, stab([50, 57, 62], 0.7, 0.25), Wd(r'purpose', 8.4)); put(mel, tuba(34, 0.8, 0.3), Wd(r'purpose', 8.4) + 0.25)
xrun(Wd(r'Roomba', 9.8), [72, 76, 79, 84], 0.04, 0.3); put(fx, woodblock(0.3, 900), Wd(r'corners', 12.9)); put(fx, woodblock(0.3, 1100), Wd(r'corners', 12.9) + 0.18)
dun3(Wd(r'dog', 14.0), 50, 0.7); put(fx, ding(0.35, 86), Wd(r'fridge', 15.8))
# the fridge at night: the music box over a tiptoe pulse (84); "Again, Linda?" - stab; "Really?" - a two-note bomp
tune(T['d_open'], T['e_couch'] - 0.05, 60 / 84, BOX, celesta, 0.6); tiptoe(T['d_open'], T['e_couch'] - 0.05, 84, 0.7)
put(fx, stab([50, 53, 57], 0.6, 0.3), Wd(r'"Again', 18.5)); put(mel, tuba(41, 0.7, 0.2), Wd(r'Really', 19.6)); put(mel, tuba(36, 0.7, 0.35), Wd(r'Really', 19.6) + 0.25)
# the couch: a lazy tuba walk (92) + woodblock; "Nobody noticed." - a two-note button; 1998 - a little xylo
b = 60 / 92; t = T['e_couch']; k = 0
while t < T['f_remote'] - 0.1: put(mel, tuba([41, 36, 39, 36][k % 4], 0.7, 0.2), t); put(fx, woodblock(0.18, 1100 if k % 2 else 900), t + b / 2); put(drm, shaker(0.08), t + b / 2); t += b; k += 1
chord([46, 53, 58, 62], T['e_couch'], T['f_remote'] - 0.1, 0.3, 0.5, 900, 0.3)
put(mel, pizz(53, 0.8), Wd(r'noticed', 22.7) + 0.3); put(mel, pizz(48, 0.8), Wd(r'noticed', 22.7) + 0.55); xrun(Wd(r'nineteen', 24.5), [81, 84, 88], 0.05, 0.25)
# the hamster remote: the spy tiptoe (104); "hiding from Grandpa" - a falling xylo run
tune(T['f_remote'], T['g_sale'] - 0.05, 60 / 104, TIP, pizz, 0.95, 0, BASS_TIP); bounce(T['f_remote'], T['g_sale'] - 0.05, 104, 0.55, (38, 38, 33, 38), block=True)
xrun(Wd(r'hiding', 28.6), [88, 84, 81, 77, 74], 0.045, 0.3)
# ---- B (29.9 - 61.4): the town. The sunny tune on the full bounce (122) with cowbell + whistle
B1 = T['l_enough'] - 0.05
tune(T['g_sale'], B1, 60 / 122, SUN, marimba, 0.85); lead(T['g_sale'], B1, 60 / 122, SUN, 0.28, 12, 2); bounce(T['g_sale'], B1, 122, 0.9, BASS_SUN, bell=True)
chords(T['g_sale'], B1, [F_, Dm_, Bb_, C_], 60 / 122 * 8, 0.18, 900)
put(fx, stab([53, 57, 60, 65], 0.6, 0.3), Wd(r'illegal', 31.0)); put(fx, thud(0.4, 0.6), Wd(r'cemetery', 32.8)); put(mel, tuba(29, 0.7, 0.45), Wd(r'cemetery', 32.8))
dun3(Wd(r'NOT', 35.5), 50, 0.8)
dingdong(Wd(r'doorbell', 39.0)); put(fx, stab([50, 57, 62], 0.55, 0.2), Wd(r'"Grass', 41.4)); put(fx, stab([50, 57, 62], 0.55, 0.2), Wd(r'Three', 42.0))
put(fx, stab([49, 56, 61, 64], 0.9, 0.5), Wd(r'Violation', 42.7)); put(drm, kick(0.8), Wd(r'Violation', 42.7))
alarm(Wd(r'screams', 47.1), Wd(r'night', 48.6) + 0.5, 0.22)
dun3(Wd(r'Black', 49.4), 43, 0.8); put(fx, ding(0.3, 86), Wd(r'old', 53.0))
put(fx, stab([53, 60, 65], 0.8, 0.3), Wd(r'NOBODY', 54.9)); put(drm, kick(0.7), Wd(r'NOBODY', 54.9))
xrun(Wd(r'face', 60.5), [84, 88, 91, 96], 0.04, 0.3); put(fx, thud(0.45, 0.6), Wd(r'face', 60.5) + 0.1)
# ---- C (61.4 - 84.7): Dad had enough - a march on the spy tune (108) up to the trophy; "Walmart" - shimmer + big stab;
# "Big mistake." - stop + thud; the haunting - ticks + heartbeat + a low chord; snap (the lock), bomp (the keys); the turn - slow ticks, a thud
C1 = Wd(r'Big', 67.7) - 0.05
tune(T['l_enough'], C1, 60 / 108, TIP, pizz, 1.0, 0, BASS_TIP); lead(T['l_enough'], C1, 60 / 108, TIP, 0.2, 24, 1)
bounce(T['l_enough'], C1, 108, 0.8, (38, 38, 33, 36), block=True)
put(fx, stab([50, 57, 62], 0.6, 0.25), Wd(r'fifth', 63.5))
put(fx, shimmer(0.55, 1.4), Wd(r'Walmart', 66.7)); put(fx, stab([53, 60, 65, 69, 72], 1.0, 0.7), Wd(r'Walmart', 66.7)); xrun(Wd(r'Walmart', 66.7), [77, 81, 84, 89, 93], 0.04, 0.3)
put(fx, thud(0.8, 1.0), C1 + 0.1); put(mel, tuba(31, 0.8, 0.5), C1 + 0.1)
H0 = T['n_flicker']; H1 = T['o_diapers']
chord([38, 44, 50], H0, H1, 0.5, 0.6, 500, 0.45); heartbeat(H0 + 0.1, T['o_turn'], 84, 0.45)
t = H0
while t < H1 - 0.1: put(fx, tick(0.3, 900), t); t += 0.5 if t < T['o_turn'] else 0.75
for k in range(6): put(fx, tick(0.22, 1700), 68.8 + k * 0.09)
put(fx, stab([45, 51, 57], 0.5, 0.25), Wd(r'Roomba', 69.8)); put(fx, snap(0.5), 70.4); put(mel, tuba(29, 0.8, 0.4), 72.8)
put(fx, thud(0.7, 1.2), Wd(r'turned', 74.9))
# Grandma talks: the music box, very soft, on a tiptoe; "useless" - a low dun-dun-DUN
tune(T['o_diapers'], T['p_down'] - 0.05, 60 / 84, BOX, celesta, 0.45); tiptoe(T['o_diapers'], T['p_down'] - 0.05, 84, 0.5, (38, 38, 45, 38), False)
dun3(Wd(r'useless', 79.3) - 0.25, 43, 0.75)
# backed away + cereal for a month: a sad tuba walk, then a dry little marimba loop (the month going by); "For a month." - bomp
b = 60 / 96; t = T['p_down']; k = 0
while t < T['p_cereal'] - 0.1: put(mel, tuba([41, 40, 38, 36][k % 4], 0.6, 0.25), t); put(fx, woodblock(0.12, 1000), t + b / 2); t += b; k += 1
tune(T['p_cereal'], T['q_thanks'] - 0.05, 60 / 132, SUN, marimba, 0.55); bounce(T['p_cereal'], T['q_thanks'] - 0.05, 132, 0.5, BASS_SUN)
put(mel, tuba(34, 0.8, 0.3), Wd(r'month', 83.9)); put(mel, tuba(29, 0.8, 0.45), Wd(r'month', 83.9) + 0.28)
# ---- D (84.7 - 106.45): Thanksgiving - stab + shimmer; the festive tune on the bounce (118) with cowbell; a ding per guest;
# Grandpa's bumps - a woodblock on every contact; "Out loud." - stab; Grandma pops - snap + xylo; "drive" - dun-dun-DUN
D0 = Wd(r'Thanksgiving', 85.4); D1 = T['t_count'] - 0.05
put(fx, stab([53, 60, 65, 69], 0.9, 0.6), D0); put(fx, shimmer(0.45, 1.4), D0)
tune(D0, D1, 60 / 118, SUN, marimba, 0.85); lead(D0, D1, 60 / 118, SUN, 0.28, 12, 2); bounce(D0, D1, 118, 0.85, BASS_SUN, bell=True)
for k, rx in enumerate([r'toaster', r'Roomba', r'fridge', r'couch']): put(fx, ding(0.3, 84 + [0, 2, 4, 7][k]), Wd(rx, 87.0))
t = T['q_family'] + np.ceil((T['r_bump'] - T['q_family']) * 4) / 4
while t < T['r_calories']: put(fx, woodblock(0.3, 850), t); t += 0.25
put(fx, stab([50, 57, 62, 65], 0.7, 0.25), Wd(r'Out', 94.4)); put(fx, snap(0.4), Wd(r'popped', 95.3)); xrun(Wd(r'popped', 95.3), [79, 84, 88, 91], 0.04, 0.3)
dun3(Wd(r'drive', 97.4), 50, 0.85)
# Leo counting: a tiptoe (100); a ding (rising) on each appliance, a woodblock on each name
tiptoe(T['t_count'], T['u_wait'] - 0.05, 100, 0.7, (41, 41, 48, 41))
for k, rx in enumerate([r'Toaster', r'Roomba', r'Fridge', r'Couch', r'Remote']): put(fx, ding(0.26, 81 + 2 * k), Wd(rx, 100.0))
for rx in [r'Grandma', r'Grandpa', r'Aunt', r'Uncle', r'Mr']: put(fx, woodblock(0.3, 1200), Wd(rx, 100.5))
# ---- E (106.45 - end): Dad works it out - the beat stops, a low chord + slow ticks; the flush; Harold - a warm chord, a celesta
U0 = T['u_wait']
chord([41, 48, 53], U0, 110.0, 0.4, 0.6, 600, 0.35)
t = U0 + 0.2
while t < 109.4: put(fx, tick(0.28, 1000), t); t += 0.6
put(fx, thud(0.6, 0.9), Wd(r'died', 109.0)); put(fx, stab([45, 52, 57], 0.6, 0.3), Wd(r'toilet', 110.8))
flush(111.85, 0.7)
chord([38, 45, 50], T['w_flush'], T['w_champ'], 0.6, 0.5, 450, 0.4); tune(T['w_flush'] + 0.3, T['w_champ'] - 0.1, 60 / 80, BOX, celesta, 0.35)
put(mel, tuba(26, 0.9, 0.6), Wd(r'deep', 113.4))
chord([41, 45, 48, 53], Wd(r'"', 114.7) if False else 114.75, T['y_six'] - 0.05, 0.25, 0.5, 1000, 0.45); put(fx, shimmer(0.35, 1.1), 114.8)
put(fx, ding(0.35, 86), Wd(r'"…Dad', 115.7))
# the six years of mornings: the warm tune on a light bounce (100) + whistle; "six years" - dun-dun-DUN
tune(T['y_six'], T['y_say'] - 0.05, 0.6, WARM, marimba, 0.75); lead(T['y_six'], T['y_say'] - 0.05, 0.6, WARM, 0.25, 12, 2); bounce(T['y_six'] + 0.2, T['y_say'] - 0.05, 100, 0.6, (41, 45, 46, 48), block=True)
flush(120.0, 0.4, 1.4); dun3(Wd(r'six', 120.2), 50, 0.8)
put(fx, stab([50, 57, 62, 65], 0.85, 0.3), Wd(r'SAY', 121.9)); put(drm, kick(0.7), Wd(r'SAY', 121.9))
tiptoe(T['y_diet'], Wd(r'SHOCK', 124.6) - 0.05, 92, 0.55, (38, 38, 45, 38), False)
put(fx, stab([49, 56, 61, 64, 68], 1.0, 0.6), Wd(r'SHOCK', 124.6)); put(drm, kick(0.8), Wd(r'SHOCK', 124.6)); flush(Wd(r'SHOCK', 124.6) + 0.1, 0.55, 1.2)
# the toaster: TOLD - stab; "Harold." - the two-note bomp + a xylo button
put(fx, tick(0.3, 1300), Wd(r'toaster', 127.9)); put(fx, tick(0.3, 1300), Wd(r'toaster', 127.9) + 0.25)
put(fx, stab([50, 57, 62, 65], 0.9, 0.3), Wd(r'TOLD', 128.5)); put(drm, kick(0.7), Wd(r'TOLD', 128.5))
tiptoe(Wd(r'TOLD', 128.5) + 0.3, 130.0, 110, 0.5, (38, 41, 43, 38), True)
put(mel, tuba(41, 0.8, 0.2), Wd(r'Harold', 129.9)); put(mel, tuba(36, 0.8, 0.4), Wd(r'Harold', 129.9) + 0.25); xrun(Wd(r'Harold', 129.9) + 0.1, [84, 88, 91], 0.05, 0.25)
# the dishwasher: the music box over a tiptoe (84); quiet before "Don't"; the door creaks open - a low hit, the eyes - the last dun-dun-DUN
tune(T['zz_dish'] + 0.1, T['zz_dont'] + 0.2, 60 / 84, BOX, celesta, 0.5); tiptoe(T['zz_dish'] + 0.1, T['zz_dont'] + 0.2, 84, 0.55)
put(fx, thud(0.55, 1.0), 135.55); chord([38, 44, 50], 135.5, END, 0.2, 0.4, 500, 0.4); dun3(135.85, 43, 0.95)
# ---------------------------------------------------------------- mix
mix = 0.55 * mel + 0.4 * pad + 0.85 * fx + 0.7 * drm + 0.6 * amb
ir = rng.normal(0, 1, int(1.4 * SR)) * np.exp(-np.arange(int(1.4 * SR)) / SR / 0.3); ir = lp(ir, 4500); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = hp(mix + 0.4 * fftconvolve(mix - 0.7 * drm, ir)[:N], 30)
def hole(a, b, floor=0.0, ramp=0.12):
    i0, i1 = int(a * SR), int(b * SR); r = int(ramp * SR); g = np.ones(N); g[i0:i1] = floor
    g[max(0, i0 - r):i0] = np.linspace(1, floor, i0 - max(0, i0 - r)); g[i1:i1 + r] = np.linspace(floor, 1, len(g[i1:i1 + r])); return g
HOLES = [(T['z_quiet'] + 0.1, Wd(r'toaster', 127.3) - 0.1, 0.05, 0.15), (Wd(r'quietly', 133.6) + 0.1, 135.5, 0.12, 0.2)]
# levelling: 1 s RMS, gain to a constant target (slow, so hits still hit); holes applied after so the silences stay silent
win = int(1.0 * SR); r2 = np.sqrt(np.convolve(mix ** 2, np.ones(win) / win, 'same')) + 1e-6
tgt = np.median(r2[r2 > 1e-3]); gl = np.clip(tgt / r2, 0.4, 3.0); gl = lp(gl, 0.6, 1); mix = mix * gl
for a, b, fl, rp in HOLES: mix *= hole(a, b, fl, rp)
mix *= np.clip((DUR - np.arange(N) / SR) / 0.6, 0, 1)   # tail fade
vsr, v = wavfile.read(f'{PUB}/voice_v2.wav'); v = v.astype(float) / 32768.0; v = v if v.ndim == 1 else v.mean(1)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.15 * SR)); a2 = np.exp(-1 / (0.8 * SR)); s = 0.0
for i in range(0, N, 48):
    tg = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tg if tg > s else a2 * s + (1 - a2) * tg; g[i:i + 48] = s
duck = 10 ** (-2 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(f'{PUB}/bed_v1_free.wav', SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
vo = v / (np.abs(v).max() + 1e-9) * 0.89; speech = e > thr
vr = np.sqrt(np.mean(vo[speech] ** 2)); bed = free * duck; br = np.sqrt(np.mean(bed[speech] ** 2))
k = vr / br * 10 ** (-5.0 / 20); m2 = vo + k * bed; pk = np.abs(m2).max(); m2 /= max(1.0, pk / 0.97)
os.makedirs(f'{ROOT}/code/out/hh_audio', exist_ok=True); wavfile.write(f'{ROOT}/code/out/hh_audio/mix_v1.wav', SR, (np.stack([m2, m2], 1) * 32767).astype(np.int16))
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('dur', round(DUR, 2), 'bed under voice dB', round(db(vo[speech]) - db(k * bed[speech]), 2), 'mix peak', round(float(pk), 3))
