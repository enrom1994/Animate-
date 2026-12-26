# Voices lines.json with Chatterbox (the approved voice: George as reference), one wav per item, resumable.
# A sentence that the speech check fails gets its own 'seed' in lines.json, and its wav is deleted to re-voice it.
# Run with the Chatterbox venv:  <venv>/bin/python tools_voice.py <film dir> <ref.wav> [k/n]   (k/n: every n-th line from k, to share work between machines; two runs on one 4-core machine are slower than one)
import json, os, sys, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
D = os.path.abspath(sys.argv[1]); ref = sys.argv[2]; os.makedirs(D + '/audio/lines', exist_ok=True)
K, N = map(int, sys.argv[3].split('/')) if len(sys.argv) > 3 else (0, 1)
torch.set_num_threads(max(1, 4 // N)); m = ChatterboxTTS.from_pretrained(device='cpu'); items = json.load(open(D + '/lines.json'))
m.prepare_conditionals(ref, exaggeration=.45)
for i, it in enumerate(items):
    f = f'{D}/audio/lines/{i:03d}.wav'
    if i % N != K or os.path.exists(f): continue
    torch.manual_seed(it.get('seed', 7)); w = m.generate(it['voice'], exaggeration=.45, cfg_weight=.35)
    ta.save(f + '.tmp.wav', w, m.sr); os.replace(f + '.tmp.wav', f); print(i, len(items), flush=True)
print('done', flush=True)
