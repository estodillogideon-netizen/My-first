"""Red Town: forced-align the script to the raw narration (16 kHz mono pcm) -> red-town/voice_align_raw.json (raw-mp3 seconds)."""
import re, json, sys
from pocketsphinx import Decoder
txt = open('/home/user/My-first/red-town/SCRIPT_v1_spoken.txt').read()
words = [w.lower() for w in re.findall(r"[A-Za-z']+", txt)]
d = Decoder(samprate=16000, bestpath=False)
d.add_word('handprint', 'HH AE N D P R IH N T', False); d.add_word('handprints', 'HH AE N D P R IH N T S', True)
d.set_align_text(' '.join(words))
raw = open(sys.argv[1], 'rb').read()
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
out = [(s.word, s.start_frame / 100, s.end_frame / 100) for s in d.seg()]
json.dump(out, open('/home/user/My-first/red-town/voice_align_raw.json', 'w'))
real = [o for o in out if not o[0].startswith('<') and o[0] != '[NOISE]']
print(len(words), 'script words;', len(real), 'aligned'); print(real[:8]); print(real[-6:])
