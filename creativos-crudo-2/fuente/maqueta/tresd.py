import json,re,sys,subprocess as sp,numpy as np,wave
from take import T
S=json.load(open('sel.json'));W=[]
for k in('canva','leads','factu','instal','flub','likes','rama','likes2','cal','obj','seg','seg3','ig','ads2'):W+=[tuple(w[:3]) for w in S[k]]
W+=[('Ellos',72.8,73.02),('te',73.02,73.15),('traen',73.15,73.42),('likes,',73.42,73.95),('nosotros',74.2,74.55),('tenemos',74.55,74.85),('ventas.',74.85,75.35)]
W=[('¿qué',)+w[1:] if abs(w[1]-330.26)<.01 else ('vos?',)+w[1:] if abs(w[1]-331.26)<.01 else w for w in W]
W.sort(key=lambda w:w[1])
R=dict(para=('A1',4.95,6.04),a1a=('A1',6.3,9.10),a1b=('A1',9.10,11.12),a1c=('A1',11.12,12.78),a2a=('A2',13.6,16.96),a2b=('A2',17.3,19.06),a2c=('A2b',26.0,27.98),
a3a=('A3',61.2,64.4),a3b=('A3',64.4,65.6),a4a=('A4',72.8,73.95),a4b=('A4',74.2,75.35),
l1a=('L1',97.7,100.66),l1b=('L1',101.0,102.26),l1c=('L1',102.4,104.38),l0=('L2',122.85,125.54),l2a=('L2',125.95,128.2),l2b=('L2',128.2,130.74),
c1a=('C1',148.38,150.16),c1b=('C1',150.16,152.36),c3a=('C3',188.5,190.98),c3b=('C3',191.25,193.12),
s1a=('S1',222.3,224.5),s1b=('S1',224.76,227.8),s1c=('S1',227.92,231.54),s2a=('S2',262.8,264.84),s2b=('S2',265.16,268.9),s2c=('S2',268.96,271.58),
i1a=('I1',324.69,326.92),i1b=('I1',327.08,329.48),i1c=('I1',329.75,331.4),i1d=('I1',331.95,334.06),i1e=('I1',334.06,336.08),
g2a=('G2',359.6,362.56),g2b=('G2',362.56,364.82),g2c=('G2',364.82,367.14),
f1=('FL',87.9,91.56),f2=('FL',91.7,92.94),f3=('FL',94.1,95.14),r1=('RA',105.16,108.48),r2=('RA',108.6,110.08))
wv=wave.open('voz.wav');x=np.frombuffer(wv.readframes(wv.getnframes()),dtype='int16')/32768
def db(t):i=int(t*16000);s=x[i-160:i+160];return 20*np.log10(np.sqrt((s**2).mean())+1e-6)
def snap(k):
    tk,a,b=R[k];q=np.arange(a-.12,a+.45,.01);v=[db(t) for t in q]
    if db(a)<-43: a=next((t for t,d in zip(q,v) if t>=a and d>-41),a)-.04
    else:
        c=[(db(t),t) for t in np.arange(a-.1,a+.06,.01)];a=min(c)[1]
    if db(b)<-43:
        while db(b-.01)<-43 and b>a+.3:b-=.01
        b+=.07
    else:
        c=[(db(t),t) for t in np.arange(b-.05,b+.16,.01)];b=min(c)[1]+(.03 if min(c)[0]<-43 else 0)
    return tk,max(a,T[tk][0]),min(b,T[tk][1]-.05)
FIX={'MetaAds':'Meta Ads','leads':'leads'}
def words(k,a,b):
    o=[]
    lo,hi=R[k][1],R[k][2]
    for t,s,e in W:
        m=(s+e)/2
        if m<lo-.02 or m>hi+.02:continue
        t=FIX.get(t,t);u=t.lower();t=re.sub(r'\b(canva|instagram|meta ads|google|ads|dios)\b',lambda m:PRO[m[0]],u)
        if t.startswith('.000') and o:o[-1][0]+=t;o[-1][2]=e;continue
        o.append([t,max(s,a),min(e,b)])
    return o
E,N='E','N'
C='Escribinos y te contamos cómo'
def corte(k,pal,a2,b2):
    tk,a,b=R[k];q=next(w[1] for w in W if a-.02<=w[1]<=b and w[0].lower().strip(',.')==pal);R[a2]=(tk,a,q);R[b2]=(tk,q,b)
corte('s2b','es','s2b1','s2b2');corte('s1b','amplíes','s1b1','s1b2')
BR={}
def L(br,*g):
    o=[];q=0
    for side,ks in g:
        for k in ks.split():
            o.append((k,side,'mc'[q%2]));q+=k not in br
    return o
