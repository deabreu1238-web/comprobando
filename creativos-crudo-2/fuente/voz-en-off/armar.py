# hook a camara (95 cuadros) + voz en off animada (983) + cierre a camara (119)
import numpy as np,subprocess as sp,json,re
SR=48000;F=24000/1001;S='/tmp/claude-0/s/836741128209/scratchpad/';A,B,C=95,983,119;N=A+B+C;rg=np.random.default_rng(3)
q=lambda d:np.arange(int(d*SR))/SR;nz=lambda u:rg.normal(size=len(u));lp=lambda x,k:np.convolve(x,np.ones(k)/k,'same');tn=lambda f,u:np.sin(2*np.pi*f*u)
r=sp.run(['ffmpeg','-v','error','-i',S+'wsp/e.wav','-af','highpass=f=80,afftdn=nr=8:nf=-45,equalizer=f=220:t=q:w=1:g=-2,equalizer=f=3600:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=6:release=110:makeup=2,deesser=i=0.25','-f','f32le','-ar','48000','-ac','1','-'],stdout=sp.PIPE,check=True).stdout
v=np.frombuffer(r,np.float32).copy();M=round(B/F*SR);v=np.pad(v,(0,max(0,M-len(v))))[:M];v*=.115/np.sqrt((v[abs(v)>.012]**2).mean());o=v
def golpe(f=50,k=.3,d=.4):u=q(d);return (tn(f,u+.1*(1-np.exp(-u*26)))*np.exp(-u*11)+nz(u)*np.exp(-u*70)*.2)*k
def pop(f=420,k=.075):u=q(.1);return np.sin(2*np.pi*(f*u+2300*u*u))*np.exp(-u*40)*k
def aire(d=.34,k=.1,n=14):u=q(d);return lp(nz(u),n)*np.sin(np.pi*u/d)**2*k*1.1
def vidrio():u=q(.5);y=(nz(u)-lp(nz(u),5))*np.exp(-u*16)*.1;return y+sum(tn(f,u)*np.exp(-u*rg.uniform(14,34))*.014 for f in rg.uniform(2400,7800,14))
def error():u=q(.34);g=(np.sin(np.pi*cl(u/.14))+np.sin(np.pi*cl((u-.17)/.15)));return np.sign(tn(165,u))*g*.035+tn(110,u)*g*.06
cl=lambda x:np.clip(x,0,1)
def tic(k=.03):u=q(.03);return (nz(u)*np.exp(-u*260)+tn(1900,u)*np.exp(-u*200)*.7)*k
def ok(a=880,k=.05):u=q(.5);return (tn(a,u)+.4*tn(2*a,u))*np.exp(-u*10)*k+np.where(u>.08,(tn(a*1.5,u))*np.exp(-np.maximum(0,u-.08)*9)*k,0)
def fuego(d):u=q(d);y=lp(nz(u),60)*.16;i=rg.integers(0,len(u)-400,int(d*26));[np.add.at(y,np.arange(j,j+300),nz(u[:300])*np.exp(-np.arange(300)/50)*rg.uniform(.02,.07)) for j in i];return y*cl(u/.4)*cl((d-u)/.3)
def sube(d,a,b,k):u=q(d);return tn(1,(a*u+(b-a)*u*u/(2*d)))*np.sin(np.pi*cl(u/d))*k
E=[(0.24,aire(.4,.13)),(.66,golpe(46,.42)),(.66,vidrio()),(.74,pop()),
 (1.52,aire()),(1.6,sube(.6,300,760,.018)),(2.24,error()),(2.24,golpe(60,.2)),(3.2,aire()),*[(3.4+.11*((i*4+1)%6),aire(.3,.06,22)) for i in range(6)],
 (4.4,aire()),(4.72,pop(360)),(5.02,pop(360)),(5.42,pop(300)),(5.94,aire()),*[(6.25+i*.07,tic(.022)) for i in range(11)],
 *[(7.28+.24*i+.15,golpe(70-4*i,.2,.25)) for i in range(5)],(8.82,aire(.45,.14)),(8.9,pop(300,.1)),
 (9.62,golpe(42,.5,.6)),(9.62,aire(.3,.12,6)),(10.3,aire(.4,.12)),(10.4,fuego(2.95)),(13.02,aire(.5,.2,4)),(13.44,golpe(46,.34,.5)),
 *[(13.95+i*.05,tic(.03)) for i in range(16)],(13.9,sube(1.2,90,210,.05)),(15.32,aire()),*[(16.58+i*.045,pop(420+i*50,.07)) for i in range(6)],(16.95,ok(740,.04)),
 (18.3,aire(.4,.13)),(18.74,golpe(48,.4)),(19.02,pop()),(19.2,pop(500)),(19.62,aire()),(19.8,pop(460)),(20.1,pop(380)),*[(20.2+i*.05,tic(.012)) for i in range(19)],(21.16,aire()),(21.38,pop()),(21.5,pop(520)),
 (21.94,aire()),*[(22.05+i*.06,tic(.016)) for i in range(24)],(23.5,ok(660,.035)),(23.78,aire()),(23.98,aire(.3,.1,5)),*[(24.2+i*.025,pop(480+i*22,.028)) for i in range(18)],
 (24.9,aire()),*[(25.3+i*.24,pop(400+i*110,.08)) for i in range(3)],(26.24,aire()),(26.55,sube(.65,900,1500,.016)),*[(26.68+i*.12,tic(.04)) for i in range(4)],(27.26,ok(880,.055)),
 (27.7,aire(.6,.15)),(28.26,sube(.6,200,640,.03)),(28.3,golpe(52,.28)),(29.34,aire()),(29.9,error()),(30.0,aire(.5,.12)),(30.62,golpe(56,.26)),(30.66,pop()),(31.2,ok(700,.04)),
 (32.78,aire()),*[(33.5+i*.045,pop(380+i*34,.045)) for i in range(12)],(34.54,aire(.3,.07)),*[(34.4+i*.05,tic(.02)) for i in range(12)],
 (36.44,aire()),*[(36.5+a+.1,tic(.06)) for a in(.35,.62,1.05,1.35,1.7,2.05)],(37.6,pop()),(38.12,pop(480)),(38.7,golpe(54,.3)),(38.72,ok(740,.045)),(39.4,aire(.5,.13)),(39.95,golpe(46,.32)),(40.0,ok(880,.05)),(40.75,aire(.4,.12))]
