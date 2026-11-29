"""The score + sound effects of "I Can See Everyone's Last Words", synthesised with numpy (no samples, no borrowed
melodies). The dreamy, reverb-drenched guitar of the mirror film's third score carries it: a curious, floating opening
(the words drifting over everyone, a music-box sparkle on top), warm for Mom's goodnight, then the pulse tightens
(a ticking clock, a low heartbeat) when her words turn red, a driving chase for the night, silence and a ringing tone
after the truck, then a slow, very sad lament (a lone cello, piano, soft strings, the guitar) through the reveal, and
the guitar alone, sad but brave, for the ending. Key: D major / B minor, turning to B minor for the sad end.

    python vo/make_score_words.py      (writes vo/w1/music.wav and vo/w1/sfx.wav)
"""
import sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_bed import NOTE, SR, W, add, env_exp, highpass, lowpass, pad, words  # noqa: E402
from make_score_monster import OO, AH, musicbox, piano, sparkle  # noqa: E402
import make_score_sword as S_  # noqa: E402
import make_score_mask2 as M2  # noqa: E402
import make_score_hero as H  # noqa: E402
import make_score_hero2 as H2  # noqa: E402
import make_score_hero3 as H3  # noqa: E402
import make_score_text as T  # noqa: E402
import make_score_comet as CM  # noqa: E402
import make_score_mirror as MR  # noqa: E402
import make_score_mirror4 as G  # noqa: E402

rng = np.random.default_rng(2626)
noise = lambda n: rng.standard_normal(n)
hash_ = S_.hash_

# chords: (bass root, guitar voicing)
Dmaj7 = (38, [54, 57, 61, 62])
Bm7 = (47, [54, 57, 59, 62])
Gmaj7 = (43, [55, 59, 62, 66])
A6 = (45, [54, 57, 61, 64])
Em7 = (40, [55, 59, 62, 64])
Fs7 = (42, [54, 58, 61, 64])
Bm = (47, [54, 59, 62, 66])
Gm6 = (43, [55, 58, 62, 64])
DREAM = [Dmaj7, Bm7, Gmaj7, A6]
SAD = [Bm, Gmaj7, Dmaj7, Fs7]
LEAD_A = [[(0, 78, 1.5), (1.5, 76, 0.5), (2, 74, 2)], [(0, 73, 2), (2, 69, 2)], [(0, 74, 1.5), (1.5, 73, 0.5), (2, 71, 1), (3, 69, 1)], [(0, 66, 3), (3, 69, 1)]]
LEAD_B = [[(0, 78, 2), (2, 76, 1), (3, 74, 1)], [(0, 74, 1.5), (1.5, 71, 0.5), (2, 74, 2)], [(0, 73, 1), (1, 74, 1), (2, 76, 2)], [(0, 73, 3), (3, 70, 1)]]
cello = lambda f, d: H3.bowed(f, d * 0.95, 0.2, 1.2)
violin = lambda f, d: H3.bowed(f, d * 0.95, 0.25, 0.8)


def arps(gtr, t0, t1, prog, bpm, step_beats=0.5, gain=1.0, oct_=12, bright=1.0):
    beat = 60 / bpm
    bar = 4 * beat
    t, i = t0, 0
    pat = [0, 1, 2, 3, 2, 1, 2, 3] if step_beats == 0.5 else [0, 2, 3, 1]
    while t < t1 - 0.2:
        root, ch = prog[i % len(prog)]
        for k, p in enumerate(pat):
            tk = t + k * step_beats * beat
            if tk < t1 - 0.12:
                add(gtr, G.eguitar(NOTE(ch[p] + oct_), 3.2, 0.9 * bright + 0.2 * (k % 2 == 0)), tk, (0.55 if k % 4 == 0 else 0.4) * gain)
        t += bar
        i += 1