B=dict(a1b='tostadas',a1c='cobro',c1b='calen',l0='corazones',l1a='corazones',l1c='caja',s2a='seguidores',s1a='seguidores',i1b='carrusel',a2b='leads',a2c='crece',c3b='iman',l2b='lluvia',s2b2='cartera',s1b2='cartera',s2c='sosten',i1e='canal',g2b='autos',g2c='vendido')
P=[
('largo-1-ellos-y-nosotros-3d','¿Pagás 500 lucas por tres placas?',L(B,(E,'a1a a1b a1c'),(N,'a2a a2b a2c'),(E,'c1a c1b'),(N,'c3a c3b'),(E,'l0'),(N,'l2a l2b'),(E,'s2a'),(N,'s2b1 s2b2 s2c'),(E,'i1a i1b i1c'),(N,'i1d i1e g2a g2b g2c a3a a3b')),C,
 {'c1a':'1. El contenido','l0':'2. Los likes','s2a':'3. Los seguidores','i1a':'4. Tu Instagram','g2a':'5. Los anuncios'}),
('largo-2-donde-estan-las-ventas-3d','Likes o ventas. Elegí.',L(B,(E,'a4a'),(N,'a4b'),(E,'l1a l1b l1c'),(N,'l2a l2b'),(E,'i1a i1b i1c'),(N,'i1d i1e'),(E,'s1a'),(N,'s1b1 s1b2 s1c g2a g2b g2c a3a a3b')),C,
 {'i1a':'¿Y tu Instagram?','s1a':'¿Y los seguidores?','g2a':'Así se traen ventas'}),
('largo-3-cinco-senales-3d','5 señales de una agencia trucha',L(B,(None,'para'),(E,'a1a a1b a1c c1a c1b i1a i1b i1c s2a l1a l1b l1c'),(N,'a4b a2a a2b c3a c3b i1d i1e s1b1 s1b2 s1c g2a g2b g2c a3a a3b')),C,
 {'a1b':'1. Tres placas y a cobrar','c1a':'2. Publica para cumplir','i1a':'3. Presencia y nada más','s2a':'4. Te vende seguidores','l1a':'5. Festeja likes','a4b':'Ahora, lo nuestro','c3a':'Contenido con objetivo','i1d':'Instagram que vende','g2a':'Anuncios que traen gente'}),
]
BR=B
KEY='cansado canva 500 convierten calificados facturación escalar likes ventas venta interés 10.000 calendario atención clientes seguidores rentable instagram carrusel canal meta google tráfico convertido negocio objetivo ojalá rama interesa estrategia'.split()
G='colorbalance=rs=.05:gs=-.045:rm=.015:gm=-.05:bm=.01:rh=.02:gh=-.035,eq=gamma=1.24:contrast=1.09:saturation=.9'
GE='colorbalance=rs=.05:gs=-.045:rm=.05:gm=-.05:rh=.03:gh=-.03,eq=gamma=1.08:contrast=1.14:saturation=.16'
CON='de un una el la los las y que tu tus en a con su es se te solo 500 meta google para lo'.split()
PRO={'canva':'Canva','instagram':'Instagram','meta ads':'Meta Ads','google':'Google','ads':'Ads','dios':'Dios'}
tc=lambda t:_tc(max(0,t-.021))
_tc=lambda t:f'{int(t//3600)}:{int(t//60%60):02d}:{t%60:05.2f}'
def build(i):
    n,ti,L,cta,HD=P[i];t=0;V=[];A=[];ev=[];chunks=[];sw=[];prev='x';kin=0
    for k,side,fr in L:
        tk,a,b=snap(k)
        if V and V[-1][1]==tk and abs(R[V[-1][0]][2]-R[k][1])<.005:a=V[-1][2]+V[-1][3]
        d=round((b-a)*24000/1001)*1001/24000;b=a+d;V.append((k,tk,a,d,side,fr,t));w=words(k,a,b)
        cur=[]
        for j,q in enumerate(w):
            cur.append([q[0],q[1]-a+t,q[2]-a+t]);s=' '.join(c[0] for c in cur)
            nx=w[j+1] if j+1<len(w) else None
            if nx is None or re.search(r'[,.?…]$',q[0]) and len(s)>3:chunks.append((cur,t+d if nx is None else nx[1]-a+t,(side,k in BR)));cur=[]
            elif (len(cur)>=4 or len(s)+len(nx[0])>18) and not (nx[0].strip(',.?') in ('sea','mes','sería','interesa','objetivo') and len(s)+len(nx[0])<24):
                z=[]
                while len(cur)>1 and cur[-1][0].lower() in CON:z.insert(0,cur.pop())
                chunks.append((cur,z[0][1] if z else nx[1]-a+t,(side,k in BR)));cur=z
        if side!=prev and prev!='x' and side:sw.append(t)
        prev=side;t+=d
    tot=t
    # subtitulos
    O=[]
    for c,end,(side,ro) in chunks:
        s0=max(c[0][1],0);end=min(max(end,s0+.12),tot)
        one=len(' '.join(q[0] for q in c));fs=158 if one<=10 else 136 if one<=14 else 118 if one<=18 else 100
        for j,q in enumerate(c):
            st=s0 if j==0 else q[1];en=end if j+1==len(c) else c[j+1][1]
            if en-st<.02:continue
            tx=' '.join((r'{\c&H1FB0FF&}' if side!=E else r'{\c&HFFFFFF&}')+r['0'] if 0 else (('{\\c&H20B4FF&}'+z[0]+'{\\c&HFFFFFF&}') if m==j else z[0]) for m,z in enumerate(c)).replace(',','').replace('.}','}')
            tx=re.sub(r'(?<!\d)\.(?=\s|$|\{)|(?<=\D)\.(?=\{|$)','',tx)
            pop='{\\fscx86\\fscy86\\t(0,90,\\fscx100\\fscy100)}' if j==0 else ''
            O.append(f'Dialogue: 2,{tc(st)},{tc(en)},Cap,,0,0,0,,{{\\pos(540,{1575 if ro else 1300})\\fs{fs}}}{pop}{tx}')
    # etiqueta de lado
    r=[]
    for k,tk,a,d,side,fr,s in V:
        if k in BR:side=None
        if r and r[-1][0]==side:r[-1][2]=s+d
        else:r.append([side,s,s+d])
    for side,s,e in r:
        if side:O.append(f'Dialogue: 3,{tc(s)},{tc(e)},{"Ellos" if side==E else "Nos"},,0,0,0,,{{\\pos(540,1168)\\fscx60\\fscy60\\t(0,110,\\fscx100\\fscy100)}}{"ELLOS" if side==E else "NOSOTROS"}')
    te=min(3.2,next(s for k,_,_,_,_,_,s in V if k in BR));
    cs=next((s for k,_,_,_,_,_,s in V if k=='a3a'),V[-1][6]) if 1 else V[-1][6]
    O.append(f'Dialogue: 4,{tc(0)},{tc(min(te,cs))},Tit,,0,0,0,,{{\\pos(540,322)\\fs{min(104,int(2650/len(ti)))}}}{ti}')
    hs=[(s,HD[k]) for k,_,_,_,_,_,s in V if k in HD]
    if hs and hs[0][0]<te:O[-1]=O[-1].replace(tc(min(te,cs)),tc(hs[0][0]))
    for q,(s,x) in enumerate(hs):
        e=min([s+2.7,cs]+[z for z,_ in hs if z>s]);O.append(f'Dialogue: 4,{tc(s)},{tc(e)},Tit,,0,0,0,,{{\\pos(540,322)\\fs{min(104,int(2650/len(x)))}\\fscx70\\fscy70\\t(0,130,\\fscx100\\fscy100)}}{x}')
    O.append(f'Dialogue: 4,{tc(cs)},{tc(tot)},Cta,,0,0,0,,{{\\pos(540,322)\\fs{min(98,int(2650/len(cta)))}\\fscx70\\fscy70\\t(0,130,\\fscx100\\fscy100)}}{cta}')
    st=lambda nm,fs,c,o,bs,bd,sh,mg=40:f'Style: {nm},Brico,{fs},{c},{c},{o},&H78000000,0,0,0,0,100,100,0,0,{bs},{bd},{sh},5,{mg},{mg},0,1'
    open(f'seg/{n}.ass','w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\nScaledBorderAndShadow: yes\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'+'\n'.join([st('Cap',88,'&H00FFFFFF','&H00101010',1,7,4,70),st('Tit',104,'&H00121212','&H00FFFFFF',3,20,0),st('Cta',94,'&H00121212','&H0020B4FF',3,20,0),st('Ellos',62,'&H00FFFFFF','&H00555555',3,13,0),st('Nos',62,'&H00121212','&H0020B4FF',3,13,0)])+'\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'+'\n'.join(O)+'\n')
    return n,V,sw,tot,chunks
