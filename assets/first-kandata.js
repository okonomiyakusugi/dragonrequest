/* FC Rev 0A: first Kandata tower loop and Romaria's temporary throne. */
(()=>{'use strict';
const CROWN='きんのかんむり', BATTLE='shampane-kandata';
const restore=q=>({
  crownTower:[0,1,3,7,128].includes(q?.crownTower)?q.crownTower:0,
  crownVictory:q?.crownVictory===true,
  crownOpened:q?.crownOpened===true,
  crownReturned:q?.crownReturned===true,
  crownKing:q?.crownKing===true,
  crownRomariaHeard:q?.crownRomariaHeard===true,
  crownKingParty:Array.isArray(q?.crownKingParty)?q.crownKingParty.filter(i=>typeof i==='string').slice(0,4):[]
});
const chamber=new Set(['r63','r232','r233','r235','r236','r238']);
function action(q,e){
 const flags={...q,...restore(q)},items=(e.items||[]).slice(),owner=e.owner||'hero';
 const here=(r,x,y,dir)=>e.room===r&&e.x===x&&e.y===y&&(!dir||e.dir===dir);
 const make=(message,extra={})=>({flags,items,message,...extra});
 const refresh={resetActors:true};
 if(e.kind==='blocked'&&e.room==='r1'&&flags.crownKing&&e.ny===46&&[16,17].includes(e.nx))
  return make(989);
 if(e.kind==='step'){
  if(here('r236',7,4)&&flags.crownTower===0){
   flags.crownTower=1;return make(398,refresh);
  }
  if(here('r236',7,6)&&flags.crownTower===1){
   flags.crownTower=3;return make(399,refresh);
  }
  if(here('r238',7,8)&&flags.crownTower<7){
   flags.crownTower=7;
   return make(400,{...refresh,jump:{room:'r236',pos:[7,8],dir:'up',frames:105}});
  }
  if(e.room==='r235'&&e.y===13&&e.x>=16&&e.x<=18&&flags.crownTower===7&&!flags.crownVictory)
   return make(403,{battleId:BATTLE});
 }
 if(e.kind==='battleFinish'&&e.battleId===BATTLE){
  if(e.outcome==='victory'){
   flags.crownVictory=true;return make(404,{answer:'crownForgive'});
  }
  return null;
 }
 if(e.kind==='answer'&&e.question==='crownForgive'){
  if(!e.yes)return make(401,{answer:'crownForgive'});
  return make(402,{after:'crownPardon'});
 }
 if(e.kind==='crownPardon'){
  flags.crownTower=128;return make(null,refresh);
 }
 if(e.kind==='search'&&here('r235',17,15)&&flags.crownTower===128&&!flags.crownOpened){
  const p=e.partyRows?.find(v=>v.items?.length<8);
  if(!p&&items.length>=8)return make(null,{full:true});
  return make(327,{after:'crownOpen',afterExtra:{receiver:p?.id||owner}});
 }
 if(e.kind==='crownOpen'&&here('r235',17,15)&&flags.crownTower===128&&!flags.crownOpened){
  flags.crownOpening=true;
  return make(100,{after:'crownItem',afterExtra:{receiver:e.receiver||owner}});
 }
 if(e.kind==='crownItem'&&here('r235',17,15)&&flags.crownTower===128&&!flags.crownOpened){
  const id=e.receiver||owner;
  const bag=id===owner?items:(e.partyBags?.[id]||[]).slice();
  delete flags.crownOpening;
  if(bag.length>=8)return make(null,{full:true});
  bag.push(CROWN);flags.crownOpened=true;
  return make(101,{substitute:CROWN,got:CROWN,...(id===owner?{}:{bagUpdates:{[id]:bag}})});
 }
 if(e.kind==='talk'){
  if(here('r235',18,13,'down')&&flags.crownTower===7)
   return flags.crownVictory?make(404,{answer:'crownForgive'}):make(403,{battleId:BATTLE});
  if(here('r74',18,4,'up')&&!flags.crownKing){
   const p=e.partyRows?.find(v=>v.items?.includes(CROWN));
   const at=p?.items.indexOf(CROWN)??items.indexOf(CROWN);
   if(!flags.crownReturned&&at>=0){
    flags.crownReturned=true;
    return make([1675,1676],{answer:'crownAccept',removeBagSlot:{id:p?.id||owner,index:at}});
   }
   return flags.crownReturned?make(1721,{answer:'crownReaccept'}):null;
  }
  if(e.room==='r72'&&flags.crownKing&&({
   '4,12':'up','3,11':'right','5,11':'left','4,10':'down'
  }[e.x+','+e.y]===e.dir)){
   return make(1679,{answer:'crownContinue'});
  }
 }
 if(e.kind==='answer'&&e.question==='crownAccept'&&flags.crownReturned&&!flags.crownKing)
  return e.yes?make(1678,{after:'crownCrowned'}):make([1677,1676],{answer:'crownAccept'});
 if(e.kind==='answer'&&e.question==='crownReaccept'&&flags.crownReturned&&!flags.crownKing)
  return e.yes?make(1678,{after:'crownCrowned'}):make(1722);
 if(e.kind==='crownCrowned'&&flags.crownReturned&&!flags.crownKing){
  flags.crownKing=true;flags.crownKingParty=(e.party||['hero']).slice();
  return make(null,{...refresh,trial:'solo',jump:{room:'r74',pos:[18,3],dir:'down'}});
 }
 if(e.kind==='answer'&&e.question==='crownContinue'&&flags.crownKing)
  return e.yes?make(1680):make(1681,{answer:'crownAbdicate'});
 if(e.kind==='answer'&&e.question==='crownAbdicate'&&flags.crownKing)
  return e.yes?make(1683,{after:'crownAbdicated'}):make(1682);
 if(e.kind==='crownAbdicated'&&flags.crownKing){
  const ids=flags.crownKingParty;
  flags.crownKing=false;flags.crownKingParty=[];
  return make(null,{...refresh,trial:'restore',ids,jump:{room:'r74',pos:[18,4],dir:'up'},arrival:'crownAbdicationArrival'});
 }
 if(e.kind==='crownAbdicationArrival'){
  return make(1720,{nativeRecordOrigin:'romaria'});
 }
 return null;
}
function actors(room,q,base){
 let a=base;
 if(room==='r235'){
  if(q.crownTower!==7)return [];
  const poses=[[16,15],[17,15],[18,15],[17,14]];
  a=a.map((r,i)=>({...r,x:poses[i][0],y:poses[i][1],dir:'down',turn:false,wander:false}));
 }
 if(room==='r236'){
  if(q.crownTower>=3)return [];
  if(q.crownTower===1)a=a.map(r=>r.slot===0?{...r,x:7,y:9,dir:'left'}:r);
 }
 if(room==='r238'&&q.crownTower>=7)return [];
 if(room==='r74'&&q.crownKing)return a.filter(r=>r.slot!==1);
 if(room==='r1'&&q.crownKing)return a.map(r=>r.slot===0||r.slot===1?{...r,x:r.slot===0?16:17,y:46,dir:'up',turn:false,wander:false}:r);
 if(room==='r72'&&q.crownKing)return a.map(r=>r.slot===8?{...r,x:4,y:11,dir:'down',turn:false,wander:false}:r);
 return a;
}
function edits(room,q){
 if(room==='r235'&&q.crownTower===128)return [[17,15,q.crownOpened||q.crownOpening?31:18]];
 return [];
}
const inspect=(room,x,y,q)=>room==='r235'&&x===17&&y===15&&q.crownTower===128&&!q.crownOpened&&!q.crownOpening?'item':null;
function boundary(room,x,y,dir,q){
 if(room==='r63'&&x===34&&[16,17,18,19].includes(y)&&dir==='right')return {room:'surface',pos:[31,60],dir:'right'};
 if(room==='r232'&&y===-1&&x>=10&&x<=19&&dir==='up')return {room:'surface',pos:[30,58],dir:'up'};
 if((room==='r233'&&x===32&&y===12||room==='r235'&&x===24&&y===12)&&dir==='right')return {room:'surface',pos:[32,60],dir:'right'};
 if(room==='r235'&&y===-1&&x===10&&dir==='up')return {room:'surface',pos:[30,58],dir:'up'};
 if(room==='r236'){
  if(x===15&&[7,8].includes(y)&&dir==='right')return {room:'r235',pos:[17,11],dir,stair:true,frames:105};
  if(x===-2&&[7,8].includes(y)&&dir==='left')return {room:'r235',pos:[1,14],dir,stair:true,frames:105};
 }
 if(room==='r238'&&y===0&&[6,7].includes(x)&&dir==='up')return {room:'r235',pos:[17,11],dir,stair:true,frames:105};
 return null;
}
const api=Object.freeze({CROWN,BATTLE,restore,action,actors,edits,inspect,boundary,chamber});
globalThis.DQ3FirstKandata=api;
if(typeof module!=='undefined')module.exports=api;
})();
