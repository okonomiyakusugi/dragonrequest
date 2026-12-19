/* Optional FC-style field skills. Only surveyed DQ3Treasure map entries. */
((g)=>{
'use strict';
const definitions=Object.freeze([
 Object.freeze({id:'treasure-nose',label:'とうぞくのはな',level:13,mp:0}),
 Object.freeze({id:'sneak',label:'しのびあし',level:17,mp:4}),
 Object.freeze({id:'remirama',label:'レミラーマ',level:20,mp:2})
]);
const mpOf=a=>Number(a?.mp??a?.stats?.mp??0);
const eligible=a=>a?.job==='thief'&&(a.hp??a.stats?.hp??0)>0&&a.condition!=='dead'&&a.status!=='dead';
const skills=a=>Array.isArray(a?.debugSkills)?((a.hp??a.stats?.hp??0)>0&&a.condition!=='dead'&&a.status!=='dead'?definitions.filter(x=>a.debugSkills.includes(x.id)):[]):eligible(a)?definitions.filter(x=>Number(a.level)>=x.level):[];
function markers(room,quest,catalog=g.DQ3Treasure){
 if(!catalog?.entries||typeof catalog.inspect!=='function')return [];
 const found=new Map();
 for(const e of catalog.entries)if(e.room===room&&catalog.inspect(room,e.x,e.y,quest))
  found.set(e.id,{x:e.x,y:e.y});
 return [...found.values()];
}
function use(id,{actor,room,quest,catalog=g.DQ3Treasure}={}){
 const skill=skills(actor).find(x=>x.id===id);
 if(!skill)return {ok:false,reason:'unavailable'};
 if(mpOf(actor)<skill.mp)return {ok:false,reason:'mp'};
 if(id==='sneak')return {ok:true,mpCost:skill.mp,steps:128};
 if(!catalog?.entries?.some(e=>e.room===room))return {ok:false,reason:'unmapped'};
 const points=markers(room,quest,catalog);
 return id==='treasure-nose'?{ok:true,mpCost:0,count:points.length}:{ok:true,mpCost:skill.mp,points};
}
const api=Object.freeze({definitions,skills,markers,use});
g.DQ3ThiefField=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
