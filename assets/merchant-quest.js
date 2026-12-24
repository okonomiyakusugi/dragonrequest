/* FC Japanese Rev 0A merchant settlement; standalone, not a map/NPC engine. */
(()=>{'use strict';
const YELLOW='イエローオーブ',PURPLE='パープルオーブ',marker=Object.freeze([237,75]),yellowTile=Object.freeze([4,2]);
const orbNames=Object.freeze(['シルバーオーブ','レッドオーブ','イエローオーブ','パープルオーブ','ブルーオーブ','グリーンオーブ']);
function collect(flags,item){
 const i=typeof item==='number'?item-0x77:orbNames.indexOf(item);
 if(!Number.isInteger(i)||i<0||i>=6)return false;
 flags.f60ce|=1<<i;
 if(i===3)flags.f60cd|=8;
 // Native $9D46 counts unique acquisition bits, not current inventory.
 let acq=flags.f60ce&63, count=0;while(acq){count++;acq&=acq-1;}
 if(count>=3)flags.f60cd|=128;
 return true;
}
const nextTo=(x,y,dir,tx,ty)=>({up:x===tx&&y===ty+1,right:x===tx-1&&y===ty,down:x===tx&&y===ty-1,left:x===tx+1&&y===ty})[dir]===true;
const phases=Object.freeze([
 Object.freeze({room:'r114',x:18,y:6,dir:'left',seen:0}),
 Object.freeze({room:'r115',x:20,y:9,dir:'left',seen:4}),
 Object.freeze({room:'r116',x:31,y:13,dir:'left',seen:16}),
 Object.freeze({room:'r117',x:42,y:15,dir:'left',seen:64})]);
const validSex=v=>v==='male'||v==='female';
function merchantIdentity(q){
 const m=q?.merchant;
 if(!m||typeof m!=='object')return null;
 const former=q?.merchantRecord;
 // Older adventure books kept the full departed roster entry but omitted sex
 // from the lightweight quest identity. Only trust a matching character.
 const sex=validSex(m.sex)?m.sex:former?.id===m.id&&validSex(former?.sex)?former.sex:null;
 return {id:m.id,name:String(m.name||''),...(sex?{sex}:{})};
}
function restore(q){return {f60cd:(q?.f60cd||0)&255,f60b7:(q?.f60b7||0)&255,f60a7:(q?.f60a7||0)&255,f60a8:(q?.f60a8||0)&255,f60ce:(q?.f60ce||0)&255,yellowTaken:q?.yellowTaken===true||!!(q?.f60a8&128),merchant:merchantIdentity(q)};}
// Only the founder of the settlement inherits the player's merchant art.
// Night rosters are compact and do not reuse the daytime identity slots.
function residentSprite(q,room,n){
 if(!(q?.f60cd&1)||!n)return null;
 const founder=room==='r114'&&n.id==='r114actor1'&&n.x===6&&n.y===15||
   room==='r115'&&n.id==='r115actor1'||
   room==='r116'&&n.id==='r116actor2'||
   room==='r118'&&n.id==='r118actor0night'||
   room==='r117'&&(n.id==='r117actor12'||(q.f60cd===255&&!(q.f60b7&128)&&
     /^r117native-final-(day|night)-1$/.test(n.id)&&n.x===2&&n.y===23));
 if(!founder)return null;
 // A legacy save without a reliable sex still shows a merchant (FC's male
 // default), rather than guessing from a name or the room-local actor art.
 return 'party:merchant:'+(merchantIdentity(q)?.sex??'male');
}
function landing(q){const n=restore(q).f60cd;return phases[(n&63)===63?3:(n&15)===15?2:(n&3)===3?1:0];}
function qualifies(a){
 return a&&a.active!==false&&(a.classId===5||a.jobId===5||a.job===5||a.job==='しょうにん'||a.job==='商人'||a.job==='merchant');
}
function candidate(party){
 return (party||[]).map((m,i)=>({m,i,slot:Number.isInteger(m?.slot)?m.slot:i})).filter(({m,i})=>m?.id!=='hero'&&qualifies(m))
  .sort((a,b)=>a.slot-b.slot||a.i-b.i)[0]||null;
}
function action(q,e){
 const flags={...q,...restore(q)};
 const out=(message,extra={})=>({flags,message,...extra});
 const at=(room,x,y)=>e.room===room&&e.x===x&&e.y===y;
 // Native legal approach via the upper doorway: (7,14) down; the
 // reverse adjacent pose also resolves to the elderly NPC in controlled tests.
 const elder=e.room==='r114'&&(e.actor==='merchant-elder'||e.x===7&&((e.y===14&&e.dir==='down')||(e.y===16&&e.dir==='up')));
 if(e.kind==='enter'){
  const dest=landing(flags);if(e.room!==dest.room)return null;
  if(dest.seen===64&&!(flags.f60cd&64))flags.f60b7|=128;
  flags.f60cd|=dest.seen;return out(null,{destination:dest});
 }
 if(e.kind==='talk'&&e.room==='r114'&&flags.f60cd&1&&nextTo(e.x,e.y,e.dir,6,15))return out([1491],{merchantName:flags.merchant?.name||''});
 if(e.kind==='talk'&&e.room==='r117'&&flags.f60cd===255&&!(flags.f60b7&128)&&(nextTo(e.x,e.y,e.dir,2,23)||e.x===4&&e.y===23&&e.dir==='left'))
  return out(flags.yellowTaken?[1507]:[1505,1506],{merchantName:flags.merchant?.name||''});
 if(e.kind==='talk'&&elder&&(flags.f60cd&1))return out([787]);
 if(e.kind==='talk'&&elder&&!(flags.f60cd&1)){
  const c=candidate(e.party);if(!c)return out([1484,1485]);
  return out([1484,1486],{choice:'merchantOffer',candidate:c.m.id,substitute:c.m.name});
 }
 if(e.kind==='merchantOffer'&&elder&&!(flags.f60cd&1)){
  if(!e.yes)return out([1487]);const c=candidate(e.party);
  if(!c||c.m.id!==e.candidate)return out([1485]);
  return out([1488],{choice:'merchantRelease',candidate:c.m.id,substitute:c.m.name});
 }
 if(e.kind==='merchantRelease'&&elder&&!(flags.f60cd&1)){
  if(!e.yes)return out([1487]);const c=candidate(e.party);
  if(!c||c.m.id!==e.candidate)return out([1485]);
  const belongings=(Array.isArray(c.m.items)?c.m.items:[]).map(i=>typeof i==='number'?i&127:typeof i==='object'&&i?{...i,equipped:false}:i);
  flags.f60cd|=1;flags.f60b7|=128;flags.merchant={id:c.m.id,name:String(c.m.name||''),sex:c.m.sex==='female'?'female':'male'};
  return out([1489,1490],{substitute:c.m.name,releaseMerchant:c.m.id,resident:{room:'r114',x:6,y:15,dir:'down',job:'merchant',sex:flags.merchant.sex},party:e.party.filter((_,i)=>i!==c.i),deposit:{site:'aliahan',items:belongings}});
 }
 if(e.kind==='shipBoard'&&(flags.f60cd&1)){flags.f60cd|=2;return out(null);}
 if(e.kind==='acquire'&&collect(flags,e.item))return out(null);
 if(e.kind==='exitToWorld'){flags.f60b7&=127;return out(null);}
 // Actual Boss Troll victory (script bank5 $BE8F–BEC5), not entering town or taking the staff.
 if(e.kind==='bossTrollVictory'||e.kind==='nativeFlagWrite'&&e.mask===0x20){
  flags.f60cd|=32;
  return out(null);
 }
 if(e.kind==='search'&&at('r117',...yellowTile)&&flags.f60cd===255&&!(flags.f60b7&128)&&!flags.yellowTaken){
  const items=Array.isArray(e.items)?e.items.slice():[];
  if(items.length>=8){
   if(e.reserveAward!==YELLOW)return out(null,{full:true,overflowItem:YELLOW,allowImportantOverflow:true});
   flags.yellowTaken=true;flags.f60a8|=128;flags.f60a7|=128;collect(flags,0x79);
   return out(327,{items,got:YELLOW,itemId:0x79,reserveAwarded:YELLOW});
  }
  return out([327,101],{substitute:YELLOW,after:'awardYellowOrb'});
 }
 if(e.kind==='awardYellowOrb'&&at('r117',...yellowTile)&&flags.f60cd===255&&!(flags.f60b7&128)&&!flags.yellowTaken){
  const items=Array.isArray(e.items)?e.items.slice():[];
  if(items.length>=8){
   if(e.reserveAward!==YELLOW)return out(null,{full:true,overflowItem:YELLOW,allowImportantOverflow:true});
   flags.yellowTaken=true;flags.f60a8|=128;flags.f60a7|=128;collect(flags,0x79);
   return out(null,{items,got:YELLOW,itemId:0x79,reserveAwarded:YELLOW});
  }
  flags.yellowTaken=true;flags.f60a8|=128;flags.f60a7|=128;collect(flags,0x79);items.push(YELLOW);return out(null,{items,got:YELLOW,itemId:0x79});
 }
 return null;
}
const api=Object.freeze({YELLOW,PURPLE,marker,yellowTile,phases,restore,landing,action,residentSprite});
globalThis.DQ3MerchantQuest=api;if(typeof module!=='undefined')module.exports=api;
})();
