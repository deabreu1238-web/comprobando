# Genera todas las frases de los guiones con la voz clonada (un archivo por escena).
# Las frases largas se parten en oraciones para que el modelo no se apure ni se trabe.
import json, os, re, sys, time, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
base = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(base, 'guiones.json')))
ref = os.path.join(base, 'ref.wav')
out = os.path.join(base, 'frases'); os.makedirs(out, exist_ok=True)
solo = sys.argv[1:]  # opcional: números de anuncio a generar
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
def partes(txt):
    ps = [p.strip() for p in re.split(r'(?<=[.?!:])\s+', txt) if p.strip()]
    res, cur = [], ''
    for p in ps:
        if len(cur) + len(p) < 140: cur = (cur + ' ' + p).strip()
        else:
            if cur: res.append(cur)
            cur = p
    if cur: res.append(cur)
    return res
for ad, escenas in G.items():
    if solo and ad not in solo: continue
    for i, (a, b, txt) in enumerate(escenas):
        dst = os.path.join(out, f'{ad}_{i}.wav')
        if os.path.exists(dst): continue
        t0 = time.time(); trozos = []
        for j, p in enumerate(partes(txt)):
            torch.manual_seed(7 + j)
            w = m.generate(p, language_id="es", audio_prompt_path=ref, exaggeration=0.55, cfg_weight=0.45)
            trozos.append(w); trozos.append(torch.zeros(1, int(m.sr * 0.18)))
        ta.save(dst, torch.cat(trozos[:-1], dim=1), m.sr)
        print(f'anuncio {ad} escena {i}: {time.time() - t0:.0f}s', flush=True)
print('LISTO', flush=True)
