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
 "kiary+nifram":{"id":"purifying-wind","name":"せいなるかぜ","effect":"cleanAll","enemyEffect":true},
 "io+mera":{"id":"flame-flower","name":"ほのおのはな","min":31,"max":43,"all":true,"element":"fire"},
 "bagi+mera":{"id":"flame-gale","name":"ほのおのかぜ","min":27,"max":39,"all":true,"element":"fire"},
 "dein+mera":{"id":"heat-lightning","name":"ねつらい","min":46,"max":62,"all":true,"element":"lightning"},
 "hyado+io":{"id":"ice-blast","name":"こおりばくは","min":44,"max":58,"all":true,"element":"ice"},
 "dein+hyado":{"id":"frost-lightning","name":"ひょうらい","min":61,"max":80,"all":true,"element":"lightning"},
 "gira+hyado":{"id":"hot-cold-wave","name":"ねつれいは","min":45,"max":60,"all":true},
 "bagi+gira":{"id":"flame-whirl","name":"かえんせんぷう","min":39,"max":51,"all":true,"element":"fire"},
 "dein+gira":{"id":"thunder-flame","name":"ほのおいなずま","min":58,"max":74,"all":true,"element":"lightning"},
 "bagi+io":{"id":"explosive-wind","name":"ばくれつふう","min":42,"max":56,"all":true,"element":"wind"},
 "dein+io":{"id":"explosive-bolt","name":"ばくれつらい","min":61,"max":77,"all":true,"element":"lightning"},
 "dolma+hyado":{"id":"black-ice","name":"こくひょう","min":65,"max":83,"all":true,"element":"dark"},
 "bagi+dolma":{"id":"shadow-gale","name":"やみあらし","min":49,"max":66,"all":true,"element":"dark"},
 "dein+dolma":{"id":"shadow-bolt","name":"やみいなずま","min":67,"max":84,"all":true,"element":"dark"},
 "gira+merami":{"id":"flame-spiral","name":"かえんらせん","min":94,"max":115,"all":true,"element":"fire"},
 "dein+merami":{"id":"burning-bolt","name":"しゃくねつらい","min":115,"max":150,"all":true,"element":"lightning"},
 "bagima+merami":{"id":"flame-tempest","name":"かえんのあらし","min":119,"max":151,"all":true,"element":"fire"},
 "iora+merami":{"id":"flare-bomb","name":"フレアボム","min":135,"max":166,"all":true,"element":"fire"},
 "hyadaruko+iora":{"id":"frost-bomb","name":"フロストボム","min":99,"max":135,"all":true,"element":"ice"},
 "bagima+iora":{"id":"blast-storm","name":"ばくふうのあらし","min":94,"max":122,"all":true,"element":"wind"},
 "dolcuma+merami":{"id":"shadow-flare","name":"シャドウフレア","min":137,"max":177,"all":true,"element":"dark"},
 "hyadaruko+raidein":{"id":"thunder-frost","name":"ひょうらいは","min":125,"max":157,"all":true,"element":"ice"},
 "ionazun+merazoma":{"id":"volcanic-blast","name":"ボルケーノ","min":286,"max":353,"all":true,"element":"fire"},
 "bagicross+merazoma":{"id":"flame-cyclone","name":"フレアサイクロン","min":248,"max":310,"all":true,"element":"fire"},
 "dolmoa+raidein":{"id":"dark-thunder","name":"ダークサンダー","min":215,"max":265,"all":true,"element":"dark"},
 "iogrande+mahyadedos":{"id":"crystal-explosion","name":"クリスタルボム","min":420,"max":510,"all":true,"element":"ice"},
 "gigadein+meragaia":{"id":"sun-lightning","name":"たいようのいかり","min":460,"max":550,"all":true,"element":"lightning"},
 "dolmadon+gigadein":{"id":"dark-judgement","name":"やみのしんぱん","min":485,"max":580,"all":true,"element":"dark"},
 "bagimucho+mahyadedos":{"id":"ice-tempest","name":"ひょうがのあらし","min":370,"max":445,"all":true,"element":"ice"},
 "hyado+mahyado":{"id":"ice-pillar","name":"こおりのはしら","min":125,"max":165,"all":true,"element":"ice"},
 "mera+meragaia":{"id":"red-lotus","name":"ぐれんのほのお","min":275,"max":340,"all":true,"element":"fire"},
 "mahotone+manusa":{"id":"blind-seal","name":"くらやみのふうじ","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["blind","seal"]}]},
 "mahotone+rariho":{"id":"sleep-seal","name":"まふうじのねむり","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["sleep","seal"]}]},
 "manusa+medapani":{"id":"chaos-mist","name":"こんらんのきり","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["confuse","blind"]}]},
 "medapani+rariho":{"id":"chaos-dream","name":"あくむのきり","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["confuse","sleep"]}]},
 "mahotone+medapani":{"id":"chaos-seal","name":"まかいののろい","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["confuse","seal"]}]},
 "rukanan+rukani":{"id":"armor-break","name":"アーマーブレイク","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"zero","stat":"defense"}]},
 "bomios+rukani":{"id":"binding-curse","name":"きんばくののろい","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"zero","stat":"defense"},{"side":"enemy","op":"zero","stat":"agility"}]},
 "mahotone+mahoutora":{"id":"magic-erasure","name":"まりょくけし","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"zero","stat":"mp"},{"side":"enemy","op":"status","flags":["seal"]},{"side":"ally","op":"mp","pct":15}]},
 "mahoutora+mahoutora":{"id":"boundless-mana","name":"むげんのマナ","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"mp","pct":50}]},
 "hoimi+mahoutora":{"id":"life-mana","name":"いのちとマナ","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"heal","pct":15},{"side":"ally","op":"mp","pct":15}]},
 "magicbarrier+mahotone":{"id":"spell-guard","name":"まふうじのたて","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["seal"]},{"side":"ally","op":"ward","magic":1}]},
 "fubahha+manusa":{"id":"phantom-guard","name":"まぼろしのたて","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["blind"]},{"side":"ally","op":"guard"}]},
 "fubahha+sukara":{"id":"dragon-guard","name":"りゅうのまもり","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"buff","stat":"defense","pct":100},{"side":"ally","op":"ward","breath":true}]},
 "magicbarrier+sukuruto":{"id":"great-bastion","name":"てっぺきのけっかい","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"buff","stat":"defense","pct":100},{"side":"ally","op":"ward","magic":1}]},
 "magicbarrier+piorimu":{"id":"wind-guard","name":"かぜのけっかい","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"buff","stat":"agility","pct":100},{"side":"ally","op":"ward","magic":1}]},
 "baikiruto+sukara":{"id":"warrior-aura","name":"たたかいのオーラ","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"buff","stat":"attack","pct":100},{"side":"ally","op":"buff","stat":"defense","pct":100}]},
 "baikiruto+sukuruto":{"id":"army-aura","name":"ぐんしんのいぶき","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"buff","stat":"attack","pct":75},{"side":"ally","op":"buff","stat":"defense","pct":75}]},
 "baikiruto+mahoutora":{"id":"soul-power","name":"マナのちから","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"buff","stat":"attack","pct":100},{"side":"ally","op":"mp","pct":20}]},
 "magicbarrier+magicbarrier":{"id":"great-ward","name":"だいまほうのたて","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"ward","magic":2}]},
 "fubahha+fubahha":{"id":"divine-shell","name":"ぜったいのまもり","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"ward","breath":true},{"side":"ally","op":"guard"}]},
 "mahocanta+mahocanta":{"id":"mirror-wall","name":"かがみのかべ","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"mirror"}]},
 "hoimi+zameha":{"id":"morning-light","name":"あさひのひかり","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"heal","pct":15},{"side":"ally","op":"clean","flags":["sleep"]}]},
 "behoimi+kiary":{"id":"poison-heal","name":"いのちのいぶき","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"heal","pct":30},{"side":"ally","op":"clean","flags":["poison"]}]},
 "behoimi+kiarik":{"id":"paralysis-heal","name":"かっせいのかぜ","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"heal","pct":30},{"side":"ally","op":"clean","flags":["paralysis"]}]},
 "hoimi+zaoral":{"id":"angel-breeze","name":"てんしのかぜ","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"revive","pct":50},{"side":"ally","op":"heal","pct":10}]},
 "zaorik+zaorik":{"id":"angel-miracle","name":"てんしのきせき","effect":"multi","enemyEffect":true,"steps":[{"side":"ally","op":"revive","pct":100}]},
 "behomalar+zaraki":{"id":"life-exchange","name":"いのちのこうかん","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"damagePct","pct":20},{"side":"ally","op":"heal","pct":30}]},
 "zaki+zaraki":{"id":"death-verdict","name":"しのせんこく","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"deathOrPct","pct":33}]},
 "hoimi+rariho":{"id":"dream-healing","name":"ゆめのいやし","effect":"multi","enemyEffect":true,"steps":[{"side":"enemy","op":"status","flags":["sleep"]},{"side":"ally","op":"heal","pct":20}]}
});
const manaUsed=new WeakSet();
const recipeFor=(a,b)=>recipes[[a,b].sort().join('+')]??null;
function fuse(actor,recipe,groups,mp,{rng,emit,round=1,party=[]}){
 if(actor.mp<mp)return {ok:false,spent:0};
 const boundless=recipe.id==='boundless-mana',price=Math.max(1,Math.floor(actor.maxHp/2));
 if(boundless&&(manaUsed.has(party)||actor.hp<=price)){
  emit('effect',{actor:actor.id,lines:[actor.name+'は　'+recipe.name+'を　こころみた！',manaUsed.has(party)?'しかし　もう　ちからが　のこっていない！':'しかし　いのちが　たりない！']});
  return {ok:false,spent:0};
 }
 actor.mp-=mp;
 const meta={actor:actor.id,spell:recipe.id,name:recipe.name,spellName:recipe.name,cost:mp,remainingMp:actor.mp};
 emit('spell-cast',meta);
 if(actor.battleDarkness||(actor.battleBlackFogUntil??0)>=round){
  emit('spell-fail',{...meta,reason:'darkness',lines:['しかし　じゅもんは　かきけされた！']});return {ok:true,spent:mp};
 }
 if(boundless){
  manaUsed.add(party);actor.hp-=price;
  emit('spell-damage',{...meta,target:actor.id,damage:price,amount:price,remainingHp:actor.hp,lines:[actor.name+'は　いのちを　けずった！','HPが　'+price+'　へった！']});
 }
 if(recipe.effect==='multi'){
  const allFoes=groups.flatMap(gr=>gr.members);
  const foes=allFoes.filter(u=>!(u.abyssGuard===true&&(u.abyssLight!==true||u.abyssSecondGuard===true)));
  for(const u of allFoes)if(!foes.includes(u)&&recipe.steps?.some(s=>s.side==='enemy'))emit('abyss-block',{...meta,target:u.id});
  const full=(target,flag)=>{const old=target[flag]??0;const cap=flag==='hp'?target.maxHp:target.maxMp??old;return {old,cap};};
  const state=(target,condition,extra={})=>emit('spell-status',{...meta,target:target.id,condition,...extra});
  const stat=(target,key,value)=>{
   if(key!=='mp'){const saved='battleBase'+key[0].toUpperCase()+key.slice(1);target[saved]??=target[key];}
   const old=target[key]??0;target[key]=value;
   if(key==='mp'&&old!==value)emit('spell-drain-mp',{...meta,target:target.id,amount:old-value,remainingMp:value,gained:0,casterMp:actor.mp});
   else if(old!==value)emit('spell-buff',{...meta,target:target.id,stat:key,amount:value-old,delta:value-old});
  };
  const hit=(target,damage)=>{
   target.hp=Math.max(0,target.hp-damage);
   emit('spell-damage',{...meta,target:target.id,damage,amount:damage,remainingHp:target.hp});
   if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell:recipe.id});}
  };
  for(const step of recipe.steps){
   for(const target of step.side==='ally'?party:foes){
    if(step.op==='revive'){
     if(!target.hp){target.hp=Math.max(1,Math.floor(target.maxHp*step.pct/100));g.DQ3BattleSpells.clearRevivalStatus(target);state(target,'revived',{status:'revived',remainingHp:target.hp});}
     continue;
    }
    if(!target.hp||step.side==='enemy'&&g.DQ3SpecialSpells?.immune(target,round))continue;
    switch(step.op){
     case 'heal':case 'mp':{
      const k=step.op==='heal'?'hp':'mp', {old,cap}=full(target,k);
      target[k]=Math.max(old,Math.min(cap,old+Math.max(1,Math.floor(cap*step.pct/100))));
      const n=target[k]-old;
      if(n&&k==='mp')emit('hd-mp-restored',{...meta,actor:target.id,amount:n,remainingMp:target.mp});
      else if(n)emit('spell-heal',{...meta,target:target.id,amount:n,healed:n,remainingHp:target.hp});
      break;
     }
     case 'zero':stat(target,step.stat,0);break;
     case 'buff':{
      if((target.battleLinkDampen??0)>=round)break;
      const k=step.stat,bk='battleBase'+k[0].toUpperCase()+k.slice(1);
      target[bk]??=target[k];
      if(k==='attack'){
       const prior=target.battleAttackScale??(target[bk]>0?Math.max(100,Math.round(target[k]*100/target[bk])):100);
       target.battleAttackScale=Math.min(200,prior+step.pct);
      }
      const limit=k==='agility'?(999):Math.min(1999,target[bk]*(k==='attack'?2:3));
      stat(target,k,Math.max(target[k],Math.min(limit,target[k]+Math.floor(target[bk]*step.pct/100))));break;
     }
     case 'status':
      for(const flag of step.flags){
       if(flag==='blind'){target.blinded=true;state(target,'blind');}
       else if(flag==='seal'){target.battleSeal=true;state(target,'silenced');}
       else if(flag==='sleep'){target.battleSleep=4;state(target,'sleep');}
       else if(flag==='confuse'){target.battleConfused=true;state(target,'confused');}
      }break;
     case 'clean':{
      let changed=false;const previous=target.condition;
      for(const flag of step.flags){
       const k={sleep:'battleSleep',poison:'battleLinkPoison',paralysis:null}[flag];
       if(k&&Object.hasOwn(target,k)){delete target[k];changed=true;}
       if(target.condition===flag||flag==='sleep'&&target.condition==='asleep'||flag==='paralysis'&&target.condition==='paralyzed'){target.condition='normal';changed=true;}
      }
      if(changed)state(target,'normal',{status:'cured',previous});break;
     }
     case 'ward':
      if((target.battleLinkDampen??0)>=round)break;
      if(step.breath){target.battleBreathWard=true;emit('spell-buff',{...meta,target:target.id,stat:'breathWard',amount:1,delta:1});}
      if(step.magic){target.battleMagicWardUntil=Math.min(round+7,Math.max(round,target.battleMagicWardUntil??round)+3);target.battleMagicWardStages=Math.max(step.magic,target.battleMagicWardStages??0);emit('spell-buff',{...meta,target:target.id,stat:'magicWard',amount:1,delta:1});}break;
     case 'mirror':target.battleMirror=true;emit('spell-special',{...meta,target:target.id,kind:'reflect'});break;
     case 'guard':target.battleGreatGuard=round;emit('effect',{...meta,target:target.id,lines:[target.name+'は　ダメージから','まもられた！']});break;
     case 'deathOrPct':
      if(!g.DQ3MedalCombat?.boss(target)){hit(target,target.hp);break;}
      // Bosses take a fixed max-HP fraction instead of an instant kill.
     case 'damagePct':hit(target,Math.min(target.hp,Math.max(1,Math.floor(target.maxHp*step.pct/100))));break;
    }
   }
  }
  return {ok:true,spent:mp};
 }
 if(recipe.effect){
  const clean=(t,kind)=>{
   let changed=false;
   const previous=t.condition;
   const flags=kind==='cleanAll'?['battleSleep','battleSeal','spellSilenced','battleConfused','battleConfusionTurns','blinded','battleLinkPoison']:kind==='cleanMind'?['battleSleep','battleSeal','spellSilenced','battleConfused','battleConfusionTurns','blinded']:kind==='cleanPoison'?['battleLinkPoison']:[];
   const conditions=kind==='cleanAll'?['sleep','asleep','silenced','confused','blind','poison','paralyzed']:kind==='cleanMind'?['sleep','asleep','silenced','confused','blind']:['poison','paralyzed'];
   if(conditions.includes(t.condition)){t.condition='normal';changed=true;}
   for(const k of flags)if(Object.hasOwn(t,k)){delete t[k];changed=true;}
   if(changed)emit('spell-status',{...meta,target:t.id,condition:'normal',status:'cured',previous});
  };
  const buff=(t,k,n,cap)=>{
   const baseKey='battleBase'+k[0].toUpperCase()+k.slice(1);
   t[baseKey]??=Number(t[k])||0;
   const old=Number(t[k])||0;
   if(k==='attack'){
    const prior=t.battleAttackScale??(t[baseKey]>0?Math.max(100,Math.round(old*100/t[baseKey])):100);
    t.battleAttackScale=Math.min(200,prior+n);
   }
   t[k]=Math.max(old,Math.min(cap,old+Math.floor(t[baseKey]*n/100)));
   if(t[k]>old)emit('spell-buff',{...meta,target:t.id,stat:k,amount:t[k]-old,delta:t[k]-old});
  };
  for(const t of party){
   if(!t.hp){
    if(recipe.effect==='reviveHeal'||recipe.effect==='reviveHalf'){
     t.hp=recipe.effect==='reviveHalf'?Math.max(1,Math.floor(t.maxHp/2)):t.maxHp;g.DQ3BattleSpells.clearRevivalStatus(t);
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
   }else if(recipe.effect==='timeWind')buff(t,'agility',100,999);
   else if((t.battleLinkDampen??0)>=round){emit('spell-fail',{...meta,target:t.id,reason:'dampened'});continue;}
   else if(recipe.effect==='defense')buff(t,'defense',100,Math.min(1999,(t.battleBaseDefense??t.defense)*3));
   else if(recipe.effect==='aura'){
    buff(t,'attack',50,Math.min(1999,(t.battleBaseAttack??t.attack)*2));
    buff(t,'agility',50,999);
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
    if(target.abyssGuard===true&&(target.abyssLight!==true||target.abyssSecondGuard===true)){emit('abyss-block',{...meta,target:target.id});continue;}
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
  if(incoming.abyssGuard===true&&(incoming.abyssLight!==true||incoming.abyssSecondGuard===true)){emit('abyss-block',{...meta,target:incoming.id});continue;}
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
// Enemies use exactly the same fusion recipe, resistance and reflection.
function enemyFusion(actor,ids,groups,context){
 const recipe=recipeFor(...ids),cost=ids.reduce((n,id)=>n+(g.DQ3BattleSpells?.catalog?.[id]?.mp??9999),0);
 if(!recipe||actor.mp<cost||actor.battleSeal||actor.spellSilenced)return null;
 return fuse(actor,recipe,groups,cost,context);
}
g.DQ3DualCast=Object.freeze({eligible,allowed,validate,play,recipeFor,recipes,enemyFusion});
})(globalThis);
