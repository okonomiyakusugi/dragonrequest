/* SFC postgame route, redrawn with the FC room tables/atlases.
   References: SFC Bonus Dungeon and Dragon Queen maps (Realm of Darkness);
   routing differs where the FC room tables divide connected chambers. */
(()=>{
'use strict';
const p=(x,y,dir='down')=>({x,y,dir});
const tower=globalThis.DQ3HiddenTower,ice=globalThis.DQ3IceCave;
const sections=[
 ['mystery01','なぞのどうくつ　ちか１かい','r168',p(60,8,'up'),p(17,39,'up'),[[13,9,'さざなみのつえ'],[31,23,'ちからのたね'],[3,28,'ミミック']],["サラマンダー", "ゴールドマン", "キングマーマン", "ドラゴン", "ドラゴンゾンビ", "デビルウィザード", "キラークラブ", "ダークトロル", "バラモスエビル"]],
 ['mystery02','なぞのどうくつ　ちか２かい','r49',p(2,2,'right'),p(63,3,'up'),[],["サラマンダー", "ゴールドマン", "キングマーマン", "ドラゴン", "ドラゴンゾンビ", "デビルウィザード", "キラークラブ", "ダークトロル", "バラモスエビル"]],
 ['mystery03','なぞのどうくつ　ちか３かい','r53',p(33,8,'down'),p(21,33,'up'),[[38,34,'ガイアのつるぎ']],["はぐれメタル", "キングヒドラ", "キラークラブ", "ダークトロル", "デーモンソード"]],
 ['mystery04','なぞのどうくつ　ちか４かい','r209',p(25,35,'left'),p(14,4,'up'),[],["バルログ", "ドラゴンゾンビ", "マントゴーア", "メタルキメラ", "デビルウィザード", "デーモンソード"]],
 ['mysteryShrine','なぞのどうくつ　ほこら','r106',p(5,3,'left'),null,[[2,3,'ふしぎなきのみ']],[]],
 ['mystery05','なぞのどうくつ　ちか５かい','r163',p(6,2,'down'),p(22,36,'up'),[[25,5,'なげきのたて']],["はぐれメタル", "キングヒドラ", "キラークラブ", "ダークトロル", "デーモンソード"]],
 ['mystery06','なぞのどうくつ　ちか６かい','r50',p(29,8,'left'),p(3,2,'right'),[[22,8,'ちからのたね'],[18,8,'いのちのきのみ']],[]],
 ['mysteryJail','なぞのどうくつ　ちかろう','r96',p(17,5,'left'),p(3,1,'down'),[[3,2,'ごうけつのしょ']],[]],
 ['mysteryArena','なぞのどうくつ　とうぎじょう','r154',p(8,8,'up'),p(9,16,'up'),[[8,5,'すごろくけん']],[]],
 ['mysterySky','なぞのどうくつ　てんかいへのみち','r237',p(9,5,'down'),p(5,6,'right'),[],[]],
 ['zenithKeep','ゼニスのしろ','r113',p(14,28,'up'),tower?.keepGate??null,[],[]],
].map(([id,name,src,back,next,chests,enemies])=>({id,name,src,back,next,chests,enemies}));
sections.push(...(tower?.sections||[]));
const byId=new Map(sections.map(v=>[v.id,v]));
const origin={room:'r35',x:14,y:4,dir:'up'}, branch=p(35,4,'up');
const step=(to,at)=>({room:to,pos:[at.x,at.y],dir:at.dir,layer:'upper',stair:true,frames:80});
const escape=()=>({id:'mystery-exit',name:'りゅうのじょおうのしろ',room:origin.room,pos:[origin.x,origin.y+1],dir:'down',layer:'upper'});
const open=s=>s?.rotoTitle===true&&!s.checkpoint;
const portals=new Map();
const set=(id,a,to,b)=>portals.set(id+':'+a.x+','+a.y,step(to,b));
const main=sections.filter(a=>a.id!=='mysteryShrine');
const iceRooms=ice?[...ice.sections,ice.trial,ice.dream]:[];sections.push(...iceRooms);for(const z of iceRooms)byId.set(z.id,z);
for(let i=1;i<main.length;i++){
 const a=main[i-1],b=main[i];set(a.id,a.next,b.id,b.back);set(b.id,b.back,a.id,a.next);
}
for(const [a,pos,b,target] of tower?.extra||[]){set(a,pos,b,target);set(b,target,a,pos);}
if(ice){
 for(let j=1;j<ice.sections.length;j++){
  const a=ice.sections[j-1],b=ice.sections[j];set(a.id,a.next,b.id,b.back);set(b.id,b.back,a.id,a.next);
 }
 portals.set('ice01:'+ice.entry.back.x+','+ice.entry.back.y,ice.back());
}
set('mystery04',branch,'mysteryShrine',byId.get('mysteryShrine').back);
set('mysteryShrine',byId.get('mysteryShrine').back,'mystery04',branch);
set(main[0].id,main[0].back,origin.room,p(origin.x,origin.y+1));
const isRoom=id=>byId.has(id);
const isSky=id=>['towerApproach','towerTerrace','towerCrown','towerSummit'].includes(id);
const isDungeon=id=>isRoom(id)&&id!=='zenithKeep';
const transition=(s)=>{
 const warp=ice?.tilePortal(s);
 return warp?{room:s.room,pos:[warp[2],warp[3]],dir:s.dir,layer:'upper',cut:'travelDoor'}:
   isRoom(s.room)?portals.get(s.room+':'+s.x+','+s.y)||null:null;
};
const isEntrance=s=>open(s)&&s.room===origin.room&&s.x===origin.x&&s.y===origin.y;
const atEntry=()=>step(main[0].id,main[0].back);
const springAt=Object.freeze([20,34]);
const spring=s=>s.room==='mystery05'&&s.x===springAt[0]&&s.y===springAt[1];
// 16×16, no gradients: mark the healing tile with a small FC-palette pool.
function drawSpring(c,camx,camy){
 const x=springAt[0]*16-camx,y=springAt[1]*16-camy;
 if(x<=-16||x>=256||y<=-16||y>=240)return;
 c.fillStyle='#172e80';c.fillRect(x+1,y+5,14,7);c.fillRect(x+3,y+3,10,11);
 c.fillStyle='#3cabff';c.fillRect(x+3,y+6,10,5);c.fillRect(x+5,y+4,6,9);
 c.fillStyle='#d8f2ff';c.fillRect(x+6,y+6,4,1);c.fillRect(x+4,y+9,3,1);c.fillRect(x+9,y+11,2,1);
}
const chest=s=>byId.get(s.room)?.chests.find(c=>c[0]===s.x&&c[1]===s.y)||null;
// A sequence of three riddles, adapted to reachable FC tiles rather than copying
// SFC coordinates.  Heard/solved flags reuse the save-compatible claims array.
const riddles=Object.freeze([
 {room:'r21',x:28,y:19,day:true,item:'まじゅうのツメ',lines:['ほろびし　まち。','いのりの　しるしの　したに','たからは　ねむる。']},
 {room:'r16',x:20,y:14,item:'やみのころも',lines:['やみの　せかいの','かこまれた　まち。','はなの　なかに　ひかりあり。']},
 {room:'r130',x:4,y:7,item:'けんじゃのいし',lines:['ほしを　みあげる　もの。','その　かたわらに','たからが　ねむる。']}
]);
const heard=i=>'zenith-riddle-heard:'+i,solved=i=>'zenith-riddle-solved:'+i;
const potKey='zenith-elder-pot';
const extraClaims=new Set([...riddles.flatMap((_,i)=>[heard(i),solved(i)]),potKey]);
const claims=q=>Array.isArray(q?.hiddenCaveClaims)?[...new Set(q.hiddenCaveClaims.filter(id=>typeof id==='string'&&(extraClaims.has(id)||sections.some(a=>a.chests.some(([x,y])=>id===a.id+':'+x+','+y)))))]:[];
const riddleNpc={x:20,y:9},elderNpc={x:8,y:19};
function nextRiddle(q,medals){
 const got=claims(q),i=riddles.findIndex((_,i)=>!got.includes(solved(i)));
 if(i<0){
  const owned=Object.keys(globalThis.DQ3MonsterMedals?.restore(medals)?.owned||{}).length;
  return {key:null,pages:[['＊「すべての　なぞを','　　といてしまうとは……。'],['　　まものの　メダルも','　　いま　'+String(owned).replace(/[0-9]/g,k=>'０１２３４５６７８９'[+k])+'しゅるい　あるようだ。'],['　　まだみぬ　まものも','　　どこかに　いるじゃろう。']]};
 }
 return {key:got.includes(heard(i))?null:heard(i),pages:[['＊「'+['ひとつめ','ふたつめ','さいご'][i]+'の　なぞじゃ。'],riddles[i].lines]};
}
function riddleReward(s,night){
 if(!s.rotoTitle||s.checkpoint)return null;
 const got=claims(s.quest);
 if(s.room==='zenithKeep'&&s.x===10&&s.y===17&&s.dir==='up'&&!got.includes(potKey))return {key:potKey,item:'にげにげリング'};
 const i=riddles.findIndex((r,j)=>r.room===s.room&&r.x===s.x&&r.y===s.y&&(!r.day||!night)&&got.includes(heard(j))&&!got.includes(solved(j)));
 return i<0?null:{key:solved(i),item:riddles[i].item};
}
// FC town atlas has no flower tile. Decorate the walkable grass near
// Melkido's central garden with 8-bit flowers using its native palette.
function drawRiddleGarden(c,room,x,y,px,py){
 if(room!=='r16'||![[19,14],[20,14],[20,15]].some(a=>a[0]===x&&a[1]===y))return;
 for(const [fx,fy] of [[3,4],[10,9]]){
  c.fillStyle='#00882c';c.fillRect(px+fx,py+fy+2,1,4);
  c.fillStyle='#d70a68';c.fillRect(px+fx-1,py+fy,3,3);
  c.fillStyle='#ffda9a';c.fillRect(px+fx,py+fy+1,1,1);
 }
}
const claimKey=s=>s.room+':'+s.x+','+s.y;
const opened=s=>claims(s.quest).includes(claimKey(s));
const tiles=new Map();
const at=(id,x,y)=>tiles.get(id)?.show.has(x+','+y);
const pass=(id,x,y)=>tiles.get(id)?.walk.has(x+','+y);
function install(data){
 for(const a of sections){
  const r=data.rooms[a.src];if(!r)throw Error('Hidden cave room missing: '+a.src);
  const W=a.w??r.w,H=a.h??r.h;
  const tiles0=a.ice?Array.from({length:H},()=>Array(W).fill(0x16)):r.tileIDs.map(x=>x.match(/../g).map(k=>parseInt(k,16)));
  const indoor=r.type<8, floor=indoor?8:0x13;
  const put=(x,y,t)=>{if(tiles0[y]?.[x]===undefined)throw Error('Outside hidden cave room');tiles0[y][x]=t;};
  if(a.tower||a.ice){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)tiles0[y][x]=0x16;
   for(const [l,t,R,B] of a.rects)for(let y=t;y<=B;y++)for(let x=l;x<=R;x++)put(x,y,a.id==='towerSummit'&&x>=13&&x<=15?0x03:0x08);
   // Build the cliff/wall lip from FC geometry along all exposed sides.
   const floors=tiles0.map(r=>r.slice());
   for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(floors[y][x]===0x16&&
    [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([u,v])=>floors[v][u]!==0x16))put(x,y,0x0b);
   if(a.ice){
    if(a.id==='ice06')put(ice.trial.gate.x,ice.trial.gate.y,0x07);
    if(a.id===ice.trial.id)put(ice.dream.gate.x,ice.dream.gate.y,0x07);
    if(a.id===ice.trial.id)for(const [x,y] of [[6,8],[18,8],[9,13],[15,13]])put(x,y,0x04);
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)tiles0[y][x]=ice.layout(a.id,x,y,tiles0[y][x]);
    for(const [x,y] of ice.alternate[a.id]||[])put(x,y,0x07);
   }
   for(const [x,y] of a.chests)put(x,y,0x0f);
   for(const [A,pos,B,q] of a.tower?tower.extra:[]){
    if(a.id===A)put(pos.x,pos.y,0x0a);
    if(a.id===B)put(q.x,q.y,0x09);
   }
  }
  // Mask all unconnected original chambers rather than showing a second map
  // through a wall. The few reworked connectors use the same native floor.
  if(a.id==='mysteryArena')for(const [x,y] of [[8,10],[8,11]])put(x,y,floor);
  if(a.id==='mysterySky')for(const [x,y] of [[6,6],[7,6],[8,6],[9,6],[9,5]])put(x,y,0x13);
  if(a.id==='zenithKeep'){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    tiles0[y][x]=x>=6&&x<=22&&y>=4&&y<=28?
      (x===6||x===22||y===4||y===28&&x!==14?0x0b:x>=13&&x<=15?0x03:0x08):0x16;
   }
   for(const [x,y] of [[9,8],[19,17]])put(x,y,0x04);
   // Eastern bard's room and western elder's room. Both connect to the hall.
   for(let y=6;y<=12;y++)if(y!==10)put(17,y,0x0b);
   for(let x=17;x<22;x++){put(x,6,0x0b);put(x,12,0x0b);}
   for(let y=15;y<=23;y++)if(y!==20)put(12,y,0x0b);
   for(let x=7;x<=12;x++){put(x,15,0x0b);if(x!==10)put(x,23,0x0b);}
   put(10,16,0x10);put(11,16,0x10);
  }
  // Inherited stairs/chests do not link to the main-campaign maps or items.
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const t=tiles0[y][x],kind=r.properties[t&31]&15;
   if(!a.tower&&!a.ice&&(kind===1||kind===10||kind===3&&(t&31)===31)&&!((a.back.x===x&&a.back.y===y)||(a.next?.x===x&&a.next?.y===y)||(a.id==='mystery04'&&branch.x===x&&branch.y===y)))put(x,y,floor);
  }
  if(a.id==='mystery05'){put(25,5,0x12);put(26,5,floor);put(2,11,floor);}
  const up=indoor?0x0a:0x0f, down=indoor?0x09:0x0e;
  put(a.back.x,a.back.y,[ice?.trial.id,ice?.dream.id].includes(a.id)?0x07:up);if(a.next)put(a.next.x,a.next.y,down);
  if(a.id==='mystery04')put(branch.x,branch.y,down);
  if(a.id==='mystery05')put(20,34,0x13);
  const properties=[...r.properties], walk=new Set(), show=new Set();
  const cell=(x,y)=>tiles0[y]?.[x];
  const isPortal=(x,y)=>portals.has(a.id+':'+x+','+y);
  const can=(x,y)=>{
   const raw=cell(x,y);
   if(raw===undefined||x<=0||x>=W-1||y<=0||y>=H-1)return false;
   if(isPortal(x,y)||[ice?.trial.id,ice?.dream.id].includes(a.id)&&x===a.back.x&&y===a.back.y||a.id===ice?.trial.id&&x===ice.dream.gate.x&&y===ice.dream.gate.y||a.id==='ice06'&&x===ice.trial.gate.x&&y===ice.trial.gate.y||(a.tower||a.ice)&&a.chests.some(([i,j])=>i===x&&j===y))return true;
   if((a.id==='zenithKeep'||a.tower||a.ice)&&raw===0x16)return false;
   if((a.id==='mysteryJail'||a.id==='mysteryArena')&&(raw&31)===7)return false;
   if((a.id==='mystery01'||a.id==='mystery02')&&(raw&31)===30)return false;
   return !(properties[raw&31]&128);
  };
  const pending=[[a.back.x,a.back.y]];
  for(let i=0;i<pending.length;i++){
   const [x,y]=pending[i],key=x+','+y;
   if(walk.has(key)||!can(x,y))continue;
   walk.add(key);
   pending.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)
    if(cell(x+dx,y+dy)!==undefined)show.add((x+dx)+','+(y+dy));
  }
  for(const end of [a.back,a.next,...(a.id==='mystery04'?[branch]:[]),...(tower?.extra||[]).flatMap(([A,p,B,q])=>A===a.id?[p]:B===a.id?[q]:[])].filter(Boolean))
    if(!walk.has(end.x+','+end.y))throw Error('Disconnected route '+a.id);
  for(const [x,y] of a.chests){
    if(!walk.has(x+','+y))throw Error('Unreachable treasure '+a.id+':'+x+','+y);
    // 0x1f is the native open chest. Live renderer selects unopened art when supported.
   }
  tiles.set(a.id,{walk,show});
  data.rooms[a.id]={id:a.id,name:a.name,w:W,h:H,type:r.type,outside:r.outside,outer:false,pad:0,
   image:a.ice?'./assets/'+ice.palette:r.image,properties,tileIDs:tiles0.map(y=>y.map(i=>i.toString(16).padStart(2,'0')).join(''))};
 }
 data.actors.mysteryShrine=[{id:'mystery-priest',sprite:'r72actor10',x:2,y:1,dir:'down',turn:false}];
 if(ice){
  data.actors.ice01=[{id:'ice-gate-1',sprite:'r72actor10',x:19,y:8,dir:'down',turn:false}];
  data.actors.ice04=[{id:'ice-gate-2',sprite:'r72actor10',x:15,y:5,dir:'down',turn:false}];
  data.actors.ice06=[{id:'grandragon-actor',sprite:'grandragon-field',...ice.actor,dir:'down',turn:false}];
  data.actors[ice.trial.id]=[{id:'grandragon-trial-actor',sprite:'grandragon-field',...ice.trial.actor,dir:'down',turn:false}];
  data.actors[ice.dream.id]=[{id:'dark-dream-final-actor',sprite:'dark-dream-field',...ice.dream.actor,dir:'down',turn:false}];
 }
 if(tower)data.actors.towerSummit=[{id:'shinryu-actor',sprite:'shinryu-field',...tower.summit,dir:'down',turn:false}];
 data.actors.zenithKeep=[{id:'zenith-king',sprite:'r113actor4',x:14,y:7,dir:'down',turn:false},{id:'zenith-bard',sprite:'r19actor6',...riddleNpc,dir:'down',turn:false},{id:'zenith-elder',sprite:'r72actor10',...elderNpc,dir:'down',turn:false}];
}
const roll=(id,rng,forced=false)=>{
 const names=byId.get(id)?.enemies;
 if(!names?.length||!forced&&(id==='iceBridge'||rng()>=1/24))return null;
 const e=globalThis.DQ3DebugMonsters;
 if(!e)return null;
 const book=e.debugCatalog(), name=names[Math.min(names.length-1,Math.floor(rng()*names.length))],
 norm=globalThis.DQ3MonsterMedals?.key??(v=>v),
 chosen=Number.isInteger(name)?book[name]:book.find(r=>norm(r.name)===norm(name));
 if(!Number.isInteger(name)){const n=name==='メタルキメラ'?1:rng()<.55?2:1;const ext=ice?.field(name,n)||tower?.field(name,n);if(ext)return ext;}
 if(!chosen||chosen.id>=e.COUNT)return null;
 const size=Number.isInteger(name)||name==='はぐれメタル'||name==='キングヒドラ'?1:rng()<.6?2:1;
 return e.field(Array(size).fill(chosen.id))||e.field([chosen.id]);
};
globalThis.DQ3HiddenCave=Object.freeze({install,sections,isRoom,isSky,isDungeon,at,pass,transition,isEntrance,atEntry,escape,claims,claimKey,chest,opened,roll,spring,drawSpring,origin,riddles,riddleNpc,elderNpc,nextRiddle,riddleReward,drawRiddleGarden});
})();
