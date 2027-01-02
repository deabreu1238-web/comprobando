import cv2,numpy as np,glob
S=[]
for f in sorted(glob.glob('tk/*.npz')):
    z=np.load(f);n=int(z['n'])
    if len(z['k'])>=n/4*.45:continue
    o=f[:-4];M=cv2.VideoCapture(o+'_m.mp4');K=[];i=0
    while True:
        k,m=M.read()
        if not k:break
        if i%4==0:
            b=m[...,0]>128;n_,lb,st,_=cv2.connectedComponentsWithStats(b.astype(np.uint8))
            if n_>1:
                j=1+np.argmax(st[1:,4])
                if st[j,4]>40000:
                    b=lb==j;r=np.where(b.sum(1)>40)[0];t=r[0];h=max(20,int((r[-1]-t)*.05));B=b[t+h:t+h*3];w=np.median(B.sum(1));xs=np.where(B)[1];K.append((i,xs.mean()*2,(t+w*.68)*2,w*2,0))
        i+=1
    K=np.array(K).reshape(-1,5);print(o,n,'caras',len(z['k']),'mascara',len(K),np.round(np.median(K[:,1:4],0)) if len(K) else '');np.savez(f,k=K if len(K) else np.array([[0,720,960,420,0.]]),n=n,viejo=z['k'])
    c=cv2.VideoCapture(o+'.mp4');c.set(1,n//2);im=cv2.resize(c.read()[1],(216,384))
    if len(K):q=K[min(len(K)-1,n//8)];x,y,w=[int(v*.15) for v in q[1:4]];cv2.rectangle(im,(x-w//2,y-w//2),(x+w//2,y+w//2),(0,255,255),2)
    cv2.putText(im,o[3:],(3,376),0,.45,(255,255,255),1);S.append(im)
cv2.imwrite('hj/sc.png',np.hstack(S))
