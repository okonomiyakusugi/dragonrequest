(()=>{'use strict';const module={exports:{}};{ 'use strict';
// Original bank4 $8355-$8440 classes 0..2 for provisioned normal arena
// actors. Class 3 is a different rotating selector and is not guessed.
const TABLE=Object.freeze([
 Object.freeze([32,32,32,32,32,32,32,32]),
 Object.freeze([18,22,26,30,34,38,42,46]),
 Object.freeze([2,4,6,8,10,12,14,200])
]);
const byte=v=>Number.isInteger(v)&&v>=0&&v<256;
function profile(rawActionBytes){
 if(!Array.isArray(rawActionBytes)||rawActionBytes.length!==8||!rawActionBytes.every(byte))throw RangeError('eight native action bytes required');
 // $B9FE passes q12 to $BA12. q12 bit7 yields class bit0,
 // q13 bit7 yields class bit1 (q10..q17 form the action bytes).
 const weightClass=(rawActionBytes[2]>>>7)|((rawActionBytes[3]>>>7)<<1);
 if(weightClass===3)return null;
 return {actions:rawActionBytes.map(x=>x&63),weightClass};
}
function chooseSlot(p,draw,rejected=0){
 if(!p||!byte(draw)||!byte(rejected))throw RangeError('validated class and bytes required');
 const weights=TABLE[p.weightClass];
 if(!weights||rejected===255)return null;
 let delta=0,divisor=7,cut=0;
 for(let i=0;i<8;i++)if(rejected&(1<<i))delta+=Math.floor(weights[i]/divisor--);
 for(let i=0;i<8;i++){
  if(rejected&(1<<i))continue;
  cut+=weights[i]+delta;
  if(draw<cut||((255^rejected)>>(i+1))===0)return {slot:i,action:p.actions[i]};
 }
 throw Error('unreachable');
}
function pickAccepted(p,drawByte,allowed){
 if(typeof drawByte!=='function'||typeof allowed!=='function')throw TypeError('native selection dependencies missing');
 let rejected=0;
 for(let pass=0;pass<8;pass++){
  const picked=chooseSlot(p,drawByte(),rejected);
  if(!picked)return null;
  if(allowed(picked))return picked;
  rejected|=1<<picked.slot;
 }
 return null;
}
module.exports={profile,chooseSlot,pickAccepted};
 } 'use strict';
// Research-only adapter for the single measured dungeon battle. Not loaded by the Site.
const {profile,pickAccepted}=module.exports;
const slots=profile([150,2,2,2,2,22,2,22]);
const nativeId=25;
const available=u=>u&&u.hp>0&&u.condition!=='dead';
const blocked=u=>u.battleSeal||u.spellSilenced||u.condition==='silenced';
const digits=n=>String(n).replace(/[0-9]/g,d=>'０１２３４５６７８９'[+d]);
const byte=rng=>Math.floor(256*rng());
function create(base){
 const token={},plans=new Map(),failedMp=new Set();
 const owns=(caster,spellId,enemyPower)=>caster?.nativeId===nativeId&&caster.side==='enemy'&&spellId==='hyado'&&enemyPower===token;
 return {
  reserveEnemy({foes,party,rng}){
   plans.clear();
   if(party.filter(available).length!==1)return;
   for(const actor of foes.filter(u=>u.nativeId===nativeId&&available(u))){
    const choice=pickAccepted(slots,()=>byte(rng),p=>p.action===2||
         p.action===22&&!blocked(actor)&&(actor.mp>=3||!failedMp.has(actor.id)));
    if(choice?.action===22){
     if(actor.mp<3)failedMp.add(actor.id);
     plans.set(actor.id,{type:'spell',id:'hyado',power:token});
    }
   }
  },
  enemyAction({actor}){return plans.get(actor.id)||null;},
  spells:{...base,
   validate(ctx){
    return owns(ctx.caster,ctx.spellId,ctx.enemyPower)?{ok:true,spell:{id:'hyado',name:'ヒャド',mp:3}}:base.validate(ctx);
   },
   cast(ctx){
    const {caster,spellId,enemyPower,emit=()=>{},rng=Math.random,round}=ctx;
    if(!owns(caster,spellId,enemyPower))return base.cast(ctx);
    const targets=ctx.groups.find(g=>g.id==='party')?.members.filter(available)||[];
    if(targets.length!==1)return {ok:false,reason:'out-of-scope',spent:0};
    const spent=caster.mp>=3?3:0;caster.mp-=spent;
    const meta={actor:caster.id,spell:'hyado',name:'ヒャド',spellName:'ヒャド',cost:spent,mp:spent,remainingMp:caster.mp};
    emit('spell-cast',meta);
    if(!spent){emit('spell-fail',{...meta,reason:'mp'});return {ok:false,reason:'mp',spent};}
    if(caster.battleDarkness){emit('effect',{actor:caster.id,lines:['しかし　じゅもんは　かきけされた！']});return {ok:true,spent,affected:[]};}
    const ward=base.special?.ward?.({id:'hyado',caster,target:targets[0],round});
    const target=ward?.target||targets[0];
    if(ward?.reflected)emit('spell-special',{...meta,target:targets[0].id,kind:'reflected',reflectedTo:target.id});
    if(ward?.blocked){emit('spell-special',{...meta,target:target.id,kind:'iron-hit'});return {ok:true,spent,affected:[]};}
    const raw=16+((8*byte(rng))>>8);
    const damage=base.observedSpellDamage?.(target,raw,round??1,'ice',ctx.guardedTargets)??(ctx.guardedTargets?.has(target.id)?Math.floor(raw/2):raw);
    target.hp=Math.max(0,target.hp-damage);
    emit('spell-damage',{...meta,target:target.id,amount:damage,damage,remainingHp:target.hp,lines:[target.name+'は　'+digits(damage)+'のダメージをうけた！！']});
    if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell:'hyado'});}
    return {ok:true,spent,affected:[target.id]};
   }
  }
 };
}
globalThis.DQ3DungeonVampire={create};
 })();
