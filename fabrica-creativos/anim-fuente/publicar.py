# Deja todo en fabrica-creativos/anim: piezas, letras, miniaturas, catálogo y licencias.
import json,os,shutil,sys,glob
from PIL import Image
D=sys.argv[1]; shutil.rmtree(D,ignore_errors=True); os.makedirs(D+'/mini'); C=json.load(open('sal/catalogo.json')); usa={o['b'] for o in C}
o=['gancho','oferta','producto','explicar','pantallas','numeros','prueba']; F='kinetic-type-slam price-tag-drop notification-stack redaction-bars step-process-numbered big-stat-slide typing-indicator-chat h-strikethrough-replace unbox-lid-lift gauge-kpi-dial neon-sign cause-effect-chain n-ruta sale-countdown-banner product-turntable-3d funnel-conversion ransom-note-type order-confirmation myth-vs-fact h-line-by-line-slide delivery-tracker spec-compare-table sms-thread feature-callout-orbit n-escalera pros-cons-columns marquee-ticker size-color-picker savings-goal-jar glass-strip-sweep'.split()
C.sort(key=lambda x:(-1,F.index(x['i'])) if x['i'] in F else (0,o.index(x['r'])) if 'r' in x else (1,x['c'] if x['c']!='juego' else 'zz'))
for f in glob.glob('sal/b/*.js'):
    n=os.path.basename(f)[:-3]
    if n.startswith('c-') or n=='motor' or n in usa: shutil.copy(f,D)
shutil.copytree('sal/f',D+'/letras'); shutil.copy('sal/f.json',D+'/letras.json'); json.dump(C,open(D+'/catalogo.json','w'),ensure_ascii=False,separators=(',',':'))
W,H=180,320
for s in range(0,len(C),20):
    S=Image.new('RGB',(W*10,H*4),'#0d0d10')
    for j,x in enumerate(C[s:s+20]):
        for k in (0,1):
            f=f"sal/vf/{x['i']}-{k}.jpg"
            if os.path.exists(f): S.paste(Image.open(f).resize((W,H),Image.LANCZOS),((j%5*2+k)*W,j//5*H))
            else: print('sin miniatura',x['i'])
    S.save(f'{D}/mini/{s//20}.webp',quality=70,method=6)
M='../motion/';T=lambda p:open(p).read().strip()
open(D+'/LICENCIAS.txt','w').write('Biblioteca de animaciones\n\nLas piezas vienen de proyectos abiertos. Estos son sus autores y sus licencias.\n\n'+'='*70+'\nopus-motion-library, de Govindu Sasanka\nhttps://github.com/GovinduSasanka/opus-motion-library\nPiezas adaptadas: textos en español, motor de reproducción propio.\n\n'+T(M+'LICENSE')+'\n\n'+T(M+'THIRD_PARTY_NOTICES.md')+'\n\n'+'='*70+'\nclaude-animation-skills, de Artem Novitckii\nhttps://github.com/artemnovitckii/claude-animation-skills\nSeis plantillas adaptadas: textos en español, motor de tiempo propio.\n\n'+T('../novitckii/LICENSE')+'\n\n'+'='*70+'\nHyperFrames, de HeyGen\nhttps://github.com/heygen-com/hyperframes\nPiezas del registro, modificadas: medidas, textos en español y motor de tiempo propio.\n\n'+T('../hyperframes/LICENSE')+'\n\n'+'='*70+'\nReact, three.js, @react-three/fiber, d3, culori, simplex-noise y el resto de los paquetes incluidos: licencias MIT, ISC y BSD de sus autores.\nLetras: familias abiertas de Google Fonts, distribuidas por Fontsource, con licencia SIL Open Font License 1.1 o Apache 2.0.\n')
print(len(C),'piezas',sum(len(f) for _,_,f in os.walk(D)),'archivos')
