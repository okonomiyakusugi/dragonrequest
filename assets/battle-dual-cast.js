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
 const candidate=recipeFor(first.spell,second.spell);
 const recipe=candidate?.effect&&!candidate.enemyEffect&&(first.group||second.group)?null:candidate;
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
 'gigadein+gigadein':{id:'jigospark-fusion',name:'ジゴスパーク',min:400,max:480,all:true,element:'lightning'},
 "hyado+mera":{"id":"petit-medroa","name":"プチメドローア","min":36,"max":48,"all":true},
 "gira+mera":{"id":"flame-wave","name":"ひのなみ","min":28,"max":38,"all":true,"element":"fire"},
 "gira+io":{"id":"burst-flame","name":"ばくえん","min":36,"max":48,"all":true,"element":"fire"},
 "bagi+hyado":{"id":"cold-wind","name":"こごえるかぜ","min":38,"max":52,"all":true,"element":"ice"},
 "bagi+bagi":{"id":"whirlwind","name":"つむじかぜ","min":27,"max":37,"all":true,"element":"wind"},
 "hyado+hyado":{"id":"ice-needle","name":"アイスニードル","min":27,"max":35,"hits":2,"element":"ice"},
 "mera+mera":{"id":"flame-double","name":"メラバースト","min":18,"max":26,"all":true,"element":"fire"},
 "bagi+dein":{"id":"lightning-gale","name":"かみなりのかぜ","min":49,"max":65,"all":true,"element":"lightning"},
 "dolma+mera":{"id":"dark-flame","name":"やみのほのお","min":39,"max":53,"all":true,"element":"dark"},
 "io+io":{"id":"double-blast","name":"イオバースト","min":36,"max":48,"all":true,"element":"fire"},
 "hyadaruko+merami":{"id":"medroa-fusion","name":"メドローア","min":112,"max":148,"all":true},
 "bagima+begirama":{"id":"fire-tornado","name":"かえんのうず","min":69,"max":94,"all":true,"element":"fire"},
 "bagima+hyadaruko":{"id":"ice-tornado","name":"こおりのうず","min":79,"max":105,"all":true,"element":"ice"},
 "begirama+iora":{"id":"blast-flame","name":"ばくねつは","min":92,"max":119,"all":true,"element":"fire"},
 "hyado+raidein":{"id":"ice-lightning","name":"こおりいなずま","min":88,"max":115,"all":true,"element":"lightning"},
 "mahyado+merazoma":{"id":"mega-medroa","name":"メガメドローア","min":235,"max":295,"all":true},
 "begiragon+ionazun":{"id":"hell-flame","name":"ごうかばくれつ","min":242,"max":304,"all":true,"element":"fire"},
 "bagicross+mahyado":{"id":"blizzard","name":"ブリザード","min":221,"max":280,"all":true,"element":"ice"},
 "bagicross+raidein":{"id":"storm-fusion","name":"サンダーストーム","min":185,"max":235,"all":true,"element":"lightning"},
 "bagimucho+gigadein":{"id":"giga-storm","name":"ギガストーム","min":350,"max":430,"all":true,"element":"lightning"},
 "dolmadon+dolmadon":{"id":"dark-nova","name":"ダークノヴァ","min":500,"max":600,"all":true,"element":"dark"},
 "behoimi+hoimi":{"id":"heal-wind","name":"いやしのかぜ","effect":"heal","min":40,"max":55},
 "behoim+behoimi":{"id":"heal-light","name":"いやしのひかり","effect":"heal","min":95,"max":120},
 "behoim+behoma":{"id":"heal-storm","name":"いやしのあらし","effect":"heal","min":180,"max":220},
 "behomazun+zaorik":{"id":"holy-miracle","name":"せいなるきせき","effect":"reviveHeal","min":0,"max":0},
 "kiarik+kiary":{"id":"clean-wind","name":"きよめのかぜ","effect":"cleanPoison","min":0,"max":0},
 "mahori+zameha":{"id":"clear-mist","name":"クリアミスト","effect":"cleanMind","min":0,"max":0},
 "sukara+sukuruto":{"id":"iron-guard","name":"てっぺきのまもり","effect":"defense","min":0,"max":0},
 "fubahha+magicbarrier":{"id":"magic-veil","name":"まほうのベール","effect":"wards","min":0,"max":0},
 "baikiruto+piorimu":{"id":"hero-aura","name":"ちからのオーラ","effect":"aura","min":0,"max":0},
 "mahori+mahoutora":{"id":"mana-spring","name":"まりょくのいずみ","effect":"mpSpring","enemyEffect":true},
 "bashirura+nifram":{"id":"dimension-gate","name":"じげんのとびら","effect":"dimension","enemyEffect":true},
 "manusa+rariho":{"id":"dream-mist","name":"ゆめまぼろし","effect":"dream","enemyEffect":true},
 "mahotone+rukani":{"id":"absolute-seal","name":"まふうじののろい","effect":"sealBreak","enemyEffect":true},
 "bomios+piorimu":{"id":"time-wind","name":"ときのかぜ","effect":"timeWind","enemyEffect":true},
 "magicbarrier+mahocanta":{"id":"mirror-party","name":"まほうのかがみ","effect":"mirror"},
 "zaki+zameha":{"id":"dead-awaken","name":"ししゃのめざめ","effect":"reviveHalf","enemyEffect":true},
 "kiary+nifram":{"id":"purifying-wind","name":"せいなるかぜ","effect":"cleanAll","enemyEffect":true}
});
const recipeFor=(a,b)=>recipes[[a,b].sort().join('+')]??null;
function fuse(actor,recipe,groups,mp,{rng,emit,round=1,party=[]}){
 if(actor.mp<mp)return {ok:false,spent:0};
 actor.mp-=mp;
 const meta={actor:actor.id,spell:recipe.id,name:recipe.name,spellName:recipe.name,cost:mp,remainingMp:actor.mp};
 emit('spell-cast',meta);
 if(actor.battleDarkness||(actor.battleBlackFogUntil??0)>=round){
  emit('spell-fail',{...meta,reason:'darkness',lines:['しかし　じゅもんは　かきけされた！']});return {ok:true,spent:mp};
 }
 if(recipe.effect){
  const clean=(t,kind)=>{
   let changed=false;
   const previous=t.condition;
   const flags=kind==='cleanAll'?['battleSleep','battleSeal','spellSilenced','battleConfused','blinded','battleLinkPoison']:kind==='cleanMind'?['battleSleep','battleSeal','spellSilenced','battleConfused','blinded']:kind==='cleanPoison'?['battleLinkPoison']:[];
   const conditions=kind==='cleanAll'?['sleep','asleep','silenced','confused','blind','poison','paralyzed']:kind==='cleanMind'?['sleep','asleep','silenced','confused','blind']:['poison','paralyzed'];
   if(conditions.includes(t.condition)){t.condition='normal';changed=true;}
   for(const k of flags)if(Object.hasOwn(t,k)){delete t[k];changed=true;}
   if(changed)emit('spell-status',{...meta,target:t.id,condition:'normal',status:'cured',previous});
  };
  const buff=(t,k,n,cap)=>{
   const baseKey='battleBase'+k[0].toUpperCase()+k.slice(1);
   t[baseKey]??=Number(t[k])||0;
   const old=Number(t[k])||0;
   t[k]=Math.max(old,Math.min(cap,old+Math.floor(t[baseKey]*n/100)));
   if(t[k]>old)emit('spell-buff',{...meta,target:t.id,stat:k,amount:t[k]-old,delta:t[k]-old});
  };
  for(const t of party){
   if(!t.hp){
    if(recipe.effect==='reviveHeal'||recipe.effect==='reviveHalf'){
     t.hp=recipe.effect==='reviveHalf'?Math.max(1,Math.floor(t.maxHp/2)):t.maxHp;t.condition='normal';delete t.battleSleep;delete t.battleSeal;delete t.spellSilenced;delete t.battleConfused;delete t.blinded;delete t.battleLinkPoison;
     emit('spell-status',{...meta,target:t.id,condition:'revived',status:'revived',remainingHp:t.hp});
    }
    continue;
   }
   if(recipe.effect==='heal'||recipe.effect==='reviveHeal'){
    const raw=recipe.effect==='reviveHeal'?t.maxHp:recipe.min+Math.floor(rng()*(recipe.max-recipe.min+1));
    const n=g.DQ3JobMastery?.boosted(actor,'healing',raw)??raw, old=t.hp;
    t.hp=Math.max(old,Math.min(t.maxHp,t.hp+n));
    emit('spell-heal',{...meta,target:t.id,amount:t.hp-old,healed:t.hp-old,remainingHp:t.hp});
   }else if(['cleanMind','cleanPoison','cleanAll'].includes(recipe.effect))clean(t,recipe.effect);
   else if(recipe.effect==='mpSpring'){
    const old=t.mp??0,cap=t.maxMp??old;
    t.mp=Math.max(old,Math.min(cap,old+Math.max(10,Math.floor(cap*.30))));
    if(t.mp>old)emit('hd-mp-restored',{...meta,actor:t.id,amount:t.mp-old,remainingMp:t.mp});
   }else if(recipe.effect==='timeWind')buff(t,'agility',100,255);
   else if((t.battleLinkDampen??0)>=round){emit('spell-fail',{...meta,target:t.id,reason:'dampened'});continue;}
   else if(recipe.effect==='defense')buff(t,'defense',100,Math.min(999,(t.battleBaseDefense??t.defense)*3));
   else if(recipe.effect==='aura'){
    buff(t,'attack',50,Math.min(999,(t.battleBaseAttack??t.attack)*2));
    buff(t,'agility',50,255);
   }else if(recipe.effect==='mirror'){
    t.battleMirror=true;
    t.battleMagicWardUntil=Math.max(t.battleMagicWardUntil??0,round+3);
    t.battleMagicWardStages=Math.max(1,t.battleMagicWardStages??0);
    emit('spell-special',{...meta,target:t.id,kind:'reflect'});
   }else if(recipe.effect==='wards'){
    if(!t.battleBreathWard){t.battleBreathWard=true;emit('spell-buff',{...meta,target:t.id,stat:'breathWard',amount:1,delta:1});}
    const last=t.battleMagicWardUntil??0;
    t.battleMagicWardUntil=Math.min(round+7,Math.max(round,last)+3);
    t.battleMagicWardStages=last>=round?Math.min(2,(t.battleMagicWardStages||1)+1):1;
    emit('spell-buff',{...meta,target:t.id,stat:'magicWard',amount:1,delta:1});
   }
  }
  // Forbidden combinations intentionally ignore normal resistance tiers, but not damage-free Astron.
  if(recipe.enemyEffect&&['dimension','dream','sealBreak','timeWind'].includes(recipe.effect)){
   for(const target of groups.flatMap(gr=>gr.members).filter(t=>t.hp>0)){
    if(g.DQ3SpecialSpells?.immune(target,round))continue;
    if(recipe.effect==='dimension'){
     if(g.DQ3MedalCombat?.boss(target)){
      const damage=Math.min(target.hp,Math.max(1,Math.floor(target.maxHp/4)));
      target.hp-=damage;emit('spell-damage',{...meta,target:target.id,damage,amount:damage,remainingHp:target.hp});
      if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell:recipe.id});}
     }else{
      target.hp=0;target.fled=true;emit('spell-banish',{...meta,target:target.id,status:'banished',remainingHp:0});emit('knockout',{actor:target.id,spell:recipe.id,banished:true});
     }
    }else if(recipe.effect==='dream'){
     target.battleSleep=4;target.blinded=true;
     emit('spell-status',{...meta,target:target.id,condition:'blind'});
     emit('spell-status',{...meta,target:target.id,condition:'sleep'});
    }else if(recipe.effect==='sealBreak'){
     target.battleSeal=true;emit('spell-status',{...meta,target:target.id,condition:'silenced'});
     target.battleBaseDefense??=target.defense;
     const old=target.defense;target.defense=Math.floor(old/4);
     if(old!==target.defense)emit('spell-buff',{...meta,target:target.id,stat:'defense',amount:target.defense-old,delta:target.defense-old});
    }else{
     target.battleBaseAgility??=target.agility;
     const old=target.agility;target.agility=0;
     if(old)emit('spell-buff',{...meta,target:target.id,stat:'agility',amount:-old,delta:-old});
    }
   }
  }
  return {ok:true,spent:mp};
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
g.DQ3DualCast=Object.freeze({eligible,allowed,validate,play,recipeFor,recipes});
})(globalThis);
