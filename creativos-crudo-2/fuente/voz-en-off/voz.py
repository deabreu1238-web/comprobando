# recorta la voz: saca "¿Está grabando?" y "Lo que falta se dice a cámara", y acorta los silencios
import json,wave,subprocess as sp,numpy as np
SR=48000;R=lambda f:np.frombuffer(wave.open(f).readframes(10**9),np.int16).astype(np.float32)/32768
z=R('v48.wav')
P=[(2.20,3.62,.14),(4.03,5.62,.12),(5.81,15.90,.16),(16.25,20.92,.14),(21.10,32.16,.16),(32.46,33.56,.12),(33.72,39.36,.22),(41.17,45.52,0)]
O=[];M=[];t=0
for a,b,g in P:
    x=z[int(a*SR):int(b*SR)].copy();n=int(.012*SR);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);M.append((a,b,t));O+=[x,np.zeros(int(g*SR),np.float32)];t+=(len(x)/SR+g)
y=np.concatenate(O);w=wave.open('e.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
W=[]
for p,a,b,_ in json.load(open('w.json')):
    for A,B,T in M:
        c=(max(a,A),min(b,B))
        if c[1]-c[0]>.03:W.append([p,round(c[0]-A+T,3),round(c[1]-A+T,3)]);break
json.dump(dict(dur=round(t,3),w=W),open('ed.json','w'),ensure_ascii=False);print(t,len(W));print(' '.join(f'{p}[{a:.2f}]' for p,a,b in W))
