/* FC battle spell subset. Baseline amounts and resources separated from provisional learning and resistance. */
(()=>{'use strict';
const H='hero',C='cleric',M='mage',S='sage';
const extra=globalThis.DQ3BattleSpellExtra||(typeof require==='function'?require('./battle-spell-extra.js'):null);
const m=(m,s=m)=>({[M]:m,[S]:s}),c=(c,s=c)=>({[C]:c,[S]:s});
const entries=[
 // Hidden late-game vocation. No level-based or other job grants.
 ['holyflare','ホーリフレア',38,'allEnemies','groupDamage',290,350,{},'light'],
 ['celesheal','セレスヒール',45,'party','celestialHeal',260,320,{}],
 ['gigaholy','ギガホーリー',66,'enemyGroup','singlePierceDamage',650,800,{},'light'],
 ['celesguard','セレスガード',24,'party','celestialGuard',0,0,{}],
 ['rura','ルーラ',8,'self','battleReturn',0,0,{[H]:8,...m(14)}],
 ['hoimi','ホイミ',3,'member','heal',30,39,{[H]:4,...c(1,2)}],
 ['behoim','ベホイム',7,'member','heal',164,184,{}],
 ['dein','デイン',6,'enemyGroup','singleDamage',40,50,{},'lightning'],
 // DQ11S spells with a DQ3-scale damage range.
 // Optional Madante: all current MP at execution, twice the MP spent.
 ['madante','マダンテ',1,'allEnemies','allMpDamage',0,0,{}],
 ['dolma','ドルマ',6,'enemyGroup','singleDamage',28,40,{},'dark'],
 ['dolcuma','ドルクマ',12,'enemyGroup','singleDamage',65,85,{},'dark'],
 ['dolmoa','ドルモーア',18,'enemyGroup','singleDamage',135,165,{},'dark'],
 ['dolmadon','ドルマドン',42,'enemyGroup','singleDamage',245,295,{},'dark'],
 ['meragaia','メラガイアー',52,'enemyGroup','singleDamage',265,325,{},'fire'],
 ['iogrande','イオグランデ',60,'allEnemies','groupDamage',205,255,{},'fire'],
 ['mahyadedos','マヒャデドス',60,'allEnemies','groupDamage',190,235,{},'ice'],
 ['bagimucho','バギムーチョ',50,'enemyGroup','groupDamage',155,200,{},'wind'],
 ['behoimi','ベホイミ',5,'member','heal',75,94,{[H]:29,...c(14)}],
 ['behoma','ベホマ',7,'member','fullHeal',0,0,{[H]:33,...c(30)}],
 ['behomalar','ベホマラー',18,'party','heal',75,94,c(34)],
 ['behomazun','ベホマズン',62,'party','fullHeal',0,0,{[H]:38}],
 ['kiary','キアリー',2,'member','cure',0,0,c(11),'poison'],
 ['kiarik','キアリク',6,'member','cure',0,0,c(15),'paralyzed'],
 ['zao','ザオ',5,'member','reviveOne',0,0,{}],
 ['mahori','マホリー',4,'member','cureSeal',0,0,{}],
 ['magicbarrier','マジックバリア',6,'party','magicWard',0,0,{}],
 ['zaoral','ザオラル',10,'member','revive',0,0,{[H]:35,...c(24)}],
 ['zaorik','ザオリク',20,'member','fullRevive',0,0,c(38)],
 ['mera','メラ',2,'enemyGroup','singleDamage',8,13,{[H]:2,...m(1)},'fire'],
 ['merami','メラミ',6,'enemyGroup','singleDamage',70,89,m(17),'fire'],
 ['merazoma','メラゾーマ',12,'enemyGroup','singleDamage',160,199,m(36),'fire'],
 ['gira','ギラ',4,'enemyGroup','groupDamage',16,23,{[H]:10,...m(7)},'fire'],
 ['begirama','ベギラマ',6,'enemyGroup','groupDamage',30,41,{[H]:23,...m(14)},'fire'],
 ['begiragon','ベギラゴン',12,'enemyGroup','groupDamage',88,111,m(29),'fire'],
 ['hyado','ヒャド',3,'enemyGroup','singleDamage',25,34,m(5),'ice'],
 ['hyadaruko','ヒャダルコ',6,'enemyGroup','groupDamage',42,57,m(20),'ice'],
 ['mahyado','マヒャド',12,'enemyGroup','groupDamage',88,111,m(26),'ice'],
 ['hyadain','ヒャダイン',9,'allEnemies','groupDamage',60,79,m(32),'ice'],
 ['bagi','バギ',4,'enemyGroup','groupDamage',8,23,c(12),'wind'],
 ['bagima','バギマ',6,'enemyGroup','groupDamage',25,54,c(26),'wind'],
 ['bagicross','バギクロス',9,'enemyGroup','groupDamage',60,119,c(36),'wind'],
 ['io','イオ',5,'allEnemies','groupDamage',16,23,m(11),'fire'],
 ['iora','イオラ',9,'allEnemies','groupDamage',52,67,{[H]:31,...m(23)},'fire'],
 ['ionazun','イオナズン',18,'allEnemies','groupDamage',120,159,m(38),'fire'],
 ['raidein','ライデイン',8,'enemyGroup','singleDamage',70,89,{[H]:26},'lightning'],
 ['gigadein','ギガデイン',30,'allEnemies','groupDamage',175,224,{[H]:41},'lightning'],
 ['sukara','スカラ',3,'member','defenseUp',100,100,m(4)],
 ['sukuruto','スクルト',4,'party','defenseUp',50,50,m(9)],
 ['rukani','ルカニ',3,'enemyGroup','defenseDownSingle',100,100,c(8),'defenseDown'],
 ['rukanan','ルカナン',4,'enemyGroup','defenseDown',50,50,c(18),'defenseDown'],
 ['piorimu','ピオリム',3,'party','agilityUp',100,100,c(5)],
 ['baikiruto','バイキルト',6,'member','attackUp',100,100,m(21)],
 ['fubahha','フバーハ',6,'party','breathWard',0,0,c(32)],
 ['zameha','ザメハ',3,'party','cure',0,0,c(16),'sleep'],
 ...(extra?.entries||[])
];
const catalog=Object.freeze(Object.fromEntries(entries.map(([id,name,mp,target,effect,min,max,level,element])=>[id,Object.freeze({id,name,label:name,mp,target,effect,min,max,level:Object.freeze(level),element})])));
// ROM master names and class learned-bit lists, separate from level fallbacks.
const nativeNames=['メラ','メラミ','メラゾーマ','ギラ','ベギラマ','ベギラゴン','イオ','イオラ','イオナズン','ヒャド','ヒャダルコ','マヒャド','ヒャダイン','バギ','バギマ','バギクロス','ライデイン','ギガデイン','ザキ','ザラキ','メガンテ','ニフラム','バシルーラ','マホトラ','ボミオス','ピオリム','ホイミ','ベホイミ','ベホマ',null,'ベホマラー','ベホマズン','ザオラル','ザオリク','ラリホー','ザメハ','マホトーン','マヌーサ','ルーラ','メダパニ','モシャス','ドラゴラム','アストロン','ルカニ','ルカナン','スカラ','スクルト','スクルト','マホカンタ','フバーハ','バイキルト','パルプンテ','キアリー','キアリク','シャナク','トヘロス','ラナルータ','アバカム','インパス','リレミト','レムオル','トラマナ'];
const mageOrder=[0,45,9,46,3,38,6,24,1,23,10,12,4,50,7,48,2,39,11,41,5,40,8,51];
const clericOrder=[43,26,21,52,13,25,37,34,44,27,18,53,14,36,22,35,49,28,19,30,15,32,20,33];
const order={[H]:[0,26,21,42,3,38,36,34,16,27,4,28,7,32,17,31],[M]:mageOrder,[C]:clericOrder,[S]:[...mageOrder,...clericOrder]};
const rank=(job,label)=>{const i=order[job]?.findIndex(id=>nativeNames[id]===label)??-1;return i<0?999:i;};
// Keep the observed FC hero battle-book order (learned-bit list). Field-only
// spells are inserted without moving any of its native entries; the added
// mastery spells belong beside the corresponding spell family, not in an
// arbitrary tail determined by a career's acquisition order.
const heroInsertions=Object.freeze({'ホイミ':['ザオ'],'ルーラ':['リレミト'],'ラリホー':['トヘロス','デイン']});
const heroOrder=Object.freeze(order[H].flatMap(id=>[nativeNames[id],...(heroInsertions[nativeNames[id]]||[])]));
const heroRank=new Map(heroOrder.map((name,i)=>[name,i]));
const baseNameRank=new Map(nativeNames.filter(Boolean).map((name,i)=>[name,i]));
const extraNameRank=new Map(entries.map((row,i)=>[row[1],i]));
const heroBookActor=actor=>['hero','vocation-hero'].includes(actor?.battleSpellJob??actor?.job);
const heroBookRank=name=>heroRank.get(name)??(baseNameRank.has(name)?1000+baseNameRank.get(name):extraNameRank.has(name)?2000+extraNameRank.get(name):3000);
const compareHeroNames=(a,b)=>heroBookRank(a)-heroBookRank(b)||(a<b?-1:a>b?1:0);
// Pure ordering only; callers still determine learned/usable spells and MP.
const sortKnownNames=(names,actor)=>heroBookActor(actor)?[...names].sort(compareHeroNames):names;
function lookup(id){return catalog[id]||Object.values(catalog).find(s=>s.name===id)||null;}
const hp=u=>Number(u?.hp)||0,ceil=u=>Math.max(1,Number(u?.maxHp)||hp(u)||1);
const dead=u=>hp(u)<=0||u?.condition==='dead';
const unable=u=>dead(u)||u?.battleSeal===true||['paralyzed','sleep','asleep','confused','silenced'].includes(u?.condition)||u?.spellSilenced===true;
const living=rows=>rows.filter(u=>!dead(u));
 // Every successful resurrection returns the individual to normal status.
 // Keep round-wide effects (e.g. black fog/time field), not the fallen
 // individual's lingering sleep, confusion, seal or poison counters.
 function clearRevivalStatus(u){
  u.condition='normal';
  for(const k of ['battleSleep','battleSeal','spellSilenced','battleConfused','battleConfusionTurns','blinded','battleLinkPoison','battlePoison','battleTimeStop'])delete u[k];
 }
const spellCost=(s,caster)=>s.effect==='allMpDamage'?Math.max(1,Math.floor(Number(caster.mp)||0)):globalThis.DQ3MedalCombat?.mpCost(caster,s.mp)??s.mp;
function list(actor,round=actor?.linkTurn){
 if(!actor)return [];
 const job=globalThis.DQ3JobMastery?.spellBase(actor.job)||actor.job;
 const planned=Array.isArray(actor.spells)?new Set(actor.spells.map(lookup).filter(Boolean).map(v=>v.id)):null;
 return Object.values(catalog).filter(s=>planned?planned.has(s.id):(s.level[job]??Infinity)<=Math.max(1,Number(actor.level)||1))
 .sort((a,b)=>heroBookActor(actor)?compareHeroNames(a.name,b.name):rank(actor.battleSpellJob??actor.job,a.name)-rank(actor.battleSpellJob??actor.job,b.name)||(a.level[job]??999)-(b.level[job]??999))
 .map(s=>{const mp=s.effect==='allMpDamage'?spellCost(s,actor):(globalThis.DQ3_LINK_SUPPORT?.mpCost(actor,spellCost(s,actor),round)??spellCost(s,actor));return {...s,mp,enabled:!unable(actor)&&(Number(actor.mp)||0)>=mp};});
}
const sortBook=(rows,actor)=>rows.sort((a,b)=>heroBookActor(actor)?compareHeroNames(a.name,b.name):rank(actor?.battleSpellJob??actor?.job,a.name)-rank(actor?.battleSpellJob??actor?.job,b.name));
function command({party=[],actor,round}){return list(typeof actor==='string'?party.find(x=>x.id===actor):actor,round);}
function normalize(input={}){
 const {party=[],groups=[],command={}}=input;
 const caster=input.caster??input.actor;
 return {...input,party,groups,caster:typeof caster==='string'?party.find(x=>x.id===caster):caster,
  spellId:input.spellId??input.spell?.id??input.spell??command.spell,targetId:input.targetId??command.target,groupId:input.groupId??command.group};
}
const echoToken=Symbol("linkSpellEcho");
const itemToken=Symbol("equipmentSpell");
const itemIds=new Set(['mahotone','rariho','behoimi','medapani','mera','bagi','hyadaruko','begiragon','rukanan','iora','baikiruto']);
function validate(input){
 const {caster,party,groups,spellId,targetId,groupId,round,linkEcho,itemSource}=normalize(input);
 const fail=(reason,spell)=>({ok:false,reason,spell});
 const fromItem=itemSource===itemToken;
 if(!caster||(fromItem?dead(caster)||['sleep','asleep','confused','paralyzed'].includes(caster.condition)||Number.isInteger(caster.battleSleep)||caster.battleConfused:unable(caster)))return fail('caster');
 const itemSpell=fromItem&&itemIds.has(spellId)?lookup(spellId):null;
 let spell=fromItem?(itemSpell?{...itemSpell,mp:0}:null):list(caster,round).find(s=>s.id===lookup(spellId)?.id);
 if(linkEcho===echoToken&&spell)spell={...spell,mp:0};
 if(!spell)return fail('not-learned');
 if((Number(caster.mp)||0)<spell.mp)return fail('mp',spell);
 if(spell.target==='member'){
  const a=party.find(v=>v.id===targetId);
  if(!a)return fail('missing-target',spell);
 }
 if(spell.target==='enemyGroup'){
  const g=groups.find(v=>v.id===groupId&&(!targetId||v.members.some(m=>m.id===targetId)));
  if(!g||!living(g.members).length)return fail('missing-target',spell);
 }
 if(spell.target==='allEnemies'&&!groups.some(g=>living(g.members).length))return fail('missing-target',spell);
 return {ok:true,spell};
}
function roll(rng){
 const v=Number(rng());return Number.isFinite(v)?Math.min(1-Number.EPSILON,Math.max(0,v)):0;
}
// FC Rev0A's Manusa resistance class by native monster record ID, not display name.
const manusaClasses='0000000000001010013201111001112112112001101011022311022110121211112111331111121212111200101110311211112101113322110121210011111023121033131';
const blindThreshold=[0,77,179,255];
function manusaFoeResists(u,rng){
 const id=u.nativeId??u.monsterRecordId;
 const cls=u.resistances?.blind??(Number.isInteger(id)&&id>=0&&id<manusaClasses.length?Number(manusaClasses[id]):undefined);
 if(cls===0)return false;
 if(cls===3)return true;
 if(cls===1||cls===2)return Math.floor(roll(rng)*256)<blindThreshold[cls];
 return undefined;
}
function manusaPartyResists(u,rng){
 const rawLuck=u.nativeLuck;
 if(!Number.isInteger(rawLuck)||rawLuck<0||rawLuck>999)return undefined;
 // Keep the FC byte-domain formula at its best native value after the
 // third-world cap is unlocked, rather than falling through to a guaranteed hit.
 const luck=Math.min(255,rawLuck);
 const threshold=(((384-luck)>>1)*160)>>7;
 return Math.floor(roll(rng)*256)>=threshold;
}
// Rev0A's observed Mimic handler uses a per-target luck roll for Zaraki
// and Rariho. Generic enemy casts must not silently fall through to a
// guaranteed hit; preserve the byte-domain optimum after cap unlock.
// Zaki shares the instant-death family pending separate native tracing.
function enemyPartyStatusResists(u,spell,rng){
 // Common enemy status probability: independent of era and growth unlock.
 // This is the chosen gameplay rule, not an asserted FC ROM formula.
 if(spell==='medapani'){const luck=Math.max(0,Math.min(255,Math.trunc(Number(u.nativeLuck)||0)));return roll(rng)>=.60*(1-luck/384);}
 const base={zaki:32,zaraki:32,rariho:96}[spell];
 if(base===undefined)return undefined;
 const luck=Math.max(0,Math.min(255,Math.trunc(Number(u.nativeLuck)||0)));
 const threshold=(((384-luck)>>1)*base)>>7;
 return Math.floor(roll(rng)*256)>=threshold;
}
// Native enemy spell power ranges measured from the supplied FC data.
// These are tied to the spell/side, never the current region. Explicit
// boss power data remains a caster-specific strength parameter.
const enemyRanges=Object.freeze({gira:[10,17],hyado:[16,23],merami:[52,61]});
const amount=(s,rng)=>s.min+Math.floor(roll(rng)*(s.max-s.min+1));
function resists(v,element,rng){
 const n=v?.resistances?.[element];
 // Optional host hints; exact per-enemy resistance data and probability are not yet recovered.
 return Number.isInteger(n)&&n>0&&roll(rng)>=[1,.70,.30,0][Math.min(3,n)];
}
function baseOf(u,k){const initial='battleBase'+k[0].toUpperCase()+k.slice(1);if(!Number.isFinite(u[initial]))u[initial]=Number(u[k])||0;return u[initial];}
// Battle buffs use one temporary numerical ceiling. The permanent job/level
// growth caps remain separate and are never changed by a spell.
const statLimit=(_u,k)=>k==='attack'||k==='defense'?1999:999;
const wisdomPower=(base,wisdom)=>{
 const n=Math.max(0,Math.min(999,Math.trunc(Number(wisdom)||0)));
 // At native wisdom 0..255, retain the FC fixed spell range. Above that,
 // use the same continuous extension curve in every world (3x at 999).
 return Math.floor(base*(744+2*Math.max(0,n-255))/744);
};
const cap=(v,max=999)=>Math.max(0,Math.min(max,Math.floor(v)));
function changeStat(u,k,v){
 const prev=Number(u[k])||0;u[k]=cap(v,statLimit(u,k));
 return u[k]-prev;
}
function cast(input={}){
 const args=normalize(input), {caster,party,groups,groupId,targetId,rng=Math.random,emit=()=>{}}=args;
 const chk=validate(args);
 if(!chk.ok){
  if(caster)emit(chk.reason==='missing-target'?'spell-no-target':'spell-fail',{actor:caster.id,spell:lookup(args.spellId)?.id,reason:chk.reason});
  return {...chk,spent:0};
 }
 const fromItem=args.itemSource===itemToken;
 const s=chk.spell, eff=s.effect, foeRows=s.target==='enemyGroup'?living(groups.find(v=>v.id===groupId).members):s.target==='allEnemies'?living(groups.flatMap(g=>g.members)):[];
 let rows=s.target==='member'?[party.find(v=>v.id===targetId)]:s.target==='party'?party:s.target==='self'?[caster]:foeRows;
 if(foeRows.length&&(['singleDamage','singlePierceDamage','defenseDownSingle'].includes(eff)||extra?.isSingle(eff))){
  const selected=foeRows.find(a=>a.id===targetId);
  rows=[selected||foeRows[Math.floor(roll(rng)*foeRows.length)]];
 }
 if(!fromItem)caster.mp=(Number(caster.mp)||0)-s.mp;
 const meta={actor:caster.id,spell:s.id,name:s.name,spellName:s.name,mp:s.mp,cost:s.mp,remainingMp:caster.mp,group:groupId};
 if(!fromItem)emit('spell-cast',meta);
 if(!fromItem&&(caster.battleDarkness||(caster.battleBlackFogUntil??0)>=(args.round??1))){emit('spell-fail',{...meta,reason:'darkness',lines:['しかし　じゅもんは　かきけされた！']});return {ok:true,spell:s,spent:s.mp,affected:[]};}
 if(eff==='battleReturn'){
  if(!args.allowBattleReturn)emit('spell-fail',{...meta,reason:'cannot-return',lines:['しかし　なにも　おこらなかった！']});
  return {ok:true,spell:s,spent:s.mp,affected:[],departure:args.allowBattleReturn?'rura':null};
 }
 const notify=(type,u,value={})=>emit(type,{...meta,target:u?.id,...value});
 const affected=[];let notifiedFailure=false;
 for(let u of rows){
  if(!u||foeRows.length&&dead(u))continue;
  if(u.abyssGuard===true&&(u.abyssLight!==true||u.abyssSecondGuard===true)&&caster!==u){notify('abyss-block',u);notifiedFailure=true;continue;}
  if(foeRows.length&&args.coverTarget)u=args.coverTarget(u);
  if(args.spellWard){
   const redirect=args.spellWard({id:s.id,caster,target:u,round:args.round});
   if(redirect.reflected)notify('spell-special',u,{kind:'reflected',reflectedTo:redirect.target?.id});
   if(redirect.blocked){notify('spell-special',redirect.target||u,{kind:'iron-hit'});notifiedFailure=true;continue;}
   if(redirect.target)u=redirect.target;
  }
  if(u.abyssGuard===true&&(u.abyssLight!==true||u.abyssSecondGuard===true)){notify('abyss-block',u);notifiedFailure=true;continue;}
  const support=globalThis.DQ3_LINK_SUPPORT;
  if((foeRows.includes(u)||u===caster&&foeRows.length)&&support?.immune(u,args.round??1)){
   notify('spell-fail',u,{reason:'resisted'});notifiedFailure=true;continue;
  }
  const specialFoe=['zoma','king-hydra','baramos-bros','baramos-zombie','baramos','orochi','boss-troll'].some(id=>u.id?.startsWith(id+':'));
  const bossProtection=specialFoe&&['banish','death','confuse','sleep','seal','blind'].includes(s.element);
  const resisted=()=>args.nativeResistance?.(u,s.element,rng)
    ??globalThis.DQ3BattleResistance?.resists(u,s.element,rng,s.id)
    ??(caster.side==='enemy'&&u.side==='party'?enemyPartyStatusResists(u,s.id,rng):undefined)
    ??(s.id==='manusa'?(caster.side==='enemy'&&u.side==='party'?manusaPartyResists(u,rng):u.side==='enemy'&&!bossProtection?manusaFoeResists(u,rng):undefined):undefined)
    ??(bossProtection||(extra?.resists(u,s,rng)??resists(u,s.element,rng)));
  if(s.element&&eff!=='cure'&&eff!=='singlePierceDamage'&&(resisted()||s.element!=='death'&&globalThis.DQ3MedalCombat?.protects(u,s.element,rng))){notify('spell-fail',u,{reason:'resisted'});notifiedFailure=true;continue;}
  if((u.battleLinkDampen??0)>=(args.round??1)&&['attackUp','agilityUp','defenseUp','breathWard','magicWard','celestialGuard'].includes(eff)){
    notify('spell-fail',u,{reason:'dampened'});notifiedFailure=true;continue;
  }
  const sideEffect=extra?.apply({s,caster,u,party,groups,rng,notify,emit,args});
  if(sideEffect!==undefined){if(sideEffect)affected.push(u.id);else if(u.hp>0){notify('spell-fail',u,{reason:'no-effect'});notifiedFailure=true;}continue;}
  let delta=0;
  if(eff.includes('Damage')){
   const span=args.enemyPower??enemyRanges[s.id];
   const power=caster.side==='enemy'&&Array.isArray(span)&&span.length===2&&span.every(Number.isInteger)&&span[0]>=0&&span[1]>=span[0]&&span[1]<=999?{min:span[0],max:span[1]}:s;
   const baseRoll=eff==='allMpDamage'?s.mp*2:amount(power,rng);
   // Common wisdom scaling, independent of world and growth flag.
   // Item powers and Madante are defined independently.
   const raw=!fromItem&&eff!=='allMpDamage'&&caster.side==='party'?wisdomPower(baseRoll,caster.native07c??caster.int??0):baseRoll;
   const rolled=!fromItem&&eff!=='allMpDamage'?Math.floor((globalThis.DQ3JobMastery?.boosted(caster,'magic',raw)??raw)*(globalThis.DQ3MedalCombat?.has(caster,'オーロラのつえ')?1.5:1)):raw;
   const powered=eff!=='allMpDamage'&&(caster.battleMagicBoostUntil??0)>=(args.round??1)?rolled*2:rolled;
   const turn=args.round??1,fieldBonus=(s.element==='fire'&&(u.battleFireLink?.until??0)>=turn||(u.battleElementField?.until??0)>=turn&&u.battleElementField.elements.includes(s.element))?1.25:1;
   const base=eff==='singlePierceDamage'?Math.max(0,Math.floor(support?.spellDamage(caster,powered,turn)??powered)):mitigateMagic(u,(eff==='allMpDamage'?powered:(support?.spellDamage(caster,powered,turn)??powered))*fieldBonus,turn,globalThis.DQ3MedalCombat?.spellElement(s.id,s.element));
   // An authored foe's elemental weakness is a target property. The common
   // player spell formula above is identical in every world.
   const factor=globalThis.DQ3RiftRealms?.weaknessFactor(u,s.element)??1;
   const weak=factor>1?Math.floor(base*factor):globalThis.DQ3RiftRealms?.armorDamage(u,base,turn)??base;
   const adjusted=args.guardedTargets?.has(u.id)?Math.floor(weak/2):weak;
   const d=globalThis.DQ3_WAR_RESEARCH?.stanceDamage(u,adjusted,turn)??adjusted;
   if(d>0)globalThis.DQ3RiftRealms?.strikeWeakness(u,s.element,turn,emit,caster.id);
   u.hp=Math.max(0,hp(u)-d);
   notify('spell-damage',u,{damage:d,amount:d,remainingHp:u.hp});
   if(!u.hp){u.condition='dead';emit('knockout',{actor:u.id,spell:s.id});if(support?.onKnockout(u,turn))notify('spell-status',u,{condition:'revived',status:'revived',remainingHp:u.hp});}
   affected.push(u.id);continue;
  }
  if(eff==='heal'||eff==='fullHeal'||eff==='celestialHeal'){
   if(dead(u))continue;
   const boost=(caster.battleHolyPrayerUntil??0)>=(args.round??1)?1.5:1;
   const baseHeal=eff==='fullHeal'?ceil(u):amount(s,rng);
   const rawHeal=eff!=='fullHeal'&&!fromItem&&caster.side==='party'?wisdomPower(baseHeal,caster.native07c??caster.int??0):baseHeal;
   const heal=eff==='fullHeal'||fromItem?rawHeal:globalThis.DQ3JobMastery?.boosted(caster,'healing',rawHeal)??rawHeal;
   const old=hp(u),next=Math.max(old,Math.min(ceil(u),old+(eff==='fullHeal'?heal:Math.floor(heal*boost))));
   u.hp=next;
   notify('spell-heal',u,{amount:next-old,healed:next-old,remainingHp:next});
   if(eff==='celestialHeal'){
    const bad=['poison','poisoned','paralyzed','sleep','asleep','confused','silenced','blind','blinded','venom','toxic'];
    const changed=bad.includes(u.condition)||u.battleSleep!=null||u.battleConfused||u.battleSeal||u.spellSilenced||u.blinded||u.battlePoison||u.battleLinkPoison;
    if(bad.includes(u.condition))u.condition='normal';
    for(const k of ['battleSleep','battleConfused','battleConfusionTurns','battleSeal','spellSilenced','blinded','battlePoison','battleLinkPoison'])delete u[k];
    if(changed)notify('spell-status',u,{condition:u.condition??'normal',status:'cured'});
   }
   affected.push(u.id);continue;
  }
  if(['revive','reviveOne','fullRevive'].includes(eff)){
   if(!dead(u)||eff!=='fullRevive'&&roll(rng)>=.50)continue;
   clearRevivalStatus(u);u.hp=eff==='fullRevive'?ceil(u):eff==='reviveOne'?1:Math.max(1,Math.floor(ceil(u)/2));
   notify('spell-status',u,{condition:'revived',status:'revived',amount:u.hp,remainingHp:u.hp});
   affected.push(u.id);continue;
  }
  if(dead(u))continue;
  if(eff==='cureSeal'){
   if(u.condition!=='silenced'&&u.spellSilenced!==true&&u.battleSeal!==true)continue;
   if(u.condition==='silenced')u.condition='normal';
   delete u.spellSilenced;delete u.battleSeal;
   notify('spell-status',u,{condition:'normal',status:'cured',previous:'silence'});affected.push(u.id);continue;
  }
  if(eff==='cure'){
   const sleepy=s.element==='sleep'&&(u.condition==='asleep'||Number.isInteger(u.battleSleep));
   const poisoned=s.element==='poison'&&(Object.hasOwn(u,'battleLinkPoison')||Object.hasOwn(u,'battlePoison'));
   if(u.condition!==s.element&&!sleepy&&!poisoned)continue;
   if(poisoned){delete u.battleLinkPoison;delete u.battlePoison;}
   if(s.element==='sleep')delete u.battleSleep;
   if(u.condition===s.element||s.element==='sleep'&&u.condition==='asleep')u.condition='normal';
   notify('spell-status',u,{condition:u.condition??'normal',status:'cured',previous:s.element});affected.push(u.id);continue;
  }
  let stat=null;
  if(eff==='defenseUp'){
   stat='defense';const base=baseOf(u,stat),now=Number(u[stat])||0,polka=u.battlePolkaDefense;
   const before=now-(polka?.gain??0);
   const limit=statLimit(u,stat);
   const raised=cap(before+Math.floor(base*s.min/100),limit);
   if(polka)polka.gain=Math.max(0,now-raised);
   delta=changeStat(u,stat,polka?Math.max(now,raised):raised);
  }else if(eff.startsWith('defenseDown')){
   stat='defense';const base=baseOf(u,stat),now=Number(u[stat])||0;
   const changed=cap(now-Math.floor((s.id==='rukanan'?now:base)*s.min/100),statLimit(u,stat)),polka=u.battlePolkaDefense;
   if(polka){
    const baseline=now-polka.gain;
    const without=cap(baseline-Math.floor((s.id==='rukanan'?baseline:base)*s.min/100),statLimit(u,stat));
    polka.gain=Math.max(0,changed-without);
   }
   delta=changeStat(u,stat,changed);
  }else if(eff==='agilityUp'||eff==='attackUp'){
   stat=eff==='agilityUp'?'agility':'attack';const base=baseOf(u,stat);
   if(stat==='attack'){delete u.battleHeroDance;u.battleAttackScale=200;} // Baikiruto replaces the dance.
   delta=changeStat(u,stat,eff==='agilityUp'?Math.min(statLimit(u,stat),(Number(u[stat])||0)+base):base*2);
  }else if(eff==='celestialGuard'){
   const turn=args.round??1;
   u.battleCelestialWardUntil=Math.max(turn+3,u.battleCelestialWardUntil??0);
   stat='celestialGuard';delta=1;
  }else if(eff==='magicWard'){
   const round=Number.isInteger(args.round)?args.round:1,last=u.battleMagicWardUntil;
   u.battleMagicWardUntil=Math.min(round+7,Math.max(round,last??round)+3);
   u.battleMagicWardStages=(last??0)>=round?Math.min(2,(u.battleMagicWardStages||1)+1):1;
   stat='magicWard';delta=1;
  }else if(eff==='breathWard'){
   stat='breathWard';if(u.battleBreathWard!==true){u.battleBreathWard=true;delta=1;}
  }
  if(stat&&delta){notify('spell-buff',u,{stat,amount:delta,delta});affected.push(u.id);}
 }
 if(!affected.length&&!notifiedFailure&&rows.every(v=>!v?.resistances?.[s.element]))notify('spell-fail',null,{reason:'no-effect'});
 if(!fromItem&&!args.noLinkEcho&&args.linkEcho!==echoToken&&eff!=='allMpDamage'&&(eff.includes('Damage')||eff==='heal'||eff==='fullHeal'||eff==='celestialHeal')&&globalThis.DQ3_LINK_SUPPORT?.extraSpell(caster,args.round??1)){
  const again=cast({...args,linkEcho:echoToken,emit:(type,x)=>{if(type!=='spell-no-target')emit(type,x);}});
  affected.push(...(again.affected??[]));
 }
 return {ok:true,spell:s,spent:s.mp,affected:[...new Set(affected)]};
}
function observedSpellDamage(u,raw,turn,element,guards){const d=mitigateMagic(u,raw,turn,element);return guards?.has(u.id)?Math.floor(d/2):d;}
function mitigateMagic(u,damage,turn=1,element){
 damage=globalThis.DQ3MedalCombat?.reduce(u,damage,'spell',element)??damage;
 const vulnerable=(u?.battleSpellFrailtyUntil??0)>=turn?1+.25*(u.battleSpellFrailtyStages||1):1;
 const ward=(u?.battleMagicWardUntil??0)>=turn?(u.battleMagicWardStages===2?4:2):1;
 return Math.max(0,Math.floor(damage*vulnerable/Math.max(ward,(u?.battleCelestialWardUntil??0)>=turn?2:1)));
}
function losesTurn(actor,{rng=Math.random,emit=()=>{},sleepRecovery}={}){
 if(actor.condition==='paralyzed'){emit('inactive-turn',{actor:actor.id,condition:'paralyzed'});return true;}
 if(Number.isInteger(actor.battleSleep)||['sleep','asleep'].includes(actor.condition)){
  const v=Number.isInteger(actor.battleSleep)?actor.battleSleep:3;
  // Optional deep sleep: one guaranteed inactive turn before normal FC
  // recovery rolls. Existing counters 0..3 take the exact prior route.
  if(v===4){actor.battleSleep=3;emit('sleep-turn',{actor:actor.id,woke:false});return true;}
  const fallback=(counter,random)=>{const woke=Math.floor(random()*256)<=[255,192,128,64][counter];return {woke,next:woke?0:Math.max(0,counter-1)};};
  const check=(sleepRecovery||globalThis.DQ3StatusTactics?.recovery||fallback)(v,rng);
  if(check.woke){delete actor.battleSleep;if(['sleep','asleep'].includes(actor.condition))actor.condition='normal';}
  else actor.battleSleep=check.next;
  emit('sleep-turn',{actor:actor.id,woke:check.woke});return true;
 }
 return false;
}
function confusedTarget(actor,same,other,rng=Math.random){
 if(!actor.battleConfused)return undefined;
 const allies=same.filter(a=>a.id!==actor.id&&a.hp>0);
 const options=allies.length?allies:other.filter(a=>a.hp>0);
 return options.length?options[Math.floor(roll(rng)*options.length)]:null;
}
function finishConfusedAction(actor,emit=()=>{}){
 if(!Number.isInteger(actor?.battleConfusionTurns))return false;
 if(--actor.battleConfusionTurns>0)return false;
 delete actor.battleConfusionTurns;delete actor.battleConfused;if(actor.condition==='confused')delete actor.condition;
 emit('effect',{actor:actor.id,lines:[actor.name+'は　われにかえった！']});return true;
}
function blindMiss(actor,rng){return actor.blinded===true&&Math.floor(roll(rng)*256)<160;}
function mitigateBreath(target,damage,element,turn=1){
 if(target?.side==='enemy')damage=globalThis.DQ3BattleResistance?.scale(target,element,damage,'breath')??damage;
 if(globalThis.DQ3MedalCombat?.masteredMetal(target))return 0;
 if((target?.battleCelestialWardUntil??0)>=turn)return Math.floor((globalThis.DQ3MedalCombat?.reduce(target,damage,'breath',element)??damage)/2);
 if(target?.battleBreathWard)return Math.floor(damage*2/3);
 return globalThis.DQ3MedalCombat?.reduce(target,damage,'breath',element)??damage;
}
function clearHeroDance(target){
 const dance=target.battleHeroDance;if(!dance)return false;
 if(Number.isFinite(target.battleAttackScale)&&Number.isFinite(target.battleBaseAttack)){
  target.battleAttackScale=Math.max(100,target.battleAttackScale-50);
  target.attack=Math.min(1999,Math.floor(target.battleBaseAttack*target.battleAttackScale/100));
 }else target.attack=Math.max(0,target.attack-dance.gain);
 delete target.battleHeroDance;
 return true;
}
function clearPolkaDefense(target){
 const mark=target.battlePolkaDefense;if(!mark)return false;
 target.defense=Math.max(0,target.defense-mark.gain);delete target.battlePolkaDefense;return true;
}
function removeBuffs(target){
 const timeBuff=target.battleTimeWall!=null||target.battleDoorSealUntil!=null;delete target.battleTimeWall;delete target.battleDoorSealUntil;
 let done=timeBuff||target.linkSupport!=null||target.battlePolka!=null||target.battlePolkaDefense!=null||target.battleHolyPrayerUntil!=null||target.battleLambdaUntil!=null;
 delete target.battleLambdaUntil;delete target.linkSupport;delete target.linkTurn;
 delete target.battleHolyPrayerUntil;
 delete target.battleHeroDance;delete target.battleAttackScale;delete target.battlePolka;delete target.battlePolkaDefense;
 if(target.battleBeastUntil!=null){delete target.battleBeastFrom;delete target.battleBeastUntil;done=true;}
 for(const [k,t] of [['battleBaseDefense','defense'],['battleBaseAttack','attack'],['battleBaseAgility','agility']])if(Number.isFinite(target[k])){target[t]=target[k];delete target[k];done=true;}
 if(target.battleBreathWard){delete target.battleBreathWard;done=true;}
 if(target.battleCelestialWardUntil!=null){delete target.battleCelestialWardUntil;done=true;}
 if(target.battleMagicWardUntil!=null){delete target.battleMagicWardUntil;delete target.battleMagicWardStages;done=true;}
 return done;
}
const castItem=input=>cast({...input,itemSource:itemToken,spellWard:input.physicalItem?undefined:globalThis.DQ3SpecialSpells?.ward});
const api=Object.freeze({wisdomPower,statLimit,enemyRanges,observedSpellDamage,finishConfusedAction,enemyPartyStatusResists,clearRevivalStatus,castItem,catalog,list,sortBook,sortKnownNames,heroBookActor,command,validate,validateSpell:validate,cast,useSpell:cast,mitigateBreath,mitigateMagic,removeBuffs,clearHeroDance,clearPolkaDefense,losesTurn,confusedTarget,blindMiss,
 provenance:'FC版の対象・MP・基本範囲。習得はレベル目安、敵耐性はFC資料と照合。乱数列・バフ上限・復活成功率などは別途検証。'});
globalThis.DQ3BattleSpells=api;if(typeof module!=='undefined')module.exports=api;
})();
