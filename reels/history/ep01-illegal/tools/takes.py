# Extra takes for lines whose "ban" is heard as "band": audio/takes/<index>_<seed>.wav   venv/bin/python tools/takes.py <ref.wav> idx,idx seed,seed
import json, os, sys, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(D + '/audio/takes', exist_ok=True); torch.set_num_threads(4)
L = json.load(open(D + '/lines.json')); m = ChatterboxTTS.from_pretrained(device='cpu'); m.prepare_conditionals(sys.argv[1], exaggeration=.45)
for seed in map(int, sys.argv[3].split(',')):
    for i in map(int, sys.argv[2].split(',')):
        f = f'{D}/audio/takes/{i:03d}_{seed}.wav'
        if os.path.exists(f): continue
        torch.manual_seed(seed); w = m.generate(L[i]['voice'], exaggeration=.45, cfg_weight=.35); ta.save(f, w, m.sr); print('take', i, seed, flush=True)
print('done')
