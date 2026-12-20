/* FC Rev 0A: first Kandata tower loop and Romaria's temporary throne. */
(()=>{'use strict';
const CROWN='きんのかんむり', BATTLE='shampane-kandata';
const restore=q=>{
 // Pardon, an opened crown chest or the handover is durable evidence that
 // this first encounter is over, even in older books missing crownVictory.
 const returned=q?.crownReturned===true||q?.crownKing===true||q?.crownAbdicated===true;
 const opened=returned||q?.crownOpened===true;
 const pardoned=opened||q?.crownTower===128;
 const won=pardoned||q?.crownVictory===true;
 return {
  crownTower:pardoned?128:won?7:[0,1,3,7].includes(q?.crownTower)?q.crownTower:0,
  crownVictory:won,crownOpened:opened,crownReturned:returned,
  crownAbdicated:q?.crownAbdicated===true,crownKing:q?.crownKing===true,
  crownRomariaHeard:won||q?.crownRomariaHeard===true,
  crownKingParty:Array.isArray(q?.crownKingParty)?q.crownKingParty.filter(i=>typeof i==='string').slice(0,4):[]
 };
};
const chamber=new Set(['r63','r232','r233','r235','r236','r238']);
function action(q,e){
 const flags={...q,...restore(q)},items=(e.items||[]).slice(),owner=e.owner||'hero';
 const here=(r,x,y,dir)=>e.room===r&&e.x===x&&e.y===y&&(!dir||e.dir===dir);
 const make=(message,extra={})=>({flags,items,message,...extra});
 const refresh={resetActors:true};
 if(e.kind==='blocked'&&e.room==='r1'&&flags.crownKing&&e.ny===46&&[16,17].includes(e.nx))
  return make(989);
 if(e.kind==='step'){
  if(here('r236',7,4)&&flags.crownTower===0){
   flags.crownTower=1;return make(398,refresh);
  }
  if(here('r236',7,6)&&flags.crownTower===1){
   return make(399,{kandataScene:"signal"});
  }
  if(here('r238',7,8)&&flags.crownTower<7){
   return make(400,{kandataScene:"escape"});
  }
  if(e.room==='r235'&&e.y===13&&e.x>=16&&e.x<=18&&flags.crownTower===7&&!flags.crownVictory)
   return make(403,{battleId:BATTLE});
 }
 if(e.kind==='crownSignalEnd'&&e.room==='r236'&&flags.crownTower===1){
  flags.crownTower=3;return make(null,refresh);
 }
 if(e.kind==='crownEscapeEnd'&&e.room==='r238'&&flags.crownTower<7){
  flags.crownTower=7;
  return make(null,{...refresh,jump:{room:'r236',pos:[7,8],dir:'up',cut:'giagaDrop'}});
 }
 if(e.kind==='battleFinish'&&e.battleId===BATTLE){
  if(e.outcome==='victory'){
   flags.crownVictory=true;return make(404,{answer:'crownForgive'});
  }
  return null;
 }
 if(e.kind==='answer'&&e.question==='crownForgive'){
  if(!e.yes)return make(401,{answer:'crownForgive'});
  return make(402,{after:'crownPardon'});
 }
 if(e.kind==='crownPardon'){
  flags.crownTower=128;return make(null,refresh);
 }
 if(e.kind==='search'&&here('r235',17,15)&&flags.crownTower===128&&!flags.crownOpened){
  const p=e.partyRows?.find(v=>v.items?.length<8);
  if(!p&&items.length>=8)return make(null,{full:true});
  return make(327,{after:'crownOpen',afterExtra:{receiver:p?.id||owner}});
 }
 if(e.kind==='crownOpen'&&here('r235',17,15)&&flags.crownTower===128&&!flags.crownOpened){
  flags.crownOpening=true;
  return make(100,{after:'crownItem',afterExtra:{receiver:e.receiver||owner}});
 }
 if(e.kind==='crownItem'&&here('r235',17,15)&&flags.crownTower===128&&!flags.crownOpened){
  const id=e.receiver||owner;
  const bag=id===owner?items:(e.partyBags?.[id]||[]).slice();
  delete flags.crownOpening;
  if(bag.length>=8)return make(null,{full:true});
  bag.push(CROWN);flags.crownOpened=true;
  return make(101,{substitute:CROWN,got:CROWN,...(id===owner?{}:{bagUpdates:{[id]:bag}})});
 }
 if(e.kind==='talk'){
  if(here('r235',18,13,'down')&&flags.crownTower===7)
   return flags.crownVictory?make(404,{answer:'crownForgive'}):make(403,{battleId:BATTLE});
  if(e.room==='r74'&&(here('r74',18,4,'up')||e.actorId==='r74actor1')&&!flags.crownKing){
   const p=e.partyRows?.find(v=>v.items?.includes(CROWN));
   const at=p?.items.indexOf(CROWN)??items.indexOf(CROWN);
   if(!flags.crownReturned&&at>=0){
    flags.crownReturned=true;
    return make([1675,1676],{answer:'crownAccept',removeBagSlot:{id:p?.id||owner,index:at}});
   }
   if(flags.crownReturned)return make(1720,{nativeRecordOrigin:'romaria',afterRecord:'crownRepeatOffer'});
   if(flags.crownVictory){
    const lines=flags.crownOpened?['＊「かんむりを　みつけたのじゃな。','　　もってきて　くれぬか？']:
     flags.crownTower===128?['＊「カンダタを　たおしたそうじゃな。','　　とうの　たからばこに','　　かんむりが　あるはずじゃ。']:
     ['＊「カンダタを　たおしたそうじゃな。','　　とうに　もどって　カンダタに','　　はなしてみるが　よい。'];
    return make(null,{displayLines:[lines],nativeRecordOrigin:'romaria'});
   }
   return make(1718,{nativeRecordOrigin:'romaria',
    continueJourney:flags.crownRomariaHeard?null:'crownCommission'});
  }
  if(e.room==='r72'&&flags.crownKing&&({
   '4,12':'up','3,11':'right','5,11':'left','4,10':'down'
  }[e.x+','+e.y]===e.dir)){
   return make(1679,{answer:'crownContinue'});
  }
 }
 if(e.kind==='crownCommission'&&!flags.crownVictory&&!flags.crownRomariaHeard){
  flags.crownRomariaHeard=true;return make(1719);
 }
 if(e.kind==='crownRepeatOffer'&&flags.crownReturned&&!flags.crownKing)
  return make(1721,{answer:'crownReaccept'});
 if(e.kind==='answer'&&e.question==='crownAccept'&&flags.crownReturned&&!flags.crownKing)
  return e.yes?make(1678,{after:'crownCrowned'}):make([1677,1676],{answer:'crownAccept'});
 if(e.kind==='answer'&&e.question==='crownReaccept'&&flags.crownReturned&&!flags.crownKing)
  return e.yes?make(1678,{after:'crownCrowned'}):make(1722);
 if(e.kind==='crownCrowned'&&flags.crownReturned&&!flags.crownKing){
  flags.crownKing=true;flags.crownKingParty=(e.party||['hero']).slice();
  return make(null,{...refresh,trial:'solo',jump:{room:'r74',pos:[18,3],dir:'down'}});
 }
 if(e.kind==='answer'&&e.question==='crownContinue'&&flags.crownKing)
  return e.yes?make(1680):make(1681,{answer:'crownAbdicate'});
 if(e.kind==='answer'&&e.question==='crownAbdicate'&&flags.crownKing)
  return e.yes?make(1683,{after:'crownAbdicated'}):make([1682,1680]);
 if(e.kind==='crownAbdicated'&&flags.crownKing){
  const ids=flags.crownKingParty;
  flags.crownKing=false;flags.crownKingParty=[];flags.crownReturned=true;flags.crownAbdicated=true;
  return make(null,{...refresh,trial:'restore',ids,jump:{room:'r74',pos:[18,4],dir:'up'},arrival:'crownAbdicationArrival'});
 }
 if(e.kind==='crownAbdicationArrival'){
  return make(1720,{nativeRecordOrigin:'romaria',afterRecord:'crownRepeatOffer'});
 }
 return null;
}
// The throne is an active conversation phase, independent of winning the
// tower fight or simply carrying the crown. Exact records below are from
// the existing Rev 0A chapter extraction; descriptive fallback text is
// used only where that extraction has no local copy for the resident.
const royalSpeech={
 r1:{
  0:989,1:989,3:['＊「あたらしい　おうさまに','　　けいれい！'],
  5:['＊「おうさま。みかわしのふくは','　　ノアニールで　うっていた','　　そうですよ。'],
  7:['＊「おうさまは　みんなの','　　たいようで　ございます。'],
  11:['＊「わーい！　あたらしい','　　おうさまだ！'],
  14:['＊「まえの　おうさまなら','　　かくとうじょうのほうへ','　　いかれましたよ。'],
  15:['＊「おうさま。アリアハンの','　　ゆうしゃは　まだ　きませんか？']
 },
 r74:{
  0:1670,2:1671,
  3:['＊「おうさまに　おこえを','　　かけていただけるとは','　　しあわせで　ございます。'],
  4:['＊「あたらしい　おうさまに','　　けいれい！']
 },
 r72:{
  0:['＊「かけごとだなんて！','　　みているだけで　ございます。'],
  1:['＊「おうさまだ！　どひゃー！'],
  2:['＊「やや　おうさま！','　　どうして　こんなところへ？'],
  3:['＊「ふがふが……。'],
  4:['＊「まあ　おうさま！','　　ごきげんうるわしゅう。'],
  5:['＊「あたらしい　おうさまに','　　けいれい！'],
  6:['＊「おうさまのような　かたが','　　くるところでは　ございません。'],
  7:['＊「おうさまのような　かたが','　　くるところでは　ございません。']
 },
 r76:{0:['＊「カンダタを　にがしたそうだな。','　　おうさまは　あまいよ。']},
 r77:{0:['＊「なんと　おうさまに　されたか。','　　あいつの　わるいくせは','　　まだ　なおらぬらしいな。']}
};
function residentSpeech(room,n,q,night){
 if(!q||!n)return null;
 if(!q.crownKing){
  // Castle adviser: message 1418 is the first-crown request, not a
  // generic greeting. Leave unrelated residents and the Noaniels quest alone.
  if(room!=='r74'||n.id!=='r74actor2'||n.sleeping)return null;
  const phase=restore(q);
  if(phase.crownReturned)return 1674; // native congratulation; not a request
  if(!phase.crownVictory)return null; // original request via the actor data
  if(phase.crownOpened)return ['＊「おうかんは　おうさまに','　　おわたしくだされ。'];
  if(phase.crownTower===128)return ['＊「おうかんは　とうの','　　たからばこに　あるそうです。'];
  return ['＊「カンダタを　たおしたとか。','　　おうかんのことを　カンダタに','　　おたずねくだされ。'];
 }
 // Don't wake sleeping night residents or replace the church priest.
 if(room==='r1'&&night){
  if(n.slot===6&&n.id==='r1actor6night')return q.f60b7&4?1673:1672;
  if(![0,1,5,7,8,11].includes(n.slot))return null;
  return n.slot===8?royalSpeech.r1[5]:n.slot===11?royalSpeech.r1[7]:royalSpeech.r1[n.slot]??null;
 }
 if(room==='r1'&&n.slot===6)return q.f60b7&4?1673:1672;
 return royalSpeech[room]?.[n.slot]??null;
}
function actors(room,q,base){
 let a=base;
 if(room==='r235'){
  if(q.crownTower!==7)return [];
  const poses=[[16,15],[17,15],[18,15],[17,14]];
  a=a.map((r,i)=>({...r,x:poses[i][0],y:poses[i][1],dir:'down',turn:false,wander:false}));
 }
 if(room==='r236'){
  if(q.crownTower>=3)return [];
  if(q.crownTower===1)a=a.map(r=>r.slot===0?{...r,x:7,y:9,dir:'left'}:r);
 }
 if(room==='r238'&&q.crownTower>=7)return [];
 if(room==='r74'&&q.crownKing)return a.filter(r=>r.slot!==1);
 if(room==='r1'&&q.crownKing)return a.map(r=>r.slot===0||r.slot===1?{...r,x:r.slot===0?16:17,y:46,dir:'up',turn:false,wander:false}:r);
 if(room==='r72'&&q.crownKing)return a.map(r=>r.slot===8?{...r,x:4,y:11,dir:'down',turn:false,wander:false}:r);
 return a;
}
function edits(room,q){
 if(room==='r235'&&q.crownTower===128)return [[17,15,q.crownOpened||q.crownOpening?31:18]];
 return [];
}
const inspect=(room,x,y,q)=>room==='r235'&&x===17&&y===15&&q.crownTower===128&&!q.crownOpened&&!q.crownOpening?'item':null;
// Each path is in whole tiles. A cue is emitted once at the last tile;
 // the jumping sprite drops a few pixels before leaving the picture.
const scenes={
 signal:{room:'r236',after:'crownSignalEnd',tracks:[
  {slot:0,delay:0,path:[[7,9],[7,10],[7,11],[7,12],[7,13]],cue:'stairs'},
  {slot:1,delay:12,path:[[6,8],[6,9],[6,10],[6,11],[6,12],[6,13],[7,13]],cue:'stairs'}
 ]},
 escape:{room:'r238',after:'crownEscapeEnd',tracks:[
  {slot:3,delay:0,path:[[7,4],[7,3],[7,2],[7,1],[7,0]],cue:'giaga-drop'},
  {slot:2,delay:8,path:[[6,5],[6,4],[6,3],[6,2],[6,1],[6,0]],cue:'giaga-drop'},
  {slot:0,delay:14,path:[[5,6],[5,5],[5,4],[5,3],[6,3],[6,2],[6,1],[6,0]],cue:'giaga-drop'},
  {slot:1,delay:24,path:[[8,6],[8,5],[8,4],[8,3],[7,3],[7,2],[7,1],[7,0]],cue:'giaga-drop'}
 ]}
};
const frameStep=9;
function scene(key){
 const spec=scenes[key];
 if(!spec)return null;
 const tracks=spec.tracks.map(t=>({...t,at:t.delay+(t.path.length-1)*frameStep,tail:t.cue==='stairs'?0:8}));
 return {...spec,tracks,end:Math.max(...tracks.map(t=>t.at+t.tail))+8};
}
function sceneActors(scene,age,base){
 return scene.tracks.flatMap(t=>{
  const r=base.find(r=>r.slot===t.slot);
  if(!r||age>=t.at+t.tail)return [];
  const elapsed=Math.max(0,age-t.delay),at=Math.min(t.path.length-2,Math.floor(elapsed/frameStep));
  const a=t.path[at],b=t.path[at+1],f=Math.min(1,(elapsed-at*frameStep)/frameStep);
  const dir=b[0]>a[0]?'right':b[0]<a[0]?'left':b[1]>a[1]?'down':'up';
  return [{...r,x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f+Math.max(0,age-t.at)/8,
   dir:age<t.delay?r.dir:dir,phase:f<.5?1:0,solid:false}];
 });
}
const drop=(pos,dir)=>({room:'r235',pos,dir,cut:'giagaDrop'});
function boundary(room,x,y,dir,q){
 if(room==='r63'&&x===34&&[16,17,18,19].includes(y)&&dir==='right')return {room:'surface',pos:[31,60],dir:'right'};
 if(room==='r232'&&y===-1&&x>=10&&x<=19&&dir==='up')return {room:'surface',pos:[30,58],dir:'up'};
 if((room==='r233'&&x===32&&y===12||room==='r235'&&x===24&&y===12)&&dir==='right')return {room:'surface',pos:[32,60],dir:'right'};
 if(room==='r235'&&y===-1&&x===10&&dir==='up')return {room:'surface',pos:[30,58],dir:'up'};
 if(room==='r236'){
  if(x===15&&[7,8].includes(y)&&dir==='right')return drop([17,11],dir);
  if(x===-2&&[7,8].includes(y)&&dir==='left')return drop([1,14],dir);
  if(y===1&&[6,7].includes(x)&&dir==='up')return drop([8,5],dir);
  if(y===14&&[6,7].includes(x)&&dir==='down')return drop([8,22],dir);
 }
 if(room==='r238'){
  if(y===0&&x>=5&&x<=8&&dir==='up')return drop([17,11],dir);
  if(y===14&&[6,7].includes(x)&&dir==='down')return drop([8,22],dir);
  if(x===1&&y>=6&&y<=9&&dir==='left')return drop([1,14],dir);
  if(x===12&&y>=6&&y<=9&&dir==='right')return drop([17,11],dir);
 }
 return null;
}
const api=Object.freeze({CROWN,BATTLE,restore,action,actors,residentSpeech,edits,inspect,boundary,chamber,scene,sceneActors});
globalThis.DQ3FirstKandata=api;
if(typeof module!=='undefined')module.exports=api;
})();
