import React from 'react';
import {Ab,Ca,Cu,Ic,Ba,Tel,Cubo,Gig,Y,V,R,TX,G,cl,li,p,su,io,re,el,rnd,mix} from './base.jsx';
const P3=({children,s,pe=1700})=><div style={{position:'absolute',inset:0,perspective:pe,...s}}><div style={{position:'absolute',inset:0,transformStyle:'preserve-3d'}}>{children}</div></div>;
export {P3};
const Av=({i=0,z=76,c})=><div style={{width:z,height:z,borderRadius:99,flex:'none',background:c||['#4D6BFF','#FF8A3D','#B45CFF','#13B5A6','#F2477E','#7C8B88'][i%6],display:'flex',alignItems:'center',justifyContent:'center'}}><Ic n="persona" z={z*.56} c="#ffffffdd"/></div>;
export {Av};

// 1. Se te cae el WhatsApp
export const S1=({t})=>{const y0=760,im=.66,y=-60+(t<.3?y0-26*Math.sin(Math.PI*p(t,0,.3)):t<im?li(y0,1010,Math.pow(p(t,.3,im-.3),2)):1010-70*Math.sin(Math.PI*p(t,im,.26))*(t<im+.26?1:0)),
 rz=t<.3?-5:t<im?li(-5,-17,p(t,.3,im-.3)):li(-17,-11,su((t-im)/.3)),k=t>im,mu=su((t-im)/.12),sh=k?Math.exp(-9*(t-im))*34:0;
 return <div style={{position:'absolute',inset:0,transform:`translate(${Math.sin(t*120)*sh}px,${Math.cos(t*97)*sh}px)`}}>
 <Ab x={540} y={1325} w={900} h={120} s={{background:'radial-gradient(closest-side,rgba(0,0,0,.75),transparent)',transform:`scale(${li(.5,1,p(t,.3,.36))})`}}/>
 {k&&[...Array(26)].map((_,i)=>{const q=su((t-im)/.7),a=Math.PI*(1+rnd(i)),r=li(60,260+460*rnd(i+50),q);return <Ab key={i} x={540+Math.cos(a)*r*1.1} y={1290+Math.sin(a)*r*.55+q*q*120} w={8+18*rnd(i+9)} h={8+18*rnd(i+9)} s={{background:i%3?'#56635F':R,borderRadius:4,transform:`rotate(${q*400*rnd(i)}deg)`,opacity:1-q*q}}/>})}
 <P3><Tel w={520} h={1040} s={{left:280,top:y-520-120,transform:`rotateX(${li(6,14,mu)}deg) rotateY(${li(-20,-13,mu)}deg) rotateZ(${rz}deg)`}}>
  <div style={{position:'absolute',inset:0,background:mix('#F3F5F2','#2A2F2E',mu*.75),color:mix('#111111','#9AA3A0',mu)}}>
   <div style={{height:190,background:mix('#0F8F5A','#571712',mu),display:'flex',alignItems:'flex-end',padding:'0 34px 24px',gap:18,color:'#fff'}}><Ic n="chat" z={58} c="#fff"/><div><div style={{font:'750 38px/1 IT',letterSpacing:-1}}>Atención</div><div style={{font:'600 25px/1 IT',marginTop:10,opacity:.9}}>{k?'Sin conexión':'En línea'}</div></div></div>
   {['Quiero cargar','¿Me pasás el alias?','Hola, ¿están?','Ya te mandé','¿Hay alguien?','Buenas'].map((m,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:20,padding:'22px 30px',opacity:1-mu*.45}}><Av i={k?5:i} z={78}/><div style={{flex:1}}><Ba w={130+40*rnd(i)} h={18} c={mix('#222222','#6A7370',mu)}/><div style={{font:'550 29px/1 IT',marginTop:15,letterSpacing:-.6,whiteSpace:'nowrap'}}>{m}</div></div>{!k&&<div style={{width:38,height:38,borderRadius:99,background:V}}/>}</div>)}
  </div>
  {k&&<svg width="100%" height="100%" viewBox="0 0 500 1000" style={{position:'absolute',inset:0}}>{[...Array(15)].map((_,i)=>{const a=-.2-i*.42+rnd(i)*.3;let x=130,y=850,d=`M${x} ${y}`;for(let j=1;j<5;j++){const r=j*(60+120*rnd(i+3))*mu;d+=` L${130+Math.cos(a+(rnd(i*7+j)-.5)*.5)*r} ${850+Math.sin(a+(rnd(i*7+j)-.5)*.5)*r}`}return <path key={i} d={d} stroke="#ffffffcc" strokeWidth={i%3?2:4} fill="none"/>})}<circle cx="130" cy="850" r="22" fill="#fff9"/></svg>}
 </Tel></P3>
 {k&&<Ca x={540} y={560} w={760} h={190} s={{display:'flex',alignItems:'center',gap:28,padding:'0 36px',transform:`scale(${re((t-im-.05)/.22)})`,opacity:p(t,im+.05,.06)}}><Cu n="cruz" c={R} z={100}/><div><div style={{font:'800 50px/1 IT',letterSpacing:-2}}>Número caído</div><div style={{font:'550 32px/1 IT',color:'#6A7370',marginTop:14}}>No se pudo conectar</div></div></Ca>}
 </div>};

