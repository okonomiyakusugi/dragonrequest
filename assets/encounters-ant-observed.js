/* Narrowly matches observed p18/p19 solo steps north of Baharata.
 * A native draw not in the certified opening layouts is terminal. */
((g)=>{'use strict';
const facts=Object.freeze({nativeId:42,id:'ant',name:'アントベア',attack:69,defense:45,agility:10,experience:110,gold:25});
const codes=Object.freeze([2,7,2,2,2,2,2,2]);
const positions3=Object.freeze([60,108,156]);
const positions4=Object.freeze([36,84,132,180]);
const byte=rng=>Math.floor(rng()*256);
function scope(q){
 return q?.room==='surface'&&q.y===148&&([107,113,114].includes(q.x)||q.hunterFlyModel===true&&[106,110].includes(q.x))&&q.terrain===3&&(q.night===false||q.night===true&&q.x===107)&&!q.aboard&&!q.airborne&&!q.encounterAttractor&&q.heroLead===true;
}
function create({basis=g.DQ3NativeEncounters,assets=g.DQ3MidEncounters,rng=Math.random}={}){
 const next=()=>byte(rng);
 return Object.freeze({step(q){
  if(!scope(q))return {kind:'outside'};
  const c={world:'upper',x:q.x,y:q.y,terrain:q.terrain,night:q.night};
  const profile=basis.profile(c);
  if(profile!==(q.x<=110?18:19))return {kind:'outside'};
  if((q.storyLate&128)||(q.storyBaramos&144)===128)return {kind:'miss',stage:'story-suppressed'};
  const {outer,rate}=basis.gate(profile,c);
  if(outer!==256||rate!==(c.night?19:15))return {kind:'unhandled'};
  if(next()>=rate)return {kind:'miss',stage:'inner'};
  let budget=8192;const limited=Symbol('draw-budget');
  let raw;
  try{raw=basis.formation(profile,c,()=>{if(--budget<0)throw limited;return next();});}
  catch(e){if(e===limited)return {kind:'unhandled'};throw e;}
  if(profile===18&&q.x!==107){
   if(raw.length!==2||raw[0].id!==42||raw[1].id!==38||raw.some(u=>u.count!==1))return {kind:'unhandled',raw};
   const base=assets.spawn('baharata-approach-fly');
   const groups=base.groups.map((group,i)=>{
    const nativeId=i?38:42,maxHp=i?30:50,mp=i?10:0;
    next();const hp=maxHp-(((1+(maxHp>>2))*next())>>8);
    return {...group,nativeId,members:[{...group.members[0],nativeId,hp,maxHp,mp,maxMp:mp}]};
   });
   return {kind:'battle',raw,encounter:{...base,groups,source:{...base.source,xy:[q.x,q.y],nativeProfile:18}}};
  }
  if(profile===19&&q.x===114&&raw.length===2&&raw[0].id===42&&raw[1].id===37&&raw.every(v=>v.count===1)){
   const base=assets.spawn('baharata-approach-mage');
   const groups=base.groups.map((group,i)=>{
    const nativeId=i?37:42,maxHp=i?40:50,mp=i?10:0;
    next();const hp=maxHp-(((1+(maxHp>>2))*next())>>8);
    return {...group,nativeId,experience:i?92:110,gold:i?20:25,members:[{...group.members[0],nativeId,hp,maxHp,mp,maxMp:mp}]};
   });
   return {kind:'battle',raw,encounter:{...base,groups,source:{...base.source,xy:[q.x,q.y],nativeProfile:19}}};
  }
  if(raw.length!==1||raw[0].id!==42||!(profile===18?[3]:[3,5]).includes(raw[0].count))return {kind:'unhandled',raw};
  const x=raw[0].count===3?positions3:positions4, positions={};
  const members=x.map((n,i)=>{
    const id='ant:'+i;positions[id]=[n,104];
    next();const hp=50-((13*next())>>8);
    return {id,nativeId:42,hp,maxHp:50,mp:0,maxMp:0};
  });
  return {kind:'battle',raw,encounter:{id:'baharata-rev0a-ant-'+x.length,groups:[{...facts,members}],positions,enemyArt:assets,
   evidence:'FC Rev0A p'+profile+' 原作照合済み編成・配置・初期HP、逃走候補。通常戦全体や地域全体の一致は未確認。'}};
 }});
}
function prepare(e){
 const antOnly=['baharata-rev0a-ant-3','baharata-rev0a-ant-4'].includes(e?.id)&&e.groups.length===1&&e.groups[0].nativeId===42;
 const mixed=e?.id==='baharata-approach-fly'&&e.source?.nativeProfile===18&&
   e.groups?.length===2&&e.groups[0].nativeId===42&&e.groups[1].nativeId===38&&e.groups.every(a=>a.members.length===1);
 if(!antOnly&&!mixed)return null;
 const upcoming=new Map(),active=a=>a.hp>0&&a.condition!=='dead';
 return {reserveEnemy({foes,rng}){
  upcoming.clear();
  for(const a of foes)
   if(a.nativeId===42&&active(a)&&!Number.isInteger(a.battleSleep)&&!a.battleConfused&&!['sleep','asleep','paralyzed','confused'].includes(a.condition)){
    upcoming.set(a.id,{type:codes[byte(rng)>>5]===7?'flee':'attack'});
   }
 },enemyAction({actor}){return actor.nativeId===42?upcoming.get(actor.id)??{type:'attack'}:null;}};
}
g.DQ3BaharataAntCandidate=Object.freeze({create,scope,prepare});
})(globalThis);
/* FC Rev0A profile 19: measured solo encounter. Other situations use ordinary battle rules. */
;((g)=>{'use strict';
const w=[2,4,6,8,10,12,14,200], codes=[7,2,2,2,22,22,49,49], byte=r=>Math.floor(r()*256);
function slot(d,m){
 let n=7,b=0,end=0;
 for(let i=0;i<8;i++)if(m&(1<<i))b+=Math.floor(w[i]/n--);
 for(let i=0;i<8;i++)if(!(m&(1<<i))){end+=w[i]+b;if(d<end||((255^m)>>(i+1))===0)return i;}
 return -1;
}
const bad=a=>a.condition&&a.condition!=='normal'||a.battleDarkness||a.battleSeal||a.spellSilenced||a.battleSleep!=null||a.battleConfused||a.battleIron;
const damage=(r,g)=>(16+(r>>5))>>(g?1:0),heal=(hp,r)=>Math.min(40,hp+30+((10*r)>>8));
function create(e,base){
 if(e?.id!=='baharata-approach-mage'||e.source?.nativeProfile!==19||e.source?.xy?.join()!=='114,148'||e.groups?.map(a=>a.nativeId+'x'+a.members.length).join()!=='42x1,37x1'||!base?.validate||!base?.cast)return null;
 const plans=new Map(),failed=new Set(),ticket={};
 const own=c=>c.caster?.nativeId===37&&c.caster.side==='enemy'&&c.enemyPower===ticket&&['hyado','hoimi'].includes(c.spellId);
 const spell=id=>({id,name:id==='hyado'?'ヒャド':'ホイミ',mp:3});
 return {reserveBeforeInitiative:true,reserveEnemy({foes,party,rng,commands}){
  plans.clear();if(party.length!==1||party[0].id!=='hero'||!party[0].hp||bad(party[0])||commands?.length!==1||!['attack','defend'].includes(commands[0].type)||foes.some(a=>a.hp>0&&bad(a)))return;
  for(const a of foes){if(!a.hp)continue;
   if(a.nativeId===42){plans.set(a.id,{type:byte(rng)>>5===1?'flee':'attack'});continue;}
   let mask=0;
   for(let i=0;i<8;i++){const j=slot(byte(rng),mask),act=codes[j];mask|=1<<j;
    if(act===2||act===7&&party[0].level>19){plans.set(a.id,{type:act===7?'flee':'attack'});break;}
    if((act===22||act===49&&a.hp*2<a.maxHp)&&(a.mp>=3||!failed.has(a.id))){plans.set(a.id,{type:'spell',id:act===22?'hyado':'hoimi',power:ticket});break;}
   }
  }
 },enemyAction({actor}){const o=plans.get(actor.id);plans.delete(actor.id);return o??null;},
 spells:{...base,validate(c){return own(c)?{ok:true,spell:spell(c.spellId)}:base.validate(c);},cast(c){
  if(!own(c))return base.cast(c);
  const a=c.caster,hy=c.spellId==='hyado',sp=spell(c.spellId),mp=a.mp>=3?3:0;
  a.mp-=mp;const meta={actor:a.id,spell:sp.id,name:sp.name,spellName:sp.name,cost:mp,mp,remainingMp:a.mp};c.emit('spell-cast',meta);
  if(!mp){failed.add(a.id);c.emit('spell-fail',{...meta,reason:'mp'});return {ok:false,spent:0,reason:'mp'};}
  const t=hy?c.groups.find(x=>x.id==='party')?.members.find(x=>x.hp>0):a;
  if(!t)return {ok:true,spent:mp,affected:[]};
  c.rng();c.rng();
  if(hy){const raw=damage(byte(c.rng),false),n=base.observedSpellDamage?.(t,raw,c.round??1,'ice',c.guardedTargets)??(c.guardedTargets?.has(t.id)?Math.floor(raw/2):raw);t.hp=Math.max(0,t.hp-n);c.emit('spell-damage',{...meta,target:t.id,damage:n,amount:n,remainingHp:t.hp});if(!t.hp){t.condition='dead';c.emit('knockout',{actor:t.id,spell:sp.id});}}
  else{c.rng();c.rng();c.rng();const h=heal(t.hp,byte(c.rng)),n=h-t.hp;t.hp=h;c.emit('spell-heal',{...meta,target:t.id,amount:n,healed:n,remainingHp:t.hp});}
  return {ok:true,spent:mp,affected:[t.id]};
 }}};
}
g.DQ3P19Mage=Object.freeze({chooseSlot:slot,damage,heal,create});
})(globalThis);
