set -e
export UV_SYSTEM_CERTS=1
uv pip install -q --python cb/bin/python torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
uv pip install -q --python cb/bin/python chatterbox-tts "setuptools<80" soundfile --extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match
uv venv -q --python 3.11 kk; uv pip install -q --python kk/bin/python kokoro-onnx soundfile espeakng-loader
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s $f ] || curl -sL -o $f https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f; done
cb/bin/python -c "import torch,chatterbox;print(torch.__version__)"; ls -la *.onnx *.bin; echo SETUP_OK
