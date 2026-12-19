/* SFC-inspired automatic healing. The existing spell rules own MP and healing. */
(()=>{'use strict';
const living=u=>u.hp>0&&u.condition!=='dead';
const deficit=u=>living(u)?Math.max(0,(Number(u.maxHp)||0)-u.hp):0;
function heal({party=[],rng=Math.random}={}){
 let rows=party.map(u=>({...u}));
 const casts=[],sum=()=>rows.reduce((n,u)=>n+deficit(u),0),initial=sum();
 let spent=0,blocked='no-magic';
 const rules=globalThis.DQ3FieldSpells;
 if(initial&&rules){
  const casters=rows.flatMap((u,i)=>!living(u)||rules.whyUnavailable(u)||u.spellSilenced||['sleep','asleep','silenced'].includes(u.condition)?[]:
   rules.list(u).filter(s=>(s.effect==='heal'||s.effect==='healAllHP')&&(s.target==='party'||s.target==='member')&&s.mp>0&&(s.effect==='healAllHP'||s.min>0)).map(s=>({i,s})));
  if(casters.length)blocked='no-mp';
  while(sum()>0){
   let best=null;
   for(const {i,s} of casters){
    const caster=rows[i];if(!(caster.mp>=s.mp))continue;
    for(const target of s.target==='party'?[null]:rows){
     const gain=u=>Math.min(deficit(u),s.effect==='healAllHP'?Infinity:s.min);
     const hp=target?gain(target):rows.reduce((n,u)=>n+gain(u),0);
     if(!hp)continue;
     if(!best||hp*best.s.mp>best.hp*s.mp||(hp*best.s.mp===best.hp*s.mp&&(s.mp<best.s.mp||(s.mp===best.s.mp&&caster.mp>best.caster.mp))))best={caster,s,target,hp};
    }
   }
   if(!best)break;
   const {caster,s,target}=best,before=sum();
   const result=rules.cast({party:rows,casterId:caster.id,spellId:s.id,targetId:target?.id,rng});
   if(!result.ok)break;
   const gain=before-result.party.reduce((n,u)=>n+deficit(u),0);
   if(!(gain>0&&result.cost>0))break;
   rows=result.party;spent+=result.cost;
   casts.push({casterId:caster.id,spellId:s.id,targetId:target?.id,cost:result.cost,healed:gain});
  }
 }
 const remaining=sum(),healed=initial-remaining;
 const reason=!initial?(rows.some(living)?'already-full':'no-living'):!remaining?'full':healed?'partial':blocked;
 return {party:rows,casts,spent,healed,remaining,reason};
}
const api=Object.freeze({heal});globalThis.DQ3FieldHeal=api;
if(typeof module!=='undefined')module.exports=api;
})();
