# 20 NIGHT SHIFT score v1 (2026-12-18). No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides,
# no risers - every note holds one fixed pitch; swells are volume only. Kicks are fixed-pitch too (no 808 drop).
# Slumberg at night: a sneaky music-box tune in D minor. Mornings: the same tune bouncy on marimba (F major). Every dance is a real
# beat in time with the picture (boombox 120 bpm from c_dance, battle 128 bpm, the noon final 120 bpm from h_music, Grandma 128 bpm).
# Leo's claps land off the beat on purpose (the CLAPS of beats_b). The hidden camera is a low tense pulse; the office a tiptoe pluck;
# Grandma's year a fast happy groove; the knees a soft celesta; the fall: the music stops dead; the sleep: a music box; Grandma comes
# in: a shimmer and the big groove; the crack: silence + one snap; we won: crowd roar; the wink: a sparkle; skydive: wind and the tune.
# Writes code/public/searchhistory/bed_<VER>.wav (ducked), bed_<VER>_free.wav and code/out/ns_audio/mix_<VER>.wav (voice + bed). VER = v2 (levelled, louder).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/searchhistory'
WJ = json.load(open(f'{ROOT}/search-history/words.json')); WORDS = WJ['words']; END = WJ['end']
TL = open(f'{ROOT}/code/src/videos/20_nightshift/timeline.ts').read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); rng = np.random.default_rng(20)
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

CLAPS = [25.2, 25.47, 25.62, 25.98, 26.14, 26.33]
T = dict(pays=W(r'pays', 3.5), stache=W(r'mustache', 8.5), french=W(r'French', 11), married=W(r'married', 12.5), rule=W(r'rule', 13.9),
         never=W(r'never', 14.6), know=W(r'know', 17.2), worm=W(r'worm', 22.8), perfect=W(r'Perfectly', 23.2), night=W(r'Night', 29.0),
         vanish=W(r'vanishes', 33), two=W(r'Two', 37.7), sits=W(r'sits', 38.9), sung=W(r'sunglasses', 39.9), window=W(r'window', 41.9),
         flips=W(r'backflips', 43), roof=W(r'roof', 43.7), stairs=W(r'stairs', 45.7), list_=W(r'list', 48.8), renter=W(r'renter', 49.7),
         marg=W(r'Margaret', 50.3), age=W(r'Age', 51), gma=W(r'Grandma', 52.3), year=W(r'year', 54.4), skate=W(r'Skateboarding', 54.9),
         conc=W(r'Concerts', 55.6), battles=W(r'battles', 57.1), why=W(r'why', 58.2), sweet=W(r'"?Sweetie', 59.4), mad=W(r'mad', 63.3),
         noon=W(r'noon', 66.1), awake=W(r'awake', 67.9), move=W(r'move', 71.8), fell=W(r'fell', 72.5), laughed=W(r'laughed', 74.1),
         only=W(r'only', 75.5), lay=W(r'lay', 76.6), asleep=W(r'asleep', 78.4), come=W(r'come', 79.6), sworm=W(r'worm', 80.6),
         flip=W(r'backflip', 81.2), splits=W(r'splits', 81.5), cracked=W(r'cracked', 82.3), hers=W(r'hers', 83.7), won=W(r'won', 84.5),
         name=W(r'name', 86.5), winked=W(r'winked', 89.5), tom=W(r'"?Tomorrow', 90.4), sky=W(r'skydive', 91.5))

