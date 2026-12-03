"""The score + sound effects of "The Game Town", synthesised with numpy (no samples, no borrowed melodies, no voices).
Music: a bright game theme (plucks, a square-wave chip lead, bass, drums) for the town where kids have health bars; a
heavy minor menace (drone, low strings, taiko on the shoves) for Brick; a hopeful turn with Zoe; a mysterious arcade
(celesta arps over a pad); combo jingles that climb higher every time; the biggest combo (the theme at full tilt); the
hush when Brick walks in, a tender piano for the truth about his bar; the high five; a huge x1000 burst; a warm ending.
Effects: game bleeps for every number (+ rising, - falling), shoves and locker bangs, the bike crash, the Lego click, a
hug's rustle, the broccoli crunch, the bar draining and flat-lining, soft Z's, health being sucked away, the arcade door,
hum and screen zaps, high-five slaps, coin jingles, applause (claps, no voices) and the light burst; over a continuous
ambience (street birds and traffic, the kitchen, the classroom clock, the hallway, the arcade hum, evening birds).

    python vo/make_score_game.py [--sfx-only]      (writes vo/g1/music.wav, vo/g1/sfx.wav)
"""
import sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_bed import NOTE, SR, add, env_exp, highpass, lowpass, words, W as WB  # noqa: E402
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

rng = np.random.default_rng(777)
noise = lambda n: rng.standard_normal(n)
hash_ = S_.hash_

C = (48, [55, 60, 64, 67])
Am = (45, [57, 60, 64, 69])
F = (41, [57, 60, 65, 69])
G7 = (43, [55, 59, 62, 65])
Em = (40, [55, 59, 64, 67])
Dm = (38, [57, 62, 65, 69])
E7 = (40, [56, 59, 62, 64])
Bb = (46, [58, 62, 65, 70])
violin = lambda f, d: H3.bowed(f, d * 0.95, 0.22, 0.85)
cello = lambda f, d: H3.bowed(f, d * 0.95, 0.2, 1.25)
GAME = [[(0, 72, 0.5), (0.5, 76, 0.5), (1, 79, 0.5), (1.5, 84, 0.5), (2, 83, 0.5), (2.5, 79, 0.5), (3, 76, 1.0)],
        [(0, 77, 0.5), (0.5, 76, 0.5), (1, 74, 0.5), (1.5, 72, 0.5), (2, 74, 1.0), (3, 67, 1.0)]]
HOPE = [[(0, 67, 1.0), (1, 72, 1.0), (2, 76, 1.0), (3, 79, 1.0)], [(0, 79, 1.5), (1.5, 77, 0.5), (2, 76, 2.0)]]


def chip(f, dur, k=1.0, duty=0.5):
    """a square-wave game lead, softened (lowpassed, a short decay, a little vibrato)"""
    n = int(dur * SR)
    tt = np.arange(n) / SR
    ph = (f * tt + 0.002 * np.sin(2 * np.pi * 5.5 * tt) * f * tt / max(1e-3, tt[-1] + 1e-3)) % 1.0
    x = np.where(ph < duty, 1.0, -1.0)
    x = lowpass(x, min(6000, f * 6))
    e = np.minimum(1, tt / 0.005) * (0.65 + 0.35 * np.exp(-tt * 6)) * np.minimum(1, (dur - tt) / 0.03).clip(0)
    return x * e * 0.5 * k


def bars(t0, t1, bpm):
    beat = 60 / bpm
    t, i = t0, 0
    while t < t1 - 0.2:
        yield t, i, beat
        t += 4 * beat
        i += 1


def theme(lead, t0, t1, bpm, lines, inst=chip, gain=0.3, shift=0):
    for t, i, beat in bars(t0, t1, bpm):
        for b, m, ln in lines[i % len(lines)]:
            if t + b * beat < t1 - 0.12:
                add(lead, inst(NOTE(m + shift), ln * beat * 0.92), t + b * beat, gain, pan=0.12)


def jingle(k=1, up=True):
    """a coin/combo jingle: a quick arpeggio, more notes for bigger combos"""
    notes = [72, 76, 79, 84, 88, 91, 96][: 3 + min(4, k)]
    if not up:
        notes = notes[::-1]
    out = np.zeros(int((0.07 * len(notes) + 0.5) * SR))
    for i, m in enumerate(notes):
        x = chip(NOTE(m), 0.16, 0.9, 0.25)
        j = int(i * 0.07 * SR)
        out[j: j + len(x)] += x
    return out


