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
 return {f6098:byte('f6098'),f609d:byte('f609d'),f60a5:byte('f60a5'),f60b6:byte('f60b6'),f60b7:byte('f60b7'),f60b9:byte('f60b9'),f60cb:byte('f60cb'),f60cd:byte('f60cd'),samanaoBattle:q?.samanaoBattle===TROLL?TROLL:null,samanaoFuneralHeard:q?.samanaoFuneralHeard===true,samanaoFuneralDone:q?.samanaoFuneralDone===true||!!(byte('f60cd')&TROLL_FLAG)};
}
function reenter(q){return {...q,...restore(q),samanaoBattle:null};}
function edits(room,q){
 const f=restore(q);
 // The original chest replaces a floor after the dawn scene; its acquisition
 // flag, distinct from the battle flag, controls availability on re-entry.
 if(room==='r98'&&(f.f60cd&TROLL_FLAG))return [[13,3,(f.f60a5&2)?31:15]];
 return [];
}
// Native records 362/363 recovered from the user's FC Rev0A data.
const arrestSpeech=Object.freeze([
 ['＊「うぬらは　どこから','　　はいってきたのじゃ？','　　あやしい　やつめ！'],
 ['＊「このものらを','　　ろうに　ぶちこんで　おけい！']
]);
const arrestRepeat=Object.freeze([['＊「どうやって　ろうからでた！？','　　しかし　かえってくるとは','　　ばかなやつめ！']]);
const escortSpeech=Object.freeze([['＊「さあ　くるんだっ！'],['＊「さあ　こっちだ！']]);
const prisonSpeech=Object.freeze([['＊「はいるんだ！'],['＊「おとなしく　しているんだぞ！']]);
const prison=Object.freeze({room:'r96',pos:Object.freeze([8,9]),dir:'right',door:Object.freeze([3,9])});
function arrest(q,s,talking=false){
 if(s.room!=='r97'||s.night||q?.overworldNight||(q?.f60cd&TROLL_FLAG))return false;
 if(s.x===14&&s.y===13)return true;
 if(!talking)return false;
 const d={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[s.dir];
 return !!d&&s.x+d[0]===14&&s.y+d[1]===11;
}
// Phase-dependent residents; use the preserved native portraits and lines.
// The fake king only occupies the throne by day and is replaced by the
// rescued king when the boss flag is set. A sleeping fake king must never
// reappear after victory.
const row=(room,slot,x,y,sprite,dir,extra={})=>({id:room+'restored-'+slot,slot,x,y,sprite,dir,turn:false,wander:false,zone:'chapter',...extra});
function residents(room,q,base,source){
 const flags=restore(q),won=!!(flags.f60cd&TROLL_FLAG),night=q?.overworldNight===true;
 if(room==='r98'&&won)return base.filter(a=>a.slot!==1);
 if(room==='r95'&&won)return base.filter(a=>a.slot!==0);
 if(room==='r96'){
  if(won)return base.filter(a=>a.slot===3); // the unidentified corpse remains
  return base.map(a=>a.slot===2?{...a,dir:'up',turn:false,wander:false}:a);
 }
 if(room==='r97'){
  if(won){
   // Preserve the daytime identity and position of the restored king for
   // the save/experience service; sleeping impostor uses no slot.
   const king=source.find(a=>a.slot===6&&a.phase==null);
   const populated=base.filter(a=>a.slot!==6);
   if(king)populated.push(king);
   return populated;
  }
  // A seated king has no ordinary dialogue: interaction is the arrest cut;
  // bedroom gate remains guarded day and night.
  return base;
 }
 if(room==='r6'){
  // The captured day table was clipped after slot 11. The additional
  // positions below are visible on the FC town map. Text is from the
  // native records; the exact slot order after the funeral is not assumed.
  const funeral=!(won||flags.samanaoFuneralDone);
  const speech=(...pages)=>({nativePhaseLines:pages});
  const townRows=[
   row(room,12,14,18,'r6actor5','down',{turn:true,...speech(['＊「ここは　サマンオサのまち　です。'])}),
   row(room,13,25,21,'r1actor7','left',{turn:true,...(won?speech(['＊「おかげで　ろうやにいたものたちも','　　だしてもらえました。','　　ありがとうございました。']):speech(['＊「おおくのひとたちが　まいにち','　　しけいに　なっているんです。'],['＊「むかしは　おやさしい　おうさま','　　だったのに……。']))}),
   row(room,14,18,38,'r6actor5','up',{turn:true,...speech(['＊「わたしは　サイモンのむすこ。','　　ゆくえしれずになった　おやじを','　　さがして　たびをしている。'],['＊「うわさでは　どこかの　ろうやに','　　いれられたと　きいたのだが……。'])})
  ];
  // The priest attends the burial first, then opens the church again.
  if(!night)townRows.push(row(room,16,12,4,'r6actor7','down',{nativeService:['church']}));
  if(!funeral){
   // The native item shop (stock 37) reopens when the mourners return.
   if(!night)townRows.push(row(room,4,31,23,'r6actor4','left',{nativeService:['shop',37,'item']}));
   else townRows.push(row(room,4,31,23,'r6actor4','left',speech(['＊「もう　みせじまいだ。','　　あしたに　してくんなっ。'])));
   townRows.push(row(room,7,29,15,'r6actor9','down',night?
    speech(['＊「とうちゃん……。','　　むにゃむにゃ……。']):
    won?speech(['＊「ありがとうございました。','　　おっとも　じょうぶつ','　　できることでしょう。うっうっ。']):
    speech(['＊「どんな　なぐさめの　ことばも','　　いまのわたしには　かなしいだけ。','　　うっうっ……。'])));
   if(won)townRows.push(row(room,15,22,4,'r96actor5','down',speech(['＊「まあ　あなたさまは！','　　わたしは　ろうやに　とじこめられ','　　ていた　おどりこです。'],['＊「ありがとうございました。'])));
   return [...base.filter(a=>![3,4,5,6,7,8,9,10].includes(a.slot)),...townRows];
  }
  return [...base,...townRows];
 }
 return base;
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
  flags.f60cd|=TROLL_FLAG;flags.samanaoFuneralDone=true;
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
// Japanese FC Rev0A, bank E $BC70–$BCBE: room 100 ($BE72) uses
// records 09–0C; room 98 ($BE73) uses records 0D–10 in $BDB8.
// Direction indexes 0/1/2/3 are up/right/down/left. The native tile's
// property 7 marks open sky, including the same property outside the map.
// Roof tile 1E has property 0 and must remain traversable. Room 99 is not
// in the native fall table; its enclosing walls do not permit falling.
const roofFalls=Object.freeze({
 r100:Object.freeze({up:['r6',6,29],right:['r6',7,30],down:['r98',25,8],left:['r98',20,3]}),
 r98:Object.freeze({up:['r6',5,29],right:['r6',7,31],down:['r6',6,32],left:['r6',4,31]})
});
const roofDirections={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
function edge(room,x,y,dir,q){
 const row=roofFalls[room]?.[dir],d=roofDirections[dir];
 const m=globalThis.DQ3_CHAPTER_DATA?.rooms?.[room];
 if(!row||!d||!m||!Number.isInteger(x)||!Number.isInteger(y))return null;
 const px=x-d[0],py=y-d[1];
 if(px<0||py<0||px>=m.w||py>=m.h||x< -1||y< -1||x>m.w||y>m.h)return null;
 const rawAt=(a,b)=>globalThis.DQ3Campaign?.tile(room,a,b,q)??(a<0||b<0||a>=m.w||b>=m.h?m.outside:parseInt(m.tileIDs[b].slice(a*2,a*2+2),16));
 const from=m.properties[rawAt(px,py)&31],to=m.properties[rawAt(x,y)&31];
 // An earlier build allowed walking onto sky cells. If a player is
 // already on such a cell, the next outward step may also recover them
 // by applying the same native destination; never enter from a wall.
 if((from&128)||(to&15)!==7)return null;
 return {room:row[0],pos:row.slice(1),dir,cut:'giagaDrop',fall:true};
}
function transition(s){return s?edge(s.room,s.x,s.y,s.dir,s.quest):null;}
const api=Object.freeze({MIRROR,STAFF,BONE,LOVE,TROLL,TROLL_FLAG,PLACES,OLIVIA,restore,reenter,edits,edge,transition,action,arrest,arrestSpeech,arrestRepeat,escortSpeech,prisonSpeech,prison,residents});
globalThis.DQ3SamanaoQuest=api;if(typeof module!=='undefined')module.exports=api;
})();
