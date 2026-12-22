"""Weather Man (2026-12-22, copied from Haunted Housewares): forced-align the script to the raw narration -> weather-man/voice_align_raw.json (raw seconds).
Words missing from the dictionary are swapped for a sound-alike (same word count, so words.py maps them back)."""
import re, json, sys
from pocketsphinx import Decoder
txt = open('/home/user/My-first/weather-man/SCRIPT_align.txt').read()
words = [w.lower() for w in re.findall(r"[A-Za-z']+", txt)]
d = Decoder(samprate=16000, bestpath=False)
SUB = {'mcflurries': 'flurries', "mcdonald's": 'donald', 'costco': 'cost', 'brittany': 'britain', 'wendy': 'windy', 'kaboom': 'boom', 'walmart': 'wal', 'gerald': 'gerald', 'ope': 'oh', 'teleprompter': 'prompter', 'hoa': 'hoe', 'tsunami': 'salami', 'dmv': 'diem', 'roomba': 'rumbaugh', "dr": 'doctor'}
def ok(w):
    try: return d.lookup_word(w) is not None
    except Exception: return False
fixed = []
for w in words:
    if not ok(w): w2 = SUB.get(w, w.strip("'")); w2 = w2 if ok(w2) else 'the'; print('swap', w, '->', w2); w = w2
    fixed.append(w)
d.set_align_text(' '.join(fixed))
raw = open(sys.argv[1], 'rb').read()
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
out = [(s.word, s.start_frame / 100, s.end_frame / 100) for s in d.seg()]
json.dump(out, open('/home/user/My-first/weather-man/voice_align_raw.json', 'w'))
real = [o for o in out if not o[0].startswith('<') and o[0] != '[NOISE]']
print(len(words), 'script words;', len(real), 'aligned'); print(real[:8]); print(real[-6:])
