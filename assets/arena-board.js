/* Standalone arena logic and verified early-roster layout metadata. No cartridge data or private logs. */
(()=>{'use strict';
const factory={"seal-observed":(module,exports,require)=>{
'use strict';
const {resistance}=require('./manusa-observed.cjs');
const SEAL=32;
const byte=n=>{if(!Number.isInteger(n)||n<0||n>255)throw RangeError('Expected native byte');return n;};
const nativeClass=q20=>(byte(q20)>>>4)&3;
function pickAllowed(mp,status,hasUnsealedParty){
 return byte(mp)>=4&&!(byte(status)&SEAL)&&hasUnsealedParty===true;
}
function effect(status,q20,draw){
 byte(status);
 if(status&SEAL)return {text:null,status,drewResistance:false};
 const cls=nativeClass(q20),r=resistance(cls,cls===1||cls===2?draw():undefined);
 return {text:r.applied?65:18,status:r.applied?status|SEAL:status,drewResistance:r.drew};
}
module.exports=Object.freeze({SEAL,nativeClass,pickAllowed,effect});

},
"seal-match-private":(module,exports,require)=>{
'use strict';
const {create}=require('./sampled-match-private.cjs');
const {nativeFixture}=require('./first-formations-private.cjs');
const {rawFixture}=require('./early-roster-observed.cjs');
const {profile,pickAccepted}=require('./action-slots-observed.cjs');
const {propose}=require('./action-dispatch-private.cjs');
const {selectSlot}=require('./target-observed.cjs');
const {selectMera,resolve:otherSpell}=require('./mera-match-private.cjs');
const S=require('./seal-observed.cjs');
const fixture=Object.freeze([6,15,30,24,28,30,80,Object.freeze([2,130,35,2,2,2,35,2])]);
const casterProfile=profile(fixture[7]);
const q20=Object.freeze({0:0x30,3:0x70,4:0x40,5:0x30,7:0});
const spell='マホトーン';
function chooseSeal(draw,{mp,status,hasUnsealedParty}){
 const selected=pickAccepted(casterProfile,()=>draw('action-slot'),p=>p.action===2||p.action===35&&S.pickAllowed(mp,status,hasUnsealedParty));
 if(!selected)return {kind:'unverified'};
 return selected.action===35?{kind:'seal',selected}:{kind:'ordinary',monsterPath:true,selected};
}
function supported(entries){
 return Array.isArray(entries)&&entries.length>=2&&entries.length<=4&&
  entries.filter(u=>u?.species===14).length===1&&entries.filter(u=>u?.species===7).length<=1&&
  entries.every(u=>u?.species===14||Object.hasOwn(q20,u?.species));
}
function resolve(accepted,q,draw){
 if(accepted.kind!=='seal'){
  if(accepted.kind==='mera')q={...q,units:q.units.map(u=>u.species===14?{...u,q18:0}:u)};
  return otherSpell(accepted,q,draw);
 }
 const {actor,mask}=q.turn,units=q.units,caster=units[actor];
 if(caster.species!==14||!S.pickAllowed(caster.mp,caster.status,true))return null;
 const target=selectSlot(mask,draw('seal-target',q));
 if(target===null||!Object.hasOwn(q20,units[target].species))return null;
 const targetUnit=units[target];
 const e=S.effect(targetUnit.status,q20[targetUnit.species],()=>draw('seal-resistance',{...q,target}));
 const status=units.map(u=>({mp:u.mp,q21:u.q21,status:u.status,blind:u.blind}));
 status[target].status=e.status;
 const frames=[{id:2,actor,target,spell,canPause:true,...(e.text==null?{}:{effectFollows:true})}];
 if(e.text!=null)frames.push({id:e.text,actor,target,spell,canPause:true});
 return {verified:true,hpAfter:units.map(u=>u.hp),frames,status};
}
// Normal arena admission has an unsealed active party member in the copied
// original party scratch. The option is explicit for modeled abnormal states.
function prepare(entries,heroLevel,byte,{hasUnsealedParty=true}={}){
 if(!supported(entries)||typeof hasUnsealedParty!=='boolean')return null;
 const row=id=>id===14?fixture:id===7?rawFixture(id):nativeFixture(id);
 return create({
  entries,byte,other:resolve,
  lookup(id){const [level,agi,attack,defense,maxHP,mp,q21]=row(id);return {level,agi,attack,defense,maxHP,mp,q21};},
  action(q,draw){
   const u=q.units[q.turn.actor],r=row(u.species),sample=k=>draw(k,q);
   const data={species:u.species,speciesLevel:r[0],heroLevel,mp:u.mp,status:u.status,hasUnsealedParty};
   if(u.species===14)return chooseSeal(sample,data);
   if(u.species===7)return selectMera(sample,data);
   return propose(r[7],()=>sample('action-slot'),data);
  }
 });
}
module.exports=Object.freeze({fixture,supported,prepare,resolve,chooseSeal,q20});

},
"target-observed":(module,exports,require)=>{
'use strict';
// Bank 4 $8847–$8892: positive availability mask, each pass over an
// occupied bit uses carry from LSR; the last candidate is unconditional.
// Keep this private pending action/effect/round integration. Slot identity
// is not species identity: duplicated monsters remain distinct.
function selectSlot(available,draw){
 if(!Number.isInteger(available)||available<0||available>255||
    !Number.isInteger(draw)||draw<0||draw>255)throw new TypeError('native byte required');
 const slots=Array.from({length:8},(_,i)=>i).filter(i=>available&(1<<i));
 if(slots.length===0)return null;
 const step=Math.floor(255/slots.length)+1;
 let bound=0;
 for(let i=0;i<slots.length-1;i++){bound+=step;if(draw<=bound)return slots[i];}
 return slots.at(-1);
}
function opponentMask(formation,actor){
 return formation.slice(0,8).reduce((mask,u,i)=>i!==actor&&u?.hp>0?mask|(1<<i):mask,0);
}
function initiative(agi,draw){
 if(!Number.isInteger(agi)||agi<0||agi>255||!Number.isInteger(draw)||draw<0||draw>255)throw new TypeError('native byte required');
 const q=agi>>2;
 return q+(((agi-q)*draw)>>8);
}
function initiativeOrder(scores){
 return scores.map((value,slot)=>({value,slot})).sort((a,b)=>b.value-a.value||b.slot-a.slot).map(x=>x.slot);
}
module.exports=Object.freeze({selectSlot,opponentMask,initiative,initiativeOrder});

},
"result-observed":(module,exports,require)=>{
'use strict';
// Phase-only original arena result gate. No HP mutation or invented turns.
// The caller supplies the real ordered actions and invokes at end of a round.
function classify(formation,rounds){
 if(!Array.isArray(formation)||formation.length<2||formation.length>4||
    formation.some(it=>!it||!Number.isInteger(it.hp)||it.hp<0)||!Number.isInteger(rounds)||rounds<0||rounds>10){
   throw TypeError('Invalid arena formation or original round count');
 }
 const standing=formation.flatMap((it,i)=>it.hp>0?[i]:[]);
 if(standing.length===1)return {kind:'winner',slot:standing[0]};
 if(rounds===10&&standing.length>1)return {kind:'draw',slot:null};
 if(standing.length===0)return {kind:'unverified',reason:'no one standing'};
 return {kind:'continue'};
}
module.exports={classify};

},
"rounds-observed":(module,exports,require)=>{
'use strict';
// Private event adapter, not a battle implementation. Kept separate from
// action resolution so unsupported native effects cannot fabricate a winner.
const {opponentMask,initiative,initiativeOrder}=require('./target-observed.cjs');
const {classify}=require('./result-observed.cjs');
const nativeByte=n=>Number.isInteger(n)&&n>=0&&n<=255;
const nativeWord=n=>Number.isInteger(n)&&n>=0&&n<=65535;
function create(formation){
 if(!Array.isArray(formation)||formation.length<2||formation.length>4||
    formation.some(u=>!u||!Number.isInteger(u.species)||u.species<0||u.species>138||!nativeWord(u.hp)||u.hp===0||!nativeByte(u.agi)))throw TypeError('expected a valid native starting formation');
 let units=formation.map(u=>({species:u.species,hp:u.hp,agi:u.agi}));
 let phase='between',round=0,remaining=[],pending=null,outcome=null,token=0;
 const view=()=>({phase,round,units:units.map(u=>({...u})),outcome:outcome&&{...outcome}});
 function finishRound(){
  outcome=classify(units,round);
  phase=outcome.kind==='continue'?'between':outcome.kind==='unverified'?'blocked':'end';
 }
 function recover(hpAfter){
  if(phase!=='between'||round<1||!Array.isArray(hpAfter)||hpAfter.length!==units.length||
     hpAfter.some((hp,i)=>!nativeWord(hp)||hp<units[i].hp||(!units[i].hp&&hp!==0)))return false;
  units=units.map((u,i)=>({...u,hp:hpAfter[i]}));return true;
 }
 function begin(initiativeBytes){
  if(phase!=='between'||!Array.isArray(initiativeBytes)||initiativeBytes.length!==units.length||!initiativeBytes.every(nativeByte))return false;
  remaining=initiativeOrder(units.map((u,i)=>initiative(u.agi,initiativeBytes[i])));
  ++round;phase='acting';return remaining.slice();
 }
 function next(){
  if(phase!=='acting')return false;
  if(pending)return {...pending};
  while(remaining.length){
   const actor=remaining.shift();
   if(!units[actor].hp)continue;
   const mask=opponentMask(units,actor);
   if(!mask){finishRound();return false;}
   pending={token:++token,round,actor,mask};return {...pending};
  }
  finishRound();return false;
 }
 // hpAfter is produced once by a separate native effect model. The proof
 // flag is a strict interface contract, not verification of a guessed effect.
 function accept(id,hpAfter,verified){
  if(phase!=='acting'||!pending||pending.token!==id)return false;
  if(verified!==true||!Array.isArray(hpAfter)||hpAfter.length!==units.length||
     hpAfter.some((hp,i)=>!nativeWord(hp)||units[i].hp===0&&hp!==0)){
   pending=null;remaining=[];phase='blocked';outcome={kind:'unverified',reason:'untested or invalid effect'};return false;
  }
  units=units.map((u,i)=>({...u,hp:hpAfter[i]}));pending=null;
  return true;
 }
 // The original descriptor can reserve a second adjacent execution for
 // the actor. The caller must validate that actor mode before adding it.
 function repeat(actor){
  if(phase!=='acting'||pending||!Number.isInteger(actor)||!units[actor]?.hp||!opponentMask(units,actor))return false;
  remaining.unshift(actor);return true;
 }
 return Object.freeze({begin,next,accept,repeat,recover,view});
}
module.exports={create};

},
"physical-observed":(module,exports,require)=>{
'use strict';
const {physicalDamage,criticalDamage}=globalThis.DQ3_NATIVE_RULES;
const byte=(n)=>{if(!Number.isInteger(n)||n<0||n>255)throw new RangeError('Expected a raw byte');return n;};
const hp10=(n)=>{if(!Number.isInteger(n)||n<0||n>1023)throw new RangeError('Expected ten-bit HP');return n;};
// Rev0A bank 4: BB7D..BBA9, one unsigned multiply-high followed by subtraction.
function spawnHP(maxHP,raw){
  return hp10(maxHP)-(((((maxHP>>>2)+1)&255)*byte(raw))>>>8);
}
// BB03..BB37: each draw is unsigned. A whole block is redrawn if it overflows.
function ordinaryDamageByte32(draws){
  if(draws.length!==32)throw new RangeError('One block is 32 RNG samples');
  let sum=-112;
  for(const raw of draws)sum+=byte(raw)&15;
  return sum<0||sum>255?null:sum;
}
// 8C19..8C37: once native precheck lets these through and no target dodge flag.
// The bypass and normally-sighted attacker both skip drawing blindRoll.
function blindMiss(blind,bypassRoll,blindRoll){
  return byte(bypassRoll)>=4&&!!blind&&byte(blindRoll)<160;
}
// This computes the HP and text actions only. Visual removal follows #13.
function applyHit(hp,damage){
  hp10(hp);hp10(damage);
  if(!hp)throw new RangeError('Target must be alive');
  if(!damage)return {hp,damage,defeated:false}; // zero-specific message not modeled
  const left=Math.max(0,hp-damage);
  return {hp:left,damage,defeated:!left,text:left?[12]:[12,13]};
}
module.exports=Object.freeze({spawnHP,ordinaryDamageByte32,blindMiss,applyHit,physicalDamage,criticalDamage});

},
"action-slots-observed":(module,exports,require)=>{
'use strict';
// Original bank4 $8355-$8440 classes 0..2 for provisioned normal arena
// actors. Class 3 is a different rotating selector and is not guessed.
const TABLE=Object.freeze([
 Object.freeze([32,32,32,32,32,32,32,32]),
 Object.freeze([18,22,26,30,34,38,42,46]),
 Object.freeze([2,4,6,8,10,12,14,200])
]);
const byte=v=>Number.isInteger(v)&&v>=0&&v<256;
function profile(rawActionBytes){
 if(!Array.isArray(rawActionBytes)||rawActionBytes.length!==8||!rawActionBytes.every(byte))throw RangeError('eight native action bytes required');
 // $B9FE passes q12 to $BA12. q12 bit7 yields class bit0,
 // q13 bit7 yields class bit1 (q10..q17 form the action bytes).
 const weightClass=(rawActionBytes[2]>>>7)|((rawActionBytes[3]>>>7)<<1);
 if(weightClass===3)return null;
 return {actions:rawActionBytes.map(x=>x&63),weightClass};
}
function chooseSlot(p,draw,rejected=0){
 if(!p||!byte(draw)||!byte(rejected))throw RangeError('validated class and bytes required');
 const weights=TABLE[p.weightClass];
 if(!weights||rejected===255)return null;
 let delta=0,divisor=7,cut=0;
 for(let i=0;i<8;i++)if(rejected&(1<<i))delta+=Math.floor(weights[i]/divisor--);
 for(let i=0;i<8;i++){
  if(rejected&(1<<i))continue;
  cut+=weights[i]+delta;
  if(draw<cut||((255^rejected)>>(i+1))===0)return {slot:i,action:p.actions[i]};
 }
 throw Error('unreachable');
}
function pickAccepted(p,drawByte,allowed){
 if(typeof drawByte!=='function'||typeof allowed!=='function')throw TypeError('native selection dependencies missing');
 let rejected=0;
 for(let pass=0;pass<8;pass++){
  const picked=chooseSlot(p,drawByte(),rejected);
  if(!picked)return null;
  if(allowed(picked))return picked;
  rejected|=1<<picked.slot;
 }
 return null;
}
module.exports={profile,chooseSlot,pickAccepted};

},
"action-dispatch-private":(module,exports,require)=>{
'use strict';
const {profile,pickAccepted}=require('./action-slots-observed.cjs');
const M=require('./manusa-observed.cjs');
// The selection eligibility and execution fallback are different stages.
// This lane covers the first observed actors only. An action accepted by
// the original but not traced here is not treated as an ordinary attack.
const allowedKinds=new Set([1,2,7,38]);
function escapeEligible(speciesLevel,heroLevel){
 if(!Number.isInteger(speciesLevel)||speciesLevel<0||speciesLevel>63||!Number.isInteger(heroLevel)||heroLevel<1||heroLevel>99)
  throw RangeError('expected native levels');
 return speciesLevel+5<heroLevel;
}
function propose(raw,draw,{species,speciesLevel,heroLevel,mp,status,auxiliary,reinforcements,rotate}){
 const p=species===61&&typeof rotate==="function"?{actions:raw.map(x=>x&63)}:profile(raw);
 if(!p||p.actions.some(x=>!allowedKinds.has(x)&&!([6,12].includes(species)&&x===5)&&!([8,17,30,47,64,77].includes(species)&&x===8)&&!([30,32,51,54,62,67,77,88,92,102,115,116,117].includes(species)&&x===3)&&!([19,54,72,85].includes(species)&&x===16)&&!([16,64,73].includes(species)&&x===6)&&!(species===13&&x===45)&&!(species===63&&x===46)&&!(species===61&&x===37)))return {kind:'unverified'};
 const eligible=q=>{
  if(q.action===7){
   // ID42 q10/q11 target-policy bits both clear: reaches $8472 without
   // the species-level-plus-five escape action check. Native confirmed.
   return [12,19,42,104,112].includes(species)||escapeEligible(speciesLevel,heroLevel);
  }
  // Caterpillar's raw 45 finds no legal arena recipients. The original
  // rejects the slot before learning/committing any spell effect.
  if(species===13&&q.action===45)return false;
  if(species===63&&q.action===46)return false; // MP4, additionally no arena recipient at controlled MP5
  if(species===61&&q.action===37)return mp>=4&&!(status&32);
  if(([13,61,63,85].includes(species)&&q.action===2)||([16,64].includes(species)&&(q.action===2||q.action===6))||([30,51,77,115,116].includes(species)&&(q.action===2||q.action===3))||([17,47].includes(species)&&q.action===2)){
   // Rev 0A q22 policy: both commands consume one selector byte,
   // and the observed FF boundary includes equality.
   if(typeof auxiliary!=='function')return false;
   const n=auxiliary(species===16?'killerbee-eligibility':species===64?'jellyfish-eligibility':species===85?'gamegon-eligibility':[61,63].includes(species)?'arena-61-63-physical-eligibility':species===30?'ape-eligibility':[51,77,115,116].includes(species)?'arena-critical-family-eligibility':species===47?'killer-ape-eligibility':species===17?'crab-profile-eligibility':'caterpillar-eligibility');
   if(!Number.isInteger(n)||n<0||n>255)throw RangeError('arena basic eligibility requires native byte');
   return true;
  }
  if(q.action===38)return M.pickAllowed(mp,status);
  if(q.action===8)return typeof reinforcements==='function'&&reinforcements()===true;
  if(q.action===5){
   if(species===12)return true; // target-policy 0, accepted without the $851D roll
   // Original ID6 q22 bit3 clear, arena opponent mask excludes self.
   // $8546 compares to FF and accepts carry OR equality. An auxiliary
   // byte is consumed here, even when only one opponent is still alive.
   if(typeof auxiliary!=='function')return false;
   const n=auxiliary('bubble-eligibility');
   if(!Number.isInteger(n)||n<0||n>255)throw RangeError('bubble eligibility requires native byte');
   return true;
  }
  return true;
 };
 const slot=species===61?rotate(p.actions,eligible):pickAccepted(p,draw,eligible);
 if(!slot)return {kind:'unverified'};
 if(species===61&&slot.action===37)return {kind:'rukanan',selected:slot};
 if(slot.action===38)return {kind:'manusa',selected:slot};
 if(slot.action===3)return {kind:'critical',monsterPath:true,selected:slot};
 return {kind:'ordinary',monsterPath:true,selected:slot,normalize:slot.action===1||slot.action===7||slot.action===5||slot.action===8||slot.action===16||slot.action===6};
}
module.exports=Object.freeze({escapeEligible,propose});

},
"manusa-observed":(module,exports,require)=>{
'use strict';
// Private FC arena Manusa route. Not a resolver for spells generally.
const {selectSlot,opponentMask}=require('./target-observed.cjs');
const THRESHOLDS=Object.freeze([0,77,179,255]);
const BLIND=0x10;
const SEAL=0x20;
function byte(value){
 if(!Number.isInteger(value)||value<0||value>255)throw RangeError('Expected a native byte');
 return value;
}
function pickAllowed(mp,status){
 return byte(mp)>=4&&!(byte(status)&SEAL);
}
function nativeClass(q21){return byte(q21)>>>6;}
function resistance(cls,raw){
 if(!Number.isInteger(cls)||cls<0||cls>3)throw RangeError('Expected native Manusa resistance class');
 if(cls===0||cls===3)return {applied:!cls,drew:false};
 return {applied:byte(raw)>=THRESHOLDS[cls],drew:true};
}
// At selection/execution, targeting is one live slot, not a whole mask.
// Distinct slots are preserved even if the names/IDs are equal.
function plan(formation,actor,targetRaw,resistanceRaw){
 if(!Array.isArray(formation)||formation.length<2||formation.length>4||
    !Number.isInteger(actor)||!formation[actor]||!(formation[actor].hp>0))throw RangeError('Expected living arena caster');
 const caster=formation[actor];
 if(!pickAllowed(caster.mp,caster.status))return {kind:'reselect',maskAction:true};
 const available=opponentMask(formation,actor);
 if(!available)return {kind:'none'};
 const target=selectSlot(available,byte(targetRaw));
 const status=byte(formation[target].status);
 const base={kind:'cast',target,available,announce:2,casterMp:caster.mp};
 if(status&BLIND)return {...base,already:true,effect:null,drewResistance:false,commit:null};
 const cls=nativeClass(formation[target].q21);
 const r=resistance(cls,resistanceRaw);
 return {...base,cls,drewResistance:r.drew,
  effect:r.applied?47:18,commit:r.applied?{slot:target,status:status|BLIND,afterText:47}:null};
}
module.exports=Object.freeze({BLIND,THRESHOLDS,pickAllowed,nativeClass,resistance,plan});

},
"manusa-match-private":(module,exports,require)=>{
'use strict';
const {selectSlot}=require('./target-observed.cjs');
const M=require('./manusa-observed.cjs');
// Narrow integration: the action selector must already have accepted
// the native Manusa slot. Unknown actions/resistance are never coerced.
function resolve(proposed,q,draw){
 if(proposed.kind!=='manusa')return null;
 const {actor,mask}=q.turn,units=q.units, caster=units[actor];
 if(!M.pickAllowed(caster.mp,caster.status))return null;
 const targetRaw=draw('manusa-target',q);
 const target=selectSlot(mask,targetRaw);
 if(target===null)return null;
 const before=units[target];
 const cls=M.nativeClass(before.q21);
 const resistanceRaw=(before.status&M.BLIND)===0&&(cls===1||cls===2)?draw('manusa-resistance',{...q,target}):undefined;
 const e=M.plan(units,actor,targetRaw,resistanceRaw);
 if(e.kind!=='cast'||e.target!==target)return null;
 const frames=[{id:2,actor,target,canPause:true,...(e.effect!=null?{effectFollows:true}:{})}];
 if(e.effect!=null)frames.push({id:e.effect,actor,target,canPause:true});
 const status=units.map(u=>({mp:u.mp,q21:u.q21,status:u.status,blind:u.blind}));
 if(e.commit){
  status[e.commit.slot].status=e.commit.status;
  status[e.commit.slot].blind=true;
 }
 return {verified:true,hpAfter:units.map(u=>u.hp),frames,status};
}
module.exports={resolve};

},
"sampled-match-private":(module,exports,require)=>{
'use strict';
// Private match runner. Stats, action selection and RNG are supplied by
// native-observed policies, never by painting a predetermined winner.
const {create:rounds}=require('./rounds-observed.cjs');
const {spawnHP,ordinaryDamageByte32,physicalDamage,criticalDamage,applyHit,blindMiss}=require('./physical-observed.cjs');
const {selectSlot,opponentMask}=require('./target-observed.cjs');
const enemyDamage=require('./enemy-damage-observed.cjs');
const genericResistance=require('./manusa-observed.cjs').resistance;
const byte=x=>Number.isInteger(x)&&x>=0&&x<256;
const word=x=>Number.isInteger(x)&&x>=0&&x<=1023;
function create({entries,lookup,byte:sample,action,other,actionCount,precacheFor,onDispatch,betweenRounds,nativeLowDamage=false}){
 if(!Array.isArray(entries)||entries.length<2||entries.length>4||[lookup,sample,action].some(x=>typeof x!=='function'))return null;
 const raw=entries.map(e=>lookup(e.species));
 if(raw.some(u=>!u||!word(u.maxHP)||u.maxHP===0||!byte(u.agi)||!word(u.attack)||!word(u.defense)))return null;
 function reserveMode2({draw,select}){
 if(typeof draw!=='function'||typeof select!=='function')throw new TypeError('callbacks required');
 const byte=(tag)=>{const x=draw(tag);if(!Number.isInteger(x)||x<0||x>255)throw new RangeError(tag);return x;};
 const mode=byte('before-first-count')&3;
 const out=[select(0)];
 if(out[0]==null||out[0].kind==='unverified')return null;
 const count=mode===0?1:mode===3?1+(byte('after-first-parity')&1):3;
 for(let i=1;i<count;i++){
  const x=select(i);
  if(x==null||x.kind==='unverified')return null;
  out.push(x);
 }
 return out;
}
 let r=null,status,queue=[],deadEnd=null,done=null,roundEntry=null;
 const defense=raw.map(u=>u.defense);
 const repetitions=new Map(), planBySlot=new Map();
 const draw=(purpose,context)=>{
  const x=sample(purpose,context);if(!byte(x))throw RangeError('unverified raw-byte input: '+purpose);return x;
 };
 function denied(why){deadEnd={type:'unverified',reason:why};return {...deadEnd};}
 function compute(turn,now){
  const {actor,mask}=turn;
  const q={turn:{...turn},units:now.units.map((u,i)=>({...u,...status[i]})),roundEntry:roundEntry?.map(u=>({...u}))};
  const cached=planBySlot.get(turn.actor);
  const plan=cached?cached.shift():action(q,draw);
  const proposed=onDispatch?onDispatch(plan,q,draw):plan;
  if(!proposed||proposed.kind==='unverified')return denied('unverified action selection');
  if(proposed.kind==='rukanan'){
   const target=selectSlot(mask,draw('rukanan-target',q));if(target===null)return denied('no Rukanan opponent');
   const cls={61:1,62:1,63:1,67:0}[now.units[target].species];
   if(cls==null)return denied('unverified Rukanan resistance');
   const hit=genericResistance(cls,cls===1||cls===2?draw('rukanan-resistance',{...q,target}):undefined).applied;
   const loss=defense[target]>>>1;
   if(!r.accept(turn.token,now.units.map(u=>u.hp),true))return denied('Rukanan commit');
   if(hit)defense[target]-=loss;
   queue.push({type:'text',id:2,actor,target,spell:'ルカナン',effectFollows:true,canPause:true,nativeRukananPrelude:16},{type:'text',id:hit?21:18,actor,target,spell:'ルカナン',loss:hit?loss:null,canPause:true});
   return null;
  }
  if(proposed.kind!=='ordinary'&&proposed.kind!=='critical'){
   // Allow only a separately verified oracle; never promote a different
   // action to a regular attack as fallback.
   if(typeof other!=='function')return denied('unverified effect '+proposed.kind);
   const result=other(proposed,q,draw);
   if(result?.verified!==true||!Array.isArray(result.hpAfter)||!Array.isArray(result.frames)||!result.frames.length)
    return denied('unverified effect '+proposed.kind);
   if(!r.accept(turn.token,result.hpAfter,true))return denied('effect malformed');
   if(result.status){if(result.status.length!==status.length)return denied('effect status malformed');status=result.status.map(x=>({...x}));}
   queue.push(...result.frames.map(x=>({...x,type:'text'})));
   return null;
  }
  const target=selectSlot(mask,draw('target',q));
  if(target===null)return denied('no legal target');
  if([54,61,63,64,72,73,85,115,116].includes(now.units[actor].species))selectSlot(1<<target,draw('execution-target-singleton',q));
  const xy={...q,actor,target};
  // Enemy-versus-enemy physical in the Rev0A arena goes through $8C06
  // and jumps to $8C20. It does not pass through the player-side $8C19
  // dodge precheck or spend a byte there. Keep other flags gated.
  if(proposed.monsterPath!==true)return denied('unverified physical path');
  const critical=proposed.kind==='critical'&&draw('critical-gate',xy)<32;
  const miss=!critical&&status[actor].blind&&blindMiss(true,4,draw('blind',xy));
  if(miss){
   if(!r.accept(turn.token,now.units.map(u=>u.hp),true))return denied('miss batch failed');
   queue.push({type:'text',id:1,actor,target,canPause:true},{type:'text',id:34,actor,target,canPause:true});return null;
  }
  let dmg;
  if(critical)dmg=criticalDamage(raw[actor].attack,draw('critical-power',xy));
  else if(nativeLowDamage&&enemyDamage.profile(raw[actor].attack,defense[target]).path!=='nibble32'){
   // Amount distribution only: independently sample final logical byte.
   // Native pre-target preliminary rolls depend on the player-side DEF
   // vector and are not reproduced by the browser's sampled RNG.
   dmg=enemyDamage.finalDamage(raw[actor].attack,defense[target],draw('weak-damage',xy));
  }else{
   let roll=null;
   for(let i=0;i<64&&roll===null;i++)
    roll=ordinaryDamageByte32(Array.from({length:32},()=>draw('damage',xy)));
   if(roll===null)return denied('no legal damage draw');
   dmg=physicalDamage(raw[actor].attack,defense[target],roll);
  }
  const opening={type:'text',id:1,actor,target,canPause:true,...(critical?{criticalFollows:true}:{})};
  const banner={type:'text',id:17,actor,target,canPause:true,critical:true};
  if(dmg===0){
   // Rev0A $A53C bypasses HP/sprite writes on exactly zero.
   if(!r.accept(turn.token,now.units.map(u=>u.hp),true))return denied('zero-damage batch failed');
   queue.push(opening,...(critical?[banner]:[]),{type:'text',id:122,actor,target,damage:0,canPause:true,...(critical?{critical:true}:{})});
   return null;
  }
  const effect=applyHit(now.units[target].hp,dmg), after=now.units.map((u,i)=>i===target?effect.hp:u.hp);
  if(!r.accept(turn.token,after,true))return denied('hit batch failed');
  queue.push(opening,...(critical?[banner]:[]),{type:'text',id:12,actor,target,damage:dmg,canPause:true,...(effect.defeated?{defeated:true}:{}),...(critical?{critical:true}:{})});
  if(effect.defeated)queue.push({type:'text',id:13,actor,target,hide:target,canPause:true,...(after.filter(x=>x>0).length===1?{lastOpponent:true}:{}),...(critical?{critical:true,damage:dmg}:{})});
  return null;
 }
 function next(){
  if(deadEnd||done)return {...(deadEnd||done)};
  try{
   if(!r){
    r=rounds(raw.map((u,i)=>({species:entries[i].species,agi:u.agi,hp:spawnHP(u.maxHP,draw('spawn',{slot:i}))})));
    status=raw.map(u=>({blind:false,status:0,mp:u.mp,q21:u.q21}));
   }
   while(!queue.length){
    const s=r.view();
    if(s.phase==='end'){done={type:'result',result:s.outcome};return {...done,result:{...done.result}};}
    if(s.phase==='blocked')return denied('unverified match state');
    if(s.phase==='between'){
     if(s.round>0&&betweenRounds){
     const q={round:s.round,units:s.units.map(u=>({...u}))};
     if(!r.recover(betweenRounds(q,draw)))return denied('unverified round recovery');
    }
    roundEntry=r.view().units.map(u=>({...u}));repetitions.clear();planBySlot.clear();
     if(!r.begin(s.units.map((_u,i)=>draw('initiative',{round:s.round+1,slot:i}))))return denied('bad initiative input');
     // Only observed cached actor policies are enabled, in ascending physical
     // slot order, independent of initiative. Resolve a legal target later.
     if(precacheFor)for(const [i,u] of roundEntry.entries()){
      if(u.hp<=0||!precacheFor(u.species))continue;
      const mask=opponentMask(roundEntry,i);if(!mask)continue;
      const q={turn:{actor:i,round:s.round+1,mask},units:roundEntry.map((f,k)=>({...f,...status[k]})),roundEntry:roundEntry.map(f=>({...f}))};
      const reservations=u.species===115?reserveMode2({draw:k=>draw(k,q),select:()=>action(q,draw)}):[action(q,draw)];
      if(!reservations)return denied('unverified mode2 selection');
      if([54,72,73].includes(u.species))selectSlot(1,draw("reservation-target",q));
      const count=u.species===115?reservations.length:actionCount?actionCount({slot:i,round:s.round+1,species:u.species,unit:{...status[i]}},draw):1;
      if(!Number.isInteger(count)||count<1||count>3)return denied('unverified cached action count');
      for(let k=reservations.length;k<count;k++)reservations.push(action(q,draw));
      planBySlot.set(i,reservations);
      repetitions.set(i,count-1);
     }
    }
    const u=r.next();if(!u)continue;
    if(!repetitions.has(u.actor)){
     const count=actionCount? actionCount({slot:u.actor,round:u.round,species:r.view().units[u.actor].species,
      unit:{...status[u.actor]}},draw):1;
     if(!Number.isInteger(count)||count<1||count>3)return denied('unverified action count');
     repetitions.set(u.actor,count-1);
    }
    const out=compute(u,r.view());if(out)return out;
    const additional=repetitions.get(u.actor);
    if(additional>0&&r.repeat(u.actor))repetitions.set(u.actor,additional-1);
   }
   return queue.shift();
  }catch(e){return denied(String(e?.message||e));}
 }
 return Object.freeze({next,view:()=>r?.view()??null});
}
module.exports={create};

},
"first-formations-private":(module,exports,require)=>{
'use strict';
const {create}=require('./sampled-match-private.cjs');
const {propose}=require('./action-dispatch-private.cjs');
const {resolve}=require('./manusa-match-private.cjs');
const reinforcement=require('./reinforcement-slot-observed.cjs');
const {zombieHeal}=require('./regen-observed.cjs');
const Gslots=require('./action-slots-observed.cjs'), Gtarget=require('./target-observed.cjs').selectSlot;
const Gres=require('./manusa-observed.cjs').resistance,Ghit=require('./physical-observed.cjs').applyHit;
const isGarudaCard=e=>Array.isArray(e)&&e.map(z=>z?.species).join(',')==='48,54,54';
const garudaRaw=[130,2,130,2,24,2,24,2],garudaProfile=Gslots.profile(garudaRaw);
function reserveGaruda(q,draw,latch){
 const i=q.turn.actor,u=q.units[i];
 const selected=Gslots.pickAccepted(garudaProfile,()=>draw('action-slot',q),row=>{
  if(row.action===2)return true;
  if(row.action!==24||u.status&32)return false;
  if(u.mp<6){if(latch.has(i))return false;latch.add(i);}
  return Gtarget(q.turn.mask,draw('begirama-reservation-target',q))!==null;
 });
 return !selected?{kind:'unverified'}:selected.action===24?{kind:'garuda-begirama',selected}:{kind:'ordinary',monsterPath:true,selected,normalize:false};
}
function resolveGaruda(proposed,q,draw){
 if(proposed.kind!=='garuda-begirama')return resolve(proposed,q,draw);
 const {actor,mask}=q.turn,caster=q.units[actor];
 if(caster.species!==48||caster.status&32)return null;
 const target=Gtarget(mask,draw('begirama-target',q));
 if(target===null||q.units[target].species!==54)return null;
 const ret={verified:true,hpAfter:q.units.map(u=>u.hp),status:q.units.map(u=>({mp:u.mp,q21:u.q21,status:u.status,blind:u.blind})),frames:[{id:2,actor,target,spell:'ベギラマ',canPause:true,effectFollows:true}]};
 if(caster.mp<6){ret.frames.push({id:32,actor,target:actor,spell:'ベギラマ',canPause:true});return ret;}
 ret.status[actor].mp-=6;
 const n={...q,target};
 const damage=30+((12*draw('begirama-damage',n))>>8);
 if(!Gres(2,draw('begirama-resistance',n)).applied){
  ret.frames.push({id:18,actor,target,spell:'ベギラマ',canPause:true});return ret;
 }
 const hit=Ghit(q.units[target].hp,damage);ret.hpAfter[target]=hit.hp;
 ret.frames.push({id:12,actor,target,spell:'ベギラマ',damage,canPause:true,...(hit.defeated?{defeated:true}:{})});
 if(hit.defeated)ret.frames.push({id:13,actor,target,hide:target,canPause:true,...(ret.hpAfter.filter(x=>x>0).length===1?{lastOpponent:true}:{})});
 return ret;
}

// Validated first examples only. No public full-roster claiming.
const roster={
 0:[1,4,9,5,8,0,48,[130,2,130,2,7,2,7,2]],
 1:[1,6,10,6,9,0,48,[130,2,2,2,2,2,2,2]],
 2:[2,5,12,8,10,0,48,[130,7,2,2,2,7,2,2]],
 3:[3,6,13,8,13,0,48,[130,2,130,2,2,2,2,2]],
 4:[3,8,11,7,12,12,16,[2,130,130,2,38,2,38,2]],
 5:[3,7,14,8,15,0,48,[2,2,1,130,2,2,2,2]],
 6:[4,12,16,9,10,0,48,[135,2,5,2,7,5,2,2]],
 8:[4,10,18,11,12,0,48,[130,2,2,8,2,8,2,8]],
 10:[4,10,20,9,17,0,52,[130,2,130,7,2,2,2,2]],
 12:[5,12,24,12,25,0,112,[7,5,130,2,5,2,2,5]],
 13:[6,11,27,25,40,25,16,[173,45,2,2,2,2,45,2]],
 16:[6,13,32,15,25,0,48,[135,2,6,2,2,2,6,6]],
 19:[9,8,30,12,24,0,188,[2,7,2,16,2,16,2,2]],
 21:[9,14,36,18,25,20,112,[135,2,2,2,130,130,2,2]],
 30:[11,21,55,25,50,0,180,[131,8,2,2,2,2,8,2]],
 32:[12,19,55,49,35,0,112,[2,2,3,2,2,2,2,2]],
 47:[18,26,75,52,40,6,160,[2,136,130,2,2,8,2,2]],
 17:[8,12,32,60,28,0,116,[130,8,2,130,8,2,8,2]],
 42:[15,10,69,45,50,0,116,[2,7,2,2,2,2,2,2]],
 56:[18,24,50,43,43,0,112,[2,2,2,2,130,130,2,2]],
 66:[22,32,85,40,135,0,180,[2,2,2,2,2,2,2,2]],
 70:[23,30,85,40,90,0,248,[2,2,2,2,2,2,2,2]],
 88:[27,33,140,90,110,0,116,[2,2,3,2,2,2,2,2]],
 92:[33,42,155,32,250,0,116,[3,2,2,2,2,2,3,2]],
 96:[35,36,97,15,200,0,116,[2,2,2,2,130,2,2,2]],
 104:[63,7,18,6,6,0,0,[2,2,7,2,7,2,7,2]],
 102:[37,29,140,40,195,0,184,[3,2,2,2,2,2,2,130]],
 117:[43,35,200,90,350,0,117,[2,2,2,2,131,3,2,2]],
 62:[21,23,80,100,60,0,116,[3,2,3,2,2,2,3,2]],
 67:[21,25,68,150,50,0,116,[3,2,2,2,2,3,2,2]],
 51:[17,24,68,55,45,0,116,[130,3,2,2,3,2,2,2]],
 77:[32,58,120,55,115,0,180,[130,3,8,2,2,2,3,2]],
 64:[18,35,55,50,40,0,120,[136,2,6,2,8,6,2,6]],
 73:[18,30,62,10,40,0,112,[6,2,6,2,2,6,2,6]],
 48:[19,30,60,60,60,12,128,garudaRaw],
 54:[25,67,200,55,120,0,180,[3,16,2,2,2,2,2,16]],
 72:[23,24,75,55,75,0,116,[2,2,16,2,2,16,16,2]],
 85:[29,25,89,200,68,0,184,[130,2,2,16,16,2,16,2]],
 115:[38,52,150,10,450,0,117,[131,7,130,2,2,130,2,2]],
 116:[39,58,155,70,150,0,180,[131,7,7,2,3,2,2,2]],
 61:[20,29,52,58,55,8,144,[37,130,165,130,165,130,37,2]],
 63:[18,28,47,100,38,4,84,[46,130,46,2,7,46,2,46]],
 112:[40,60,165,50,210,0,116,[2,2,7,2,7,2,2,2]],
 131:[63,0,360,0,900,0,191,[2,2,2,2,2,2,2,130]],
};
const known=['4,0,3,5','4,0,3','0,0,4,1'];
function prepare(entries,heroLevel,byte){
 if(!Array.isArray(entries)||!known.includes(entries.map(x=>x?.species).join(',')))return null;
 return preparePacked(entries,heroLevel,byte);
}
function preparePacked(entries,heroLevel,byte,{geometry}={}){
 const garuda=isGarudaCard(entries),garudaLatch=new Set();
 if(entries?.some(v=>v?.species===48)&&!garuda)return null;
 const rotations=new Uint8Array(entries.length);
 if(!Array.isArray(entries)||entries.length<2||entries.length>4||
    entries.some(e=>!Number.isInteger(e?.species)||!Object.hasOwn(roster,e.species)))return null;
 const active8=entries.some(e=>[8,17,30,47,64,77].includes(e.species));
 if(active8&&(!Array.isArray(geometry)||geometry.length!==entries.length||geometry.some(q=>!q)))return null;
 return create({
  entries,byte,other:garuda?resolveGaruda:resolve,nativeLowDamage:entries.some(e=>[17,62,67,85,102].includes(e.species))||(entries.some(e=>e.species===112)&&entries.some(e=>e.species===104)),precacheFor:id=>garuda&&id===48||[8,13,16,17,21,30,32,51,54,56,62,64,67,72,73,77,85,88,92,96,102,115,116,117].includes(id),actionCount:(x,draw)=>[96,117].includes(x.species)?1+(draw('second-action',{slot:x.slot,round:x.round})&1):x.species===21||x.species===56?2:1,
  betweenRounds:entries.some(e=>[102,131].includes(e.species))?(q,draw)=>q.units.map((u,slot)=>u.hp>0&&[102,131].includes(u.species)?zombieHeal(u.hp,roster[u.species][4],draw('regeneration',{round:q.round,slot})):u.hp):null,
  lookup(id){const [level,agi,attack,defense,maxHP,mp,q21]=roster[id];return {level,agi,attack,defense,maxHP,mp,q21};},
  action(q,draw){
   const u=q.units[q.turn.actor],raw=roster[u.species],actor=q.turn.actor;
   if(garuda&&u.species===48)return reserveGaruda(q,draw,garudaLatch);
   return propose(raw[7],()=>draw('action-slot',q),{species:u.species,speciesLevel:raw[0],heroLevel,mp:u.mp,status:u.status,auxiliary:k=>draw(k,q),
    rotate:(values,accept)=>{for(let i=0;i<8;i++){const slot=rotations[actor];rotations[actor]=(slot+1)&7;const item={slot,action:values[slot]};if(accept(item))return item;}return null;},
    reinforcements:[8,17,30,47,64,77].includes(u.species)&&active8?()=>reinforcement.probe(geometry[q.turn.actor],geometry.filter((_,i)=>(u.species===47?q.units:q.roundEntry)?.[i]?.hp>0)).accepted:null});
  }
 });
}
const nativeFixture=id=>roster[id]?roster[id].map(x=>Array.isArray(x)?x.slice():x):null;
module.exports=Object.freeze({prepare,preparePacked,nativeFixture,starterSpecies:Object.keys(roster).map(Number)});

},
"odds-observed":(module,exports,require)=>{
'use strict';
// First-party FC Rev0A ROM-derived number model, private research only.
// The final contestant list must come from the original match allocator,
// not from guessing results of the card-filter / battle engine.
function odds(levels,randomInt){
 if(!Array.isArray(levels)||levels.length<2||levels.length>4||levels.some(l=>!Number.isInteger(l)||l<0||l>63)) throw new RangeError('Bad enemy levels');
 if(typeof randomInt!=='function')throw new TypeError('Provide native-style bounded uniform draws');
 const min=Math.min(...levels),w=levels.map(l=>Math.min(l-min,4)+1),sum=w.reduce((x,y)=>x+y,0);
 return w.map(k=>{
   const i=Math.max(1,Math.floor(sum/(k+1))),bound=i>=2?10:9,x=randomInt(bound);
   if(!Number.isInteger(x)||x<0||x>=bound)throw new RangeError('Invalid draw');
   return i*10+x+(i<2?1:0);
 });
}
module.exports={odds};

},
"board-observed":(module,exports,require)=>{
'use strict';
const {odds}=require('./odds-observed.cjs');
// Input is the FINAL packed contest, not raw specimens. A native match
// allocator must supply this; doing it before packing breaks the side bet.
function complete(entries, drawInt){
 if(!Array.isArray(entries)||entries.length<2||entries.length>4||
    entries.some(x=>!x||!Number.isInteger(x.species)||x.species<0||x.species>138)||
    typeof drawInt!=='function')throw TypeError('native final packed contest required');
 const price=odds(entries.map(x=>x.level),drawInt);
 // $818f–$8197: one bounded draw after all decimal odds; stored in $6a6d.
 // Buying the prediction reads this existing slot, does not reroll.
 const prediction=drawInt(entries.length);
 if(!Number.isInteger(prediction)||prediction<0||prediction>=entries.length)throw RangeError('native slot required');
 return {prediction,entries:entries.map((row,i)=>({species:row.species,oddsTenths:price[i]}))};
}
module.exports={complete};

},
"wallet-observed":(module,exports,require)=>{
'use strict';
// Exact bank 0 $95DC–$961B payout arithmetic, not a policy for the web save.
// Both normal winning payout and controlled injected wallet bytes were traced.
// The code compares the low two bytes only when the high byte is nonzero.
const MAX_STORAGE=0xffffff;
const word=n=>Number.isInteger(n)&&n>=0&&n<=MAX_STORAGE;
function addNative(before,gain){
 if(!word(before)||!word(gain))throw RangeError('expected unsigned 24-bit values');
 const raw=(before+gain)&MAX_STORAGE;
 return raw>=0x10000&&(raw&0xffff)>=0x861f?99999:raw;
}
module.exports=Object.freeze({addNative,MAX_STORAGE});

},
"venue-private":(module,exports,require)=>{
'use strict';
// Scope deliberately limited to known counter approaches and the arena
// rooms traced by normal game inputs. Resident dialog lives outside this.
const roomData=Object.freeze({
 muArenaAtlantis:Object.freeze({seat:[7,11],entrance:[9,15],approaches:[[3,12,'left',7,'ticket'],[12,12,'right',6,'prediction']]}),
 r135:Object.freeze({seat:[7,11],entrance:[9,16],approaches:[[3,12,'left',7,'ticket'],[12,12,'right',6,'prediction']]}),
 r153:Object.freeze({seat:[7,11],entrance:[9,16],approaches:[[3,12,'left',7,'ticket'],[12,12,'right',6,'prediction']]}),
 r72:Object.freeze({seat:[7,11],entrance:[9,16],approaches:[
  [3,12,'left',7,'ticket'],[1,13,'up',7,'ticket'],
  [12,12,'right',6,'prediction'],[14,13,'up',6,'prediction'],
 ]}),
 r154:Object.freeze({seat:[7,11],entrance:[9,16],approaches:[
  [3,12,'left',7,'ticket'],[12,12,'right',6,'prediction'],
 ]}),
});
function identify({room,x,y,dir,slot}){
 const v=roomData[room];
 const a=v?.approaches.find(p=>p[0]===x&&p[1]===y&&p[2]===dir&&p[3]===slot);
 if(!a)return null;
 return {kind:a[4],pos:{x,y,dir},seat:v.seat.slice(),entrance:v.entrance.slice()};
}
module.exports=Object.freeze({identify});

},
"session-observed":(module,exports,require)=>{
'use strict';
// Private scaffolding only. It accepts real match outcomes from a separate,
// authoritative engine; it never rolls a winner and is not deployed.
const GOLD_MAX=999999;
function make({readGold,commitGold,loadCard,exposedLevel,stakeMultiplier=2,stakeLevel=exposedLevel,maxStakeLevel=99,allowCarry=false,loadSpecialCard=null,canSpecial=()=>false,onSpecialReady=()=>{},onSpecialPlay=()=>{},onSpecialWin=()=>false,maxGold=GOLD_MAX,winningGold=(old,credit)=>old+credit,isValidSpecies=e=>Number.isInteger(e?.species)&&e.species>=0&&e.species<=138}){
 if(!Number.isInteger(maxGold)||maxGold<1||maxGold>0xffffff||typeof winningGold!=='function')throw RangeError('Invalid wallet policy');
 const isGold=n=>Number.isInteger(n)&&n>=0&&n<=maxGold;
 if([readGold,commitGold,loadCard,exposedLevel,stakeLevel].some(k=>typeof k!=='function'))throw TypeError('Arena dependencies missing');
 if(![2,5,10,20].includes(stakeMultiplier)||![99,255].includes(maxStakeLevel))throw RangeError('Invalid arena stake policy');
 let phase='idle',card=null,stake=0,slot=null,result=null,epoch=0,reason=null,carried=false,cardSpecial=false,streak=0;
 function refresh(special=false){
  const row=special&&loadSpecialCard?loadSpecialCard():loadCard();
  if(!row||!Array.isArray(row.entries)||row.entries.length<2||row.entries.length>4||
     row.entries.some(e=>!isValidSpecies(e)||!Number.isInteger(e.oddsTenths)||e.oddsTenths<11)||
     !Number.isInteger(row.prediction)||row.prediction<0||row.prediction>=row.entries.length)throw TypeError('Invalid observed arena card');
  card={entries:row.entries.map(e=>({...e})),prediction:row.prediction};cardSpecial=!!special;
 }
 const view=()=>({phase,card:card&&{entries:card.entries.map(e=>({...e})),prediction:card.prediction},stake,slot,result:result&&{...result},reason,carried,cardSpecial,streak});
 function debitOrCredit(delta,why){
  const old=readGold(),next=why==='win'||allowCarry&&delta>0?winningGold(old,delta):old+delta;
  return isGold(old)&&isGold(next)&&commitGold({expected:old,next,why})===true;
 }
 function predict(yes){
  if(phase!=='idle')return false;
  if(!card)refresh();
  if(!yes||!debitOrCredit(-5,'prediction'))return {id:1669};
  return {id:1668,slot:card.prediction};
 }
 function open(special=false){
  if(phase!=='idle'||special&&(!loadSpecialCard||!canSpecial()))return false;
  if(!card||cardSpecial!==special)refresh(special);
  const lv=stakeLevel();if(!Number.isInteger(lv)||lv<1||lv>maxStakeLevel)throw RangeError('bad game level');
  stake=stakeMultiplier*lv;carried=false;
  phase='offer';return {id:652,stake,special:cardSpecial};
 }
 function refuse(why){
  reason=why;phase='exitNotice';
  return why==='funds'?[654,657]:[653,657];
 }
 function confirm(yes){
  if(phase!=='offer')return false;
  if(!yes)return refuse('refusal');
  if(!isGold(readGold())||readGold()<stake)return refuse('funds');
  phase='choices';return {id:655,entries:view().card.entries};
 }
 function select(n){
  if(phase!=='choices')return false;
  if(n===null)return carried?false:refuse('cancel');
  if(!Number.isInteger(n)||!card.entries[n])return false;
  if(!debitOrCredit(-stake,'ticket'))return refuse('funds');
  slot=n;phase='paid';if(cardSpecial)onSpecialPlay();return {id:656,slot};
 }
 function begin(){
  if(phase!=='paid')return false;
  phase='fight';epoch++;
  return {epoch,seat:[7,11],entries:view().card.entries};
 }
 function pendExit(run){
  if(phase!=='fight'||run!==epoch)return false;
  phase='pause';return {id:203};
 }
 function answerExit(yes){
  if(phase!=='pause')return false;
  phase=yes?'bye':'fight';reason=yes?'forfeit':null;
  return yes?{id:204,seat:[7,11]}:{continue:true,epoch};
 }
 function finish(run,winner){
  if(phase!=='fight'||run!==epoch)return false;
  if(winner!==null&&(!Number.isInteger(winner)||!card.entries[winner]))return false;
  const won=winner===slot,draw=winner===null,before=readGold();
  let credit=draw?stake:won?Math.ceil(stake*card.entries[slot].oddsTenths/10):0;
  if(won&&!debitOrCredit(credit,'win'))return false;
  // In the expanded wallet, display and carry only what actually fits.
  if(allowCarry&&won)credit=Math.max(0,readGold()-before);
  if(allowCarry&&draw)credit=Math.min(credit,Math.max(0,maxGold-before));
  if(loadSpecialCard){streak=won?streak+1:0;if(won&&!cardSpecial&&streak===3)onSpecialReady();}
  const awarded=won&&cardSpecial?onSpecialWin()===true:false;
  result={id:draw?208:won?206:207,winner,credit,refundPending:draw,
    ...(allowCarry&&won?{carryAmount:credit}:{}) ,
    ...(loadSpecialCard?{streak,special:cardSpecial,newTitle:awarded,specialNext:won&&canSpecial()&&(streak>=3||cardSpecial)}:{})};
  phase='result';return {...result};
 }
 // Carry the already credited winnings. No cash is debited until a
 // contestant is selected, just like a normal ticket; cancelling is not
 // allowed once accepted. The old result cannot be credited again.
 function carry(){
  if(!allowCarry||phase!=='result'||result?.id!==206||!result.carryAmount||readGold()<result.carryAmount)return false;
  const amount=result.carryAmount,special=!!(loadSpecialCard&&result.specialNext&&canSpecial());
  refresh(special);stake=amount;slot=null;result=null;reason=null;phase='choices';carried=true;epoch++;
  return {id:18002,stake,carry:true,special:cardSpecial};
 }
 function abortChoices(){
  if(phase!=='choices')return false;
  phase='exitNotice';reason='unsupported';return true;
 }
 function showDrawRefund(){
  if(phase!=='result'||!result?.refundPending||!debitOrCredit(result.credit,'draw'))return false;
  result.refundPending=false;return true;
 }
 // Candidate-only validation failure. Unlike the player's native forfeit,
 // an unsupported event must not leave a debited laboratory wallet.
 function rollbackUnsupported(run){
  if(phase!=='fight'||run!==epoch||!debitOrCredit(stake,'unsupported'))return false;
  phase='bye';reason='unsupported';return true;
 }
 function close(){
  if(!['exitNotice','bye','result'].includes(phase)||result?.refundPending)return false;
  const rotate=phase!=='exitNotice';
  if(rotate)refresh();
  slot=null;result=null;reason=null;stake=0;carried=false;streak=0;phase='idle';epoch++;
  return {seat:rotate?[7,11]:null};
 }
 return Object.freeze({view,predict,open,confirm,select,begin,pendExit,answerExit,finish,carry,abortChoices,showDrawRefund,rollbackUnsupported,close});
}
module.exports={make};

},
"spectator-flow-private":(module,exports,require)=>{
'use strict';
// Integration scaffold in the private arena research folder. No ROM, no
// cloned engine state, no autonomous winner control from the presentation.
const {make}=require('./session-observed.cjs');
const button=['a','b','up','down'];
const pages={652:3,653:1,654:1,656:2,657:1,1667:1,1668:2,1669:1,203:1,204:1,206:1,207:1,208:3};
function create({readGold,commitGold,loadCard,exposedLevel,stakeMultiplier,stakeLevel,maxStakeLevel,allowCarry,loadSpecialCard,canSpecial=()=>false,onSpecialReady,onSpecialPlay,onSpecialWin,specialTitle='',allocateMatch,maxGold,winningGold,isValidSpecies}){
 if(typeof allocateMatch!=='function')throw TypeError('real match provider required');
 const ledger=make({readGold,commitGold,loadCard,exposedLevel,stakeMultiplier,stakeLevel,maxStakeLevel,allowCarry,loadSpecialCard,canSpecial,onSpecialReady,onSpecialPlay,onSpecialWin,maxGold,winningGold,isValidSpecies});
 let phase='field',id=null,page=0,cursor=0,seat=null,ticket=null,match=null,entry=null,pending=null,prior=null;
 let notices=[], reason=null, hiddenSlots=new Set(),cueSeq=0,combatCue=null;
 function show(p,next){
  phase=p;id=next??null;page=0;cursor=0;
 }
 function state(){
  const wallet=readGold(),sv=ledger.view();
  return {phase,id,page,cursor,seat:seat?.slice()||null,gold:wallet,extendedStake:allowCarry===true,specialAvailable:!!(loadSpecialCard&&canSpecial()),specialTitle,ticket:ticket&&{...ticket},
    entry:entry&&{...entry},hiddenSlots:[...hiddenSlots],entries:sv.card?.entries||null,
    selected:sv.slot,result:sv.result,reason,combatCue:combatCue&&{...combatCue}};
 }
 function showNotices(ids){
  if(!Array.isArray(ids))throw TypeError('notice queue expected');
  notices=ids.slice();show('notice',notices.shift());
 }
 function close(){
  const ended=ledger.close();
  if(ended===false)return false;
  if(ended.seat)seat=ended.seat.slice();
  match=ticket=entry=pending=prior=null;notices=[];hiddenSlots=new Set();show('field');
  return true;
 }
 function opening(kind='ticket'){
  if(phase!=='field')return false;
  if(kind==='prediction'){show('predictionText',1667);return true;}
  if(kind!=='ticket')return false;
  // A new paid bout must not inherit a previous match’s final sound cue.
  combatCue=null;
  if(loadSpecialCard&&canSpecial()){show('venueChoice',18003);return true;}
  ticket=ledger.open();show('offer',ticket.id);return true;
 }
 function pageStep(p){
  if(page+1<pages[id]){page++;return true;}
  show(p,id);return true;
 }
 function settle(next){
  if(next?.kind!=='winner'&&next?.kind!=='draw')return block('unverified result');
  const result=ledger.finish(ticket.epoch,next.kind==='draw'?null:next.slot);
  if(!result)return block('settlement unavailable');
  entry={...result};show('result',result.id);return true;
 }
 function block(why){
  const phaseAtError=ledger.view().phase;
  if(phaseAtError==='fight'&&ticket?.epoch!=null){
   if(!ledger.rollbackUnsupported(ticket.epoch))why+='; wallet rollback failed';
  }
  reason=why;show('blocked');return false;
 }
 function turn(){
  const w=match.next();
  if(w?.type==='result')return settle(w.result);
  if(w?.type==='unverified')return block(w.reason||'unverified arena action');
  if(w?.type!=='text'||!Number.isInteger(w.id)||
     typeof w.canPause!=='boolean'||
     w.hide!=null&&(!Number.isInteger(w.hide)||w.hide<0||w.hide>=ledger.view().card.entries.length||w.id!==13))
   return block('unverified arena action');
  // Native Bank2 $9722 clears the graphic on the #13 frame before the
  // text; the later actor bit is separate from spectator composition.
  if(w.hide!=null)hiddenSlots.add(w.hide);
  // Original arena even uses the enemy swing for both sides (X=$16).
  // Reuse the original $0E impact and $1A miss waveforms, not the party $18 miss.
  const cue=w.id===2&&w.nativeRukananPrelude===16?'arena-rukanan':({1:'enemy-attack',12:'enemy-impact',17:'arena-critical',34:'party-dodge',122:'party-dodge'})[w.id];
  if(cue)combatCue={seq:++cueSeq,name:cue,id:w.id};
  pending={...w};entry={...pending};show('battle',pending.id);return true;
 }
 function handle(key){
  if(!button.includes(key))return false;
  const direction=key==='down'||key==='up';
  switch(phase){
   case 'venueChoice':
    if(direction){cursor=key==='down'?1:0;return true;}
    if(key==='b'){show('field');return true;}
    ticket=ledger.open(cursor===1);
    if(!ticket){show('field');return true;}
    show('offer',ticket.id);return true;
   case 'offer':if(direction)return false;return pageStep('confirm');
   case 'predictionText':if(direction)return false;return pageStep('predictionConfirm');
   case 'confirm':
   case 'predictionConfirm':
   case 'leaveConfirm':{
    if(direction){cursor=key==='down'?1:0;return true;}
    const yes=key==='a'&&cursor===0;
    if(phase==='predictionConfirm'){
     const out=ledger.predict(yes);entry={...out};show('predictionReply',out.id);return true;
    }
    if(phase==='leaveConfirm'){
     const out=ledger.answerExit(yes);
     if(!yes){entry=prior;prior=null;show('battle',pending.id);return true;}
     show('leaveReply',out.id);return true;
    }
    const out=ledger.confirm(yes);
    if(Array.isArray(out)){showNotices(out);return true;}
    show('choices',out.id);return true;
   }
   case 'predictionReply':
    if(direction)return false;
    if(page+1<pages[id]){page++;return true;}
    entry=null;show('field');return true;
   case 'choices':
    if(direction){cursor=Math.max(0,Math.min(ledger.view().card.entries.length-1,cursor+(key==='down'?1:-1)));return true;}
    if(key==='b'){if(ticket?.carry)return false;showNotices(ledger.select(null));return true;}
    // Reject unknown/unsupported boards before the user pays anything.
    match=allocateMatch(ledger.view().card.entries);
    if(!match||typeof match.next!=='function'){
     ledger.abortChoices();ledger.close();ticket=null;return block('unverified roster');
    }
    {
     const out=ledger.select(cursor);
     if(Array.isArray(out)){match=null;showNotices(out);return true;}
     show('receipt',out.id);return true;
    }
   case 'receipt':
    if(direction)return false;
    if(page+1<pages[id]){page++;return true;}
    {
     const run=ledger.begin();ticket={...ticket,epoch:run.epoch};seat=run.seat.slice();show('arrival',9);
     return true;
    }
   case 'arrival':
    if(direction)return false;return turn();
   case 'battle':
    if(direction)return false;
    if(key==='b'&&pending.canPause){
     const out=ledger.pendExit(ticket.epoch);if(!out)return false;
     prior=entry;entry=null;show('leaveText',out.id);return true;
    }
    if(key==='b')return false;
    return turn();
   case 'leaveText':if(direction)return false;return pageStep('leaveConfirm');
   case 'leaveReply':return !direction&&close();
   case 'notice':
    if(direction)return false;
    if(notices.length){show('notice',notices.shift());return true;}
    return close();
   case 'result':
    if(direction)return false;
    if(page+1<pages[id]){
     if(id===208&&page===1&&!ledger.showDrawRefund())return block('refund unavailable');
     page++;return true;
    }
    if(id===206&&ledger.view().result?.newTitle){show('titleNotice',18004);return true;}
    if(id===206&&ledger.view().result?.carryAmount>0){show('carryChoice',18001);return true;}
    return close();
   case 'titleNotice':
    if(direction)return false;
    if(ledger.view().result?.carryAmount>0){show('carryChoice',18001);return true;}
    return close();
   case 'carryChoice':
    if(direction){cursor=key==='down'?1:0;return true;}
    if(key==='b'||cursor===0)return close();
    ticket=ledger.carry();
    if(!ticket)return close();
    match=entry=pending=prior=null;hiddenSlots=new Set();combatCue=null;show('choices',ticket.id);return true;
   default:return false;
  }
 }
 return Object.freeze({opening,handle,state});
}
module.exports={create};

},
"layout-core":(module,exports,require)=>{
'use strict';
const {appendProbe,center,scanlineCapacity,paletteReservation,chrReservation}=require('./position-allocator-observed.cjs');
function createPack(descs,phases){
 return (raw,clock)=>{
  if(!Array.isArray(raw)||raw.length!==4||raw.some(id=>!Number.isInteger(id)||id<0||!Object.hasOwn(descs,id)||id===9||id===25))throw RangeError('Invalid raw arena IDs');
  if(!Number.isInteger(clock)||!Object.hasOwn(phases,clock))throw RangeError('Unmeasured palette phase');
  const phase=phases[clock];
  function attempt(ids,trial){
   const palettes=Object.fromEntries(Object.entries(phase.palettes).map(([k,v])=>[k,{...v}]));
   let chr=phase.chr.slice(),oam=[],ledger=[],reject=null;
   for(let slot=0;slot<ids.length;slot++){
    const id=ids[slot],d=descs[id];
    for(const type of [12,0]){
     const incoming=d.palettes[type];if(!incoming)continue;
     const q=palettes[type];
     const r=paletteReservation({...q,type,incoming,special:q.registered.slice(0,3),fourth:ids[3]??255,trial});
     if(!r.pass){reject={reason:'palette',slot,type};break;}
     q.count=r.count;q.registered=r.registered;
    }
    if(reject)break;
    const tiles=chrReservation(chr,d.chr);
    if(!tiles.pass){reject={reason:'chr',slot};break;}chr=tiles.final;
    if(d.oam){
     const visible=scanlineCapacity(oam,d.origins,d.oam);
     if(!visible.pass){reject={reason:visible.reason,slot};break;}
    }
    const widths=ledger.map(g=>g.width).concat(d.width),xs=appendProbe(widths);
    if(xs.length!==slot+1){reject={reason:'width',slot};break;}
    oam=oam.concat(d.origins);ledger.push({id,width:d.width,x:xs[slot].probeX});
   }
   if(!trial&&ledger.length)center(ledger.map(g=>g.width)).forEach((x,i)=>ledger[i].x=x);
   return {kept:ledger,reject};
  }
  const offer=attempt(raw,true);
  const match=attempt(offer.kept.map(g=>g.id),false);
  return {offer,match};
 };
}
module.exports={createPack};

},
"reinforcement-slot-observed":(module,exports,require)=>{
'use strict';
const {scanlineCapacity}=require('./position-allocator-observed.cjs');
// Native $97CF gate, then $9B58 finds a horizontal extent. These isolated
// predicates do not assert that browser HP and native live OAM change on
// identical frames; check that mapping before enabling reinforcement actors.
function probe(entrant,live){
 if(!Number.isInteger(entrant?.width)||entrant.width<1||entrant.width>28||
    !Array.isArray(live)||live.length>8||live.some(q=>!Number.isInteger(q?.x)||q.x<0||q.x>=32||!Number.isInteger(q.width)||q.width<1||q.width>30||!Array.isArray(q.origins)))
  throw RangeError('native occupied tile starts/widths required');
 if(entrant.oam>0){
  const fit=scanlineCapacity(live.flatMap(q=>q.origins),entrant.origins,entrant.oam);
  if(!fit.pass)return {accepted:false,reason:fit.reason};
 }
 const w=entrant.width;
 let x=15-((w-1)>>1);
 for(let i=0;i<29-w;i++){
  const blocked=live.some(o=>{
   const a=(o.x-w-1)&255;
   return o.x+o.width>=x&&(a>=32||a<x);
  });
  if(!blocked)return {accepted:true,tileX:x};
  const n=i+1;x+=n&1?n:-n;
 }
 return {accepted:false,reason:'width'};
}
module.exports=Object.freeze({probe});

},
"mera-observed":(module,exports,require)=>{
'use strict';
const {selectSlot,opponentMask}=require('./target-observed.cjs');
const {applyHit}=require('./physical-observed.cjs');
const eligibleDefender=new Set([0,3,5]); // explicit native unresistant refs
const byte=n=>{if(!Number.isInteger(n)||n<0||n>255)throw RangeError('Expected raw byte');return n;};
const prelim=draw=>7+((5*byte(draw))>>>8);
const damage=draw=>8+((6*byte(draw))>>>8);
const pickAllowed=(mp,status)=>byte(mp)>=2&&!(byte(status)&0x20);
function plan(formation,actor,targetRaw,prelimRaw,damageRaw){
 const caster=formation?.[actor];
 if(caster?.species!==7||!formation.every(u=>u&&u.hp>=0)||!caster.hp)return null;
 if(!pickAllowed(caster.mp,caster.status))return {kind:'reselect'};
 const mask=opponentMask(formation,actor),target=selectSlot(mask,byte(targetRaw));
 if(target===null||!eligibleDefender.has(formation[target].species))return null;
 const unusedPower=prelim(prelimRaw),hit=applyHit(formation[target].hp,damage(damageRaw));
 return {kind:'cast',actor,target,action:19,spell:'メラ',unusedPower,mpAfter:caster.mp-2,hit};
}
module.exports=Object.freeze({prelim,damage,pickAllowed,plan});

},
"mera-match-private":(module,exports,require)=>{
'use strict';
const {create}=require('./sampled-match-private.cjs');
const {nativeFixture}=require('./first-formations-private.cjs');
const {rawFixture}=require('./early-roster-observed.cjs');
const {profile,pickAccepted}=require('./action-slots-observed.cjs');
const {escapeEligible,propose}=require('./action-dispatch-private.cjs');
const {selectSlot}=require('./target-observed.cjs');
const {resolve:manusa}=require('./manusa-match-private.cjs');
const reinforcement=require('./reinforcement-slot-observed.cjs');
const M=require('./mera-observed.cjs');
// Scope of measured monster-vs-monster resistance and MP/target semantics.
// New defenders belong here only after their native rows are checked.
const targetClass0=new Set([0,1,2,3,4,5,6,8,10]);
const readyDefender=targetClass0; // all q18 top bits verified from original records
const {resistance}=require('./manusa-observed.cjs');
const casterProfile=profile(rawFixture(7)[7]);
function selectMera(draw,{heroLevel,mp,status}){
 const selected=pickAccepted(casterProfile,()=>draw('action-slot'),p=>{
  if(p.action===19){
   if(!M.pickAllowed(mp,status))return false;
   draw('mera-eligibility-target'); // original singleton opponent-side eligibility draw
   return true;
  }
  if(p.action===7)return escapeEligible(4,heroLevel);
  return p.action===2;
 });
 if(!selected)return {kind:'unverified'};
 return selected.action===19?{kind:'mera',selected}:{kind:'ordinary',monsterPath:true,selected,normalize:selected.action===7};
}
const spell='メラ';
function resolve(accepted,q,draw){
 if(accepted.kind!=='mera')return manusa(accepted,q,draw);
 const {actor,mask}=q.turn,units=q.units,caster=units[actor];
 if(caster.species!==7||!M.pickAllowed(caster.mp,caster.status))return null;
 const targetRaw=draw('mera-target',q),target=selectSlot(mask,targetRaw);
 if(target===null)return null;
 const defender=units[target],q18=defender.q18??(targetClass0.has(defender.species)?0:null);
 if(!Number.isInteger(q18)||q18<0||q18>255)return null;
 const p={...q,target};
 draw('mera-target-confirm',p); // native second selection, one fixed target
 const intermediate=draw('mera-prelim',p),factor=draw('mera-damage',p);
 return applyClass({actor,target,units,q18,intermediate,factor},()=>draw('mera-resistance',p));
}
function applyClass({actor,target,units,q18,intermediate,factor},raw){
 if(!Number.isInteger(q18)||q18<0||q18>255||!M.pickAllowed(units[actor].mp,units[actor].status))return null;
 M.prelim(intermediate);
 const points=M.damage(factor);
 const cls=q18>>>6,gate=resistance(cls,cls===1||cls===2?raw():undefined);
 const hit=gate.applied?require('./physical-observed.cjs').applyHit(units[target].hp,points):null;
 const status=units.map(u=>({mp:u.mp,q21:u.q21,status:u.status,blind:u.blind}));
 status[actor].mp=units[actor].mp-2;
 const hpAfter=units.map((u,i)=>i===target&&hit?hit.hp:u.hp);
 const frames=[{id:2,actor,target,spell,canPause:true,effectFollows:true},
  hit?{id:12,actor,target,spell,damage:hit.damage,canPause:true,...(hit.defeated?{defeated:true}:{})}:{id:18,actor,target,spell,canPause:true}];
 if(hit?.defeated)frames.push({id:13,actor,target,hide:target,canPause:true,...(hpAfter.filter(x=>x>0).length===1?{lastOpponent:true}:{})});
 return {verified:true,hpAfter,frames,status};
}
function supported(entries){
 if(!Array.isArray(entries)||entries.length<2||entries.length>4||
    entries.filter(u=>u?.species===7).length!==1||
    !entries.every(u=>u?.species===7||readyDefender.has(u?.species)))return false;
 return true;
}
function prepare(entries,heroLevel,byte,{geometry}={}){
 if(!supported(entries))return null;
 const active8=entries.some(e=>e.species===8);
 if(active8&&(!Array.isArray(geometry)||geometry.length!==entries.length||geometry.some(q=>!q)))return null;
 const row=id=>id===7?rawFixture(id):nativeFixture(id);
 return create({
  entries,byte,other:resolve,
  lookup(id){const [level,agi,attack,defense,maxHP,mp,q21]=row(id);return {level,agi,attack,defense,maxHP,mp,q21};},
  action(q,draw){
   const u=q.units[q.turn.actor],raw=row(u.species),sample=()=>draw('action-slot',q);
   const data={species:u.species,speciesLevel:raw[0],heroLevel,mp:u.mp,status:u.status,
    auxiliary:k=>draw(k,q),reinforcements:u.species===8&&active8?()=>reinforcement.probe(geometry[q.turn.actor],geometry.filter((_,i)=>q.roundEntry?.[i]?.hp>0)).accepted:null};
   return u.species===7?selectMera(purpose=>draw(purpose,q),data):propose(raw[7],sample,data);
  }
 });
}
module.exports=Object.freeze({supported,prepare,resolve,selectMera,applyClass});

},
"sleep-observed":(module,exports,require)=>{
'use strict';
const {selectSlot,opponentMask}=require('./target-observed.cjs');
const {resistance}=require('./manusa-observed.cjs');
const WAKE=Object.freeze([255,192,128,64]);
const byte=n=>{if(!Number.isInteger(n)||n<0||n>255)throw RangeError('Expected native byte');return n;};
function pickAllowed(mp,status){byte(mp);byte(status);return true;} // ID11 class0 bypasses MP/seal gate
function nativeClass(q20){return byte(q20)>>>6;}
function wakeStage(stage,draw){
 if(!Number.isInteger(stage)||stage<0||stage>3)throw RangeError('Expected native sleep stage');
 function n(x){return {stage:x,skips:true,text:x===null?28:27};}
 return byte(draw)<=WAKE[stage]?n(null):n(stage-1);
}
function cast(units,actor,draw,defense,rawResistance){
 if(units[actor]?.species!==11||!pickAllowed(units[actor].mp,units[actor].status))return {kind:'reselect'};
 const mask=opponentMask(units,actor),target=selectSlot(mask,byte(draw));
 if(target===null)return null;
 const u=units[target],mpAfter=units[actor].mp;
 if(u.sleepStage!=null)return {kind:'sleep',target,text:null,applied:false,mpAfter,drewResistance:false};
 const cls=nativeClass(defense),out=resistance(cls,cls===1||cls===2?rawResistance():undefined);
 return {kind:'sleep',target,text:out.applied?25:26,applied:out.applied,mpAfter,drewResistance:out.drew,
  stage:out.applied?3:null};
}
module.exports=Object.freeze({WAKE,pickAllowed,nativeClass,wakeStage,cast});

},
"sleep-match-private":(module,exports,require)=>{
'use strict';
const {create}=require('./sampled-match-private.cjs');
const {nativeFixture}=require('./first-formations-private.cjs');
const {rawFixture}=require('./early-roster-observed.cjs');
const {profile,pickAccepted}=require('./action-slots-observed.cjs');
const {propose}=require('./action-dispatch-private.cjs');
const {selectSlot}=require('./target-observed.cjs');
const {resolve:manusa}=require('./manusa-match-private.cjs');
const S=require('./sleep-observed.cjs');
// Native target resistance q20 is a different byte than Mera's q18 or
// Manusa's q21. Keep the first proven co-roster narrow.
const q20=Object.freeze({0:0x30,1:0x30,2:0x30,3:0x70,4:0x40,5:0x30,10:0x74});
const verifiedPeers=new Set([0,3,5]);
const casterProfile=profile(rawFixture(11)[7]);
const spell='ラリホー';
function selectSleep(draw,{mp,status}){
 const p=pickAccepted(casterProfile,()=>draw('action-slot'),({action})=>{
  const allowed=action===2||action===7||action===34&&S.pickAllowed(mp,status);
  if(allowed)draw('almiraj-eligibility-target'); // native ID11 class0 singleton
  return allowed;
 });
 if(!p)return {kind:'unverified'};
 return p.action===34?{kind:'laliho',selected:p}:{kind:'ordinary',monsterPath:true,selected:p,normalize:p.action===7};
}
function supported(entries){
 return Array.isArray(entries)&&entries.length>=2&&entries.length<=4&&
  entries.filter(u=>u?.species===11).length===1&&
  entries.every(u=>u?.species===11||verifiedPeers.has(u?.species));
}
function prepare(entries,heroLevel,byte){
 if(!supported(entries))return null;
 const stages=new Map();
 const row=id=>id===11?rawFixture(id):nativeFixture(id);
 return create({
  entries,byte,precacheFor:()=>true,
  lookup(id){const [level,agi,attack,defense,maxHP,mp,q21]=row(id);return {level,agi,attack,defense,maxHP,mp,q21};},
  action(q,draw){
   const {actor}=q.turn,u=q.units[actor],r=row(u.species);
   const d={species:u.species,speciesLevel:r[0],heroLevel,mp:u.mp,status:u.status};
   // Native selects the action before the sleep check at dispatch; keep that
   // consumption independent of whether the actor wakes or stays asleep.
   const chosen=u.species===11?selectSleep(k=>draw(k,q),d):propose(r[7],()=>draw('action-slot',q),d);
   return chosen;
  },
  onDispatch(accepted,q){const i=q.turn.actor;return stages.has(i)?{kind:'sleep-turn',stage:stages.get(i)}:accepted;},
  other(accepted,q,draw){
   const {actor,mask}=q.turn,units=q.units;
   const hpAfter=units.map(u=>u.hp);
   if(accepted.kind==='sleep-turn'){
    const check=S.wakeStage(accepted.stage,draw('sleep-wake',q));
    if(check.stage===null)stages.delete(actor);else stages.set(actor,check.stage);
    return {verified:true,hpAfter,frames:[{id:check.text,actor,target:actor,canPause:true}]};
   }
   if(accepted.kind!=='laliho')return manusa(accepted,q,draw);
   const targetRaw=draw('laliho-target',q),target=selectSlot(mask,targetRaw);
   if(target===null||!Object.hasOwn(q20,units[target].species))return null;
   const e=S.cast(units.map((u,i)=>({...u,sleepStage:stages.get(i)})),actor,targetRaw,q20[units[target].species],()=>draw('laliho-resistance',{...q,target}));
   if(e?.kind!=='sleep'||e.target!==target)return null;
   if(e.applied)stages.set(target,e.stage);
   const frames=[{id:2,actor,target,spell,canPause:true,...(e.text!=null?{effectFollows:true}:{})}];
   if(e.text!=null)frames.push({id:e.text,actor,target,spell,canPause:true});
   return {verified:true,hpAfter,frames};
  }
 });
}
module.exports=Object.freeze({supported,prepare,selectSleep,q20});

},
"early-roster-observed":(module,exports,require)=>{
'use strict';
// Independent, battle-only descriptor; does not constrain card/graphics.
const rows=Object.freeze({
 2:[2,5,12,8,10,0,48,[130,7,2,2,2,7,2,2]],
 6:[4,12,16,9,10,0,48,[135,2,5,2,7,5,2,2]],
 7:[4,13,11,15,23,10,4,[19,147,130,7,19,19,19,19]],
 8:[4,10,18,11,12,0,48,[130,2,2,8,2,8,2,8]],
 10:[4,10,20,9,17,0,52,[130,2,130,7,2,2,2,2]],
 11:[4,9,19,12,20,20,36,[7,2,135,2,2,34,2,34]],
 21:[9,14,36,18,25,20,112,[135,2,2,2,130,130,2,2]],
});
const full=new Set([2,10]);
function rawFixture(id){return rows[id]?rows[id].map(x=>Array.isArray(x)?x.slice():x):null;}
function knownFixture(id){return full.has(id)?rawFixture(id):null;}
module.exports=Object.freeze({rawFixture,knownFixture});

},
"regen-observed":(module,exports,require)=>{
'use strict';
// Rev 0A $B6E9–$B71C: arena's verified class-2 regeneration for ID 131.
// The native routine draws for each *living* unit, even at full HP.
function zombieHeal(hp,max,byte){
 if(![hp,max].every(Number.isInteger)||!Number.isInteger(byte)||byte<0||byte>255||hp<1||hp>max)
  throw RangeError('invalid regeneration input');
 return Math.min(max,hp+44+((byte*12)>>>8));
}
module.exports=Object.freeze({zombieHeal});

},
"enemy-damage-observed":(module,exports,require)=>{
'use strict';
// Native enemy ordinary attack arithmetic $ADE6; not the player path.
// The BB03 nibble source is $1C, while the AD63 source is its returned accumulator.
const word=x=>Number.isInteger(x)&&x>=0&&x<=1023;
const byte=x=>Number.isInteger(x)&&x>=0&&x<=255;
function profile(attack,defense){
 if(!word(attack)||!word(defense))throw RangeError('native 10-bit attack/defense required');
 const core=Math.max(0,attack-(defense>>>1)),floor=attack>>>3;
 return {core,floor,path:core>floor?'nibble32':floor<2?'parity':'scaled'};
}
function finalDamage(attack,defense,branchByte){
 if(!byte(branchByte))throw RangeError('native damage byte required');
 const {core,floor,path}=profile(attack,defense);
 if(path==='nibble32')return (core*(Math.min(153,Math.max(102,branchByte))>>>2))>>>6;
 if(path==='parity')return branchByte&1;
 return (floor*branchByte)>>>8;
}
function evaluate(attack,defense,{nibbleState,ad63}){
 const p=profile(attack,defense);
 if(p.path!=='nibble32'){
  const roll=ad63();return {...p,roll,amount:finalDamage(attack,defense,roll),blocks:0,logicalAd63:1};
 }
 for(let blocks=1;blocks<=64;blocks++){
  let roll=-112;
  for(let i=0;i<32;i++){const n=nibbleState();if(!byte(n))throw RangeError('native $1C byte required');roll+=n&15;}
  if(byte(roll))return {...p,roll,amount:finalDamage(attack,defense,roll),blocks,logicalAd63:0};
 }
 throw RangeError('native block rejection guard');
}
module.exports={profile,finalDamage,evaluate};

},
"position-allocator-observed":(module,exports,require)=>{
'use strict';

// Independently translated only the bank-2 horizontal placement portions.
// Input widths are native tile footprint widths, not cropped art pixels.
function width(w){if(!Number.isInteger(w)||w<1||w>28)throw RangeError('Unsupported native tile width');return w;}
function appendProbe(widths){
 if(!Array.isArray(widths)||widths.length>4)throw RangeError('Arena takes at most four single slots');
 let x=2,kept=[];
 for(const w of widths.map(width)){
  if(x+w>=31)break; // $9BE1: even equality is capacity failure
  kept.push({width:w,probeX:x});x+=w+1;
 }
 return kept;
}
function center(widths){
 if(!Array.isArray(widths)||widths.length<1||widths.length>4)throw RangeError('Expected remaining arena slots');
 const accepted=widths.map(width),span=accepted.reduce((a,b)=>a+b,accepted.length-1);
 if(span>=29)throw RangeError('Native final centering rejects span');
 let x=(32-span)>>1;
 return accepted.map(w=>{const out=x;x+=w+1;return out;});
}
function scanlineCapacity(existing,newOpaqueOrigins,declared=newOpaqueOrigins?.length){
 // The native check considers 8-pixel sprite blocks (not pixel opacity per
 // line), saturating when N>=9 in any tested rolling interval ($48..$C7).
 for(const ys of [existing,newOpaqueOrigins]){
  if(!Array.isArray(ys)||ys.some(y=>!Number.isInteger(y)||y<0||y>255))throw RangeError('Expected OAM y-coordinate bytes');
 }
 if(!Number.isInteger(declared)||declared<0||declared>64)throw RangeError('Expected declared OAM allocation units');
 if(existing.length+declared>64)return {pass:false,reason:'oam'};
 for(let y=0x48;y<0xc8;y++){
  const n=existing.concat(newOpaqueOrigins).filter(origin=>(origin-y&255)<8).length;
  if(n>=9)return {pass:false,reason:'scanline',y,n};
 }
 return {pass:true};
}
function paletteReservation({type,count,registered,incoming,special,wall,fourth,trial}){
 const bytes=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=255);
 if(![0,12].includes(type)||!Number.isInteger(count)||count<0||count>4||!bytes(registered,12)||
    !bytes(incoming,incoming?.length)||incoming.length%3||incoming.length<3||incoming.length>12||
    !bytes(special,3)||!bytes([wall,fourth],2))throw RangeError('Expected measured palette state');
 const pool=registered.slice(), indices=[];
 for(let off=0;off<incoming.length;off+=3){
  const tuple=incoming.slice(off,off+3);
  if(type===0&&count>0&&fourth!==255&&special.every(x=>x===wall)&&tuple[0]===wall){indices.push(0);continue;}
  let idx=0;
  while(idx<count&&!tuple.every((x,k)=>pool[3*idx+k]===x))idx++;
  if(idx===count){
   if(count===4)return {pass:false,at:off/3};
   // In mode ff, allocation is a trial: keep counts but do not copy
   // written triplets to the original palette registers.
   if(!trial)pool.splice(3*idx,3,...tuple);
   count++;
  }
  indices.push(idx);
 }
 return {pass:true,count,registered:pool,indices,packed:indices.reduce((r,x,i)=>r|x<<(2*i),0)};
}
function chrReservation(start,touches){
 if(!Array.isArray(start)||start.length!==2||start.some(n=>!Number.isInteger(n)||n<0||n>255)||
    !Array.isArray(touches)||touches.length!==2||touches.some(n=>!Number.isInteger(n)||n<0||n>256))throw RangeError('Expected two CHR lanes');
 // The increment in $9B14 may not wrap to zero. A rejected descriptor
 // does not commit either cursor to $04F3/$04F4.
 if(start.some((n,i)=>n+touches[i]>255))return {pass:false};
 return {pass:true,final:start.map((n,i)=>n+touches[i])};
}
module.exports={appendProbe,center,scanlineCapacity,paletteReservation,chrReservation};
},
"roster-gate":(module,exports,require)=>{
'use strict';
const seal=require('../arena/seal-match-private.cjs');
const {starterSpecies}=require('../arena/first-formations-private.cjs');
const basic=new Set(starterSpecies);
// Only native-confirmed class-0 defenders. Zero damage uses the original
// message and no HP change. Preserve a single genuine Mage.
const magic=new Set([0,1,2,3,4,5,6,7,8,10]);
const sleep=new Set([0,3,5,11]);
function qualify(ids){
 if(!Array.isArray(ids)||ids.length<2||ids.length>4)return false;
 if(ids.includes(48))return ids.join(",")==="48,54,54";
 if(ids.includes(14))return seal.supported(ids.map(species=>({species})));
 // Native traces cover own-kind cards; mixed traits still require confirmation.
 if(ids.includes(16)||ids.includes(13))return ids.every(x=>x===0||x===13||x===16);
 if(ids.includes(30))return ids.every(x=>x===0||x===30||x===32);
 if(ids.includes(19))return ids.every(x=>x===19);
 if(ids.includes(17))return ids.every(x=>x===0||x===17);
 if(ids.includes(61)||ids.includes(63))return ["62,67,61,63","62,67,61"].includes(ids.join(","));
 if(ids.includes(115)||ids.includes(116))return ids.every(id=>id===115||id===116);
 for(const id of [54,72,85])if(ids.includes(id))return ids.every(x=>x===id||(id===72&&x===70));
 if(ids.includes(64)||ids.includes(73))return ids.every(x=>x===64||x===73);
 if(ids.includes(51))return ids.every(x=>x===47||x===51);
 if(ids.includes(77))return ids.every(x=>x===70||x===77);
 if(ids.includes(47))return ids.every(x=>x===42||x===47);
 if(ids.includes(88)||ids.includes(92))return ids.every(x=>x===88||x===92);
 if(ids.includes(102))return ids.every(x=>x===102||x===104);
 if(ids.includes(117))return ids.every(x=>x===112||x===117);
 if(ids.includes(62)||ids.includes(67))return ids.every(x=>x===62||x===67);
 if(ids.includes(96))return ids.every(x=>x===96||x===104);
 if(ids.includes(112))return ids.every(x=>x===104||x===112);
 if(ids.includes(131))return ids.every(x=>x===131);
 if(ids.includes(11))return ids.filter(x=>x===11).length===1&&ids.every(x=>sleep.has(x));
 if(ids.includes(7))return ids.filter(x=>x===7).length===1&&ids.every(x=>magic.has(x));
 return ids.every(x=>basic.has(x));
}
module.exports=Object.freeze({qualify,species:[...new Set([14,...starterSpecies,7,11])]});

},
"lineup-runtime":(module,exports,require)=>{
'use strict';
const {createPack}=require('../arena/layout-core.cjs');
const {complete}=require('../arena/board-observed.cjs');
const {qualify}=require('./roster-gate.cjs');
function makeSampler({phases,desc,shape,levels},bounded,nativeBounded){
 const pack=createPack(desc,phases);
 const plans=new Map(), supported=new Set(Object.keys(shape).map(Number));
 function plan(level,garuda=false){
  const key=level*2+Number(garuda);
  if(plans.has(key))return plans.get(key);
  let prefix=levels.findIndex(n=>n>level);
  if(prefix<0)prefix=levels.length;
  const starts=new Map();
  for(let r=0;r<Math.max(1,prefix);r++){
   const base=Math.max(0,r-10);
   starts.set(base,(starts.get(base)||0)+1);
  }
  let total=0;const buckets=[];
  for(const [start,ways] of starts){
   const tokens=[];
   for(let i=start;i<start+10;i++){const id=i===9||i===25?0:i;if(id===48||id===50 ? garuda : supported.has(id))tokens.push(id);}
   if(tokens.length)buckets.push({start,ways,tokens,until:total+=ways*tokens.length**4});
  }
  if(!total)throw Error('no verified contenders for this arena');
  const out={total,buckets};plans.set(key,out);return out;
 }
 function entries(raw,phase,garuda=false){
  if((raw.includes(48)||raw.includes(50))&&(!garuda||raw.join(`,`)!==`48,54,54,50`))return null;
  const {offer,match}=pack(raw,phase);
  if(match.kept.length<2||match.kept.length!==offer.kept.length||match.kept.some((x,i)=>x.id!==offer.kept[i].id)||!qualify(match.kept.map(x=>x.id)))return null;
  return match.kept.map(({id,x})=>{
   const [dx,y,w,h]=shape[id],bounds=[8*x+dx,y,w,h];
   if(bounds[0]<0||bounds[0]+w>256||y+h>144)throw Error('wrong original spectator canvas');
   return {species:id,level:levels[id],bounds};
  });
 }
 function sample(level,clock,draw,venue){
  const phase=clock>=120?151:0, garuda=venue==='r154'&&level>=40;
  const {buckets,total}=plan(level,garuda);
  for(let k=0;k<96;k++){
   const p=bounded(draw,total);
   const {tokens}=buckets.find(x=>p<x.until);
   const raw=Array(4);for(let i=3;i>=0;i--)raw[i]=tokens[nativeBounded(draw,tokens.length)];
   const e=entries(raw,phase,garuda);if(!e)continue;
   const board=complete(e,n=>nativeBounded(draw,n));
   board.entries=board.entries.map((x,i)=>({...x,bounds:e[i].bounds}));
   return board;
  }
  throw Error('arena packing temporarily unavailable');
 }
 return Object.freeze({plan,entries,sample});
}
module.exports={makeSampler};

},
"lineups-data":(module,exports,require)=>{
module.exports={"desc":{"0":{"width":2,"palettes":{"0":[48,21,28]},"chr":[0,4],"origins":[],"oam":0},"1":{"width":4,"palettes":{"0":[48,39,18],"12":[15,16,15]},"chr":[3,16],"origins":[135,135,127],"oam":3},"2":{"width":5,"palettes":{"0":[54,38,48],"12":[15,21,15]},"chr":[1,20],"origins":[119],"oam":1},"3":{"width":5,"palettes":{"0":[23,6,40],"12":[48,49,15]},"chr":[2,17],"origins":[111,119],"oam":2},"4":{"width":4,"palettes":{"0":[21,43,18],"12":[48,17,15]},"chr":[2,12],"origins":[103,103,111,111],"oam":4},"5":{"width":5,"palettes":{"0":[48,41,38],"12":[21,15,15]},"chr":[3,20],"origins":[99,107,107],"oam":3},"6":{"width":3,"palettes":{"0":[48,41,26]},"chr":[0,6],"origins":[],"oam":0},"7":{"width":6,"palettes":{"0":[38,0,54],"12":[54,15,15]},"chr":[1,28],"origins":[127,127],"oam":2},"8":{"width":4,"palettes":{"0":[48,22,28],"12":[15,37,19]},"chr":[1,16],"origins":[92,92],"oam":2},"10":{"width":5,"palettes":{"0":[16,0,17],"12":[37,42,15]},"chr":[2,17],"origins":[111,119],"oam":2},"11":{"width":5,"palettes":{"0":[48,55,19],"12":[15,21,15]},"chr":[1,20],"origins":[119],"oam":1},"12":{"width":5,"palettes":{"0":[55,44,40],"12":[19,15,15]},"chr":[3,20],"origins":[99,107,107],"oam":3},"13":{"width":5,"palettes":{"0":[19,42,36],"12":[54,39,22]},"chr":[5,17],"origins":[115,123,112,116,124],"oam":5},"14":{"width":6,"palettes":{"0":[7,58,28],"12":[48,12,15]},"chr":[3,28],"origins":[120,120,103,111],"oam":4},"16":{"width":4,"palettes":{"0":[48,43,25],"12":[15,16,21]},"chr":[1,16],"origins":[92,92],"oam":2},"17":{"width":6,"palettes":{"0":[48,38,22],"12":[15,15,19]},"chr":[1,24],"origins":[111,111],"oam":2},"19":{"width":4,"palettes":{"0":[56,24,22],"12":[15,54,15]},"chr":[1,18],"origins":[111],"oam":1},"21":{"width":4,"palettes":{"0":[60,16,27],"12":[15,28,15]},"chr":[3,16],"origins":[135,135,127],"oam":3},"30":{"width":7,"palettes":{"0":[23,7,16],"12":[48,21,15]},"chr":[3,38],"origins":[102,110,110],"oam":3},"32":{"width":5,"palettes":{"0":[48,16,28],"12":[15,21,38]},"chr":[1,26],"origins":[95],"oam":1},"42":{"width":5,"palettes":{"0":[34,17,36],"12":[48,40,15]},"chr":[2,17],"origins":[111,119],"oam":2},"47":{"width":7,"palettes":{"0":[35,19,54],"12":[48,21,15]},"chr":[3,38],"origins":[102,110,110],"oam":3},"48":{"width":6,"palettes":{"0":[54,24,23],"12":[39,21,55]},"chr":[6,28],"origins":[103,111,109,119,119,127,127,125,125],"oam":9},"50":{"width":6,"palettes":{"0":[48,33,38],"12":[17,55,7]},"chr":[3,24],"origins":[127,127,98,106],"oam":4},"51":{"width":8,"palettes":{"0":[26,24,28],"12":[48,7,17]},"chr":[6,37],"origins":[95,119,94,102,110,110],"oam":6},"54":{"width":4,"palettes":{"0":[48,28,23],"12":[1,21,38]},"chr":[9,17],"origins":[105,105,105,97,97,113,121,113,121],"oam":9},"56":{"width":5,"palettes":{"0":[23,38,0],"12":[54,15,15]},"chr":[2,26],"origins":[97,100],"oam":2},"61":{"width":5,"palettes":{"0":[19,39,22],"12":[48,15,15]},"chr":[2,26],"origins":[97,100],"oam":2},"62":{"width":5,"palettes":{"0":[16,55,0],"12":[34,15,15]},"chr":[3,22],"origins":[119,94,94],"oam":3},"63":{"width":3,"palettes":{"0":[48,28,0],"12":[12,15,15]},"chr":[1,7],"origins":[127],"oam":1},"64":{"width":2,"palettes":{"0":[48,44,16]},"chr":[0,6],"origins":[],"oam":0},"66":{"width":7,"palettes":{"0":[48,16,44],"12":[56,37,15]},"chr":[2,32],"origins":[111,111],"oam":2},"67":{"width":6,"palettes":{"0":[49,0,18],"12":[15,15,27]},"chr":[1,24],"origins":[111,111],"oam":2},"70":{"width":8,"palettes":{"0":[55,24,28],"12":[48,21,15]},"chr":[2,40],"origins":[95,103],"oam":2},"72":{"width":6,"palettes":{"0":[59,42,55],"12":[26,53,34]},"chr":[3,24],"origins":[127,127,98,106],"oam":4},"73":{"width":4,"palettes":{"0":[19,36,38],"12":[48,28,15]},"chr":[2,12],"origins":[103,103,111,111],"oam":4},"77":{"width":8,"palettes":{"0":[21,18,42],"12":[55,16,19]},"chr":[6,37],"origins":[95,119,94,102,110,110],"oam":6},"85":{"width":6,"palettes":{"0":[54,12,16],"12":[48,21,23]},"chr":[6,24],"origins":[91,91,99,99,111,103,100,93],"oam":8},"88":{"width":8,"palettes":{"0":[48,0,39],"12":[55,21,15]},"chr":[2,40],"origins":[95,103],"oam":2},"92":{"width":9,"palettes":{"0":[16,23,7],"12":[55,38,48]},"chr":[9,51],"origins":[135,135,113,111,103,94,103,93,101,109],"oam":10},"96":{"width":7,"palettes":{"0":[44,28,26],"12":[48,18,15]},"chr":[2,32],"origins":[111,111],"oam":2},"102":{"width":8,"palettes":{"0":[16,0,55],"12":[21,0,16]},"chr":[3,49],"origins":[71,71,95],"oam":3},"104":{"width":2,"palettes":{"0":[48,14,22]},"chr":[0,4],"origins":[],"oam":0},"112":{"width":7,"palettes":{"0":[48,55,39],"12":[35,15,15]},"chr":[1,27],"origins":[111],"oam":1},"115":{"width":7,"palettes":{"0":[38,23,19],"12":[48,21,15]},"chr":[2,32],"origins":[111,111],"oam":2},"116":{"width":8,"palettes":{"0":[48,28,16],"12":[55,21,15]},"chr":[2,40],"origins":[95,103],"oam":2},"117":{"width":8,"palettes":{"0":[43,27,36],"12":[17,27,43]},"chr":[3,49],"origins":[71,71,95],"oam":3},"131":{"width":8,"palettes":{"0":[20,12,48]},"chr":[0,51],"origins":[],"oam":0}},"shape":{"0":[0,120,15,16],"1":[0,104,28,39],"2":[1,104,37,31],"3":[4,104,36,31],"4":[0,96,32,24],"5":[4,100,36,41],"6":[0,120,24,16],"7":[0,96,48,40],"8":[0,88,32,37],"10":[4,104,36,31],"11":[1,104,37,31],"12":[4,100,36,41],"13":[1,105,40,31],"14":[0,88,48,41],"16":[0,88,32,37],"17":[0,104,48,32],"19":[0,99,31,37],"21":[0,104,28,39],"30":[0,80,53,56],"32":[0,89,40,45],"42":[4,104,36,31],"47":[0,80,53,56],"48":[0,82,48,52],"51":[0,93,63,43],"54":[2,90,31,36],"56":[4,88,36,56],"61":[4,88,36,56],"62":[0,95,40,41],"63":[2,117,21,19],"64":[0,104,16,23],"66":[0,88,52,47],"67":[0,104,48,32],"70":[0,80,64,56],"72":[2,91,44,44],"73":[0,96,32,24],"77":[0,93,63,43],"85":[1,92,46,42],"88":[0,80,64,56],"92":[8,85,64,59],"96":[0,88,52,47],"102":[0,72,58,72],"104":[0,120,15,16],"112":[0,90,56,38],"115":[0,88,52,47],"116":[0,80,64,56],"117":[0,72,58,72],"131":[0,82,64,60]},"levels":[1,1,2,3,3,3,4,4,4,4,4,4,5,6,6,7,6,8,8,9,9,9,10,10,10,10,10,11,11,11,11,11,12,12,13,13,13,14,14,14,16,15,15,14,17,16,30,18,19,23,21,17,19,22,25,24,18,19,25,20,21,20,21,18,18,20,22,21,21,23,23,16,23,18,23,23,25,32,24,22,12,30,24,38,25,29,32,26,27,29,36,25,33,33,16,28,35,31,34,34,34,63,37,42,63,35,38,38,24,36,35,38,40,39,36,38,39,43,42,43,30,41,41,41,42,43,44,44,45,46,63,63,63,63],"phases":{"0":{"chr":[1,144],"palettes":{"0":{"count":1,"registered":[48,48,48,38,55,21,16,0,21,41,26,39],"special":[48,48,48],"wall":48},"12":{"count":0,"registered":[54,48,17,54,21,3,54,48,27,54,26,6],"special":[48,48,48],"wall":48}}},"151":{"chr":[1,144],"palettes":{"0":{"count":1,"registered":[33,33,33,23,39,6,0,15,6,25,10,23],"special":[33,33,33],"wall":33},"12":{"count":0,"registered":[54,48,17,54,21,3,54,48,27,54,26,6],"special":[33,33,33],"wall":33}}}}};
},
"timed-flow":(module,exports,require)=>{
'use strict';
// Frame clock layered over board transactions. No new purse mutations:
// only the controller beneath advances/settles a battle.
const autoDefaults=new Map([[1,23],[2,45],[12,69],[13,41],[18,67],[34,59],[47,67],[122,61]]);
function cadence(v){
 if(v.phase==='appearance')return 96;
 if(v.id===17||v.id===1&&v.entry?.criticalFollows)return 22;
 if(v.id===2&&v.entry?.spell==='ルカナン')return 26+(v.entry.nativeRukananPrelude||0);
 if(v.id===21)return 45;
 if(v.id===2&&v.entry?.spell==='メラ'&&v.entry?.effectFollows)return 21;
 if(v.id===2&&v.entry?.effectFollows)return 26;
 if(v.id===12&&v.entry?.defeated)return 49;
 if(v.id===13&&v.entry?.lastOpponent)return 27;
 return autoDefaults.get(v.id)||49;
}
function timed(base,{textInstant=false,heroName=()=>'',getText,timing,onDialogueVoice}={}){
 if(textInstant||typeof getText!=='function'||!timing?.create)return base;
 const reveal=timing.create({framesPerGlyph:1});
 let active=false,arrived=false,appearance=false,t0=0,age=0,readyAge=null,fingerprint='',impact=null;
 const watched=new Set(['arrival','appearance','battle']);
 const manual=new Set(['offer','receipt','notice','predictionText','predictionReply','leaveText','leaveReply','result','carryChoice','venueChoice','titleNotice']);
 function raw(){
  const v=base.state();
  return appearance&&v.phase==='arrival'?{...v,phase:'appearance'}:v;
 }
 function sync(){
  const v=raw(),copy=getText(v,heroName());
  // Frame zero is the same transition that produces the existing impact
  // cue. A separate clock prevents reopening a pause from replaying a hit.
  if(v.phase==='battle'&&v.id===12&&v.combatCue?.id===12&&v.entry?.damage>0&&
    Number.isInteger(v.entry.target)&&v.entry.target>=0&&v.entry.target<v.entries?.length&&impact?.seq!==v.combatCue.seq){
   impact={seq:v.combatCue.seq,target:v.entry.target,start:t0};
  }
  // Non-dialogue choice/list states use the message already revealed.
  const key=JSON.stringify([v.id,v.page,v.entry?.actor,v.entry?.target,v.entry?.damage,copy]);
  if(key!==fingerprint){
   fingerprint=key;age=0;readyAge=null;
   const delay=v.phase==='offer'&&v.page===0?9:v.phase==='receipt'&&v.page===0?11:0;
   reveal.sync(key,copy,{delay,carry:v.phase!=='appearance'});
  }
  return v;
 }
 function state(){
  const v=sync();
  const copy=getText(v,heroName());
  const lead=v.phase==='battle'&&v.id===2?v.entry?.nativeRukananPrelude||0:0;
  const ready=v.phase==='battle'?age>=lead+(v.id===12?7:4):v.phase==='appearance'?age>=52:reveal.done();
  let lines=reveal.lines();
  if(v.phase==='appearance')lines=age>=52?[]:copy.slice(0,Math.floor(age/5));
  if(v.phase==='battle'){
   // The native battle renderer writes lines in a burst; unlike a shop,
   // it does not type out one kana per frame.
   if(v.id===12||v.id===34||v.id===122)lines=age>=7?copy:copy.slice(0,v.entry?.critical?2:1);
   else if(v.id===17)lines=age>=4?copy:copy.slice(0,1);
   else if(v.id===13&&v.entry?.critical)lines=age>=4?copy:copy.slice(0,3);
   else lines=age>=lead+4?copy:[];
  }
  if(v.phase==='result'&&v.id===206)lines=age>=43?copy:age>=4?copy.slice(0,1):[];
  const presenting=(manual.has(v.phase)||watched.has(v.phase))&&active;
  // Match the normal battle's four-off/three-on pattern, for four cycles.
  const impactAge=impact?t0-impact.start:Infinity;
  const hitBlinkSlot=v.phase==='battle'&&v.id===12&&impact?.seq===v.combatCue?.seq&&
    impactAge>=0&&impactAge<28&&impactAge%7<4?impact.target:null;
  return {...v,age,ready,hitBlinkSlot,blink:ready&&manual.has(v.phase)&&v.phase!=='battle'&&((age/16|0)&1)===0,
   ...(presenting?{uiLines:lines}:{}) ,...(v.phase==='result'&&v.id===206?{showGold:age>=43}:{})};
 }
 function opening(kind){
  active=true;arrived=appearance=false;t0=0;age=0;fingerprint='';impact=null;reveal.clear();
  const out=base.opening(kind);sync();return out;
 }
 function arrivalDone(){
  if(arrived||base.state().phase!=='arrival')return false;
  arrived=appearance=true;age=0;t0=0;fingerprint='';reveal.clear();sync();return true;
 }
 function advance(key){
  const prior=raw();
  if(prior.phase==='arrival'||prior.phase==='appearance'){
   if(!arrived)return false;
   appearance=false;
  }
  const changed=base.handle(key);
  if(prior.phase==='carryChoice'&&base.state().phase==='choices'){arrived=appearance=false;impact=null;fingerprint='';reveal.clear();}
  const v=sync();
  if(prior.phase==='battle'&&v.phase==='battle'&&key==='a'&&changed)age=0;
  if(prior.phase==='leaveConfirm'&&v.phase==='battle'){age=0;t0=0;if(impact)impact.start=-Infinity;}
  return changed;
 }
 function handle(key){
  if(!active)return false;
  const v=sync();
  if(v.phase==='arrival'||v.phase==='appearance')return false;
  if(v.phase==='battle'){
   // Original default speed is autonomous. B is polled at message
   // boundaries; A neither issues a command nor fast-forwards combat.
   if(key!=='b'||v.id===1||v.id===2||age<(v.id===12?47:Math.max(1,cadence(v)-4)))return false;
  }else if(manual.has(v.phase)&&(!reveal.done()||v.id===206&&age<43))return false;
  const out=advance(key);
  if(raw().phase==='field')active=false;
  return out;
 }
 function tick(n=1,held=null){
  if(!active)return false;
  let changed=false;
  for(let frame=0;frame<n;frame++){
   const v=sync();
   if(v.phase==='field'||v.phase==='blocked')break;
   if(v.phase==='arrival')continue;
   // Arena prose has its own timed reveal, separate from the normal
   // field-dialogue renderer. Only newly printed NPC speech emits voice;
   // carried rows, menus, narrated battle results and drawing are silent.
   const speech=typeof onDialogueVoice==='function'&&manual.has(v.phase)&&(v.phase!=='result'||v.id===208);
   const before=speech?reveal.lines():null;
   age++;t0++;reveal.tick(1);
   if(speech&&reveal.lines().some((line,i)=>timing.glyphs(line)
     .slice(timing.glyphs(before[i]||'').length).some(ch=>!/^\s+$/u.test(ch))))
    onDialogueVoice();
   if(readyAge==null&&reveal.done())readyAge=age;
   if(v.phase==='offer'&&v.page===2&&reveal.done()||v.phase==='predictionText'&&reveal.done()){
    changed=advance('a')||changed;continue;
   }
   if(v.phase==='appearance'||v.phase==='battle'){
    if(v.phase==='battle'&&held==='b'&&v.id!==1&&v.id!==2&&age>=(v.id===12?47:cadence(v)-1)){
     changed=advance('b')||changed;continue;
    }
    if(age>=cadence(v)){changed=advance('a')||changed;continue;}
   }
   // Held A or B may move through prose once revealed but never purchases
   // or confirms anything, nor bypasses native wait/transition.
   if((held==='a'||held==='b')&&reveal.done()&&age>=2&&
     (v.phase==='offer'&&v.page<2||v.phase==='receipt'&&(v.page===0||age-(readyAge??age)>=60)||
      v.phase==='result'&&v.id!==208&&age>=96))changed=advance(held)||changed;
   if(raw().phase==='field'){active=false;break;}
  }
  return changed;
 }
 return Object.freeze({opening,handle,state,tick,arrivalDone});
}
module.exports=Object.freeze({timed,cadence});

},
"board-entry":(module,exports,require)=>{
'use strict';
const seal=require('../arena/seal-match-private.cjs');
const {create:makeFlow}=require('../arena/spectator-flow-private.cjs');
const {preparePacked}=require('../arena/first-formations-private.cjs');
const mage=require('../arena/mera-match-private.cjs');
const sleep=require('../arena/sleep-match-private.cjs');
const {makeSampler}=require('./lineup-runtime.cjs');
const {identify}=require('../arena/venue-private.cjs');
const {addNative}=require('../arena/wallet-observed.cjs');
const catalog=require('./lineups-data.cjs');
const {complete}=require('./board-observed.cjs');
const {qualify:normalCard}=require('./roster-gate.cjs');
// Special exhibition pairings: each passes the existing battle/geometry
// model at low, mid and high hero levels. No ancient/primordial indices.
const specialCards=Object.freeze([[47,56],[51,56],[42,51],[88,96],[30,73],[92,112],[115,117],[61,63],[51,63],[32,73],[92,116],[62,70],[47,63],[12,19],[32,64],[42,63],[54,96],[54,102],[67,85],[77,88],[77,96],[112,116],[30,64],[56,64],[62,66],[77,85],[77,116],[85,96],[92,96],[102,116],[16,19],[21,30],[47,73],[54,88],[54,92],[85,88],[96,112],[12,16],[21,73],[30,42],[30,47],[30,51],[32,63],[42,64],[42,73],[51,62],[51,72],[51,85],[54,77],[62,85],[92,102],[96,116],[102,112],[47,51],[30,32],[2,4],[3,6],[5,6],[64,73],[5,8],[3,5],[42,47],[66,70],[70,72],[2,3],[6,8],[8,10],[62,67],[0,1],[1,4],[4,5],[4,8],[42,56],[88,92],[13,21],[17,17,13],[2,104],[131,131,117],[48,54,54],[7,0],[11,5],[14,0]]);
// Extended exhibition ONLY: authored opponent-vs-opponent adaptation of
// native field action tables. Existing native spectator model is untouched.
const extendedPairs=Object.freeze([[25,27],[25,34],[27,34],[27,38],[34,38],[78,84],[78,91],[81,84],[81,91],[83,91],[83,84],[103,122],[103,124],[103,126],[122,124],[122,126],[124,126]]);
// Wave two adds only tested status/healing duel cards. Keep wave-one
// cards routed through their original model without changing their RNG.
const tacticalPairs=Object.freeze([[9,15],[9,23],[15,22],[22,23],[22,26],[23,29],[26,29],[37,39],[37,43],[39,40],[40,43],[40,71],[43,53],[53,57],[53,71],[57,71],[76,97],[76,99],[97,99],[99,105],[100,106],[100,109],[105,109],[106,110],[110,113],[46,99],[46,110],[113,118],[118,119],[118,121],[119,125],[121,125]]);
const extraTacticalPairs=Object.freeze([[18,20],[24,28],[31,33],[35,36],[41,44],[45,44],[49,108],[50,55],[58,59],[60,65],[68,69],[74,75],[79,74],[80,33],[82,93],[90,107],[94,50],[95,98],[101,123],[111,114]]);
const tacticalSpecies=new Set([...tacticalPairs,...extraTacticalPairs].flat());
const extendedSpecies=new Set([...extendedPairs,...tacticalPairs,...extraTacticalPairs].flat());
const exhibitionArt=id=>globalThis.DQ3ArenaArt?.[id]||globalThis.DQ3DebugMonsters?.portrait(id);
const {create:makeExhibitionMatch}=require('./sampled-match-private.cjs');
const {selectSlot:exTarget}=require('./target-observed.cjs');
const exBreaths=[['ひのいき',8,12,'fire'],['ほのお',35,45,'fire'],['はげしいほのお',80,100,'fire'],['つめたいいき',10,20,'ice'],['こごえるふぶき',40,60,'ice'],['かがやくいき',100,140,'ice']];
function exhibitionReady(id){
 const fact=globalThis.DQ3DebugMonsterFacts?.[id],art=exhibitionArt(id),row=globalThis.DQ3EnemyActions?.rows?.[id];
 return extendedSpecies.has(id)&&fact&&art?.rows?.length&&row&&globalThis.DQ3_ENEMY_NATIVE_STATS?.get(id)&&globalThis.DQ3BattleSpells?.catalog&&globalThis.DQ3BattleResistance?.grade;
}
function exhibitionMatch(entries,byte){
 if(entries.length!==2||entries.some(e=>!e.exhibition||!exhibitionReady(e.species)))return null;
 const actionTables=globalThis.DQ3EnemyActions,spells=globalThis.DQ3BattleSpells.catalog,resistance=globalThis.DQ3BattleResistance;
 const lookup=id=>{const [,maxHP,attack,defense,agi]=globalThis.DQ3DebugMonsterFacts[id],{level,mp}=globalThis.DQ3_ENEMY_NATIVE_STATS.get(id);return {level,maxHP,attack,defense,agi,mp,q21:0};};
 // This is a duel: calls and escape cannot be executed in a sealed arena;
 // reject those slots before drawing. Only complete attack/crit/breath/spell
 // paths are admitted. No status, healing or transformation approximations.
 return makeExhibitionMatch({entries,byte,lookup,nativeLowDamage:true,
  actionCount:(u,draw)=>actionTables.count({nativeId:u.species},()=>draw('ex-count',u)/256),
  action(q,draw){
   const u=q.units[q.turn.actor],row=actionTables.rows[u.species],weights=actionTables.weights[row[0]];
   const options=row.slice(2).map((op,i)=>({op,w:weights?.[i]??32})).filter(({op})=>{
    if([2,3].includes(op)||op>=10&&op<=15)return true;
    const spell=spells[actionTables.spellFor(op)];
    return spell&&['singleDamage','groupDamage','allDamage'].includes(spell.effect)&&u.mp>=spell.mp;
   });
   const total=options.reduce((n,o)=>n+o.w,0);
   if(!total)return {kind:'unverified'};
   let n=Math.floor(draw('ex-slot',q)*total/256),op=options.find(o=>(n-=o.w)<0).op;
   return op===2||op===3?{kind:op===3?'critical':'ordinary',monsterPath:true}:{kind:'ex-damage',op};
  },
  other(plan,q,draw){
   if(plan.kind!=='ex-damage')return null;
   const {actor,mask}=q.turn,target=exTarget(mask,draw('ex-target',q)),u=q.units[actor];
   if(target===null)return null;
   const b=exBreaths[plan.op-10],spell=spells[actionTables.spellFor(plan.op)];
   const [name,lo,hi,element]=b||[spell.name,spell.min,spell.max,spell.element];
   const raw=lo+Math.floor(draw('ex-damage',q)*(hi-lo+1)/256);
   const enemy={nativeId:q.units[target].species};
   const status=q.units.map(v=>({mp:v.mp,q21:v.q21,status:v.status,blind:v.blind}));
   if(!b&&u.mp!==255)status[actor].mp-=spell.mp;
   const damage=b?resistance.scale(enemy,element,raw,'breath'):resistance.resists(enemy,element,()=>draw('ex-resist',q)/256,spell.id)?0:raw;
   const hpAfter=q.units.map((v,i)=>i===target?Math.max(0,v.hp-damage):v.hp);
   const style=b?{breath:name}:{spell:name},frames=[{id:2,actor,target,...style,canPause:true,effectFollows:true},
    {id:damage?12:18,actor,target,...style,damage,canPause:true,defeated:!hpAfter[target]}];
   if(!hpAfter[target])frames.push({id:13,actor,target,hide:target,canPause:true,lastOpponent:true});
   return {verified:true,hpAfter,status,frames};
  }
 });
}
// Special-only, independent two-contestant tactical model. The same field
// action table feeds each actor; statuses expire, HP/MP are bounded, and
// a surviving stalemate is a draw after ten rounds (no invented winner).
function tacticalMatch(entries,byte){
 if(entries.length!==2||entries.some(e=>!e.tactical||!exhibitionReady(e.species)))return null;
 const ai=globalThis.DQ3EnemyActions, spells=globalThis.DQ3BattleSpells.catalog, res=globalThis.DQ3BattleResistance;
 const {spawnHP,criticalDamage,ordinaryDamageByte32,physicalDamage}=require('./physical-observed.cjs');
 const weak=require('./enemy-damage-observed.cjs'),{initiative}=require('./target-observed.cjs');
 const random=()=>{const x=byte();if(!Number.isInteger(x)||x<0||x>255)throw RangeError('duel byte');return x;};
 const roll=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1)/256),queue=[];
 const units=entries.map(e=>{const [name,maxHP,attack,defense,agi]=globalThis.DQ3DebugMonsterFacts[e.species],{mp}=globalThis.DQ3_ENEMY_NATIVE_STATS.get(e.species);
  return {nativeId:e.species,name,maxHP,hp:spawnHP(maxHP,random()),attack,baseDef:defense,defense,baseAgi:agi,agi,mp,maxMP:mp,rotation:0,status:{},guard:false};});
 let round=0,order=[],pending=0,outcome=null;
 const frame=(id,actor,target,extra={})=>queue.push({type:'text',id,actor,target,canPause:true,...extra});
 const note=(actor,target,...exLines)=>frame(18010,actor,target,{exLines:exLines.map(l=>l.replace(/[0-9]/g,n=>'０１２３４５６７８９'[n])).flatMap(l=>{const chars=[...l];return Array.from({length:Math.ceil(chars.length/22)},(_,i)=>chars.slice(i*22,i*22+22).join(''));})});
 const name=i=>units[i].name;
 function hit(a,t,damage,meta={}){
  const u=units[t];u.hp=Math.max(0,u.hp-damage);
  if(damage)frame(12,a,t,{damage,...meta,defeated:u.hp===0});
  else frame(meta.spell?18:122,a,t,{...meta,damage:0});
  if(!u.hp){frame(13,a,t,{hide:t,lastOpponent:true});outcome={kind:'winner',slot:a===t?1-a:a};}
 }
 function heal(a,spell){
  const u=units[a],amount=Math.min(u.maxHP-u.hp,spell.effect==='fullHeal'?u.maxHP:roll(spell.min,spell.max));u.hp+=amount;
  note(a,a,name(a)+'の　キズが　'+amount+'かいふくした！');
 }
 function resist(t,key,spell){
  // Poison/paralysis lack a separate measured FC resistance table; in
  // this extension use a fixed contest chance, never claim native parity.
  if(key==='poison'||key==='paralysis')return random()>=64;
  return res.resists(units[t],key,()=>random()/256,spell)===true;
 }
 function afflict(a,t,key,spell){
  const u=units[t];
  if(resist(t,key,spell)){note(a,t,name(t)+'には　きかなかった！');return;}
  if(key==='defenseDown'){u.defense=Math.max(0,Math.floor(u.defense/2));note(a,t,name(t)+'の　しゅびりょくが　さがった！');return;}
  if(key==='agilityDown'){u.agi=Math.max(1,Math.floor(u.agi/2));note(a,t,name(t)+'の　すばやさが　さがった！');return;}
  const duration={sleep:2,paralysis:2,poison:3,confuse:2,blind:3,seal:3}[key];
  if(!duration)return;
  u.status[key]=duration;
  const text={sleep:'は　ねむってしまった！',paralysis:'は　マヒした！',poison:'は　どくにおかされた！',confuse:'は　こんらんした！',blind:'は　まぼろしにつつまれた！',seal:'は　じゅもんを　ふうじられた！'}[key];
  note(a,t,name(t)+text);
 }
 function physical(a,t,op){
  const u=units[a],v=units[t],critical=op===3&&random()<64;
  frame(1,a,t,{criticalFollows:critical});
  if(critical)frame(17,a,t,{critical:true});
  if(!critical&&u.status.blind&&random()<160){frame(34,a,t);return;}
  let amount;
  if(critical)amount=criticalDamage(u.attack,random());
  else if(weak.profile(u.attack,v.defense).path!=='nibble32')amount=weak.finalDamage(u.attack,v.defense,random());
  else{
   let r=null;for(let i=0;i<64&&r===null;i++)r=ordinaryDamageByte32(Array.from({length:32},random));
   amount=physicalDamage(u.attack,v.defense,r??128);
  }
  if(v.guard)amount=Math.floor(amount/2);
  hit(a,t,amount,{critical});
  if(!outcome&&amount>0&&op>=4&&op<=6)afflict(a,t,['sleep','poison','paralysis'][op-4]);
 }
 function choose(a){
  const u=units[a],v=units[1-a],row=ai.rows[u.nativeId],w=ai.weights[row[0]];
  const valid=op=>{
   if(op>=0&&op<=6||op>=10&&op<=18)return true;
   const spell=spells[ai.spellFor(op)];
   if(!spell||u.status.seal||u.mp<spell.mp)return false;
   if(['heal','fullHeal'].includes(spell.effect))return u.hp<u.maxHP;
   if(['singleDamage','groupDamage','allDamage','deathSingle','deathGroup','defenseDown','defenseDownSingle','agilityDown','slow','sleep','seal','blind','confuse'].includes(spell.effect))return !v.status[spell.element];
   return false; // no escape, calls, revive, reflection, banish or self-destruction
  };
  if(row[0]===3){for(let i=0;i<8;i++){const op=row[2+(u.rotation++&7)];if(valid(op))return op;}return 0;}
  const choices=row.slice(2).map((op,i)=>({op,w:w[i]})).filter(v=>valid(v.op));
  const sum=choices.reduce((n,o)=>n+o.w,0);if(!sum)return 0;
  let n=Math.floor(random()*sum/256);return choices.find(o=>(n-=o.w)<0).op;
 }
 function action(a){
  const t=1-a,u=units[a],v=units[t];
  if(u.status.sleep||u.status.paralysis){note(a,a,name(a)+(u.status.sleep?'は　ねむっている。':'は　からだが　しびれている。'));return;}
  if(u.status.confuse){if(random()<128){note(a,a,name(a)+'は　こんらんしている！');return;}physical(a,t,2);return;}
  const op=choose(a);
  if(op===0){note(a,a,name(a)+'は　ようすを　みている。');return;}
  if(op===1){u.guard=true;note(a,a,name(a)+'は　みをまもっている。');return;}
  if(op<=6){physical(a,t,op);return;}
  if(op>=10&&op<=15){
   const [breath,lo,hi,element]=exBreaths[op-10];frame(2,a,t,{breath,effectFollows:true});hit(a,t,res.scale(v,element,roll(lo,hi),'breath'),{breath});return;
  }
  if(op>=16&&op<=18){
   const [breath,key]=[['あまいいき','sleep'],['どくのいき','poison'],['やけつくいき','paralysis']][op-16];
   frame(2,a,t,{breath,effectFollows:true});afflict(a,t,key);return;
  }
  const spell=spells[ai.spellFor(op)],self=['heal','fullHeal'].includes(spell.effect);
  if(u.mp!==255)u.mp-=spell.mp;
  frame(2,a,self?a:t,{spell:spell.name,effectFollows:true});
  if(self){heal(a,spell);return;}
  if(['singleDamage','groupDamage','allDamage'].includes(spell.effect)){
   const n=resist(t,spell.element,spell.id)?0:roll(spell.min,spell.max);hit(a,t,n,{spell:spell.name});return;
  }
  if(['deathSingle','deathGroup'].includes(spell.effect)){
   if(resist(t,'death',spell.id)){frame(18,a,t,{spell:spell.name});return;}
   v.hp=0;note(a,t,name(t)+'は　いきたえた！');frame(13,a,t,{hide:t,lastOpponent:true});outcome={kind:'winner',slot:a};return;
  }
  afflict(a,t,spell.element,spell.id);
 }
 function next(){
  while(!queue.length){
   if(outcome)return {type:'result',result:{...outcome}};
   if(!order.length&&!pending){
    if(round>=10){return {type:'result',result:{kind:'draw',slot:null}};}
    if(round){
     for(let i=0;i<2;i++){
      const u=units[i];
      if(u.status.poison){const dmg=Math.max(1,Math.floor(u.maxHP/16));u.hp=Math.max(0,u.hp-dmg);note(1-i,i,name(i)+'は　どくのダメージをうけた！');if(!u.hp){frame(13,1-i,i,{hide:i,lastOpponent:true});outcome={kind:'winner',slot:1-i};break;}}
      for(const k of Object.keys(u.status)){if(--u.status[k]<=0)delete u.status[k];}
      const base=[0,20,50,100][ai.regeneration(u)]??0;
      if(base&&u.hp&&u.hp<u.maxHP){const amount=Math.min(u.maxHP-u.hp,Math.floor(base*(.88+.24*random()/256)));u.hp+=amount;note(i,i,name(i)+'の　キズが　'+amount+'かいふくした！');}
     }
     if(outcome)continue;
    }
    round++;units.forEach(u=>u.guard=false);
    const scores=units.map(u=>initiative(u.agi,random()));order=scores[0]>scores[1]?[0,1]:[1,0];
    if(queue.length)break;
   }
   if(!order.length)continue;
   const a=order[0];if(!pending)pending=ai.count(units[a],()=>random()/256);
   action(a);if(--pending===0||units[a].status.sleep||units[a].status.paralysis){pending=0;order.shift();}
  }
  return queue.shift();
 }
 return {next};
}
// Ancient research contests are isolated from the four historical rosters.
// All chosen specimens use their actual field HP/ATK/DEF/AGI, resistances
// and supported field AI commands. Other specimens are deliberately not
// advertised until their full behavior is adapted to a two-monster duel.
const ancientVenue='muArenaAtlantis';
const ancientNormalPairs=Object.freeze([
 ['ゴーレム','メタルハンター'],
 ['デスマシーン','メタルドラゴン'],['キラーマジンガ','メタルドラゴン'],['デスマシーン','キラーマジンガ'],
 ['デビルアーマー','メカバーン'],['デビルアーマー','サイクロプス'],['メカバーン','サイクロプス']
]);
const ancientSpecialPairs=Object.freeze([
 ['アトラス','クロノス・ドラゴン'],['アトラス','メカバーン'],['クロノス・ドラゴン','デビルアーマー']
]);
const ancientNames=new Set([...ancientNormalPairs,...ancientSpecialPairs].flat());
const ancientSpecimen=e=>{
 const m=globalThis.DQ3AncientFoes?.byKey(e?.ancientKey);
 return m&&ancientNames.has(m.name)&&['proto','ancient'].includes(m.era)&&e.species===1000+Number(m.key.split('-').at(-1))?m:null;
};
function ancientCard(special,draw){
 const source=globalThis.DQ3AncientFoes, choices=(special?ancientSpecialPairs:ancientNormalPairs).filter(p=>p.every(n=>source?.get(n)?.sprite?.rows?.length));
 if(!choices.length)throw Error('ancient specimens unavailable');
 const ids=choices[nativeBounded(draw,choices.length)],models=ids.map(n=>source.get(n));
 // The shared odds board receives temporary native IDs only; no ancient
 // ID passes the historical packer or changes its existing RNG rules.
 const placeholder=models.map((m,i)=>({species:i,level:Math.min(63,20+(m.era==='ancient'?15:0)+m.tier*5)}));
 const card=complete(placeholder,n=>nativeBounded(draw,n)),span=models.reduce((n,m)=>n+m.sprite.w,8);
 let x=Math.floor((256-span)/2);
 card.entries=card.entries.map((e,i)=>{
  const m=models[i],a=m.sprite,entry={...e,species:1000+Number(m.key.split('-').at(-1)),ancientKey:m.key,name:m.name,bounds:[x,136-a.h,a.w,a.h]};
  x+=a.w+8;return entry;
 });
 return card;
}
function ancientMatch(entries,draw){
 if(entries.length!==2||entries.some(e=>!ancientSpecimen(e)))return null;
 const source=globalThis.DQ3AncientFoes,res=globalThis.DQ3BattleResistance,rand=()=>byte(draw())/256,
  roll=(a,b)=>a+Math.floor(rand()*(b-a+1)),queue=[];
 const units=entries.map(e=>{
  const m=ancientSpecimen(e),group=source.encounter([m],'arena',185).groups[0],member=group.members[0];
  return {...member,id:m.key+':0',name:m.name,attack:group.attack,defense:group.defense,agility:group.agility,guard:false};
 });
 let round=0,order=[],outcome=null;
 const frame=(id,actor,target,extra={})=>queue.push({type:'text',id,actor,target,canPause:true,...extra});
 const note=(a,t,line)=>frame(18010,a,t,{exLines:[...line].reduce((rows,c,i)=>{if(i%22===0)rows.push('');rows[rows.length-1]+=c;return rows;},[])});
 const hit=(a,t,amount,meta={})=>{
  const v=units[t],damage=Math.max(0,Math.floor(amount*(v.guard?.5:1)));
  v.hp=Math.max(0,v.hp-damage);
  if(damage)frame(12,a,t,{damage,...meta,defeated:!v.hp});
  else frame(meta.breath||meta.spell?18:122,a,t,meta);
  if(!v.hp){frame(13,a,t,{hide:t,lastOpponent:true});outcome={kind:'winner',slot:a};}
 };
 function action(a,index){
  const t=1-a,u=units[a],v=units[t],op=source.rules.enemyAction({actor:u,turn:round,actionIndex:index,rng:rand});
  switch(op?.type){
   case 'physical-only':case 'sweep':case 'critical':case 'multi-strike':{
    const hits=op.type==='multi-strike'?op.hits:1;
    for(let i=0;i<hits&&!outcome;i++){
      const critical=op.type==='critical';
      frame(1,a,t,{criticalFollows:critical});
      if(critical)frame(17,a,t,{critical:true});
      const base=critical?u.attack:Math.max(1,u.attack/2-v.defense/4)*(op.ratio??1);
      const amount=roll(Math.max(1,Math.floor(base*.875)),Math.max(1,Math.ceil(base*1.125)));
      hit(a,t,amount,{critical});
    }
    break;
   }
   case 'element-wave':case 'breath':{
    const amount=roll(op.power[0],op.power[1]);
    frame(2,a,t,{breath:op.name,effectFollows:true});
    hit(a,t,res.scale(v,op.element,amount,op.type==='breath'?'breath':'technique'),{breath:op.name});
    break;
   }
   case 'guard':u.guard=true;note(a,a,u.name+'は　みを　まもっている。');break;
   case 'wait':note(a,a,u.name+'は　ようすを　みている。');break;
   default:throw Error('Unsupported ancient duel action '+op?.type);
  }
 }
 function next(){
  while(!queue.length){
   if(outcome)return {type:'result',result:{...outcome}};
   if(!order.length){
    if(round>=20)return {type:'result',result:{kind:'draw',slot:null}};
    round++;units.forEach(u=>u.guard=false);
    const scores=units.map(u=>u.agility*roll(128,255));
    order=scores[0]>scores[1]?[0,1]:[1,0];
   }
   const a=order.shift(),count=source.rules.enemyActionCount(units[a],rand,round)??1;
   for(let i=0;i<count&&!outcome;i++)action(a,i);
  }
  return queue.shift();
 }
 return {next,view:()=>({round,units:units.map(u=>({...u}))})};
}
const titleNames=Object.freeze({r72:'ロマリアのおうしゃ',r135:'イシスのおうしゃ',r153:'サマンオサのおうしゃ',r154:'メルキドのおうしゃ',muArenaAtlantis:'しけんのめいじん'});
const venueBits=Object.freeze({r72:1,r135:2,r153:4,r154:8,muArenaAtlantis:16});
function specialCard(venue,seen,draw){
 const caps={r72:12,r135:24,r153:40,r154:63},mins={r72:0,r135:13,r153:25,r154:38};
 const known=new Set(seen||[]);
 const eligible=[...specialCards,...extendedPairs.filter(ids=>ids.every(exhibitionReady)),...tacticalPairs.filter(ids=>ids.every(exhibitionReady)),...extraTacticalPairs.filter(ids=>ids.every(exhibitionReady))].filter(ids=>Math.max(...ids.map(i=>catalog.levels[i]))<=caps[venue]);
 // Prefer unseen species; venue's own strength band is the secondary
 // tiebreak. When the bestiary is exhausted the exhibition still runs.
 const rank=ids=>[...new Set(ids)].filter(id=>!known.has(id)).length*100+
   Number(Math.max(...ids.map(i=>catalog.levels[i]))>=mins[venue])*10+Number(!normalCard(ids));
 const best=Math.max(...eligible.map(rank)),choices=eligible.filter(ids=>rank(ids)===best);
 const ids=choices[nativeBounded(draw,choices.length)];
 const entries=ids.map((id,i)=>{
  if(extendedSpecies.has(id)){
   const a=exhibitionArt(id),name=globalThis.DQ3DebugMonsterFacts[id][0];
   return {species:id,level:catalog.levels[id],name,exhibition:true,...(tacticalSpecies.has(id)?{tactical:true}:{}),bounds:[i===0?40:144,a.baseY,a.w,a.rows.length]};
  }
  const [dx,y,w,h]=catalog.shape[id],x=(ids.length===2?(i===0?48:144):16+i*80);
  return {species:id,level:catalog.levels[id],bounds:[x+dx,y,w,h]};
 });
 const card=complete(entries,n=>nativeBounded(draw,n));
 card.entries=card.entries.map((e,i)=>entries[i].exhibition?({...e,name:entries[i].name,exhibition:true,...(entries[i].tactical?{tactical:true}:{}),bounds:entries[i].bounds}):({...e,bounds:entries[i].bounds}));
 return card;
}
const {timed}=require('./timed-flow.cjs');
function byte(v){if(!Number.isInteger(v)||v<0||v>255)throw RangeError('arena expects a byte');return v;}
function bounded(draw,n){
 if(n===0)return 0;
 if(!Number.isInteger(n)||n<0||n>0x1000000)throw RangeError('arena invalid bound');
 if(n===1){byte(draw());return 0;}
 const base=n<256?256:n<65536?65536:0x1000000;
 const limit=base-base%n;
 let x=0;
 for(let i=0;i<64;i++){
  x=byte(draw());if(base>256)x=x*256+byte(draw());if(base>65536)x=x*256+byte(draw());
  if(x<limit)return x%n;
 }
 return x%n;
}
function nativeBounded(draw,n){
 if(n<=0)return 0;
 const mask=2**(Math.floor(Math.log2(n))+1)-1;
 let x=0;
 for(let i=0;i<64;i++){x=byte(draw())&mask;if(x<n)return x;}
 return x%n;
}
const {sample:lineup}=makeSampler(catalog,bounded,nativeBounded);
function create({venue,readGold,commitGold,exposedLevel,rngByte,clock,comparisonOnly=true,specialEnabled=false,readEncountered=()=>[],canSpecial=()=>false,onSpecialReady=()=>{},onSpecialPlay=()=>{},onSpecialWin=()=>false,textInstant=false,heroName=()=>'',onDialogueVoice}){
 if(venue===ancientVenue&&comparisonOnly)return null;
 if(!['r72','r154','r135','r153',ancientVenue].includes(venue)||[readGold,commitGold,exposedLevel,rngByte,clock].some(f=>typeof f!=='function'))return null;
 const level=()=>Math.max(1,Math.min(99,Number(exposedLevel())||1))|0;
 // Regional stakes are an optional extension; retain the original 99
 // cap for monster selection and odds regardless of expanded hero levels.
 const stakeMultiplier=comparisonOnly?2:({r72:2,r135:5,r153:10,r154:20,muArenaAtlantis:20})[venue];
 const maxStakeLevel=comparisonOnly?99:255;
 const stakeLevel=()=>Math.max(1,Math.min(maxStakeLevel,Number(exposedLevel())||1))|0;
 const special=!comparisonOnly&&specialEnabled,ancient=venue===ancientVenue;
 const flow=makeFlow({readGold,commitGold,exposedLevel:level,stakeMultiplier,stakeLevel,maxStakeLevel,allowCarry:!comparisonOnly,maxGold:9999999,
  ...(special?{loadSpecialCard:()=>ancient?ancientCard(true,rngByte):specialCard(venue,readEncountered(),rngByte),canSpecial,onSpecialReady,onSpecialPlay,onSpecialWin,specialTitle:titleNames[venue]}:{}),
  loadCard:()=>ancient?ancientCard(false,rngByte):lineup(level(),Number(clock())||0,rngByte,venue),
  ...(ancient?{isValidSpecies:e=>!!ancientSpecimen(e)}:{}),
  winningGold:(old,nominal)=>comparisonOnly&&old<=99999?addNative(old,nominal):Math.min(9999999,old+nominal),
  allocateMatch:entries=>{
   if(ancient)return ancientMatch(entries,rngByte);
   if(entries.every(e=>e.tactical))return tacticalMatch(entries,rngByte);
   if(entries.every(e=>e.exhibition))return exhibitionMatch(entries,rngByte);
   if(entries.some(e=>e.species===14))return seal.prepare(entries,level(),rngByte);
   const geometry=entries.map(e=>{
    const d=catalog.desc[e.species],shape=catalog.shape[e.species];
    if(!d||!shape||!Array.isArray(e.bounds))return null;
    const x=(e.bounds[0]-shape[0])/8;
    return Number.isInteger(x)?{...d,x}:null;
   });
   return (entries.some(e=>e.species===11)?sleep.prepare:entries.some(e=>e.species===7)?mage.prepare:preparePacked)(entries,level(),rngByte,{geometry});
  }});
 return timed(flow,{textInstant,heroName,getText:globalThis.DQ3ArenaUI?.copy,timing:globalThis.DQ3DialogueTiming,onDialogueVoice});
}
module.exports=Object.freeze({create,identify,titleNames,venueBits,specialCards,extendedPairs,tacticalPairs,extraTacticalPairs,ancientNormalPairs,ancientSpecialPairs,ancientMatch});

}};
const cache=Object.create(null);
const rq=ref=>{
 const name=ref.split('/').at(-1).replace(/\.cjs$/,'');
 if(cache[name])return cache[name].exports;
 if(!Object.hasOwn(factory,name))throw Error('Unknown arena module '+name);
 let m={exports:{}};cache[name]=m;factory[name](m,m.exports,rq);return m.exports;
};
globalThis.DQ3ArenaBoard=rq('board-entry');
})();
