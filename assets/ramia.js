/* FC Japanese Rev0A Ramia: pure actions; host owns inventory, dialogue, rendering and terrain. */
(()=>{'use strict';
// Use each crown's original standing tile. The brazier itself is the
// archived map's chip 0 immediately north (not two squares north).
const pads=[{"at":[7,4],"bit":1},{"at":[3,6],"bit":2},{"at":[11,6],"bit":4},{"at":[3,10],"bit":8},{"at":[11,10],"bit":16},{"at":[7,12],"bit":32}].map(p=>({...p,spriteAt:[p.at[0],p.at[1]-1]}));
const colors=[{"id":119,"bit":1,"name":"シルバーオーブ"},{"id":120,"bit":2,"name":"レッドオーブ"},{"id":121,"bit":4,"name":"イエローオーブ"},{"id":122,"bit":8,"name":"パープルオーブ"},{"id":123,"bit":16,"name":"ブルーオーブ"},{"id":124,"bit":32,"name":"グリーンオーブ"}];
const path=[[0,7,7],[169,8,7],[185,8,8],[201,7,8],[217,6,8],[233,6,7],[249,6,6],[265,6,5],[281,6,4],[297,7,4],[313,8,4],[329,9,4],[345,10,4],[361,11,4],[377,11,5],[393,11,6],[409,11,7],[425,11,8],[441,11,9],[457,11,10],[473,10,10],[489,9,10],[505,8,10],[521,7,10],[537,6,10],[553,5,10],[569,4,10],[585,3,10],[601,3,9],[617,3,8],[633,3,7],[649,3,6],[665,3,5],[681,3,4],[697,3,3],[713,3,2],[729,3,1],[745,3,0],[761,128,128]];
const dirs=Object.freeze({up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]});
const mask=v=>(v||0)&63, byte=v=>(v||0)&255;
const validDir=d=>Object.prototype.hasOwnProperty.call(dirs,d);
const coord=n=>Number.isInteger(n)&&n>=0;
const pair=v=>Array.isArray(v)&&v.length===2&&v.every(coord);
const shrine=room=>room==='r37'||room===37;
const overworld=room=>room==='world'||room==='surface';
const full=q=>q.f60cf===63&&q.f60d0===63;
const born=q=>(q.f60b9&64)!==0;
const same=(p,x,y)=>p?.[0]===x&&p?.[1]===y;
const frames=n=>Number.isSafeInteger(n)&&n>0?n:0;
const restore=q=>{
 const state={f60cf:mask(q?.f60cf),f60d0:mask(q?.f60d0),f60b9:byte(q?.f60b9),
  park:pair(q?.park)?q.park.slice():null,aboard:q?.aboard===true,dir:validDir(q?.dir)?q.dir:null,
  tick:frames(q?.tick)%16,hatch:q?.hatch===-1?-1:frames(q?.hatch)};
 if(!full(state)&&!born(state))state.hatch=-1;
 if(q?.hatch==null||state.hatch>=761||born(state)&&state.hatch<169)state.hatch=-1;
 if(born(state)){state.park??=[53,244];}
 else {state.park=null;state.aboard=false;}
 if(!state.aboard){state.dir=null;state.tick=0;}
 return state;
};
const itemColor=item=>colors.find(o=>item===o.id||item===o.name);
function action(saved,e){
 if(!e)return null;
 const q=restore(saved),out=(extra={})=>({handled:true,ramia:q,...extra});
 const {room,x,y,dir}=e,isShrine=shrine(room);
 if(e.kind==='advance'&&isShrine&&q.hatch>=0){
  q.hatch+=frames(e.frames);
  const justBorn=q.hatch>=169&&!born(q);
  if(justBorn){q.f60b9|=64;q.park=[53,244];}
  if(q.hatch>=761)q.hatch=-1;
  return out({justBorn,lock:q.hatch>=0});
 }
 if(isShrine&&q.hatch>=0)return out({lock:true});
 if(e.kind==='use'&&isShrine){
  const color=itemColor(e.item),pad=pads.find(p=>same(p.at,x,y));
  if(!color)return null;
  const items=Array.isArray(e.items)?e.items.slice():[];
  const index=e.owner==='reserve'?0:Number.isInteger(e.itemIndex)?e.itemIndex:items.findIndex(item=>itemColor(item)===color);
  if(itemColor(items[index])!==color)return out({accepted:false,reason:'not-carried'});
  const refuse=reason=>out({accepted:false,reason,message:[199,64],substitute:color.name});
  if(!pad)return refuse('not-on-crown');
  if(q.f60d0&pad.bit)return refuse('occupied');
  if(q.f60cf&color.bit)return refuse('color-used');
  items.splice(index,1);
  q.f60cf|=color.bit;q.f60d0|=pad.bit;
  return out({accepted:true,items,message:199,substitute:color.name});
 }
 const atPriestess=(dir==='up'&&y===10&&(x===8||x===6))||['r37actor0','r37actor1'].includes(e.actorId);
 if(e.kind==='talk'&&isShrine&&atPriestess){
  return born(q)?out({message:980}):full(q)?out({message:979,after:'prayerClosed'}):out({message:1609});
 }
 if(e.kind==='prayerClosed'&&isShrine&&atPriestess&&full(q)&&!born(q)){
  q.hatch=0;return out({lock:true});
 }
 if(!overworld(room)||!born(q)||!coord(x)||!coord(y))return null;
 if(e.kind==='a'){
  if(q.aboard){
   const allowed=e.water!==true&&e.terrain!=='water'&&e.terrain!=='ocean'&&
    (typeof e.canLand==='function'?e.canLand(x,y)===true:e.canLand===true);
   if(!allowed)return out({message:190,landed:false});
   q.aboard=false;q.park=[x,y];q.dir=null;q.tick=0;
   return out({landed:true,vehicle:0});
  }
  if(!same(q.park,x,y)||q.hatch>=0||e.vehicle&&e.vehicle!==0)return null;
  q.aboard=true;q.dir=null;q.tick=0;
  return out({boarded:true,vehicle:2});
 }
 if(e.kind==='advance'&&q.aboard){
  const held=validDir(dir)?dir:null;
  // Calls normally represent 1 frame; larger input bursts are capped at 256 tiles.
  const n=q.tick+Math.min(4096,frames(e.frames));q.tick=n%16;
  const count=Math.floor(n/16),moves=[];
  if(!q.dir&&!held){q.tick=0;return out({moves,position:[x,y],vehicle:2});}
  if(held&&count)q.dir=held;
  if(!q.dir||!count)return out({moves,position:[x,y],vehicle:2});
  const delta=dirs[q.dir];
  let at=[x,y];
  for(let i=0;i<count;i++){
   const candidate=[at[0]+delta[0],at[1]+delta[1]];
   const next=typeof e.wrap==='function'?e.wrap(...candidate):candidate;
   if(!pair(next))break;
   moves.push({from:at,to:next,dir:q.dir,frames:16});at=next;
  }
  return out({moves,position:at,vehicle:2});
 }
 return null;
}
function actors(saved,room){
 const q=restore(saved);
 if(overworld(room))return born(q)&&q.hatch<0&&!q.aboard?[{kind:'flight',x:q.park[0],y:q.park[1],dir:'down',solid:false}]:[];
 if(!shrine(room))return [];
 const result=[{kind:'priestess',x:8,y:9,dir:'down',solid:true},{kind:'priestess',x:6,y:9,dir:'down',solid:true}];
 for(const pad of pads)if(q.f60d0&pad.bit)result.push({kind:'orb',x:pad.spriteAt[0],y:pad.spriteAt[1],solid:false});
 if(!born(q))result.push({kind:'egg',x:7,y:7,solid:false});
 if(q.hatch>=169){
  let i=1;while(path[i+1][0]<=q.hatch)i++;
  const [f,x,y]=path[i],[,px,py]=path[i-1];
  const dir=x>px?'right':x<px?'left':y>py?'down':'up';
  result.push({kind:'hatchBird',x,y,dir,phase:Math.floor((q.hatch-f)/8),solid:false});
 }
 return result;
}
const api=Object.freeze({restore,action,actors});
globalThis.DQ3Ramia=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})();
