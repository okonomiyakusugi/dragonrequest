/* FC JP Rev 0A Jipang/Purple Orb reducer; does not install itself in the field engine. */
(function(g){'use strict';
const PURPLE='パープルオーブ',SWORD='くさなぎのけん';
const B1='orochi-cave', B2='orochi-jipang';
const locations=Object.freeze({jipang:{room:'r23',world:[157,147],pos:[38,57],flags:3},cave:{room:'r53',world:[158,146],pos:[33,8],flags:7},
 stair:{room:'r53',pos:[21,33],to:'r187',landing:[7,21]},orochiActor:[34,12],trigger:[33,12],portal:[35,12],injuredLanding:[21,8],himiko:[18,6],attendant:[18,7],orbChest:[18,6],swordChest:[34,12]});
const messageIds=Object.freeze([11,100,101,327,408,1293,1581,1806,1807,1808]);
const byte=x=>(x||0)&255;
function restore(q){
 return {f60b7:byte(q?.f60b7),f60b9:byte(q?.f60b9),f60ca:byte(q?.f60ca),f60cd:byte(q?.f60cd),f60ce:byte(q?.f60ce),
  orochiCaveWon:q?.orochiCaveWon===true,
  yayoiFound:q?.yayoiFound===true,
  orochiSwordClaimed:q?.orochiSwordClaimed===true,
  orochiInjured:q?.orochiInjured===true||!!(byte(q?.f60ca)&128),
  orochiRevealed:q?.orochiRevealed===true||!!(byte(q?.f60b9)&128),
  orochiOrbTaken:q?.orochiOrbTaken===true||!!(byte(q?.f60ce)&8),
  orochiWoundShown:q?.orochiWoundShown===true,
  orochiDawnPending:q?.orochiDawnPending===true,
  orochiBattle:q?.orochiBattle===B1||q?.orochiBattle===B2?q.orochiBattle:null,
  orochiBattlePrior:q?.orochiBattlePrior===true};
}
const target=(e,x,y,dir)=>e.x===x&&e.y===y&&e.dir===dir;
function action(q,e){
 const flags={...q,...restore(q)},items=Array.isArray(e.items)?[...e.items]:[];
 const at=(r,x,y)=>e.room===r&&e.x===x&&e.y===y;
 const ret=(message,extra={})=>({flags,items,message,...extra});
 // The hero can be full while an active companion has an empty pocket.
 function awardSword(){
   const spare=items.length<8?e.owner||'hero':(Array.isArray(e.partyRows)?e.partyRows.map(p=>p.id):Object.keys(e.partyBags||{})).find(id=>id!==e.owner&&Array.isArray(e.partyBags?.[id])&&e.partyBags[id].length<8);
   if(e.reserveAward===SWORD){
     flags.orochiSwordClaimed=true;
     return ret([327,100],{reserveAwarded:SWORD,got:SWORD,substitute:SWORD,terrain:true});
   }
   if(!spare)return ret(null,{rewardNotCarried:SWORD,overflowItem:SWORD,full:true,terrain:true});
   flags.orochiSwordClaimed=true;
   if(spare===(e.owner||'hero'))items.push(SWORD);
   else return ret([327,100,101],{substitute:SWORD,got:SWORD,bagUpdates:{[spare]:[...e.partyBags[spare],SWORD]},terrain:true});
   return ret([327,100,101],{substitute:SWORD,got:SWORD,terrain:true});
 }
 // The escaping boss leaves a physical, one-time sword chest at its cell.
 if(e.kind==='search'&&at('r187',...locations.swordChest)&&flags.orochiCaveWon&&!flags.orochiSwordClaimed){
   if(e.orochiSwordOwned&&e.reserveAward!==SWORD){flags.orochiSwordClaimed=true;return ret(null,{displayLines:[['しかし　なにも　みつからなかった。']]});}
   return awardSword();
 }

 function fight(id){
   flags.orochiBattlePrior=!!(flags.f60b7&32);
   flags.f60b7|=32;flags.orochiBattle=id;return ret(null,{battleId:id});
 }
 // Enter combat only when the player selects Talk while facing Orochi.
 // Merely walking beside him leaves the party free to prepare.
 if(e.kind==='talk'&&e.room==='r187'&&!flags.orochiCaveWon&&!flags.orochiBattle&&
   (target(e,33,12,'right')||target(e,35,12,'left')||target(e,34,11,'down')||target(e,34,13,'up')))return fight(B1);
 if(e.kind==='battleFinish'&&flags.orochiBattle&&e.battleId===flags.orochiBattle){
   flags.orochiBattle=null;
   if(e.outcome!=='victory'){
      if(!flags.orochiBattlePrior)flags.f60b7&=~32;
      flags.orochiBattlePrior=false;return ret(null);
   }
   flags.orochiBattlePrior=false;
   if(e.battleId===B1){
      flags.f60b7=(flags.f60b7&~32)|128;flags.orochiCaveWon=true;
      return ret(null,{cut:'orochi-escape',terrain:true});
   }
   flags.orochiDawnPending=true;return ret(11,{after:'orochiDawn'});
 }
 if(e.kind==='step'&&at('r187',35,12)&&flags.orochiCaveWon){
   flags.f60ca|=128;flags.orochiInjured=true;
   return ret(null,{jump:{room:'r23',pos:[21,8],dir:'down',cut:'travelDoor'},arrival:'orochiWound'});
 }
 if((e.kind==='orochiWound'||e.kind==='arrival'||e.kind==='step')&&at('r23',21,8)&&flags.orochiInjured&&!flags.orochiWoundShown&&!flags.orochiRevealed){
   flags.orochiWoundShown=true;return ret(408,{blue:true});
 }
 if(e.kind==='talk'&&e.room==='r23'&&flags.orochiInjured&&!flags.orochiRevealed){
   if(target(e,18,8,'up'))return ret(1293);
   if(target(e,19,6,'left')&&!flags.orochiBattle)return ret(1806,{answer:'orochiChoice'});
 }
 if(e.kind==='answer'&&e.question==='orochiChoice'&&at('r23',19,6)&&flags.orochiInjured&&!flags.orochiRevealed&&!flags.orochiBattle){
   return e.yes?ret(1807):ret(1808,{after:'orochiSecond'});
 }
 if(e.kind==='orochiSecond'&&at('r23',19,6)&&flags.orochiInjured&&!flags.orochiRevealed&&!flags.orochiBattle)return fight(B2);
 if(e.kind==='orochiDawn'&&e.room==='r23'&&flags.orochiInjured&&!flags.orochiRevealed&&flags.orochiDawnPending&&!flags.orochiBattle){
   flags.f60b7=(flags.f60b7&~32)|128;flags.f60b9|=128;flags.orochiRevealed=true;flags.orochiDawnPending=false;
   return ret(null,{terrain:true,daybreak:true});
 }
 if(e.kind==='search'&&at('r23',...locations.orbChest)&&flags.orochiRevealed&&!flags.orochiOrbTaken){
   return items.length>=8?ret(null,{full:true}):ret([327,100,101],{substitute:PURPLE,after:'awardPurpleOrb'});
 }
 if(e.kind==='awardPurpleOrb'&&at('r23',...locations.orbChest)&&flags.orochiRevealed&&!flags.orochiOrbTaken&&items.length<8){
   flags.f60cd|=8;flags.f60ce|=8;flags.orochiOrbTaken=true;items.push(PURPLE);
   return ret(null,{got:PURPLE,terrain:true});
 }
 return null;
}
function edits(room,q){const f=restore(q);
 // Cave atlas r187: tile 0x1c is the closed chest, 0x1f its open form.
 // 0x0f is a stair-like cave terrain tile, unlike the town atlas.
 if(room==='r187'&&f.orochiCaveWon)return [[35,12,0xac],[...locations.swordChest,f.orochiSwordClaimed?0xbf:0xbc]];
 if(room==='r23'&&f.orochiRevealed)return [[...locations.orbChest,f.orochiOrbTaken?0x1f:0x0f]];
 return [];
}
function placement(room,q){const f=restore(q);
 if(room==='r187'&&f.orochiCaveWon)return {hideSlots:[0]};
 if(room==='r23'&&f.orochiInjured&&!f.orochiRevealed)return {injured:true,restoreActors:true,actors:[{slot:4,x:18,y:6,type:7,facing:'right'},{slot:5,x:18,y:7,type:4,facing:'up'}]};
 return {};
}
const api=Object.freeze({PURPLE,SWORD,B1,B2,locations,messageIds,restore,action,edits,placement});
g.DQ3PurpleOrb=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
