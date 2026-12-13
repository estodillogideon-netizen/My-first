# 16 THE GLASS TOWN score v1 (2026-12-13). No-wobble rules (the user: "no wawang sound"): no detune, no vibrato, no tremolo, no slides,
# no risers - every note holds one fixed pitch; swells are volume only. Clearwater's sound is struck glass: a glass-bell tune in E
# (my own melody), soft warm pads; Old Gray is a deep sea drone; the hum is one steady low chord; cracks are dry ticks; the heart is a
# slow lub-dub; the sky knocks four times and everything stops. Writes code/public/glass/bed_v1.wav (ducked under the voice),
# bed_v1_free.wav and code/out/glass_audio/mix_v1.wav (voice + bed, for the final join; then loudnorm I=-14 -> mix_v1_ln.wav).
import os, json, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
ROOT = '/home/user/My-first'; PUB = f'{ROOT}/code/public/glass'
WJ = json.load(open(f'{ROOT}/glass-town/words.json')); WORDS = WJ['words']; END = WJ['end']
TL = open(os.environ.get('GT_CODE', f'{ROOT}/code') + '/src/videos/16_glasstown/timeline.ts').read(); R = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\})', TL).group(1))
SR = 48000; DUR = END + 0.05; N = int(DUR * SR); rng = np.random.default_rng(16)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
bp = lambda x, a, b: hp(lp(x, b, 2), a, 2)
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
    return t0

def glass(m, level=1.0, d=2.6):   # a struck wine glass / glass bell: a pure fundamental, a few steady inharmonic partials
    n = int((d + 0.3) * SR); t = np.arange(n) / SR; f = mf(m); y = np.zeros(n)
    for k, a, dd in [(1, 1.0, d), (2.32, 0.25, d * 0.35), (4.25, 0.1, d * 0.12), (6.63, 0.04, d * 0.05)]: y += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / dd)
    y += 0.05 * hp(rng.normal(0, 1, n), 5000) * np.exp(-t / 0.003)
    return level * y * env(n, 0.002, 1e9, 1, 0.08)
def pluck(m, level=1.0, d=0.9):   # a soft marimba-ish pluck for the bass
    n = int((d + 0.2) * SR); t = np.arange(n) / SR; f = mf(m); y = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / (d * 0.08))
    return level * y * env(n, 0.003, 1e9, 1, 0.05)
def padtone(ms, dur, att=2.0, rel=2.5, cut=900):
    n = int(dur * SR); y = np.zeros(n); t = np.arange(n) / SR
    for m in ms:
        for h, a in [(1, 1.0), (2, 0.3), (3, 0.12)]: y += a * np.sin(2 * np.pi * mf(m) * h * t + rng.uniform() * 6)
    return lp(y, cut, 2) / len(ms) * env(n, att, 1e9, 1, rel)
def thud(level=1.0, d=2.0):
    n = int((d + 0.5) * SR); t = np.arange(n) / SR; f = 32 + 50 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.4)); y += 0.25 * lp(rng.normal(0, 1, n), 500) * np.exp(-t / 0.2)
    return level * y / np.abs(y).max()
def heart(level=1.0):   # lub-dub: two soft low thumps (fixed pitch body)
    def th(a, d):
        n = int(0.5 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 48 * t) * np.exp(-t / d) + 0.4 * lp(rng.normal(0, 1, n), 200) * np.exp(-t / 0.04); return a * y
    out = np.zeros(int(0.9 * SR)); put_l = lambda s, t0: out.__setitem__(slice(int(t0 * SR), int(t0 * SR) + len(s)), out[int(t0 * SR):int(t0 * SR) + len(s)] + s)
    put_l(th(1.0, 0.09), 0.0); put_l(th(0.65, 0.07), 0.28); return level * out / np.abs(out).max()
