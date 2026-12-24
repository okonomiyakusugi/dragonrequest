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
// Regional voices: distinct histories, occupations, and consequences. Non-boss
// settlements respond to the emperor's report rather than inventing a victory.
const localVoices=Object.freeze({
 'mu-port':[
  ['dock','r51actor6',[4,11],['＊「むかしは　うみを　わたり','　しなものを　はこんだのじゃ。'],['＊「ぶきではなく　たべものを','　ふねに　つめる　ひが　きてほしい。']],
  ['mother','r51actor8',[12,11],['＊「むすこは　ぐんの　ふねに','　のせられて　しまったの。'],['＊「おうさまは　たみのこえを','　きいてくれたのね。　でも','　いくさが　おわるまでは……。']]],
 'mu-mine':[
  ['miner','r51actor6',[4,11],['＊「オリハルコンを　ほるたび','　また　ぶきが　つくられる。'],['＊「これからは　くらしを','　ささえる　どうぐを　つくりたい。']],
  ['smith','r51actor8',[12,11],['＊「まもりのきしが　あばれだした。','　あんなに　やさしかったのに。'],['＊「きしは　たからより　ひとを','　まもりたかったのかも　しれぬ。']]],
 'eluna':[
  ['refugee','r51actor8',[4,11],['＊「ムーを　さり　ここへ　きた。','　とびらを　とざす　わざを','　たみのために　まもるのじゃ。'],['＊「わざが　また　うばわれぬよう','　こどもたちに　だけ','　つたえていくと　きめました。']],
  ['student','r51actor9',[12,11],['＊「せんせいは　とびらを','　ひらくより　とざすことのほうが','　むずかしいと　いってたよ。'],['＊「いつか　わたしも　だれかを','　まもれる　ひとに　なるんだ。」']]],
 'vestor':[
  ['merchant','r51actor6',[4,11],['＊「そらのくにへ　おくる　にもつが','　みな　ぶきに　かわってしまった。'],['＊「ひとが　すむ　ちでは','　ぶきより　たべものが　ひつようだ。']],
  ['sailor','r51actor8',[12,11],['＊「とおい　エルナのさとに','　ムーの　ひとが　のがれたそうだ。'],['＊「うみを　わたるのは','　ひとと　ひとを　つなぐためだ。']]],
 'pharao':[
  ['scribe','r51actor6',[4,11],['＊「ラーのかがみは　こころを','　だますための　ものでは　ない。'],['＊「かがみが　うつす　まことを','　おもいあがった　おうにも','　みせてやりたいものだ。']],
  ['priestess','r51actor8',[12,11],['＊「あかい　とびらの　しるしは','　このしろの　しょにも　ある。','　ほんだなを　しらべてみては？'],['＊「とびらを　ひらくものは','　とざす　せきにんも　おうべきね。']]],
 'seld':[
  ['soldier','r1actor4',[4,11],['＊「ムーの　へいには','　このとりでを　わたさぬぞ。'],['＊「たみの　いのりが　もどった。','　もう　われらは　とりでを','　ぶきだけでは　まもらぬ。']],
  ['child','townActor7',[12,11],['＊「おとなは　みんな','　とりでの　そとを　おそれてる。'],['＊「いつか　とりでの　そとへ','　あそびに　いっても　いいかな？」']]],
 'arya':[
  ['trader','r51actor6',[4,11],['＊「きのう　うった　はずのものが','　けさ　また　ならんでいる……。'],['＊「ようやく　あすが　くる。','　ときを　とめるなど　もう　ごめんだ。']],
  ['carver','r51actor8',[12,11],['＊「まつりの　いしを　けずると','　すなつぶにも　ふしぎな','　ちからが　のこるそうよ。'],['＊「ときの　かけらを　あわせたら','　ひとびとの　おもいを','　のちの　よに　のこせるかしら。」']]],
 'orin':[
  ['farmer','r51actor6',[4,11],['＊「ムーの　へいに　たねを','　もっていかれて　しまった。'],['＊「いくさを　やめるなら','　もういちど　たねを　まこう。']],
  ['child','townActor7',[12,11],['＊「おとうさんの　はたけに','　はなが　さかなくなった。'],['＊「こんどは　はたけいっぱいに','　はなが　さくと　いいな。」']]],
 'samanao':[
  ['guard','r1actor4',[4,11],['＊「わがくには　ムーの　おうに','　あたまを　さげるつもりはない。'],['＊「おうが　へいわを　いうなら','　まず　うばった　ちを','　かえしてほしいものだ。']],
  ['survivor','r51actor8',[12,11],['＊「ムーの　へいはいった。','　かれらの　くには　かつてない','　おおきな　ていこくだと……。'],['＊「ムーの　たみまでは','　にくみたくないの。','　でも　まだ　わすれられない。」']]],
 'inti':[
  ['priest','r51actor5',[4,11],['＊「たいようは　どこのくにも','　わけへだてなく　てらす。'],['＊「おうの　ねがいが','　あらそいの　おわりとなるように','　いまは　いのろう。']],
  ['traveler','r51actor8',[12,11],['＊「きたの　りくのはしの','　ほこらにも　まつりの　どうぐが','　あると　きいたわ。」'],['＊「ちからは　いのりを','　とどけるために　あるのよ。」']]],
 'elea':[
  ['scholar','r51actor6',[4,11],['＊「いしは　ひとよりも　ながく','　この　ちに　のこる。'],['＊「いくさの　あやまちを','　いしに　きざみ　のこそう。']],
  ['artisan','r51actor8',[12,11],['＊「ときを　ものに　ふうじる','　わざを　しらべているものが','　ダーマへ　むかったそうよ。'],['＊「ひとの　まなびを　のこすなら','　その　わざも　すてたものでは','　ないのかも　しれないね。」']]],
 'bering-shrine':[
  ['keeper','r51actor5',[4,11],['＊「ふるい　まつりの　ぞうを','　まものに　うばわれてしまった。'],['＊「あのぞうを　わざわいの','　どうぐに　しては　なるまい。']],
  ['pilgrim','r51actor8',[12,11],['＊「りくのはしの　むこうにも','　われらと　おなじように','　くらす　ひとが　いるのよ。'],['＊「また　あの　みちを','　わたれるように　なったわ！」']]],
 'aegean-palace':[
  ['jeweler','r51actor6',[4,11],['＊「おうごんの　うでわは','　こころの　ちからを　たかめる。','　かぎりを　しらぬ　ものには……。'],['＊「ちからを　めあてに','　たみに　くるしみを　あたえるな。']],
  ['attendant','r51actor8',[12,11],['＊「おうさまの　おかおが','　まるで　べつのひと　のようだ。'],['＊「おうさまが　もどった！','　これで　みんな　あんしんね。」']]]
});
const localVoice=(r,x,y,q)=>{const t=muSites.find(d=>d.room===r),a=t&&localVoices[t.id]?.find(v=>v[2][0]===x&&v[2][1]===y);if(!a)return null;const m=muState(q),after=t.mid?!!(m.muMidbossWins&muBit(t.mid.series)):m.muPeaceReported;return {id:'mu-local-'+t.id+'-'+a[0],pages:[after?a[4]:a[3]]};};
// Purpose-built room divisions. Every gap is an open passage rather than
// an isolated door; key actor and entry coordinates remain stable.
const localPlans=Object.freeze({
 'mu-port':[[3,5,6,5],[10,5,13,5],[6,2,6,4],[10,2,10,4]],
 'mu-mine':[[3,4,6,4],[10,6,13,6],[3,9,6,9],[10,9,13,9]],
 'eluna':[[3,5,5,5],[11,5,13,5],[6,10,6,12],[10,10,10,12]],
 'vestor':[[3,6,6,6],[10,6,13,6],[3,9,4,9],[12,9,13,9]],
 'pharao':[[6,3,6,5],[10,3,10,5],[3,9,5,9],[11,9,13,9]],
 'seld':[[3,5,6,5],[10,5,13,5],[6,6,6,7],[10,6,10,7]],
 'arya':[[3,4,5,4],[11,4,13,4],[6,7,6,8],[10,7,10,8],[5,10,6,10],[10,10,11,10]],
 'orin':[[3,4,6,4],[10,4,13,4],[3,7,4,7],[12,7,13,7]],
 'samanao':[[3,5,6,5],[10,5,13,5],[3,7,4,7],[12,7,13,7],[7,10,7,11],[9,10,9,11]],
 'inti':[[3,3,5,3],[11,3,13,3],[6,5,6,6],[10,5,10,6],[3,7,4,7],[12,7,13,7]],
 'elea':[[3,5,5,5],[11,5,13,5],[6,6,6,7],[10,6,10,7],[3,10,5,10],[11,10,13,10]],
 'bering-shrine':[[3,4,5,4],[11,4,13,4],[3,6,6,6],[10,6,13,6],[6,10,6,12],[10,10,10,12]],
 'aegean-palace':[[3,5,5,5],[11,5,13,5],[6,3,6,4],[10,3,10,4],[3,8,4,8],[12,8,13,8]]
});
// Local artifacts supplement witness dialogue, using native atlas furniture.
// They document the contemporary past, never a future catastrophe as fact.
const localArtifacts=Object.freeze({
 'mu-port':[
  [4,2,14,'＊「ふねの　にもつの　きろく。','　　こむぎ　ぬの　くすり……。','さいごの　ぺーじには','ぶきの　名前が　ならんでいる。'],
  [12,2,12,'つぼには　うみのしおと','かわいた　まめが　はいっている。']],
 'mu-mine':[
  [4,2,4,'きんいろに　かがやく　こうせき。','かたいが　まだ　けずられていない。'],
  [12,2,14,'＊「オリハルコンは','　　けんにも　くわにも　なる。','　　なにを　つくるかは','　　つかうものの　こころしだい。」']],
 'eluna':[
  [4,2,14,'＊「とびらを　とざす　わざは','　　ふたたび　うばわれぬよう','　　しんじられる　ものにのみ','　　つたえる　こと。」'],
  [12,2,12,'つぼには　ふるい　たねが　ある。','ムーから　たいせつに','はこんできた　ものらしい。']],
 'vestor':[
  [4,2,14,'ふねの　いきさきが　しるしてある。','そらのくに　エレア　エルナ……。'],
  [12,2,12,'つぼには　たびびとに　わける','みずが　たくわえられている。']],
 'pharao':[
  [4,2,14,'＊「うつるものは　すがたのみか。','　　それとも　こころの　まことか。','　　かがみを　てにしたものは','　　まことを　おそれぬこと。」'],
  [12,2,12,'つぼの　そとには　たいようと','ひとつの　かがみの　えがある。']],
 'seld':[
  [4,2,14,'みはりの　きろくが　ある。','＊「よる　みなみから　ふね。','　　たみを　にがし　もんを　とず。」'],
  [12,2,2,'へいしたちの　ための　ねどこ。','いくさが　おわるひを','まちわびている　ようだ。']],
 'arya':[
  [4,2,14,'＊「ときを　とどめる　いしを','　　こなにしても　ちからがある。','　　ただし　もとのように','　　もどることは　できぬ。」'],
  [12,2,12,'つぼには　ひかりを　うけると','きらめく　すなが　はいっている。']],
 'orin':[
  [4,2,12,'たねの　はいった　つぼだ。','ことしも　めぶくようにと','いのりが　こめられている。'],
  [12,2,14,'ことしの　しゅうかくの　きろく。','たくさんの　らんが','からっぽのまま　のこっている。']],
 'samanao':[
  [4,2,14,'＊「ムーの　ふねは　わがしろの','　　むこうまで　せめてきた。','　　このことを　こどもたちに','　　わすれさせては　ならぬ。」'],
  [12,2,12,'つぼには　たみを　たすけるための','くすりが　あつめられている。']],
 'inti':[
  [4,2,14,'＊「たいようの　ひかりは','　　おうの　ものでは　ない。','　　どんな　くにの　こどもにも','　　ひとしく　とどくものである。」'],
  [12,2,12,'ささげものの　つぼ。','なかには　かおりのよい','はなが　いれてある。']],
 'elea':[
  [4,2,4,'みがかれた　いしに　みじかい','ことばが　きざまれている。','＊「まなんだことを　のこせ。」'],
  [12,2,14,'しょの　さいごに　ダーマへ','わたった　けんきゅうしゃの','ことが　しるされている。']],
 'bering-shrine':[
  [4,2,14,'まつりの　どうぐの　きろく。','いくつかの　ぞうと　いしが','ひとつずつ　かかれている。'],
  [12,2,12,'さむさから　みを　まもる','あぶらが　たくわえられている。']],
 'aegean-palace':[
  [4,2,14,'＊「おうごんの　うでわは','　　こころに　こもる　ねがいを','　　ひきだす　わざによるもの。」'],
  [12,2,12,'つぼには　はなの　かおりのする','あぶらが　いれてある。']]
});
const localInspect=(s)=>{const t=muSites.find(x=>x.room===s.room),d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[s.dir];if(!t||!d)return null;const o=localArtifacts[t.id]?.find(a=>a[0]===s.x+d[0]&&a[1]===s.y+d[1]);if(!o)return null;const lines=o.slice(3).map(l=>l.replace('名前','なまえ'));return {id:t.id,pages:Array.from({length:Math.ceil(lines.length/2)},(_,i)=>lines.slice(i*2,i*2+2))};};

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
Object.assign(atlantisSite,{entry:atlantisSkyStart.slice(),exit:atlantisSkyExit.slice(),speaker:atlantisWitness.slice(),bossAt:[14,13]});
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
   const plan=t&&localPlans[t.id];
   if(plan){for(const z of plan)rect(g,...z,11);for(const p of [t.speaker,t.bossAt,t.entry,...(localVoices[t.id]||[]).map(a=>a[2])])g[p[1]][p[0]]=8;}
   // Two lateral port storage rooms require real passages.
   if(t?.id==='mu-port'){g[3][6]=8;g[3][10]=8;}
   if(t)for(const [x,y,tile] of localArtifacts[t.id]||[])g[y][x]=tile;
   room(id,title,g,[8,9,10],'./assets/rift-r20-atlas.png');
   data.actors[id]=t?[actor('mu-witness-'+t.id,'r9actor4',t.speaker),...(t.mid&&t.id!=='yamato'?[actor('mu-midboss-'+t.mid.series,'rift-field-mid-'+t.mid.series,t.bossAt)]:[])]:[actor('mu-arrival-elder','r9actor4',arrivalSpeaker)];
   if(t&&localVoices[t.id])data.actors[id].push(...localVoices[t.id].map(a=>actor('mu-local-'+t.id+'-'+a[0],a[1],a[2])));
 }
 localHall(arrival,'ときの　ほこら',null);
 for(const t of muSites)if(!['necro-relay','watchtower','atlantis'].includes(t.id))localHall(t.room,t.title,t);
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
 // The island has exactly the same palace before ascent, in the sky, and
 // in the later memory of its fall. Only population, lighting and exit vary.
 const sky=data.rooms[atlantisSky];
 data.rooms[atlantisSite.room]={...sky,id:atlantisSite.room,name:atlantisSite.title,properties:sky.properties.slice(),tileIDs:sky.tileIDs.slice()};
 data.actors[atlantisSite.room]=[actor('mu-witness-atlantis','kingActor4',atlantisWitness),actor('atlantis-ground-sage','r9actor4',[19,9]),actor('atlantis-ground-citizen','kingActor6',[9,18]),actor('mu-midboss-8','rift-field-mid-8',atlantisSite.bossAt)];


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
// Atlas: FC II, observed original renderer monster ID 78, original
// transparent sprite dimensions and palette. Only extracted pixels are stored.
const atlasMidArt={"w":62,"h":64,"pal":["#000000","#bef2ff","#e7d5c4","#000000","#525252","#ff6d47","#ffffff","#220edc","#bc1900","#3cabff"],"rows":["00000000000000000000000010000000000000000000000000222232000000","00000000000000000000000010000000000000000000000022444444222000","00000000000000000000000010000000000000000000000224342222443200","00000000000000000000000111000000000000000000000233422322224420","00000000000000000000000111000000000000000000004322243444444220","00000000000000000000000555000000000000000000004433323222322234","00000000000000000000055000550000000000000000223443433333333344","00000000000000005000550666055000500000000000244443444344434344","00000000000000005000506666605000500000000000004343444444434344","00000000000000055505506676605505550000005555503444344344344340","00000000000000050505006676600505050000555555554434444344344340","00000000000000050505000000000505050005555555553344344344344340","00000000070070055050655555556050500055555555554444344344444440","00000000007777705050060606060050505055555555553444343444324400","00000007777777770550000777000055050555555555553443443444424300","00000777777077770055006767600550555555555555553443443443434400","00007777777770770500555555555005555555555505555343443444344400","00000777707777700555000000000555555555558085555343444434434000","00007707077770770555555555555555555555558085555434344443344000","00000777770707777055550555555555555555588085555434343444444000","00000707777777070055550555555555555555588088555443344444340000","00005070707777777705505555555555555555880088555544343443440000","00005007777777777705508555555555555558880088855544443434400000","00055070707777077770508855555555555588808008805544343434000000","00055807777077777770880885555555588888088008085554343434000000","00055807077770707777080888888888888800888000855554344445000000","00055880707777777777008008888888800088880000855544434445500000","00005580707077077777708880000000088888880008855043434348500000","00005588070707777707770588888888888888880008800544434340800000","00005588070777777777077055555888888888800008055554344355000000","00000558807707707077777705555555558888800000555884343455500000","00000558807077777770707770555555555588800000558083333455500000","00000055880770770077777077005555555558000005588008888005550000","00000005588007077707077111770005555550000005080558888885550000","00000005555880070770001999177770005500000055800588888885550000","00000055555580000000001999100000000000000055580588888855550000","00000055558880000000001999100000000000000058858058888005550000","00000555588800000077771999100000000070000088888000000855500000","00000555588007777707777111770777777777000088770558888885500000","00000555880777707777777777707777077770700008775588888885500000","00055055807007777007707770077770770777700000070588888805000000","00555800000770777770077777777777777707000000005008880055000000","00558705077777707777700077770077707777770000005550008885000000","05050070507070777077777700007777777707070000000588888880000000","05508800550505070770777777777777077080700000000358888000000000","05558805555555505007770777770770707088000000000433330000000000","00888005555555555807077707777707080888800000000434440000000000","05000055555555558880007070700700888855500000000434340000000000","00588055555555508800000000008088885555550000000444340000000000","00000055555555550000000000008888855555550000000043400000000000","00055505555555555000000000000888855555555000000000000000000000","00555550005555555000000000000088555555558000000000000000000000","07588855550000055500000000000008555555558000000000000000000000","70888888555555500500000000000050555555588000000000000000000000","00088088888555555000000000000055555558880000000000000000000000","07800888888888885500000000055055555888800000000000000000000000","78888088880888888550000000555555588888000000000000000000000000","08808800008888888850000000855555888800000000000000000000000000","00088888888888888885000000855555888555500000000000000000000000","78888888888888888885000000085555585555070000000000000000000000","08880888888888888885000000008555555508500000000000000000000000","00000088880008888880000000000855555550870000000000000000000000","00000000000000088800000000000885558557000000000000000000000000","00000000000000000000000000000088880880700000000000000000000000"]};
// FC I: monster ID 33 was directed through the original battle renderer;
// its visible name and rendered picture agree. Retain the original pixels.
const knightMidArt={"w":47,"h":50,"pal":["#000000","#ffffff","#00286d","#d70a68","#8179ff","#e7d5c4","#525252"],"rows":["00000000000000000000000000000000000000000100000","00000000000000000000000000000000000000000011000","00000000000000000000000000000000000000002011100","00000000000000000000000000000000000033002221110","00000000000000000000000000000000000311202222110","00000000000000000000000000000000000122222222111","00000000000000000000004440000000000022332222211","00000000000000000000444444400000000022331222211","00000000000000000004444440440000000002232222111","00000000000000000044444404400000000002222222110","00000000000000000044444404000000000002220022110","00000000000000000445554440000000000000330001100","00000000000000000455555440000000000000330000000","00000006600000004666655566000000000000330000000","00000666666600004666665566000000000000033000000","00006666666666006556666666006666600000033000000","00000666666666606050066660666666660000033000000","00000006666666660555000005066666660000003300000","00000550666666660555555555066666660000003300000","00005550666666666055550505066666600000003110000","00055555066666666055505050666666600000001221000","00000555066666666005555550666666005000000220000","00666055006665666550000006666660055000000444000","06664444400566665555550556656600555506604404400","06604444045555555555550555666550555506660440000","06640000445555555555550555555550555506660404400","06644444045555555555550555555550555006660040000","06604444045555555555500555555550050006660404400","06640000405555555555000055555500000006604442200","00664444000055555500000055555500000000000001110","00000440000500000000000005550000000000000003310","00000000000030000000000000030000000000000000300","00000000000633300000050000336500000000000000000","00000000000663333333555333360055060000000000000","00000000005506633333555333660055506600000000000","00000000055550666666656666600055550660000000000","00000000005550066666666666000555550660000000000","00000005555555066666666666000555500660000000000","00000066655555006660000066005555506660000000000","00000666660555506666666666055005066060000000000","00000666666055006600000660000006666600000000000","00006666666600000666666660000066666660000000000","00006666666600000066666000000066666660000000000","00000666666600000000000000000446666660000000000","00006006666000000000000000004446606644000000000","00066666666600000000000000000004666444400000000","00066666666600000000000000000000000000000000000","00444446666500000000000000000000000000000000000","04444444666500000000000000000000000000000000000","44444444066000000000000000000000000000000000000"]};
// King Leo: FC IV battle render, native pixel proportions.
const leoMidArt={"w":62,"h":57,"pal":["#000000","#525252","#18e2e5","#0072a4","#ffffff","#9f00d7"],"rows":["00000000000000000000000000010000001000000000000000000000000000","00000220000000000000001110001000010001110000000000000002200000","00002222200222000000000011101100110111000000000022200222220000","00002120222222200000000001110100101110000000000222222202120000","00000103332021200000111110111111111101111100000212023330100000","00002030003301000001111111011111111011111110000010330003020000","00223300000300000010000111111111111111100001000000300000332200","02230300033000000000011011111111111111011000000000033000303220","02130033300000000011111111111111111111111111000000000333003120","00100000032000000100111111111111111111111100100000023000000100","00000002332000002301111111111111111111111110320000023320000000","00000002332000222011111111111111111111111111022200023320000000","00000023333202220111111111111111111111111111102220233332000000","00000023333202201111111111110111101111111111110220233332000000","00000233333202011111111111111011011111111111111020233333200000","00000233333202010111111101100011000110111111101020233333200000","00000233332020101111111110022000022001111111110102023333200000","00000233332222001111110010202200220201001111110022223333200000","00000233332233011111111102022222222020111111111033223333200000","00000023333333011111111102000200200020111111111033333332000000","00000003333330110111111102044033044020111111101103333330000000","00000000333000101111100010204400440201000111110100033300000000","00002200000002001111011100030033003000111011110020000000220000","00022220000022201111111022200111100222011111110222000002222000","00021220000022011111110222222011022222201111111022000002212000","00001102000222010111110222222200222222201111101022200020110000","00020033022022301111110222222233222222201111110322022033002000","00223300302202301111111032223300332223011111110320220300332200","02033000302223011111111103330044003330111111111032220300033020","22203000302223011111111040004400440004011111111032220300030222","21103003032233010111110040404000040404001111101033223030030112","02033003033330101111101104000400400040110111110103333030033020","00203330333330101111111004400000000440011111110103333303330200","02220000033300001111110110404055040401101111110000333000002220","02211000000000201110110110400555500401101101110200000000011220","00220000000022220100111110440455404401111100102222000000002200","00000000000222222002011111040455404011111020022222200000000000","00000000002222222022011111040044004011111022022222220000000000","00000000002222220222011111044000044011111022202222220000000000","00000000022222202222011111104444440111111022220222222000000000","00000000022222202222011111110444401111111022220222222000000000","00000000022222022222201111111000011111110222222022222000000000","00000000022222022222201111111111111111110222222022222000000000","00000000032223022222201101111111111110110222222032223000000000","00000000003333022222230100011111111000103222222033330000000000","00000000000333032222233010301111110301033222223033300000000000","00000000000003303322333303330111103330333322330330000000000000","00000000000333330033330333330100103333303333003333300000000000","00000000000333300000003333300100100333330000000333300000000000","00000002203333300000333333000000000033333300000333330220000000","00000120022003000000003333000000000033330000000030022002100000","00000102120223302200222330000000000003322200220332202120100000","00000001102123023022200230000000000003200222032032120110000000","00000001001130010212022230000000000003222021201003110010000000","00000000001000110113021330000000000003312031101100010000000000","00000000000000100100011300000000000000311000100100000000000000","00000000000000000000010000000000000000001000000000000000000000"]};
// Historical midboss source artwork. SFC V/VI: source-pixel silhouettes and palette.
// VII: PS1 pixel silhouette, reduced palette; VIII/IX/X: 3D-render reference adaptations.
// XI: 3DS 2D-mode source image, reduced size and colors. No source ROMs in runtime.
// 5: SFC battle sprite https://www.realmofdarkness.net/dq/snes-dq5-monsters/
// 6: SFC battle sprite https://www.realmofdarkness.net/dq/snes-dq6-monsters/
// 7: PS1 pixel sprite, 15-color adaptation https://www.realmofdarkness.net/dq/ps-dw7-monsters/
// 8: PS2 character render, FC-style adaptation https://dragon-quest.org/w/index.php?title=File:DQVIII_PS2_Dhoulmagus_1.png
// 9: DS character render, FC-style adaptation https://www.woodus.com/den/resources/global-bestiary-all-sprites.php?pickedname=Goresby-Purrvis
// 10: DQX online character render, FC-style adaptation https://www.woodus.com/den/resources/global-bestiary-all-sprites.php?pickedname=Id
// 11: 3DS 2D-mode image, reduced and palette-adapted https://www.woodus.com/den/resources/global-bestiary-all-sprites.php?pickedname=Jasper
const historicalMidArts={"5":{"w":51,"h":61,"pal":["#000000","#202020","#582868","#c8b000","#703080","#006840","#d8d8d8","#803890","#104860","#306888","#309890","#d87010","#40b0a8","#b00000","#587818"],"rows":["000000000000000000000001111100000000000000000000000","000000000000000000000012222210000000000000000000000","000000000000000000000122222221000000000000000000000","000000000000000000000112222211000000000000000000000","000000000000000000000131444131000000000000000000000","000000000000000000001213111312100000000000000000000","000000000000000000001111555111100000000000000000000","000000000000000000001331565133100000000000000000000","000000000001110000013111555111310000011100000000000","000000000012221100011447111744110001122210000000000","000000000122442211114177777771411112244221000000000","000000000124777722214122222221412227777421000000000","000000000124771172214189a1a981412271177421000000000","0000000001224777111411a11811a1141117774221000000000","00000000001247777217191bb1bb19171277774210000000000","0000000000122471221728c11911c8271221742210000000000","00000000001224741171219a191a91217114742210000000000","0000000001212474217412119a9112147124742121000000000","000000000122247442177119191911771244742221000000000","000000001b1247774421171988891711244777421b100000000","00000001bbb147774411b171cac171b114477741bbb10000000","000000001b33144411333111ada11133311444133b100000000","000000000133311133311221ded122113331113331000000000","000000001113333331122121eee121221133333311100000000","00000001b121133112241612111216142211331121b10000000","00000001b122111224741914131419147422111221b10000000","0000001bbb12122477211a11b3b11a11277422121bbb1000000","0000001bbb121277721419a1b3b1a914127772121bbb1000000","0000013bbb121271111241c1b3b1c142111172121bbb3100000","0000013bbb12121698a111ca131ac111a89612121bbb3100000","0000133bbb12127111accc1cc1cc1ccca11172121bbb3310000","0000133bbb1212772411a1ccc1ccc1a1142772121bbb3310000","000133bbbb1212714171a1cc111cc1a1714172121bbbb331000","000133bbb1121271411a8a1cc1cc1a8a1141721211bbb331000","001333bb1012127141ac1ac8c1c8ca1ca1417212101bb333100","00133311012212711a811a1c818c1a118a11721221011333100","01333100012212719a141a1c131c1a141a91721221000133310","01311000012127116141a191131191a14161172121000011310","13100000012127121141a1c11311c1a14112172121000000131","1100000012412712141911a11311a1191412172142100000011","000000001241271214161191131191161412172142100000000","000000001241271214117161131161711412172142100000000","000000012412721214171b1313131b171412127214210000000","000000012412721244171b3313133b171442127214210000000","000000012412721244171b3313133b171442127214210000000","000000124212721244171b3313133b171442127212421000000","000000124122721244141b3313133b141442127221421000000","000001242124721241741b3313133b147142127421242100000","000012442127212241741b3313133b147142212721244210000","000124421227212471741b3313133b147174212722124421000","000147421247212417741b3313133b147714212742124741000","00001221227721247741bb3133313bb14774212772212210000","00000111247212247741b331333133b14774221274211100000","00000012277212247741b331333133b14774221277221000000","00000122772122477741b313333313b14777422127722100000","00000127772122477741b333333333b14777422127772100000","0000001172122447741bb333333333bb1477442212711000000","00000000112224777411b333333333b11477742221100000000","000000000122447774101333111333101477744221000000000","000000000011444741000111000111000147444110000000000","000000000000111110000000000000000011111000000000000"]},"6":{"w":54,"h":66,"pal":["#000000","#212908","#6b8c29","#a5bd52","#395218","#636363","#522900","#de8c29","#944210","#522910","#d6d6d6","#7b1029","#de6b84","#524210","#7b6329"],"rows":["000000000000000000000000000000000000000000000000110000","000000000000000100000000000000000000001000000011221000","000000000000000010000000000000000000010000001132410000","000000000000000011000000000000000000110000012124100000","000000000000000001100000000000000001100000123241000000","000000000000000000110000000000000011000001432410000000","000000000000000000151000000000000151000001231410000000","000000000000000000015100000000001510000014324100000000","000000000000000000011510000000015110000012114100000000","000000000000000000001551100001155100000142114100000000","000000000000000000001151310013151100000123244100000000","000006666000000011100113331133311001110121244666600000","000067777660666013311122313313221113310666266777760000","0000678997765aa661432124424424421234166aa5677998760000","000067977999666887144211143341112441788666999779760000","000068977777788776141122214412221141677887777779860000","00006897786667766bb1224121441214221bb66776668779860000","0000697786abb66bbcc1241712112171421ccbb66bba6877960000","000069776b1abbbccc111247712217742111cccbbba1b677960000","000069786bb1abccc13321122111122112331cccba1bb687960000","0000687615b1abcc1321123113333113211231ccba1b5167860000","0000677615bb1abc1312212331111332122131cba1bb5167760000","00006786915b1abc1224231668888661324221cba1b51968760000","0000676991511abaa14222311677611322241aaba1151996760000","00006769991411addd111222311113222111ddda11419996760000","00006769914441addda1441222332221441addda14441996760000","000067691441141adeda14411222211441adeda141144196760000","000067691412211adeda14444111144441adeda112214196760000","000676914422241adeeda114444444411adeeda142224419676000","0006769112112241adeedaa11111111aadeeda1422112119676000","0006769142112241adeeeddaaaaaaaaddeeeda1422112419676000","000676914222124111deeeedddaadddeeeed111421222419676000","000676914222241332111ddddaaaadddd111233142222419676000","0067699914122131233331dda6666add1333321312214199967600","00676999142224224213331a668866a13331242242224199967600","006769989144224412223331887788133322214422441989967600","006769981414444414424233187781332424414444414189967600","006769891441144441142121217712121241144441144198967600","006769814414411116813131177771131318611114414418967600","067699814422444686881816877778618188686444224418996760","067698141221244686886886877778688688686442122141896760","067698141214234688686876887788678686886432412141896760","067691442142234467687687688886786786764432241244196760","067981121421233467687687688886786786764332124121189760","067981421423233467687687688886786786764332324124189760","679981214123423467768768768867867867764324321412189976","679981214233423446768768778877867867644324332412189976","679888141233142346768768877778867867643241332141888976","679888141213142246768876887788678867642241312141888976","679888144213314246776876888888678677642413312441888976","679888144422314424676887688886788676424413224441888976","679888141142231444676888768867888676444132241141888976","679888141144123114677688876678886776411321441141888976","679888814444142211167687687786786761112241444418888976","679888814444444444167768768867867761444444444418888976","679886601411441444446776876678677644444144114106688976","679860001111114414446877887788778644414411111100068976","679600014422221111444687788887786444111122224410006976","067600144244442233111468777777864111332244442441006760","067600141111114442332116887788611233244411111141006760","006760011224441114442224666666422244411144422110067600","000660132442224411114444444444444411114422244231066000","000001311321122244111111444444111111442221123113100000","000001132113244411110000111111000011114442311231100000","000000011324111100000000000000000000001111423110000000","000000000111000000000000000000000000000000111000000000"]},"7":{"w":81,"h":95,"pal":["#000000","#525252","#a8a8a8","#000000","#ffffff","#fc9838","#653900","#084a08","#00882c","#ffda9a","#b15400","#f7b400"],"rows":["000000000000000000000000000000000000000000000000000123000000000000000000000000000","000000000000000000000000000000000000000000000000001230000000000000000000000000000","000000000000000000000000000000000000000000000000012130000000000000000000000000000","000000000000000000000000000000000000000000000000121300000000000000000000000000000","000000000000000000000000000000000000000111100001221300000000000000000000000000000","000000000000000000000000000000000000011222300012111300000000000000000000000000000","000000000000000000000000000000000001122213000111111130000000000000000000000000000","000000000000000000000000000000000114421130001112211113000000000000000000000000000","000000000000000000000000000000001444111300011112221113000000000000000000000000000","000000000000000000000000000000014443113000000001221113000000000000000000000000000","000000000000000000000000000000144431130000000012221213000000000000000000000000000","000000000000000000000000000001222311130000000122211213000000000000000000000000000","000000000000000000000000000012223111110000011222212230000000000000000000000000000","000000000000000000000000000012231111111111124222122230000000000000000000000000000","000000000000000000000000000122231111122224444421442300000000000000000000000000000","000000000000000000000000000122311112222224444412241000000000000000000000000000000","000000000000000000000000001222311112222244441122210000000000000000000000000000000","000000000000000000000000001221311122222444111222100000000000000000000000000000000","000000000000000000000000001221311122221111112211000000000000000000000000000000000","000000000000000000000000001211131222111111111100000000000000000000000000000000000","000000000000000000000000001233111221311111110000000000000000000000000000000000000","000000000000000000000000000300314233011110000000000000000000000000000000000000000","000000000000000000000000000003112300000030000000000000300000000000000003300000000","000000000000000000000000000011213000300353300000000033560030000000000077830033000","000000000000000000000000000364230003930065a300000003a5600393000000000078830378700","00000000000000000000000000366330003a5930065a3333333a560039aa300000077007830788700","000000000000000000000000036b560003aa259300695366635960039a2aa30000788307837887000","00000000000000000000003336b5600003a2a5530036956a6596300355a2a30000788837888870330","0000000000000000000003773b5600003aa151a933a533666335a335a151aa3000077887778873787","000000000000000000003387776000003a1aa115303762444267303511aa1a3000000788778788887","000000000000000000037777873000003a1a111a530751464157035a111a1a3000003a78877887770","000000000000000000038788783000003616111156087624267806511116163000036a67888833000","00000000000000000037777778a3300036161111aa38865556883aa111161630033a15aa788887700","00000000000000000037876386a1a330033311111567866666876511111333003a1a1695a78888770","0000000000000000078776686aa1a1a3003331111567765a56776511113330031a165126a63778870","00000000000000000783668a5a25a1a3303113111a67765656776a11131130311aa2695aa30007700","00000000000000003676635aa19a25a1131311311a67655555676a113111131111a521a5600000000","00000000000000036b5600395a125a11111111316a6765bbb5676a6131111111111aaa96000000000","0000000000000031b5600006696a111121111131aa676b888b676aa13111112111036560000000000","00000000000033122600000006a3001111211131a676b87778b676a1131112110003a600000000000","000000000003121130000000006300036112111156787777777876511111110000006000000000000","000000000000312300000000000000363611111a568778888877865a1111100000000000000000000","000000000333123000000000000003636363111596788888888878651111730000000000000000000","0000000032112300000000000000363636631aa567888888888888695aa1163000000000000000000","00000003211243000000000000036363666aa6196788888888888876916aa65300000000000000000","0000003211211100000000000036366366a611a9678887666678887695116a6530000000000000000","000003211110000000000000036366366366aa66778766666666778766aa666530000000000000000","00003222230331000000000336366366366a6677887663aa663667887766a66653000000000000000","0000011121312100000000366366366366a3777877616a6666a6167787773a6665300000000000000","000000012244100000003366366366636a1777766111a6aaaa6a1116667771a665300000000000000","00000012241100000003666366366636661766611111aaa55aaa11111666716666530000000000000","00000001110000000336663663666636661663aaa511aa5995aa115aaa36616666530000000000000","0000000000000003366566663666636666636a61111165999956111116a6366666513000000000000","000000000000003666556663666663666666666661111659956111166666636666651300000000000","000000000000336655566666666666666666677773116111111611377777666666651300000000000","0000000000036665b5666666666666666337777773115111111511377777736666661130000000000","000000000336665b56666666656666663777777773121222222121387777773666661130000000000","00000000366665b56666666655666666377777777312216aa61221387777773666661130000000000","0000000366665b5666666665566666637777877873122211112221378778777366611113000000000","000000366655b5666666666556666663777887887312216aa61221378778777366611113000000000","00000366655bb6666666666b566666637788878871111166661111178878877736111113000000000","0000366655bb56666666665b5666663777888788111666a55a6661118878877736111111300000000","00036665bbbb66666666665b66666637778877881115555aa55551118878878731111111300000000","0036655bbbb56656666665bb666666377888788811155aaaaaaa51118888887711111111300000000","03656666bbb66656666665b566666377788878881115aaa36aaaa1118888777111111111300000000","035600006b56656666665bb56666637878887887111aaaa69aa5a1117887771111111111300000000","356000006b66566666655bb66666637888887887116aaaaaaaa556117887711121111111300000000","66000000656656666665bb566566637888887887116a6aaaaa5556117877711211111111300000000","60000006566566666665bb6665663778888878811166aaa3655aa6111877112211111111300000000","0000006566566666665bbb665566378888887881116aaaa695aa66111877122222111113000000000","0000065666566666655bb566556637888888788111aaaa5aaaaa66111881121111221113000000000","000006566566666665bbb566556637888788787116aaa5555aa6a6611781218871112113000000000","000006666566666655bbb666b56638788788787116aa5595aaaaaa611781188873661213000000000","00000666566666665bbb5665b5663878878878111aa5595aaaaaaaa11188888873666111100000000","00000066666666655bbb6665b5663778877878111a5995aaaaaa5aa11188888873666611100000000","00000006656555bbbbbb666bb56637778778781119995aaaaaa55a511188888873666611100000000","0000000006666665bbb5665bb566377788787711a995aaaaa595aa5a1178888776666611110000000","00000000000000031bb6665bb566377788778711155aaaaa595aa5911178888736666661110000000","000000000000003111b666bbb56663777877871111aaaaa5955a59111178888736666661110000000","0000000000000031111665bb55663777788781111115a55955a591111118888773666666110000000","000000000000003611666bb66653777777877111111195955a5911111117887773665666110000000","0000000000000003665bb66000378888777711217111195555911117121778777366555b100000000","00000000000000006666600000388777777712177712119559112177712177777736bbb6000000000","000000000000000000000000000388777777117887712119911217777711777777366660000000000","000000000000000000000000003877777777777887871221122177788777777777730000000000000","000000000000000000000000038777777777778887877122221777788877777777773000000000000","000000000000000000000000388887777888878887877712217877888887777778887700000000000","000000000000000000000000788888888888888887887771178877888888888888888700000000000","000000000000000000000000787788888887888788788788888878887888888888778700000000000","000000000000000000000000776778888887788778788888888778877888888877377000000000000","000000000000000000000000336667888888778878877888887788778888887766330000000000000","0000000000000000000000336a3a667888887778778888887778877788887776a3a63300000000000","0000000000000000000003a5a6a3a6678888870777788887770770778877766a3a6a5a30000000000","0000000000000000000035955a6a333077777000000777770000000077700333a6a55953000000000","000000000000000000000666663300000000000000000000000000000000000033666660000000000"]},"8":{"w":73,"h":86,"pal":["#000000","#a8a8a8","#ffffff","#525252","#ffd1c7","#000000","#d70a68","#b15400","#603088","#ff6d47","#301858","#8179ff","#00286d","#f7b400","#bc1900"],"rows":["0000000000000000000000000000000000000112110000000000000000000000000000000","0000000000000000000000000000000000001222111000000000000000000000000000000","0000000000000000000000000000000000001111131300000000000000000000000000000","0000000000000000000000000000000000001111133300000000000000000000000000000","0000000000000000000000000000000000003141113350000000000000000000000000000","0000000000000000000000000000000000033331333330000000000000000000000000000","0000000000000000000000000000000000031311333330000000000000000000000000000","0000000000000000000000000000000000003311333330000000000000000000000000000","0300000000000000000000000000000000000333333533000000000000000000000000000","0160000000000000000000000000000000000313313533000760000000000000000000000","0360000000000000000000000000000086960331113333a86496300000000000000000000","0330000000000000000000000000008bbb69653113663abbb889630000000000000000000","031000000000000000000000000008bbbba38693396b88b888b8960000000000000000000","33330000000000000000000000008b8888a88946998b88b88888363000000000000000000","3333330000000000000000000008b84993ab6944998b83688888869300000000000000000","033333100000000000000000008869667a889934998883993888886960000000000000000","00333333000000000000000000899443aa88966669888a669788888660000000000000000","00003333300000000000000000696738aa86964669a88aa36668888360000000000000000","00005333300000000000000000367a88aa8694366688aa887663888a70000000000000000","0000003333000000000000000003a88aaa8696666688a3383666a88300000000000000000","0000000333300000000000000066a8aaaa86944663a8837a836673a300000000000000000","0000000033330000000000000466388aa38664366388a63388a3333660000000000000000","000000000333000000000064643663a37a8666666388a6333888a66696000000000000000","00000000003330000003646666633000008666666a88a6333050336366966000000333300","0000000000033300364666666333000000869446938863333000003666669664331133000","00000000000077313633663300000000038694466688a3333000000336666666511150000","000000000003353133633000000000000a899666668883333000000000336633313335000","000000000003133333300000000000000a89644669888a333000000000000005311333300","0000000000003335300000000000000008696446698888333000000000000000033333333","0000000000000333330000000000000058696649696888a33000000000000000000033350","0000000000000000330000000000000038999666666888a33000000000000000000000000","0000000000000000333000000000000088966446666888873000000000000000000000000","000000000000000003c300000000000388966446669888863000000000000000000000000","0000000000000000003330000000000386969666669888863000000000000000000000000","0000000000000000000330000000000386966446669a888a7500000000000000000000000","00000000000000000003330000000008869696666693888a6300000000000000000000000","00000000000000000000333000000008879693666673888a6300000000000000000000000","00000000000000000000033000000038879693666643888a7300000000000000000000000","00000000000000000000003300000038a76663666643888a7650000000000000000000000","0000000000000000000000533000003b376663666677888a3650000000000000000000000","000000000000000000000003300003ab37666366667788833630000000000000000000000","00000000000000000000000033000388596663666347a8833630000000000000000000000","00000000000000000000000003300588396633666747a8833630000000000000000000000","0000000000000000000000000333038a396673696747a8833630000000000000000000000","00000000000000000000000000333383396674664777a8833630000000000000000000000","0000000000000000000000000003338339667446377da8833630000000000000000000000","00000000000000000000000000003a8337667443377d38833660000000000000000000000","0000000000000000000000000000388339647643377738833360000000000000000000000","0000000000000000000000000000383339677645347738a33360000000000000000000000","0000000000000000000000000000383339677640777738a33330000000000000000000000","0000000000000000000000000005aa3336677660747778a33333000000000000000000000","0000000000000000000000000003833336977630047778a33333000000000000000000000","0000000000000000000000000003833336977430047778a33333000000000000000000000","000000000000000000000000000a333356738830077778a33333300000000000000000000","000000000000000000000000000a3333077888a007d77aa33333300000000000000000000","00000000000000000000000000033330087a883307d7d3333333350000000000000000000","000000000000000000000000096333308847833337d779613333338800000000000000000","0000000000000000000000007993333a88877333333366633333388800000000000000000","0000000000000000000000003e733300aa33133333313e630333388800000000000000000","0000000000000000000000000688330008331133333113300333376600000000000000000","0000000000000000000000000888e66008a31133333113300033300000000000000000000","00000000000000000000000003a376300aa31133333133300003300000000000000000000","0000000000000000000000000330330000033333333133300003300000000000000000000","0000000000000000000000079330000000033333333133300000363000000000000000000","0000000000000000000000066660000000033333333333300000666000000000000000000","0000000000000000000000066660000000003313333333000007966500000000000000000","0000000000000000000000033300000000003311333313000000763000000000000000000","0000000000000000000000000000000000003331333313000000000000000000000000000","0000000000000000000000000000000000003333333113000000000000000000000000000","0000000000000000000000000000000000000333333333000000000000000000000000000","0000000000000000000000000000000000000333333333000000000000000000000000000","0000000000000000000000000000000000000311333333000000000000000000000000000","0000000000000000000000000000000000000311333333000000000000000000000000000","0000000000000000000000000000000000000311333133000000000000000000000000000","0000000000000000000000000000000000000311333135000000000000000000000000000","0000000000000000000000000000000000000313333130000000000000000000000000000","0000000000000000000000000000000000000313331130000000000000000000000000000","0000000000000000000000000000000000000123331330000000000000000000000000000","0000000000000000000000000000000000000113331350000000000000000000000000000","0000000000000000000000000000000000000113331150000000000000000000000000000","0000000000000000000000000000000000000115331130000000000000000000000000000","0000000000000000000000000000000000000115331300000000000000000000000000000","0000000000000000000000000000000000000330311300000000000000000000000000000","0000000000000000000000000000000000000000011500000000000000000000000000000","0000000000000000000000000000000000000000013000000000000000000000000000000","0000000000000000000000000000000000000000035000000000000000000000000000000"]},"9":{"w":79,"h":84,"pal":["#000000","#603088","#301858","#000000","#a8a8a8","#525252","#ffffff","#653900","#ffda9a","#00882c","#d70a68","#bef2ff","#690074","#00286d"],"rows":["0000000000000000000000000000000000000000000000000000000000000000000000000000100","0000000000000000000000000000000000000000000000000000000000000000000000000000200","0000000000000000000000000000000000000000000000000000000000000000000000000034000","0000000000000000000000000000000000000000000000000000000000000000000000000243000","0000000000000000000000000000000000000000000000000000000000000000000000003443000","0000000000000000000000000000000000000000000000000000000000000000000000034430000","0000000000000000000000000000000000000000000000000000000000000000000000344300000","0000000000000000000000000000000000000000000000000000000000000000000003445300000","0000000000000000000000000000000000000000000000000000000000000000000003453000000","0000000000000000000000000000000000000000000000000000000000000000000034530000000","0000000000000000000000000000000000000000000000000000000000000000000344530000000","0000000000000000000000000000000000000000000000000000000000000000003455300000000","0000000000000000000000000000000000000000000000000000000000000000034553000000000","0000000000000000000000000000000000000000000000000000000000000000345563000000000","0000000000000000000000000000000000000000000000000000000000000003455630000000000","0000000000000000000000000000000000000000030000000000000000000003556200000000000","0000000000000000000000000033730037773703743000000000000000000035562000000000000","0000000000000000000000000034883377787778877333330000000000000355520000000000000","0000000000000000000000000007878888888877773544443030000000003455200000000000000","0000000000000000000000000007888888888888878666444353330000035554300000000000000","0000000000000000000000000007778878888838878664444445530000345543000000000000000","0000000000000000000000000007788878787878888844644445530003455430000000000000000","0000000000000000000000000003788888888888887844444455530003554300000000000000000","0000000000000000000000000037878888888888878844444445530034553000000000000000000","0000000000000000000000000037887878388888788884545533330354530000000000000000000","0000000000000000000000000378887777778883388877555553003455430000000000000000000","0000000000000033337777303487888737788778788887555530039454300000000000000000000","0000033330000034447787433378888877887888888887533300345543000000000000000000000","0000347773333336487778755558888778888887788733430000345430000000000000000000000","0003477775577544887887754547888877873387834334453003454300000000000000000000000","0007488888777788877a7755444577788378747775435545b334542000000000000000000000000","000a77333887778777aaaaa222555577533333645455b5b5b345430000000000000000000000000","002000000387777777aaaac222335355446335437545b9b55455630000000000000000000000000","000000023377737777acccc2223354444444453553345b554454300000000000000000000000000","000000025487335777aaac22222335466444445533344bbb4543000000000000003320000000000","000000024453003574aaac222233545464444455332445545445300000000333335430000000000","0000000233700035547a77723333355466445435452245454354300003777544555430000000000","0000000000000034487777733333344466444555433544545544333335443554554543000000000","0000000000000034477777332233354444644457565544445445355453545555556547000000000","0000000000000034477777733333334444444555454444425a77533435555555555478700000000","000000000000003334777333003535444444555554444422aaa3333555555555555478700000000","000000000000000003333000035353554455555554444555aa4533555dddddddd55478700000000","0000000000000000000000003535353354555355355454878455355555dddddd335557430000000","0000000000000000000000035353353354553555456457878775555555dddddd355357770000000","0000000000000000000333353533555355555355564448887745235553ddddddd55535773000000","000000000000000033354555333333333545873354354888774a224333ddddddddd555753000000","000000000000333354545555555553565557777755553788874aa25433dddddddddd35575300000","0000000003335455553555355555335455377777777543568877aa77532ddddddddd23535300000","0000000077575333333533333353334444777778777743548887aa77455ddddddddd23555300000","0000000777747555335333333230335457777778777743354777aa7773322dddddddd5543470000","0000007787877555555555333000344557777777833553355477c2a7433ddd355dddd5554547000","0000077878554465444444430003333537777877333333555577aa7883533333333355555478700","0000778888555777755555300333554477774555533333355577747874655535555533d33554300","000778787775788875555300355533237a775455553333555577777777555445555555335357530","0077777888888887533330335555532aa7733455555533555577737777777755546455555543353","077788888877773330003333533332aaa4445455555553555453333337777787775544555545543","375777777333000000033355553377a723333544555555555453333303377788875555445877430","3333730000000000333535555533777553333553445555554555333330037778888555558877430","0000000000000000335555555555547353333553554455545555333333000737788887777887830","0000000000000000335555555533355333333535555545545555333333200003777888877777830","0000000000000000355555555555555333355333555555555555333333220000077778888777830","0000000000000002555555555533555533553333355555555555333333222000000777788888730","0000000000000002555555522223355555553553355555555555555555222300000007777878730","0000000000000002555555522223335555355555335555553335555555355530000000077777730","0000000000000002555555333333333555555555333555555333555555555553000000000037730","0000000000000002555555533333333352555555533355553335555555555554700000000000330","0000000000000002255555333333333355555555453355333335555555555554770000000000000","0000000000000000355553333333333335555555553333335553555555555557777000000000000","0000000000000000333553333335555555555555553353355553555555355557777700000000000","0000000000000000335553333355555555555555553535555555555555555555777470000000000","0000000000000000355535555555555555555555530355555555555555555555577470000000000","0000000000000000355535555555555555555555300355553555555555555555557700000000000","0000000000000000035555555555555555555553000035555555555554455555533000000000000","0000000000000000025555555555555555555730000003555555555554775555300000000000000","0000000000000000025555555555555555575730000003555555544555778733000000000000000","0000000000000000035555555555555555555300000000355555555555787300000000000000000","0000000000000000025445555555555555553000000000355555555557777330000000000000000","0000000000000000003777555555555553330000000000035555554447777730000000000000000","0000000000000000373787757755555330000000000000003555555377777773000000000000000","0000000000000000388787777777533300000000000000003555333377777773000000000000000","0000000000000000378787777777a12200000000000000003333003777888873000000000000000","0000000000000000378878877774222300000000000000000000034787787774700000000000000","0000000000000000333774555777333300000000000000000000025457747754300000000000000","0000000000000000000333333730000000000000000000000000022333373333200000000000000"]},"10":{"w":74,"h":90,"pal":["#000000","#00286d","#a068c0","#525252","#000000","#b15400","#301858","#f7b400","#084a08","#603088","#ffd1c7","#00882c","#8179ff","#ffffff","#d70a68","#bc1900"],"rows":["00000000000000000000010000000000000000000000000000000000000000000000000000","00000000000000000001221000000000000000000000000000000000000000000000000000","00000000000000031112222300000000000000000000000000000000000000000000000000","00000000000004122222222100000000000000000000000000000000000000000000000000","00000000000003312222222210000000000000000000000000000000000000000000000000","00000000000003553222222220000000000000000000000000061130000000000000000000","00000000000006111122222221000000000000000000000000322221300000000000000000","00000000000005533322222222300000000000000000000000122222110000000000000000","00000000000003355532222222200000000000000000000003222222113000000000000000","00000000000001111112222222230000000000000000000002222221110000000000000000","00000000000001111111222222220000000000000000000032222222110000000000000000","00000000000001111111222222221000000000000000000022222222160000000000000000","00005555500001111161322222222300000000000000000322222221130000000000000000","00057557750000000000032222222100000000000000000222222221100000000000000000","00877755778000000000001222222230000000000000003222222211100000000000000000","08777758575880000000000222222220000000000000002222222333300000000000000000","08777754358880000000000322222223000000000000032222222555300000000000000000","07775555558880000000000012222222000003660000022222221111600000000000000000","87775555758880003888888832222222306666666660322222221113833000000000000000","87775775578888888888888888312222266669666666122122138888888888300000000000","57775756957888833333333a88b83322266996666666122213888883333338888800000000","5575573cc9588800000000033a388783216655555366121a78883333300000338888000000","55555739cc3588050000000003aa7787815555555556377875333111300000000388800000","85558739cc65880500000000000a7877888558888558887785331111300000000000340000","855557599c3588550000000000005a78888888887888888755000000000000000000000000","05577771cc55885500000000000035a3888885885888883550000000000000000000000000","057777776378885500000000000063aa888587b7558883a546000000000000000000000000","0577775755887555000000000006663388888b778888833466000000000000000000000000","0075755883857550000000000066963888bbbb788b88883466600000000000000000000000","0055555aaad5575000000000046993888838b8bb8b33888366660000000000000000000000","0005555a33a55540000000000699388833e3888888e5448836664000000000000000000000","00007533333554000000000003388833338888888888433848366000000000000000000000","0000550044404000000000088883343aa338bbbbb883333443888800000000000000000000","000000004ee00000000008833699943aa344433344f33a3466664388000000000000000000","000000004ee00000000003006699953aaa344eee4433a33566666638300000000000000000","000000004ee40000000000036699955aaaa3eeeee333a35546666660000000000000000000","000000004fe40000000000069699653a333aeeeee333333346666640000000000000000000","000000004fe3000000000006969963aa3333eeeee333333346666660000000000000000000","000000000fe3000000000006966963553333eeeee333355446666664000000000000000000","0000000005ee000000000046996663553333eeeee333355444669664000000000000000000","0000000004ee000000000066996666555333eeeee343354446669666000000000000000000","0000000004ee00000000006699666635533eeeeee333555446669666400000000000000000","0000000004ee30000000006669666665553eeeeee333553446666666400000000000000000","0000000004fe30000000046669666663553eeeeea335554466666666600000000000000000","0000000004fe30000000046669666666555eeeeea355554466666669640000000000000000","0000000000fee00000000666666666663555eeee3555544666666696640000000000000000","00000000005ee0000000066966666666655eeeee5555466666666696640000000000000000","00000000004ee0000000066966666666665eeeee3455646666666996640000000000000000","00000000004ee4000000066996666666663eeee53553646666666996644000000000000000","00000000004ee3000000066996666669663eeee55563466666666996664000000000000000","00000000004ee3000000066996666646963eeee55663666666666966664000000000000000","00000000000eee000000466696666646963eeee56663664466666666666640000000000000","00000000000eee000000666666666646696eeee66633664466666666666666400000000000","000000000005ee000006666666666466696eee966636664666666666663555540000033000","000000000005ee000046669666666466699eee966636664466666666657734555004334000","000000000004ee3006669966666664666992ee999636644646666666375535555533a30000","000000000004ee3063a36666666664666692e96966366466436666665357734433aa300000","000000000004eee0377775366666466666922969636664664366666356574443aaa3300000","000000000000fe5553645574666646666696366663666466443666635575443aaaaa300000","000000000000fef7557355556664666666666636636664664406666653744432a333330000","0000000000005ee44487754546446666666637aaa6666466643466665353448333a13a3330","0000000000005ee3844477453446666666667a22a366646666346666555543aa38a3433a33","0000000000004ee8b3444755444666666663accc2766666666436666655544aa8833884330","0000000000038338833445344446666666635ccc25666666666366666357443aa883330000","000000000008bb83338445554466666666665a227366666666666666634754433884440000","00000000000388831334455444666666666665773666666666666666665554444444440000","0000000000038b831334475446666666666666666666666666666666665454444444440000","00000000000088883144554446666666666666666666666666666666665455444444440000","0000000000008bb84444554446666666696666666666666666666666663555444444440000","000000000000435e4444554466666666666666666666666666664666663555444444440000","00000000000044ee4444544469996666669666666666666666666666666535444444440000","00000000000044eee443544466999666666966666666669966666666666545444444440000","00000000000444eee445544466666966666699666666669966666666666555344444440000","00000000000444eee445444466666669666666666666699666996666666555544444440000","000000000044444ee445540066666666966666666666996669966646666533544444440000","000000000044444ee435440466966666699666666699966696666636666553544444440000","000000000044444ee454300466696666666999999996666666666634666555544444440000","000000000444444ee535000436666966666666999666666666666330666355544444440000","000000000444444eee43000577536696666666666666666666377550666335544444440000","000000000444444eee40004455775666666666666666666665775544366333544444440000","0000000044444444ee00044553557536666666996666666457754554446655544444400000","0000000044444444ee30455363545775366666666666645775454645536655544444400000","0000000044444445ee30577733536357755553333355577536353357550654544444400000","0000000004444444eee0545775556635777777777777775466575775450054544444400000","0000000000004453eee4544457754355535736666377455534577544433004544444000000","0000000000000553eee4334443577534664553443554464457755433333443544400000000","00000000000000385ee3344444457755546455535544435575544433333445844000000000","0000000000000048333a444333443557777755777777777553433333333338440000000000","00000000000000033aa3383300000003555577777755554000000333333334400000000000","00000000000000000330000000000000000044444400000000000000000000000000000000"]},"11":{"w":108,"h":75,"pal":["#000000","#653900","#000000","#ffda9a","#e7d5c4","#ffffff","#525252","#f7b400","#084a08","#a8a8a8","#bc1900","#ff6d47","#b15400"],"rows":["000000000000000000000000000000000000000000000000000011112200000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000002113311122000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000021311133111200000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000213133331111120000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000131333333313112000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000002113333433331311000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000001133333133113111200000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000021113331331331311200000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000011131313311331131100000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000112113113113333133120000000000000000000000000000000000000000000","000000000000000000000000000000000000000000002122133133133331131110000000000000000000000000000000000000000000","000000000000000000000000000000000000000000002252131131333111132112000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000022131121331112131222000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000232131412131215131200000221110000000000000000000000000000000000","000000000000000000000000000000000000000000002322112111311133116200002113331100000000000000000000000000000000","000000000000000000000000000000000000000000002762212133313333112222611822133380000000000000000000000000000000","000000000000000000000000000000000000000000002362222133113333121949696255523132000000000000000000000000000000","000000000000000000000000000000000000000000021322111133333131114549666211152211200000000000000000000000000000","000000000000000000000000000000000000000000266312aa121111131214545533361aa111aaaaaaaaa00000000000000000000000","000000000000000000000000000000000000000022299112aa122113311a95955333336aaaa111aaaabbaaaaa0000000000000000000","000000000000000000000000000000000000000232245622131262111211494533966622aaaa111111aaabbbaaaa0000000000000000","00000000000000000000000000000aaaaaaa112532995921131126222132965336453331aaaaa11aaa111aaabbbaaa00000000000000","000000000000000000000000000aabbaaaa11124325961132177382121311233644377311abbaa11aaaaa111aaabbaaaa00000000000","0000000000000000000000000aabba1111111261329221732477777331173262937311111aabbaaa11aaaaa11111aabbaaa000000000","000000000000000000000000aaba1221111122132226221123773961131132264214533361aabbaaa11aaaa1122221aaabaa00000000","00000000000000000000000aab120000211226336222221a11337337336222222923331222aaabbaaaa1aa11200000221aabaa000000","00000000000000000000000ab20000000226665669621aaa121117731112211229629453311aaabbaaaaaa1200000000221aab100000","0000000000000000000000aa20000000002496992221aaba1231773333333621266235373321aaabbaaaaa100000000000021aa10000","000000000000000000000ab20000002220292622211aaba111137737333626222662731162211aaabbaaaa20000000000000021aa000","000000000000000000000a2000002655422626221aaaba11126613336669962696621433961a11aaabbaaa200000000000000002a100","00000000000000000000a100000254aa96226221aaabba11122946669226626226212377311aa11aaaabb20000000000000000002110","0000000000000000000012000024abbac319421aaabba11111269444296222296221323122aaaa1aaaa2200000000000000000000021","00000000000000000000200000224aa131a192aaabba111122622226262296262264612222aaaa112220000000000000000000000000","00000000000000000000000000001ac31a142aaabba11112223217122292662222693326621a12200000000000000000000000000000","0000000000000000000000000001ab322291aaabbaa1112222223732226222266666332262a120000000000000000000000000000000","000000000000000000000000021ab120022aaabbba11122262221312622222694966132221a200000000000000000000000000000000","00000000000000000000000021ab22000002abbbaa1122261166222222266216496173262aa200000000000000000000000000000000","0000000000000000000000029a1200000002abbaa11226233196916969116213311332662aa200000000000000000000000000000000","000000000000000000000224a120000000002aaa11262264119941199913922137312662ab2000000000000000000000000000000000","000000000000000000002941220000000000022112222295159443346416462222226662220000000000000000000000000000000000","000000000000000000025462000000000000000222926255556451146411592696262220000000000000000000000000000000000000","000000000000000000254620000000000000000022622953546551152455542649622662000000000000000000000000000000000000","000000000000000026592000000000000000000269222433492555552955552662222222000000000000000000000000000000000000","000000000000000295920000000000000200002926296374462554556655452249496622200000000000000000000000000000000000","000000000000002556200000000000002920025592213373926543452654366454949966220000000000000000000000000000000000","000000000000265422000000000000002492645559217779426433346653324555944962120000000000000000000000000000000000","000000000002959200000000000000002545245694131777922333399233265555494666120000000000000000000000000000000000","000000000025562000000000000000002595524626133313622317346233645545599666200000000000000000000000000000000000","000000000254220000000000000000002469962996237319262777336262955544462666220000000000000000000000000000000000","000000026562000000000000000000002666662619123736221313336266266696666662112000000000000000000000000000000000","000000254220000000000000000000000246966131322332021113696223126699666662132000000000000000000000000000000000","000002592000000000000000000000000024661773732220023777111223332669662621732000000000000000000000000000000000","000265620000000000000000000000000002943131362000002333333202222266222217360000000000000000000000000000000000","002542200000000000000000000000000002131329696000000222222200002911133373620000000000000000000000000000000000","025620000000000000000000000000000023333641211200000000000000002133773736662000000000000000000000000000000000","242200000000000000000000000000000022266433211200000000000000000226226966132000000000000000000000000000000000","220000000000000000000000000000000000261336622000000000000000000002693431362000000000000000000000000000000000","000000000000000000000000000000000000023369642000000000000000000000237733622000000000000000000000000000000000","000000000000000000000000000000000000022136211200000000000000000000061831132000000000000000000000000000000000","000000000000000000000000000000000000002333211200000000000000000000023777366120000000000000000000000000000000","000000000000000000000000000000000000021111262000000000000000000000006996661320000000000000000000000000000000","000000000000000000000000000000000000023333242000000000000000000000002649617320000000000000000000000000000000","000000000000000000000000000000000000026692959200000000000000000000021111773620000000000000000000000000000000","000000000000000000000000000000000000024142154200000000000000000000023337336620000000000000000000000000000000","000000000000000000000000000000000002261362146920000000000000000000002494546620000000000000000000000000000000","000000000000000000000000000000000024549221162620000000000000000000000294546692000000000000000000000000000000","000000000000000000000000000000000025554962294920000000000000000000000026464669200000000000000000000000000000","000000000000000000000000000000000029966620022200000000000000000000000002955462620000000000000000000000000000","000000000000000000000000000000000022222200000000000000000000000000000002359266662000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000002362645492000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000002926945546200000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000266945496200000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000026696669200000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000002669962000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000000000000000000022220000000000000000000000000000"]}};
const midArt=muPlan.map((p,i)=>{const art=defs[i].foes[0].art;return {...p,name:p.boss+'のかげ',key:'mu-midboss-'+p.series,art:p.series===1?knightMidArt:p.series===2?atlasMidArt:p.series===4?leoMidArt:historicalMidArts[p.series]??{...art,pal:art.pal.map((c,j)=>j===0?c:['#000000','#301858','#603088','#a068c0','#e8c0f8'][Math.min(4,Math.ceil(j*4/Math.max(1,art.pal.length-1)))])},attacks:midAttacks[i]};});
allArt.push(...midArt);
// The four knights share the existing DQ1 knight family sprite. The demon
// uses the existing demon silhouette, not a new unrelated asset.
// FC II original demon silhouette (monster ID 77); memory guardian uses
// its own green palette, not a mismatched ordinary enemy.
const forgetDemonArt={"w":64,"h":70,"pal":["#000000","#c55bff","#e7d5c4","#d70a68","#9f00d7","#ffffff","#ffe000","#00ab00"],"rows":["0000000001000111000000000000000000000000000000000000000000000000","0000000001101111100000000000000000000000000000000000000000000000","0000000001110001110000000000000000000000000000000000000000000000","0000000011111000111000000000000000000000000000000000000000000000","0000000011100000011100000000000000000000000000000000000000000000","0000000010000000011100000000000000000000000000000000000000000000","0000000000000000001010000000000000000000000000000000000000000000","0000000000000000001110000000000000000000000000000000000000000000","0000000000000000201111000000000000000000000000020000000000000000","0000000000000002200111000000000000000000000000022000000000000000","0000000000000222200101100000000000000000000000022220000000000000","0000000000022002000111100000000000000000000000002002200000000000","0000000000220302000411100000000000000000000000002030220000000000","0000000002203022200441110000000000000000000000022203022000000000","0000000022030200204411110000000000000000000000020020302200000000","0000000020302030204410115000000000000050000000020302030200000000","0000000203020302220411105000000000000050000000222030203020000000","0000002203020302020441105000000303000050000000202030203022000000","0000002030203020022041105000003033000050000002200203020302000000","0000022030203020302204102500330330300520000022030203020302200000","0000020302033020302220102503033333000520000222030203302030200000","0000020302030203330222010250303330305200002220333020302030200000","0000203302030203333020000255333333055200002203333020302033020000","0000203022030203330001111023033333302011110000333020302203020000","0000203020330203001111110000303303010001111110003020330203020000","0002033020330200110110001111103030111110001101110020330203302000","0002033020333011111101155511013001011555110111111100330203302000","0002030220330111111110555510110111101555501111001110330220302000","0020330203301101101111055110001110001155011110110111033020330200","0020330203011111010111100110660106601100110111101101103020330200","0020330200100111111111140111066066011104101011111010103020330200","0020302030011011111110140111100100111104111110111111110302030200","0203302001101111111111144010110001101044111101101111110302033020","0203302001111111111010004400100000100440000101111110111002033020","0203302001111110111102220001100000110002222000100011111002033020","0203302011011011011022222201000000010222222207077701101002033020","0203020010101111010222222011000000011022222070777770111100203020","0203020011111111100222222011033333011022222007077770011100203020","2033020111111111102222222010303330301022222077707770701100203302","2033020111011110102222222011003030011022220707777770770100203302","2033020110101111002222222201110001110222220770777707770100203302","2033020111111011102222222201111011110222220777777077770100203302","2033020011111111000222222220011111002222222077700777701000203302","2030000111111100770222222220450505402222222000077777701000000302","2030000011110077770002222220405050402222220440777777010000000302","2000000011007777707040022202011111020222004444007700000000000002","0200000000777777777040200022200000222000201144440040000000000020","0200000077777777777704022222222222222222011111444400000000000020","0000000007707777777700200002222222222000201111144010000000000000","0000000000077777707044022220000000000222011101144011110000000000","0000000000777777770440200222222222222220201010140111111100000000","0000000000077707704444022000222222220002011111111101111100000000","0000000000077770011114402222000000002222011111111111101110000000","0000000000100001111011420022222222222200111011101111010110000000","0000000001111111110101102200222222220022110101111411111110000000","0000000001110111111111110222000000002220111111444011111110000000","0000000011101011411111144022222222222244444444400411101100000000","0000000011111114044444444400222222220444444400044441111000000000","0000000010111114400444000444000000044000000077000000000770000000","0000000011111011444000000000000000000000000777777777777770000000","0000000001111111444407000000000000000000000077777777777700000000","0000000070111111140077000000000000000000000077777777777700000000","0000000077700000007777000000000000000000000007777777777070000000","0000000007777777777770000000000000000000000777777777777777000000","0000000000777777777707200000000000000000002777777777777777200000","0000000077777777777777220000000000000000002277777777777772200000","0000000777777777777772200000000000000000000222222222222222000000","0000007777777777772222000000000000000000000000000000000000000000","0000002777777722222000000000000000000000000000000000000000000000","0000000222222220000000000000000000000000000000000000000000000000"]};
const memorySpecs=[
 ['mu','やぼうのきし',14000,860,620,480,{defenseDown:0,fire:1,ice:0},['#493300','#a87800','#f8d878'],[{type:'spell',id:'baikiruto'},{type:'critical'},null]],
 ['atlantis','おごりのきし',12500,780,500,610,{fire:0,ice:0,lightning:0},['#00286d','#3cbcfc','#fcfcfc'],[{type:'spell',id:'mahocanta'},{type:'fusion',spells:['mahyadedos','meragaia']},{type:'fusion',spells:['begiragon','ionazun']},{type:'spell',id:'ionazun'}]],
 ['samanao','かいこんのきし',15500,900,670,530,{lightning:0,dark:3},['#390058','#9470ac','#bcbcbc'],[{type:'spell',id:'medapani'},{type:'status-attack',status:'sleep'},null]],
 ['dharma','ぼうきゃくのあくま',12000,740,380,400,{fire:0,defenseDown:0},['#084a08','#00a800','#bcbcbc'],[null,{type:'sweep'},{type:'critical'}]],
 ['relay','ぜつぼうのきし',19000,1020,700,660,{fire:0,ice:3,dark:3},['#400000','#d82800','#fc9838'],[{type:'breath',name:'しゃくねつ',power:[480,650]},{type:'breath',name:'かがやくいき',power:[650,850]},{type:'dispel'},null]],
 ['watch','はじまりのかげ',14500,880,600,580,{dark:3,lightning:0,fire:1,ice:1},['#28233d','#544b73','#9890b7'],[{type:'time-stop'},{type:'dispel'},{type:'spell',id:'rariho'},{type:'critical'},null]]
];
const memoryArt=memorySpecs.map(([id,name,hp,attack,defense,agility,grades,colors,attacks])=>{
 const orig=id==='dharma'?forgetDemonArt:knightMidArt;
 const shade=id==='dharma'?orig.pal.map(c=>{if(c==='#000000')return c;const v=parseInt(c.slice(1),16),r=v>>16&255,g=v>>8&255,b=v&255,l=.299*r+.587*g+.114*b;return l>220?'#fcfcfc':l>160?colors[2]:l>80?colors[1]:colors[0];}):orig.pal.map(c=>({'#00286d':colors[0],'#525252':colors[0],'#8179ff':colors[1],'#d70a68':colors[2],'#e7d5c4':'#e7d5c4','#ffffff':'#fcfcfc'})[c]||c);
 return {key:'memory-guardian-'+id,id,name,hp,attack,defense,agility,grades,attacks,art:{...orig,pal:shade}};
});
const memoryFind=id=>memoryArt.find(x=>x.key===id);
allArt.push(...memoryArt);
// FC III native battle palette (sampled from original arena/endgame snapshots).
// Recolor only the extended enemy art, preserving every transparent index and pixel position.
const fc3EnemyRecolor=Object.freeze({"#000018":"#000000","#0058f8":"#6b47ff","#006840":"#084a08","#00a0e4":"#3cabff","#00a800":"#00ab00","#00a8b8":"#18e2e5","#0850a4":"#00286d","#104860":"#00286d","#202020":"#000000","#212908":"#000000","#28233d":"#00286d","#301858":"#690074","#306888":"#0072a4","#309890":"#2eb878","#390058":"#690074","#395218":"#084a08","#397ec0":"#0072a4","#3a8d29":"#00882c","#3cbcfc":"#3cabff","#3d00b1":"#0000b4","#3d6aa4":"#0072a4","#400000":"#401800","#40b0a8":"#18e2e5","#493300":"#401800","#522900":"#401800","#522910":"#401800","#524210":"#5b6a00","#544b73":"#525252","#545454":"#525252","#582868":"#690074","#587818":"#5b6a00","#5b1e06":"#5f0000","#603088":"#9f00d7","#636363":"#525252","#653900":"#401800","#6b6b6b":"#525252","#6b8c29":"#5b6a00","#6c0700":"#5f0000","#703080":"#9f00d7","#7b1029":"#5f0000","#7b6329":"#b15400","#7c7c7c":"#525252","#803890":"#c55bff","#881400":"#5f0000","#8bcf38":"#75e300","#944210":"#b15400","#9470ac":"#ffc3ff","#9890b7":"#8179ff","#a068c0":"#c55bff","#a5bd52":"#75e300","#a87800":"#b15400","#a8a8a8":"#e7d5c4","#ac7c00":"#b15400","#ae6600":"#b15400","#b00000":"#bc1900","#b53120":"#bc1900","#b8d8ff":"#bef2ff","#b8f818":"#75e300","#bcbcbc":"#e7d5c4","#c84c0c":"#b15400","#c8b000":"#f7b400","#d6d6d6":"#e7d5c4","#d800cc":"#f248ff","#d82800":"#bc1900","#d84048":"#ff6d47","#d87010":"#b15400","#d8d8d8":"#e7d5c4","#d8f878":"#b8f8b8","#de6b84":"#d70a68","#de8c29":"#f7b400","#e45c10":"#ff6d47","#e8c0f8":"#ffc3ff","#f7b500":"#f7b400","#f87858":"#ff6d47","#f878f8":"#f248ff","#f8b800":"#f7b400","#f8d878":"#f8ed88","#fc9838":"#ff6d47","#fcfcfc":"#ffffff","#ff9966":"#ff6d47","#ff9b3b":"#f7b400"});
for(const a of new Set(allArt.map(m=>m.art))){a.pal=a.pal.map(c=>fc3EnemyRecolor[c]??c);}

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
globalThis.DQ3RiftRealms=Object.freeze({muTimeReady,bracelet,sueGate,sueLanding,arrivalSueGate,muRegister,muBraceletEquipped,muDestinations,muEraRoom,muTravelList,atlantisRaised,atlantisRaise,atlantisRura,atlantisSky,atlantisSkyStart,atlantisSkyExit,atlantisWitness,atlantisRamiaPark,islandCells,onAtlantis,atlantisLand,drawAtlantisSky,paintAtlantisRise,paintAtlantisFall,riseFrames,yamatoResearch,yamatoCave1,yamatoCave2,yamatoTown,yamatoBoss,yamatoPortalAt,yamatoWon,yamatoHearts,yamatoDew,yamatoWarrior,yamatoDewUsed,yamatoWarriorRejoined,installYamatoSprite,yamatoStonePixels,paintYamatoStone,relayRooms,relayFloor,relayBoundary,watchRooms,watchFloor,watchBoundary,watchGuards,watchDream,watchStone,watchBoss,muPlan,muState,muBit,muVisible,muCanFight,muVictory,muWitness,muReport,muHint,muFind,muSites,muSite,localVoices,localVoice,localArtifacts,localInspect,arrival,arrivalSpeaker,arrivalStart,ramiaPark,landSites,plain,defs,first,second,continent,city,castleFloor,capital,capitalKing,rewardDefs,pendingRewards,claimReward,timeChests,chestState,markChest,shrine,last,finalFight,ball,exitAt,upperStair,landStart,landShrine,shrineStart,keeper,wall,timeKey,timeGates,timeDoorMask,gateAt,gateOpen,openTimeDoor,lockedTimeDoor,drawTimeDoor,paintTimeDoor,finalGate,finalStart,finalActor,all,ready,restore,won,isRoom,get,findFight,install,transition,blockedGate,edits,facingWall,drawLand,names,portrait,fieldSprite,memoryFind,memoryArt,spawn,roll,rules,finish,supportsSpells:true,supportsItems:true,create:q=>globalThis.DQ3_NORMAL_BATTLE.create({...q,allowSpectacle:false})});
})();
