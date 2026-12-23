/* Original crossover chapter. Source-backed condensed rooms are not the original
 * maps themselves; all terrain uses existing FC III map chips. */
(()=>{'use strict';
const defs=[...(globalThis.DQ3RiftEarly||[]),...(globalThis.DQ3RiftMiddle||[]),...(globalThis.DQ3RiftLate||[])].sort((a,b)=>a.n-b.n).map((d,i)=>({...d,room:'riftRealm'+d.n,fight:'rift-boss-'+d.n,bit:1<<i,index:i,at:[4+(i%5)*4,4+Math.floor(i/5)*5]}));
const first='riftFirst',second='riftSecond',continent='riftAliahan',capital='riftCapital',city='riftMuCity',castleFloor='riftMuCastleFloor',shrine='riftShrine',last='riftFinis',finalFight='rift-finis',ball='まほうのたま';
const timeKey='ときのかぎ';
 // A single lock per realm at existing narrow approaches. Side tiles of
 // wide thresholds become matching native walls; the chamber remains accessible.
const timeGates={1:{at:[16,9],walls:[[15,9],[17,9]]},2:{at:[11,8],walls:[[10,8],[12,8]]},4:{at:[18,9],walls:[[17,9],[19,9]]},5:{at:[21,3],walls:[]},6:{at:[21,5],walls:[]},7:{at:[12,9],walls:[[4,9],[20,9]]},8:{at:[12,6],walls:[]},9:{at:[10,9],walls:[]},10:{at:[18,10],walls:[]},11:{at:[11,6],walls:[[2,6],[3,6],[4,6],[5,6],[17,6],[18,6],[19,6],[20,6]]}};
const full=(1<<defs.length)-1, all=q=>defs.length===10&&(q?.riftWins&full)===full;
const ready=q=>globalThis.DQ3Nizelpha?.ready(q)&&Number.isInteger(q.nizelphaBest)&&q.nizelphaBest>0;
const rewardDefs=Object.freeze([[1,'ゴッドアックス'],[2,'ウロボロスのたて'],[4,'しんわのよろい'],[5,'オーロラのつえ'],[6,'じごくのまそう'],[7,'さいしゅうおうぎ'],[8,'しんぱんのかぶと'],[9,'ぎんがのつるぎ'],[9,'ぎんがのうでわ'],[10,'ひかりのたいけん'],[10,'ハイパーノヴァ'],[11,'ゆうしゃのつるぎ'],[11,'ゆうしゃのうでわ'],...defs.map(d=>[d.n,'ときのすいしょう']),...['ラミアスのつるぎ','オルゴーのよろい','スフィーダのたて','セバスのかぶと'].map(item=>[6,item])].map(([n,item],i)=>({n,item,bit:1<<i})));
// v306 and earlier: 13 fixed series rewards + 10 time crystals.
 // DQ VI's four relics occupy appended bits 23 through 26; never insert
 // before a historical reward. V3 distinguishes old save masks explicitly.
const legacyRewardMask=(1<<23)-1;
const rewardMask=(1<<rewardDefs.length)-1;
const restoreRewards=q=>{
 if(!ready(q)||!Number.isInteger(q?.riftRewards)||q.riftRewards<0)return 0;
 if(q.riftRewardsV3===true)return q.riftRewards&rewardMask;
 const mask=q.riftRewards&legacyRewardMask;
 // Keep the existing V1 -> V2 relocation of bit 8 to bit 12.
 return q.riftRewardsV2===true?mask:mask&256?(mask&~256)|4096:mask;
};
const timeDoorMask=q=>ready(q)?((Number.isInteger(q?.riftTimeDoors)&&q.riftTimeDoors>=0?q.riftTimeDoors:0)|(Number.isInteger(q?.riftWins)&&q.riftWins>=0?q.riftWins:0))&full:0;
const restore=q=>({riftTimeDoors:timeDoorMask(q),riftTimeKeyGranted:ready(q)&&q?.riftTimeKeyGranted===true,riftRewardsV2:true,riftRewardsV3:true,riftRewards:restoreRewards(q),muChests:ready(q)&&Array.isArray(q?.muChests)?[0,1].map(i=>[1,2].includes(q.muChests[i])?q.muChests[i]:0):[0,0],riftWall:ready(q)&&q?.riftWall===true,riftWins:ready(q)&&Number.isInteger(q?.riftWins)?q.riftWins&full:0,finisBest:ready(q)&&all(q)&&Number.isInteger(q?.finisBest)&&q.finisBest>0?Math.min(65535,q.finisBest):0,finisWish:ready(q)&&all(q)&&q?.finisBest>0&&q?.finisWish===true});
const won=(q,d)=>!!(restore(q).riftWins&d.bit);
const pendingRewards=q=>rewardDefs.filter(r=>won(q,defs.find(d=>d.n===r.n))&&!(restore(q).riftRewards&r.bit));
const claimReward=(q,r)=>{if(!pendingRewards(q).includes(r))return false;q.riftRewards=restore(q).riftRewards|r.bit;q.riftRewardsV2=true;q.riftRewardsV3=true;return true;};
const at=(s,p)=>s.x===p[0]&&s.y===p[1], get=(r)=>defs.find(d=>r===d.room), findFight=id=>defs.find(d=>id===d.fight);
const gateAt=(r,x,y)=>{const d=get(r),g=d&&timeGates[d.n];return g?.at[0]===x&&g.at[1]===y?d:null;};
const gateOpen=(q,d)=>!!d&&!!(timeDoorMask(q)&d.bit);
const openTimeDoor=(q,d)=>{if(!ready(q)||!d||gateOpen(q,d))return false;q.riftTimeDoors=timeDoorMask(q)|d.bit;return true;};
const lockedTimeDoor=(r,x,y,q)=>{const d=gateAt(r,x,y);return !!d&&!gateOpen(q,d);};
const gateArt=["1111111111111111", "1111111111111111", "2222222222222222", "2100000000000002", "2201010101010102", "2002020202020202", "2202020202020202", "2002020202020202", "2102020202020111", "2102020202020101", "2102020202020111", "2202020202020202", "2002020202020202", "2212121212121212", "2010101010101012", "2222222222222222"];
function drawTimeDoor(c,r,x,y,q,px,py){
 if(!lockedTimeDoor(r,x,y,q))return false;
 const p=['#000000','#3d6aa4','#bef2ff'];
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){c.fillStyle=p[Number(gateArt[j][i])];c.fillRect(px+i,py+j,1,1);}
 // A small gold clock-like lock marks this as distinct from ordinary keys.
 c.fillStyle='#f7b400';c.fillRect(px+6,py+6,4,4);c.fillStyle='#000000';c.fillRect(px+7,py+7,1,2);
 return true;
}
const isRoom=r=>[first,second,continent,city,castleFloor,capital,shrine,last].includes(r)||!!get(r);
const find=(layout,ch)=>{for(let y=0;y<layout.length;y++){const x=layout[y].indexOf(ch);if(x>=0)return [x,y];}return null;};
for(const d of defs){d.entry=find(d.layout,'S');d.bossAt=find(d.layout,'B');}
const exitAt=[12,19],upperStair=[12,2],landStart=[29,40],landExit=[29,41],landShrine=[24,7],landShrineReturn=[24,8],capitalExit=[9,21],capitalStart=[9,20],capitalReturn=[29,36],capitalKing=[9,4],shrineExit=[12,19],shrineStart=[12,18],wall=[12,13],keeper=[10,16],finalGate=[12,1],finalStart=[12,16],finalExit=[12,17],finalActor=[12,5],finalEntrance=[12,2];
const grid=(w,h,v)=>Array.from({length:h},()=>Array(w).fill(v));
const rect=(r,x1,y1,x2,y2,v)=>{for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)r[y][x]=v;};
const ids=r=>r.map(row=>row.map(v=>v.toString(16).padStart(2,'0')).join(''));
const props=walk=>Array.from({length:32},(_,i)=>walk.includes(i)?0:128);
function install(data){
 const base=data.rooms.r20;
 const room=(id,name,r,walk=[8,9,10,13,29,30],image=base.image,outside=23)=>{data.rooms[id]={id,name,type:19,w:r[0].length,h:r.length,outer:r.some(row=>row.some(t=>t&32)),pad:0,outside,image,properties:props(walk),tileIDs:ids(r)};};
 const actor=(id,sprite,[x,y])=>({id,sprite,x,y,dir:'down',turn:false,wander:false,interval:128,zone:'chapter'});
 // Two fractured transitional floors; two distinct rooms conceal distant areas.
 for(const [i,id] of [first,second].entries()){
  const g=grid(25,21,23);rect(g,2,2,22,19,11);
  rect(g,10,16,14,19,8);rect(g,4,14,20,16,8);rect(g,i?4:18,7,i?6:20,14,8);
  rect(g,4,5,20,7,8);rect(g,i?18:4,3,i?20:6,5,8);rect(g,4,2,20,3,8);
  rect(g,10,9,14,12,8);rect(g,i?6:14,10,i?10:18,11,8);
  // Collapse the implausibly thick masonry into a single visible wall
  // rim; distant corridors lie in the dark instead of looking paved over.
  const old=g.map(row=>row.slice());
  for(let y=1;y<20;y++)for(let x=1;x<24;x++)if(old[y][x]===11&&![[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>old[y+dy][x+dx]===8))g[y][x]=23;
  g[exitAt[1]][exitAt[0]]=9;g[upperStair[1]][upperStair[0]]=10;
  // Each stair hall remains hidden until its turn in the corridor is entered.
  for(let y=1;y<=4;y++)for(let x=1;x<24;x++)if(g[y][x]!==23)g[y][x]|=32;
  if(i){const map={8:19,11:0,9:14,10:15,23:23};for(const row of g)for(let x=0;x<row.length;x++)row[x]=(row[x]&32)|(map[row[x]&31]??23);room(id,'ときのはざま　２かい',g,[19,14,15],'./assets/rift-r239-atlas.png');}
  else room(id,'ときのはざま　１かい',g,[8,9,10],'./assets/rift-r20-atlas.png');
 }
 // Original FC Aliahan coastline is the geographic base, with settlement
 // sites reinterpreted for the empire's legendary age.
 const surface=globalThis.DQ3World?.surface,land=grid(61,48,0);
 for(let y=0;y<land.length;y++)for(let x=0;x<land[0].length;x++){
  const t=surface?.get(x+143,y+183)??0;
  land[y][x]=[0,1,2,3,4,5,6,7,27].includes(t)?t:2;
 }
 // The imperial road connects the original castle peninsula to the temple
 // of time; solid terrain and the original river/bridge remain intact.
 for(let y=7;y<=17;y++)land[y][24]=2;
 for(let y=36;y<=41;y++)land[y][29]=2;
 land[34][29]=8;land[34][30]=9;land[35][29]=12;land[35][30]=13;
 land[landShrine[1]][landShrine[0]]=21;land[landExit[1]][landExit[0]]=21;
 room(continent,'ムーていこく',land,[1,2,3,4,5,8,9,12,13,17,21,27,30,31],'./assets/surface-atlas.png',0);
 // Actual present-day Aliahan's native tile IDs, reused as ancient
 // architecture. Keep room IDs different to avoid firing modern quests.
 function cloneNative(id,name,key,outer){
   const m=globalThis.DQ3_MAPS[key],n=data.legacy[key];
   const rows=m.tileIDs.slice();
   data.rooms[id]={...n,id,name,w:m.w,h:rows.length,type:19,outer,pad:0,tileIDs:rows,properties:n.properties.slice()};
 }
 cloneNative(city,'ムーの　じょうかまち','town',true);
 cloneNative(castleFloor,'ムーの　しろ','castle',true);
 cloneNative(capital,'ムーの　おうきゅう','king',false);
 data.actors[city]=[
  actor('rift-mu-recruit','townActor4',[19,30]),
  actor('rift-mu-town-smith','townActor5',[8,32]),
  actor('rift-mu-town-child','townActor7',[27,26]),
  actor('rift-mu-town-refugee','townActor9',[23,40]),
  actor('rift-mu-town-merchant','townActor8',[7,31])
 ];
 data.actors[castleFloor]=[
  actor('rift-mu-gate','castleActor6',[12,28]),actor('rift-mu-drill','castleActor7',[8,7]),
  actor('rift-mu-laborer','castleActor8',[21,22]),actor('rift-mu-chest-sword','castleActor6',[19,22]),
  actor('rift-mu-chest-shield','castleActor6',[22,23])
 ];
 data.actors[capital]=[actor('rift-capital-king','kingActor4',capitalKing),
  actor('rift-mu-commander','kingActor5',[6,8]),actor('rift-mu-minister','kingActor8',[11,5]),
  actor('rift-mu-smith','kingActor7',[6,17]),actor('rift-mu-citizen','kingActor6',[14,14])];
 const g=grid(25,21,23);
 rect(g,1,1,23,19,11);rect(g,2,2,22,12,8);rect(g,8,14,16,19,8);
 g[wall[1]][wall[0]]=11;g[shrineExit[1]][shrineExit[0]]=9;g[finalGate[1]][finalGate[0]]=10;
 // Five aligned portals per dividing wall; side aisles keep both halls
 // accessible without stepping into any portal. The portal glow remains.
 for(const y of [4,9])for(let x=3;x<=21;x++)g[y][x]=27;
 for(const d of defs)g[d.at[1]][d.at[0]]=13;
 for(const x of [2,22])for(const y of [6,12])g[y][x]=15;
 room(shrine,'ときのほこら',g);
 data.actors[shrine]=[actor('rift-keeper','r9actor4',keeper)];
 // Preserve distinct architecture with native III tile sets, never import
 // a newer game's tiles. Each tuple is atlas, floor, wall, stair, ornament.
 // The native tile indices below correspond to real masonry, stairs,
 // rock and paved floors, rather than the visually similar object/chest tiles.
 // Last element is an alternate traversable surface for the boss's dais.
 const themes={1:['r204',4,19,15,5,0],2:['r113',8,11,9,5,3],4:['trial',19,20,24,16,17],
  5:['r212',19,4,14,7,0],6:['r239',19,0,14,22,11],7:['r239',16,4,14,22,11],
  8:['r204',0,19,15,5,4],9:['r159',19,13,14,7,0],10:['r212',19,6,14,7,4],11:['r239',16,0,14,22,19]};
 for(const d of defs){
  const [theme,f,w,s,deco,trim]=themes[d.n],width=d.layout[0].length;
  const open=(x,y)=>'.SB'.includes(d.layout[y]?.[x]??'#');
  const r=d.layout.map((row,y)=>Array.from(row,(c,x)=>{
   if(c==='D')return [[0,1],[0,-1],[1,0],[-1,0]].filter(([dx,dy])=>open(x+dx,y+dy)).length>1?deco:w;
   return ({'#':23,'W':w,'.':f,'S':s,'B':f})[c]??23;
  }));
  // Missing side walls were represented by naked void next to walkable cells.
  // Complete those walls without adding/removing any traversal cells.
  for(let y=0;y<r.length;y++)for(let x=0;x<width;x++)if(d.layout[y][x]==='#'&&[[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>open(x+dx,y+dy)))r[y][x]=w;
  for(const [gx,gy] of timeGates[d.n].walls)r[gy][gx]=w;
  const [bx,by]=d.bossAt;
  // Paved, walkable central approach and a distinct boss dais, with no
  // extra barriers or new coordinates. Mask the upper throne chamber.
  for(let y=Math.max(1,by-1);y<=Math.min(r.length-2,by+2);y++)for(let x=bx-2;x<=bx+2;x++)if(r[y][x]===f)r[y][x]=trim;
  const threshold={1:9,2:7,4:9,5:7,6:5,7:10,8:6,9:9,10:10,11:7}[d.n];
  for(let y=0;y<=threshold;y++)for(let x=1;x<width-1;x++)if(r[y][x]!==23)r[y][x]|=32;
  room(d.room,d.title,r,[f,s,trim],theme==='trial'?'./assets/trial-atlas.png':['r113','r239'].includes(theme)?'./assets/rift-'+theme+'-atlas.png':data.rooms[theme].image);data.actors[d.room]=[actor(d.fight,'rift-field-'+d.n,d.bossAt)];
 }
 // A temple at the edge of time: dark nave, paired pillars, luminous
 // white-rock enclosure framing the final dais. All original floor cells
 // remain traversable, including the exit and the boss's approach.
 const z=grid(25,19,23);rect(z,10,4,14,17,16);rect(z,7,4,17,9,16);
 rect(z,10,4,14,12,19);rect(z,8,5,16,7,11);
 const zz=z.map(row=>row.slice());for(let y=1;y<18;y++)for(let x=1;x<24;x++)if(zz[y][x]===23&&[[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>[16,19,11].includes(zz[y+dy][x+dx])))z[y][x]=0;
 for(const [x,y] of [[6,5],[18,5],[9,11],[15,11],[9,14],[15,14]])z[y][x]=22;
 z[finalExit[1]][finalExit[0]]=14;
 for(let y=1;y<=9;y++)for(let x=1;x<24;x++)if(z[y][x]!==23)z[y][x]|=32;
 room(last,'ときのさいはて',z,[16,19,11,14],'./assets/rift-r239-atlas.png');
 data.actors[last]=[actor('finis','rift-field-finis',finalActor)];
 globalThis.DQ3HopeScenes?.install(data);
}
const go=(room,pos,dir='up',cut='travelDoor')=>({room,pos,dir,layer:'lower',aboard:false,cut});
const stair=(room,pos,dir='up')=>({room,pos,dir,layer:'lower',aboard:false,stair:true,frames:80});
const adjacent=(d,p)=>{const [x,y]=p;for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])if(d.layout[y+dy]?.[x+dx]==='.')return [x+dx,y+dy];return null;};
function transition(s){
 if(!ready(s.quest)||s.checkpoint||!s.rotoTitle)return null;
 if(s.room===first){if(at(s,exitAt))return go('ancientDarkSanctum',[11,4],'down');if(at(s,upperStair))return stair(second,[12,18]);}
 if(s.room===second){if(at(s,exitAt))return stair(first,[12,3],'down');if(at(s,upperStair))return go(continent,landStart);}
 if(s.room===continent){if(at(s,landExit))return go(second,[12,3],'down');if(at(s,landShrine))return go(shrine,shrineStart);
  if([29,30].includes(s.x)&&s.y===35)return go(city,[24,42]);}
 if(s.room===city){
  if([15,16].includes(s.x)&&s.y===9)return go(castleFloor,[15,29],'up','aliahan-castle');
  if(([24,25].includes(s.x)&&s.y===43)||(s.x===0&&[29,30].includes(s.y)))return go(continent,capitalReturn,'down','map-out');
 }
 if(s.room===castleFloor){
  if(s.x===15&&s.y===9)return stair(capital,capitalStart,'up');
  if(s.y===29&&s.x>=13&&s.x<=16)return go(city,[15,10],'down','map-out');
 }
 if(s.room===capital&&at(s,capitalExit))return stair(castleFloor,[15,10],'down');
 if(s.room===shrine){
  if(at(s,shrineExit))return go(continent,landShrineReturn,'down');
  if(s.quest.riftWall){
   for(const d of defs)if(at(s,d.at))return go(d.room,adjacent(d,d.entry),'up');
   if(at(s,finalGate)&&all(s.quest))return go(last,finalStart);
  }
 }
 const d=get(s.room);
 if(d&&at(s,d.entry))return go(shrine,[d.at[0],d.at[1]+1],'down');
 if(s.room===last&&at(s,finalExit))return go(shrine,finalEntrance,'down');
 return null;
}
const blockedGate=s=>s.room===shrine&&at(s,finalGate)&&!all(s.quest);
// Time-linked gifts. 0 unexamined, 1 left for later, 2 collected.
const timeChests=[
 {id:'sword',at:[19,21],guard:[19,22],base:'ムーのけん',later:'ムーのしんけん'},
 {id:'shield',at:[23,23],guard:[22,23],base:'ムーのたて',later:'しんムーのたて'}
];
const chestState=(q,i)=>restore(q).muChests[i];
const markChest=(q,i,value)=>{const statuses=restore(q).muChests;statuses[i]=value;q.muChests=statuses;};
const edits=(r,q)=>r===shrine&&q?.riftWall===true?[[wall[0],wall[1],8]]:
 ready(q)&&[castleFloor,'castle'].includes(r)?timeChests.map((v,i)=>[...v.at,chestState(q,i)===2?31:15]):[];
const facingWall=s=>s.room===shrine&&s.x===wall[0]&&s.y===wall[1]+1&&s.dir==='up'&&!s.quest.riftWall;
const drawLand=(c,atlas,x0,y0,q,room,tiles)=>{const dirs=[[0,-1],[1,0],[0,1],[-1,0]];for(let y=Math.floor(y0/16);y<=Math.floor(y0/16)+15;y++)for(let x=Math.floor(x0/16);x<=Math.floor(x0/16)+16;x++){let t=tiles(room,x,y,q)||0;if(!t){let mask=0;dirs.forEach(([a,b],i)=>{if(tiles(room,x+a,y+b,q))mask|=1<<i;});if(mask)t=31+mask;}c.drawImage(atlas,(t%8)*16,(t>>3)*16,16,16,x*16-x0,y*16-y0,16,16);}};
const finisArt={"w":92,"h":80,"pal":["#000000","#000000","#653900","#ae6600","#f7b500","#ffda9a","#fcfcfc","#7c7c7c","#bcbcbc","#3d6aa4","#d84048","#ff9966"],"rows":["00000000000000000000000000000000000000111111111111111000000000000000000000000000000000000000","00000000000000000000000000000000000111444444444444444111100000000000000000000000000000000000","00000000000000000000000000000000011444444444444444444444411000000000000000000000000000000000","00000000000000000000000000000001144444111111111111111444444110000000000000000000000000000000","00000000000000000000000000000014441100000000000000000000114441000000000000000000000000000000","00000000000000000000000000000014441100000000000000000000114441000000000000000000000000000000","00110000000000000000000000000001444410000000000000000011444410000000000000000000000000001100","00251000000000000000000000000000144441111111111111111144444100000000000000000000000000015100","00255110000000000000000000000000000221444441111114444422200000000000000000000000000001255100","00255551000000000000000000000000000000111115555551111000000000000000000000000000000015555100","00015555110000000000000000000000000000016665555555551000000000000000000000000000001155551000","00015555551100000000000000000000000000145555555555543100000000000000000000000000115555551000","11002555555510000000000000000000000001444333333333334410000000000000000000000001555555510011","11101555555551110000000000000000000001233331111123333310000000000000000000001115555555520111","15511555555555251000000000000000000000133332444313331100000000000000000000015255555555511551","15555222555555255100000000000000000000011112444311111000000000000000000000055255555522255551","1255555522555523551000000000000000000000011111111100000000000000000000000115b255552255555521","01555555552255525557b10000000000000000000144444441000000000000000000001555552555225555555510","00155555555555522555551100000000000000111333333333111000000000000001115555522555555555555100","00011555555552222255555511000000000001244444444444444100000000000015555555222225555555511000","00001225555552444423b55555100000000014444433333334444411000000000155555332444425555552210000","00111122225555244444425555100000000144433344444443334444100000000155552444444255552222111100","001555555222b5224444442255510000011442344442222234443344410000001555224444432255222555555100","00175555555522552244444355510000034444442226666622244434441000001555344444225522555555557100","00001555555552255555224335510000144344222666616666222443444100001553342255555225555555510000","00000115555555225552444335510001443442666666616666666244344400001553344255552255555551100000","00000111125555222222444435551001443447661666616666166624344400015553444222222255551111000000","00001555522222255552244433551114434426666666666666666684434410115533444255555222225555110000","00002555555555222555222423555114344266666666666666111662443411155533422555552255555555510000","00002885555555552222244443555514342761111116666666111612443415555334443222225555555558510000","0000001111555222435555222435514424266611116666666111166624344155b342223555222255551110000000","00000000012225554425555244222144442666611116666611266666244341222444255552255522221000000000","00000000155555111442222244433144426666615511666116666666624341234444222222255555557100000000","00000001555551666144255222444144426666616661141186666666624341444422255355555555555100000000","00000001115556444614225555224144426116666661414166666611624341442255555222555555551000000000","00000000001146644451432224442144426666666661444166666666624341224422222555bb2111110000000000","00000000000146444461443244442144428666666666111666666666824341324444225555555100000000000000","00000000000144444461422534424144442666666666666666666666244341342442552255555510000000000000","00000000000164444461255522244144442666666666666666666666244341244222555b25551100000000000000","00000000000086444615555324442144344261666666666666666162443341234442355511110000000000000000","00000000000016666655554244423144344286666666666666666682443341324444255510000000000000000000","00000000000014444411772443333144434426666666666666666674434341333344421120000000000000000000","00000000000011111120001442331144434442661666616666166224434341233244410000110000000000000000","00000000000001444100000113316144443444266666616666662444344341613311100000661000000000000000","00000000000000144100000001166144434344422666616666224442424341661100000000661000000000000000","00000000000000144111000001666144433443444227977722444434334341666100000166660001100000000000","00000000000000111166100001116144443344344442444424443343344341611100000866610006610000000000","00000000000016666166110001b1614443344443333444444333444433434161bb00011666611116610000000000","0000000000001666616161111bbb11444344334444431223444444344343411bbb11161666166611610000000000","000000000000166662816161bbbb11444343234444428661444443434343411bbbb1661666662126100000000000","000000000000096666166161bbb11144444444344447666614443444444341111bb1666666116616100000000000","000000000000026611166661b21221444442344344411111144244334443412211b1616661661611000000000000","00000000000001666611266101522144442423434411111111434434344341222511611661661610000000000000","00000000000001666118210001522144334443434411111111434434433341222500111866661100000000000000","00000000000000116611000015522144434433334411111111433434434341222510000111110000000000000000","00000000000000011110000125222144443443344411111111443344344341222251000000000000000000000000","00000000000000001410000155222144444333444411111111444333444341222251000000000000000000000000","00000000000000001410001552222144444444444411111111444444444341222255100000000000000000000000","00000000000000001410025522222144443333344411111111443333344341222255510000000000000000000000","0000000000000000014115552222214443344443341aa2aa11434444334341222225557100000000000000000000","0000000000000000014155522222214433441144341aaaaa11424114443341222222555510000000000000000000","0000000000000000014155222222214444411114424aaaaa14241111444341222222555551000000000000000000","000000000000000011111522222221443341bb144341aaa114341bb1444341222222255555100000000000000000","000000000000000151441322222221444441bb244341aaa144341bb1442341222222225555510000000000000000","000000000000001551111122222221444441bb244444111444441bb1444441222222222555550000000000000000","000000000000015554444122222222111111bb211114444441111bb1111112222222222555551000000000000000","000000000000015551441222222222222221bb222221111122221bb1222222222222222255557000000000000000","000000000000155555222222222222222221bb222222222222221bb1222222222222222255552000000000000000","000000000000155555111111222222222211bb211222222222111bb1122222222221111155557000000000000000","000000000000155551000000111222221171bb277122222221771bb1712222221110000015551000000000000000","00000000000001555100000000001110017711977112222201777118710011100000000015551000000000000000","00000000000000155100000000000000011777711000000000117777110000000000000015510000000000000000","00000000000000015100000000000000144111111000000000111111441100000000000015000000000000000000","00000000000000001100000000000011444444444100000001444444444110000000000011000000000000000000","00000000000000000000000000000144333334444100000001444433333441000000000000000000000000000000","00000000000000000000000000001444664443442100000001244344666444100000000000000000000000000000","00000000000000000000000000001444444443277100000001792344444444100000000000000000000000000000","00000000000000000000000000001774444422711000000000117224444477100000000000000000000000000000","00000000000000000000000000000197777771100000000000001277777771000000000000000000000000000000","00000000000000000000000000000011111111000000000000000111111110000000000000000000000000000000"]};
const finis={name:'フィニス',art:finisArt,attacks:[{type:'dispel'},{type:'sweep'},{type:'critical'},{type:'breath',name:'ひかりのいき',power:[650,900]},{type:'spell',id:'ionazun'},null]};
const source=(key)=>key===finalFight?finis:defs.find(d=>d.fight===key)?.boss;
const allArt=defs.flatMap(d=>[{...d.boss,key:d.fight},...d.foes.map((m,i)=>({...m,key:'rift-enemy-'+d.n+'-'+i}))]).concat({...finis,key:finalFight});
const artOf=k=>allArt.find(m=>m.key===k)?.art;
const names=allArt.map(m=>m.name);
const portrait=n=>allArt.find(m=>m.name===n)?.art;
const draw=(ctx,art,x,y)=>{if(!art)return false;for(let j=0;j<art.h;j++)for(let i=0;i<art.w;i++){const p=parseInt(art.rows[j][i],16);if(p){ctx.fillStyle=art.pal[p];ctx.fillRect(x+i,y+j,1,1);}}return true;};
const fieldSprite=(ctx,k,x,y)=>{const d=k==='rift-field-finis'?finis:defs.find(d=>'rift-field-'+d.n===k)?.boss;const a=d?.art;if(!a)return false;const scale=Math.min(28/a.w,30/a.h),w=Math.round(a.w*scale),h=Math.round(a.h*scale);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=parseInt(a.rows[Math.min(a.h-1,Math.floor(j/scale))][Math.min(a.w-1,Math.floor(i/scale))],16);if(p){ctx.fillStyle=a.pal[p];ctx.fillRect(x+8-Math.floor(w/2)+i,y+12-h+j,1,1);}}return true;};
const resistances={death:3,sacrifice:3,banish:3,sleep:3,paralysis:3,confuse:3,seal:2,blind:2,mpDrain:2,defenseDown:1,agilityDown:1,fire:1,ice:1,wind:1,blast:1,lightning:1,dark:2};
const spellIds=m=>Array.from(new Set((m.attacks||[]).filter(a=>a?.type==='spell').map(a=>a.id)));
// Each era keeps its own foe tables. Different strengths reward exploiting
// actual weaknesses instead of all ten bosses sharing one generic profile.
const bossGrades=[
 {fire:3,ice:0,dark:2,lightning:1},{fire:2,ice:2,wind:0,mpDrain:1},
 {fire:1,ice:0,lightning:0,dark:2,defenseDown:0},{fire:3,ice:0,blast:2},
 {fire:1,ice:2,wind:0,dark:2,seal:1},{fire:2,ice:0,dark:3},
 {fire:1,ice:1,wind:0,blast:2,dark:3},{fire:1,ice:2,lightning:0,wind:1},
 {fire:2,ice:1,dark:3,lightning:0},{fire:2,ice:0,dark:3,defenseDown:1}
];
const ordinaryGrades=m=>{
 const n=m.name,dragon=/ドラゴン|レックス|フレイム/.test(n),undead=/デス|コープス|しにがみ/.test(n),
 machine=/マシン|メイル/.test(n);
 return {death:undead?3:1,sleep:machine?2:0,confuse:machine?2:1,paralysis:1,seal:0,defenseDown:0,
   fire:dragon?2:undead?0:1,ice:dragon?0:1,lightning:machine?0:1,dark:undead?2:0,wind:0,blast:1};
};
function encounter(id,entries,boss=false,index=0){
 const groups=[],sprites={},positions={},byKey=new Map(),span=entries.reduce((n,m)=>n+m.art.w,0)+Math.max(0,entries.length-1)*8;
 if(span>248||entries.length>8)return null;
 // Match species groups and their original initial order even with duplicates.
 for(const m of entries){if(byKey.has(m.key))byKey.get(m.key).count++;else byKey.set(m.key,{m,count:1});}
 let x=Math.round((256-span)/2);
 const n=entries.length;
 for(const {m,count} of byKey.values()){
  const k=m.key,isFinis=k===finalFight,variant=Number(k.split('-').at(-1))||0;
  const hp=boss?(isFinis?65535:24000+index*2300):1900+index*240+variant*180;
  const agi=boss?(isFinis?999:510+index*39):370+index*29,y=boss?Math.max(32,142-m.art.h):136-m.art.h;
  sprites[k]={w:m.art.w,h:m.art.h,baseY:y};
  const grade=boss?{...resistances,...(isFinis?{fire:2,ice:2,wind:1,lightning:0,dark:3}:bossGrades[index])}:ordinaryGrades(m);
  const members=Array.from({length:count},(_,j)=>{
    const unit=k+':'+j;positions[unit]=[x,y];x+=m.art.w+8;
    return {id:unit,hp,maxHp:hp,mp:k==='rift-boss-2'?7:boss?999:72,maxMp:k==='rift-boss-2'?7:boss?999:72,
     battleBoss:boss,thirdWorldUnlocked:true,spells:spellIds(m),resistances:{...grade}};
  });
  groups.push({id:k,name:m.name,
   attack:boss?(isFinis?1680:930+index*57):570+index*43+variant*35,
   defense:boss?(isFinis?1150:590+index*46):310+index*34+variant*30,agility:Math.min(999,agi),
   experience:boss?(isFinis?4000000:1450000+index*180000):Math.floor((440000+index*60000)/n),
   gold:boss?18000+index*1200:Math.floor((5500+index*600)/n),members});
 }
 return {id,groups,positions,enemyArt:{art:sprites,drawEnemy:(c,k,x,y)=>draw(c,artOf(k),x,y)},canEscape:!boss,areaLevel:Math.min(255,185+index*7)};
}
const spawn=id=>id===finalFight?encounter(id,[{...finis,key:id}],true,10):findFight(id)?encounter(id,[{...findFight(id).boss,key:id}],true,findFight(id).index):null;
function roll(s,rng=Math.random,forced=false){
 if(!isRoom(s.room)||[city,castleFloor,capital,shrine,last].includes(s.room)||!ready(s.quest)||!forced&&rng()>=1/15)return null;
 // Through the time corridors the worlds mingle; on ancient Mu the early eras
 // predominate. Named realms themselves never borrow another realm's foes.
 const local=get(s.room),pool=s.room===continent?defs.slice(0,5):s.room===first?defs.slice(0,6):defs;
 const d=local??pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];if(!d?.foes?.length)return null;
 if(local&&[d.entry,d.bossAt].some(p=>Math.abs(s.x-p[0])+Math.abs(s.y-p[1])<=2))return null;
 if(!local&&[first,second].includes(s.room)&&[exitAt,upperStair].some(p=>Math.abs(s.x-p[0])+Math.abs(s.y-p[1])<=2))return null;
 if(s.room===continent&&[landStart,landShrine,capitalReturn].some(p=>Math.abs(s.x-p[0])+Math.abs(s.y-p[1])<=3))return null;
 const choices=d.foes.map((m,i)=>({...m,key:'rift-enemy-'+d.n+'-'+i}));
 const pick=()=>choices[Math.min(choices.length-1,Math.floor(rng()*choices.length))];
 const r=rng(),n=r<.16?1:r<.56?2:r<.93?3:4,entries=Array.from({length:n},pick);
 // Every sprite keeps its native dimensions; reject an overwide formation.
 while(entries.length>1&&entries.reduce((sum,m)=>sum+m.art.w,0)+8*(entries.length-1)>248)entries.pop();
 return encounter('rift-encounter-'+d.n,entries,false,d.index);
}
const rules={enemyActionCount:u=>u.id.startsWith(finalFight)?3:u.id.startsWith('rift-boss-')?2:1,enemyAction:({actor,rng})=>{
 const key=actor.id.split(':')[0],m=allArt.find(v=>v.key===key);if(!m?.attacks?.length)return null;
 const list=key===finalFight&&actor.hp<32768?[{type:'dispel'},{type:'critical'},{type:'sweep'},{type:'breath',name:'かがやくいき',power:[800,999]},{type:'time-stop'}]:key===finalFight?[...m.attacks,{type:'time-stop'}]:m.attacks;
 const a=list[Math.min(list.length-1,Math.floor(rng()*list.length))];
 if(key==='rift-boss-2'&&a?.id==='behoma'&&(actor.hp>actor.maxHp/2||actor.mp<7))return null;
 const spell=a?.type==='spell'?globalThis.DQ3BattleSpells?.catalog?.[a.id]:null;
 if(spell?.effect?.includes('Damage')&&spell.effect!=='allMpDamage'&&!a.power){
  const tier=key===finalFight?2.8:key.startsWith('rift-boss-')?2.3:1.65;
  return {...a,power:[Math.min(999,Math.floor(spell.min*tier)),Math.min(999,Math.floor(spell.max*tier))]};
 }
 return a;
}};
function finish(q,id,outcome,turn){if(!ready(q)||outcome!=='victory')return false;const d=findFight(id);if(d){q.riftWins=restore(q).riftWins|d.bit;return true;}if(id===finalFight&&all(q)&&Number.isInteger(turn)&&turn>0){q.finisBest=Math.min(65535,turn);return true;}return false;}
globalThis.DQ3RiftRealms=Object.freeze({defs,first,second,continent,city,castleFloor,capital,capitalKing,rewardDefs,pendingRewards,claimReward,timeChests,chestState,markChest,shrine,last,finalFight,ball,exitAt,upperStair,landStart,landShrine,shrineStart,keeper,wall,timeKey,timeGates,timeDoorMask,gateAt,gateOpen,openTimeDoor,lockedTimeDoor,drawTimeDoor,finalGate,finalStart,finalActor,all,ready,restore,won,isRoom,get,findFight,install,transition,blockedGate,edits,facingWall,drawLand,names,portrait,fieldSprite,spawn,roll,rules,finish,supportsSpells:true,supportsItems:true,create:q=>globalThis.DQ3_NORMAL_BATTLE.create({...q,allowSpectacle:false})});
})();