def crackle(dur, level=1.0, dens=60):   # glass cracking: dry random ticks, a few brighter snaps
    n = int(dur * SR); y = np.zeros(n)
    for _ in range(int(dur * dens)):
        i = rng.integers(0, max(1, n - 2000)); L = rng.integers(60, 600); a = rng.uniform(0.2, 1.0) * (3 if rng.uniform() < 0.06 else 1)
        y[i:i + L] += a * hp(rng.normal(0, 1, L), 2500) * np.exp(-np.arange(L) / (L * 0.25))
    return level * y / (np.abs(y).max() + 1e-9) * env(n, 0.05, 1e9, 1, 0.2)
def snap(level=1.0):   # one big crack: a sharp broadband snap + a short glassy ring
    n = int(1.2 * SR); t = np.arange(n) / SR; y = hp(rng.normal(0, 1, n), 1500) * np.exp(-t / 0.012) + 0.25 * np.sin(2 * np.pi * 3150 * t) * np.exp(-t / 0.25) + 0.15 * np.sin(2 * np.pi * 4870 * t) * np.exp(-t / 0.15)
    return level * y / np.abs(y).max()
def knock(level=1.0):   # a huge knock on thick glass: deep body thump + a heavy glass ring (fixed pitches)
    n = int(3.2 * SR); t = np.arange(n) / SR; f = 38 + 30 * np.exp(-t / 0.05)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) + 0.35 * lp(rng.normal(0, 1, n), 900) * np.exp(-t / 0.06)
    for k, a, d in [(311, 0.12, 1.6), (723, 0.07, 1.0), (1487, 0.04, 0.5)]: y += a * np.sin(2 * np.pi * k * t) * np.exp(-t / d)
    return level * y / np.abs(y).max()
def hum(dur, level=1.0):   # the glass hum: one steady chord of fixed partials (58 Hz family), volume swell only
    n = int(dur * SR); t = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(58, 1.0), (116, 0.5), (174, 0.3), (232, 0.15), (1392, 0.03)])
    return level * y / 2.0 * env(n, 1.2, 1e9, 1, 0.6)
def drone(ms, dur, level=1.0, att=1.5, rel=1.5):   # Old Gray: deep low pad, filtered noise breath
    n = int(dur * SR); y = padtone(ms, dur, att, rel, 220) + 0.15 * lp(rng.normal(0, 1, n), 90, 4) * env(n, att, 1e9, 1, rel); return level * y
def sizzle(dur, level=1.0):   # the tiny torch: a soft steady hiss
    n = int(dur * SR); return level * bp(rng.normal(0, 1, n), 2500, 7000) * 0.3 * env(n, 0.15, 1e9, 1, 0.3)

mel = np.zeros(N); pad = np.zeros(N); fx = np.zeros(N)
def chord(ms, t0, t1, att=1.5, rel=2.0, cut=800, level=1.0): put(pad, level * padtone(ms, max(0.2, t1 - t0) + rel, att, rel, cut), t0)
# ---------------------------------------------------------------- Clearwater's tune (E major, 4/4) - my own
BEAT = 60 / 104
TUNE = [(76, 1), (80, 0.5), (83, 0.5), (85, 1), (83, 1), (80, 1.5), (78, 0.5), (76, 2), (78, 1), (80, 0.5), (81, 0.5), (83, 1), (80, 1), (78, 3), (None, 1),
        (76, 1), (80, 0.5), (83, 0.5), (88, 1.5), (87, 0.5), (85, 1), (83, 1), (81, 1), (80, 1), (78, 1), (80, 1), (76, 3), (None, 1)]
BASS = [52, 52, 57, 57, 49, 49, 54, 59]
def tune(t0, t1, level=1.0, beat=BEAT, bass=True, start=0):
    t = t0; i = start; b = 0; nb = 0.0
    while t < t1 - 0.1:
        m, d = TUNE[i % len(TUNE)]
        if m: put(mel, glass(m, level * (0.9 + 0.1 * rng.uniform())), t)
        if bass and nb % 2 == 0: put(mel, pluck(BASS[b % len(BASS)] - 12, level * 0.55), t); b += 1
        t += d * beat; i += 1; nb += d
