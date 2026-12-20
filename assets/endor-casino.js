((root)=>{
 'use strict';
 const casino='endorCasino',romaria='r72';
 // JP FC IV Endor region 4, floor 1, native 31×19 decompressed room grid.
 const tiles=[
  '2a2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2a2b2b2b2a2b2b2b2a',
  '2a3838383838383838383838383838282828282828282a2727272a2727272a',
  '2a2727272727272727272727272727283939393939282a2727272a2727272a',
  '2a27272727272a2b2b2b2a27272727282828282828282b2b302b2b2727272a',
  '2a272727272a2b2121212b2a2727272828282828282828282828282727272a',
  '2a27272a2b2b21212121212b2b2a272727272727272727272727272727272a',
  '2a27272a332e21212121212e332a272727272727272727272727272a2b2b2a',
  '2a27272b2b2a21212121212a2b2b272727272727272727272727272b27312a',
  '2a272727272b2a2121212a2b2727272727272727272727272727273027312a',
  '2a27272727272b2a2b2a2b272727272828282828282828282727272a27312a',
  '2a2727272727272a272a272727272728282b2b2b2b2b28282727272b2b2b2a',
  '2a2727272727272b302b27272727272828302727273028282727272727272a',
  '2a27272727272727272727272727272828303030303028282727272727272a',
  '2a2727272727272727272727272727282836363636362828272b2a2727272a',
  '2a272727272727272727272727272728282828282828282827322a2727272a',
  '2b2b2b2b2b2b2b2b2b2b2b2b2b2a27272727272727272727272b2b2727272a',
  '070707070707070707070707072a272727272727272727272727272727272a',
  '070707070707070707070707072a272727272727272727272727272727272a',
  '070707070707070707070707072b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b',
 ];
 const door=[25,14], stair=[6,16];
 const rooms=Object.freeze({[casino]:{name:'エンドールの　カジノ',w:31,h:19,pad:0,spawn:[25,14],
  image:'./assets/dq4-endor-casino.png',tileIDs:tiles}});
 const equal=(pos,x,y)=>pos[0]===x&&pos[1]===y;
 const tile=(x,y)=>Number.isInteger(x)&&x>=0&&x<31&&Number.isInteger(y)&&y>=0&&y<19?parseInt(tiles[y].slice(x*2,x*2+2),16):-1;
 function passable(room,x,y){
  if(room!==casino)return false;
  return [0x21,0x27,0x28,0x2e,0x32,0x36].includes(tile(x,y));
 }
 function transition(s){
  if(s.room===romaria&&equal(stair,s.x,s.y))return {room:casino,pos:[25,14],dir:'left',stair:true,frames:72};
  if(s.room===casino&&equal(door,s.x,s.y))return {room:romaria,pos:[7,16],dir:'right',stair:true,frames:72};
  return null;
 }
 const slotAt=(room,x,y)=>room===casino&&x>=16&&x<=20&&y===2?{machine:x-16}:null;
 const pokerAt=(room,px,py,d,x,y)=>room===casino&&d==='up'&&px===19&&py===13&&x===19&&y===12;
 const counterAt=(room,px,py,d,x,y)=>{
  if(room!==casino)return null;
  if(d==='up'&&px===24&&(py===4||py===3))return 'buy';
  if(d==='right'&&py===8&&(px===26||px===27))return 'exchange';
  return null;
 };
 const actors=room=>room===casino?[
  {id:'endor-poker-dealer',sprite:'endor-poker-dealer',x:19,y:11,dir:'down',solid:true},
  {id:'endor-coin-seller',sprite:'endor-coin-seller',x:24,y:2,dir:'down',solid:true},
  {id:'endor-prize-clerk',sprite:'endor-prize-clerk',x:28,y:8,dir:'left',solid:true}
 ]:[];
 const talkAt=()=>null;
 const stairAt=room=>room===romaria?stair:null;
 root.DQ3EndorCasino=Object.freeze({rooms,transition,passable,slotAt,pokerAt,counterAt,talkAt,actors,stairAt});
})(globalThis);
