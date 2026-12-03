"""Shot plan of "The Game Town": every shot starts on a WORD of the voice-over.
Writes src/planG.gen.ts and plan/SHOTS_G.md.     python plan/plan_game.py
Scenes (= light): day (Main Street in the sun), school (the school outside, morning), home (the kitchen), class (a
classroom), hall (the school hallway), dusk (Main Street after school, golden), arcade (the dark old arcade, neon and the
glowing machine), glow (the school bursting with light).
tr = how the shot comes IN: cut | fade | zoom | whip
"""
import json
from pathlib import Path

FPS = 30
SHOTS = [
    ("A01", (1, "In", 1), "day", "cut", "Main Street: kids with green health bars over their heads walk among grown-ups (no bars)"),
    ("A02", (1, "every", 1), "day", "cut", "a group of kids on the sidewalk, their bars floating"),
    ("A03", (1, "health", 1), "day", "cut", "a kid, medium, his bar over his head"),
    ("A04", (1, "Just", 1), "day", "zoom", "insert: the bar: a heart and 100"),
    ("B01", (2, "Fall", 1), "day", "whip", "a kid tips off his bike on the street: -10"),
    ("B02", (2, "A", 1), "home", "fade", "Mom hugs Max in the kitchen: +20"),
    ("B03", (3, "Step", 1), "home", "cut", "Max steps on a Lego and hops: -15"),
    ("B04", (3, "Eat", 1), "home", "cut", "Max eats broccoli, grimacing: +5"),
    ("B05", (4, "And", 1), "class", "fade", "a kid at his desk, his bar draining to zero, flashing red"),
    ("B06", (4, "you", 1), "class", "cut", "the kid falls asleep on his desk: Zzz"),
    ("B07", (5, "Grown-ups", 1), "class", "cut", "the teacher walks between the desks, not seeing the bars"),
    ("B08", (5, "Only", 1), "class", "cut", "two kids glance at each other's bars"),
    ("B09", (5, "So", 1), "school", "whip", "kids streaming into Maple Hill School, bars bobbing"),
    ("C01", (6, "My", 1), "school", "cut", "Max on the school steps, medium, a full green bar"),
    ("C02", (6, "And", 1), "school", "cut", "Max hops up the steps, his bar sparkling full"),
    ("C03", (6, "Until", 1), "hall", "zoom", "the hallway: kids part; someone big at the far end"),
    ("D01", (7, "Brick", 1), "hall", "cut", "Brick: the biggest kid, a gold bar, cracking his knuckles"),
    ("D02", (7, "Maple", 1), "school", "cut", "wide: Maple Hill School, buses out front"),
    ("D03", (7, "And", 1), "hall", "cut", "Brick smirks, leaning on the lockers"),
    ("D04", (7, "He", 2), "hall", "cut", "red health streams from a kid into Brick's bar"),
    ("E01", (8, "One", 1), "hall", "cut", "Brick shoves a kid into the lockers: -30"),
    ("E02", (8, "Plus", 1), "hall", "cut", "+30 pops over Brick, the stream flowing into him"),
    ("E03", (9, "Every", 1), "class", "fade", "a classroom of kids asleep on their desks, Zzz everywhere"),
    ("E04", (9, "And", 1), "hall", "cut", "Brick walks the hallway, everyone flinching away"),
    ("E05", (9, "It", 1), "hall", "zoom", "insert: Brick's bar, long and gold"),
    ("F01", (10, "Then", 1), "hall", "cut", "Brick looms over Max at his locker"),
    ("F02", (10, "Minus", 1), "hall", "cut", "the shove: Max hits the lockers: -40"),
    ("F03", (10, "My", 1), "hall", "cut", "Max slumps, his bar red and flashing"),
    ("G01", (11, "\"Every", 1), "hall", "cut", "Zoe helps Max up off the floor"),
    ("G02", (11, "said", 1), "hall", "cut", "Zoe, medium, glasses, determined"),
    ("G03", (11, "\"We", 1), "hall", "cut", "Zoe and Max, two-shot, a plan"),
    ("H01", (12, "So", 1), "dusk", "whip", "after school: they run down Main Street in the golden light"),
    ("H02", (12, "old", 1), "dusk", "cut", "the old arcade: PIXEL PALACE, boarded up"),
    ("H03", (12, "Closed", 1), "arcade", "fade", "inside: dust, dark rows of dead machines"),
    ("H04", (13, "But", 1), "arcade", "cut", "one machine at the back is glowing"),
    ("H05", (13, "And", 1), "arcade", "cut", "their faces lit by the screen"),
    ("H06", (13, "\"Combo", 1), "arcade", "zoom", "insert: the screen: COMBO MODE / GIVE, DON'T TAKE"),
    ("J01", (14, "Zoe", 1), "arcade", "cut", "Zoe high-fives Max: +10"),
    ("J02", (14, "The", 1), "arcade", "cut", "the screen flashes: COMBO x2"),
    ("J03", (15, "She", 1), "arcade", "cut", "another high five: +20"),
    ("J04", (15, "\"Combo,", 1), "arcade", "zoom", "COMBO x4: both their bars glow"),
    ("J05", (16, "Health", 1), "arcade", "cut", "Max looks at his glowing hand"),
    ("J06", (16, "It", 1), "arcade", "cut", "Zoe and Max grin, their bars climbing"),
    ("J07", (16, "And", 1), "arcade", "cut", "insert: the light grows as it passes between their hands"),
    ("K01", (17, "The", 1), "school", "fade", "the next morning: buses, kids arriving at Maple Hill"),
    ("K02", (17, "biggest", 1), "hall", "cut", "Max and Zoe in the hallway, ready"),
    ("K03", (18, "High", 1), "hall", "cut", "Max high-fives a kid: COMBO x2"),
    ("K04", (18, "A", 1), "hall", "cut", "Zoe hugs a sad kid: x4"),
    ("K05", (18, "A", 2), "hall", "cut", "a kid thanks another: x8"),
    ("K06", (18, "The", 1), "hall", "cut", "wide: the whole hallway high-fiving, pop-ups everywhere"),
    ("L01", (19, "Sleeping", 1), "class", "cut", "the sleeping kids wake up, the Zzz pop"),
    ("L02", (19, "Bars", 1), "hall", "cut", "bars turn green"),
    ("L03", (19, "then", 1), "hall", "cut", "then gold"),
    ("L04", (19, "then", 2), "hall", "cut", "then rainbow: kids cheering"),
    ("M01", (20, "Then", 1), "hall", "cut", "the doors bang open: Brick walks in"),
    ("M02", (20, "Ready", 1), "hall", "cut", "Brick cracks his knuckles"),
    ("M03", (21, "And", 1), "hall", "cut", "Max steps out to face him"),
    ("M04", (21, "I", 1), "hall", "cut", "insert: Brick's bar up close: a wall of gold"),
    ("M04b", (21, "full", 1), "hall", "cut", "Brick, medium, his huge gold bar humming over him"),
    ("M05", (21, "But", 1), "hall", "cut", "the gold flickers: underneath, his own bar, a tiny red sliver"),
    ("M06", (21, "His", 3), "hall", "cut", "Brick's face: tired, sad behind the tough look"),
    ("N01", (22, "Nobody", 1), "hall", "cut", "Brick alone in the crowd, looking down"),
    ("N02", (22, "So", 1), "hall", "cut", "Brick's fists clench"),
    ("N03", (23, "I", 1), "hall", "cut", "Max holds out his hand, smiling: combo?"),
    ("N05", (24, "He", 1), "hall", "cut", "Brick stares; the whole hallway holds its breath"),
    ("N06", (24, "Then", 1), "hall", "cut", "the high five"),
    ("P01", (25, "\"Combo,", 1), "hall", "zoom", "COMBO x1000"),
    ("P02", (25, "The", 1), "glow", "cut", "the school bursts with light from every window"),
    ("Q01", (26, "Now", 1), "school", "fade", "the school steps: Brick with a huge rainbow bar, kids round him, smiling"),
    ("Q02", (26, "And", 1), "school", "cut", "Brick laughs with Max and Zoe"),
    ("R01", (27, "And", 1), "dusk", "fade", "Main Street at sunset: Max and Zoe walk past the arcade"),
    ("R02", (27, "It", 1), "dusk", "cut", "Max high-fives Zoe; COMBO x2 pops; they walk on"),
]


