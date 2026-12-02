"""The score + sound effects of "The Running Town", synthesised with numpy (no samples, no borrowed melodies, no
synthesized voices: no choir, no crowd babble, no glitch). A bouncy running theme in C major (plucked guitar, bass,
drums, hats) for the town that never stops; a soft music box at breakfast; a clock ticking through the five seconds of
the shoelace and a pop when Leo stands up fifteen; a mysterious harp-and-drone waltz at the golden mansion; a pulsing
night suspense for the basement and the hourglass; a creepy music box for the mayor's smile; a driving chase when the
whole town runs; the shattering; a triumphant sunrise; the running theme again to the end.
The effects: our own breathy "hus, hus, hus" panting (shaped breath noise, not a voice), running footsteps, shimmering
gold whooshes when someone loses or gets back years, stroller wheels, walker clacks, treadmill hums, knocks, sand
pouring, glass, the shatter, fireworks; over a continuous bed of ambience (suburb birds, kitchen, night crickets, the
basement hum, morning birds).

    python vo/make_score_run.py [--sfx-only]      (writes vo/r1/music.wav, vo/r1/sfx.wav, vo/r1/sfx_nobreath.wav)
"""
import sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_bed import NOTE, SR, add, env_exp, highpass, lowpass, words  # noqa: E402
from make_score_monster import musicbox, piano, sparkle  # noqa: E402
import make_score_sword as S_  # noqa: E402
import make_score_mask2 as M2  # noqa: E402
import make_score_hero as H  # noqa: E402
import make_score_hero2 as H2  # noqa: E402
import make_score_hero3 as H3  # noqa: E402
import make_score_text as T  # noqa: E402
import make_score_mirror as MR  # noqa: E402
import make_score_mirror4 as G  # noqa: E402
import make_score_words as WD  # noqa: E402

rng = np.random.default_rng(4242)
noise = lambda n: rng.standard_normal(n)
hash_ = S_.hash_

C = (48, [55, 60, 64, 67])
Am = (45, [57, 60, 64, 69])
F = (41, [57, 60, 65, 69])
Gm7 = (43, [55, 59, 62, 67])
G7 = (43, [55, 59, 62, 65])
Em = (40, [55, 59, 64, 67])
Dm = (38, [57, 62, 65, 69])
E7 = (40, [56, 59, 62, 64])
Bb = (46, [58, 62, 65, 70])
violin = lambda f, d: H3.bowed(f, d * 0.95, 0.22, 0.85)
RUN_THEME = [[(0, 72, 0.5), (0.5, 74, 0.5), (1, 76, 1.0), (2, 79, 0.5), (2.5, 76, 0.5), (3, 74, 1.0)],
             [(0, 76, 0.5), (0.5, 74, 0.5), (1, 72, 1.0), (2, 74, 0.5), (2.5, 72, 0.5), (3, 67, 1.0)]]
MYSTERY = [[(0, 76, 1.5), (1.5, 77, 0.5), (2, 76, 1.0), (3, 72, 1.0)], [(0, 71, 1.5), (1.5, 72, 0.5), (2, 71, 1.0), (3, 68, 1.0)]]
HOPE = [[(0, 67, 1.0), (1, 72, 1.0), (2, 76, 1.0), (3, 79, 1.0)], [(0, 79, 1.5), (1.5, 77, 0.5), (2, 76, 2.0)]]


def bars(t0, t1, bpm):
    beat = 60 / bpm
    t, i = t0, 0
    while t < t1 - 0.2:
        yield t, i, beat
        t += 4 * beat
        i += 1


def theme(lead, t0, t1, bpm, lines, inst=G.lead, gain=0.4, shift=0):
    for t, i, beat in bars(t0, t1, bpm):
        for b, m, ln in lines[i % len(lines)]:
            if t + b * beat < t1 - 0.15:
                add(lead, inst(NOTE(m + shift), ln * beat), t + b * beat, gain, pan=0.1)


