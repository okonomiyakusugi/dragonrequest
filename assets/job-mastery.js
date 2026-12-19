/* Optional DQ3 extension. Thresholds are the reference DQ6 round counts,
 * scaled to 2/3 cumulatively; living participants gain 1 win without regional caps. */
((g)=>{'use strict';
const rows=[
 ['hero','ゆうしゃ',[8,12,20,20,30,30,30]],
 ['warrior','せんし',[10,10,15,20,30,30,35]],
 ['fighter','ぶとうか',[16,16,28,30,35,33,42]],
 ['mage','まほうつかい',[13,15,15,32,30,40,35]],
 ['cleric','そうりょ',[19,18,13,30,20,30,30]],
 ['merchant','しょうにん',[7,8,9,16,25,30,35]],
 ['jester','あそびにん',[12,13,20,22,15,36,37]],
 ['sage','けんじゃ',[15,25,30,40,40,60,60],null,['mage','cleric']],
 ['dancer','おどりこ',[5,13,20,15,29,15,23],'jester',[],null,'jester','お'],
 ['monster-wrangler','まものつかい',[18,15,25,19,16,32,40]],
 ['thief','とうぞく',[8,9,13,18,18,44,30]],
 ['battle-master','バトルマスター',[15,20,30,35,40,50,60],'warrior',['warrior','fighter'],null,'warrior','バ'],
 ['armamentalist','まほうせんし',[12,12,26,40,50,50,50],'sage',['warrior','mage'],'mage','warrior','ま'],
 ['paladin','パラディン',[25,25,30,35,40,45,60],'cleric',['fighter','cleric'],'cleric','cleric','パ'],
 ['ranger','レンジャー',[20,30,30,30,30,30,30],'merchant',['merchant','thief','monster-wrangler'],null,'thief','レ'],
 ['superstar','スーパースター',[10,15,15,30,40,50,60],'jester',['dancer','jester'],null,'jester','ス'],
 ['vocation-hero','ゆうしゃ',[8,12,20,20,30,30,30],'hero',['battle-master','sage','ranger','superstar'],'hero','hero','ゆ'],
 ['dragon','ドラゴン',[10,20,20,35,45,60,90],'warrior',[],null,'warrior','ド'],
 ['liquid-metal','はぐれメタル',[10,10,10,20,50,100,100],'fighter',[],null,'fighter','は']
];
const config=Object.freeze(Object.fromEntries(rows.map(([job,label,step,base,requirements=[],spellBase,sprite,symbol])=>{
 let n=0;const thresholds=Object.freeze([0,...step.map(x=>Math.round((n+=x)*2/3))]);
 return [job,Object.freeze({label,base,requirements:Object.freeze(requirements),thresholds,legacyCap:n,spellBase:spellBase||job,sprite:sprite||job,symbol})];
})));
const entry=j=>Object.hasOwn(config,j)?config[j]:null;
const hiddenItems=Object.freeze({dragon:'ドラゴンのさとり','liquid-metal':'はぐれのさとり'});
const cleanLicenses=v=>Array.isArray(v)?[...new Set(v.filter(x=>Object.hasOwn(hiddenItems,x)))]:[];
const valid=v=>Number.isInteger(v)&&v>=0?v:0;
function info(job,wins){
 const c=entry(job);if(!c)return null;
 const n=Math.min(valid(wins),c.thresholds[7]);
 const i=c.thresholds.findIndex(x=>x>n);const rank=i<0?8:i;
 return {job,label:c.label,rank,wins:n,nextWins:i<0?null:c.thresholds[i]-n};
}
function eligible(job,wins={}){
 const c=entry(job);return !!c?.requirements.length&&c.requirements.every(id=>info(id,wins?.[id])?.rank===8);
}
function restore(x,allowedIds){
 const clean=Object.create(null);
 if(!x||typeof x!=='object'||!Array.isArray(allowedIds))return clean;
 for(const id of allowedIds){
  if(typeof id!=='string'||!Object.hasOwn(x,id)||x[id]===null||typeof x[id]!=='object')continue;
  const wins=Object.create(null);
  for(const j of Object.keys(config))if(Object.hasOwn(x[id],j)){
   const v=Math.min(valid(x[id][j]),config[j].legacyCap);if(v>0)wins[j]=v;
  }
  if(Object.keys(wins).length)clean[id]=wins;
 }
 return clean;
}
function victory(state,fighters){
 for(const r of fighters){
  const c=entry(r.job);
  if(!c||!r.id||!(r.hp>0)||r.condition==='dead')continue;
  if(!Object.hasOwn(state,r.id))state[r.id]=Object.create(null);
  const wins=state[r.id],prev=valid(wins[r.job]);wins[r.job]=prev>=c.thresholds[7]?prev:prev+1;
 }
 return state;
}
const base=j=>entry(j)?.base||j;
const spellBase=j=>entry(j)?.spellBase||j;
const sprite=j=>entry(j)?.sprite||j;
const gear=j=>entry(j)?.base?(j==='armamentalist'?'warrior':base(j)):j;
const advancedLabels=Object.freeze(Object.fromEntries(rows.filter(r=>r[3]).map(r=>[r[0],r[1]])));
const labelsFor=(w={},jobsEnabled=true,actor={})=>rows.filter(([id])=>
 (actor.id==='hero'?id!=='vocation-hero':actor.id!=null?id!=='hero':id!=='vocation-hero')&&
 (!Object.hasOwn(hiddenItems,id)||w[id]||actor.vocationLicenses?.includes(id)||actor.items?.includes(hiddenItems[id]))&&
 (jobsEnabled||!['thief','monster-wrangler'].includes(id)||w[id])).map(([id])=>info(id,w[id]));
g.DQ3JobMastery=Object.freeze({config,info,eligible,base,spellBase,sprite,gear,restore,victory,advancedLabels,labelsFor,hiddenItems,cleanLicenses});
})(globalThis);
