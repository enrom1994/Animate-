import os,shutil,espeakng_loader,soundfile as sf
from kokoro_onnx import Kokoro,EspeakConfig
d=espeakng_loader.get_data_path(); s='/home/user/tts/esp'
if not os.path.exists(s): shutil.copytree(d,s)
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin',espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(),data_path=s))
t="It was a cold evening in the middle of winter, and nobody in the village expected a visitor. Then somebody knocked on the door, three times, and the whole room went quiet. Nobody wanted to be the first one to stand up."
a,sr=k.create(t,voice='bm_george',speed=1.0,lang='en-gb'); sf.write('ref_george.wav',a,sr); print(len(a)/sr,sr)
