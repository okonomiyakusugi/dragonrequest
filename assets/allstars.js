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
const byId=new Map(catalog.map(x=>[x.id,x]));
const mask=n=>Number.isInteger(n)?n&1023:0;
const isMember=id=>byId.has(id);
const record=x=>{
 const [str,agi,vit,int,luck,hp,mp]=g.DQ3Levels.sample(x.job,1);
 const equipment=['ぬののふく'],bonus=g.DQ3FieldInventory?.equipmentBonuses(equipment,x.job)||{attack:0,defense:4};
 return {id:x.id,name:x.name,job:x.job,sex:x.sex,level:1,stats:{str,agi,vit,int,luck,hp,mp,maxHp:hp,maxMp:mp,attack:str+bonus.attack,defense:(agi>>1)+bonus.defense,exp:0},equipment,items:equipment.slice(),equippedSlots:[0]};
};
const merge=(roster,unlocked)=>{
 const out=[...(roster||[])],seen=new Set(out.map(a=>a.id));
 for(const x of catalog)if((mask(unlocked)&x.bit)&&!seen.has(x.id)){out.push(record(x));seen.add(x.id);}
 return out;
};
const freshCompanions=roster=>(roster||[]).filter(x=>!isMember(x.id)).map(x=>record(x));
const cycle=n=>Number.isInteger(n)&&n>=1?Math.min(999,n):1;
const ordinaryCount=roster=>(roster||[]).filter(x=>!isMember(x.id)).length;
g.DQ3Allstars=Object.freeze({catalog,mask,isMember,merge,ordinaryCount,freshCompanions,cycle});
})(globalThis);
