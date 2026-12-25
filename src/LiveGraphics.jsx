import React,{useEffect,useRef} from 'react';
import {profile,projectCity,projectGlobe} from './graphics-engine.js';

const random=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const colors={green:'#35f6bd',cyan:'#45bdfb',dim:'#18594e'};
function path(ctx,points,fill,stroke,width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function glowLine(ctx,points,color,width=1){ctx.save();ctx.shadowColor=color;ctx.shadowBlur=8;path(ctx,points,null,color,width);ctx.restore()}
function drawCity(ctx,w,h,t,p){
 const district=p.variant&&p.variant!=='city';const offset=district?(Object.keys({home:0,scanner:1,overview:2,twin:3,analytics:4,forecast:5,anomaly:6,recommendations:7,savings:8,reports:9,settings:10}).indexOf(p.variant)%4-1.5)*.10:0;
 const a=.58+offset+Math.sin(t*.16)*.13,scale=Math.min(w/18,h/(district?15.8:15.1)),cx=w*.51,cy=h*.68;
 const palette={home:'#80ffd1',scanner:'#60cfff',overview:'#6dffcb',twin:'#6ff1ff',analytics:'#7cbeff',forecast:'#b7aaff',anomaly:'#ffb97c',recommendations:'#d2f694',savings:'#a4ff96',reports:'#a4d9ff',settings:'#c4e6da'};const accent=palette[p.variant]||'#72ffce';
 const proj=(x,y,z)=>projectCity(x,y,z,a,scale,cx,cy);
 const bg=ctx.createRadialGradient(cx,h*.46,5,cx,h*.46,w*.55);bg.addColorStop(0,'#0c514a77');bg.addColorStop(1,'#07141100');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 for(let i=-11;i<=11;i++){path(ctx,[proj(i,0,-11),proj(i,0,11)],null,'#1c716046',.65);path(ctx,[proj(-11,0,i),proj(11,0,i)],null,'#1c716046',.65)}
 // luminous roads on the ground, with moving light streams
 const road=[-5,-1,3,7];for(let z of road){path(ctx,[proj(-8,.02,z-.31),proj(8,.02,z-.31),proj(8,.02,z+.31),proj(-8,.02,z+.31)],'#102c30','#2a85706a',.65);glowLine(ctx,[proj(-8,.035,z),proj(8,.035,z)],'#279a7b70',.7)}
 for(let x of road){path(ctx,[proj(x-.28,.02,-8),proj(x+.28,.02,-8),proj(x+.28,.02,8),proj(x-.28,.02,8)],'#102c30','#2a85706a',.65);glowLine(ctx,[proj(x,.035,-8),proj(x,.035,8)],'#279a7b70',.7)}
 for(let i=0;i<12*p.detail;i++){let pos=((t*(.45+random(i)*.5)+i*1.91)%16)-8,axis=i%2,coord=road[i%4]+(i%3-1)*.15;let p1=axis?proj(pos,.09,coord):proj(coord,.09,pos),p2=axis?proj(pos-.45,.09,coord):proj(coord,.09,pos-.45);glowLine(ctx,[p2,p1],i%4===0?'#62caff':'#7dffcb',1.6);ctx.fillStyle='#d8fff2';ctx.fillRect(p1[0]-1,p1[1]-1,2,2)}
 const list=[];
 for(let ix=-3;ix<=3;ix++)for(let iz=-3;iz<=3;iz++){
 const i=(ix+3)*7+iz+3,x=ix*2.05+.2,z=iz*2.05+.1;
 if(p.detail===1&&(i%4===0))continue;
 const tall=2.2+random(i*3+1)*3.3,height=(Math.abs(ix)+Math.abs(iz)<3?tall+1.8:tall*.78),bw=.82+random(i+80)*.55,bd=.82+random(i+100)*.5;
 list.push({x,z,width:bw,depth:bd,height,i,d:proj(x,0,z)[2]})
 }
 list.sort((a,b)=>a.d-b.d);
 for(let b of list){
 let {x,z,width:ww,depth:dd,height:hh,i}=b,x1=x-ww/2,x2=x+ww/2,z1=z-dd/2,z2=z+dd/2;
 let top=[proj(x1,hh,z1),proj(x2,hh,z1),proj(x2,hh,z2),proj(x1,hh,z2)];
 let fa=[proj(x1,0,z2),proj(x2,0,z2),top[2],top[3]],fb=[proj(x2,0,z1),proj(x2,0,z2),top[2],top[1]];
 let ga=ctx.createLinearGradient(fa[2][0],fa[2][1],fa[0][0],fa[0][1]);ga.addColorStop(0,'#23584e');ga.addColorStop(1,'#0b2526');
 let gb=ctx.createLinearGradient(fb[2][0],fb[2][1],fb[0][0],fb[0][1]);gb.addColorStop(0,'#183f47');gb.addColorStop(1,'#091c25');
 path(ctx,fa,ga,'#327565aa',.7);path(ctx,fb,gb,'#2e6c71aa',.7);path(ctx,top,'#416e70','#65b5a7bb',.8);
 const rows=Math.max(2,Math.floor(hh/.37)),cols=3;
 for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
 const y=.18+j*(hh-.25)/rows,dy=.125,xx=x1+.08+k*(ww-.16)/cols,dx=(ww-.16)/cols*.65,zz=z1+.07+k*(dd-.14)/cols,dz=(dd-.14)/cols*.62;
 if(random(i*113+j*9+k)>.23){path(ctx,[proj(xx,y,z2+.01),proj(xx+dx,y,z2+.01),proj(xx+dx,y+dy,z2+.01),proj(xx,y+dy,z2+.01)],i%5===0?'#8debc1c3':'#37cda878');}
 if(p.detail>1&&random(i*111+j*13+k)>.38){path(ctx,[proj(x2+.01,y,zz),proj(x2+.01,y,zz+dz),proj(x2+.01,y+dy,zz+dz),proj(x2+.01,y+dy,zz)],'#49b9db8a')}
 }
 if(i%4===0){glowLine(ctx,[top[3],top[2],top[1]],accent,1.25);glowLine(ctx,[proj(x2,0,z2),top[2]],'#38d9aa8f',.85)}
 if(i%6===0){const yy=hh+.025;for(let k=0;k<2;k++)path(ctx,[proj(x1+.13,yy,z1+.15+k*.32),proj(x2-.13,yy,z1+.15+k*.32),proj(x2-.13,yy,z1+.39+k*.32),proj(x1+.13,yy,z1+.39+k*.32)],'#183f70','#598ec2',.55)}
 if(i%7===0){glowLine(ctx,[proj(x,hh,z),proj(x,hh+.55,z)],'#6affd0',1);let pt=proj(x,hh+.55,z);ctx.fillStyle='#b5ffe3';ctx.beginPath();ctx.arc(pt[0],pt[1],1.5,0,7);ctx.fill()}
 }
 // District-specific moving focus rings and accent lighting. Decorative, not sensor readings.
 if(p.variant&&p.variant!=='city'){
  const idx=Object.keys(palette).indexOf(p.variant),node=list[(idx*7+3)%list.length];
  if(node){const pt=proj(node.x,node.height+.4,node.z),rr=8+Math.sin(t*2)*3;ctx.save();ctx.shadowColor=accent;ctx.shadowBlur=12;ctx.strokeStyle=accent;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(pt[0],pt[1],rr*1.6,rr*.6,0,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(pt[0],pt[1]-rr);ctx.lineTo(pt[0],pt[1]-rr-21);ctx.stroke();ctx.restore()}
 }
 // Decorative overlays distinguish tools without suggesting actual measurements.
 if(p.variant==='scanner'||p.variant==='anomaly'){
   const level=.6+(Math.sin(t*1.2)+1)*2.8;
   const corners=[proj(-6,level,-6),proj(6,level,-6),proj(6,level,6),proj(-6,level,6)];
   path(ctx,corners,p.variant==='anomaly'?'#ffb97c12':'#60cfff12',accent,.8);
 }else if(p.variant==='forecast'||p.variant==='analytics'){
   const points=Array.from({length:9},(_,i)=>proj(-6+i*1.5,4.5+i*.2+Math.sin(i*.9+t*.3)*.75,-5.2));
   glowLine(ctx,points,accent,1.45);for(const point of points){ctx.fillStyle=accent;ctx.beginPath();ctx.arc(point[0],point[1],1.6,0,7);ctx.fill()}
 }else if(p.variant==='savings'||p.variant==='recommendations'){
   for(const node of list.filter(b=>b.i%7===0)){let pt=proj(node.x,node.height+.15,node.z),r=4+Math.sin(t*1.4+node.i)*2;ctx.strokeStyle=accent;ctx.lineWidth=.85;ctx.beginPath();ctx.ellipse(pt[0],pt[1],r*1.6,r*.66,0,0,7);ctx.stroke()}
 }
 // energy conduits between rooftops
 const nodes=list.filter(b=>b.height>5.2).slice(0,6);
 for(let i=1;i<nodes.length;i++){let a=nodes[i-1],b=nodes[i],points=[];for(let j=0;j<=20;j++){let u=j/20;points.push(proj(a.x+(b.x-a.x)*u,a.height+(b.height-a.height)*u+Math.sin(u*Math.PI)*.65,a.z+(b.z-a.z)*u))}glowLine(ctx,points,'#54fbd975',.8);let n=Math.floor((t*.8+i)%1*20);ctx.fillStyle='#bbfff4';ctx.beginPath();ctx.arc(points[n][0],points[n][1],1.6,0,7);ctx.fill()}
}
// Simplified continent silhouettes; projection uses 3D spherical coordinates.
// Decorative geography, not a geographic or emissions data map.
const land=[
[[-168,66],[-150,60],[-135,56],[-125,49],[-125,32],[-110,24],[-98,18],[-83,25],[-80,31],[-67,45],[-57,52],[-63,62],[-86,72],[-112,75],[-142,71]],
[[-82,12],[-70,10],[-62,5],[-50,-2],[-35,-7],[-42,-24],[-55,-36],[-70,-55],[-75,-35],[-82,-5]],
[[-52,59],[-41,63],[-20,78],[-43,83],[-62,78],[-73,66]],
[[-11,36],[-9,48],[3,58],[16,65],[34,70],[46,58],[60,57],[80,72],[105,77],[145,70],[179,65],[160,48],[143,43],[134,32],[119,23],[108,10],[103,2],[92,18],[80,8],[69,25],[55,28],[43,15],[38,32],[23,36],[12,43],[1,39]],
[[-17,36],[12,37],[33,30],[50,12],[42,-12],[30,-34],[17,-36],[8,-22],[-7,0],[-16,15]],
[[112,-11],[131,-12],[154,-27],[148,-42],[124,-35],[113,-25]],
[[48,-13],[50,-25],[44,-25],[43,-16]],[[129,32],[144,46],[145,38],[137,32]]
];
function inside(x,y,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))v=!v}return v}
const landPoints=[];for(let lat=-58;lat<=83;lat+=3.5)for(let lon=-179;lon<=179;lon+=3.5)if(land.some(poly=>inside(lon,lat,poly)))landPoints.push([lat,lon]);
function drawEarth(ctx,w,h,t,p){
 let cx=w*.51,cy=h*.5,r=Math.min(w,h)*.39,angle=t*.09+1.05;
 const g=ctx.createRadialGradient(cx-r*.3,cy-r*.25,r*.1,cx,cy,r);g.addColorStop(0,'#1d5c55');g.addColorStop(.7,'#12323d');g.addColorStop(1,'#06191d');
 ctx.save();ctx.shadowColor='#26d3a4';ctx.shadowBlur=30;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.restore();
 const proj=(a,b)=>projectGlobe(a,b,angle,r,cx,cy);
 function line(arr){let pts=[];for(let pt of arr){if(pt[2]>0)pts.push(pt);else if(pts.length){path(ctx,pts,null,'#76bbbe38',.65);pts=[]}}if(pts.length)path(ctx,pts,null,'#76bbbe38',.65)}
 for(let lat=-60;lat<=60;lat+=30)line(Array.from({length:121},(_,i)=>proj(lat,i*3-180)));
 for(let lon=-180;lon<180;lon+=30)line(Array.from({length:61},(_,i)=>proj(i*3-90,lon)));
 for(let i=0;i<landPoints.length;i+=p.detail===1?2:1){let point=proj(...landPoints[i]);if(point[2]<=0)continue;ctx.fillStyle='rgba(89,242,180,'+(.25+point[2]*.7)+')';ctx.beginPath();ctx.arc(point[0],point[1],Math.max(.7,r*.018*Math.sqrt(point[2])),0,7);ctx.fill()}
 const hubs=[[28,77],[51,0],[37,-122],[35,139],[-33,151],[-23,-46],[1,104]];for(let [lat,lon] of hubs){let pt=proj(lat,lon);if(pt[2]<=0)continue;let rr=2.4+Math.sin(t*2+lat)*1.1;ctx.save();ctx.shadowColor='#6cffc3';ctx.shadowBlur=12;ctx.fillStyle='#aaffdc';ctx.beginPath();ctx.arc(pt[0],pt[1],rr,0,7);ctx.fill();ctx.restore()}
 ctx.strokeStyle='#63eac785';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<2;i++){ctx.save();ctx.translate(cx,cy);ctx.rotate(-.25+i*.19);ctx.beginPath();ctx.ellipse(0,0,r*1.23,r*.42,0,0,Math.PI*2);ctx.strokeStyle='#31c6a953';ctx.lineWidth=1;ctx.stroke();ctx.restore()}
}
function drawWaves(ctx,w,h,t,p){
 for(let i=0;i<5*p.detail;i++){let pts=[];for(let x=0;x<=w+12;x+=12){let y=h*.65+i*13+Math.sin(x*.006+t*.22+i*.32)*58+Math.sin(x*.012-t*.19+i*.48)*23;pts.push([x,y])}path(ctx,pts,null,i%3===0?'#23a5a32c':'#39e7b825',1)}
 for(let i=0;i<22*p.detail;i++){let x=(random(i)*w+t*(3+random(i+1)*5))%w,y=random(i+233)*h;ctx.fillStyle='#a2ffe442';ctx.beginPath();ctx.arc(x,y,1.15,0,7);ctx.fill()}
}
function drawNetwork(ctx,w,h,t,p){const nodes=Array.from({length:25},(_,i)=>projectGlobe(-70+random(i)*140,random(i+22)*360,t*.12,Math.min(w,h)*.38,w*.5,h*.5));for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){let a=nodes[i],b=nodes[j];if(Math.hypot(a[0]-b[0],a[1]-b[1])<Math.min(w,h)*.35){path(ctx,[a,b],null,'#8b5cf650',.8);let u=(t*.4+i*.13+j*.08)%1;ctx.fillStyle='#5aeaff';ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,1.4,0,7);ctx.fill()}}for(let n of nodes){ctx.fillStyle=n[2]>0?'#b99aff':'#426b9e';ctx.beginPath();ctx.arc(n[0],n[1],2.5,0,7);ctx.fill()}}
function drawDistrict(ctx,w,h,t,p,solar){const scale=Math.min(w/17,h/11),proj=(x,y,z)=>projectCity(x,y,z,.54,scale,w*.5,h*.72);
 const box=(x,z,ww,dd,hh,base=0,col='#386373')=>{let a=x-ww/2,b=x+ww/2,c=z-dd/2,d=z+dd/2;path(ctx,[proj(a,base,c),proj(b,base,c),proj(b,base,d),proj(a,base,d)],null,'#4a8b9455',.6);path(ctx,[proj(a,base,d),proj(b,base,d),proj(b,base+hh,d),proj(a,base+hh,d)],col,'#74bade77',.7);path(ctx,[proj(b,base,c),proj(b,base,d),proj(b,base+hh,d),proj(b,base+hh,c)],'#142f4b','#5695af',.7);path(ctx,[proj(a,base+hh,c),proj(b,base+hh,c),proj(b,base+hh,d),proj(a,base+hh,d)],'#527991','#63cbec',.7)};
 path(ctx,[proj(-7,0,-5),proj(7,0,-5),proj(7,0,5),proj(-7,0,5)],'#0b2944','#2c776e',1);
 for(let i=-7;i<=7;i++)path(ctx,[proj(i,0,-5),proj(i,0,5)],null,'#2f7f8b42',.5);
 if(solar){for(let z=-1;z<=1;z++)for(let x=-2;x<=2;x++){box(x*2.3,z*2.5,2,1.35,.10,.65,'#1d4d83');for(let j=-1;j<=1;j++)path(ctx,[proj(x*2.3+j*.48,.77,z*2.5-.67),proj(x*2.3+j*.48,.77,z*2.5+.67)],null,'#51bdfb',.75)}for(let i=0;i<3;i++){let x=-5+i*5,z=-4,hub=proj(x,4.8,z);glowLine(ctx,[proj(x,0,z),hub],'#b2deed',1.3);for(let k=0;k<3;k++){let a=t*.8+i+k*2.094;glowLine(ctx,[hub,[hub[0]+scale*1.2*Math.sin(a),hub[1]+scale*1.2*Math.cos(a)]],'#a8d9ed',1.5)}}}
 else{box(-4.8,-2.8,2.3,1.8,4.5,0,'#72939d');box(4,-2.5,2.5,2.1,2.5,0,'#527991');box(.1,-3.5,3.6,.22,2,2,'#173e62');box(0,1.5,3.5,2,.9,0,'#386373');let pp=proj(4,1.25,-1.39);ctx.fillStyle='#101f34';ctx.beginPath();ctx.ellipse(pp[0],pp[1],scale*.7,scale*.65,-.4,0,7);ctx.fill();let y=1.3+(Math.sin(t)+1)*1.6;path(ctx,[proj(-6,y,-4),proj(6,y,-4),proj(6,y,4),proj(-6,y,4)],'#00d9ff16','#00d9ff',1)}
}
const draws={city:drawCity,earth:drawEarth,waves:drawWaves,network:drawNetwork,scanner:(c,w,h,t,p)=>drawDistrict(c,w,h,t,p,false),solar:(c,w,h,t,p)=>drawDistrict(c,w,h,t,p,true)};
export default function LiveGraphics({kind='city',quality='auto',motion=true,className='',variant='city'}) {
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
  const m=window.matchMedia('(prefers-reduced-motion: reduce)');
  let config=profile(quality,{mobile:innerWidth<760,cores:navigator.hardwareConcurrency||4,reduced:!motion||m.matches});
  let w=0,h=0,raf=0,visible=true,last=0,time=0,dirty=true;
  function size(){let rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;let d=Math.min(devicePixelRatio||1,config.dpr);canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));ctx.setTransform(d,0,0,d,0,0);dirty=true;render(0)}
  function render(delta){if(!w||!h)return;time+=delta;ctx.clearRect(0,0,w,h);draws[kind]?.(ctx,w,h,time,{...config,detail:Math.max(1,config.detail),variant});dirty=false}
  function step(now){raf=requestAnimationFrame(step);if(!visible||document.hidden||!config.fps){last=now;return}if(!last)last=now;if(now-last>=1000/config.fps||dirty){render(Math.min(.08,(now-last)/1000));last=now}}
  const ro=new ResizeObserver(size);ro.observe(canvas);const io=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;last=0},{threshold:0});io.observe(canvas);
  const change=()=>{config=profile(quality,{mobile:innerWidth<760,cores:navigator.hardwareConcurrency||4,reduced:!motion||m.matches});size()};
  m.addEventListener?.('change',change);size();raf=requestAnimationFrame(step);
  return()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();m.removeEventListener?.('change',change)};
 },[kind,quality,motion,variant]);
 return <canvas aria-hidden="true" className={'live-canvas '+className} ref={ref}/>;
}
