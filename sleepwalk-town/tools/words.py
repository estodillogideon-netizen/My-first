"""Sleepwalk Town: aligned raw words -> processed (speed 1.25) times with music pauses inserted after some lines.
Returns words [[text, t0, t1, line]] and the cut list [(src_cut_s, pause_s)]."""
import json, re
ROOT = '/home/user/My-first'
SPEED = 1.25
PAUSE = {1: 1.6, 7: 1.0, 15: 1.2, 19: 2.2, 20: 0.8}   # line number -> seconds of music after it
def load():
    al = [(re.sub(r'\(\d\)', '', w), a / SPEED, b / SPEED) for w, a, b in json.load(open(f'{ROOT}/sleepwalk-town/voice_align_raw.json')) if not w.startswith('<') and w != '[NOISE]']
    lines = [l.strip() for l in open(f'{ROOT}/sleepwalk-town/SCRIPT_v1_spoken.txt').read().splitlines() if l.strip()]
    words, i, segs = [], 0, []
    for n, l in enumerate(lines, 1):
        toks = [t for t in l.split() if re.search(r"[A-Za-z']", t)]; seg = al[i:i + len(re.findall(r"[A-Za-z']+", l))]; i += len(seg); k = 0
        segs.append((seg[0][1], seg[-1][2]))
        for t in toks:
            m = len(re.findall(r"[A-Za-z']+", t)); words.append([t, seg[k][1], seg[k + m - 1][2], n]); k += m
    cuts = [((segs[n - 1][1] + segs[n][0]) / 2, p) for n, p in sorted(PAUSE.items())]
    def shift(t): return t + sum(p for c, p in cuts if t > c)
    out = [[w, round(shift(a), 3), round(shift(b), 3), n] for w, a, b, n in words]
    return out, cuts
if __name__ == '__main__':
    W, cuts = load(); last = 0
    for w in W:
        if w[3] != last: print(); print('%2d %6.2f' % (w[3], w[1]), end=' '); last = w[3]
        print('%s@%.2f' % (w[0], w[1]), end=' ')
    print(); print('end', W[-1][2], cuts)
