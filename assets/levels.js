/* Native EXP requirements plus one Rev 0A growth trace per job. */
(()=>{'use strict';
 const data=globalThis.DQ3_LEVEL_DATA;
 const jobs=['hero','warrior','fighter','mage','cleric','merchant','jester','sage'];
 const maxExp=9999999;
 function levelFor(job,experience){
  if(!jobs.includes(job))return 1;
  const arr=data?.experience[job]||[0],xp=Math.max(0,Math.min(maxExp,Number(experience)||0));
  let lo=0,hi=arr.length-1;
  while(lo<hi){const m=Math.ceil((lo+hi)/2);if(arr[m]<=xp)lo=m;else hi=m-1;}
  return lo+1;
 }
 function sample(job,lv){
  const rows=data?.growth[job]||data?.growth.hero||[[7,6,7,6,4,15,6]];
  return rows[Math.max(0,Math.min(rows.length-1,Math.trunc(lv||1)-1))].slice();
 }
 function gain(job,current,next){
  const before=sample(job,current),after=sample(job,next);
  return after.map((b,i)=>Math.max(0,b-before[i]));
 }
 function next(job,experience){
  const level=levelFor(job,experience),t=data?.experience[job]?.[level];
  return Number.isFinite(t)?Math.max(0,t-experience):0;
 }
 const api=Object.freeze({levelFor,sample,gain,next,maxExp});
 globalThis.DQ3Levels=api;
 if(typeof module!=='undefined')module.exports=api;
})();
