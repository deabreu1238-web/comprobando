"""Arma los PDF y las tapas. Uso: python3 armar.py"""
import os, re, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); os.chdir(AQUI)
from libro import libro, tapa, CAPS, SUB, SUB_ADS
try:
    from testeo import testeo
except ImportError:
    testeo = None

def html(cuerpo, titulo, pie='Primeros mil'):
    cuerpo = re.sub(r'(\d) %', '\\1\u00a0%', cuerpo).replace('USD ', 'USD\u00a0')
    css = open('estilo.css').read().replace('content:"Primeros mil"', f'content:"{pie}"')
    return f'<!doctype html><html lang="es"><meta charset="utf-8"><title>{titulo}</title><style>{css}</style><body>{cuerpo}</body></html>'

JS = '''const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();for(const a of process.argv.slice(1)){const [i,o,m]=a.split('|');
const p=await b.newPage(m?{viewport:{width:560,height:793},deviceScaleFactor:3}:{});await p.goto('file://'+process.cwd()+'/'+i);await p.evaluate(()=>document.fonts.ready);
if(m)await p.locator('.tapa').screenshot({path:o});else await p.pdf({path:o,preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});}await b.close()})()'''
def render(*xs): subprocess.run(['node', '-e', JS, *xs], check=True)

def paginas(pdf):
    ps = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout.split('\f')
    r = {}
    for n, t in enumerate(ps, 1):
        if 'Cuando termines el capítulo' in t:
            r[len(r) + 1] = n
    assert len(r) == len(CAPS), r
    return r

open('_l.html', 'w').write(html(libro({}), 'Primeros mil'))
render('_l.html|_l.pdf')
open('_l.html', 'w').write(html(libro(paginas('_l.pdf')), 'Primeros mil'))
open('_t1.html', 'w').write(html(tapa(SUB), 't')); open('_t2.html', 'w').write(html(tapa(SUB_ADS), 't'))
tareas = ['_l.html|primeros-mil.pdf', '_t1.html|tapa.png|1', '_t2.html|tapa-para-anuncios.png|1']
if testeo:
    open('_p.html', 'w').write(html('<div class="int">' + testeo() + '</div>', 'Plan de testeo de Primeros mil', 'Plan de testeo')); tareas.append('_p.html|plan-de-testeo.pdf')
render(*tareas)
for f in os.listdir('.'):
    if f.startswith('_') and os.path.isfile(f): os.remove(f)
