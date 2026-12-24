/* Original crossover chapter. Source-backed condensed rooms are not the original
 * maps themselves; all terrain uses existing FC III map chips. */
(()=>{'use strict';
const defs=[...(globalThis.DQ3RiftEarly||[]),...(globalThis.DQ3RiftMiddle||[]),...(globalThis.DQ3RiftLate||[])].sort((a,b)=>a.n-b.n).map((d,i)=>({...d,room:'riftRealm'+d.n,fight:'rift-boss-'+d.n,bit:1<<i,index:i,at:[4+(i%5)*4,4+Math.floor(i/5)*5]}));
const first='riftFirst',second='riftSecond',continent='riftAliahan',capital='riftCapital',city='riftMuCity',castleFloor='riftMuCastleFloor',shrine='riftShrine',last='riftFinis',finalFight='rift-finis',ball='まほうのたま';
const timeKey='ときのかぎ';
 // A single lock per realm at existing narrow approaches. Side tiles of
 // wide thresholds become matching native walls; the chamber remains accessible.
const gateWallTiles=new Map();
const timeGates={1:{at:[16,9],walls:[[15,9],[17,9]]},2:{at:[11,8],walls:[[10,8],[12,8]]},4:{at:[18,9],walls:[[17,9],[19,9]]},5:{at:[21,3],walls:[]},6:{at:[21,5],walls:[]},7:{at:[12,9],walls:[[4,9],[20,9]]},8:{at:[12,6],walls:[]},9:{at:[10,9],walls:[]},10:{at:[18,10],walls:[]},11:{at:[11,6],walls:[[2,6],[3,6],[4,6],[5,6],[17,6],[18,6],[19,6],[20,6]]}};
const full=(1<<defs.length)-1, all=q=>defs.length===10&&(q?.riftWins&full)===full;
const ready=q=>globalThis.DQ3Nizelpha?.ready(q)&&Number.isInteger(q.nizelphaBest)&&q.nizelphaBest>0;
// Ancient diplomacy, distinct from the ten historical shadow victories.
const muPlan=[{"series":1,"boss":"あくまのきし","site":"mu-mine","hp":12500,"attack":740,"defense":650,"agility":480,"actions":2},{"series":2,"boss":"アトラス","site":"bering-shrine","hp":15500,"attack":1010,"defense":490,"agility":400,"actions":2},{"series":4,"boss":"キングレオ","site":"aegean-palace","hp":18000,"attack":850,"defense":600,"agility":620,"actions":2},{"series":5,"boss":"ゲマ","site":"eluna","hp":19000,"attack":870,"defense":590,"agility":650,"actions":2},{"series":6,"boss":"ムドー","site":"yamato","hp":20000,"attack":920,"defense":570,"agility":680,"actions":2},{"series":7,"boss":"タイムマスター","site":"arya","hp":21000,"attack":870,"defense":550,"agility":720,"actions":2},{"series":8,"boss":"ドルマゲス","site":"atlantis","hp":22500,"attack":1000,"defense":660,"agility":760,"actions":2},{"series":9,"boss":"ギュメイしょうぐん","site":"seld","hp":23800,"attack":1150,"defense":740,"agility":830,"actions":2},{"series":10,"boss":"まぐんしイッド","site":"pharao","hp":24500,"attack":1000,"defense":640,"agility":825,"actions":2},{"series":11,"boss":"ホメロス","site":"mu-capital","hp":25500,"attack":1170,"defense":760,"agility":860,"actions":2}];
const muHints={
 1: ['このくにの　こうざんで','よろいだけの　きしが','あばれているそうじゃ。','まずは　そこを　たずねてみよ。'],
 6: ['ヤマトのさとでは','ひとびとが　めをさまさぬという。','そこへ　いってみては　どうじゃ。'],
 7: ['アーリアのいちで','おなじひが　くりかえされるという。','なにが　おきておるのか……。'],
 10:['ファラオのくにから','たよりが　とだえておる。','おうの　ようすを　みてきてくれ。'],
 4: ['ちちゅうかいの　みやこで','おうが　かわったと　きいた。','かのくにの　たみが　きがかりじゃ。'],
 5: ['きたの　もりの　おくに','エルナという　さとが　ある。','わしのくにを　さったものたちが','そこに　すんでおるそうじゃ。'],
 9: ['セルドのとりでの　たみは','わがくにの　しはいを　きらっておる。','かれらの　こえを　きいてほしい。'],
 2: ['はるか　きたの　りくのはしに','ふるい　ほこらが　あるそうじゃ。','そこへの　みちが　とざされたという。'],
 8: ['アトランチスは','われらと　あらそってきた　くに。','おうは　へいわを　こばんだか。','だが　たみの　こえも　ききたい。'],
};
const muBit=n=>defs.find(d=>d.n===n)?.bit||0;
const muNeeded=full^muBit(11),muOrder=[1,6,7,10,4,5,9,2,8];
const bits=x=>Number.isInteger(x)&&x>=0?x&full:0;
const muTimeReady=q=>q?.abyssSplitHero===true&&Number.isInteger(q?.abyssZomaBest)&&q.abyssZomaBest>0;
const muState=q=>{
 const wins=ready(q)?(bits(q.muMidbossWins)|bits(q.riftWins)|bits(q.riftTimeDoors)):0;
 const oldFinal=wins===full,evidence=oldFinal?muNeeded:bits(q?.muPeaceEvidence)&wins&muNeeded;
 const commission=ready(q)&&(q.muPeaceCommission===true||wins!==0);
 const reported=oldFinal||commission&&evidence===muNeeded&&q.muPeaceReported===true;
 return {muTimeBraceletReceived:muTimeReady(q)&&q?.muTimeBraceletReceived===true,muSueGateOpened:ready(q)&&q?.muTimeBraceletReceived===true&&q?.muSueGateOpened===true,muRuraVisited:ready(q)?[...new Set((Array.isArray(q?.muRuraVisited)?q.muRuraVisited:[]).filter(id=>muDestinations.some(d=>d.id===id)))]:[],muWatchShadowWon:ready(q)&&(q?.muWatchShadowWon===true||q?.muWatchDreamSent===true),muWatchDreamSent:ready(q)&&q?.muWatchDreamSent===true,muAtlantisRaised:!!(ready(q)&&(q?.muAtlantisRaised===true||q?.muAtlantisLifted===true)&&(evidence&muBit(8))),muMidbossWins:wins,muYamatoDewUsed:!!(wins&muBit(6))&&(q?.muYamatoDewUsed===true||q?.muYamatoWarriorRejoined===true),muYamatoWarriorRejoined:!!(wins&muBit(6))&&q?.muYamatoWarriorRejoined===true,muLastDoor:(muBit(q?.muLastDoor)&wins)?q.muLastDoor:null,muPeaceCommission:commission,muPeaceEvidence:evidence,muPeaceDelivered:reported?muNeeded:bits(q?.muPeaceDelivered)&evidence,muPeaceReported:reported,muRamiaCalled:commission&&q?.muRamiaCalled===true,muRamiaPark:commission&&(q?.muAtlantisRaised===true||q?.muAtlantisLifted===true)&&(evidence&muBit(8))&&Array.isArray(q?.muRamiaPark)&&onAtlantis(...q.muRamiaPark)?atlantisRamiaPark.slice():commission&&Array.isArray(q?.muRamiaPark)&&q.muRamiaPark.length===2&&q.muRamiaPark.every(v=>Number.isInteger(v)&&v>=0&&v<256)?q.muRamiaPark.slice():null};
};
const muVisible=(q,d)=>!!(muState(q).muMidbossWins&d.bit);
const muCanFight=(q,n)=>{const m=muState(q);return m.muPeaceCommission&&!(m.muMidbossWins&muBit(n))&&(n!==11||m.muPeaceReported);};
const muVictory=(q,n,outcome)=>{if(outcome!=='victory'||!muCanFight(q,n))return false;q.muMidbossWins=muState(q).muMidbossWins|muBit(n);q.muLastDoor=n;return true;};
const muWitness=(q,n)=>{const m=muState(q),b=muBit(n)&muNeeded;if(!b||!m.muPeaceCommission||!(m.muMidbossWins&b))return false;q.muPeaceEvidence=m.muPeaceEvidence|b;return true;};
const muReport=q=>{const m=muState(q);q.muPeaceDelivered=m.muPeaceEvidence;if(m.muPeaceCommission&&m.muPeaceEvidence===muNeeded)q.muPeaceReported=true;return muState(q);};
const muHint=q=>{const m=muState(q);if(m.muPeaceReported&&(m.muMidbossWins&muBit(11)))return ['そなたの　おかげで　さいしょうを','とめることが　できた。','じゃが　そらのくには　まだ','いくさを　やめようとは　せぬ。'];if(m.muPeaceReported)return ['さいしょうを　よぶのじゃ。','これいじょう　あらそいは　ゆるさぬ。'];const witness=muOrder.find(n=>(m.muMidbossWins&muBit(n))&&!(m.muPeaceEvidence&muBit(n)));if(witness)return ['すくわれた　ひとびとから','まことの　おもいを　きいてくれ。',...muHints[witness].slice(0,1)];return muHints[muOrder.find(n=>!(m.muPeaceEvidence&muBit(n)))]||['すべての　はなしを','わしに　きかせてくれ。'];};
const muWorld=globalThis.DQ3World.open(globalThis.DQ3AncientMuWorldData,{ice:true});
const landSites=globalThis.DQ3AncientMuWorldData.sites.map(t=>({...t,entrances:t.entrances.map(p=>p.slice())}));
// The ancient arrival shrine became the modern Izinai cavern: the ancient
// sacred portal was later concealed behind the wall broken by the magic ball.
const arrivalOld=[172,224],arrivalAt=[190,209],arrivalApproach=[190,210];
Object.assign(landSites.find(t=>t.id==='mu-arrival'),{anchor:arrivalAt,cells:[arrivalAt],entrances:[arrivalAt]});
const walkLand=t=>[1,2,3,4,5,8,9,10,11,12,13,15,17,21,27,30,31].includes(t);
const plain=t=>[1,2,3,4,5,27].includes(t);
function nearestPlain(x,y){for(let r=0;r<18;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(Math.abs(dx)+Math.abs(dy)===r&&plain(muWorld.get(x+dx,y+dy))&&!landSites.some(s=>s.cells.some(p=>p[0]===x+dx&&p[1]===y+dy)))return [x+dx,y+dy];throw Error('no ancient site');}
for(const [id,name,x,y] of [['bering-shrine','きたの　ほこら',183,29],['aegean-palace','うみの　おうこく',40,108],['dharma','ダーマの　しんでん',122,130]]){
 const p=nearestPlain(x,y);landSites.push({id,name,anchor:p,cells:[p],entrances:[p],type:'shrine',added:true});
}
// Ancient refuge at the location occupied by Baramos' castle in the modern era.
// Its mountain marker is accessible by Ramia; this is a surviving station BEFORE
// the later catastrophe, so it cannot show either of the two fissures yet.
const relayAt=[51,171];
const relayRooms=Object.freeze({r3:'muSite-necro-relay',r88:'muRelayChamber',r89:'muRelayBasement',r90:'muRelayUpper'});
const relayFloor=r=>Object.keys(relayRooms).find(k=>relayRooms[k]===r);
const relayBoundary=(r,x,y)=>r===relayRooms.r3&&y===60&&[9,10].includes(x);
landSites.push({id:'necro-relay',name:'とびらの　けんきゅうじょ',anchor:relayAt,cells:[[51,170],[52,170],[51,171],[52,171]],entrances:[[51,171],[52,171]],type:'castle',added:true});

// Active watchtower on the same coastal hill as the later Najimi Tower.
const watchAt=[165,218];
const watchRooms=Object.freeze({r60:'muSite-watchtower',r214:'muWatch2',r215:'muWatch3',r216:'muWatch4',r237:'muWatchBarracks',r159:'muWatchTunnel',r69:'muWatchCastleBasement'});
const watchDream='muWatchDreamVision',watchStone=[11,8],watchBoss='memory-guardian-watch';
const watchFloor=r=>Object.keys(watchRooms).find(k=>watchRooms[k]===r);
const watchBoundary=(r,x,y)=>r===watchRooms.r60&&y===40&&[14,15].includes(x);
const watchGuards=Object.freeze([
 {room:watchRooms.r60,id:'mu-watch-captain',at:[18,34],sprite:'r1actor4',pages:[['＊「ここは　ムーのみはりのとう。','　うみの　むこうから　くるふねを','　みはっているのだ。'],['　けいほうが　なれば　みやこに','　しらせを　おくるのだ。']]},
 {room:watchRooms.r214,id:'mu-watch-sentry',at:[24,14],sprite:'r1actor4',pages:[['＊「うみは　ひろい。','　なのに　われらは　たたかうために','　その　うみを　わたるのか……。」']]},
 {room:watchRooms.r216,id:'mu-watch-chief',at:[9,7],sprite:'r1actor4',pages:[['＊「そらと　うみを　みはるのが','　われらの　つとめだ。'],['　だが　ここは　たみを','　にがすための　ばしょでもある。'],['　みやこと　このとうの　ちかは','　とおいむかしから','　みちで　つながっているのだ。」']]},
 {room:watchRooms.r237,id:'mu-watch-rest',at:[5,4],sprite:'r237actor4',pages:[['＊「みはりの　へいは','　ここで　からだを　やすめる。'],['　いくさに　いくためではなく','　たみを　まもるために　ね。」']]}
]);
landSites.push({id:'watchtower',name:'みはりのとう',anchor:watchAt,cells:[[165,217],[165,218]],entrances:[watchAt],type:'tower',added:true});
const siteNames={'mu-mine':'オリハルこうざん','mu-port':'トリトンの　みなと','atlantis':'アトランチス','eluna':'エルナの　さと','vestor':'ヴェストの　みなと','pharao':'ファラオの　くに','seld':'セルドの　とりで','arya':'アーリアの　いち','yamato':'ヤマトの　さと','orin':'オリンの　みなと','samanao':'いにしえの　サマンオサ','inti':'インティの　しんでん','elea':'エレアの　くに','bering-shrine':'きたの　ほこら','aegean-palace':'うみの　おうこく'};
const muSites=landSites.filter(t=>!['mu-capital','mu-time','mu-arrival'].includes(t.id)).map(t=>({...t,room:'muSite-'+t.id,title:siteNames[t.id]||t.name,mid:muPlan.find(d=>d.site===t.id),returnAt:nearestPlain(t.entrances[0][0],t.entrances[0][1]+1),entry:[8,12],exit:[8,13],speaker:[5,8],bossAt:[8,3]}));
const relaySite=muSites.find(t=>t.id==='necro-relay');
const watchSite=muSites.find(t=>t.id==='watchtower');
Object.assign(watchSite,{entry:[15,39],exit:[15,40],speaker:[18,34]});
Object.assign(relaySite,{entry:[9,59],exit:[9,60],speaker:[9,54]});
const muSite=r=>muSites.find(t=>t.room===r);
const yamatoResearch='muYamatoResearch',yamatoCave1='muYamatoCave1',yamatoCave2='muYamatoCave2';
const yamatoTown='muSite-yamato',yamatoStair=[8,3],yamatoRed=[8,3],yamatoBoss=[31,11],yamatoCavePortal=[35,12];
const yamatoRooms=[yamatoResearch,yamatoCave1,yamatoCave2];
const yamatoPortalAt=r=>r===yamatoResearch?yamatoRed:r===yamatoCave2?yamatoCavePortal:null;
const yamatoWon=q=>!!(muState(q).muMidbossWins&muBit(6));
// The ancient red door can carry whole people or imprison only their
// hearts. Bodies remain in the settlement, and both pairs share the
// already persisted Mudo-shadow victory bit, including old save files.
const yamatoHearts=Object.freeze([
 {id:'yamato-villager-1',heart:'yamato-heart-1',body:[4,7],cell:[32,11],awake:'r23actor4',asleep:'r23actor8night',before:['＊「おお　わしが　みえるのか？','　　だれも　きづいてくれん。'],after:['＊「おお　めが　さめた！','　　あの　どうくつは　ゆめか？']},
 {id:'yamato-villager-2',heart:'yamato-heart-2',body:[12,7],cell:[29,15],awake:'r23actor9',asleep:'r23actor9night',before:['＊「まあ！　あなたには','　　わたしが　みえるの？','　　だれも　きづいてくれないの。'],after:['＊「ありがとう！','　　やっと　いえに　かえれたわ。']}
]);
const yamatoDew='ゆめみのしずく',yamatoWarrior=Object.freeze({id:'yamato-warrior-body',heart:'yamato-warrior-echo',cave:'yamato-warrior-captive',body:[8,7],roam:[11,6],cell:[9,12],name:'タケヒコ',sprite:'yamato-takehiko'});
const yamatoDewUsed=q=>muState(q).muYamatoDewUsed===true;
const yamatoWarriorRejoined=q=>muState(q).muYamatoWarriorRejoined===true;
// Existing native soldier sprite; quantize its original opaque palette to
// FC greys. Keep the silhouette/pixel indices and transparent pixels.
function installYamatoSprite(){
 const g=globalThis.DQ3GFX,src=globalThis.DQ3_CHAPTER_GFX?.r23actor4||g?.actors?.r23actor4;
 if(!g?.actors||!src)return false;
 const frames={};
 for(const [dir,poses] of Object.entries(src))frames[dir]=poses.map(token=>{
   if(!token.startsWith('!'))return token;
   const bytes=Array.from(atob(token.slice(1)),c=>c.charCodeAt(0));
   for(let i=0;i<bytes[0];i++){const k=1+i*4;if(bytes[k]===0&&bytes[k+1]===64&&bytes[k+2]===255&&bytes[k+3]===255){bytes[k]=95;bytes[k+1]=0;bytes[k+2]=0;}}
   return '!'+btoa(String.fromCharCode(...bytes));
 });
 g.actors[yamatoWarrior.sprite]=frames;return true;
}
function yamatoStonePixels(){
 installYamatoSprite();
 const g=globalThis.DQ3GFX,a=g?.[yamatoWarrior.sprite]||g?.actors?.[yamatoWarrior.sprite],encoded=a?.down?.[0];
 if(!encoded?.startsWith('!'))return [];
 const raw=atob(encoded.slice(1)),n=raw.charCodeAt(0),start=1+4*n,pal=[];
 for(let i=0;i<n;i++){const k=1+i*4;if(!raw.charCodeAt(k+3)){pal.push(null);continue;}const r=raw.charCodeAt(k),g=raw.charCodeAt(k+1),b=raw.charCodeAt(k+2),l=.299*r+.587*g+.114*b;pal.push(l<100?'#545454':l<235?'#a8a8a8':'#fcfcfc');}
 const out=[];for(let i=0;i<256;i++){const b=raw.charCodeAt(start+(i>>1));out.push(pal[i&1?b&15:b>>4]);}return out;
}
let yamatoStoneCache=null;
function paintYamatoStone(c,x,y){const rows=yamatoStoneCache??(yamatoStoneCache=yamatoStonePixels());for(let i=0;i<rows.length;i++)if(rows[i]){c.fillStyle=rows[i];c.fillRect(Math.round(x)+(i&15),Math.round(y)+(i>>4),1,1);}return rows.length===256;}
 // Atlantis can leave the surface only after the shadow is defeated and its
// witness has spoken. An old save without the new flag can still make that
// visit and trigger the event; an old clear is never invalidated.
const atlantisSite=muSites.find(t=>t.id==='atlantis'),atlantisSky='muSkyAtlantis',
 atlantisSkyStart=[14,27],atlantisSkyExit=[14,28],atlantisWitness=[14,7],atlantisRamiaPark=[166,191];
const atlantisRaised=q=>muState(q).muAtlantisRaised===true;
const atlantisRaise=q=>{if(atlantisRaised(q)||!(muState(q).muPeaceEvidence&muBit(8)))return false;q.muAtlantisRaised=true;return true;};
const atlantisRura=q=>atlantisRaised(q)?{name:'アトランチス',room:atlantisSky,pos:atlantisSkyStart.slice(),dir:'up',layer:'lower'}:null;
// Isolate the exact island via four-connected land, rather than deleting
// a square that might include the neighbouring continent. Water and outer
// borders are never admitted to the set.
const islandCells=(()=>{const a=atlantisSite.anchor,p=[a.slice()],seen=new Set([a.join(',')]);for(let i=0;i<p.length;i++){
 const [x,y]=p[i];for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(!seen.has(k)&&muWorld.get(nx,ny)!==0){seen.add(k);p.push([nx,ny]);}}
}return p;})();
const islandEdits=Object.freeze(islandCells.map(p=>Object.freeze([...p,0])));
const islandMask=new Set(islandCells.map(p=>p.join(',')));
const onAtlantis=(x,y)=>islandMask.has(x+','+y);
const atlantisLand=(q,x,y)=>atlantisRaised(q)&&onAtlantis(x,y)?0:muWorld.get(x,y);

const muFind=id=>muPlan.find(d=>'mu-midboss-'+d.series===id);
const arrival='muArrival',arrivalMarker=arrivalAt,arrivalExit=[8,13],arrivalSpeaker=[8,4],arrivalStart=arrivalApproach;
const ramiaPark=[189,209];
const bracelet='ときのうでわ',sueGate=[27,13],sueLanding=[27,14],arrivalSueGate=[3,12];
const muDestinations=[
 {id:'mu-arrival',name:'ときのほこら',room:arrival,pos:[8,12],park:ramiaPark},
 {id:'mu-capital',name:'ムーていこく',room:city,pos:[24,42],park:[172,220]},
 {id:'mu-time',name:'ときのさいし',room:shrine,pos:[12,18],park:[167,191]},
 ...muSites.filter(t=>['castle','town','shrine','tower'].includes(t.type)).map(t=>({id:t.id,name:t.title,room:t.room,pos:t.entry,park:t.returnAt}))
].map(d=>({...d,id:'ancient-'+d.id,region:'ancient',dir:'up'}));
function muRegister(q,r){
 if(!ready(q))return false;
 const d=muDestinations.find(d=>d.room===r||(d.room===city&&[capital,castleFloor].includes(r))||(r==='muSkyAtlantis'&&d.id==='ancient-atlantis'));if(!d)return false;
 const known=muState(q).muRuraVisited;
 // Entering any named Mu landmark implies the arrival shrine was passed.
 const next=[...new Set([...known,'ancient-mu-arrival',d.id])];
 if(next.length===known.length)return false; q.muRuraVisited=next;return true;
}
const muBraceletEquipped=party=>Array.isArray(party)&&party.some(m=>Array.isArray(m?.equippedSlots)?m.equippedSlots.some(i=>m.items?.[i]===bracelet):m?.equipment?.includes(bracelet));
const muEraRoom=r=>r==='muSkyAtlantis'||isRoom(r);
const muTravelList=(q,wing=false)=>{
 const m=muState(q),raised=globalThis.DQ3RiftRealms?.atlantisRaised?.(q)===true;
 return muDestinations.filter(d=>m.muRuraVisited.includes(d.id)&&!(wing&&raised&&d.id==='ancient-atlantis')).map(d=>raised&&d.id==='ancient-atlantis'?{...d,...(globalThis.DQ3RiftRealms?.atlantisRura?.(q)||{}),park:(globalThis.DQ3RiftRealms?.atlantisRamiaPark||[166,191]).slice()}:d);
};

const rewardDefs=Object.freeze([[1,'ゴッドアックス'],[2,'ウロボロスのたて'],[4,'しんわのよろい'],[5,'オーロラのつえ'],[6,'じごくのまそう'],[7,'さいしゅうおうぎ'],[8,'しんぱんのかぶと'],[9,'ぎんがのつるぎ'],[9,'ぎんがのうでわ'],[10,'ひかりのたいけん'],[10,'ハイパーノヴァ'],[11,'ゆうしゃのつるぎ'],[11,'ゆうしゃのうでわ'],...defs.map(d=>[d.n,'ときのすいしょう']),...['ラミアスのつるぎ','オルゴーのよろい','スフィーダのたて','セバスのかぶと'].map(item=>[6,item])].map(([n,item],i)=>({n,item,bit:1<<i})));
// v306 and earlier: 13 fixed series rewards + 10 time crystals.
 // DQ VI's four relics occupy appended bits 23 through 26; never insert
 // before a historical reward. V3 distinguishes old save masks explicitly.
const legacyRewardMask=(1<<23)-1;
const rewardMask=(1<<rewardDefs.length)-1;
const restoreRewards=q=>{
 if(!ready(q)||!Number.isInteger(q?.riftRewards)||q.riftRewards<0)return 0;
 if(q.riftRewardsV3===true)return q.riftRewards&rewardMask;
 const mask=q.riftRewards&legacyRewardMask;
 // Keep the existing V1 -> V2 relocation of bit 8 to bit 12.
 return q.riftRewardsV2===true?mask:mask&256?(mask&~256)|4096:mask;
};
const timeDoorMask=q=>ready(q)?((Number.isInteger(q?.riftTimeDoors)&&q.riftTimeDoors>=0?q.riftTimeDoors:0)|(Number.isInteger(q?.riftWins)&&q.riftWins>=0?q.riftWins:0))&full:0;
const restore=q=>({...muState(q),riftTimeDoors:timeDoorMask(q),riftTimeKeyGranted:ready(q)&&q?.riftTimeKeyGranted===true,riftRewardsV2:true,riftRewardsV3:true,riftRewards:restoreRewards(q),muChests:ready(q)&&Array.isArray(q?.muChests)?[0,1].map(i=>[1,2].includes(q.muChests[i])?q.muChests[i]:0):[0,0],riftWall:ready(q)&&q?.riftWall===true,riftWins:ready(q)&&Number.isInteger(q?.riftWins)?q.riftWins&full:0,finisBest:ready(q)&&all(q)&&Number.isInteger(q?.finisBest)&&q.finisBest>0?Math.min(65535,q.finisBest):0,finisWish:ready(q)&&all(q)&&q?.finisBest>0&&q?.finisWish===true});
const won=(q,d)=>!!(restore(q).riftWins&d.bit);
const pendingRewards=q=>rewardDefs.filter(r=>won(q,defs.find(d=>d.n===r.n))&&!(restore(q).riftRewards&r.bit));
const claimReward=(q,r)=>{if(!pendingRewards(q).includes(r))return false;q.riftRewards=restore(q).riftRewards|r.bit;q.riftRewardsV2=true;q.riftRewardsV3=true;return true;};
const at=(s,p)=>s.x===p[0]&&s.y===p[1], get=(r)=>defs.find(d=>r===d.room), findFight=id=>defs.find(d=>id===d.fight);
const gateAt=(r,x,y)=>{const d=get(r),g=d&&timeGates[d.n];return g?.at[0]===x&&g.at[1]===y?d:null;};
const gateOpen=(q,d)=>!!d&&!!(timeDoorMask(q)&d.bit);
const openTimeDoor=(q,d)=>{if(!ready(q)||!d||gateOpen(q,d))return false;q.riftTimeDoors=timeDoorMask(q)|d.bit;return true;};
const lockedTimeDoor=(r,x,y,q)=>{const d=gateAt(r,x,y);return !!d&&!gateOpen(q,d);};
// FC IV 16x16 emblem door silhouette, recolored to FC III palette.
const gateArt=["0000222222220000","0022111111112200","0211111111111120","0111222222221110","0122000120002210","0200333003330020","0203330220333020","0203022002203020","0203300220033020","0203330000333020","0203220120223020","0203000120003020","0203330120333020","0200000120000020","0222222222222220","0000000000000000"];
const gatePalette=["#000000","#690074","#f7b400","#9f00d7"];
function paintTimeDoor(c,px,py){
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){c.fillStyle=gatePalette[Number(gateArt[j][i])];c.fillRect(px+i,py+j,1,1);}
 return true;
}
function drawTimeDoor(c,r,x,y,q,px,py){
 return q?.riftTimeKeyGranted===true&&lockedTimeDoor(r,x,y,q)&&paintTimeDoor(c,px,py);
}
const isRoom=r=>[first,second,continent,city,castleFloor,capital,shrine,last,atlantisSky].includes(r)||!!get(r)||r===arrival||!!muSite(r)||yamatoRooms.includes(r)||!!relayFloor(r)||!!watchFloor(r)||r===watchDream;
const find=(layout,ch)=>{for(let y=0;y<layout.length;y++){const x=layout[y].indexOf(ch);if(x>=0)return [x,y];}return null;};
for(const d of defs){d.entry=find(d.layout,'S');d.bossAt=find(d.layout,'B');}
const exitAt=[12,19],upperStair=[12,2],landStart=arrivalStart,landExit=arrivalMarker,landShrine=[167,190],landShrineReturn=[167,191],capitalExit=[9,21],capitalStart=[9,20],capitalReturn=[172,220],capitalKing=[9,4],shrineExit=[12,19],shrineStart=[12,18],wall=[12,13],keeper=[10,16],finalGate=[12,1],finalStart=[12,16],finalExit=[12,17],finalActor=[12,5],finalEntrance=[12,2];
const grid=(w,h,v)=>Array.from({length:h},()=>Array(w).fill(v));
const rect=(r,x1,y1,x2,y2,v)=>{for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)r[y][x]=v;};
const ids=r=>r.map(row=>row.map(v=>v.toString(16).padStart(2,'0')).join(''));
const props=walk=>Array.from({length:32},(_,i)=>walk.includes(i)?0:128);
function install(data){
 const base=data.rooms.r20;
 const room=(id,name,r,walk=[8,9,10,13,29,30],image=base.image,outside=23)=>{data.rooms[id]={id,name,type:19,w:r[0].length,h:r.length,outer:r.some(row=>row.some(t=>t&32)),pad:0,outside,image,properties:props(walk),tileIDs:ids(r)};};
 const actor=(id,sprite,[x,y])=>({id,sprite,x,y,dir:'down',turn:false,wander:false,interval:128,zone:'chapter'});
 // Two fractured transitional floors; two distinct rooms conceal distant areas.
 for(const [i,id] of [first,second].entries()){
  const g=grid(25,21,23);rect(g,2,2,22,19,11);
  rect(g,10,16,14,19,8);rect(g,4,14,20,16,8);rect(g,i?4:18,7,i?6:20,14,8);
  rect(g,4,5,20,7,8);rect(g,i?18:4,3,i?20:6,5,8);rect(g,4,2,20,3,8);
  rect(g,10,9,14,12,8);rect(g,i?6:14,10,i?10:18,11,8);
  // Collapse the implausibly thick masonry into a single visible wall
  // rim; distant corridors lie in the dark instead of looking paved over.
  const old=g.map(row=>row.slice());
  for(let y=1;y<20;y++)for(let x=1;x<24;x++)if(old[y][x]===11&&![[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>old[y+dy][x+dx]===8))g[y][x]=23;
  g[exitAt[1]][exitAt[0]]=9;g[upperStair[1]][upperStair[0]]=10;
  // Each stair hall remains hidden until its turn in the corridor is entered.
  for(let y=1;y<=4;y++)for(let x=1;x<24;x++)if(g[y][x]!==23)g[y][x]|=32;
  if(i){const map={8:19,11:0,9:14,10:15,23:23};for(const row of g)for(let x=0;x<row.length;x++)row[x]=(row[x]&32)|(map[row[x]&31]??23);room(id,'ときのはざま　２かい',g,[19,14,15],'./assets/rift-r239-atlas.png');}
  else room(id,'ときのはざま　１かい',g,[8,9,10],'./assets/rift-r20-atlas.png');
 }
 // Original FC Aliahan coastline is the geographic base, with settlement
 // sites reinterpreted for the empire's legendary age.
 const land=grid(256,256,0);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++)land[y][x]=muWorld.get(x,y);
 for(const t of landSites.filter(t=>t.added&&!['necro-relay','watchtower'].includes(t.id)))land[t.anchor[1]][t.anchor[0]]=21;
 land[217][165]=18;land[218][165]=14;
 land[arrivalOld[1]][arrivalOld[0]]=4;land[arrivalAt[1]][arrivalAt[0]]=21;
 for(const [i,[x,y]] of relaySite.cells.entries())land[y][x]=[8,9,12,13][i];
 // Maintain access to the shrine and palace even across impassable mountain chips.
 land[arrivalStart[1]][arrivalStart[0]]=2;land[ramiaPark[1]][ramiaPark[0]]=2;
 for(const t of muSites)land[t.returnAt[1]][t.returnAt[0]]=2;
 // A short landing path makes the shrine reachable from the nearby mountain.
 const relay=muSites.find(t=>t.id==='necro-relay');
 if(relay){let [x,y]=relay.returnAt;while(x!==relay.anchor[0]){x+=Math.sign(relay.anchor[0]-x);land[y][x]=2;}while(y!==relay.anchor[1]){y+=Math.sign(relay.anchor[1]-y);if(y!==relay.anchor[1])land[y][x]=2;}for(const [i,[a,b]] of relay.cells.entries())land[b][a]=[8,9,12,13][i];}
 room(continent,'いにしえの　せかい',land,[1,2,3,4,5,8,9,10,11,12,13,14,15,17,21,27,30,31],'./assets/surface-atlas.png',0);
 // Local sanctuaries: independent rooms, a witness and a shadow. No modern flags.
 function localHall(id,title,t){
   const g=grid(17,15,23);rect(g,2,1,14,13,11);rect(g,3,2,13,12,8);g[13][8]=9;if(!t)g[2][8]=9;
   for(const x of [4,12])for(const y of [4,10])g[y][x]=11;
   if(t?.mid)for(const x of [6,10])g[5][x]=11;
   if(t?.id==='yamato')g[3][8]=10;
   room(id,title,g,[8,9,10],'./assets/rift-r20-atlas.png');
   data.actors[id]=t?[actor('mu-witness-'+t.id,'r9actor4',t.speaker),...(t.mid&&t.id!=='yamato'?[actor('mu-midboss-'+t.mid.series,'rift-field-mid-'+t.mid.series,t.bossAt)]:[])]:[actor('mu-arrival-elder','r9actor4',arrivalSpeaker)];
 }
 localHall(arrival,'ときの　ほこら',null);
 for(const t of muSites)if(!['necro-relay','watchtower'].includes(t.id))localHall(t.room,t.title,t);
 // Original tower floor plans, separated from the modern key quest.
 // The native subterranean corridor still links the occupied tower and palace.
 const watchNames={r60:'みはりのとう　１かい',r214:'みはりのとう　２かい',r215:'みはりのとう　３かい',r216:'みはりのとう　４かい',r237:'みはりのとう　つめしょ',r159:'みはりのとう　ちかつうろ',r69:'ムーのしろ　ちかじょう'};
 for(const [native,id] of Object.entries(watchRooms)){
  const src=data.rooms[native],rows=src.tileIDs.map(row=>row.match(/../g).map(v=>parseInt(v,16)));
  if(native==='r159'){rows[8][43]=rows[9][43];rows[47][3]=rows[46][3];} // unused exits have no stair
  // Replace original one-use treasure (and unused locked door) with normal
  // floor from the same display plane; the ancient tower is inhabited.
  for(let y=0;y<src.h;y++)for(let x=0;x<src.w;x++){const v=rows[y][x],pr=src.properties[v&31]&15;
    if(pr===3||[11,12,13].includes(pr)){let next=null;
      for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const t=rows[y+dy]?.[x+dx];if(Number.isInteger(t)&&(t&224)===(v&224)&&src.properties[t&31]===0){next=t;break;}}
      if(next!=null)rows[y][x]=next;
    }
  }
  data.rooms[id]={...src,id,name:watchNames[native],properties:src.properties.slice(),tileIDs:ids(rows)};
  data.actors[id]=watchGuards.filter(g=>g.room===id).map(g=>actor(g.id,g.sprite,g.at));
 }
 // A non-interactive echo of the later tower; never fire its modern key quest.
 const future=data.rooms.r216;
 data.rooms[watchDream]={...future,id:watchDream,name:'とおい　ひの　ゆめ',properties:future.properties.slice(),tileIDs:future.tileIDs.slice()};
 data.actors[watchDream]=[actor('watch-dream-elder','r216actor4',[9,7]),actor('watch-dream-traveler','hero',[9,9])];


 // Clone the four native floors rather than editing the modern castle.
 // Their exact stair positions are shared with the original route table.
 for(const [key,id] of Object.entries(relayRooms)){
   const src=data.rooms[key];
   const title={r3:'とびらの　けんきゅうじょ',r88:'ぎあがの　とびらのま',r89:'けんきゅうじょ　ちか',r90:'けんきゅうじょ　２かい'}[key];
   // The poisonous/warded ground of the later demon castle is not
   // present in the inhabited refuge. Preserve geometry and display planes.
   const rows=src.tileIDs.map(row=>row.match(/../g).map(hex=>{
     const n=parseInt(hex,16);if(![5,6].includes(src.properties[n&31]))return hex;
     const safe=key==='r88'?19:key==='r3'&&(n&32)===0?24:8;
     return ((n&224)|safe).toString(16).padStart(2,'0');
   }).join(''));
   data.rooms[id]={...src,id,name:title,properties:src.properties.slice(),tileIDs:rows,spawn:[]};
   data.actors[id]=[];
 }
 data.actors[relayRooms.r3]=[actor('mu-witness-necro-relay','r9actor4',relaySite.speaker),actor('mu-relay-refugee','r23actor9',[7,6]),actor('mu-relay-guard','r23actor4',[11,6]),actor('mu-relay-family','r51actor8',[9,6])];
 data.actors[relayRooms.r88]=[actor('mu-relay-gatekeeper','r51actor6',[8,3]),actor('mu-relay-practitioner','r23actor4',[7,5]),actor('mu-relay-traveler','r23actor9',[9,5])];
 // A modest early sanctuary, not the later monumental temple. Its central
 // passage leads to the stone and to the priest who preserves its teaching.
 const dharma=muSites.find(t=>t.id==='dharma');
 if(dharma){
   const g=grid(17,15,23);rect(g,1,1,15,13,11);rect(g,2,2,14,12,8);
   g[13][8]=9;for(const x of [4,12])for(const y of [4,7,10])g[y][x]=11;
   g[2][8]=11;room(dharma.room,dharma.title,g,[8,9],'./assets/rift-r20-atlas.png');
   data.actors[dharma.room]=[actor('mu-dharma-founder','r51actor5',[8,4]),actor('mu-dharma-scholar','r51actor6',[5,8]),actor('mu-dharma-learner','r51actor8',[11,8])];
 }
 // Yamato's research room is connected only to its village. The red door
 // enters a separately identified copy of the two native Jipang caverns,
 // from the former Orochi chamber back towards its entrance. No overworld
 // entrance or modern chests, encounters, or quest flags are inherited.
 data.actors[yamatoTown].push(...yamatoHearts.map(h=>actor(h.id,h.awake,h.body)));
 data.actors[yamatoTown].push(actor(yamatoWarrior.id,yamatoWarrior.sprite,yamatoWarrior.body),
   {...actor(yamatoWarrior.heart,yamatoWarrior.sprite,yamatoWarrior.roam),heartEcho:true,warriorEcho:true,wander:true,interval:70,bounds:[9,6,13,9]});
 const yg=grid(17,15,23);rect(yg,2,1,14,13,11);rect(yg,3,2,13,12,8);
 yg[13][8]=9;room(yamatoResearch,'あかきとびらの　けんきゅうじょ',yg,[8,9],'./assets/rift-r20-atlas.png');
 data.actors[yamatoResearch]=[actor('yamato-researcher','r9actor4',[5,6])];
 for(const [id,key,name] of [[yamatoCave1,'r53','ヤマトのどうくつ　ちか１かい'],[yamatoCave2,'r187','ヤマトのどうくつ　ちか２かい']]){
   const src=data.rooms[key],rows=src.tileIDs.slice();
   const tile=(x,y,v)=>{const a=rows[y];rows[y]=a.slice(0,x*2)+v.toString(16).padStart(2,'0')+a.slice(x*2+2);};
   if(id===yamatoCave1)tile(38,34,0x53); // no duplicate Hannya mask chest
   if(id===yamatoCave2)tile(35,12,0xac); // retain original red portal chip
   data.rooms[id]={...src,id,name,tileIDs:rows,properties:src.properties.slice()};
   data.actors[id]=id===yamatoCave1?[actor('mu-midboss-6','rift-field-mid-6',yamatoBoss)]:yamatoHearts.map(h=>({...actor(h.heart,h.awake,h.cell),solid:true,heartEcho:true}));
   if(id===yamatoCave2)data.actors[id].push({...actor(yamatoWarrior.cave,yamatoWarrior.sprite,yamatoWarrior.cell),heartEcho:true,solid:true});
 }

 // The flying palace deliberately reproduces the same architectural
 // silhouette as our later Zenith castle; it is a separate map and cannot
 // activate Zenith's own quests, treasure, or tower stairs.
 const zen=data.rooms.zenithKeep;
 if(zen){
   const cells=zen.tileIDs.map(row=>row.match(/../g).map(n=>parseInt(n,16)));
   const keepGate=globalThis.DQ3HiddenTower?.keepGate;
   if(keepGate&&cells[keepGate.y]?.[keepGate.x]!=null)cells[keepGate.y][keepGate.x]=8;
   cells[atlantisSkyExit[1]][atlantisSkyExit[0]]=9;
   data.rooms[atlantisSky]={...zen,id:atlantisSky,name:'てんくうの　アトランチス',properties:zen.properties.map((p,i)=>i===22?p|128:p),outside:22,tileIDs:ids(cells)};
 }else{
   const g=grid(29,30,22);rect(g,6,4,22,28,11);rect(g,7,5,21,27,8);g[28][14]=9;
   room(atlantisSky,'てんくうの　アトランチス',g,[8,9],'./assets/rift-r113-atlas.png',22);
 }
 data.actors[atlantisSky]=[actor('atlantis-sky-king','kingActor4',atlantisWitness),actor('atlantis-sky-sage','r9actor4',[19,9]),actor('atlantis-sky-citizen','kingActor6',[9,18])];

 // Actual present-day Aliahan's native tile IDs, reused as ancient
 // architecture. Keep room IDs different to avoid firing modern quests.
 function cloneNative(id,name,key,outer){
   const m=globalThis.DQ3_MAPS[key],n=data.legacy[key];
   const rows=m.tileIDs.slice();
   data.rooms[id]={...n,id,name,w:m.w,h:rows.length,type:19,outer,pad:0,tileIDs:rows,properties:n.properties.slice()};
 }
 cloneNative(city,'ムーの　じょうかまち','town',true);
 cloneNative(castleFloor,'ムーの　しろ','castle',true);
 cloneNative(capital,'ムーの　おうきゅう','king',false);
 data.actors[city]=[
  actor('rift-mu-recruit','townActor4',[19,30]),
  actor('rift-mu-town-smith','townActor5',[8,32]),
  actor('rift-mu-town-child','townActor7',[27,26]),
  actor('rift-mu-town-refugee','townActor9',[23,40]),
  actor('rift-mu-town-merchant','townActor8',[7,31])
 ];
 data.actors[castleFloor]=[
  actor('rift-mu-gate','castleActor6',[12,28]),actor('rift-mu-drill','castleActor7',[8,7]),
  actor('rift-mu-laborer','castleActor8',[21,22]),actor('rift-mu-chest-sword','castleActor6',[19,22]),
  actor('rift-mu-chest-shield','castleActor6',[22,23])
 ];
 data.actors[capital]=[actor('rift-capital-king','kingActor4',capitalKing),
  actor('rift-mu-commander','kingActor5',[6,8]),actor('rift-mu-minister','kingActor8',[11,5]),
  actor('rift-mu-smith','kingActor7',[6,17]),actor('rift-mu-citizen','kingActor6',[14,14])];
 const g=grid(25,21,23);
 rect(g,1,1,23,19,11);rect(g,2,2,22,12,8);rect(g,8,14,16,19,8);
 g[wall[1]][wall[0]]=11;g[shrineExit[1]][shrineExit[0]]=9;g[finalGate[1]][finalGate[0]]=10;
 // Five aligned portals per dividing wall; side aisles keep both halls
 // accessible without stepping into any portal. The portal glow remains.
 for(const y of [4,9])for(let x=3;x<=21;x++)g[y][x]=27;
 for(const d of defs)g[d.at[1]][d.at[0]]=13;
 for(const x of [2,22])for(const y of [6,12])g[y][x]=15;
 room(shrine,'ときのほこら',g);
 data.actors[shrine]=[actor('rift-keeper','r9actor4',keeper),actor('mu-research-1','r9actor4',[4,6]),actor('mu-research-2','kingActor8',[12,7]),actor('mu-research-3','r9actor4',[20,6])];
 // Preserve distinct architecture with native III tile sets, never import
 // a newer game's tiles. Each tuple is atlas, floor, wall, stair, ornament.
 // The native tile indices below correspond to real masonry, stairs,
 // rock and paved floors, rather than the visually similar object/chest tiles.
 // Last element is an alternate traversable surface for the boss's dais.
 const themes={1:['r204',4,19,15,5,0],2:['r113',8,11,9,5,3],4:['trial',19,20,24,16,17],
  5:['r212',19,4,14,7,0],6:['r239',19,0,14,22,11],7:['r239',16,4,14,22,11],
  8:['r204',0,19,15,5,4],9:['r159',19,13,14,7,0],10:['r212',19,6,14,7,4],11:['r239',16,0,14,22,19]};
 for(const d of defs){
  const [theme,f,w,s,deco,trim]=themes[d.n],width=d.layout[0].length;
  const open=(x,y)=>'.SB'.includes(d.layout[y]?.[x]??'#');
  const r=d.layout.map((row,y)=>Array.from(row,(c,x)=>{
   if(c==='D')return [[0,1],[0,-1],[1,0],[-1,0]].filter(([dx,dy])=>open(x+dx,y+dy)).length>1?deco:w;
   return ({'#':23,'W':w,'.':f,'S':s,'B':f})[c]??23;
  }));
  // Missing side walls were represented by naked void next to walkable cells.
  // Complete those walls without adding/removing any traversal cells.
  for(let y=0;y<r.length;y++)for(let x=0;x<width;x++)if(d.layout[y][x]==='#'&&[[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>open(x+dx,y+dy)))r[y][x]=w;
  for(const [gx,gy] of timeGates[d.n].walls)r[gy][gx]=w;
  gateWallTiles.set(d.room,w);
  const [bx,by]=d.bossAt;
  // Paved, walkable central approach and a distinct boss dais, with no
  // extra barriers or new coordinates. Mask the upper throne chamber.
  for(let y=Math.max(1,by-1);y<=Math.min(r.length-2,by+2);y++)for(let x=bx-2;x<=bx+2;x++)if(r[y][x]===f)r[y][x]=trim;
  const threshold={1:9,2:7,4:9,5:7,6:5,7:10,8:6,9:9,10:10,11:7}[d.n];
  for(let y=0;y<=threshold;y++)for(let x=1;x<width-1;x++)if(r[y][x]!==23)r[y][x]|=32;
  room(d.room,d.title,r,[f,s,trim],theme==='trial'?'./assets/trial-atlas.png':['r113','r239'].includes(theme)?'./assets/rift-'+theme+'-atlas.png':data.rooms[theme].image);data.actors[d.room]=[actor(d.fight,'rift-field-'+d.n,d.bossAt)];
 }
 // A temple at the edge of time: dark nave, paired pillars, luminous
 // white-rock enclosure framing the final dais. All original floor cells
 // remain traversable, including the exit and the boss's approach.
 const z=grid(25,19,23);rect(z,10,4,14,17,16);rect(z,7,4,17,9,16);
 rect(z,10,4,14,12,19);rect(z,8,5,16,7,11);
 const zz=z.map(row=>row.slice());for(let y=1;y<18;y++)for(let x=1;x<24;x++)if(zz[y][x]===23&&[[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>[16,19,11].includes(zz[y+dy][x+dx])))z[y][x]=0;
 for(const [x,y] of [[6,5],[18,5],[9,11],[15,11],[9,14],[15,14]])z[y][x]=22;
 z[finalExit[1]][finalExit[0]]=14;
 for(let y=1;y<=9;y++)for(let x=1;x<24;x++)if(z[y][x]!==23)z[y][x]|=32;
 room(last,'ときのさいはて',z,[16,19,11,14],'./assets/rift-r239-atlas.png');
 data.actors[last]=[actor('finis','rift-field-finis',finalActor)];
 globalThis.DQ3HopeScenes?.install(data);
}
const go=(room,pos,dir='up',cut='travelDoor')=>({room,pos,dir,layer:'lower',aboard:false,cut});
const stair=(room,pos,dir='up')=>({room,pos,dir,layer:'lower',aboard:false,stair:true,frames:80});
const adjacent=(d,p)=>{const [x,y]=p;for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])if(d.layout[y+dy]?.[x+dx]==='.')return [x+dx,y+dy];return null;};
function transition(s){
 if(!ready(s.quest)||s.checkpoint||!s.rotoTitle)return null;
 if(s.room===first){if(at(s,exitAt))return go('ancientDarkSanctum',[11,4],'down');if(at(s,upperStair))return stair(second,[12,18]);}
 if(s.room===second){if(at(s,exitAt))return stair(first,[12,3],'down');if(at(s,upperStair))return go(arrival,[8,12]);}
 if(s.room==='r25'&&s.quest.muSueGateOpened&&at(s,sueGate))return go(arrival,[4,12],'right');
 if(s.room===arrival&&s.quest.muSueGateOpened&&at(s,arrivalSueGate))return {...go('r25',sueLanding,'down'),layer:'upper'};
 if(s.room===arrival&&at(s,[8,2]))return go(second,[12,3],'down');
 if(s.room===arrival&&at(s,arrivalExit))return go(continent,landStart,'up');
 if(s.room===continent){
  if(s.quest.muRamiaFlying)return null;
  if(at(s,landExit))return go(arrival,[8,12]);
  if(at(s,landShrine))return go(shrine,shrineStart);
  if([172,173].includes(s.x)&&s.y===219)return go(city,[24,42]);
  const t=muSites.find(t=>(t.id!=='atlantis'||!atlantisRaised(s.quest))&&t.entrances.some(p=>at(s,p)));if(t)return go(t.room,t.entry);
 }
 if(s.room===yamatoTown&&at(s,yamatoStair))return stair(yamatoResearch,[8,12]);
 if(s.room===yamatoResearch){
   if(at(s,[8,13]))return stair(yamatoTown,[8,4],'down');
   if(at(s,yamatoRed))return go(yamatoCave2,[34,12],'left','heartDoor');
 }
 if(s.room===yamatoCave2){
   if(at(s,yamatoCavePortal))return go(yamatoResearch,[8,4],'down','heartDoor');
   if(at(s,[7,21]))return stair(yamatoCave1,[21,33],'left');
 }
 if(s.room===yamatoCave1){
   if(at(s,[21,33]))return stair(yamatoCave2,[7,21],'right');
   if(at(s,[33,8]))return go(yamatoTown,[8,4],'down','map-in');
 }
 if(relayBoundary(s.room,s.x,s.y))return go(continent,relaySite.returnAt,'down','map-out');
 if(watchBoundary(s.room,s.x,s.y))return go(continent,watchSite.returnAt,'down','map-out');
 const watch=watchFloor(s.room);
 if(watch){
   const m=globalThis.DQ3_CHAPTER_DATA.rooms[s.room],raw=m?.tileIDs[s.y]?.slice(s.x*2,s.x*2+2);
   if(['r214','r215','r216'].includes(watch)&&raw&&[7,8].includes(m.properties[parseInt(raw,16)&31]&15))return go(continent,watchSite.returnAt,'down','map-out');
   const p=globalThis.DQ3_CHAPTER_DATA.portals[watch]?.find(v=>watchRooms[v.to]&&at(s,v.at));
   if(p)return stair(watchRooms[p.to],p.pos.slice(),s.dir||'up');
   if(watch==='r69'&&at(s,[10,7]))return stair(castleFloor,[26,22],'left');
 }
 const floor=relayFloor(s.room);
 if(floor){
   const r=globalThis.DQ3Baramos?.layout.routes[floor.slice(1)]?.find(v=>at(s,v.at));
   if(r)return stair(relayRooms['r'+r.to],r.pos,s.dir||'up');
 }
 const m=muSite(s.room);if(m&&at(s,m.exit))return m.id==='atlantis'&&atlantisRaised(s.quest)?go(shrine,shrineStart,'up'):go(continent,m.returnAt,'down');
 if(s.room===atlantisSky&&atlantisRaised(s.quest)&&at(s,atlantisSkyExit))return go(shrine,shrineStart,'up');
 if(s.room===city){
  if([15,16].includes(s.x)&&s.y===9)return go(castleFloor,[15,29],'up','aliahan-castle');
  if(([24,25].includes(s.x)&&s.y===43)||(s.x===0&&[29,30].includes(s.y)))return go(continent,capitalReturn,'down','map-out');
 }
 if(s.room===castleFloor){
  if(at(s,[26,22]))return stair(watchRooms.r69,[10,7],'left');
  if(s.x===15&&s.y===9)return stair(capital,capitalStart,'up');
  if(s.y===29&&s.x>=13&&s.x<=16)return go(city,[15,10],'down','map-out');
 }
 if(s.room===capital&&at(s,capitalExit))return stair(castleFloor,[15,10],'down');
 if(s.room===shrine){
  if(at(s,shrineExit))return go(continent,landShrineReturn,'down');
  if(s.quest.riftWall){
   for(const d of defs)if(at(s,d.at)&&muVisible(s.quest,d))return go(d.room,adjacent(d,d.entry),'up');
   if(at(s,finalGate)&&all(s.quest))return go(last,finalStart);
  }
 }
 const d=get(s.room);
 if(d&&at(s,d.entry))return go(shrine,[d.at[0],d.at[1]+1],'down');
 if(s.room===last&&at(s,finalExit))return go(shrine,finalEntrance,'down');
 return null;
}
const blockedGate=s=>s.room===shrine&&at(s,finalGate)&&!all(s.quest);
// Time-linked gifts. 0 unexamined, 1 left for later, 2 collected.
const timeChests=[
 {id:'sword',at:[19,21],guard:[19,22],base:'ムーのけん',later:'ムーのしんけん'},
 {id:'shield',at:[23,23],guard:[22,23],base:'ムーのたて',later:'しんムーのたて'}
];
const chestState=(q,i)=>restore(q).muChests[i];
const markChest=(q,i,value)=>{const statuses=restore(q).muChests;statuses[i]=value;q.muChests=statuses;};
const edits=(r,q)=>get(r)&&q?.riftTimeKeyGranted!==true&&!gateOpen(q,get(r))?[[...timeGates[get(r).n].at,gateWallTiles.get(r)|(timeGates[get(r).n].at[1]<={1:9,2:7,4:9,5:7,6:5,7:10,8:6,9:9,10:10,11:7}[get(r).n]?32:0)]]:r===continent&&atlantisRaised(q)?islandEdits:r===shrine?[...(q?.riftWall===true?[[wall[0],wall[1],8]]:[]),...defs.filter(d=>!q?.riftWall||!muVisible(q,d)).map(d=>[...d.at,27])]:
 ready(q)&&[castleFloor,'castle'].includes(r)?timeChests.map((v,i)=>[...v.at,chestState(q,i)===2?31:15]):[];