def load(p):
    d = json.loads(Path(p).read_text(encoding="utf8"))
    return [{"turn": tr["turn"], "w": w["w"], "t": w["t"], "end": w["end"]} for tr in d["turns"] for w in tr["words"]], d.get("synthetic", False)


def find(words, turn, word, nth=1):
    k = 0
    for w in words:
        if w["turn"] == turn and w["w"].lower().strip('.,!?;:"“”') == word.lower().strip('.,!?;:"'):
            k += 1
            if k == nth:
                return w
    raise SystemExit(f"anchor not found: turn {turn} word {word!r} #{nth}")


def main(p):
    words, synth = load(p)
    total = words[-1]["end"] + 1.3
    shots = []
    for i, (sid, (tn, wd, nth), scene, tr, note) in enumerate(SHOTS):
        t0 = 0.0 if i == 0 else find(words, tn, wd, nth)["t"]
        shots.append({"id": sid, "t": round(round(t0 * FPS) / FPS, 4), "scene": scene, "tr": tr, "note": note})
    for a, b in zip(shots, shots[1:] + [{"t": round(total * FPS) / FPS}]):
        a["end"] = b["t"]
    for s in shots:
        if s["end"] - s["t"] < 0.6 or s["end"] - s["t"] > 2.3:
            print(f"WARN {s['id']} {s['end'] - s['t']:.2f} s")
    if any(b["t"] <= a["t"] for a, b in zip(shots, shots[1:])):
        raise SystemExit("shots out of order")
    root = Path(__file__).resolve().parent.parent
    ws = [[w["w"], w["t"], w["end"], w["turn"]] for w in words]
    (root / "src" / "planG.gen.ts").write_text(
        "// generated by plan/plan_game.py; do not edit\n"
        f"export const FPS = {FPS};\nexport const DURATION = {round(total * FPS)};\nexport const SYNTHETIC_VO = {str(synth).lower()};\n"
        f"export const SHOTS = {json.dumps(shots)} as const;\n"
        f"export const WORDS: [string, number, number, number][] = {json.dumps(ws)};\n", encoding="utf8")
    md = ["| id | start | len | scene | in | note |", "|---|---|---|---|---|---|"]
    md += [f"| {s['id']} | {s['t']:.2f} | {s['end'] - s['t']:.2f} | {s['scene']} | {s['tr']} | {s['note']} |" for s in shots]
    (root / "plan" / "SHOTS_G.md").write_text("\n".join(md) + "\n", encoding="utf8")
    lens = [s["end"] - s["t"] for s in shots]
    print(f"{len(shots)} shots, {total:.2f} s, mean shot {sum(lens) / len(lens):.2f} s, min {min(lens):.2f}, max {max(lens):.2f}")


if __name__ == "__main__":
    main("vo/g1/timings.json")
