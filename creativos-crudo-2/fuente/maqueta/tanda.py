# 17 crudos -> 9 videos. Modos: plan | caras [k n] | nf | fin <video...>
import json,sys,subprocess,numpy as np,cv2,os,hashlib
F=24000/1001;SR=48000
C16=[('16:8-18',11.24,13.12,None,1.0,'¿Qué incluye/nuestro CRM propio?'),('16:8-18',13.64,16.76,'robots',0,'Agentes de IA/trabajando/las 24 horas/del día/en automático'),
(16,17.74,22.06,'masivos',0,'Chatbot para que/realices/envíos masivos/para recuperar/clientela perdida'),(16,23.05,24.22,'lector',0,'Lector de/comprobantes'),(16,24.22,26.56,None,1.06,'y todo esto/adaptado/a tu negocio')]
D15=[(15,9.76,11.18,None,1.1,'Dejá de perder/jugadores'),(15,11.18,12.72,'servidor',0,'por problemas de/infraestructura'),(15,13.18,14.76,None,1.3,'Escribinos/y trabajá con/los mejores')]
D14=[(14,9.14,10.48,None,1.1,'Dejá de perder/jugadores'),(14,10.48,11.88,'servidor',0,'por problemas de/infraestructura'),(14,12.18,13.72,None,1.3,'Escribinos/y trabajá con/los mejores')]
X={
'1-tu-local':('Tu local solo no alcanza',[(5,4.78,7.66,None,1.3,'Si tu negocio/depende/solamente/de tu local'),(5,7.66,10.84,'torta',0,'te estás/perdiendo/una torta/de guita'),
(5,53.68,55.58,'llueve',0,'Llueve,/no vendés'),(5,55.8,58.56,'corte',0,'te cortan/la calle,/no vendés'),(5,58.8,61.2,'finde',0,'¿Es fin de mes?/Tampoco vendés'),
(5,61.3,62.46,None,1.3,'¿Y vos qué/te quedás haciendo?'),(5,62.46,64.56,'puerta',0,'Esperando,/mirando/a la puerta/que alguien entre'),(5,64.88,65.6,None,1.6,'No funciona así'),
(5,78.26,84.94,'sillon',0,'Mientras tanto,/tu cliente está/tirado en el sillón/a 10 cuadras/de tu local,/mirando/el teléfono/y comprándole/a otro'),(5,85.1,86.38,None,1.3,'¿Por qué?/Porque'),(5,87.57,88.82,'anuncio',0,'le apareció/en una publicidad'),
(5,98.94,100.68,None,1.3,'¿Es mejor que vos?/No'),(5,100.8,101.78,None,1.6,'¿Cuál es/la diferencia?'),(5,102.0,103.72,'vecino',0,'Que le apareció/desde su celular'),('5:102-117',114.1,116.86,'torta2',0,'Esa es/la torta de guita/que te estás/perdiendo'),
(6,29.48,31.72,None,1.3,'No te estoy/diciendo que/cierres tu local'),(6,31.72,34.0,None,1.55,'Lo que te estoy/queriendo decir/con esto'),(6,34.0,37.56,'online',0,'es que más del 70%/de las ventas/hoy en día/son online'),
(6,37.56,40.94,'fuga',0,'así que hacés/vos mismo la cuenta/de cuánta plata/estás perdiendo'),(6,40.94,43.56,None,1.3,'por no tener/un sitio web,/por no hacer/anuncios'),(6,59.0,61.72,None,1.5,'o por no hacer/contenido orgánico/en Instagram'),
(7,1.9,3.28,None,1.3,'Si querés/escalar'),(7,3.28,6.82,'crece',0,'la facturación/de tu negocio/y el crecimiento/online de tu tienda,'),(7,7.04,8.5,None,1.5,'no dudes en/contactarnos')]),
'2-otras-agencias':('¿Cuántas ya te fallaron?',[(2,2.52,4.4,None,1.0,'¿Cuántas agencias/ya te cag*ron?'),(2,4.8,8.56,'pdfs',0,'¿Cuántos PDF/de mi*rda/compraste/y no tuviste/ni un p*to/resultado?'),(2,10.4,12.4,None,1.1,'¿Cuántos cursos/de mi*rda/ya compraste?'),(2,12.74,15.98,'cursos',0,'¿Y cuántos cursos/de mi*rda/vas a seguir/comprando?'),
('2:16-40',22.14,24.36,None,1.15,'¿Querés realmente/vender más,/mes por mes,'),('2:16-40',24.44,27.92,'crece',0,'subir/tu facturación/y escalar/tu negocio/de una vez/por todas?'),(2,43.28,45.7,None,1.0,'A vos lo que/te falta/no es un curso/ni un PDF'),(2,45.7,48.46,'estructura',0,'Lo que te falta/es estructura/y estrategia'),
(2,92.62,95.32,None,1.1,'Con nosotros/vas a elevar/tu facturación'),(2,95.32,98.98,'contrato',0,'bajo contrato/y vas a trabajar/realmente/en un proyecto/serio'),('2:ag',106.66,109.0,None,1.15,'Las otras/agencias/son baratas'),(2,109.0,112.62,'becario',0,'porque te derivan/con un pendejo/que recién/está aprendiendo/y no entiende nada'),(2,113.08,115.36,None,1.3,'¿Cómo así/pretendés vos/escalar/tu negocio?'),
(2,139.74,141.42,None,1.1,'Con las campañas/que te van a armar'),(2,141.42,145.48,'corazones',0,'vas a tener/un poco más/de presencia/en Instagram/pero no te van/a traer/más ventas'),(2,148.98,150.8,None,1.1,'Si vos querés ser/de los mejores'),(2,150.8,152.58,'podio',0,'tenés que trabajar/con los mejores'),(2,152.58,153.5,None,1.25,'Te esperamos')]),
'3-crm-atencion':('¿Seguís atendiendo a mano?',[(17,19.74,21.22,None,1.05,'¿Sos dueño/de negocio'),(17,21.22,23.6,'manual',0,'y seguís/gestionando/la atención/al cliente/manualmente?')]+C16),
'4-crm-tiempo':('¿Tiempo y plata tirados?',[(18,1.8,3.5,None,1.05,'¿Estás perdiendo/tiempo y'),(18,3.5,5.54,'arena',0,'plata en tareas/que podrías/automatizar?')]+C16),
'5-crm-solucion':('Ojo con tu negocio',[(19,3.22,3.94,None,1.05,'Tengo la solución'),(19,3.94,5.0,'persiana',0,'para que no/se te muera/el negocio')]+C16),
'6-panel-caidas':('Para dueños de panel',[('13:10-16.5',10.5,12.78,None,1.15,'Dueño de panel,/¿estás cansado'),('13:10-16.5',12.78,14.48,'caidas',0,'de perder plata/por las caídas/de WhatsApp?')]+D15),
'7-panel-plata':('Para dueños de panel',[('12:8-14.5',8.2,10.34,None,1.15,'Dueño de panel,/¿estás cansado'),('12:8-14.5',10.34,11.64,'fuga',0,'de perder plata/con tu negocio?')]+D14),
'8-panel-agencias':('Para dueños de panel',[('10:5.5-11',6.2,8.98,None,1.35,'Dueño de panel,/¿estás cansado/de las agencias'),('10:5.5-11',8.98,10.34,'roba',0,'que te roban/toda tu guita?'),('11:32-39.5',32.7,34.18,None,1.05,'Si no querés/que tu panel'),('11:32-39.5',34.18,35.5,'domino',0,'sea el próximo/en caer,'),('11:32-39.5',35.7,38.04,'becario',0,'ni dejar/tu negocio/en manos de/gente improvisada,'),('11:32-39.5',38.15,38.8,None,1.2,'escribinos')]),
'9-panel-pocos':('Para dueños de panel',[(9,4.28,6.64,None,1.35,'Dueño de panel,/escuchame/una cosa:'),(9,6.64,8.9,'pocos',0,'somos pocos/y nos conocemos/mucho')]+D14)}
T2=json.load(open('tr2.json'));_w={}
def voz(v):
    if v not in _w:
        r=subprocess.run(['ffmpeg','-v','error','-i',f'v{v}/voz.wav','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout;_w[v]=np.frombuffer(r,np.float32)
    return _w[v]
def snap(v,a,b,ia,ib):
    x=voz(v);h=480;e=lambda t0,t1:20*np.log10(np.sqrt((x[int(t0*SR):int(t0*SR)+max(1,int((t1-t0)*SR)//h)*h].reshape(-1,h)**2).mean(1))+1e-6)
    p=np.percentile(e(a,b),90);th=p-24
    if ia:
        q=e(a,min(b,a+.9));on=next((i for i in range(len(q)-4) if (q[i:i+4]>th).all()),0);a=max(a-.02,a+on*.01-.05)
    if ib:
        q=e(b-.15,b+.35);i=next((i for i in range(8,len(q)-9) if (q[i:i+9]<th).all()),15);b=b-.15+i*.01+.05
    return a,b
vn=lambda s:int(str(s).split(':')[0])
def prep(k):
    V=[];t=0;L=X[k][1]
    for i,(s,a,b,e,z,tx) in enumerate(L):
        v=int(str(s).split(':')[0]);pv=i and vn(L[i-1][0])==v and abs(L[i-1][2]-a)<.001;nx=i+1<len(L) and vn(L[i+1][0])==v and abs(L[i+1][1]-b)<.001
        W=T2[s] if isinstance(s,str) else json.load(open(f'v{v}/w.json'));ws=[]
        for q in W:
            if a-.02<=(q['s']+q['e'])/2<b+.02:
                if q['t'] in('%','calar'):ws[-1]['e']=q['e'];continue
                ws.append(dict(q))
        ch=[c.split() for c in tx.split('/')];n=sum(map(len,ch));assert n==len(ws),(k,tx,[q['t'] for q in ws])
        a2,b2=snap(v,a,b,not pv,not nx);na=V[-1]['na']+V[-1]['n'] if pv else round(a2*F);nb=round(b2*F)
        o=[];j=0
        for c in ch:
            o.append([(w,max(0,ws[j+m]['s']-na/F),ws[j+m]['e']-na/F) for m,w in enumerate(c)]);j+=len(c)
        V.append(dict(v=v,na=na,n=nb-na,e=e,z=z,ch=o,t=t,pv=pv,nx=nx));t+=nb-na
    return V,t
cn=lambda s:f"seg/c{s['v']}_{s['na']}_{s['n']}_{s['z']}.mp4"
bn=lambda s:f"br/{s['e']}_{s['n']}.mp4"
G={2:(.05,-.05,1.0),12:(0,0,1.05),14:(.10,-.10,.82),13:(.05,-.06,.95),15:(0,0,1.0),16:(.02,0,1.05),17:(0,.02,1.0),18:(0,.02,1.0),19:(0,.02,1.0)}
def luz(im,v,g):
    r,gr,s=G.get(v,(.05,-.05,1.06));x=np.linspace(0,1,256);y=np.clip(x**g,0,1);y=y+.06*np.sin(2*np.pi*(y-.5))*.6;m=4*x*(1-x)
    lut=np.stack([np.clip(y+d*m*.5,0,1)*255 for d in(0,gr,r)],1).astype(np.uint8);im=cv2.LUT(im,lut[None].transpose(1,0,2).reshape(256,1,3))
    if s!=1:h=im.mean(2,keepdims=True).astype(np.float32);im=np.clip(h+(im-h)*s,0,255).astype(np.uint8)
    return im
def cara(s):
    cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_alt2.xml');a=max(0,s['na']/F-.01);src=f"v{s['v']}/crudo.bin";n=s['n'];z=s['z']
    r=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-ss',f'{a:.4f}','-i',src,'-an','-vf','fps=24000/1001,scale=540:960','-frames:v',str(n),'-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE);P=[];lum=[];i=0
    while len(q:=r.stdout.read(540*960))==540*960:
        if i%3==0:
            g=np.frombuffer(q,np.uint8).reshape(960,540);f=cc.detectMultiScale(g,1.08,4,minSize=(60,60),maxSize=(330,330))
            if len(f):x,y,w,h=max(f,key=lambda v:v[2]);P.append((i,(x+w/2)*4,(y+h/2)*4));lum.append(g[y+h//4:y+3*h//4,x+w//4:x+3*w//4].mean())
        i+=1
    if s['v']==16 or len(P)<3:P=[(0,1500,1700)];lum=[]
    P=np.array(P,float);md=np.median(P[:,1:],0);P=P[(abs(P[:,1]-md[0])<450)&(abs(P[:,2]-md[1])<450)];t=np.arange(n);kr=np.exp(-.5*(np.arange(-45,46)/16)**2);kr/=kr.sum();sm=lambda v:np.convolve(np.pad(v,45,mode='edge'),kr,'valid')
    Xc,Yc=sm(np.interp(t,P[:,0],P[:,1])),sm(np.interp(t,P[:,0],P[:,2]));L=(np.median(lum) if lum else 95)/255;g=float(np.clip(np.log(.50)/np.log(np.clip(L,.05,.9)),.62,1.0))
    r=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-ss',f'{a:.4f}','-i',src,'-an','-vf','fps=24000/1001','-frames:v',str(n),'-pix_fmt','bgr24','-f','rawvideo','-'],stdout=subprocess.PIPE,bufsize=1<<25)
    o=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','24000/1001','-i','-','-vf','unsharp=5:5:0.35,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','13','-threads','2',cn(s)],stdin=subprocess.PIPE);last=None
    for j in range(n):
        q=r.stdout.read(2160*3840*3)
        if len(q)==2160*3840*3:last=np.frombuffer(q,np.uint8).reshape(3840,2160,3)
        cw=2160/(z*(1+.035*j/n));ch=cw*16/9;x0=np.clip(Xc[j]-cw/2,0,2160-cw);y0=np.clip(Yc[j]-ch*.37,0,3840-ch);k=1080/cw
        o.stdin.write(luz(cv2.warpAffine(last,np.array([[k,0,-x0*k],[0,k,-y0*k]]),(1080,1920),flags=cv2.INTER_AREA if k<.6 else cv2.INTER_LINEAR),s['v'],g).tobytes())
    o.stdin.close();o.wait();print(cn(s),'caras',len(P),'luz',round(L,2),'g',round(g,2),flush=True)
def ts(q):q=max(0,q);return f'{int(q//3600)}:{int(q//60%60):02d}:{q%60:05.2f}'
def ass(k):
    V,T=prep(k);o=['[Script Info]','PlayResX: 1080','PlayResY: 1920','WrapStyle: 2','[V4+ Styles]','Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding','Style: C,Brico,90,&H00FFFFFF,&H00141414,&H80000000,0,1,7,2,5,40,40,0,1','Style: T,Brico,92,&H00141414,&H0020B4FF,&H00000000,0,3,20,0,5,40,40,0,1','Style: H,Brico,90,&H00141414,&H00FFFFFF,&H00000000,0,3,20,0,5,40,40,0,1','[Events]','Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text']
    an='{\\pos(540,%d)\\fscx86\\fscy86\\t(0,130,\\fscx100\\fscy100)}';f=V[0];o.append(f"Dialogue: 1,{ts(0)},{ts(f['n']/F)},H,,0,0,0,,{an%235}{X[k][0]}");l=V[-1]
    o.append(f"Dialogue: 1,{ts(l['t']/F)},{ts(T/F)},T,,0,0,0,,{an%235}Escribinos ahora")
    fl=[(s,c) for s in V for c in s['ch']]
    for i,(s,c) in enumerate(fl):
        t0=s['t']/F;fin=(s['t']+s['n'])/F
        if i+1<len(fl):fin=min(fin,fl[i+1][0]['t']/F+fl[i+1][1][0][1])
        y=1575 if s['e'] else 1560 if s['v']==16 else 1440 if s['v'] in(2,) else 1400;tx=[w[0] for w in c];j=' '.join(tx);fs=min(116 if len(j)>10 else 136,int(2000/max(1,len(j))))
        for m,(w,a,b) in enumerate(c):
            a=t0+a if m or a>.25 else t0;b=t0+c[m+1][1] if m+1<len(c) else fin
            o.append(f"Dialogue: 0,{ts(a)},{ts(b)},C,,0,0,0,,{{\\pos(540,{y})\\fs{fs}"+('\\fscx90\\fscy90\\t(0,90,\\fscx100\\fscy100)' if m==0 else '')+'}'+' '.join('{\\c&H20B4FF&}'+v+'{\\c&HFFFFFF&}' if n==m else v for n,v in enumerate(tx)))
    open(f'seg/{k}.ass','w').write('\n'.join(o));return V,T
rep=lambda c,a,b,n,g:[(c,a+(b-a)*i/n,g) for i in range(n)]
FX=dict(torta=[('pop',.1,.1),('wh',.45,.2)],torta2=rep('pop',.1,.72,8,.13)+[('th',.78,.45)],llueve=[('ll',0,.5),('pop',.56,.14)],corte=[('th',.1,.4),('th',.17,.4),('pop',.24,.1),('pop',.28,.1),('pop',.5,.15)],finde=rep('wh',0,.45,4,.14)+[('th',.6,.45)],puerta=rep('ck',0,1,8,.1),sillon=[('pop',.05,.13),('ck',.61,.2),('di',.63,.1)],anuncio=rep('ck',.05,.5,4,.08)+[('di',.54,.1)],vecino=rep('pop',.5,.85,4,.1),online=rep('pop',.18,.95,9,.07),fuga=rep('ck',0,1,14,.05)+[('wh',.0,.15)],crece=rep('pop',.1,.8,5,.11)+[('di',.85,.09)],pdfs=rep('th',.07,.7,14,.14)+[('th',.73,.5)],cursos=rep('th',.08,.8,12,.2),estructura=[('th',.08,.5),('th',.48,.5),('th',.74,.5),('di',.8,.08)],contrato=rep('ra',.16,.66,4,.25)+[('di',.72,.09)],becario=[('ra',.0,.3),('pop',.08,.12),('ra',.35,.3),('pop',.52,.14),('ra',.7,.3)],corazones=rep('pop',.05,.6,7,.1),podio=[('th',.1,.3),('th',.38,.5),('di',.46,.13)],manual=rep('pop',.04,.8,10,.15)+[('bz',.3,.16)],arena=rep('ck',0,.95,18,.07)+[('th',.53,.3)],robots=rep('ck',0,1,16,.04)+[('pop',.09,.13),('pop',.35,.13),('di',.62,.09)],masivos=rep('wh',.03,.6,8,.07)+rep('pop',.14,.72,9,.07),lector=[('wh',.1,.18),('di',.63,.13)],persiana=[('ra',.1,.4),('th',.45,.45),('th',.8,.4)],caidas=rep('th',.2,.8,7,.24)+[('bz',.7,.2)],servidor=[('bz',.22,.3),('ra',.3,.35),('th',.66,.5)],roba=rep('pop',.12,.9,7,.08),domino=rep('th',.14,.65,4,.33)+[('pop',.68,.15)],pocos=[('wh',.42,.15)])
def audio(k,V,T):
    N=round(T/F*SR);o=np.zeros(N,np.float32);f=int(.006*SR);r=np.linspace(0,1,f)
    for s in V:
        p0=round(s['t']/F*SR);p1=min(N,round((s['t']+s['n'])/F*SR));a=round(s['na']/F*SR);g=voz(s['v'])[a:a+p1-p0].copy();m=np.sqrt((g[abs(g)>.01]**2).mean()+1e-9);s['rms']=m
        if not s['pv']:g[:f]*=r
        if not s['nx']:g[-f:]*=r[::-1]
        o[p0:p0+len(g)]=g
    for v in {s['v'] for s in V}:
        q=np.concatenate([np.arange(round(s['t']/F*SR),min(N,round((s['t']+s['n'])/F*SR))) for s in V if s['v']==v]);h=o[q];o[q]=h*(.11/np.sqrt((h[abs(h)>.01]**2).mean()))
    o.tofile(f'seg/{k}.a');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',f'seg/{k}.a','-af','highpass=f=75,afftdn=nr=10:nf=-42,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2','-f','f32le','-ar',str(SR),f'seg/{k}.b'],check=True)
    o=np.fromfile(f'seg/{k}.b',np.float32);o=np.pad(o,(0,max(0,N-len(o))))[:N];o*=.11/np.sqrt((o[abs(o)>.01]**2).mean())
    rg=np.random.default_rng(4);q=lambda d:np.arange(int(d*SR))/SR;S={}
    u=q(.06);S['ck']=(rg.normal(size=len(u))*.5+np.sin(2*np.pi*1900*u)*.4)*np.exp(-u*130);u=q(.3);S['th']=np.sin(2*np.pi*(58*u+5*(1-np.exp(-u*28))))*np.exp(-u*16)+rg.normal(size=len(u))*np.exp(-u*90)*.25;u=q(.12);S['pop']=np.sin(2*np.pi*(420*u+2600*u*u))*np.exp(-u*34);u=q(.8);S['di']=(np.sin(2*np.pi*1318*u)+.5*np.sin(2*np.pi*1976*u))*np.exp(-u*8)*.5
    u=q(.42);S['bz']=np.convolve(np.sign(np.sin(2*np.pi*155*u))*.25*(np.sin(2*np.pi*7*u)>-.4),np.ones(40)/40,'same');u=q(.3);S['ra']=np.convolve(rg.normal(size=len(u)),np.ones(9)/9,'same')*np.sin(2*np.pi*23*u)**2*np.exp(-u*7);u=q(.35);S['wh']=np.convolve(rg.normal(size=len(u)),np.ones(14)/14,'same')*np.sin(np.pi*u/.35)**2
    for s in V:
        if not s['e']:continue
        t0,d=s['t']/F,s['n']/F
        for c,p,g in FX[s['e']]:
            y=S.get(c)
            if c=='ll':y=np.convolve(rg.normal(size=int(d*SR)),np.ones(6)/6,'same')*.1*np.minimum(1,np.minimum(q(d)[:int(d*SR)]*8,(d-q(d)[:int(d*SR)])*8))
            i=int((t0+p*d)*SR);n=min(len(y),N-i)
            if n>0:o[i:i+n]+=y[:n]*g
    o.astype(np.float32).tofile(f'seg/{k}.m');r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','1','-i',f'seg/{k}.m','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    o*=10**((-14-float(r.split('I:')[-1].split('LUFS')[0]))/20);c=.64;o=np.where(abs(o)>c*.75,np.sign(o)*(c*.75+c*.25*np.tanh((abs(o)-c*.75)/(c*.25))),o);o.astype(np.float32).tofile(f'seg/{k}.m')
def fin(k):
    V,T=ass(k);audio(k,V,T);I=[];g=''
    for i,s in enumerate(V):I+=['-i',bn(s) if s['e'] else cn(s)];g+=f"[{i}:v]trim=end_frame={s['n']},setpts=N*1001/24000/TB,setsar=1,format=yuv420p[v{i}];"
    g+=''.join(f'[v{i}]' for i in range(len(V)))+f'concat=n={len(V)}:v=1:a=0,setpts=N*1001/24000/TB,ass=seg/{k}.ass:fontsdir=../dl2/fnt[o]'
    subprocess.run(['ffmpeg','-v','error','-y',*I,'-f','f32le','-ar',str(SR),'-ac','1','-i',f'seg/{k}.m','-filter_complex',g,'-map','[o]','-map',f'{len(V)}:a','-r','24000/1001','-c:v','libx264','-preset','fast','-crf','19','-maxrate','2250k','-bufsize','6M','-profile:v','high','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart',f'fin/{k}.mp4'],check=True);print(k,T,round(T/F,1),flush=True)
if __name__=='__main__':
    m=sys.argv[1];cv2.setNumThreads(1)
    if m=='plan':
        for k in X:
            V,T=ass(k);print('##',k,round(T/F,1))
            if len(sys.argv)>2:[print('  ',s['v'],round(s['na']/F,2),round((s['na']+s['n'])/F,2),s['e'] or '-',s['n']) for s in V]
    A=[s for k in X for s in prep(k)[0]] if m in('caras','nf') else []
    if m=='nf':print('\n'.join(sorted({f"{s['n']} {s['e']}" for s in A if s['e']},key=lambda q:-int(q.split()[0]))))
    if m=='caras':
        U=sorted({cn(s):s for s in A if not s['e']}.items());i,n=map(int,sys.argv[2:4])
        for c,s in U[i::n]:
            if not os.path.exists(c):cara(s)
    if m=='fin':[fin(k) for k in (sys.argv[2:] or X)]
