/* Upper sea events. The ghost patrol follows one recorded lane, not the cartridge RNG. */
(()=>{'use strict';
const origin=Object.freeze([64,108]), bytes=x=>Number.isInteger(x)&&x>=0&&x<256;
const coord=p=>Array.isArray(p)&&p.length===2&&p.every(bytes);
const facing=d=>['up','down','left','right'].includes(d)?d:'down';
const wrapDelta=(a,b)=>((b-a+384)%256)-128;
const wrap=n=>(n+256)%256;
const active=q=>(q?.f60b9&8)!==0&&(q?.f60cb&64)!==0;
const restore=q=>({
  ghost:q?.ghost&&coord(q.ghost.at)?{at:[...q.ghost.at],age:Number.isSafeInteger(q.ghost.age)?q.ghost.age&65535:0,dir:facing(q.ghost.dir)}:null,
  ghostReturn:q?.ghostReturn&&coord(q.ghostReturn.at)?{at:[...q.ghostReturn.at],dir:['up','down','left','right'].includes(q.ghostReturn.dir)?q.ghostReturn.dir:'right'}:null
});
const at=q=>active(q)?(q.ghost?.at||origin):null;
const same=(x,y,p)=>p?.[0]===x&&p?.[1]===y;
const next=(state,isWater)=>{
 const q=state.quest,pos=at(q);
 if(!pos||!state.aboard||state.room!=='surface'||state.airborne)return null;
 if(same(state.x,state.y,pos))return {boarded:true,where:[...pos]};
 const a=q.ghost?.age||0,x=pos[0],y=pos[1];
 let p=pos,dir=facing(q.ghost?.dir);
 // Native moves every other step and stays on sea. Keep a deterministic
 // small patrol while recovered exact random branching is not available.
 if((a&1)===1&&Math.abs(wrapDelta(x,state.x))+Math.abs(wrapDelta(y,state.y))>1){
   const route=[[0,-1],[1,0],[1,0],[0,1],[0,1],[-1,0],[-1,0],[0,-1]];
   const [dx,dy]=route[(a>>1)%route.length],px=wrap(x+dx),py=wrap(y+dy);
   if(isWater(px,py)&&!same(px,py,[state.x,state.y])){p=[px,py];dir=dx<0?'left':dx>0?'right':dy<0?'up':'down';}
 }
 return {ghost:{at:[...p],age:(a+1)&65535,dir}};
};
// Render the same planned one-cell move during the player's sailing step.
// Only next() commits it, so boarding and the bone always use grid cells.
function pose(q,planned=null,progress=0){
 const start=at(q);if(!start)return null;
 const end=planned?.ghost?.at||start,t=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));
 return {x:start[0]+wrapDelta(start[0],end[0])*t,y:start[1]+wrapDelta(start[1],end[1])*t,dir:facing(planned?.ghost?.dir??q.ghost?.dir)};
}
function bearing(q,x,y){
 const p=at(q);if(!p)return null;
 return [wrapDelta(y,p[1]),wrapDelta(x,p[0])];
}
globalThis.DQ3GhostField=Object.freeze({active,restore,at,next,pose,bearing});
if(typeof module!=='undefined')module.exports=globalThis.DQ3GhostField;
})();
