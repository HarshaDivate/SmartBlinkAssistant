import test from 'node:test';
import assert from 'node:assert/strict';
import {BlinkDetector,dateKey,eyeRatio,totals,streak,remaining} from './core.mjs';
function calibrated(){const d=new BlinkDetector();for(let i=0;i<30;i++)d.sample(.3,i*50);return d}
test('calibration is personal and counts completed blinks only',()=>{const d=calibrated();assert.equal(d.baseline,.3);assert.equal(d.sample(.3,1500),false);assert.equal(d.sample(.15,1550),false);assert.equal(d.sample(.3,1650),true);assert.equal(d.sample(.3,1700),false)});
test('prolonged closure and lost tracking are not blinks',()=>{const d=calibrated();d.sample(.3,1500);d.sample(.15,1550);d.sample(.15,1800);d.sample(.15,2100);assert.equal(d.sample(.3,2150),false);d.sample(.15,2200);d.lost();assert.equal(d.sample(.3,2300),false)});
test('frame gap disarms a pending blink',()=>{const d=calibrated();d.sample(.3,1500);d.sample(.15,1550);assert.equal(d.sample(.3,1950),false)});
test('very short closure is rejected',()=>{const d=calibrated();d.sample(.3,1500);d.sample(.15,1550);assert.equal(d.sample(.3,1570),false)});
test('EAR scales normalized x and y to actual image dimensions',()=>{const p=[{x:0,y:.5},{x:.1,y:.4},{x:.3,y:.4},{x:.4,y:.5},{x:.3,y:.6},{x:.1,y:.6}];assert.ok(Math.abs(eyeRatio(p,[0,1,2,3,4,5],640,480)-.375)<1e-8)});
test('date buckets aggregate independent sessions',()=>{const k='2026-12-06';assert.deepEqual(totals([{days:{[k]:{ms:1000,blinks:2}}},{days:{[k]:{ms:3000,blinks:3}}}],k),{ms:4000,blinks:5})});
test('streak counts dates not sessions, tolerates today not yet completed',()=>{const now=new Date(2026,11,6);const yesterday=new Date(2026,11,5);const k=dateKey(yesterday);assert.equal(streak([{days:{[k]:{ms:60000,blinks:4}}},{days:{[k]:{ms:60000,blinks:8}}}],now),1)});
test('deadline never goes negative',()=>{assert.equal(remaining(1000,1500),0);assert.equal(remaining(1500,1000),500)});
