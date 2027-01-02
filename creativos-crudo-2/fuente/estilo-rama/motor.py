# editor con el estilo de Ramiro Cubria: texto apretado con brillo, palabra clave gigante (a veces detras de la cabeza),
# la cara casi siempre en pantalla y la animacion debajo, sobre el plano oscurecido
import json,sys,subprocess as sp,numpy as np,cv2,os,re,wave,unicodedata,glob
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/836741128209/scratchpad/';F=24000/1001;W,H=1080,1920;AM=(0,229,255)
P=json.load(open(S+'rama/planes.json'));T=json.load(open(S+'rama/tomas.json'))
nz=lambda s:re.sub(r'[^a-z0-9%* ]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip()
def fn(w,z):
    f=ImageFont.truetype(S+'rama/fnt/inter-tight.ttf',z);f.set_variation_by_axes([w]);return f
def texto(s,z,col=(255,255,255),caps=False,ancho=1000,alto=None,junto=-.045,brillo=.5,sombra=.6):
    """devuelve (BGR premultiplicado, alfa, [x de cada palabra]) con brillo suave"""
    y=col==AM;s=s.upper() if caps else s;f=fn(900 if y or caps else 800,z);tr=junto*z;xs=[];x=0;K=[]
    for i,c in enumerate(s):
        if i==0 or s[i-1]==' ':xs.append(x)
        K.append(x);x+=f.getlength(c)+(tr if c!=' ' else .02*z)
    w=int(x-tr)+2;a,d=f.getmetrics();m=int(z*.34);im=Image.new('L',(w+2*m,a+d+2*m));D=ImageDraw.Draw(im);[D.text((m+k,m),c,font=f,fill=255) for k,c in zip(K,s) if c!=' '];A=np.array(im)
    k=min(1,ancho/w)*1.0;kx=k*(.86 if y else 1)
    bb=cv2.boundingRect(A)
    if alto:k=min(ancho/bb[2],alto/bb[3]);kx=min(k,ancho/bb[2]);k=min(k*1.18,alto/bb[3])
    A=cv2.resize(A,None,fx=kx,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC).astype(np.float32)/255;z2=z*k
    g=np.clip(cv2.GaussianBlur(A,(0,0),max(2,z2*.11))*1.25,0,1)*brillo;h=np.clip(cv2.GaussianBlur(A,(0,0),max(2,z2*.07))*1.5,0,1)*sombra
    al=1-(1-A)*(1-g*.55)*(1-h);C=np.array(col[::-1] if not y else AM,np.float32) if not y else np.array((0,229,255),np.float32)
    rgb=C[None,None]*np.clip(A+(1-A)*g*.55,0,1)[...,None]
    return rgb,al,[(m+q)*kx for q in xs],(m*k,(m+a+d)*k),bb[1]*k,(bb[1]+bb[3])*k
def pegar(fr,rgb,al,cx,cy,esc=1,op=1,mask=None):
    """centra (cx,cy) y mezcla; mask tapa (persona adelante)"""
    if op<=0:return
    if abs(esc-1)>.004:rgb=cv2.resize(rgb,None,fx=esc,fy=esc);al=cv2.resize(al,None,fx=esc,fy=esc)
    h,w=al.shape;x,y=round(cx-w/2),round(cy-h/2);x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,W),min(y+h,H)
    if x1<=x0 or y1<=y0:return
    a=al[y0-y:y1-y,x0-x:x1-x]*op;c=rgb[y0-y:y1-y,x0-x:x1-x]*op
    if mask is not None:q=1-mask[y0:y1,x0:x1];a=a*q;c=c*q[...,None]
    R=fr[y0:y1,x0:x1];R[:]=np.clip(R*(1-a[...,None])+c,0,255).astype(np.uint8)
