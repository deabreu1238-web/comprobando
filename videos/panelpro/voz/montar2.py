# Pone cada frase de voz en el momento justo de su escena y la mezcla con el video.
# Si una frase dura más que su escena, se acelera apenas (hasta 1,22x) para que entre.
import json, os, subprocess, sys
base = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(base, 'guiones.json')))
V = os.environ.get('VDIR', '/home/user/comprobando/videos/panelpro')
VIDEOS = {'1': 'PanelPro-anuncio-1-WhatsApp-oferta', '2': 'PanelPro-anuncio-2-Pauta-oferta', '3': 'PanelPro-anuncio-3-Oferta-completa',
          '4': 'PanelPro-anuncio-4-Notificaciones', '5': 'PanelPro-anuncio-5-Chat-sin-respuesta', '6': 'PanelPro-anuncio-6-POV-agencia',
          '7': 'PanelPro-anuncio-7-La-cuenta', '8': 'PanelPro-anuncio-8-Tres-errores', '9': 'PanelPro-anuncio-9-Antes-y-despues'}
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
solo = sys.argv[1:]
for ad, escenas in G.items():
    if solo and ad not in solo: continue
    src = os.path.join(V, VIDEOS[ad] + os.environ.get('SUF', '') + '.mp4'); total = dur(src)
    ins, filt, labs = ['-i', src], [], []
    prev_end = 0
    for i, (a, b, _) in enumerate(escenas):
        f = os.path.join(base, os.environ.get('FRASES', 'frases'), f'{ad}_{i}.wav')
        if not os.path.exists(f): print('falta', f); break
        d = dur(f); slot = b - a; tempo = min(max(d / slot, 1.0), 1.22)
        start = max(a, prev_end + 0.05); prev_end = start + d / tempo
        ins += ['-i', f]; k = len(labs) + 1
        filt.append(f'[{k}:a]aresample=48000,atempo={tempo:.3f},adelay={int(start * 1000)}|{int(start * 1000)}[v{k}]')
        labs.append(f'[v{k}]')
        print(f'anuncio {ad} escena {i}: dura {d:.1f}s, entra en {slot:.1f}s, velocidad {tempo:.2f}, termina {prev_end:.1f}s')
    else:
        filt.append(''.join(labs) + f'amix=inputs={len(labs)}:normalize=0,apad,atrim=0:{total},loudnorm=I=-15:TP=-1.5:LRA=9[voz]')
        dst = os.path.join(V, VIDEOS[ad] + os.environ.get('SUF', '') + '-VOZ.mp4')
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', ';'.join(filt), '-map', '0:v', '-map', '[voz]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', dst])
        print('listo', dst, f'(final de la voz {prev_end:.1f}s de {total:.1f}s)')
