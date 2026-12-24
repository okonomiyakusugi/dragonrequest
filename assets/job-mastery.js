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
 ['dancer','おどりこ',[5,13,20,15,29,15,23],'jester',[],null,'dancer','お'],
 ['monster-wrangler','まものつかい',[18,15,25,19,16,32,40]],
 ['thief','とうぞく',[8,9,13,18,18,44,30]],
 ['battle-master','バトルマスター',[15,20,30,35,40,50,60],'warrior',['warrior','fighter'],null,'battle-master','バ'],
 ['armamentalist','まほうせんし',[12,12,26,40,50,50,50],'sage',['warrior','mage'],'mage','armamentalist','ま'],
 ['paladin','パラディン',[25,25,30,35,40,45,60],'cleric',['fighter','cleric'],'cleric','paladin','パ'],
 ['ranger','レンジャー',[20,30,30,30,30,30,30],'merchant',['merchant','thief','monster-wrangler'],null,'ranger','レ'],
 ['superstar','スーパースター',[10,15,15,30,40,50,60],'jester',['dancer','jester'],null,'superstar','ス'],
 ['vocation-hero','ゆうしゃ',[8,12,20,20,30,30,30],'hero',['battle-master','sage','ranger','superstar'],'hero','hero','ゆ'],
 ['dragon','ドラゴン',[10,20,20,35,45,60,90],'warrior',[],null,'dragon','ド'],
 ['liquid-metal','はぐれメタル',[10,10,10,20,50,100,100],'fighter',[],null,'liquid-metal','は'],
 ['zenithian','てんくうびと',[15,20,30,35,45,55,70],'hero',[],'hero','zenithian','て'],
 ['chronomancer','じくうし',[15,20,25,30,35,40,50],'sage',[],'sage','chronomancer','じ']
];
const config=Object.freeze(Object.fromEntries(rows.map(([job,label,step,base,requirements=[],spellBase,sprite,symbol])=>{
 let n=0;const thresholds=Object.freeze([0,...step.map(x=>Math.round((n+=x)*2/3))]);
 return [job,Object.freeze({label,base,requirements:Object.freeze(requirements),thresholds,legacyCap:n,spellBase:spellBase||job,sprite:sprite||job,symbol})];
})));
const entry=j=>Object.hasOwn(config,j)?config[j]:null;
const hiddenItems=Object.freeze({dragon:'ドラゴンのさとり','liquid-metal':'はぐれのさとり',zenithian:'てんくうのさとり'});
const cleanLicenses=v=>Array.isArray(v)?[...new Set(v.filter(x=>Object.hasOwn(hiddenItems,x)))]:[];
const valid=v=>Number.isInteger(v)&&v>=0?v:0;
function info(job,wins){
 const c=entry(job);if(!c)return null;
 const n=Math.min(valid(wins),c.thresholds[7]);
 const i=c.thresholds.findIndex(x=>x>n);const rank=i<0?8:i;
 return {job,label:c.label,rank,wins:n,nextWins:i<0?null:c.thresholds[i]-n};
}
const zenithianPrerequisites=Object.freeze(['battle-master','sage','armamentalist','paladin','ranger','superstar']);
const zenithianMasters=wins=>zenithianPrerequisites.filter(id=>info(id,wins?.[id])?.rank===8).length;
const zenithianClaims=q=>Array.isArray(q?.zenithianClaims)?[...new Set(q.zenithianClaims.filter(id=>typeof id==='string'&&id.length>0&&id.length<=64))].slice(0,256):[];
function eligible(job,wins={}){
 if(job==='zenithian')return zenithianMasters(wins)>=2;
 if(job==='sage'&&info('jester',wins?.jester)?.rank===8)return true;
 const c=entry(job);return !!c?.requirements.length&&c.requirements.every(id=>info(id,wins?.[id])?.rank===8);
}
function restore(x,allowedIds){
 const clean=Object.create(null);
 if(!x||typeof x!=='object'||!Array.isArray(allowedIds))return clean;
 for(const id of allowedIds){
  if(typeof id!=='string'||!Object.hasOwn(x,id)||x[id]===null||typeof x[id]!=='object')continue;
  const wins=Object.create(null);
  for(const j of Object.keys(config))if(Object.hasOwn(x[id],j)){
   const n=x[id][j];if(Number.isInteger(n)&&n>=0)wins[j]=Math.min(n,config[j].legacyCap);
  }
  if(Object.keys(wins).length)clean[id]=wins;
 }
 return clean;
}
// Explicit zero wins records a job actually held, including its rank-one skills.
function rememberJob(state,id,job){
 if(!entry(job)||typeof id!=='string'||!id)return;
 if(!Object.hasOwn(state,id))state[id]=Object.create(null);
 if(!Object.hasOwn(state[id],job))state[id][job]=0;
}
const hasRank=(actor,job,rank)=>!!actor&&!!entry(job)&&(actor.job===job||Object.hasOwn(actor.masteryWins||{},job))&&info(job,actor.masteryWins?.[job]).rank>=rank;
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
 (id!=='chronomancer'||actor.id==='allstar-secret-12')&&(actor.id==='hero'?id!=='vocation-hero':actor.id!=null?id!=='hero':id!=='vocation-hero')&&
 (!Object.hasOwn(hiddenItems,id)||w[id]||actor.vocationLicenses?.includes(id)||actor.items?.includes(hiddenItems[id]))&&
 (jobsEnabled||!['thief','monster-wrangler'].includes(id)||w[id])).map(([id])=>info(id,w[id]));
