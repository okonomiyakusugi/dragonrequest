/* Career perk: choose two spells, each with its own target and effective cost. */
(function(g){
'use strict';
const blocked=new Set(['rura','madante','megante','astron','moshas','doragoramu','parupunte']);
const allowed=id=>typeof id==='string'&&!blocked.has(id);
const eligible=actor=>actor?.side!=='enemy'&&g.DQ3JobMastery?.info('sage',actor?.masteryWins?.sage)?.rank===8;
function validate(actor,cmd,check){
 if(!cmd?.secondSpell)return check(actor,cmd);
 const second=cmd.secondSpell;
 if(!eligible(actor)||!allowed(cmd.spell)||!allowed(second.spell)||second.secondSpell)return {ok:false,reason:'dual-unavailable'};
 const first={...cmd,secondSpell:undefined};
 const v=check(actor,first);
 if(!v?.ok||!Number.isInteger(v.spell?.mp))return v??{ok:false,reason:'first'};
 const next={...actor,mp:actor.mp-v.spell.mp};
 const w=check(next,{type:'spell',actor:actor.id,...second,secondSpell:undefined});
 if(!w?.ok||!Number.isInteger(w.spell?.mp))return w??{ok:false,reason:'second'};
 return {...v,totalMp:v.spell.mp+w.spell.mp};
}
function play(actor,cmd,groups,check,cast,active,context={}){
 if(!cmd?.secondSpell)return cast(actor,cmd);
 if(!eligible(actor))return;
 const first={...cmd,secondSpell:undefined,noLinkEcho:true};
 const second={type:'spell',actor:actor.id,...cmd.secondSpell,secondSpell:undefined,noLinkEcho:true};
 const living=()=>groups.some(g=>g.members.some(x=>x.hp>0));
 const redirect=c=>{
  if(!c.group)return c;
  const gr=groups.find(g=>g.id===c.group);
  if(gr?.members.some(x=>x.hp>0))return c;
  const next=groups.find(g=>g.members.some(x=>x.hp>0));
  return next?{...c,group:next.id,target:c.target?next.members.find(x=>x.hp>0)?.id:undefined}:c;
 };
 const recipe=recipeFor(first.spell,second.spell);
 if(recipe&&context.emit&&context.rng){
  if(!actor.hp||!living()||actor.battleConfused||Number.isInteger(actor.battleSleep)||['sleep','asleep','paralyzed','confused','dead','silenced'].includes(actor.condition)||active&&!active(actor))return;
  const a=redirect(first),b=redirect(second),plan=validate(actor,{...a,secondSpell:b},check);
  if(plan?.ok)return fuse(actor,recipe,groups,plan.totalMp,context);
  return;
 }
 let out;
 for(const selected of [first,second]){
  if(!actor.hp||!living()||actor.battleConfused||Number.isInteger(actor.battleSleep)||['sleep','asleep','paralyzed','confused','dead','silenced'].includes(actor.condition)||active&&!active(actor))break;
  const c=redirect(selected);
  if(!check(actor,c)?.ok)break;
  out=cast(actor,c);
  if(out?.departure||out?.interruptRound)break;
 }
 return out;
}
const recipes=Object.freeze({
 'mahyadedos+meragaia':{id:'giga-medroa',name:'ギガメドローア',min:380,max:460,all:true},
 'meragaia+meragaia':{id:'five-bombs',name:'５ボムズ',min:120,max:160,hits:5,element:'fire'},
 'gigadein+gigadein':{id:'jigospark-fusion',name:'ジゴスパーク',min:400,max:480,all:true,element:'lightning'}
});
const recipeFor=(a,b)=>recipes[[a,b].sort().join('+')]??null;
function fuse(actor,recipe,groups,mp,{rng,emit,round=1}){
 if(actor.mp<mp)return {ok:false,spent:0};
 actor.mp-=mp;
 const meta={actor:actor.id,spell:recipe.id,name:recipe.name,spellName:recipe.name,cost:mp,remainingMp:actor.mp};
 emit('spell-cast',meta);
 if(actor.battleDarkness||(actor.battleBlackFogUntil??0)>=round){
  emit('spell-fail',{...meta,reason:'darkness',lines:['しかし　じゅもんは　かきけされた！']});return {ok:true,spent:mp};
 }
 const alive=()=>groups.flatMap(x=>x.members).filter(x=>x.hp>0);
 const recipients=recipe.all?alive():null, count=recipe.all?recipients.length:recipe.hits;
 for(let i=0;i<count&&actor.hp>0;i++){
  const live=alive();if(!live.length)break;
  const incoming=recipe.all?recipients[i]:live[Math.floor(rng()*live.length)];
  if(!incoming?.hp)continue;
  const ward=g.DQ3SpecialSpells?.ward({id:recipe.id,caster:actor,target:incoming,round});
  const target=ward?.target??incoming;
  if(ward?.reflected)emit('spell-special',{...meta,target:incoming.id,kind:'reflected',reflectedTo:target.id});
  if(ward?.blocked){emit('spell-special',{...meta,target:target.id,kind:'iron-hit'});continue;}
  if(recipe.element&&g.DQ3BattleResistance?.resists(target,recipe.element,rng)){
   emit('spell-fail',{...meta,target:target.id,reason:'resisted'});continue;
  }
  const raw=recipe.min+Math.floor(rng()*(recipe.max-recipe.min+1));
  const powered=g.DQ3JobMastery?.boosted(actor,'magic',raw)??raw;
  const reduced=g.DQ3BattleSpells?.mitigateMagic(target,powered,round,recipe.element)??powered;
  const damage=g.DQ3_WAR_RESEARCH?.stanceDamage(target,reduced,round)??reduced;
  target.hp=Math.max(0,target.hp-damage);
  emit('spell-damage',{...meta,target:target.id,damage,amount:damage,remainingHp:target.hp});
  if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell:recipe.id});if(g.DQ3_LINK_SUPPORT?.onKnockout(target,round))emit('spell-status',{...meta,target:target.id,condition:'revived',status:'revived',remainingHp:target.hp});}
 }
 return {ok:true,spent:mp};
}
g.DQ3DualCast=Object.freeze({eligible,allowed,validate,play,recipeFor});
})(globalThis);
