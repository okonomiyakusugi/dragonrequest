/* FC Japanese Rev0A: Tedon, Shrine Prison, Necrogond. No ROM runtime. */
(()=>{'use strict';
const LAMP='やみのランプ',GREEN='グリーンオーブ',SILVER='シルバーオーブ',SWORD='ガイアのつるぎ';
const B=Object.freeze({lamp:0x53,green:0x7c,silver:0x77,sword:0x11});
const byte=x=>Number.isInteger(x)?x&255:0;
const bool=(q,k)=>q?.[k]===true;
const restore=q=>({f6097:byte(q?.f6097),f60a7:byte(q?.f60a7),f60b6:byte(q?.f60b6),f60ce:byte(q?.f60ce),f60cd:byte(q?.f60cd),
 overworldNight:bool(q,'overworldNight')});
const has=(item,name,id)=>item===name||item===id;
const night=(q,e)=>typeof e?.night==='boolean'?e.night:bool(q,'overworldNight');
const orbit=(flags,id)=>{
 const carried=1<<(id-0x77);flags.f60ce|=carried;
 let n=flags.f60ce&63,count=0;while(n){n&=n-1;count++;}
 if(count>=3)flags.f60cd|=128;
};
function action(q,e){
 const flags={...q,...restore(q)},items=Array.isArray(e.items)?e.items.slice():[];
 const result=(message,extras={})=>({flags,items,message,...extras});
 const here=(room,x,y,dir)=>e.room===room&&e.x===x&&e.y===y&&(!dir||e.dir===dir);
 const own=e.owner||'hero';
 const spare=items.length<8?own:(Array.isArray(e.partyRows)?e.partyRows.slice().sort((a,b)=>(a.slot??0)-(b.slot??0)).map(v=>v.id):Object.keys(e.partyBags||{})).find(id=>id!==own&&Array.isArray(e.partyBags?.[id])&&e.partyBags[id].length<8);
 const phase=(message,name,after)=>!spare?result(null,{full:true}):result(message,{substitute:name,after});
 const add=(name,id)=>{
  if(!spare)return result(null,{full:true});
  if(spare===own){items.push(name);return result(null,{got:name,itemId:id});}
  return result(null,{got:name,itemId:id,bagUpdates:{[spare]:[...e.partyBags[spare],name]}});
 };
 const shrine=[[6,6,'up'],[5,5,'right'],[7,5,'left'],[6,4,'down']].some(([x,y,dir])=>here('r32',x,y,dir));
 const prisonerSide=[[16,3,'up'],[15,2,'right'],[17,2,'left']].some(([x,y,dir])=>here('r21',x,y,dir));
 const prisoner=prisonerSide&&night(flags,e);
 if(e.kind==='talk'){
  if(shrine)return flags.f60ce&1?result(1601):phase([1600,1601,1602],SILVER,'awardSilverOrb');
  if(prisoner)return flags.f60ce&32?result(1745):phase(1568,GREEN,'awardGreenOrb');
  if(prisonerSide&&!night(flags,e))return result([866,1567]);
  if(here('r29',3,16,'up'))return result(951);
  if(here('r29',9,4,'up')||e.room==='r29'&&e.actor==='r29actor0')return result(950);
  if(here('r33',13,11,'up')||e.room==='r33'&&e.actor==='r33actor1')return result(952);
 }
 if(e.kind==='awardSilverOrb'&&shrine&&!(flags.f60ce&1)){
  if(!spare)return result(null,{full:true});orbit(flags,B.silver);return add(SILVER,B.silver);
 }
 if(e.kind==='awardGreenOrb'&&prisoner&&!(flags.f60ce&32)){
  if(!spare)return result(null,{full:true});orbit(flags,B.green);return add(GREEN,B.green);
 }
 const lampChest=here('r134',4,7)&&!(flags.f6097&64);
 const swordTile=here('r29',14,16)&&!(flags.f60a7&64);
 if(e.kind==='search'){
  if(lampChest)return phase([327,100,101],LAMP,'awardDarkLamp');
  if(swordTile)return phase([327,101],SWORD,'awardGaiaSword');
 }
 if(e.kind==='awardDarkLamp'&&lampChest){
  if(!spare)return result(null,{full:true});flags.f6097|=64;return add(LAMP,B.lamp);
 }
 if(e.kind==='awardGaiaSword'&&swordTile){
  if(!spare)return result(null,{full:true});flags.f60a7|=64;return add(SWORD,B.sword);
 }
 const lampOwn=items.some(i=>has(i,LAMP,B.lamp)),swordSlot=items.findIndex(i=>has(i,SWORD,B.sword));
 const volcano=here('surface',74,144)&&!e.aboard&&!(flags.f60b6&8);
 if(e.kind==='use'&&lampOwn&&has(e.item,LAMP,B.lamp)){
  return e.room==='surface'?result(342,{substitute:LAMP,after:'darkLampNight'}):result([342,64],{substitute:LAMP});
 }
 if(e.kind==='darkLampNight'&&e.room==='surface'&&lampOwn){
  flags.overworldNight=true;return result(null,{night:true,terrain:true});
 }
 if(e.kind==='use'&&swordSlot>=0&&has(e.item,SWORD,B.sword)){
  return volcano?result(316,{substitute:SWORD,after:'gaiaEruption'}):result([339,64],{substitute:SWORD});
 }
 if(e.kind==='gaiaEruption'&&volcano&&swordSlot>=0)return result(null,{eruption:true,after:'gaiaCommit'});
 if(e.kind==='gaiaCommit'&&volcano&&swordSlot>=0){
  flags.f60b6|=8;items.splice(swordSlot,1);
  return result(null,{terrain:true});
 }
 return null;
}
function edits(room,q){
 return room==='r134'&&(q?.f6097&64)?[[4,7,31]]:[];
}
function worldTile(x,y,raw,q){
 return q?.f60b6&8&&raw===0&&x>=70&&x<=72&&y>=145&&y<=148?1:raw;
}
const W=[[9,16],[10,16],[11,16],[8,17],[9,17],[7,18],[8,18],[3,19],[4,19],[2,20],[3,20],[2,21]];
const E=[[34,14],[34,15],[33,16],[34,16],[34,17],[35,17],[34,18],[35,18],[33,19],[34,19],[32,20],[33,20],[31,21],[32,21],[34,29],[34,30],[35,30],[35,31]];
const pits=new Map([...W.map(x=>[x.join(),[25,34]]),...E.map(x=>[x.join(),[53,9]])]);
const landing=(room,x,y,dir,extras={})=>({room,pos:[x,y],dir,...extras});
function edge(room,x,y){
  if(room==='r21'&&x>=15&&x<=19&&y===40)return landing('surface',42,189,'down');
  if(room==='r29'&&x===11&&y===2)return landing('surface',78,71,'down');
  if(room==='r32'&&(x===4||x===8)&&y===18)return landing('surface',57,171,'down');
  if(room==='r33'&&x===11&&y===24)return landing('surface',88,75,'down');
  if(room==='r49'&&x===63&&y===3)return landing('surface',52,176,'down');
  if(room==='r50'&&x===29&&y===8)return landing('surface',52,180,'down');
  return null;
}
function transition(s){
 const {room,x,y,dir}=s;
 if(room==='surface'&&s.complete!==false){
  if(x===42&&y===189)return landing('r21',17,39,'up');
  if(x===78&&y===71)return landing('r29',11,2,'left');
  if(x===57&&y===171)return landing('r32',6,16,'up');
  if(x===88&&y===75)return landing('r33',11,23,'up');
  if(x===52&&y===180)return landing('r50',29,8,'left');
  if(x===52&&y===176)return landing('r49',63,3,'left');
 }
 const exit=edge(room,x,y);if(exit)return exit;
 const jump=room==='r170'?pits.get(x+','+y):null;
 if(jump)return landing('r169',...jump,dir,{stair:true,fall:true,frames:105});
 return null;
}
function actors(room,q,rows){
 if(room!=='r21')return Array.isArray(rows)?rows:[];
 if(!Array.isArray(rows))return night(q)?rows?.night||[]:rows?.day||[];
 return night(q)?rows.filter(r=>r.phase!=='day'):rows.filter(r=>r.phase==='day'||(r.phase!=='night'&&r.slot===0));
}
const api=Object.freeze({LAMP,GREEN,SILVER,SWORD,ids:B,restore,action,edits,worldTile,transition,edge,actors,night});
globalThis.DQ3GreenSilver=api;if(typeof module!=='undefined')module.exports=api;
})();
