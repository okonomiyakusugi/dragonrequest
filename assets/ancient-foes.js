/* Extra ordinary enemies: origin species from the primordial world; developed
 * species in the ancient era and final time corridors. No story/boss flags.
 * Art data loaded separately; no ROM or external music assets. */
(function(g){'use strict';
const art=g.DQ3AncientFoeArt||{};
const spell=(id,power)=>({type:'spell',id,...(power?{power}:{})});
const breath=(name,element,lo,hi)=>({type:'breath',name,element,power:[lo,hi],guardable:true});
const wave=(name,element,lo,hi,single=false)=>({type:'element-wave',name,element,power:[lo,hi],single});
const hit={type:'physical-only'},sweep={type:'sweep'},critical={type:'critical'},dispel={type:'dispel'},guard={type:'guard'},dance={type:'mp-dance'};
const multi=(hits,ratio=.7,lines)=>({type:'multi-strike',hits,ratio,lines});
const meditate=(amount)=>({type:'meditate',amount});
const quiet=(text)=>({type:'wait',lines:[text]});
const st=(status)=>({type:'status-breath',status});
const s=(id)=>spell(id),ice=breath('こごえるふぶき','ice',220,320),fire=breath('はげしいほのお','fire',220,310),bolt=wave('いなずま','lightning',200,300);
const profile={
 'ゴーレム':['proto',1,'stone',[hit,guard,hit,sweep]],'メタルハンター':['proto',1,'machine',[hit,multi(2,.65),guard]],'ミステリドール':['proto',1,'doll',[dance,s('medapani'),s('rukanan'),hit]],'いしにんぎょう':['proto',1,'doll',[dance,guard,hit,s('sukara')]],'メタルドラゴン':['proto',2,'machine',[hit,fire,sweep]],'デスマシーン':['proto',2,'machine',[sweep,critical,wave('こうねつレーザー','fire',180,260,true),hit]],'キラーマジンガ':['proto',2,'machine',[multi(2,.7),hit,critical]],'じげんりゅう':['proto',3,'dragon',[ice,bolt,s('medapani')]],'プロト・シャドウ':['proto',2,'shadow',[s('zaraki'),ice,{type:'time-stop'},hit]],'バラモス・オリジン':['proto',3,'dragon',[s('ionazun'),fire,s('medapani'),meditate(180)]],'シドー・オリジン':['proto',3,'beast',[s('rukanan'),fire,multi(3,.65),meditate(200)]],'ドラゴロード・オリジン':['proto',3,'dragon',[fire,sweep,dispel,hit]],'ゾーマ・オリジン':['proto',3,'ice',[dispel,ice,s('mahyado'),s('mahoutora')]],'ゲノム・プライム':['proto',3,'mutant',[critical,guard,ice,fire,meditate(140)]],
 'モノリス・タイタン':['proto',3,'stone',[critical,sweep,quiet('おおのじで　ひるねを　している。'),meditate(150)]],'バズズプライム':['proto',2,'mage',[s('bagicross'),s('zaraki'),s('mahotone'),ice]],'タイタン・ギガンテス':['late',3,'stone',[quiet('ちからを　ためた！'),critical,sweep,dispel]],'エンペラー・バズズ':['late',3,'mage',[s('bagicross'),s('mahotone'),s('zaraki'),ice]],'サイクロプス':['ancient',2,'stone',[hit,critical,quiet('ようすを　みている。')]],'アトラス':['ancient',3,'stone',[critical,multi(2,.7),sweep]],'バズズ':['ancient',3,'mage',[s('zaraki'),s('mahotone'),s('ionazun'),ice]],'シルバーデビル':['ancient',1,'mage',[s('bagima'),s('mahotone'),hit]],'デビルロード':['ancient',2,'mage',[s('merami'),s('zaraki'),fire]],
 'どぐうせんし':['ancient',2,'doll',[dance,sweep,s('rukanan')]],'メカバーン':['ancient',2,'machine',[hit,fire,guard,critical]],'デビルアーマー':['ancient',2,'armor',[hit,sweep,critical]],'マジックアーマー':['ancient',2,'armor',[s('mahocanta'),multi(2,.75),hit]],'ようじゅつし':['ancient',1,'mage',[s('merami'),s('mahotone'),s('sukuruto')]],'まどうし':['ancient',1,'mage',[s('merami'),s('hyadaruko'),s('rariho')]],'まどうしゅうと':['ancient',1,'mage',[s('mahocanta'),s('merami'),s('iora'),meditate(60)]],'ワイトキング':['ancient',2,'mage',[s('mahyado'),s('zaraki'),s('mahoutora')]],'キングスライム':['ancient',1,'slime',[hit,s('behoimi'),sweep]],'メタルキング':['ancient',2,'metal',[{type:'flee'},s('mahyado'),hit]],'クロノス・ドラゴン':['ancient',3,'machine',[multi(3,.5),fire,wave('でんじほう','lightning',250,350,true)]],'エンシェント・シャドウ':['ancient',3,'shadow',[s('mahoutora'),s('zaraki'),wave('おうの　ちから','dark',250,330),dispel]],'エンシェント・キメラ':['ancient',3,'mutant',[guard,s('ionazun'),multi(3,.55),meditate(220),dispel]],
 'ガイアゴーレム':['late',3,'stone',[sweep,guard,bolt,critical]],'オメガマシン':['late',3,'machine',[multi(3,.75),critical,wave('はかいのひかり','lightning',270,390),guard]],'キラーカイザー':['late',3,'machine',[multi(3,.75),sweep,s('mahocanta'),guard]],'オリハルコン・ハンター':['late',3,'machine',[quiet('てきを　ねらっている！'),critical,multi(3,.8),hit]],'スライムオリジン':['late',3,'origin-slime',[sweep,dispel,meditate(12),hit]],'アカシック・ドール':['late',3,'doll',[dance,s('mahotone'),{type:'time-stop'},meditate(180),dispel]],'アストラル・ドラゴン':['late',3,'machine',[quiet('ひかりを　ためている！'),wave('ほしのひかり','lightning',350,470),fire,dispel,meditate(180)]],'エンペラー・アーマー':['late',3,'armor',[multi(3,.8),critical,guard,meditate(180)]],'アルケイン・ソーサラー':['late',3,'mage',[s('mahocanta'),s('meragaia'),spell('ionazun',[280,390]),dispel,s('mahotone')]],'アビス・チェスト':['late',3,'chest',[s('zaraki'),s('medapani'),critical,guard]],'えでんのいひつ':['late',3,'chest',[wave('よくぼうの　せいさん','dark',260,360),quiet('たからの　まぼろしが　みえる！'),critical,{type:'time-stop'}]],'インペリアル・バラモス':['late',3,'dragon',[spell('ionazun',[280,390]),dispel,s('medapani'),ice,meditate(240)]],'ジェネシス・シドー':['late',3,'beast',[meditate(260),multi(3,.8),s('rukanan'),fire,ice]],'エンペラー・ドラゴロード':['late',3,'dragon',[quiet('おおきく　いきを　すいこんだ！'),breath('むらさきのほのお','fire',330,460),critical,dispel]],'エンシェント・ゾーマ':['late',3,'ice',[dispel,ice,spell('mahyadedos',[270,390]),s('mahoutora'),st('paralyzed')]],'ゲノムロード':['late',3,'mutant',[dispel,fire,ice,multi(3,.65)]],'ジェノシドー':['late',3,'beast',[fire,multi(3,.65),s('rukanan')]],'プラチナキング':['late',3,'metal',[{type:'flee'},s('mahyado'),hit]],'ゴールデンスライム':['late',2,'metal',[{type:'flee'},spell('ionazun',[200,290]),s('behoma')]]
};
const normalize=n=>String(n||'').normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s　・]/g,'');
const pool=Object.entries(art).map(([name,sprite],i)=>{
 const spec=profile[name];if(!spec)throw Error('Ancient enemy without profile: '+name);
 const [era,tier,family,attacks]=spec;
 const key='ancient-foe-'+(i+1),isMetal=family==='metal'||family==='origin-slime';
 const drops=family==='mage'?['まほうのせいすい',16]:family==='machine'?['まもりのたね',32]:family==='stone'?['ちからのたね',32]:isMetal?['いのちのきのみ',32]:family==='chest'?['いのりのゆびわ',16]:['せかいじゅのは',32];
 return {key,name,sprite,era,tier,family,attacks,drop:{item:drops[0],oneIn:drops[1]},area:era==='proto'?'プロトン':era==='ancient'?'こだいムー':'ときのはざま'};
});
const get=name=>pool.find(m=>normalize(m.name)===normalize(name)),byKey=k=>pool.find(m=>m.key===k?.split(':')[0]);
const portrait=n=>get(n)?.sprite;
const draw=(c,k,x,y)=>{const a=byKey(k)?.sprite;if(!a)return false;for(let j=0;j<a.h;j++)for(let i=0;i<a.w;i++){let p=parseInt(a.rows[j][i],16);if(p){c.fillStyle=a.pal[p];c.fillRect(x+i,y+j,1,1);}}return true;};
function grade(m){
 const r={death:1,sleep:1,confuse:1,paralysis:1,seal:0,defenseDown:0,fire:1,ice:1,lightning:1,dark:1,wind:0,blast:1};
 if(m.family==='machine')Object.assign(r,{death:3,sleep:2,paralysis:0,lightning:0});
 if(m.family==='dragon')Object.assign(r,{fire:2,ice:0,lightning:0});
 if(m.family==='ice')Object.assign(r,{ice:3,fire:0,lightning:0});
 if(m.family==='shadow')Object.assign(r,{death:2,sleep:2,fire:0,lightning:0,dark:3,blast:0});
 if(m.family==='armor'||m.family==='mutant')Object.assign(r,{lightning:0,fire:0,death:2});
 if(m.family==='doll')Object.assign(r,{confuse:0,seal:0});
 if(m.family==='stone')Object.assign(r,{sleep:0,confuse:1,lightning:0});
 if(m.family==='mage')Object.assign(r,{seal:0,lightning:0});
 if(m.family==='metal'||m.family==='origin-slime')Object.assign(r,{death:3,sleep:3,confuse:3,paralysis:2,fire:3,ice:3,lightning:3,dark:3,wind:3,blast:3});
 return r;
}
// Match the surrounding region's existing economy. Each formation has a
// regional budget, with a modest premium for high-tier ordinary species.
// True metal species are rare, independent of mechanical-looking names.
const weight=m=>m.family==='metal'?.22:m.family==='origin-slime'?.35:1;
function pickWeighted(list,rng){
 let n=rng()*list.reduce((sum,m)=>sum+weight(m),0);
 for(const m of list){n-=weight(m);if(n<0)return m;}return list.at(-1);
}
function encounter(entries,zone,level=120,economy={}){
 if(!entries?.length)return null;
 let span=entries.reduce((n,m)=>n+m.sprite.w,0)+8*(entries.length-1);if(span>248)return null;
 const groups=[],positions={},sprites={};let x=Math.round((256-span)/2);
 const sets=new Map();for(const m of entries)sets.set(m.key,{m,count:(sets.get(m.key)?.count||0)+1});
 for(const [k,{m,count}] of sets){
  const y=136-m.sprite.h,early=m.era==='proto',late=m.era==='late',front=/frontier/.test(zone);
  const t=m.tier,metal=m.family==='metal'||m.family==='origin-slime';
  const eraIndex=Math.max(0,Math.min(10,Math.round((level-185)/7)));
  const xpBudget=economy.xp??(early?250000:Math.round((440000+eraIndex*60000)*.55));
  const goldBudget=early?Math.round(2750*(economy.strength??1)):5500+eraIndex*600;
  const tierReward=[.86,1,1.20][t-1];
  const xp=m.name==='メタルキング'?700000:m.name==='プラチナキング'?1050000:m.name==='ゴールデンスライム'?400000:m.family==='origin-slime'?Math.round(xpBudget*1.35):Math.round(xpBudget*tierReward/entries.length);
  const gold=m.name==='ゴールデンスライム'?18000:m.family==='metal'?650:m.family==='origin-slime'?Math.round(goldBudget*1.35):Math.round(goldBudget*tierReward/entries.length);
  const hp=m.name==='まどうしゅうと'?650:m.family==='origin-slime'?55:metal?m.name==='プラチナキング'?40:18:early?(front?[260,620,1250]:[460,1050,2100])[t-1]:late?[2200,3000,4700][t-1]:[1200,2100,3300][t-1];
  const attack=metal?Math.min(480,170+t*50):early?(front?[360,510,690]:[440,650,840])[t-1]:late?[800,980,1150][t-1]:[580,760,920][t-1];
  const defense=m.name==='まどうしゅうと'?180:metal?1999:early?145+t*32:late?440+t*62:300+t*45;
  const nat=[...m.attacks.filter(a=>a?.type==='spell').map(a=>a.id),...(extraSpells[m.name]??[])];
  const mana=m.family==='machine'?24:m.family==='mage'||m.family==='ice'?120:84;
  const members=Array.from({length:count},(_,j)=>{const id=k+':'+j;positions[id]=[x,y];x+=m.sprite.w+8;
    return {id,hp,maxHp:hp,mp:mana,maxMp:mana,...(/バラモス/.test(m.name)?{regeneration:1}:{}),thirdWorldUnlocked:true,battleBoss:false,family:m.family==='machine'?'machine':undefined,resistances:grade(m),spells:[...new Set(nat)]};});
  sprites[k]={w:m.sprite.w,h:m.sprite.h,baseY:y};
  groups.push({id:k,name:m.name,attack,defense,agility:metal?680:m.name==='キラーカイザー'?870:m.name==='オリハルコン・ハンター'?820:early?185+t*48:late?425+t*65:295+t*55,
    experience:xp,gold,members});
 }
 return {id:'ancient-foes-'+zone,zone,groups,positions,enemyArt:{art:sprites,drawEnemy:draw},canEscape:true,areaLevel:level,ancient:true,nativeDungeon:false};
}
function roll(spot,zone,profile,rng=Math.random){
 // Called only after existing encounter rate/safety logic succeeded. No new
 // RNG gate on normal movement. Do not replace untouched original-world foes.
 const proto=spot.room==='ancientField';let candidates=[];
 if(proto){
   const near=/frontier/.test(zone),high=/snow|volcano|high/.test(zone);
   candidates=pool.filter(m=>m.era==='proto'&&m.tier<=(near?1:high?3:2));
 }else {
   const unlocked=spot.quest?.riftTimeKeyGranted===true;
   // Top tier only in final-era corridor; replayable after story completion.
   const late=unlocked&&spot.room==='riftSecond';
   if(!['riftAliahan','riftFirst','riftSecond'].includes(spot.room))return null;
   candidates=pool.filter(m=>m.era===(late?'late':'ancient'));
 }
 if(!candidates.length||rng()>=.37)return null;
 const m=pickWeighted(candidates,rng);
 let entries=[m];
 if(m.family!=='metal'&&m.family!=='origin-slime'&&m.sprite.w<=74&&m.tier<=2&&rng()<.48){
   const c=candidates.filter(n=>n.family!=='metal'&&n.family!=='origin-slime'&&n.tier<=2&&n.sprite.w+m.sprite.w+8<=248);
   if(c.length)entries.push(pickWeighted(c,rng));
 }
 return encounter(entries,zone,profile?.level??(proto?130:200),profile??{});
}
// Encounter AI. The strongest species are ordinary enemies: no endless
// full-heal loops, mandatory equipment, irreversible inventory changes,
// forced exits or boss flags. Major attacks advertise a turn to respond.
const prepare=(key,lines)=>({type:'ancient-prepare',key,lines:[lines]});
const recover=(amount,mp=0,clean=false,dispel=false)=>({type:'ancient-recover',amount,mp,clean,dispel});
const pose=(mode,lines)=>({type:'ancient-stance',mode,lines:[lines]});
const aim={type:'ancient-lock',lines:['じっと　ねらいを　さだめた！']};
const slash=(hits,ratio,lines,focus=false,pierce=false)=>({...multi(hits,ratio,[lines]),focus,pierce});
const rest={type:'guard'};
const phases={
 'アストラル・ドラゴン':prepare('star','むねの　ひかりが　つよくなった！'),
 'エンペラー・ドラゴロード':prepare('purple','おおきく　いきを　すいこんだ！'),
 'タイタン・ギガンテス':prepare('smash','おおきく　こんぼうを　ふりかぶった！'),
 'バズズプライム':prepare('blast','からだが　あやしく　ふくらんだ！'),
 'エンペラー・バズズ':prepare('fake','からだが　あやしく　ふくらんだ！'),
 'モノリス・タイタン':prepare('nap','おおのじで　ひるねを　はじめた！'),
 'エンシェント・ゾーマ':prepare('frost','こおりの　けっかいが　ひかりだした！'),
 'アルケイン・ソーサラー':prepare('arcane','まわりに　まりょくが　あつまっていく！')
};
const released={
 star:wave('ほしのひかり','lightning',330,430),
 purple:breath('むらさきのほのお','fire',330,440),
 smash:{...sweep,lines:['てんを　くだくように','こんぼうを　たたきつけた！']},
 blast:{type:'ancient-burst',power:[180,255],name:'メガンテ'},
 fake:spell('ionazun',[255,340]),
 nap:recover(140,0,false,false),
 frost:breath('こおりのあらし','ice',310,420),
 arcane:spell('ionazun',[300,420])
};
// Any extra spells used by scripted branches must be usable by that species.
const extraSpells={
 'バラモス・オリジン':['merazoma','ionazun','medapani'],
 'インペリアル・バラモス':['merazoma','ionazun','medapani'],
 'シドー・オリジン':['rukanan'], 'ジェネシス・シドー':['rukanan'],
 'キラーカイザー':['mahocanta'], 'アルケイン・ソーサラー':['ionazun','mahotone','mahocanta'],
 'バズズプライム':['mahotone','zaraki','bagicross'], 'エンペラー・バズズ':['ionazun','mahotone','zaraki'],
 'エンシェント・キメラ':['ionazun','rukanan'], 'ゲノムロード':['ionazun'],
 'アビス・チェスト':['zaraki','medapani'],
 'まどうしゅうと':['mahocanta','merami','iora'],
 'まどうし':['rariho'], 'ようじゅつし':['sukuruto'],
 'スライムオリジン':[], 'エンペラー・アーマー':['baikiruto']
};
function scripted(q,m){
 const {actor,turn=1,actionIndex:i=0,rng}=q,n=m.name,L=m.attacks,low=actor.hp<actor.maxHp*.55,cycle=turn%4;
 if(actor.ancientPending){
  const p=actor.ancientPending;
  if(p.hp-actor.hp>=Math.max(1,Math.ceil(actor.maxHp*.32))&&p.key!=='nap')
   return {type:'ancient-cancel',lines:['ちからを　ためきれなかった！']};
  const a=p.key==='fake'&&rng()<.22?released.blast:released[p.key];return a?{...a,release:true}:hit;
 }
 // Extra actions are attacks/support, not repeated recovery or preparations.
 if(i>0){
  if(n==='キラーカイザー')return slash(2,.52,'すばやく　きりつけた！');
  if(n==='デスマシーン'||n==='オメガマシン')return hit;
  if(n==='アルケイン・ソーサラー')return spell('ionazun',[150,210]);
  if(n==='エンペラー・アーマー')return critical;
  return rng()<.55?hit:L.find(a=>a.type==='breath'||a.type==='element-wave')??hit;
 }
 switch(n){
 case 'キラーカイザー': return cycle===1?pose('physical','ぶつりはんしゃの　そうこうを　ひらいた！'):cycle===2?pose('magic','じゅもんはんしゃの　そうこうを　ひらいた！'):slash(3,.58,'れいしきの　れんげき！',true,true);
 case 'オリハルコン・ハンター':return turn%3===1?aim:turn%3===2?{...critical,focus:true,lines:['ひょうてきに　きりこんだ！']}:slash(2,.6,'メタルバスター！',true,true);
 case 'スライムオリジン':return turn===3?recover(18,12,true,true):turn%4===1?{...sweep,lines:['ぷるんと　たいあたりした！']}:turn%4===2?wave('ひかりのしずく','lightning',150,220):hit;
 case 'アカシック・ドール':return cycle===1?{...dance,all:true,amount:18}:cycle===2?{type:'time-stop'}:cycle===3?low?recover(180,10):s('mahotone'):dispel;
 case 'ゲノム・プライム':return cycle===1?pose('shell','からだが　かたい　からに　おおわれた！'):cycle===2?critical:cycle===3?fire:ice;
 case 'エンシェント・キメラ':return cycle===1?pose('shell','まていの　すがたに　かわった！'):cycle===2?spell('ionazun',[180,260]):cycle===3?slash(3,.6,'ごうわんの　れんげき！'):low?recover(220,0,true):dispel;
 case 'ゲノムロード':return cycle===1?dispel:cycle===2?fire:cycle===3?ice:slash(3,.68,'ひほうの　れんげき！');
 case 'ジェネシス・シドー':return turn%2===1?(low&&turn%4===3?recover(230,0,true):rest):slash(3,.62,'むすうの　うでで　おそいかかった！',true,true);
 case 'シドー・オリジン':return low&&turn===3?recover(180,0,true):cycle===1?s('rukanan'):cycle===2?fire:slash(2,.68,'するどい　つめで　おそいかかった！',true);
 case 'バラモス・オリジン':case 'インペリアル・バラモス':return cycle===1?s('ionazun'):cycle===2?fire:cycle===3?s('medapani'):s('merazoma');
 case 'ゾーマ・オリジン':return cycle===1?dispel:cycle===2?ice:cycle===3?s('mahyado'):s('mahoutora');
 case 'エンペラー・アーマー':return cycle===1?pose('shell','よろいを　かためた！'):cycle===2?slash(3,.6,'つるぎのまい！'):cycle===3?critical:low&&turn===4?recover(240,0,true):hit;
 case 'えでんのいひつ':return cycle===1?wave('よくぼうの　せいさん','dark',240,310):cycle===2?{type:'time-stop'}:cycle===3?critical:pose('shell','ふたを　とじた！');
 case 'アビス・チェスト':return cycle===1?s('zaraki'):cycle===2?s('medapani'):cycle===3?critical:rest;
 case 'エンシェント・シャドウ':return cycle===1?s('mahoutora'):cycle===2?s('zaraki'):cycle===3?wave('おうの　ちから','dark',220,300):dispel;
 case 'プロト・シャドウ':return cycle===1?ice:cycle===2?s('zaraki'):cycle===3?{type:'time-stop'}:hit;
 case 'まどうしゅうと':return turn===1?s('mahocanta'):low&&turn===4?recover(60):turn%2===0?s('iora'):s('merami');
 case 'オメガマシン':return cycle===1?pose('shell','じゅうそうこうを　てんかいした！'):cycle===2?wave('はかいのひかり','lightning',270,390):slash(3,.62,'つづけて　きりつけた！');
 case 'ガイアゴーレム':return cycle===1?rest:cycle===2?bolt:cycle===3?critical:sweep;
 case 'クロノス・ドラゴン':return cycle===1?fire:cycle===2?wave('でんじほう','lightning',230,320,true):slash(3,.5,'こうげきが　ふりそそぐ！');
 case 'アストラル・ドラゴン':return cycle===1?phases[n]:cycle===3?fire:low&&turn===4?recover(180):hit;
 case 'エンペラー・ドラゴロード':return cycle===1?phases[n]:cycle===3?critical:hit;
 case 'タイタン・ギガンテス':return cycle===1?phases[n]:cycle===3?critical:hit;
 case 'モノリス・タイタン':return cycle===1?critical:cycle===2?phases[n]:sweep;
 case 'バズズプライム':case 'エンペラー・バズズ':return low&&turn>=2&&turn<=4?phases[n]:cycle===1?s('bagicross'):cycle===2?s('mahotone'):s('zaraki');
 case 'エンシェント・ゾーマ':return cycle===1?dispel:cycle===2?phases[n]:cycle===3?ice:spell('mahyadedos',[260,350]);
 case 'アルケイン・ソーサラー':return cycle===1?s('mahocanta'):cycle===2?phases[n]:cycle===3?s('mahotone'):recover(0,30,false,true);
 default:{
  const choice=L[Math.floor(rng()*L.length)];
  return choice?.type==='meditate'&&(!low||turn%3!==0)?hit:choice??hit;
 }
 }
}
const rules={
 enemyActionCount:(u,rng,turn)=>{const m=byKey(u.id);if(!m)return undefined;if(u.ancientPending)return 1;
  if(m.name==='キラーカイザー')return turn%4>=3?2:1;
  if(m.name==='アルケイン・ソーサラー')return turn%4===0?2:1;
  if(m.name==='ジェネシス・シドー')return turn%2===0?2:1;
  if(phases[m.name])return 1;
  return m.tier>=3&&m.era!=='proto'&&rng()<.25?2:1;
 },
 enemyAction(q){const m=byKey(q.actor.id);if(!m)return null;const c=scripted(q,m);const cost=g.DQ3BattleSpells?.catalog?.[c?.id]?.mp??g.DQ3SpecialSpells?.entries?.find(e=>e[0]===c?.id)?.[2]??0;return c?.type==='spell'&&q.actor.mp<cost?{...hit,release:c.release}:c;},
 regenerate:({foe,round})=>{const m=byKey(foe.id);return m?.name==='バラモス・オリジン'?60:m?.name==='インペリアル・バラモス'?100:0;}
};
function describe(name){const m=get(name);return m?m.drop:null;}
function drop(name,draw){const d=describe(name);if(!d)return null;const r=draw();return r<256/d.oneIn?{item:d.item,monsterName:name}:null;}
g.DQ3AncientFoes=Object.freeze({pool,get,byKey,portrait,encounter,roll,weight,rules,describe,drop});
})(globalThis);
