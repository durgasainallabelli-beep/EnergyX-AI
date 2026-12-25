import {dateKey,summarize} from './personal-engine.js';
export function personalProjection(entries,settings,day=dateKey()){
 const data=summarize(entries,settings,day),[y,m,d]=day.split('-').map(Number),monthLength=new Date(y,m,0).getDate(),days=new Set(data.monthEntries.map(e=>e.day)).size;
 return {days,cost:days>=3?data.monthCost/days*monthLength:null,energy:days>=3?data.month/days*monthLength:null};
}
export function assistantReply(question,{entries=[],settings={tariff:8,budget:1500,emission:.7},alerts=[],savings={},signedIn=false,workspaceReady=true,day=dateKey()}={}){
 const q=String(question).toLowerCase(),data=summarize(entries,settings,day),projection=personalProjection(entries,settings,day);
 if(signedIn&&!workspaceReady&&!/anomal|alert|spike|sav|reduc|efficien/.test(q))return 'Your personal workspace is unavailable. Retry loading it before interpreting energy or budget figures.';
 if(/anomal|alert|spike/.test(q))return alerts.length?alerts.length+' simulated campus anomaly(s): '+alerts.map(a=>a.cause+'. '+a.action).join(' '):'No active simulated campus anomalies. The Anomalies page can inject a test scenario; these are not real equipment faults.';
 if(/carbon|emission|co2|footprint/.test(q))return signedIn?'Your logged month-to-date carbon estimate is '+data.monthCarbon.toFixed(2)+' kg CO₂e at '+settings.emission+' kg/kWh. It is an estimate, not a measured emissions value.':'Sign in and log appliance use for a personal carbon estimate. Carbon impact is energy in kWh × emission factor.';
 if(/sav|reduc|efficien/.test(q))return 'Start with high-wattage appliances and reduce unnecessary operating hours. The campus scenario estimates ₹'+Math.round(savings.cost||0).toLocaleString('en-IN')+' per month in potential savings. This is modeled, not guaranteed. Use the Savings Simulator to compare assumptions.';
 if(/bill|budget|cost|rupee|monthly|forecast/.test(q))return signedIn?'Your logged month-to-date cost is ₹'+data.monthCost.toFixed(2)+' at ₹'+settings.tariff+'/kWh. '+(projection.cost===null?'Log at least 3 days for a preliminary monthly projection.':'Preliminary monthly projection: ₹'+projection.cost.toFixed(2)+', based on recorded-day average; incomplete logs can bias it.')+' Budget: ₹'+settings.budget+'.':'Sign in to save your own usage. Electricity cost = kWh × tariff. The campus forecast uses simulated historical data.';
 if(/energy|usage|today|power|kwh|watt/.test(q))return signedIn?'Today’s logged estimate is '+data.today.toFixed(3)+' kWh, costing ₹'+data.todayCost.toFixed(2)+'. There is no connected live meter.':'No personal logs are available in guest mode. Energy (kWh) = rated watts × hours × quantity ÷ 1000. Scan a readable appliance label to calculate an estimate.';
 return 'I can help with logged energy usage, estimated costs, monthly budget, carbon footprint, savings scenarios or simulated anomalies. Try asking about one of those topics.';
}
