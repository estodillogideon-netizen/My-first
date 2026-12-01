"""The score + sound effects of "The Lie Stones", synthesised with numpy (no samples, no borrowed melodies, no
synthesized voices: no choir, no crowd babble, no glitch). A plucked guitar and a music-box glint for the strange rule
(a deep hit and a stone's clink in the very first second), a heavy slow cello under Dad's backpack, a tender piano at
night, tiptoeing plucks for the follow, a rising lament on strings and guitar for the wall and the truth, a driving
storm (big drums, string ostinato), a single held note on "And it held", and a warm sunrise in D major to the end.
The effects run over a continuous bed of ambience: the town, the kitchen, the night (crickets), the creek, the river,
the storm (rain, thunder, the roaring water, sirens), the morning birds.

    python vo/make_score_stones.py      (writes vo/s1/music.wav and vo/s1/sfx.wav)
"""
import sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_bed import NOTE, SR, add, env_exp, highpass, lowpass, pad, words  # noqa: E402
from make_score_monster import musicbox, piano, sparkle  # noqa: E402
import make_score_sword as S_  # noqa: E402
import make_score_mask2 as M2  # noqa: E402
import make_score_hero as H  # noqa: E402
import make_score_hero2 as H2  # noqa: E402
import make_score_hero3 as H3  # noqa: E402
import make_score_text as T  # noqa: E402
import make_score_comet as CM  # noqa: E402
import make_score_mirror as MR  # noqa: E402
import make_score_mirror4 as G  # noqa: E402
import make_score_words as WD  # noqa: E402

rng = np.random.default_rng(3131)
noise = lambda n: rng.standard_normal(n)
hash_ = S_.hash_

Dm = (38, [57, 62, 65, 69])
Bb = (46, [58, 62, 65, 70])
F = (41, [57, 60, 65, 69])
C = (48, [55, 60, 64, 67])
A7 = (45, [57, 61, 64, 67])
Gm = (43, [55, 58, 62, 67])
D = (38, [57, 62, 66, 69])
Bm = (47, [59, 62, 66, 71])
Gmaj = (43, [55, 59, 62, 67])
A = (45, [57, 61, 64, 69])
cello = lambda f, d: H3.bowed(f, d * 0.95, 0.2, 1.25)
violin = lambda f, d: H3.bowed(f, d * 0.95, 0.22, 0.85)
LAMENT = [[(0, 74, 1.0), (1, 72, 0.5), (1.5, 70, 0.5), (2, 69, 2.0)], [(0, 70, 1.0), (1, 69, 0.5), (1.5, 67, 0.5), (2, 69, 2.0)]]
HOPE = [[(0, 69, 1.0), (1, 74, 1.0), (2, 76, 1.0), (3, 78, 1.0)], [(0, 78, 1.5), (1.5, 76, 0.5), (2, 74, 2.0)]]


def bars(t0, t1, bpm):
    beat = 60 / bpm
    t, i = t0, 0
    while t < t1 - 0.2:
        yield t, i, beat
        t += 4 * beat
        i += 1