def music(S, ws, total):
    L = int((total + 6) * SR)
    gtr, lead, bas, drm, pd, orch = (np.zeros((L, 2)) for _ in range(6))
    Wt = lambda turn, word, nth=1: WB(ws, turn, word, nth)
    # --- A..C: the game town: bright C major, 124 bpm, the chip theme (a hit on the first frame)
    B1 = 124
    add(drm, S_.taiko(0.8, 46, 1.0), 0.02, 0.7)
    add(orch, jingle(3), 0.05, 0.25)
    WD.arps(gtr, 0.0, S["D01"], [C, Am, F, G7], B1, 0.5, 0.8)
    WD.bass_line(bas, 0.0, S["D01"], [C, Am, F, G7], B1, 0.7)
    WD.drums(drm, S["A03"], S["B05"], B1, 0.8, half=False, hats=True)
    theme(lead, S["A03"], S["B05"], B1, GAME, gain=0.28)
    # B05..B08 (asleep, grown-ups can't see): the drums drop out, a music box
    for k, m in enumerate((79, 76, 72, 67, 64)):
        add(orch, musicbox(NOTE(m), 1.4), S["B05"] + 0.3 + k * 0.35, 0.14)
    WD.drums(drm, S["B09"], S["D01"], B1, 0.8, half=False, hats=True)
    theme(lead, S["B09"], S["C03"], B1, GAME, gain=0.28)
    # --- D..F: Brick: heavy A minor, 92 bpm, drone, low strings, taiko on the shoves
    B2 = 92
    t_end = S["G01"]
    add(orch, M2.drone(NOTE(33), t_end - S["C03"], 1.0), S["C03"], 0.45)
    add(drm, S_.taiko(1.0, 40, 1.0), S["D01"] + 0.05, 0.75)
    for t, i, beat in bars(S["D01"], t_end, B2):
        root, ch = [Am, Am, F, E7][i % 4]
        add(orch, T.strings([NOTE(n - 12) for n in ch], 4 * beat + 0.4), t, 0.42)
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.75)
        for k in (0, 2):
            if t + k * beat < t_end:
                add(drm, G.kick(), t + k * beat, 0.6)
        for k in range(8):
            tk = t + k * beat / 2
            if tk < t_end - 0.1 and i % 2 == 0:
                add(gtr, MR.pluck(NOTE([ch[0], ch[2], ch[1], ch[2]][k % 4] - 12), 0.22), tk, 0.25)
    for w in ((8, "shove"), (10, "Minus")):
        add(drm, S_.taiko(0.9, 44, 1.0), Wt(*w), 0.8)
    add(orch, G.reverse_swell([NOTE(n) for n in E7[1]], 1.4), Wt(9, "gold.") - 1.3, 0.35)
    # --- G: Zoe: a hopeful piano turn
    B3 = 84
    for t, i, beat in bars(S["G01"], S["H01"], B3):
        root, ch = [F, C, Dm, G7][i % 4]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * beat + 0.6), t, 0.32)
        for k in range(4):
            if t + k * beat < S["H01"] - 0.1:
                add(orch, piano(NOTE(ch[k % 4] + 12), 1.6, 0.5), t + k * beat, 0.24)
    # --- H01..H02: running to the arcade (the theme, quick); H03..J: the arcade: celesta arps over a pad, mysterious
    WD.arps(gtr, S["H01"], S["H03"], [Am, F, C, G7], 128, 0.5, 0.7)
    WD.drums(drm, S["H01"], S["H03"], 128, 0.6, half=False, hats=True)
    B4 = 90
    for t, i, beat in bars(S["H03"], S["J01"], B4):
        root, ch = [Am, F, Dm, E7][i % 4]
        WD.pads(pd, t, min(S["J01"], t + 4 * beat), [(root, ch)], B4, 0.35)
        for k in range(8):
            tk = t + k * beat / 2
            if tk < S["J01"] - 0.1:
                add(gtr, MR.celesta(NOTE(ch[k % 4] + 12), 0.9), tk, 0.24, pan=0.2 * ((k % 2) * 2 - 1))
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.5)
    add(orch, G.reverse_swell([NOTE(n + 12) for n in Am[1]], 1.8), S["H04"] - 0.6, 0.35)
    # --- J: combo mode: every combo a bigger jingle; the theme comes back brighter (C major, 120)
    B5 = 120
    WD.arps(gtr, S["J01"], S["K01"], [C, Am, F, G7], B5, 0.5, 0.75)
    WD.bass_line(bas, S["J01"], S["K01"], [C, Am, F, G7], B5, 0.6)
    WD.drums(drm, S["J02"], S["K01"], B5, 0.7, half=True, hats=True)
    theme(lead, S["J04"], S["K01"], B5, HOPE, inst=G.lead, gain=0.4)
    # --- K, L: the biggest combo in history: the game theme at full tilt (132 bpm)
    B6 = 132
    WD.arps(gtr, S["K01"], S["M01"], [C, Am, F, G7], B6, 0.5, 0.85)
    WD.bass_line(bas, S["K01"], S["M01"], [C, Am, F, G7], B6, 0.8)
    WD.drums(drm, S["K01"], S["M01"], B6, 1.0, half=False, hats=True, drive=0.7)
    theme(lead, S["K02"], S["M01"], B6, GAME, gain=0.32, shift=12)
    # --- M, N: Brick walks in: everything stops; low strings; then the truth: a tender piano
    add(drm, S_.taiko(1.0, 38, 1.0), S["M01"] + 0.05, 0.8)
    add(orch, M2.drone(NOTE(33), S["M05"] - S["M01"], 1.0), S["M01"], 0.45)
    add(orch, T.strings([NOTE(n) for n in (45, 52, 57, 60)], S["M05"] - S["M01"] + 0.5), S["M01"] + 0.2, 0.4)
    B7 = 70
    for t, i, beat in bars(S["M05"], S["N06"], B7):
        root, ch = [Am, F, C, G7][i % 4]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * beat + 0.8), t, 0.34)
        add(orch, piano(NOTE(root), 3.0, 0.6), t, 0.3)
        for k in range(4):
            if t + k * beat < S["N06"] - 0.1:
                add(orch, piano(NOTE(ch[[0, 2, 1, 3][k]] + 12), 2.0, 0.5), t + k * beat, 0.22)
    add(orch, M2.riser(S["N06"] - S["N03"] + 0.4), S["N03"], 0.35)
    # --- N06, P: the high five; COMBO x1000: a huge chord, a boom, glitter
    t5 = Wt(24, "high-fived") + 0.1
    S_.boom(t5, orch, 0.6)
    t_k = Wt(25, "\"Combo,")
    S_.boom(t_k, orch, 1.0)
    add(orch, T.strings([NOTE(n) for n in (48, 55, 60, 64, 67, 72)], 3.5), t_k, 0.6)
    for k in range(14):
        add(orch, musicbox(NOTE([84, 88, 91, 96][k % 4]), 1.2), t_k + 0.2 + k * 0.12, 0.13, pan=0.3 * (hash_(k) - 0.5))
    # --- Q, R: the warm ending (C major, 104): the hope theme, then the game theme softly; a ringing chord at the end
    B8 = 104
    end = total - 2.2
    WD.arps(gtr, S["Q01"], end, [C, Em, F, G7], B8, 0.5, 0.75)
    WD.bass_line(bas, S["Q01"], end, [C, Em, F, G7], B8, 0.6)
    WD.drums(drm, S["Q01"], end, B8, 0.55, half=True, hats=True)
    theme(lead, S["Q01"], S["R01"], B8, HOPE, inst=G.lead, gain=0.4)
    theme(lead, S["R01"], end, B8, GAME, gain=0.24)
    for k, nn in enumerate(C[1] + [72]):
        add(gtr, G.eguitar(NOTE(nn + 12), 4.0, 0.9), end + k * 0.08, 0.45)
    add(orch, jingle(4), end + 0.1, 0.22)
    # --- the sound
    g = H2.reverb(G.chorus(gtr.mean(1)), 2.6, 0.45)
    ld = H2.reverb(G.chorus(lead.mean(1), 0.002, 0.009, 0.5), 2.2, 0.4)
    p = H2.reverb(np.stack([lowpass(pd.mean(1), 1800)] * 2, 1), 3.0, 0.5)
    d = H2.reverb(drm, 1.0, 0.25)
    b = np.stack([lowpass(bas.mean(1), 600)] * 2, 1)
    o = H2.reverb(orch, 2.4, 0.4)
    buf = (g * 0.75 + ld * 0.8 + p * 0.35 + d * 0.65 + b * 0.6 + o * 0.85)[: int(total * SR)]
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
def heal(k=1.0):
    out = np.zeros(int(0.5 * SR))
    for i, m in enumerate((76, 83, 88)):
        x = chip(NOTE(m), 0.12, 0.9, 0.25)
        j = int(i * 0.06 * SR)
        out[j: j + len(x)] += x
    return out * k


