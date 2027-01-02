# Arma anim/catalogo.json: qué piezas entran, cómo se llaman, qué se puede editar y con qué textos arrancan.
import json,re,collections,sys
from es import ES
SAC='mix theatre-gate board-camera chat-bubbles crowd-bob box-bot plinth-progress-ring voxel-burst-swirl voxel-rain-build scribble-ball pixel-mascot-on-ui typewriter-signature brick-collapse-physics brick-fx-fire-smoke brick-rebuild-morph brick-snap-build paper-strip-title'.split()
FUERA=set(open('fuera.txt').read().split())
C=json.load(open('../motion/catalog.json')); g=collections.defaultdict(list)
for x in C:
    if x['id'] not in SAC: g[x['category']].append(x['id'])
N={}
for l in open('nombres.txt'):
    k,v=l.strip().split(': ',1); N.update(zip(g[k],v.split('|')))
CAT=dict(text='texto',data='numeros',ui='pantallas',fx='efectos',environment='fondos',texture='fondos',shape='dibujo',hud='carteles',image='fotos',game='juego',music='musica',product='producto',character='personajes',mascot='personajes',document='documentos',map='mapas',camera='efectos',transition='efectos'); CAT['3d']='3d'
REC={}
for l,c in zip(open('rec.txt'),['oferta','prueba','numeros','explicar','pantallas','gancho','producto']):
    for i in l.split(): REC[i]=c
TXT=set('title subtitle caption label text unit prefix suffix tagline headline kicker word verdict badge footnote centerLabel keyword scaleLabel credit sublabel counterLabel brand finalLabel contact subtext name preTitle contactSub message statusLabel doneLabel speedLabel labels items lines stages features words phrases eyebrow note body sub tag heading question answer action meta cta ctaLabel subline source buttonLabel detail handle discount discountLabel timerLabel unitLabels ribbon code hint terms copyLabel copiedLabel productName timer stockText claimedText finalText competition teamA teamB tagA tagB venue date eventName value details ticketId admit scanLabel revealText cutLabel boxLabel sections desc price testimonials quote role comments time thankYou logos messages author status options winnerLabel readouts summaryLabel targetLabel names data readout gaugeLabels stamp steps endLabel increaseLabel decreaseLabel totalLabel savedLabel reachedLabel toGoLabel milestones rings xLabels series highlightLabel beforeLabel afterLabel axes prosLabel consLabel pros cons myth fact mythLabel factLabel stampText factStamp products rows values left right topText slamText claimLabel claim claimSource scaleLabels explanation sets overlap columns causeLabel effectLabel highlights takeaway takeawayLabel events stops day incomeLabel leftLabel envelopes qLabel aLabel app deliveryNote orderLabel subtotalLabel shippingLabel taxLabel freeLabel storeName addedLabel cartLabel doneTitle etaLabel times track artist album sizes colors colorLabel sizeLabel selectLabel channelName channelTagline subscribeLabel subscribedLabel likeLabel userName assistantName prompt placeholder fields checkboxLabel successTitle successText fileName sizeUnit bands masthead speech bursts channel subhead ticker tickerTag dateline xpLabel perks foundLabel caseNo address footer printingLabel location scoreLabel reviews priceLabel amenities pricePrefix areaUnit bedsLabel bathsLabel tags ingredientsTitle stepsTitle ingredients drinkLayers cupLabel frames year oldPrice newPrice currency definition pronunciation place city region number categories cards slides chapters chapter tooltip callouts tips toasts nav url notes notesLabel description nameA nameB labelA labelB titleA titleB ctas logo pill stat group cells points countLabel goalLabel doneText field org event pairs translation languages guests hosts hostNames host age occasion greeting recipient course reason signature signatory'.split())
NUM=set('value values rating reviewCount totalCount replies reposts likes likeCount oldPrice newPrice stockStart stockEnd stockTotal days hours minutes seconds timerSeconds price amount before after target goal saved percent income score level xp max qty year distribution totalVotes total minutes etaMinutes basePrice delta shipping tax taxRate reviews beds baths area stars count highlight unitValue winner win daily bpmStart bpmPeak bpmEnd adds startCount fromValue fileSize number from to start end'.split())
NOTOP=set('from to start end count highlight total max'.split())
enum=lambda v,d,k: isinstance(v,str) and ('|' in d or re.search(r'\b(one of|Font|font family|CSS)\b',d) is not None or re.fullmatch(r'[a-z]+([A-Z][a-z]+)+',v) is not None) and k not in TXT
GEN=dict(title='Tu título',subtitle='Tu bajada',headline='Tu título',caption='Tu texto',tagline='Tu bajada',subline='Tu bajada',kicker='Nuevo',eyebrow='Nuevo',cta='Lo quiero',ctaLabel='Lo quiero',buttonLabel='Lo quiero',totalLabel='Total',productName='Tu producto',brand='Tu marca',text='Tu texto',word='Ahora',footnote='',credit='',source='')
def sirve(v):
    if isinstance(v,(str,int,float)) and not isinstance(v,bool): return True
    if isinstance(v,list): return len(v)>0 and all(sirve(x) for x in v)
    return isinstance(v,dict)