// 2. Se interrumpen las cargas
export const S2=({t})=>{const f=.74,k=t>f,q=k?.71:.71*io(p(t,.02,f-.02))+0,sh=k?Math.exp(-8*(t-f))*18:0,c=k?R:V,L=2*Math.PI*230;
 return <P3><div style={{position:'absolute',inset:0,transform:`translateX(${Math.sin(t*130)*sh}px) rotateY(${li(16,-4,su(t/.9))}deg) rotateX(${li(10,3,su(t))}deg)`,transformStyle:'preserve-3d'}}>
 <Ca x={540} y={760} w={780} h={860} osc s={{borderRadius:64}}/>
 <Ab x={540} y={690} w={580} h={580} s={{transform:'translateZ(60px)'}}><svg width="580" height="580" viewBox="-290 -290 580 580" style={{overflow:'visible'}}><circle r="230" fill="none" stroke="#ffffff14" strokeWidth="52"/><g transform="rotate(-90)"><circle r="230" fill="none" stroke={c} strokeWidth="52" strokeLinecap="round" strokeDasharray={`${L*q} ${L}`} style={{filter:`drop-shadow(0 0 26px ${c}99)`}}/></g>
 {k&&[...Array(12)].map((_,i)=>{const a=-Math.PI/2+2*Math.PI*.71+(rnd(i)-.5)*1.1,u=su((t-f)/.5),r=230+u*(60+190*rnd(i+4));return <rect key={i} x={Math.cos(a)*r} y={Math.sin(a)*r+u*u*90} width={10+18*rnd(i)} height={10+18*rnd(i)} fill={R} opacity={1-u} transform={`rotate(${i*40})`}/>})}</svg></Ab>
 <Ab x={540} y={690} s={{transform:`translate(-50%,-50%) translateZ(90px) scale(${k?li(1.5,1,su((t-f)/.18)):1})`}}><Ic n={k?'cruz':'plata'} z={200} c={k?R:TX}/></Ab>
 <Ab x={540} y={1080} w={700} s={{textAlign:'center',font:'800 62px/1 IT',letterSpacing:-2.5,color:k?R:TX,transform:'translateZ(50px)'}}>{k?'Carga interrumpida':'Cargando saldo'}</Ab></div></P3>};

// 3. Perdés conversaciones
export const S3=({t})=><P3 pe={1300}><div style={{position:'absolute',inset:0,transform:`rotateY(${li(-20,-12,t)}deg) rotateX(8deg)`,transformStyle:'preserve-3d'}}>{['Hola, ¿cómo cargo?','¿Están?','Quiero jugar','¿Me ayudás?','Te mandé el comprobante','¿Hola?'].map((m,i)=>{const a=.14+.11*((i*4+1)%6),q=p(t,a,.62),y=330+i*178,d=i%2;return <div key={i}>
 <Ab x={d?620:460} y={y} w={430+m.length*9} h={136} s={{borderRadius:44,border:'4px dashed #ffffff26',opacity:su((t-a)/.15)}}/>
 <Ca x={(d?620:460)+(d?1:-1)*q*130} y={y+q*q*1500-60*Math.sin(Math.PI*cl(q*3))} w={430+m.length*9} h={136} s={{borderRadius:44,display:'flex',alignItems:'center',justifyContent:'center',gap:22,font:'700 42px/1 IT',letterSpacing:-1.5,whiteSpace:'nowrap',filter:`grayscale(${q*2})`,transform:`translateZ(${30+q*200}px) rotateZ(${(d?1:-1)*q*48}deg) rotateX(${q*-70}deg) scale(${re((t+.12-i*.02)/.2)})`}}><Av i={i} z={70}/>{m}</Ca></div>})}</div></P3>;