def hurt(k=1.0):
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    f = 520 * np.exp(-tt * 5)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env_exp(n, 9)
    return lowpass(x, 3000) * 0.5 * k


def thud(k=1.0):
    n = int(0.4 * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (70 + 80 * np.exp(-tt * 30)) * tt) * env_exp(n, 12) + lowpass(noise(n), 700) * env_exp(n, 25) * 0.6) * k


def locker(k=1.0):
    """a metal locker bang: a thump and ringing metal"""
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    ring = sum(np.sin(2 * np.pi * f * tt) * a for f, a in ((310, 0.5), (743, 0.35), (1290, 0.25), (2110, 0.15))) * np.exp(-tt * 7)
    th = np.zeros(n)
    t1 = thud(1.0)
    th[: len(t1)] = t1[:n]
    return (ring * 0.6 + th) * k


def slap(k=1.0):
    n = int(0.12 * SR)
    return highpass(noise(n), 900) * env_exp(n, 45) * 0.3 * k


def crunch(k=1.0):
    n = int(0.3 * SR)
    x = highpass(noise(n), 1500) * (np.random.default_rng(3).random(n) > 0.6) * env_exp(n, 10)
    return x * 0.3 * k


def drain(dur=1.4):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = 660 * np.exp(-tt * 1.3)
    return lowpass(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 2500) * 0.3 * np.minimum(1, tt / 0.05)


