"""X264 env overrides the rate flags (GitHub caps files at 100 MB: 2:14 needs -maxrate ~5200k).
120 fps chunks -> 60 fps: average each pair (2k, 2k+1), except a pair that straddles a cut: keep the new shot's frame (no ghost frame)."""
import json, os, subprocess, sys, numpy as np
concat, audio, cuts_f, out = sys.argv[1:5]
W, H = 1080, 1920; FS = W * H * 3 // 2
odd = {n for n in json.load(open(cuts_f)) if n % 2 == 1}
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', concat, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE, bufsize=FS * 4)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-i', audio,
  '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', *os.environ.get('X264', '-crf 19 -maxrate 9000k -bufsize 18000k').split(), '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', out], stdin=subprocess.PIPE)
def rd():
    b = dec.stdout.read(FS)
    return None if len(b) < FS else np.frombuffer(b, np.uint8)
k = 0; kept = 0
while True:
    a = rd(); b = rd()
    if a is None or b is None: break
    if 2 * k + 1 in odd: o = b; kept += 1
    else: o = ((a.astype(np.uint16) + b + 1) >> 1).astype(np.uint8)
    enc.stdin.write(o.tobytes()); k += 1
enc.stdin.close(); enc.wait(); dec.wait()
print('frames', k, 'cut pairs kept clean', kept)