// 4. Los clientes se quedan sin respuesta
export const S4=({t})=><P3><Tel w={840} h={1160} s={{left:120,top:190+li(50,-10,t/1.6),transform:`rotateY(${li(13,5,t/1.5)}deg) rotateX(5deg)`}}>
 <div style={{position:'absolute',inset:0,background:'#E9E4DB'}}><div style={{height:230,background:'#F6F7F5',display:'flex',alignItems:'flex-end',padding:'0 44px 28px',gap:24,boxShadow:'0 2px 0 #0001'}}><Av i={0} z={92}/><div style={{color:'#111'}}><div style={{font:'750 44px/1 IT',letterSpacing:-1.5}}>Tu cliente</div><div style={{font:'600 30px/1 IT',color:R,marginTop:12}}>Esperando respuesta</div></div></div>
 {['Hola, quiero cargar','¿Hola?','¿Están?','Listo, me voy a otro lado'].map((m,i)=>{const a=[-.1,.28,.58,.98][i];return t>a&&<div key={i} style={{position:'absolute',left:40,top:290+i*172,background:i==3?'#FFDAD6':'#fff',borderRadius:'12px 38px 38px 38px',padding:'38px 44px',font:'640 52px/1 IT',letterSpacing:-1.5,color:i==3?'#A3150C':'#111',boxShadow:'0 6px 14px #0002',transformOrigin:'0 0',transform:`scale(${re((t-a)/.2)})`,whiteSpace:'nowrap'}}>{m}</div>})}
 </div></Tel></P3>;

// 5. y terminas perdiendo a jugadores
export const S5=({t})=><P3 pe={1500}><div style={{position:'absolute',inset:0,transform:`rotateX(${li(38,30,t)}deg) translateY(-60px) scale(${li(1.12,.98,su(t))})`,transformStyle:'preserve-3d'}}>{[...Array(42)].map((_,i)=>{const c=i%6,f=Math.floor(i/6),a=.24+.55*rnd(i*3+1),q=p(t,a,.95),sg=c<3?-1:1,que=i==20||i==33;const u=que?0:q;return <div key={i}><Ab x={165+c*150} y={300+f*165} w={110} h={50} s={{background:'#0007',borderRadius:99,filter:'blur(10px)',marginTop:64,opacity:1-u}}/><Ab x={165+c*150+sg*u*u*900} y={300+f*165-Math.abs(Math.sin(u*16))*22} w={130} h={130} s={{transform:`translateZ(30px) rotateZ(${Math.sin(u*16)*9}deg)`,opacity:1-p(u,.75,.25)}}><Ic n="persona" z={130} c={mix('#F6F7F4',que?'#FFE500':'#FF3B30',que?0:su((t-a+.1)/.12))}/></Ab></div>})}</div></P3>;

// 6. por problemas que ni siquiera deberian depender de vos
export const S6=({t})=>{const L=[['cruz','Línea caída'],['server','Servidor saturado'],['plata','Carga trabada'],['alerta','Número bloqueado'],['reloj','Atención demorada']],s=1.66,fu=p(t,s,.5),n=L.filter((_,i)=>t>.12+i*.24+.14).length*(1-su((t-s)/.15)),sq=1-.05*n,b=el(t,s+.06,2.6,6);
 return <P3><div style={{position:'absolute',inset:0,transform:`rotateY(${li(-10,8,t/2.4)}deg)`,transformStyle:'preserve-3d'}}>
 {L.map(([i,m],k)=>{const a=.1+k*.24,q=p(t,a,.17),y=1060-k*150+n*7;return <Ca key={k} x={540+(k%2?26:-26)+fu*fu*1500*(k%2?1:-1)} y={li(-300,y,q*q)-fu*200} w={720} h={140} s={{display:'flex',alignItems:'center',gap:28,padding:'0 28px',font:'780 52px/1 IT',letterSpacing:-2,transform:`rotateZ(${(k%2?2:-2.5)+fu*(k%2?50:-50)}deg) translateZ(${k*12}px)`}}><Cu n={i} c={R} z={92}/>{m}</Ca>})}
 <Ab x={540} y={1225-b*260} w={380} h={170} s={{background:`linear-gradient(160deg,#FFF04D,${Y})`,borderRadius:50,display:'flex',alignItems:'center',justifyContent:'center',font:'880 130px/1 IT',letterSpacing:-7,color:'#14110A',transform:`scale(${(2-sq)*(1+.45*b)},${sq*(1+.45*b)})`,boxShadow:'inset 0 4px 0 #fff9,0 40px 70px -14px #000c',transformOrigin:'50% 100%'}}>VOS</Ab></div></P3>};

