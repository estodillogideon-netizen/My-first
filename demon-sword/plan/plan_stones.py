"""Shot plan of "The Lie Stones": every shot starts on a WORD of the voice-over.
Writes src/planS.gen.ts and plan/SHOTS_S.md.     python plan/plan_stones.py
Scenes (= light): town (the town by day, warm sun), school (the school yard), home (the kitchen, morning), porch (the
front steps, early morning), bedroom (the boy's room at night, one lamp), night (the town and the valley under the
moon), storm (the hill in the rain at night, lightning), dawn (the valley in the morning sun after the flood).
tr = how the shot comes IN: cut | fade (a dissolve) | zoom (a zoom-blur) | whip (a sideways whip-pan blur)
"""
import json
from pathlib import Path

FPS = 30
# id, (line, word, nth), scene, transition in, note
SHOTS = [
    ("A01", (1, "In", 1), "town", "cut", "the town street: people walking, some bent under sacks of stones; the boy among them"),
    ("A02", (1, "lie", 1), "town", "cut", "the hook: a man tells a lie and a stone pops into his hand"),
    ("A03", (1, "stone", 1), "town", "cut", "insert: the stone dropping into his coat pocket, the pocket sagging"),
    ("A04", (1, "Cold", 1), "town", "cut", "a woman throws a stone away; it is back in her hand"),
    ("A05", (1, "impossible", 1), "town", "cut", "the stone is back in her hand; she stares at it"),
    ("B01", (2, "Little", 1), "home", "fade", "a little boy in pyjamas tells his mom: I brushed my teeth"),
    ("B01b", (2, "I", 1), "home", "cut", "the little boy, toothbrush dry in his hand, grinning"),
    ("B02", (2, "teeth", 1), "home", "zoom", "insert: a tiny pebble appears in his pyjama pocket"),
    ("B03", (3, "Kids", 1), "school", "whip", "the school yard: kids with little pouches of pebbles"),
    ("B04", (3, "Grown-ups", 1), "town", "whip", "grown-ups trudging with heavy sacks over their shoulders"),
    ("C01", (4, "But", 1), "town", "fade", "Dad walks down the street, a huge backpack of stones, bent forward"),
    ("C02", (4, "backpack", 1), "town", "cut", "behind Dad: the straps cutting in, stones bulging out of the top"),
    ("C03", (4, "bends", 1), "town", "cut", "Dad, medium, jaw set, sweat on his brow"),
    ("D01", (5, "He's", 1), "town", "whip", "the garage: Dad, sleeves rolled, muscles"),
    ("D02", (5, "At", 1), "town", "cut", "Dad lifts the front of a car with his bare hands"),
    ("D02b", (5, "bare", 1), "town", "cut", "Dad grins under the car, muscles shaking a little"),
    ("D03", (5, "But", 1), "porch", "fade", "early morning: Dad at the foot of the front steps, the backpack on"),
    ("D04", (5, "barely", 1), "porch", "cut", "Dad hauls himself up a step, gripping the rail, shaking"),
    ("E01", (6, "Every", 1), "bedroom", "fade", "night: Dad sits on the boy's bed, the backpack still on"),
    ("E02", (6, "Dad,", 1), "bedroom", "cut", "the boy in bed, asking"),
    ("E03", (6, "He", 1), "bedroom", "cut", "Dad smiles: everything's fine, buddy"),
    ("E03b", (6, "Everything's", 1), "bedroom", "cut", "Dad, closer, the smile not reaching his eyes"),
    ("E04", (6, "hear", 1), "bedroom", "zoom", "insert: a stone drops into the backpack"),
    ("E05", (6, "Another", 1), "bedroom", "cut", "the boy's worried face"),
    ("F01", (7, "I", 1), "bedroom", "cut", "the boy awake in the dark, staring at the door"),
    ("F02", (8, "So", 1), "night", "fade", "the night street: the boy sneaks after Dad"),
    ("F03", (9, "He", 1), "night", "cut", "Dad walks past the last houses into the dark"),
    ("F04", (9, "across", 1), "night", "cut", "the old wooden bridge over the creek, moonlight on the water"),
    ("F05", (9, "up", 1), "night", "cut", "Dad climbs the hill; the boy hides behind a tree"),
    ("G01", (10, "And", 1), "night", "fade", "the hilltop under the moon: Dad swings the backpack down"),
    ("G01b", (10, "emptied", 1), "night", "cut", "Dad tips the backpack; stones tumble out"),
    ("G02", (10, "Stone", 1), "night", "cut", "insert: Dad's hands set a stone in place"),
    ("G03", (11, "He", 1), "night", "cut", "the boy peeks out from behind the tree"),
    ("G04", (11, "something", 1), "night", "cut", "the wall: stone on stone, rising out of the dark"),
    ("G05", (11, "Taller", 1), "night", "cut", "Dad beside the wall; it towers over him"),
    ("G06", (11, "Longer", 1), "night", "cut", "wide: the wall runs along the ridge into the distance, the river below, the town lights behind"),
    ("H01", (12, "Dad?", 1), "night", "cut", "the boy steps out of the shadows; Dad, by the wall, freezes and turns"),
    ("H03", (12, "His", 1), "night", "zoom", "insert: Dad's scraped, bleeding hands"),
    ("H04", (13, "The", 1), "night", "cut", "the river below, swollen, fast, almost at the top of its banks"),
    ("H05", (13, "mayor", 1), "night", "cut", "Dad, medium, quiet, the wall behind him"),
    ("H06", (13, "Everyone", 1), "night", "cut", "Dad, looking out at the river"),
    ("J01", (14, "But", 1), "night", "cut", "Dad kneels to the boy's height, hands on his shoulders"),
    ("J02", (14, "So", 1), "night", "cut", "the boy, eyes filling"),
    ("J02b", (14, "everything", 1), "night", "cut", "Dad, eyes wet, the moon behind him"),
    ("J03", (15, "Every", 1), "night", "cut", "Dad sets one more stone on the wall"),
    ("J04", (15, "And", 1), "night", "cut", "wide: father and son by the wall under the moon"),
    ("K01", (16, "That", 1), "storm", "fade", "rain starts falling on the wall, lightning"),
    ("K02", (16, "And", 1), "storm", "cut", "the town in pouring rain"),
    ("K03", (17, "The", 1), "storm", "cut", "the river roaring, white water"),
    ("K04", (17, "The", 2), "storm", "cut", "the flood smashes against the hill below the wall, spray"),
    ("K05", (17, "higher", 1), "storm", "cut", "the water climbing the wall"),
    ("L01", (18, "The", 1), "storm", "fade", "the town: windows lighting up, people running out in the rain"),
    ("L02", (18, "saw", 1), "storm", "cut", "townsfolk on the hill stare up at the wall"),
    ("L03", (19, "It", 1), "storm", "cut", "the wall shudders, water spurting through gaps"),
    ("L04", (19, "It", 2), "storm", "cut", "a crack splits across the stones"),
    ("L05", (19, "My", 1), "storm", "cut", "Dad throws his shoulder against the wall, straining"),
    ("L06", (19, "everything", 1), "storm", "cut", "the boy and the townsfolk push beside him"),
    ("L07", (20, "And", 1), "storm", "zoom", "a wave hits; lightning; the wall stands"),
    ("M01", (21, "In", 1), "dawn", "fade", "morning: the sun over the valley, the river calm, the stones shining wet"),
    ("M02", (21, "town", 1), "dawn", "cut", "the town below, dry and safe"),
    ("M03", (22, "People", 1), "dawn", "cut", "people standing on the wall, hugging, crying"),
    ("M04", (22, "Nobody", 1), "dawn", "cut", "an old woman touches the stones"),
    ("N01", (23, "Dad's", 1), "dawn", "fade", "insert: the backpack on the grass, empty and flat"),
    ("N01b", (23, "first", 1), "dawn", "cut", "Dad rolls his shoulders, light without it"),
    ("N02", (23, "He", 1), "dawn", "cut", "Dad stands up straight for the first time, the sunrise behind him"),
    ("N03", (24, "He", 1), "dawn", "cut", "Dad looks down at the boy"),
    ("N04", (24, "Everything's", 1), "dawn", "cut", "Dad, smiling: everything's fine, buddy"),
    ("N05", (25, "And", 1), "dawn", "cut", "insert: Dad's open hand; nothing appears"),
    ("N06", (25, "no", 1), "dawn", "fade", "the boy hugs Dad on top of the wall; the camera rises over the valley"),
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
    (root / "src" / "planS.gen.ts").write_text(
        "// generated by plan/plan_stones.py; do not edit\n"
        f"export const FPS = {FPS};\nexport const DURATION = {round(total * FPS)};\nexport const SYNTHETIC_VO = {str(synth).lower()};\n"
        f"export const SHOTS = {json.dumps(shots)} as const;\n"
        f"export const WORDS: [string, number, number, number][] = {json.dumps(ws)};\n", encoding="utf8")
    md = ["| id | start | len | scene | in | note |", "|---|---|---|---|---|---|"]
    md += [f"| {s['id']} | {s['t']:.2f} | {s['end'] - s['t']:.2f} | {s['scene']} | {s['tr']} | {s['note']} |" for s in shots]
    (root / "plan" / "SHOTS_S.md").write_text("\n".join(md) + "\n", encoding="utf8")
    lens = [s["end"] - s["t"] for s in shots]
    print(f"{len(shots)} shots, {total:.2f} s, mean shot {sum(lens) / len(lens):.2f} s, min {min(lens):.2f}, max {max(lens):.2f}")


if __name__ == "__main__":
    main("vo/s1/timings.json")
