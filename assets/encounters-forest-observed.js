/* Rev0A Forest Shrine basement: only native-witnessed opening; unresolved draws stay terminal. */
(function(g){'use strict';
 const scope=w=>w?.room==='r159'&&!w.aboard&&!w.airborne&&!w.flying;
 const paletteChanged=(old,next)=>Number.isInteger(old)&&Number.isInteger(next)&&!!((old^next)&32);
 function create(basis=g.DQ3NativeEncounters,{rng=Math.random}={}){
  if(typeof basis?.formation!=='function'||!g.DQ3NajimiObserved)return null;
  const next=()=>Math.floor(rng()*256);
  return {step(w){
   if(!scope(w))return {kind:'outside'};
   if((w.storyLate&128)||(w.storyBaramos&144)===128)return {kind:'miss',stage:'story-suppressed'};
   const ctx={world:'upper',room:159,x:w.x,y:w.y,terrain:w.terrain,night:w.night,
    encounterBoost:w.encounterBoost,encounterAttractor:w.encounterAttractor};
   const profile=basis.profile(ctx);if(profile!==66)return {kind:'unhandled',reason:'profile'};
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
    '2x4+5x3':[2,[33,81,129,177],104],
    '2x5':[2,[33,81,129,177],104],
    '3x4':[3,[36,84,132,180],104],
    '3x5':[3,[36,84,132,180],104],
    '5x2':[5,[84,132],100],
    '5x3':[5,[60,108,156],100]
   };
   const spec=specs[sig];
   if(!spec)return {kind:'unhandled',reason:'allocator-layout',raw};
   const [species,xs,y]=spec;
   const shell=g.DQ3NajimiObserved.certify([{id:species,count:1}],profile).encounter;
   const group=shell.groups[0],base=group.members[0],positions={};
   const members=xs.map((x,i)=>{
    const id=group.id+':'+i;positions[id]=[x,y];
    next();return {...base,id,hp:base.maxHp-(((1+(base.maxHp>>2))*next())>>8)};
   });
   return {kind:'battle',profile,raw,encounter:{...shell,id:species===5?'forest-basement-frog-'+xs.length:species===3?'forest-basement-anteater-4':'forest-basement-rabbit-4',
    nativeForestFrogs:species===5,groups:[{...group,members}],positions,
    evidence:'FC Rev0A 地下通路の実歩行で照合：出現判定・編成・配置・初期HP。ほかの編成や特殊行動は未確認。'}};

  }};
 }
 const api=Object.freeze({create,scope,paletteChanged});g.DQ3ForestObserved=api;
 if(typeof module!=='undefined')module.exports=api;
})(globalThis);
