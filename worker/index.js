import {assets} from './assets.js';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff'}});
const validNumber=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const defaultSettings={tariff:8,budget:1500,emission:.7};
const propertyKey=v=>v==='default'||(typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v));
const validProperty=x=>x&&typeof x.name==='string'&&x.name.trim().length>=1&&x.name.trim().length<=60&&['Home','Apartment','Office','Building','Other'].includes(x.kind)&&validateSettings(x);
async function readWorkspace(db,id){
 const [profile,list,props]=await Promise.all([db.prepare('SELECT tariff,budget,emission FROM profiles WHERE user_id=?').bind(id).first(),db.prepare('SELECT id,name,watts,hours,qty,day,source,created_at,property_id FROM device_entries WHERE user_id=? ORDER BY day DESC,created_at DESC LIMIT 500').bind(id).all(),db.prepare('SELECT id,name,kind,tariff,budget,emission FROM properties WHERE user_id=? ORDER BY name').bind(id).all()]);
 const settings=profile||defaultSettings;return {settings,entries:list.results||[],properties:[{id:'default',name:'My home',kind:'Home',...settings},...(props.results||[])]};
}
export function validateEntry(x){
 return x&&typeof x.name==='string'&&x.name.trim().length>=1&&x.name.trim().length<=80&&validNumber(x.watts,.01,100000)&&validNumber(x.hours,.01,24)&&Number.isInteger(x.qty)&&validNumber(x.qty,1,100)&&typeof x.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.day)&&!isNaN(Date.parse(x.day))&&new Date(x.day).toISOString().slice(0,10)===x.day&&['label','manual','estimate','meter'].includes(x.source);
}
export function validateSettings(x){return x&&validNumber(x.tariff,0,100)&&validNumber(x.budget,0,10000000)&&validNumber(x.emission,0,5)}
export async function handle(request,env){
 const url=new URL(request.url),p=url.pathname;
 if(!p.startsWith('/api/')){
  const asset=assets[p==='/'?'/index.html':p];if(!asset)return new Response('Not found',{status:404});
  const binary=Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0));
  return new Response(binary,{headers:{'content-type':asset[0],'cache-control':p.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin',...(p==='/sw.js'?{'service-worker-allowed':'/'}:{})}});
 }
 const id=request.headers.get('oai-authenticated-user-id');
 if(p==='/api/session'&&request.method==='GET')return json({user:id?{email:request.headers.get('oai-authenticated-user-email')||'Signed in'}:null});
 if(!id)return json({error:'Sign in to use your personal workspace.'},401);
 if(!env.DB)return json({error:'Database not connected.'},503);
 if(!['GET','POST','DELETE','PUT'].includes(request.method))return json({error:'Method not allowed'},405);
 if(request.method!=='GET'&&request.headers.get('origin')!==url.origin)return json({error:'Invalid request origin.'},403);
 try{
 if(p==='/api/workspace'&&request.method==='GET'){
  return json(await readWorkspace(env.DB,id));
 }
 if(p==='/api/entries'&&request.method==='POST'){
  if(Number(request.headers.get('content-length')||0)>4096)return json({error:'Request too large'},413);
  let raw=await request.text();if(raw.length>4096)return json({error:'Request too large'},413);const x=JSON.parse(raw);
  if(!validateEntry(x))return json({error:'Check device name, watts, hours, quantity and date.'},400);
  const property=x.property_id??'default';if(!propertyKey(property))return json({error:'Invalid property'},400);
  const entry={property_id:property,id:crypto.randomUUID(),name:x.name.trim(),watts:x.watts,hours:x.hours,qty:x.qty,day:x.day,source:x.source,created_at:Date.now()};
  const insert=await env.DB.prepare("INSERT INTO device_entries(id,user_id,name,watts,hours,qty,day,source,created_at,property_id) SELECT ?,?,?,?,?,?,?,?,?,? WHERE (?='default' OR EXISTS(SELECT 1 FROM properties WHERE id=? AND user_id=?)) AND (SELECT COUNT(*) FROM device_entries WHERE user_id=?) < 500").bind(entry.id,id,entry.name,entry.watts,entry.hours,entry.qty,entry.day,entry.source,entry.created_at,property,property,property,id,id).run();
  if(insert.meta?.changes!==1)return json({error:'Property unavailable or 500-entry account limit reached. Export and remove older entries.'},409);
  return json({entry},201);
 }
 if(p.startsWith('/api/entries/')&&request.method==='DELETE'){
  const key=p.slice('/api/entries/'.length);
  if(!/^[a-f0-9-]{36}$/.test(key))return json({error:'Invalid entry'},400);
  const result=await env.DB.prepare('DELETE FROM device_entries WHERE id=? AND user_id=?').bind(key,id).run();
  return result.meta?.changes===1?json({ok:true}):json({error:'Entry not found'},404);
 }
 if(p==='/api/settings'&&request.method==='PUT'){
  let raw=await request.text();if(raw.length>4096)return json({error:'Request too large'},413);const x=JSON.parse(raw);
  if(!validateSettings(x))return json({error:'Check tariff, budget and emission factor.'},400);
  const property=x.property_id??'default';if(!propertyKey(property))return json({error:'Invalid property'},400);
  if(property!=='default'){
   const result=await env.DB.prepare('UPDATE properties SET tariff=?,budget=?,emission=? WHERE id=? AND user_id=?').bind(x.tariff,x.budget,x.emission,property,id).run();
   if(result.meta?.changes!==1)return json({error:'Property not found'},404);
   return json({settings:{tariff:x.tariff,budget:x.budget,emission:x.emission}});
  }
  await env.DB.prepare('INSERT INTO profiles(user_id,tariff,budget,emission) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET tariff=excluded.tariff,budget=excluded.budget,emission=excluded.emission').bind(id,x.tariff,x.budget,x.emission).run();
  return json({settings:{tariff:x.tariff,budget:x.budget,emission:x.emission}});
 }
 if(p==='/api/properties'&&request.method==='POST'){
  const raw=await request.text();if(raw.length>4096)return json({error:'Request too large'},413);const x=JSON.parse(raw);
  if(!validProperty(x))return json({error:'Enter a valid property name, type, tariff and budget.'},400);
  const property={id:crypto.randomUUID(),name:x.name.trim(),kind:x.kind,tariff:x.tariff,budget:x.budget,emission:x.emission};
  const result=await env.DB.prepare('INSERT INTO properties(id,user_id,name,kind,tariff,budget,emission) SELECT ?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM properties WHERE user_id=?) < 19').bind(property.id,id,property.name,property.kind,property.tariff,property.budget,property.emission,id).run();
  return result.meta?.changes===1?json({property},201):json({error:'20-property account limit reached'},409);
 }
 if(p.startsWith('/api/properties/')&&['PUT','DELETE'].includes(request.method)){
  const key=p.slice('/api/properties/'.length);if(!propertyKey(key)||key==='default')return json({error:'Default property cannot be removed or renamed.'},400);
  if(request.method==='DELETE'){
   const result=await env.DB.prepare('DELETE FROM properties WHERE id=? AND user_id=? AND NOT EXISTS(SELECT 1 FROM device_entries WHERE property_id=? AND user_id=?)').bind(key,id,key,id).run();
   return result.meta?.changes===1?json({ok:true}):json({error:'Property not found or still contains logs. Export and remove its logs first.'},409);
  }
  const raw=await request.text();if(raw.length>4096)return json({error:'Request too large'},413);const x=JSON.parse(raw);if(!validProperty(x))return json({error:'Invalid property details'},400);
  const property={id:key,name:x.name.trim(),kind:x.kind,tariff:x.tariff,budget:x.budget,emission:x.emission};
  const result=await env.DB.prepare('UPDATE properties SET name=?,kind=?,tariff=?,budget=?,emission=? WHERE id=? AND user_id=?').bind(property.name,property.kind,property.tariff,property.budget,property.emission,key,id).run();
  return result.meta?.changes===1?json({property}):json({error:'Property not found'},404);
 }
 if(p==='/api/account/export'&&request.method==='GET')return json({format:'EnergiX account export v1',exported_at:new Date().toISOString(),...await readWorkspace(env.DB,id)});
 if(p==='/api/account/data'&&request.method==='DELETE'){
  const raw=await request.text();if(raw.length>1024)return json({error:'Request too large'},413);if(JSON.parse(raw)?.confirmation!=='DELETE MY DATA')return json({error:'Explicit confirmation required'},400);
  await env.DB.batch(['DELETE FROM device_entries WHERE user_id=?','DELETE FROM properties WHERE user_id=?','DELETE FROM profiles WHERE user_id=?'].map(sql=>env.DB.prepare(sql).bind(id)));
  return json({ok:true});
 }
 return json({error:'Not found'},404);
 }catch(e){if(e instanceof SyntaxError)return json({error:'Invalid JSON'},400);console.error('Workspace query failed',e.message);return json({error:'Unable to access your workspace. Please try again.'},500)}
}
export default {fetch:handle};
