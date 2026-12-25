import React,{useEffect,useRef} from 'react';
import {rooms} from './engine.js';
// Software-rendered orthographic 3D projection, for devices without WebGL.
export default function Fallback(props){
 const ref=useRef(null),latest=useRef(props),view=useRef({angle:.66,zoom:1,drag:null,faces:[]});latest.current=props;
 useEffect(()=>{view.current.angle=.66;view.current.zoom=1},[props.reset]);
 useEffect(()=>{let c=ref.current,ctx=c.getContext('2d'),v=view.current,raf,last=0,visible=true;const io=new IntersectionObserver(es=>{visible=es[0]?.isIntersecting??true;last=0});io.observe(c);
 function draw(t){raf=requestAnimationFrame(draw);if(document.hidden||!visible){last=0;return}if(last&&t-last<33)return;let s=latest.current;if(s.rotate&&s.motion&&last)v.angle+=(t-last)*.00022;last=t;if(v.angle>Math.PI*2)v.angle-=Math.PI*2;
 let w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 let scale=Math.min(w/15,h/(s.explode?13:10.8))*v.zoom,cos=Math.cos(v.angle),sin=Math.sin(v.angle),center=s.floor==='all'?(s.explode?4.4:3.3):.65;
 const project=([x,y,z])=>[w/2+(x*cos-z*sin)*scale,h/2+15+((x*sin+z*cos)*.46-y+center)*scale,(x*sin+z*cos)*.9+y*.15];
 let faces=[];
 function box(x,y,z,ww,hh,dd,colors,id){let pts=[[x,y,z],[x+ww,y,z],[x+ww,y,z+dd],[x,y,z+dd],[x,y+hh,z],[x+ww,y+hh,z],[x+ww,y+hh,z+dd],[x,y+hh,z+dd]].map(project);[[[0,1,5,4],colors[1]],[[1,2,6,5],colors[2]],[[2,3,7,6],colors[1]],[[3,0,4,7],colors[2]],[[4,5,6,7],colors[0]]].forEach(([ids,color])=>{let p=ids.map(i=>pts[i]);faces.push({p,color,id,depth:p.reduce((a,b)=>a+b[2],0)/4})})}
 let ground=[[-16,-.35,-16],[16,-.35,-16],[16,-.35,16],[-16,-.35,16]].map(project);
 ctx.strokeStyle='#28574d';ctx.lineWidth=.65;for(let i=-14;i<=14;i++){for(let j of [0,1]){let a=project(j?[i,-.35,-14]:[-14,-.35,i]),b=project(j?[i,-.35,14]:[14,-.35,i]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}
 const slab=['#396b60','#193e38','#1c5045'],furn=['#729c91','#35594f','#476f64'],screen=['#39dcdd','#135a65','#1a7180'],wall=['#486d69','#244843','#345a52'];
 box(-5.7,-.35,-3.1,11.4,.28,6.2,slab);
 for(let f=0;f<3;f++){if(s.floor!=='all'&&Number(s.floor)!==f)continue;let y=s.floor==='all'?f*(s.explode?3:2.05):0;
 box(-5.2,y,-2.7,10.4,.2,5.4,slab);
 for(let i=0;i<3;i++){let r=rooms[f*3+i],x=-5.05+i*3.42,alert=s.alerts.some(a=>a.room===r.id),sel=s.selected===r.id,high=(s.current.find(q=>q.room===r.id)?.kw||0)>8,col=alert?['#df4d5c','#832c3a','#a43844']:sel?['#43d8df','#176a78','#208d96']:high?['#9c793c','#59472b','#786135']:['#239d78','#135647','#187c62'];
 box(x,y+.21,-2.53,3.25,.10,5.06,col,r.id);
 box(x,y+.32,-2.62,3.25,1.35,.08,wall,r.id);
 for(let j=0;j<3;j++)box(x+.14+j*1.07,y+.83,-2.51,.85,.65,.035,['#6ba6a3','#3b716c','#3d8880'],r.id);
 for(let j=0;j<2;j++)for(let k=0;k<2;k++){let dx=x+.22+j*1.65,dz=-1.65+k*1.65;box(dx,y+.32,dz,.12,.55,.55,furn,r.id);box(dx+.93,y+.32,dz,.12,.55,.55,furn,r.id);box(dx,y+.87,dz,1.05,.12,.64,furn,r.id);box(dx+.28,y+.32,dz+.79,.45,.2,.45,wall,r.id);if(['lab','admin','research','staff'].includes(r.id))box(dx+.25,y+.99,dz+.05,.6,.35,.08,screen,r.id)}
 box(x,y+.31,2.45,3.25,.04,.08,alert?['#ff6371','#ff6371','#ff6371']:['#62ffd0','#18d1a1','#18d1a1'],r.id);
 }
 }
 if(s.floor==='all'){let y=3*(s.explode?3:2.05);box(-4.95,y,-2.65,9.9,.18,2.2,slab);for(let i=0;i<5;i++)box(-4.7+i*1.85,y+.2,-2.5,1.6,.15,1.55,['#3677a0','#173c56','#255a75']);box(3.9,y+.18,-.8,.85,.65,.8,furn)}
 faces.sort((a,b)=>a.depth-b.depth);v.faces=faces;for(let face of faces){ctx.beginPath();face.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=face.color;ctx.fill();ctx.strokeStyle='#071e1a88';ctx.lineWidth=.6;ctx.stroke()}
 ctx.font='11px system-ui';ctx.fillStyle='#9ebeb3';ctx.fillText('Software 3D renderer',14,h-48);
 }
 raf=requestAnimationFrame(draw);const wheel=e=>{e.preventDefault();v.zoom=Math.min(2,Math.max(.6,v.zoom*Math.exp(-e.deltaY*.001)))};c.addEventListener('wheel',wheel,{passive:false});return()=>{cancelAnimationFrame(raf);io.disconnect();c.removeEventListener('wheel',wheel)}},[]);
 const down=e=>{e.currentTarget.setPointerCapture(e.pointerId);view.current.drag={x:e.clientX,y:e.clientY,a:view.current.angle}};
 const move=e=>{let v=view.current;if(v.drag)v.angle=v.drag.a+(e.clientX-v.drag.x)*.012};
 const up=e=>{let v=view.current;if(v.drag&&Math.hypot(e.clientX-v.drag.x,e.clientY-v.drag.y)<8){let b=e.currentTarget.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,ctx=e.currentTarget.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,0,0);for(let f of [...v.faces].reverse()){if(!f.id)continue;ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(...p.slice(0,2)):ctx.moveTo(...p.slice(0,2)));ctx.closePath();if(ctx.isPointInPath(x,y)){latest.current.onSelect(f.id);break}}ctx.restore()}v.drag=null};
 return <canvas ref={ref} aria-label="Interactive software 3D campus model" style={{width:'100%',height:'100%',touchAction:'none',cursor:'grab'}} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>view.current.drag=null}/>;
}
