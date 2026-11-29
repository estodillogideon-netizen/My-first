"""Shot plan of "I Can See Everyone's Last Words": every shot starts on a WORD of the voice-over.
Writes src/planW.gen.ts and plan/SHOTS_W.md.     python plan/plan_words.py
Scenes (= light): day (the town in warm afternoon sun), school (the school yard by day), home (the kitchen in the
morning sun), bedroom (Kai's room at night, a warm lamp), market (the plaza market by day), dusk (Mom's flower shop at
sunset), night (the street at night under the lamps), mirror (what Kai's bedroom mirror shows, night).
tr = how the shot comes IN: cut | fade (a dissolve) | zoom (a zoom-blur) | whip (a sideways whip-pan blur)
"""
import json
from pathlib import Path

FPS = 30
# id, (line, word, nth), scene, transition in, note
SHOTS = [
    ("A01", (1, "Above", 1), "day", "cut", "the town street: everyone walking with their last words floating above their heads; Kai among them"),
    ("A02", (1, "I", 1), "day", "cut", "Kai, medium, looking up at the words drifting over the crowd"),
    ("A03", (1, "last", 1), "day", "cut", "two passers-by and their words up close"),
    ("A04", (1, "ever", 1), "day", "zoom", "Kai walks on, the words bobbing round him"),
    ("B01", (2, "Nobody", 1), "day", "fade", "people walk under their own words and never look up"),
    ("B02", (2, "Only", 1), "day", "cut", "Kai, medium: a small lonely smile"),
    ("B03", (2, "They", 1), "day", "cut", "low: the words against the sky like little clouds, petals drifting"),
    ("B03b", (2, "all", 1), "day", "cut", "a girl skips under her words; a man reads a paper under his"),
    ("B04", (2, "like", 1), "day", "cut", "high wide over the street: words dotting the crowd"),
    ("C01", (3, "My", 1), "school", "fade", "the school yard: Leo runs up to Kai, waving"),
    ("C01b", (3, "words", 1), "school", "cut", "Leo throws an arm round Kai, laughing"),
    ("C02", (3, "Hold", 1), "school", "cut", "Leo, medium, grinning: HOLD MY HAND above him"),
    ("C03", (4, "Rex", 1), "school", "whip", "Rex the bully, arms crossed against the wall, cap backwards"),
    ("C04", (4, "I'm", 1), "school", "cut", "Rex, medium, scowling: I'M SORRY above him"),
    ("D01", (5, "Mister", 1), "day", "whip", "the bakery front: Mister Pak behind his counter of bread"),
    ("D02", (5, "One", 1), "day", "cut", "Mister Pak, medium, munching a cookie: ONE MORE COOKIE"),
    ("D03", (6, "And", 1), "day", "whip", "Grandma on the bench in front of her house waves at Kai"),
    ("D04", (6, "There", 1), "day", "cut", "Grandma, medium, smiling: THERE YOU ARE"),
    ("E01", (7, "They", 1), "day", "fade", "the street again: the same words over the same heads"),
    ("E02", (7, "So", 1), "day", "cut", "Kai walks, hands in pockets, eyes down, the words all round him"),
    ("F01", (8, "Except", 1), "bedroom", "fade", "night: Mom sits on Kai's bed and tucks him in"),
    ("F02", (8, "I", 1), "bedroom", "cut", "Mom, medium, a soft smile: I LOVE YOU, KAI in gold"),
    ("F03", (8, "Every", 2), "bedroom", "cut", "Kai in bed, smiling up at her words"),
    ("G01", (9, "Until", 1), "home", "fade", "morning: the kitchen in the sun, Mom at the counter, her back to us"),
    ("G02", (10, "Mom's", 1), "home", "cut", "Kai stops in the doorway, his backpack on"),
    ("G03", (10, "said", 1), "home", "cut", "Mom turns with her mug, smiling: RUN. HE'S BEHIND YOU. in red"),
    ("G04", (10, "behind", 1), "home", "zoom", "Kai, medium, frozen in shock"),
    ("H01", (11, "I", 1), "school", "whip", "the school gate: kids go in, Kai turns away"),
    ("H02", (11, "followed", 1), "day", "cut", "Kai trails Mom down the street"),
    ("H03", (11, "To", 2), "market", "whip", "the market: Mom picks apples, Kai glued to her side"),
    ("H04", (11, "To", 3), "day", "whip", "the bus stop: the bus pulls in, Mom and Kai"),
    ("H05", (11, "To", 4), "dusk", "whip", "Mom's flower shop: Mom in her apron, Kai on the step watching"),
    ("J01", (12, "And", 1), "market", "fade", "the market: in the background, a man in a gray hood"),
    ("J02", (12, "there", 1), "day", "cut", "the hooded man across the street, his face in shadow"),
    ("J03", (12, "Always", 1), "day", "cut", "at the bus stop, the hood behind them again"),
    ("J04", (12, "Always", 2), "dusk", "cut", "Kai looks back from the flower shop: the hood under a cherry tree"),
    ("K01", (13, "I", 1), "dusk", "cut", "Kai tugs Mom's sleeve and points"),
    ("K02", (13, "She", 1), "dusk", "cut", "Mom laughs, the red words still above her"),
    ("K03", (13, "Nobody's", 1), "dusk", "cut", "the cherry tree: nobody there"),
    ("L01", (14, "That", 1), "night", "fade", "night: Mom and Kai walk home hand in hand under the lamps"),
    ("L02", (14, "street", 1), "night", "cut", "the empty street ahead, pools of lamp light"),
    ("L03", (14, "Just", 1), "night", "cut", "Mom and Kai, medium, walking; her red words"),
    ("L04", (14, "footsteps", 1), "night", "cut", "low: a pair of boots stepping out of the dark behind them"),
    ("M01", (15, "I", 1), "night", "cut", "Kai turns round"),
    ("M02", (15, "The", 1), "night", "cut", "the hooded man running at us out of the dark"),
    ("M03", (15, "running", 1), "night", "zoom", "Kai, medium, terrified"),
    ("M04", (16, "Mom", 1), "night", "cut", "Mom screams, reaching for Kai, her words pulsing red"),
    ("M05", (16, "He's", 1), "night", "cut", "wide: the man closing in behind Kai"),
    ("M06", (17, "Her", 1), "night", "zoom", "Mom's red words over her, flickering"),
    ("N01", (18, "But", 1), "night", "cut", "the man reaches past Kai"),
    ("N02", (18, "pushed", 1), "night", "cut", "he shoves Mom and Kai to the pavement"),
    ("N03", (18, "Both", 1), "night", "cut", "Mom and Kai land on the pavement"),
    ("N04", (19, "And", 1), "night", "cut", "a dark truck with no lights tears down the street"),
    ("N05", (19, "hit", 1), "night", "cut", "the truck sweeps through where the man stood; a white flash"),
    ("P01", (20, "Mom", 1), "night", "fade", "Mom on the pavement, alive, holding Kai"),
    ("P02", (20, "Above", 1), "night", "cut", "Mom, medium: her red words shiver and break"),
    ("P02b", (20, "changed", 1), "night", "cut", "her words break into sparks and re-form"),
    ("P03", (20, "I", 1), "night", "cut", "her words turn gold again: I LOVE YOU, KAI"),
    ("Q01", (21, "I", 1), "night", "cut", "Kai runs to the man lying in the road"),
    ("Q02", (21, "His", 1), "night", "cut", "Kai kneels; the man's hood falls back"),
    ("Q03", (22, "He", 1), "night", "cut", "the man's face: Kai's eyes, grown up"),
    ("Q04", (22, "My", 1), "night", "cut", "Kai, medium: the same hair, frozen"),
    ("Q05", (22, "wrist", 1), "night", "cut", "insert: the man's wrist, an old faded yellow bracelet"),
    ("Q05b", (22, "Mom", 1), "night", "cut", "Kai lifts his own wrist: the same yellow bracelet, bright and new"),
    ("Q06", (22, "Old", 1), "night", "cut", "insert: the two bracelets side by side, one bright, one old and faded"),
    ("R01", (23, "He", 1), "night", "cut", "the man smiles up at Kai"),
    ("R02", (23, "whispered", 1), "night", "cut", "his words above him: MOM... IT WAS ME.; Mom behind Kai"),
    ("R03", (23, "it", 1), "night", "cut", "Mom, medium, her hand over her mouth"),
    ("R04", (24, "Then", 1), "night", "fade", "the man turns into golden light"),
    ("R05", (24, "gone", 1), "night", "cut", "the light rises into the night sky over the street"),
    ("S01", (25, "That", 1), "bedroom", "fade", "Kai's room: he walks to the mirror on the wall"),
    ("S02", (25, "looked", 1), "mirror", "cut", "in the mirror: Kai, the lamp behind him"),
    ("S03", (25, "For", 1), "mirror", "cut", "words fading in above his reflection"),
    ("S03b", (25, "could", 1), "mirror", "cut", "Kai, medium in the mirror, staring up above his own head"),
    ("S04", (26, "Mom", 1), "mirror", "zoom", "the words read MOM, IT WAS ME. Kai's eyes fill"),
    ("T01", (27, "Now", 1), "bedroom", "fade", "Kai looks down at the yellow bracelet on his wrist"),
    ("T01b", (27, "how", 1), "bedroom", "cut", "Kai, medium, wipes his eyes; a small brave smile"),
    ("T02", (27, "And", 1), "bedroom", "cut", "Kai at Mom's door: she sleeps; he smiles, brave"),
    ("T03", (27, "save", 1), "night", "fade", "the house at night, the window lit; the camera rises into the stars"),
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
    (root / "src" / "planW.gen.ts").write_text(
        "// generated by plan/plan_words.py; do not edit\n"
        f"export const FPS = {FPS};\nexport const DURATION = {round(total * FPS)};\nexport const SYNTHETIC_VO = {str(synth).lower()};\n"
        f"export const SHOTS = {json.dumps(shots)} as const;\n"
        f"export const WORDS: [string, number, number, number][] = {json.dumps(ws)};\n", encoding="utf8")
    md = ["| id | start | len | scene | in | note |", "|---|---|---|---|---|---|"]
    md += [f"| {s['id']} | {s['t']:.2f} | {s['end'] - s['t']:.2f} | {s['scene']} | {s['tr']} | {s['note']} |" for s in shots]
    (root / "plan" / "SHOTS_W.md").write_text("\n".join(md) + "\n", encoding="utf8")
    lens = [s["end"] - s["t"] for s in shots]
    print(f"{len(shots)} shots, {total:.2f} s, mean shot {sum(lens) / len(lens):.2f} s, min {min(lens):.2f}, max {max(lens):.2f}")


if __name__ == "__main__":
    main("vo/w1/timings.json")
