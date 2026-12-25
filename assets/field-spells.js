/* Field spell rules. The host owns map and status effects; unknown contexts never debit MP. */
(()=>{'use strict';
const H='hero',M='mage',C='cleric',S='sage';
const core={
 celesheal:['セレスヒール',45,'party','celestialHeal',260,320,{}],
 hoimi:['ホイミ',3,'member','heal',30,39,{[H]:4,[C]:1,[S]:2}],
 rura:['ルーラ',8,'destination','return',0,0,{[H]:8,[M]:14,[S]:14}],
 relemith:['リレミト',8,'none','escape',0,0,{[H]:16,[M]:11,[S]:11}],
 toheros:['トヘロス',4,'none','repel',127,127,{[H]:22}],
 behoim:['ベホイム',7,'member','heal',164,184,{}],
 behoimi:['ベホイミ',5,'member','heal',75,94,{[H]:31,[C]:15,[S]:15}],
 behoma:['ベホマ',7,'member','healAllHP',0,0,{[H]:35,[C]:31,[S]:31}],
 zao:['ザオ',5,'member','reviveOne',0,0,{}],
 zaoral:['ザオラル',10,'member','revivePartial',0,0,{[H]:37,[C]:25,[S]:25}],
 behomazun:['ベホマズン',62,'party','healAllHP',0,0,{[H]:40}],
 kiary:['キアリー',2,'member','poison',0,0,{[C]:12,[S]:12}],
 kiarik:['キアリク',6,'member','paralyzed',0,0,{[C]:16,[S]:16}],
 behomalar:['ベホマラー',18,'party','heal',75,94,{[C]:35,[S]:35}],
 zaorik:['ザオリク',20,'member','reviveFull',0,0,{[C]:39,[S]:39}],
 impas:['インパス',3,'none','chest',0,0,{[M]:19,[S]:19}],
 tramana:['トラマナ',2,'none','hazard',0,0,{[M]:20,[S]:20}],
 ranaruta:['ラナルータ',12,'none','time',0,0,{[M]:26,[S]:26}],
 shanaku:['シャナク',18,'member','curse',0,0,{[M]:31,[S]:31}],
 remuol:['レムオル',15,'none','invisible',25,25,{[M]:34,[S]:34}],
 abacam:['アバカム',0,'none','door',0,0,{[M]:36,[S]:36}],
};
const catalog=Object.freeze(Object.fromEntries(Object.entries(core).map(([id,[name,mp,target,effect,min,max,levels]])=>[id,Object.freeze({id,name,mp,target,effect,min,max,levels:Object.freeze(levels)})])));
const order={
 [H]:'hoimi rura relemith toheros behoimi behoma zaoral behomazun',
 [C]:'hoimi kiary behoimi kiarik zaoral behoma behomalar zaorik',
 [M]:'relemith rura impas tramana ranaruta shanaku remuol abacam',
 [S]:'hoimi kiary behoimi kiarik zaoral behoma behomalar zaorik relemith rura impas tramana ranaruta shanaku remuol abacam'
};
const knownName=(m,x)=>x===m.id||x===m.name;
const usableCore=new Set(['heal','healAllHP','celestialHeal','revivePartial','reviveOne','reviveFull','poison','paralyzed','return','escape']);
function list(member){
 if(!member)return [];
 const job=globalThis.DQ3JobMastery?.spellBase(member.job)||member.job;
 const supplied=Array.isArray(member.spells)?member.spells:null;
 // Native learned list can include carried spells; class ordering controls the normal window.
 const ids=(order[job]||'').split(' ').filter(Boolean);
 if(supplied){for(const id of Object.keys(catalog))if(!ids.includes(id)&&supplied.some(x=>knownName(catalog[id],x)))ids.push(id);}
 const rows=ids.map(id=>catalog[id]).filter(m=>supplied?supplied.some(x=>knownName(m,x)):(m.levels[job]??Infinity)<=Math.max(1,member.level||1));
 const battle=globalThis.DQ3BattleSpells;
 return battle?.heroBookActor?.(member)?battle.sortBook(rows,member):rows;
}
const mpCost=(spell,context={},member)=>{const shared=globalThis.DQ3BattleSpells?.catalog?.[spell?.id];const n=spell?.id==='rura'&&context.freeRura===true?0:shared?.mp??spell?.mp??0;return globalThis.DQ3MedalCombat?.mpCost(member,n)??globalThis.DQ3JobMastery?.discount(member,n)??n;};
const name=m=>m?.name||'';
const dead=m=>m?.hp<=0||m?.condition==='dead';
const NO='しかし　なにも　おこらなかった！';
function whyUnavailable(member){
 if(dead(member))return [name(member)+'は　しんでいるので','じゅもんを　となえられない。'];
 if(member?.condition==='paralyzed')return [name(member)+'は　からだが　しびれて','じゅもんを　となえられない'];
 if(member?.condition==='confused')return [name(member)+'は　こんらんしていて','じゅもんを　となえられない。'];
 if(!list(member).length)return [name(member)+'は　いどうちゅうの','じゅもんを　おぼえていない。'];
 return null;
}
function roll(rng){const r=Number(rng());return Number.isFinite(r)?Math.max(0,Math.min(1-Number.EPSILON,r)):0;}
function cast(input={}){
 const {casterId,spellId,targetId,context={},rng=Math.random}=input;
 const party=Array.isArray(input.party)?input.party.map(m=>({...m})):[];
 const u=party.find(m=>m.id===casterId);
 const f=(reason,lines,extra={})=>({ok:false,party,reason,lines,...extra});
 if(!u)return f('missing-caster',[]);
 const block=whyUnavailable(u);if(block)return f('caster',block);
 const spell=list(u).find(m=>knownName(m,spellId));if(!spell)return f('not-learned',[]);
 const {id,effect,target}=spell,shared=globalThis.DQ3BattleSpells?.catalog?.[id],min=shared?.min??spell.min,max=shared?.max??spell.max;
 const mp=mpCost(spell,context,u);
 const v=target==='member'?party.find(m=>m.id===targetId):null;
 if(target==='member'&&!v)return f('target-required',[]);
 if((Number(u.mp)||0)<mp)return f('mp',['MPが　たりない！']);
 const phrase=name(u)+'は　'+spell.name+'を　となえた！';
 let transition=null,stepEffect=null;
 if(effect==='return'){
  if(context.returnBlockedText)return f('return-blocked',[context.returnBlockedText]);
  const destinations=Array.isArray(context.returnDestinations)?context.returnDestinations:[];
  if(!destinations.length||typeof context.canReturn!=='boolean')return f('unverified-destination',[phrase,NO]);
  const d=destinations.find(a=>a.id===targetId);
  if(!d)return f('destination-required',[],{choices:destinations.slice()});
  if(context.canReturn)transition={type:'return',to:d};
  else {u.mp-=mp;return {ok:true,party,reason:'blocked',lines:[phrase,NO],cost:mp,spell:id};}
 }else if(effect==='escape'){
  if(!context.escapeDestination){
   if(context.canEscape===false){u.mp-=mp;return {ok:true,party,reason:'blocked',lines:[phrase,context.escapeBlockedText||NO],cost:mp,spell:id};}
   return f('unverified-destination',[phrase,NO]);
  }
  transition={type:'escape',to:context.escapeDestination};
 }else if(!usableCore.has(effect)){
  if(context.effects?.[effect]!==true)return f('host-unsupported',['この呪文の効果は　調整中です。']);
  stepEffect={type:effect,memberId:v?.id,steps:min||undefined};
 }
 u.mp-=mp;
 let lines=[phrase],affected=[];
 if(effect==='heal'||effect==='healAllHP'||effect==='celestialHeal'){
  const living=(v?[v]:party).filter(m=>!dead(m));
  for(const a of living){
   const rolled=effect==='healAllHP'?a.maxHp:min+Math.floor(roll(rng)*(max-min+1));
   const raw=effect!=='healAllHP'?(globalThis.DQ3BattleSpells?.wisdomPower?.(rolled,u.int??u.stats?.int??u.native07c??0)??rolled):rolled;
   const amount=effect==='healAllHP'?raw:globalThis.DQ3JobMastery?.boosted(u,'healing',raw)??raw;
   a.hp=Math.max(a.hp,Math.min(a.maxHp,a.hp+amount));affected.push(a.id);
   if(effect==='celestialHeal'&&['poison','poisoned','paralyzed','sleep','asleep','confused','silenced','blind','blinded','venom','toxic'].includes(a.condition))a.condition='normal';
  }
  if(!living.length)lines.push(NO);
  else {lines.push((v?name(v):name(party[0])+'たち')+'の　キズが　かいふくした！');if(effect==='celestialHeal')lines.push('わるい　じょうたいも　なおった！');}
 }else if(effect==='poison'||effect==='paralyzed'){
  if(v.condition===effect&&!dead(v)){
   v.condition='normal';affected.push(v.id);lines.push(name(v)+(effect==='poison'?'の　からだの　どくが　きえた！':'の　からだのしびれが　きえた'));
  }else lines.push(NO);
 }else if(effect==='curse'){
  const slot=globalThis.DQ3Church?.curseSlot(v)??-1,remove=globalThis.DQ3FieldInventory?.removeBagSlot;
  if(slot<0||!remove)lines.push(NO);
  else{
   const item=v.items[slot];Object.assign(v,remove(v,slot));
   if(v.condition==='curse')v.condition=null;
   affected.push(v.id);
   lines.push(name(v)+'の　'+item+'の','のろいが　とけた！');
  }
 }else if(effect.startsWith('revive')){
  if(!dead(v)||(effect!=='reviveFull'&&roll(rng)>=0.5))lines.push(NO);
  else {v.condition='normal';v.hp=effect==='reviveFull'?v.maxHp:effect==='reviveOne'?1:Math.max(1,Math.floor(v.maxHp/2));affected.push(v.id);lines.push(name(v)+'は　いきかえった！');}
 }
 return {ok:true,party,lines,affected,spell:id,cost:mp,transition,stepEffect};
}
const nativeWindows=Object.freeze({casters:{x:80,y:32,w:80,rowY:48},spells:{x:160,y:16,w:64,rowY:32},target:{x:32,y:48,w:64,rowY:64},destination:{x:64,y:128,w:80,rowY:144},current:{x:32,y:48,w:176,rowY:64}});
const api=Object.freeze({catalog,list,cast,mpCost,whyUnavailable,nativeWindows});
globalThis.DQ3FieldSpells=api;
if(typeof module!=='undefined')module.exports=api;
})();