def flatline(dur=0.9):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return np.sin(2 * np.pi * 988 * tt) * 0.35 * np.minimum(1, tt / 0.01) * np.minimum(1, (dur - tt) / 0.05)


def zz():
    n = int(0.6 * SR)
    tt = np.arange(n) / SR
    return np.sin(2 * np.pi * (180 + 30 * np.sin(2 * np.pi * 3 * tt)) * tt) * np.sin(np.pi * tt / 0.6) * 0.3


def suck(dur=0.9):
    w = S_.whoosh(dur, 500, False)
    return w


def zap(k=1.0):
    n = int(0.3 * SR)
    tt = np.arange(n) / SR
    f = 200 + 2600 * tt / 0.3
    return lowpass(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 4000) * env_exp(n, 6) * 0.35 * k


def applause(dur=2.5, k=1.0):
    n = int(dur * SR)
    out = np.zeros(n)
    r = np.random.default_rng(9)
    for i in range(int(dur * 60)):
        j = int(r.random() * (n - 2000))
        c = slap(0.4 + 0.6 * r.random())
        out[j: j + len(c)] += c[: n - j]
    tt = np.arange(n) / SR
    return out * np.minimum(1, tt / 0.3) * np.minimum(1, (dur - tt) / 0.6) * k


def bike_crash():
    out = np.zeros(int(1.0 * SR))
    for i, f in enumerate((1800, 2600, 1300, 3100)):
        c = MR.clink(f)
        j = int(i * 0.06 * SR)
        out[j: j + len(c)] += c * 0.6
    t = thud(1.0)
    out[int(0.1 * SR): int(0.1 * SR) + len(t)] += t
    return out