def fx(o,V,sr):
    rg=np.random.default_rng(9);env=lambda n,k:np.exp(-np.arange(n)/sr*k)
    def put(x,t,g):
        p=max(0,int(t*sr));n=min(len(x),len(o)-p)
        if n>0:o[p:p+n]+=x[:n]*g
    n=int(.06*sr);click=rg.normal(size=n)*env(n,160)*.5+np.sin(2*np.pi*1900*np.arange(n)/sr)*env(n,120)*.4
    n=int(.28*sr);q=np.arange(n)/sr;thud=np.sin(2*np.pi*(62*q+38*(1-np.exp(-q*28))/28*4))*env(n,17)+rg.normal(size=n)*env(n,90)*.25
    n=int(.12*sr);q=np.arange(n)/sr;pop=np.sin(2*np.pi*(420*q+2600*q*q))*env(n,34)
    n=int(.7*sr);q=np.arange(n)/sr;ding=(np.sin(2*np.pi*1318*q)+.5*np.sin(2*np.pi*1976*q))*env(n,8)*.5
    n=int(.9*sr);q=np.arange(n)/sr;boom=np.sin(2*np.pi*(44*q+20*(1-np.exp(-q*9))/9))*env(n,4.5)
    n=int(.5*sr);aire=np.convolve(rg.normal(size=n),np.ones(16)/16,'same')*np.sin(np.pi*np.arange(n)/n)**2
    u=np.arange(int(.32*sr))/sr;mon=(np.sin(2*np.pi*2350*u)+.6*np.sin(2*np.pi*3520*u))*np.exp(-u*16)*.4
    D=dict((b,n) for b,n in NF())
    for k,tk,a,_,side,fr,s in V:
        b=BR.get(k);R_=range
        if not b:continue
        d=D[b]*1001/24000
        if b=='tostadas':
            for i in R_(3):put(click,s+d*(.12+.25*i),.30);put(pop,s+d*(.12+.25*i)+.05,.16)
        if b=='cobro':put(aire,s+.1,.5);put(thud,s+d*.36,.6);put(boom,s+d*.36,.30);put(pop,s+d*.6+.06,.14)
        if b=='calen':[put(click,s+.08+i*d*.52/35,.06) for i in R_(35)];put(thud,s+d*.6+.13,.42)
        if b=='corazones':[put(pop,s+i*d*.74/22+.34,.05+.04*rg.random()) for i in R_(22)]
        if b=='caja':put(click,s+d*.26,.3);put(ding,s+d*.26,.16);put(thud,s+d*.26+.2,.28);put(boom,s+d*.3,.22)
        if b=='seguidores':[put(pop,s+.1+i*d*.5/12,.07) for i in R_(12)];put(thud,s+d*.6+.15,.42)
        if b=='carrusel':
            for i,h in enumerate([523,659,784,659,523,659,784,1047,784,659]):
                u=np.arange(int(.24*sr))/sr;put(np.sin(2*np.pi*h*u)*np.exp(-u*14),s+.05+i*.24,.055)
            put(thud,s+d*.52+.08,.3)
        if b=='leads':[put(thud,s+.02+i*(d-.55)/5+.12,.2) for i in R_(5)];[put(pop,s+.02+i*(d-.55)/5+.28,.1) for i in R_(5)]
        if b=='crece':[put(pop,s+i*.1+.15,.11) for i in R_(5)];[put(mon,s+i*.1+d*.45,.08) for i in R_(4)]
        if b=='iman':[put(aire,s+d*.12+i*d*.08+.05,.10) for i in R_(8)];[put(click,s+d*.12+i*d*.08+.42,.16) for i in R_(8)]
        if b=='lluvia':[put(mon,s+.1+i*d*.7/20+.5,.05) for i in R_(20)];[put(pop,s+d*(.2+i*.22)+.04,.15) for i in R_(3)]
        if b=='cartera':[put(pop,s+i*(d-.5)/12+.36,.11) for i in R_(12)]
        if b=='sosten':[put(thud,s+i*(d-.45)/4+.14,.32) for i in R_(4)]
        if b=='canal':[put(aire,s+max(0,i*(d-.5)/6-.05),.13) for i in R_(6)];[put(pop,s+i*(d-.5)/6+.5,.09) for i in R_(6)]
        if b=='autos':put(aire,s+.1,.25);put(aire,s+.9,.25);[put(np.sign(np.sin(2*np.pi*h*np.arange(int(.09*sr))/sr))*.2,s+x,.12) for x in(.5,.64) for h in(415,520)]
        if b=='vendido':[put(thud,s+i*d*.62/6+.23,.27) for i in R_(6)];put(ding,s+d*.66,.09)
