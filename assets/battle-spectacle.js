/* Optional DQ3 hybrid party-link battle transformation. No save or encounter writes. */
(function(g){'use strict';
const IDS=Object.freeze([49,108,102,117]), METAL=new Set([49,108]);
const isBoss=u=>!u||u.boss||u.isBoss||u.storyBoss||u.scripted||u.protected||
 [101,111,132,133,134,135,136,137,138].some(id=>id===u.nativeId||id===u.monsterRecordId)||Math.max(u.nativeId??0,u.monsterRecordId??0)>=129;
const validFact=(fact,id)=>!!fact&&fact.id===id&&typeof fact.name==='string'&&fact.name.length&&
 ['maxHP','attack','defense','agility','experience','gold','level','mp'].every(k=>Number.isInteger(fact[k])&&fact[k]>=0)&&fact.maxHP>0;
function defaultRecipe({level,rng,count}){
 const backfire=rng()<.25;
 return {backfire,ids:Array.from({length:count},(_,i)=>backfire?(level>=45&&i%2===0?117:102):(level>=40&&i%3!==1?108:49))};
}
function transform({groups,actor,rng,add,turn,eligible=false,catalog=id=>g.DQ3DebugMonsters?.record(id),recipe=defaultRecipe}={}){
 if(!eligible||!Array.isArray(groups)||!groups.length||groups.some(q=>!Array.isArray(q.members)||isBoss(q)||q.members.some(isBoss)))return null;
 const live=groups.flatMap(q=>q.members.filter(u=>u.hp>0&&!u.fled&&!u.battleNoReward).map(u=>[q,u]));
 if(!live.length||live.length>8||groups.some(q=>q.members.some(u=>u.battleSpectacle)))return null;
 const r=recipe({level:actor?.level??1,rng,count:live.length});
 if(!r||!Array.isArray(r.ids)||r.ids.length!==live.length||r.ids.some(id=>!IDS.includes(id)))return null;
 const records=r.ids.map(id=>catalog(id));
 if(records.some((f,i)=>!validFact(f,r.ids[i])))return null;
 const groupCounts=new Map(), updates=[], awards=[];
 for(let i=0;i<live.length;i++){
  const [group,unit]=live[i],f=records[i];
  if(!groupCounts.has(group))groupCounts.set(group,new Map());
  const count=groupCounts.get(group);count.set(f.name,(count.get(f.name)??0)+1);
  // Keep stable object identity and slot IDs for already queued commands.
  // All old state/stat/behavior fields (including reserve flags and sleep) leave.
  const id=unit.id, groupId=unit.group??group.id;
  for(const key of Object.keys(unit))delete unit[key];
  const award=Object.freeze({experience:f.experience,gold:f.gold});
  Object.assign(unit,{id,group:groupId,side:'enemy',name:f.name,nativeId:f.id,monsterRecordId:f.id,
   hp:f.maxHP,maxHp:f.maxHP,mp:f.mp,maxMp:f.mp,unlimitedMp:f.unlimitedMp===true,level:f.level,
   attack:f.attack,defense:f.defense,agility:f.agility,condition:null,metal:METAL.has(f.id),
   battleSpectacle:true,battleSpectacleAt:turn,battleSpectacleReward:award});
  updates.push({id,group:groupId,name:f.name,species:f.id,hp:f.maxHP,maxHp:f.maxHP,mp:f.mp});awards.push(award);
 }
 for(const [group,count] of groupCounts)group.name=count.size===1?count.keys().next().value:'まもののむれ';
 add?.('spectacle-transform',{actor:actor?.id,backfire:r.backfire===true,updates});
 return {backfire:r.backfire===true,updates,awards};
}
function reward(groups){
 const out={gold:0,experience:0};
 for(const gr of groups)for(const u of gr.members){
  if(u.fled||u.battleNoReward)continue;
  const a=u.battleSpectacleReward??gr;
  if(!u.battleNoGold)out.gold+=a.gold??0;
  if(!u.battleNoExp)out.experience+=a.experience??0;
 }
 return out;
}
const artCache=new Map();
function sprite(species){
 if(!IDS.includes(species))return null;
 if(artCache.has(species))return artCache.get(species);
 const e=g.DQ3DebugMonsters?.field([species]),entry=e?.groups?.[0]?.id;
 if(!entry||!e.enemyArt?.art?.[entry])return null;
 const {w,h,baseY}=e.enemyArt.art[entry];
 const s=Object.freeze({w,h,baseY,draw:(ctx,x,y)=>e.enemyArt.drawEnemy(ctx,entry,x,y)});
 artCache.set(species,s);return s;
}
function layout(updates,{span=228,left=14,bottom=136}={}){
 if(!Array.isArray(updates)||!updates.length||updates.length>8)return null;
 const width=Math.floor(span/updates.length),items=updates.map((u,i)=>{
  const source=sprite(u.species);if(!source)return null;
  const scale=Math.min(1,(width-4)/source.w);
  const w=Math.max(1,Math.floor(source.w*scale)),h=Math.max(1,Math.floor(source.h*scale));
  return {id:u.id,x:left+i*width+Math.floor((width-w)/2),y:bottom-h,w,h,source,scale};
 });
 return items.every(Boolean)?items:null;
}
const api=Object.freeze({transform,reward,sprite,layout,defaultRecipe});
if(typeof module!=='undefined')module.exports=api;
g.DQ3Spectacle=api;
})(globalThis);
