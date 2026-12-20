/* FC Rev0A monster 7. Ordinary encounters use the actual eight action slots. */
(function(g){'use strict';
 const species=7, spell='mera', cost=2, level=4;
 // Bank 0, monster 7's q10..q17; bits in q12/q13 select weight class 1.
 const raw=Object.freeze([19,147,130,7,19,19,19,19]);
 const weights=Object.freeze([18,22,26,30,34,38,42,46]);
 const active=a=>!!a&&a.hp>0&&a.condition!=='dead';
 const byte=rng=>Math.floor(rng()*256);
 function slot(draw,rejected){
  let bonus=0,d=7,cut=0;
  for(let i=0;i<8;i++)if(rejected&(1<<i))bonus+=Math.floor(weights[i]/d--);
  for(let i=0;i<8;i++)if(!(rejected&(1<<i))){
   cut+=weights[i]+bonus;
   if(draw<cut||((255^rejected)>>(i+1))===0)return i;
  }
  return -1;
 }
 function plan(actor,party,rng){
  if(actor.nativeId!==species||!active(actor))return null;
  const targets=party.filter(active);
  if(!targets.length)return null;
  const hero=party.find(a=>a.id==='hero');
  const canCast=actor.mp>=cost&&!actor.battleSeal&&!actor.spellSilenced&&actor.condition!=='silenced';
  let rejected=0;
  for(let i=0;i<8;i++){
   const j=slot(byte(rng),rejected), op=raw[j]&63;rejected|=1<<j;
   if(op===2)return {type:'attack'};
   if(op===7&&hero?.level>level+5)return {type:'flee'};
   if(op===19&&canCast){
    const draw=byte(rng);
    // Rev0A bank4 $882f/$885b: choose a single conscious target.
    const index=g.DQ3_NATIVE_RULES?.nativeTargetIndex?.(targets.length,draw)??Math.floor(draw*targets.length/256);
    return {type:'spell',id:spell,target:targets[index].id};
   }
  }
  return {type:'attack'};
 }
 function prepare(encounter){
  if(!encounter?.groups?.some(gr=>gr.members?.some(m=>(m.nativeId??gr.nativeId)===species)))return null;
  return {...encounter,groups:encounter.groups.map(gr=>{
   if(!gr.members.some(m=>(m.nativeId??gr.nativeId)===species))return gr;
   return {...gr,members:gr.members.map(m=>(m.nativeId??gr.nativeId)===species
    ?{...m,spells:[...new Set([...(Array.isArray(m.spells)?m.spells:[]),spell])]}:m)};
  })};
 }
 function wrap(rules){
  const previous=rules.enemyAction;
  return {...rules,enemyAction:q=>plan(q.actor,q.party,q.rng)??previous?.(q)};
 }
 const api=Object.freeze({prepare,wrap,plan,slot,raw,weights});
 g.DQ3OrdinaryMage=api;
 if(typeof module!=='undefined')module.exports=api;
})(globalThis);
