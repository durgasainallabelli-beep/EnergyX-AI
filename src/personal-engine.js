export function deviceEnergy(watts,hours,qty){return Number(watts)*Number(hours)*Number(qty)/1000}
export function batteryWh(mah,voltage){return Number(mah)/1000*Number(voltage)}
export function labelRating(text){
 const clean=String(text).replace(/(\d)[,，](?=\d{3}(?:\D|$))/g,'$1').replace(/(\d)[,，](?=\d)/g,'$1.').replace(/\s+/g,' ');
 const watts=[...clean.matchAll(/(?<![\d.\-])(\d+(?:\.\d+)?)\s*(kW|mW|W(?:ATTS?)?)(?![A-Za-z])/gi)].map(m=>Number(m[1])*(m[2].toLowerCase()==='kw'?1000:m[2].toLowerCase()==='mw'?.001:1)).filter(n=>n>0&&n<=100000);
 const capacity=clean.match(/(\d+(?:\.\d+)?)\s*mAh\b/i);
 const wh=clean.match(/(\d+(?:\.\d+)?)\s*(kWh|Wh)\b/i);
 const pairs=[...clean.matchAll(/(\d+(?:\.\d+)?)\s*V\s*([=~⎓×x·]\s*)?(\d+(?:\.\d+)?)\s*A\b/gi)].map(m=>({volts:Number(m[1]),amps:Number(m[3]),watts:Number(m[1])*Number(m[3]),apparent:!/[=⎓]/.test(m[2]||'')})).filter(p=>p.volts>0&&p.amps>0&&p.watts<=100000);
 return {watts:[...new Set(watts)],capacityMah:capacity?Number(capacity[1]):null,capacityWh:wh?Number(wh[1])*(wh[2].toLowerCase()==='kwh'?1000:1):null,pairs};
}
export function safeSpreadsheetCell(v){let s=String(v);if(typeof v==='string'&&/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
export const dateKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
export function summarize(entries,settings,day=dateKey()){
 const daily=entries.filter(e=>e.day===day),month=entries.filter(e=>e.day.startsWith(day.slice(0,7))&&e.day<=day),total=a=>a.reduce((s,e)=>s+deviceEnergy(e.watts,e.hours,e.qty),0);
 return {today:total(daily),month:total(month),todayCost:total(daily)*settings.tariff,monthCost:total(month)*settings.tariff,monthCarbon:total(month)*settings.emission,count:daily.length,monthEntries:month};
}