_N={}
def NF():
    if not _N:
        for i in range(len(P)):
            for k,_,_,d,_,_,_ in build(i)[1]:
                if k in BR:_N[BR[k]]=max(_N.get(BR[k],0),round(d*24000/1001))
    return list(_N.items())
def render(i):
    n,V,sw,tot,_=build(i);c=['ffmpeg','-v','error','-y'];f=[]
    for j,(k,tk,a,d,side,fr,s) in enumerate(V):
        c+=['-ss',f'{max(0,a-T[tk][0]-.02):.4f}','-t',f'{d+.2:.4f}','-i',f'tk/{tk}_{fr}.mp4'] if k not in BR else ['-i',f'br3/{BR[k]}.mp4'];g=GE if side==E else G;z=.05 if j%2==0 else .03
        nf=round(d*24000/1001)
        if k in BR:f.append(f'[{j}:v]trim=end_frame={nf},setpts=N*1001/24000/TB,setsar=1,format=yuv420p[v{j}]');continue
        f.append(f"[{j}:v]trim=end_frame={nf},setpts=N*1001/24000/TB,{g},scale=w='2*trunc(540*(1+{z}*t/{d:.3f}))':h=-2:eval=frame:flags=bicubic,crop=1080:1920:(iw-1080)/2:(ih-1920)*.36,setsar=1,format=yuv420p[v{j}]")
    m=len(V);sr=48000;au=np.zeros(round(tot*sr),'float32')
    for q,(k,tk,a,d,side,fr,s) in enumerate(V):
        i0=round(s*sr);L=min(round((s+d)*sr),len(au))-i0;z=LI[round(a*sr):round(a*sr)+L].copy()
        cont=q>0 and V[q-1][1]==tk and abs(V[q-1][2]+V[q-1][3]-a)<1e-6;nex=q+1<m and V[q+1][1]==tk and abs(a+d-V[q+1][2])<1e-6
        if not cont:z[:600]*=np.linspace(0,1,600)
        if not nex:z[-960:]*=np.linspace(1,0,960)
        if k=='a3a' and not cont:
            h=max(0,round((61.225-a)*sr));z[:h]=0;z[h:h+960]*=np.linspace(0,1,960)
        au[i0:i0+L]=z
    au.tofile(f'seg/{n}.f32')
    q=sp.run(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','1','-i',f'seg/{n}.f32','-af','loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000','-f','f32le','-ac','1','-'],stdout=sp.PIPE,check=True)
    o=np.frombuffer(q.stdout,'float32').copy();print(n,'muestras',len(o)-len(au));o=np.pad(o,(0,max(0,len(au)-len(o))))[:len(au)]*1.25
    rg=np.random.default_rng(4);w=np.convolve(rg.normal(size=15360),np.ones(14)/14,'same');e=np.concatenate([np.linspace(0,1,9600)**3,np.linspace(1,0,5760)**2]);w=w/abs(w).max()*e*.11
    for s in sw:
        p=max(0,round((s-.2)*sr));u=min(len(w),len(o)-p);o[p:p+u]+=w[:u]
    fx(o,V,sr)
    o=np.where(abs(o)>.7,np.sign(o)*(.7+.15*np.tanh((abs(o)-.7)/.15)),o).astype('float32');o.tofile(f'seg/{n}.f32')
    c+=['-f','f32le','-ar','48000','-ac','1','-i',f'seg/{n}.f32']
    f.append(''.join(f'[v{j}]' for j in range(m))+f'concat=n={m}:v=1:a=0,unsharp=5:5:.35,ass=seg/{n}.ass:fontsdir=fnt[v]')
    c+=['-filter_complex',';'.join(f),'-map','[v]','-map',f'{m}:a','-r','24000/1001','-c:v','libx264','-preset','fast','-crf','20','-maxrate',f'{min(3100,int(16.9e6*8/tot/1000-200))}k','-bufsize','5M','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','192k','-ac','2','-movflags','+faststart','-t',f'{tot:.4f}',f'fin6/{n}.mp4']
    sp.run(c,check=True);print(n,round(tot,1),flush=True)
wl=wave.open('limpio.wav');LI=np.frombuffer(wl.readframes(wl.getnframes()),dtype='int16').astype('float32')/32768
if __name__=='__main__':
    if sys.argv[1]=='nf':[print(b,n) for b,n in NF()]
    elif sys.argv[1]=='plan':
        for i in range(len(P)):
            n,V,sw,tot,ch=build(i);print(f'{n} {tot:.1f}s | '+' / '.join(' '.join(q[0] for q in c[0]) for c in ch))
    else:
        for i in sys.argv[1:]:render(int(i))