def lead_line(bus, t0, t1, prog_len, lines, bpm, inst=G.lead, gain=0.5, shift=0):
    beat = 60 / bpm
    bar = 4 * beat
    t, i = t0, 0
    while t < t1 - 0.2:
        for b, m, ln in lines[i % len(lines)]:
            if t + b * beat < t1 - 0.15:
                add(bus, inst(NOTE(m + shift), ln * beat), t + b * beat, gain, pan=0.12)
        t += bar
        i += 1


def bass_line(bas, t0, t1, prog, bpm, gain=0.75):
    beat = 60 / bpm
    bar = 4 * beat
    t, i = t0, 0
    while t < t1 - 0.2:
        root, _ = prog[i % len(prog)]
        add(bas, G.bass(NOTE(root - 12), min(bar, t1 - t)), t, gain)
        t += bar
        i += 1


def pads(pd, t0, t1, prog, bpm, gain=0.35):
    beat = 60 / bpm
    bar = 4 * beat
    t, i = t0, 0
    while t < t1 - 0.2:
        _, ch = prog[i % len(prog)]
        add(pd, pad([NOTE(n) for n in ch], min(bar, t1 - t) + 1.2), t, gain)
        t += bar
        i += 1


def drums(drm, t0, t1, bpm, gain=1.0, half=True, hats=True, drive=0.0):
    beat = 60 / bpm
    bar = 4 * beat
    t = t0
    while t < t1 - 0.2:
        add(drm, G.kick(), t, 0.8 * gain)
        if t + 2.5 * beat < t1:
            add(drm, G.kick(), t + 2.5 * beat, 0.45 * gain)
        if half:
            if t + 2 * beat < t1:
                add(drm, G.brush_snare(), t + 2 * beat, 0.7 * gain)
        else:
            for k in (1, 3):
                if t + k * beat < t1:
                    add(drm, G.brush_snare(), t + k * beat, 0.75 * gain)
        if hats:
            for k in range(8 if drive < 0.5 else 16):
                tk = t + k * beat / (2 if drive < 0.5 else 4)
                if tk < t1:
                    add(drm, G.hat(), tk, (0.55 if k % 2 == 0 else 0.3) * gain, pan=0.25)
        if drive > 0.5:
            for k in range(8):
                tk = t + k * beat / 2
                if tk < t1:
                    add(drm, S_.taiko(0.35, 60), tk, 0.35 * gain * drive)
        t += bar


