/* Original early event semantics; the whole game does not share this reducer yet. */
(() => {
'use strict';
const MAGIC='まほうのかぎ',LETTER='おうのてがみ',SEED='スタミナのたね',BANGLE='ほしふるうでわ',GOLDEN_CLAWS='おうごんのつめ';
const KEY='とうぞくのカギ',BALL='まほうのたま',MOVIE=481;
const tiles=[[7,14,1],[8,14,13],[9,14,13],[10,14,2],[7,15,5],[8,15,13],[9,15,13],[10,15,6]];
const byte=x=>Number.isInteger(x)&&x>=0&&x<=255?x:0;
// Keep the same remaining nighttime steps for 204..239 in older saves,
// whose counter erroneously used a 240-step cycle.
const savedClock=n=>!Number.isInteger(n)?undefined:n<0||n>239?0:n>=204?n-36:n;
// Earlier books used the third-world story flag as their growth unlock.
 // Migrate only when the new flag is absent, and preserve explicit false.
const growthUnlocked=x=>x?.growthUnlocked===true||(x?.growthUnlocked===undefined&&globalThis.DQ3ThirdWorld?.restore(x)?.thirdWorldUnlocked===true);
const restore=x=>({...globalThis.DQ3ExplorationLoot?.restore(x),motherReturnCount:Math.min(3,Math.max(0,Number.isInteger(x?.motherReturnCount)?x.motherReturnCount:0)),motherStubbornBookClaimed:x?.motherStubbornBookClaimed===true,arenaSpecialReady:Number.isInteger(x?.arenaSpecialReady)?x.arenaSpecialReady&31:0,arenaSpecialTitles:Number.isInteger(x?.arenaSpecialTitles)?x.arenaSpecialTitles&31:0,encounteredSpecies:[...new Set((Array.isArray(x?.encounteredSpecies)?x.encounteredSpecies:[]).filter(k=>typeof k==='string'&&/^[ぁ-ゖーa-z0-9-]{1,36}$/u.test(k)))].slice(0,512),prisonOrtegaTalks:Number.isInteger(x?.prisonOrtegaTalks)?Math.max(0,Math.min(2,x.prisonOrtegaTalks)):0,hobbitHeroKnown:x?.hobbitHeroKnown===true,mapSurvey:globalThis.DQ3WorldMap?.surveyRestore(x?.mapSurvey),mapLandmarks:globalThis.DQ3WorldMap?.landmarkRestore(x?.mapLandmarks),mapUpperClaimed:x?.mapUpperClaimed===true,mapSurveyReward:x?.mapSurveyReward===true,mapLowerClaimed:x?.mapLowerClaimed===true,...globalThis.DQ3ThirdWorld?.restore(x),growthUnlocked:growthUnlocked(x),orgoWalkCounter:Number.isInteger(x?.orgoWalkCounter)&&x.orgoWalkCounter>=0&&x.orgoWalkCounter<8?x.orgoWalkCounter:0,zenithTreeClaims:globalThis.DQ3WorldTree?.zenithClaims(x)||[],zenithGuardianWon:globalThis.DQ3WorldTree?.guardianWon(x)||false,...globalThis.DQ3ZomaAbyss?.restore(x),...globalThis.DQ3ThirdTrials?.restore(x),...globalThis.DQ3Nizelpha?.restore(x),...globalThis.DQ3RiftRealms?.restore(x),...globalThis.DQ3TimeVaults?.restore(x),smallMedalCount:globalThis.DQ3MonsterMedals?.smallCount(x?.smallMedalCount)??0,bookshop:globalThis.DQ3Bookshop?.restore(x?.bookshop),...globalThis.DQ3IceCave?.restore(x),...globalThis.DQ3HiddenTower?.restore(x),hiddenCaveClaims:globalThis.DQ3HiddenCave?.claims(x)||[],...((x?.pachisi5Unlocked===true)?{pachisi5Unlocked:true}:{}),...globalThis.DQ3FirstKandata?.restore(x),...globalThis.DQ3Treasure?.restore(x),ramia:globalThis.DQ3Ramia?.restore(x?.ramia),merchantRecord:x?.merchantRecord??null,fieldClock:savedClock(x?.fieldClock),...globalThis.DQ3PurpleOrb?.restore(x),...globalThis.DQ3MerchantQuest?.restore(x),...globalThis.DQ3GreenSilver?.restore(x),...globalThis.DQ3SamanaoQuest?.restore(x),...globalThis.DQ3Baramos?.restore(x),...globalThis.DQ3LowerRoute?.restore(x),...globalThis.DQ3GhostField?.restore(x),...globalThis.DQ3Endgame?.restore(x),...globalThis.DQ3ShipQuest?.restore(x),...globalThis.DQ3OrbQuest?.restore(x),...globalThis.DQ3LastKey?.restore(x),...globalThis.DQ3FieldKeys?.restore(x),...globalThis.DQ3GoldenClawRoute?.restore(x),...globalThis.DQ3Reeve?.restore(x),f60bf:byte(x?.f60bf),f60b6:byte(x?.f60b6),doorOpen:x?.doorOpen===true,caveDoors:byte(x?.caveDoors)&7,f60b7:byte(x?.f60b7)&254,pyramidChests:byte(x?.pyramidChests)&3,gateDoors:byte(x?.gateDoors)&3,nordLead:x?.nordLead===true,nordOpened:x?.nordOpened===true,nordDoor:x?.nordDoor===true,bahDoor1:byte(x?.bahDoor1)&63,bahDoor2:byte(x?.bahDoor2)&3,shrineDoor:[4,8].includes(x?.shrineDoor)?x.shrineDoor:0,hiddenSatoriReceived:byte(x?.hiddenSatoriReceived)&3,zenithianClaims:globalThis.DQ3JobMastery?.zenithianClaims(x)||[],isisBangle:x?.isisBangle===true,isisPrayerSearchDone:x?.isisPrayerSearchDone===true,isisPrayerGiftReceived:x?.isisPrayerGiftReceived===true});
function action(q,e){
 const flags=restore(q),items=[...(e.items||[])];
 const here=(r,x,y,d)=>e.room==='r'+r&&e.x===x&&e.y===y&&(!d||e.dir===d);
 const make=(message,extra={})=>({flags,items,message,...extra});
 const give=(key,mask,m)=>{if(items.length>=8)return make(null,{full:true});if(!(flags.f60bf&mask))items.push(key);flags.f60bf|=mask;return make(m,{got:key});};
 // Rev0A: the queen exchanges the ruby in its actual carrier's slot;
 // the village flag is set by powder use only on these two maps.
 const ruby='ゆめみるルビー',powder='めざめのこな',awake=!!(flags.f60b7&4);
 if((e.kind==='talk'||e.kind==='elfExchange')&&here(132,24,7,'up')){
  const roster=(e.partyRows||[]).slice().sort((a,b)=>a.slot-b.slot);
  if(awake||roster.some(p=>p.items?.includes(powder)))return e.kind==='talk'?make(1546):null;
  const carrier=roster.find(p=>p.items?.includes(ruby))||(e.owner==='reserve'&&items.includes(ruby)?{id:e.owner,items}:null);
  if(e.kind==='talk')return carrier?make([1543,1544,1545],{after:'elfExchange'}):make(1543);
  if(!carrier)return null;
  const bag=carrier.items.slice();bag[bag.indexOf(ruby)]=powder;
  return make(null,{got:powder,...(carrier.id===e.owner?{items:bag}:{bagUpdates:{[carrier.id]:bag}})});
 }
 if(e.kind==='use'&&e.item===powder&&items.includes(powder)){
  if(awake||!['r11','r120'].includes(e.room))return make([354,64],{substitute:powder});
  return make(354,{substitute:powder,after:'noanielsWake',afterExtra:{slot:e.itemIndex}});
 }
 if(e.kind==='noanielsWake'&&!awake&&['r11','r120'].includes(e.room)&&items.includes(powder)){
  const at=items[e.slot]===powder?e.slot:items.indexOf(powder);
  flags.f60b7|=4;
  return make(282,{removeBagSlot:{id:e.owner,index:at},resetActors:true});
 }
 if(e.night&&(here(81,1,4,'up')||here(81,2,3,'left')||e.room==='r81'&&e.actorId==='r81actor1night')){
   if(e.kind==='talk')return make(1527,{answer:'isisNightWeapon',afterExtra:{actorId:e.actorId}});
   if(e.kind==='answer'&&e.question==='isisNightWeapon')return e.yes?make(1528):make(1529,{answer:'isisNightArmor',afterExtra:{actorId:e.actorId}});
   if(e.kind==='answer'&&e.question==='isisNightArmor')return make(e.yes?1528:1530);
 }
 if((e.kind==='talk'||e.kind==='answer')&&e.room==='r22'&&
  ((e.night&&e.x===10&&e.y===16)||(!e.night&&e.x===11&&e.y===24))&&e.dir==='up'){
   if(e.kind==='talk')return make(1428,{answer:'muorSailor'});
   if(e.question==='muorSailor')return make(e.yes?1441:1454);
 }
 if(e.kind==='step'&&e.room==='r210'&&e.y===26&&[3,5,24,26].includes(e.x))return make(321,{answer:'pyramidButton'});
 if(e.kind==='search'&&here(83,3,2)&&!flags.isisBangle){
  if(items.length>=8){
   if(e.reserveAward!==BANGLE)return make(null,{full:true,overflowItem:BANGLE});
   flags.isisBangle=true;
   return make([327,100],{got:BANGLE,reserveAwarded:BANGLE});
  }
  return make([327,100,101],{substitute:BANGLE,after:'isisBangleChest'});
 }
 if(e.kind==='isisBangleChest'&&here(83,3,2)&&!flags.isisBangle&&items.length<8){
  flags.isisBangle=true;items.push(BANGLE);return make(null,{got:BANGLE});
 }
 // FC r207 coffin: only the leader's active inventory is used. The native
 // 60CA $02 bit is independent of other quest bits and survives item disposal.
 if(e.goldenClawsResearch===true&&here(207,22,12)&&!(flags.f60ca&2)&&(e.kind==='search'||e.kind==='goldenClawAward')){
  const leader=e.partyRows?.[0],leadId=leader?.id||'hero';
  const bag=e.partyBags?.[leadId]||items;
  if(bag.length>=8)return make(null,{full:true});
  if(e.kind==='search')return make(null,{displayId:'goldenClawCoffin',displayLines:[[ (leader?.name||'ゆうしゃ')+'は　ひつぎを　しらべた。','なんと　おうごんのつめを　みつけた！' ]],after:'goldenClawAward'});
  flags.f60ca=byte(flags.f60ca)|2;
  const updated=[...bag,GOLDEN_CLAWS];
  return make(null,{got:GOLDEN_CLAWS,...(leadId===(e.owner||'hero')?{items:updated}:{bagUpdates:{[leadId]:updated}})});
 }
 if(e.kind==='search'&&e.room==='r210'&&e.y===5&&(e.x===14||e.x===15)){
  const i=e.x===15?0:1,item=i?SEED:MAGIC;
  if(!(flags.f60b7&16)||flags.pyramidChests&(1<<i))return null;
  if(items.length>=8){
   if(e.reserveAward!==item)return make(null,{full:true,overflowItem:item});
   flags.pyramidChests|=1<<i;
   return make([327,100],{got:item,reserveAwarded:item});
  }
  return make([327,100,101],{substitute:item,after:'pyramidChest'});
 }
 if(e.kind==='blocked'&&here(47,49,17,'down')&&flags.nordLead&&!(flags.f60b6&32))return make(420,{cut:'nordChip'});
 if(e.kind==='nordArrive'&&e.room==='r47'&&!(flags.f60b6&32)){flags.nordLead=true;return make(null);}
 if(e.kind==='nordOpened'){flags.nordOpened=true;return make(421,{cut:'nordClear'});}
 if(e.kind==='nordClear'){flags.nordLead=false;flags.nordOpened=false;flags.f60b6|=32;return make(null,{open:true});}
 // Popota scans recruited characters in original slot order, not battle order.
 if((e.kind==='talk'||e.kind==='muorGift')&&e.room==='r137'&&
   ((e.x===3&&e.y===5&&e.dir==='up')||(e.x===2&&e.y===4&&e.dir==='right')||['r137actor4','r137actor4night'].includes(e.actorId))){
   const gift='みずでっぽう',roster=(e.partyRows||[]).filter(p=>Array.isArray(p.items)).sort((a,b)=>a.slot-b.slot);
   const has=roster.some(p=>p.items.includes(gift)),to=roster.find(p=>p.items.length<8);
   if(e.kind==='talk')return make(1564,{after:has?null:'muorGift',afterExtra:{actorId:e.actorId}});
   if(has)return null;
   if(!to)return make([1565,1702]);
   const added=[...to.items,gift];
   return make(1565,{got:gift,...(to.id===e.owner?{items:added}:{bagUpdates:{[to.id]:added}})});
 }
 if(e.kind==='talk'){
  if(here(47,49,21,'right')&&(flags.f60b6&32))return make(421);
  if(here(113,9,7,'up'))return make(flags.f60bf&64?1551:1549,{after:flags.f60bf&64?null:'letter'});
  if(here(216,9,8,'up')||e.room==='r216'&&e.actorId==='r216actor0')return make(flags.f60bf&2?1637:1634,{answer:flags.f60bf&2?'keyAgain':'keyOffer'});
  if(e.room==='r110'&&e.actorId==='r110actor0')return make(flags.f60bf&32?1482:1481,{after:flags.f60bf&32?null:'ball'});
  if(here(160,7,7,'up')||e.room==='r160'&&e.actorId==='r160actor0')return make(flags.f60b6&2?1633:1632);
 }
 if(e.kind==='answer'){
  if(e.question==='nordAsk'){
   if(!e.yes)return make(419);
   // Arrival is committed by the cut, not while the player is still reading.
   return make(418,{cut:'nordLead'});
  }
  if(e.question==='pyramidButton'){
   if(!e.yes)return make(null);
   if(e.x===26){flags.f60b7|=8;return make(430);}
   if(e.x===3&&(flags.f60b7&8))return make(384,{after:'pyramidGate'});
   return make(430,{jump:{room:'r209',pos:[25,21],dir:'down',frames:105}});
  }
  if(e.question==='keyOffer')return e.yes?give(KEY,2,1635):make(1636);
  if(e.question==='keyAgain')return make(e.yes?1638:1639);
 }
 if(e.kind==='pyramidChest'&&e.room==='r210'&&e.y===5&&(e.x===14||e.x===15)){
  const i=e.x===15?0:1,item=i?SEED:MAGIC;
  if(!(flags.f60b7&16)||flags.pyramidChests&(1<<i)||items.length>=8)return null;
  flags.pyramidChests|=1<<i;items.push(item);return make(null,{got:item});
 }
 if(e.kind==='bahDoor'){
  const n=e.doorIndex;if(!Number.isInteger(n))return null;
  if(e.room==='r52'&&n>=0&&n<6){flags.bahDoor1|=1<<n;return make(null,{open:true});}
  if(e.room==='r178'&&n>=0&&n<2){flags.bahDoor2|=1<<n;return make(null,{open:true});}
 }
 if(e.kind==='nordDoor'){flags.nordDoor=true;return make(null,{open:true});}
 if(e.kind==='checkpointDoor'){flags.gateDoors|=(e.x===3||e.x===5?1:2);return make(null,{open:true});}
 if(e.kind==='pyramidGate'){flags.f60b7|=16;return make(null,{open:true});}
 if(e.kind==='letter')return give(LETTER,64,1550);
 if(e.kind==='ball'&&e.room==='r110'&&!(flags.f60bf&32))return give(BALL,32,null);
 if(e.kind==='seal'&&items.includes(BALL)&&!(flags.f60b6&2)){
  flags.f60b6|=2;items.splice(items.indexOf(BALL),1);return make(null,{open:true});
 }
 if(e.kind==='use'&&(items.includes(e.item)||e.spellDoor&&[KEY,MAGIC,globalThis.DQ3FieldKeys?.KEYS[2]].includes(e.item))){
  const quickRank=e.quickKey?globalThis.DQ3FieldKeys?.itemRank(e.item)??-1:-1;
  const opensThief=e.item===KEY||quickRank>=0,opensMagic=e.item===MAGIC||quickRank>=1;
  if((opensThief||opensMagic)&&(e.room==='r47'||e.room==='r48')&&!flags.nordDoor&&(e.x===27||e.x===26&&e.y===18)&&(e.y===15&&e.dir==='down'||e.y===18&&e.dir==='up'))return make(339,{substitute:e.item,after:'nordDoor'});
  if((opensThief||opensMagic)&&e.room==='r52'){
   const ds=[[18,10],[28,10],[38,10],[8,52],[18,52],[28,52]];
   const i=ds.findIndex(([x,y])=>(e.x===x||e.x===x+1)&&(e.y===y-1&&e.dir==='down'||e.y===y+2&&e.dir==='up'));
   if(i>=0&&!(flags.bahDoor1&(1<<i)))return make(339,{substitute:e.item,after:'bahDoor',afterExtra:{doorIndex:i}});
  }
  if(opensMagic&&e.room==='r178'){
   let n=-1;
   if([12,13].includes(e.x)&&(e.y===9&&e.dir==='down'||e.y===12&&e.dir==='up'))n=1;
   if([4,5].includes(e.y)&&(e.x===7&&e.dir==='right'||e.x===10&&e.dir==='left'))n=0;
   if(n>=0&&!(flags.bahDoor2&(1<<n)))return make(339,{substitute:e.item,after:'bahDoor',afterExtra:{doorIndex:n}});
  }
  if(e.item===LETTER){
   if(e.room==='r47'&&e.nordFacing===true&&!flags.nordLead&&!(flags.f60b6&32))return make([344,417],{answer:'nordAsk'});
   return make([344,262]);
  }
  if(opensMagic&&(e.room==='r43'||e.room==='r44')&&e.y===13){
   const i=([3,5].includes(e.x)?0:[19,21].includes(e.x)?1:-1);
   if(i!==-1&&e.dir===([3,19].includes(e.x)?'right':'left')&&!(flags.gateDoors&(1<<i)))return make(339,{substitute:MAGIC,after:'checkpointDoor'});
  }
  if(opensThief&&here(9,21,6,'up')&&!flags.doorOpen){flags.doorOpen=true;return make(null,{open:true});}
  if(opensThief&&!flags.shrineDoor){
   if(here(147,3,4,'right')){flags.shrineDoor=4;return make(null,{open:true});}
   if(here(147,5,4,'left')){flags.shrineDoor=8;return make(null,{open:true});}
  }
  if(opensThief&&e.room==='r162'){
   const i=[[6,7],[14,15],[22,23]].findIndex(xs=>xs.includes(e.x));
   if(i>=0&&(e.y===11&&e.dir==='down'||e.y===14&&e.dir==='up')&&!(flags.caveDoors&(1<<i))){
    flags.caveDoors|=1<<i;return make(null,{open:true});
   }
  }
  if(e.item===BALL&&e.room==='r160'){
   if(e.y===13&&(e.x===8||e.x===9)&&!(flags.f60b6&2))return make(279,{animation:MOVIE});
   return make(280);
  }
 }
 return null;
}
function edits(room,flags){
 if(room==='r47'||room==='r48')return [
  ...((flags.f60b6&32||flags.nordOpened)?[[49,22,39],[49,23,39]]:[]),
  ...(flags.nordDoor?[[26,16,39],[27,16,39],[26,17,39],[27,17,39]]:[])
 ];
 const rect=(x,y,t)=>[[x,y,t],[x+1,y,t],[x,y+1,t],[x+1,y+1,t]];
 if(room==='r52')return [[18,10],[28,10],[38,10],[8,52],[18,52],[28,52]].flatMap(([x,y],i)=>flags.bahDoor1&(1<<i)?rect(x,y,[0x73,0x93,0x53,0x33,0xb3,0x53][i]):[]);
 if(room==='r178')return [...[[8,4],[12,10]].flatMap(([x,y],i)=>flags.bahDoor2&(1<<i)?rect(x,y,i===1?0x53:0x33):[]),
  ...((flags.baharataStage>=2)?[10,11,14,15].flatMap(x=>[[x,24,115],[x,25,115]]):[])];
 if(room==='r43'||room==='r44')return [...(flags.gateDoors&1?[[4,13,8]]:[]),...(flags.gateDoors&2?[[20,13,8]]:[])];
 if(room==='r210')return [
   ...((flags.f60b7&16)?[[14,10,19],[15,10,19],[14,11,19],[15,11,19]]:[]),
   ...((flags.pyramidChests&1)?[[15,5,31]]:[]),
   ...((flags.pyramidChests&2)?[[14,5,31]]:[])
 ];
 if(room==='r83'&&flags.isisBangle)return [[3,2,63]];
 if(room==='r160'&&flags.f60b6&2)return tiles;
 if(room==='r9'&&flags.doorOpen)return [[21,5,29]];
 if(room==='r147'&&flags.shrineDoor)return [[4,4,flags.shrineDoor]];
 if(room==='r162')return [6,14,22].flatMap((x,i)=>flags.caveDoors&(1<<i)?[[x,12,19],[x+1,12,19],[x,13,19],[x+1,13,19]]:[]);
 return [];
}
globalThis.DQ3Quest=Object.freeze({KEY,BALL,MAGIC,LETTER,SEED,BANGLE,GOLDEN_CLAWS,MOVIE,restore,action,edits});
if(typeof module!=='undefined')module.exports=globalThis.DQ3Quest;
})();