# a: the hook - the tune over the sunny town; "something huge": a deep swell under it; "stopped swimming": the tune stops dead, the drone
HUGE = W(r'huge', 2.0); YD = W(r'Yesterday', 4.0)
tune(0.05, YD - 0.1, 0.9); chord([52, 59, 64, 68], 0.0, YD - 0.3, 1.0, 0.6, 1000, 0.7)
put(pad, drone([28, 35], YD - HUGE + 1.0, 0.9, 0.8, 1.0), HUGE - 0.2)
put(fx, thud(0.6, 2.4), W(r'stopped', YD)); put(pad, drone([28, 35, 40], R['b_see'] - YD, 1.0, 0.4, 0.6), YD)
put(mel, glass(76, 0.35, 4), W(r'stopped', YD) + 0.4); put(mel, glass(75, 0.3, 4), W(r'stopped', YD) + 0.4)
# b + c: everyday Clearwater - the tune comes back, light; the torch hiss; "No bowling. No jumping.": single dry notes; the birthday: a tiny chime
tune(R['b_see'] + 0.05, R['c_bowl'] - 0.05, 0.75, start=0)
for ms, t0, t1 in [([52, 59, 64, 68], R['b_see'], R['b_skate']), ([57, 64, 69, 73], R['b_skate'], R['c_okafor']), ([49, 56, 61, 64], R['c_okafor'], R['c_important']), ([52, 59, 64, 68], R['c_important'], R['c_bowl'])]:
    chord(ms, t0 - 0.1, t1 + 0.1, 0.6, 0.6, 1000, 0.6)
