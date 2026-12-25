/* Rev 0A rock, vase, shoal and shrine. Isolated from the v0.7 release. */
(()=>{'use strict';
const VASE='かわきのつぼ',KEY='さいごのかぎ';
const SHOAL=[162,58],REVEALED_TILE=21;
// Raw archived map: four shallow-water tiles form a T. Preserve the
// existing activation area, also allowing both immediately adjacent sides.
const nearShoal=(x,y)=>(x>=161&&x<=163&&y>=56&&y<=60)||y===58&&(x===160||x===164);
const worldTile=(x,y,raw,q)=>x===SHOAL[0]&&y===SHOAL[1]&&(q?.f60b6&4)?REVEALED_TILE:raw;
const DIR={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const initial=[[3,10],[5,10],[7,10]],target=[[4,5],[5,5],[6,5]];
const pos=([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<21&&y>=0&&y<17;
const cells=a=>Array.isArray(a)&&a.length===3&&a.every(v=>Array.isArray(v)&&v.length===2&&pos(v))&&new Set(a.map(p=>p.join())).size===3;
const byte=x=>Number.isInteger(x)?x&255:0;
const has=(p,x,y)=>p[0]===x&&p[1]===y;
const restore=q=>({rocks:(cells(q?.rocks)?q.rocks:initial).map(v=>v.slice()),puzzleOpen:q?.puzzleOpen===true,
 f6094:byte(q?.f6094),f608e:byte(q?.f608e),f60b6:byte(q?.f60b6)});
function action(q,e){
 const flags={...q,...restore(q)},items=Array.isArray(e.items)?e.items.slice():[];
 const out=(message,extra={})=>({flags,items,message,...extra});
 const at=(room,x,y)=>e.room===room&&e.x===x&&e.y===y;
 const full=items.length>=8;
 const shoal=e.room==='surface'&&e.aboard&&nearShoal(e.x,e.y)&&items.includes(VASE);
 if(e.kind==='push'&&e.room==='r78'&&DIR[e.dir]){
  const [dx,dy]=DIR[e.dir],x=e.x+dx,y=e.y+dy,i=flags.rocks.findIndex(r=>has(r,x,y));
  if(i<0)return null;
  const tx=x+dx,ty=y+dy;
  if(!pos([tx,ty])||!e.canPushTo?.(tx,ty)||flags.rocks.some(r=>has(r,tx,ty)))return out(null,{blocked:true});
  flags.rocks[i]=[tx,ty];
  const open=target.every(([a,b])=>flags.rocks.some(r=>has(r,a,b)))&&!flags.puzzleOpen;
  if(open)flags.puzzleOpen=true;
  return out(null,{motion:{actor:'edinbear-rock:'+i,from:[x,y],to:[tx,ty],player:[x,y],frames:16},terrain:open});
 }
 const chest=at('r78',19,2)&&flags.puzzleOpen&&!(flags.f6094&8)?{item:VASE,after:'vaseAward'}:
             at('r4',9,12)&&(flags.f60b6&4)&&!(flags.f608e&8)?{item:KEY,after:'lastKeyAward'}:null;
 if(chest&&e.kind==='search')return full?out(null,{full:true}):out([327,100,101],{substitute:chest.item,after:chest.after});
 if(chest&&e.kind===chest.after&&!full){
  if(chest.item===VASE)flags.f6094|=8;else flags.f608e|=8;
  items.push(chest.item);return out(null,{got:chest.item});
 }
 if(e.kind==='use'&&e.item===VASE&&items.includes(VASE))return shoal&&!(flags.f60b6&4)?out(349,{substitute:VASE,cut:'shoalRises'}):out([349,64],{substitute:VASE});
 if(e.kind==='shoalRises'&&shoal&&!(flags.f60b6&4)){flags.f60b6|=4;return out(null,{terrain:true});}
 return null;
}
function edits(room,q){
 const f=restore(q);
 if(room==='r78')return [...(f.puzzleOpen?[[7,5,27],[7,6,8]]:[]),...(f.f6094&8?[[19,2,63]]:[])];
 if(room==='r4')return f.f608e&8?[[9,12,31]]:[];
 return [];
}
const api=Object.freeze({VASE,KEY,SHOAL,REVEALED_TILE,nearShoal,worldTile,initial,target,restore,action,edits});
globalThis.DQ3LastKey=api;if(typeof module!=='undefined')module.exports=api;
})();
