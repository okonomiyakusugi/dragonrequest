/* HD-2D prize traits layered over this port's FC battle damage and resistances. */
(function(g){
'use strict';
const dragonNames=new Set(['スカイドラゴン','スノードラゴン','サラマンダー','ドラゴン','キースドラゴン','ダースドラゴン','スカルゴン','ドラゴンゾンビ','ガメゴン','ガメゴンロード','しんりゅう','グランドラゴーン','ヒドラ','キングヒドラ','やまたのおろち']);
const named=x=>x?.normalize?.('NFKC').replace(/[ァ-ヶ]/g,k=>String.fromCharCode(k.charCodeAt(0)-96)).replace(/[\s　]/g,'');
const dragons=new Set(Array.from(dragonNames,n=>named(n)));
const isDragon=row=>row?.family==='dragon'||dragons.has(named(row?.name));
const equipment=row=>Array.isArray(row?.equippedSlots)?row.equippedSlots.map(i=>row.items?.[i]):row?.equipment||[];
const has=(row,key)=>equipment(row).includes(key);
const weapon=row=>equipment(row).find(k=>k==='ドラゴンテイル'||k==='ドラゴンクロウ'||k==='ほのおのブーメラン');
const normal=actor=>actor?.hp>0&&!(Number.isInteger(actor.battleSleep)||['sleep','asleep','paralyzed','dead'].includes(actor.condition));
// The grade table is the port's measured FC Gira-family table, used as a
// fallback where a synthetic encounter does not supply its own fire affinity.
const fireClasses='0000000002000000100010110011110301130110131100210310212103312121110011001100213121011210112000310121232200123022001110122121210013102230111';
function fireScale(target){
  const n=target?.resistances?.fire;
  if(Number.isInteger(n)&&n>=0&&n<=3)return [1,.8,.45,0][n];
  const id=target?.monsterRecordId;
  const record=Number.isInteger(id)&&named(g.DQ3DebugMonsterFacts?.[id]?.[0])===named(target?.name)?id:
    g.DQ3DebugMonsterFacts?.findIndex(row=>named(row[0])===named(target?.name));
  return [1,.8,.45,0][+fireClasses[record]]??1;
}
function reduce(target,damage,kind,element){
  if(damage<=0)return damage;
  const thermal=kind==='breath'||kind==='elemental-weapon'&&element==='fire';
  const majorSpell=kind==='spell'&&['fire','ice','wind','lightning','blast','gira','mera'].includes(element);
  let numerator=1,denominator=1;
  if(kind==='spell'&&has(target,'まほうのたて')){numerator*=3;denominator*=4;}
  if((thermal||majorSpell&&['fire','ice','gira','mera'].includes(element))&&has(target,'ドラゴンシールド')){numerator*=3;denominator*=4;}
  if(kind==='spell'&&has(target,'マジカルスカート')){numerator*=3;denominator*=4;}
  if((thermal||majorSpell)&&has(target,'ひかりのドレス')){numerator*=2;denominator*=3;}
  if(thermal&&has(target,'ドラゴンローブ')){numerator*=2;denominator*=3;}
  if((thermal||majorSpell)&&has(target,'めがみのたて')){numerator*=3;denominator*=4;}
  if((thermal||majorSpell&&element!=='blast')&&has(target,'そうてんのトーガ')){numerator*=3;denominator*=4;}
  return numerator===denominator?damage:Math.floor(damage*numerator/denominator);
}
function physical(actor,target,damage){
  if(damage<=0)return damage;
  switch(weapon(actor)){
    case 'ドラゴンテイル':case 'ドラゴンクロウ':return isDragon(target)?Math.min(65535,Math.floor(damage*13/10)):damage;
    case 'ほのおのブーメラン':return reduce(target,Math.floor(damage*fireScale(target)),'elemental-weapon','fire');
    default:return damage;
  }
}
const evade=(target,rng)=>normal(target)&&has(target,'しのびのふく')&&rng()<.125;
const protects=(target,kind,rng)=>['poison','sleep','paralysis','paralyzed'].includes(kind)&&has(target,'そうてんのトーガ')&&rng()<.30;
const spellElement=(id,element)=>/^io(?:ra|nazun|grande)?$/.test(id)?'blast':element;
const api=Object.freeze({equipment,isDragon,physical,evade,protects,reduce,spellElement});
g.DQ3MedalCombat=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