def music(S, total):
    L = int((total + 6) * SR)
    gtr, lead, bas, drm, pd, orch = (np.zeros((L, 2)) for _ in range(6))

    # --- A, B: the rule: plucked guitar in D minor, a low drone, music-box glints on the stones
    B1 = 88
    WD.arps(gtr, S["A01"] + 0.05, S["C01"], [Dm, Bb, F, A7], B1, 0.5, 0.85)
    WD.pads(pd, S["A01"], S["C01"], [Dm, Bb, F, A7], B1, 0.25)
    add(orch, M2.drone(NOTE(26), S["C01"] - S["A01"], 1.1), S["A01"], 0.45)
    WD.bass_line(bas, S["A04"], S["C01"], [Dm, Bb, F, A7], B1, 0.6)
    for k in ("A01", "A05", "B02"):
        add(orch, musicbox(NOTE(86), 1.6), S[k] + (0.7 if k == "A01" else 0.3), 0.22, pan=0.3)
        add(orch, musicbox(NOTE(81), 1.6), S[k] + (0.85 if k == "A01" else 0.45), 0.16, pan=-0.3)
    # --- C, D: Dad and the backpack: slow and heavy (cello, piano, a dull kick on his steps)
    B2 = 70
    for t, i, beat in bars(S["C01"], S["E01"], B2):
        root, ch = [Dm, Gm, Bb, A7][i % 4]
        add(orch, T.strings([NOTE(n - 12) for n in ch], 4 * beat + 0.6), t, 0.42)
        add(orch, piano(NOTE(root), 3.2, 0.6), t, 0.3)
        for b, m, ln in LAMENT[i % 2]:
            if t + b * beat < S["E01"] - 0.2:
                add(lead, cello(NOTE(m - 24), ln * beat), t + b * beat, 0.42, pan=-0.1)
        for k in (0, 2):
            if t + k * beat < S["E01"]:
                add(drm, G.kick(), t + k * beat, 0.5)
    # the garage: brief lift — a bright pluck run under the car lift
    for k, m in enumerate((62, 65, 69, 74, 77)):
        add(gtr, G.eguitar(NOTE(m + 12), 2.0, 1.0), S["D02"] + 0.4 + k * 0.17, 0.35)
    # --- E, F01: night, the bed: a tender piano with soft strings
    B3 = 64
    for t, i, beat in bars(S["E01"], S["F02"], B3):
        root, ch = [F, C, Dm, Bb][i % 4]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * beat + 0.8), t, 0.3)
        for k in range(4):
            if t + k * beat < S["F02"] - 0.2:
                add(orch, piano(NOTE([ch[0], ch[2], ch[1], ch[3]][k] + 12), 2.0, 0.5), t + k * beat, 0.2, pan=0.15 if k % 2 else -0.15)
    add(orch, S_.taiko(0.9, 40, 1.0), S["E04"] + 0.05, 0.35)  # the clunk lands in the music too
    # --- F02..F05: following him: tiptoeing plucks, a ticking pulse
    B4 = 96
    for t, i, beat in bars(S["F02"], S["G01"], B4):
        root, ch = [Dm, Dm, Bb, A7][i % 4]
        for k in range(8):
            tk = t + k * beat / 2
            if tk < S["G01"] - 0.1:
                add(gtr, MR.pluck(NOTE([ch[0], ch[2], ch[1], ch[2]][k % 4]), 0.25), tk, 0.4 if k % 2 == 0 else 0.25, pan=0.25 if k % 2 else -0.25)
                if k % 2:
                    add(drm, MR.tick(), tk, 0.25, pan=0.3)
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.55)
    # --- G, H, J: the wall and the truth: a rising lament (strings, piano, guitar, violin)
    B5 = 66
    for t, i, beat in bars(S["G01"], S["K01"], B5):
        root, ch = [Dm, Bb, F, C, Gm, Bb, A7, A7][i % 8]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * beat + 0.8), t, 0.38 + 0.03 * min(i, 6))
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.55)
        add(orch, piano(NOTE(root), 3.4, 0.6), t, 0.3)
        if t > S["H03"]:
            for b, m, ln in LAMENT[i % 2]:
                if t + b * beat < S["K01"] - 0.2:
                    add(lead, violin(NOTE(m), ln * beat), t + b * beat, 0.36, pan=0.12)
    WD.arps(gtr, S["G01"], S["K01"], [Dm, Bb, F, C, Gm, Bb, A7, A7], B5, 1.0, 0.7)
    add(orch, G.reverse_swell([NOTE(n + 12) for n in Dm[1]]), S["G04"] - 2.2, 0.35)  # the wall revealed
    # --- K, L: the storm: big drums, a driving string ostinato, rising to "And it held"
    B6 = 120
    t_hold = S["L07"]
    for t, i, beat in bars(S["K01"], t_hold, B6):
        root, ch = [Dm, Dm, Bb, A7][i % 4]
        for k in range(8):
            tk = t + k * beat / 2
            if tk < t_hold - 0.05:
                add(orch, S_.string_stab([NOTE(n) for n in ch[:3]], 0.16), tk, 0.24, pan=0.2 * ((k % 2) * 2 - 1))
                add(drm, S_.taiko(0.45, 56 + (k % 2) * 10), tk, (0.7 if k % 2 == 0 else 0.4))
        add(orch, T.strings([NOTE(n - 12) for n in ch], 4 * beat + 0.4), t, 0.5)
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.8)
    add(orch, M2.riser(t_hold - S["L03"]), S["L03"], 0.35)
    # "And it held": everything stops; one held chord, the hit
    S_.boom(t_hold + 0.02, orch, 0.7)
    add(orch, T.strings([NOTE(n) for n in (50, 57, 62, 65, 69)], S["M01"] - t_hold + 0.8), t_hold + 0.05, 0.55)
    # --- M, N: sunrise: warm D major, piano + guitar + strings, the hope theme; the end on a ringing chord
    B7 = 72
    end = total - 3.6
    for t, i, beat in bars(S["M01"], end, B7):
        root, ch = [D, Bm, Gmaj, A][i % 4]
        add(orch, T.strings([NOTE(n) for n in ch], 4 * beat + 0.8), t, 0.42)
        add(bas, G.bass(NOTE(root - 12), 4 * beat), t, 0.6)
        add(orch, piano(NOTE(root), 3.2, 0.65), t, 0.32)
        for b, m, ln in HOPE[i % 2]:
            if t + b * beat < end - 0.2:
                add(lead, G.lead(NOTE(m), ln * beat), t + b * beat, 0.45, pan=0.1)
    WD.arps(gtr, S["M01"], end, [D, Bm, Gmaj, A], B7, 0.5, 0.8)
    for k, m in enumerate((74, 78, 81, 86)):
        add(orch, musicbox(NOTE(m + 12), 2.4), S["N05"] + 0.3 + k * 0.32, 0.18)  # "no stone": a light glint instead of a clink
    for k, nn in enumerate(D[1] + [74]):
        add(gtr, G.eguitar(NOTE(nn + 12), 5.0, 0.85), end + k * 0.09, 0.45)
    add(orch, T.strings([NOTE(n) for n in (50, 57, 62, 66, 69)], 3.6), end, 0.45)
    # --- the sound
    g = H2.reverb(G.chorus(gtr.mean(1)), 3.6, 0.6)
    ld = H2.reverb(G.chorus(lead.mean(1), 0.002, 0.009, 0.5), 3.0, 0.55)
    p = H2.reverb(np.stack([lowpass(pd.mean(1), 1800)] * 2, 1), 3.0, 0.5)
    d = H2.reverb(drm, 1.2, 0.3)
    b = np.stack([lowpass(bas.mean(1), 600)] * 2, 1)
    o = H2.reverb(orch, 2.6, 0.4)
    buf = (g * 0.75 + ld * 0.75 + p * 0.35 + d * 0.6 + b * 0.55 + o * 0.85)[: int(total * SR)]
    m = buf.mean(1)
    win = int(2.0 * SR)
    rms = np.sqrt(np.convolve(m ** 2, np.ones(win) / win, mode="same") + 1e-10)
    target = np.median(rms[rms > 1e-4])
    gg = np.clip((target / rms) ** 0.4, 0.7, 1.6)
    gg = np.convolve(gg, np.ones(win // 2) / (win // 2), mode="same")
    buf *= gg[:, None]
    n = len(buf)
    fade = np.minimum(1, np.arange(n) / (0.02 * SR)) * np.minimum(1, (n - np.arange(n)) / (2.5 * SR))
    return buf * fade[:, None]


# ------------------------------------------------------------------ sound effects
def stone_clink(f=1900, k=1.0):
    """a stone knocking stone: a short woody click with a little ring"""
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) * 0.6 + np.sin(2 * np.pi * f * 2.3 * tt) * 0.25) * np.exp(-tt * 28) * k + highpass(noise(n), 2500) * np.exp(-tt * 60) * 0.4 * k


