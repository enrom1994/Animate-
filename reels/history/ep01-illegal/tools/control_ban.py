# Control: does the recogniser write "bans" for ANY voice? Uses the Kokoro voice from the kit.
import sherpa_onnx, glob, os, numpy as np, sys
K = os.path.dirname(os.path.abspath(__file__)) + '/../../../../.claude/kit/models/'; m = glob.glob(K + 'sherpa-onnx-nemo-parakeet*')[0]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{m}/encoder.int8.onnx', decoder=f'{m}/decoder.int8.onnx', joiner=f'{m}/joiner.int8.onnx', tokens=f'{m}/tokens.txt', model_type='nemo_transducer', num_threads=4)
from kokoro_onnx import Kokoro
tts = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
for sid in ('bm_george', 'am_michael'):
    for tx in ('So did any of these bans work?', 'So did any of these bands work?', 'The next ban came with a hammer.', 'The next band came with a hammer.', 'Thirty bans. Which tells you people kept on playing.'):
        x, sr = tts.create(tx, voice=sid, speed=1.0, lang='en-us'); n = int(len(x) * 16000 / sr); s = rec.create_stream(); s.accept_waveform(16000, np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype('float32')); rec.decode_stream(s); print(sid, '|', tx, '=>', s.result.text)
