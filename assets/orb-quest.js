/* Native Red Orb events. Intentionally not loaded by v0.7; integrate with field actor choreography next. */
(()=>{'use strict';
const RED='レッドオーブ',BLUE='ブルーオーブ';
const v={'up':[0,-1],'right':[1,0],'down':[0,1],'left':[-1,0]};
const pirate=Object.freeze({area:'r24',world:[223,203],arrival:[25,41],rock:[26,11],ladder:[26,11],store:'r139',arrivalStore:[5,2],storeFacing:'left',chest:[1,5],item:0x78});
const validRock=r=>r&&Number.isInteger(r.x)&&r.x>=0&&r.x<33&&Number.isInteger(r.y)&&r.y>=0&&r.y<42;
const restore=q=>({pirateRock:validRock(q?.pirateRock)?{x:q.pirateRock.x,y:q.pirateRock.y}:{x:26,y:11},pirateLadder:q?.pirateLadder===true,f6097:(q?.f6097||0)&255,f60ce:(q?.f60ce||0)&255,blueTemple:q?.blueTemple===true,blueDoor:q?.blueDoor===true,
 f609b:(q?.f609b||0)&255,f60ba:(q?.f60ba||0)&255,
 trialParty:Array.isArray(q?.trialParty)?q.trialParty.filter(v=>typeof v==='string').slice(0,4):null});
function action(q,e){
 const flags={...q,...restore(q)},items=Array.isArray(e.items)?e.items.slice():[];
 const at=(room,x,y)=>e.room===room&&e.x===x&&e.y===y;
 const out=(message,extra={})=>({flags,items,message,...extra});
 if(e.kind==='push'&&e.room==='r24'&&v[e.dir]){
   const [dx,dy]=v[e.dir],x=e.x+dx,y=e.y+dy;
   if(flags.pirateRock.x!==x||flags.pirateRock.y!==y)return null;
   const nx=x+dx,ny=y+dy;
   if(!validRock({x:nx,y:ny})||!e.canPushTo?.(nx,ny))return out(null,{blocked:true});
   flags.pirateRock={x:nx,y:ny};
   return out(null,{motion:{actor:'pirate-rock',from:[x,y],to:[nx,ny],player:[x,y],frames:16}});
 }
 const quickRank=e.quickKey?globalThis.DQ3FieldKeys?.itemRank(e.item)??-1:-1;
 if(e.kind==='use'&&(['さいごのかぎ','まほうのかぎ'].includes(e.item)||quickRank>=1)&&(items.includes(e.item)||e.spellDoor)&&at('r15',14,26)&&e.dir==='up'&&!flags.blueTemple){
  if(e.item!=='さいごのかぎ'&&quickRank!==2)return out(256);
  return out(339,{substitute:e.item,after:'blueTemple'});
 }
 if(e.kind==='blueTemple'&&at('r15',14,26)){flags.blueTemple=true;return out(null,{terrain:true});}
 if(e.kind==='talk'&&at('r15',14,12)&&e.dir==='up'&&!(flags.f60ba&1))return out(1569,{answer:'blueTrial'});
 if(e.kind==='talk'&&at('r15',14,3)&&e.dir==='right'&&(flags.f60ba&1))return out(1574);
 if(e.kind==='answer'&&e.question==='blueTrial'&&at('r15',14,12)&&!(flags.f60ba&1)){
  if(!e.yes)return out(1570);
  return out(1571,{after:'blueLeaveParty'});
 }
 if(e.kind==='blueLeaveParty'&&at('r15',14,12)&&!(flags.f60ba&1)){
  flags.f60ba|=1;flags.trialParty=Array.isArray(e.party)?e.party.slice():['hero'];
  return out(null,{trial:'solo',cut:'bluePriest'});
 }
 if(e.kind==='step'&&at('r15',14,3)&&(flags.f60ba&3)===3)return out(1580,{after:'blueReunion'});
 if(e.kind==='blueReunion'&&at('r15',14,3)&&(flags.f60ba&3)===3){
  const ids=flags.trialParty;flags.trialParty=null;flags.f60ba&=~3;return out(null,{trial:'restore',ids});
 }
 if(e.kind==='use'&&(['とうぞくのカギ','まほうのかぎ','さいごのかぎ'].includes(e.item)||quickRank>=0)&&(items.includes(e.item)||e.spellDoor)&&e.room==='r54'&&!flags.blueDoor&&[14,15].includes(e.x)&&(e.y===21&&e.dir==='down'||e.y===24&&e.dir==='up'))return out(339,{substitute:e.item,after:'blueDoor'});
 if(e.kind==='blueDoor'&&e.room==='r54'){flags.blueDoor=true;return out(null,{terrain:true});}
 if(e.kind==='search'&&at('r189',29,14)&&!(flags.f609b&64)){
  if(items.length>=8){
   if(e.reserveAward!==BLUE)return out(null,{full:true,overflowItem:BLUE,allowImportantOverflow:true});
   flags.f609b|=64;flags.f60ce|=16;return out([327,100],{got:BLUE,reserveAwarded:BLUE});
  }
  return out([327,100,101],{substitute:BLUE,after:'awardBlueOrb'});
 }
 if(e.kind==='awardBlueOrb'&&at('r189',29,14)&&!(flags.f609b&64)&&items.length<8){
  flags.f609b|=64;flags.f60ce|=16;items.push(BLUE);return out(null,{got:BLUE});
 }
 if(e.kind==='search'&&at('r24',26,11)&&!flags.pirateLadder&&(flags.pirateRock.x!==26||flags.pirateRock.y!==11)){
  return out([327,271],{after:'revealPirateLadder'});
 }
 if(e.kind==='revealPirateLadder'&&at('r24',26,11)&&!flags.pirateLadder&&(flags.pirateRock.x!==26||flags.pirateRock.y!==11)){
  flags.pirateLadder=true;return out(null,{terrain:true});
 }
 if(e.kind==='search'&&at('r139',1,5)&&!(flags.f6097&16)){
  if(items.length>=8){
   if(e.reserveAward!==RED)return out(null,{full:true,overflowItem:RED,allowImportantOverflow:true});
   flags.f6097|=16;flags.f60ce|=2;return out([327,100],{got:RED,reserveAwarded:RED});
  }
  return out([327,100,101],{substitute:RED,after:'awardRedOrb'});
 }
 if(e.kind==='awardRedOrb'&&at('r139',1,5)&&!(flags.f6097&16)&&items.length<8){
  flags.f6097|=16;flags.f60ce|=2;items.push(RED);return out(null,{got:RED});
 }
 return null;
}
function edits(room,flags){
 if(room==='r189'&&(flags.f609b&64))return [[29,14,0x5f]];
 if(room==='r15'&&flags.blueTemple)return [[14,25,8]];
 if(room==='r54'&&flags.blueDoor)return [[14,22,51],[15,22,51],[14,23,51],[15,23,51]];
 if(room==='r24'&&flags.pirateLadder)return [[26,11,9]];
 if(room==='r139'&&(flags.f6097&16))return [[1,5,0x1f]];
 return [];
}
// The archived B3 map contains the real wall masks (metatile 8).
// A warning is heard on entering either lane immediately below a mask;
// same-column movement between the two lanes is not a second encounter.
// Exact Rev0A trigger rows and wording were not recovered, so keep this
// as a source-map-based, authored recreation, with no persistent quest flag.
function navelWarning(room,x,y,from,raw){
 if(room!=='r189'||typeof raw!=='function'||(raw(x,y)&31)!==19)return null;
 const maskAt=(a,b)=>[b-1,b-2].find(my=>raw(a,my)===72);
 const my=maskAt(x,y);if(my===undefined)return null;
 if(from?.[0]===x&&maskAt(from[0],from[1])===my)return null;
 if(x===20&&my===13)return ['ひとの　ことばにも','みみを　かたむけるのだ。'];
 return (x+my)%2?['ひきかえせ！']:['まだ　ひきかえせるぞ！'];
}
const api=Object.freeze({pirate,RED,BLUE,restore,action,edits,navelWarning});globalThis.DQ3OrbQuest=api;
if(typeof module!=='undefined')module.exports=api;
})();
