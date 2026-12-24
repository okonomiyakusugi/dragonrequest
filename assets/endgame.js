/* FC JP Rev0A ending-route state, cleanly separated from rendering and combat. */
(function(g){
'use strict';
const item=Object.freeze({staff:'あまぐものつえ',charm:'せいなるまもり',orb:'ひかりのたま',sun:'たいようのいし',sage:'けんじゃのいし',drop:'にじのしずく',flute:'ようせいのふえ'});
const names={16:item.staff,71:item.charm,80:item.sage,114:item.orb,117:item.sun,118:item.drop,112:item.flute};
const name=v=>names[v]||(v==='にじのしづく'?item.drop:v);
const battleRows=Object.freeze([
 {id:'king-hydra',stage:0,row:20,formation:15,intro:385,next:1},
 {id:'baramos-bros',stage:1,row:15,formation:9,next:2},
 {id:'baramos-zombie',stage:2,row:9,formation:7,next:4},
 {id:'zoma',stage:4,formation:8,intro:386,next:192}
].map(Object.freeze));
const byte=v=>Number.isInteger(v)?v&255:0;
const statueBattle='zoma-statues',statueSteps=[0x1b,0x3d,0x5f],statueGates=[14,30];
const statueHall=e=>roomNumber(e)===8&&e.x>=20&&e.x<30&&e.y<30;
// Rev0A bank $0C $B928–$BA29. Counter progresses only on a completed
// step; it starts on row 26, and leaving the hall clears unfinished waves.
function statueAdvance(q,e){
 const value=byte(q?.f60c4);
 if(roomNumber(e)!==8||value&128)return value;
 if(!statueHall(e))return 0;
 const count=value&31;
 if(!count)return e.y===26?1:0;
 return (value&96)|Math.min(31,count+1);
}
function statueEdits(q){
 const value=byte(q?.f60c4),cells=[];
 const gate=(y,raw)=>{for(let j=0;j<4;j++)cells.push([24+(j&1),y+(j>>1),raw[j]]);};
 if(value&128){for(const y of statueGates)gate(y,[19,19,19,19]);}
 else if(value&31)gate(30,[16,17,20,21]);
 const wins=value&128?3:(value&96)>>5;
 for(let i=0;i<wins;i++)for(const y of [18+i*4,19+i*4])for(const x of [22,23,26,27])cells.push([x,y,19]);
 return cells;
}
const beyondAbyss=q=>q?.abyssSplitHero===true&&Number.isInteger(q.abyssZomaBest)&&q.abyssZomaBest>0;
function restore(q){
 const postAbyss=beyondAbyss(q),stage=byte(q?.f60c5);
 return {f6096:byte(q?.f6096)|(q?.lateSun?64:0),f609f:byte(q?.f609f),f60a7:byte(q?.f60a7)|(q?.lateFlute?32:0),f60b6:byte(q?.f60b6),f60ba:byte(q?.f60ba),f60bf:byte(q?.f60bf),
  f60c4:byte(q?.f60c4),f60c5:postAbyss?128:[0,1,2,4,128,192].includes(stage)?stage:0,
  lateSun:q?.lateSun===true||!!(byte(q?.f6096)&64),lateFlute:q?.lateFlute===true||!!(byte(q?.f60a7)&32),lateEscaped:postAbyss||q?.lateEscaped===true,
  lateThrone:postAbyss||q?.lateThrone===true,lateComplete:postAbyss||q?.lateComplete===true};
}
const isLower=e=>e?.world==='lower'||e?.room==='lower'||e?.room==='underworld';
const onWorld=e=>['surface','world','lower','underworld'].includes(e?.room);
const roomNumber=e=>typeof e?.room==='number'?e.room:/^r\d+$/.test(e?.room)?Number(e.room.slice(1)):e?.roomId;
const isBattleAt=(b,e)=>roomNumber(e)===204&&(b.row===undefined?e.x>=10&&e.x<=13&&e.y>=4&&e.y<=7:e.y===b.row);
function action(q,e){
 if(!e)return null;
 const flags={...q,...restore(q)}, owner=e.owner??'hero';
 // The alternate story is already beyond the original coronation. A
 // repeated ordinary Zoma win on the route to the abyss must not launch
 // the old credits or replace the newly earned postgame progress.
 const postAbyss=beyondAbyss(flags);
 const bags=new Map(Object.entries(e.partyBags||{}).filter(([,a])=>Array.isArray(a)).map(([id,a])=>[id,a.slice()]));
 if(Array.isArray(e.reserveTradeNames)&&e.reserveTradeNames.length)bags.set('reserve',e.reserveTradeNames.slice());
 const initial=Array.isArray(e.items)?e.items:[];
 bags.set(owner,initial.slice());
 const items=bags.get(owner), changes=new Set();
 const has=key=>Array.from(bags.values()).some(b=>b.some(i=>name(i)===key));
 const carry=key=>items.some(i=>name(i)===key);
 const give=key=>{items.push(key);changes.add(owner);};
 const remove=(key,preferred=owner)=>{
  for(const [id,b] of [[preferred,bags.get(preferred)],...[...bags].filter(([id])=>id!==preferred)]){
   const n=b?.findIndex(i=>name(i)===key)??-1;
   if(n>=0){b.splice(n,1);changes.add(id);return;}
  }
 };
 const out=(message,extra={})=>({flags,items,message,...(changes.size?{bagUpdates:Object.fromEntries([...changes].map(id=>[id,bags.get(id)]))}:{}),...extra});
 const here=(r,x,y,d)=>roomNumber(e)===r&&e.x===x&&e.y===y&&(!d||e.dir===d);
 const pickup=(key,bit,withChest)=>{
  if(flags[bit])return null;
  if(items.length>=8&&e.reserveAward!==key)return out(null,{full:true,overflowItem:key,allowImportantOverflow:true});
  const toReserve=items.length>=8;
  if(!toReserve)give(key);flags[bit]=true;
  if(bit==='lateSun')flags.f6096|=64;
  if(bit==='lateFlute')flags.f60a7|=32;
  return toReserve?out(withChest?[327,100]:[327],{reserveAwarded:key,got:key}):out(withChest?[327,100,101]:[327,101],{substitute:key,got:key});
 };
 if(e.kind==='search'){
  if(here(106,1,2))return pickup(item.sun,'lateSun',true);
  if(here(26,11,12))return pickup(item.flute,'lateFlute',false);
  if(here(203,22,19)&&!(flags.f609f&32)&&!globalThis.DQ3Treasure?.entries?.some(e=>e.id==='r203:22,19')){
   if(items.length>=8){
    if(e.reserveAward!==item.sage)return out(null,{full:true,overflowItem:item.sage});
    flags.f609f|=32;
    return out([327,100],{reserveAwarded:item.sage,got:item.sage});
   }
   flags.f609f|=32;give(item.sage);
   return out([327,100,101],{substitute:item.sage,got:item.sage});
  }
 }
 if(e.kind==='talk'&&here(41,9,9,'up')){
  if(flags.f60bf&4)return out(1747);
  const dest=items.length<8?owner:[...bags].find(([id,b])=>id!=='reserve'&&b.length<8)?.[0];
  if(dest===undefined&&e.reserveAward!==item.staff)return out(null,{full:true,overflowItem:item.staff,allowImportantOverflow:true});
  flags.f60bf|=4;
  if(dest===undefined)return out(1627,{reserveAwarded:item.staff,got:item.staff});
  bags.get(dest).push(item.staff);changes.add(dest);return out(1627,{got:item.staff});
 }
 if(e.kind==='talk'&&(here(42,10,8,'left')||here(42,8,9,'up')||here(42,8,7,'down')||e.room==='r42'&&e.actorId==='r42actor0')){
  if(flags.f60bf&8)return out([1623,1744]);
  if(!has(item.charm))return out([1623,1626]);
  if(!has(item.sun)||!has(item.staff))return out([1623,1625]);
  // If the lead bag is full, place the reward in the original staff-owner's
  // freed slot, without discarding unrelated gear or changing the still-held charm.
  const dest=items.length<8||carry(item.staff)||carry(item.sun)?owner:[...bags].find(([,b])=>b.some(i=>name(i)===item.staff))?.[0];
  if(dest===undefined)return out(null,{full:true});
  remove(item.staff,dest);remove(item.sun,dest);bags.get(dest).push(item.drop);changes.add(dest);flags.f60bf|=8;
  return out([1623,1624],{got:item.drop});
 }
 if(e.kind==='use'&&name(e.item)===item.flute&&roomNumber(e)===239&&carry(item.flute)){
  const match=here(239,15,19,'up')||here(239,16,18,'left')||here(239,15,17,'down')||here(239,15,18,'up');
  if(!match||flags.f60ba&32)return out(64);
  const dest=items.length<8?owner:[...bags].find(([id,b])=>id!=='reserve'&&b.length<8)?.[0];
  if(dest===undefined&&e.reserveAward!==item.charm)return out(null,{full:true,overflowItem:item.charm,allowImportantOverflow:true});
  flags.f60ba|=32;
  if(dest===undefined)return out([432,433],{reserveAwarded:item.charm,got:item.charm,cut:'rubiss-release'});
  bags.get(dest).push(item.charm);changes.add(dest);return out([432,433],{got:item.charm,cut:'rubiss-release'});
 }
 if(e.kind==='use'&&name(e.item)===item.drop&&carry(item.drop)){
  if(!onWorld(e)||!isLower(e)||e.x!==84||e.y!==58||e.aboard||e.airborne||flags.f60b6&128)return out(64);
  flags.f60b6|=128;remove(item.drop);
  return out(351,{cut:'rainbow-bridge',open:true,substitute:item.drop});
 }
 if(statueHall(e)&&statueSteps.includes(flags.f60c4)){
  if(e.kind==='step')return flags.f60c4===0x1b?out(383,{after:'zomaStatueBattle'}):out(null,{battleId:statueBattle});
  if(e.kind==='zomaStatueBattle'&&flags.f60c4===0x1b)return out(null,{battleId:statueBattle});
  if(e.kind==='battleFinish'&&e.battleId===statueBattle){
   if(e.outcome==='victory'){
    flags.f60c4=flags.f60c4===0x5f?128:flags.f60c4+32;
    return out(null,{open:flags.f60c4===128});
   }
   return out(null);
  }
 }
 const b=battleRows.find(r=>r.stage===flags.f60c5);
 if(e.kind==='step'&&b&&isBattleAt(b,e)){
  return b.intro?out(b.intro,{after:'zomaBattle',afterExtra:{battleId:b.id}}):out(null,{battleId:b.id,formation:b.formation});
 }
 if(e.kind==='zomaBattle'&&b&&e.battleId===b.id&&isBattleAt(b,e))return out(null,{battleId:b.id,formation:b.formation});
 if(e.kind==='battleFinish'&&b&&e.battleId===b.id&&roomNumber(e)===204){
  if(e.outcome!=='victory')return out(null);
  flags.f60c5=b.next;
  return b.id==='zoma'?out(423,{cut:'zoma-collapse'}):out(null);
 }
 if(!postAbyss&&e.kind==='step'&&flags.f60c5===192&&here(204,12,12,'down')){
  return out(null,{after:'zomaFall'});
 }
 if(!postAbyss&&e.kind==='zomaFall'&&flags.f60c5===192&&here(204,12,12,'down')){
  flags.f60c5=128;return out(null,{jump:{room:'r197',pos:[7,6],dir:'down',frames:93}});
 }
 if(!postAbyss&&e.kind==='escapeCave'&&roomNumber(e)===56&&flags.f60c5===128&&!flags.lateEscaped){
  flags.lateEscaped=true;return out(424,{cut:'lower-dawn'});
 }
 if(!postAbyss&&e.kind==='enter'&&roomNumber(e)===107&&[128,192].includes(flags.f60c5)&&!flags.lateThrone){
  flags.f60c5=128;flags.lateThrone=true;
  return out(null,{landing:[10,21,'up'],cut:'roto-ceremony-gather'});
 }
 if(!postAbyss&&e.kind==='step'&&flags.lateThrone&&!flags.lateComplete&&here(107,10,5,'up')){
  return out([414,415,416],{after:'rotoCredits'});
 }
 if(!postAbyss&&e.kind==='rotoCredits'&&flags.lateThrone&&!flags.lateComplete&&here(107,10,5,'up')){
  flags.lateComplete=true;return out(null,{cut:'roto-credits',finish:true});
 }
 return null;
}
function terrain(q,e,base){
 return base===0&&isLower(e)&&e.y===58&&e.x>=82&&e.x<=84&&(q?.f60b6&128)?27:base;
}
function edits(room,q){
 const id=roomNumber({room});
 if(id===8)return statueEdits(q);
 if(id===106&&q?.lateSun)return [[1,2,8]];
 return [];
}
const links=[
 [105,18,15,106,5,3],[64,7,4,240,7,2],[240,33,6,241,29,2],[241,33,6,242,29,2],[242,7,2,239,7,2],
 [8,25,5,200,15,8],[200,14,9,201,11,42],[201,12,3,202,29,17],[202,31,10,203,22,53],[203,35,46,204,12,31],
 [197,11,23,195,2,3],[195,21,25,56,21,21],[7,46,5,105,10,29],[105,14,7,107,13,22]
];
const field=[
 [7,62,52,0,14,'right'],[8,67,58,25,47,'up'],[26,123,19,23,29,'up'],[41,99,122,9,17,'up'],[42,125,118,15,8,'left'],[56,47,21,5,2,'up'],[64,100,10,18,44,'up']
];
function transition(s){
 if(s?.movingVehicle||s?.airborne)return null;
 if(isLower(s)&&onWorld(s)){
  const f=field.find(z=>z[1]===s.x&&z[2]===s.y);
  return f?{room:'r'+f[0],pos:f.slice(3,5),dir:f[5],world:'lower'}:null;
 }
 const id=roomNumber(s),a=links.find(z=>z[0]===id&&z[1]===s.x&&z[2]===s.y);
 if(!a)return null;
 const ceremony=a[3]===107&&!beyondAbyss(s.quest)&&[128,192].includes(s.quest?.f60c5);
 return {room:'r'+a[3],pos:ceremony?[10,21]:a.slice(4,6),dir:s.dir,stair:true,world:'lower'};
}
function battleItem(e){
 if(name(e?.item)!==item.orb)return null;
 if(e.formation!==8&&e.battleId!=='zoma'||e.lightRemoved)return {message:64,consume:false,changed:false};
 return {message:178,lightRemoved:true,consume:false,changed:true};
}
const api=Object.freeze({action,restore,terrain,transition,edits,statueAdvance,statueBattle,battleRows,battleItem,item});
g.DQ3Endgame=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
