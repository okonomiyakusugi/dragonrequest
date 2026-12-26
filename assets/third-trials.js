/* Original primordial-world story. Three independent sacred trials, using FC III
 * cave tiles and existing monster art. The final sanctum leads toward the
 * future Nizelpha confrontation; this is an original scenario, not XI canon. */
(()=>{'use strict';
// The six borrowed floors copy only pristine FC III connected walkable components.
// sourceOffset maps local cells back to native map coordinates; no routes are carved.
const borrowedPlans={"tree":[{"sourceRoom":"r162","sourceRoomName":"いざないの洞窟 最下層","sourceOffset":[1,25],"entry":[1,18],"exit":[1,17],"goal":[22,1],"returnAt":[22,2],"chest":[22,16],"layout":["##################WWWWWW","##################W....W","##############WWWWW....W","##############W........W","############WWW........W","############W..........W","############W..........W","############W........WWW","##########WWW........W##","##########W..........W##","##########W..........W##","##########W..........W##","########WWW..........WWW","########W..............W","##WWWWWWW..............W","##W........WW..........W","WWW........WW..........W","W......WWWWWWWW....WWWWW","W......W######W....W####","WWWWWWWW######WWWWWW####"],"length":38,"floor":184},{"sourceRoom":"r90","sourceRoomName":"バラモスのしろ 上階","sourceOffset":[3,17],"entry":[4,7],"exit":[4,8],"goal":[20,1],"returnAt":[20,2],"chest":[1,13],"layout":["##################WWWWW","##################W...W","WWWWWW############W...W","W....WWWWWWWWWWWWWW...W","W.....................W","W....WWWWWWWWWWWWWW...W","W....W############W...W","W....W############W...W","W....W############WWWWW","W....W#################","W....W#################","W....W#################","W....W#################","W....W#################","WWWWWW#################"],"length":21,"floor":79}],"snow":[{"sourceRoom":"r165","sourceRoomName":"ちていのみずうみ","sourceOffset":[1,14],"entry":[6,16],"exit":[6,17],"goal":[19,3],"returnAt":[19,2],"chest":[21,7],"layout":["#############WWWWWWW###","############WW.....WW##","###########WW...W...WW#","###########W..W.W.W..W#","##########WW..W...W..WW","WWWWWW####W..W.....W..W","W....WWWWWW..W.....W..W","W.............W...W...W","W..WWWWWWWW...W.W.W..WW","W..W######WW....W....W#","W..W#######WW.......WW#","W..W########WW.....WW##","W..W#########WWWWWWW###","W..WWW#################","W....W#################","W....WWW###############","WWW....W###############","##W....W###############","##WWWWWW###############"],"length":38,"floor":120},{"sourceRoom":"r50","sourceRoomName":"ネクロゴンドのどうくつ 南","sourceOffset":[1,1],"entry":[16,9],"exit":[16,10],"goal":[1,2],"returnAt":[1,3],"chest":[28,10],"layout":["WWWW##########################","W..W##########################","W..W##########################","W..W##########################","W..W#WWWWWWWWWWWWWWWWW##WWWWWW","W..W#W.W.W.W.W.W.W.W.W##W....W","W..WWW.W.W.W.W.W.W.W.WWWW....W","W............................W","W............................W","WWWWWW.W.W.W.W.W.W.W.WWWW....W","#####W.W.W.W.W.W.W.W.W##W....W","#####WWWWWWWWWWWWWWWWW##WWWWWW"],"length":21,"floor":116}],"fire":[{"sourceRoom":"r195","sourceRoomName":"まおうのつめあと","sourceOffset":[1,1],"entry":[18,13],"exit":[17,13],"goal":[1,2],"returnAt":[2,2],"chest":[17,24],"layout":["WWWWWWWWWWWWWWWWWWWWWW","W....................W","W....................W","WWWWWWWWWWWWWWWWWWW..W","WWWWWWWWWWWWWWWWWWW..W","W....................W","W....................W","W..WWWWWWWWWW..WWWWWWW","W..WWWWWWWWWW..WWWWWWW","W..........WW..WW....W","W..........WW..WW....W","WWWWWWW..WWWW........W","WWWWWWW..WWWW........W","W........WW..WWWW....W","W........WW..WWWW....W","W..WW..WWWW..WW..WWWWW","W..WW..WWWW..WW..WWWWW","W..WWWW..WW..........W","W..WWWW..WW..........W","W........WWWW..WWWW..W","W........WWWW..WWWW..W","WWW..WW....WW..WW....W","WWW..WW....WW..WW....W","W......WW......WW....W","W......WW......WW....W","WWWWWWWWWWWWWWWWWWWWWW"],"length":37,"floor":296},{"sourceRoom":"r230","sourceRoomName":"アープのとう 4階","sourceOffset":[1,1],"entry":[3,15],"exit":[3,16],"goal":[7,1],"returnAt":[6,1],"chest":[16,14],"layout":["##WWWWWWWWWWWWWW##","##W............W##","WWW..WWWWWWWW..WWW","W....W######W....W","W...WW######WW...W","W.WWW########WWW.W","W.W############W.W","W.W############W.W","W.W############W.W","W.W############W.W","W.W############W.W","W.W############W.W","W.WWW########WWW.W","W...WW######WW...W","W....W######W....W","WWW..WWWWWWWW..WWW","##W............W##","##WWWWWWWWWWWWWW##"],"length":21,"floor":76}]};
const defs=[
 {code:'tree',site:'ancientTree',name:'いのちの　めいきゅう',altar:'いのちの　さいだん',seal:'いのちのひかり',bit:1,floor:0x13,wall:0x14,boss:'だいまじん',hp:11000,atk:510,def:330,agi:205,xp:600000,spells:[],attacks:[null,{type:'critical'},{type:'sweep'},{type:'dispel'}],monsters:['うごくせきぞう','ラゴンヌ','アークマージ'],hint:'おくの　いわのまものが　ひかりを　うばった。'},
 {code:'snow',site:'ancientSnow',name:'こおりの　めいきゅう',altar:'こおりの　さいだん',seal:'こおりのひかり',bit:2,floor:0x1a,wall:0x1c,boss:'スカルゴン',hp:17000,atk:580,def:360,agi:280,xp:850000,spells:['mahyado'],attacks:[null,{type:'breath',name:'かがやくいき',power:[280,350]},{type:'spell',id:'mahyado'},{type:'dispel'}],monsters:['スノードラゴン','フロストギズモ','スカルゴン'],hint:'こおりの　まものが　ひかりを　とざした。'},
 {code:'fire',site:'ancientVolcano',name:'ほのおの　めいきゅう',altar:'ほのおの　さいだん',seal:'ほのおのひかり',bit:4,floor:0x11,wall:0x08,boss:'サラマンダー',hp:24000,atk:680,def:420,agi:340,xp:1100000,spells:['merazoma','ionazun'],attacks:[null,{type:'breath',name:'しゃくねつのほのお',power:[340,430]},{type:'spell',id:'merazoma'},{type:'spell',id:'ionazun'},{type:'critical'}],monsters:['サラマンダー','ドラゴン','ヒドラ'],hint:'ひのやまの　まものが　ひかりを　のみこんだ。'}
].map(d=>{const [maze,altarMap]=borrowedPlans[d.code];return {...d,level1:'ancientTrial-'+d.code+'-1',level2:'ancientTrial-'+d.code+'-2',fight:'ancient-guardian-'+d.code,gate:[10,10],start:maze.entry,exit:maze.exit,stairs:maze.goal,stairsReturn:maze.returnAt,altarStart:altarMap.entry,altarExit:altarMap.exit,guardian:altarMap.goal,maze,altarMap};});
const finalRoom='ancientDarkSanctum',finalGate=[10,10],finalSpawn=[11,20],finalExit=[11,21],finalOracle=[11,3];
const find=r=>defs.find(d=>r===d.level1||r===d.level2)||null;
const site=r=>defs.find(d=>r===d.site)||null, fight=id=>defs.find(d=>id===d.fight)||null;
const isRoom=r=>r===finalRoom||!!find(r);
const restore=q=>({ancientTrials:q?.thirdWorldUnlocked===true&&q?.abyssSplitHero===true&&q?.abyssZomaBest>0&&Number.isInteger(q?.ancientTrials)?q.ancientTrials&7:0});
const mask=q=>restore(q).ancientTrials;
const done=(q,d)=>!!(mask(q)&d.bit),ready=q=>mask(q)===7;
const same=(s,p)=>s.x===p[0]&&s.y===p[1];
function install(data){
 const base=data.rooms.r46;
 const atlas="./assets/trial-atlas.png";
 const rect=(rows,a,b,c,d,t)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)rows[y][x]=t;};
 const cells=(w,h,v)=>Array.from({length:h},()=>Array(w).fill(v));
 const room=(id,name,rows,floor,outer=0x17)=>{const props=Array(32).fill(128);for(const i of [floor,0x18,0x19])props[i]=0;return {id,name,type:19,w:rows[0].length,h:rows.length,outside:outer,outer:rows.some(row=>row.some(t=>t&32)),pad:0,image:atlas,properties:props,tileIDs:rows.map(r=>r.map(t=>t.toString(16).padStart(2,'0')).join(''))};};
 const actor=(id,at)=>({id,sprite:'r9actor4',x:at[0],y:at[1],dir:'down',turn:true,wander:false,interval:128,zone:'chapter'});
 function changeTile(id,p,t){const r=data.rooms[id];const [x,y]=p;const arr=r.tileIDs.slice();arr[y]=arr[y].slice(0,x*2)+t.toString(16).padStart(2,'0')+arr[y].slice(x*2+2);r.tileIDs=arr;}
 for(let i=0;i<defs.length;i++){
  const d=defs[i],f=d.floor;
  // Only this stair connects each separate dungeon, so the other floor is never exposed.
  changeTile(d.site,d.gate,10);
  // Re-tile donor geometry into each trial's native FC III floor/wall palette.
  // Leave all other original floor cells unchanged, including side branches.
  const borrowed=p=>p.layout.map(row=>Array.from(row,t=>t==='.'?f:t==='W'?d.wall:0x17));
  const a=borrowed(d.maze);
  a[d.exit[1]][d.exit[0]]=0x18;a[d.stairs[1]][d.stairs[0]]=0x19;
  data.rooms[d.level1]=room(d.level1,d.name,a,f);
  const b=borrowed(d.altarMap);
  b[d.altarExit[1]][d.altarExit[0]]=0x18;
  data.rooms[d.level2]=room(d.level2,d.altar,b,f);
  data.actors[d.level2]=[actor(d.fight,d.guardian)];
 }
 changeTile('ancientSanctuary',finalGate,10);
 const r=cells(23,22,0x17),f=0x08;
 // Temple masonry, paved nave and pillars, using the original town atlas.
 rect(r,9,17,13,20,0x0b);rect(r,2,5,20,17,0x0b);rect(r,8,1,14,6,0x0b);
 rect(r,10,16,12,20,f);rect(r,3,6,19,16,f);rect(r,9,2,13,6,f);
 rect(r,10,5,12,15,0x18);
 for(const y of [8,11,14]){r[y][6]=0x05;r[y][16]=0x05;}
 r[2][11]=0x11;r[21][11]=0x09;
 for(let y=1;y<=7;y++)for(let x=1;x<22;x++)if(r[y][x]!==0x17)r[y][x]|=32;
 const temple=room(finalRoom,'やみのしんでん',r,f);temple.image="./assets/rift-r20-atlas.png";temple.properties=Array(32).fill(128);for(const t of [0x08,0x09,0x18])temple.properties[t]=0;
 data.rooms[finalRoom]=temple;data.actors[finalRoom]=[{...actor('ancient-final-oracle',finalOracle),sprite:'nizelpha-field'}];
 // Future fragments are non-traversable visions shown only during the epilogue.
 const vision=(id,name,rows,actors)=>{data.rooms[id]={id,name,type:19,w:rows[0].length,h:rows.length,outer:false,pad:0,outside:25,image:data.rooms.r20.image,properties:Array(32).fill(128),tileIDs:rows.map(row=>row.map(t=>t.toString(16).padStart(2,'0')).join(''))};data.actors[id]=actors;};
 const rosh=cells(17,15,29);
 rect(rosh,0,0,16,1,25);rect(rosh,0,2,1,14,25);rect(rosh,15,2,16,14,25);rect(rosh,4,3,12,5,25);rect(rosh,6,6,10,11,30);
 vision('ancientFutureRosh','とおい　みらい',rosh,[{...actor('future-rosh',[8,8]),sprite:'heroTravel',dir:'up'},{...actor('future-senica',[9,9]),sprite:'r20actor5',dir:'up'}]);
 // A small riverside vision, using the original town grass, trees and water.
 const ishi=cells(17,15,29);
 for(let y=0;y<15;y++){
   const bank=y<5?5:y<10?6:5;
   for(let x=0;x<bank;x++)ishi[y][x]=28;
 }
 for(const [x,y] of [[12,2],[13,2],[14,3],[13,12],[14,12],[15,11],[10,1],[11,14]])ishi[y][x]=25;
 vision('ancientFutureIshi','とおい　とおい　みらい',ishi,[{...actor('future-finder',[8,7]),sprite:'r20actor3',dir:'left'}]);
}
const go=(room,pos,dir)=>({room,pos,dir,layer:'lower',aboard:false,stair:true,frames:80});
const away=(from,to)=>to[0]>from[0]?'right':to[0]<from[0]?'left':to[1]>from[1]?'down':'up';
function transition(s){
 if(!s.rotoTitle||s.checkpoint||!s.quest?.thirdWorldUnlocked)return null;
 const d=site(s.room);if(d&&same(s,d.gate))return go(d.level1,d.start,away(d.exit,d.start));
 const t=find(s.room);
 if(t&&s.room===t.level1){
  if(same(s,t.exit))return go(t.site,[t.gate[0]-1,t.gate[1]],'left');
  if(same(s,t.stairs))return go(t.level2,t.altarStart,away(t.altarExit,t.altarStart));
 }
 if(t&&s.room===t.level2&&same(s,t.altarExit)){
  return go(t.level1,t.stairsReturn,away(t.stairs,t.stairsReturn));
 }
 if(s.room==='ancientSanctuary'&&same(s,finalGate)&&ready(s.quest))return go(finalRoom,finalSpawn,'up');
 if(s.room===finalRoom&&same(s,finalExit))return go('ancientSanctuary',[finalGate[0]-1,finalGate[1]],'left');
 return null;
}
const sealed=s=>s.room==='ancientSanctuary'&&same(s,finalGate)&&!ready(s.quest);
const monsterId=name=>globalThis.DQ3DebugMonsters?.catalog()?.find(m=>m.name===name)?.id;
function spawn(id){
 const d=fight(id);if(!d)return null;const mid=monsterId(d.boss),src=globalThis.DQ3DebugMonsters?.field([mid]);if(!src)return null;
 const resistances={death:3,sacrifice:3,banish:3,sleep:3,paralysis:3,confuse:3,seal:2,blind:2,mpDrain:2,defenseDown:1,agilityDown:1,fire:d.code==='fire'?3:1,ice:d.code==='snow'?3:0,wind:1,blast:1};
 return {...src,id:d.fight,nativeDungeon:false,canEscape:false,groups:src.groups.map(g=>({...g,attack:d.atk,defense:d.def,agility:d.agi,experience:d.xp,gold:3000*d.bit,members:g.members.map(m=>({...m,hp:d.hp,maxHp:d.hp,mp:999,maxMp:999,spells:d.spells,battleBoss:true,thirdWorldUnlocked:true,resistances}))}))};
}
function roll(s,rng=Math.random,forced=false){
 const d=find(s.room);if(!d||s.room===d.level2||!forced&&rng()>=1/16)return null;
 if([d.start,d.exit,d.stairs].some(p=>Math.abs(s.x-p[0])+Math.abs(s.y-p[1])<=2))return null;
 const ids=d.monsters.map(monsterId),tier={tree:0,snow:1,fire:2}[d.code],pick=()=>ids[Math.min(ids.length-1,Math.floor(rng()*ids.length))];
 const r=rng(),n=r<.16?1:r<.6?2:3,recipe=Array.from({length:n},pick);
 let e=null;while(recipe.length&&!e){e=globalThis.DQ3DebugMonsters?.field(recipe);if(!e)recipe.pop();}
 if(!e)return null;
 const total=[360000,440000,520000][tier],count=e.groups.reduce((m,g)=>m+g.members.length,0);
 return {...e,id:'ancient-trial-'+d.code,areaLevel:[145,165,185][tier],ancient:true,nativeDungeon:false,
  groups:e.groups.map(g=>{
   const hp=800+tier*300+Math.floor(g.maxHP*3);
   return {...g,experience:Math.floor(total/count),gold:Math.floor((5000+tier*1800)/count),
     attack:Math.round((300+g.attack)*(1+tier*.16)),defense:g.defense+150+tier*85,agility:Math.min(999,g.agility+140+tier*60),
     members:g.members.map(m=>({...m,hp,maxHp:hp,thirdWorldUnlocked:true}))};
  })};
}
const rulesFor=id=>{const d=fight(id);return d?{enemyActionCount:()=>2,enemyAction:({rng,turn=1,actionIndex=0})=>{
 const beat=(turn-1)%4;
 if(d.code==='tree')return actionIndex===0?d.attacks[Math.floor(rng()*d.attacks.length)]:null;
 if(actionIndex===0&&beat===1)return {type:'wait',lines:[d.boss+'は　おおきく','いきを　すいこんだ！']};
 if(actionIndex===0&&beat===2)return {...d.attacks[1],element:d.code==='snow'?'ice':'fire',guardable:true};
 // No second breath on the warning or signature turn.
 const choices=d.attacks.filter(a=>a?.type!=='breath'&&a?.type!=='critical');
 return actionIndex===0?choices[Math.floor(rng()*choices.length)]:null;
}}:{};};
const finish=(q,id,outcome)=>{const d=fight(id);if(!d||outcome!=='victory'||done(q,d))return null;q.ancientTrials=mask(q)|d.bit;return d;};
globalThis.DQ3ThirdTrials=Object.freeze({defs,find,site,fight,isRoom,restore,mask,done,ready,install,transition,sealed,spawn,roll,rulesFor,finish,finalRoom,finalGate,finalSpawn,finalExit,finalOracle,supportsSpells:true,supportsItems:true,create:q=>globalThis.DQ3_NORMAL_BATTLE.create({...q,allowSpectacle:false})});
})();