def stone_thud(k=1.0):
    n = int(0.5 * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (90 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) + lowpass(noise(n), 900) * np.exp(-tt * 25) * 0.6) * k


def rattle(dur=0.4):
    """stones shifting in a sack"""
    n0 = int(dur * SR)
    out = np.zeros(n0 + int(0.36 * SR))
    for i in range(7):
        c = stone_clink(1200 + 900 * hash_(i * 3.1), 0.35)
        j = int(hash_(i * 5.7) * n0)
        out[j: j + len(c)] += c
    return lowpass(out, 5000)


def heavy_steps(buf, t0, t1, rate=0.8, k=0.4):
    t = t0
    while t < t1:
        add(buf, stone_thud(0.6) * 0.6 + np.pad(S_.step(), (0, int(0.5 * SR) - len(S_.step())))[: int(0.5 * SR)], t, k)
        add(buf, rattle(0.35), t + 0.03, k * 0.6)
        t += rate


def siren(dur):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = 620 + 260 * np.sin(2 * np.pi * 0.35 * tt)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return lowpass(y, 2500) * np.minimum(1, tt / 1.0) * np.minimum(1, (dur - tt) / 0.5) * 0.4


def roar(dur, k=1.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    return (lowpass(noise(n), 500) * 0.8 + lowpass(highpass(noise(n), 400), 2500) * 0.35) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.4 * tt)) * np.minimum(1, tt / 0.6) * np.minimum(1, (dur - tt) / 0.4) * k


