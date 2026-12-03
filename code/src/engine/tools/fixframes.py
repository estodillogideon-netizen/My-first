#!/usr/bin/env python3
"""Find and repair broken frames in a rendered preview (2026-12-03).
Cloud renders with several frames at once (--concurrency > 1, software GL) sometimes return a frame whose picture is
tiled / repeated or missing parts. A broken frame differs a lot from BOTH neighbours while the neighbours agree.
usage: VIDEO=<id> python3 src/engine/tools/fixframes.py out/<video>.mp4 [comp=Preview]
-> re-renders every suspect frame alone (stills.mjs), replaces it if it differs, writes out/<video>_fixed.mp4 + a report."""
import sys, os, subprocess, tempfile, glob, shutil
import numpy as np
from PIL import Image
src = sys.argv[1]; comp = sys.argv[2] if len(sys.argv) > 2 else 'Preview'
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
tmp = tempfile.mkdtemp(prefix='fixframes_'); fr = os.path.join(tmp, 'f'); os.makedirs(fr)
subprocess.run(['ffmpeg', '-v', 'error', '-i', src, os.path.join(fr, '%05d.png')], check=True)
fs = sorted(glob.glob(fr + '/*.png'))
F = np.stack([np.asarray(Image.open(f).convert('L').resize((54, 96))).astype(float) for f in fs])
def sus(i):
    a, b, c = np.abs(F[i] - F[i - 1]).mean(), np.abs(F[i] - F[i + 1]).mean(), np.abs(F[i - 1] - F[i + 1]).mean()
    return a > 5 and b > 5 and c < 0.6 * min(a, b)
bad = [i for i in range(1, len(F) - 1) if sus(i)]
print(f'{len(fs)} frames, {len(bad)} suspect: {bad}')
fixed = []
if bad:
    re_dir = os.path.join(tmp, 're')
    subprocess.run(['node', 'src/engine/tools/stills.mjs', root, 'src/index.ts', comp, re_dir, ','.join(map(str, bad))], cwd=root, check=True)
    for i in bad:
        g = os.path.join(re_dir, f'f{i:04d}.png'); v = fs[i]
        a = np.asarray(Image.open(g).convert('RGB')).astype(float); b = np.asarray(Image.open(v).convert('RGB')).astype(float)
        if np.abs(a - b).mean() > 3: Image.open(g).convert('RGB').save(v); fixed.append(i)
print(f'replaced {len(fixed)} broken frames: {fixed}')
out = src[:-4] + '_fixed.mp4'
cmd = ['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(fr, '%05d.png')]
has_audio = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip()
if has_audio: cmd += ['-i', src, '-map', '0:v', '-map', '1:a', '-c:a', 'copy']
cmd += ['-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', out]
subprocess.run(cmd, check=True); shutil.rmtree(tmp); print('wrote', out)
