export const rooms=[
 {id:'reception',name:'Reception',floor:0,weights:[1.8,.6,.8,.3]},
 {id:'admin',name:'Administration',floor:0,weights:[2.4,.8,1.8,.3]},
 {id:'electrical',name:'Electrical room',floor:0,weights:[.5,.3,.3,2.8]},
 {id:'classroom',name:'Classroom',floor:1,weights:[3.6,1.1,.3,.3]},
 {id:'lab',name:'Computer lab',floor:1,weights:[4.2,1.2,6.5,.5]},
 {id:'staff',name:'Staff room',floor:1,weights:[2.5,.7,1.4,.3]},
 {id:'library',name:'Library',floor:2,weights:[3.8,1.6,1.8,.4]},
 {id:'seminar',name:'Seminar hall',floor:2,weights:[4.5,1.8,.7,.8]},
 {id:'research',name:'Research lab',floor:2,weights:[3.1,.9,3.5,3.5]}
];
export const categories=['Cooling','Lighting','Computers','Equipment'];
export const sum=a=>a.reduce((x,y)=>x+y,0);
export const mean=a=>a.length?sum(a)/a.length:0;
export const round=n=>Math.round(n*100)/100;
export const baseTime=Date.UTC(2026,11,1);
function noise(n){let x=Math.sin(n*127.1+78.233)*43758.5453;return x-Math.floor(x)}
export function reading(hour,room,scenario='normal'){
 let d=Math.floor(hour/24),h=((hour%24)+24)%24,weekend=[5,6].includes((d+1)%7),occupied=h>=8&&h<18&&!weekend;
 let factor=occupied?0.75+0.2*Math.sin((h-8)*Math.PI/10):.12;
 let parts=room.weights.map((w,i)=>round(w*(factor+(i===3?.15:0))*(.88+.24*noise(hour*37+rooms.indexOf(room)*7+i))));
 if(scenario==='spike'&&room.id==='lab')parts[2]+=12;
 if(scenario==='idle'&&room.id==='classroom') {parts[0]+=5;occupied=false}
 return {hour,room:room.id,parts,occupied,kw:round(sum(parts)),temperature:round(24+5*Math.sin((h-6)*Math.PI/24))};
}
export function frame(hour,scenario='normal'){return rooms.map(r=>reading(hour,r,scenario))}
export function history(end=720,count=720){return Array.from({length:count},(_,i)=>frame(end-count+i))}
export function totals(frames,room='all'){return frames.map(f=>round(sum(f.filter(x=>room==='all'||x.room===room).map(x=>x.kw))))}
export function detect(current,past){return current.flatMap(r=>{
 const comparable=past.flat().filter(x=>x.room===r.room&&((x.hour%24)+24)%24===((r.hour%24)+24)%24&&[5,6].includes((Math.floor(x.hour/24)+1)%7)===[5,6].includes((Math.floor(r.hour/24)+1)%7)).map(x=>x.kw);
 if(comparable.length<3)return [];
 const expected=mean(comparable),sd=Math.sqrt(mean(comparable.map(x=>(x-expected)**2))),z=(r.kw-expected)/Math.max(sd,.25);
 const idle=!r.occupied&&r.parts[0]>2;
 if(z<3&&!idle)return [];
 return [{room:r.room,observed:r.kw,expected:round(expected),z:round(z),severity:z>6?'Critical':'High',cause:idle?'Cooling in an unoccupied room':'Unusual load above historical pattern',action:idle?'Review occupancy and switch off unused cooling.':'Inspect equipment and shut down unnecessary load.',excess:round(Math.max(0,r.kw-expected))}];
})}
export function daily(frames,room='all'){let a=[];for(let i=0;i<frames.length;i+=24)a.push(round(sum(totals(frames.slice(i,i+24),room))));return a}
export function forecast(values,n=7){let window=values.slice(-7);return Array.from({length:n},(_,i)=>{const x=i%7;return round(window[x]??mean(window))})}
export function evaluate(values){let training=values.slice(0,-7),actual=values.slice(-7),pred=forecast(training,7);return {mae:round(mean(actual.map((x,i)=>Math.abs(x-pred[i])))),rmse:round(Math.sqrt(mean(actual.map((x,i)=>(x-pred[i])**2)))),mape:round(mean(actual.flatMap((x,i)=>x>0?[Math.abs(x-pred[i])/x*100]:[])))}}
export function savings(parts, reductions, tariff, factor,solar=0){const baseline=sum(parts),optimized=Math.max(0,sum(parts.map((p,i)=>p*(1-reductions[i]/100)))*(1-solar/100)),saved=baseline-optimized;return {baseline:round(baseline),optimized:round(optimized),saved:round(saved),cost:round(saved*tariff),annual:round(saved*tariff*12),carbon:round(saved*factor),percent:baseline?round(saved/baseline*100):0}}
export function categoryTotals(frames,room='all'){return categories.map((_,i)=>round(sum(frames.flat().filter(r=>room==='all'||r.room===room).map(r=>r.parts[i]))))}
export function stamp(hour){return new Date(baseTime+hour*3600000).toISOString().slice(0,16).replace('T',' ')}
export function csv(rows){return rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')}
