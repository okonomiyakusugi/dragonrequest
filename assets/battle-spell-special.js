/* Shared FC spell states. Keep transient battle machinery out of save data. */
((g)=>{'use strict';
const entries=[
 ['megante','メガンテ',1,'allEnemies','sacrifice',0,0,{cleric:41,sage:41}],
 ['astron','アストロン',6,'party','astron',0,0,{hero:12}],
 ['mahocanta','マホカンタ',8,'self','reflect',0,0,{mage:25,sage:25}],
 ['moshas','モシャス',12,'member','morph',0,0,{mage:38,sage:38}],
 ['doragoramu','ドラゴラム',24,'self','dragon',0,0,{mage:35,sage:35}],
 ['parupunte','パルプンテ',20,'self','parupunte',0,0,{mage:40,sage:40}],

];
const immune=(actor,round)=>Number.isInteger(round)&&Number.isInteger(actor?.battleIronUntil)&&round<=actor.battleIronUntil;
const exceptions=new Set(['megante','astron','fubahha','moshas','parupunte','mahocanta','doragoramu','rura','madante','cross-burst','celesguard']);
const timeOwner=(actors,round)=>actors.find(a=>a.hp>0&&Number.isInteger(a.battleTimeFrom)&&round>=a.battleTimeFrom&&round<=a.battleTimeUntil);
const prioritizes=(cmd,actor,actors=[],r)=>timeOwner(actors,r)?.id===actor?.id&&actor?3:cmd?.type==='spell'&&cmd.spell==='astron'?1:0;
function canAct(actor,all,round){
 if(actor.battleSurprisedAt===round)return false;
 const frozen=timeOwner(all,round);
 if(!frozen||frozen.id===actor.id)return true;
 return frozen.side!==actor.side&&round===frozen.battleTimeUntil;
}
function manual(actor,all,round){return !dragon(actor,round)&&canAct(actor,all,round);}

function ward({id,caster,target,round,kind='spell',reflected=false}){
 if(!target)return {blocked:true,reason:'missing-target'};
 if(immune(target,round)||caster?.side!==target.side&&g.DQ3_LINK_SUPPORT?.immune(target,round))return {blocked:true,reason:'astron',target};
 if(kind==='breath'&&!reflected&&caster&&caster.id!==target.id&&(target.battleTailwindUntil??0)>=(round??1)){
  delete target.battleTailwindUntil;
  return {target:caster,reflected:true,blocked:immune(caster,round),reason:immune(caster,round)?'astron':undefined};
 }
 if(kind==='spell'&&!reflected&&(target.battleMirror===true||target.battleMirrorOnce===true)&&caster&&caster.id!==target.id&&!exceptions.has(id)){
  delete target.battleMirrorOnce;
  return {target:caster,reflected:true,blocked:immune(caster,round),reason:immune(caster,round)?'astron':undefined};
 }
 return {target,reflected:false,blocked:false};
}
const formStats=['attack','defense','agility'];
const dragon=(a,r)=>Number.isInteger(r)&&Number.isInteger(a?.battleDragonFrom)&&r>=a.battleDragonFrom;
const capital=k=>k[0].toUpperCase()+k.slice(1);
const meganteClasses='0000000000000000000000000000000000000000000000000300000000000000000000000000000000000000001000300000031000003010000000000000021123333333333';
const byMonster={slime:0,crow:1,orochi:101,'boss-troll':111,'king-hydra':129,'baramos-bros':130,'baramos-zombie':131,baramos:132,zoma:133,kandar:137,underling:138};
const flameClasses='0000000002000000100010110011110301130110131100210310212103312121110011001100213121011210112000310121232200123022001110122121210013102230111';
const recordId=a=>a.monsterRecordId??byMonster[a.id?.split(':')[0]]??a.nativeId;
function scaleFlame(a,raw){
 const cls=g.DQ3BattleResistance?.grade(a,'fire')??Number(flameClasses[recordId(a)]);
 return cls>0&&cls<4?Math.max(1,Math.floor(raw*[256,204,153,128][cls]/256)):raw;
}
function sacrificeClass(a){
 const id=recordId(a);
 return g.DQ3BattleResistance?.grade(a,'sacrifice')??(Number.isInteger(id)&&id>=0&&id<meganteClasses.length?Number(meganteClasses[id]):null);
}
const timeStopped=(a,r)=>Number.isInteger(r)&&Number.isInteger(a?.battleTimeUntil)&&r<=a.battleTimeUntil;
const original=(a,k)=>a.battleFormBase?.[k]??a['battleBase'+capital(k)]??a[k];
function rememberForm(a){
 if(a.battleFormBase)return;
 const stats=Object.fromEntries(formStats.map(k=>[k,original(a,k)]));
 a.battleFormBase={...stats,spells:a.spells?.slice(),spellJob:a.battleSpellJob};
}
const parupunteTable=Object.freeze(['terror','heal','revive','oneHeal','confuse','smash','smash','seal','critical','sleep','time','order','leave','surprise','drain','cure','echo']);
function parupunteSelector(byte,special){
 if(!Number.isInteger(byte)||byte<0||byte>255)throw new RangeError('Native RNG byte required');
 return special?(byte&15)<12?'echo':'heal':parupunteTable[(17*byte)>>8];
}
const specialGroups=new Set(['baramos','boss-troll','orochi','kandar','underling','king-hydra','baramos-bros','baramos-zombie','zoma','zoma-abyss']);
function castParupunte({caster,party,groups,round,rng,emit,meta,parupunteSpecial}){
 const allFoes=(groups||[]).flatMap(x=>x.members).filter(a=>a.hp>0);
 const foes=allFoes.filter(u=>!(u.abyssGuard===true&&(u.abyssLight!==true||u.abyssSecondGuard===true)));
 for(const u of allFoes)if(!foes.includes(u))emit('abyss-block',{...meta,target:u.id});
 const allies=party.filter(a=>a.hp>0);
 const special=parupunteSpecial??(groups||[]).some(x=>specialGroups.has(x.id)||x.members.some(u=>u.battleBoss===true));
 const outcome=parupunteSelector(Math.floor(rng()*256),special);
 const note=(kind,info={})=>emit('spell-special',{...meta,kind,...info});
 const heal=a=>{
  const amount=Math.min(41+Math.floor(rng()*7),Math.max(0,(a.maxHp??a.hp)-a.hp));a.hp+=amount;
  emit('spell-heal',{...meta,target:a.id,amount,remainingHp:a.hp});return a.id;
 };
 const clearFoe=(u,mode)=>{
  u.hp=0;
  if(mode==='terror')u.fled=true;
  if(mode==='leave')u.battleNoExp=true;
  if(mode==='smash')u.condition='dead';
  note(mode,{target:u.id,remainingHp:0});return u.id;
 };
 switch(outcome){
 case 'terror':case 'smash':case 'leave':return {affected:foes.map(u=>clearFoe(u,outcome)),outcome};
 case 'heal':return {affected:allies.map(heal),outcome};
 case 'oneHeal':return {affected:allies.length?[heal(allies[Math.floor(rng()*allies.length)])]:[],outcome};
 case 'revive':{
  const down=party.filter(a=>a.hp===0||a.condition==='dead');
  if(!down.length)return {affected:allies.map(heal),outcome};
  for(const u of down){u.hp=u.maxHp;u.condition='normal';g.DQ3BattleSpells?.clearRevivalStatus(u);emit('spell-status',{...meta,target:u.id,condition:'revived',status:'revived',remainingHp:u.hp});}
  return {affected:down.map(u=>u.id),outcome};
 }
 case 'confuse':
  for(const u of [...allies,...foes]){u.battleConfused=true;emit('spell-status',{...meta,target:u.id,condition:'confused',status:'confused'});}
  return {affected:[...allies,...foes].map(u=>u.id),outcome};
 case 'seal':
  for(const u of [...allies,...foes])u.battleDarkness=true;
  note('seal');return {affected:[...allies,...foes].map(u=>u.id),outcome};
 case 'critical':
  for(const u of allies)u.battleCritical=true;
  note('critical');return {affected:allies.map(u=>u.id),outcome};
 case 'sleep':
  for(const u of [...allies,...foes]){u.battleSleep=3;emit('spell-status',{...meta,target:u.id,condition:'sleep',status:'sleep'});}
  return {affected:[...allies,...foes].map(u=>u.id),outcome};
 case 'drain':{
  let sum=0;const affected=[];
  for(const u of foes){
   const n=Math.max(0,u.mp||0);if(!n)continue;
   if(n!==255)u.mp=0;
   sum+=n;affected.push(u.id);emit('spell-drain-mp',{...meta,target:u.id,amount:n,remainingMp:u.mp});
  }
  caster.mp=Math.min(caster.maxMp??999,caster.mp+sum);note('drain-end',{casterMp:caster.mp});return {affected,outcome};
 }
 case 'cure':{
  const affected=allies.filter(u=>u.condition==='paralyzed');
  for(const u of affected){u.condition='normal';emit('spell-status',{...meta,target:u.id,condition:'normal',status:'cured'});}
  if(!affected.length)note('nothing');return {affected:affected.map(u=>u.id),outcome};
 }
 case 'time':
  if(allFoes.length>foes.length){note('nothing');return {affected:[],outcome};}
  caster.battleTimeFrom=round+1;caster.battleTimeUntil=round+3;
  note('time');return {affected:[caster.id],outcome,interruptRound:true};
 case 'surprise':
  if(!foes.length){note('nothing');return {affected:[],outcome};}
  for(const u of foes)u.battleSurprisedAt=round+1;
  note('surprise');return {affected:foes.map(u=>u.id),outcome,interruptRound:true};
 case 'order':
  for(let i=0;i<party.length-1;i++){
   let best=i;
   for(let j=i+1;j<party.length;j++)if(party[j].hp>party[best].hp)best=j;
   if(best!==i)[party[i],party[best]]=[party[best],party[i]];
  }
  note('order',{order:party.map(u=>u.id)});return {affected:party.map(u=>u.id),outcome};
 default:note('echo');return {affected:[],outcome};
 }
}
function resolve({s,caster,party,target,spellIds,groups,round,rng=Math.random,emit,meta,parupunteSpecial}){
 if(s.effect==='parupunte')return castParupunte({caster,party,groups,round,rng,emit,meta,parupunteSpecial});
 if(s.effect==='sacrifice'){
  const affected=[];
  for(const u of (groups||[]).flatMap(v=>v.members).filter(a=>a.hp>0)){
   const tier=sacrificeClass(u);
   const resists=immune(u,round)||tier===null||tier===3||(tier!==0&&Math.floor(rng()*256)<[0,77,179,255][tier]);
   if(resists){emit('spell-fail',{...meta,target:u.id,reason:'resisted'});continue;}
   const block=g.DQ3MedalCombat?.protectDeath(u,'megante',rng);
   if(block){emit('effect',{...meta,target:u.id,lines:[block==='stone'?'いのちのいしが　くだけちった！':u.name+'は　しななかった！']});continue;}
   u.hp=0;u.condition='dead';u.battleNoReward=true;affected.push(u.id);
   emit('spell-special',{...meta,kind:'smash',target:u.id,remainingHp:0});
  }
  caster.hp=0;caster.condition='dead';
  emit('spell-special',{...meta,kind:'sacrifice',target:caster.id,remainingHp:0});
  return {affected};
 }
 if(s.effect==='reflect'){
   if((caster.battleLinkDampen??0)>=round){emit('spell-fail',{...meta,reason:'dampened'});return {affected:[]};}
  caster.battleMirror=true;emit('spell-special',{...meta,kind:'mirror',target:caster.id});return {affected:[caster.id]};
 }
 if(s.effect==='morph'){
  if(!target||caster.id===target.id){
   emit('spell-fail',{...meta,lines:['しかし　まえと　おんなじだった。']});return {affected:[]};
  }
  g.DQ3BattleSpells?.clearHeroDance(caster);
  g.DQ3BattleSpells?.clearPolkaDefense(caster);
  rememberForm(caster);
  for(const k of formStats){
   delete caster['battleBase'+capital(k)];
   caster[k]=original(target,k);
  }
  caster.spells=spellIds;
  caster.battleSpellJob=target.battleFormBase?.spellJob||target.job;
  emit('spell-special',{...meta,kind:'morph',target:target.id});return {affected:[caster.id]};
 }
 if(s.effect==='dragon'){
  g.DQ3BattleSpells?.clearHeroDance(caster);
  g.DQ3BattleSpells?.clearPolkaDefense(caster);
  rememberForm(caster);
  for(const k of formStats)delete caster['battleBase'+capital(k)];
  Object.assign(caster,{attack:300,defense:200,agility:100,battleDragonFrom:round+1});
  emit('spell-special',{...meta,kind:'dragon',target:caster.id});return {affected:[caster.id]};
 }
 if(s.effect==='astron'){
  const affected=party.filter(a=>a.hp>0&&a.condition!=='dead');
  for(const a of affected)a.battleIronUntil=round+2;
  emit('spell-special',{...meta,kind:'iron'});return {affected:affected.map(a=>a.id)};
 }
}
function finishRound(actors,round,emit=()=>{}){
 let done=false;
 for(const a of actors){
  const lambda=a.battleLambdaUntil>=round;
  if((lambda||a.battlePolka>=round)&&a.hp>0&&a.condition!=='dead'&&!immune(a,round)){
   const hp=Math.max(0,Math.min((a.maxHp??a.hp)-a.hp,Math.max(1,Math.floor((a.maxHp??a.hp)*.08))));
   const mp=Math.max(0,Math.min((a.maxMp??a.mp)-a.mp,Math.max(1,Math.floor((a.maxMp??a.mp)*.08))));
   if(hp||mp){a.hp+=hp;a.mp+=mp;emit(lambda?'lambda-recover':'polka-recover',{actor:a.id,hp,mp,remainingHp:a.hp,remainingMp:a.mp});}
  }
  if(a.battleLambdaUntil<=round)delete a.battleLambdaUntil;
  if(a.battleHolyPrayerUntil<=round)delete a.battleHolyPrayerUntil;
  if(a.battlePolka<=round)delete a.battlePolka;
  if(a.battlePolkaDefense?.until<=round)g.DQ3BattleSpells?.clearPolkaDefense(a);
  if(a.battleHeroDance?.until<=round&&g.DQ3BattleSpells?.clearHeroDance(a)&&a.hp>0)emit('hero-dance-end',{actor:a.id});
 }
 for(const a of actors)if(Number.isInteger(a.battleIronUntil)&&round>=a.battleIronUntil){delete a.battleIronUntil;done=true;}
 if(done)emit('spell-special',{spell:'astron',kind:'iron-end'});
 return done;
}
function completeCommands(commands,actors,round,all=actors){
 const auto=new Map(actors.filter(v=>!manual(v,all,round)).map(v=>[v.id,dragon(v,round)?'dragon':'defend']));
 return [...commands.filter(c=>!auto.has(c.actor)),...Array.from(auto,([actor,type])=>({actor,type}))];

}
function dragonBreath(actor,targets,round,{rng=Math.random,emit=()=>{},hit,scheduled=false}={}){
 if(!scheduled&&!dragon(actor,round))return false;
 emit('breath',{actor:actor.id,name:'ほのお',lines:[actor.name+'は　ほのおをはいた！']});
 for(const target of targets)if(target.hp>0){const raw=170+Math.floor(rng()*20);hit?.(target,scaleFlame(target,g.DQ3JobMastery?.boosted(actor,'breath',raw)??raw));}
 return true;
}
function clearForm(a){
 if(a.battleFormBase)delete a.battleHeroDance;
 delete a.battleDragonFrom;
 if(a.battleFormBase){const prev=a.battleFormBase;
  for(const k of formStats){a[k]=prev[k];delete a['battleBase'+capital(k)];}
  if(prev.spells)a.spells=prev.spells;else delete a.spells;
  if(prev.spellJob)a.battleSpellJob=prev.spellJob;else delete a.battleSpellJob;
  delete a.battleFormBase;
 }
}
function clear(a){delete a.linkSupport;delete a.linkTurn;g.DQ3BattleSpells?.clearHeroDance(a);g.DQ3BattleSpells?.clearPolkaDefense(a);delete a.battlePolka;delete a.battleHolyPrayerUntil;delete a.battleLambdaUntil;for(const k of ['battleMirror','battleMirrorOnce','battleTailwindUntil','battleStandIn','battleDeflect','battleLinkUsed','battleRoulette','battleLinkDampen','battleBeastFrom','battleBeastUntil','battleIronUntil','battleTimeUntil','battleTimeFrom','battleSurprisedAt','battleCritical','battleDarkness','battleSeal','battleSleep','battleConfused','battleConfusionTurns','blinded'])delete a[k];clearForm(a);}
const rows=Object.freeze(entries.map(([id,name,mp,target,effect,_a,_b,level])=>Object.freeze({id,name,label:name,mp,target,effect,level})));
function wrap(base){
 const byId=Object.fromEntries(rows.map(v=>[v.id,v]));
 const cost=(a,n,t)=>{const v=g.DQ3MedalCombat?.mpCost(a,n)??n;return g.DQ3_LINK_SUPPORT?.mpCost(a,v,t)??v;};
 const book=a=>rows.filter(x=>Array.isArray(a?.spells)?a.spells.some(v=>v===x.id||v===x.name):(x.level[g.DQ3JobMastery?.spellBase(a?.job)||a?.job]??Infinity)<=Number(a?.level||0));
 const absent=x=>!x||x.hp<=0||x.battleSeal||['dead','asleep','sleep','paralyzed','confused','silenced'].includes(x.condition);
 function list(actor,round=actor?.linkTurn){
  const choices=[...base.list(actor,round),...book(actor).map(s=>{const mp=cost(actor,s.mp,round);return {...s,mp,enabled:!absent(actor)&&(actor.mp??0)>=mp};})];
  return base.sortBook?.(choices,actor)??choices;
 }
 function validate(q){
  const raw=byId[q.spellId];if(!raw)return base.validate(q);
  const s={...raw,mp:cost(q.caster,raw.mp,q.round??q.caster?.linkTurn)};
  if(absent(q.caster))return {ok:false,reason:'caster',spell:s};
  if(s.target==='allEnemies'&&!(q.groups||[]).some(gr=>gr.members.some(a=>a.hp>0)))return {ok:false,reason:'missing-target',spell:s};
  if(s.target==='member'&&!(q.party||[]).some(a=>a.id===q.targetId))return {ok:false,reason:'missing-target',spell:s};
  if(!book(q.caster).includes(raw))return {ok:false,reason:'not-learned',spell:s};
  return !Number.isInteger(q.caster.mp)||q.caster.mp<s.mp?{ok:false,reason:'mp',spell:s}:{ok:true,spell:s};
 }
 function cast(q){
  if(!byId[q.spellId])return base.cast({...q,spellWard:ward});
  const got=validate(q),s=got.spell,caster=q.caster,emit=q.emit??(()=>{});
  if(!got.ok){emit('spell-fail',{actor:caster?.id,spell:q.spellId,reason:got.reason});return {...got,spent:0};}
  if(!Number.isInteger(q.round))return {ok:false,reason:'round-required',spent:0};
  caster.mp-=s.mp;
  const meta={actor:caster.id,spell:s.id,name:s.name,cost:s.mp,remainingMp:caster.mp};
  emit('spell-cast',meta);
  if(caster.battleDarkness||(caster.battleBlackFogUntil??0)>=q.round){emit('spell-fail',{...meta,reason:'darkness',lines:['しかし　じゅもんは　かきけされた！']});return {...got,spent:s.mp,affected:[]};}
  const target=(q.party||[]).find(a=>a.id===q.targetId);
  const baselineTarget=target&&{...target,spells:target.battleFormBase?target.battleFormBase.spells:target.spells};
  const spellIds=baselineTarget&&list(baselineTarget).map(v=>v.id);
  return {...got,spent:s.mp,...resolve({s,caster,party:q.party||[],target,spellIds,groups:q.groups,round:q.round,rng:q.rng,emit,meta,parupunteSpecial:q.parupunteSpecial})};
 }
 return {...base,list,command:({actor,party,round})=>list(typeof actor==='string'?party.find(v=>v.id===actor):actor,round),validate,cast,special:api};
}
const api=Object.freeze({entries:Object.freeze(entries.map(Object.freeze)),immune,ward,resolve,finishRound,clear,clearForm,prioritizes,wrap,dragon,completeCommands,dragonBreath,sacrificeClass,parupunteSelector,parupunteTable,timeStopped,canAct,manual,scaleFlame});
g.DQ3SpecialSpells=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