// Remake-original, permanent ★8 career perks, derived from the one per-character win history.
const perks=Object.freeze({
 hero:{attack:5,defense:5},'vocation-hero':{attack:5,defense:5},
 warrior:{attack:10},fighter:{agility:10},mage:{magic:20},cleric:{healing:20},
 merchant:{luck:15},jester:{luck:20},dancer:{agility:10},'monster-wrangler':{breath:10},thief:{agility:10},
 'battle-master':{attack:10,critical:5},armamentalist:{magic:10},paladin:{defense:10,death:30},
 sage:{mp:20,dual:1},ranger:{defense:10},superstar:{healing:10},dragon:{breath:20},
 'liquid-metal':{metal:100},zenithian:{mp:20,element:30},chronomancer:{mp:15}
});
const perkLabels={attack:'こうげきカ',defense:'しゅびカ',agility:'すばやさ',luck:'うんのよさ',magic:'まりょく',healing:'かいふく',breath:'いきのいりょく',mp:'じゅもんＭＰ',critical:'かいしんついか',death:'そくしたいせい',metal:'ぞくせいたいせい',dual:'れんぞくじゅもん',element:'ぞくせいたいせい'};
function perkValues(actor){
 const out={};
 if(!actor||actor.side==='enemy')return out;
 for(const [job,row] of Object.entries(perks)){
  if(job==='vocation-hero'&&info('hero',actor.masteryWins?.hero)?.rank===8)continue;
  if(info(job,actor.masteryWins?.[job])?.rank!==8)continue;
  for(const [k,v] of Object.entries(row))out[k]=(out[k]??0)+v;
 }
 return out;
}
const perk=(actor,key)=>perkValues(actor)[key]??0;
function stat(actor,key,value){
 if(!Number.isFinite(value))return value;
 const cap=actor?.thirdWorldUnlocked===true&&(key==='attack'||key==='defense')?1999:(key==='agility'||key==='luck')&&actor?.thirdWorldUnlocked!==true?255:999;
 const n=perk(actor,key);return n?Math.min(cap,Math.floor(value*(100+n)/100)):value;
}
const boosted=(actor,key,value)=>Math.floor(value*(100+perk(actor,key))/100);
const discount=(actor,value)=>value>0?Math.max(1,Math.floor(value*(100-perk(actor,'mp'))/100)):value;
const perkRows=actor=>Object.entries(perkValues(actor)).map(([id,value])=>({id,label:perkLabels[id],value,minus:id==='mp'}));
const jobPerkRows=job=>Object.entries(perks[job]??{}).map(([id,value])=>({id,label:perkLabels[id],value,minus:id==='mp'}));
g.DQ3JobMastery=Object.freeze({config,info,hasRank,rememberJob,eligible,zenithianPrerequisites,zenithianMasters,zenithianClaims,base,spellBase,sprite,gear,restore,victory,advancedLabels,labelsFor,hiddenItems,cleanLicenses,perks,perk,stat,boosted,discount,perkRows,jobPerkRows});
})(globalThis);
