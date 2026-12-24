/* FC Japanese Rev0A lower-world route contract; no ROM or emulator runtime dependency. */
(()=>{
'use strict';
const LIGHT='ひかりのたま', THIEF='とうぞくのカギ';
const names=Object.freeze({35:'竜の女王の城',145:'ラダトーム西の港',7:'ラダトーム',8:'ゾーマの城',40:'北西のほこら',26:'マイラ',16:'メルキド',17:'リムルダール',18:'ドムドーラ'});
const L='lower', S='surface';
const queen=Object.freeze({room:'r35',field:[103,49],arrival:[14,42],npc:[14,25],talk:[14,24],dir:'down',approaches:[[14,24,'down'],[13,25,'right'],[15,25,'left'],[14,26,'up']],item:0x72,flag:0x40,eggSprite:7});
const giaga=Object.freeze({field:[62,169],sealed:'r198',opened:'r166',arrival:[31,31],pit:[20,14],port:'r145',portArrival:[6,3],anchor:[45,48],flag:0x80});
const port=Object.freeze({room:'r145',door:[7,5],key:0x58,boat:[10,19],offshore:[45,48],reentry:[26,12],shipExit:[27,15]});
const room=(id)=>typeof id==='number'?'r'+id:id;
const land=(layer,id,x,y,dir,extra={})=>({layer,room:room(id),pos:[x,y],dir,...extra});
const field=(layer,x,y,dir,extra={})=>land(layer,layer,x,y,dir,extra);
const fboat=(r,x,y,dir)=>({room:r,x,y,dir});
const byte=n=>(Number.isInteger(n)?n:0)&255;
const same=(x,y,a)=>x===a[0]&&y===a[1];
const cloneBoat=b=>b&&b.room&&(Number.isInteger(b.x)&&Number.isInteger(b.y))?fboat(b.room,b.x,b.y,b.dir||'right'):null;
function restore(q={}){
 return {f60ca:byte(q.f60ca),f60cb:byte(q.f60cb),f60b6:byte(q.f60b6),
  portDoor:q.portDoor===true,zomaStair:q.zomaStair===true,lowerVisited:q.lowerVisited===true,
  lowerBoat:cloneBoat(q.lowerBoat),lightAwarded:q.lightAwarded===true||Boolean(byte(q.f60ca)&queen.flag)};
}
// Only lower-world landmarks. These coordinates can overlap unrelated surface terrain.
const lowerEntries={
 '24,13':[40,5,16,'up'], '62,52':[7,0,14,'right'],
 '67,58':[8,25,47,'up'], '92,111':[16,16,0,'down'],
 '121,81':[17,46,17,'left'], '44,98':[18,0,11,'right'],
 '99,122':[41,9,17,'left'], '125,118':[42,15,8,'left'],
 '47,21':[56,5,2,'left'], '48,66':[57,3,21,'up'],
 '123,53':[58,15,2,'down'], '123,19':[26,23,29,'up'], '100,10':[64,18,44,'up']
};
const worldAliases={'63,52':'62,52','93,111':'92,111','122,81':'121,81','45,98':'44,98','68,58':'67,58'};
// Bounds and internal portal landings must be applied only after a step; do not
// invoke transition again merely because a save or a stair lands on an endpoint.
const localStairs={
 'r16:27,15':[154,9,16,'left'],'r154:9,16':[16,27,15,'right'],
 'r16:9,18':[127,10,8,'right'],'r127:10,8':[16,9,18,'left'],
 'r17:40,7':[128,9,4,'right'],'r17:25,24':[128,9,4,'right'],'r128:9,4':[17,25,24,'left'],
 'r17:20,29':[128,6,10,'right'],'r128:6,10':[17,20,29,'left'],
 'r17:25,10':[129,4,4,'right'],'r129:4,4':[17,25,10,'left'],
 'r17:29,10':[129,9,4,'right'],'r129:9,4':[17,29,10,'left'],
 'r7:24,2':[101,9,2,'right'],'r7:24,4':[101,9,4,'right'],'r7:6,6':[101,9,2,'right'],
 'r101:9,2':[7,24,2,'left'],'r101:9,4':[7,24,4,'left'],
 'r7:20,9':[102,6,1,'right'],'r102:6,1':[7,20,9,'left'],
 'r7:48,26':[103,5,3,'right'],'r103:5,3':[7,48,26,'left'],
 'r7:46,5':[105,10,29,'up'],'r105:14,7':[107,13,22,'right'],
 'r107:13,22':[105,14,7,'left'], 'r105:18,15':[106,5,3,'right'], 'r106:5,3':[105,18,15,'left'],
 'r105:1,8':[108,9,1,'right'], 'r108:9,1':[105,1,8,'left'], 'r40:10,0':[144,5,3,'right'], 'r144:5,3':[40,10,0,'left'],
 'r26:17,27':[142,12,4,'right'],'r142:12,4':[26,17,27,'left'],
 'r56:21,21':[195,21,25,'left'],'r195:21,25':[56,21,21,'right'],
 'r195:2,3':[197,11,23,'left'],'r197:11,23':[195,2,3,'right'],
 'r57:9,3':[167,5,2,'left'],'r57:22,15':[167,17,14,'left'],
 'r57:37,34':[167,33,37,'left'],'r167:5,2':[57,9,3,'right'],
 'r167:17,14':[57,22,15,'right'],'r167:33,37':[57,37,34,'right'],
 'r8:25,5':[200,15,8,'left'],'r200:15,8':[8,25,5,'right'],
 'r8:11,10':[200,9,24,'left'],'r200:9,24':[8,11,10,'right'],
 'r8:38,10':[200,23,24,'left'],'r200:23,24':[8,38,10,'right'],
 'r8:10,37':[200,6,43,'left'],'r200:6,43':[8,10,37,'right'],
 'r8:39,37':[200,23,43,'left'],'r200:23,43':[8,39,37,'right'],
 'r200:14,9':[201,11,42,'left'],'r201:11,42':[200,14,9,'right'],
 'r200:15,18':[200,14,19,'left'],'r200:14,19':[200,15,18,'right'],
 'r201:12,3':[202,29,17,'left'],'r202:29,17':[201,12,3,'right'],
 'r201:14,42':[202,29,29,'left'],'r202:29,29':[201,14,42,'right'],
 'r202:31,10':[203,22,53,'left'],'r203:22,53':[202,31,10,'right'],
 'r203:35,46':[204,12,31,'left'],'r204:12,31':[203,35,46,'right'],
 'r64:7,4':[240,7,2,'right'],'r240:7,2':[64,7,4,'left'],
 'r64:7,41':[240,6,39,'right'],'r240:6,39':[64,7,41,'left'],
 'r240:33,6':[241,29,2,'right'],'r241:29,2':[240,33,6,'left'],
 'r241:33,6':[242,29,2,'right'],'r242:29,2':[241,33,6,'left'],
 'r242:7,2':[239,7,2,'right'],'r239:7,2':[242,7,2,'left'],
 'r240:29,16':[241,29,16,'right'],'r241:29,16':[240,29,16,'left'],
 'r241:29,39':[242,28,39,'right'],'r242:28,39':[241,29,39,'left']
};
const reciprocalShrines={'r41:9,17':[99,122],'r42:15,8':[125,118],'r56:5,2':[47,21],'r57:3,21':[48,66],'r58:15,2':[123,53]};
const towerRooms=new Set(['r64','r240','r241','r242','r239']);
const towerFalls={r240:{up:[64,19,3],right:[64,35,20],down:[64,19,45],left:[64,1,20]},r241:{up:[64,15,2]},r242:{down:[241,21,17]}};
const dirs=['up','right','down','left'];
function towerRaw(r,x,y,getTile){
 const supplied=getTile?.(r,x,y);if(Number.isInteger(supplied))return supplied;
 const m=globalThis.DQ3_CHAPTER_DATA?.rooms?.[r];
 if(!m)return null;
 if(y<0||x<0||x>=m.w||y>=m.h)return m.outside;
 const n=Number.parseInt(m.tileIDs?.[y]?.slice(x*2,x*2+2),16);return Number.isInteger(n)?n:null;
}
function direction(s,requested,getTile){
 if(!towerRooms.has(s?.room))return requested;
 const v=towerRaw(s.room,s.x,s.y,getTile), i=dirs.indexOf(requested);
 if(i<0||v==null)return requested;const n=v&31;
 return n===28?dirs[(i+3)&3]:n===29?dirs[(i+1)&3]:requested;
}
const dims={r166:[34,34],r198:[34,34],r35:[29,43],r145:[27,27]};
const lowerRoom=r=>r===L||/^r(?:7|8|16|17|18|26|40|41|42|56|57|58|64|10[1-8]|14[245]|167|19[5-7]|20[0-4]|23[9]|24[0-2])$/.test(r);
const layerOf=s=>s.layer||(lowerRoom(s.room)?L:S);
function transition(s,getTile){
 if(!s||s.flying)return null;
 const {room:r,x,y,dir}=s,layer=layerOf(s),q=restore(s.quest||s.flags||{});
 if(r===S){
  if(same(x,y,queen.field))return land(S,35,...queen.arrival,'up');
  if(same(x,y,giaga.field))return land(S,(q.f60cb&giaga.flag)?giaga.opened:giaga.sealed,...giaga.arrival,'up',{silentMapEntry:true});
  return null;
 }
 if(r===L){
  if(same(x,y,port.offshore)&&s.aboard){
   const boat=fboat('r145',...port.reentry,'left');
   return land(L,145,...port.reentry,'left',{aboard:true,boat});
  }
  const k=x+','+y,a=worldAliases[k];
  const f=lowerEntries[k]||(a?lowerEntries[a]:null);
  if(f)return land(L,...f);
  return null;
 }
 if(r==='r166'&&(q.f60cb&giaga.flag)){
  const pit=towerRaw(r,x,y,getTile);
  if(pit==null?same(x,y,giaga.pit):(pit&31)===0x1e)
   return land(L,145,...giaga.portArrival,'down',{aboard:false,boat:fboat('r145',...port.boat,'up'),cut:'giagaDrop'});
 }
 if(r==='r145'&&s.aboard&&same(x,y,port.shipExit)&&dir==='right'){
  return field(L,...port.offshore,'right',{aboard:true,boat:fboat(L,...port.offshore,'right')});
 }
 if(r==='r35'&&y===43&&x>=13&&x<=15)return field(S,...queen.field,'down');
 if((r==='r166'||r==='r198')&&y===31&&x===31)return field(S,...giaga.field,'down');
 if(layer!==L)return null;
 const k=r+':'+x+','+y;
 if(reciprocalShrines[k])return field(L,...reciprocalShrines[k],r==='r42'?'down':dir);
 if(r==='r26'&&x===23&&y===32)return field(L,123,19,'down');
 if(r==='r40'&&y===17&&x===5)return field(L,24,13,'down');
 if(r==='r7'&&x===-1&&(y===14||y===15))return field(L,62,52,'left');
 if(r==='r105'&&y===30&&(x===10||x===11))return land(L,7,46,5,'down');
 if(r==='r8'&&y===48&&x===25)return field(L,67,58,'down');
 if(r==='r64'){
  const m=globalThis.DQ3_CHAPTER_DATA?.rooms?.r64;
  if(x<0||y<0||x>=(m?.w??36)||y>=(m?.h??46))return field(L,100,10,'down');
 }
 if(towerFalls[r]?.[dir]){const t=towerRaw(r,x,y,getTile);
  if(t!=null&&[8,9].includes(t&31))return land(L,...towerFalls[r][dir],dir,{cut:'rubiss-fall',stair:true,frames:96});
 }
 if(k==='r8:25,5'&&!q.zomaStair)return null;
 const t=localStairs[k];return t?land(L,...t,{stair:k!=='r7:46,5'}):null;
}
function waterAt(r,x,y,getTile,flags){
 if(r===L)return getTile?.(r,x,y,flags)===0&&(x!==83||y!==58||!(byte(flags?.f60b6)&128));
 return r==='r145'&&getTile?.(r,x,y,flags)===0x1c;
}
function boatStep(s,next,getTile){
 const a=layerOf(s),r=s.room;if(a!==L||(r!==L&&r!=='r145'))return null;
 const f=restore(s.quest||s.flags||{}),b=f.lowerBoat||(r==='r145'?fboat(r,...port.boat,'up'):null);
 const dir=next.dir||s.dir||'right', {x,y}=next;
 const wet=waterAt(r,x,y,getTile,f);
 const boarding=!s.aboard&&b?.room===r&&b.x===x&&b.y===y;
 const aboard=boarding||(!!s.aboard&&wet);
 const boat=aboard?fboat(r,x,y,dir):(s.aboard?fboat(r,s.x,s.y,s.dir||dir):b);
 return {aboard,boat,boarded:boarding,disembarked:!!s.aboard&&!aboard};
}
function canEnter(s,getTile){
 const x=s.x,y=s.y,r=s.room,q=restore(s.quest||s.flags||{});
 if(transition(s,getTile))return true;
 if(r===L){
  if(x<0||y<0||x>=158||y>=138)return false;
  if(x===83&&y===58&&(q.f60b6&128))return !s.aboard;
  if(q.lowerBoat?.room===r&&q.lowerBoat.x===x&&q.lowerBoat.y===y)return true;
  const t=getTile?.(r,x,y,q);
  if(t==null)return false;
  if(t===0)return !!s.aboard;
  if(t===27)return false;
  return ![6,16,22,23,24,25,27,28,29].includes(t);
 }
 if(r==='r145'){
  if(x<0||y<0||x>=27||y>=27)return false;
  if(same(x,y,port.door))return q.portDoor;
  if(same(x,y,port.boat)&&!q.lowerBoat)return true;
  if(q.lowerBoat?.room===r&&q.lowerBoat.x===x&&q.lowerBoat.y===y)return true;
  const t=getTile?.(r,x,y,q);
  if(t===0x1c)return !!s.aboard;
 }
 const b=dims[r];if(b&&(x<0||y<0||x>=b[0]||y>=b[1]))return false;
 return null; // host ordinary room terrain policy
}
function action(q,e){
 const f={...q,...restore(q)},items=Array.isArray(e?.items)?e.items.slice():[];
 const result=(message,extra={})=>({flags:f,items,message,...extra});
 if(!e)return null;
 const at=(r,x,y,d)=>e.room===r&&e.x===x&&e.y===y&&(d==null||e.dir===d);
 const queenAt=()=>queen.approaches.some(a=>at(queen.room,...a));
 const cap=Number.isInteger(e.capacity)?e.capacity:8;
 if(e.kind==='talk'&&queenAt()&&!(f.f60ca&queen.flag))return result(1606,{after:'awardLightOrb'});
 if(e.kind==='awardLightOrb'&&queenAt()&&!(f.f60ca&queen.flag)){
  if(!f.lightAwarded&&items.length>=cap){
   if(e.reserveAward!==LIGHT)return result(1703,{overflowItem:LIGHT,allowImportantOverflow:true});
   f.lightAwarded=true;
   return result([1607,1608],{after:'queenEgg',reserveAwarded:LIGHT});
  }
  if(!f.lightAwarded){items.push(LIGHT);f.lightAwarded=true;}
  return result([1607,1608],{after:'queenEgg'});
 }
 if(e.kind==='queenEgg'&&queenAt()&&f.lightAwarded&&!(f.f60ca&queen.flag)){
  f.f60ca|=queen.flag;return result(null,{got:LIGHT,actorChange:'queenEgg'});
 }
 if(e.kind==='search'&&at('r8',25,5)&&!f.zomaStair)return result([327,271],{after:'revealZomaStair'});
 if(e.kind==='revealZomaStair'&&at('r8',25,5)&&!f.zomaStair){f.zomaStair=true;return result(null,{terrain:true});}
 if(e.kind==='use'&&([THIEF,'とうぞくのかぎ','まほうのかぎ','さいごのかぎ'].includes(e.item)||e.quickKey&&(globalThis.DQ3FieldKeys?.itemRank(e.item)??-1)>=0)&&items.includes(e.item)&&
     (at('r145',7,4,'down')||at('r145',7,6,'up'))&&!f.portDoor)return result(339,{substitute:e.item,after:'openLowerPortDoor'});
 if(e.kind==='openLowerPortDoor'&&e.room==='r145'&&!f.portDoor){f.portDoor=true;return result(null,{terrain:true});}
 if(e.kind==='lowerArrive'&&e.room==='r145'&&!f.lowerVisited){
  f.lowerVisited=true;f.lowerBoat=fboat('r145',...port.boat,'up');return result(null,{boat:f.lowerBoat});
 }
 return null;
}
function edits(r,q){
 if(r==='r145'&&q?.portDoor)return [[7,5,0x1d]];
 if(r==='r8'&&q?.zomaStair)return [[25,5,0x0e]];
 return [];
}
function actorEdits(r,q){
 if(r!==queen.room||!(byte(q?.f60ca)&queen.flag))return null;
 return {remove:['queen'],add:[{id:'queen-egg',x:14,y:25,sprite:queen.eggSprite,solid:true}]};
}
const api=Object.freeze({queen,giaga,port,names,lowerEntries,localStairs,layerOf,LIGHT,THIEF,restore,direction,transition,waterAt,boatStep,canEnter,action,edits,actorEdits});
globalThis.DQ3LowerRoute=api;
if(typeof module!=='undefined')module.exports=api;
})();
