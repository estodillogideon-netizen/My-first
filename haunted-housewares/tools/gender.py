import parselmouth, sys
from parselmouth.praat import call
src, dst, fs, med = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
s = parselmouth.Sound(src)
s = call(s, 'Convert to mono') if s.n_channels > 1 else s
out = call(s, 'Change gender', 75, 500, fs, med, 1.0, 1.0)
out.save(dst, 'WAV')
