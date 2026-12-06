# Genera las frases de los guiones con la voz argentina "Tomás" (Microsoft, gratis). Un archivo por escena.
# Uso: python3 tomas.py [números de anuncio]
import asyncio, json, os, subprocess, sys, edge_tts
base = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(os.path.join(base, 'guiones.json')))
out = os.path.join(base, 'frases-tomas'); os.makedirs(out, exist_ok=True)
async def una(txt, dst):
    for intento in range(4):
        try:
            await edge_tts.Communicate(txt, 'es-AR-TomasNeural', rate='+6%', proxy=os.environ.get('HTTPS_PROXY')).save(dst + '.mp3'); break
        except Exception as e: print('reintento', e); await asyncio.sleep(10)
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', dst + '.mp3', '-ar', '48000', dst]); os.remove(dst + '.mp3')
async def main():
    for ad, esc in G.items():
        if sys.argv[1:] and ad not in sys.argv[1:]: continue
        for i, (a, b, txt) in enumerate(esc): await una(txt, os.path.join(out, f'{ad}_{i}.wav')); print('anuncio', ad, 'escena', i, flush=True)
asyncio.run(main())
