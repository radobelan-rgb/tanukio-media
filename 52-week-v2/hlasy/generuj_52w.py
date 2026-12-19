"""8 tanuki lines (52-week v2), two takes each, same method as Payday-queue hlasy-v4. cwd = Hlasy_V7/Docasne; argv[1] = cache dir. Offline."""
import os, sys, random
from pathlib import Path
OUT = Path(__file__).resolve().parent; REF = OUT.parent/'hlasy-v3'/'referencie'
M = Path.cwd(); C = Path(sys.argv[1])
os.environ['HF_HOME'] = str(M/'hf'); os.environ['TORCH_HOME'] = str(M/'torch')
for k, n in [('XDG_CACHE_HOME','cache'),('MPLCONFIGDIR','mpl'),('NUMBA_CACHE_DIR','numba'),
             ('CUDA_CACHE_PATH','cuda'),('TORCHINDUCTOR_CACHE_DIR','ti'),('TEMP','temp'),('TMP','temp')]:
    (C/n).mkdir(parents=True, exist_ok=True); os.environ[k] = str(C/n)
os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', HF_HUB_DISABLE_TELEMETRY='1',
                  OMP_NUM_THREADS='4', MKL_NUM_THREADS='4', PYTHONNOUSERSITE='1')
import torch, numpy as np, soundfile as sf, pyloudnorm
from scipy.signal import resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from chatterbox.tts_turbo import ChatterboxTurboTTS
torch.set_num_threads(4); torch.set_num_interop_threads(2); torch.set_grad_enabled(False)
SR = 48000
LINES = [
 ('w1','Liam',"Start this January first. By December, you'll have saved more than all of this year."),
 ('w2','Liam','Week one, you save five euros. Week two, ten. Week three, fifteen.'),
 ('w3','Liam','Broke? Two-euro steps. Brave? Ten.'),
 ('w4','Liam','Five-euro steps? Almost seven grand. No raise needed.'),
 ('w5','Liam',"Here's the catch. Week fifty-two: two hundred and sixty euros. In one week. In December."),
 ('w6','Liam','Gifts. Parties. Nobody survives that.'),
 ('w7','Liam','So flip it. Start at two hundred and sixty, while the New Year energy lasts. Finish December on five.'),
 ('w8','Liam',"Comment FLIP. I'll send you the stamp card. Print it. Stamp it. Every Friday.")]
TAKES = [('a', .6, 0), ('b', .6, 100)]

def trim(x):
    h = SR//100
    r = np.sqrt(np.mean(x[:len(x)//h*h].reshape(-1, h)**2, axis=1))
    i = np.flatnonzero(r > np.max(np.abs(x))*.01)
    x = x[max(0, i[0]*h-int(.05*SR)):min(len(x), (i[-1]+1)*h+int(.05*SR))].copy()
    f = int(.01*SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return x
METER = pyloudnorm.Meter(SR); CEIL = 10**(-1/20)
def lufs(x):
    z = np.zeros(int(.4*SR)); return METER.integrated_loudness(np.concatenate([z, x, z]))
def limit(x):
    n = int(.005*SR)
    g = uniform_filter1d(minimum_filter1d(np.minimum(1, CEIL/np.maximum(np.abs(x), 1e-9)), 2*n+1, mode='nearest'), n, mode='nearest')
    return np.clip(x*g, -CEIL, CEIL)
def master(x):
    src = y = trim(x); gain = 1.
    for _ in range(40):
        gain *= 10**((-16-lufs(y))/20); y = limit(src*gain)
    return y

dev = 'cuda' if torch.cuda.is_available() and torch.cuda.mem_get_info()[0] > 3800000000 else 'cpu'
model = ChatterboxTurboTTS.from_local(M/'cb', dev); cur = None; rows = []
for n, (slug, voice, text) in enumerate(LINES, 1):
    ref = M/'reference.wav' if voice == 'Liam' else REF/f'{voice}_predloha.wav'
    if cur != ref: model.prepare_conditionals(str(ref)); cur = ref
    for s, temp, off in TAKES:
        seed = 52000+n+off; random.seed(seed); np.random.seed(seed); torch.manual_seed(seed)
        with torch.inference_mode():
            w = model.generate(text, temperature=temp, top_p=.95, repetition_penalty=1.2)
        x = w.detach().cpu().float().numpy().reshape(-1)
        if not np.all(np.isfinite(x)) or np.max(np.abs(x)) < .001: raise ValueError('silent output '+slug)
        y = master(resample_poly(x, SR, model.sr).astype(np.float64)); name = f'{slug}{s}.wav'
        sf.write(OUT/name, y, SR, subtype='PCM_16')
        rows.append(f'| {name} | {text} | {voice} | {temp} | {len(y)/SR:.2f} | {lufs(y):.1f} | {seed} |'); print(rows[-1], flush=True)
(OUT/'README.md').write_text('\n'.join(['# 52-week challenge v2: 8 tanuki voice lines, 2 takes each', '',
    'Chatterbox Turbo, local. WAV 48 kHz mono 16 bit, trimmed (~50 ms kept), -16 LUFS, peak max -1 dBFS.',
    'Tanuki: Liam reference. Take a: seeds 52001-52008, take b: seeds 52101-52108.', '',
    '| File | Text | Reference voice | Temperature | Duration (s) | LUFS | Seed |', '|---|---|---|---|---|---|---|', *rows])+'\n', encoding='utf-8')
print('device', dev)