def music(S, total):
    L = int((total + 6) * SR)
    gtr, lead, bas, drm, pd, orch = (np.zeros((L, 2)) for _ in range(6))
    # --- A, B: the running town: bouncy C major, 128 bpm (a hit on the first frame)
    B1 = 128
    add(drm, S_.taiko(0.9, 44, 1.0), 0.02, 0.8)
    add(orch, G.reverse_swell([NOTE(n + 12) for n in C[1]], 1.2), S["A02"] - 0.6, 0.3)
    WD.arps(gtr, S["A01"], S["C01"], [C, Am, F, G7], B1, 0.5, 0.85)
    WD.bass_line(bas, S["A01"], S["C01"], [C, Am, F, G7], B1, 0.75)
    WD.drums(drm, S["A03"], S["C01"], B1, 0.9, half=False, hats=True)
    theme(lead, S["B01"], S["C01"], B1, RUN_THEME, gain=0.36)
    # --- C: breakfast / asleep on the treadmill: a light music box and piano
    B2 = 104
    for t, i, beat in bars(S["C01"], S["D01"], B2):
        root, ch = [F, C, Dm, G7][i % 4]
        for k in range(4):
            if t + k * beat < S["D01"] - 0.1:
                add(orch, musicbox(NOTE(ch[k % 4] + 12), 1.4), t + k * beat, 0.2, pan=0.2 * (k % 2 * 2 - 1))
        add(orch, piano(NOTE(root), 2.6, 0.5), t, 0.28)
    # --- D: the laziest kid: a lazy swung bass and plucks
    B3 = 100
    for t, i, beat in bars(S["D01"], S["E01"], B3):
        root, ch = [C, Am, Dm, G7][i % 4]
        add(bas, G.bass(NOTE(root - 12), 2 * beat), t, 0.6)
        add(bas, G.bass(NOTE(root - 5), 2 * beat), t + 2 * beat, 0.5)
        for k in (1, 3):
            if t + k * beat < S["E01"]:
                add(gtr, MR.pluck(NOTE(ch[2]), 0.3), t + k * beat, 0.35)
        add(drm, G.brush_snare(), t + 2 * beat, 0.4)
    # --- E: one shoe, five seconds: a clock ticks, a riser, a POP when he stands up fifteen
    for t, i, beat in bars(S["E01"], S["E02"], 100):
        add(orch, piano(NOTE(60), 1.0, 0.5), t, 0.2)
    k = 0
    tt = S["E02"]
    while tt < S["F01"] - 0.05:
        add(drm, MR.tick(), tt, 0.55, pan=0.2)
        add(orch, musicbox(NOTE(84 + k), 0.8), tt, 0.08)
        tt += 0.5
        k += 1
    add(orch, M2.riser(S["F01"] - S["E03"]), S["E03"], 0.3)
    add(drm, S_.taiko(0.8, 48, 1.0), S["F01"] + 0.02, 0.75)
    for k, m in enumerate((79, 76, 72, 67)):
        add(orch, musicbox(NOTE(m), 1.0), S["F01"] + 0.05 + k * 0.08, 0.22)
    # --- F, G: the teenager, Mom, the sister: the running theme back, lighter (no drums under Mom's lines)
    B4 = 118
    WD.arps(gtr, S["F02"], S["H01"], [Am, F, C, G7], B4, 0.5, 0.7)
    WD.bass_line(bas, S["F02"], S["H01"], [Am, F, C, G7], B4, 0.6)
    WD.drums(drm, S["F02"], S["G03"], B4, 0.55, half=True, hats=True)
    # --- H: the golden mansion: a mysterious waltz-ish harp over a low drone, A minor
    B5 = 84
    add(orch, M2.drone(NOTE(33), S["J01"] - S["H01"], 1.0), S["H01"], 0.35)
    for t, i, beat in bars(S["H01"], S["J01"], B5):
        root, ch = [Am, F, Dm, E7][i % 4]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * beat + 0.6), t, 0.3)
        for k in range(8):
            tk = t + k * beat / 2
            if tk < S["J01"] - 0.1:
                add(gtr, MR.celesta(NOTE([ch[0], ch[1], ch[2], ch[3]][k % 4] + 12), 0.9), tk, 0.22, pan=0.2 * (k % 2 * 2 - 1))
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.5)
    theme(lead, S["H02"], S["J01"], B5, MYSTERY, inst=violin, gain=0.3)
    add(orch, G.reverse_swell([NOTE(n) for n in E7[1]], 1.6), S["H06b"] - 1.2, 0.35)
    add(drm, S_.taiko(0.9, 42, 1.0), S["H06b"] + 0.4, 0.6)  # "born 1626"
    # --- J, K: night, the basement: a ticking pulse, low strings, the hourglass revealed
    B6 = 96
    for t, i, beat in bars(S["J01"], S["L01"], B6):
        root, ch = [Am, Am, F, E7][i % 4]
        for k in range(8):
            tk = t + k * beat / 2
            if tk < S["L01"] - 0.05:
                add(gtr, MR.pluck(NOTE([ch[0], ch[2], ch[1], ch[2]][k % 4]), 0.22), tk, 0.36 if k % 2 == 0 else 0.22, pan=0.25 if k % 2 else -0.25)
                if k % 2:
                    add(drm, MR.tick(), tk, 0.22, pan=0.3)
        add(orch, T.strings([NOTE(n - 12) for n in ch], 4 * beat + 0.5), t, 0.35)
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.55)
    add(orch, G.reverse_swell([NOTE(n + 12) for n in Am[1]], 2.0), S["J05"] - 1.6, 0.4)
    for k, m in enumerate((81, 84, 88, 93)):
        add(orch, musicbox(NOTE(m), 2.0), S["J06"] + 0.1 + k * 0.22, 0.2)
    for k in ("K06",):
        add(drm, S_.heartbeat(), S[k] + 0.1, 0.5)
        add(drm, S_.heartbeat(), S[k] + 0.9, 0.5)
    # --- L, M: Maya trips; the mayor's smile: a creepy detuned music box over a drone
    add(drm, S_.taiko(0.7, 50, 1.0), S["L01"] + 0.55, 0.55)
    add(orch, M2.drone(NOTE(40), S["N01"] - S["L01"], 0.9), S["L01"], 0.4)
    for k, m in enumerate((76, 75, 71, 69, 68, 64, 63, 59)):
        add(orch, musicbox(NOTE(m) * (1 + 0.006 * (k % 2)), 1.6), S["M01"] + k * 0.32, 0.22, pan=0.25 * ((k % 2) * 2 - 1))
    add(orch, M2.riser(S["N01"] - S["M03"]), S["M03"], 0.35)
    # --- N, P: the chase: driving drums, string stabs, bass (A minor, 140 bpm), up to the shatter
    B7 = 140
    t_smash = S["P05"] + 0.55 * (S["Q01"] - S["P05"])
    for t, i, beat in bars(S["N01"], t_smash, B7):
        root, ch = [Am, F, C, G7][i % 4]
        for k in range(8):
            tk = t + k * beat / 2
            if tk < t_smash - 0.05:
                add(orch, S_.string_stab([NOTE(n) for n in ch[:3]], 0.14), tk, 0.22, pan=0.2 * ((k % 2) * 2 - 1))
        add(orch, T.strings([NOTE(n - 12) for n in ch], 4 * beat + 0.3), t, 0.4)
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.75)
    WD.drums(drm, S["N01"], t_smash, B7, 1.0, half=False, hats=True, drive=1.0)
    theme(lead, S["N05"], S["P01"], B7, RUN_THEME, gain=0.34, shift=-3)
    add(orch, M2.riser(t_smash - S["P04"]), S["P04"], 0.4)
    S_.boom(t_smash, orch, 0.8)
    # --- Q, R, S: sunrise: triumphant C major, strings, the hope theme, music-box glitter
    B8 = 96
    t_old = S["S02"]
    for t, i, beat in bars(S["Q01"], S["T01"], B8):
        root, ch = [C, Em, F, G7][i % 4]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * beat + 0.8), t, 0.45)
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.6)
        add(orch, piano(NOTE(root), 3.0, 0.6), t, 0.3)
    WD.arps(gtr, S["Q01"], S["T01"], [C, Em, F, G7], B8, 0.5, 0.75)
    theme(lead, S["Q01"] + 0.4, S["S01"], B8, HOPE, gain=0.42)
    for k in range(10):
        add(orch, musicbox(NOTE([84, 88, 91, 96][k % 4]), 1.4), S["Q01b"] + k * 0.18, 0.12, pan=0.3 * (hash_(k) - 0.5))
    add(drm, S_.taiko(1.0, 36, 1.0), t_old + 0.05, 0.75)  # four hundred years at once
    add(orch, G.reverse_swell([NOTE(n) for n in (40, 47, 52, 55)], 1.4), t_old - 1.3, 0.35)
    # --- T, U: the next day: the running theme again, lighter; end on a ringing chord
    B9 = 124
    end = total - 2.2
    WD.arps(gtr, S["T01"], end, [C, Am, F, G7], B9, 0.5, 0.75)
    WD.bass_line(bas, S["T01"], end, [C, Am, F, G7], B9, 0.6)
    WD.drums(drm, S["U01"], end, B9, 0.7, half=False, hats=True)
    theme(lead, S["U01"], end, B9, RUN_THEME, gain=0.36)
    for k, nn in enumerate(C[1] + [72]):
        add(gtr, G.eguitar(NOTE(nn + 12), 4.0, 0.9), end + k * 0.08, 0.45)
    add(orch, T.strings([NOTE(n) for n in (48, 55, 60, 64, 67)], 3.0), end, 0.45)
    # --- the sound
    g = H2.reverb(G.chorus(gtr.mean(1)), 2.8, 0.5)
    ld = H2.reverb(G.chorus(lead.mean(1), 0.002, 0.009, 0.5), 2.6, 0.5)
    p = H2.reverb(np.stack([lowpass(pd.mean(1), 1800)] * 2, 1), 3.0, 0.5)
    d = H2.reverb(drm, 1.0, 0.25)
    b = np.stack([lowpass(bas.mean(1), 600)] * 2, 1)
    o = H2.reverb(orch, 2.4, 0.4)
    buf = (g * 0.75 + ld * 0.75 + p * 0.35 + d * 0.65 + b * 0.6 + o * 0.85)[: int(total * SR)]
    m = buf.mean(1)
    win = int(2.0 * SR)
    rms = np.sqrt(np.convolve(m ** 2, np.ones(win) / win, mode="same") + 1e-10)
    target = np.median(rms[rms > 1e-4])
    gg = np.clip((target / rms) ** 0.4, 0.7, 1.6)
    gg = np.convolve(gg, np.ones(win // 2) / (win // 2), mode="same")
    buf *= gg[:, None]
    n = len(buf)
    fade = np.minimum(1, np.arange(n) / (0.02 * SR)) * np.minimum(1, (n - np.arange(n)) / (2.0 * SR))
    return buf * fade[:, None]


# ------------------------------------------------------------------ sound effects
def breath(k=1.0, seed=0, pitch=1.0):
    """one breathy 'hus' (an exhale: a soft h, a short s): shaped noise, not a voice"""
    r = np.random.default_rng(1000 + seed)
    n = int(0.3 * SR)
    tt = np.arange(n) / SR
    h = r.standard_normal(n)
    h = lowpass(highpass(h, 350 * pitch), 2200 * pitch)
    eh = np.clip(tt / 0.025, 0, 1) * np.exp(-np.maximum(0, tt - 0.03) * 14)
    s = highpass(r.standard_normal(n), 4200)
    es = np.clip((tt - 0.1) / 0.03, 0, 1) * np.exp(-np.maximum(0, tt - 0.13) * 30) * (tt > 0.1)
    return (h * eh * 0.9 + s * es * 0.35) * k


def pant(buf, t0, t1, rate=0.36, k=0.12, seed=0, pan=0.0, pitch=1.0):
    t = t0
    i = 0
    while t < t1 - 0.1:
        add(buf, breath(1.0 - 0.25 * (i % 2), seed + i, pitch), t, k, pan=pan)
        t += rate * (0.92 + 0.16 * hash_(seed + i))
        i += 1


def wheels(dur):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return lowpass(noise(n), 500) * 0.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * tt))


