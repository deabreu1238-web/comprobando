// node sacar.cjs hoja | node sacar.cjs <escena> <cuadros> <salida.mp4>
const {chromium}=require('playwright'),{spawn}=require('child_process');const F=24000/1001,[,,id,nf,out]=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>Promise.all([document.fonts.load('800 40px Br'),document.fonts.load('700 40px Fi')]));
if(id==='hoja'){for(const s of await p.evaluate(()=>ids))for(const k of[.25,.6,.95]){await p.evaluate(([s,k])=>draw(s,k*2,2),[s,k]);await p.screenshot({path:`${nf}/${s}_${k}.jpg`,type:'jpeg',quality:80})}}
else{const S=3,n=+nf,d=n/F,ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',`${S*24000}/1001`,'-i','-','-vf',`tmix=frames=${S}:weights=1 1 1,select='eq(mod(n\\,${S})\\,${S-1})',setpts=N*1001/24000/TB,noise=alls=5:allf=t,format=yuv420p`,'-r','24000/1001','-frames:v',''+n,'-c:v','libx264','-crf','13','-preset','fast',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<n*S;i++){await p.evaluate(([s,t,d])=>draw(s,t,d),[id,i%S*.5/S/F+Math.floor(i/S)/F,d]);if(!ff.stdin.write(await p.screenshot({type:'jpeg',quality:93})))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(id,n)}
await b.close()})()
