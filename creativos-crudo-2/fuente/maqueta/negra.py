import json,sys,subprocess,wave,numpy as np
from concurrent.futures import ThreadPoolExecutor
F=24000/1001;PIZ=(55.08,67.58,88.76);SI=79.76
# (desde, hasta, escena o None, zoom, título)
S=[(40.80,42.62,None,1.0,'gancho'),(42.62,44.24,'persiana',0,0),
(44.46,45.80,None,1.14,'1. Un solo canal'),(45.90,47.58,'columna',0,0),
(47.60,49.20,None,1.0,'1. Un solo canal'),(49.20,51.98,'canales',0,0),(52.14,53.56,'techo',0,0),
(55.08,57.06,None,1.0,'2. Agencias que delegan'),(57.40,61.02,'pibe',0,0),
(61.12,62.60,None,1.16,'2. Agencias que delegan'),(62.60,65.56,None,1.0,'2. Agencias que delegan'),(65.60,67.02,None,1.2,0),
(67.58,69.06,None,1.0,'3. Nula atención'),(69.06,70.88,'visto',0,0),
(70.90,73.18,None,1.14,'3. Nula atención'),(73.18,76.14,None,1.0,'3. Nula atención'),(76.14,79.18,'reloj',0,0),
(79.68,81.26,None,1.14,'3. Nula atención'),(81.26,83.40,'noche',0,0),(83.42,85.00,None,1.0,'3. Nula atención'),(85.16,88.34,'vecino',0,0),
(88.76,90.60,None,1.0,'4. Con los mejores'),(91.24,93.10,'firme',0,0),(93.22,95.62,None,1.0,'cta')]
w=wave.open('voz.wav');SR=w.getframerate();x=np.frombuffer(w.readframes(1<<30),np.int16).astype(np.float32)/32768
if w.getnchannels()>1:x=x.reshape(-1,w.getnchannels()).mean(1)
V=[];t=0
for i,(a,b,e,z,h) in enumerate(S):
    na,nb=round(a*F),round(b*F)
    if V and abs(a-S[i-1][1])<1e-6:na=V[-1][0]+V[-1][1]
    V.append((na,nb-na,e,z,h,t));t+=nb-na
TOT=t
LIN='''Estos son|los tres motivos por|el que tu negocio|va a morir|El primero|dependés de|un solo canal|de ventas|Tenés un|negocio físico|a la calle|o solo vendés|por Instagram|o solo vendés|por tu sitio web|Tenés un techo|muy bajo|Segundo|dependés de|agencias delegadas|Una agencia|que le da|30 negocios|a un solo pibe|Ese pibe|no entiende nada|¿Cómo pretendés vos|que ese pibe|escale tu negocio?|No, no,|no, no,|no tiene sentido|Tercer punto|Nula atención|al cliente|Hoy en día|los negocios|que más escalan|son negocios|que se enfocan|100%|en su atención|al cliente|y en tener|un CRM|que conteste|a las 24 horas|del día|Si vos te dormís|a las 10|de la noche|y te llega|una consulta|a las 12 y media|1 de la mañana|¿quién la contesta?|Esa venta|nadie la contesta|y se va|con otro negocio|Y cuarto|y mucho más|importante|trabajar siempre|con los mejores|Si te interesa|nuestra propuesta|contactanos'''
W=json.load(open('w.json'))
for q in W:
    if q['t']=='Si' and 79<q['s']<79.9:q['s']=SI
