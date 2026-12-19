/* Rev0A Forest Shrine basement: only native-witnessed opening; unresolved draws stay terminal. */
(function(g){'use strict';
 const scope=w=>w?.room==='r159'&&!w.aboard&&!w.airborne&&!w.flying;
 const paletteChanged=(old,next)=>Number.isInteger(old)&&Number.isInteger(next)&&!!((old^next)&32);
 function create(basis=g.DQ3NativeEncounters,{rng=Math.random}={}){
  if(typeof basis?.formation!=='function'||!g.DQ3NajimiObserved)return null;
  const measuredMixed={"2x1+0x1":[[2,[[97,104]]],[0,[[144,120]]]],"2x1+0x3":[[2,[[73,104]]],[0,[[120,120],[144,120],[168,120]]]],"3x2+0x1":[[3,[[76,104],[124,104]]],[0,[[168,120]]]],"3x9+0x6":[[3,[[28,104],[76,104],[124,104],[172,104]]],[0,[[216,120]]]],"3x2+2x1":[[3,[[60,104],[108,104]]],[2,[[153,104]]]],"3x1+0x1":[[3,[[100,104]]],[0,[[144,120]]]],"0x4+3x1":[[0,[[56,120],[80,120],[104,120],[128,120]]],[3,[[156,104]]]],"2x2+3x1":[[2,[[57,104],[105,104]]],[3,[[156,104]]]],"0x2+2x1":[[0,[[80,120],[104,120]]],[2,[[129,104]]]],"2x12+0x8":[[2,[[25,104],[73,104],[121,104],[169,104]]],[0,[[216,120]]]],"2x2+3x3":[[2,[[33,104],[81,104]]],[3,[[132,104],[180,104]]]],"3x5+0x3":[[3,[[28,104],[76,104],[124,104],[172,104]]],[0,[[216,120]]]],"0x1+5x1":[[0,[[96,120]]],[5,[[124,100]]]],"5x1+0x1":[[5,[[100,100]]],[0,[[144,120]]]],"3x1+5x1":[[3,[[84,104]]],[5,[[132,100]]]],"0x3+5x1":[[0,[[72,120],[96,120],[120,120]]],[5,[[148,100]]]],"0x2+5x4":[[0,[[32,120],[56,120]]],[5,[[84,100],[132,100],[180,100]]]]};
  // Rev0A can display two slots of the same species as separately targetable groups.
  Object.assign(measuredMixed,{"0x1+0x3":[[0,[[80,120]]],[0,[[104,120],[128,120],[152,120]]]],"0x1+0x1":[[0,[[104,120]]],[0,[[128,120]]]],"0x5+0x3":[[0,[[32,120],[56,120],[80,120],[104,120],[128,120]]],[0,[[152,120],[176,120],[200,120]]]],"2x7":[[2,[[33,104],[81,104],[129,104],[177,104]]]],"2x6":[[2,[[33,104],[81,104],[129,104],[177,104]]]],"0x2+0x1":[[0,[[96,120],[120,120]]],[0,[[144,120]]]],"0x3+0x2":[[0,[[72,120],[96,120],[120,120]]],[0,[[144,120],[168,120]]]]});
  Object.assign(measuredMixed,{"0x1+2x3":[[0,[[48,120]]],[2,[[73,104],[121,104],[169,104]]]],"2x3":[[2,[[57,104],[105,104],[153,104]]]],"2x4+0x3":[[2,[[25,104],[73,104],[121,104],[169,104]]],[0,[[216,120]]]],"3x11+2x8":[[3,[[36,104],[84,104],[132,104],[180,104]]]],"0x1+2x1":[[0,[[96,120]]],[2,[[121,104]]]],"0x2+5x1":[[0,[[80,120],[104,120]]],[5,[[132,100]]]],"0x9+5x5":[[0,[[32,120],[56,120],[80,120],[104,120],[128,120],[152,120],[176,120],[200,120]]]],"0x1+3x1":[[0,[[96,120]]],[3,[[124,104]]]],"0x4+2x3":[[0,[[32,120],[56,120],[80,120],[104,120]]],[2,[[129,104],[177,104]]]],"5x2+0x4":[[5,[[36,100],[84,100]]],[0,[[128,120],[152,120],[176,120],[200,120]]]],"0x2+0x3":[[0,[[72,120],[96,120]]],[0,[[120,120],[144,120],[168,120]]]],"2x11+0x8":[[2,[[25,104],[73,104],[121,104],[169,104]]],[0,[[216,120]]]],"2x4":[[2,[[33,104],[81,104],[129,104],[177,104]]]],"3x1+2x1":[[3,[[84,104]]],[2,[[129,104]]]]});
  // FC Rev0A allocator and picture verified at actual step with controlled formation draws.
  Object.assign(measuredMixed,{"3x1+0x2":[[3,[[84,104]]],[0,[[128,120],[152,120]]]],"0x2+3x1":[[0,[[80,120],[104,120]]],[3,[[132,104]]]],"0x1+5x2":[[0,[[72,120]]],[5,[[100,100],[148,100]]]],"0x1+2x2":[[0,[[72,120]]],[2,[[97,104],[145,104]]]],"0x1+3x2":[[0,[[72,120]]],[3,[[100,104],[148,104]]]],"0x1+0x2":[[0,[[96,120]]],[0,[[120,120],[144,120]]]],"2x1+3x1":[[2,[[81,104]]],[3,[[132,104]]]],"2x1+5x1":[[2,[[81,104]]],[5,[[132,100]]]],"5x1+2x1":[[5,[[84,100]]],[2,[[129,104]]]],"5x1+3x1":[[5,[[84,100]]],[3,[[132,104]]]],"0x2+3x2":[[0,[[56,120],[80,120]]],[3,[[108,104],[156,104]]]],"3x2+0x2":[[3,[[60,104],[108,104]]],[0,[[152,120],[176,120]]]],"0x2+0x2":[[0,[[80,120],[104,120]]],[0,[[128,120],[152,120]]]],"0x2+2x2":[[0,[[56,120],[80,120]]],[2,[[105,104],[153,104]]]],"0x2+5x2":[[0,[[56,120],[80,120]]],[5,[[108,100],[156,100]]]],"2x2+0x1":[[2,[[73,104],[121,104]]],[0,[[168,120]]]],"5x1+0x2":[[5,[[84,100]]],[0,[[128,120],[152,120]]]],"3x2+5x1":[[3,[[60,104],[108,104]]],[5,[[156,100]]]],"2x1+0x2":[[2,[[81,104]]],[0,[[128,120],[152,120]]]],"3x1+2x2":[[3,[[60,104]]],[2,[[105,104],[153,104]]]],"5x2+0x1":[[5,[[76,100],[124,100]]],[0,[[168,120]]]],"3x1+5x2":[[3,[[60,104]]],[5,[[108,100],[156,100]]]],"2x2+0x2":[[2,[[57,104],[105,104]]],[0,[[152,120],[176,120]]]],"0x3+2x1":[[0,[[72,120],[96,120],[120,120]]],[2,[[145,104]]]]});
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
    '4x3':[4,[72,112,152],96],
    ...{"4x2":[4,[88,128],96]},
    '5x2':[5,[84,132],100],
    '5x3':[5,[60,108,156],100]
   };
   const mixed=Object.hasOwn(measuredMixed,sig)?measuredMixed[sig]:null;
   if(mixed){
    const art={},positions={},drawers={};
    const groups=mixed.map(([nativeId,slots],j)=>{
     const id=nativeId+'~'+j,facts=basis.stats[nativeId],maxHp=facts.maxHP;
     const ref=[3,5].includes(nativeId)?g.DQ3NajimiObserved.certify([{id:nativeId,count:1}],profile).encounter:null;
     const refId=ref?.groups[0].id;
     art[id]=ref?ref.enemyArt.art[refId]:basis.art[nativeId];
     drawers[id]=ref?(c,x,y)=>ref.enemyArt.drawEnemy(c,refId,x,y):(c,x,y)=>basis.drawEnemy(c,nativeId,x,y);
     const members=slots.map((pos,i)=>{
      const key=id+':'+i;positions[key]=pos.slice();
      next();return {id:key,nativeId,hp:maxHp-(((1+(maxHp>>2))*next())>>8),maxHp,mp:0,maxMp:0};
     });
     return {...facts,id,nativeId,members};
    });
    const enemyArt={art,drawEnemy(c,id,x,y){return drawers[id]?.(c,x,y)??false;}};
    return {kind:'battle',profile,raw,encounter:{id:'forest-basement-'+sig,nativeDungeon:true,nativeForestEarly:true,groups,positions,enemyArt,
     evidence:'FC Rev0A 森のほこら地下通路で照合：編成・配置・初期HP。抽選入力を制御した編成を含む。'}};
   }
   const spec=specs[sig];
   if(!spec)return {kind:'unhandled',reason:'allocator-layout',raw};
   const [species,xs,y]=spec;
   const shell=g.DQ3NajimiObserved.certify([{id:species,count:1}],profile).encounter;
   const group=shell.groups[0],base=group.members[0],positions={};
   const members=xs.map((x,i)=>{
    const id=group.id+':'+i;positions[id]=[x,y];
    next();return {...base,id,hp:base.maxHp-(((1+(base.maxHp>>2))*next())>>8)};
   });
   return {kind:'battle',profile,raw,encounter:{...shell,id:species===4?'forest-basement-butterfly-'+xs.length:species===5?'forest-basement-frog-'+xs.length:species===3?'forest-basement-anteater-4':'forest-basement-rabbit-4',
    nativeForestFrogs:species===5,nativeForestButterfly:species===4,nativeForestEarly:species!==5&&species!==4,groups:[{...group,members}],positions,
    evidence:'FC Rev0A 地下通路の実歩行で照合：出現判定・編成・配置・初期HP。ほかの編成や特殊行動は未確認。'}};

  }};
 }
 // The original ordinary action table is only enabled for the locally checked forest species.
 const rows=Object.freeze({
 0:Object.freeze({level:1,weights:[18,22,26,30,34,38,42,46],actions:[2,2,2,2,7,2,7,2]}),
 2:Object.freeze({level:2,weights:[32,32,32,32,32,32,32,32],actions:[2,7,2,2,2,7,2,2]}),
 3:Object.freeze({level:3,weights:[18,22,26,30,34,38,42,46],actions:[2,2,2,2,2,2,2,2]}),
 5:Object.freeze({level:3,weights:[2,4,6,8,10,12,14,200],actions:[2,2,1,2,2,2,2,2]})
});
for(const r of Object.values(rows)){Object.freeze(r.actions);Object.freeze(r.weights);}
function slot(id,byte,rejected=0){
 const r=rows[id];
 if(!r||![byte,rejected].every(n=>Number.isInteger(n)&&n>=0&&n<=255))throw new RangeError('unverified action selector input');
 if(rejected===255)return null;
 let reshare=0,divisor=7,cut=0;
 for(let i=0;i<8;i++)if(rejected&(1<<i))reshare+=Math.floor(r.weights[i]/divisor--);
 for(let i=0;i<8;i++)if(!(rejected&(1<<i))){
  const last=((255^rejected)>>(i+1))===0;
  cut=(cut+reshare+r.weights[i])&255;
  if(last||byte<=((cut-1)&255))return i;
 }
 throw new Error('unexpected empty action selector');
}
function reserve(id,heroLevel,drawByte){
 if(!Number.isInteger(heroLevel)||heroLevel<1||heroLevel>99)throw new RangeError('invalid saved hero level');
 if(!Object.hasOwn(rows,id))return null;
 let mask=0;
 for(let i=0;i<8;i++){
  const j=slot(id,drawByte(),mask);if(j===null)break;
  const a=rows[id].actions[j];
  if(a===1||a===2||a===7&&heroLevel>rows[id].level+5)return {type:a===7?'flee':a===1?'guard':'attack',...(a===1?{absorbs:false,frames:70}:{}),slot:j,rejected:mask};
  mask|=1<<j;
 }
 throw new Error('inconsistent action row');
}
 function prepareEarly(encounter,heroLevel){
  if(!encounter?.nativeForestEarly||!Number.isInteger(heroLevel)||heroLevel<1||heroLevel>99)return null;
  const chosen=new Map();
  const reserveEnemy=({foes,rng})=>{
   chosen.clear();
   for(const actor of foes)if(Object.hasOwn(rows,actor.nativeId)&&actor.hp>0){
    chosen.set(actor.id,reserve(actor.nativeId,heroLevel,()=>Math.floor(rng()*256)));
   }
  };
  const enemyAction=({actor})=>chosen.get(actor.id)??null;
  return {reserveEnemy,enemyAction};
 }
 const api=Object.freeze({create,scope,paletteChanged,prepareEarly,slot,reserve});g.DQ3ForestObserved=api;
 if(typeof module!=='undefined')module.exports=api;
})(globalThis);