function skyCloud(c,x,y){
 c.fillStyle='#b8d8ff';c.fillRect(x-24,y+4,56,12);c.fillRect(x-16,y,40,16);c.fillRect(x-8,y-6,24,6);c.fillRect(x+16,y+2,16,10);
 c.fillStyle='#fcfcfc';c.fillRect(x-24,y+2,48,7);c.fillRect(x-12,y-7,24,12);
}
function drawAtlantisSky(c,atlas,camx,camy,q,r,tile){
 c.fillStyle='#397ec0';c.fillRect(0,0,256,240);
 for(let y=-24;y<264;y+=64)for(let x=-32;x<300;x+=96)skyCloud(c,x+(Math.floor(y/64)&1)*48,y);
 for(let y=Math.floor(camy/16);y<=Math.floor(camy/16)+15;y++)for(let x=Math.floor(camx/16);x<=Math.floor(camx/16)+16;x++){
   const raw=tile(r,x,y,q);if(raw==null||(raw&31)===22)continue;
   c.drawImage(atlas,0,(raw&31)*16,16,16,x*16-camx,y*16-camy,16,16);
 }
}
const riseFrames=150;
function paintAtlantisRise(c,atlas,age,reduced=false){
 // A single smooth ascent. The original island's tile silhouette is used
 // in a newly authored FC-style cut, not an imported DQ IV recording.
 const t=reduced?1:Math.max(0,Math.min(1,age/riseFrames)),water=Math.max(0,Math.min(1,1-t*2));
 c.fillStyle='#397ec0';c.fillRect(0,0,256,240);
 c.fillStyle='#0850a4';c.fillRect(0,Math.round(160+water*18+(1-water)*80),256,240);
 const scale=8,ox=76,oy=Math.round(100-100*t),shadow=Math.round(188+40*t);
 if(shadow<240){c.fillStyle='#00286d';c.fillRect(86,shadow,84,5);}
 if(atlas)for(const [x,y] of islandCells){const raw=muWorld.get(x,y);c.drawImage(atlas,(raw%8)*16,(raw>>3)*16,16,16,ox+(x-241)*scale,oy+(y-109)*scale,scale,scale);}
 else {c.fillStyle='#3a8d29';for(const [x,y] of islandCells)c.fillRect(ox+(x-241)*scale,oy+(y-109)*scale,scale,scale);}
 for(let x=-24;x<300;x+=84){skyCloud(c,x,Math.round(190-46*t));if(t>.45)skyCloud(c,x+28,Math.round(130+18*t));}
}
// A remembered catastrophe, not a change to the present-day world map.
function paintAtlantisFall(c,atlas,age,reduced=false){
 const t=reduced?1:Math.max(0,Math.min(1,age/riseFrames));
 paintAtlantisRise(c,atlas,Math.round(riseFrames*(1-t)),false);
 c.save();c.globalAlpha=Math.min(.98,.26+t*.76);c.fillStyle='#000018';c.fillRect(0,0,256,240);c.restore();
}
const facingWall=s=>s.room===shrine&&s.x===wall[0]&&s.y===wall[1]+1&&s.dir==='up'&&!s.quest.riftWall;
const drawLand=(c,atlas,x0,y0,q,room,tiles)=>{const dirs=[[0,-1],[1,0],[0,1],[-1,0]];for(let y=Math.floor(y0/16);y<=Math.floor(y0/16)+15;y++)for(let x=Math.floor(x0/16);x<=Math.floor(x0/16)+16;x++){let t=tiles(room,x,y,q)||0;if(!t){let mask=0;dirs.forEach(([a,b],i)=>{if(tiles(room,x+a,y+b,q))mask|=1<<i;});if(mask)t=31+mask;}const row=((y%256)+256)%256;if(t===1&&(row<100||row>=230))t=24;c.drawImage(atlas,(t%8)*16,(t>>3)*16,16,16,x*16-x0,y*16-y0,16,16);}};
const finisArt={"w":92,"h":80,"pal":["#000000","#000000","#653900","#ae6600","#f7b500","#ffda9a","#fcfcfc","#7c7c7c","#bcbcbc","#3d6aa4","#d84048","#ff9966"],"rows":["00000000000000000000000000000000000000111111111111111000000000000000000000000000000000000000","00000000000000000000000000000000000111444444444444444111100000000000000000000000000000000000","00000000000000000000000000000000011444444444444444444444411000000000000000000000000000000000","00000000000000000000000000000001144444111111111111111444444110000000000000000000000000000000","00000000000000000000000000000014441100000000000000000000114441000000000000000000000000000000","00000000000000000000000000000014441100000000000000000000114441000000000000000000000000000000","00110000000000000000000000000001444410000000000000000011444410000000000000000000000000001100","00251000000000000000000000000000144441111111111111111144444100000000000000000000000000015100","00255110000000000000000000000000000221444441111114444422200000000000000000000000000001255100","00255551000000000000000000000000000000111115555551111000000000000000000000000000000015555100","00015555110000000000000000000000000000016665555555551000000000000000000000000000001155551000","00015555551100000000000000000000000000145555555555543100000000000000000000000000115555551000","11002555555510000000000000000000000001444333333333334410000000000000000000000001555555510011","11101555555551110000000000000000000001233331111123333310000000000000000000001115555555520111","15511555555555251000000000000000000000133332444313331100000000000000000000015255555555511551","15555222555555255100000000000000000000011112444311111000000000000000000000055255555522255551","1255555522555523551000000000000000000000011111111100000000000000000000000115b255552255555521","01555555552255525557b10000000000000000000144444441000000000000000000001555552555225555555510","00155555555555522555551100000000000000111333333333111000000000000001115555522555555555555100","00011555555552222255555511000000000001244444444444444100000000000015555555222225555555511000","00001225555552444423b55555100000000014444433333334444411000000000155555332444425555552210000","00111122225555244444425555100000000144433344444443334444100000000155552444444255552222111100","001555555222b5224444442255510000011442344442222234443344410000001555224444432255222555555100","00175555555522552244444355510000034444442226666622244434441000001555344444225522555555557100","00001555555552255555224335510000144344222666616666222443444100001553342255555225555555510000","00000115555555225552444335510001443442666666616666666244344400001553344255552255555551100000","00000111125555222222444435551001443447661666616666166624344400015553444222222255551111000000","00001555522222255552244433551114434426666666666666666684434410115533444255555222225555110000","00002555555555222555222423555114344266666666666666111662443411155533422555552255555555510000","00002885555555552222244443555514342761111116666666111612443415555334443222225555555558510000","0000001111555222435555222435514424266611116666666111166624344155b342223555222255551110000000","00000000012225554425555244222144442666611116666611266666244341222444255552255522221000000000","00000000155555111442222244433144426666615511666116666666624341234444222222255555557100000000","00000001555551666144255222444144426666616661141186666666624341444422255355555555555100000000","00000001115556444614225555224144426116666661414166666611624341442255555222555555551000000000","00000000001146644451432224442144426666666661444166666666624341224422222555bb2111110000000000","00000000000146444461443244442144428666666666111666666666824341324444225555555100000000000000","00000000000144444461422534424144442666666666666666666666244341342442552255555510000000000000","00000000000164444461255522244144442666666666666666666666244341244222555b25551100000000000000","00000000000086444615555324442144344261666666666666666162443341234442355511110000000000000000","00000000000016666655554244423144344286666666666666666682443341324444255510000000000000000000","00000000000014444411772443333144434426666666666666666674434341333344421120000000000000000000","00000000000011111120001442331144434442661666616666166224434341233244410000110000000000000000","00000000000001444100000113316144443444266666616666662444344341613311100000661000000000000000","00000000000000144100000001166144434344422666616666224442424341661100000000661000000000000000","00000000000000144111000001666144433443444227977722444434334341666100000166660001100000000000","00000000000000111166100001116144443344344442444424443343344341611100000866610006610000000000","00000000000016666166110001b1614443344443333444444333444433434161bb00011666611116610000000000","0000000000001666616161111bbb11444344334444431223444444344343411bbb11161666166611610000000000","000000000000166662816161bbbb11444343234444428661444443434343411bbbb1661666662126100000000000","000000000000096666166161bbb11144444444344447666614443444444341111bb1666666116616100000000000","000000000000026611166661b21221444442344344411111144244334443412211b1616661661611000000000000","00000000000001666611266101522144442423434411111111434434344341222511611661661610000000000000","00000000000001666118210001522144334443434411111111434434433341222500111866661100000000000000","00000000000000116611000015522144434433334411111111433434434341222510000111110000000000000000","00000000000000011110000125222144443443344411111111443344344341222251000000000000000000000000","00000000000000001410000155222144444333444411111111444333444341222251000000000000000000000000","00000000000000001410001552222144444444444411111111444444444341222255100000000000000000000000","00000000000000001410025522222144443333344411111111443333344341222255510000000000000000000000","0000000000000000014115552222214443344443341aa2aa11434444334341222225557100000000000000000000","0000000000000000014155522222214433441144341aaaaa11424114443341222222555510000000000000000000","0000000000000000014155222222214444411114424aaaaa14241111444341222222555551000000000000000000","000000000000000011111522222221443341bb144341aaa114341bb1444341222222255555100000000000000000","000000000000000151441322222221444441bb244341aaa144341bb1442341222222225555510000000000000000","000000000000001551111122222221444441bb244444111444441bb1444441222222222555550000000000000000","000000000000015554444122222222111111bb211114444441111bb1111112222222222555551000000000000000","000000000000015551441222222222222221bb222221111122221bb1222222222222222255557000000000000000","000000000000155555222222222222222221bb222222222222221bb1222222222222222255552000000000000000","000000000000155555111111222222222211bb211222222222111bb1122222222221111155557000000000000000","000000000000155551000000111222221171bb277122222221771bb1712222221110000015551000000000000000","00000000000001555100000000001110017711977112222201777118710011100000000015551000000000000000","00000000000000155100000000000000011777711000000000117777110000000000000015510000000000000000","00000000000000015100000000000000144111111000000000111111441100000000000015000000000000000000","00000000000000001100000000000011444444444100000001444444444110000000000011000000000000000000","00000000000000000000000000000144333334444100000001444433333441000000000000000000000000000000","00000000000000000000000000001444664443442100000001244344666444100000000000000000000000000000","00000000000000000000000000001444444443277100000001792344444444100000000000000000000000000000","00000000000000000000000000001774444422711000000000117224444477100000000000000000000000000000","00000000000000000000000000000197777771100000000000001277777771000000000000000000000000000000","00000000000000000000000000000011111111000000000000000111111110000000000000000000000000000000"]};
const finis={name:'フィニス',art:finisArt,attacks:[{type:'dispel'},{type:'sweep'},{type:'critical'},{type:'breath',name:'ひかりのいき',power:[650,900]},{type:'spell',id:'ionazun'},null]};
const source=(key)=>key===finalFight?finis:defs.find(d=>d.fight===key)?.boss;
const allArt=defs.flatMap(d=>[{...d.boss,key:d.fight},...d.foes.map((m,i)=>({...m,key:'rift-enemy-'+d.n+'-'+i}))]).concat({...finis,key:finalFight});
const midAttacks=[[{type:'spell',id:'rariho'},{type:'critical'},null],[{type:'critical'},{type:'sweep'},null],[{type:'breath',name:'はげしいほのお',power:[260,410]},{type:'spell',id:'begiragon'},null],[{type:'spell',id:'merazoma'},{type:'spell',id:'mahori'},null],[{type:'breath',name:'こおりのいき',power:[210,350]},{type:'sweep'},null],[{type:'spell',id:'merami'},{type:'spell',id:'medapani'},null],[{type:'dispel'},{type:'spell',id:'bagicross'},null],[{type:'critical'},{type:'sweep'},null],[{type:'spell',id:'meragaia'},{type:'spell',id:'iogrande'},null],[{type:'dispel'},{type:'spell',id:'dolmadon'},null]];
const midArt=muPlan.map((p,i)=>{const art=defs[i].foes[0].art;return {...p,name:p.boss+'のかげ',key:'mu-midboss-'+p.series,art:{...art,pal:art.pal.map((c,j)=>j===0?c:['#000000','#301858','#603088','#a068c0','#e8c0f8'][Math.min(4,Math.ceil(j*4/Math.max(1,art.pal.length-1)))])},attacks:midAttacks[i]};});
allArt.push(...midArt);
// The four knights share the existing DQ1 knight family sprite. The demon
// uses the existing demon silhouette, not a new unrelated asset.
const memorySpecs=[
 ['mu','やぼうのきし',14000,860,620,480,{defenseDown:0,fire:1,ice:0},['#493300','#a87800','#f8d878'],[{type:'spell',id:'baikiruto'},{type:'critical'},null]],
 ['atlantis','おごりのきし',12500,780,500,610,{fire:0,ice:0,lightning:0},['#00286d','#3cbcfc','#fcfcfc'],[{type:'spell',id:'mahocanta'},{type:'fusion',spells:['mahyadedos','meragaia']},{type:'fusion',spells:['begiragon','ionazun']},{type:'spell',id:'ionazun'}]],
 ['samanao','かいこんのきし',15500,900,670,530,{lightning:0,dark:3},['#390058','#9470ac','#bcbcbc'],[{type:'spell',id:'medapani'},{type:'status-attack',status:'sleep'},null]],
 ['dharma','ぼうきゃくのあくま',12000,740,380,400,{fire:0,defenseDown:0},['#084a08','#00a800','#bcbcbc'],[null,{type:'sweep'},{type:'critical'}]],
 ['relay','ぜつぼうのきし',19000,1020,700,660,{fire:0,ice:3,dark:3},['#400000','#d82800','#fc9838'],[{type:'breath',name:'しゃくねつ',power:[480,650]},{type:'breath',name:'かがやくいき',power:[650,850]},{type:'dispel'},null]],
 ['watch','はじまりのかげ',14500,880,600,580,{dark:3,lightning:0,fire:1,ice:1},['#28233d','#544b73','#9890b7'],[{type:'time-stop'},{type:'dispel'},{type:'spell',id:'rariho'},{type:'critical'},null]]
];
const memoryArt=memorySpecs.map(([id,name,hp,attack,defense,agility,grades,colors,attacks])=>{
 const orig=id==='dharma'?defs[1].foes[1].art:defs[0].foes[0].art;
 const shade=orig.pal.map((c,j)=>j===0||c==='#000000'?c:j===3?'#fcfcfc':j===14?'#bcbcbc':j===15?'#6b6b6b':colors[[1,5,6,9,12].includes(j)?0:[2,7,10,13].includes(j)?1:2]);
 return {key:'memory-guardian-'+id,id,name,hp,attack,defense,agility,grades,attacks,art:{...orig,pal:shade}};
});
const memoryFind=id=>memoryArt.find(x=>x.key===id);
allArt.push(...memoryArt);
const artOf=k=>allArt.find(m=>m.key===k)?.art;
const names=allArt.filter(m=>!m.key.startsWith('mu-midboss-')).map(m=>m.name);
const portrait=n=>allArt.find(m=>m.name===n)?.art;
const draw=(ctx,art,x,y)=>{if(!art)return false;for(let j=0;j<art.h;j++)for(let i=0;i<art.w;i++){const p=parseInt(art.rows[j][i],16);if(p){ctx.fillStyle=art.pal[p];ctx.fillRect(x+i,y+j,1,1);}}return true;};
const fieldSprite=(ctx,k,x,y)=>{const d=k.startsWith('rift-field-memory-')?memoryArt.find(m=>'rift-field-memory-'+m.id===k):k.startsWith('rift-field-mid-')?midArt.find(m=>'rift-field-mid-'+m.series===k):k==='rift-field-finis'?finis:defs.find(d=>'rift-field-'+d.n===k)?.boss;const a=d?.art;if(!a)return false;const scale=Math.min(28/a.w,30/a.h),w=Math.round(a.w*scale),h=Math.round(a.h*scale);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=parseInt(a.rows[Math.min(a.h-1,Math.floor(j/scale))][Math.min(a.w-1,Math.floor(i/scale))],16);if(p){ctx.fillStyle=a.pal[p];ctx.fillRect(x+8-Math.floor(w/2)+i,y+12-h+j,1,1);}}return true;};
const resistances={death:3,sacrifice:3,banish:3,sleep:3,paralysis:3,confuse:3,seal:2,blind:2,mpDrain:2,defenseDown:1,agilityDown:1,fire:1,ice:1,wind:1,blast:1,lightning:1,dark:2};
const spellIds=m=>Array.from(new Set((m.attacks||[]).filter(a=>a?.type==='spell').map(a=>a.id)));
// Each era keeps its own foe tables. Different strengths reward exploiting
// actual weaknesses instead of all ten bosses sharing one generic profile.
const bossGrades=[
 {fire:3,ice:0,dark:2,lightning:1},{fire:2,ice:2,wind:0,mpDrain:1},
 {fire:1,ice:0,lightning:0,dark:2,defenseDown:0},{fire:3,ice:0,blast:2},
 {fire:1,ice:2,wind:0,dark:2,seal:1},{fire:2,ice:0,dark:3},
 {fire:1,ice:1,wind:0,blast:2,dark:3},{fire:1,ice:2,lightning:0,wind:1},
 {fire:2,ice:1,dark:3,lightning:0},{fire:2,ice:0,dark:3,defenseDown:1}
];
const ordinaryGrades=m=>{
 const n=m.name,dragon=/ドラゴン|レックス|フレイム/.test(n),undead=/デス|コープス|しにがみ/.test(n),
 machine=/マシン|メイル/.test(n);
 return {death:undead?3:1,sleep:machine?2:0,confuse:machine?2:1,paralysis:1,seal:0,defenseDown:0,
   fire:dragon?2:undead?0:1,ice:dragon?0:1,lightning:machine?0:1,dark:undead?2:0,wind:0,blast:1};
};
function encounter(id,entries,boss=false,index=0){
 const groups=[],sprites={},positions={},byKey=new Map(),span=entries.reduce((n,m)=>n+m.art.w,0)+Math.max(0,entries.length-1)*8;
 if(span>248||entries.length>8)return null;
 // Match species groups and their original initial order even with duplicates.
 for(const m of entries){if(byKey.has(m.key))byKey.get(m.key).count++;else byKey.set(m.key,{m,count:1});}
 let x=Math.round((256-span)/2);
 const n=entries.length;
 for(const {m,count} of byKey.values()){
  const k=m.key,isFinis=k===finalFight,variant=Number(k.split('-').at(-1))||0;
  const hp=boss?(m.hp??(isFinis?65535:24000+index*2300)):1900+index*240+variant*180;
  const agi=boss?(m.agility??(isFinis?999:510+index*39)):370+index*29,y=boss?Math.max(32,142-m.art.h):136-m.art.h;
  sprites[k]={w:m.art.w,h:m.art.h,baseY:y};
  const grade=boss?{...resistances,...(isFinis?{fire:2,ice:2,wind:1,lightning:0,dark:3}:bossGrades[index]),...m.grades}:ordinaryGrades(m);
  const members=Array.from({length:count},(_,j)=>{
    const unit=k+':'+j;positions[unit]=[x,y];x+=m.art.w+8;
    return {id:unit,hp,maxHp:hp,mp:k==='rift-boss-2'?7:boss?999:72,maxMp:k==='rift-boss-2'?7:boss?999:72,
     battleBoss:boss,thirdWorldUnlocked:true,spells:spellIds(m),resistances:{...grade}};
  });
  groups.push({id:k,name:m.name,
   attack:boss?(m.attack??(isFinis?1680:930+index*57)):570+index*43+variant*35,
   defense:boss?(m.defense??(isFinis?1150:590+index*46)):310+index*34+variant*30,agility:Math.min(999,agi),
   experience:memoryFind(k)?0:boss?(isFinis?4000000:1450000+index*180000):Math.floor((440000+index*60000)/n),
   gold:memoryFind(k)?0:boss?18000+index*1200:Math.floor((5500+index*600)/n),members});
 }
 return {id,groups,positions,enemyArt:{art:sprites,drawEnemy:(c,k,x,y)=>draw(c,artOf(k),x,y)},canEscape:!boss,areaLevel:Math.min(255,185+index*7)};
}
const spawn=id=>memoryFind(id)?encounter(id,[memoryFind(id)],true,0):muFind(id)?encounter(id,[midArt.find(m=>m.key===id)],true,muPlan.findIndex(m=>'mu-midboss-'+m.series===id)):id===finalFight?encounter(id,[{...finis,key:id}],true,10):findFight(id)?encounter(id,[{...findFight(id).boss,key:id}],true,findFight(id).index):null;
function roll(s,rng=Math.random,forced=false){
 if(!isRoom(s.room)||([city,castleFloor,capital,shrine,last,arrival,atlantisSky].includes(s.room)||!!muSite(s.room)||yamatoRooms.includes(s.room)||!!relayFloor(s.room)||!!watchFloor(s.room)||s.room===watchDream)||!ready(s.quest)||!forced&&rng()>=1/15)return null;
 // Through the time corridors the worlds mingle; on ancient Mu the early eras
 // predominate. Named realms themselves never borrow another realm's foes.
 const local=get(s.room),pool=s.room===continent?defs.slice(0,5):s.room===first?defs.slice(0,6):defs;
 const d=local??pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];if(!d?.foes?.length)return null;
 if(local&&[d.entry,d.bossAt].some(p=>Math.abs(s.x-p[0])+Math.abs(s.y-p[1])<=2))return null;
 if(!local&&[first,second].includes(s.room)&&[exitAt,upperStair].some(p=>Math.abs(s.x-p[0])+Math.abs(s.y-p[1])<=2))return null;
 if(s.room===continent&&[landStart,landShrine,capitalReturn].some(p=>Math.abs(s.x-p[0])+Math.abs(s.y-p[1])<=3))return null;
 const choices=d.foes.map((m,i)=>({...m,key:'rift-enemy-'+d.n+'-'+i}));
 const pick=()=>choices[Math.min(choices.length-1,Math.floor(rng()*choices.length))];
 const r=rng(),n=r<.16?1:r<.56?2:r<.93?3:4,entries=Array.from({length:n},pick);
 // Every sprite keeps its native dimensions; reject an overwide formation.
 while(entries.length>1&&entries.reduce((sum,m)=>sum+m.art.w,0)+8*(entries.length-1)>248)entries.pop();
 return encounter('rift-encounter-'+d.n,entries,false,d.index);
}
const rules={enemyActionCount:(u,rng)=>u.id.startsWith('memory-guardian-')?(rng()<.45?3:2):u.id.startsWith(finalFight)?3:(u.id.startsWith('rift-boss-')||u.id.startsWith('mu-midboss-'))?2:1,enemyAction:({actor,rng})=>{
 const key=actor.id.split(':')[0],m=allArt.find(v=>v.key===key);if(!m?.attacks?.length)return null;
 const list=key===finalFight&&actor.hp<32768?[{type:'dispel'},{type:'critical'},{type:'sweep'},{type:'breath',name:'かがやくいき',power:[800,999]},{type:'time-stop'}]:key===finalFight?[...m.attacks,{type:'time-stop'}]:m.attacks;
 const a=list[Math.min(list.length-1,Math.floor(rng()*list.length))];
 if(key==='rift-boss-2'&&a?.id==='behoma'&&(actor.hp>actor.maxHp/2||actor.mp<7))return null;
 const spell=a?.type==='spell'?globalThis.DQ3BattleSpells?.catalog?.[a.id]:null;
 if(spell?.effect?.includes('Damage')&&spell.effect!=='allMpDamage'&&!a.power){
  const tier=key===finalFight?2.8:key.startsWith('rift-boss-')?2.3:1.65;
  return {...a,power:[Math.min(999,Math.floor(spell.min*tier)),Math.min(999,Math.floor(spell.max*tier))]};
 }
 return a;
}};
function finish(q,id,outcome,turn){if(!ready(q)||outcome!=='victory')return false;const d=findFight(id);if(d){q.riftWins=restore(q).riftWins|d.bit;return true;}if(id===finalFight&&all(q)&&Number.isInteger(turn)&&turn>0){q.finisBest=Math.min(65535,turn);return true;}return false;}
globalThis.DQ3RiftRealms=Object.freeze({muTimeReady,bracelet,sueGate,sueLanding,arrivalSueGate,muRegister,muBraceletEquipped,muDestinations,muEraRoom,muTravelList,atlantisRaised,atlantisRaise,atlantisRura,atlantisSky,atlantisSkyStart,atlantisSkyExit,atlantisWitness,atlantisRamiaPark,islandCells,onAtlantis,atlantisLand,drawAtlantisSky,paintAtlantisRise,paintAtlantisFall,riseFrames,yamatoResearch,yamatoCave1,yamatoCave2,yamatoTown,yamatoBoss,yamatoPortalAt,yamatoWon,yamatoHearts,yamatoDew,yamatoWarrior,yamatoDewUsed,yamatoWarriorRejoined,installYamatoSprite,yamatoStonePixels,paintYamatoStone,relayRooms,relayFloor,relayBoundary,watchRooms,watchFloor,watchBoundary,watchGuards,watchDream,watchStone,watchBoss,muPlan,muState,muBit,muVisible,muCanFight,muVictory,muWitness,muReport,muHint,muFind,muSites,muSite,arrival,arrivalSpeaker,arrivalStart,ramiaPark,landSites,plain,defs,first,second,continent,city,castleFloor,capital,capitalKing,rewardDefs,pendingRewards,claimReward,timeChests,chestState,markChest,shrine,last,finalFight,ball,exitAt,upperStair,landStart,landShrine,shrineStart,keeper,wall,timeKey,timeGates,timeDoorMask,gateAt,gateOpen,openTimeDoor,lockedTimeDoor,drawTimeDoor,paintTimeDoor,finalGate,finalStart,finalActor,all,ready,restore,won,isRoom,get,findFight,install,transition,blockedGate,edits,facingWall,drawLand,names,portrait,fieldSprite,memoryFind,memoryArt,spawn,roll,rules,finish,supportsSpells:true,supportsItems:true,create:q=>globalThis.DQ3_NORMAL_BATTLE.create({...q,allowSpectacle:false})});
})();