out=[]
for x in C:
    i=x['id']
    if i not in N or i in FUERA: continue
    e=ES.get(i,{}); p={}
    for k,q in x['props'].items():
        v=e.get(k,q['default']); d=q.get('doc','') or ''
        if k in (x.get('colorProps') or []) and isinstance(v,str) and re.fullmatch(r'#[0-9a-fA-F]{6}',v): p[k]=v; continue
        if k in (x.get('imageProps') or []): continue
        if isinstance(v,bool) or not sirve(v) or v in('',[]): continue
        if isinstance(v,(int,float)):
            if k in NUM and k not in NOTOP or (k=='highlight' and i=='isotype-count') or (k=='count' and i=='isotype-count'): p[k]=v
            continue
        if k not in e and (enum(v,d,k) or k not in TXT): continue
        if k not in e and isinstance(v,str) and k in GEN and not(k=='text' and len(v)>40): v=GEN[k]
        p[k]=v
    o=dict(i=i,n=N[i],c=CAT[x['category']],b=x['category'],d=x['durationInFrames'],p=p,q=' '.join(x['tags']))
    if i in REC: o['r']=REC[i]
    im=x.get('imageProps') or []
    if im: o['im']=[k for k in im if k in x['props']]; o['ml']=[k for k in o['im'] if isinstance(x['props'][k]['default'],list)]
    if x.get('weight')=='heavy': o['w']=2
    elif x.get('weight')=='medium': o['w']=1
    if x.get('overlay'): o['ov']=x.get('overlayProps') or {}
    out.append(o)
