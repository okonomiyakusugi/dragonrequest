/* Rev0A Cape Cave: only native-witnessed opening; unresolved draws stay terminal. */
(function(g){'use strict';
 const scope=w=>w?.room==='r45'&&!w.aboard&&!w.airborne&&!w.flying;
 const paletteChanged=(old,next)=>Number.isInteger(old)&&Number.isInteger(next)&&!!((old^next)&32);
 function create(basis=g.DQ3NativeEncounters,{rng=Math.random}={}){
  if(typeof basis?.formation!=='function'||!basis.art||!basis.stats)return null;
  const next=()=>Math.floor(rng()*256);
  return {step(w){
   if(!scope(w))return {kind:'outside'};
   if((w.storyLate&128)||(w.storyBaramos&144)===128)return {kind:'miss',stage:'story-suppressed'};
   const ctx={world:'upper',room:45,x:w.x,y:w.y,terrain:w.terrain,night:w.night,
    encounterBoost:w.encounterBoost,encounterAttractor:w.encounterAttractor};
   const profile=basis.profile(ctx);if(profile!==65)return {kind:'unhandled',reason:'profile'};
   const {outer,rate}=basis.gate(profile,ctx)||{};
   // Only the normal rate has an actual controller trace. Draw no replacements.
   if(outer!==256||rate!==10)return {kind:'unhandled',reason:'encounter-gate'};
   if(next()>=rate)return {kind:'miss',stage:'inner'};
   let remaining=8192;const budget=Symbol();
   let raw;
   try{raw=basis.formation(profile,ctx,()=>{if(--remaining<0)throw budget;return next();});}
   catch(e){if(e===budget)return {kind:'unhandled',reason:'rng-budget'};throw e;}
   const sig=raw.map(r=>r.id+'x'+r.count).join('+');
   const specs={
    '2x2':[[2,[81,129],104]],
    '2x3':[[2,[57,105,153],104]],
    '0x4':[[0,[80,104,128,152],120]],
    '0x5':[[0,[72,96,120,144,168],120]],
    '1x5':[[1,[48,88,128,168],104]],
    '1x7':[[1,[48,88,128,168],104]],
    '0x1+2x1':[[0,[96],120],[2,[121],104]],
    '2x1+0x1':[[2,[97],104],[0,[144],120]]
   };
   const spec=specs[sig];
   if(!spec)return {kind:'unhandled',reason:'allocator-layout',raw};
   const positions={},art={},native={};
   const groups=spec.map(([species,xs,y],j)=>{
    const facts=basis.stats[species],id=species+'~'+j,maxHp=facts.maxHP,mp=0;
    art[id]=basis.art[species];native[id]=species;
    const members=xs.map((x,i)=>{
     const key=id+':'+i;positions[key]=[x,y];
     next();return {id:key,nativeId:species,hp:maxHp-(((1+(maxHp>>2))*next())>>8),maxHp,mp,maxMp:mp};
    });
    return {...facts,id,nativeId:species,members};
   });
   const enemyArt={art,drawEnemy(c,id,x,y){return basis.drawEnemy(c,native[id],x,y);}};
   return {kind:'battle',profile,raw,encounter:{id:'cape-cave-'+sig,nativeDungeon:true,enemyArt,groups,positions,
    evidence:'FC Rev0A 岬の洞窟の実歩行で照合：出現判定・編成・配置・初期HP。ほかの編成や特殊行動は未確認。'}};

  }};
 }
 const api=Object.freeze({create,scope,paletteChanged});g.DQ3CapeObserved=api;
 if(typeof module!=='undefined')module.exports=api;
})(globalThis);
