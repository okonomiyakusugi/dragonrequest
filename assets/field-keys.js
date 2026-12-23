/* Field lock handling recovered from the FC Japanese Rev0A bank-12 key dispatcher. */
(()=>{'use strict';
const KEYS=Object.freeze(['とうぞくのカギ','まほうのかぎ','さいごのかぎ']);
const NAMES=new Map([[0x58,0],[0x59,1],[0x5a,2],[KEYS[0],0],['とうぞくのかぎ',0],[KEYS[1],1],['まほうのカギ',1],[KEYS[2],2],['さいごのカギ',2]]);
const itemRank=item=>NAMES.get(item)??-1;
const lockRank=p=>p===11?0:p===12?1:p===13?2:-1;
const LEGACY={town:0,castle:70,king:71,upstairs:237,registration:109,riftMuCastleFloor:254};
const DIR=Object.freeze([[0,-1],[1,0],[0,1],[-1,0]].map(Object.freeze)), DIRIDX={up:0,right:1,down:2,left:3};
const roomNumber=(name)=>typeof name==='number'?name:LEGACY[name]??(/^r\d+$/.test(name||'')?Number(name.slice(1)):null);
const isInt=v=>Number.isInteger(v);
const byte=v=>isInt(v)&&v>=0&&v<=255;
const clean=m=>Array.isArray(m)?m.filter(e=>Array.isArray(e)&&e.length===5&&typeof e[0]==='string'&&isInt(e[1])&&e.slice(2).every(byte)).slice(0,40).map(e=>e.slice()):[];
function restore(q){return {fieldDoors:clean(q?.fieldDoors)};}
function edits(room,q){const id=roomNumber(room);return restore(q).fieldDoors.filter(e=>e[0]===room||id!==null&&e[1]===id).map(e=>e.slice(2));}
function reset(q,_from,to){return {...q,fieldDoors:to==='new game'||to==='newGame'||to==='loadGame'?[]:restore(q).fieldDoors};}
// $9962, including the additional 45..64 branch after the $97AE range test.
function usesLargeGeometry(id,type){
 return id!==254&&(id>=159||id>=45&&id<65||type!==0&&[8,88,91,133].includes(id));
}
function plan(q,e){
 const dir=DIRIDX[e.dir], id=e.room==='riftMuCastleFloor'?roomNumber(e.room):e.roomId??roomNumber(e.room);
 if(!isInt(dir)||!byte(id)||!isInt(e.x)||!isInt(e.y)||typeof e.rawTile!=='function'||!e.properties)return null;
 const large=usesLargeGeometry(id,e.roomType),flags={...q,...restore(q)};
 const current=new Map(edits(e.room,flags).map(([x,y,t])=>[x+','+y,t]));
 const inside=(x,y)=>x>=0&&y>=0&&(!isInt(e.width)||x<e.width)&&(!isInt(e.height)||y<e.height);
 const raw=(x,y)=>inside(x,y)?current.get(x+','+y)??e.rawTile(x,y):e.outsideTile;
 const property=(x,y)=>{const t=raw(x,y);return byte(t)?(e.properties[t&31]??0)&15:0;};
 const [dx,dy]=DIR[dir], tx=e.x+dx,ty=e.y+dy;
 const p=property(tx,ty),tier=lockRank(p);
 if(tier<0)return null;
 let floor=raw(e.x,e.y);
 if(property(e.x,e.y)!==0){const n=large?3:2;floor=raw(e.x+n*dx,e.y+n*dy);}
 if(!byte(floor))return null;
 const open=[];
 function patch(x,y){const old=raw(x,y);if(!inside(x,y)||!byte(old))return false;open.push([x,y,(old&224)|(floor&31)]);return true;}
 if(!patch(tx,ty))return null;
 if(large){
  const dx2=tx+dx,dy2=ty+dy,[sx,sy]=DIR[(dir+1)&3];
  if(!patch(dx2,dy2))return null;
  const side=lockRank(property(dx2+sx,dy2+sy))!==-1?1:-1;
  if(!patch(dx2+sx*side,dy2+sy*side)||!patch(tx+sx*side,ty+sy*side))return null;
 }
 return {room:e.room,id,tier,large,open};
}
function action(q,e){
 if(!e||!['use','commitFieldDoor'].includes(e.kind))return null;
 const level=NAMES.get(e.item);if(level===undefined)return null;
 const items=(e.items||[]).slice();
 if(!e.spellDoor&&!items.some(v=>NAMES.get(v)===level))return null;
 const result=plan(q,e);if(!result)return null;
 const flags={...q,...restore(q)},base={flags,items,requiredKey:KEYS[result.tier]};
 if(level<result.tier)return {...base,message:[339,256],substitute:KEYS[level],denied:true};
 if(e.kind==='use')return {...base,message:null,after:'commitFieldDoor',afterExtra:{item:e.item,spellDoor:e.spellDoor===true},door:result.open};
 for(const [x,y,t] of result.open){
  const i=flags.fieldDoors.findIndex(v=>v[1]===result.id&&v[2]===x&&v[3]===y);
  const row=[String(result.room),result.id,x,y,t];
  if(i!==-1)flags.fieldDoors[i]=row;
  else if(flags.fieldDoors.length<40)flags.fieldDoors.push(row);
  // Hosts keep overflow edits in the current map only; original cache has 40 cells.
 }
 return {...base,message:null,open:true,door:result.open};
}
const api=Object.freeze({KEYS,itemRank,roomNumber,usesLargeGeometry,restore,edits,reset,plan,action});
globalThis.DQ3FieldKeys=api;if(typeof module!=='undefined')module.exports=api;
})();