put(fx, sizzle(R['c_important'] - R['c_okafor'] - 0.4, 0.5), R['c_okafor'] + 0.3)
put(mel, glass(71, 0.6, 1.2), W(r'bowling', R['c_bowl'])); put(mel, glass(70, 0.6, 1.2), W(r'jumping', R['c_jump']))
chord([52, 59], R['c_bowl'], R['c_birthday'], 0.1, 0.4, 600, 0.6)
for k, m in enumerate([88, 87, 85, 83, 80]): put(mel, glass(m, 0.35, 2.0), R['c_birthday'] + 0.15 + k * 0.2)
chord([57, 64, 69, 73], R['c_birthday'], R['d_noon'], 0.3, 0.8, 900, 0.6)
# d: every day at noon - the tune, slower, then it fades into Old Gray's drone; dark: only the drone; "everybody stops": a held breath; Lu: one high glass note
tune(R['d_noon'] + 0.05, R['d_dark'] - 0.1, 0.55, beat=60 / 84, bass=False)
put(pad, drone([28, 35, 40], R['d_hush'] + 1.6 - R['d_noon'], 1.1, 2.0, 1.4), R['d_noon'] + 0.6)
put(fx, thud(0.45, 2.0), W(r'dark', R['d_dark'])); chord([40, 47, 52, 55], R['d_dark'], R['d_lu'], 0.6, 0.8, 500, 0.7)
chord([40, 46], R['d_stops'], R['d_lu'] + 0.3, 0.1, 0.8, 300, 0.6)
put(mel, glass(88, 0.25, 6.0), R['d_lu'] + 0.3); put(mel, glass(83, 0.18, 6.0), W(r'Hush', R['d_hush']) - 0.1)
# e: Pip waves at night - the tune slow and tender, alone; "scariest thing": the tune stops; a low dark chord
tune(R['e_pip'] + 0.15, R['e_scary'] - 0.1, 0.5, beat=60 / 72, bass=False, start=0)
chord([52, 59, 64, 71], R['e_pip'], R['e_scary'], 1.2, 0.6, 800, 0.65); put(pad, drone([28, 35], R['f_noon'] - R['e_pip'], 0.6, 1.5, 0.8), R['e_pip'])
chord([40, 46, 52, 53], R['e_scary'], R['f_noon'] + 0.2, 0.5, 0.8, 500, 0.9); put(fx, thud(0.4, 2.0), W(r'scariest', R['e_scary']))
# f: yesterday at noon - the drone; "stayed dark": a dead stop; the hum; the cracks crackle; the parents: steady low pulses; "It's hungry": hush
put(pad, drone([28, 35, 40], R['f_hum'] - R['f_noon'] + 1.0, 1.1, 1.0, 1.0), R['f_noon']); put(fx, thud(0.5, 2.0), W(r'stayed', R['f_stayed']))
chord([40, 47], R['f_stopped'], R['f_hum'], 0.6, 0.8, 300, 0.7)
put(fx, hum(R['g_okafor'] - R['f_hum'], 0.6), R['f_hum'] + 0.1)
put(fx, crackle(R['f_parents'] - R['f_cracks'] + 0.5, 0.55, 45), R['f_cracks'] + 0.3)
for t0 in np.arange(R['f_parents'], R['f_hungry'], 60 / 120): put(fx, thud(0.22, 0.35), t0)
chord([40, 46, 51, 52], R['f_parents'], R['g_okafor'] + 0.2, 0.4, 0.8, 600, 0.8)
# g: Okafor - sparse low glass notes, a question
for k, m in enumerate([64, 67, 71, 70]): put(mel, glass(m, 0.4, 3.0), R['g_okafor'] + 0.3 + k * 0.7)
chord([40, 47, 52, 55], R['g_okafor'], R['h_pip'] + 0.2, 0.8, 0.6, 600, 0.75)
# h: Pip, the split, Old Gray rises - a quick pulse; the snap; a deep held chord swells (volume only); the scream: a cluster;
#    the mouth: silence + drone; pressed: a wide warm chord (it is protecting him); held: a tender glass line; the cracks stop: one note
for t0 in np.arange(R['h_pip'], R['h_split'], 60 / 150): put(fx, thud(0.25, 0.3), t0)
chord([40, 47, 52], R['h_pip'], R['h_split'], 0.3, 0.3, 600, 0.7); put(fx, crackle(R['h_split'] - R['h_crack'] + 1.2, 0.5, 70), R['h_crack'] + 0.2)
put(fx, snap(1.0), W(r'split', R['h_split']) - 0.05); put(fx, thud(0.9, 2.6), W(r'split', R['h_split']))
put(pad, drone([28, 35, 40, 43], R['h_scream'] - R['h_rose'] + 0.6, 1.4, 1.2, 0.5), R['h_rose'])
chord([40, 46, 51, 52, 58], R['h_scream'], R['h_mouth'], 0.05, 0.5, 1400, 1.0)
put(pad, drone([28, 35], R['h_pressed'] - R['h_mouth'] + 0.6, 1.0, 0.3, 0.6), R['h_mouth'])
chord([40, 47, 52, 56, 59, 64], R['h_pressed'], R['h_stopped'] + 0.3, 1.2, 1.0, 1200, 1.0)
for k, m in enumerate([76, 80, 83, 81, 80, 76]): put(mel, glass(m, 0.45, 3.0), R['h_held'] + 0.1 + k * 0.45)
put(mel, glass(88, 0.4, 5.0), W(r'stopped', R['h_stopped']))
# i: the heartbeat - lub-dub at the beats (places.ts beatAt peaks), over a low hold; the eye: a deep chord + a high glass shimmer
chord([40, 47, 52], R['i_ear'], R['i_eye'] + 0.2, 1.0, 0.8, 500, 0.6)
for k in range(12):
    tb = R['i_heart'] - 0.05 + (0.5 + k) / 0.85 - 0.12
    if tb < R['i_heart'] - 0.1 or tb > R['j_right']: continue
    put(fx, heart(0.95), tb)
