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
    '3x2':[[3,[84,132],104]],
    '3x3':[[3,[60,108,156],104]],
    '2x9+0x6':[[2,[25,73,121,169],104],[0,[216],120]],
    '2x2+1x1':[[2,[65,113],104],[1,[160],104]],
    '2x3+0x3':[[2,[25,73,121],104],[0,[168,192,216],120]],
    '1x2+2x1':[[1,[64,104],104],[2,[145],104]],
    '2x4+1x3':[[2,[17,65,113,161],104],[1,[208],104]],
    '1x6':[[1,[48,88,128,168],104]],
    '1x1+2x1':[[1,[88],104],[2,[129],104]],
    '1x2+2x3':[[1,[16,56],104],[2,[97,145,193],104]],
    '2x3+0x2':[[2,[33,81,129],104],[0,[176,200],120]],
    '1x2+0x1':[[1,[80,120],104],[0,[160],120]],
    '1x4':[[1,[48,88,128,168],104]],
    '1x3':[[1,[72,112,152],104]],
    '1x4+2x1':[[1,[24,64,104,144],104],[2,[185],104]],
    '2x11+1x8':[[2,[17,65,113,161],104],[1,[208],104]],
    '0x2+2x1':[[0,[80,104],120],[2,[129],104]],
    '1x9+0x5':[[1,[16,56,96,136],104],[0,[176,200,224],120]],
    '0x2+1x4':[[0,[24,48],120],[1,[72,112,152,192],104]],
    '1x11+0x7':[[1,[16,56,96,136],104],[0,[176,200,224],120]],
    '2x1+1x2':[[2,[65],104],[1,[112,152],104]],
    '2x2+1x4':[[2,[25,73],104],[1,[120,160,200],104]],
    '0x1+1x1':[[0,[96],120],[1,[120],104]],
    '2x1+1x1':[[2,[89],104],[1,[136],104]],
    '0x4+1x3':[[0,[24,48,72,96],120],[1,[120,160,200],104]],
    '2x4+0x1':[[2,[25,73,121,169],104],[0,[216],120]],
    '1x1+0x1':[[1,[96],104],[0,[136],120]],
    '2x2+0x2':[[2,[57,105],104],[0,[152,176],120]],
    '1x4+0x2':[[1,[24,64,104,144],104],[0,[184,208],120]],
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
   // ID 3's site-wide demonstration art is a composite, not a single actor.
   // Reuse the existing original-checked Najimi frame, not the composite.
   const anteater=spec.some(([id])=>id===3)?g.DQ3NajimiObserved?.certify([{id:3,count:1}],profile)?.encounter:null;
   if(spec.some(([id])=>id===3)&&!anteater)return {kind:'unhandled',reason:'missing-anteater-art',raw};
   const positions={},art={},native={};
   const groups=spec.map(([species,xs,y],j)=>{
    const facts=basis.stats[species],id=species+'~'+j,maxHp=facts.maxHP,mp=0;
    art[id]=species===3?anteater.enemyArt.art[anteater.groups[0].id]:basis.art[species];native[id]=species;
    const members=xs.map((x,i)=>{
     const key=id+':'+i;positions[key]=[x,y];
     next();return {id:key,nativeId:species,hp:maxHp-(((1+(maxHp>>2))*next())>>8),maxHp,mp,maxMp:mp};
    });
    return {...facts,id,nativeId:species,members};
   });
   const enemyArt={art,drawEnemy(c,id,x,y){return native[id]===3?anteater.enemyArt.drawEnemy(c,anteater.groups[0].id,x,y):basis.drawEnemy(c,native[id],x,y);}};
   return {kind:'battle',profile,raw,encounter:{id:'cape-cave-'+sig,nativeDungeon:true,enemyArt,groups,positions,
    evidence:'FC Rev0A 岬の洞窟の実歩行で照合：出現判定・編成・配置・初期HP。ほかの編成や特殊行動は未確認。'}};

  }};
 }
 const api=Object.freeze({create,scope,paletteChanged});g.DQ3CapeObserved=api;
 if(typeof module!=='undefined')module.exports=api;
})(globalThis);
