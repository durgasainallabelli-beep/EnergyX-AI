import test from 'node:test';import assert from 'node:assert/strict';
import {personalProjection,assistantReply} from '../src/dashboard-engine.js';
const settings={tariff:8,budget:2000,emission:.7};
test('personal forecast uses records only, not campus simulation',()=>{const result=personalProjection([{day:'2026-12-01',watts:1000,hours:5,qty:1}],settings,'2026-12-10');assert.equal(result.days,1);assert.equal(result.cost,null);assert.equal(personalProjection([],settings,'2026-12-10').cost,null);const entries=[1,3,6].map(day=>({day:'2026-12-0'+day,watts:1000,hours:5,qty:1}));assert.equal(personalProjection(entries,settings,'2026-12-10').cost,1240)});
test('assistant identifies guest and simulation limits',()=>{assert.match(assistantReply('energy today'),/guest mode/i);assert.match(assistantReply('anomalies'),/simulated campus/i);assert.match(assistantReply('how can I save electricity'),/not guaranteed/i)});

test('assistant with unavailable account never reports default values as saved data',()=>{assert.match(assistantReply('monthly budget',{signedIn:true,workspaceReady:false}),/unavailable/i);assert.match(assistantReply('monthly budget',{signedIn:true}),/at least 3 days/i)})
