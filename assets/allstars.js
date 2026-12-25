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
// Hidden companions use a separate bitset from the thirty regular guests.
// They are discovered through optional meetings with the hearts of witnesses.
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
// First adventure: newly met veterans should be usable without dozens of
// low-level errands. They start below the active party, not above it, with
// ordinary clothes and no mastery or rare equipment. Existing records and
// subsequent adventure cycles keep their exact previous/reset levels.
const entryLevel=(party,cycle=1,expanded=false)=>{
 if(cycle!==1||!expanded)return 1;
 const levels=(party||[]).filter(a=>a.hp>0).map(a=>Math.max(1,Math.min(255,Math.trunc(Number(a.level)||1)))).sort((a,b)=>a-b);
 if(!levels.length)return 1;
 const m=levels.length>>1,median=levels.length%2?levels[m]:(levels[m-1]+levels[m])/2;
 return Math.max(1,Math.min(120,Math.floor(median*.78)));
};
function veteranStats(x,level){
 const L=g.DQ3Levels,stats=L.sample(x.job,1);
 // Stable identity-seeded growth through the same expanded rules as play.
 // No randomized reroll on save/load, no stat seeds or mastery bonuses.
 let seed=2166136261;for(const c of x.id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const byte=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>24;};
 for(let lv=1;lv<level;lv++){
  const delta=L.growthAmounts(x.job,stats,L.roll(x.job,lv,stats,byte,true),{expanded:true});
  delta.forEach((v,i)=>stats[i]+=v);
 }
 return stats;
}
const record=(x,requested=1,researcher=false)=>{
 const level=researcher?99:Math.max(1,Math.min(120,Math.trunc(Number(requested)||1)));
 const [str,agi,vit,int,luck,hp,mp]=researcher?g.DQ3Levels.sample(x.job,99):level>1?veteranStats(x,level):g.DQ3Levels.sample(x.job,1);
 const equipment=['ぬののふく'],bonus=g.DQ3FieldInventory?.equipmentBonuses(equipment,x.job)||{attack:0,defense:4};
 return {id:x.id,name:x.name,job:x.job,sex:x.sex,level,stats:{str,agi,vit,int,luck,hp,mp,maxHp:hp,maxMp:mp,attack:str+bonus.attack,defense:(agi>>1)+bonus.defense,exp:researcher?9999999:g.DQ3Levels.experienceFor(x.job,level,level>1)},...(researcher?{retainedSkills:['time-wall','time-bind','time-rewind','time-door-seal']}:{}),equipment,items:equipment.slice(),equippedSlots:[0]};
};
const merge=(roster,unlocked,hidden=0,newLevel=1)=>{
 const out=[...(roster||[])].filter(x=>!bySecret.has(x.id)||(secretMask(hidden)&bySecret.get(x.id).bit)),seen=new Set(out.map(a=>a.id));
 for(const x of catalog)if((mask(unlocked)&x.bit)&&!seen.has(x.id)){out.push(record(x,newLevel));seen.add(x.id);}
 for(const x of secretCatalog)if((secretMask(hidden)&x.bit)&&!seen.has(x.id)){out.push(record(x,x.series===12?1:newLevel));seen.add(x.id);}
 return out;
};
// After the shadow of a series is defeated, a surviving echo remembers one
// familiar hero. These meetings don't alter the original history. Recruiting
// through Luida is optional; a full party can register an echo without loss.
const secretMeetings=Object.freeze([
 [1,[13,3],'allstar-1-0','アレフ',[
  ['ガライ「その　けんの　おと……。','　なつかしい　たびびとの　おとだ。'],['　あの　たびを　うたにして','　つぎの　よへ　とどけたいのじゃ。']]],
 [2,[13,3],'allstar-2-1','サマル',[
  ['＊「おにいちゃん！','　また　たびに　でるのね。'],['　こんどは　わたしも','　おにいちゃんを　まもりたいの。」']]],
 [4,[14,3],'allstar-4-2','ピサロ',[
  ['ロザリー「あなたの　こころが','　にくしみから　はなれたことが','　ほんとうに　うれしい……。'],['　この　やさしい　おもいを','　ほかの　ひとにも　つたえたい。']]],
 [5,[13,5],'allstar-5-0','リュカ',[
  ['パパス「ずいぶん　おおきく','　なったものだ……。'],['　もう　おまえの　あるくみちを','　うしろから　みまもるだけでは','　ないようだな。']]],
 [6,[13,3],'allstar-6-0','レック',[
  ['ターニア「おにいちゃん。','　どんなに　とおい　せかいでも','　わたしは　わすれないよ。'],['　わたしも　みんなの','　ちからに　なりたいの。']]],
 [7,[14,4],'allstar-7-0','アルス',[
  ['マチルダ「ひとを　しんじることの','　むずかしさを　しっている。'],['　だからこそ　こんどは','　ひとびとの　あしたを　まもろう。']]],
 [8,[14,4],'allstar-8-0','エイト',[
  ['ミーティア「この　きおくのなかで','　ようやく　おはなしが　できます。'],['　こんどは　わたくしも','　じぶんのあしで　ともに　ゆきたい。']]],
 [9,[18,3],'allstar-9-0','ナイン',[
  ['セレシア「ひとびとの　いのりが','　ここまで　とどきました。'],['　あたたかい　おもいこそ','　せかいを　ささえる　ちからです。']]],
 [10,[12,4],'allstar-10-0','エックス',[
  ['エステラ「みんなが　ともに','　いきられる　せかいを','　わたしは　しんじています。'],['　その　ねがいを　わたしにも','　まもらせてください。']]],
 [11,[13,4],'allstar-11-0','イレブン',[
  ['セニカ「ときを　こえるのは','　かこを　うばうためでは　ない。'],['　たいせつな　おもいを','　みらいへ　つなぐためなのです。']]]
].map(([series,at,witness,witnessName,pages])=>Object.freeze({series,room:'riftRealm'+series,at,witness,witnessName,pages,guest:bySecret.get('allstar-secret-'+series)})));
const secretMeet=(room,q,mask)=>secretMeetings.find(d=>d.room===room&&!(secretMask(mask)&d.guest.bit)&&g.DQ3RiftRealms?.won(q,g.DQ3RiftRealms.defs.find(r=>r.n===d.series)));
const secretWitness=(d,party)=>!!d&&party.some(a=>a.id===d.witness&&a.hp>0);
const freshCompanions=roster=>(roster||[]).filter(x=>!isMember(x.id)).map(x=>record(x,1));
const researcherRecord=()=>record(bySecret.get('allstar-secret-12'),99,true);
const cycle=n=>Number.isInteger(n)&&n>=1?Math.min(999,n):1;
const ordinaryCount=roster=>(roster||[]).filter(x=>!isMember(x.id)).length;
g.DQ3Allstars=Object.freeze({catalog,secretCatalog,secretMask,secretArt,secretBit,restoreSecret,unlockSecret,mask,isMember,merge,ordinaryCount,freshCompanions,researcherRecord,entryLevel,cycle,secretMeetings,secretMeet,secretWitness});
})(globalThis);
