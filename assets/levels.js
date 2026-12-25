/* Semantic FC Rev0A slopes and interval rate multipliers in sixteenths. Intervals end inclusively. */
globalThis.DQ3_GROWTH_COEFFICIENTS=[[{"slope":3,"bands":[[2,8],[34,16],[44,24],[99,8]]},{"slope":1,"bands":[[4,0],[44,16],[49,8],[98,16],[99,32]]},{"slope":2,"bands":[[18,16],[59,8],[98,16],[99,32]]},{"slope":2,"bands":[[37,16],[49,24],[51,32],[99,8]]},{"slope":3,"bands":[[9,16],[44,24],[99,8]]},{"slope":3,"bands":[[6,8],[29,16],[99,8]]},{"slope":4,"bands":[[6,8],[14,16],[49,32],[99,8]]},{"slope":1,"bands":[[4,8],[47,16],[74,32],[99,8]]}],[{"slope":2,"bands":[[2,8],[34,16],[46,24],[99,8]]},{"slope":3,"bands":[[14,8],[30,16],[49,32],[99,8]]},{"slope":2,"bands":[[7,8],[14,16],[29,24],[99,8]]},{"slope":2,"bands":[[27,16],[49,24],[55,32],[99,8]]},{"slope":1,"bands":[[98,16],[99,8]]},{"slope":2,"bands":[[59,16],[99,8]]},{"slope":4,"bands":[[11,16],[24,24],[44,32],[99,8]]},{"slope":2,"bands":[[9,16],[79,8],[89,16],[99,32]]}],[{"slope":4,"bands":[[5,8],[36,16],[44,24],[99,8]]},{"slope":2,"bands":[[3,8],[9,16],[49,24],[54,32],[99,8]]},{"slope":2,"bands":[[1,8],[9,16],[24,24],[44,32],[99,8]]},{"slope":3,"bands":[[46,16],[54,24],[99,8]]},{"slope":4,"bands":[[4,8],[14,16],[28,24],[39,32],[99,8]]},{"slope":3,"bands":[[36,16],[74,8],[98,16],[99,32]]},{"slope":3,"bands":[[2,8],[11,16],[49,24],[99,8]]},{"slope":2,"bands":[[2,8],[5,16],[19,24],[24,32],[99,8]]}],[{"slope":3,"bands":[[10,0],[49,16],[98,8],[99,32]]},{"slope":3,"bands":[[2,8],[11,16],[48,24],[99,8]]},{"slope":3,"bands":[[3,8],[32,16],[46,24],[99,8]]},{"slope":2,"bands":[[39,16],[98,24],[99,8]]},{"slope":1,"bands":[[29,16],[98,8],[99,32]]},{"slope":2,"bands":[[21,8],[49,16],[59,24],[99,8]]},{"slope":3,"bands":[[4,8],[9,16],[39,24],[49,32],[99,8]]},{"slope":10,"bands":[[9,16],[19,8],[24,16],[99,32]]}],[{"slope":2,"bands":[[14,8],[49,16],[99,8]]},{"slope":2,"bands":[[14,16],[69,24],[99,8]]},{"slope":2,"bands":[[14,16],[69,24],[99,8]]},{"slope":2,"bands":[[24,16],[98,24],[99,8]]},{"slope":1,"bands":[[4,0],[34,16],[98,8],[99,32]]},{"slope":1,"bands":[[13,16],[79,32],[99,8]]},{"slope":1,"bands":[[2,8],[69,16],[99,8]]},{"slope":3,"bands":[[5,16],[79,8],[99,32]]}]];
/* FC Rev0A level growth; uses injectable uniformly distributed random bytes. */
(function(g){'use strict';
const tables=g.DQ3_GROWTH_COEFFICIENTS;
const jobs=['hero','mage','cleric','sage','warrior','merchant','fighter','jester'];
const nativeOrder=[0,1,2,4,3];
function curve(job,k,lv){
 const x=tables[nativeOrder[k]][job];
 const expected=x.slope*lv, factor=x.bands.find(v=>lv<=v[0])?.[1]??0;
 // Rev0A overwrites only the low byte of the expected accumulator.
 const nominal=((((expected&0xffff00)+factor)*x.slope)>>4)&255;
 return {expected,nominal};
}
function roll(name,oldLevel,currentStats,randomByte){
 const job=jobs.indexOf(name);
 if(job<0)return null;
 if(!Number.isInteger(oldLevel)||oldLevel<1||oldLevel>99||!Array.isArray(currentStats)||currentStats.length!==7||typeof randomByte!=='function')throw TypeError('Expected FC job, starting level, seven stats and a byte generator');
 if(oldLevel===99)return [0,0,0,0,0,0,0];
 const rng=()=>{const b=randomByte();if(!Number.isInteger(b)||b<0||b>255)throw RangeError('Expected 0–255 growth byte');return b;};
 const tri=()=>{for(let n=0;n<8192;n++){let d=-120;for(let i=0;i<16;i++)d+=rng()&31;if(d>=0&&d<=255)return d;}throw RangeError('Unable to draw native stat adjustment');};
 const out=[],uncapped=[];
 const lv=oldLevel,half=lv>>1;
 for(const i of nativeOrder){
   const {expected,nominal}=curve(job,i,lv),cap=(expected+10+half)&255;
   let n=0;if(currentStats[i]<=cap)n=Math.floor(nominal*tri()/110)&255;
   uncapped[i]=n; // The fallback +1 jumps past the separate HP/MP gain buffer.
   if(!n)n=rng()&1;
   out[i]=Math.max(0,Math.min(n,255-currentStats[i]));
 }
 for(let i=5;i<7;i++){
   const parent=i===5?2:3;
   if(i===6&&job>=4){out[i]=0;continue;}
   const cap=curve(job,parent,lv).expected*4+10+half,stat=currentStats[i];
   if(stat>=cap){out[i]=rng()&1;continue;}
   const doubled=(2*uncapped[parent])&255;
   const n=doubled?(doubled-2+Math.floor(5*rng()/256))&255:0;
   out[i]=n<128?n:0;
 }
 return out;
}
// The expanded retraining mode deliberately avoids the FC per-level
// growth wall and the accumulator's byte-overflow quirks. Keep the same
// native job/level bands as an expected growth tendency.
function trainingMeans(name,oldLevel){
 const job=jobs.indexOf(name);
 if(job<0)return null;
 const a=Array.from({length:5},(_,k)=>{
   const x=tables[nativeOrder[k]][job],factor=x.bands.find(v=>oldLevel<=v[0])?.[1]??0;
   return x.slope*factor/16;
 });
 return [...a,a[2]*2,job<4?a[3]*2:0];
}
g.DQ3Rev0AGrowth=Object.freeze({roll,curve,trainingMeans,jobs:Object.freeze(jobs)});
})(globalThis);
/* Native EXP requirements plus one Rev 0A growth trace per job. */
(()=>{'use strict';
 const data=globalThis.DQ3_LEVEL_DATA;
 const jobs=['hero','warrior','fighter','mage','cleric','merchant','jester','sage','monster-wrangler','thief'];
 const optional={
  'monster-wrangler': {xp:data.experience.merchant.map((n,i)=>Math.floor((n+data.experience.warrior[i])/2)),growth:data.growth.merchant.map((m,i)=>{
   const f=data.growth.fighter[i],w=data.growth.warrior[i],c=data.growth.cleric[i];
   return [Math.round(m[0]*.8+w[0]*.2),Math.round(m[1]*.85+f[1]*.15),m[2],m[3],m[4],m[5],Math.ceil(c[6]*.58)];
  })},
  thief: {xp:data.experience.merchant.slice(),growth:data.growth.merchant.map((m,i)=>{
   const f=data.growth.fighter[i],j=data.growth.jester[i],c=data.growth.cleric[i];
   return [Math.round(m[0]*.7+f[0]*.3),Math.round(m[1]*.25+f[1]*.75),m[2],m[3],Math.round(m[4]*.55+j[4]*.45),m[5],Math.ceil(c[6]*.52)];
  })}
 };

 const maxExp=9999999, expandedMaxExp=maxExp+156*120000+600*156*155;
 // Shared extension, only when the adventure has actually entered the third world.
 // Lv100 thresholds start ABOVE the former EXP cap, so maxed legacy saves
 // retain their earned level and don't skip levels at entry.
 const limitFor=(expanded=false)=>expanded?255:99;
 const xpLimit=(expanded=false)=>expanded?expandedMaxExp:maxExp;
 const statLimit=(i,expanded=false)=>expanded?(i===5?9999:999):(i<5?255:65535);
 const newThreshold=lv=>maxExp+(lv-99)*120000+600*(lv-99)*(lv-100);
 function extendedXp(job){const arr=optional[job]?.xp||data?.experience[job]||[0];return [...arr,...Array.from({length:156},(_,i)=>newThreshold(i+100))];}
 function levelFor(job,experience,expanded=false){
  job=globalThis.DQ3JobMastery?.base(job)||job;
  if(!jobs.includes(job))return 1;
  const arr=expanded?extendedXp(job):optional[job]?.xp||data?.experience[job]||[0],xp=Math.max(0,Math.min(xpLimit(expanded),Number(experience)||0));
  let lo=0,hi=arr.length-1;
  while(lo<hi){const m=Math.ceil((lo+hi)/2);if(arr[m]<=xp)lo=m;else hi=m-1;}
  return lo+1;
 }
 function sample(job,lv){
  job=globalThis.DQ3JobMastery?.base(job)||job;
  const rows=optional[job]?.growth||data?.growth[job]||data?.growth.hero||[[7,6,7,6,4,15,6]];
  return rows[Math.max(0,Math.min(rows.length-1,Math.trunc(lv||1)-1))].slice();
 }
 function gain(job,current,next){
  const before=sample(job,current),after=sample(job,next);
  return after.map((b,i)=>Math.max(0,b-before[i]));
 }
 function advance(job,experience,award,expanded=false){
  const xp=Math.max(0,Math.min(xpLimit(expanded),Number(experience)||0)),gain=Math.max(0,Math.floor(Number(award)||0));
  if(!expanded||!gain)return Math.min(xpLimit(expanded),xp+gain);
  const oldLevel=levelFor(job,xp,true);
  if(oldLevel>=99)return Math.min(expandedMaxExp,Math.max(maxExp,xp)+gain);
  const base=globalThis.DQ3JobMastery?.base(job)||job;
  const cap=(optional[base]?.xp||data.experience[base])?.[98];
  return Number.isFinite(cap)&&xp+gain>=cap?Math.min(expandedMaxExp,maxExp+xp+gain-cap):Math.min(expandedMaxExp,xp+gain);
 }
 // Exact EXP threshold for a newly joining veteran. Use the same native/
 // extended table as levelFor; this never changes awarded battle experience.
 function experienceFor(job,level,expanded=false){
  job=globalThis.DQ3JobMastery?.base(job)||job;
  const arr=expanded?extendedXp(job):optional[job]?.xp||data?.experience[job]||[0];
  const n=Math.max(1,Math.min(limitFor(expanded),Math.trunc(Number(level)||1)));
  return arr[Math.min(arr.length-1,n-1)]??0;
 }
 function next(job,experience,expanded=false){
  job=globalThis.DQ3JobMastery?.base(job)||job;
  const level=levelFor(job,experience,expanded),t=(expanded?extendedXp(job):optional[job]?.xp||data?.experience[job])?.[level];
  return Number.isFinite(t)?Math.max(0,t-(expanded&&level>=99?Math.max(maxExp,experience):experience)):0;
 }
 // 0–2x, triangular distribution around 1x. Unlike a single saved
 // reference-level trace this is a fresh result for every level/stat.
 const variableGain=(mean,randomByte)=>{
  if(!(mean>0))return 0;
  const x=mean*(randomByte()+randomByte())/255,n=Math.floor(x);
  return n+(x>n&&randomByte()/256<x-n?1:0);
 };
 function localMeans(job,oldLevel){
  const start=Math.max(1,oldLevel-2),end=Math.min(99,oldLevel+3);
  return gain(job,start,end).map(n=>n/Math.max(1,end-start));
 }
 function roll(job,oldLevel,stats,randomByte,expanded=false,retrained=false){
  const base=globalThis.DQ3JobMastery?.base(job)||job;
  if(!expanded){
   if(oldLevel>=99)return Array(7).fill(0);
   if(!retrained){
    const native=globalThis.DQ3Rev0AGrowth?.roll(base,oldLevel,stats,randomByte);
    if(native)return native;
   }
   const nativeMeans=globalThis.DQ3Rev0AGrowth?.trainingMeans(base,oldLevel);
   const means=nativeMeans??localMeans(base,oldLevel);
   const out=means.map(n=>variableGain(n,randomByte));
   // Original careers retain the stamina/wisdom relationship. If a
   // career does not naturally gain MP, inherited MP is not increased.
   if(nativeMeans){
    if(means[5]>0)out[5]=Math.max(0,out[2]*2+Math.floor(5*randomByte()/256)-2);
    if(means[6]>0)out[6]=Math.max(0,out[3]*2+Math.floor(5*randomByte()/256)-2);
   }
   return out;
  }
  if(oldLevel>=255)return Array(7).fill(0);
  // Use each vocation's native early-growth trace as a preference rather
  // than wrapping byte-sized FC growth through Lv255. Preserve the random
  // range (0–200%, concentrated near 100%), job strengths and cumulative book modifiers.
  const trend=gain(base,1,30).map(n=>n/29);
  const draw=mean=>variableGain(mean,randomByte);
  return trend.map((n,i)=>i===5?draw(20+3*n):i===6?(sample(base,30)[6]>0?draw(Math.max(2,n*2)):0):draw(1+2*n));
 }
 // Apply the same settled level-up policy after class, gear, books and
 // retraining have rolled their ordinary gains. A job's natural MP curve,
 // not a transferred mage's existing pool, determines the wisdom floor.
 const mpGrowthJobs=new Set(['hero','mage','cleric','sage','monster-wrangler','thief']);
 const growsMP=job=>mpGrowthJobs.has(globalThis.DQ3JobMastery?.base(job)||job);
 const mpFloor=(job,wisdom,mp,expanded=false)=>growsMP(job)?Math.min(statLimit(6,expanded),Math.max(0,mp,2*Math.max(0,wisdom))):Math.max(0,mp);
 function growthAmounts(job,current,gains,{expanded=false,enforceVitals=true}={}){
  // Apply the random roll once, then compare against an absolute minimum.
  // Adding the roll again on top of a newly calculated floor double-counted
  // some HP/MP increases. Never take away existing seed or transferred stats.
  const cap=(i,n)=>Math.max(current[i],Math.min(statLimit(i,expanded),Math.trunc(n)));
  const next=current.map((v,i)=>cap(i,v+Math.max(0,Number(gains[i])||0)));
  if(enforceVitals){
   next[5]=cap(5,Math.max(next[5],2*next[2]));
   if(growsMP(job)){
    next[6]=cap(6,Math.max(next[6],mpFloor(job,next[3],current[6],expanded),current[6]+1));
   }else next[6]=current[6];
  }
  return next.map((v,i)=>v-current[i]);
 }
 const api=Object.freeze({levelFor,experienceFor,sample,gain,roll,variableGain,localMeans,next,maxExp,expandedMaxExp,limitFor,xpLimit,statLimit,newThreshold,advance,growsMP,mpFloor,growthAmounts});
 globalThis.DQ3Levels=api;
 if(typeof module!=='undefined')module.exports=api;
})();
