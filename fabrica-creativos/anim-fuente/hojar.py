import json,os,sys
from PIL import Image,ImageDraw
C=json.load(open('sal/catalogo.json'));m=sys.argv[1];R=[o for o in C if (m=='r' and 'r' in o) or (m!='r' and o['c'] in m.split(',') and 'r' not in o)]
w,h=162,288
for s in range(0,len(R),45):
    P=R[s:s+45];S=Image.new('RGB',(15*(w+4),3*(h+14)),'#222');d=ImageDraw.Draw(S)
    for j,o in enumerate(P):
        f=f"sal/vf/{o['i']}-{sys.argv[2]}.jpg";x,y=(j%15)*(w+4),(j//15)*(h+14)
        if os.path.exists(f): S.paste(Image.open(f).resize((w,h)),(x,y))
        d.text((x,y+h+1),o['i'][:26],fill='white')
    S.save(f'sal/r{s//45}.png');print(s//45,len(P))
