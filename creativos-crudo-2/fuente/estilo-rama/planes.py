# junta los 28 montajes ya aprobados en un solo formato: tramos de crudo + palabras con su momento
import json,sys,os,re,importlib.util as U
S='/tmp/claude-0/s/836741128209/scratchpad/';F=24000/1001;O={}
def mod(d,f):
    os.chdir(S+d);sys.path.insert(0,S+d);a=sys.argv;sys.argv=['x'];s=U.spec_from_file_location('m_'+f+d,f+'.py');m=U.module_from_spec(s);s.loader.exec_module(m);sys.argv=a;return m
t=mod('dl3','tanda')
for k in t.X:
    V,T=t.prep(k);O[k]=dict(t=t.X[k][0],s=[dict(f=f"dl3/v{s['v']}",na=s['na'],n=s['n'],w=[[w,round(a,3),round(b,3)] for c in s['ch'] for w,a,b in c],b=s['e'] or '') for s in V])
def dos(m,i):
    r=m.P[i];V,tt=[],0
    for k,side,fr in r[2]:
        tk,a,b=m.snap(k)
        if V and V[-1]['tk']==tk and abs(m.R[V[-1]['k']][2]-m.R[k][1])<.005:a=V[-1]['a']+V[-1]['n']/F
        n=round((b-a)*F);w=m.words(k,a,a+n/F);V.append(dict(f='dl2',tk=tk,k=k,a=a,na=round(a*F),n=n,lado=side or '',w=[[q[0],round(q[1]-a,3),round(q[2]-a,3)] for q in w]))
    O[r[0]]=dict(t=r[1],cta=r[3],s=V)
for f in('edit','brollm','largos'):
    for x in('take','sel'):sys.modules.pop(x,None)
    m=mod('dl2',f)
    for i in range(len(m.P)):dos(m,i)
W=json.load(open(S+'dl1/w.json'));src=open(S+'dl1/negra.py').read();g={};exec(src[:src.index('w=wave.open')],g)
V=[]
for i,(a,b,e,z,h) in enumerate(g['S']):
    na,nb=round(a*F),round(b*F)
    if V and abs(a-g['S'][i-1][1])<1e-6:na=V[-1]['na']+V[-1]['n']
    V.append(dict(f='dl1',na=na,n=nb-na,b=e or '',w=[[q['t'],round(max(0,(79.76 if q['t']=='Si' and 79<q['s']<79.9 else q['s'])-na/F),3),round(q['e']-na/F,3)] for q in W if a-.02<=(q['s']+q['e'])/2<b+.02]))
O['broll-2-tres-motivos']=dict(t='¿Por qué va a morir tu negocio?',s=V)
json.dump(O,open(S+'rama/planes.json','w'),ensure_ascii=False)
U2={};
for k,v in O.items():
    print('##',k,round(sum(s['n'] for s in v['s'])/F,1),'|',v['t'])
    for s in v['s']:
        q=(s['f'],s['na'],s['n']);new=q not in U2;U2[q]=1
        if new:print('  ',s['f'][4:] if 'v' in s['f'] else s['f'],s['na'],s['n'],s.get('k',''),s.get('b',''),'|',' '.join(w[0] for w in s['w']))
print(len(O),'videos',len(U2),'tramos',round(sum(q[2] for q in U2)/F),'s unicos',round(sum(s['n'] for v in O.values() for s in v['s'])/F),'s total')