put(pad, drone([28, 35, 40], R['j_right'] - R['i_eye'] + 0.5, 1.2, 0.8, 0.6), R['i_eye'])
for k, m in enumerate([88, 92, 95]): put(mel, glass(m, 0.25, 6.0), W(r'opened', R['i_eye']) + k * 0.12)
chord([40, 47, 52, 59], R['i_bigger'], R['j_right'] + 0.2, 0.4, 0.8, 900, 0.8)
# j: Okafor was right; I looked up - a held tense chord, notes added one by one (fixed pitches); "I looked up.": silence;
#    the sky: a high airy glass chord; the knocks: four huge knocks, music gone; the last knock rings out
chord([40, 47, 52, 55], R['j_right'], R['j_so'] + 0.2, 0.5, 0.6, 600, 0.75)
for k, ms in enumerate([[40, 47], [40, 47, 52], [40, 47, 52, 55], [40, 47, 52, 55, 59]]): chord(ms, R['j_so'] + k * 0.75, R['j_looked'] - 0.05, 0.6, 0.15, 700, 0.55)
LU = W(r'looked', R['j_looked']) + 0.4
# v3 ending (2026-12-13): the sky glass; "something up there was trying to get in": a growl + claws scraping the glass (dread drone);
# "We spent our whole lives staring at the sea...": the music turns warm (Old Gray was never the monster); "look up.": silence;
# "Knock... knock... CRASH!": two huge knocks, then the sky shatters: a snap, a boom, glass raining down, the growl right on top of us.
def growl(dur, level=1.0):   # a huge throat: low band noise with a rough (random, non-periodic) grain + a fixed 41 Hz body; volume swell only
    n = int(dur * SR); x = bp(rng.normal(0, 1, n), 55, 320); rough = lp(np.abs(rng.normal(0, 1, n)), 28); rough /= rough.max() + 1e-9
    t = np.arange(n) / SR; body = np.sin(2 * np.pi * 41 * t) * 0.6
    y = (x / (np.abs(x).max() + 1e-9) * (0.35 + 0.65 * rough) + body) * np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.8); return level * y
def scrape(dur, level=1.0, every=0.55):   # claws dragged over thick glass: fixed-band hiss strokes
    n = int(dur * SR); y = np.zeros(n)
    for t0 in np.arange(0, dur - 0.3, every):
        m = int(0.42 * SR); k = int(t0 * SR); st = bp(rng.normal(0, 1, m), 1800, 5200) * np.sin(np.pi * np.arange(m) / m) ** 2 * (0.7 + 0.3 * rng.random())
        y[k:k + m] += st[:max(0, min(m, n - k))]
    return level * y / (np.abs(y).max() + 1e-9)
def tinkle(level=1.0):   # one falling shard hitting the street: a tiny high glass ping
    return glass(int(rng.integers(90, 104)), level, 0.35 + 0.4 * rng.random())
chord([76, 83, 88, 92], R['j_sky'] - 0.05, R['j_knock'] + 0.3, 1.0, 1.0, 4000, 0.45)
for k, m in enumerate([88, 83, 92]): put(mel, glass(m, 0.3, 4.0), R['j_sky'] + 0.2 + k * 0.35)
put(pad, drone([28, 35], R['k_sea'] + 0.6 - R['j_sky'], 0.7, 1.0, 0.8), R['j_sky'])
put(fx, growl(R['k_sea'] + 0.6 - R['j_knock'], 0.55), R['j_knock'] + 0.1)
put(fx, scrape(R['k_sea'] - R['j_knock'] - 1.3, 0.32), R['j_knock'] + 1.3)   # v3b: the claws come out of the fog at +1.3 s
def wind(dur, level=1.0):   # the fog rolling in: low filtered air, volume swell only
    n = int(dur * SR); t = np.arange(n) / SR; x = bp(rng.normal(0, 1, n), 90, 900); x /= np.abs(x).max() + 1e-9
    return level * x * np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.5)
