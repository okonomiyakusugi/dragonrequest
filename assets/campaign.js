/* Exact recovered local geometry; only selected verified entrances are enabled. */
(() => {
 const data=globalThis.DQ3_CHAPTER_DATA||{rooms:{},portals:{}};
 const hidden=globalThis.DQ3HiddenCave,books=globalThis.DQ3Bookshop;hidden?.install(data);globalThis.DQ3ZomaAbyss?.install(data);globalThis.DQ3ThirdWorld?.install(data);globalThis.DQ3RiftRealms?.install(data);globalThis.DQ3TimeVaults?.install(data);books?.install(data);globalThis.DQ3WorldTree?.install(data);globalThis.DQ3SueWell?.install(data);
 // Optional HD-2D-inspired medal king extension, built with existing FC tiles.
 const medalWellId='medalWell',medalWellAt=[28,38],medalWellLadder=[3,3];
 if(data.rooms.r113){
  const w=23,h=19,grid=Array.from({length:h},()=>Array(w).fill(0x16));
  // Cave route winds below a separate, rectangular indoor hall.
  const route=[[3,3],[3,7],[5,7],[5,11],[7,11],[7,14],[11,14],[11,16],[17,16],[17,13]];
  const path=new Set();
  for(let i=1;i<route.length;i++){
   const [x,y]=route[i-1],[xx,yy]=route[i];
   for(let ay=Math.min(y,yy);ay<=Math.max(y,yy);ay++)
    for(let ax=Math.min(x,xx);ax<=Math.max(x,xx);ax++)path.add(ax+','+ay);
  }
  for(const point of path){
   const [x,y]=point.split(',').map(Number);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)
    if(!path.has((x+dx)+','+(y+dy)))grid[y+dy][x+dx]=0x26;
   grid[y][x]=0x3e;
  }
  grid[3][3]=0x2a;
  for(let y=2;y<=12;y++)for(let x=9;x<=21;x++)
   grid[y][x]=y===2||y===12?0x5b:x===9||x===21?0x4b:0x48;
  grid[12][17]=0x48;
  // Small side room, carpeted dais, table and benches; no fake treasure tiles.
  for(let y=3;y<=10;y++)if(y!==9)grid[y][13]=0x4b;
  for(let y=4;y<=8;y++)for(let x=15;x<=19;x++)grid[y][x]=0x43;
  grid[4][17]=0x40;grid[6][11]=0x41;grid[7][11]=0x47;grid[8][11]=0x41;
  grid[4][15]=grid[4][19]=0x44;
  const properties=[...data.rooms.r113.properties];
  // Out-of-map 0x16 is visually black but must never be passable.
  properties[0x16]=128;
  properties[0x1e]=0;
  data.rooms[medalWellId]={id:medalWellId,name:'メダルおうのへや',w,h,pad:0,outer:false,
   image:data.rooms.r113.image,outside:0x16,properties,
   tileIDs:grid.map(row=>row.map(n=>n.toString(16).padStart(2,'0')).join(''))};
  data.actors??={};
  data.actors[medalWellId]=[{id:'medal-king',sprite:'r113actor4',x:17,y:5,dir:'down',turnOnTalk:false},
   {id:'small-medal-collector',sprite:'r113actor4',x:11,y:4,dir:'down',turnOnTalk:false}];
 }
 const medalWellEntrance=s=>Boolean(data.rooms[medalWellId]&&s.room==='town'&&
  (s.complete||s.flags?.departed)&&!s.aboard&&!s.airborne&&s.x===medalWellAt[0]&&s.y===medalWellAt[1]);
 const directions={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
 const enter=(room,pos,dir,stair=false)=>({room:'r'+room,pos,dir,stair});
 const field=(x,y)=>({room:'surface',pos:[x,y],dir:'down'});
 const isisShore=(x,y)=>y===135&&(x===36||x===37)||y===136&&(x===35||x===38)||
   y===137&&(x===35||x===36||x===39)||y===138&&x>=36&&x<=38;
 const isisApproach={up:[0,1],down:[0,-1],left:[1,0],right:[-1,0]};
 const teleport={ 'r162:4,34':{room:'r147',pos:[2,4],dir:'down',stair:true,cut:'travelDoor',frames:744},'r147:2,4':{room:'r162',pos:[4,34],dir:'down',stair:true,cut:'travelDoor',frames:744} };
 const landing={
   'r9:r110':'right','r9:r109':'right','r110:r9':'left','r109:r9':'left',
   'r151:r159':'left','r159:r151':'right','r159:r45':'left','r45:r159':'right',
   'r159:r60':'right','r60:r159':'left','r60:r214':'right','r60:r237':'left',
   'r216:r215':'left','r152:r160':'left','r160:r161':'left','r161:r162':'left',
   'r147:r146':'left','r146:r147':'left',
   'r150:r80':'right','r80:r85':'up','r85:r86':'right','r86:r85':'left','r85:r84':'left','r84:r83':'left',
   'r83:r84':'right','r84:r85':'right',
   'r59:r209':'right','r209:r59':'left','r209:r210':'right','r210:r209':'left',
   'r210:r211':'right','r211:r210':'left','r211:r212':'right','r212:r211':'left','r212:r213':'right','r213:r212':'left',
   'r10:r113':'up','r43:r148':'left','r44:r148':'left','r148:r43':'right','r148:r44':'right','r52:r178':'left','r178:r52':'right','r24:r139':'left','r139:r24':'right','r2:r78':'right','r78:r2':'left','r54:r188':'left','r188:r54':'right','r188:r189':'left','r189:r188':'right','r69:r159':'left','r159:r69':'right','r1:r74':'right','r74:r1':'left','r1:r72':'left','r72:r1':'right','r15:r126':'right','r126:r15':'left','r74:r75':'right','r74:r155':'right','r155:r77':'right','r75:r76':'right','r76:r75':'left','r75:r74':'left','r155:r74':'left','r77:r155':'left','r10:r112':'right','r112:r10':'left','r10:r111':'left','r111:r10':'right','r98:r99':'right','r99:r98':'left','r99:r100':'right','r100:r99':'left','r55:r190':'left','r190:r55':'right','r190:r191':'left','r191:r190':'right','r21:r134':'left','r134:r21':'right','r14:r125':'right','r125:r14':'left'
 };
 const sideStairs={
  'town:29,29':['r66',[6,1],'right'],'r66:6,1':['town',[29,29],'left'],
  'town:14,37':['r67',[10,6],'right'],'r67:10,6':['town',[14,37],'left'],
  'castle:26,22':['r69',[10,7],'left'],'r69:10,7':['castle',[26,22],'right']
 };
 const additional=new Set([99,100,66,67,69,72,74,75,76,77,109,110,111,112,125,126,155,63,232,233,235,236,238]);
 const shampaneStairs={
   'r63:r232':'right','r232:r63':'left','r232:r233':'right','r233:r232':'left','r233:r235':'right','r235:r233':'left',
   'r235:r236':'right','r236:r235':'left','r236:r238':'right','r238:r236':'left'
 };
 // FC Rev0A Garuna: real entry coordinates, stairs and the directional drops
 // exercised on the native route to the Book of Satori. Never walk on sky.
 const garunaUpper=new Set(['r219','r220','r221','r222']);
 const garunaStairs={
  'r61:3,2':[219,4,5,'right'], 'r219:25,5':[61,25,2,'left'],
  'r61:25,16':[219,41,17,'right'],'r219:37,23':[220,34,17,'right'],
  'r220:37,12':[221,37,9,'right'],'r221:37,4':[222,37,7,'right'],
  'r220:14,11':[219,22,16,'left'],'r61:11,16':[219,14,17,'right']
 };
 const garunaDoors={'16,5':[16,17],'16,17':[16,5],'30,17':[16,31],'16,31':[30,17]};
 function garunaTransition(room,x,y,dir){
   const door=room==='r61'&&garunaDoors[x+','+y];
   if(door)return {...enter(61,door,'down',true),cut:'travelDoor',frames:835};
   const stair=garunaStairs[room+':'+x+','+y];
   return stair?enter(stair[0],stair.slice(1,3),stair[3],true):null;
 }
 const decoded=new WeakMap();
 function getGrid(m){if(!decoded.has(m))decoded.set(m,m.tileIDs.flatMap(l=>l.match(/../g).map(k=>parseInt(k,16))));return decoded.get(m);}
 function tile(room,x,y,q){
   const m=data.rooms[room];if(!m)return null;
   if(room===globalThis.DQ3RiftRealms?.continent)[x,y]=globalThis.DQ3World.position(room,x,y);
   if(room==='r239'&&x===15&&y===18&&globalThis.DQ3ThirdWorld?.released(q))return 0x13;
   if(globalThis.DQ3IceCave?.atShrine({room,x,y,rotoTitle:true,quest:q}))return 0x07;
   if(x<0||y<0||x>=m.w||y>=m.h)return m.outside;
   const worldMapTile=globalThis.DQ3WorldMap?.tile(room,x,y,q);if(worldMapTile!=null)return worldMapTile;
   const zenithTile=globalThis.DQ3WorldTree?.zenithTile(room,x,y,q);if(zenithTile!=null)return zenithTile;
   if(hidden?.isRoom(room)&&hidden.opened({room,x,y,quest:q})&&hidden.chest({room,x,y})&&
      [0x0f,0x12,0x1c].includes(getGrid(m)[y*m.w+x]&31))return 0x1f;
   const changed=[...(globalThis.DQ3TimeVaults?.edits(room,q)||[]),...(globalThis.DQ3RiftRealms?.edits(room,q)||[]),...(globalThis.DQ3FirstKandata?.edits(room,q)||[]),...(globalThis.DQ3Treasure?.edits(room,q)||[]),...(globalThis.DQ3GoldenClawRoute?.edits(room,q)||[]),...(globalThis.DQ3SamanaoQuest?.edits(room,q)||[]),...(globalThis.DQ3PurpleOrb?.edits(room,q)||[]),...(globalThis.DQ3GreenSilver?.edits(room,q)||[]),...(globalThis.DQ3Endgame?.edits?.(room,q)||[]),...(globalThis.DQ3LowerRoute?.edits(room,q)||[]),...(globalThis.DQ3Quest?.edits(room,q)||[]),...(globalThis.DQ3OrbQuest?.edits(room,q)||[]),...(globalThis.DQ3LastKey?.edits(room,q)||[]),...(globalThis.DQ3FieldKeys?.edits(room,q)||[])].find(p=>p[0]===x&&p[1]===y);
   return changed?.[2]??getGrid(m)[y*m.w+x];
 }
 // Only measured field boundaries and stairs are actionable for these maps.
 // Other decoded indoor links are not evidence of a traversable transition.
 const townRoutes=Object.entries(data.townRoutes||{});
 const newTownRooms=new Set([...townRoutes.map(([k])=>'r'+k),'r119','r120','r121','r122','r130','r131','r137','r132','r28','r30','r31','r34','r36','r143','r81','r82','r135','r92','r93','r94','r95','r96','r153','r62','r228','r229','r230','r231','r79','r87','r104','r118','r140','r46','r163','r164','r165']);
 const arpRooms=new Set(['r62','r228','r229','r230','r231']);
 // FC Rev0A bank E $BCFE–$BD20; nine records in the native fall
 // destination table $BDB8, indices 0x14–0x1C. Property 8 is the
 // interior hole; the thresholds classify the actual landing target.
 const arpFallDest=[[[228,5,6],[228,13,7],[228,20,6]],[[228,7,13],[229,11,13],[228,18,13]],[[228,5,19],[228,13,18],[228,20,19]]];
 const townStairs={
  'r2:5,9':['urd',79,[6,11],'right'],'r79:6,11':['dl',2,[5,9],'left'],
  'r2:27,8':['r',79,[29,8],'right'],'r79:29,8':['dl',2,[27,8],'left'],
  'r86:5,7':['urd',87,[7,12],'right'],'r87:7,12':['urdl',86,[5,7],'left'],
  'r105:27,29':['d',104,[6,1],'left'],'r104:6,1':['ur',105,[27,29],'right'],
  'r116:11,20':['rd',118,[4,5],'right'],'r118:4,5':['rdl',116,[11,20],'left'],
  'r24:13,11':['urdl',140,[6,2],'left'],'r140:6,2':['urd',24,[13,11],'right'],

  'r11:1,26':['u',119,[1,1],'right'],'r119:1,1':['ul',11,[1,26],'left'],
  'r11:19,19':['urd',120,[11,2],'right'],'r120:11,2':['rd',11,[19,19],'left'],
  'r12:10,4':['d',121,[12,8],'right'],'r121:12,8':['rd',12,[10,4],'left'],
  'r12:8,16':['urd',122,[10,4],'right'],'r122:10,4':['urd',12,[8,16],'left'],
  'r20:28,0':['r',131,[8,1],'right'],'r20:2,23':['u',131,[8,1],'right'],
  'r131:8,1':['u',20,[28,0],'left'],
  'r19:37,25':['urd',130,[3,9],'right'],'r130:3,9':['rdl',19,[37,25],'left'],
  'r22:32,11':['ur',137,[7,9],'right'],'r137:7,9':['r',22,[32,11],'left'],
  ...Object.fromEntries([12,13].flatMap(x=>[12,13].flatMap(y=>[
    ['r62:'+x+','+y,['urdl',228,[x,y],'right']],['r228:'+x+','+y,['urdl',62,[x,y],'left']]
  ]))),
  'r228:7,2':['ur',229,[4,2],'right'],'r229:4,2':['ul',228,[7,2],'left'],
  'r229:7,2':['ur',230,[4,2],'right'],'r230:4,2':['ul',229,[7,2],'left'],
  'r229:21,7':['rd',230,[17,4],'right'],'r230:17,4':['ur',229,[21,7],'left'],
  'r229:7,21':['rd',230,[4,17],'right'],'r230:4,17':['dl',229,[7,21],'left'],
  'r229:19,21':['rd',230,[15,17],'right'],'r230:15,17':['rd',229,[19,21],'left'],
  'r230:15,2':['ur',231,[15,2],'right'],'r231:15,2':['ur',230,[15,2],'left'],
  'r51:31,35':['ur',92,[10,4],'right'],'r92:10,4':['urdl',51,[31,35],'left'],
  'r6:21,4':['u',93,[6,2],'right'],'r93:6,2':['urd',6,[21,4],'left'],
  'r6:30,29':['urd',94,[4,2],'right'],'r94:4,2':['urdl',6,[30,29],'left'],
  'r6:30,34':['urd',94,[4,7],'right'],'r94:4,7':['url',6,[30,34],'left'],
  'r6:21,24':['urdl',153,[9,16],'left'],'r153:9,16':['rd',6,[21,24],'right'],
  'r95:23,1':['u',6,[28,6],'right'],
  'r95:13,26':['ur',96,[18,26],'right'],'r96:18,26':['d',95,[13,26],'left'],
  'r96:3,1':['ur',97,[3,2],'right'],'r97:3,2':['urdl',96,[3,1],'left'],
  'r80:5,5':['urdl',135,[9,16],'left'],'r135:9,16':['rd',80,[5,5],'right'],
  'r80:3,17':['urd',81,[5,2],'right'],'r81:5,2':['urd',80,[3,17],'left'],
  'r80:24,32':['urd',82,[9,3],'right'],'r82:9,3':['urd',80,[24,32],'left'],
  'r28:11,10':['rd',143,[4,1],'right'],'r143:4,1':['url',28,[11,10],'left'],
  'r46:8,47':['dl',163,[31,40],'left'],'r163:31,40':['u',46,[8,47],'right'],
  'r163:4,35':['dl',164,[47,28],'left'],'r164:47,28':['rd',163,[4,35],'right'],
  'r164:14,24':['ur',165,[7,31],'left'],'r165:7,31':['rd',164,[14,24],'right'],
  'r46:27,49':['rd',163,[31,12],'left'],'r163:31,12':['ur',46,[27,49],'right'],
  'r163:22,13':['dl',164,[23,11],'left'],'r164:23,11':['rd',163,[22,13],'right'],
  'r164:29,20':['rl',165,[22,9],'left'],'r165:22,9':['urdl',164,[29,20],'right'],
  // Rev0A: separate original stairs that the town-specific guard previously hid.
  'r46:13,47':['rd',163,[5,40],'left'],'r163:5,40':['ru',46,[13,47],'right'],
  'r163:7,45':['rd',164,[13,2],'left'],'r164:13,2':['rlu',163,[7,45],'right']
 };
 function townEntry({x,y,dir,aboard,airborne,quest}){
   if(aboard||airborne||quest?.ramia?.aboard)return null;
   if(x===203&&y===101)return enter(62,[13,43],'up');
   if(x===27&&y===104)return enter(28,[15,12],'left');
   if(x===56&&y===147)return enter(30,[3,0],'down');
   if(x===28&&y===159)return enter(31,[11,16],'up');
   if(x===122&&y===49)return enter(34,[7,8],'left');
   if(x===151&&y===142)return enter(36,[5,9],'up');
   if(x===32&&y===28)return enter(46,[9,2],'left');
   if(x===30&&y===24)return enter(132,[11,26],'up');
   for(const [id,r] of townRoutes){
     if(y!==r.world[1])continue;
     if(x===r.world[0]&&(!r.double||dir!=='left')||r.double&&x===r.world[0]+1&&dir!=='right')
       return enter(id,r.to,r.facing);
   }
   return null;
 }
 function townEdge(room,x,y){
   const m=data.rooms[room],r=m&&data.townRoutes?.[m.id];
   if(!r)return null;
   const d=x===m.w?'right':x===-1?'left':y===m.h?'down':y===-1?'up':null;
   return d&&r.exits[d]?.includes(d==='left'||d==='right'?y:x)?{...field(...r.world),perimeter:true}:null;
 }
 const shrineWarp={
  'r31:11,9':['url',36,[14,8]],'r36:14,8':['r',31,[11,9]],
  'r28:11,12':['l',151,[12,1]],'r151:12,1':['url',28,[11,12]]
 };
 // Open sky on the Pyramid summit is a drop, not a solid wall. Use
 // the room's fall attribute, including its sky fill just beyond the map.
 // Other maps can share this attribute but have their own drop destinations.
 const pyramidDropDirections={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
 function pyramidDrop(room,x,y,dir,q){
   if(room!=='r213'||!pyramidDropDirections[dir])return null;
   const m=data.rooms[room], [dx,dy]=pyramidDropDirections[dir], px=x-dx, py=y-dy;
   if(px<0||py<0||px>=m.w||py>=m.h)return null;
   const from=tile(room,px,py,q),to=tile(room,x,y,q);
   if((m.properties[from&31]&0x80)||(m.properties[from&31]&15)===7||(m.properties[to&31]&15)!==7)return null;
   return {...field(34+dx,117+dy),dir,cut:'giagaDrop'};
 }
 // FC Rev0A bank E $BC70–$BD76 and destination records at $BDB8:
 // properties 7/8 both enter this custom fall resolver. Unlisted maps
 // fall to the field, not to a guessed lower-floor coordinate.
 const towerFloors=[
  {rooms:['r60','r214','r215','r216'],world:'surface',at:[165,218]},
  {rooms:['r61','r219','r220','r221','r222'],world:'surface',at:[128,112]},
  {rooms:['r62','r228','r229','r230','r231'],world:'surface',at:[203,101]},
  {rooms:['r63','r232','r233','r235','r236','r238'],world:'surface',at:[30,60]},
  {rooms:['r64','r240','r241','r242','r239'],world:'lower',at:[100,10]}
 ];
 const stepDirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
 function fallRecord(room,x,y,dir){
   if(['r229','r230','r231'].includes(room)){
     const t=room==='r229'?10:6,area=v=>v<t?0:v<14?1:2;
     return [...arpFallDest[area(y)][area(x)],0];
   }
   if(room==='r219'){
     if(x>=8&&x<23&&y<8)return [61,6,0,0x34];
     if(x>=16&&x<21&&y>=12&&y<19)return [61,10,14,0x30];
   }
   if(room==='r221'){
     if(x>=28)return [219,30,14,0x50];
     if(x>=18&&x<23&&y<8)return [220,18,6,0x54];
     const horizontal=dir==='left'||dir==='right';
     return [219,x-(horizontal?0:2),y+(horizontal?11:10),0];
   }
   if(room==='r222')return x>=30?[219,30,14,0x50]:x<12?[219,x,8,0]:[221,x,8,0];
   if(room==='r241')return [64,15,2,0];
   if(room==='r242')return [241,14,12,0x94];
   if(room==='r240')return {up:[64,12,2,0x16],right:[64,34,16,0x71],down:[64,12,44,0x16],left:[64,0,16,0x71]}[dir];
   if(room==='r238')return y===0?[235,17,11,0]:[236,x,y,0];
   if(room==='r236')return ['up','right'].includes(dir)?[235,17,11,0]:[235,1,14,0];
   return null;
 }
 function maskOffsets(mask){
   let a=[0];for(let i=0;i<4;i++)if(mask&(1<<i))a=Array.from(new Set(a.flatMap(n=>Array.from({length:1<<(i+1)},(_,j)=>n+j))));return a;
 }
 function nativeTowerFall(room,x,y,dir,q,rng=null){
   const d=stepDirs[dir],t=towerFloors.find(t=>t.rooms.includes(room)),m=data.rooms[room];
   if(!d||!t||!m||t.rooms.indexOf(room)<=0)return null;
   const [dx,dy]=d,px=x-dx,py=y-dy;
   if(px<0||py<0||px>=m.w||py>=m.h||x< -1||y< -1||x>m.w||y>m.h)return null;
   const attr=(r,a,b)=>{const map=data.rooms[r],raw=tile(r,a,b,q);return map?.properties?.[raw&31]??128;};
   const from=attr(room,px,py),to=attr(room,x,y);
   if(from&128||[7,8].includes(from&15)||![7,8].includes(to&15))return null;
   const rec=fallRecord(room,x,y,dir);
   if(rec){
     const [id,bx,by,mask]=rec,r='r'+id,target=data.rooms[r];
     const offset=m=>{let a=0;for(let i=0;i<4;i++)if(m&(1<<i))a+=(rng?Math.floor(rng()*256):0)&((1<<(i+1))-1);return a;};
     const tx=bx+offset(mask&15),ty=by+offset(mask>>4);
     const safe=(a,b)=>{if(a<0||b<0||a>=target.w||b>=target.h)return false;const p=attr(r,a,b);return !(p&128)&&![7,8].includes(p&15);};
     if(safe(tx,ty))return {room:r,pos:[tx,ty],dir,cut:'giagaDrop'};
     // A handful of decoded outcomes are sky or wall cells in the current
     // reconstructed map. Prefer another legal native outcome, otherwise
     // complete the fall to the field rather than strand the party.
     const legal=[];for(const a of maskOffsets(mask&15))for(const b of maskOffsets(mask>>4))if(safe(bx+a,by+b))legal.push([bx+a,by+b]);
     legal.sort((a,b)=>Math.abs(a[0]-tx)+Math.abs(a[1]-ty)-Math.abs(b[0]-tx)-Math.abs(b[1]-ty));
     if(legal.length)return {room:r,pos:legal[0],dir,cut:'giagaDrop'};
   }
   const world=globalThis.DQ3World?.[t.world],candidate=[t.at[0]+(dir==='right'&&m.type<25?2:dx),t.at[1]+(dir==='up'?-2:dy)];
   const land=world&&[1,2,3,4,5,7].includes(world.get(...candidate))?candidate:t.at;
   return {room:t.world,pos:land,dir,cut:'giagaDrop'};
 }
 function out(room,x,y,dir){
  if(room==='r228'&&x===0&&y===13&&dir==='left')return {...field(202,101),dir:'left'};
  if(room==='r62'&&y===44&&x===13)return field(203,101);
  if(room==='r28'&&x===15&&y===12)return field(27,104);
  if(room==='r30'&&(x===3||x===4)&&y===-1&&dir==='up')return field(56,147);
  if(room==='r31'&&x===11&&y===17)return field(28,159);
  if(room==='r34'&&x===7&&y===8)return field(122,49);
  if(room==='r36'&&x===5&&y===10)return field(151,142);
  if(room==='r46'&&x===9&&y===2&&['up','right'].includes(dir))return field(32,28);
  if(room==='r132'&&y===30&&(x===10||x===14))return field(30,24);
  const town=townEdge(room,x,y);if(town)return town;
  if(room==='r61'&&(x===52&&(y===16||y===17)||y===-1&&x>=6&&x<=17))return field(128,112);
  // FC Rev0A west window: from (0,10), a west step returns to the field
  // one tile west of the original Isis entry (36,138). No other wall is open.
  if(room==='r86'&&x===-1&&y===10&&dir==='left')return {...field(35,138),dir:'left',cut:'giagaDrop'};
  if(room==='r85'&&x===18&&y===55)return {...enter(80,[15,20],'left'),mapEntry:true};
  if(room==='r80'&&x===-1&&y===36)return {...enter(150,[7,9],'left'),mapEntry:true};
  if(room==='r150'&&x===8&&y===15)return field(36,138);
  if(room==='r51'&&y===40&&x>=0&&x<34)return field(122,129);
  if(room==='r38'&&x>=6&&x<=8&&y===13&&dir==='down')return field(244,152);
  if(room==='r39'&&x===10&&y===14)return field(211,44);
  if(room==='r141'&&(x===0&&y===60||x===-1&&y===59))return field(194,25);
  if(room==='r97'&&x===14&&y===31)return {...enter(6,[5,31],'down'),mapEntry:true};
  if(room==='r6'&&x===-1&&(y===13||y===14))return field(215,154);
  if(room==='r23'&&x===39&&y===57)return field(157,147);
  if(room==='r37'&&x===7&&y===19)return field(53,245);
  if(room==='r9'&&x===-1&&(y===8||y===9))return field(159,192);
  if(room==='r1'&&y===48&&(x===16||x===17))return field(52,88);
  if(room==='r60'&&y===40&&(x===14||x===15))return field(165,218);
  if(room==='r151'&&y===10&&(x===8||x===9))return field(163,200);
  if(room==='r146'&&x===6&&y===-1)return field(49,93);
  if(room==='r152'&&x===8&&y===18)return field(190,209);
  if(room==='r59'&&y===48)return field(34,117);
  if(room==='r15'&&x===-1&&y===3)return {room:'surface',pos:[107,214],dir:'left'};
  if(room==='r15'&&y===52&&x>=17&&x<=27)return {...field(110,214),dir:'right'};
  if(room==='r2'&&y===43&&x>=12&&x<=15)return field(18,43);
  if(room==='r24'&&y===42&&(x===25||x===26))return field(223,203);
  if(room==='r14'&&x===-1&&y===12)return field(113,153);
  if(room==='r10'&&x===41&&y>=16&&y<=18)return field(25,97);
  if(room==='r113'&&y===30&&x>=11&&x<=18)return {...enter(10,[3,6],'left'),mapEntry:true};
  if((room==='r43'||room==='r44')&&y>=12&&y<=14){
   if(x===25)return field(38,73);
   if(x===-1)return field(35,73);
  }
  return null;
 }
 function allows(room,x,y,q,dir){
  // Tedon burial chamber: these native tile 0b objects are coffins, not floor.
  if(room==='r133'&&x===4&&[4,7].includes(y))return false;
  // The northern corridor is the priest's solo-trial exit, never a town shortcut.
  if(room==='r15'&&x===-1&&y===3&&!(q?.f60ba&1))return false;
  if(globalThis.DQ3TimeVaults?.locked(room,x,y,q)||globalThis.DQ3RiftRealms?.lockedTimeDoor(room,x,y,q))return false;
  if(globalThis.DQ3RiftRealms?.relayBoundary(room,x,y)||globalThis.DQ3RiftRealms?.watchBoundary(room,x,y))return true;
  const worldTree=globalThis.DQ3WorldTree?.allows(room,x,y,q,dir);if(worldTree!==null&&worldTree!==undefined)return worldTree;
  if(pyramidDrop(room,x,y,dir,q))return true;
  const tower=globalThis.DQ3FirstKandata;
  if(tower?.boundary(room,x,y,dir,q))return true;
  if(nativeTowerFall(room,x,y,dir,q))return true;
  if(globalThis.DQ3SamanaoQuest?.edge(room,x,y,dir,q))return true;
  if(room==='r236'&&y>=7&&y<=8&&(x===-1&&dir==='left'||x===14&&dir==='right'))return true;
  if(!(room==='r1'&&q?.crownKing&&y>=48)&&(globalThis.DQ3Reeve?.boundary(room,x,y,dir)||out(room,x,y,dir)||globalThis.DQ3OpenPerimeter?.edge(room,x,y,dir,q,tile)))return true;
  const stair=townStairs[room+':'+x+','+y]||shrineWarp[room+':'+x+','+y];
  if(dir&&stair?.[0].includes(dir[0]))return true;
  const m=data.rooms[room];if(!m||x<0||y<0||x>=m.w||y>=m.h)return false;
  if(room==='r160'&&(y===14||y===15)&&(x===8||x===9)&&!(q.f60b6&2))return false;
  const t=tile(room,x,y,q);
  if(arpRooms.has(room)&&[7,8].includes(m.properties[t&31]&15))return false;
  if(['r98','r99','r100'].includes(room)&&(m.properties[t&31]&15)===7)return false;
  if(tower?.chamber.has(room)&&(m.properties[t&31]&15)===7)return false;
  // Rev0A Garuna 2F tile 06 is the yellow gridded courtyard (property 00),
  // not a hole. Only the actual pit/sky tiles use the directional drop table.
  if(towerFloors.some(t=>t.rooms.slice(1).includes(room))&&[7,8].includes(m.properties[t&31]&15))return false;
  return (m.properties[t&31]&128)===0;
 }
 function transition(s){
   const {room,x,y,dir}=s;
   if(room==='r15'&&x===-1&&y===3&&!(s.quest?.f60ba&1))return null;
   const vaultLink=globalThis.DQ3TimeVaults?.transition(s);if(vaultLink)return vaultLink;
   const bookLink=books?.transition(s);if(bookLink)return bookLink;
   const sueWellLink=globalThis.DQ3SueWell?.transition(s);if(sueWellLink)return sueWellLink;
   if(medalWellEntrance(s))return {room:medalWellId,pos:medalWellLadder,dir:'down',stair:true};
   if(room===medalWellId&&x===medalWellLadder[0]&&y===medalWellLadder[1])
     return {room:'town',pos:[28,37],dir:'up',stair:true};
   // Portoga's castle gate is drawn as a two-tile opening.
   if(room==='r10'&&y===6&&(x===3||x===4))
     return {...enter(113,[x+11,29],'up'),mapEntry:true};
   const pyramid=pyramidDrop(room,x,y,dir,s.quest);if(pyramid)return pyramid;
   const specialFall=nativeTowerFall(room,x,y,dir,s.quest,s.fallRandom||Math.random);
   if(specialFall)return specialFall;
   const tower=globalThis.DQ3FirstKandata?.boundary(room,x,y,dir,s.quest);
   if(tower)return tower;
   const reeve=globalThis.DQ3Reeve?.transition(s);
   if(reeve)return reeve;
   const claws=globalThis.DQ3GoldenClawRoute;
   const clawStair=s.goldenClawsResearch===true?claws?.transition(s):null;
   if(clawStair)return clawStair;
   if(claws?.sealed(room,x,y))return null;
   if(room==='surface'&&s.complete){
    const settlement=townEntry(s);if(settlement)return settlement;
    if(y===192&&((x===159&&dir!=='left')||(x===160&&dir!=='right')))return enter(9,[0,8],'right');
    if(x===211&&y===44)return enter(39,[10,13],'up');
    if(x===244&&y===152)return enter(38,[7,12],'up');
    if(x===194&&y===25)return enter(141,[0,59],'up');
    if(x===215&&y===154)return enter(6,[0,13],'right');
    if(x===228&&y===168)return enter(55,[53,39],'left');
    if(x===157&&y===147)return enter(23,[38,57],'up');
    if(x===158&&y===146)return enter(53,[33,8],'left');
    if(x===53&&y===245)return enter(37,[7,18],'up');
    if(x===159&&y===223)return enter(45,[7,2],'left');
    if(x===165&&y===218)return enter(60,[14,39],'up');
    if(x===163&&y===200)return enter(151,[8,9],'up');
    if(x===188&&y===215)return enter(27,[10,4],'left');
    if(x===190&&y===209)return enter(152,[9,17],'up');
    if(x===49&&y===93&&(s.quest?.f60b6&2))return enter(146,[6,0],'down');
    if(x===52&&y===88)return enter(1,[16,47],'up');
    if(x===30&&y===60&&!s.aboard)return enter(63,[33,18],'left');
    if(x===34&&y===117)return enter(59,[22,47],'up');
    // The Isis world marker is the dry shore of the oasis, not its water.
    // Crossing onto the shore enters Isis; walking along it after exiting does not.
    const approach=isisApproach[dir];
    if(!s.aboard&&approach&&isisShore(x,y)&&
      !isisShore(x+approach[0],y+approach[1]))return enter(150,[8,14],'up');
    if(y===97&&((x===25&&dir!=='left')||(x===26&&dir!=='right')))return enter(10,[40,17],'left');
    if(x===38&&y===73)return enter(43,[24,13],'left');
    if(x===35&&y===73)return enter(44,[0,13],'right');
    if(x===93&&y===104)return enter(47,[3,8],'left');
    if(x===98&&y===104&&(s.quest?.f60b6&32))return enter(48,[93,10],'left');
    if(x===113&&y===153)return enter(14,[0,12],'right');
    if(x===122&&y===129)return enter(51,[13,39],'up');
    if(x===128&&y===112&&!s.aboard)return enter(61,[51,17],'left');
    if(x===120&&y===146)return enter(52,[45,26],'left');
    if(x===223&&y===203)return enter(24,[25,41],'up');
    if(y===214&&((x===108&&dir!=='left')||(x===109&&dir!=='right')))return (s.quest?.f60ba&1)?enter(15,[0,3],dir):enter(15,[24,48],'up');
    if(x===102&&y===216&&(s.quest?.f60ba&1))return enter(54,[16,2],'left');
    if(x===18&&y===43)return enter(2,[13,42],'up');
    if(x===162&&y===58&&(s.quest?.f60b6&4))return enter(4,[9,22],'up');
   }
   // Both halves of the Isis gates use the same entry cue. These doors
   // join two local maps, so the generic world/settlement cue does not fire.
   if(room==='r150'&&(x===7||x===8)&&y===9)return {...enter(80,[0,36],'right'),mapEntry:true};
   if(room==='r80'&&(x===15||x===16)&&y===20)return {...enter(85,[18,54],'up'),mapEntry:true};
   const side=sideStairs[room+':'+x+','+y];if(side)return {room:side[0],pos:side[1],dir:side[2]||dir,stair:true};
   const edge=out(room,x,y,dir);if(edge){
     if(room==='r1'&&edge.room==='surface'&&s.quest?.crownKing)return null;
     return edge;
   }
   if(room==='r6'&&x===28&&y===6)return globalThis.DQ3SamanaoQuest?.transition(s)||null;
   const warp=shrineWarp[room+':'+x+','+y];
   if(dir&&warp?.[0].includes(dir[0]))return {...enter(warp[1],warp[2],'down',true),cut:'travelDoor',frames:744};
   const verifiedStair=townStairs[room+':'+x+','+y];
   if(verifiedStair)return dir&&verifiedStair[0].includes(dir[0])?enter(verifiedStair[1],verifiedStair[2],verifiedStair[3],true):null;
   if(newTownRooms.has(room))return globalThis.DQ3OpenPerimeter?.transition(s,tile)||null;
   // FC Rev0A entries 204/200 pair the locked Romaria gate with the western shrine gate.
   const shrineGate={'r148:9,8':[39,2,9],'r39:2,9':[148,9,8],
     'r39:18,9':[38,2,6],'r38:2,6':[39,18,9],
     'r33:20,19':[38,12,6],'r38:12,6':[33,20,19],
     'r39:10,2':[33,20,21],'r33:20,21':[39,10,2]}[room+':'+x+','+y];
   if(shrineGate)return {room:'r'+shrineGate[0],pos:shrineGate.slice(1),dir:'down',stair:true,cut:'travelDoor',frames:744};
   const shipStep={'r156:8,32':[157,[13,32],'left'],'r156:5,41':[157,[10,41],'left'],
     'r157:13,32':[156,[8,32],'right'],'r157:10,41':[156,[5,41],'right']}[room+':'+x+','+y];
   if(shipStep)return enter(shipStep[0],shipStep[1],shipStep[2],true);
   if(room==='r97'&&x===14&&y===31)return {...enter(6,[5,31],'down'),mapEntry:true};
   if(room==='r6'&&x===5&&y===31)return {...enter(97,[14,30],'up'),mapEntry:true};
   if(room==='r97'&&x===14&&y===6)return enter(98,[14,11],'right',true);
   if(room==='r97'&&x===25&&y===2)return enter(98,[25,3],'right',true);
   if(room==='r98'&&x===25&&y===3)return enter(97,[25,2],'left',true);
   if(room==='r98'&&x===14&&y===11)return enter(97,[14,6],'left',true);
   if(room==='r55'&&x===53&&y===39)return field(228,168);
   if(room==='r190'&&x===35&&y===25)return enter(191,[16,16],dir,true);
   if(room==='r191'&&x===16&&y===17)return enter(191,[48,3],dir,true);
   if(room==='r53'&&x===33&&y===8)return field(158,146);
   if(room==='r53'&&x===21&&y===33)return enter(187,[7,21],'right',true);
   if(room==='r187'&&x===7&&y===21)return enter(53,[21,33],'left',true);
   if(room==='r54'&&x===16&&y===2)return field(102,216);
   if(room==='r4'&&x===9&&y===22)return field(162,58);
   if(room==='r52'&&x===45&&y===26)return field(120,146);
   if(room==='r27'&&x===10&&y===4)return field(188,215);
   if(room==='r59'&&(x===22||x===23)&&(y===20||y===33))return {room:'r208',pos:[30,31],dir:'up',stair:true,frames:105};
   if(room==='r161'&&(tile(room,x,y,s.quest)&31)===30)
    return {room:'r162',pos:[21,35],dir:'down',stair:true,frames:105};
   const t=teleport[room+':'+x+','+y];if(t)return t;
   const garuna=garunaTransition(room,x,y,dir);if(garuna)return garuna;
   for(const p of data.portals[room]||[]){
     if(room==='r24'&&p.to==='r139'&&!s.quest?.pirateLadder)continue;
     if(p.at[0]!==x||p.at[1]!==y)continue;
     if(p.pos&&data.rooms[p.to]){
      const q=s.quest||globalThis.DQ3Quest.restore(),raw=tile(room,x,y,q);
      const n=(data.rooms[room].properties[raw&31]||0)&15;
      const dest=data.rooms[p.to],landRaw=tile(p.to,...p.pos,q);
      // Native up staircase is normally tile 0F (including palette variants).
      // Indoor staircase tile 0A is also valid when paired with a down staircase;
      // same-kind portal property on a town doorway/warp must not imply stairs.
      const stairUp=n===1&&((raw&31)===15||((raw&31)===10&&(dest.properties[landRaw&31]&15)===10));
      // Verified native portal tiles: Iza­nai entrance hole leads to an
      // up staircase, and the Isis-side shrine entrance has a stair below.
      const entranceStair=room==='r152'&&p.to==='r160'&&x===9&&y===3||
        room==='r147'&&p.to==='r146'&&x===8&&y===4||
        room==='r146'&&p.to==='r147'&&x===5&&y===5;
      const structure=[2,78,24,139,54,188,189,52,178,59,207,208,209,210,211,212,213,43,44,148];
      return {room:p.to,pos:p.pos,dir:shampaneStairs[room+':'+p.to]||landing[room+':'+p.to]||(room==='r45'&&p.to==='r45'?(x===2?'left':'right'):dir),stair:n===10||stairUp||entranceStair||garunaUpper.has(room)||garunaUpper.has(p.to)||additional.has(data.rooms[room].id)||additional.has(data.rooms[p.to].id)||(structure.includes(data.rooms[room].id)&&structure.includes(data.rooms[p.to].id))};
     }
     if(p.world&&p.entry>=0xf0)return field(...p.world);
   }
   return globalThis.DQ3OpenPerimeter?.transition(s,tile)||null;
 }
 // Rev0A selects the room plane from the tile beneath the player.
 // These indoor/dungeon sets use blank on the other high-three-bit classes.
 // Exterior tower/settlement roof tiles have different swatches and do
 // not use this blank-only list.
 const mixedDisplayPlanes=new Set([
   'r29','r95','r52','r54','r161','r46','r163','r164','r47','r48',medalWellId,
   'r69','r78','r160','r162','r167','r178','r189','r191','r53','r57',
   'r88','r89','muRelayChamber','muRelayBasement','r168','r169','r170','r187','r188','r190','muRaCave1','muRaCave2','r200','r202','r204'
 ]);
 // Tower types 25–27 retain sky/drop metatiles on any plane. Other
 // mismatched metatiles become the tower facade: in these verified
 // native atlases indices 32 and 33 are pixel-identical (shipped as 32).
 const towerDisplayPlanes=new Set([
   'r60','r214','r215','r61','r219','r232','r233','r235',
   'r62','r228','r64','r240','r241','r242'
 ]);
 // The Ghost Ship hold uses its ceiling (tile 32) when viewed from
 // the exterior plane, but a blank cell (tile 33) from other planes.
 const roofedDisplayPlanes=new Set(['r157']);
 const usesPlayerDisplayPlane=r=>mixedDisplayPlanes.has(globalThis.DQ3RiftRealms?.watchFloor(r)||r)||globalThis.DQ3RiftRealms?.watchFloor(r)==='r159'||towerDisplayPlanes.has(globalThis.DQ3RiftRealms?.watchFloor(r)||r)||roofedDisplayPlanes.has(r);
 function actorOnDisplayPlane(r,actor,q,source){
   if(hidden?.isRoom(r))return hidden.at(r,actor.cellX??Math.round(actor.x),actor.cellY??Math.round(actor.y));
   if(!usesPlayerDisplayPlane(r)||!Number.isInteger(source?.x)||!Number.isInteger(source?.y))return true;
   const x=actor.cellX??Math.round(actor.x),y=actor.cellY??Math.round(actor.y);
   return ((tile(r,x,y,q)^tile(r,source.x,source.y,q))&0xE0)===0;
 }
 // Cosmetic floor inlay: 8x8 native atlas quadrants preserve the
 // Last Key crest's full geometry. It never modifies the collision map.
 function drawFloorCrest(ctx,atlas,r,camx,camy,q){
   const crest=data.rooms[r]?.floorCrest;if(!crest)return;
   const [ox,oy]=crest.at,n=crest.cell;
   for(let y=0;y<crest.tiles.length;y++)for(let x=0;x<crest.tiles[y].length;x++){
     const wx=ox+x*n,wy=oy+y*n,px=wx-camx,py=wy-camy;
     if(px<=-n||py<=-n||px>=256||py>=240)continue;
     // Do not cover furniture or a future wall/event tile in a cloned room.
     const raw=tile(r,Math.floor(wx/16),Math.floor(wy/16),q);
     if(![3,7,8].includes(raw&31))continue;
     // Match the phase of the surrounding native 16px floor texture.
     ctx.drawImage(atlas,wx%16,crest.tiles[y][x]*16+wy%16,8,8,px,py,n,n);
   }
 }
 function draw(ctx,atlas,r,camx,camy,q,source,explorationAtlas=null){
   if(r===globalThis.DQ3RiftRealms?.atlantisSky||r==='redMemory_atlantisPast'&&data.rooms[r]){globalThis.DQ3RiftRealms.drawAtlantisSky(ctx,atlas,camx,camy,q,r,tile);drawFloorCrest(ctx,atlas,r,camx,camy,q);return;}
   if(r===globalThis.DQ3RiftRealms?.continent){globalThis.DQ3RiftRealms.drawLand(ctx,atlas,camx,camy,q,r,tile);return;}
   if(r===globalThis.DQ3ThirdWorld?.field){globalThis.DQ3ThirdWorld.drawField(ctx,atlas,camx,camy);return;}
   const m=data.rooms[r];const left=Math.floor(camx/16), top=Math.floor(camy/16);
   const inter=globalThis.DQ3Interiors,view=inter?.view(m,r,source?.x,source?.y);
   // Rev0A draws only the player's current display plane in this cave network.
   // The full high-three-bit class includes the facing walls, not just the walkable floor.
   const towerPlane=towerDisplayPlanes.has(globalThis.DQ3RiftRealms?.watchFloor(r)||r),roofedPlane=roofedDisplayPlanes.has(r);
   const plane=(['r45','r159'].includes(r)||usesPlayerDisplayPlane(r))&&Number.isInteger(source?.x)&&Number.isInteger(source?.y)
     ?tile(r,source.x,source.y,q)&0xE0:null;
   for(let y=top;y<=top+15;y++)for(let x=left;x<=left+16;x++){
     // These maps use tile 31 for a chest, not for the out-of-bounds fill.
     if((r==='r69'||r==='r47'||r==='r48')&&(x<0||y<0||x>=m.w||y>=m.h))continue;
     const hiddenVoid=hidden?.isRoom(r)&&!hidden.at(r,x,y);
     if(hiddenVoid&&!hidden.isSky(r))continue;
     const raw=hiddenVoid?0x16:tile(r,x,y,q);
     if((globalThis.DQ3TimeVaults?.isRoom(r)||r.startsWith("ice")||r===books?.id||r===globalThis.DQ3ThirdWorld?.castleHall||r===globalThis.DQ3ThirdWorld?.spiritRoom||globalThis.DQ3ThirdWorld?.castleWingRooms?.includes(r))&&raw===0x16)continue;
     if((r===globalThis.DQ3ThirdTrials?.finalRoom||(globalThis.DQ3RiftRealms?.isRoom(r)&&!globalThis.DQ3RiftRealms?.relayFloor(r)&&!globalThis.DQ3RiftRealms?.watchFloor(r))||globalThis.DQ3TimeVaults?.memoryRoom(r))&&raw===0x17)continue;
     const foreignPlane=plane!==null&&(raw&0xE0)!==plane;
     if(foreignPlane&&!towerPlane&&(!roofedPlane||plane!==0))continue;
     const i=foreignPlane&&(!towerPlane||(m.properties[raw&31]&15)!==7)?32:
       inter?inter.tile(view,raw,x,y):(m.outer&&raw&32?32:raw&31);
     if(i==null)continue;
     ctx.drawImage(atlas,0,i*16,16,16,x*16-camx,y*16-camy,16,16);
     globalThis.DQ3ExplorationLoot?.draw(ctx,r,x,y,q,x*16-camx,y*16-camy,explorationAtlas);
     if(globalThis.DQ3ZomaAbyss?.unlocked(q)&&source?.rotoTitle&&!source?.checkpoint&&globalThis.DQ3ZomaAbyss.atGate({room:r,x,y}))globalThis.DQ3ZomaAbyss.drawHole(ctx,x*16-camx,y*16-camy);
     const rift=globalThis.DQ3RiftRealms;
     rift?.drawTimeDoor(ctx,r,x,y,q,x*16-camx,y*16-camy);
     globalThis.DQ3TimeVaults?.drawDoor(ctx,r,x,y,q,x*16-camx,y*16-camy,!!q?.overworldNight&&!r.startsWith("muSite")&&!r.includes("radatome"));
     if(r===rift?.shrine&&q?.riftWall&&rift.defs.some(d=>d.at[0]===x&&d.at[1]===y&&rift.realmAccessible(q,d)))globalThis.DQ3ThirdWorld?.drawLight(ctx,x*16-camx,y*16-camy);
     const a=globalThis.DQ3ThirdWorld;
     if(a?.canEnter(q)&&source?.rotoTitle&&!source?.checkpoint&&(a.atGate({room:r,x,y})||r===a.village&&x===a.returnAt[0]&&y===a.returnAt[1]))a.drawLight(ctx,x*16-camx,y*16-camy);
     hidden?.drawRiddleGarden?.(ctx,r,x,y,x*16-camx,y*16-camy);
   }
   drawFloorCrest(ctx,atlas,r,camx,camy,q);
 }
 globalThis.DQ3Campaign={data,rooms:data.rooms,transition,allows,draw,tile,actorOnDisplayPlane,usesPlayerDisplayPlane,medalWellEntrance};
})();
