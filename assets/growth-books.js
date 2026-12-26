/* Optional growth-book rules. Rates modify future level gains, never current stats. */
(function(g){
'use strict';
const labels=Object.freeze(['ちから','すばやさ','たいりょく','かしこさ','うんのよさ','さいだいHP','さいだいMP']);
const cap=40;
const ZERO=Object.freeze(labels.map(()=>0));
const single=i=>ZERO.map((_,j)=>j===i?15:0);
const effects=Object.freeze(Object.fromEntries([
 ['ごうけつのしょ',single(0)],['はやてのしょ',single(1)],['タフのしょ',single(2)],['ちえのしょ',single(3)],
 ['かいうんのしょ',single(4)],['いのちのしょ',single(5)],['まりょくのしょ',single(6)],
 ['おてんばのしょ',[10,10,0,-10,0,0,0]],['てつじんのしょ',[0,-10,10,0,0,10,0]],
 ['きれもののしょ',[0,0,-10,10,0,0,10]],['ひねくれのしょ',[-10,10,0,0,10,0,0]],
 ['オルマイのしょ',ZERO.map(()=>5)]
].map(([name,rates])=>[name,Object.freeze(rates)])));
const rare='オルマイのしょ',rareClaim='growth-book:omni';
// SFC personality books adapted to the existing cumulative growth system.
// They are distinct found items, not additional pachisi lottery prizes.
const remakeBooks=Object.freeze({
 'ちからのひみつ':Object.freeze([15,-10,0,-15,-10,0,0]),
 'あたまがさえるほん':Object.freeze([0,10,-10,20,-5,0,0]),
 'ずるっこのほん':Object.freeze([-5,5,-5,10,0,0,0]),
 'かなしいものがたり':Object.freeze([-5,-5,0,5,8,0,0]),
 'ユーモアのほん':Object.freeze([0,10,-3,8,5,0,0]),
 'おてんばじてん':Object.freeze([5,5,-10,-5,-5,0,0]),
 'まけたらあかん':Object.freeze([-3,3,3,-3,-3,0,0]),
 // A one-time gift from the hero’s mother; never included in the lottery.
 'がんこもののしょ':Object.freeze([0,-5,10,-5,0,5,0]),
 'かいうんのほん':Object.freeze([-5,0,-5,0,15,0,0]),
 'あまえんぼうじてん':Object.freeze([-3,0,-5,3,0,0,0]),
 'やさしくなれるほん':Object.freeze([3,-3,3,5,-3,0,0]),
 'しゅくじょへのみち':Object.freeze([0,-10,-3,5,20,0,0]),
 'ごうけつのひけつ':Object.freeze([20,-15,0,-10,-15,0,0])
});
const ordinary=Object.freeze(Object.keys(effects).filter(i=>i!==rare));
const clamp=n=>Number.isSafeInteger(n)?Math.min(cap,Math.max(-cap,n)):0;
const restore=row=>Array.isArray(row)?ZERO.map((_,i)=>clamp(row[i])):ZERO;
const rates=(record,id)=>record&&Object.hasOwn(record,id)?restore(record[id]):ZERO;
// The postgame wish uses the remake's existing cumulative growth-book system.
const privateBook=[5,5,0,-5,10,0,0];
const lookup=name=>name==='エッチなほん'?privateBook:Object.hasOwn(effects,name)?effects[name]:Object.hasOwn(remakeBooks,name)?remakeBooks[name]:null;
function restoreRecord(raw,ids){
 const out=Object.create(null);
 for(const id of ids){const row=rates(raw,id);if(row.some(Boolean))out[id]=row;}
 return out;
}
// Show a job's normal growth tendency, compared using the same level range.
const referenceJobs=['hero','warrior','fighter','mage','cleric','merchant','jester','sage'];
const transferBoost=actor=>actor?.jobChanged===true?20:0;
const totalBonuses=(row,transfer=0)=>restore(row).map(n=>(100+n)*(100+transfer)/100-100);
function displayRanks(job,row,transfer=0,gear=null){
 const curve=g.DQ3Levels;
 if(!curve)return ZERO.map(()=>3);
 const baseline=curve.gain(job,1,30);
 const pool=referenceJobs.map(j=>curve.gain(j,1,30));
 const bonuses=totalBonuses(row,transfer).map((n,i)=>(100+n)*(gear?.[i]??100)/100-100);
 return labels.map((_,i)=>{
  const max=Math.max(1,...pool.map(x=>x[i]));
  const ratio=baseline[i]*(1+bonuses[i]/100)/max;
  return 1+[.18,.38,.57,.83].filter(bound=>ratio>=bound).length;
 });
}
// A description of the visible growth profile, not a separate modifier.
function temperament(ranks){
 const [str,agi,vit,int,luck,hp,mp]=ranks;
 const sentence=word=>word+'　せいかくですね。';
 if(ranks.every(n=>n>=4))return sentence('なんでもこなす');
 if(str>=5&&agi>=5)return sentence('たたかいむきの');
 if(str>=5&&vit>=4&&hp>=4)return sentence('たくましい');
 const types=[
  [str,'ちからじまんの'],[agi,'みがるな'],[(vit+hp)/2,'からだのじょうぶな'],
  [(int+mp)/2,'あたまのきれる'],[luck,'うんのつよい']
 ].sort(([a],[b])=>b-a);
 return sentence(types[0][0]>=4&&types[0][0]>types[1][0]?types[0][1]:'バランスのよい');
}
function plan(row,name){
 const effect=lookup(name);if(!effect)return null;
 const prior=restore(row),next=prior.map((n,i)=>clamp(n+effect[i]));
 return {next,changes:labels.map((label,i)=>({label,delta:next[i]-prior[i]})).filter(r=>r.delta!==0)};
}
function growth(deltas,row,byte,transfer=0){
 const bonuses=restore(row),multipliers=bonuses.map(n=>(100+n)*(100+transfer));
 if(multipliers.every(n=>n===10000))return deltas;
 return deltas.map((d,i)=>{
  if(multipliers[i]===10000||d<=0)return d;
  const x=d*multipliers[i],tail=x%10000;
  return Math.floor(x/10000)+(tail>0&&byte()*10000<tail*256?1:0);
 });
}
function reward(course,claimed,rng){
 if(course>=4&&!claimed&&rng()<0.25)return rare;
 return ordinary[Math.max(0,Math.min(ordinary.length-1,Math.floor(rng()*ordinary.length)))];
}
const api=Object.freeze({labels,effects,rare,rareClaim,ordinary,rates,lookup,restoreRecord,plan,displayRanks,temperament,growth,transferBoost,totalBonuses,reward});
g.DQ3GrowthBooks=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