put(fx, wind(R['k_sea'] - R['j_sky'], 0.35), R['j_sky'] + 0.3)
chord([40, 46, 51], R['j_knock'], R['k_sea'] + 0.2, 0.6, 0.6, 400, 0.7)
# the turn: warm, slow, Old Gray's glass tune
chord([52, 59, 64, 68], R['k_sea'], R['k_never'], 1.2, 0.8, 900, 0.6)
chord([49, 56, 61, 64], R['k_gray'], R['k_never'] + 0.4, 0.8, 0.8, 900, 0.55)
chord([52, 59, 64, 68, 71], R['k_never'], R['k_tell'] + 0.2, 0.5, 0.8, 1100, 0.7)
for k, m in enumerate([76, 80, 83, 88]): put(mel, glass(m, 0.4, 3.0), W(r'never', R['k_never']) + k * 0.4)
put(pad, drone([28, 35, 40], R['k_look'] + 0.3 - R['k_sea'], 0.8, 1.5, 0.8), R['k_sea'])
for k, ms in enumerate([[40, 47], [40, 47, 52], [40, 47, 52, 55], [40, 47, 52, 55, 58]]): chord(ms, R['k_tell'] + k * 0.38, R['k_look'] + 0.05, 0.3, 0.12, 700, 0.6)
# knock, knock, CRASH
KN = [R['l_knock'] + 0.15, R['l_knock'] + 0.5, R['l_knock'] + 0.76]
for t0 in KN[:2]: put(fx, knock(1.05), t0)
B = KN[2]; put(fx, snap(1.3), B - 0.02); put(fx, knock(1.4), B); put(fx, thud(1.2, 3.5), B + 0.02)
put(fx, crackle(1.6, 0.9, 140), B)
for k in range(90):   # the glass rain: dense at first, thinning out
    put(fx, tinkle(0.12 + 0.18 * rng.random()), B + 0.25 + 4.6 * rng.random() ** 1.7)
put(fx, growl(END - B - 0.2, 0.9), B + 0.15)
chord([28, 34, 40, 46, 51], B, END - 0.2, 0.05, 2.5, 500, 0.85)
mix = 0.5 * mel + 0.38 * pad + 0.9 * fx
ir = rng.normal(0, 1, int(2.2 * SR)) * np.exp(-np.arange(int(2.2 * SR)) / SR / 0.6); ir = lp(ir, 3800); ir /= np.abs(ir).sum() ** 0.5 * 6
mix = hp(mix + 0.65 * fftconvolve(mix, ir)[:N], 26)
sil = int((LU - 0.35) * SR), int((R['j_sky'] - 0.05) * SR)   # "I looked up.": the music holds its breath
mix[sil[0]:sil[1]] *= np.linspace(1, 0.15, sil[1] - sil[0])
LK = W(r'look', R['k_look']); s2 = int((LK - 0.15) * SR), int((KN[0] - 0.03) * SR)   # "look up.": the music stops
mix[s2[0]:s2[1]] *= np.linspace(0.6, 0.05, s2[1] - s2[0])
vsr, v = wavfile.read(f'{PUB}/voice_v2.wav'); v = v.astype(float) / 32768.0; v = v if v.ndim == 1 else v.mean(1)
v = np.pad(v, (0, max(0, N - len(v))))[:N]; e = lp(np.abs(v), 6); g = np.ones(N); thr = 0.02; a1 = np.exp(-1 / (0.3 * SR)); a2 = np.exp(-1 / (2.0 * SR)); s = 0.0
for i in range(0, N, 48):
    tgt = 1.0 if e[i] > thr else 0.0; s = a1 * s + (1 - a1) * tgt if tgt > s else a2 * s + (1 - a2) * tgt; g[i:i + 48] = s
duck = 10 ** (-4 * g / 20)
free = mix / (np.abs(mix).max() + 1e-9) * 0.5
wavfile.write(f'{PUB}/bed_v1_free.wav', SR, (np.stack([free, free], 1) * 32767).astype(np.int16))
bed = free * duck; wavfile.write(f'{PUB}/bed_v1.wav', SR, (np.stack([bed, bed], 1) * 32767).astype(np.int16))
vo = v / (np.abs(v).max() + 1e-9) * 0.89; m2 = vo + 0.42 * bed; m2 /= max(1.0, np.abs(m2).max() / 0.97)
os.makedirs(f'{ROOT}/code/out/glass_audio', exist_ok=True); wavfile.write(f'{ROOT}/code/out/glass_audio/mix_v1.wav', SR, (np.stack([m2, m2], 1) * 32767).astype(np.int16))
print('bed', round(DUR, 2), 'peak bed', round(float(np.abs(bed).max()), 3), 'mix peak', round(float(np.abs(m2).max()), 3))
