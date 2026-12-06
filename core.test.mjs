import test from 'node:test';
import assert from 'node:assert/strict';
import {BlinkDetector,dateKey,eyeRatio,totals,streak,remaining,summarize,demoEAR,tracePoints,resolveTheme,validBreakLog,recordBreak,restoreTimer} from './core.mjs';
function calibrated(){const d=new BlinkDetector();for(let i=0;i<30;i++)d.sample(.3,i*50);return d}
test('calibration is personal and counts completed blinks only',()=>{const d=calibrated();assert.equal(d.baseline,.3);assert.equal(d.sample(.3,1500),false);assert.equal(d.sample(.15,1550),false);assert.equal(d.sample(.3,1650),true);assert.equal(d.sample(.3,1700),false)});
test('prolonged closure and lost tracking are not blinks',()=>{const d=calibrated();d.sample(.3,1500);d.sample(.15,1550);d.sample(.15,1800);d.sample(.15,2100);assert.equal(d.sample(.3,2150),false);d.sample(.15,2200);d.lost();assert.equal(d.sample(.3,2300),false)});
test('frame gap disarms a pending blink',()=>{const d=calibrated();d.sample(.3,1500);d.sample(.15,1550);assert.equal(d.sample(.3,1950),false)});
test('very short closure is rejected',()=>{const d=calibrated();d.sample(.3,1500);d.sample(.15,1550);assert.equal(d.sample(.3,1570),false)});
test('EAR scales normalized x and y to actual image dimensions',()=>{const p=[{x:0,y:.5},{x:.1,y:.4},{x:.3,y:.4},{x:.4,y:.5},{x:.3,y:.6},{x:.1,y:.6}];assert.ok(Math.abs(eyeRatio(p,[0,1,2,3,4,5],640,480)-.375)<1e-8)});
test('date buckets aggregate independent sessions',()=>{const k='2026-12-06';assert.deepEqual(totals([{days:{[k]:{ms:1000,blinks:2}}},{days:{[k]:{ms:3000,blinks:3}}}],k),{ms:4000,blinks:5})});
test('streak counts dates not sessions, tolerates today not yet completed',()=>{const now=new Date(2026,11,6);const yesterday=new Date(2026,11,5);const k=dateKey(yesterday);assert.equal(streak([{days:{[k]:{ms:60000,blinks:4}}},{days:{[k]:{ms:60000,blinks:8}}}],now),1)});
test('deadline never goes negative',()=>{assert.equal(remaining(1000,1500),0);assert.equal(remaining(1500,1000),500)});

test('interrupted calibration does not accumulate stale observations',()=>{const d=new BlinkDetector();for(let i=0;i<15;i++)d.sample(.3,i*50);d.lost();for(let i=0;i<15;i++)d.sample(.3,2000+i*50);assert.equal(d.baseline,null);for(let i=15;i<30;i++)d.sample(.3,2000+i*50);assert.equal(d.baseline,.3)});
test('calibration rejects highly inconsistent open-eye samples',()=>{const d=new BlinkDetector();for(let i=0;i<30;i++)d.sample(i<12?.11:.3,i*50);assert.equal(d.baseline,null)});
test('weighted analytics handle different session durations and missing days',()=>{const result=summarize([{days:{a:{blinks:12,ms:60000},b:{blinks:10,ms:30000}}}],['a','b','c']);assert.deepEqual(result,{blinks:22,ms:90000,activeDays:2,rate:22*60000/90000});assert.equal(summarize([],['a']).rate,null)});
test('synthetic demo is deterministic and demonstrates eyelid closure',()=>{assert.ok(demoEAR(2550)<.18);assert.ok(demoEAR(1000)>.25);assert.equal(demoEAR(1000),demoEAR(1000))});
test('trace excludes invalid samples and has bounded coordinates for live window',()=>{assert.equal(tracePoints([]),'');assert.equal(tracePoints([.3,NaN,.2]).split(' ').length,2);assert.equal(tracePoints(Array(60).fill(.3)).split(' ')[0],'0.0,27.2')});

test('theme preference resolves system and invalid values',()=>{assert.equal(resolveTheme('system',true),'light');assert.equal(resolveTheme('system',false),'dark');assert.equal(resolveTheme('lavender',true),'lavender');assert.equal(resolveTheme('invalid'),'dark')});
test('break log rejects malformed and non-positive records',()=>{assert.deepEqual(validBreakLog({'2026-12-06':3,'2026-12-07':0,invalid:4,'2026-12-08':-1,'2026-12-09':1.5}),{'2026-12-06':3})});
test('completed timed break is assigned to its actual completion date',()=>{const at=new Date(2026,11,6,23,59);const key=dateKey(at);const first=recordBreak({},at);assert.deepEqual(first,{[key]:1});assert.deepEqual(recordBreak(first,at),{[key]:2});assert.deepEqual(first,{[key]:1})});
test('restoreTimer preserves paused and running intervals',()=>{assert.deepEqual(restoreTimer({phase:'focus',leftMs:12000,deadline:null},20),{phase:'focus',leftMs:12000,deadline:null});assert.deepEqual(restoreTimer({phase:'break',leftMs:20000,deadline:123456},20),{phase:'break',leftMs:20000,deadline:123456})});
test('restoreTimer rejects invalid values and normalizes ready state',()=>{assert.deepEqual(restoreTimer({phase:'break',leftMs:99999,deadline:null},5),{phase:'focus',leftMs:300000,deadline:null});assert.deepEqual(restoreTimer({phase:'ready',leftMs:0,deadline:999},5),{phase:'ready',leftMs:0,deadline:null});assert.deepEqual(restoreTimer(null,25),{phase:'focus',leftMs:1500000,deadline:null})});
