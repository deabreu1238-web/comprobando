# hoja de contacto del video terminado + chequeo de sonido y largo
import cv2,numpy as np,sys,subprocess as sp,json,re
import motor as m
R=[]
for k in sys.argv[1:]:
    k=next(x for x in m.P if x==k or x.startswith(k));f=f'fin/{k}.mp4';V,N=m.armar(k);c=cv2.VideoCapture(f);n=int(c.get(7));Q={s['t']+min(s['n']-1,int(s['n']*p)) for s in V for p in((.45,.85) if len(sys.argv)<4 else (.8,))};L=[];i=0
    while True:
        o,im=c.read()
        if not o:break
        if i in Q:L.append(cv2.resize(im,(216,384),interpolation=cv2.INTER_AREA))
        i+=1
    e=sp.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-vn','-f','null','-'],capture_output=True,text=True).stderr;d=sp.run(['ffprobe','-v','error','-show_entries','stream=duration,width,height,pix_fmt','-show_entries','format=size','-of','csv=p=0',f],capture_output=True,text=True).stdout.split()
    print(k,'cuadros',i,N,'I',re.findall(r'I:\s+(-?[\d.]+)',e)[-1],'pico',re.findall(r'Peak:\s+(-?[\d.]+)',e)[-1],d)
    L+=[np.zeros((384,216,3),np.uint8)]*(-len(L)%10);R+=[np.hstack(L[j:j+10]) for j in range(0,len(L),10)]
cv2.imwrite('hj/q.png',np.vstack(R))
