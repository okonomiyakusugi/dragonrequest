/* Optional FC-style field skills. Only surveyed DQ3Treasure map entries. */
((g)=>{
'use strict';
const definitions=Object.freeze([
 Object.freeze({id:'treasure-nose',label:'とうぞくのはな',rank:7,level:13,mp:0}),
 Object.freeze({id:'sneak',label:'しのびあし',rank:6,level:17,mp:4}),
 Object.freeze({id:'remirama',label:'レミラーマ',rank:8,level:20,mp:2})
]);
const mpOf=a=>Number(a?.mp??a?.stats?.mp??0);
const eligible=a=>a&&(a.hp??a.stats?.hp??0)>0&&a.condition!=='dead'&&a.status!=='dead';
const skills=(a,{mastery=false}={})=>Array.isArray(a?.debugSkills)?((a.hp??a.stats?.hp??0)>0&&a.condition!=='dead'&&a.status!=='dead'?definitions.filter(x=>a.debugSkills.includes(x.id)):[]):eligible(a)?definitions.filter(x=>a.retainedSkills?.includes(x.id)||(mastery&&g.DQ3JobMastery?.hasRank(a,'thief',x.rank))||(a.job==='thief'&&Number(a.level)>=x.level)):[];
function markers(room,quest,catalog=g.DQ3Treasure){
 const tree=g.DQ3WorldTree;
 if(tree?.isRoom(room))return tree.unlocked(quest)?tree.zenithChests.filter(c=>c.room===room&&!tree.zenithClaims(quest).includes(c.id)).map(c=>({x:c.x,y:c.y})):[];
 const found=new Map();
 if(catalog?.entries&&typeof catalog.inspect==='function')for(const e of catalog.entries)if(e.room===room&&catalog.inspect(room,e.x,e.y,quest))
  found.set(e.id,{x:e.x,y:e.y});
 const extra=g.DQ3ExplorationLoot;
 for(const e of extra?.defs||[])if(e.room===room&&!extra.claimed(quest,e))found.set(e.id,{x:e.x,y:e.y});
 return [...found.values()];
}
function use(id,{actor,room,quest,mastery=false,catalog=g.DQ3Treasure}={}){
 const skill=skills(actor,{mastery}).find(x=>x.id===id);
 if(!skill)return {ok:false,reason:'unavailable'};
 if(mpOf(actor)<skill.mp)return {ok:false,reason:'mp'};
 if(id==='sneak')return {ok:true,mpCost:skill.mp,steps:128};
 if(!g.DQ3WorldTree?.isRoom(room)&&!catalog?.entries?.some(e=>e.room===room)&&!g.DQ3ExplorationLoot?.defs.some(e=>e.room===room))return {ok:false,reason:'unmapped'};
 const points=markers(room,quest,catalog);
 return id==='treasure-nose'?{ok:true,mpCost:0,count:points.length}:{ok:true,mpCost:skill.mp,points};
}
const api=Object.freeze({definitions,skills,markers,use});
g.DQ3ThiefField=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
