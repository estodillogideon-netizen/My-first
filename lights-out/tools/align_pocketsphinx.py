import re, json, sys
from pocketsphinx import Decoder
txt=open('/home/user/My-first/lights-out/SCRIPT_v1_narration.txt').read().replace('8:59','eight fifty nine').replace('Shhh','shh')
words=[w.lower() for w in re.findall(r"[A-Za-z']+",txt)]
words=['shush' if w=='shh' else w for w in words]
d=Decoder(samprate=16000, bestpath=False)
d.add_word('shush','SH AH SH',True)
d.set_align_text(' '.join(words))
raw=open('raw16k.pcm','rb').read()
d.start_utt(); d.process_raw(raw,full_utt=True); d.end_utt()
out=[(s.word, s.start_frame/100, s.end_frame/100) for s in d.seg()]
json.dump(out,open('align.json','w'))
print(len(out)); print(out[:15]); print(out[-8:])
