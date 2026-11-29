"""Re-voice a finished film without moving its pictures: every line of a new (fuller) script is spoken by Piper at a
natural speed and placed at the START time of the same line in the old narration, its speed fitted (within limits) so
it fills that line's slot. The shots, cut on the old words, keep their timing.

    PIPER=... PIPER_MODEL=... python vo/make_voice_slots.py new_script.txt old_timings.json out.wav out_timings.json [total_s]
"""
import json, sys, tempfile, wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import make_voice2 as V  # noqa: E402

GAP = 0.07
LS_MIN, LS_MAX = 0.82, 1.12


def split(line):
    import re
    ss = [s for s in re.split(r'(?<!Mr\.)(?<=[.?!])["”]?\s+(?=["“A-Z])|(?<=[.?!]["”])\s+', line) if s]
    res, pos = [], 0
    for s in ss:
        i = line.index(s, pos)
        j = i + len(s)
        while j < len(line) and line[j] in "\"”":
            j += 1
        res.append(line[i:j])
        pos = j
    return res


def main(script, old_json, out_wav, out_json, total):
    lines = [l.strip() for l in Path(script).read_text(encoding="utf8").splitlines() if l.strip()]
    old = json.loads(Path(old_json).read_text(encoding="utf8"))["turns"]
    assert len(old) == len(lines), (len(old), len(lines))
    slots = [(tr["words"][0]["t"], tr["words"][-1]["end"]) for tr in old]
    SR = V.SR
    buf = np.zeros(int((total + 2) * SR), dtype=np.float32)
    turns, prev_end = [], 0.0
    with tempfile.TemporaryDirectory() as tmp:
        for li, (line, (s0, s1)) in enumerate(zip(lines, slots), 1):
            ss = split(line)
            nxt = slots[li][0] if li < len(slots) else total - 0.6
            room = max(0.5, nxt - 0.1 - s0)
            ls = 1.0
            for _ in range(4):
                clips = [V.synth(s, ls, tmp) for s in ss]
                dur = sum(len(c) for c in clips) / SR + GAP * (len(ss) - 1)
                want = min(room, max(s1 - s0, 0.5))
                if abs(dur - want) < 0.08:
                    break
                nls = min(LS_MAX, max(LS_MIN, ls * want / dur))
                if abs(nls - ls) < 1e-3:
                    break
                ls = nls
            t = max(s0, prev_end + 0.06)
            words = []
            for si, (s, c) in enumerate(zip(ss, clips)):
                if si:
                    t += GAP
                i0 = int(round(t * SR))
                buf[i0: i0 + len(c)] += c
                ws = s.split()
                for w, (a0, a1) in zip(ws, V.word_times(ws, c)):
                    words.append({"w": w, "t": round(t + a0, 3), "end": round(t + a1, 3)})
                t += len(c) / SR
            prev_end = t
            print(f"line {li:2d}: slot {s0:6.2f}-{s1:6.2f} ({s1 - s0:4.2f} s) -> {words[0]['t']:6.2f}-{t:6.2f} ({t - words[0]['t']:4.2f} s) ls {ls:.2f}")
            turns.append({"turn": li, "words": words})
    buf = buf[: int(total * SR)]
    Path(out_json).write_text(json.dumps({"synthetic": False, "source": "piper per-line, old slots", "turns": turns}, indent=1), encoding="utf8")
    pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    raw = Path(out_wav).with_suffix(".raw.wav")
    with wave.open(str(raw), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(pcm.tobytes())
    import subprocess
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "highpass=f=70,loudnorm=I=-14:TP=-1:LRA=11", "-ar", "48000", "-ac", "1", out_wav], check=True)
    raw.unlink()
    nw = sum(len(x["words"]) for x in turns)
    sp = sum(x["words"][-1]["end"] - x["words"][0]["t"] for x in turns)
    print(f"wrote {out_wav}: {nw} words, {nw / (sp / 60):.0f} wpm while speaking")


if __name__ == "__main__":
    a = sys.argv
    main(a[1], a[2], a[3], a[4], float(a[5]) if len(a) > 5 else 111.53)
