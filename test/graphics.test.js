import test from 'node:test';import assert from 'node:assert/strict';
import {validQuality,profile,projectCity,projectGlobe} from '../src/graphics-engine.js';
test('graphics profile sanitizes invalid values',()=>{assert.equal(validQuality('invalid'),'auto')});
test('quality respects reduced motion and mobile performance',()=>{assert.equal(profile('high',{reduced:true}).fps,0);assert.equal(profile('off').fps,0);assert.equal(profile('auto',{mobile:true}).quality,'low');assert.ok(profile('high').fps>profile('low').fps)});
test('3D projection places altitude above ground',()=>{let a=projectCity(1,0,2,.5,10,100,100),b=projectCity(1,5,2,.5,10,100,100);assert.equal(a[0],b[0]);assert.equal(a[1]-b[1],50)});
test('globe projection rotates opposite hemispheres into view',()=>{const a=projectGlobe(0,0,0,100,0,0),b=projectGlobe(0,0,Math.PI,100,0,0);assert.ok(a[2]>0);assert.ok(b[2]<0);assert.ok(Math.hypot(a[0],a[1])<=100)});
