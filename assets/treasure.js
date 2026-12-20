/* Ordinary chests. Only rows checked in the original game belong in the roster. */
(function(g){
'use strict';
const rows=[
 // Both cave entrances use the same physical chests and claim flags.
 ['r47',35,4,0x5f,'けいこぎ'],
 ['r47',36,4,0x5f,'こんぼう'],
 // FC Portoga castle's three barrier chests, west to east.
 ['r113',14,18,31,88],
 ['r113',15,18,31,'スタミナのたね'],
 ['r113',16,18,31,'まだらくもいと'],
 ['r214',2,7,0x3f,40,0x60a1,4],
 ['r215',13,8,0x1f,'かわのぼうし',0x60a1,2],
 ['r215',16,25,0x7f,'キメラのつばさ',0x60a1,1],
 ['r159',11,15,0x5f,32,0x6098,8],
 ['r159',37,24,0x5f,'やくそう',0x6098,4],
 ['r159',39,24,0x5f,'すばやさのたね',0x6098,2],
 ['r45',39,3,0x3f,16,0x6090,128],
 ['r45',37,17,0x9f,'たびびとのふく',0x6090,64],
 ['r45',32,33,0x3f,'やくそう',0x6090,32],
 ['r161',4,2,0x3f,'どくけしそう',0x6098,1],
 ['r161',2,39,0x5f,'せいなるナイフ',0x6099,128],
 // FC Pyramid map: Rev0A chest tiles (0x17) and the floor-by-floor FC loot map.
 ['r59',5,5,31,null],
 ['r59',22,6,31,null],
 ['r59',23,6,31,null],
 ['r59',6,16,31,null],
 ['r59',6,19,31,null,null,null,true],
 ['r59',6,22,31,null,null,null,true],
 ['r59',9,32,31,null],
 ['r59',36,32,31,null],
 ['r209',4,35,31,null],
 ['r211',10,12,31,176,null,null,'pyramidMummies'],
 ['r211',11,12,31,40,null,null,'pyramidMummies'],
 ['r211',12,12,31,'ちからのたね',null,null,'pyramidMummies'],
 ['r211',13,12,31,80,null,null,'pyramidMummies'],
 ['r211',13,13,31,'すばやさのたね',null,null,'pyramidMummies'],
 ['r211',13,14,31,112,null,null,'pyramidMummies'],
 ['r211',13,15,31,24,null,null,'pyramidMummies'],
 ['r211',12,15,31,304,null,null,'pyramidMummies'],
 ['r211',11,15,31,'キメラのつばさ',null,null,'pyramidMummies'],
 ['r211',10,15,31,56,null,null,'pyramidMummies'],
 ['r211',10,14,31,'やくそう',null,null,'pyramidMummies'],
 ['r211',10,13,31,24,null,null,'pyramidMummies'],
 ['r212',4,4,31,'はでなふく'],
 ['r219',20,17,0x3f,'さとりのしょ',0x60a2,128],
 ['r63',29,25,0x1f,'キメラのつばさ',0x6093,16],
 ['r233',22,4,0x7f,384,0x60a3,16],
 ['r238',4,5,0x1f,null,0x60a3,8],
 ['r238',9,5,0x1f,null,0x60a3,4],
 ['r197',3,3,0x1f,'ゆうしゃのたて',0x609e,64],
 ['r197',8,9,0x1f,1016,0x609e,16],
 ['r197',7,13,0x1f,960,0x609e,4],
 ['r242',14,21,0x1f,'ひかりのよろい',0x60a4,1],
 ['r25',15,16,null,'いかづちのつえ',0x60a7,16],
 ['r20',22,18,0x1f,'どくばり',0x608f,4],
 ['r20',22,20,0x1f,'こんぼう',0x608f,2],
 ['r165',17,19,0x1f,'ゆめみるルビー',0x609a,128],
 ['r229',11,11,31,'やまびこのふえ',0x60a2,8],
 ['r229',12,11,31,552,0x60a2,4],
 ['r229',11,12,31,'いのちのきのみ',0x60a2,2],
 ['r229',12,12,31,'いのちのきのみ',0x60a2,1],
 ['r231',4,17,31,'ぬののふく',0x60a3,64],
 ['r231',2,15,31,null,0x60a3,128,true],
 ['r231',15,17,31,null,0x60a3,32,true],
 ['r202',4,39,0x3f,'もろはのつるぎ',0x609e,2],
 ['r203',19,19,0x1f,null,0x609e,1,'zomaMimic'],
 ['r203',20,19,0x1f,'いのちのいし',0x609f,128],
 ['r203',21,19,0x1f,'せかいじゅのは',0x609f,64],
 ['r203',22,19,0x1f,'けんじゃのいし',0x609f,32],
 ['r203',23,19,0x1f,'いのりのゆびわ',0x609f,16],
 ['r203',24,19,0x1f,null,0x609f,8,'zomaMimic']
];
const entries=rows.map(([room,x,y,open,reward,address,mask,trap])=>({
 id:room+':'+x+','+y,room,x,y,open,address,mask,...(trap?{trap}:{}),...(Number.isInteger(reward)?{gold:reward}:reward?{item:reward}:{empty:!trap})
}));
const bySite=new Map(entries.map(e=>[e.room+':'+e.x+','+e.y,Object.freeze(e)]));
const caveRoom=r=>r==='r48'?'r47':r;
const nativeKey=box=>box.room==='r202'||box.room==='r203'?'f'+box.address.toString(16):null;
const byte=x=>Number.isInteger(x)?x&255:0;
const restore=q=>{
 const set=new Set(Array.isArray(q?.treasureClaims)?q.treasureClaims:[]);
 const wins=new Set(Array.isArray(q?.pyramidGuardWins)?q.pyramidGuardWins:[]);
 return {pyramidGuardWins:entries.filter(e=>e.trap==='pyramidMummies'&&wins.has(e.id)&&!set.has(e.id)).map(e=>e.id),f609e:byte(q?.f609e),treasureClaims:entries.filter(e=>{
  const key=nativeKey(e);
  return set.has(e.id)||key&&(byte(q?.[key])&e.mask);
 }).map(e=>e.id)};
};
function remember(flags,box){
 flags.treasureClaims.push(box.id);
 flags.pyramidGuardWins=flags.pyramidGuardWins.filter(id=>id!==box.id);
 const key=nativeKey(box);
 if(key)flags[key]=byte(flags[key])|box.mask;
}
function edits(room,q){
 const claimed=new Set(restore(q).treasureClaims);
 if(typeof q?.treasurePending==='string')claimed.add(q.treasurePending);
 return entries.filter(e=>e.room===caveRoom(room)&&claimed.has(e.id)&&Number.isInteger(e.open)).map(e=>[e.x,e.y,e.open]);
}
function recipient(e,owner,items){
 if(items.length<8)return owner;
 const nativeOrder=Array.isArray(e.partyRows)?e.partyRows.map(x=>x.id):Object.keys(e.partyBags||{});
 return nativeOrder.find(id=>id!==owner&&Array.isArray(e.partyBags?.[id])&&e.partyBags[id].length<8);
}
function action(q,e){
 if(e.kind==='treasureRubyNote'&&e.room==='r165'&&e.x===17&&e.y===19&&restore(q).treasureClaims.includes('r165:17,19'))
  return {flags:q,items:(e.items||[]).slice(),message:331};
 if(!['search','treasureOpen','treasureClaim','treasureGuardWin'].includes(e.kind))return null;
 const box=bySite.get(caveRoom(e.room)+':'+e.x+','+e.y);
 if(!box)return null;
 const flags={...q,...restore(q)},items=(e.items||[]).slice(),owner=e.owner||'hero';
 const out=(message,more={})=>({flags,items,message,...more});
 if(flags.treasureClaims.includes(box.id))return e.kind==='search'?out([327,326]):null;
 if(e.kind!=='search'&&e.treasureId!==box.id)return null;
 const guarded=box.trap==='pyramidMummies';
 if(e.kind==='treasureGuardWin'){
  if(!guarded||flags.treasurePending!==box.id)return null;
  if(!flags.pyramidGuardWins.includes(box.id))flags.pyramidGuardWins.push(box.id);
  return out(null,{after:'treasureClaim',afterExtra:{treasureId:box.id}});
 }
 const to=box.item?recipient(e,owner,items):null;
 // The authorised full-inventory branch never alters a carrier's inventory.
 const ground=box.open===null;
 if(box.item&&!to&&!nativeKey(box)&&(!guarded||flags.pyramidGuardWins.includes(box.id))&&(e.kind!=='search'||ground)){
  if(e.reserveAward===box.item&&(e.kind!=='treasureClaim'||flags.treasurePending===box.id)){
   delete flags.treasurePending;
   remember(flags,box);
   return out(e.kind==='search'?327:e.kind==='treasureOpen'?100:null,
     {reserveAwarded:box.item,got:box.item,substitute:box.item});
  }
  delete flags.treasurePending;
  return out(null,{full:true,overflowItem:box.item});
 }
 // The Su well is searched on the ground south of the well, not opened as a chest.
 if(e.kind==='search'&&box.open===null){
  if(!to)return out(null,{full:true});
  flags.treasurePending=box.id;
  return out(327,{after:'treasureClaim',afterExtra:{treasureId:box.id}});
 }
 if(e.kind==='search')return out(327,{after:'treasureOpen',afterExtra:{treasureId:box.id}});
 if(e.kind==='treasureOpen'){
  flags.treasurePending=box.id;
  return out(100,{after:'treasureClaim',afterExtra:{treasureId:box.id}});
 }
 if(flags.treasurePending!==box.id)return null;
 if(guarded&&!flags.pyramidGuardWins.includes(box.id))return out(null,{
  displayId:'pyramidMummies',displayLines:[['どこからともなく　ぶきみな　こえが','きこえてきた……。']],pyramidMummies:box.id
 });
 delete flags.treasurePending;
 remember(flags,box);
 if(box.trap==='zomaMimic')return out(428,{zomaMimic:true,displayLines:[['{F5}は　たからばこを　あけた！','なんと　たからばこは','ミミックだった！']]});
 if(box.trap===true)return out(429,{arpTrap:true});
 if(box.empty)return out(329,{open:true});
 if(!box.item)return out(38,{goldDisplay:box.gold,goldFound:box.gold,open:true});
 const aftermath=box.id==='r165:17,19'?{after:'treasureRubyNote'}:{};
 if(!to&&nativeKey(box))return out(101,{zomaChestFull:box.item,substitute:box.item});
 if(to===owner){items.push(box.item);return out(101,{got:box.item,substitute:box.item,...aftermath});}
 return out(101,{got:box.item,substitute:box.item,bagUpdates:{[to]:[...e.partyBags[to],box.item]},...aftermath});

}
function inspect(room,x,y,q){
 const box=bySite.get(caveRoom(room)+':'+x+','+y);
 return box&&!box.empty&&!box.trap&&!restore(q).treasureClaims.includes(box.id)&&q?.treasurePending!==box.id?(box.gold?'gold':'item'):null;
}
const api=Object.freeze({entries:Object.freeze(entries),restore,edits,action,inspect});
g.DQ3Treasure=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
