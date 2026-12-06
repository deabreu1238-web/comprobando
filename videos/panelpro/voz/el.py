# ElevenLabs: clona la voz de Fran (una sola vez) y genera cada frase de los guiones cortos.
# La clave la pone el proxy de la sesión; acá no se guarda ninguna.
import json, os, subprocess, sys, requests
base = os.path.dirname(os.path.abspath(__file__)); API = 'https://api.elevenlabs.io/v1'
H = {'xi-api-key': 'proxy-injected'}
G = json.load(open(os.path.join(base, os.environ.get('GUION', 'guiones-cortos.json'))))
vid_f = os.path.join(base, 'elevenlabs', 'voice_id.txt')
if not os.path.exists(vid_f):
    with open(os.path.join(base, 'elevenlabs', 'muestra-voz-fran.mp3'), 'rb') as f:
        r = requests.post(API + '/voices/add', headers=H, data={'name': 'Fran PanelPro', 'description': 'Voz de Fran, argentino', 'remove_background_noise': 'true'}, files={'files': ('muestra.mp3', f, 'audio/mpeg')})
    r.raise_for_status(); open(vid_f, 'w').write(r.json()['voice_id']); print('voz clonada')
VID = os.environ.get('VID') or open(vid_f).read().strip()
out = os.path.join(base, os.environ.get('FRASES', 'frases-el')); os.makedirs(out, exist_ok=True)
ST = json.loads(os.environ.get('VS', '{"stability":0.45,"similarity_boost":0.85,"style":0.15,"use_speaker_boost":true}'))
MODEL = os.environ.get('MODEL', 'eleven_multilingual_v2')
for ad, esc in G.items():
    if sys.argv[1:] and ad not in sys.argv[1:]: continue
    for i, (a, b, txt) in enumerate(esc):
        dst = os.path.join(out, f'{ad}_{i}.wav')
        if os.path.exists(dst): continue
        prev = ' '.join(e[2] for e in esc[:i])[-300:]; nxt = ' '.join(e[2] for e in esc[i + 1:])[:300]
        body = {'text': txt, 'model_id': MODEL, 'language_code': 'es', 'voice_settings': ST}
        if MODEL != 'eleven_v3': body.update(previous_text=prev, next_text=nxt)
        r = requests.post(f'{API}/text-to-speech/{VID}?output_format=mp3_44100_128', headers=H, json=body)
        if r.status_code == 400 and 'language_code' in r.text:
            r = requests.post(f'{API}/text-to-speech/{VID}?output_format=mp3_44100_128', headers=H, json={'text': txt, 'model_id': 'eleven_multilingual_v2', 'voice_settings': ST, 'previous_text': prev, 'next_text': nxt})
        r.raise_for_status(); open(dst + '.mp3', 'wb').write(r.content)
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', dst + '.mp3', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '48000', dst]); os.remove(dst + '.mp3')
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
        print(f'anuncio {ad} escena {i}: {d:.1f}s para {b - a:.1f}s', '<-- LARGA' if d > (b - a) * 1.15 else '', flush=True)
