rm -f f/*.jpeg; IFS=' '; for g in "$@"; do node r.mjs foto $g .3 & done; wait
python3 -c "
import cv2,glob,numpy as np
F=sorted(glob.glob('f/*.jpeg'),key=lambda x:float(x[2:-5]));L=[cv2.resize(cv2.imread(f),(270,480)) for f in F];[cv2.putText(i,f[2:-5],(6,20),0,.6,(0,255,255),1) for i,f in zip(L,F)]
L+=[L[0]*0]*(-len(L)%8);cv2.imwrite('h.png',np.vstack([np.hstack(L[j:j+8]) for j in range(0,len(L),8)]))"