def music(S, total):
    L = int((total + 6) * SR)
    gtr, lead_b, bas, drm, pd, orch = (np.zeros((L, 2)) for _ in range(6))
    B1, B2, B3 = 70, 92, 58
    # --- A, B: the words over everyone: dreamy, curious, floating (guitar, a music box sparkle)
    arps(gtr, S["A01"], S["C01"], DREAM, B1)
    pads(pd, S["A01"], S["C01"], DREAM, B1, 0.3)
    beat = 60 / B1
    for k in range(int((S["C01"] - S["A01"]) / (beat * 2))):
        tk = S["A01"] + 0.3 + k * beat * 2
        add(orch, musicbox(NOTE([86, 85, 81, 83, 78, 81][k % 6]), 1.6), tk, 0.13, pan=0.35)
    bass_line(bas, S["B01"], S["C01"], DREAM, B1)
    # --- C, D, E: Leo, Rex, Mister Pak, Grandma: light drums, the lead
    arps(gtr, S["C01"], S["F01"], DREAM, B1)
    pads(pd, S["C01"], S["F01"], DREAM, B1, 0.3)
    bass_line(bas, S["C01"], S["F01"], DREAM, B1)
    drums(drm, S["C01"], S["E01"], B1, 0.8)
    lead_line(lead_b, S["C01"], S["E01"], 4, LEAD_A, B1)
    # --- F: Mom's goodnight: warm, the drums out, piano and the guitar
    arps(gtr, S["F01"], S["G01"], [Gmaj7, Dmaj7, Em7, A6], B1, 1.0, 0.9)
    pads(pd, S["F01"], S["G01"], [Gmaj7, Dmaj7, Em7, A6], B1, 0.4)
    for k, m in enumerate((74, 78, 81, 78, 76, 74)):
        add(orch, piano(NOTE(m), 2.0, 0.5), S["F01"] + 0.4 + k * beat, 0.25, pan=0.1)
    # --- G: the morning, the red words: everything drops to a ticking clock and a low drone
    add(orch, G.reverse_swell([NOTE(n + 12) for n in Bm[1]]), S["G01"] - 2.2, 0.35)
    for k in range(int((S["H01"] - S["G01"]) / 0.43)):
        add(orch, MR.tick(), S["G01"] + k * 0.43, 0.32, pan=0.3)
    add(orch, M2.drone(NOTE(35), S["H01"] - S["G01"] + 0.5, 1.2), S["G01"], 0.6)
    add(orch, S_.heartbeat(), S["G03"] + 0.1, 0.6)
    add(orch, S_.heartbeat(), S["G04"] + 0.05, 0.7)
    # --- H, J, K: following her all day, the hood: a pulsing tense groove (minor), heartbeat kicks
    beat2 = 60 / 84
    arps(gtr, S["H01"], S["L01"], [Bm, Gm6, Em7, Fs7], 84, 0.5, 0.75)
    bass_line(bas, S["H01"], S["L01"], [Bm, Gm6, Em7, Fs7], 84, 0.8)
    pads(pd, S["H01"], S["L01"], [Bm, Gm6, Em7, Fs7], 84, 0.35)
    t = S["H01"]
    while t < S["L01"] - 0.3:
        add(drm, S_.heartbeat(), t, 0.55)
        t += beat2 * 2
    for k in range(int((S["L01"] - S["J01"]) / (beat2 / 2))):
        add(drm, G.hat(), S["J01"] + k * beat2 / 2, 0.4, pan=-0.2)
    add(orch, M2.tremolo([NOTE(n) for n in (59, 62, 66)], S["L01"] - S["J01"], 10), S["J01"], 0.18)
    add(orch, M2.riser(1.4), S["J02"] - 1.2, 0.18)
    # --- L: the empty street at night: thin, a lone guitar and the clock; footsteps carry it (sfx)
    arps(gtr, S["L01"], S["M01"], [Bm, Gm6], 64, 1.0, 0.6)
    add(orch, M2.drone(NOTE(35), S["M01"] - S["L01"] + 0.5, 1.25), S["L01"], 0.55)
    # --- M, N: he runs at them: a driving chase (taiko, fast hats, strings), the push
    drums(drm, S["M01"], S["N05"], B2, 1.0, half=False, hats=True, drive=1.0)
    bass_line(bas, S["M01"], S["N05"], [Bm, Gm6, Em7, Fs7], B2, 0.9)
    t = S["M01"]
    while t < S["N05"] - 0.1:
        for k in range(8):
            tk = t + k * (60 / B2) / 2
            if tk < S["N05"]:
                add(orch, S_.string_stab([NOTE(n) for n in (59, 62, 66)], 0.18), tk, 0.22, pan=0.2 * ((k % 2) * 2 - 1))
        t += 4 * 60 / B2
    add(orch, S_.choir([NOTE(n) for n in (59, 62, 66)], S["N05"] - S["M04"], AH), S["M04"], 0.5)
    # --- after the truck: silence, then a high ringing tone fading under the first sad chord
    ring_t = S["N05"] + 0.62
    n = int(4.5 * SR)
    tt = np.arange(n) / SR
    add(orch, np.sin(2 * np.pi * 3100 * tt) * np.exp(-tt * 0.9) * 0.18, ring_t + 0.05, 0.5)
    # --- P, Q, R: the lament: very sad (cello, piano, strings, the guitar slow)
    arps(gtr, S["P01"], S["S01"], SAD, B3, 1.0, 0.7)
    pads(pd, S["P01"], S["S01"], SAD, B3, 0.4)
    bass_line(bas, S["Q01"], S["S01"], SAD, B3, 0.6)
    t, i = S["P01"], 0
    LAM = [[(0, 78, 1.0), (1, 76, 0.5), (1.5, 74, 0.5), (2, 73, 1.0), (3, 71, 1.0)], [(0, 74, 1.0), (1, 73, 0.5), (1.5, 71, 0.5), (2, 70, 1.0), (3, 71, 1.0)]]
    while t < S["S01"] - 0.3:
        _, ch = SAD[i % 4]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * 60 / B3 + 0.8), t, 0.5)
        if t >= S["Q01"]:
            for b, m, ln in LAM[i % 2]:
                if t + b * 60 / B3 < S["S01"] - 0.2:
                    add(lead_b, cello(NOTE(m - 12), ln * 60 / B3), t + b * 60 / B3, 0.42, pan=-0.1)
        t += 4 * 60 / B3
        i += 1
    lead_line(lead_b, S["R01"], S["S01"], 4, LEAD_B, B3, gain=0.42)
    add(orch, S_.choir([NOTE(n) for n in (62, 66, 71)], S["S01"] - S["R02"], OO), S["R02"], 0.4)
    # the light: a warm shimmer
    add(orch, CM.shimmer(2.2), S["R04"], 0.35)
    # --- S: the mirror: the music thins to the music box (the opening's sparkle, now sad)
    arps(gtr, S["S01"], S["T01"], [Bm, Gmaj7], 54, 1.0, 0.55)
    for k, m in enumerate((78, 74, 73, 71, 69, 71, 66)):
        add(orch, musicbox(NOTE(m + 12), 2.2), S["S02"] + 0.2 + k * 0.9, 0.2, pan=0.25)
    add(orch, G.reverse_swell([NOTE(n + 12) for n in Bm[1]]), S["S04"] - 2.2, 0.3)
    # --- T: who I'm going to save: the guitar, the lead, the strings; brave; ends on the guitar alone
    END = [Gmaj7, Dmaj7, Bm7, A6]
    arps(gtr, S["T01"], total - 3.8, END, B3, 0.5, 0.8)
    pads(pd, S["T01"], total - 3.8, END, B3, 0.4)
    bass_line(bas, S["T01"], total - 3.8, END, B3, 0.6)
    lead_line(lead_b, S["T01"], total - 3.8, 4, LEAD_A, B3, inst=violin, gain=0.32, shift=-12)
    end = total - 3.8
    for k, nn in enumerate(Dmaj7[1] + [69]):
        add(gtr, G.eguitar(NOTE(nn + 12), 5.0, 0.8), end + k * 0.09, 0.45)
    add(lead_b, G.lead(NOTE(78), 3.0), end + 0.6, 0.4)
    # --- the sound
    g = H2.reverb(G.chorus(gtr.mean(1)), 4.5, 0.8)
    ld = H2.reverb(G.chorus(lead_b.mean(1), 0.002, 0.009, 0.5), 3.6, 0.6)
    p = H2.reverb(np.stack([lowpass(pd.mean(1), 1800)] * 2, 1), 3.0, 0.5)
    d = H2.reverb(drm, 1.0, 0.25)
    b = np.stack([lowpass(bas.mean(1), 600)] * 2, 1)
    o = H2.reverb(orch, 2.6, 0.4)
    buf = (g * 0.85 + ld * 0.7 + p * 0.35 + d * 0.55 + b * 0.55 + o * 0.8)[: int(total * SR)]
    m = buf.mean(1)
    win = int(2.0 * SR)
    rms = np.sqrt(np.convolve(m ** 2, np.ones(win) / win, mode="same") + 1e-10)
    target = np.median(rms[rms > 1e-4])
    gg = np.clip((target / rms) ** 0.4, 0.7, 1.6)
    gg = np.convolve(gg, np.ones(win // 2) / (win // 2), mode="same")
    buf *= gg[:, None]
    n = len(buf)
    fade = np.minimum(1, np.arange(n) / (0.4 * SR)) * np.minimum(1, (n - np.arange(n)) / (2.5 * SR))
    gate = np.ones(n)
    # the music cuts out at the truck: silence, the ring, then the lament fades in
    q = int(ring_t * SR)
    q2 = int(S["P01"] * SR)
    gate[q - int(0.05 * SR): q] = np.linspace(1, 0.0, int(0.05 * SR))
    gate[q: q2] = 0.0
    gate[q2: q2 + int(1.5 * SR)] = np.linspace(0.0, 1.0, int(1.5 * SR))
    out = buf * (fade * gate)[:, None]
    # the ring tone survives the gate (added after)
    ring = np.zeros((n, 2))
    add(ring, np.sin(2 * np.pi * 3100 * tt) * np.exp(-tt * 0.9) * 0.05 + lowpass(noise(len(tt)), 200) * np.exp(-tt * 1.2) * 0.04, ring_t + 0.05, 1.0)
    return out + ring


# ------------------------------------------------------------------ sound effects
def engine(dur, f0=38, rise=0.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = f0 * (1 + rise * tt / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * 0.5 + np.sin(2 * ph) * 0.3 + lowpass(noise(n), 300) * 0.5
    return y * np.minimum(1, tt / 0.3) * np.minimum(1, (dur - tt) / 0.2)


def hiss(dur=0.7):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return highpass(noise(n), 2500) * np.exp(-tt * 3) * 0.4


def crowd(dur):
    """a distant crowd: band-limited noise breathing slowly (no synthesized voices)"""
    n = int(dur * SR)
    tt = np.arange(n) / SR
    x = lowpass(highpass(noise(n), 280), 1700)
    am = 0.7 + 0.18 * np.sin(2 * np.pi * 0.31 * tt + 1.0) + 0.12 * np.sin(2 * np.pi * 0.73 * tt)
    return x * am * 0.55 * np.minimum(1, tt / 0.5) * np.minimum(1, (dur - tt) / 0.5)


def whoom(dur=1.1):
    """a deep soft swell (the words turning red)"""
    n = int(dur * SR)
    tt = np.arange(n) / SR
    env = np.sin(np.pi * tt / dur) ** 2
    return (np.sin(2 * np.pi * (55 + 25 * tt / dur) * tt) * 0.6 + lowpass(noise(n), 400) * 0.4) * env


def run_steps(t0, t1, buf, rate=0.3, k=0.5, pan=0.0):
    t = t0
    while t < t1:
        add(buf, S_.step(), t, k, pan=pan)
        t += rate


def sfx(ws, S, total):
    buf = np.zeros((int((total + 4) * SR), 2))
    # A-E: a lively town: birds, a soft crowd, footsteps; the school yard (kids); the bakery bell
    add(buf, crowd(S["C01"] - S["A01"]), S["A01"], 0.18)
    for k in range(10):
        add(buf, S_.bird(2600 + 500 * hash_(k)), S["A01"] + 0.6 + k * 1.7, 0.08, pan=0.5 * (hash_(k * 3) - 0.5))
    run_steps(S["A04"], S["B01"], buf, 0.42, 0.12)
    add(buf, crowd(S["D01"] - S["C01"]), S["C01"], 0.22)
    run_steps(S["C01"] - 0.1, S["C01"] + 1.3, buf, 0.22, 0.25, pan=0.3)
    add(buf, M2.bell(1.0), S["D01"] + 0.3, 0.3)
    add(buf, crowd(S["F01"] - S["D01"]), S["D01"], 0.14)
    run_steps(S["D03"] - 0.2, S["D03"] + 1.3, buf, 0.42, 0.12)
    # F: a quiet room at night: a clock, a blanket rustle
    add(buf, S_.cloth(0.8), S["F01"] + 0.3, 0.3)
    # G: morning: a mug on the counter, birds outside, the red words appear (a deep whoom)
    add(buf, MR.clink(2200), S["G01"] + 0.5, 0.35)
    add(buf, S_.bird(3000), S["G01"] + 0.2, 0.06, pan=0.5)
    add(buf, whoom(1.1), S["G03"] + 0.25, 0.5)
    add(buf, S_.whoosh(1.0, 300, False), S["G04"], 0.25)
    # H: the school gate (kids), the street, the market (crowd), the bus (engine, air brakes, doors), the shop
    add(buf, crowd(S["H02"] - S["H01"]), S["H01"], 0.25)
    run_steps(S["H02"], S["H03"], buf, 0.4, 0.14)
    add(buf, crowd(S["H04"] - S["H03"]), S["H03"], 0.3)
    add(buf, engine(S["H05"] - S["H04"] + 0.3, 42, -0.3), S["H04"], 0.25)
    add(buf, hiss(0.8), S["H04"] + 1.0, 0.3)
    add(buf, M2.bell(0.7), S["H05"] + 0.2, 0.2)
    # J: the hood: each time, a low thud
    for k in ("J01", "J02", "J03", "J04"):
        add(buf, S_.taiko(0.9, 44, 1.0), S[k] + 0.25, 0.25)
    add(buf, crowd(S["J02"] - S["J01"]), S["J01"], 0.22)
    add(buf, engine(S["J04"] - S["J03"], 40), S["J03"], 0.12)
    add(buf, S_.bird(2400), S["K03"] + 0.4, 0.08, pan=-0.4)
    # L: night: crickets-like hiss, their footsteps, then other footsteps
    add(buf, S_.wind(S["M01"] - S["L01"] + 1), S["L01"], 0.16)
    run_steps(S["L01"], S["L04"], buf, 0.55, 0.16, pan=-0.1)
    run_steps(S["L04"], S["M01"], buf, 0.55, 0.22, pan=0.2)
    # M: running steps closing in, Mom's scream is in the narration; whooshes on the cuts
    run_steps(S["M02"], S["N02"], buf, 0.26, 0.3, pan=0.3)
    add(buf, S_.whoosh(0.6), S["M03"] - 0.25, 0.25)
    add(buf, S_.whoosh(0.6), S["M06"] - 0.25, 0.25)
    # N: the push (cloth, bodies on the pavement), the truck (engine roaring up), the hit (a boom), the flash
    add(buf, S_.cloth(0.5), S["N02"] + 0.2, 0.5)
    add(buf, S_.taiko(0.5, 70, 1.0), S["N03"] + 0.05, 0.5)
    add(buf, engine(S["N05"] + 0.7 - S["N04"] + 0.6, 34, 1.4), S["N04"] - 0.6, 0.7)
    S_.boom(S["N05"] + 0.62, buf, 0.8)
    add(buf, S_.whoosh(1.0, 900, False), S["N05"] + 0.5, 0.5)
    # P: the red words break (glass-like sparks), back to gold (a warm sparkle)
    add(buf, MR.glass_crack(), S["P02"] + 1.9, 0.35)
    add(buf, sparkle(84), S["P02b"] + 0.3, 0.35)
    add(buf, sparkle(91), S["P03"] + 0.2, 0.25)
    # Q: running to him, kneeling, the hood falling back (cloth)
    run_steps(S["Q01"], S["Q01"] + 1.0, buf, 0.24, 0.3)
    add(buf, S_.cloth(0.6), S["Q02"] + 0.5, 0.4)
    add(buf, sparkle(80), S["Q05"] + 0.3, 0.15)
    # R: his words appear (a soft chime), he turns to light (a rising shimmer)
    add(buf, MR.tinkle(3200), S["R02"] + 0.3, 0.3)
    add(buf, S_.glow_hum(S["S01"] - S["R04"], 220) * 0.5, S["R04"], 0.3)
    add(buf, sparkle(95), S["R05"] + 0.1, 0.3)
    # S: the bedroom: soft steps, the mirror (a glassy chime as his words appear)
    run_steps(S["S01"], S["S01"] + 1.4, buf, 0.5, 0.12)
    add(buf, MR.tinkle(4000), S["S03"] + 0.8, 0.3)
    add(buf, sparkle(88), S["S04"] + 0.1, 0.25)
    # T: a door creak; the night outside
    add(buf, T.creak(1.0), S["T02"] + 0.1, 0.25)
    add(buf, S_.wind(total - S["T03"]), S["T03"], 0.15)
    return buf[: int(total * SR)]


# ------------------------------------------------------------------ ambience: a continuous bed under the effects, per place
def crickets(dur):
    out = np.zeros(int(dur * SR))
    t, k = 0.0, 0
    while t < dur - 0.2:
        f = 4200 + 500 * hash_(k * 1.7)
        for j in range(3):
            n = int(0.028 * SR)
            tt = np.arange(n) / SR
            i = int((t + j * 0.045) * SR)
            out[i: i + n] += np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / tt[-1]) * (0.5 + 0.5 * hash_(k))
        t += 0.35 + 0.5 * hash_(k * 3.3)
        k += 1
    return out * 0.5


def room(dur):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return lowpass(noise(n), 250) * 0.5 + np.sin(2 * np.pi * 58 * tt) * 0.08


def bed(buf, t0, t1, kind):
    d = t1 - t0
    if d <= 0.1:
        return
    n = int(d * SR)
    fade = np.minimum(1, np.arange(n) / (0.4 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.4 * SR))
    def put(x, g, pan=0.0):
        add(buf, x[:n] * fade[: len(x[:n])], t0, g, pan=pan)
    if kind in ("day", "dusk", "school", "market"):
        put(S_.wind(d), 0.14 if kind != "dusk" else 0.2)
        k = 0
        tt = t0 + 0.3
        while tt < t1 - 0.3:
            add(buf, S_.bird(2400 + 900 * hash_(k * 2.3)), tt, 0.09 if kind != "dusk" else 0.05, pan=0.6 * (hash_(k) - 0.5))
            tt += (0.9 if kind != "dusk" else 1.8) + 0.8 * hash_(k * 5.1)
            k += 1
        put(crowd(d), {"day": 0.16, "dusk": 0.08, "school": 0.26, "market": 0.32}[kind])
    elif kind == "home":
        put(room(d), 0.08)
        k, tt = 0, t0 + 0.5
        while tt < t1 - 0.3:
            add(buf, S_.bird(3000 + 600 * hash_(k)), tt, 0.04, pan=0.5)
            tt += 1.4 + hash_(k * 3)
            k += 1
    elif kind == "bedroom":
        put(room(d), 0.07)
        put(crickets(d), 0.05, pan=-0.3)
        tt = t0 + 0.2
        while tt < t1 - 0.1:
            add(buf, MR.tick(), tt, 0.16, pan=0.3)
            tt += 1.0
    elif kind == "night":
        put(crickets(d), 0.12, pan=0.2)
        put(crickets(d * 1.0 + 0.3)[: n], 0.08, pan=-0.4)
        put(S_.wind(d), 0.2)


def ambience(S, total):
    buf = np.zeros((int((total + 4) * SR), 2))
    plan = [("A01", "C01", "day"), ("C01", "D01", "school"), ("D01", "F01", "day"), ("F01", "G01", "bedroom"), ("G01", "H01", "home"),
            ("H01", "H03", "school"), ("H03", "H04", "market"), ("H04", "H05", "day"), ("H05", "J01", "dusk"), ("J01", "J02", "market"),
            ("J02", "J04", "day"), ("J04", "L01", "dusk"), ("L01", "S01", "night"), ("S01", "T03", "bedroom"), ("T03", None, "night")]
    for a, b, kind in plan:
        bed(buf, max(0.0, S[a] - 0.3), (S[b] + 0.3) if b else total, kind)
    return buf[: int(total * SR)]


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    ws = words(root / "vo/w1/timings.json")
    S, total = H.shots(root / "src/planW.gen.ts")
    T.write(root / "vo/w1/music.wav", music(S, total), 0.85)
    T.write(root / "vo/w1/sfx.wav", sfx(ws, S, total) + ambience(S, total) * 0.6, 0.85)
    print(f"wrote vo/w1/music.wav + sfx.wav ({total:.2f} s)")
