import cv2,numpy as np
c=cv2.VideoCapture('panel-caidas-voz-en-off.mp4');L=[];i=0;pv=None;q=[];sel={20,60,90,94,95,97,104,112,120,130,133,172,196,202,236,262,266,320,330,345,372,405,430,434,452,520,535,545,600,640,670,700,745,775,785,820,835,860,900,930,960,1000,1040,1070,1077,1079,1100,1180}
while 1:
    o,f=c.read()
    if not o:break
    g=cv2.resize(f,(90,160)).astype(int)
    if pv is not None:q.append(abs(g-pv).mean())
    pv=g
    if i in sel:
        s=cv2.resize(f,(216,384),interpolation=cv2.INTER_AREA);cv2.putText(s,str(i),(4,16),0,.5,(0,255,255),1);L.append(s)
    i+=1
cv2.imwrite('q.png',np.vstack([np.hstack(L[j:j+12]) for j in range(0,len(L),12)]))
r=[];n=0
for j,x in enumerate(q):
    n=n+1 if x<.1 else 0
    if n==8:r.append(j)
print(i,'quietos desde',r)
