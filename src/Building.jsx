import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {rooms} from './engine.js';
import Fallback from './Fallback.jsx';
export default function Building({selected,onSelect,current,alerts,explode,rotate,reset,motion,floor}){
 const host=useRef(null),state=useRef({}),[failed,setFailed]=useState(false);
 state.current={...state.current,selected,onSelect,current,alerts,explode,rotate,motion,floor};
 useEffect(()=>{
 const el=host.current;let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setFailed(true);return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;el.appendChild(renderer.domElement);
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(13,11,16);
 const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,3.5,0);controls.enableDamping=true;controls.minDistance=8;controls.maxDistance=30;controls.maxPolarAngle=Math.PI*.48;
 scene.add(new THREE.AmbientLight(0xb6e7df,1.9));let light=new THREE.DirectionalLight(0xd1fff1,3);light.position.set(6,13,8);scene.add(light);
 let rim=new THREE.PointLight(0x00ffaa,55,30);rim.position.set(-7,6,-3);scene.add(rim);
 const mats={slab:new THREE.MeshStandardMaterial({color:0x254c49,roughness:.42,metalness:.5}),wall:new THREE.MeshStandardMaterial({color:0x244447,roughness:.45}),glass:new THREE.MeshStandardMaterial({color:0x55c8bc,transparent:true,opacity:.22,roughness:.1,metalness:.4}),furniture:new THREE.MeshStandardMaterial({color:0x729195}),screen:new THREE.MeshStandardMaterial({color:0x143f48,emissive:0x16c8df,emissiveIntensity:.55}),dark:new THREE.MeshStandardMaterial({color:0x0a191c}),solar:new THREE.MeshStandardMaterial({color:0x164779,metalness:.65,roughness:.3})};
 function box(parent,w,h,d,x,y,z,mat){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);parent.add(o);return o}
 const base=box(scene,12,.3,7,0,-.22,0,mats.slab);base.receiveShadow=true;
 const grid=new THREE.GridHelper(38,38,0x1a776a,0x163b37);grid.position.y=-.4;scene.add(grid);
 const floors=[],hits=[],roomMeshes=[],flows=[];
 for(let f=0;f<3;f++){
 let g=new THREE.Group();scene.add(g);floors.push(g);g.position.y=f*2.15;
 box(g,10.5,.24,5.7,0,0,0,mats.slab);
 box(g,10.5,.12,.15,0,.15,2.82,mats.glass);
 for(let i=0;i<3;i++){
 const room=rooms[f*3+i];let x=(i-1)*3.45;
 let mat=new THREE.MeshStandardMaterial({color:0x176d58,emissive:0x00a878,emissiveIntensity:.3,metalness:.35,roughness:.5});
 let tile=box(g,3.27,.11,5.35,x,.18,0,mat);tile.userData.id=room.id;hits.push(tile);roomMeshes.push(tile);
 box(g,3.3,1.8,.1,x,1.03,-2.7,mats.wall);
 box(g,.1,1.8,5.4,x-1.68,1.03,0,mats.glass);
 for(let j=0;j<3;j++) {box(g,.85,.95,.07,x-.98+j*.98,1.18,-2.63,mats.glass);box(g,.08,1.8,.08,x-.98+j*.98,1.05,-2.52,mats.slab)}
 let lab=room.id==='lab'||room.id==='research'||room.id==='admin';
 for(let j=0;j< (room.id==='library'?3:2);j++){
 for(let k=0;k<2;k++){
 let xx=x-.85+k*1.7,zz=-1.5+j*1.5;
 let desk=box(g,1.18,.13,.65,xx,.8,zz,mats.furniture);desk.userData.id=room.id;hits.push(desk);
 box(g,.08,.62,.55,xx-.47,.44,zz,mats.dark);box(g,.08,.62,.55,xx+.47,.44,zz,mats.dark);
 box(g,.48,.12,.48,xx,.38,zz+.64,mats.dark);
 if(lab){box(g,.65,.41,.09,xx,1.1,zz-.12,mats.screen);box(g,.13,.18,.12,xx,.86,zz-.12,mats.dark)}
 }
 }
 box(g,.75,.35,.28,x+1.12,1.61,-2.47,mats.furniture);
 let line=new THREE.Mesh(new THREE.BoxGeometry(3.1,.035,.045),new THREE.MeshBasicMaterial({color:0x00f3ae}));line.position.set(x,.26,2.68);g.add(line);flows.push(line);
 }
 for(let x of [-5.1,5.1])for(let z of [-2.65,2.65])box(g,.16,1.95,.16,x,1.02,z,mats.slab);
 }
 const roof=new THREE.Group();scene.add(roof);floors.push(roof);roof.position.y=6.45;
 box(roof,10.7,.24,5.9,0,0,0,mats.slab);
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){let panel=box(roof,1.49,.09,1.08,-3.6+i*1.75,.45,-1.2+j*1.35,mats.solar);panel.rotation.x=-.18;for(let k=0;k<3;k++)box(roof,.025,.03,1.04,-4.1+i*1.75+k*.5,.51,-1.2+j*1.35,mats.furniture)}
 box(roof,1.65,.68,1.6,3.9,.45,1.35,mats.furniture);
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let start;
 const down=e=>{start=[e.clientX,e.clientY]};const up=e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;const b=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(hits).find(h=>h.object.parent.visible);if(hit)state.current.onSelect(hit.object.userData.id)};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointerup',up);
 const resize=()=>{let w=el.clientWidth,h=el.clientHeight;if(w&&h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}};let ro=new ResizeObserver(resize);ro.observe(el);resize();let raf,last=0,visible=true;const io=new IntersectionObserver(es=>{visible=es[0]?.isIntersecting??true;last=0});io.observe(el);
 function loop(t){raf=requestAnimationFrame(loop);if(document.hidden||!visible||t-last<33)return;last=t;const s=state.current;controls.autoRotate=s.rotate&&s.motion;controls.autoRotateSpeed=.65;controls.update();
 floors.forEach((g,i)=>{let dest=s.floor==='all'?i*(s.explode?3:2.15):i===Number(s.floor)?2: i*2.15;g.position.y+=(dest-g.position.y)*.12;g.visible=s.floor==='all'||i===Number(s.floor)});
 roomMeshes.forEach(m=>{let id=m.userData.id,alert=s.alerts.some(a=>a.room===id),r=s.current.find(x=>x.room===id);let color=alert?0xff485d:id===s.selected?0x20ddff:r?.kw>8?0xe5a63b:0x0eb98b;m.material.emissive.setHex(color);m.material.color.setHex(color);m.material.emissiveIntensity=alert?.9:.3});
 flows.forEach((o,i)=>o.material.color.setHex(s.motion&&Math.sin(t*.003+i)>.3?0x83ffe1:0x138e72));renderer.render(scene,camera)}
 raf=requestAnimationFrame(loop);
 state.current.resetCamera=()=>{camera.position.set(13,11,16);controls.target.set(0,3.5,0);controls.update()};
 return()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();controls.dispose();renderer.dispose();scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()});renderer.domElement.remove()};
 },[]);
 useEffect(()=>{state.current.resetCamera?.()},[reset]);
 return <div className="scene" ref={host}>{failed&&<Fallback {...{selected,onSelect,current,alerts,explode,rotate,reset,motion,floor}}/>}</div>
}
