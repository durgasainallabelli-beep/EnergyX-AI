import React,{useEffect,useRef} from 'react';
const rand=n=>{let v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const path=[[.48,.496],[.60,.52],[.76,.56],[.82,.65],[.81,.70],[.71,.78],[.52,.93],[.44,1.04]];
const smooth=(points,u)=>{let j=Math.min(points.length-2,Math.floor(u*(points.length-1))),f=u*(points.length-1)-j,a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(points.length-1,j+2)];return b.map((v,i)=>.5*((2*v)+(-a[i]+c[i])*f+(2*a[i]-5*v+4*c[i]-d[i])*f*f+(-a[i]+3*v-3*c[i]+d[i])*f*f*f))};
export default function Cinematic({page,motion=true}){
 const ref=useRef(null),mode=useRef(page);mode.current=page;
 useEffect(()=>{const el=ref.current,ctx=el.getContext('2d');if(!ctx)return;let w=0,h=0,raf=0,last=0,time=0,d=1,frames=0,slow=0,interval=1000/(innerWidth<780?30:60);const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function size(){w=el.clientWidth;h=el.clientHeight;d=Math.min(devicePixelRatio||1,innerWidth<780?1:1.45);el.width=Math.max(1,w*d);el.height=Math.max(1,h*d);ctx.setTransform(d,0,0,d,0,0);draw()}
 function draw(){if(!w||!h)return;ctx.clearRect(0,0,w,h);let sw=Math.max(w,h*1.7778),sh=sw/1.7778,ox=(w-sw)/2,oy=(h-sh)/2;const P=(x,y)=>[ox+x*sw,oy+y*sh],t=time;
 function line(a,b,color,width,glow=0){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.restore()}
 // Traveling highlights along both lanes; layer follows the cinematic background's curved highway.
 for(let i=0;i<18;i++){const u=(t*.13+rand(i))%1,tail=Math.max(0,u-.025),a=smooth(path,u),b=smooth(path,tail),lane=i%2?.025:-.012;const pp=P(a[0]+lane*u,a[1]),qq=P(b[0]+lane*tail,b[1]);line(qq,pp,i%2?'#70efff':'#74ffd0',Math.max(1,u*3.8),9);ctx.fillStyle='#efffff';ctx.beginPath();ctx.arc(pp[0],pp[1],Math.max(.7,u*2),0,7);ctx.fill()}
 // Specular river shimmer. Tiny individual ripples move, not the image itself.
 for(let i=0;i<70;i++){const x=.13+rand(i+29)*.39,y=.51+rand(i+122)*.41,p=P(x,y),alpha=.04+.12*(.5+.5*Math.sin(t*2.1+i*3));line(p,[p[0]+4+rand(i)*12,p[1]],'rgba(120,205,255,'+alpha+')',.75)}
 // Moon bloom and drifting atmospheric haze.
 let [mx,my]=P(.534,.214),moon=ctx.createRadialGradient(mx,my,3,mx,my,45+Math.sin(t*.35)*6);moon.addColorStop(0,'#ddf4ff35');moon.addColorStop(1,'#bceaff00');ctx.fillStyle=moon;ctx.fillRect(mx-70,my-70,140,140);
 for(let i=0;i<3;i++){const [x,y]=P(.2+i*.19+Math.sin(t*.07+i)*.035,.13+i*.055);ctx.save();ctx.translate(x,y);ctx.scale(3.8,.55);let g=ctx.createRadialGradient(0,0,0,0,0,32);g.addColorStop(0,'#a6d7ff0e');g.addColorStop(1,'#a6d7ff00');ctx.fillStyle=g;ctx.fillRect(-32,-32,64,64);ctx.restore()}
 // Animated turbine accents at the horizon, aligned to the generated plate.
 for(const [i,x,y,r] of [[0,.281,.382,9],[1,.339,.354,14],[2,.422,.352,16],[3,.453,.365,9]]){const p=P(x,y);for(let k=0;k<3;k++){let a=t*.72+i+k*Math.PI*2/3;line(p,[p[0]+Math.cos(a)*r*sw/1600,p[1]+Math.sin(a)*r*sw/1600],'#d7f2ff99',1.15)}}
 // Scene-specific electric data overlays are illustrative only.
 if(mode.current==='Analytics'||mode.current==='AI Assistant'||mode.current==='Savings simulator'||mode.current==='Appliance scanner'){const points=Array.from({length:9},(_,i)=>P(.58+rand(i+81)*.35,.18+rand(i+19)*.29));for(let i=1;i<points.length;i++){line(points[i-1],points[i],mode.current==='AI Assistant'?'#8b5cf64d':'#00d9ff42',.9);let p=points[i],q=points[i-1],u=(t*.22+i*.13)%1;ctx.fillStyle=mode.current==='AI Assistant'?'#bda4ff':'#66ffe0';ctx.beginPath();ctx.arc(q[0]+(p[0]-q[0])*u,q[1]+(p[1]-q[1])*u,2,0,7);ctx.fill()}}
 }
 function step(now){raf=requestAnimationFrame(step);if(document.hidden||reduced.matches||!motion){last=now;return}const delta=now-last;if(delta>=interval-2){if(last&&delta>28)slow++;frames++;if(frames===90){if(slow>38){interval=1000/30;if(d>1){d=1;el.width=w;el.height=h;ctx.setTransform(1,0,0,1,0,0)}}frames=slow=0}time+=Math.min(.075,delta/1000);last=now;draw()}}
 let ro=new ResizeObserver(size);ro.observe(el);size();raf=requestAnimationFrame(step);return()=>{ro.disconnect();cancelAnimationFrame(raf)}
 },[motion]);
 return <div className={'cinematic-background view-'+page.toLowerCase().replaceAll(' ','-')} aria-hidden="true"><div className="city-plate"/><canvas ref={ref} className="cinematic-motion"/><div className="city-shade"/></div>
}
