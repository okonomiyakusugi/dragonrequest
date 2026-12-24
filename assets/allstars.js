/* Alternate-time companions. Character art can be supplied independently.
 * The adventure book preserves unlocks, but a new cycle starts everyone afresh. */
(function(g){'use strict';
const groups=Object.freeze([
 [1,[['アレフ','warrior','male'],['ローラ','cleric','female'],['りゅうおう','monster-wrangler','male']]],
 [2,[['ロラン','warrior','male'],['サマル','cleric','male'],['ムーン','mage','female']]],
 [4,[['ソロ','warrior','male'],['アリーナ','fighter','female'],['ピサロ','warrior','male']]],
 [5,[['リュカ','monster-wrangler','male'],['ビアンカ','mage','female'],['レックス','warrior','male']]],
 [6,[['レック','warrior','male'],['ハッサン','fighter','male'],['テリー','warrior','male']]],
 [7,[['アルス','warrior','male'],['キーファ','warrior','male'],['マリベル','mage','female']]],
 [8,[['エイト','warrior','male'],['ヤンガス','thief','male'],['ゼシカ','mage','female']]],
 [9,[['ナイン','warrior','male'],['イザヤル','warrior','male'],['サンディ','jester','female']]],
 [10,[['エックス','warrior','male'],['アンルシア','warrior','female'],['ヒューザ','fighter','male']]],
 [11,[['イレブン','warrior','male'],['カミュ','thief','male'],['ベロニカ','mage','female']]]
]);
const catalog=Object.freeze(groups.flatMap(([series,rows],i)=>rows.map(([name,job,sex],j)=>Object.freeze({id:'allstar-'+series+'-'+j,name,job,sex,series,bit:1<<i}))));
// Hidden companions use a separate bitset: the visible 30 and their 10 rewards
// stay unchanged. Story conditions will call the engine's unlockSecretGuest
// only when separately defined, not just because a realm boss was defeated.
const secretCatalog=Object.freeze([
 ['ガライ','dancer','male','r141actor4'],
 ['サマルひめ','cleric','female','castleActor4'],
 ['オルテガ','warrior','male','r72actor4'],
 ['ロザリー','mage','female','r132actor4'],
 ['パパス','warrior','male','castleActor6'],
 ['ターニア','cleric','female','townActor4'],
 ['マチルダ','warrior','female','kingActor5'],
 ['ミーティア','cleric','female','kingActor8'],
 ['セレシア','sage','female','r239actor4'],
 ['エステラ','mage','female','r35actor4'],
 ['セニカ','sage','female','castleActor7'],
 ['けんきゅうしゃ','chronomancer','male','ancient-researcher']
].map(([name,job,sex,art],i)=>Object.freeze({id:'allstar-secret-'+(i+1),name,job,sex,series:i+1,bit:1<<i,art})));
const bySecret=new Map(secretCatalog.map(x=>[x.id,x]));
const byId=new Map([...catalog,...secretCatalog].map(x=>[x.id,x]));
const secretMask=n=>Number.isInteger(n)?n&4095:0;
const secretArt=id=>bySecret.get(id)?.art;
const secretBit=series=>secretCatalog.find(x=>x.series===series)?.bit||0;
// Recovery also preserves an existing guest on older/migrated records with
// a missing separate mask. Ordinary records and public realm bits never grant one.
const restoreSecret=(saved,roster)=>secretMask(saved)|((roster||[]).reduce((m,x)=>m|(bySecret.get(x.id)?.bit||0),0));
const unlockSecret=(mask,series)=>secretMask(mask)|secretBit(series);
const mask=n=>Number.isInteger(n)?n&1023:0;
const isMember=id=>byId.has(id);
const record=(x,level=1)=>{
 // Array.map may supply an array index. All other guests begin at level one.
 const researcher=x.id==='allstar-secret-12'&&level===99;level=researcher?99:1;
 const [str,agi,vit,int,luck,hp,mp]=g.DQ3Levels.sample(x.job,level);
 const equipment=['ぬののふく'],bonus=g.DQ3FieldInventory?.equipmentBonuses(equipment,x.job)||{attack:0,defense:4};
 return {id:x.id,name:x.name,job:x.job,sex:x.sex,level,stats:{str,agi,vit,int,luck,hp,mp,maxHp:hp,maxMp:mp,attack:str+bonus.attack,defense:(agi>>1)+bonus.defense,exp:researcher?9999999:0},...(researcher?{retainedSkills:['time-wall','time-bind','time-rewind','time-door-seal']}:{}),equipment,items:equipment.slice(),equippedSlots:[0]};
};
const merge=(roster,unlocked,hidden=0)=>{
 const out=[...(roster||[])].filter(x=>!bySecret.has(x.id)||(secretMask(hidden)&bySecret.get(x.id).bit)),seen=new Set(out.map(a=>a.id));
 for(const x of catalog)if((mask(unlocked)&x.bit)&&!seen.has(x.id)){out.push(record(x));seen.add(x.id);}
 for(const x of secretCatalog)if((secretMask(hidden)&x.bit)&&!seen.has(x.id)){out.push(record(x));seen.add(x.id);}
 return out;
};
const freshCompanions=roster=>(roster||[]).filter(x=>!isMember(x.id)).map(x=>record(x));
const researcherRecord=()=>record(bySecret.get('allstar-secret-12'),99);
const cycle=n=>Number.isInteger(n)&&n>=1?Math.min(999,n):1;
const ordinaryCount=roster=>(roster||[]).filter(x=>!isMember(x.id)).length;
g.DQ3Allstars=Object.freeze({catalog,secretCatalog,secretMask,secretArt,secretBit,restoreSecret,unlockSecret,mask,isMember,merge,ordinaryCount,freshCompanions,researcherRecord,cycle});
})(globalThis);