# A: the rule (0 - 7.95): the night tune on a music box, soft pad; a coin ding on "pays"
BN = 60 / 96
tune(0.0, R['b_dad'] - 0.05, BN, TUNE_M, celesta, 0.55, 0, BASS_M); chords(0.0, R['b_dad'], [Dm, Bb, Gm, A7], BN * 4, 0.45, 800)
put(fx, ding(0.45, 96), T['pays'] + 0.1); put(fx, ding(0.3, 100), T['pays'] + 0.22)
put(fx, shimmer(0.3, 1.2), R['a_out'] + 0.1)   # the renter slides in
# B: the mornings (7.95 - 16.23): the same tune, bouncy, marimba in F; a pop for the mustache, a tiny celesta run for French, wedding bells
BM = 60 / 120
tune(R['b_dad'], R['b_rule'] - 0.05, BM, TUNE_J, marimba, 0.6, 0, BASS_J); chords(R['b_dad'], R['b_rule'], [F, C, Dm2, Bb2], BM * 4, 0.4)
for k in range(3): put(drm, hat(0.08), R['b_dad'] + 0.25 + k * 0.0)
for tt in np.arange(R['b_dad'], R['b_rule'] - 0.1, BM): put(drm, hat(0.07), tt + BM / 2)
put(fx, stab([65, 69, 72], 0.4, 0.2), T['stache'] + 0.15)
for k, m in enumerate([84, 86, 88, 89, 91]): put(mel, celesta(m, 0.22, 0.4), T['french'] + 0.05 + k * 0.07)
for k, m in enumerate([84, 88, 91, 96]): put(fx, ding(0.18, m - 6), T['married'] + 0.05 + k * 0.12)
# the rule: everything drops to one low chord, a dry tick under "never ask"
chord([38, 45, 50, 53], R['b_rule'], R['c_me'], 0.15, 0.4, 600, 0.6); put(fx, thud(0.45, 1.2), T['rule'])
for k in range(3): put(fx, tick(0.18, 900), T['never'] + k * 0.28)
# C: except I had to know: the night tune again, slow, on pluck; then grass / shoes / legs (tired, low); the worm: a quick run up + a ding
BC = 60 / 84
tune(R['c_me'], R['c_worm'] - 0.05, BC, TUNE_M, pluck, 0.5, 0, BASS_M); chords(R['c_me'], R['c_worm'], [Dm, Gm, Bb, A7], BC * 4, 0.4, 700)
for k, m in enumerate([62, 65, 69, 74, 77]): put(mel, marimba(m, 0.5), T['worm'] - 0.25 + k * 0.08)
put(fx, ding(0.5, 91), T['perfect'] + 0.2); chord(F, R['c_worm'], R['c_dance'], 0.1, 0.3, 900, 0.45)
# c_dance / c_clap: the boombox at 120 bpm (beat 1 = c_dance, matches the Boombox pulse); Leo's claps land between the beats
groove(R['c_dance'], R['d_school'] - 0.1, 120, 0.75, bass=(38, 41, 36, 33))
for c in CLAPS: put(fx, clap(0.75), c)
# D: school (26.5 - 29.95): curious pad + a few marimba notes; NIGHT LEO: a choir-like held chord + ding
chord([50, 57, 62, 65], R['d_school'], R['d_legend'], 0.3, 0.3, 800, 0.45)
for k, m in enumerate([74, 77, 74, 72, 69]): put(mel, marimba(m, 0.4), R['d_school'] + 0.4 + k * 0.45)
crowd(R['d_school'], R['d_legend'], 0.06, 0.4, 0.4)
chord([38, 50, 57, 62, 69], R['d_legend'], R['d_battle'], 0.05, 0.3, 1600, 0.6); put(fx, ding(0.5, 86), T['night'])
# the 3 AM battle: a hard groove at 128 (beat 1 = d_battle, matches the toprock), a hit on the backflip, crowd
groove(R['d_battle'], T['vanish'] + 0.1, 128, 1.0, bass=(38, 38, 41, 43))
tune(R['d_battle'], T['vanish'], 60 / 128, TUNE_M, marimba, 0.45, 12)
put(fx, stab([62, 65, 69, 74], 0.8, 0.4), R['d_battle'] + 1.15 + 0.4); put(fx, thud(0.5, 0.8), R['d_battle'] + 1.95)
crowd(R['d_battle'], R['d_like'] + 0.5, 0.16, 0.3, 0.6)
put(fx, snare(0.3), T['vanish'] - 0.12); put(fx, shimmer(0.8, 1.6), T['vanish'] - 0.1)   # the snap + puff
chord([62, 69, 74, 77], T['vanish'] + 0.2, R['d_like'], 0.4, 0.6, 1400, 0.35)
chord([38, 45, 50], R['d_like'], R['e_cam'], 0.4, 0.3, 500, 0.5); put(fx, thud(0.4, 1.0), W(r'me', 35.7))
# E: the hidden camera: a low tense pulse (90 bpm ticks + a low pedal); 2 A.M. two beeps; sit up a thud; sunglasses a cool stab
BE = 60 / 90
chord([38, 45], R['e_cam'], T['flips'], 0.6, 0.3, 400, 0.55)
for tt in np.arange(R['e_two'], T['flips'] - 0.1, BE): put(fx, tick(0.14, 760), tt)
for k in range(2): put(fx, np.sin(2 * np.pi * mf(93) * np.arange(int(0.1 * SR)) / SR) * env(int(0.1 * SR), 0.003, 1e9, 1, 0.01) * 0.3, T['two'] + k * 0.22)
put(fx, thud(0.45, 0.9), T['sits'])
put(fx, stab([62, 66, 69, 73], 0.45, 0.5), T['sung'] + 0.5)
for k, m in enumerate([50, 53, 57]): put(mel, pluck(m, 0.5), R['e_stretch'] + 0.15 + k * 0.28)
put(fx, whoosh(0.6, 0.12, 200, 1500), T['window'] + 0.1)
# the backflip off the roof: a held breath (hole), then a big hit, the air, a landing thud
put(fx, stab([50, 57, 62, 65, 69], 1.0, 0.7), T['flips']); put(fx, thud(0.6, 1.0), T['flips'])
put(fx, whoosh(1.0, 0.3, 400, 3000), T['flips'] + 0.05); put(fx, thud(0.8, 1.4), R['e_flip'] + 1.0)
chord([50, 57, 62], T['flips'], R['e_stairs'], 0.02, 0.4, 1400, 0.45)
# stairs: a scared little tiptoe down (falling single notes)
for k, m in enumerate([72, 71, 70, 69, 68, 67]): put(mel, pizz(m, 0.45), R['e_stairs'] + 0.2 + k * 0.32)
chord([44, 50, 56], R['e_stairs'], R['f_sneak'], 0.3, 0.3, 600, 0.35)
# F: the sneak - tiptoe pizzicato in D minor (100 bpm); the list: ticks; the renter: a low chord; Margaret: a bell; Grandma: the big hit
BF = 60 / 100
SNK = [62, None, 65, None, 69, None, 68, 69, 62, None, 65, None, 70, 69, 65, None]
for k, tt in enumerate(np.arange(R['f_sneak'], T['renter'] - 0.2, BF / 2)):
    m = SNK[k % len(SNK)]
    if m: put(mel, pizz(m, 0.5), tt)
    if k % 4 == 0: put(mel, pizz(38, 0.5), tt)
