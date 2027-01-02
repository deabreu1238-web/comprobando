# por cada toma continua: proxy 1440x2560, mascara de la persona y recorrido de la cara
import json,sys,subprocess as sp,numpy as np,cv2,os,onnxruntime as ort
S='/tmp/claude-0/s/836741128209/scratchpad/';F=24000/1001
P=json.load(open('planes.json'));R={}
for v in P.values():
    for s in v['s']:R.setdefault(s['f'],set()).add((s['na'],s['na']+s['n']))
T=[]
for f,L in R.items():
    for a,b in sorted(L):
        if T and T[-1][0]==f and a<=T[-1][2]+3:T[-1][2]=max(T[-1][2],b)
        else:T.append([f,a,b])
json.dump(T,open('tomas.json','w'));nm=lambda t:f"{t[0].replace('/','-')}_{t[1]}"
def go(t,ses):
    f,a,b=t;n=b-a;o=f'tk/{nm(t)}'
    if os.path.exists(o+'.npz'):return
    r=sp.run(['ffmpeg','-v','error','-y','-threads','2','-ss',f'{max(0,a/F-.01):.4f}','-i',S+f+'/crudo.bin','-map','0:v:0','-an','-vf','fps=24000/1001,scale=1440:2560:flags=area,format=yuv420p','-frames:v',str(n),'-c:v','libx264','-preset','superfast','-crf','11','-g','12','-threads','2',o+'.mp4'],capture_output=True,text=True)
    if r.stderr:print(r.stderr[:200])
    cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_alt2.xml');C=cv2.VideoCapture(o+'.mp4')
    m=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','gray','-s','720x1280','-r','24000/1001','-i','-','-c:v','libx264','-preset','superfast','-crf','14','-pix_fmt','yuv420p','-threads','1',o+'_m.mp4'],stdin=sp.PIPE)
    rec=[np.zeros((1,1,1,1),np.float32)]*4;K=[];i=0
    while True:
        ok,im=C.read()
        if not ok:break
        s=cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA);x=cv2.cvtColor(s,cv2.COLOR_BGR2RGB).transpose(2,0,1)[None].astype(np.float32)/255
        if i==0:
            for _ in range(3):rec=ses.run(None,dict(src=x,r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=np.array([.4],np.float32)))[2:]
        z=ses.run(None,dict(src=x,r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=np.array([.4],np.float32)));rec=z[2:];m.stdin.write((z[1][0,0]*255).astype(np.uint8).tobytes())
        if i%4==0:
            g=cv2.cvtColor(cv2.resize(s,(540,960)),cv2.COLOR_BGR2GRAY);q=cc.detectMultiScale(g,1.08,4,minSize=(60,60),maxSize=(330,330))
            if len(q):x0,y0,w,h=max(q,key=lambda v:v[2]);k=1440/540;K.append((i,(x0+w/2)*k,(y0+h/2)*k,w*k,g[y0+h//4:y0+3*h//4,x0+w//4:x0+3*w//4].mean()))
        i+=1
    m.stdin.close();m.wait();np.savez(o+'.npz',k=np.array(K,float).reshape(-1,5),n=i);print(nm(t),n,i,'caras',len(K),np.round(np.median(np.array(K),0)[1:]) if K else '',flush=True)
if __name__=='__main__':
    cv2.setNumThreads(1);i,n=map(int,sys.argv[1:3]);so=ort.SessionOptions();so.intra_op_num_threads=1;so.inter_op_num_threads=1;ses=ort.InferenceSession('rvm.onnx',so,providers=['CPUExecutionProvider'])
    for t in sorted(T,key=lambda t:t[1]-t[2])[i::n]:go(t,ses)
