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