chord([38, 45, 50], R['f_sneak'], T['renter'], 0.4, 0.3, 600, 0.4)
for tt in np.arange(R['f_list'] + 0.1, T['renter'], BF): put(fx, tick(0.12, 1400), tt)
chord([37, 44, 49, 52], T['renter'], T['gma'], 0.1, 0.3, 700, 0.55)
put(fx, ding(0.4, 81), T['marg']); put(mel, pluck(45, 0.5), T['age'] + 0.3); put(mel, pluck(44, 0.5), T['age'] + 0.62)
put(fx, stab([38, 50, 57, 62, 65], 1.0, 0.9), T['gma']); put(fx, thud(0.9, 1.6), T['gma'])
# G: her year - the fast happy groove (132) with the tune on marimba; trophy: a ding; "I asked her why": it stops
BG = 60 / 132
groove(R['g_year'] + 0.1, R['g_ask'] - 0.05, 132, 0.7, bass=(41, 36, 38, 34))
tune(R['g_year'] + 0.1, R['g_ask'] - 0.1, BG, TUNE_J, marimba, 0.55)
put(fx, whoosh(0.8, 0.1, 300, 2500), R['g_skate']); crowd(R['g_concert'], R['g_trophy'] + 0.3, 0.2, 0.15, 0.4)
put(fx, ding(0.5, 91), T['battles'])
# g_ask / g_knees: soft and warm on celesta; "couldn't be mad": a warm chord
chords(R['g_ask'], R['h_final'], [F, Dm2, Bb2, C], 1.6, 0.4, 700)
for k, m in enumerate([77, 76, 74, 72, 74, 72, 69, 65]): put(mel, celesta(m, 0.3, 1.2), T['sweet'] + k * 0.42)
put(mel, celesta(81, 0.35, 1.6), T['mad'])
# H: the dance final announced - a fanfare (fixed stabs); noon: a bell; awake: a low chord; the crowd fills the plaza
for k, (ms, dt) in enumerate([([53, 57, 60], 0.0), ([53, 57, 60], 0.18), ([55, 60, 64], 0.36), ([57, 60, 65], 0.62)]): put(fx, stab(ms, 0.6, 0.3 if k < 3 else 0.8), R['h_final'] + 0.15 + dt)
chord([41, 48, 53, 57], R['h_final'] + 0.2, R['h_noon'], 0.3, 0.4, 1000, 0.4)
put(fx, ding(0.6, 84), T['noon']); put(fx, ding(0.35, 84), T['noon'] + 0.55)
chord([38, 45, 50, 53], R['h_awake'], R['h_music'], 0.3, 0.2, 600, 0.45); put(fx, thud(0.35, 1.0), T['awake'])
crowd(R['h_noon'], R['j_sky'] + 1.0, 0.12, 1.0, 1.5)
for k in range(8): put(fx, tick(0.15, 1000), R['h_crowd'] + 0.3 + k * 0.2)   # the chant claps
# the music starts (120 bpm, beat 1 = h_music, matches the speakers); he does one move; he falls - the music stops dead + thud
groove(R['h_music'], T['fell'] + 0.05, 120, 1.0, bass=(38, 41, 43, 36))
put(fx, thud(0.9, 1.0), R['h_fall'] + 0.35)
for k, m in enumerate([67, 66, 65, 64]): put(mel, marimba(m - 12, 0.5, 0.35 if k < 3 else 0.9), T['laughed'] + 0.1 + k * 0.3)   # the sad four notes
crowd(T['laughed'] - 0.2, R['h_idea'] + 0.4, 0.25, 0.15, 0.6, 600, 3500)   # the laugh
# the only thing I could: a ding; lay down + asleep: the music box (the night tune, slow), a pad
put(fx, ding(0.4, 93), T['only'])
tune(R['h_lay'], R['i_in'] + 0.4, 60 / 72, TUNE_M, celesta, 0.4, 12); chords(R['h_lay'], R['i_in'] + 0.4, [Dm, Bb], 60 / 72 * 4, 0.35, 700)
# I: Grandma comes in: a shimmer; then the big groove (128, beat 1 = i_worm) with the tune; hits on the flip and the splits
put(fx, shimmer(0.9, 1.6), T['come'] - 0.4); chord([62, 69, 74, 77, 81], T['come'], R['i_worm'], 0.2, 0.3, 1600, 0.45)
groove(R['i_worm'], T['cracked'] - 0.02, 128, 1.1, bass=(38, 38, 41, 43))
tune(R['i_worm'], T['cracked'] - 0.05, 60 / 128, TUNE_M, marimba, 0.5, 12)
put(fx, stab([62, 65, 69, 74], 0.8, 0.35), T['flip']); put(fx, stab([57, 62, 65, 69], 0.9, 0.5), T['splits'] + 0.2)
put(fx, snap(1.0), T['cracked'] + 0.05)
for k, m in enumerate([74, 73]): put(mel, celesta(m, 0.4, 0.6), T['hers'] - 0.1 + k * 0.3)
# we won: the roar, a big chord, the tune fast and loud to the turn
put(fx, stab([50, 57, 62, 65, 69, 74], 1.0, 1.0), T['won']); put(fx, thud(0.6, 1.2), T['won']); roar(T['won'], R['j_turn'] - T['won'] + 0.6, 0.7)
groove(R['i_cheer'], R['j_turn'] - 0.05, 132, 0.85, bass=(41, 36, 38, 34)); tune(R['i_cheer'], R['j_turn'] - 0.1, 60 / 132, TUNE_J, marimba, 0.6)
chords(T['won'], R['j_turn'], [F, C, Dm2, Bb2], 60 / 132 * 4, 0.45, 1200)
# J: she turns: everything drops to a pad + the music box; the wink: a sparkle; "Tomorrow...": hold; "we skydive": the hit, the wind, the tune
chord([50, 57, 62, 65], R['j_turn'], T['sky'], 0.4, 0.3, 800, 0.4)
for k, m in enumerate([69, 70, 69, 65]): put(mel, celesta(m + 12, 0.3, 1.0), R['j_turn'] + 0.3 + k * 0.5)
for k, m in enumerate([93, 96, 100, 105]): put(fx, celesta(m, 0.3, 0.5), T['winked'] + 0.15 + k * 0.05)
put(fx, stab([50, 57, 62, 65, 69, 74], 1.0, 1.2), T['sky']); put(fx, thud(0.8, 1.6), T['sky'])
put(fx, whoosh(END - T['sky'] + 0.3, 0.35, 250, 2500), T['sky'] + 0.2)
groove(T['sky'] + 0.62, END, 128, 0.9, bass=(38, 38, 41, 43)); tune(T['sky'] + 0.62, END, 60 / 128, TUNE_M, marimba, 0.6, 12)
chord([50, 57, 62, 69], T['sky'], END, 0.05, 0.6, 1400, 0.5)

