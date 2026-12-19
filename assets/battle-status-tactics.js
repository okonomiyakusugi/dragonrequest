/* Rev0A status tactics scoped to the two ordinary Baharata battles. */
(function(g){
'use strict';
const sleepThresholds=Object.freeze([255,192,128,64]);
function sleepCheck(counter,byte){
 if(!Number.isInteger(counter)||counter<0||counter>3||!Number.isInteger(byte)||byte<0||byte>255)throw new RangeError('Invalid sleep check');
 const woke=byte<=sleepThresholds[counter];
 return {woke,next:woke?0:counter-1};
}
const blind=Object.freeze({id:'manusa',name:'マヌーサ',label:'マヌーサ',mp:4,target:'enemyGroup',effect:'blind'});
const sleep=Object.freeze({id:'rariho',name:'ラリホー',label:'ラリホー',mp:3,target:'enemyGroup',effect:'sleep'});
const resistance=Object.freeze([0,77,179,255]);
const byte=rng=>Math.floor(rng()*256);
function susceptible(cls,b){return resistance[cls]!==255&&b>=resistance[cls];}
function blindedMiss(actor,rng){
 // Called only after the ordinary evade check. A separate native draw
 // is used for this 0xA0 threshold, including low random bytes.
 return actor.blinded&&byte(rng)<160;
}
const recovery=(counter,rng)=>sleepCheck(counter,byte(rng));
const additional=[blind,sleep],levels={manusa:{cleric:8,sage:11},rariho:{cleric:9,sage:10}};
function withBaharata(base){
 if(!base)return null;
 const knows=(a,sp)=>Array.isArray(a?.spells)?a.spells.includes(sp.id)||a.spells.includes(sp.name):a?.level>=levels[sp.id][a.job];
 function list(a){
  if(!a)return [];
  const l=base.list(a);
  for(const sp of additional)if(knows(a,sp)&&!l.some(x=>x.id===sp.id))l.push({...sp,enabled:a.hp>0&&a.mp>=sp.mp&&!['dead','sleep','paralyzed','confused','silenced'].includes(a.condition)});
  return l;
 }
 function validate(q){
  const sp=additional.find(s=>s.id===q.spellId);
  if(!sp)return base.validate(q);
  const a=q.caster,shown=list(a).find(x=>x.id===sp.id);
  if(!shown)return {ok:false,reason:'not-learned'};
  if(!shown.enabled)return {ok:false,reason:a.mp<sp.mp?'mp':'caster',spell:sp};
  if(!q.groups.find(g=>g.id===q.groupId)?.members.some(m=>m.hp>0))return {ok:false,reason:'missing-target',spell:sp};
  return {ok:true,spell:sp};
 }
 function cast(q){
  const sp=additional.find(s=>s.id===q.spellId);
  if(!sp){
   const elementFor={rukani:'defenseDown',rukanan:'defenseDown',mera:'fire',gira:'fire'}[q.spellId];
   if(elementFor)return base.cast({...q,nativeSupport:true,nativeResistance:(target,element,rng)=>
     /^(?:underling|kandar):/.test(target.id)&&element===elementFor?!susceptible(1,byte(rng)):undefined});
   if(['sukara','sukuruto','piorimu'].includes(q.spellId))return base.cast({...q,nativeSupport:true});
   return base.cast(q);
  }
  const got=validate(q),a=q.caster,emit=q.emit||(()=>{});
  if(!got.ok){emit('spell-fail',{actor:a.id,spell:sp.id,reason:got.reason});return {...got,spent:0};}
  a.mp-=sp.mp;
  emit('spell-cast',{actor:a.id,spell:sp.id,name:sp.name,cost:sp.mp,remainingMp:a.mp});
  for(const target of q.groups.find(g=>g.id===q.groupId).members.filter(m=>m.hp>0)){
   const existing=sp.effect==='blind'?target.blinded===true:Number.isInteger(target.battleSleep);
   if(!existing&&target.id.startsWith('underling:')&&susceptible(1,byte(q.rng))){
    if(sp.effect==='blind')target.blinded=true;
    else target.battleSleep=3;
    emit('spell-status',{actor:a.id,spell:sp.id,target:target.id,condition:sp.effect});
   }else emit('spell-fail',{actor:a.id,spell:sp.id,target:target.id,reason:'resisted'});
  }
  return {ok:true,spell:sp,spent:sp.mp};
 }
 return Object.freeze({...base,list,validate,cast});
}
const api=Object.freeze({sleepCheck,sleepThresholds,susceptible,blindedMiss,recovery,withBaharata});
g.DQ3StatusTactics=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
