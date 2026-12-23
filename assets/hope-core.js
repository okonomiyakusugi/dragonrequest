/* Original crossover v311: non-traversable visions of existing canonical events.
 * The actual heroes, their actions, and the history of their worlds remain their own.
 * Our party battles only the dark interference in the temporal rifts. */
(()=>{'use strict';
 const keys=[1,2,4,5,6,7,8,9,10,11];
 const scenes=[...(globalThis.DQ3HopeEarly||[]),...(globalThis.DQ3HopeMiddle||[]),...(globalThis.DQ3HopeLate||[])];
 const byNumber=new Map();
 const rooms=new Map();
 for(const d of scenes){
  if(!keys.includes(d.n)||byNumber.has(d.n))throw Error('invalid hope scene number');
  for(const phase of ['before','after']){
   const v=d[phase];
   if(!Array.isArray(v?.grid)||v.grid.length!==15||v.grid.some(row=>row.length!==17||row.some(t=>!Number.isInteger(t)||t<0||t>31)))throw Error('invalid hope scene tiles '+d.n+phase);
   if(!v.pages?.length||v.pages.some(p=>!Array.isArray(p)||p.length<1||p.length>3||p.some(t=>typeof t!=='string'||Array.from(t).length>22)))throw Error('invalid hope dialogue '+d.n+phase);
   if(!Array.isArray(v.actors)||v.actors.some(a=>!a.id||!a.sprite||!Number.isInteger(a.x)||!Number.isInteger(a.y)||a.x<0||a.x>=17||a.y<0||a.y>=15)||new Set(v.actors.map(a=>a.id)).size!==v.actors.length)throw Error('invalid hope actors '+d.n+phase);
   if(v.light?.some(a=>!Array.isArray(a)||a.length!==2||!Number.isInteger(a[0])||!Number.isInteger(a[1])||a[0]<0||a[0]>=17||a[1]<0||a[1]>=15))throw Error('invalid hope lights '+d.n+phase);
   const id='hopeVision'+d.n+(phase==='before'?'Before':'After');
   rooms.set(id,{...v,id,phase,n:d.n,title:d.title});
  }
  byNumber.set(d.n,d);
 }
 const scene=(n,phase)=>rooms.get('hopeVision'+n+(phase==='before'?'Before':'After'));
 const install=data=>{
  for(const v of rooms.values()){
   const atlas=data.rooms[v.atlas]?.image;
   if(!atlas)throw Error('unknown hope atlas '+v.atlas);
   data.rooms[v.id]={id:v.id,name:v.title,type:19,w:17,h:15,outer:false,pad:0,outside:25,image:atlas,properties:Array(32).fill(128),tileIDs:v.grid.map(row=>row.map(t=>t.toString(16).padStart(2,'0')).join(''))};
   data.actors[v.id]=v.actors.map(a=>{const key=a.fallback&&!globalThis.DQ3PartyField?.draw({fillRect(){}},{sprite:a.sprite,dir:a.dir||'down',phase:0},0,0)?a.fallback:a.sprite;return {id:v.id+':'+a.id,sprite:key,x:a.x,y:a.y,dir:a.dir||'down',turn:false,wander:false,interval:128,zone:'chapter'};});
  }
 };
 globalThis.DQ3HopeScenes=Object.freeze({scene,install,isRoom:id=>rooms.has(id),ids:()=>Array.from(rooms.keys()),all:()=>keys.every(k=>byNumber.has(k))});
})();