su=lambda q:1-(1-min(1,max(0,q)))**3
# ---------- toma: recorte que sigue la cara, color, persona ----------
TK={}
ABI={('dl1',1321),('dl1',2042),('dl1',2128),('dl1',978),('dl3/v16',281),('dl3/v16',331),('dl3/v16',429),('dl3/v16',552),('dl3/v5',2738)} # tomas del pizarron
def toma(f,na):
    t=next(t for t in T if t[0]==f and t[1]<=na<t[2]);o=S+f"rama/tk/{f.replace('/','-')}_{t[1]}"
    if o not in TK:
        k=np.load(o+'.npz')['k'];n=t[2]-t[1];k=k[[abs(c-np.median(k[max(0,i-4):i+5,1]))<160 and abs(d-np.median(k[max(0,i-4):i+5,2]))<160 for i,(c,d) in enumerate(k[:,1:3])]] if len(k)>3 else k;k=k[abs(k[:,3]-np.median(k[:,3]))<.3*np.median(k[:,3])]
        q=np.arange(n);g=np.exp(-.5*(np.arange(-45,46)/13)**2);g/=g.sum();sm=lambda c:np.convolve(np.pad(np.interp(q,k[:,0],k[:,c]),45,mode='edge'),g,'valid')
        C=cv2.VideoCapture(o+'.mp4');M=cv2.VideoCapture(o+'_m.mp4');C.set(1,n//2);M.set(1,n//2);im=cv2.resize(C.read()[1],(360,640),interpolation=cv2.INTER_AREA);m=cv2.resize(M.read()[1],(360,640))[...,0]
        fo=im[m<20].astype(float);L=fo.mean(1);fo=fo[(L>np.percentile(L,45))&(L<235)].mean(0);ga=fo.mean()/fo if fo.min()>.35*fo.max() else np.array([.93,.95,1.0]);ob=np.array([.985,1,1.02]);ga=np.clip(1+(ga*ob-1)*.72,.84,1.3)
        x0,y0,w=int(np.median(k[:,1])/4),int(np.median(k[:,2])/4),int(np.median(k[:,3])/8);cara=100 if len(k)<1 or x0-w//2>=360 else im[max(0,y0-w//2):y0+w//2,max(0,x0-w//2):x0+w//2].mean()*1.0
        gm=np.clip(np.log(121/255)/np.log(max(cara,20)/255),.6,1.05);v=np.arange(256)/255;lut=[]
        for c in range(3):
            u=np.clip(v*ga[c],0,1)**gm;u=u+.46*(u-.45)*(u*(1-u)*4)*.8;u=np.clip(u*1.03-.03,0,1);lut.append((u*255).astype(np.uint8))
        ab=(f,t[1]) in ABI
        if ab:gm=.74;lut=[(np.clip((lambda u:u+.3*(u-.45)*(u*(1-u)*4))(np.clip(v*ga[c],0,1)**gm)*1.02-.015,0,1)*255).astype(np.uint8) for c in range(3)]
        TK[o]=dict(ab=ab,o=o,x=sm(1),y=sm(2),w=float(np.median(k[:,3])),lut=np.stack(lut,1)[None].astype(np.uint8),n0=t[1]);print('  toma',o[-14:],'cara',round(cara),'gamma',round(gm,2),'blanco',np.round(ga,2),flush=True)
    return TK[o]
class Lector:
    def __init__(s,t,a):s.C=cv2.VideoCapture(t['o']+'.mp4');s.M=cv2.VideoCapture(t['o']+'_m.mp4');s.C.set(1,a);s.M.set(1,a);s.u=None
    def lee(s):
        a,b=s.C.read(),s.M.read()
        if a[0] and b[0]:s.u=(a[1],b[1][...,0])
        return s.u
def cuadro(t,i,im,m,fw,cy,z):
    j=min(i,len(t['x'])-1)
    if t['ab']:fw=1e-3;t=dict(t,x=[1440 if 'dl3-v16' in t['o'] else 720]*(j+1),y=[1280]*(j+1),w=1);cy=.5
    xm=np.median(t['x']);cw=min(1440,t['w']*W/fw,1440 if t['ab'] else max(820,min(xm,1440-xm)/.40))/z;ch=cw*16/9;x=np.clip(t['x'][j]-cw/2,0,1440-cw);y=np.clip(t['y'][j]-ch*cy,0,2560-ch);k=W/cw
    A=np.array([[k,0,-x*k],[0,k,-y*k]]);fr=cv2.warpAffine(im,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    B=np.array([[2*k,0,-x*k],[0,2*k,-y*k]]);mk=cv2.warpAffine(m,B,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.LUT(fr,t['lut']),np.clip((mk.astype(np.float32)-14)/222,0,1)
yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);VI=1-.34*np.clip(np.hypot((xx-540)/820,(yy-860)/1250)-.45,0,1)
def fondo(fr,mk,osc,gris,bl=3.2):
    """fondo un poco mas oscuro y desenfocado, la persona nitida"""
    s=cv2.resize(fr,(W//4,H//4),interpolation=cv2.INTER_AREA);w=cv2.erode(1-cv2.resize(mk,(W//4,H//4),interpolation=cv2.INTER_AREA),np.ones((5,5)))*.999+.001;s=cv2.GaussianBlur(s.astype(np.float32)*w[...,None],(0,0),bl)/np.maximum(cv2.GaussianBlur(w,(0,0),bl),.0008)[...,None];s=np.clip(s,0,255);b=cv2.resize((s*(VI*osc)[...,None]).astype(np.uint8),(W,H),interpolation=cv2.INTER_LINEAR);q=np.clip((mk-.3)/.62,0,1).astype(np.float32);o=cv2.blendLinear(fr,b,q,1-q)
    if gris>0:g=cv2.cvtColor(cv2.cvtColor(o,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR);o=cv2.addWeighted(o,1-gris,cv2.convertScaleAbs(g,alpha=1.08,beta=-8),gris,0)
    else:g=cv2.cvtColor(cv2.cvtColor(o,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR);o=cv2.addWeighted(o,.8,g,.2,0)
    return o
# ---------- animaciones ----------
AN={}
def anim(k,w=940,h=640):
    if k in('visto','masivo','ia'):h=780
    if k in('urgente','cayo'):w=1080
    if k not in AN:
        L=[cv2.imread(f,-1) for f in sorted(glob.glob(f'{S}rama/an/{k}/*.png'))];L=[i[int(i.shape[0]*.06):int(i.shape[0]*.7)] for i in L] if k=='ruta' else L;u=np.max([i[...,3] for i in L],0);x,y,bw,bh=cv2.boundingRect((u>24).astype(np.uint8));x0,y0=max(0,x-14),max(0,y-14);L=[i[y0:y+bh+14,x0:x+bw+14] for i in L];q=min(w/L[0].shape[1],h/L[0].shape[0]);O=[]
        for i in L:
            i=i.astype(np.float32);i[...,:3]*=i[...,3:]/255;i=cv2.resize(i,None,fx=q,fy=q,interpolation=cv2.INTER_AREA if q<1 else cv2.INTER_LINEAR);O.append((i[...,:3],i[...,3]/255))
        hh,ww=O[0][1].shape;e=np.minimum(np.minimum(np.arange(ww),np.arange(ww)[::-1])[None]/26,np.minimum(np.arange(hh),np.arange(hh)[::-1])[:,None]/26).clip(0,1).astype(np.float32)
        if k in('likes','contrato'):O=[(a*e[...,None],b*e) for a,b in O]
        AN.clear();AN[k]=[(np.clip(a,0,255).astype(np.uint8),(b*255).astype(np.uint8)) for a,b in O];del L,O
    return AN[k]
def rect(w,h,r=26):m=np.zeros((h,w),np.uint8);cv2.rectangle(m,(r,0),(w-r,h),255,-1);cv2.rectangle(m,(0,r),(w,h-r),255,-1);[cv2.circle(m,c,r,255,-1,cv2.LINE_AA) for c in((r,r),(w-r-1,r),(r,h-r-1),(w-r-1,h-r-1))];return m.astype(np.float32)/255
# ---------- armado de un video ----------
from guion import G as GU,KEY,CTA
CON='de un una el la los las y que tu tus en a con su es se te no ni por para lo le si o al del tan muy más mas solo'.split()
def armar(k):
    V=[];t=0
    for q,s in enumerate(P[k]['s']):
        g=GU.get(s['k'] if 'k' in s else (s['f'].split('/')[-1],s['na']),[]);g=g(k,q) if callable(g) else g;w=[]
        for x in s['w']:
            z=x[0].split();d=(x[2]-x[1])/max(1,len(z));w+=[[y,x[1]+d*j,x[1]+d*(j+1)] for j,y in enumerate(z)]
        V.append(dict(s,w=w,t=t,g=g,ult=q+1==len(P[k]['s'])));t+=s['n']
    return V,t
def busca(w,fr,d=0):
    a=nz(fr).split();b=[nz(x[0]) for x in w]
    for i in range(d,len(b)-len(a)+1):
        if b[i:i+len(a)]==a:return i,i+len(a)
    raise SystemExit(f'no encuentro "{fr}" en {b}')
def grupos(s,k,ab=False):
    """parte la frase en golpes de 1 a 3 palabras; lo gigante sale de los subtitulos"""
    w=s['w'];lib=[True]*len(w);E=[]
    if ab:s['g']=[(e[0],e[1],'pecho',*e[3:]) if e[0]=='G' else e for e in s['g']]
    for e in s['g']:
        if e[0]=='G':
            ch,_,gr=e[1].rpartition('|');i1=busca(w,gr);i0=busca(w,ch+' '+gr)[0] if ch else i1[0];a=w[i0][1];b=w[i1[0]][1];b=max(.06,min(b,max(min(a,b-.4),s['n']/F-.85)));a=min(a,b);fi=w[i1[1]][1] if i1[1]<len(w) and e[2]=='pecho' else s['n']/F
            if s['n']/F-fi<1.1:fi=s['n']/F
            for i in range(i0,i1[1]):lib[i]=False
            E.append(dict(t='G',a=a,b=b,f=max(fi,b+.45),ch=ch,gr=e[4] if len(e)>4 else gr,pos=e[2],col=AM if e[3]=='y' else (255,255,255)))
    C=[];c=[]
    def cierra():
        nonlocal c
        if c:C.append(c);c=[]
    for i,x in enumerate(w):
        if not lib[i]:cierra();continue
        c.append(x);tx=' '.join(q[0] for q in c);nx=w[i+1][0] if i+1<len(w) and lib[i+1] else None
        if nx is None or re.search(r'[,.?!:]$',x[0]):cierra()
        elif len(c)>=3 or len(tx)+len(nx)>17:
            z=[]
            while len(c)>1 and nz(c[-1][0]) in CON:z.insert(0,c.pop())
            cierra();c=z
    cierra();D=s['n']/F;O=[]
    for j,c in enumerate(C):
        fi=min([D]+[q[0][1] for q in C[j+1:j+2]]+[e['a'] for e in E if e['a']>c[0][1]-.01 and (e['pos']=='pecho' or e['ch'])])
        tx=' '.join(re.sub(r'(?<!\d)[.,:]+$','',q[0]) for q in c);ke=any(nz(q[0]) in KEY for q in c) and len(c)<=3
        O.append(dict(a=c[0][1] if j or c[0][1]>.12 else 0,f=fi,tx=tx,am=ke,ts=[q[1] for q in c]))
    for e in E:
        if e['pos']=='atras':e['fc']=min([e['f']]+[c['a']-.04 for c in O if c['a']>e['a']])
    I=next((e for e in s['g'] if e[0]=='I'),None)
    if I:O=[c for c in O if not set(nz(c['tx']).split())-set(CON)<=set(nz(I[2]).split())]
    L=next((e for e in s['g'] if e[0]=='L'),None)
    if L:
        q={x for _,tx in L[2] for x in nz(tx).split()};O=[c for c in O if not set(nz(c['tx']).split())-set(CON)<=q]
    return O,E
def video(k,sal=None,muestra=None):
    V,N=armar(k);SF=[];sal=sal or f'{S}rama/fin/{k}.mp4'
    pr=None if muestra else sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24000/1001','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-crf','19','-maxrate','3200k','-bufsize','7M','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',f'{S}rama/seg/{k}.mp4'],stdin=sp.PIPE)
    cerca=True;FO=[];lis=None
    for q,s in enumerate(V):
        t=toma(s['f'],s['na']);i0=s['na']-t['n0'];C,E=grupos(s,k,t['ab']);g=s['g'];D=s['n']/F;ty={e[0] for e in g}
        A=next((e for e in g if e[0]=='A'),None);I=next((e for e in g if e[0]=='I'),None);L=next((e for e in g if e[0]=='L'),None);at=any(e['pos']=='atras' for e in E);bn='BN' in ty or s.get('lado')=='E'
        cont=q>0 and V[q-1]['f']==s['f'] and V[q-1]['na']+V[q-1]['n']==s['na']
        if A or L or at:cerca=False
        else:cerca=not cerca
        fw=(370 if cerca else 262);cy=.25 if A or L else .415 if at else .36 if not cerca else .385
        ap=(busca(s['w'],A[2])[0] if A and len(A)>2 and A[2] else None);ta=s['w'][ap][1]-.08 if ap is not None else 0
        li=[]
        if L:
            if lis and q>0 and lis[0]==L[1] and lis[2]==q-1:li=list(lis[1])
            pre=len(li)
            for fr,tx in L[2]:li.append((tx,s['w'][busca(s['w'],fr)[0]][1]))
            li=[(x,-9 if z<pre else a) for z,(x,a) in enumerate(li)];lis=(L[1],li,q)
            LI=[texto(x,112 if len(li)<4 else 92,ancho=900) for x,_ in li]
        CT=[texto(c['tx'],100 if c['am'] else 90,AM if c['am'] else (255,255,255),c['am'],960) for c in C];EG=[]
        for e in E:
            if e['ch']:e['im']=texto(e['ch'],88,ancho=900)
            SF.append((s['t']/F+e['b'],'golpe' if e['pos']=='atras' else 'pop'))
        if A:SF.append((s['t']/F+max(0,ta),'aire'))
        if I:SF.append((s['t']/F,'aire'));IV=cv2.VideoCapture(S+I[1]);nI=int(IV.get(7));iI=-1;IF=None;IM=rect(648,1152);IL=texto(I[2],104,AM,True,980) if I[2] else None
        if L:[SF.append((s['t']/F+a,'pop')) for _,a in li if a>=0]
        fo=t['w']*W/min(1440,t['w']*W/fw,1440 if t['ab'] else max(820,min(np.median(t['x']),1440-np.median(t['x']))/.40));kk=fo/t['w'];ym=float(np.median(t['y'][i0:i0+s['n']]));yo=(ym-np.clip(ym-H/kk*cy,0,2560-H/kk))*kk;ys=900 if t['ab'] else int(np.clip(yo+.70*fo+70,800,1075));yl=ys+(150 if A else 165)
        av=s['n']-max(0,ta)*F
        R=Lector(t,i0);TB=None;head=None
        ct=CTA.get(k) if s['ult'] else None
        if ct:cta=texto(ct,112,ancho=960)
        for n in range(s['n']):
            r=R.lee();x=n/F
            if r is None:break
            if muestra and (s['t']+n) not in muestra and not any(e['pos']=='atras' and 'y' not in e and x>=e['b']-.04 for e in E):continue
            u=su((x-ta)/.3) if A else 1;ccy=cy if not A else .36+(cy-.36)*u
            z=(1+.05*n/max(1,s['n']));pun=[e['b'] for e in E if x>=e['b']-.02]
            if pun:z*=1+.11*su((x-pun[-1]+.02)/.12)
            if A and ta>.2 and x<ta:z*=1.0
            fr,mk=cuadro(t,i0+n,r[0],r[1],fw,ccy,z)
            osc=.80;v=[e for e in E if e['pos']=='atras' and x>=e['b']-.04]
            if v:osc=.80-.24*su((x-v[-1]['b']+.04)/.2)
            if A:osc=.80-.18*u
            fr=fondo(fr,mk,max(osc,.72) if t['ab'] else osc,1 if bn else 0,.7 if t['ab'] else 3.2)
            if A or L:# la parte de abajo se oscurece para que se lea lo que entra
                qf=(u if A else 1)*.62;gr=np.clip((np.arange(H)-760)/420,0,1)*qf;fr=(fr*(1-gr)[:,None,None]).astype(np.uint8)
            for e in E:
                if e['pos']=='atras' and 'y' not in e and x>=e['b']-.04:
                    m2=cuadro(t,i0+n,r[0],r[1],fw,ccy,1.03*1.11)[1];f0=np.where((m2[:,200:880]>.5).mean(1)>.10)[0];head=int(f0[0]) if len(f0) else 500
                    al=min(430,max(200,(head-140)/.66));e['im2']=texto(e['gr'],300,e['col'],True,1010,al,junto=-.04,brillo=.45,sombra=.35);a2,b2=e['im2'][4:6];hh=b2-a2;ce=max(head-(.16 if hh>290 else .24 if hh>215 else .30)*hh,135+hh/2);e['y']=ce-(a2+b2)/2+e['im2'][1].shape[0]/2
            for e in E:
                if e['pos']=='atras' and x>=e['b']-.04:
                    p=su((x-e['b']+.04)/.16);pegar(fr,e['im2'][0],e['im2'][1],540,e['y'],1.18-.18*p,p,mk)
                    if e['ch'] and 0:pass
                if e['pos']=='atras' and e['ch'] and e['a']-.02<=x<e['fc']:pegar(fr,e['im'][0],e['im'][1],540,1290,.94+.06*su((x-e['a'])/.12),su((x-e['a']+.04)/.1))
                if e['pos']=='pecho':
                    if not e.get('im2'):e['im2']=texto(e['gr'],300,e['col'],e['col']==AM or len(e['gr'])>14,980,min(270,2100/max(4,len(e['gr']))*1.0+60),junto=-.05,brillo=.55)
                    if e['ch'] and e['a']-.02<=x<e['f']:pegar(fr,e['im'][0],e['im'][1],540,1175,1,su((x-e['a']+.04)/.1))
                    if e['b']-.02<=x<e['f']:p=su((x-e['b']+.02)/.14);pegar(fr,e['im2'][0],e['im2'][1],540,1235+(e['im2'][5]-e['im2'][4])/2-(e['im2'][4]+e['im2'][5])/2+e['im2'][1].shape[0]/2,1.14-.14*p,p)
            if A and x>=ta:
                Z=anim(A[1]);zz=Z[min(len(Z)-1,int((n-ta*F)*max(1,len(Z)/max(1,av-5))))];p=su((x-ta)/.28);zz=(zz[0].astype(np.float32),zz[1].astype(np.float32)/255);pegar(fr,zz[0],zz[1],540,yl-40+zz[1].shape[0]/2+60*(1-p),.9+.1*p,p)
            if L:
                yb=yl
                for (tx,a),im in zip(li,LI):
                    if x>=a-.02:p=su((x-a+.02)/.16);pegar(fr,im[0],im[1],110+im[1].shape[1]/2-im[2][0]-30*(1-p),yb,1,p)
                    yb+=128 if len(li)<4 else 112
            yc=1290 if not (A or L) else int(1290+(ys-1290)*(u if A else 1))
            if I:
                if IF is None or x>0:
                    ob=min(nI-1,int(n*max(1,min(2.2,nI/s['n']))))
                    while iI<ob or IF is None:
                        o,f=IV.read();iI+=1
                        if not o:break
                        IF=f
                p=su(x/.22);b=cv2.GaussianBlur(cv2.resize(fr,(270,480),interpolation=cv2.INTER_AREA),(0,0),9);fr=cv2.addWeighted(fr,1-p,(cv2.resize(b,(W,H))*.42).astype(np.uint8),p,0)
                c=cv2.resize(IF,(648,1152),interpolation=cv2.INTER_AREA).astype(np.float32);e=(.86+.14*p)*(1+.03*x/D);pegar(fr,c*IM[...,None],IM,540,930+(0),e,p)
                if IL:pl=su((x-.1)/.16);pegar(fr,IL[0],IL[1],540,262,1.1-.1*pl,pl)
                yc=1590
            y9=yc
            for c,im in zip(C,CT):
                if c['a']-.03<=x<c['f']-.031 and not(ct and I and x>D-1.25):
                    yc=y9
                    if any(e['pos']=='pecho' and e['b']-.02<=c['f'] and c['a']<e['f'] and c['a']>e['a'] for e in E):yc=1590
                    p=su((x-c['a']+.05)/.1);al=im[1]
                    if 0:# las palabras van apareciendo cuando las dice
                        al=al.copy();rg=im[0].copy()
                        for j,tt in enumerate(c['ts']):
                            o=su((x-tt+.06)/.09) if j else 1;xa=int(im[2][j]-7) if j else 0;xb=int(im[2][j+1]-7) if j+1<len(im[2]) else al.shape[1]
                            if o<1 and j<len(im[2]):al[:,xa:xb]*=o;rg[:,xa:xb]*=o
                        pegar(fr,rg,al,540,yc,1.06-.06*p,p)
                    else:pegar(fr,im[0],al,540,yc,1.06-.06*p,p)
            if ct and x>D-1.25:p=su((x-D+1.25)/.18);pegar(fr,cta[0],cta[1],540,1620 if I else 1560 if L else 1490,1.12-.12*p,p)
            if muestra:
              if (s['t']+n) in muestra:FO.append((s['t']+n,fr.copy()))
            else:pr.stdin.write(fr.tobytes())
    if muestra:return FO
    pr.stdin.close();pr.wait();sonido(k,V,N,SF);sp.run(['ffmpeg','-v','error','-y','-i',f'{S}rama/seg/{k}.mp4','-f','f32le','-ar','48000','-ac','1','-i',f'{S}rama/seg/{k}.m','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-ac','2','-movflags','+faststart','-t',f'{N/F:.4f}',sal],check=True);print(k,N,round(N/F,1),flush=True)
# ---------- sonido ----------
WV={}
def voz(f):
    if f not in WV:
        r=sp.run(['ffmpeg','-v','error','-i',S+f+('/limpio.wav' if f=='dl2' else '/voz.wav'),'-f','f32le','-ar','48000','-ac','1','-'],stdout=sp.PIPE).stdout;WV[f]=np.frombuffer(r,np.float32)
    return WV[f]
def sonido(k,V,N,SF):
    SR=48000;M=round(N/F*SR);o=np.zeros(M,np.float32);f=int(.006*SR);r=np.linspace(0,1,f)
    for q,s in enumerate(V):
        p0=round(s['t']/F*SR);p1=min(M,round((s['t']+s['n'])/F*SR));a=round(s['na']/F*SR);g=voz(s['f'])[a:a+p1-p0].copy();pv=q>0 and V[q-1]['f']==s['f'] and V[q-1]['na']+V[q-1]['n']==s['na'];nx=q+1<len(V) and V[q+1]['f']==s['f'] and V[q+1]['na']==s['na']+s['n']
        if s.get('k')=='a3a' and not pv:h=max(0,round((61.225*SR)-a));g[:h]=0;g[h:h+960]*=np.linspace(0,1,960)
        elif not pv:g[:f]*=r
        if not nx:g[-f*3:]*=np.linspace(1,0,f*3)
        o[p0:p0+len(g)]=g
    for v in {s['f'] for s in V}:
        q=np.concatenate([np.arange(round(s['t']/F*SR),min(M,round((s['t']+s['n'])/F*SR))) for s in V if s['f']==v]);h=o[q];o[q]=h*(.11/np.sqrt((h[abs(h)>.01]**2).mean()))
    o.tofile(f'{S}rama/seg/{k}.a');sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','1','-i',f'{S}rama/seg/{k}.a','-af',('' if V[0]['f']=='dl2' else 'highpass=f=75,afftdn=nr=10:nf=-42,')+'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2','-f','f32le','-ar','48000',f'{S}rama/seg/{k}.b'],check=True)
    o=np.fromfile(f'{S}rama/seg/{k}.b',np.float32);o=np.pad(o,(0,max(0,M-len(o))))[:M];o*=.11/np.sqrt((o[abs(o)>.01]**2).mean());rg=np.random.default_rng(4);q=lambda d:np.arange(int(d*SR))/SR;X={}
    u=q(.34);X['golpe']=(np.sin(2*np.pi*(52*u+6*(1-np.exp(-u*26))))*np.exp(-u*13)+rg.normal(size=len(u))*np.exp(-u*80)*.16)*.26
    u=q(.1);X['pop']=np.sin(2*np.pi*(380*u+2400*u*u))*np.exp(-u*38)*.085
    u=q(.36);X['aire']=np.convolve(rg.normal(size=len(u)),np.ones(16)/16,'same')*np.sin(np.pi*u/.36)**2*.11
    for t,c in SF:
        y=X[c];i=max(0,int((t-(.16 if c=='aire' else .02))*SR));n=min(len(y),M-i)
        if n>0:o[i:i+n]+=y[:n]
    o.astype(np.float32).tofile(f'{S}rama/seg/{k}.m');r=sp.run(['ffmpeg','-hide_banner','-f','f32le','-ar','48000','-ac','1','-i',f'{S}rama/seg/{k}.m','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    o*=10**((-14-float(r.split('I:')[-1].split('LUFS')[0]))/20);c=.64;o=np.where(abs(o)>c*.75,np.sign(o)*(c*.75+c*.25*np.tanh((abs(o)-c*.75)/(c*.25))),o);o.astype(np.float32).tofile(f'{S}rama/seg/{k}.m')
def hoja(k,por=2):
    V,N=armar(k);M=[]
    for s in V:M+=[s['t']+min(s['n']-1,round(s['n']*p)) for p in((.35,.92) if por==2 else (.9,))]
    L=[cv2.resize(f,(216,384),interpolation=cv2.INTER_AREA) for _,f in video(k,muestra=set(M))];c=10;L+=[np.zeros((384,216,3),np.uint8)]*(-len(L)%c);cv2.imwrite(f'{S}rama/hj/{k}.png',np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]))
if __name__=='__main__':
    cv2.setNumThreads(1);m=sys.argv[1]
    for k in sys.argv[2:]:
        k=next(x for x in P if x==k or x.startswith(k));(hoja if m=='hoja' else video)(k)
