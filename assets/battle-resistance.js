/* FC monster grades, aligned to Rev0A record numbers. Source: https://dqwiz.net/dq3/monster.html
 * ? = no documented fixed grade; authored monsters can provide explicit overrides.
 * Index 133/134: Zoma with/without the shroud; 136/137: Kandata 1/2. */
(function(g){'use strict';
const keys=["fire", "ice", "wind", "lightning", "death", "sacrifice", "banish", "blind", "sleep", "mpDrain", "seal", "confuse", "defenseDown", "agilityDown"], rows=[
"00000010033000","00000020033000","00000020033000","00000020133000","00000010110000","00000020033000","00000010233000","00000030000100",
"00000010033000","22101030223100","00000020133110","00000020120101","00000021133000","00000030010000","00000011111010","00000010310000",
"10000030133001","00000031133102","00000033300001","00000022133310","10000030133000","00000031130001","10000011230011","10000031233010",
"0?0??0?1??????","00000030120101","10000030110002","10003021233300","10001031111111","11001031111100","02001032133112","33303001330232",
"00003011133011","10001032131101","11101031221212","30001031233111","00203012201112","12000030111100","10001020201100","00001011111100",
"10001031122210","30001030133111","10001031233110","11101030131111","00001031101210","00001011133110","22112010212312","10001032221010",
"00000032201000","33333333333133","10001031100101","00001031133110","22102030330000","11102032222221","21112032233111","11001031111111",
"00001031133011","33331010331320","30001001233210","10001012222110","20001031221210","10001032111010","20001031133110","12101031111111",
"11111031133201","12002031211110","02001032133100","01001031133100","12002031211110","10001031112100","00001033133210","00001013333310",
"11001031133100","10000031133000","00001011333211","00101031101010","20101031211121","11101032233101","30101031133101","11102032121111",
"22002031121111","11112022211110","03102031233111","10002031133111","11001031133111","22211032133221","11112030111100","00003020333303",
"12001031133111","12202020212111","22222131122201","03002031133111","00002021133100","03101030112110","33333333333333","10002031212211",
"01001031133101","11112012121210","22102021203312","11112011233201","23113011211111","30003331133313","21112132133210","20002031233211",
"00000030000000","01101031133111","13102021320312","21102031122111","33333333333333","00002013331201","21102132221211","20003032221223",
"03333031133110","03102021133111","12102030211201","12001031133101","10101032133111","01202031133111","11002032232222","22002031312112",
"21102030211201","13102020221113","20203031233322","11112031121211","21101031333111","12203221231211","03213111233201","02002130111201",
"12212212212211","31003333233313","11113331332313","00003332333333","21103331232313","23213330333303","33303333333303","0?3??3?3??????",
"11003331133313","11003333333313","10003331133313"
];
const normalize=n=>typeof n==='string'?n.normalize('NFKC').replace(/[A-Z]$/,'').replace(/[ァ-ヶ]/g,k=>String.fromCharCode(k.charCodeAt(0)-96)).replace(/[\s・]/g,''):'';
const aliases={orochi:101,'boss-troll':111,'king-hydra':129,'baramos-bros':130,'baramos-zombie':131,baramos:132,'zoma-light':134,underling:138};
let lastFacts,nameMap;
function record(target){
 if(!target||target.side==='party')return null;
 if(Number.isInteger(target.monsterRecordId)&&rows[target.monsterRecordId])return target.monsterRecordId;
 const id=target.id?.split(':')[0];
 if(Object.hasOwn(aliases,id))return aliases[id];
 if(id==='zoma')return target.nativeId===137?134:133;
 const name=normalize(target.name),facts=g.DQ3DebugMonsterFacts;
 if(facts&&name){
  if(facts!==lastFacts){lastFacts=facts;nameMap=new Map();facts.forEach(([n],i)=>{const k=normalize(n);if(!nameMap.has(k))nameMap.set(k,i);});}
  if(Number.isInteger(target.nativeId)&&normalize(facts[target.nativeId]?.[0])===name)return target.nativeId;
  if(name==='かんだた')return target.battleFirstKandata===true?136:137;
  return nameMap.get(name)??null;
 }
 if(!name&&Number.isInteger(target.nativeId)&&rows[target.nativeId])return target.nativeId;
 return null;
}
const keyFor=k=>({blast:'fire',fireBreath:'fire',iceBreath:'ice',banishSingle:'agilityDown',expel:'banish',drain:'mpDrain',slow:'agilityDown',paralyzed:'paralysis'})[k]??k;
function grade(target,key){
 const canonical=keyFor(key);
 const explicit=target?.resistances?.[key]??target?.resistances?.[canonical]??(canonical==='agilityDown'?target?.resistances?.slow:canonical==='mpDrain'?target?.resistances?.drain:canonical==='banish'?target?.resistances?.expel:undefined);
 if(Number.isInteger(explicit)&&explicit>=0&&explicit<=3)return explicit;
 const v=rows[record(target)]?.[keys.indexOf(canonical)];
 return v!==undefined&&v!=='?'?Number(v):undefined;
}
function resists(target,key,rng,spell){
 const tier=grade(target,key);
 if(tier===undefined)return undefined;
 if(tier===0)return false;
 if(tier===3)return true;
 const limits=spell==='zaraki'?[0,115,205]:[0,77,179];
 return Math.floor(rng()*256)<limits[tier];
}
function scale(target,key,raw,kind='technique'){
 const tier=grade(target,key)??0;
 return Math.floor(raw*(kind==='breath'?[256,204,153,128]:[256,205,115,0])[tier]/256*(g.DQ3RiftRealms?.weaknessFactor(target,key)??1));
}
const api=Object.freeze({record,grade,resists,scale,keys:Object.freeze(keys),rows:Object.freeze(rows)});
g.DQ3BattleResistance=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
