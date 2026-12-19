# Voices a comedy film's lines.json with Chatterbox, one reference voice per character (refs.voices.json: {"dez": "path.wav", ...}),
# one wav per line, resumable. Delete a wav (or give the line a 'seed') to re-voice it.
#   <chatterbox venv>/bin/python tools_voice.py <film dir> <voices.json>
import json, os, sys, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
D = os.path.abspath(sys.argv[1]); refs = json.load(open(sys.argv[2])); os.makedirs(D + '/audio/lines', exist_ok=True)
torch.set_num_threads(4); m = ChatterboxTTS.from_pretrained(device='cpu'); items = json.load(open(D + '/lines.json'))
EXAG = {'dez': .3, 'max': .65, 'lou': .6, 'penny': .5}
cur = None
for i, it in enumerate(items):
    f = f'{D}/audio/lines/{i:03d}.wav'
    if os.path.exists(f): continue
    who = it['who']; ex = it.get('exaggeration', EXAG.get(who, .45))
    if cur != who: m.prepare_conditionals(refs[who], exaggeration=ex); cur = who
    torch.manual_seed(it.get('seed', 7)); w = m.generate(it['voice'], exaggeration=ex, cfg_weight=it.get('cfg', .4))
    ta.save(f + '.tmp.wav', w, m.sr); os.replace(f + '.tmp.wav', f); print(i, len(items), who, flush=True)
print('done', flush=True)
