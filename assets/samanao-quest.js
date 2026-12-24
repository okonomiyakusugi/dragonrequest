/* FC Japanese Rev.0A Samanao progression, independent of map rendering and battle. */
(()=>{'use strict';
const MIRROR='ラーのかがみ',STAFF='へんげのつえ', BONE='ふなのりのほね',LOVE='あいのおもいで';
const TROLL='samanao-boss-troll', TROLL_FLAG=32;
const PLACES=Object.freeze({
 town:Object.freeze({room:'r6',world:Object.freeze([215,154]),pos:Object.freeze([0,13])}),
 cave:Object.freeze({room:'r55',world:Object.freeze([228,168]),pos:Object.freeze([53,39])}),
 mirror:Object.freeze({room:'r191',x:16,y:15,item:0x51}),
 throne:Object.freeze({room:'r98',x:13,y:6,actor:Object.freeze([13,5])}),
 staff:Object.freeze({room:'r98',x:13,y:3,item:0x54}),
 greenlad:Object.freeze({room:'r141',world:Object.freeze([194,25]),pos:Object.freeze([0,59]),x:4,y:4,dir:'right',actor:Object.freeze([5,4])}),
 ghost:Object.freeze({room:'r156',initial:Object.freeze([64,108]),exit:Object.freeze([0,22])}),
 loveChest:Object.freeze({room:'r157',x:13,y:52,item:0x6b})
});
function restore(q){
 const byte=k=>Number.isInteger(q?.[k])?q[k]&255:0;
 return {f6098:byte('f6098'),f609d:byte('f609d'),f60a5:byte('f60a5'),f60b6:byte('f60b6'),f60b7:byte('f60b7'),f60b9:byte('f60b9'),f60cb:byte('f60cb'),f60cd:byte('f60cd'),samanaoBattle:q?.samanaoBattle===TROLL?TROLL:null};
}
function reenter(q){return {...q,...restore(q),samanaoBattle:null};}
function edits(room,q){
 const f=restore(q);
 // The original chest replaces a floor after the dawn scene; its acquisition
 // flag, distinct from the battle flag, controls availability on re-entry.
 if(room==='r98'&&(f.f60cd&TROLL_FLAG))return [[13,3,(f.f60a5&2)?31:15]];
 return [];
}
const OLIVIA=Object.freeze({
  room:'surface',trigger:Object.freeze([86,72]),startFrom:Object.freeze([87,72]),
  push:Object.freeze([[87,72],[88,72],[89,72],[90,72],[91,72]].map(Object.freeze)),
  framesPerTile:16,choiceStart:87,choiceEnd:90,clearedMask:0x40
});
const inOlivia=(e)=>e.room==='surface'&&e.aboard===true&&!e.airborne;
const atOlivia=(e)=>inOlivia(e)&&e.x===86&&e.y===72;
const canUseLove=(e)=>inOlivia(e)&&e.oliviaPush===true&&e.y===72&&e.x>=87&&e.x<=90;
function action(q,e){
 if(!e||typeof e.kind!=='string')return null;
 const flags={...q,...restore(q)}, items=Array.isArray(e.items)?e.items.slice():[];
 const at=({room,x,y})=>e.room===room&&e.x===x&&e.y===y;
 const out=(message,extra={})=>({flags,items,message,...extra});
 const use=(id)=>e.kind==='use'&&e.item===id&&(items.includes(id)||e.spellDoor&&id===globalThis.DQ3FieldKeys?.KEYS[2]);
 if(use(MIRROR)&&at(PLACES.throne)&&!(flags.f60cd&TROLL_FLAG)&&!flags.samanaoBattle){
  return out(339,{substitute:MIRROR,after:'startBossTroll'});
 }
 if(e.kind==='startBossTroll'&&at(PLACES.throne)&&!(flags.f60cd&TROLL_FLAG)&&!flags.samanaoBattle){
  if(!items.includes(MIRROR))return null;
  flags.samanaoBattle=TROLL;
  return out(null,{battleId:TROLL});
 }
 if(e.kind==='battleFinish'&&flags.samanaoBattle===TROLL&&e.battleId===TROLL){
  flags.samanaoBattle=null;
  if(e.outcome!=='victory')return out(null);
  flags.f60cd|=TROLL_FLAG;
  return out(42,{dawn:true,terrain:true,bossTrollVictory:true});
 }
 if(e.room===PLACES.greenlad.room&&([{x:4,y:4,dir:'right'},{x:6,y:4,dir:'left'},{x:5,y:3,dir:'down'},{x:5,y:5,dir:'up'}].some(v=>e.x===v.x&&e.y===v.y&&e.dir===v.dir))){
  const hand=items.indexOf(STAFF);
  if(e.kind==='talk'){
   if(flags.f60b9&8)return out(1592);
   if(hand<0)return out([1585,1587]);
   return out(1588,{answer:'greenladStaffTrade'});
  }
  if(e.kind==='answer'&&e.question==='greenladStaffTrade'&&!(flags.f60b9&8)&&hand>=0){
   if(!e.yes)return out(1591);
   return out([1589,1590],{after:'greenladGiveBone'});
  }
  if(e.kind==='greenladGiveBone'&&!(flags.f60b9&8)&&hand>=0){
   items.splice(hand,1,BONE);flags.f60b7|=128;flags.f60b9|=8;flags.f60cb|=64;
   return out(null,{got:BONE,itemId:0x6e,ghostShipUnlocked:true});
  }
 }
 if(e.kind==='step'&&atOlivia(e)&&e.dir==='left'&&!(flags.f60b6&64)&&!e.oliviaPush)
  return out(266,{after:'armOliviaPush',fieldCue:'olivia-song'});
 if(e.kind==='armOliviaPush'&&atOlivia(e)&&!(flags.f60b6&64))
  return out(null,{oliviaPush:OLIVIA});
 if(use(LOVE)){
  if(!canUseLove(e)||flags.f60b6&64)return out([339,256],{substitute:LOVE});
  return out([339,264],{substitute:LOVE,stopOliviaPush:true,after:'oliviaReunion'});
 }
 if(e.kind==='oliviaReunion'&&inOlivia(e)&&e.y===72&&e.x>=87&&e.x<=90&&items.includes(LOVE)&&!(flags.f60b6&64)){
  flags.f60b6|=64;return out([267,265],{oliviaCleared:true,fieldCue:'olivia-reunion'});
 }
 const capacity=Math.min(8,Math.max(0,e.capacity??8));
 const chest=(name,id,after)=>{
  if(items.length>=capacity){
   if(e.reserveAward!==name)return out(null,{full:true,overflowItem:name,allowImportantOverflow:true});
   return out(e.kind==='search'?[327,100]:null,{got:name,itemId:id,terrain:true,reserveAwarded:name});
  }
  if(e.kind==='search')return out([327,100,101],{substitute:name,after});
  items.push(name);return out(null,{got:name,itemId:id,terrain:true});
 };
 if(['search','awardRaMirror'].includes(e.kind)&&at(PLACES.mirror)&&!(flags.f609d&1)){
  const result=chest(MIRROR,PLACES.mirror.item,'awardRaMirror');
  if(result.got)flags.f609d|=1;
  return result;
 }
 if(['search','awardLoveMemory'].includes(e.kind)&&at(PLACES.loveChest)&&!(flags.f6098&16)){
  const result=chest(LOVE,PLACES.loveChest.item,'awardLoveMemory');
  if(result.got)flags.f6098|=16;
  return result;
 }
 if(['search','awardTransformationStaff'].includes(e.kind)&&at(PLACES.staff)&&(flags.f60cd&TROLL_FLAG)&&!(flags.f60a5&2)){
  const result=chest(STAFF,PLACES.staff.item,'awardTransformationStaff');
  if(result.got)flags.f60a5|=2;
  return result;
 }
 return null;
}
// Only original walk-off triggers of the top castle roof. Do not create
// shortcuts through the guarded central approach.
const roofFalls=Object.freeze({
 '-1,1':['r98',20,3,'left'],'-1,4':['r98',20,3,'left'],
 '1,6':['r98',25,8,'down'],'4,6':['r98',25,8,'down'],
 '1,-1':['r6',6,29,'up'],'4,-1':['r6',6,29,'up'],
 '6,1':['r6',7,30,'right'],'6,4':['r6',7,30,'right'],
});
const secondRoofFalls=Object.freeze({
 '0,7':['r6',4,31,'left'],'-1,7':['r6',4,31,'left'],
 '28,7':['r6',7,31,'right'],'29,7':['r6',7,31,'right'],
 '8,0':['r6',5,29,'up'],'8,-1':['r6',5,29,'up'],
 '8,26':['r6',6,32,'down'],'8,27':['r6',6,32,'down'],
 '20,26':['r6',6,32,'down'],'20,27':['r6',6,32,'down'],
});
function edge(room,x,y){
 const arr=room==='r100'?roofFalls:room==='r98'?secondRoofFalls:null;
 const row=arr?.[x+','+y];
 return row?{room:row[0],pos:row.slice(1,3),dir:row[3],stair:true,fall:true,frames:105}:null;
}
function transition(s){
 const out=s&&edge(s.room,s.x,s.y);
 return out&&out.dir===s.dir?out:null;
}
const api=Object.freeze({MIRROR,STAFF,BONE,LOVE,TROLL,TROLL_FLAG,PLACES,OLIVIA,restore,reenter,edits,edge,transition,action});
globalThis.DQ3SamanaoQuest=api;if(typeof module!=='undefined')module.exports=api;
})();
