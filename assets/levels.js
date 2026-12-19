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

 const maxExp=9999999;
 function levelFor(job,experience){
  job=globalThis.DQ3JobMastery?.base(job)||job;
  if(!jobs.includes(job))return 1;
  const arr=optional[job]?.xp||data?.experience[job]||[0],xp=Math.max(0,Math.min(maxExp,Number(experience)||0));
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
 function next(job,experience){
  job=globalThis.DQ3JobMastery?.base(job)||job;
  const level=levelFor(job,experience),t=(optional[job]?.xp||data?.experience[job])?.[level];
  return Number.isFinite(t)?Math.max(0,t-experience):0;
 }
 const api=Object.freeze({levelFor,sample,gain,next,maxExp});
 globalThis.DQ3Levels=api;
 if(typeof module!=='undefined')module.exports=api;
})();
