/* A small allowlist for comparison-only state. Not part of the save format. */
((g)=>{'use strict';
const bit=(key,mask)=>({read:q=>!!(q[key]&mask),write:(q,on)=>{q[key]=on?(q[key]||0)|mask:(q[key]||0)&~mask;}});
const prop=key=>({read:q=>q[key]===true,write:(q,on)=>{q[key]=on;}});
const fields=[
 ['seal','いざないの洞窟：封印解除','序盤',bit('f60b6',2)],
 ['nord','ノルドの洞窟：壁を開けた','序盤',bit('f60b6',32)],
 ['pyramid','ピラミッド：仕掛けを解いた','序盤',bit('f60b7',16)],
 ['kidnap','バハラタ：誘拐の話を聞いた','バハラタ',prop('baharataHeard')],
 ['pepper','バハラタ：黒こしょうを受け取った','バハラタ',prop('pepperTaken')],
 ['ship','ポルトガ：船を受け取った','バハラタ',prop('shipGranted')],
 ['shoal','浅瀬：ほこらが現れた','中盤以降',bit('f60b6',4)],
 ['baramos','バラモスを倒した','中盤以降',bit('f60cb',128)],
 ['rainbow','虹の橋を架けた','アレフガルド',bit('f60b6',128)],
 ['zomaStair','ゾーマ城：隠し階段を見つけた','アレフガルド',prop('zomaStair')]
];
const plain=x=>x&&typeof x==='object'&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const list=q=>fields.map(([id,label,group,f])=>({id,label,group,value:f.read(q)}));
function patch(base,overrides){
 if(!plain(overrides)||Object.keys(overrides).some(k=>!fields.some(f=>f[0]===k)||typeof overrides[k]!=='boolean'))return null;
 const out={...base};for(const [id,,,f] of fields)if(Object.hasOwn(overrides,id))f.write(out,overrides[id]);return out;
}
function catalog(){
 const gear=g.DQ3FieldInventory?.equipmentNames?.()||[];
 const battle=new Map(Object.values(g.DQ3BattleSpells?.catalog||{}).map(q=>[q.id,q.label||q.name]));
 for(const [id,label] of g.DQ3SpecialSpells?.entries||[])battle.set(id,label);
 const field=new Map(Object.values(g.DQ3FieldSpells?.catalog||{}).map(q=>[q.id,q.label||q.name]));
 const spells=[...new Map([...battle,...field])].map(([id,label])=>({id,label,context:field.has(id)?battle.has(id)?'both':'field':'battle'}));
 const skills=[...(g.DQ3_WAR_RESEARCH?.skillDefinitions?.()||[]).map(s=>({...s,context:'battle'})),
  ...(g.DQ3ThiefField?.definitions||[]).map(s=>({id:s.id,label:s.label,context:'field'})),
  ...(g.DQ3FieldRescue?.definitions||[]).map(s=>({id:s.id,label:s.label,context:'field'})),{id:'whistle',label:'くちぶえ',context:'field'},{id:'dig',label:'あなほり',context:'field'},{id:'shout',label:'おおごえ',context:'field'}];
 return {jobs:Object.entries(g.DQ3Party?.JOBS||{}).map(([id,label])=>({id,label})),
  equipment:gear.map(id=>({id,label:id})),spells,
  skills,unavailableSkills:[{id:'cover',label:'かばう（通常戦のみ。デバッグでは設定できません）'}]};
}
function masteryWins(){
 return Object.fromEntries(Object.entries(g.DQ3JobMastery?.config||{}).map(([id,v])=>[id,v.thresholds[7]]));
}
function party(overrides,ids){
 if(!Array.isArray(overrides)||overrides.length>ids.length)return null;
 const defs=catalog(),sets=Object.fromEntries(Object.entries(defs).map(([k,v])=>[k,new Set(v.map(x=>x.id))]));
 const seen=new Set(),out=[];
 for(const r of overrides){
  if(!plain(r)||!ids.includes(r.id)||seen.has(r.id)||!sets.jobs.has(r.job)||!Number.isInteger(r.level)||r.level<1||r.level>99||r.id!=='hero'&&r.job==='hero')return null;
  if(Object.hasOwn(r,'masterAll')&&typeof r.masterAll!=='boolean')return null;
  const x={id:r.id,job:r.job,level:r.level,masterAll:r.masterAll===true};seen.add(r.id);
  for(const [key,max] of [['equipment',4],['spells',defs.spells.length],['skills',defs.skills.length]]){
   if(!Array.isArray(r[key])||r[key].length>max||new Set(r[key]).size!==r[key].length||r[key].some(y=>!sets[key].has(y)))return null;x[key]=r[key].slice();
  }
  const items=x.equipment.map(i=>g.DQ3FieldInventory?.iteminfo(i)?.[0]);
  if(new Set(items).size!==items.length||x.equipment.some(i=>!g.DQ3FieldInventory?.canEquip(i,r.job,undefined,r.id)))return null;
  if(x.masterAll){
   x.spells=defs.spells.map(q=>q.id);
   x.skills=defs.skills.map(q=>q.id);
  }
  out.push(x);
 }
 return out;
}
g.DQ3DebugSandbox=Object.freeze({list,patch,catalog,party,masteryWins});
})(globalThis);