def clack():
    n = int(0.08 * SR)
    return highpass(noise(n), 1500) * env_exp(n, 60) * 0.8 + np.sin(2 * np.pi * 900 * np.arange(n) / SR) * env_exp(n, 50) * 0.4


def hum(dur, f=55):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) * 0.5 + np.sin(2 * np.pi * f * 2 * tt) * 0.25 + lowpass(noise(n), 300) * 0.2) * np.minimum(1, tt / 0.2)


def pour(dur):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    x = highpass(lowpass(noise(n), 5000), 1200)
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * tt)) * np.minimum(1, tt / 0.1) * np.minimum(1, (dur - tt) / 0.2)


def shimmer(dur=1.6, k=1.0):
    """gold years flying: a rising airy whoosh with a glitter of bells"""
    n = int(dur * SR)
    tt = np.arange(n) / SR
    w = S_.whoosh(dur, 900, True)[:n]
    out = np.zeros(n)
    out[: len(w)] += w * 0.7
    for j in range(9):
        b = sparkle(84 + (j * 5) % 14)
        i0 = int((0.1 + 0.13 * j) * SR)
        if i0 < n:
            out[i0: i0 + len(b)] += b[: n - i0] * 0.35
    return out * k


def pop(k=1.0):
    n = int(0.25 * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (180 + 600 * np.exp(-tt * 40)) * tt) * env_exp(n, 22) + highpass(noise(n), 2500) * env_exp(n, 60) * 0.3) * k