W=[dict(q) for q in W];fix={'30':'30','%':None}
def ts(q):q=max(0,q);return f'{int(q//3600)}:{int(q//60%60):02d}:{q%60:05.2f}'
def ass():
    o=['[Script Info]','PlayResX: 1080','PlayResY: 1920','WrapStyle: 2','[V4+ Styles]','Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding',
    'Style: C,Brico,90,&H00FFFFFF,&H00141414,&H80000000,0,1,7,2,5,40,40,0,1','Style: T,Brico,88,&H00141414,&H0020B4FF,&H00000000,0,3,20,0,5,40,40,0,1','Style: H,Brico,92,&H00141414,&H00FFFFFF,&H00000000,0,3,20,0,5,40,40,0,1','[Events]','Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text']
    # títulos
    j=0
    while j<len(V):
        h=V[j][4]
        if not h:j+=1;continue
        k=j
        while k+1<len(V) and V[k+1][4]==h:k+=1
        a,b=V[j][5]/F,(V[k][5]+V[k][1])/F
        tx={'gancho':'3 motivos por los que tu negocio va a morir','cta':'Escribinos y lo vemos'}.get(h,h);st='H' if h=='gancho' else 'T'
        if h=='gancho':tx='3 motivos por los que tu\\Nnegocio va a morir'
        o.append(f'Dialogue: 1,{ts(a)},{ts(b)},{st},,0,0,0,,{{\\pos(540,{1110 if h=='gancho' else 230 if S[j][0] in PIZ else 1170})\\fscx86\\fscy86\\t(0,130,\\fscx100\\fscy100)}}{tx}');j=k+1
    ws=[]
    for na,n,e,z,h,t0 in V:
        a,b=na/F,(na+n)/F
        for q in W:
            m=(q['s']+q['e'])/2
            if a<=m<b:
                if q['t']=='%':ws[-1][0]+='%';ws[-1][2]=q['e']-a+t0/F;continue
                ws.append([q['t'],max(q['s']-a,0)+t0/F,min(q['e'],b)-a+t0/F,bool(e),(na,n,t0)])
    ch=[];p=0
    for l in LIN.split('|'):
        l=l.split();c=ws[p:p+len(l)];p+=len(l)
        for v,q in zip(l,c):
            lim=lambda z:''.join(m for m in z.lower() if m.isalnum())
            assert lim(v)==lim(q[0]),(v,q[0]);q[0]=v
        assert len({q[4] for q in c})==1,l
        ch.append(c)
    assert p==len(ws),(p,len(ws))
    for i,c in enumerate(ch):
        if c[0][4][2]==0:continue
        na,n,t0=c[0][4];fin=(t0+n)/F;fin=min(fin,ch[i+1][0][1]) if i+1<len(ch) else TOT/F
        y=1500 if c[0][3] else 1590 if any(abs(na-p*F)<2 for p in PIZ) else 1345;tx=[q[0] for q in c];fs=min(116 if len(' '.join(tx))>10 else 136,int(2250/max(1,len(' '.join(tx)))))
        for k,q in enumerate(c):
            a=q[1] if k else (t0/F if abs(q[1]-t0/F)<.25 else q[1]);b=c[k+1][1] if k+1<len(c) else fin
            l=' '.join(('{\\c&H20B4FF&}'+v+'{\\c&HFFFFFF&}') if m==k else v for m,v in enumerate(tx))
            o.append(f'Dialogue: 0,{ts(a)},{ts(b)},C,,0,0,0,,{{\\pos(540,{y})\\fs{fs}'+('\\fscx90\\fscy90\\t(0,90,\\fscx100\\fscy100)' if k==0 else '')+f'}}{l}')
    open('seg/negra.ass','w').write('\n'.join(o));return ch
def fx(o):
    rg=np.random.default_rng(4);sr=SR
    q=lambda d:np.arange(int(d*sr))/sr
    def put(y,t,g):
        p=int(t*sr);n=min(len(y),len(o)-p)
        if n>0:o[p:p+n]+=y[:n]*g
    u=q(.06);click=(rg.normal(size=len(u))*.5+np.sin(2*np.pi*1900*u)*.4)*np.exp(-u*130)
    u=q(.3);thud=np.sin(2*np.pi*(58*u+5*(1-np.exp(-u*28))))*np.exp(-u*16)+rg.normal(size=len(u))*np.exp(-u*90)*.25
    u=q(.12);pop=np.sin(2*np.pi*(420*u+2600*u*u))*np.exp(-u*34)
    u=q(.8);ding=(np.sin(2*np.pi*1318*u)+.5*np.sin(2*np.pi*1976*u))*np.exp(-u*8)*.5
    u=q(.42);buzz=np.sign(np.sin(2*np.pi*155*u))*.25*(np.sin(2*np.pi*7*u)>-.4);buzz=np.convolve(buzz,np.ones(40)/40,'same')
    u=q(.3);cr=np.convolve(rg.normal(size=len(u)),np.ones(9)/9,'same')*np.sin(2*np.pi*23*u)**2*np.exp(-u*7)
    for na,n,e,z,h,t0 in V:
        s,d=t0/F,n/F
        if e=='persiana':[put(click,s+.24+k*d*.4/9,.10) for k in range(8)];put(thud,s+.2+d*.38,.45);put(thud,s+d*.62+.12,.4)
        if e=='columna':put(cr,s+.1,.5);put(cr,s+d*.55,.6);put(pop,s+.16,.12)
        if e=='canales':put(cr,s+.2,.35);put(thud,s+d*.5+.12,.36);put(cr,s+d*.72,.4)
        if e=='techo':put(thud,s+d*.42,.5)
        if e=='pibe':[put(thud,s+.15+(d*.8-.15)*k/30.99+.2,.11+.05*rg.random()) for k in range(30)]
        if e=='visto':[put(pop,s+k*d+.05,.17) for k in (0,.3,.56)]
        if e=='reloj':[put(click,s+.05+k*.25,.07) for k in range(int(d/.25))];[put(pop,s+.12+k*(d-.5)/6,.12) for k in range(6)]
        if e=='noche':put(buzz,s+d*.2,.35);put(ding,s+d*.2+.05,.05)
        if e=='vecino':[put(pop,s+d*(.5+.34*(k+.5)/4)+.03,.08) for k in range(4)];put(ding,s+d*.84+.05,.10)
        if e=='firme':[put(thud,s+.12+k*.07,.24) for k in range(4)];put(ding,s+.5,.09)
