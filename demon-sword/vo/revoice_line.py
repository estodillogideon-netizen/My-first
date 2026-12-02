"""Re-voice ONE line of a finished narration in place: the new line (Joe, Piper) starts where the old one started and must
end before the next line; the rest of the voice is untouched. Updates the word timings of that line.

    PIPER=... PIPER_MODEL=... python vo/revoice_line.py voice.wav timings.json LINE "new text" out.wav out.json [ls]
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import make_voice2 as V  # noqa: E402
from make_voice_slots import split  # noqa: E402

GAP = 0.07


def read48(p):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).copy()


def main(voice, tj, line, text, out_wav, out_json, ls=0.897):
    d = json.loads(Path(tj).read_text(encoding="utf8"))
    turns = d["turns"]
    i = line - 1
    t0 = turns[i]["words"][0]["t"]
    prev_end = turns[i - 1]["words"][-1]["end"] if i > 0 else 0.0
    nxt = turns[i + 1]["words"][0]["t"] if i + 1 < len(turns) else None
    ss = split(text)
    with tempfile.TemporaryDirectory() as tmp:
        for _ in range(4):
            clips = [V.synth(s, ls, tmp) for s in ss]
            dur = sum(len(c) for c in clips) / V.SR + GAP * (len(ss) - 1)
            room = (nxt - 0.08 - t0) if nxt else dur
            if dur <= room:
                break
            ls *= room / dur * 0.995
    SR = V.SR
    seg = np.zeros(int((dur + 0.2) * SR), np.float32)
    words, t = [], 0.0
    for si, (s, c) in enumerate(zip(ss, clips)):
        if si:
            t += GAP
        j = int(round(t * SR))
        seg[j: j + len(c)] += c
        ws = s.split()
        for w, (a0, a1) in zip(ws, V.word_times(ws, c)):
            words.append({"w": w, "t": round(t0 + t + a0, 3), "end": round(t0 + t + a1, 3)})
        t += len(c) / SR
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "seg.wav"
        with wave.open(str(raw), "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(SR)
            f.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes())
        new = read48(subprocess.run(["true"]) and raw) if False else None
        hp = Path(tmp) / "seg_hp.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "highpass=f=70", "-ar", "48000", "-ac", "1", str(hp)], check=True)
        new = read48(hp)
    old = read48(voice)
    R = 48000
    a = int((prev_end + 0.02) * R)
    b = int(((nxt - 0.02) if nxt else len(old) / R) * R)
    ref = old[int(t0 * R): int(turns[i]["words"][-1]["end"] * R)]
    g = np.sqrt(np.mean(ref ** 2)) / max(1e-6, np.sqrt(np.mean(new[new != 0] ** 2)) if np.any(new) else 1)
    out = old.copy()
    out[a:b] = 0
    k = int(t0 * R)
    n = min(len(new), b - k)
    out[k: k + n] += new[:n] * g
    pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(R)
        f.writeframes(pcm.tobytes())
    turns[i] = {"turn": line, "words": words}
    d["turns"] = turns
    Path(out_json).write_text(json.dumps(d, indent=1), encoding="utf8")
    print(f"line {line}: {t0:.2f}-{words[-1]['end']:.2f} s (room to {nxt}), ls {ls:.3f}, gain {g:.2f}")
    print(" ".join(f"{w['w']}@{w['t']:.2f}" for w in words))


if __name__ == "__main__":
    a = sys.argv
    main(a[1], a[2], int(a[3]), a[4], a[5], a[6], float(a[7]) if len(a) > 7 else 0.897)
