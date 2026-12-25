/* HD-2D prize traits layered over this port's FC battle damage and resistances. */
(function(g){
'use strict';
const dragonNames=new Set(['スカイドラゴン','スノードラゴン','サラマンダー','ドラゴン','キースドラゴン','ダースドラゴン','スカルゴン','ドラゴンゾンビ','ガメゴン','ガメゴンロード','しんりゅう','グランドラゴーン','ヒドラ','キングヒドラ','やまたのおろち']);
const named=x=>x?.normalize?.('NFKC').replace(/[ァ-ヶ]/g,k=>String.fromCharCode(k.charCodeAt(0)-96)).replace(/[\s　]/g,'');
const dragons=new Set(Array.from(dragonNames,n=>named(n)));
const isDragon=row=>row?.family==='dragon'||dragons.has(named(row?.name));
const equipment=row=>(Array.isArray(row?.equippedSlots)?row.equippedSlots.map(i=>row.items?.[i]):row?.equipment||[]).filter(item=>!g.DQ3FieldInventory?.legendItem?.(item)||g.DQ3FieldInventory.legendEligible(item,row?.job,row?.id));
const skyFull=row=>g.DQ3FieldInventory?.skySolo?.(row?.id)&&['てんくうのつるぎ','てんくうのよろい','てんくうのたて','てんくうのかぶと'].every(item=>equipment(row).includes(item));
const has=(row,key)=>equipment(row).includes(key);
const reckFull=row=>g.DQ3FieldInventory?.dq6Reck(row?.id)&&['ラミアスのつるぎ','オルゴーのよろい','スフィーダのたて','セバスのかぶと'].every(item=>has(row,item));
const ramiasRepeat=(row,rng)=>has(row,'ラミアスのつるぎ')&&(reckFull(row)||rng()<(g.DQ3FieldInventory?.dq6Reck(row.id)?.5:.25));
const orgoHeal=row=>has(row,'オルゴーのよろい')?Math.min(Math.max(0,row.maxHp-row.hp),Math.max(1,Math.floor(row.maxHp*(reckFull(row)?10:g.DQ3FieldInventory?.dq6Reck(row.id)?6:3)/100))):0;
const enhancedWeapon=new Set(['どくばり','アサシンダガー','はやぶさのけん','まじんのオノ','はかいのつるぎ','りりょくのつえ','ドラゴンキラー','ゾンビキラー','ドラゴンテイル','ドラゴンクロウ','ほのおのブーメラン','もろはのつるぎ']);
const weapon=row=>equipment(row).find(k=>globalThis.DQ3FieldInventory?.iteminfo(k)?.[0]===0||enhancedWeapon.has(k));
const boss=row=>row?.battleBoss===true||((row?.nativeId??row?.monsterRecordId??-1)>=129&&(row?.nativeId??row?.monsterRecordId??-1)<=138)||/^(カンダタ|やまたのおろち|ボストロール|バラモス(?!エビル)|ゾーマ|しん[・]?ゾーマ|キングヒドラ|しんりゅう|グランドラゴーン|ダークドレアム|グランドラグーン)/.test(row?.name||'');
const banishable=(row,rng)=>!boss(row)&&!(g.DQ3BattleResistance?.resists(row,'banish',rng)??((row?.resistances?.banish??0)>0&&rng()>=([1,.70,.30,0][row.resistances.banish]??0)));
function mpCost(row,cost){
 if(cost<=0)return cost;
 const hat=has(row,'ふしぎなぼうし')?Math.min(cost,Math.floor(cost*3/4)+1):cost;
 const raw=has(row,'ふしぎなボレロ')?Math.min(hat,Math.floor(hat/2)+1):hat;return g.DQ3JobMastery?.discount(row,raw)??raw;
}
function protectDeath(row,spell,rng=Math.random){
 if(row?.side!=='party')return null;
 if(protects(row,spell==='zaki'||spell==='zaraki'?'zaki':'death',rng))return 'ward';
 const i=row.items?.indexOf('いのちのいし')??-1;
 if(i<0)return null;
 row.items.splice(i,1);
 if(Array.isArray(row.equippedSlots))row.equippedSlots=row.equippedSlots.filter(s=>s!==i).map(s=>s>i?s-1:s);
 return 'stone';
}
const assassination=(target,rng)=>target?.side==='enemy'&&!boss(target)&&rng()<1/8;
const normal=actor=>actor?.hp>0&&!(Number.isInteger(actor.battleSleep)||['sleep','asleep','paralyzed','dead'].includes(actor.condition));
// The grade table is the port's measured FC Gira-family table, used as a
// fallback where a synthetic encounter does not supply its own fire affinity.
const fireClasses='0000000002000000100010110011110301130110131100210310212103312121110011001100213121011210112000310121232200123022001110122121210013102230111';
function fireScale(target){
  const grade=g.DQ3BattleResistance?.grade(target,'fire');
  if(grade!==undefined)return [1,.8,.45,0][grade];
  const n=target?.resistances?.fire;
  if(Number.isInteger(n)&&n>=0&&n<=3)return [1,.8,.45,0][n];
  const id=target?.monsterRecordId;
  const record=Number.isInteger(id)&&named(g.DQ3DebugMonsterFacts?.[id]?.[0])===named(target?.name)?id:
    g.DQ3DebugMonsterFacts?.findIndex(row=>named(row[0])===named(target?.name));
  return [1,.8,.45,0][+fireClasses[record]]??1;
}
const elementFamily=e=>['fire','gira','mera','blast'].includes(e)?'fire':['ice','wind','lightning','dark','earth','light'].includes(e)?e:null;
// Mastered vocation resistance is a career perk in this remake. Never copy it from another actor,
// infer it from the current job, or store a second flag outside the persisted mastery history.
const metalJob='liquid-metal';
const masteredMetal=row=>row?.battleNoMagic!==true&&row?.side!=='enemy'&&g.DQ3JobMastery?.info(metalJob,row?.masteryWins?.[metalJob])?.rank===8;
function damageFactor(target,kind,element,gear=true){
  // Material-based fire/ice protection remains physical; magic and legendary
  // wards cannot act here. Raw equipment DEF/ATK never uses this code.
  if(target?.battleNoMagic===true){
   let numerator=1,denominator=1;
   if(gear&&kind==='breath'){
    if(has(target,'ドラゴンメイル')||has(target,'ドラゴンローブ')){numerator*=2;denominator*=3;}
    if(has(target,'ドラゴンシールド')){numerator*=3;denominator*=4;}
   }
   return [numerator,denominator];
  }
  if(masteredMetal(target)&&(kind==='breath'||kind==='spell'&&elementFamily(element)))return [0,1];
  const elementPerk=(kind==='breath'||kind==='spell'&&elementFamily(element))?(g.DQ3JobMastery?.perk(target,'element')??0):0;
  if(!gear)return elementPerk?[Math.max(0,100-elementPerk),100]:[1,1];
  const thermal=kind==='breath'||kind==='elemental-weapon'&&element==='fire';
  const majorSpell=kind==='spell'&&['fire','ice','wind','lightning','blast','gira','mera'].includes(element);
  let numerator=elementPerk?Math.max(0,100-elementPerk):1,denominator=elementPerk?100:1;
  if(kind==='spell'){
   if(has(target,'じごくのよろい'))denominator*=4;
   else if(['まほうのよろい','まほうのほうい','ひかりのよろい','みずのはごろも'].some(n=>has(target,n))){numerator*=2;denominator*=3;}
  }else if(thermal&&['ひかりのよろい','みずのはごろも','ドラゴンメイル','ゆうしゃのたて'].some(n=>has(target,n))){
   // FC fire/ice breath gear is one reduction, never armor × shield.
   numerator*=2;denominator*=3;
  }
  if(kind==='spell'&&majorSpell&&has(target,'てんくうのよろい')){numerator*=2;denominator*=3;}
  if(thermal&&has(target,'てんくうのたて')){numerator*=2;denominator*=3;}
  if(kind==='breath'&&has(target,'てんくうのよろい')){numerator*=85;denominator*=100;}
  if(kind==='spell'&&elementFamily(element)&&has(target,'てんくうのたて')){numerator*=85;denominator*=100;}
  // Solo's full set remains useful after the attack/defense ceiling.
  // Its ward halves the remaining spell/breath damage, not physical hits.
  if(skyFull(target)&&(kind==='spell'&&elementFamily(element)||kind==='breath'))denominator*=2;
  if(kind==='spell'&&has(target,'まほうのたて')){numerator*=3;denominator*=4;}
  if(thermal&&has(target,'ドラゴンシールド')){numerator*=3;denominator*=4;}
  if(kind==='spell'&&(has(target,'マジカルスカート')||has(target,'まほうのまえかけ'))){numerator*=3;denominator*=4;}
  if((thermal||majorSpell)&&has(target,'ひかりのドレス')){numerator*=2;denominator*=3;}
  if(thermal&&has(target,'ドラゴンローブ')){numerator*=2;denominator*=3;}
  if((thermal||majorSpell)&&has(target,'めがみのたて')){numerator*=3;denominator*=4;}
  if((thermal||majorSpell&&element!=='blast')&&has(target,'そうてんのトーガ')){numerator*=3;denominator*=4;}
  if((kind==='spell'&&elementFamily(element)||kind==='breath')&&(has(target,'ウロボロスのたて')||has(target,'むきゅうのたて')))denominator*=2;
  if((kind==='spell'&&elementFamily(element)||kind==='breath')&&has(target,'せいれいのたて')){numerator*=3;denominator*=4;}
  if((kind==='spell'&&elementFamily(element)||kind==='breath')&&has(target,'せかいのころも')){numerator*=3;denominator*=4;}
  const family=elementFamily(element);
  if((thermal||kind==='spell')&&family==='fire'&&has(target,'オルゴーのよろい')){numerator*=2;denominator*=3;}
  if((thermal||kind==='spell')&&family==='ice'&&has(target,'スフィーダのたて')){numerator*=2;denominator*=3;}
  if((thermal||kind==='spell')&&(family==='fire'&&has(target,'ほのおのゆびわ')||family==='ice'&&has(target,'こおりのゆびわ'))){numerator*=3;denominator*=4;}
  return [numerator,denominator];
}
function reduce(target,damage,kind,element){
  if(damage<=0)return damage;
  const [numerator,denominator]=damageFactor(target,kind,element);
  const reduced=numerator===denominator?damage:Math.floor(damage*numerator/denominator);
  // Preserve the SFC fixed reductions too. The new ratio is the scalable floor.
  const family=elementFamily(element),thermal=kind==='breath'||kind==='elemental-weapon'&&element==='fire';
  const nativeFloor=target?.battleNoMagic!==true&&(thermal||kind==='spell')?(family==='fire'&&has(target,'オルゴーのよろい')?35:family==='ice'&&has(target,'スフィーダのたて')?30:0):0;
  return Math.max(0,Math.min(reduced,damage-nativeFloor));
}
const statusKind=k=>({paralyzed:'paralysis',asleep:'sleep',confused:'confuse',silenced:'seal',expel:'banish',drain:'mpDrain',slow:'agilityDown',zaki:'death'})[k]??k;
const covered=new Set(['poison','sleep','paralysis','confuse','blind','seal','death','sacrifice','mpDrain','agilityDown','defenseDown','banish']);
function statusRate(target,raw,gear=true){
 const kind=statusKind(raw);
 if(masteredMetal(target)&&covered.has(kind))return 100;
 const career=kind==='death'?(g.DQ3JobMastery?.perk(target,'death')??0):0;
 if(!gear||target?.battleNoMagic===true)return career;
 if(kind==='sacrifice'&&has(target,'せいなるまもり'))return 100;
 if(kind==='death'){
  if(has(target,'せいなるまもり'))return 100;
  const remaining=(100-career)*(raw==='zaki'&&has(target,'てんしのローブ')?.5:1)*(has(target,'てんくうのかぶと')?.5:1)*(has(target,'セバスのかぶと')?.125:1);
  return Math.round(100-remaining);
 }
 const rates=[];
 if(['sleep','confuse','seal'].includes(kind)&&has(target,'セバスのかぶと'))rates.push(87.5);
 if(['blind','mpDrain'].includes(kind)&&has(target,'セバスのかぶと'))rates.push(50);
 if(['sleep','confuse','paralysis'].includes(kind)&&has(target,'てんくうのかぶと'))rates.push(67);
 if(['poison','sleep','paralysis','confuse','blind','seal'].includes(kind)&&has(target,'ゆうしゃのうでわ'))rates.push(50);
 if(['poison','sleep','paralysis'].includes(kind)&&has(target,'そうてんのトーガ'))rates.push(30);
 if(['poison','sleep','paralysis'].includes(kind)&&has(target,'せいれいのよろい'))rates.push(25);
 if(['poison','sleep','paralysis','confuse'].includes(kind)&&has(target,'まもののまもり'))rates.push(75);
 if(kind==='sleep'&&has(target,'めざましリング'))rates.push(50);
 if(['confuse','seal'].includes(kind)&&has(target,'まよけのすず'))rates.push(50);
 return Math.round(100*(1-rates.reduce((n,v)=>n*(100-v)/100,1)));
}
const damageRows=[
 ['メラ・ギラ','spell','fire'],['イオ','spell','blast'],['ヒャド','spell','ice'],['バギ','spell','wind'],
 ['デイン','spell','lightning'],['ドルマ','spell','dark'],['ほのおのいき','breath','fire'],['つめたいいき','breath','ice']
];
const statusRows=[
 ['ねむり','sleep'],['どく','poison'],['マヒ','paralysis'],['こんらん','confuse'],['まぼろし','blind'],['じゅもんふうじ','seal'],['ザキ・ザラキ','zaki'],['ほかのそくし','death'],
 ['ＭＰすいとり','mpDrain'],['しゅびダウン','defenseDown'],['すばやさダウン','agilityDown'],['ニフラム','banish'],['メガンテ','sacrifice']
];
function resistancePages(target){
 const pc=(kind,e,gear)=>{const [n,d]=damageFactor(target,kind,e,gear);return Math.round((d-n)*100/d);};
 const row=(label,total,base)=>({label,total,bonus:total-base});
 const damage=damageRows.map(([l,k,e])=>row(l,pc(k,e,true),pc(k,e,false)));
 const status=statusRows.map(([l,k])=>row(l,statusRate(target,k),statusRate(target,k,false)));
 return [{caption:'ダメージけいげん',rows:damage},{caption:'じょうたいいじょう',rows:status.slice(0,8)},{caption:'そのほかのたいせい',rows:status.slice(8)}];
}
function physical(actor,target,damage,rng=Math.random,critical=false,magicSuppressed=false){
  if(damage<=0)return damage;
  if(magicSuppressed&&['てんくうのつるぎ','ラミアスのつるぎ','ゆうしゃのつるぎ','ハイパーノヴァ','ほのおのブーメラン','ゾンビキラー'].includes(weapon(actor)))return damage;
  if(weapon(actor)==='てんくうのつるぎ'){
    const boost=g.DQ3FieldInventory?.skySolo?.(actor?.id)?1.2:1.1;
    return Math.min(65535,Math.floor(damage*boost*(skyFull(actor)?1.2:1)));
  }
  if(reckFull(actor)&&weapon(actor)==='ラミアスのつるぎ')return Math.min(65535,Math.floor(damage*115/100));
  switch(weapon(actor)){
    case 'ゆうしゃのつるぎ':case 'ハイパーノヴァ':return Math.floor(damage*([1,.8,.45,0][g.DQ3BattleResistance?.grade(target,'lightning')??target.resistances?.lightning??0]??1));
    case 'ドラゴンテイル':case 'ドラゴンクロウ':return isDragon(target)?Math.min(65535,Math.floor(damage*13/10)):damage;
    case 'ドラゴンキラー':return !critical&&isDragon(target)?damage+16+Math.floor(rng()*17):damage;
    case 'ゾンビキラー':return !critical&&banishable(target,rng)?damage+16+Math.floor(rng()*17):damage;
    case 'ほのおのブーメラン':return reduce(target,Math.floor(damage*fireScale(target)),'elemental-weapon','fire');
    default:return damage;
  }
}
function weaponDebuff(actor,target,rng){
 if(!['ぎんがのつるぎ','てんがいのつるぎ','ゴッドアックス'].includes(weapon(actor))||target.side!=='enemy'||!target.hp||rng()>=.5||g.DQ3BattleResistance?.resists(target,'defenseDown',rng))return 0;
 const before=target.defense;target.battleBaseDefense??=before;target.defense=Math.max(0,before-Math.max(1,Math.floor(before*.25)));return before-target.defense;
}
const evade=(target,rng)=>normal(target)&&(target?.battleNoMagic!==true&&has(target,'やみのころも')?rng()<.25:(has(target,'しのびのふく')||has(target,'みかわしのふく'))&&rng()<.125);
const protects=(target,kind,rng)=>{const rate=statusRate(target,kind);return rate===100||rate>0&&rng()<rate/100;};
function curseStops(actor,type,rng,emit){
 if(!has(actor,'じごくのよろい')&&!(type==='attack'&&weapon(actor)==='はかいのつるぎ'))return false;
 const stops=(has(actor,'じごくのよろい')&&rng()<1/3)||(type==='attack'&&weapon(actor)==='はかいのつるぎ'&&rng()<1/4);
 if(stops)emit('effect',{actor:actor.id,lines:[actor.name+'は　のろいで','うごけなかった！']});
 return stops;
}
function bossAttack(actor,foe,{rng,emit,hit,direct}){
 const eq=weapon(actor);
 if(eq==='りりょくのつえ'&&actor.mp>=3){actor.mp-=3;emit('equipment-mp',{actor:actor.id,remainingMp:actor.mp});}
 if(eq==='どくばり'){direct(1,'attack');return;}
 if(eq==='まじんのオノ'){
  const r=rng();
  if(r<1/8){emit('attack-miss',{actor:actor.id,target:foe.id});return;}
  if(r<1/4){direct(globalThis.DQ3_NATIVE_RULES?.criticalDamage(actor.attack,Math.floor(rng()*256))??actor.attack,'critical-hit');return;}
 }
 if(eq==='はかいのつるぎ'&&rng()<1/16){direct(globalThis.DQ3_NATIVE_RULES?.criticalDamage(actor.attack,Math.floor(rng()*256))??actor.attack,'critical-hit');return;}
 const critical=g.DQ3JobMastery?.perk(actor,'critical')??0;
 const strike=()=>{if(critical&&eq!=='まじんのオノ'&&eq!=='はかいのつるぎ'&&rng()<critical/100)direct(g.DQ3_NATIVE_RULES?.criticalDamage(actor.attack,Math.floor(rng()*256))??actor.attack,'critical-hit');else hit();};
 const before=foe.hp;
 strike();
 if(foe.hp<before&&actor.hp&&has(actor,'もろはのつるぎ')){
  const damage=Math.floor((before-foe.hp)/4)+1;
  actor.hp=Math.max(0,actor.hp-damage);
  emit('effectDamage',{actor:actor.id,target:actor.id,damage,remainingHp:actor.hp,lines:[actor.name+'は　けんの　はんどうを　うけた！']});
  if(!actor.hp){actor.condition='dead';emit('knockout',{actor:actor.id});}
 }
 if(eq==='はやぶさのけん'&&foe.hp&&actor.hp)strike();
}
function bossShield(target,damage){return has(target,'なげきのたて')?Math.floor(damage/2):damage;}
function bossShieldEcho(target,damage,party,rng,emit){
 if(!has(target,'なげきのたて')||damage<=0)return;
 const live=party.filter(a=>a.hp>0),hit=live[Math.floor(rng()*live.length)];
 if(!hit)return;
 hit.hp=Math.max(0,hit.hp-damage);
 emit('effectDamage',{actor:target.id,target:hit.id,damage,remainingHp:hit.hp,lines:[hit.name+'は　はねかえった',damage+'のダメージを　うけた！']});
 if(!hit.hp){hit.condition='dead';emit('knockout',{actor:hit.id});}
}
const spellElement=(id,element)=>/^io(?:ra|nazun|grande)?$/.test(id)?'blast':element;
const api=Object.freeze({equipment,has,weapon,reckFull,ramiasRepeat,orgoHeal,boss,banishable,assassination,mpCost,protectDeath,curseStops,bossAttack,bossShield,bossShieldEcho,isDragon,physical,weaponDebuff,evade,protects,reduce,spellElement,masteredMetal,resistancePages,damageFactor,statusRate});
g.DQ3MedalCombat=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
