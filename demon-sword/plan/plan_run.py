"""Shot plan of "The Running Town": every shot starts on a WORD of the voice-over.
Writes src/planR.gen.ts and plan/SHOTS_R.md.     python plan/plan_run.py
Scenes (= light): day (the sunny street), kitchen (breakfast, morning), bedroom (night, one lamp), golden (the mansion
in the late-afternoon sun), night (the town and the mansion under the moon, street lamps), basement (the mayor's
basement, gold glow), dawn (the sand fireworks at sunrise), day2 (the next sunny day).
tr = how the shot comes IN: cut | fade (a dissolve) | zoom (a zoom-blur) | whip (a sideways whip-pan blur)
"""
import json
from pathlib import Path

FPS = 30
# id, (line, word, nth), scene, transition in, note
SHOTS = [
    ("A01", (1, "In", 1), "day", "cut", "the street: everybody running (kids, moms with strollers, grandpas with walkers); Leo among them"),
    ("A02", (1, "stop", 1), "day", "cut", "a man in a suit stops to look at his phone; gold sparkles rise off him, his hair turns grey"),
    ("A03", (1, "every", 1), "day", "cut", "the man, suddenly old, panics and hobbles off running"),
    ("B01", (2, "So", 1), "day", "whip", "low: running feet pound past along the sidewalk"),
    ("B02", (2, "Hus,", 1), "day", "cut", "joggers pass the camera, puffing, sweat flying"),
    ("B03", (2, "All", 1), "day", "cut", "the mailman runs from mailbox to mailbox"),
    ("B04", (3, "Kids", 1), "day", "cut", "kids with backpacks run to school"),
    ("B05", (3, "Moms", 1), "day", "cut", "a mom runs pushing a stroller"),
    ("B06", (3, "Grandpas", 1), "day", "cut", "a grandpa runs with his walker, clack clack"),
    ("C01", (4, "We", 1), "kitchen", "fade", "breakfast: the family on treadmills at the counter, eating cereal"),
    ("C02", (4, "even", 1), "bedroom", "fade", "night: Leo asleep on a treadmill, walking with his eyes shut, hugging his pillow"),
    ("D01", (5, "My", 1), "day", "whip", "Leo, medium, jogging along the sidewalk, yawning"),
    ("D02", (5, "I'm", 1), "day", "cut", "Leo jogs so slowly that a grandma with a walker overtakes him"),
    ("D03", (5, "laziest", 1), "day", "cut", "Leo, droopy, rolls his eyes as she passes"),
    ("E01", (6, "One", 1), "day", "fade", "morning in front of Leo's blue house: his shoelace is undone"),
    ("E02", (6, "stopped", 1), "day", "cut", "Leo stops and kneels on the sidewalk"),
    ("E03", (6, "Just", 1), "day", "cut", "insert: his hands tie the lace; gold sparkles start to rise off him"),
    ("E04", (6, "Five", 1), "day", "cut", "Leo kneeling, a golden glow swirling round him"),
    ("F01", (7, "When", 1), "day", "zoom", "Leo stands up: fifteen, taller, gangly"),
    ("F02", (7, "voice", 1), "day", "cut", "Leo grabs his throat, shocked"),
    ("F03", (7, "face", 1), "day", "cut", "Leo's face full of pimples (medium)"),
    ("F04", (7, "pants", 1), "day", "cut", "low: his pants way too short, white socks showing"),
    ("F05", (7, "I", 2), "day", "cut", "Leo, full body, a lanky teenager on the sidewalk"),
    ("G01", (8, "My", 1), "day", "cut", "Mom, jogging, screams"),
    ("G02", (8, "My", 2), "day", "cut", "his little sister laughs so hard she wobbles and almost stops"),
    ("G03", (9, "Never", 1), "day", "cut", "Mom jogs beside Leo, finger up, serious"),
    ("G04", (9, "Every", 1), "day", "cut", "Mom, sad: years never come back"),
    ("H01", (10, "But", 1), "golden", "whip", "Leo looks down the street at the golden mansion"),
    ("H02", (10, "mayor", 1), "golden", "cut", "the golden porch: the mayor in his golden rocking chair"),
    ("H03", (10, "Not", 1), "golden", "cut", "runners stream past the gate; the mayor doesn't move"),
    ("H04", (11, "He", 1), "golden", "cut", "the mayor rocking in his golden chair on the golden porch"),
    ("H04b", (11, "sipping", 1), "golden", "cut", "the mayor sips his lemonade"),
    ("H05", (11, "waving", 1), "golden", "cut", "the mayor waves at the runners, smug"),
    ("H06", (12, "sign", 1), "golden", "cut", "Leo jogs up to the gate and looks up at the pillar"),
    ("H06b", (12, "Born", 1), "golden", "cut", "insert: the gold plaque: MAYOR GRIMWOOD, BORN 1626"),
    ("H07", (12, "He's", 1), "golden", "cut", "Leo at the gate, jogging in place, stunned"),
    ("J01", (13, "So", 1), "night", "fade", "night: Leo and Maya run down the lamplit street toward the mansion"),
    ("J02", (13, "Hus,", 1), "night", "cut", "the two run through the open gate, puffing"),
    ("J03", (13, "My", 1), "night", "cut", "Maya, medium, running, her ponytail bouncing"),
    ("J04", (14, "Through", 1), "night", "cut", "they bend to the glowing basement window, jogging in place"),
    ("J05", (14, "we", 1), "basement", "cut", "over their shoulders, through the window: the basement"),
    ("J06", (14, "giant", 1), "basement", "cut", "the giant hourglass full of glowing golden sand"),
    ("J06b", (14, "glowing", 1), "basement", "cut", "the glowing golden sand trickling through the neck of the hourglass"),
    ("K01", (15, "Every", 1), "night", "cut", "in the street a woman stops; a ribbon of gold sand rises off her"),
    ("K02", (15, "their", 1), "basement", "cut", "the gold ribbon pours through a golden funnel into the hourglass"),
    ("K03", (16, "And", 1), "basement", "fade", "the mayor walks up to the hourglass with a crystal glass"),
    ("K04", (16, "poured", 1), "basement", "cut", "insert: gold sand pours from the tap into his glass"),
    ("K05", (16, "sand...", 1), "basement", "cut", "he drinks it; gold light on his face"),
    ("K06", (17, "He", 1), "night", "cut", "Leo and Maya at the window, horrified"),
    ("K07", (17, "stealing", 1), "basement", "cut", "the mayor laughs, glass raised, gold glow"),
    ("L01", (18, "Then", 1), "night", "cut", "Maya trips on the edge of the window well and falls"),
    ("L02", (18, "One,", 1), "night", "cut", "Maya on the ground, gold sparkles rising off her"),
    ("L03", (19, "She", 1), "night", "cut", "Maya stands up thirteen: taller, longer hair, shocked"),
    ("L04", (19, "three", 2), "basement", "zoom", "insert: three grains of gold drop into his glass"),
    ("M01", (20, "The", 1), "basement", "cut", "the mayor turns to the window"),
    ("M02", (20, "He", 1), "basement", "cut", "he smiles"),
    ("M03", (20, "Run", 1), "basement", "cut", "the mayor raises his glass to the window: run all you want"),
    ("M04", (20, "Everyone", 1), "night", "cut", "the kids back away from the window, scared"),
    ("N01", (21, "So", 1), "night", "whip", "Leo and Maya sprint down the street"),
    ("N02", (21, "Through", 1), "night", "cut", "Leo bangs on a front door, jogging in place"),
    ("N03", (21, "The", 1), "night", "cut", "Maya shouts at the houses; windows light up"),
    ("N04", (22, "And", 1), "night", "cut", "doors open; people come out jogging in their pyjamas"),
    ("N05", (22, "the", 2), "night", "cut", "wide: the whole town running together toward the mansion"),
    ("N06", (23, "Moms", 1), "night", "cut", "moms with strollers in the crowd"),
    ("N07", (23, "Grandpas", 1), "night", "cut", "grandpas with walkers keeping up"),
    ("N08", (23, "Hundreds", 1), "night", "cut", "low: hundreds of feet pounding the road"),
    ("N09", (23, "Hus,", 1), "night", "cut", "the crowd floods through the gate"),
    ("P01", (24, "The", 1), "night", "cut", "on the porch the mayor tries to run; he wobbles"),
    ("P02", (24, "But", 1), "night", "cut", "his stiff legs shake, creak, won't move"),
    ("P03", (24, "His", 1), "night", "cut", "the mayor topples back into his golden chair"),
    ("P04", (25, "We", 1), "basement", "whip", "Leo, Maya and the townsfolk push the hourglass"),
    ("P05", (25, "And", 1), "basement", "zoom", "the hourglass tips and shatters; gold bursts out"),
    ("Q01", (26, "The", 1), "dawn", "fade", "sunrise: golden sand shoots out of the mansion into the sky like fireworks"),
    ("Q01b", (26, "fireworks,", 1), "dawn", "cut", "the gold bursts high over the rooftops like fireworks"),
    ("Q02", (26, "every", 1), "dawn", "cut", "streams of gold rain down on the people in the street"),
    ("R01", (27, "I", 1), "dawn", "cut", "gold swirls round Leo; he shrinks back to ten"),
    ("R02", (27, "Maya", 1), "dawn", "cut", "Maya back to ten, laughing"),
    ("R03", (27, "Grandma", 1), "dawn", "cut", "Grandma's grey hair turns black; she cheers"),
    ("S01", (28, "And", 1), "dawn", "cut", "on the porch the mayor: a storm of gold swirls into him"),
    ("S02", (28, "Four", 1), "dawn", "zoom", "the mayor ancient: bald, a long white beard, wrinkled, bent double"),
    ("T01", (29, "Now", 1), "day2", "fade", "the next day: the ancient mayor jogs down the street with a walker, runners passing him"),
    ("T02", (29, "Very,", 1), "day2", "cut", "the mayor, medium, puffing, very very slowly"),
    ("U01", (30, "And", 1), "day2", "cut", "Leo, ten again, running down the sidewalk"),
    ("U02", (30, "But", 1), "day2", "cut", "Leo hops along on one foot, tying his shoe while running"),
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
    (root / "src" / "planR.gen.ts").write_text(
        "// generated by plan/plan_stones.py; do not edit\n"
        f"export const FPS = {FPS};\nexport const DURATION = {round(total * FPS)};\nexport const SYNTHETIC_VO = {str(synth).lower()};\n"
        f"export const SHOTS = {json.dumps(shots)} as const;\n"
        f"export const WORDS: [string, number, number, number][] = {json.dumps(ws)};\n", encoding="utf8")
    md = ["| id | start | len | scene | in | note |", "|---|---|---|---|---|---|"]
    md += [f"| {s['id']} | {s['t']:.2f} | {s['end'] - s['t']:.2f} | {s['scene']} | {s['tr']} | {s['note']} |" for s in shots]
    (root / "plan" / "SHOTS_R.md").write_text("\n".join(md) + "\n", encoding="utf8")
    lens = [s["end"] - s["t"] for s in shots]
    print(f"{len(shots)} shots, {total:.2f} s, mean shot {sum(lens) / len(lens):.2f} s, min {min(lens):.2f}, max {max(lens):.2f}")


if __name__ == "__main__":
    main("vo/r1/timings.json")
