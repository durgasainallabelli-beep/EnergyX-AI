export const qualities=['auto','high','balanced','low','off'];
export const validQuality=q=>qualities.includes(q)?q:'auto';
export function profile(quality,{mobile=false,cores=8,reduced=false}={}){
 let q=validQuality(quality);
 if(reduced||q==='off')return {quality:'off',fps:0,dpr:1,detail:0};
 if(q==='auto')q=mobile||cores<=4?'low':'balanced';
 return {quality:q,fps:q==='high'?45:q==='balanced'?30:18,dpr:q==='high'?1.75:q==='balanced'?1.25:1,detail:q==='high'?3:q==='balanced'?2:1};
}
export function projectCity(x,y,z,angle,scale,cx,cy){
 const c=Math.cos(angle),s=Math.sin(angle);
 return [cx+(x*c-z*s)*scale,cy+(x*s+z*c)*scale*.46-y*scale,(x*s+z*c)*.91+y*.18];
}
export function projectGlobe(lat,lon,angle,r,cx,cy){
 const a=lat*Math.PI/180,b=lon*Math.PI/180+angle,tilt=.18;
 const x=Math.cos(a)*Math.sin(b),y=Math.sin(a),z=Math.cos(a)*Math.cos(b);
 const yy=y*Math.cos(tilt)-z*Math.sin(tilt),zz=y*Math.sin(tilt)+z*Math.cos(tilt);
 return [cx+r*x,cy-r*yy,zz];
}
