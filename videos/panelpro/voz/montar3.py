# Mezcla final: voz de Santiago en cada escena + música de fondo que baja sola cuando habla + whoosh en cada corte.
# Uso: python3 montar3.py [números de anuncio]
import json, os, subprocess, sys
base = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(base, os.environ.get('GUION', 'guiones-cortos.json'))))
V = '/home/user/comprobando/videos/panelpro/pro'; FR = os.path.join(base, os.environ.get('FRASES', 'frases-santiago')); MU = os.path.join(base, 'musica')
VIDEOS = {'1': 'PanelPro-anuncio-1-WhatsApp-oferta', '2': 'PanelPro-anuncio-2-Pauta-oferta', '3': 'PanelPro-anuncio-3-Oferta-completa',
          '4': 'PanelPro-anuncio-4-Notificaciones', '5': 'PanelPro-anuncio-5-Chat-sin-respuesta', '6': 'PanelPro-anuncio-6-POV-agencia',
          '7': 'PanelPro-anuncio-7-La-cuenta', '8': 'PanelPro-anuncio-8-Tres-errores', '9': 'PanelPro-anuncio-9-Antes-y-despues'}
TEMA = {'1': 'd1-drill', '2': 'd2-phonk', '3': 'd3-trailer', '4': 'd1-drill', '5': 'd2-phonk', '6': 'd3-trailer', '7': 'd1-drill', '8': 'd2-phonk', '9': 'd3-trailer'}
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
for ad, esc in G.items():
    if sys.argv[1:] and ad not in sys.argv[1:]: continue
    src = os.path.join(V, VIDEOS[ad] + '-PRO.mp4'); total = dur(src)
    ins = ['-i', src, '-i', os.path.join(MU, TEMA[ad] + '.mp3'), '-i', os.path.join(MU, 'whoosh.mp3'), '-i', os.path.join(MU, 'hit.mp3')]
    filt, labs, prev_end = [], [], 0
    for i, (a, b, _) in enumerate(esc):
        f = os.path.join(FR, f'{ad}_{i}.wav'); d = dur(f)
        start = max(a + 0.1, prev_end + 0.12); room = (esc[i + 1][0] if i + 1 < len(esc) else total - 0.4) - start
        tempo = min(max(d / room, 1.0), 1.1) if room > 0 else 1.1
        prev_end = start + d / tempo; k = len(ins) // 2; ins += ['-i', f]
        filt.append(f'[{k}:a]aresample=48000,atempo={tempo:.3f},adelay={int(start * 1000)}:all=1[v{i}]'); labs.append(f'[v{i}]')
        print(f'anuncio {ad} escena {i}: entra {start:.1f}s, termina {prev_end:.1f}s, velocidad {tempo:.2f}')
    n = len(esc)
    filt.append(''.join(labs) + f'amix=inputs={n}:normalize=0,apad,atrim=0:{total},asplit=2[voz][sc]')
    filt.append(f'[1:a]aresample=48000,atrim=0:{total},volume=0.4,afade=t=in:d=0.4,afade=t=out:st={total - 1.6}:d=1.6[mu0]')
    filt.append('[mu0][sc]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=350:makeup=1[mu]')
    cuts = [e[0] for e in esc[1:]]
    filt.append(f'[2:a]aresample=48000,volume=0.45,asplit={len(cuts)}' + ''.join(f'[w{j}]' for j in range(len(cuts))))
    for j, c in enumerate(cuts): filt.append(f'[w{j}]adelay={int(max(0, c - 0.3) * 1000)}:all=1[wd{j}]')
    filt.append('[3:a]aresample=48000,volume=0.6,adelay=50:all=1[hit]')
    filt.append('[voz][mu]' + ''.join(f'[wd{j}]' for j in range(len(cuts))) + f'[hit]amix=inputs={3 + len(cuts)}:normalize=0,atrim=0:{total},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[out]')
    dst = os.path.join(V, VIDEOS[ad] + '-PRO-VOZ.mp4')
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', ';'.join(filt), '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-map_metadata', '-1', '-movflags', '+faststart', dst])
    print('listo', os.path.basename(dst), f'(voz termina {prev_end:.1f}s de {total:.1f}s)')