def sfx(ws, S, total, breaths=True):
    buf = np.zeros((int((total + 4) * SR), 2))
    # running everywhere: footsteps + panting under the running shots (several runners, panned)
    run_spans = [("A01", "C01"), ("D01", "E02"), ("G01", "G03"), ("H01", "H02"), ("H03", "H04"), ("J01", "J04"), ("N01", "P01"), ("T01", "U02")]
    for a, b in run_spans:
        t0, t1 = S[a], S[b]
        for j, (rate, pan, kk) in enumerate([(0.17, -0.4, 0.22), (0.19, 0.35, 0.2), (0.155, 0.0, 0.16)]):
            WD.run_steps(t0 + 0.04 * j, t1, buf, rate, kk, pan=pan)
        if breaths:
            pant(buf, t0 + 0.1, t1, 0.37, 0.07, seed=int(t0 * 10), pan=-0.3)
            pant(buf, t0 + 0.25, t1, 0.41, 0.06, seed=int(t0 * 10) + 50, pan=0.3, pitch=1.15)
    # the big crowd (N05..N09): a rumble of feet
    for j in range(6):
        WD.run_steps(S["N05"] + 0.03 * j, S["P01"], buf, 0.12 + 0.01 * j, 0.14, pan=(j - 2.5) * 0.15)
    # "Hus, hus, hus": a breath under every one the narrator says (lines 2, 13, 21, 23, 29)
    if breaths:
        for _turn, w, t, _e in ws:
            if w.lower().strip('.,!?"') in ("hus", "hus..."):
                add(buf, breath(1.0, int(t * 100)), t - 0.02, 0.2)
    # A02: the man stops: a phone buzz, the gold years fly off him
    add(buf, T.buzz(0.5), S["A02"] + 0.05, 0.2)
    add(buf, shimmer(1.6), S["A02"] + 0.35, 0.5)
    # B: the mailman's bag, the stroller's wheels, the walker's clacks
    add(buf, wheels(S["B06"] - S["B05"]), S["B05"], 0.25)
    for k in range(6):
        add(buf, clack(), S["B06"] + 0.12 + k * 0.21, 0.45, pan=0.2)
    # C: the treadmills
    add(buf, hum(S["D01"] - S["C01"], 62), S["C01"], 0.18)
    add(buf, MR.clink(3200), S["C01"] + 0.6, 0.2)
    # D: the grandma's walker overtakes him
    for k in range(int((S["E01"] - S["D02"]) / 0.21)):
        add(buf, clack(), S["D02"] + 0.05 + k * 0.21, 0.4, pan=0.3)
    # E, F: the shoelace; the years leave him; he stands up fifteen (a pop)
    add(buf, S_.cloth(0.6), S["E02"] + 0.1, 0.3)
    add(buf, shimmer(S["F01"] - S["E03"] + 0.4, 0.8), S["E03"], 0.55)
    add(buf, pop(1.0), S["F01"] + 0.02, 0.5)
    # G: the sister wobbling: a little slip
    add(buf, S_.slide(0.5), S["G02"] + 0.4, 0.25)
    # H: the rocking chair creaks, the ice in the lemonade
    for k in range(3):
        add(buf, T.creak(0.6), S["H04"] + 0.2 + k * 1.3, 0.18)
    add(buf, MR.clink(3600), S["H04b"] + 0.5, 0.3)
    # J: the gate, the window glow
    add(buf, T.creak(1.0), S["J02"] + 0.3, 0.3)
    add(buf, S_.glow_hum(S["L01"] - S["J04"], 110), S["J04"], 0.12)
    # K: the woman stops (gold flies off), the sand pours into the hourglass, the glass, the drink
    add(buf, shimmer(1.6), S["K01"] + 0.2, 0.5)
    add(buf, pour(S["K03"] - S["K02"]), S["K02"], 0.3)
    add(buf, pour(S["K05"] - S["K04"]), S["K04"] + 0.05, 0.3)
    add(buf, MR.clink(2800), S["K04"] + 0.1, 0.3)
    add(buf, sparkle(90), S["K05"] + 0.5, 0.35)
    # L: Maya trips: a thump on the grass; three grains drop (three tings)
    add(buf, S_.step() * 3, S["L01"] + 0.55, 0.6)
    add(buf, S_.cloth(0.6), S["L01"] + 0.5, 0.35)
    add(buf, shimmer(1.4, 0.8), S["L02"] + 0.1, 0.45)
    for k in range(3):
        add(buf, MR.tinkle(3000 + 300 * k), S["L04"] + 0.2 + 0.18 * k, 0.45)
    # N: knocking on doors, windows lighting up (clicks), doors opening
    for k in range(5):
        add(buf, T.knock(), S["N02"] + 0.25 + k * 0.17, 0.55)
    for k in range(4):
        add(buf, S_.click(1800 + 300 * k), S["N03"] + 0.3 + k * 0.25, 0.3, pan=0.3 * (k - 1.5))
    add(buf, T.creak(0.9), S["N04"] + 0.1, 0.3)
    add(buf, wheels(S["N07"] - S["N06"]), S["N06"], 0.25)
    for k in range(int((S["N08"] - S["N07"]) / 0.2)):
        add(buf, clack(), S["N07"] + 0.05 + k * 0.2, 0.4)
    # P: the mayor's stiff legs creak; he drops into his chair; the push; the shatter
    add(buf, T.creak(1.2), S["P01"] + 0.2, 0.4)
    add(buf, T.creak(1.0), S["P02"] + 0.1, 0.45)
    add(buf, S_.step() * 3, S["P03"] + 0.7, 0.6)
    add(buf, T.creak(1.4), S["P04"] + 0.1, 0.45)
    t_smash = S["P05"] + 0.55 * (S["Q01"] - S["P05"])
    add(buf, MR.glass_crack(), t_smash, 0.9)
    add(buf, S_.crack(0.9), t_smash, 0.7)
    for k in range(8):
        add(buf, MR.tinkle(2600 + 400 * hash_(k)), t_smash + 0.15 + k * 0.06, 0.35, pan=0.4 * (hash_(k * 3) - 0.5))
    add(buf, shimmer(1.5), t_smash + 0.05, 0.6)
    # Q: the sand flies up like fireworks: whooshes and pops and crackle
    add(buf, shimmer(2.0), S["Q01"] + 0.1, 0.55)
    for k in range(6):
        add(buf, pop(0.8), S["Q01"] + 0.9 + k * 0.33, 0.35, pan=0.4 * (hash_(k) - 0.5))
    add(buf, S_.crackle(2.0), S["Q01b"], 0.25)
    add(buf, shimmer(2.0), S["Q02"] + 0.1, 0.5)
    # R, S: years coming home; four hundred years at once
    for k in ("R01", "R02", "R03"):
        add(buf, shimmer(1.2, 0.8), S[k] + 0.1, 0.45)
    add(buf, shimmer(2.0, 1.0), S["S01"], 0.7)
    add(buf, S_.whoosh(1.0, 300, False), S["S02"] - 0.1, 0.5)
    # T, U: the old mayor's slow walker, very slow breaths; Leo's hopping
    for k in range(int((S["U01"] - S["T01"]) / 0.45)):
        add(buf, clack(), S["T01"] + 0.1 + k * 0.45, 0.35)
    if breaths:
        pant(buf, S["T01"] + 0.2, S["U01"], 0.7, 0.12, seed=777, pitch=0.85)
    for k in range(int((total - S["U02"]) / 0.27)):
        add(buf, S_.step(), S["U02"] + 0.1 + k * 0.27, 0.5)
    return buf[: int(total * SR)]