// 7. Basta de trabajar apagando incendios todos los dias
const Llama=({t,i,z,q})=>{const f=(w,h,k)=>{const a=Math.sin(t*13+i*2+k)*9,b=Math.sin(t*17+i+k*2)*7;return `M0 0C${-w} 0 ${-w*1.1} ${-h*.42} ${-w*.45+b} ${-h*.62}C${-w*.35} ${-h*.5} ${-w*.2} ${-h*.5} ${-w*.16} ${-h*.56}C${-w*.1} ${-h*.8} ${a*.6} ${-h*.9} ${a} ${-h}C${w*.28+a*.4} ${-h*.78} ${w*.3} ${-h*.66} ${w*.5} ${-h*.6+b}C${w*1.15} ${-h*.36} ${w} 0 0 0Z`};return <svg width={z*1.6} height={z*2} viewBox="-80 -195 160 200" style={{position:'absolute',left:-z*.8,top:-z*1.95,overflow:'visible',transform:`scale(${q})`,transformOrigin:'50% 97%',filter:'drop-shadow(0 0 26px #FF5A1Faa)'}}><path d={f(62,180,0)} fill="#F5341B"/><path d={f(44,130,1)} fill="#FF8A1F"/><path d={f(25,80,2)} fill={Y}/></svg>};
export const S7=({t})=>{const c=.82,u=p(t,c-.14,.26),fin=p(t,3.45,.4);
 return <div style={{position:'absolute',inset:0}}>
 {t<c+.15&&<><div style={{position:'absolute',inset:-200,background:R,opacity:(1-p(t,c-.1,.2))*li(1,.92,p(t,0,.4))}}/><Gig t={t} a={-.02} y={830} z={292} s={{opacity:1-p(t,c-.1,.16),transform:`translate(-50%,-50%) scale(${li(2.1,1,su(t/.16))+t*.07+p(t,c-.14,.3)*2})`,textShadow:'0 20px 60px #7007'}}>BASTA</Gig></>}
 {t>c-.14&&<P3 pe={1500}><div style={{position:'absolute',inset:0,opacity:u,transform:`rotateX(${li(44,26,su((t-c)/2.4))}deg) rotateZ(${li(-9,-3,su((t-c)/2.5))}deg) scale(${li(1.2,1,su(u))})`,transformStyle:'preserve-3d'}}>
 <Ca x={540} y={790} w={960} h={1020} osc s={{borderRadius:54}}/>
 {['L','M','M','J','V','S','D'].map((d,i)=><Ab key={i} x={150+i*130} y={360} w={100} s={{textAlign:'center',font:'800 46px/1 IT',color:G}}>{d}</Ab>)}
 {[...Array(35)].map((_,i)=>{const x=150+(i%7)*130,y=490+Math.floor(i/7)*172,or=(i*11+3)%35,a=c+.05+(or<12?or*.085:1.1+(or-12)*.035),q=re((t-a)/.25)*(1-su((fin-or*.006)*1.4)),on=t>a&&fin<.3;return <div key={i}><Ab x={x} y={y} w={112} h={146} s={{borderRadius:24,background:on?'linear-gradient(#5A1F14,#2C120D)':'linear-gradient(#33403D,#222C2A)',boxShadow:`inset 0 2px 0 #ffffff1c${on?',0 0 40px #FF5A1F55':''}`,font:'750 38px/1 IT',color:on?'#FFB59A':'#8A9492',padding:'16px 18px',boxSizing:'border-box'}}>{i<31?i+1:''}</Ab>{t>a&&q>.01&&<div style={{position:'absolute',left:x,top:y+72,transform:`translateZ(40px) rotateX(-${li(44,26,su((t-c)/2.4))}deg)`}}><Llama t={t} i={i} z={78} q={q}/></div>}</div>})}</div></P3>}</div>};