def sfx(ws, S, total):
    buf = np.zeros((int((total + 4) * SR), 2))
    Wt = lambda turn, word, nth=1: WB(ws, turn, word, nth)
    # the numbers: + heals rise, - hurts fall
    for turn, word, nth, kind in [(2, "Minus", 1, "-"), (2, "Plus", 1, "+"), (3, "Minus", 1, "-"), (3, "Plus", 1, "+"), (8, "Minus", 1, "-"), (8, "Plus", 1, "+"),
                                  (10, "Minus", 1, "-"), (14, "Plus", 1, "+"), (15, "Plus", 1, "+")]:
        add(buf, heal(1.0) if kind == "+" else hurt(1.0), Wt(turn, word, nth), 0.45)
    # the combos: a jingle, bigger each time
    for (turn, word, nth), k in [((14, "\"Combo,", 1), 1), ((15, "\"Combo,", 1), 2), ((18, "Times", 1), 1), ((18, "Times", 2), 2), ((18, "Times", 3), 3)]:
        add(buf, jingle(k), Wt(turn, word, nth), 0.4)
    add(buf, jingle(4), S["K06"] + 0.8, 0.45)
    for i in range(7):
        add(buf, heal(0.7), S["K06"] - 0.2 + hash_(i * 3.3) * 1.2 + 0.05, 0.25, pan=0.6 * (hash_(i) - 0.5))
    for i in range(8):
        add(buf, heal(0.7), S["L01"] + 0.45 + 0.04 * i, 0.22, pan=0.5 * (hash_(i * 7) - 0.5))
    # B: the bike crash, the hug, the Lego, the broccoli; the bar draining, the flat line; Z's
    add(buf, bike_crash(), Wt(2, "Minus") - 0.25, 0.6)
    add(buf, S_.cloth(0.8), S["B02"] + 0.2, 0.4)
    add(buf, MR.clink(4200), Wt(3, "Lego?"), 0.4)
    for k in range(4):
        add(buf, S_.step(), Wt(3, "Lego?") + 0.15 + k * 0.17, 0.4)
    add(buf, crunch(), S["B04"] + 0.55, 0.5)
    add(buf, drain(1.5), S["B05"] + 0.2, 0.35)
    add(buf, flatline(0.8), Wt(4, "zero,"), 0.3)
    for k in range(3):
        add(buf, zz(), S["B06"] + 0.5 + k * 0.6, 0.25)
    for k in range(4):
        add(buf, zz(), S["E03"] + 0.3 + k * 0.6, 0.22, pan=0.3 * ((k % 2) * 2 - 1))
    # C03: the school bell; the hallway
    add(buf, T.buzz(0.9), S["C03"] + 0.05, 0.25)
    # D, E, F: Brick: knuckles, health being sucked away, the shoves into the lockers
    for k in range(3):
        add(buf, S_.click(1400 + 200 * k), S["D01"] + 0.3 + k * 0.12, 0.35)
    add(buf, suck(0.9), S["D04"] + 0.05, 0.45)
    add(buf, suck(0.9), S["E02"] + 0.05, 0.4)
    add(buf, S_.whoosh(0.4), Wt(8, "shove") - 0.25, 0.35)
    add(buf, locker(1.0), Wt(8, "shove") + 0.05, 0.7)
    add(buf, S_.whoosh(0.4), Wt(10, "Minus") - 0.3, 0.35)
    add(buf, locker(1.0), Wt(10, "Minus") - 0.05, 0.8)
    add(buf, flatline(0.4), S["F03"] + 0.4, 0.15)
    # H: the arcade door, the machine humming awake, screen zaps, the high fives, coins
    add(buf, T.creak(1.2), S["H03"] + 0.1, 0.4)
    add(buf, S_.glow_hum(S["K01"] - S["H03"], 120), S["H03"], 0.12)
    add(buf, jingle(2), S["H04"] + 0.2, 0.25)
    for w5 in (Wt(14, "high-fived") + 0.15, Wt(15, "again.") + 0.05, Wt(18, "High") + 0.15):
        add(buf, slap(1.0), w5, 0.7)
        add(buf, sparkle(88), w5 + 0.02, 0.3)
    for k in ("J02", "J04"):
        add(buf, zap(), S[k] + (0.05 if k == "J04" else Wt(14, "flashed.") - S["J02"]), 0.4)
    add(buf, S_.cloth(0.6), Wt(18, "hug.") - 0.2, 0.35)
    for i in range(7):
        add(buf, slap(0.8), S["K06"] - 0.2 + hash_(i * 3.3) * 1.2, 0.45, pan=0.5 * (hash_(i) - 0.5))
    add(buf, applause(2.2, 0.8), S["L04"] - 0.6, 0.3)
    # M, N: the doors bang open; knuckles; the high five; the x1000 burst; applause
    add(buf, locker(0.8), S["M01"] + 0.05, 0.6)
    for k in range(3):
        add(buf, S_.click(1300 + 150 * k), S["M02"] + 0.2 + k * 0.12, 0.35)
    t5 = Wt(24, "high-fived") + 0.1
    add(buf, slap(1.2), t5, 0.9)
    add(buf, sparkle(90), t5 + 0.02, 0.45)
    t_k = Wt(25, "\"Combo,")
    add(buf, jingle(4), t_k, 0.5)
    add(buf, S_.whoosh(1.6, 900, True), Wt(25, "exploded") - 0.6, 0.6)
    add(buf, applause(3.5, 1.0), Wt(25, "exploded"), 0.4)
    add(buf, applause(2.5, 0.7), S["Q01"] + 0.2, 0.25)
    add(buf, slap(1.0), S["R02"] + 0.9, 0.6)
    add(buf, jingle(1), S["R02"] + 0.95, 0.3)
    # footsteps under the walking shots
    for a, b, rate in [("A01", "B02", 0.45), ("B09", "C03", 0.4), ("C03", "D01", 0.42), ("E04", "E05", 0.5), ("H01", "H03", 0.2), ("K01", "K02", 0.4), ("R01", "R02", 0.48)]:
        WD.run_steps(S[a] + 0.1, S[b], buf, rate, 0.18, pan=0.2)
    return buf[: int(total * SR)]


