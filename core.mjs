export function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}

export function eyeRatio(points,ids,width,height){const p=ids.map(i=>points[i]);if(p.some(x=>!x))return NaN;const distance=(a,b)=>Math.hypot((a.x-b.x)*width,(a.y-b.y)*height);const span=distance(p[0],p[3]);return span>1?(distance(p[1],p[5])+distance(p[2],p[4]))/(2*span):NaN}

export class BlinkDetector{
 constructor(){this.reset()}
 reset(){this.samples=[];this.baseline=null;this.lost()}
 lost(){this.closedAt=null;this.armed=false;this.lastFrame=null;if(this.baseline===null)this.samples=[]}
 sample(ear,now){
  if(!Number.isFinite(ear)||ear<=0||ear>0.8){this.lost();return false}
  if(this.lastFrame!==null&&(now-this.lastFrame>350||now<=this.lastFrame))this.lost();
  this.lastFrame=now;
  if(this.baseline===null){this.samples.push(ear);if(this.samples.length>=30){const sorted=[...this.samples].sort((a,b)=>a-b);const base=sorted[Math.floor(sorted.length*.7)];const low=sorted[Math.floor(sorted.length*.2)];this.samples=[];if(base>=.10&&base<=.55&&low/base>=.62)this.baseline=base}return false}
  const close=this.baseline*.68,open=this.baseline*.83;
  if(ear>=open){const duration=this.closedAt===null?0:now-this.closedAt;const blink=this.armed&&this.closedAt!==null&&duration>=50&&duration<=500;this.closedAt=null;this.armed=true;return blink}
  if(ear<=close&&this.armed&&this.closedAt===null)this.closedAt=now;
  if(this.closedAt!==null&&now-this.closedAt>500){this.armed=false;this.closedAt=null}
  return false
 }
}

export function totals(sessions,key){let blinks=0,ms=0;for(const s of sessions){const b=s.days?.[key];if(b){blinks+=b.blinks;ms+=b.ms}}return {blinks,ms}}

export function streak(sessions,now=new Date()){let n=0;const d=new Date(now);if(totals(sessions,dateKey(d)).ms<60000)d.setDate(d.getDate()-1);while(totals(sessions,dateKey(d)).ms>=60000){n++;d.setDate(d.getDate()-1)}return n}

export function remaining(deadline,now){return Math.max(0,deadline-now)}

// A duration-weighted rate, not an average of individual session rates.
export function summarize(sessions,keys){
  let blinks=0,ms=0,activeDays=0;
  for(const key of keys){const d=totals(sessions,key);blinks+=d.blinks;ms+=d.ms;if(d.ms>0)activeDays++}
  return {blinks,ms,activeDays,rate:ms>=15000?blinks*60000/ms:null};
}

// Illustrative signal only; never enters the camera or analytics pipeline.
export function demoEAR(elapsed){
  const phase=((elapsed%3100)+3100)%3100;
  const closure=phase>=2450&&phase<=2680?Math.sin(Math.PI*(phase-2450)/230):0;
  return .30+.008*Math.sin(elapsed/180)-.17*closure;
}

export function tracePoints(samples,width=320,height=68){
  return samples.filter(s=>Number.isFinite(s)&&s>=0&&s<=.8).map((s,i,a)=>
    [(width-(a.length-1-i)*width/Math.max(1,59)).toFixed(1),(height-Math.min(.5,s)/.5*height).toFixed(1)].join(',')
  ).join(' ');
}


export const THEMES=['dark','light','lavender','peach','ocean','system'];
export const INTERVALS=[5,10,20,25,30,45,60];
export function resolveTheme(choice,lightPreferred=false){
  return choice==='system'?(lightPreferred?'light':'dark'):THEMES.includes(choice)?choice:'dark';
}
export function validBreakLog(raw){
  const out={};
  if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
    for(const [key,value] of Object.entries(raw)){
      if(/^\d{4}-\d{2}-\d{2}$/.test(key)&&Number.isSafeInteger(value)&&value>0)out[key]=value;
    }
  }
  return out;
}
export function recordBreak(log,endedAt){
  const stamp=new Date(endedAt);
  if(!Number.isFinite(+stamp))return log;
  const key=dateKey(stamp);
  return {...log,[key]:Math.min(Number.MAX_SAFE_INTEGER,(log[key]||0)+1)};
}
export function restoreTimer(raw,interval){
  const focusMs=interval*60000;
  const fresh={phase:'focus',leftMs:focusMs,deadline:null};
  if(!raw||!['focus','ready','break'].includes(raw.phase)||!Number.isFinite(raw.leftMs))return fresh;
  const max=raw.phase==='focus'?focusMs:20000;
  if(raw.leftMs<0||raw.leftMs>max)return fresh;
  if(raw.phase==='ready')return {phase:'ready',leftMs:0,deadline:null};
  if(raw.deadline!==null&&(!Number.isFinite(raw.deadline)||raw.deadline<=0))return fresh;
  if(raw.deadline===null&&raw.leftMs===0)return fresh;
  return {phase:raw.phase,leftMs:raw.leftMs,deadline:raw.deadline};
}
