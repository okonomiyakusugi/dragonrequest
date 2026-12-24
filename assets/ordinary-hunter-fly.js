/* One confirmed Rev0A enemy in the original ant + Hunter Fly encounter.
 * The engine still owns turn order/status/BGM and player spells. */
(function(g){'use strict';
 const rows=Object.freeze([7,2,2,23,23,2,23,23]);
 const name='ギラ',spell='gira',cost=4;
 const byte=rng=>Math.floor(rng()*256);
 const active=a=>a&&a.hp>0&&a.condition!=='dead';
 function select(draw,mask){
  // Equal native 32/256 slots; removed weights redistribute to each
  // unconstrained slot as original integer division by 7,6,... .
  let bonus=0,d=7;for(let j=0;j<8;j++)if(mask&(1<<j))bonus+=Math.floor(32/d--);
  let bound=0;for(let j=0;j<8;j++)if(!(mask&(1<<j))){
   bound+=32+bonus;if(draw<bound||((255^mask)>>(j+1))===0)return j;
  }
  throw RangeError('No available original Hunter Fly slot');
 }
 const activePair=e=>e?.id==='baharata-approach-fly'&&e?.source?.region==='baharata-approach-west'&&e?.groups?.length===2&&
  e.groups[0].id==='ant'&&e.groups[1].id==='hunter-fly'&&e.groups.every(x=>x.members?.length===1);
 function prepare(encounter,base){
  if(!activePair(encounter)||!base||['validate','cast'].some(k=>typeof base[k]!=='function'))return null;
  const original=encounter.groups[1],one=original.members[0];
  const tagged={...original,nativeId:38,experience:98,gold:25,members:[{...one,nativeId:38,maxHp:30,mp:10,maxMp:10}]};
  const ticket={},reportedLowMp=new Set();
  const accepts=i=>i.caster?.nativeId===38&&i.caster.side==='enemy'&&i.spellId===spell&&i.enemyPower===ticket;
  function enemyAction({actor,party,rng}){
   if(actor.nativeId!==38||!active(actor)||!party.some(active))return null;
   const hero=party.find(x=>x.id==='hero'||x.job==='hero');
   let mask=0;
   for(let i=0;i<8;i++){
    const slot=select(byte(rng),mask);mask|=1<<slot;
    if(rows[slot]===2)return {type:'attack'};
    if(rows[slot]===7){if(Number.isInteger(hero?.level)&&hero.level>19)return {type:'flee'};continue;}
    // Respect the existing battle status protections; do not damage a sealed
    // target through the generic spell-validation bypass used for enemy MP.
    if(actor.battleSeal||actor.spellSilenced||actor.condition==='silenced')continue;
    if(actor.mp<cost){if(reportedLowMp.has(actor.id))continue;reportedLowMp.add(actor.id);}
    return {type:'spell',id:spell,power:ticket};
   }
   return {type:'attack'};
  }
  function validate(ctx){
   return accepts(ctx)?{ok:true,spell:{id:spell,name,mp:cost}}:base.validate(ctx);
  }
  function cast(ctx){
   if(!accepts(ctx))return base.cast(ctx);
   const {caster,emit=()=>{},rng=Math.random,round}=ctx, insufficient=caster.mp<cost;
   const spent=insufficient?0:cost;caster.mp-=spent;
   const meta={actor:caster.id,spell,name,spellName:name,cost:spent,mp:spent,remainingMp:caster.mp};
   emit('spell-cast',meta);
   if(insufficient){emit('spell-fail',{...meta,reason:'mp'});return {ok:false,reason:'mp',spent};}
   if(caster.battleDarkness){
    emit('effect',{actor:caster.id,lines:['しかし　じゅもんは　かきけされた！']});return {ok:true,spent,affected:[]};
   }
   const affected=[];
   for(const u of ctx.groups.find(g=>g.id==='party')?.members.filter(active)||[]){
    const w=base.special?.ward?.({id:spell,caster,target:u,round});
    if(w?.reflected)emit('spell-special',{...meta,target:u.id,kind:'reflected',reflectedTo:w.target?.id});
    const target=w?.target||u;
    if(w?.blocked){emit('spell-special',{...meta,target:target.id,kind:'iron-hit'});continue;}
    const raw=10+((8*byte(rng))>>8),amount=base.observedSpellDamage?.(target,raw,round??1,'fire',ctx.guardedTargets)??raw;
    const printed=String(amount).replace(/[0-9]/g,n=>'０１２３４５６７８９'[Number(n)]);
    target.hp=Math.max(0,target.hp-amount);affected.push(target.id);
    emit('spell-damage',{...meta,target:target.id,damage:amount,amount,remainingHp:target.hp,lines:[target.name+'は　'+printed+'のダメージをうけた！！']});
    if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell});}
   }
   return {ok:true,spent,affected};
  }
  return {encounter:{...encounter,groups:[{...encounter.groups[0],experience:110,gold:25},tagged]},rules:{enemyAction,spells:{...base,validate,cast}}};
 }
 const api=Object.freeze({prepare,select});
 g.DQ3OrdinaryHunterFly=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