def ambience(S, total):
    buf = np.zeros((int((total + 4) * SR), 2))

    def bed(t0, t1, kind):
        t0 = max(0.0, t0)
        d = t1 - t0
        if d <= 0.1:
            return
        n = int(d * SR)
        fade = np.minimum(1, np.arange(n) / (0.3 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.3 * SR))

        def put(x, g, pan=0.0):
            add(buf, x[:n] * fade[: len(x[:n])], t0, g, pan=pan)
        if kind in ("day", "school", "dusk"):
            put(S_.wind(d), 0.08)
            put(lowpass(noise(n), 300) * 0.4, 0.08)  # distant traffic
            k, tt = 0, t0 + 0.2
            while tt < t1 - 0.3:
                add(buf, S_.bird(2400 + 900 * hash_(k * 2.3)), tt, 0.08 if kind != "dusk" else 0.06, pan=0.6 * (hash_(k) - 0.5))
                tt += 0.7 + 0.9 * hash_(k * 5.1)
                k += 1
        elif kind in ("home", "class", "hall"):
            put(WD.room(d), 0.1)
            if kind == "class":
                tt = t0 + 0.2
                while tt < t1 - 0.1:
                    add(buf, MR.tick(), tt, 0.1, pan=0.3)
                    tt += 1.0
            if kind == "hall":
                k, tt = 0, t0 + 0.4
                while tt < t1 - 0.3:
                    add(buf, locker(0.25), tt, 0.06, pan=0.7 * (hash_(k) - 0.5))
                    tt += 1.6 + hash_(k * 3) * 1.5
                    k += 1
        elif kind == "arcade":
            put(S_.glow_hum(d, 60), 0.12)
    plan = [("A01", "B02", "day"), ("B02", "B05", "home"), ("B05", "B09", "class"), ("B09", "C03", "school"), ("C03", "D02", "hall"), ("D02", "D03", "school"),
            ("D03", "E03", "hall"), ("E03", "E04", "class"), ("E04", "H01", "hall"), ("H01", "H03", "dusk"), ("H03", "K01", "arcade"), ("K01", "K02", "school"),
            ("K02", "L01", "hall"), ("L01", "L02", "class"), ("L02", "P02", "hall"), ("P02", "R01", "school"), ("R01", None, "dusk")]
    for a, b, kind in plan:
        bed(S[a] - 0.25, (S[b] + 0.25) if b else total, kind)
    return buf[: int(total * SR)]


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    ws = words(root / "vo/g1/timings.json")
    S, total = H.shots(root / "src/planG.gen.ts")
    if "--sfx-only" not in sys.argv:
        T.write(root / "vo/g1/music.wav", music(S, ws, total), 0.85)
    T.write(root / "vo/g1/sfx.wav", sfx(ws, S, total) + ambience(S, total) * 0.6, 0.85)
    print(f"wrote vo/g1/music.wav + sfx.wav ({total:.2f} s)")
