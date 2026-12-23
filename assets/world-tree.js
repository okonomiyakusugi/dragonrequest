/* FC Dragon Quest IV (NES) World Tree: five floors traced in native 16px tile units.
 * Source geography and staircase labels: https://pidlio.com/dq/dq4fc/map/d20.html
 * Art is assembled exclusively from the existing FC III atlas chips.
 * DQIV-specific treasure, character and three-person restrictions intentionally omitted.
 */
(()=>{'use strict';
const layout=[["...............................","........WWWWWWWW...............","........WWWWWWWWWWWWWWW........","....WWWWWWWWWWWWWWWWWWWWW......","....WWWWWWWWWWWWWWWWWWWWW......","..WWWWTTTTTTTWWWWWWWWWWWW......","..WWWWTTTTTTTWWWWWWWWWWWW......","..WWWWTTTTATTWWWWWWWWWWWWWWWWW.","..WWWWTTTTTTTWWWWWWWWWWWWWWWWW.",".WWWWWTTTTTTTWWWWTTTTTTTTTWWWW.",".WWWWWTTTTTTTWWWWTTTBTTTTTWWWW.",".WWWWWTTTTTTTWWWWTTTTTTTTTWWWW.",".WWWWWWWWWTWWWWWWTTTTTTTTTWWWW.",".WWWWWWWWWTWWWWWWTTTTTTTTTWWWW.",".WWWWWWWTTTTTTTWWWWWWWTWWWWWWW.",".WWWWWWWTTTTTTTWWWWWWWTWWWWWW..","..WWWWWWTTTTTTTWWWWWTTTTTTWWW..","..WWWWWWTTTTTTTWWWWWTTTTTTWWW..","..WWWWWWTTTTTTTTTTTTTTTTTTWWW..","..WWWWWWTTTTTTTWWWWWTTTTTTWWW..","..WWWWWWTTTTTTTWWWWWTTTTTTWWW..","..WWWWWWTTTTTTTWWWWWWWWWWWW....",".......WWWWWWWTWWWWWWWWWWWW....",".......WWWWWWWTWWWWWWWWW.......",".........WWWWWTWWWWWWW.........",".........WWWWWXWWWWWWW.........","..............................."],[".......................................",".LLLL...................LLLLL..........",".LLLL.........WWWWWWWW.LLLLLLLL........",".LLLLL.....WWWWWWWWWWWWWLLLLLLLLLL.....","..LLPPP..WWWWWWWWWWWWWWWLLWWLLPPLLLLLL.","..LLLLPPPWWWWWWWWWWWWWWWTTWWWLPLLLLLL..","...LL..WTTTTWWWWWWWWWWWWTTWWWWPLLLLL...",".......WTTTTWWWWWWWWWWWWTTWWWWPLLLL....",".......WTTATWWWWWWWWWWWWTTWWWWLLL......",".......WWTTTWWWTTTTTTTTTTTWWWW.........",".......WWWWWWWWTTBTTTTTTTTWWWW.........","........WWWWWWWTTTTTTTTTTTWWWW.........","........WWWWWWWWWWWWWWWWTTWWWW.........","........WWWWWWWWWWWWWWWWTTWWWW.........","........WWWWWWWWWTTTTTTWTTWWWW.........","........WWWWWWWWWTCTTTTWTTWWW..........","........WWWWWWWWWTTTTTTWTTTTW..........","..........WWWWWWWTTTTTTWTTTTW..........","..........WWWWWWWTTTTTTWTTTPPP.........","............WWWWWWWWWWTWWWWW.P.........","............WWWWWWWWWWTWWWWLLLLL.......","................WWWWWWTWWWWLLLLL.......","......................L.PLLL.LLLLL.....",".....................LL.PLL...LLLL.....","....................LLLPP......LLLL....","...................LLLL................","......................................."],["..................................","...........LLLL........LLLL.......","..........LLLLL......LLLLLLLL.....","........LLLLLLLL.....LLLLLLLLLL...","........LLLLLLLLLL..LLLLLLLLLLLLL.",".......LLLLLLLLLLL..LLLLLLLLLLLLL.","...LLLLLLLLLLLLLLLL....LLPLLLLLLL.","...LLLLLLLLLLLLLWWWWW.PPPPLLLLLL..",".LLLLLPPLLLLWWLWWWWWW.P..LLLLLLL..",".LLLLLLPL.WWWWTWWWWWWTTW.LLLLL....",".LLLLLLP..WTTTTTWWWWWTTW..LLL.....","..LLLL.P.WWTTTTTWTTTTTTWW.LLL.....","...LLL.PPWWTTETTWTTTTTTWW..LLLL...","...LLLL..WWTTTTTWTTTTWWWW...LLL...","....LLLLLWWWWWWWWTCTTWWWW..LLLLL..","....LLLLLWWWWWWWTTTTTWWWWPPLLLLL..","....LLLLLWWWWWWWTWWWWWWWW.PLLLLLL.","......LLLWWWWTTTTWWWWWWWW.P.LLLLL.",".......LLLLWWTTTTWWWWWWW..PPLLLLL.","........LLLWWTTTTWWWWWW.....LLLL..",".........LPPWWWTWWWW.PP....LLL....",".........LPLWWWTWWWW..PP...LLL....",".......LLLPL.LLL.P.....P..LLL.....",".......LLLP.LLLL.PPPPLLPPPLLL.....","......LLLPP.LDL.LLPLPLLLLPLL......",".....LLLLLL.LL.LLLPLLLLLLLLL......",".....LLLLLLL..LLLLLLLLLLLLL.......","......LLLLLLLLLLLLLLLLLLLLL.......",".......LLLLLLLL..LLLLLL...........","..........LLLL....................",".................................."],["....................................",".................LLLLL......LL......","............LLLLLLLLLLLL...LLL......","..........LLLLLLLLLLLLLL.LLLLLL.....",".......LLLLLLLLLLLLLLLLLLLLLLLLLL...",".....LLLLLLLLLLLLLLLLLLL.LLLLLLLLLL.","....LLLLLLLLPLLLLLLLLLL...LLLLLLLLL.","....LLLLPLLLPLLLLLLLLLL...LLLLLLL...","...LLLLLPPPPPLLLLLLLLLL.....LLL.....","...LLLLLLLLLPPPWWWWLWWL.............","..LLLLLLLLLLLLPWWWWTWW...LLLL.......","..LLLLL..LLLLWWWWWWTWWW.LLLLLLL.....","..LLLL...LLLLWWWTTTTTWW.LLLLLLLL....",".LLLLLL....LLWWWTTTTTWW.LLLLLPPLLL..",".LLLLLLLLL.LLWWWTETTTWWPPPLPPPLLFL..",".LLLLLLLLLL.LWWWTTTTTWWLLPPPLLLLL...",".LLLLLPPPLL.LWWWWWWWWWWLLLLPLLLL....",".LLLLLLLPPLL.LWWWWWWWWWLL.LPPPLL....",".LLLLLLLLPPLLLLPWWWWWLLL...LLLLL....","..LLLLLLLLPPPPPPLLPLLLL..L...LL.....","..LLLLLLLLPLLLLLLLPLL...LLLLL.......","..LLLLLLPPPLL....LPPP.LLLLLLLLL.....","...LLLLLLLLL.LLL.LLLPLLLLLLLLLL.....","....LLLLLLL..LDL.LLLPPPPPLLLLLL.....","....LLLLLL.LLLLL...LLLLLLLLLLLL.....","......LLLL.LLLLLLL..LLLLLLLLLL......",".......LLL...LLLLL..LLLLLLLLLL......",".............LLLLL..LLLLLLLLL.......","...............LL....LLLL...........","...................................."],[".............................",".................LL..........","..........LLLL..LLLL.........",".........LLLLLLLLLLLL........","......LLLLL....LLLLLLLL......","...LLLLLL..LLLL.LLLLLLL......","...LLLLL..LLLLL.LLLLLLLL.....","...LLL..LLLL......LLLLLL.....","..LLLL..LLPL...LLLL..LFL.....","..LLL.LLLLP....LLLL..LLL.....",".LLLL.LLL.PPP...LPLL..LL.....",".LLLL.LL....P....PLL.........",".LLL.LLL....P..PPP....LL.....",".LLL.LLPPPP.PP.P.....LLLL....",".LLLLLLL..P..PPP.....LLLLL...","..LLLLL...PPPPPP..PPPPLLLL...","..LLL........PP..PP.LLLLLLL..","........LLL.PPPPPP..LLLLLLL..","........LLLPP..P...LLLLLLLLL.","........LLLPL..P..LLLLLLLLLL.","........LLLLL..PPPLLLLLLLLLL.",".........LLLL.LLLPLLLLLLLLLL.","..........LL..LLLPPPPPLLLGLL.","..............LLLLLLLPLLLLL..","...............LLLLLLLLLLLL..","...............LLLLLLLLLLL...",".................LLLLLLLL....","....................LLLLL....","............................."]]; 
const names=layout.map((_,i)=>'worldTree0'+(i+1)),root='worldTree01',summit='worldTree05';
const entry=[123,76],landing=[123,77],spawn=[14,24],growth=[25,22];
const isRoom=r=>names.includes(r),unlocked=q=>Number.isInteger(q?.shinryuWins)&&q.shinryuWins>0;
const index=r=>names.indexOf(r),cell=(r,x,y)=>layout[index(r)]?.[y]?.[x]||'.';
const doors=new Map();
for(let i=0;i<layout.length;i++)for(let y=0;y<layout[i].length;y++)for(let x=0;x<layout[i][y].length;x++){
 const c=layout[i][y][x];if(!'ABCDEF'.includes(c))continue;
 if(!doors.has(c))doors.set(c,[]);doors.get(c).push({room:names[i],pos:[x,y]});
}
const inRoom=(r,x,y)=>x>=0&&y>=0&&y<(layout[index(r)]?.length||0)&&x<(layout[index(r)]?.[y]?.length||0);
const dirMap={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const inner=(r,x,y)=>{
 const c=cell(r,x,y),i=index(r);
 return c==='T'||i===0&&c!=='.'&&c!=='W'||i===1&&'ABC'.includes(c)||i===2&&'CE'.includes(c)||i===3&&c==='E';
};
const insideWall=(r,x,y)=>cell(r,x,y)==='W'&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>inner(r,x+dx,y+dy)));
const walk=c=>c!=='W'&&c!=='.';
const outsideStep=(r,x,y)=>walk(cell(r,x,y))&&!inner(r,x,y);
const fall=(r,x,y,dir)=>{
 if(!isRoom(r)||index(r)===0||cell(r,x,y)!=='.'||!dirMap[dir])return false;
 const [dx,dy]=dirMap[dir];return outsideStep(r,x-dx,y-dy);
};
const allows=(r,x,y,q,dir)=>isRoom(r)?unlocked(q)&&(inRoom(r,x,y)&&walk(cell(r,x,y))||fall(r,x,y,dir)):null;
const atEntry=s=>s?.room==='surface'&&s.complete&&!s.checkpoint&&!s.aboard&&!s.airborne&&unlocked(s.quest)&&s.x===entry[0]&&s.y===entry[1];
const atGrowthPoint=s=>s?.room===summit&&unlocked(s.quest)&&s.x===growth[0]&&s.y===growth[1];
const isLeaf=s=>isRoom(s?.room)&&unlocked(s.quest)&&cell(s.room,s.x,s.y)==='L';
const escape=()=>({id:'entrance',name:'そとへ　でた',room:'surface',pos:landing.slice(),dir:'down'});
function transition(s){
 if(atEntry(s))return {room:root,pos:spawn.slice(),dir:'up',layer:'upper',mapEntry:true};
 if(!isRoom(s.room)||!unlocked(s.quest))return null;
 const c=cell(s.room,s.x,s.y);
 if(c==='X')return {room:'surface',pos:landing.slice(),dir:'down',layer:'upper',mapEntry:true};
 if(fall(s.room,s.x,s.y,s.dir))return {room:'surface',pos:landing.slice(),dir:'down',layer:'upper',cut:'giagaDrop'};
 if(doors.has(c)){
  const target=doors.get(c).find(d=>d.room!==s.room);
  if(target)return {room:target.room,pos:target.pos.slice(),dir:s.dir||'up',stair:true};
 }
 return null;
}
const tiles={'.':0,W:1,T:2,P:3,L:4,X:6,G:8};
function install(data){
 for(let i=0;i<layout.length;i++){
  const id=names[i],r=layout[i],w=r[0].length,h=r.length;
  const properties=Array(32).fill(128);
  for(const n of [2,3,4,5,6,8])properties[n]=0;
  const raw=(x,y,c)=>{
   const d=doors.get(c),isUpper=d&&index(d.find(a=>a.room!==id)?.room)>i;
   let tile=d?(isUpper?5:6):tiles[c];
   if(c==='W'&&cell(id,x,y-1)!=='W'&&cell(id,x,y-1)!=='.')tile=9;
   // A roof plane reveals the hollow trunk only while inside it; leaf and
   // branch platforms remain outside. The first floor is wholly internal.
   const covered=i>0&&(inner(id,x,y)||insideWall(id,x,y));
   return (tile??0)|(covered?32:0);
  };
  data.rooms[id]={id,name:'せかいじゅ　'+['１','２','３','４','５'][i]+'かい',type:19,w,h,pad:0,outer:i>0&&i<4,outside:0,image:'./assets/world-tree-atlas.png',properties,
   tileIDs:r.map((row,y)=>[...row].map((c,x)=>raw(x,y,c).toString(16).padStart(2,'0')).join(''))};
  data.actors??={};data.actors[id]=[];
 }
}
globalThis.DQ3WorldTree=Object.freeze({names,root,summit,entry,landing,spawn,growth,isRoom,unlocked,cell,atEntry,atGrowthPoint,isLeaf,escape,allows,transition,install,layout});
})();