H={
'ai-answer-rank':('Tu marca en la respuesta de la IA','gancho',dict(prompt='¿Cuál me conviene comprar?',lead='Estas son las mejores opciones:',rowA='Marca A',rowB='Marca B',rowC='Marca C',brand='Tu marca'),[]),
'bar-chart-race':('Carrera de barras larga','numeros',dict(title='Ventas por producto',subtitle='Cargá tus números reales',periods='Ene, Feb, Mar, Abr, May, Jun',series='Producto A: 42, 58, 71, 96, 118, 131\nProducto B: 30, 46, 68, 92, 126, 168\nProducto C: 55, 62, 66, 70, 74, 79\nProducto D: 18, 33, 52, 61, 88, 104\nProducto E: 25, 28, 44, 58, 63, 72'),[None,None,'Período',None,'Datos de ejemplo']),
'split-flap-board':('Tablero que gira letras','gancho',dict(boardText='ULTIMO DIA'),[]),
'weight-wave':('Frase que respira','gancho',dict(text='LA PLATA SE TE VA SOLA'),[]),
'badge-pop':('Avisos sin leer','pantallas',dict(count='3'),[]),
'dynamic-grid':('Grilla con título','texto',{},['Tu título','Escribí acá la bajada, en una o dos líneas.']),
'focus-blur-resolve':('Dos palabras que enfocan','gancho',{},['Más','claro']),
'inline-highlight':('Frase subrayada','gancho',{},['Resaltá la parte que importa','de la frase','y que se entienda al toque.']),
'line-by-line-slide':('Tres líneas que entran','gancho',{},['Más consultas','Más turnos','Más ventas']),
'matrix-decode':('Palabra que se descifra','texto',dict(text='DESBLOQUEADO'),['']),
'menu-morph':('Menú que se abre','pantallas',dict(actions='Precio, Envío, Turno'),[]),
'number-pop-in':('Número que salta','numeros',dict(value='5.7',unit='k'),[]),
'page-slide':('Pantalla que cambia','pantallas',dict(label_a='Antes',label_b='Ahora'),[]),
'panel-reveal':('Panel con datos','pantallas',dict(title='Lo que incluye'),[None,'Envío a todo el país','Garantía de fábrica']),
'pendulum-swing':('Cartel que cuelga','texto',{},['','Abierto']),
'perspective-marquee':('Cinta de palabras','gancho',dict(words='NUEVO, ÚLTIMOS, ENVÍO HOY, REBAJAS'),[]),
'rgb-glitch-text':('Palabra con interferencia','gancho',dict(text='ALERTA'),[]),
'slot-machine-roll':('Tragamonedas de letras','texto',dict(result='OK'),['']),
'soft-blur-in':('Título de cine suave','texto',{},['Nuevo','Escribí acá una frase que respire.','Y acá la bajada, en una o dos líneas.']),
'strikethrough-replace':('Tachar y reemplazar','gancho',{},['Lento','Rápido']),
'success-check':('Tilde verde','pantallas',{},[]),
'text-stagger':('Frase palabra por palabra','gancho',dict(text='Te escriben y no contestás'),['']),
'text-state-swap':('Estado que cambia','pantallas',{'from-text':'Enviando pedido','to-text':'Listo'},['Pedido']),
'tilt-card':('Tarjeta con brillo','producto',dict(eyebrow='Nuevo',headline='Tu producto, en una frase'),[]),
'top-down-letters':('Letras que caen','gancho',dict(text='BASTA'),[]),
'tracking-in':('Título que se junta','texto',{},['Presentamos','TU MARCA']),
'typewriter':('Máquina de escribir','gancho',dict(text='esto nadie te lo cuenta'),[]),
}
CAR={'circle':'Ronda de productos','orbit':'Productos en órbita','path':'Productos en camino','text-circle':'Frase y productos','vision':'Vidriera en 3D'}
J={x['id'][2:]:x for x in json.load(open('sal/htmls.json'))}
for k,x in J.items():
    m=re.fullmatch(r'carousel-([a-z-]+)-(\d)',k); v={y['id']:y for y in x['vars']}
    if m: n,c,t,tx=f"{CAR[m[1]]} {m[2]}",'producto',dict(line1='Mirá todo lo que llegó',line2='y elegí el tuyo') if 'line1' in v else {},[]
    elif k in H: n,c,t,tx=H[k]
    else: continue
    if 'h-'+k in FUERA: continue
    p={y:t.get(y,v[y]['default']) for y in v if v[y]['type'] in('string','color') and y!='flapAlphabet'}
    for j,s in enumerate(tx):
        if s is not None: p[f'_t{j}']=s
    im=[y for y in v if v[y]['type']=='image']
    o=dict(i='h-'+k,n=n,c=c,b='htmls',d=round(x['dur']*30),p=p,q=' '.join(x['tags']),r=c if not m and c!='texto' else ('producto' if m and m[2] in '13' else None))
    if not o['r']: del o['r']
    if im: o['im']=im
    out.append(o)
NV={'n-curva':('Curva que crece','numeros',{}),'n-arbol':('Árbol de decisiones','gancho',{}),'n-escalera':('Escalera de pasos','gancho',{}),'n-despiece':('Celular despiezado','3d',{}),'n-ruta':('Ruta hasta tu local','mapas',{}),'n-planetas':('Planetas a escala','dibujo',{})}
for x in json.load(open('sal/novi.json')):
    n,c,_=NV[x['id']]; p={k:v for k,v in x['spec'].items() if v is not None and v!='' and not isinstance(v,bool) and k not in('depth','seed','steps','decimals')}
    o=dict(i=x['id'],n=n,c=c,b='novi',d=120,p=p,q='');
    if x['id'] in('n-curva','n-arbol','n-escalera','n-ruta'): o['r']={'n-ruta':'explicar'}.get(x['id'],c)
    if x['id'] in('n-despiece','n-ruta'): o['w']=1
    out.append(o)
ids=[o['i'] for o in out]; assert len(ids)==len(set(ids))
json.dump(out,open('sal/catalogo.json','w'),ensure_ascii=False,separators=(',',':'))
[o.pop('im',None) for o in out if o['i']=='pointcloud-orbit']; json.dump(out,open('sal/catalogo.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'piezas',sum('r' in o for o in out),'para anuncios',len(open('sal/catalogo.json').read())//1024,'KB'); print(collections.Counter(o['c'] for o in out))
K=collections.Counter()
def w(v,k):
    if isinstance(v,dict): [w(b,a) for a,b in v.items()]
    elif isinstance(v,list): [w(b,k) for b in v[:1]]
    else: K[k]+=1
for o in out: w(o['p'],'')
if '-k' in sys.argv: print(' '.join(f'{k}:{n}' for k,n in K.most_common()))
