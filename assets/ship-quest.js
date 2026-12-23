(()=>{'use strict';
const PEPPER='くろこしょう',MIN='baharata-minions',BOSS='baharata-kandar';
const PLACES={town:'r14',shopUp:'r125',cave1:'r52',cave2:'r178',port:'r10',portKing:'r113',caveEntry:[45,26],caveStair:[40,58],caveLanding:[22,3],grandfather:[13,26],townGupta:[11,26],pepperGupta:[5,24],pepperCounter:[5,22],portAudience:[9,7],boat:[3,8]};
const portSeaDock=Object.freeze({room:'surface',x:24,y:98,dir:'down'});
function harborExit(x,y,dir,isWater){
 // A sailing exit must continue from a water cell directly through the
 // map edge. Excludes seawalls, castle and the ordinary gate on land.
 const edge=y===40&&x>=0&&x<41&&dir==='down'?[x,39]:
  x===-1&&y>=0&&y<40&&dir==='left'?[0,y]:
  x===41&&y>=0&&y<40&&dir==='right'?[40,y]:
  y===-1&&x>=0&&x<41&&dir==='up'?[x,0]:null;
 return !!edge&&isWater(...edge);
}
function sailFromPort(q){
 if(!q?.shipGranted||q.boat?.room!==PLACES.port)return null;
 return {boat:{...portSeaDock},f60b8:byte(q.f60b8)&~64};
}
const BATTLES={[MIN]:{groups:[['カンダタこぶん',4]],experience:320},[BOSS]:{groups:[['カンダタ',1],['カンダタこぶん',2]],experience:4960}};
const byte=v=>Number.isInteger(v)?v&255:0, bool=(q,k)=>q?.[k]===true;
function restoreBoat(v){
 if(!v||!['surface','r10'].includes(v.room))return null;
 const [w,h]=v.room==='surface'?[256,256]:[41,40];
 if(![v.x,v.y].every(Number.isInteger)||v.x<0||v.x>=w||v.y<0||v.y>=h)return null;
 return {room:v.room,x:v.x,y:v.y,dir:['up','right','down','left'].includes(v.dir)?v.dir:'down'};
}
// The native ownership bit and the extended save field describe the same
// reward. Reconcile old/debug books without awarding an unearned ship.
function restore(q){
 const bits=byte(q?.f60b8),granted=bool(q,'shipGranted')||!!(bits&0x80);
 let boat=granted?restoreBoat(q?.boat):null;
 if(granted&&!boat)boat=(bits&0xc0)===0xc0?{room:'r10',x:3,y:8,dir:'down'}:{...portSeaDock};
 const f60b8=granted?(bits&~0xc0)|0x80|(boat.room==='r10'?0x40:0):bits&~0x40;
 return {baharataStage:Number.isInteger(q?.baharataStage)&&q.baharataStage>=0&&q.baharataStage<=5?q.baharataStage:0,baharataHeard:bool(q,'baharataHeard'),baharataHint:bool(q,'baharataHint'),pepperTaken:bool(q,'pepperTaken'),shipGranted:granted,shipBattle:q?.shipBattle===MIN||q?.shipBattle===BOSS?q.shipBattle:null,boat,f60b8,f60b9:byte(q?.f60b9),f60ba:byte(q?.f60ba)};
}
const reenter=(q,{resumeBattle=false}={})=>{const s=restore(q);if(!resumeBattle)s.shipBattle=null;return s;};
function action(q,e){
 const flags={...q,...restore(q)},items=[...(e.items||[])],n=flags.baharataStage;
 const at=(room,x,y,dir)=>e.room===room&&e.x===x&&e.y===y&&(!dir||e.dir===dir);
 const cave=e.room===PLACES.cave2,town=e.room===PLACES.town;
 const facingTownActor=([x,y])=>town&&[[x,y+1,'up'],[x-1,y,'right'],[x,y-1,'down'],[x+1,y,'left']].some(([a,b,d])=>at(PLACES.town,a,b,d));
 const result=(message,extra={})=>({flags,items,message,...extra});
 function battle(id){if(flags.shipBattle)return null;flags.shipBattle=id;return result(null,{battleId:id});}
 if(e.kind==='battleFinish'&&flags.shipBattle&&flags.shipBattle===e.battleId){
  const id=flags.shipBattle;flags.shipBattle=null;
  if(e.outcome!=='victory')return result(null);
  if(id===MIN&&n===0){flags.baharataStage=1;flags.f60ba|=0x40;return result(null,{cut:'baharata-minions-gone'});}
  if(id===BOSS&&n===3){flags.baharataStage=4;flags.f60ba=(flags.f60ba&~0x40)|0x80;return result([379,380],{answer:'baharataPardon'});}
  return result(null);
 }
 if(e.kind==='talk'){
  if(facingTownActor(PLACES.grandfather)&&n<2)return flags.baharataHeard?result(1555):result([1554,1743],{after:'baharataSendGupta'});
  if(facingTownActor(PLACES.townGupta)&&!flags.baharataHeard&&n<2)return result(847);
  if(at(PLACES.town,5,22,'down')&&n===5)return flags.pepperTaken?result(1558):result(1556,{answer:'baharataPepper'});
  if(at(PLACES.portKing,9,7,'up')){
   if(flags.shipGranted)return result(1553);
   const i=items.indexOf(PEPPER);
   if(n===5&&flags.pepperTaken&&i>=0){
    items.splice(i,1);flags.shipGranted=true;flags.f60b8|=0xc0;flags.boat={room:'r10',x:3,y:8,dir:'down'};return result(1552,{cut:'portoga-ship-granted'});
   }
  }
  if(cave&&n===4&&[12,13].includes(e.x)&&[14,15].includes(e.y)&&e.dir==='up')return result([379,380],{answer:'baharataPardon'});
 }
 if(cave&&n===2){
  if(e.kind==='baharataReunion')return result(374,{cut:'baharata-reunion-dance'});
  if(e.kind==='baharataThanks')return result(375,{cut:'baharata-face-hero'});
  if(e.kind==='baharataGratitude')return result(376,{cut:'baharata-outward'});
 }
 if(e.kind==='baharataSendGupta'&&town&&!flags.baharataHeard){flags.baharataHeard=true;flags.f60b9|=0x04;return result(null,{cut:'baharata-gupta-leaves'});}
 if(e.kind==='step'&&cave&&!flags.shipBattle){
  if(n===0&&[12,13].includes(e.x)&&e.y===13)return result(369,{answer:'baharataBanditOffer'});
  if(n===2&&[12,13].includes(e.x)&&e.y===17){flags.baharataStage=3;return result(377,{cut:'baharata-kandar-arrives'});}
  if(n===1&&e.x===13&&e.y===29&&e.dir==='down')return result(321,{answer:'baharataPrisonButton'});
  if(n===3&&[12,13].includes(e.x)&&e.y===15)return result(378,{after:'baharataStartKandar'});
 }
 if(e.kind==='blocked'&&cave&&n===1&&!flags.baharataHint&&[12,13].includes(e.x)&&e.y===23&&e.dir==='down'){
  flags.baharataHint=true;return result(flags.baharataHeard?373:372);
 }
 if(e.kind==='baharataStartMinions'&&cave&&n===0&&[12,13].includes(e.x)&&e.y===13)return battle(MIN);
 if(e.kind==='baharataKandarDeparted'&&cave&&n===4){flags.baharataStage=5;return result(null,{resetActors:true});}
 if(e.kind==='baharataStartKandar'&&cave&&n===3&&[12,13].includes(e.x)&&e.y===15)return battle(BOSS);
 if(e.kind==='answer'){
  if(e.question==='baharataBanditOffer'&&cave&&n===0&&[12,13].includes(e.x)&&e.y===13)return e.yes?result(371):result(370,{after:'baharataStartMinions'});
  if(e.question==='baharataPrisonButton'&&cave&&n===1&&e.x===13&&e.y===29){if(!e.yes)return result(null);flags.baharataStage=2;flags.f60ba&=~0x40;return result(null,{pose:'first',cut:'baharata-free-captives'});}
  if(e.question==='baharataPardon'&&cave&&n===4&&[12,13].includes(e.x)&&[14,15].includes(e.y)){if(!e.yes)return result(381,{answer:'baharataPardon'});return result(382,{cut:'baharata-kandar-leaves'});}
  if(e.question==='baharataPepper'&&at(PLACES.town,5,22,'down')&&n===5&&!flags.pepperTaken){if(!e.yes)return result(null);if(items.length>=(e.capacity??8))return result(null,{full:true});items.push(PEPPER);flags.pepperTaken=true;flags.f60bf=byte(q?.f60bf)|0x80;return result(1557,{got:PEPPER});}
 }
 return null;
}
function placement(room,q){
 const s=restore(q),stage=s.baharataStage;
 if(room===PLACES.town)return {hide:stage>=4?[[11,26],[13,26]]:s.baharataHeard?[[11,26]]:[],gupta:stage>=4?[5,24]:s.baharataHeard?null:[11,26]};
 if(room===PLACES.cave2)return {hideSlots:[...(stage>=1?[0,1,2,3]:[]),...(stage<2||stage>=5?[4,7,8]:[]),...(stage>=4?[5,6]:[])],placeSlots:{...(stage>=2&&stage<5?{4:[13,13],7:[12,12],8:[13,12]}:{}),...(stage>=2&&stage<4?{5:[12,14],6:[10,14]}:{})}};
 return {};
}
// Rev0A r125 post-rescue actor records (same layout and dialogue at night).
const upstairsCast=[
 {id:'baharata-tania',slot:0,x:2,y:7,dir:'right',sprite:'r14actor4',zone:'chapter',turn:true,wander:true,
  bounds:[1,5,5,7],interval:128},
 {id:'baharata-grandfather',slot:1,x:5,y:6,dir:'up',sprite:'r14actor5',zone:'chapter',turn:false,wander:false}
];
const upstairsResidents=q=>q?.baharataStage===5||!!(q?.f60ba&0x80)?upstairsCast:[];
const api=Object.freeze({PEPPER,MIN,BOSS,PLACES,BATTLES,restore,reenter,action,placement,upstairsResidents,harborExit,sailFromPort});globalThis.DQ3ShipQuest=api;if(typeof module!=='undefined')module.exports=api;
})();