def audio():
    o=np.zeros(round(TOT/F*SR),np.float32);N=len(o)
    for i,(na,n,e,z,h,t0) in enumerate(V):
        p0,p1=round(t0/F*SR),min(N,round((t0+n)/F*SR));a=round(na/F*SR);g=x[a:a+p1-p0].copy();f=int(.006*SR);r=np.linspace(0,1,f)
        if not(i and V[i-1][0]+V[i-1][1]==na):g[:f]*=r
        if not(i+1<len(V) and V[i+1][0]==na+n):g[-f:]*=r[::-1]
        o[p0:p1]=g
    o.tofile('seg/v.f32');b=['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','seg/v.f32','-af','highpass=f=75,afftdn=nr=10:nf=-42,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2','-f','f32le','-ar',str(SR),'seg/v2.f32'];subprocess.run(b,check=True)
    o=np.fromfile('seg/v2.f32',np.float32);o=np.pad(o,(0,max(0,N-len(o))))[:N];o*=.11/np.sqrt((o[abs(o)>.01]**2).mean());fx(o)
    o.tofile('seg/m.f32')
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','1','-i','seg/m.f32','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    I=float(r.split('I:')[-1].split('LUFS')[0]);o*=10**((-14-I)/20);k=.64;o=np.where(abs(o)>k*.75,np.sign(o)*(k*.75+k*.25*np.tanh((abs(o)-k*.75)/(k*.25))),o);o.astype(np.float32).tofile('seg/m.f32')
def cara(i):
    na,n,e,z,h,t0=V[i];cx,cy=CARA.get(i,(.5,.36));d=n
    k=f'{z}*(1+0.035*n/{d})';L='format=yuv420p,curves=all=\'0/0 0.25/0.25 0.6/0.66 1/1\',colorbalance=gm=-0.05:rm=0.03:gh=-0.03,eq=saturation=1.08:contrast=1.04'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{max(0,na/F-.02):.4f}','-i','crudo.bin','-frames:v',str(n),'-an','-vf',f"scale=w='2*trunc(540*{k})':h='2*trunc(960*{k})':eval=frame:flags=bicubic,crop=1080:1920:x='(iw-1080)*{cx}':y='(ih-1920)*{cy}',{L},setsar=1",'-c:v','libx264','-crf','14','-preset','veryfast','-r','24000/1001',f'seg/c{i}.mp4'],check=True)
CARA=json.load(open('cara.json')) if __import__('os').path.exists('cara.json') else {}
CARA={int(k):v for k,v in CARA.items()}
if __name__=='__main__':
    m=sys.argv[1]
    if m=='nf':[print(v[2],v[1]) for v in V if v[2]]
    if m=='plan':print('total',TOT/F);[print(f'{c[0][1]:.2f}',' '.join(q[0] for q in c),'*' if c[0][3] else '') for c in ass()]
    if m=='caras':list(ThreadPoolExecutor(3).map(cara,[int(q) for q in sys.argv[2:]] or [i for i,v in enumerate(V) if not v[2]]))
    if m=='fin':
        ass();audio();I=[];g=''
        for i,v in enumerate(V):I+=['-i',f'br/{v[2]}.mp4' if v[2] else f'seg/c{i}.mp4'];g+=f'[{i}:v]trim=end_frame={v[1]},setpts=N*1001/24000/TB,setsar=1,format=yuv420p[v{i}];'
        g+=''.join(f'[v{i}]' for i in range(len(V)))+f'concat=n={len(V)}:v=1:a=0,setpts=N*1001/24000/TB,ass=seg/negra.ass:fontsdir=../dl2/fnt[o]'
        subprocess.run(['ffmpeg','-v','error','-y',*I,'-f','f32le','-ar',str(SR),'-ac','1','-i','seg/m.f32','-filter_complex',g,'-map','[o]','-map',f'{len(V)}:a','-r','24000/1001','-c:v','libx264','-preset','fast','-crf','19','-maxrate','2600k','-bufsize','6M','-profile:v','high','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart','fin5/negra.mp4'],check=True)
