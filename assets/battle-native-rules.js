/* Rev 0A standard physical arithmetic recovered in bank 4; not original RNG/AI. */
(function(g){
'use strict';
// FC arithmetic retained; third-world combat permits attack/defense up to 1999.
const word=n=>Number.isInteger(n)&&n>=0&&n<=1999;
function physicalDamage(attack,defense,randomByte){
 if(!word(attack)||!word(defense)||!Number.isInteger(randomByte)||randomByte<0||randomByte>255)
   throw new RangeError('Attack/defense and raw roll must be legal integers');
 const core=attack-(defense>>1);
 if(core<2)return randomByte&1;
 const factor=Math.min(0x99,Math.max(0x66,randomByte))>>2;
 return (core*factor)>>6;
}
// Bank4 $81F4-$8207 native descending priority; tie order is stable by slot.
function nativeInitiative(agility,randomByte){
 if(!Number.isInteger(agility)||agility<0||agility>999||!Number.isInteger(randomByte)||randomByte<0||randomByte>255)throw new RangeError('Invalid native initiative input');
 const floor=agility>>2;
 return floor+(((agility-floor)*randomByte)>>8);
}
// Bank4 $885B uses inclusive stops after dividing 255 by the number of eligible targets.
function nativeTargetIndex(n,byte){
 if(!Number.isInteger(n)||n<1||n>9||!Number.isInteger(byte)||byte<0||byte>255)throw new RangeError('Invalid target input');
 const width=Math.floor(255/n)+1;
 return Math.min(n-1,Math.max(0,Math.ceil(byte/width)-1));
}
const kandarTargetRows=Object.freeze([[],[255],[145,255],[113,198,255],[112,179,234,255]]);
function kandarTargetIndex(n,first,rng){
 const row=kandarTargetRows[n];
 if(!row||!row.length)throw new RangeError('Kandata uses up to four targets');
 for(let i=0,r=first;i<row.length;i++){
  if(r<=row[i])return i;
  r=Math.floor(rng()*256);
 }
 return n-1;
}
function nativePlayerTarget(attacker,candidates,rng){
 const raw07c=Math.min(255,Math.max(0,attacker.native07c??0));
 let best=null;
 const roll=()=>Math.floor(rng()*256);
 for(const c of candidates){
  const damage=physicalDamage(attacker.attack,c.defense,roll());
  const bonus=(damage*((((255-raw07c)*roll())>>8)>>2))>>8;
  const lethal=c.hp<damage+bonus;
  const score=lethal?c.hp:Math.floor((c.hp-damage-bonus)/4);
  if(!best||lethal&&!best.lethal||lethal===best.lethal&&score>=best.score)best={id:c.id,damage,lethal,score};
 }
 return best?{id:best.id,damage:best.damage}:null;
}
const nativeDodge=byte=>byte<4;
// Bank4 $975A–$9773: fighters get a level gate before the independent common roll.
function baharataPlayerHitGate(attacker,defender,rng){
 const roll=()=>Math.floor(rng()*256);
 if(attacker.blinded&&roll()<160)return 'attack-miss';
 // Zero foe evasion (Kandata) bypasses the RNG call itself.
 if(defender.id.startsWith('underling:')&&nativeDodge(roll()))return 'dodge';
 return null;
}
function nativePlayerCritical(attacker,rng){
 const roll=()=>Math.floor(rng()*256);
 if(attacker.job==='fighter'&&roll()<attacker.level)return true;
 return roll()<4;
}
function criticalDamage(attack,byte){
 if(!word(attack)||!Number.isInteger(byte)||byte<0||byte>255)throw new RangeError('Invalid native critical input');
 return (attack*(54+((11*byte)>>8)))>>6;
}
const escapeThresholds=Object.freeze([0x80,0x80,0x40,0]);
function normalEscape(attempt,randomByte){
 if(!Number.isInteger(attempt)||attempt<1||!Number.isInteger(randomByte)||randomByte<0||randomByte>255)
   throw new RangeError('Escape attempt and roll must be legal integers');
 return randomByte>=escapeThresholds[Math.min(attempt,4)-1];
}
function kandarRegeneration(randomByte){
 if(!Number.isInteger(randomByte)||randomByte<0||randomByte>255)
   throw new RangeError('Regen roll must be an unsigned byte');
 return 44+((randomByte*12)>>8);
}
const realized=Object.freeze({
 source:'Rev 0A通常打撃の算術を確認済み。乱数列・回避・防御後処理・会心・特殊な逃走フラグなどは別途検証。',
 damage(a,b,r){return physicalDamage(a.attack,b.defense,Math.floor(r*256));},
 escape({attempts},r){return normalEscape(attempts,Math.floor(r*256));}
});
const stats=Object.freeze({crow:Object.freeze({attack:10,defense:6}),slime:Object.freeze({attack:9,defense:5}), firstHero:Object.freeze({attack:19,defense:11})});
function create(options={}){
 const {physical=true,escape=true,overrides={}}=options;
 return Object.freeze({
   source:'原作で照合済みの通常打撃式・通常逃走比較のみ。乱数列・先制・回避・会心・防御後処理・AIは仮実装。',
   ...(physical?{damage:realized.damage}:{}),...(escape?{escape:realized.escape}:{}),...overrides
 });
}
function applyVerifiedEnemyStats(groups){
 return groups.map(group=>{
   const exact=stats[group.id];
   return {...group,...exact,members:group.members.map(member=>({...member,...exact}))};
 });
}
const api=Object.freeze({create,nativeInitiative,nativeTargetIndex,kandarTargetIndex,nativePlayerTarget,baharataPlayerHitGate,nativePlayerCritical,nativeDodge,criticalDamage,applyVerifiedEnemyStats,physicalDamage,normalEscape,escapeThresholds,kandarRegeneration,rules:realized,verifiedStats:stats});
g.DQ3_NATIVE_PHYSICAL=api;g.DQ3_NATIVE_RULES=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