mix = 0.55 * mel + 0.4 * pad + 0.85 * fx + 0.7 * drm + 0.6 * amb
ir = rng.normal(0, 1, int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR / 0.35); ir = lp(ir, 4500); ir /= np.abs(ir).sum() ** 0.5 * 6
dry_drm = 0.7 * drm
mix = hp(mix + 0.45 * fftconvolve(mix - dry_drm, ir)[:N], 30)
def hole(a, b, floor=0.0, ramp=0.12):
    i0, i1 = int(a * SR), int(b * SR); r = int(ramp * SR); g = np.ones(N); g[i0:i1] = floor
    g[max(0, i0 - r):i0] = np.linspace(1, floor, i0 - max(0, i0 - r)); g[i1:i1 + r] = np.linspace(floor, 1, len(g[i1:i1 + r])); return g
# v2 (the user could not hear the music): level it first - a slow (3 s) loudness rider, so every section sits at the same level
# (v1 swung 13 dB: the quiet sections vanished under the voice). Clamped -6..+12 dB; then the holes.
VER = 'v2'
env = np.sqrt(np.convolve(mix ** 2, np.ones(int(3 * SR)) / int(3 * SR), mode='same')) + 1e-6
ride = np.clip(np.median(env[env > 1e-4]) / env, 10 ** (-6 / 20), 10 ** (12 / 20)); ride = np.convolve(ride, np.ones(int(0.5 * SR)) / int(0.5 * SR), mode='same')
mix = mix * ride
mix *= hole(T['window'] + 0.45, T['flips'] - 0.03, 0.08, 0.15)       # the held breath before the flip off the roof
mix *= hole(T['fell'] + 0.1, T['laughed'] - 0.25, 0.15, 0.05)         # the music stops dead when he falls
mix *= hole(T['cracked'] + 0.35, T['hers'] - 0.15, 0.1, 0.08)         # silence after the crack
mix *= hole(T['tom'] - 0.1, T['sky'] - 0.05, 0.25, 0.2)               # "Tomorrow..." the pause before the drop
vsr, v = wavfile.read(f'{PUB}/voice_v1.wav'); v = v.astype(float) / 32768.0; v = v if v.ndim == 1 else v.mean(1)
if vsr != SR: v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.3 * SR)); a2 = np.exp(-1 / (2.0 * SR)); s = 0.0
for i in range(0, N, 48):
    tgt = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tgt if tgt > s else a2 * s + (1 - a2) * tgt; g[i:i + 48] = s
duck = 10 ** (-2 * g / 20)   # v2: -2 dB under the voice (v1 -5: the voice never stops, so the music was always down)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(f'{PUB}/bed_{VER}_free.wav', SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
bed = free * duck; wavfile.write(f'{PUB}/bed_{VER}.wav', SR, (np.stack([bed, bed], 1) * 32767).astype(np.int16))
vo = v / (np.abs(v).max() + 1e-9) * 0.89
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
BED_DB = -6.5   # v2: the music 6.5 dB under the voice (RMS while playing); v1 was ~10-13 dB under in the middle
m2 = vo + bed * (rms(vo) / rms(bed) * 10 ** (BED_DB / 20)); m2 /= max(1.0, np.abs(m2).max() / 0.97)
os.makedirs(f'{ROOT}/code/out/ns_audio', exist_ok=True); wavfile.write(f'{ROOT}/code/out/ns_audio/mix_{VER}.wav', SR, (np.stack([m2, m2], 1) * 32767).astype(np.int16))
print('bed', round(DUR, 2), 'peak bed', round(float(np.abs(bed).max()), 3), 'mix peak', round(float(np.abs(m2).max()), 3))
