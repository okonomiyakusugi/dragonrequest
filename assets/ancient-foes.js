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
 'モノリス・タイタン':['proto',3,'stone',[critical,sweep,quiet('おおのじで　ひるねを　している。'),meditate(150)]],'バズズプライム':['proto',2,'mage',[s('bagikurosu'),s('zaraki'),s('mahotone'),ice]],'タイタン・ギガンテス':['late',3,'stone',[quiet('ちからを　ためた！'),critical,sweep,dispel]],'エンペラー・バズズ':['late',3,'mage',[s('bagikurosu'),s('mahotone'),s('zaraki'),ice]],'サイクロプス':['ancient',2,'stone',[hit,critical,quiet('ようすを　みている。')]],'アトラス':['ancient',3,'stone',[critical,multi(2,.7),sweep]],'バズズ':['ancient',3,'mage',[s('zaraki'),s('mahotone'),s('ionazun'),ice]],'シルバーデビル':['ancient',1,'mage',[s('bagima'),s('mahotone'),hit]],'デビルロード':['ancient',2,'mage',[s('merami'),s('zaraki'),fire]],
 'どぐうせんし':['ancient',2,'doll',[dance,sweep,s('rukanan')]],'メカバーン':['ancient',2,'machine',[hit,fire,guard,critical]],'デビルアーマー':['ancient',2,'armor',[hit,sweep,critical]],'マジックアーマー':['ancient',2,'armor',[s('mahori'),multi(2,.75),hit]],'ようじゅつし':['ancient',1,'mage',[s('merami'),s('mahotone'),s('sukuruto')]],'まどうし':['ancient',1,'mage',[s('merami'),s('hyadaruko'),s('rariho')]],'まどうしゅうと':['ancient',1,'mage',[s('mahori'),s('merami'),s('iora'),meditate(60)]],'ワイトキング':['ancient',2,'mage',[s('mahyado'),s('zaraki'),s('mahoutora')]],'キングスライム':['ancient',1,'slime',[hit,s('behoimi'),sweep]],'メタルキング':['ancient',2,'metal',[{type:'flee'},s('mahyado'),hit]],'クロノス・ドラゴン':['ancient',3,'machine',[multi(3,.5),fire,wave('でんじほう','lightning',250,350,true)]],'エンシェント・シャドウ':['ancient',3,'shadow',[s('mahoutora'),s('zaraki'),wave('おうの　ちから','dark',250,330),dispel]],'エンシェント・キメラ':['ancient',3,'mutant',[guard,s('ionazun'),multi(3,.55),meditate(220),dispel]],
 'ガイアゴーレム':['late',3,'stone',[sweep,guard,bolt,critical]],'オメガマシン':['late',3,'machine',[multi(3,.75),critical,wave('はかいのひかり','lightning',270,390),guard]],'キラーカイザー':['late',3,'machine',[multi(3,.75),sweep,s('mahori'),guard]],'オリハルコン・ハンター':['late',3,'machine',[quiet('てきを　ねらっている！'),critical,multi(3,.8),hit]],'スライムオリジン':['late',3,'origin-slime',[sweep,dispel,meditate(12),hit]],'アカシック・ドール':['late',3,'doll',[dance,s('mahotone'),{type:'time-stop'},meditate(180),dispel]],'アストラル・ドラゴン':['late',3,'machine',[quiet('ひかりを　ためている！'),wave('ほしのひかり','lightning',350,470),fire,dispel,meditate(180)]],'エンペラー・アーマー':['late',3,'armor',[multi(3,.8),critical,guard,meditate(180)]],'アルケイン・ソーサラー':['late',3,'mage',[s('mahori'),s('meragaia'),spell('ionazun',[280,390]),dispel,s('mahotone')]],'アビス・チェスト':['late',3,'chest',[s('zaraki'),s('medapani'),critical,guard]],'えでんのいひつ':['late',3,'chest',[wave('よくぼうの　せいさん','dark',260,360),quiet('たからの　まぼろしが　みえる！'),critical,{type:'time-stop'}]],'インペリアル・バラモス':['late',3,'dragon',[spell('ionazun',[280,390]),dispel,s('medapani'),ice,meditate(240)]],'ジェネシス・シドー':['late',3,'beast',[meditate(260),multi(3,.8),s('rukanan'),fire,ice]],'エンペラー・ドラゴロード':['late',3,'dragon',[quiet('おおきく　いきを　すいこんだ！'),breath('むらさきのほのお','fire',330,460),critical,dispel]],'エンシェント・ゾーマ':['late',3,'ice',[dispel,ice,spell('mahyadedos',[270,390]),s('mahoutora'),st('paralyzed')]],'ゲノムロード':['late',3,'mutant',[dispel,fire,ice,multi(3,.65)]],'ジェノシドー':['late',3,'beast',[fire,multi(3,.65),s('rukanan')]],'プラチナキング':['late',3,'metal',[{type:'flee'},s('mahyado'),hit]],'ゴールデンスライム':['late',2,'metal',[{type:'flee'},spell('ionazun',[200,290]),s('behoma')]]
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
 if(m.family==='metal'||m.family==='origin-slime')Object.assign(r,{death:3,sleep:3,confuse:3,paralysis:2,fire:3,ice:3,lightning:3,dark:3,wind:3,blast:3});
 return r;
}
function encounter(entries,zone,level=120){
 if(!entries?.length)return null;
 let span=entries.reduce((n,m)=>n+m.sprite.w,0)+8*(entries.length-1);if(span>248)return null;
 const groups=[],positions={},sprites={};let x=Math.round((256-span)/2);
 const sets=new Map();for(const m of entries)sets.set(m.key,{m,count:(sets.get(m.key)?.count||0)+1});
 for(const [k,{m,count}] of sets){
  const y=136-m.sprite.h,early=m.era==='proto',late=m.era==='late',front=/frontier/.test(zone);
  const t=m.tier,metal=m.family==='metal'||m.family==='origin-slime';
  const hp=m.name==='まどうしゅうと'?650:m.family==='origin-slime'?55:metal?m.name==='プラチナキング'?40:18:early?Math.round((front?200:410)+(t-1)*(front?130:260)):late?2350+(t-1)*450:1200+(t-1)*350;
  const attack=metal?Math.min(480,170+t*50):early?(front?200:275)+t*50:late?650+t*65:490+t*45;
  const defense=m.name==='まどうしゅうと'?180:metal?1999:early?145+t*32:late?440+t*62:300+t*45;
  const nat=m.attacks.filter(a=>a?.type==='spell').map(a=>a.id);
  const members=Array.from({length:count},(_,j)=>{const id=k+':'+j;positions[id]=[x,y];x+=m.sprite.w+8;
    return {id,hp,maxHp:hp,mp:72,maxMp:72,thirdWorldUnlocked:true,battleBoss:false,family:m.family==='machine'?'machine':undefined,resistances:grade(m),spells:[...new Set(nat)]};});
  sprites[k]={w:m.sprite.w,h:m.sprite.h,baseY:y};
  groups.push({id:k,name:m.name,attack,defense,agility:metal?680:early?165+t*38:late?410+t*60:275+t*45,
    experience:metal?350000:Math.round((early?180000:late?260000:220000)/entries.length),gold:early?800+t*300:2000+t*800,members});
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
 const m=candidates[Math.min(candidates.length-1,Math.floor(rng()*candidates.length))];
 let entries=[m];
 if(m.sprite.w<=74&&m.tier<=2&&rng()<.48){const c=candidates.filter(n=>n.tier<=2&&n.sprite.w+m.sprite.w+8<=248);if(c.length)entries.push(c[Math.floor(rng()*c.length)]);}
 return encounter(entries,zone,profile?.level??(proto?130:200));
}
const rules={
 enemyActionCount:(u,rng,turn)=>{const m=byKey(u.id);if(!m)return undefined;return m.tier>=3&&m.era!=='proto'&&rng()<.25?2:1;},
 enemyAction(q){
  const {actor,rng,turn=1,actionIndex=0}=q,m=byKey(actor.id);if(!m)return null;
  const list=m.attacks;
  // A fixed telegraph permits a regular-encounter player to react. Healing
  // never repeats every round. Modest capped heals replace boss-only loops.
  if(m.name==='アストラル・ドラゴン')return turn%4===1?list[0]:turn%4===2?list[1]:turn%4===3?list[2]:list[3];
  if(m.name==='エンペラー・ドラゴロード')return turn%4===1?list[0]:turn%4===2?list[1]:turn%4===3?list[2]:list[3];
  if(m.name==='キラーカイザー')return turn%3===1?(actionIndex===0?guard:list[0]):turn%3===2?s('mahori'):list[Math.floor(rng()*2)];
  if(m.name==='ジェネシス・シドー')return turn%2===1?(actor.hp<actor.maxHp*.65&&turn%4===1?list[0]:guard):list[1+Math.floor(rng()*4)];
  if(m.name==='オリハルコン・ハンター')return turn%3===1?list[0]:turn%3===2?list[1]:list[2];
  if(m.name==='まどうしゅうと'&&turn===1)return list[0];
  if(m.name==='まどうしゅうと'&&actor.hp<actor.maxHp*.35&&turn%4===0)return meditate(60);
  const choice=list[Math.floor(rng()*list.length)];
  if(choice?.type==='meditate'&&(actor.hp>actor.maxHp*.65||turn%3!==0))return hit;
  // Only actual spells in the optional extension are chosen.
  
  return choice??hit;
 }
};
function describe(name){const m=get(name);return m?m.drop:null;}
function drop(name,draw){const d=describe(name);if(!d)return null;const r=draw();return r<256/d.oneIn?{item:d.item,monsterName:name}:null;}
g.DQ3AncientFoes=Object.freeze({pool,get,byKey,portrait,encounter,roll,rules,describe,drop});
})(globalThis);