def crash(k=1.0):
    n = int(1.6 * SR)
    tt = np.arange(n) / SR
    return (lowpass(noise(n), 900) * np.exp(-tt * 2.5) + highpass(noise(n), 2000) * np.exp(-tt * 5) * 0.4) * np.minimum(1, tt / 0.04) * k


def owl():
    out = np.zeros(int(1.4 * SR))
    for o, f in ((0.0, 380), (0.35, 360), (0.55, 360)):
        n = int(0.28 * SR)
        tt = np.arange(n) / SR
        x = np.sin(2 * np.pi * f * (1 - 0.06 * tt) * tt) * np.sin(np.pi * tt / tt[-1]) ** 2
        i = int(o * SR)
        out[i: i + n] += lowpass(x, 900) * 0.5
    return out


def sfx(ws, S, total):
    buf = np.zeros((int((total + 4) * SR), 2))
    # the hook (0 s): a deep hit and the first stone's clink + sparkle
    add(buf, S_.taiko(1.0, 38, 1.0), 0.02, 0.55)
    add(buf, stone_clink(2100, 1.0), S["A01"] + 0.72, 0.7)
    add(buf, sparkle(84), S["A01"] + 0.7, 0.4)
    add(buf, stone_thud(0.6), S["A03"] + 0.6, 0.45)  # into the pocket
    add(buf, S_.whoosh(0.6), S["A04"] + 0.5, 0.35)  # the throw
    add(buf, stone_clink(2300, 0.8), S["A05"] + 0.05, 0.55)
    add(buf, sparkle(88), S["A05"] + 0.05, 0.3)
    add(buf, stone_clink(2900, 0.6), S["B02"] + 0.25, 0.55)  # Clink.
    for k in range(6):
        add(buf, rattle(0.3), S["B03"] + 0.2 + k * 0.25, 0.18, pan=(k % 3 - 1) * 0.4)
    heavy_steps(buf, S["B04"], S["C01"], 0.75, 0.25)
    heavy_steps(buf, S["C01"], S["D01"], 0.9, 0.5)
    # the garage: metal, the car creaking up
    add(buf, MR.clink(1400), S["D01"] + 0.3, 0.3)
    add(buf, T.creak(1.2), S["D02"] + 0.3, 0.45)
    add(buf, stone_thud(0.5), S["D02b"] + 0.2, 0.25)
    # the steps: creaking wood, heavy steps, the rail
    add(buf, T.creak(1.0), S["D03"] + 0.3, 0.3)
    heavy_steps(buf, S["D03"] + 0.4, S["E01"], 1.1, 0.5)
    # night: a blanket, the clunk
    add(buf, S_.cloth(0.8), S["E01"] + 0.2, 0.3)
    add(buf, stone_thud(1.0), S["E04"] + 0.15, 0.85)
    add(buf, rattle(0.4), S["E04"] + 0.2, 0.45)
    # following him: a door, his heavy steps, the boy's light steps, an owl, the bridge
    add(buf, T.creak(0.8), S["F02"] + 0.1, 0.25)
    heavy_steps(buf, S["F02"], S["G01"], 1.0, 0.35)
    WD.run_steps(S["F02"] + 0.3, S["F04"], buf, 0.55, 0.1, pan=0.3)
    add(buf, owl(), S["F03"] + 0.4, 0.18, pan=-0.5)
    add(buf, T.creak(1.1), S["F04"] + 0.2, 0.35)
    # the wall: the pack dropped, stones tumbling and being set
    add(buf, stone_thud(1.0), S["G01"] + 1.0, 0.6)
    for k in range(9):
        add(buf, stone_clink(1500 + 600 * hash_(k), 0.7), S["G01b"] + 0.15 + k * 0.09, 0.4, pan=0.2 * (hash_(k * 3) - 0.5))
    add(buf, stone_clink(1700, 1.0), S["G02"] + 0.55, 0.6)
    add(buf, stone_clink(1600, 1.0), S["J03"] + 0.9, 0.55)
    # the storm: thunder, sirens, the roaring flood, waves crashing on the wall, the wall groaning and cracking
    add(buf, T.thunder(3.0), S["K01"] + 0.85, 0.7)
    add(buf, T.thunder(3.0), S["K04"] + 0.35, 0.8)
    add(buf, T.thunder(3.0), S["L04"] + 0.1, 0.8)
    add(buf, T.thunder(3.0), S["L07"] + 0.05, 0.6)
    add(buf, roar(S["L07"] - S["K03"] + 0.5, 1.0), S["K03"], 0.55)
    for k in ("K04", "K05", "L03", "L05", "L07"):
        add(buf, crash(1.0), S[k] + 0.25, 0.7)
    add(buf, siren(S["L03"] - S["L01"] + 1.5), S["L01"], 0.35)
    add(buf, M2.riser(1.0) if hasattr(M2, "riser") else S_.whoosh(1.0), S["L03"] - 0.3, 0.2)
    add(buf, stone_thud(1.0), S["L03"] + 0.2, 0.6)
    add(buf, MR.glass_crack() * 0.5 + 0.0, S["L04"] + 0.1, 0.45)
    add(buf, stone_thud(1.0), S["L04"] + 0.3, 0.7)
    for k in range(4):
        add(buf, rattle(0.4), S["L05"] + 0.2 + k * 0.35, 0.4)
    # morning: birds, a soft wind; the empty pack's flap
    add(buf, S_.cloth(0.6), S["N01"] + 0.4, 0.3)
    add(buf, sparkle(95), S["N05"] + 0.2, 0.3)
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
        if kind in ("town", "school", "dawn"):
            put(S_.wind(d), 0.12)
            k, tt = 0, t0 + 0.2
            while tt < t1 - 0.3:
                add(buf, S_.bird(2400 + 900 * hash_(k * 2.3)), tt, 0.09, pan=0.6 * (hash_(k) - 0.5))
                tt += 0.8 + 0.9 * hash_(k * 5.1)
                k += 1
            if kind != "dawn":
                put(WD.crowd(d), 0.22 if kind == "school" else 0.14)
            else:
                put(MR.river(d), 0.12)
        elif kind == "home":
            put(WD.room(d), 0.08)
        elif kind == "bedroom":
            put(WD.room(d), 0.07)
            put(WD.crickets(d), 0.05, pan=-0.3)
            tt = t0 + 0.2
            while tt < t1 - 0.1:
                add(buf, MR.tick(), tt, 0.14, pan=0.3)
                tt += 1.0
        elif kind == "night":
            put(WD.crickets(d), 0.12, pan=0.2)
            put(S_.wind(d), 0.16)
            put(MR.river(d), 0.1)
        elif kind == "storm":
            put(MR.rain(d), 0.55)
            put(S_.wind(d), 0.35)
    plan = [("A01", "B01", "town"), ("B01", "B03", "home"), ("B03", "B04", "school"), ("B04", "D03", "town"), ("D03", "E01", "town"),
            ("E01", "F02", "bedroom"), ("F02", "K01", "night"), ("K01", "M01", "storm"), ("M01", None, "dawn")]
    for a, b, kind in plan:
        bed(S[a] - 0.25, (S[b] + 0.25) if b else total, kind)
    return buf[: int(total * SR)]


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    ws = words(root / "vo/s1/timings.json")
    S, total = H.shots(root / "src/planS.gen.ts")
    import sys
    if "--sfx-only" not in sys.argv:
        T.write(root / "vo/s1/music.wav", music(S, total), 0.85)
    T.write(root / "vo/s1/sfx.wav", sfx(ws, S, total) + ambience(S, total) * 0.6, 0.85)
    print(f"wrote vo/s1/music.wav + sfx.wav ({total:.2f} s)")
