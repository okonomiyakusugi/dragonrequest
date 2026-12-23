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
// Equipment glimmers in the leaves of the ancient tree. Three new
// chests are independent of the FC IV sword site (now the growth altar).
const zenithChests=Object.freeze([
 {id:'helm',room:'worldTree02',x:3,y:2,item:'てんくうのかぶと',lore:[['はこの　うちがわに','もじが　きざまれている。'],['そらの　たみの　ちをひくもの。','その　ひたいを　まもらん。']]},
 {id:'shield',room:'worldTree03',x:27,y:25,item:'てんくうのたて',lore:[['はこの　うちがわに','もじが　きざまれている。'],['そらの　たみと　ひとの　ち。','ふたつの　ちを　むすぶ　たて。']]},
 {id:'armor',room:'worldTree04',x:16,y:26,item:'てんくうのよろい',lore:[['はこの　うちがわに','もじが　きざまれている。'],['ちじょうに　うまれし　ものにも','そらの　ちが　ながれること　あり。']]}
]);
const zenithGuardianSite=Object.freeze({room:'worldTree05',x:20,y:22});
const guardianKey='zenith-tree-guardian',guardianName='せいなるきょぞう',sword='てんくうのつるぎ';
const guardianWon=q=>q?.zenithGuardianWon===true||zenithClaims(q).includes('sword');
const guardianAt=(r,x,y,q)=>r===zenithGuardianSite.room&&x===zenithGuardianSite.x&&y===zenithGuardianSite.y&&unlocked(q);
const guardianVisible=q=>!guardianWon(q)||!zenithClaims(q).includes('sword');
const guardianPortrait=n=>{
 if(n!==guardianName)return null;
 // FC III native measured だいまじん (id117), 58×72. Keep its
 // original stone silhouette; silver and small gold accents only.
 const source=globalThis.DQ3DebugMonsters?.portrait(117);
 return source?{...source,pal:['#000000','#525252','#bcbcbc','#ffffff','#f7b400']}:null;
};
function drawGuardian(c,x,y,field=false){
 const a=guardianPortrait(guardianName);if(!a)return false;
 const scale=field?16/a.w:1,w=Math.floor(a.w*scale),h=Math.floor(a.h*scale);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const p=Number(a.rows[Math.floor(j/scale)][Math.floor(i/scale)]);if(!p)continue;
  c.fillStyle=a.pal[p];c.fillRect(x+i,y+j,1,1);
 }
 return true;
}
function guardianEncounter(){
 const a=guardianPortrait(guardianName);if(!a)return null;
 const hp=10000,mp=160,id=guardianKey+':0';
 const resistances={fire:1,ice:1,wind:1,blast:1,lightning:0,dark:1,death:3,expel:3,banish:3,sacrifice:3,sleep:3,paralysis:3,confuse:3,seal:2,blind:2,mpDrain:2,defenseDown:1,agilityDown:1};
 return {id:guardianKey,groups:[{id:guardianKey,name:guardianName,attack:440,defense:300,agility:240,experience:85000,gold:0,
  members:[{id,hp,maxHp:hp,mp,maxMp:mp,battleBoss:true,resistances,spells:['ionazun']}]}],
  positions:{[id]:[Math.floor((256-a.w)/2),136-a.h]},enemyArt:{art:{[guardianKey]:{w:a.w,h:a.h,baseY:136-a.h}},drawEnemy:(c,k,x,y)=>k===guardianKey&&drawGuardian(c,x,y)}};
}
const guardianRules=Object.freeze({
 enemyActionCount:a=>a.id?.startsWith(guardianKey+':')?2:undefined,
 enemyAction:({actor,rng})=>{if(!actor.id?.startsWith(guardianKey+':'))return null;
  const n=Math.floor(rng()*6);
  return n===0?{type:'critical'}:n===1?{type:'breath',name:'かがやくいき',power:[100,140]}:n===2?{type:'dispel'}:n===3&&actor.mp>=8?{type:'spell',id:'ionazun'}:{type:'attack'};
 }
});
const zenithChest=s=>unlocked(s?.quest)&&zenithChests.find(e=>e.room===s.room&&e.x===s.x&&e.y===s.y);
const zenithClaims=q=>[...new Set(Array.isArray(q?.zenithTreeClaims)?q.zenithTreeClaims.filter(id=>zenithChests.some(e=>e.id===id)||id==='sword'):[])];
const zenithTile=(r,x,y,q)=>{
 const c=zenithChest({room:r,x,y,quest:q});return c?(zenithClaims(q).includes(c.id)?11:10):null;
};
const isLeaf=s=>isRoom(s?.room)&&unlocked(s.quest)&&cell(s.room,s.x,s.y)==='L'&&!zenithChest(s);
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
  for(const n of [2,3,4,5,6,8,10,11])properties[n]=0;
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
globalThis.DQ3WorldTree=Object.freeze({names,root,summit,entry,landing,spawn,growth,zenithChests,zenithGuardianSite,guardianKey,guardianName,sword,guardianWon,guardianAt,guardianVisible,guardianPortrait,drawGuardian,guardianEncounter,guardianRules,zenithChest,zenithClaims,zenithTile,isRoom,unlocked,cell,atEntry,atGrowthPoint,isLeaf,escape,allows,transition,install,layout});
})();
