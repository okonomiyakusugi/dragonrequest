/* Optional DQ11-inspired support actions adapted to the DQ3 battle model. */
(function(g){
'use strict';
const alive=a=>a&&a.hp>0;
const active=(a,k,turn)=>(a?.linkSupport?.[k]??0)>=turn&&turn>0;
const mark=(a,k,turn,n=3)=>{if(a){a.linkTurn=turn;a.linkSupport??={};a.linkSupport[k]=Math.max(a.linkSupport[k]??0,turn+n-1);}};
const clear=(a,k)=>{if(a?.linkSupport)delete a.linkSupport[k];};
const revive=(a)=>{if(!a||alive(a))return false;a.hp=Math.max(1,Math.floor((a.maxHp??1)/2));a.condition='normal';if(g.DQ3BattleSpells)g.DQ3BattleSpells.clearRevivalStatus(a);else{delete a.battleSleep;delete a.battleConfused;}return true;};
const ids=Object.freeze(Object.fromEntries(["arcane-circle:7","miracle-zone:32","last-stand:39","ultima-shield:40","goddess-breath:48","archangel:49","mutual-cover:51","elder-vigor:56","beast-link:62","acrobat-star:63","archmage-link:67","speed-star:68","satan-mode:69","super-miracle:70","monster-zone:72","saint-proof:74","knight-proof:75","night-pride:78","holy-dragon:84"].map(x=>{const [k,v]=x.split(":");return [k,+v];})));
function apply(id,{party=[],c,crew=[],roleOrder=null,op={},turn,add=()=>{}}={}){
 if(!c||!Number.isInteger(turn)||turn<1)return false;
 const participants=[...new Set([c,...crew].map(x=>typeof x==='object'?x:party.find(a=>a.id===x)).filter(alive))];
 const target=party.find(a=>a.id===(op.target?.id??op.target)&&alive(a))??c;
 const team=party.filter(alive),hero=roleOrder?.[0]??participants.find(a=>['hero','vocation-hero'].includes(a.job))??c;
 const role=(i,predicate)=>roleOrder?.[i]?[roleOrder[i]]:participants.filter(predicate).slice(0,1);
 let changes=[];
 const boost=(rows,k,d)=>{for(const a of rows){if(!alive(a))continue;mark(a,k,turn,d);changes.push(a.id);}};
 id=Object.hasOwn(ids,id)?ids[id]:Number(id);
 switch(id){
  case 7:boost(team,'magicCritical',3);break;
  case 32:boost([target],'freeMp',3);break;
  case 39:boost(participants,'reckless',3);break;
  case 40:boost(team,'criticalGuard',3);break;
  case 48:boost([target],'mpRegen',4);break;
  case 49:boost(team,'autoRevive',4);break;
  case 51:boost(participants,'guardPair',3);break;
  case 56:{const sage=role(0,a=>a.job==='sage')[0]??c;boost([sage],'elderVigor',3);break;}
  case 62:boost(role(1,a=>a.job==='thief'),'beast',3);break;
  case 63:boost(team,'dodgeCounter',3);break;
  case 67:boost(role(1,a=>a.job==='mage'),'spellEcho',3);break;
  case 68:boost(team,'quick',3);break;
  case 69:boost(role(1,a=>a.job==='fighter'),'satan',3);break;
  case 70:boost(team,'freeMp',3);break;
  case 72:boost(role(2,a=>['dancer','superstar','jester'].includes(a.job)),'paralysisRecoil',3);break;
  case 74: for(const a of party){
   const before=alive(a)?a.hp:0;
   if(revive(a))add('spell-status',{actor:c.id,target:a.id,condition:'revived',remainingHp:a.hp});
   else a.hp=Math.min(a.maxHp??a.hp,a.hp+Math.max(1,Math.floor((a.maxHp??1)/2)));
   if(a.hp>before){changes.push(a.id);add('hd-heal',{actor:c.id,target:a.id,amount:a.hp-before,remainingHp:a.hp});}
  }break;
  case 75:boost(role(2,a=>a.job==='warrior'),'immunity',3);break;
  case 78:boost([hero],'heroBoost',3);break;
  case 84:boost(team,'immunity',2);break;
  default:return false;
 }
 add('link-support',{actor:c.id,link:Number(id),targets:changes});
 return true;
}
function physicalStats(a,turn){
 const {attack=0,defense=0}=a??{};
 let atk=1,def=1;
 if(active(a,'reckless',turn)){atk=Math.max(atk,1.5);def*=.5;}
 if(active(a,'elderVigor',turn)){atk=Math.max(atk,1.5);def*=1.5;}
 if(active(a,'beast',turn))atk=Math.max(atk,1.4);
 if(active(a,'satan',turn)){atk=Math.max(atk,1.5);def*=2;}
 if(active(a,'heroBoost',turn)){atk=Math.max(atk,1.25);def*=1.25;}
 // The native physical calculator accepts the combat-stat range 0..1999.
 // NG+ gear may survive a reset of the growth-unlock flag, and stacking
 // support boosts must never feed a larger number to damage/critical.
 const cap=1999;
 return {attack:Math.min(cap,Math.floor(attack*atk)),defense:Math.min(cap,Math.floor(defense*def))};
}
function speed(a,turn){const v=a?.agility??0;return Math.min(a?.thirdWorldUnlocked===true?999:255,Math.floor(v*(active(a,'quick',turn)?1.5:active(a,'satan',turn)?1.4:active(a,'beast',turn)?1.25:active(a,'heroBoost',turn)?1.2:1)));}
function mpCost(a,cost,turn){return active(a,'freeMp',turn)?0:cost;}
function roundStart(a,turn){if(!alive(a)||!active(a,'mpRegen',turn))return 0;const prior=a.mp??0;let gain=Math.min(Math.max(0,(a.maxMp??prior)-prior),Math.max(1,Math.floor((a.maxMp??0)/10)));a.mp=prior+gain;return gain;}
function onKnockout(a,turn){if(alive(a)||!active(a,'autoRevive',turn))return false;clear(a,'autoRevive');return revive(a);}
function immune(a,turn){return alive(a)&&active(a,'immunity',turn);}
function onIncoming(a,dmg,critical,turn){return critical&&active(a,'criticalGuard',turn)?0:dmg;}
function evasion(a,turn,rnd){return active(a,'dodgeCounter',turn)||active(a,'quick',turn)?rnd()<(active(a,'dodgeCounter',turn)?.45:.25):false;}
function intercept(party,target,turn,rnd){
 if(!active(target,'guardPair',turn))return null;
 const other=party.find(a=>a!==target&&alive(a)&&(!a.condition||a.condition==='normal'||a.condition==='poison')&&!a.battleConfused&&!Number.isInteger(a.battleSleep)&&active(a,'guardPair',turn));
 return other&&rnd()<.5?other:null;
}
function counter(a,{dodge=false,intercepted=false,damage=0}={},turn){
 if(!alive(a))return null;
 if(dodge&&active(a,'dodgeCounter',turn)||intercepted&&active(a,'guardPair',turn))return 'attack';
 if(damage>0&&active(a,'paralysisRecoil',turn))return 'paralysis';
 return null;
}
function extraSpell(a,turn){return active(a,'spellEcho',turn);}
function spellDamage(a,damage,turn){return Math.min(65535,Math.floor(damage*(active(a,'magicCritical',turn)?1.75:active(a,'satan',turn)||active(a,'elderVigor',turn)?1.5:1)));}
function expire(a,turn){if(!a?.linkSupport)return false;let recoil=false;for(const [key,until] of Object.entries(a.linkSupport))if(turn>until){delete a.linkSupport[key];if(key==="elderVigor"&&alive(a)){a.hp=1;recoil=true;}}if(!Object.keys(a.linkSupport).length){delete a.linkSupport;delete a.linkTurn;}return recoil;}
const api=Object.freeze({apply,expire,active,mpCost,roundStart,onKnockout,immune,evasion,intercept,counter,extraSpell,spellDamage,physicalStats,onIncoming,speed});
g.DQ3_LINK_SUPPORT=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
