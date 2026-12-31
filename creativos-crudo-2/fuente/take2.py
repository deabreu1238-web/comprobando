import sys,subprocess as sp,numpy as np,cv2
T=dict(A1=(4.9,12.95),A2=(13.35,19.2),A2b=(25.95,28.2),A3=(60.95,65.9),A4=(72.6,75.6),FL=(87.6,97.0),L1=(97.4,104.6),RA=(105.1,113.2),L2=(122.6,130.95),C1=(148.2,152.5),C3=(188.3,193.3),S1=(222.1,231.7),S2=(262.6,271.8),I1=(324.7,336.3),G1=(350.4,357.8),G2=(359.5,367.4))
F=24000/1001
cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_alt2.xml')
def go(k):
    a,b=T[k];d=b-a
    r=sp.Popen(['ffmpeg','-v','error','-threads','2','-ss',str(a),'-t',str(d),'-i','crudo.mp4','-vf','scale=540:960','-pix_fmt','gray','-f','rawvideo','-'],stdout=sp.PIPE)
    P=[];i=0
    while True:
        q=r.stdout.read(540*960)
        if len(q)<540*960:break
        if i%4==0:
            f=cc.detectMultiScale(np.frombuffer(q,np.uint8).reshape(960,540),1.05,3,minSize=(60,60),maxSize=(190,190))
            f=[v for v in f if (v[1]+v[3]/2)*4<1880]
            if len(f):
                x,y,w,h=max(f,key=lambda v:v[2]*v[3]);P.append((i,(x+w/2)*4,(y+h/2)*4,w*4))
        i+=1
    n=i;P=np.array(P,float);med=np.median(P[:,1:],0);ok=(abs(P[:,1]-med[0])<520)&(abs(P[:,2]-med[1])<420)&(abs(P[:,3]-med[2])<120);P=P[ok]
    t=np.arange(n);X=np.interp(t,P[:,0],P[:,1]);Y=np.interp(t,P[:,0],P[:,2])
    s=14;g=np.exp(-.5*(np.arange(-45,46)/s)**2);g/=g.sum();sm=lambda v:np.convolve(np.pad(v,45,mode='edge'),g,'valid')
    X,Y=sm(X),sm(Y)
    print(k,n,'caras',len(P),'x',int(X.min()),int(X.max()),'y',int(Y.min()),int(Y.max()),'w',int(med[2]),flush=True)
    r=sp.Popen(['ffmpeg','-v','error','-threads','2','-ss',str(a),'-t',str(d),'-i','crudo.bin','-map','0:v:0','-pix_fmt','bgr24','-f','rawvideo','-'],stdout=sp.PIPE,bufsize=1<<25)
    O=[(cw,sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','24000/1001','-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','superfast','-crf','11','-threads','2',f'tk/{k}_{nm}.mp4'],stdin=sp.PIPE)) for cw,nm in((1640,'m'),(1200,'c'))]
    for j in range(n):
        q=r.stdout.read(2160*3840*3)
        if len(q)<2160*3840*3:break
        im=np.frombuffer(q,np.uint8).reshape(3840,2160,3)
        for cw,o in O:
            ch=cw*16/9;x0=np.clip(X[j]-cw/2,0,2160-cw);y0=np.clip(Y[j]-ch*.36,0,3840-ch);z=1080/cw
            o.stdin.write(cv2.warpAffine(im,np.array([[z,0,-x0*z],[0,z,-y0*z]]),(1080,1920),flags=cv2.INTER_AREA if False else cv2.INTER_CUBIC).tobytes())
    for _,o in O:o.stdin.close();o.wait()
cv2.setNumThreads(1)
for k in sys.argv[1:]:go(k)
