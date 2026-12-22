/* Optional, save-free comparison encounter builder. No campaign encounter registrations. */
(function(g){'use strict';
const LIMIT=4, COUNT=139;
const rowsToRecord=(table,mp,art,id)=>{
 const r=table[id], n=mp.get(id);
 if(!r||!n)return null;
 const [name,maxHP,attack,defense,agility,experience,gold]=r;
 return {id,name,maxHP,attack,defense,agility,experience,gold,level:n.level,mp:n.mp,unlimitedMp:n.unlimitedMp,art:art.has(id),spriteWidth:art.get(id)?.w??0};
};
let artCache=null;
function measuredArt(){
 if(artCache)return artCache;
 const out=new Map();
 const add=(id,r)=>{
  if(r?.packed&&Number.isInteger(r.w)&&Number.isInteger(r.h)){
   const raw=g.atob(r.packed);
   const rows=Array.from({length:r.h},(_,y)=>Array.from({length:r.w},(_,x)=>{
    const k=y*r.w+x;return ((raw.charCodeAt(k>>1)>>(k&1?0:4))&15).toString(16);
   }).join(''));
   r={...r,rows};
  }
  if(!out.has(id)&&Number.isInteger(id)&&id>=0&&id<COUNT&&Array.isArray(r?.rows)&&r.rows.length&&Number.isInteger(r.w)&&r.w>0&&Array.isArray(r.pal)){
   // Arena records store row strings but historically omit height. Normalize
   // all sources before the native field allocator or called-enemy renderer
   // consumes them, while keeping their original pixels and baseline.
   const h=r.rows.length;
   if(!r.rows.every(row=>typeof row==='string'&&row.length===r.w))return;
   out.set(id,{...r,h,baseY:Number.isFinite(r.baseY)?r.baseY:136-h});
  }
 };
 for(const lib of [g.DQ3NajimiObserved,g.DQ3NoanielsDungeonObserved,g.DQ3UpperDungeonObserved]){
  for(const key of lib?.certifiedKeys||[]){
   const raw=key.split('+').map(x=>{const [id,count]=x.split('x').map(Number);return {id,count};});
   const e=lib.certify(raw,0)?.encounter;
   for(const group of e?.groups||[])add(group.nativeId,e.enemyArt?.art[group.id]);
  }
 }
 for(const [id,r] of Object.entries(g.DQ3ArenaArt||{}))add(+id,r);
 for(const [id,r] of Object.entries(g.DQ3NativeEncounters?.art||{}))if(+id!==3)add(+id,r);
 for(const [id,key] of [[129,'king-hydra'],[130,'baramos-bros'],[131,'baramos-zombie'],[133,'zoma'],[134,'zoma-light']])add(id,g.DQ3EndgameArt?.art?.[key]||g.DQ3EndgameArt?.[key]);
 const mimic=g.DQ3ZomaMimic?.encounter({room:'r203',x:19,y:19,rng:()=>0});
 add(98,mimic?.enemyArt?.art?.[mimic.id]);
 add(111,g.DQ3_BOSS_TROLL_BATTLE?.art?.['boss-troll']);
 const orochiId=g.DQ3DebugMonsterFacts?.findIndex(r=>r[0]==='やまたのおろち');
 if(!out.has(orochiId))add(orochiId,g.DQ3_OROCHI_BATTLE?.art?.orochi);
 add(132,g.DQ3Baramos?.art?.baramos);
 add(136,g.DQ3FirstKandataArt?.kandar);
 add(137,g.DQ3_BAHARATA_BATTLE?.art?.kandar);
 add(138,g.DQ3_BAHARATA_BATTLE?.art?.underling);
 for(const [id,r] of Object.entries(g.DQ3SfcAreas?.art||{}))add(+id,r);
 return artCache=out;
}
function catalog(){
 const table=g.DQ3DebugMonsterFacts,mp=g.DQ3_ENEMY_NATIVE_STATS;
 if(!Array.isArray(table)||table.length!==COUNT||!mp?.get)return [];
 const art=measuredArt();
 return Array.from({length:COUNT},(_,id)=>rowsToRecord(table,mp,art,id));
}
function previewRecords(main){
 const art=g.DQ3GbcMedalArt, norm=g.DQ3MonsterMedals?.key;
 if(!norm||!art?.previewNames||main.length!==COUNT)return [];
 const bases=new Map(main.map(r=>[norm(r.name),r]));
 return art.previewNames.map((name,i)=>{
  const src=art.preview(name);
  // In this graphics-only trial, retain familiar FC family stats. Shinryu has
  // no FC counterpart; use King Hydra rather than imply GBC stats are verified.
  const row=bases.get(norm(src.base||'キングヒドラ'));
  if(!row)throw new Error('Missing FC preview stats: '+name);
  return {...row,id:COUNT+i,name,art:true,spriteWidth:src.w,preview:true};
 });
}
const debugCatalog=()=>{const rows=catalog();return [...rows,...previewRecords(rows)];};
const valid_recipe=(recipe,field=false)=>Array.isArray(recipe)&&recipe.length>=1&&recipe.length<=(field?8:LIMIT)&&
 Array.from(recipe).every(id=>Number.isInteger(id)&&id>=0&&id<(field?COUNT:COUNT+(g.DQ3GbcMedalArt?.previewNames.length??0)));
function build(recipe,field=false){
 if(!valid_recipe(recipe,field))return null;
 const facts=field?catalog():debugCatalog();if(facts.length<COUNT||facts.some(r=>!r))return null;
 const original=new Map(measuredArt()), byId=new Map();
 if(!field)for(const row of facts.slice(COUNT))original.set(row.id,g.DQ3GbcMedalArt.preview(row.name));
 const nativeSpan=field?recipe.reduce((n,id)=>n+(original.get(id)?.w??Infinity)+8,-8):0;
 if(field&&nativeSpan>248)return null;
 let fieldX=Math.floor((256-nativeSpan)/2);
 recipe.forEach(id=>byId.set(id,(byId.get(id)||0)+1));
 const art=Object.create(null), positions=Object.create(null), groups=[];
 const width=Math.floor(228/recipe.length), height=60;
 const pixels=new Map();
 let i=0;
 for(const [id,count] of byId){
  const row=facts[id], name='debug-enemy-'+id;
  const source=original.get(id);
  const scale=source&&!field?Math.min(1,(width-8)/source.w,height/source.rows.length):1;
  const w=source?Math.max(1,Math.floor(source.w*scale)):20,h=source?Math.max(1,Math.floor(source.rows.length*scale)):20;
  art[name]={w,h,baseY:136-h};
  const data=[];
  if(source)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const ch=source.rows[Math.floor(y/scale)]?.[Math.floor(x/scale)],n=parseInt(ch,16);
   if(n&&source.pal[n])data.push([x,y,source.pal[n]]);
  }
  else for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const t=Math.abs(x-9.5)+Math.abs(y-9.5);
   if(t>=7&&t<=10)data.push([x,y,'#a0a0a0']);
  }
  pixels.set(name,data);
  const members=Array.from({length:count},(_,j)=>{
   const key=name+':'+j;
   positions[key]=[field?fieldX:14+i++*width+Math.floor((width-w)/2),136-h];
   if(field)fieldX+=w+8;
   return {id:key,nativeId:id,maxHp:row.maxHP,hp:row.maxHP,mp:row.mp,maxMp:row.mp};
  });
  groups.push({...row,id:name,nativeId:id,members});
 }
 // SFC-area and debug battles share this allocator. The fixed 76 px slots
 // used to leave gaps wider than the sprites in small paired and triple formations.
 const compact=groups.flatMap(group=>group.members.map(member=>({key:member.id,id:group.nativeId,w:art[group.id].w})));
 const batPair=compact.length===2&&compact.every(m=>m.id===14);
 if(batPair||(compact.length===2||compact.length===3)&&compact.every(m=>(original.get(m.id)?.w??Infinity)<=40)){
  if(compact.length===3&&compact.every(m=>m.id===6&&m.w===24)){
   // FC Rev0A record 6x3, also used in the measured Najimi encounter.
   compact.forEach((m,index)=>{positions[m.key][0]=80+32*index;});
  }else{
   // Use tile-aligned footprints and one tile of separation; center the
   // formation on the same axis as the measured solo/three-foe frames.
   const footprints=compact.map(m=>Math.ceil(m.w/8)*8);
   let x=124-Math.floor((footprints.reduce((a,n)=>a+n,8*(compact.length-1)))/2);
   compact.forEach((m,index)=>{
    const span=footprints[index];
    positions[m.key][0]=x+Math.floor((span-m.w)/2);x+=span+8;
   });
  }
 }
 const enemyArt={art,drawEnemy(c,id,x,y){const p=pixels.get(id);if(!p)return false;for(const [u,v,color] of p){c.fillStyle=color;c.fillRect(x+u,y+v,1,1);}return true;}};
 return {id:field?'sfc-area-'+recipe.join('-'):'debug-monsters',nativeDungeon:true,positions,groups,enemyArt,
  evidence:!field&&recipe.some(id=>id>=COUNT)?'GBC追加19種のFC風グラフィック試験。能力・行動は仮。冒険の書には記録しない。':field?'出現種はSFC版資料。確率と編成数は暫定。敵の基本能力と画像はFC版。':'試験用の任意編成。基本能力はFC版。敵の行動・特殊効果は原作未照合。小型2～3体の間隔を調整。'};
}
const api=Object.freeze({catalog,debugCatalog,record:id=>catalog()[id]??null,portrait:id=>measuredArt().get(id)??null,make:recipe=>build(recipe),field:recipe=>build(recipe,true),LIMIT,COUNT});
g.DQ3DebugMonsters=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
