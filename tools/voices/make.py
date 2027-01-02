#!/usr/bin/env python3
"""Makes the files in game/voices/ again: everything anyone says on the radio in the game, each line once, and the radio around it.
Nothing is made while you play, and no service is asked. The voices are Kokoro's (v1.0, 82M, Apache 2.0), run here through the package
kokoro-onnx. The radio is blood-sound's (MIT). Neither the model nor the package is in this repository.

  pip install kokoro-onnx          and from its release model-files-v1.0 on GitHub: kokoro-v1.0.onnx, voices-v1.0.bin
  BLOOD_BIN=/path/to/blood python tools/voices/make.py <folder with the model> <blood-sound> <empty folder to work in>

It also needs node, ffmpeg, and what tools/sounds needs for Blood 0.0.30."""
import json, os, subprocess, sys, wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro
here = Path(__file__).resolve().parent; repo = here.parents[1]; model, kit, work = (Path(p).resolve() for p in sys.argv[1:4]); RATE = 48000
plan = json.loads(subprocess.run(['node', here / 'lines.mjs'], check=True, capture_output=True, text=True).stdout)
for d in ('made', 'raw', 'air'): (work / d).mkdir(parents=True, exist_ok=True)
kokoro = Kokoro(str(model / 'kokoro-v1.0.onnx'), str(model / 'voices-v1.0.bin'))

def write(path, a, rate):
    with wave.open(str(path), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes())
def read(path):
    with wave.open(str(path)) as w: a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768; return a.reshape(-1, w.getnchannels()).mean(1), w.getframerate()
def level(a, rate):
    """How loud the words are: the breaths between them don't count."""
    n = rate // 50; f = np.sqrt(np.mean(a[:len(a) // n * n].reshape(-1, n) ** 2, 1)); return np.sqrt(np.mean(f[f > f.max() * 0.1] ** 2))
def even(a, rate, to=0.13):
    """The same loudness for everybody, and no peak above 0.9."""
    a = a * to / level(a, rate); return np.where(np.abs(a) > 0.6, np.sign(a) * (0.6 + 0.3 * np.tanh((np.abs(a) - 0.6) / 0.3)), a)
def trim(a, rate):
    loud = np.flatnonzero(np.abs(a) > 0.012 * np.abs(a).max()); pad = int(rate * 0.03); a = a[max(0, loud[0] - pad):loud[-1] + pad * 2].copy(); n = rate // 100; a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); return a
def mp3(wav, to, rate, bits): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ac', '1', '-ar', str(rate), '-c:a', 'libmp3lame', '-b:a', bits, '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', to], check=True)

names = []
for voice, words, file in plan['lines']:
    name = Path(file).stem; names.append((voice, name)); out = work / 'raw' / f'{name}.wav'
    if out.exists(): continue
    # Pan-pan is French for a breakdown, and is said like it.
    a, rate = kokoro.create(words.replace('Pan-pan', 'Pahn pahn').replace('pan-pan', 'pahn pahn'), voice=voice, speed=1.04, lang=plan['lang'].get(voice, 'en-us'))
    write(work / 'made' / f'{name}.wav', even(trim(a, rate), rate), rate)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', work / 'made' / f'{name}.wav', '-ar', str(RATE), out], check=True)

# Through the radio, all but your own.
(kit / 'examples/sfx/radio.blood').write_text((here / 'radio.blood').read_text())
subprocess.run([os.environ['BLOOD_BIN'], 'build', 'sounds_examples.radio.main', '-o', 'target/radio'], cwd=kit, check=True)
subprocess.run([kit / 'target/radio', work / 'raw', work / 'air', *(n for v, n in names if v not in plan['mine'])], check=True)
to = repo / 'game/voices'; to.mkdir(exist_ok=True)
for old in to.glob('*.mp3'): old.unlink()
for voice, name in names:
    if voice in plan['mine']: mp3(work / 'raw' / f'{name}.wav', to / f'{name}.mp3', 24000, '32k'); continue
    a, rate = read(work / 'air' / f'{name}.wav'); write(work / 'air' / f'{name}-even.wav', even(a, rate), rate); mp3(work / 'air' / f'{name}-even.wav', to / f'{name}.mp3', 16000, '24k')
for name in ('hiss', 'tail', 'click'): mp3(work / 'air' / f'{name}.wav', to / f'{name}.mp3', 24000, '32k')
files = list(to.glob('*.mp3')); print(len(files), 'files,', round(sum(f.stat().st_size for f in files) / 1024), 'KB')
