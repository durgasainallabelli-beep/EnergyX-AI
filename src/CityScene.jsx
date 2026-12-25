import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import LiveGraphics from './LiveGraphics.jsx';
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// An original procedural city. No downloads or external assets.
export default function CityScene({motion=true,mode='city'}){
 const host=useRef(null),[fallback,setFallback]=useState(false);
 useEffect(()=>{
  const el=host.current;if(!el)return;let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{setFallback(true);return}
  renderer.setClearColor(0x071713,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.setAttribute('aria-hidden','true');el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1,.1,150);
  const ambient=new THREE.HemisphereLight(0xc9fff1,0x123843,2.0);scene.add(ambient);
  const light=new THREE.DirectionalLight(0x94ffe4,3);light.position.set(-13,25,11);scene.add(light);
  const blue=new THREE.DirectionalLight(0x428cc8,1.5);blue.position.set(14,5,-15);scene.add(blue);
  const group=new THREE.Group();scene.add(group);
  const body=new THREE.MeshStandardMaterial({color:0x2b5960,metalness:.6,roughness:.37});
  const baseMat=new THREE.MeshStandardMaterial({color:0x153b39,metalness:.45,roughness:.7});
  const edgeMat=new THREE.LineBasicMaterial({color:0x53d8b5,transparent:true,opacity:.42});
  const glow=new THREE.MeshBasicMaterial({color:0x83ffd6});
  const cyan=new THREE.MeshBasicMaterial({color:0x63caff});
  const box=new THREE.BoxGeometry(1,1,1),dummy=new THREE.Object3D(),windowPos=[],towers=[],paths=[];
  const add=(w,h,d,x,y,z,mat)=>{const mesh=new THREE.Mesh(box,mat);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);group.add(mesh);return mesh};
  add(21,.26,21,0,-.2,0,baseMat);
  const grid=new THREE.GridHelper(36,36,0x29ac89,0x20554d);grid.material.transparent=true;grid.material.opacity=.48;grid.position.y=-.07;group.add(grid);
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
   const i=(x+3)*7+z+3,xx=x*2.8,zz=z*2.8,h=2+rand(i+2)*4+(Math.abs(x)+Math.abs(z)<3?2.5:0),w=1.25+rand(i+10)*.73,d=1.25+rand(i+40)*.73;
   const tower=add(w,h,d,xx,h/2,zz,body);towers.push({x:xx,z:zz,h,mesh:tower});
   const edge=new THREE.LineSegments(new THREE.EdgesGeometry(box),edgeMat);edge.position.copy(tower.position);edge.scale.copy(tower.scale);group.add(edge);
   add(w+.035,.07,d+.035,xx,h,zz,i%4===0?glow:baseMat);
   if(i%6===0){add(w*.7,.09,d*.7,xx,h+.09,zz,new THREE.MeshStandardMaterial({color:0x225c8c,metalness:.6,roughness:.2}));add(.035,.64,.035,xx,h+.32,zz,cyan)}
   for(let y=.35;y<h-.2;y+=.43)for(let k=-1;k<=1;k++){
    if(rand(i*100+y*37+k)>.24)for(let face of [-1,1]){
     windowPos.push([xx+k*w*.26,y,zz+face*(d/2+.014),w*.175,.16,.025,i%5===0]);
     windowPos.push([xx+face*(w/2+.014),y,zz+k*d*.26,.025,.16,d*.175,i%4===0]);
    }
   }
  }
  const windows=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial({color:0xffffff}),windowPos.length);
  windowPos.forEach(([x,y,z,w,h,d,blue],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();windows.setMatrixAt(i,dummy.matrix);windows.setColorAt(i,new THREE.Color(blue?0x73bbef:0x39c69b).multiplyScalar(.5+rand(i)*.65))});group.add(windows);
  for(let i=-3;i<=3;i++){add(.035,.025,20,i*2.8+1.4,.01,0,glow);add(20,.025,.035,0,.01,i*2.8+1.4,cyan)}
  const tall=towers.filter(x=>x.h>6.1).slice(0,8);
  for(let i=1;i<tall.length;i++){const a=tall[i-1],b=tall[i];const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(a.x,a.h,a.z),new THREE.Vector3((a.x+b.x)/2,Math.max(a.h,b.h)+2,(a.z+b.z)/2),new THREE.Vector3(b.x,b.h,b.z));
   const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)),new THREE.LineBasicMaterial({color:0x68ffca,transparent:true,opacity:.65}));group.add(line);
   const dot=new THREE.Mesh(new THREE.SphereGeometry(.085,8,8),glow);group.add(dot);paths.push({curve,dot});
  }
  const rotors=[];
 for(let i=0;i<4;i++){const xx=-10+i*2.4,zz=-11;add(.10,3,.10,xx,1.5,zz,baseMat);let rotor=new THREE.Group();rotor.position.set(xx,3,zz+.15);group.add(rotor);for(let j=0;j<3;j++){let blade=new THREE.Mesh(box,glow);blade.scale.set(.085,1.02,.06);let a=j*Math.PI*2/3;blade.position.set(-Math.sin(a)*.52,Math.cos(a)*.52,0);blade.rotation.z=a;rotor.add(blade)}rotors.push(rotor)}
 const water=new THREE.Mesh(new THREE.PlaneGeometry(26,12),new THREE.MeshStandardMaterial({color:0x092b4e,metalness:.9,roughness:.19}));water.rotation.x=-Math.PI/2;water.position.set(0,-.09,16);scene.add(water);
 const cars=Array.from({length:18},(_,i)=>{const mesh=add(i%2?.15:.42,.055,i%2?.42:.15,0,.06,0,i%3?glow:cyan);return {mesh,i}});
  let scannerBeam=null;
  if(mode==='scanner'||mode==='savings'){
   group.visible=false;water.visible=false;
   const district=new THREE.Group();scene.add(district);
   const metal=new THREE.MeshStandardMaterial({color:0x8faabe,roughness:.36,metalness:.65});
   const navy=new THREE.MeshStandardMaterial({color:0x173450,roughness:.4,metalness:.5});
   const glass=new THREE.MeshStandardMaterial({color:0x15395a,metalness:.65,roughness:.15,emissive:0x001e3d,emissiveIntensity:.4});
   const B=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(box,m);o.scale.set(w,h,d);o.position.set(x,y,z);district.add(o);return o};
   B(16,.24,12,0,-.15,0,baseMat);
   if(mode==='scanner'){
    B(16,9,.18,0,4.5,-5.8,navy);B(.18,9,12,-7.9,4.5,0,navy);
    for(let i=0;i<6;i++)B(.035,.03,11,-6.7+i*2.4,.005,0,navy); // floor divisions
    B(2.6,5.5,2.1,-5,2.75,-3.8,metal);B(2.5,.05,2.15,-5,3.4,-3.75,navy);B(.10,1.45,.13,-4.2,2.5,-2.68,navy);
    B(4.3,2.55,.16,.2,4.9,-5.6,glass);B(4.4,.12,1.0,.2,2.9,-4.9,metal);
    B(2.6,2.7,2.15,4.6,1.35,-3.8,metal);const drum=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,.16,32),glass);drum.rotation.x=Math.PI/2;drum.position.set(4.6,1.34,-2.65);district.add(drum);B(.24,.10,.09,5.4,2.38,-2.67,cyan);
    B(3.5,1.35,2.0,.1,.72,1.7,navy);B(3.5,1.25,.4,.1,1.55,2.5,metal);B(3.1,.19,1.7,.1,1.46,1.56,metal);
    B(2.9,.85,.75,3.8,7.1,-5.25,metal);B(2.5,.14,.06,3.8,6.93,-4.84,cyan);
    scannerBeam=B(13,.035,9,0,2.5,-.6,new THREE.MeshBasicMaterial({color:0x00d9ff,transparent:true,opacity:.17}));
   }else{
    const solarMat=new THREE.MeshStandardMaterial({color:0x173c88,metalness:.7,roughness:.24,emissive:0x092356,emissiveIntensity:.4});
    for(let x=-2;x<=2;x++)for(let z=-1;z<=1;z++){let xx=x*2.7,zz=z*2.7;B(.13,.88,.13,xx,.44,zz,metal);const panel=B(2.1,.07,1.55,xx,.94,zz,solarMat);panel.rotation.x=-.27;for(let k=-1;k<=1;k++){const strip=B(.025,.079,1.53,xx+k*.53,.98,zz,cyan);strip.rotation.x=-.27}}
    for(let i=0;i<3;i++){const x=-5+i*5;B(.14,5,.14,x,2.5,-5.1,metal);const rotor=new THREE.Group();rotor.position.set(x,5,-4.9);district.add(rotor);for(let j=0;j<3;j++){let blade=new THREE.Mesh(box,metal);blade.scale.set(.15,1.9,.08);let a=j*Math.PI*2/3;blade.position.set(-Math.sin(a)*.95,Math.cos(a)*.95,0);blade.rotation.z=a;rotor.add(blade)}rotors.push(rotor)}
   }
  }
  let raf=0,visible=true,t=0,last=0,px=0,py=0;
  const pointer=e=>{const r=el.getBoundingClientRect();px=(e.clientX-r.x)/r.width-.5;py=(e.clientY-r.y)/r.height-.5};
  el.addEventListener('pointermove',pointer);const clear=()=>{px=0;py=0};el.addEventListener('pointerleave',clear);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function render(){const ratio=camera.aspect;const districtMode=mode==='scanner'||mode==='savings';const shift=mode==='scanner'?.27:mode==='savings'?.45:mode==='analytics'?.18:0;const a=.66+shift+Math.sin(t*.12)*.14+px*.15,dist=districtMode?24:ratio<1?40:31;camera.position.set(Math.sin(a)*dist,(districtMode?17:25)+py*2,Math.cos(a)*dist);camera.lookAt(0,2.4,0);paths.forEach(({curve,dot},i)=>dot.position.copy(curve.getPoint((t*.14+i*.23)%1)));cars.forEach(({mesh,i})=>{const along=(t*(1.5+rand(i))+i*3.7)%19-9.5,across=(i%7-3)*2.8+1.4;mesh.position.set(i%2?across:along,.07,i%2?along:across)});rotors.forEach((rotor,i)=>rotor.rotation.z=t*.8+i);if(scannerBeam)scannerBeam.position.y=1.2+(Math.sin(t*.95)+1)*2.6;renderer.render(scene,camera)}
  function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();render()}
  const ro=new ResizeObserver(size);ro.observe(el);const io=new IntersectionObserver(es=>{visible=es[0]?.isIntersecting??true;last=0});io.observe(el);
  function tick(now){raf=requestAnimationFrame(tick);if(document.hidden||!visible||!motion||reduced.matches){last=now;return}if(now-last>=(innerWidth<760?33:16)){t+=Math.min(.1,(now-last)/1000);last=now;render()}}
  size();raf=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();el.removeEventListener('pointermove',pointer);el.removeEventListener('pointerleave',clear);const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove()};
 },[motion,mode]);
 return fallback?<LiveGraphics kind={mode==='scanner'?'scanner':mode==='savings'?'solar':'city'} motion={motion} variant={mode}/>:<div className="city-webgl" ref={host} aria-hidden="true"/>;
}
