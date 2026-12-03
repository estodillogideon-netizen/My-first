#!/usr/bin/env python3
"""Replace frames of a rendered video with re-rendered stills (2026-12-03): after fixing a few shots, re-render only their
frames with stills.mjs (files f0123.png) and splice them in, keeping the audio.
usage: python3 src/engine/tools/splice.py in.mp4 <stills_dir> out.mp4"""
import sys, os, glob, subprocess, tempfile, shutil, re
src, sd, out = sys.argv[1:4]
tmp = tempfile.mkdtemp(prefix='splice_'); fr = os.path.join(tmp, 'f'); os.makedirs(fr)
subprocess.run(['ffmpeg', '-v', 'error', '-i', src, os.path.join(fr, '%05d.png')], check=True)   # ffmpeg numbers from 1
n = 0
for g in glob.glob(os.path.join(sd, 'f*.png')):
    i = int(re.search(r'f(\d+)\.png$', g).group(1)); dst = os.path.join(fr, f'{i + 1:05d}.png')
    if os.path.exists(dst): shutil.copy(g, dst); n += 1
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(fr, '%05d.png'), '-i', src, '-map', '0:v', '-map', '1:a?',
                '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', out], check=True)
shutil.rmtree(tmp); print(f'spliced {n} frames -> {out}')