for t,y in E:
    i=int((t-.01)*SR);n=min(len(y),M-i);fx=y[:n].copy();fx[-min(200,n):]*=np.linspace(1,0,min(200,n));o[i:i+n]+=fx
o.astype(np.float32).tofile('m.f32')
def lufs(x):x.astype(np.float32).tofile('t.f32');return float(sp.run(['ffmpeg','-hide_banner','-f','f32le','-ar','48000','-ac','1','-i','t.f32','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr.split('I:')[-1].split('LUFS')[0])
lim=lambda x,c=.68:np.where(abs(x)>c*.75,np.sign(x)*(c*.75+c*.25*np.tanh((abs(x)-c*.75)/(c*.25))),x)
h=np.fromfile(S+'rama/seg/6-panel-caidas.m',np.float32);a=round(A/F*SR);h1,h2=h[:a].copy(),h[a:round((A+C)/F*SR)].copy();print('antes: hook',lufs(h1),'voz',lufs(o),'cierre',lufs(h2))
for z in(h1,o,h2):z*=10**((-14-lufs(z))/20)
h1[-480:]*=np.linspace(1,0,480);h2[:240]*=np.linspace(0,1,240);T=lim(np.concatenate([h1,o,h2]));T*=10**((-14-lufs(T))/20);T=lim(T,.8);T.astype(np.float32).tofile('total.f32');print('total',lufs(T),'pico',20*np.log10(abs(T).max()),len(T)/SR,N/F)
ch=[0,246,492,738]
cmd=['ffmpeg','-v','error','-y','-i',S+'rama/seg/6-panel-caidas.mp4']
for c in ch:cmd+=['-i',f'rem/v/{c}.mp4']
cmd+=['-f','f32le','-ar','48000','-ac','1','-i','total.f32','-filter_complex',f'[0:v]split[x][y];[x]trim=end_frame={A},settb=1/24000,setpts=N*1001,format=yuv420p,setsar=1[h];[y]trim=start_frame={A}:end_frame={A+C},settb=1/24000,setpts=N*1001,format=yuv420p,setsar=1[c];'+''.join(f'[{i}:v]scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,settb=1/24000,setpts=N*1001[v{i}];' for i in range(1,5))+'[h][v1][v2][v3][v4][c]concat=n=6[v]','-map','[v]','-map','5:a','-r','24000/1001','-c:v','libx264','-preset','medium','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',str(N/F),'panel-caidas-voz-en-off.mp4']
import sys
if len(sys.argv)<2:sp.run(cmd,check=True)
