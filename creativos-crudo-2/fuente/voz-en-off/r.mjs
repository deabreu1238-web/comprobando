import {bundle} from '@remotion/bundler';import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';import fs from 'fs';
const [,,modo,a,b,c]=process.argv,x='/opt/pw-browsers/chromium_headless_shell',be=fs.readdirSync('/opt/pw-browsers/chromium_headless_shell-1243').map(d=>`/opt/pw-browsers/chromium_headless_shell-1243/${d}`).flatMap(d=>fs.statSync(d).isDirectory()?fs.readdirSync(d).map(f=>d+'/'+f):[]).find(f=>/\/chrome-headless-shell$/.test(f));
if(modo=='pack'){console.log(await bundle({entryPoint:process.cwd()+'/src/index.jsx',outDir:process.cwd()+'/out'}));process.exit()}
const o={serveUrl:process.cwd()+'/out',browserExecutable:be,chromeMode:'headless-shell',logLevel:'error',onBrowserLog:l=>l.type=='error'&&console.log(l.text)};const comp=await selectComposition({...o,id:'voz'});
if(modo=='foto')for(const t of a.split(','))await renderStill({...o,composition:comp,frame:Math.min(982,Math.round(t*24000/1001)),output:`f/${t}.jpeg`,imageFormat:'jpeg',scale:+b||.3});
else await renderMedia({...o,composition:comp,codec:'h264',crf:10,imageFormat:'jpeg',jpegQuality:96,frameRange:[+a,+b],concurrency:+c||1,outputLocation:`v/${a}.mp4`,muted:true});
process.exit()