def ambience(S, total):
    buf = np.zeros((int((total + 4) * SR), 2))

    def bed(t0, t1, kind):
        t0 = max(0.0, t0)
        d = t1 - t0
        if d <= 0.1:
            return
        n = int(d * SR)
        fade = np.minimum(1, np.arange(n) / (0.35 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.35 * SR))

        def put(x, g, pan=0.0):
            add(buf, x[:n] * fade[: len(x[:n])], t0, g, pan=pan)
        if kind in ("day", "golden", "dawn"):
            put(S_.wind(d), 0.1)
            k, tt = 0, t0 + 0.2
            while tt < t1 - 0.3:
                add(buf, S_.bird(2400 + 900 * hash_(k * 2.3)), tt, 0.09 if kind != "golden" else 0.06, pan=0.6 * (hash_(k) - 0.5))
                tt += 0.7 + 0.8 * hash_(k * 5.1)
                k += 1
        elif kind == "kitchen":
            put(WD.room(d), 0.09)
        elif kind == "bedroom":
            put(WD.room(d), 0.07)
            put(WD.crickets(d), 0.05, pan=-0.3)
        elif kind == "night":
            put(WD.crickets(d), 0.12, pan=0.2)
            put(S_.wind(d), 0.14)
        elif kind == "basement":
            put(hum(d, 48), 0.1)
            put(WD.crickets(d), 0.04)
    plan = [("A01", "C01", "day"), ("C01", "C02", "kitchen"), ("C02", "D01", "bedroom"), ("D01", "H01", "day"), ("H01", "J01", "golden"),
            ("J01", "J05", "night"), ("J05", "K01", "basement"), ("K01", "K02", "night"), ("K02", "K06", "basement"), ("K06", "K07", "night"),
            ("K07", "L01", "basement"), ("L01", "L04", "night"), ("L04", "M04", "basement"), ("M04", "P04", "night"), ("P04", "Q01", "basement"),
            ("Q01", "T01", "dawn"), ("T01", None, "day")]
    for a, b, kind in plan:
        bed(S[a] - 0.25, (S[b] + 0.25) if b else total, kind)
    return buf[: int(total * SR)]


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    ws = words(root / "vo/r1/timings.json")
    S, total = H.shots(root / "src/planR.gen.ts")
    if "--sfx-only" not in sys.argv:
        T.write(root / "vo/r1/music.wav", music(S, total), 0.85)
    amb = ambience(S, total) * 0.6
    T.write(root / "vo/r1/sfx.wav", sfx(ws, S, total) + amb, 0.85)
    T.write(root / "vo/r1/sfx_nobreath.wav", sfx(ws, S, total, breaths=False) + amb, 0.85)
    print(f"wrote vo/r1/music.wav + sfx.wav + sfx_nobreath.wav ({total:.2f} s)")
