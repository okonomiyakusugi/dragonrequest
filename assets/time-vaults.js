/* Ancient heirloom vaults in the present world. Additions are independent
 * of native story rooms; a vault never shares the FC chest's claim flag.
 * Door graphics are shared with the time-realm doors. */
(()=>{'use strict';
const isis=Object.freeze({id:'isis',approach:'r84',gate:[23,7],stair:[23,5],room:'timeVaultIsis',entry:[2,5],chest:[3,2],
  name:'イシスのしろ　ちかふかく',reward:'ほしのかけら',secondary:'おうごんのティアラ',secondaryAt:[1,2]});
// One independent vault per historic town/castle. The extra rooms are
// attached to existing walls; no native chest, stair, resident or floor is moved.
// The first chest retains its star fragment for forge recipes. The second
// carries a region-specific heirloom, with an independent save claim.
const placements=[
 ['portoga',111,9,5,'ポルトガ','すばやさのたね'],
 ['baharata',125,6,7,'バハラタ','ごうけつのしょ'],
 ['lancel',126,7,4,'ランシール','いのちのゆびわ'],
 ['jipang',138,6,7,'ジパング','ほのおのゆびわ'],
 ['pirates',139,6,4,'かいぞくのいえ','ほしのかけら'],
 ['romariaCastle',75,6,5,'ロマリアのしろ','めがみのたて'],
 ['rimuldar',129,10,3,'リムルダール','ルーンスタッフ',true],
 ['myra',142,8,7,'マイラ','いのちのしょ',true],
 ['aliahanTown',66,7,6,'アリアハン','ほしのかけら'],
 ['aliahanCastle',69,11,8,'アリアハンのしろ','ほしのかけら'],
 ['reeve',110,7,4,'レーベ','ほしのかけら'],
 ['romariaTown',72,15,5,'ロマリア','ほしのかけら'],
 ['kazave',131,9,8,'カザーブ','ほしのかけら'],
 ['noaniel',119,7,4,'ノアニール','ほしのかけら'],
 ['assaram',122,11,5,'アッサラーム','はやてのリング'],
 ['isisTown',81,6,9,'イシス','かしこさのたね'],
 ['elves',132,27,7,'エルフのかくれざと','めがみのゆびわ'],
 ['portogaCastle',113,23,23,'ポルトガのしろ','みかがみのたて'],
 ['dharma',92,13,6,'ダーマ','ほしのかけら'],
 ['muor',137,8,10,'ムオル','ほしのかけら'],
 ['edinbear',79,33,7,'エジンベア','ほしのかけら'],
 ['samanaoTown',93,7,4,'サマンオサ','ほしのかけら'],
 ['samanaoCastle',98,28,4,'サマンオサのしろ','ほしのかけら'],
 ['merchantTown',117,8,8,'しょうにんのまち','ほしのかけら'],
 ['luzami',130,6,8,'ルザミ','ほしのかけら'],
 ['dragonQueen',35,28,29,'りゅうのじょおうのしろ','ほしのかけら'],
 ['radatomeTown',103,6,4,'ラダトーム','ほしのかけら',true],
 ['radatomeCastle',108,10,11,'ラダトームのしろ','ほしのかけら',true],
 ['mercado',127,12,9,'メルキド','ほしのかけら',true],
 ['domdora',18,7,31,'ドムドーラ','ほしのかけら',true],
];
const regionHeirlooms=Object.freeze({
 pirates:'いのりのゆびわ',aliahanTown:'いのちのきのみ',aliahanCastle:'ごうけつのうでわ',reeve:'ラックのたね',romariaTown:'しあわせのくつ',kazave:'ちからのたね',noaniel:'めざましリング',dharma:'さとりのしょ',muor:'スタミナのたね',edinbear:'ルビーのうでわ',samanaoTown:'まよけのすず',samanaoCastle:'ドラゴンシールド',merchantTown:'すばやさのたね',luzami:'かしこさのたね',dragonQueen:'ひかりのドレス',radatomeTown:'いのちのきのみ',radatomeCastle:'けんじゃのいし',mercado:'ごうけつのうでわ',domdora:'ドラゴンメイル'
});
// A handful of historic vaults reuse compact native FC III room geometry
// recovered from the user's ROM. Each record identifies its original room
// and a one-tile-bordered crop. Keep the connected indoor region containing
// the stair, replacing only the existing atlas chips, rewards and stair art.
// The remaining 25 vaults retain their earlier short rooms.
const specialVaults=Object.freeze({
  portogaCastle:{source:'r104',crop:[0,0,11,12],chest:[9,11],secondary:[2,3]}, // ラダトームのへや: outer ring
  lancel:{source:'r143',crop:[0,0,8,8],chest:[7,3],secondary:[3,1]}, // ほこらのへや
  jipang:{source:'r67',crop:[0,0,11,11],chest:[7,10],secondary:[7,1]}, // アリアハンの地下: two branches
  pirates:{source:'r69',crop:[0,5,11,13],chest:[10,1],secondary:[4,7]}, // アリアハン城地下 connected lower section
  elves:{source:'r237',crop:[1,1,10,10],chest:[8,1],secondary:[1,8]}, // ナジミの塔の宿屋 section
  dragonQueen:{source:'r131',crop:[0,0,9,9],chest:[8,1],secondary:[8,8]}, // カザーブのへや
});
const specialPoint=(id,ch,fallback)=>specialVaults[id]?.[ch==='P'?'chest':'secondary']??fallback;
const defs=Object.freeze([isis,...placements.map(([id,r,x,y,name,reward,lower])=>Object.freeze({id,approach:'r'+r,gate:[x,y],passage:'timePassage_'+id,room:'timeVault_'+id,entry:[2,5],chest:specialPoint(id,'P',[3,2]),name:name+'　ときのたからべや',reward:'ほしのかけら',secondary:regionHeirlooms[id]||reward,secondaryAt:specialPoint(id,'S',id==='edinbear'?[1,3]:[1,2]),lower:!!lower}))]);
const gateFloor=new Map();
const rad=defs.find(d=>d.id==='radatomeCastle');
const keySeen=q=>ready(q)&&q?.riftTimeKeyGranted===true;
const hiddenRad=q=>!opened(q,rad)&&q?.radatomeArchiveFound!==true;
const visibleGate=(q,d)=>keySeen(q)&&(d!==rad||!hiddenRad(q));
// Public chronicles: separate records from above and below; never identify the researcher.
const upperBooks=[
 [['「ムーと　アトランチス」','ムーのおうは　いくさを　やめたいと','つたえたが　そらのしまは　こばんだ。'],['そらのしまの　おうは','ちじょうを　したがえようとした。']],
 [['「ヤマトの　わざ」','あかい　たびのとびらは','ひとを　とおくへ　はこぶ。'],['こころと　からだを　わける','おそろしい　ちからも　あった。']],
 [['「ギアガの　おおあな」','ヤマトの　たみは　たびのとびらで','ネクロゴンドの　やかたへ　のがれた。'],['のちに　まおうのしろが　たった','あたりは　とびらの　けんきゅうじょ','だったと　いう。'],['そのちに　そらのアトランチスから','まほうの　ひかりが　おちた。'],['だいちは　さけ','おおきな　あなが　のこった。']],
 [['「ヤマトの　さいごの　ひ」','あかい　とびらへ　のがれようとした','おおくの　いのちが　うしなわれた。'],['けれど　あるものたちは','とびらの　むこうへと　きえた。']],
 [['「とざされた　とびら」','ヤマトの　じゅつしゃは','あかい　とびらを　とざした。'],['かれの　いちぞくは　そののち','うみを　こえて　さっていった。']],
 [['「そらのしまの　おわり」','そらに　うかびし　しまを','くろき　やみが　おおいつくした。'],['やがて　しまは　うみのそこへ','しずみ　すがたを　けしたという。']],
 [['「うしなわれた　わざ」','そらのしまへ　わたる　すべも','しまの　すいぼつとともに　きえた。']],
 [['「ふたつの　せかい」','あかい　とびらの　むこうに','べつの　ちがあると　しるされている。']],
 [['「おうけの　きろく」','さきの　じだいの　あやまちを','くりかえしては　ならぬ。'],['この　しょを　のちの　よに','のこすものと　する。']]
];
const lowerBooks=[
 [['「いじゅうの　きろく」','うえの　せかいから　きた　ものが','このちに　すみはじめた。'],['そのなかには　ひがしの　しまの','きものを　まとった　ものが　いた。']],
 [['「ある　ひなんみんの　はなし」','われらは　あのひ　そらからの','まほうに　おそわれた。'],['ひとりの　けんきゅうしゃを','みなが　とびらの　おくへ','おしこんだという。']],
 [['「けんきゅうしゃの　ゆくえ」','かれは　すくえなかった　いのちを','おもい　かなしみに　しずんだ。'],['やがて　ひとびとの　まえから','すがたを　けしたという。']],
 [['「はへんの　にっき」','……ひかりの　とどかぬ　ちのそこで','なにものかの　こえを　きいた。'],['わすれるものか。あのひの','かなしみも　にくしみも……。']],
 [['「きたの　どうくつ」','いじゅうの　のち　ながい　ときをへて','だいちが　とつぜん　さけた。'],['さけめは　うえの　おおあなには','つづいていないようだ。']],
 [['「ふかき　きず」','さけめが　できた　ひ','ふしぎな　まほうを　みたものがいる。'],['その　まほうの　ゆくさきを','しるものは　いない。']],
 [['「あさの　こない　ひ」','いつしか　ひかりは　よわまり','あさが　こなくなった。'],['ひとびとは　やみを　おそれ','おうのもとに　あつまった。']],
 [['「まおうの　つめあと」','ひとびとは　あの　ふかき　きずを','まおうのつめあとと　よんだ。'],['それより　まえの　なまえは','もはや　わからない。']],
 [['「ラダトームの　つたえ」','このちには　いくつもの　くにの','たみが　ともに　くらしている。'],['われらは　その　きおくを','のちの　よへ　つたえよう。']]
];
const pharaoBooks=[
 [['「とびらの　しるし」','あかい　とびらは　ものをはこぶ','だけでは　ないという。'],['ひとの　こころと　からだを','わける　わざにも　なりうる。']],
 [['「まつりの　おきて」','とびらを　ひらく　すべを','しるものは　ごくわずか。'],['とざす　すべも　また','たいせつに　まもるべし。']]
];
const shelves=[{room:'timeVault_edinbear',x:1,y:2,book:[
 [['「おうけの　つたえ」','われらの　そせんは','かつて　そらに　すんでいた。'],
 ['しまを　うしなった　ものたちは','このちへ　ながれついたという。'],
 ['あるものは　ちじょうの　たみと','てを　とりあった。　あるものは','みずからを　とくべつと　おもった。'],['このしろの　にしの　しまに','ふるき　とびらを　かくしたと','つたえられている。'],
 ['にしの　うみを　わたった　ものが','ふるい　つぼを　もちかえった。'],
 ['みずを　しりぞけ','しずんだ　ほこらへの　みちを','ひらく　つぼだと　いう。']]
].flat()}];
for(const [d,books] of [[isis,upperBooks],[rad,lowerBooks]])for(let i=0;i<books.length;i++){
 const x=5+(i%3)*3,y=2+Math.floor(i/3)*3;
 for(const dx of [0,1])shelves.push({room:d.room,x:x+dx,y,book:books[i]});
}
for(const [i,book] of pharaoBooks.entries())for(const x of [3+i*7,4+i*7])shelves.push({room:'muSite-pharao',x,y:6,book});
const shelfAt=(r,x,y)=>shelves.find(b=>b.room===r&&b.x===x&&b.y===y);

const ready=q=>globalThis.DQ3RiftRealms?.ready(q)===true;
const same=(p,x,y)=>p[0]===x&&p[1]===y;
const validSet=xs=>Array.isArray(xs)?[...new Set(xs.filter(x=>defs.some(d=>d.id===x)))]:[];
// Each incident is a separate traversable memory, not a visit to altered history.
// The party carries testimony and helps the remaining hearts; progression never
// modifies the history flags, awards experience, or grants duplicate items.
const memories=Object.freeze([
 {id:'mu',source:'timeVault_aliahanCastle',name:'ムーのきおく',title:'ムーの　さいごのひ',actors:[
  {at:[4,10],sprite:'r51actor8',pages:[['＊「さいしょうの　へいが','　おうの　めいれいも　きかず','　いくさを　つづけている！」'],['　おうさまに　たみの　こえを','　とどけてくれ！」']]},
  {at:[12,6],sprite:'r51actor5',pages:[['＊「わしは　へいわを　のぞんだ。','　だが　たみを　まもれなんだ。」'],['　さいしょうに　つたえてくれ。','　もう　たたかわずとも　よいと。」']]},
  {at:[8,3],sprite:'r9actor4',pages:[['＊「われらの　くにを　まもると','　おもって　いたのだ……。」'],['　だが　なぜ　たみは　おびえ','　なぜ　おうは　かなしむのだ。」'],['　もう　この　いくさを','　つぎの　よへ　ついでは　ならぬ。」'],['さいしょうは　おうの　まえで','ぶきを　おいた。','だが　いくさは　とまらなかった。']]}
 ]},
 {id:'atlantis',source:'surface',name:'そらのしまのきおく',title:'アトランチスの　おわり',actors:[
  {at:[9,18],sprite:'kingActor6',pages:[
   ['＊「そらが　くらい……！','　こどもたちを　にがさなくては。'],
   ['　おうきゅうの　おくにいる','　けんきゅうしゃに','　たみの　にげみちを　きいて！」']]},
  {at:[19,9],sprite:'r9actor4',pages:[
   ['＊「あかい　とびらの　むこうから','　おそろしい　ちからが','　ながれこんできたのじゃ。'],
   ['　だれが　とびらを　ひらいたのか','　わしにも　わからぬ。'],
   ['　まだ　ひとつの　とびらだけは','　つかえる。　たみを','　ちじょうへ　にがすのじゃ。'],
   ['　だが　おうのまへの　みちに','　おそろしい　きしが　おる。','　おうに　つたえてくれ！」']]},
  {at:[14,7],sprite:'kingActor4',pages:[
   ['＊「わが　ちからが　あれば','　ちじょうを　したがえられると','　そう　おもっていた……。'],
   ['　たみを　まもると　いいながら','　たくさんの　くにを','　くるしめてしまった。'],
   ['　いまさら　ゆるしを　こうても','　うしなわれた　いのちは','　もどりは　せぬ。'],
   ['　いきのびる　ものたちよ。','　わたしの　あやまちを','　くりかえすで　ないぞ。'],
   ['　とびらが　とじるまえに','　たみを　ちじょうへ！']]},
 ]},
 {id:'samanao',source:'timeVault_samanaoCastle',name:'おうのきおく',title:'サマンオサの　きおく',actors:[
  {at:[4,10],sprite:'r51actor8',pages:[['＊「いくさで　いえも　かぞくも','　うしなった。　もう　だれも','　おなじ　おもいを　するな。」']]},
  {at:[12,6],sprite:'r9actor4',pages:[['＊「ムーを　おそれて　くには','　ぶきを　あつめた。'],['　だが　ぶきよりも　たいせつな','　ものを　うしなったのじゃ。」']]},
  {at:[8,3],sprite:'kingActor4',pages:[['＊「わしは　たみを　まもるためと','　いくさを　えらんだ。'],['　だが　たみの　こえを','　きかなかったのは　わしじゃ。'],['　この　かなしみを　つたえてくれ。','　にくしみでなく　へいわを','　つぎの　よへ　たくすのじゃ。」']]}
 ]},
 {id:'dharma',source:'timeVault_dharma',name:'はじまりのきおく',title:'ダーマの　はじまり',actors:[
  {at:[4,10],sprite:'r51actor8',pages:[['＊「いくさで　ししょを　なくし','　わたしの　まなんだ　わざも','　いつか　きえるのかしら。」'],['　せめて　つぎの　ひとに','　おしえることが　できたら……。」']]},
  {at:[12,6],sprite:'r51actor5',pages:[['＊「ひとは　うまれたときから','　いきかたを　きめられては','　ならぬと　おもうのじゃ。」'],['　まなんだことを　のこす　すべが','　あれば　みな　あたらしい　みちを','　えらべるじゃろう。」']]},
  {at:[8,3],sprite:'r51actor6',pages:[['＊「アトランチスから　きた','　わたしは　ときを　ものに','　ふうじる　わざを　まなんだ。」'],['　プロトンの　むかしから','　ひとは　ちからを　もとめた。','　そして　たいせつなことを'],['　わすれてしまった……。','　ひとの　いのちは　つきても','　まなんだことは　うしなわせぬ。'],['　この　いしならば','　ことばを　きざんで　のこせる。','　みらいへ　きぼうを　たくそう。」'],['けんきゅうしゃは　せいいっぱい','いしに　いのりを　こめた。'],['みらいへ　わざと　こころを','つなぐための　せいいし。','ダーマの　はじまりであった。']]}
 ]},
 {id:'relay',source:'muRelayChamber',name:'ひなんのきおく',title:'ギアガの　ひなんじょ',actors:[
  {at:[4,10],sprite:'r23actor9',pages:[['＊「ヤマトの　たみが　ここへ','　にげてきたわ。　みんなを','　あの　とびらへ！」']]},
  {at:[12,6],sprite:'r23actor4',pages:[['＊「そらから　ひかりが　おちた！','　だいちが　さけてゆく……。」'],['　けんきゅうしゃを　さがしてくれ。','　まだ　むこうに　いるはずだ。」']]},
  {at:[8,3],sprite:'ancient-researcher',pages:[['＊「ひとりでも　おおく','　ひとびとを　すくわなければ。'],['　わたしは　さいごまで','　この　とびらを　まもる！」'],['ひとびとは　けんきゅうしゃを','とびらの　おくへ　おしこんだ。'],['やがて　ひかりは　きえた。','かれの　そのごを　しるものは','ここには　いなかった。']]}
 ]}
].map(d=>({...d,room:'redMemory_'+d.id,portal:d.id==='atlantis'?[13,43]:d.id==='relay'?[8,4]:[4,3],back:d.id==='atlantis'?[13,44]:d.id==='relay'?[8,5]:[4,4],entry:d.id==='atlantis'?[14,27]:[8,12],exit:d.id==='atlantis'?[14,28]:[8,13],guardian:d.id==='atlantis'?[14,13]:[8,5]})));
const memoryRoom=r=>memories.find(d=>d.room===r);
// The sand opens a separate, earlier echo, never the live ancient kingdom.
// It carries no story triggers, guardians, rewards or new history flags.
const timeSand='ときのすな',atlantisPast='redMemory_atlantisPast',atlantisMemory=memories.find(d=>d.id==='atlantis');
const memorySpace=r=>!!memoryRoom(r)||r===atlantisPast;
const sandEligible=q=>memoryStage(q,atlantisMemory)===3;
const sandHinted=q=>sandEligible(q)&&q?.atlantisSandHinted===true;
function markSandHint(q){if(!sandEligible(q))return false;q.atlantisSandHinted=true;return true;}
const sandReceived=q=>sandHinted(q)&&q?.atlantisSandReceived===true;
function markSand(q){if(!sandHinted(q)||sandReceived(q))return false;q.atlantisSandReceived=true;return true;}
const pastReturn=()=>({room:atlantisMemory.room,pos:atlantisMemory.entry.slice(),dir:'up',layer:'upper',aboard:false,cut:'heartDoor',mapEntry:true});
function sandDestination(s){
 if(s.checkpoint||s.aboard||s.airborne||s.quest?.ramia?.aboard)return null;
 if(s.room===atlantisPast)return pastReturn();
 if(s.room!==atlantisMemory.room||!sandReceived(s.quest)||!memoryAccess(s.quest,atlantisMemory)||memoryStage(s.quest,atlantisMemory)!==3)return null;
 return {...pastReturn(),room:atlantisPast};
}
const pastActors=Object.freeze([
 {id:'atlantis-past-king',at:[14,7],sprite:'kingActor4',pages:[['＊「こうして　われらのしまは','　　そらへと　うかびあがった。'],['　　もはや　ちじょうの　くにに','　　おそれるものなど　ない。'],['　　われらが　せかいを','　　したがえる　ときがくる！」']]},
 {id:'atlantis-past-sage',at:[19,9],sprite:'r9actor4',pages:[['＊「めにみえぬ　ちいさなものが','　　このしまを　ささえておる。'],['　　ひとの　おもいに　こたえて','　　ふえると　いうのじゃが……。'],['　　しまは　いつまで　そらに','　　うかんで　いられるかのう。」']]},
 {id:'atlantis-past-citizen',at:[9,18],sprite:'kingActor6',pages:[['＊「くもの　したの　うみが','　　きらきらして　きれいだわ。'],['　　どこの　くにのひとも','　　なかよく　くらせたら','　　どんなに　いいでしょう。」']]},
 {id:'atlantis-past-child',at:[10,24],sprite:'r1actor9',pages:[['＊「ねえ　あのくもに','　　のってみたいな！'],['　　おかあさんにも','　　この　そらを　みせたいの。」']]},
 {id:'atlantis-past-elder',at:[17,24],sprite:'r9actor4',pages:[['＊「まつりのひは　みなで','　　いのりを　ささげたものじゃ。'],['　　そらへ　のぼったからとて','　　だいちを　わすれては　ならぬ。」']]}
]);
const pastTalk=(r,x,y)=>r===atlantisPast?pastActors.find(a=>same(a.at,x,y))??null:null;
const evacuees=Object.freeze([
 {id:'atlantis-child',sprite:'r1actor9',before:[10,24],after:[12,26],pages:[['＊「おかあさんは　どこ？','　そらが　くらいよ……。」']],safe:[['＊「あかい　とびらを　ぬけたら','　みんなと　また　あえるよね？」']]},
 {id:'atlantis-elder',sprite:'r9actor4',before:[17,24],after:[16,26],pages:[['＊「わしは　たたかいが','　いつか　おわると','　しんじていたのじゃが……。」']],safe:[['＊「みな　もう　すぐ　じゃ。','　ちじょうへの　とびらを','　くぐるぞ！」']]}
]);
function evacuationRows(room,q,rows){
 const d=memoryRoom(room);if(d?.id!=='atlantis')return rows;
 const stage=memoryStage(q,d);
 return rows.filter(a=>stage<3||!evacuees.some(e=>e.id===a.id)).map(a=>{
  const e=evacuees.find(v=>v.id===a.id);if(!e)return a;
  const [x,y]=stage>=2?e.after:e.before;return {...a,x,y};
 });
}

const guardianId=d=>'memory-guardian-'+d.id;
const memoryWon=(q,d)=>!!d&&memoryAccess(q,d)&&(Array.isArray(q?.redMemoryWins)&&q.redMemoryWins.includes(d.id)||memoryStage(q,d)===3);
// Once an incident has been witnessed, its final echo acknowledges that
// the memory was carried onward. In particular, the Atlantis king must not
// demand another evacuation after the refugees have disappeared.
const memoryAfter=Object.freeze({
 mu:[['＊「この　あやまちを','　くりかえさぬよう……。','　たみの　おもいを　たくす。」']],
 atlantis:[['＊「いきのびた　ものたちが','　また　あらそうことのないように。'],['　この　きおくを　たくす。」']],
 samanao:[['＊「たいせつなのは　ぶきでなく','　たみの　こえを　きくことじゃ。'],['　どうか　わすれぬでくれ。」']],
 dharma:[['＊「この　いしに　まなんだことと','　ひとびとの　おもいを　のこした。'],['　みらいへ　たくすのじゃ。」']],
 relay:[['けんきゅうしゃの　おもいが','こころの　なかに　のこっている。'],['ひとびとの　いのちを','まもろうとした　あのひの　おもい。']]
});
const memoryHints={
 mu:['ちからを　たかめる　じゅもんも','わざも　やつには　さえぎられる。'],
 atlantis:['けんでは　やつに　きりこめぬ。','はどうで　かがみを　けしたら','じゅもんで　たたかうのだ。'],
 samanao:['なかまとの　れんけいが','ふしぎと　うまく　いかぬ……。'],
 dharma:['けんを　ふるうことしか　できぬ。','じゅもんも　わざも　どうぐさえ','わすれてしまうのじゃ。'],
 relay:['いやしの　じゅもんも　わざも','きかぬ。　だが　どうぐなら','いのちを　つなげるはずだ。']
};
const guardianTalk=(r,x,y,q)=>{const d=memoryRoom(r);return d&&same(d.guardian,x,y)&&!memoryWon(q,d)&&memoryAccess(q,d)?{
 id:guardianId(d),ready:memoryStage(q,d)===2,hint:memoryHints[d.id],name:globalThis.DQ3RiftRealms?.memoryFind(guardianId(d))?.name}:null;};
const finishGuardian=(q,id,outcome)=>{const d=memories.find(v=>guardianId(v)===id);if(!memoryAccess(q,d)||memoryStage(q,d)!==2||outcome!=='victory')return false;q.redMemoryWins=[...new Set([...(Array.isArray(q.redMemoryWins)?q.redMemoryWins:[]),d.id])];return true;};
const memoryStage=(q,d)=>ready(q)&&q?.riftTimeKeyGranted===true?Math.min(3,Math.max(0,Number.isInteger(q?.redMemoryProgress?.[d.id])?q.redMemoryProgress[d.id]:0)):0;
const memoryAccess=(q,d)=>!!d&&keySeen(q)&&(['relay','atlantis'].includes(d.id)||opened(q,defs.find(v=>v.room===d.source)));
function memoryPortal(r,q){if(r===atlantisPast)return atlantisMemory.exit;const d=memories.find(d=>d.source===r);return memoryAccess(q,d)?d.portal:memoryRoom(r)?.exit||null;}
function memoryTransition(s){
 if(s.checkpoint)return null;
 if(s.room===atlantisPast&&same(atlantisMemory.exit,s.x,s.y))return pastReturn();
 const inside=memoryRoom(s.room);
 if(inside&&same(inside.exit,s.x,s.y))return {room:inside.source,pos:inside.back.slice(),dir:'down',layer:inside.id==='relay'?'lower':'upper',cut:'heartDoor',mapEntry:true};
 const d=memories.find(d=>d.source===s.room&&same(d.portal,s.x,s.y));
 if(!memoryAccess(s.quest,d)||d.id==='atlantis'&&(s.aboard||s.airborne||s.quest?.ramia?.aboard))return null;
 return {room:d.room,pos:d.entry.slice(),dir:'up',layer:d.id==='relay'?'lower':'upper',cut:'heartDoor',mapEntry:true};
}
function memoryTalk(r,x,y,q){
 const d=memoryRoom(r),i=d?.actors.findIndex(a=>same(a.at,x,y));
 // This optional testimony never advances the existing three-witness memory.
 if(d?.id==='mu'&&same([4,8],x,y)&&memoryAccess(q,d)){
   return {memory:d.id,id:'mu-ancestral-guard',advance:false,pages:[
     ['＊「アトランチスの　へいが','　たみの　むらを　おそった。'],
     ['　わしらは　こどもや','　としよりを　まもりながら','　ここまで　にげてきたのだ。'],
     ['　ルビスさまが　あたらしい','　やすらぎのちへ　みちびくと','　きいた。'],
     ['　だが　わしは　ムーに　のこる。','　ここにも　まだ','　まもるべき　ひとが　おる。']
   ]};
 }

 if(d?.id==='atlantis'){
  const stage=memoryStage(q,d),e=stage<3&&evacuees.find(a=>same(stage>=2?a.after:a.before,x,y));
  if(e)return {memory:d.id,id:e.id+'-'+stage,advance:false,pages:stage>=2?e.safe:e.pages};
 }
 if(!d||i<0)return null;
 if(i===2&&!memoryWon(q,d))return {memory:d.id,step:i,id:'memory-guarded',advance:false,pages:[['きおくが　やみに　とざされている。'],memoryHints[d.id]]};
 const stage=memoryStage(q,d),a=d.actors[i];
 if(d.id==='atlantis'&&stage===3&&!sandReceived(q)&&(i===1||i===2))return {memory:d.id,step:i,id:'atlantis-sand-hint',advance:false,hintSand:true,pages:[...(i===2?memoryAfter.atlantis:[['＊「ありがとう。　どうか','　わたしの　おもいを　とどけて。」']]),
 ['＊「しまが　おちた　あのひ。','　　かぎもりの　いちぞくは','　　ひなんの　みちを　まもった。'],
 ['　　さいごのかぎは　とじた','　　みちを　ひらくため。'],
 ['　　ときのすなは　しまの　きおくを','　　たどり　みちを　さがすため。','　　ふたつとも　たくされたのじゃ。'],
 ['　　かぎもりは　かぎと　すなを','　　もちさり　ちじょうへ　にげた。','　　いまも　どこかに　ねむるはず。」']
 ]};
 return {memory:d.id,step:i,id:'red-memory-'+d.id+'-'+i+'-'+stage,advance:stage===i&&memoryAccess(q,d),
   pages:stage<i?[['＊「まだ　あなたに　つたえたい','　ことが　あるものが　いる。」']]:stage>i?(i===2?memoryAfter[d.id]:[['＊「ありがとう。　どうか','　わたしの　おもいを　とどけて。」']]):stage===i&&i===1?[...a.pages,memoryHints[d.id]]:stage===i&&i===2?[...a.pages,['かつての　ものたちの　おもいが','こころに　きざまれた。']]:a.pages};
}
function advanceMemory(q,id,i){
 const d=memories.find(v=>v.id===id);
 if(!memoryAccess(q,d)||memoryStage(q,d)!==i||i<0||i>=3||i===2&&!memoryWon(q,d))return false;
 q.redMemoryProgress={...q.redMemoryProgress,[id]:i+1};return true;
}
// Native-resolution decorative tile drawn on the altar. The memory shows
// the crystal only once the founder has resolved to preserve experience.
const stoneAt=(r,q)=>r==='muSite-dharma'||r==='redMemory_dharma'&&memoryStage(q,memories.find(d=>d.id==='dharma'))===3?[8,2]:null;
function paintStone(c,px,py){
 const rows=['................','......wwww......','.....wbbbbw.....','....wbbbbbbw....','...wbbbwwbbbw...','...wbbwwbbbbw...','...wbbbbbbbbw...','....wbbbbbbw....','.....wddddw.....','......dddd......','....dddddddd....','...gggggggggg...','..gggggggggggg..','..gggggggggggg..','..dddddddddddd..','................'];
 const pal={w:'#fcfcfc',b:'#9ce4fc',d:'#3c7c9c',g:'#a8a8a8'};
 for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(pal[rows[y][x]]){c.fillStyle=pal[rows[y][x]];c.fillRect(px+x,py+y,1,1);}
}
function installMemories(data){
 for(const d of memories){
  const palace=d.id==='atlantis'&&data.rooms[globalThis.DQ3RiftRealms?.atlantisSky];
  if(palace){
   // The lost palace is the same place, a different moment. Preserve its
   // entire architecture, use the night palette for the darkness.
   data.rooms[d.room]={...palace,id:d.room,name:d.title,outer:false,pad:0,image:'./assets/r113-atlas-night.png',properties:palace.properties.slice(),tileIDs:palace.tileIDs.slice()};
   data.rooms[atlantisPast]={...palace,id:atlantisPast,name:'しずむまえの　アトランチス',outer:false,pad:0,properties:palace.properties.slice(),tileIDs:palace.tileIDs.slice()};
   // Historical memory deliberately has no active research-room staircase.
   const pastRows=data.rooms[atlantisPast].tileIDs;
   if(pastRows[26])pastRows[26]=pastRows[26].slice(0,40)+'08'+pastRows[26].slice(42);
   data.actors[atlantisPast]=pastActors.map(a=>({id:a.id,sprite:a.sprite,x:a.at[0],y:a.at[1],dir:'down',turn:true,wander:false,interval:128,zone:'chapter'}));
   data.actors[d.room]=d.actors.map((a,i)=>({id:'red-memory-'+d.id+'-'+i,sprite:a.sprite,x:a.at[0],y:a.at[1],dir:'down',turn:false,wander:false,interval:128,zone:'chapter'}));
   data.actors[d.room].push({id:guardianId(d),sprite:'rift-field-memory-'+d.id,x:d.guardian[0],y:d.guardian[1],dir:'down',turn:false,wander:false,interval:128,zone:'chapter'});
   for(const e of evacuees)data.actors[d.room].push({id:e.id,sprite:e.sprite,x:e.before[0],y:e.before[1],dir:'down',turn:true,wander:false,zone:'chapter'});
   continue;
  }
  const rows=Array.from({length:15},()=>Array(17).fill(23));
  for(let y=1;y<=13;y++)for(let x=1;x<=15;x++)rows[y][x]=x===1||x===15||y===1||y===13?11:8;
  // Different supporting walls direct the player through the memory.
  const wall=d.id==='dharma'?[[4,4],[12,4],[4,7],[12,9]]:d.id==='atlantis'?[[5,5],[6,5],[10,9],[11,9]]:d.id==='mu'?[[5,6],[6,6],[10,5],[11,5]]:d.id==='samanao'?[[3,5],[4,5],[11,10],[12,10]]:[[5,7],[6,7],[10,4],[11,4]];
  for(const [x,y] of wall)rows[y][x]=11;
  for(let x=2;x<=14;x++)if(x!==8)rows[5][x]=11;rows[5][8]=8;rows[13][8]=9;if(d.id==='dharma')rows[2][8]=11;
  data.rooms[d.room]={id:d.room,name:d.title,type:19,w:17,h:15,outer:false,pad:0,outside:23,image:'./assets/rift-r20-atlas.png',properties:Array.from({length:32},(_,i)=>[8,9].includes(i)?0:128),tileIDs:encode(rows)};
  data.actors[d.room]=d.actors.map((a,i)=>({id:'red-memory-'+d.id+'-'+i,sprite:a.sprite,x:a.at[0],y:a.at[1],dir:'down',turn:false,wander:false,interval:128,zone:'chapter'}));
  data.actors[d.room].push({id:guardianId(d),sprite:'rift-field-memory-'+d.id,x:8,y:5,dir:'down',turn:false,wander:false,interval:128,zone:'chapter'});
  if(d.id==='mu')data.actors[d.room].push({id:'mu-ancestral-guard',sprite:'r1actor4',x:4,y:8,dir:'down',turn:false,wander:false,interval:128,zone:'chapter'});
 }
}

const restore=q=>{
 const claimed=ready(q)?validSet(q?.timeVaultClaims):[];
 const opened=ready(q)?[...new Set([...validSet(q?.timeVaultDoors),...claimed])]:[];
 return {atlantisSandHinted:sandHinted(q),atlantisSandReceived:sandReceived(q),redMemoryWins:memories.filter(d=>ready(q)&&q?.riftTimeKeyGranted===true&&(Array.isArray(q?.redMemoryWins)&&q.redMemoryWins.includes(d.id)||memoryStage(q,d)===3)).map(d=>d.id),redMemoryProgress:Object.fromEntries(memories.map(d=>[d.id,memoryStage(q,d)])),timeVaultDoors:opened,timeVaultClaims:claimed,timeVaultSecondary:ready(q)?validSet(q?.timeVaultSecondary).filter(id=>opened.includes(id)):[],radatomeArchiveFound:ready(q)&&(q?.radatomeArchiveFound===true||opened.includes('radatomeCastle'))};
};
const opened=(q,d)=>!!d&&restore(q).timeVaultDoors.includes(d.id);
const claimed=(q,d)=>!!d&&restore(q).timeVaultClaims.includes(d.id);
function open(q,d){
 if(!ready(q)||!defs.includes(d)||opened(q,d)||!visibleGate(q,d))return false;
 q.timeVaultDoors=[...restore(q).timeVaultDoors,d.id];return true;
}
function claim(q,d){
 if(!opened(q,d)||claimed(q,d))return false;
 q.timeVaultClaims=[...restore(q).timeVaultClaims,d.id];return true;
}
const secondaryClaimed=(q,d)=>!!d&&restore(q).timeVaultSecondary.includes(d.id);
function claimSecondary(q,d){
 if(!opened(q,d)||secondaryClaimed(q,d))return false;
 q.timeVaultSecondary=[...restore(q).timeVaultSecondary,d.id];return true;
}
const gateAt=(r,x,y)=>defs.find(d=>d.approach===r&&same(d.gate,x,y))??null;
const locked=(r,x,y,q)=>{const d=gateAt(r,x,y);return !!d&&!opened(q,d);};
const isRoom=r=>memorySpace(r)||defs.some(d=>d.room===r||d.passage===r);
const nightRoom=r=>defs.some(d=>!d.lower&&(d.room===r||d.passage===r));
const direction={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function chestAt(s){
 const delta=direction[s.dir];
 return defs.find(d=>d.room===s.room&&(same(d.chest,s.x,s.y)||delta&&same(d.chest,s.x+delta[0],s.y+delta[1])))??null;
}
function secondaryAt(s){
 const delta=direction[s.dir];
 return defs.find(d=>d.room===s.room&&(same(d.secondaryAt,s.x,s.y)||delta&&same(d.secondaryAt,s.x+delta[0],s.y+delta[1])))??null;
}
function transition(s){
 if(s.checkpoint)return null;
 for(const d of defs){
  if(d.passage){
   if(s.room===d.approach&&same(d.gate,s.x,s.y)&&opened(s.quest,d))
    return {room:d.passage,pos:[2,3],dir:'up',mapEntry:true};
   if(s.room===d.passage&&same([2,1],s.x,s.y))
    return {room:d.room,pos:d.entry.slice(),dir:'up',stair:true};
   if(s.room===d.passage&&same([2,3],s.x,s.y))
    return {room:d.approach,pos:[d.gate[0]-1,d.gate[1]],dir:'left',mapEntry:true};
   if(s.room===d.room&&same(d.entry,s.x,s.y))
    return {room:d.passage,pos:[2,1],dir:'down',stair:true};
   continue;
  }
  if(s.room===d.approach&&same(d.stair,s.x,s.y)&&opened(s.quest,d))
    return {room:d.room,pos:d.entry.slice(),dir:'up',stair:true};
  // Never strand a loaded test book in the new room after a migration.
  if(s.room===d.room&&same(d.entry,s.x,s.y))
    return {room:d.approach,pos:d.stair.slice(),dir:'down',stair:true};
 }
 return null;
}
function drawDoor(c,r,x,y,q,px,py,night=false){
 const d=gateAt(r,x,y);
 if(shelfAt(r,x,y)||(d===rad&&keySeen(q)&&hiddenRad(q))){globalThis.DQ3Bookshop?.paintShelf(c,px,py,night&&!d?.lower);return true;}
 return !!d&&visibleGate(q,d)&&locked(r,x,y,q)&&globalThis.DQ3RiftRealms?.paintTimeDoor(c,px,py);
}
function archiveSearch(s){
 const delta=direction[s.dir];if(!delta)return null;
 const x=s.x+delta[0],y=s.y+delta[1];
 if(s.room===rad.approach&&same(rad.gate,x,y)&&keySeen(s.quest)&&hiddenRad(s.quest))return {discover:true};
 const b=shelfAt(s.room,x,y);
 return b?{pages:b.book}:null;
}
function revealArchive(q){if(!keySeen(q))return false;q.radatomeArchiveFound=true;return true;}

function edits(r,q){
 return defs.flatMap(d=>d.room===r?[...(claimed(q,d)?[[...d.chest,63]]:[]),...(secondaryClaimed(q,d)?[[...d.secondaryAt,63]]:[])]:d.passage&&d.approach===r&&opened(q,d)?[[...d.gate,gateFloor.get(d.id)??0x08]]:[]);
}
function encode(rows){return rows.map(r=>r.map(v=>v.toString(16).padStart(2,'0')).join(''));}
function decode(m){return m.tileIDs.map(r=>r.match(/../g).map(v=>parseInt(v,16)));}
function archiveRoom(m,r){
 const g=Array.from({length:11},(_,y)=>Array.from({length:15},(_,x)=>y===0||y===10?0x3b:x===0||x===14?0x2b:0x28));
 g[5][2]=0x2a;g[2][3]=0x2f;
 for(const b of shelves.filter(b=>b.room===r))g[b.y][b.x]=0x2b;
 return {...m,w:15,h:11,tileIDs:encode(g)};
}
function specialRoom(m,d,data){
 const spec=specialVaults[d.id];if(!spec)return m;
 const source=data.rooms[spec.source],[x0,y0,x1,y1]=spec.crop,w=x1-x0+1,h=y1-y0+1;
 if(!source||x0<0||y0<0||x1>=source.w||y1>=source.h)throw new Error('Vault source crop '+d.id);
 const original=decode(source),connected=new Set(),key=(x,y)=>x+','+y;
 const pass=(x,y)=>x>0&&y>0&&x<w-1&&y<h-1&&!(source.properties[original[y0+y][x0+x]&31]&128);
 // Native actor/door/roof flags do not accompany the vault. Preserve the
 // connected indoor geometry; exclude disconnected decorative/exterior tiles.
 const queue=[d.entry];for(let i=0;i<queue.length;i++){
   const [x,y]=queue[i],k=key(x,y);
   if(connected.has(k)||!pass(x,y))continue;
   connected.add(k);
   for(const [dx,dy] of Object.values(direction))queue.push([x+dx,y+dy]);
 }
 for(const p of [d.entry,d.chest,d.secondaryAt])if(!connected.has(key(...p)))throw new Error('Vault source marker '+d.id+' '+p);
 const wall=(x,y)=>!connected.has(key(x,y));
 const g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{
   if(same(d.entry,x,y))return 0x2a;
   if(same(d.chest,x,y))return 0x2f;
   if(!wall(x,y))return 0x28; // S placed by common secondary-claim loop.
   return x>0&&x<w-1&&wall(x-1,y)&&wall(x+1,y)?0x3b:0x2b;
 }));
 return {...m,w,h,tileIDs:encode(g)};
}
function install(data){
 const ancient=data.rooms['muSite-pharao'];if(ancient){const a=decode(ancient);for(const b of shelves.filter(b=>b.room==='muSite-pharao'))a[b.y][b.x]=0x0b;ancient.tileIDs=encode(a);}
 const approach=data.rooms[isis.approach],base=data.rooms.r83;
 if(!approach||!base)return;
 const old=decode(approach),g=old.map(r=>r.slice());
 // The FC underground's left winding corridor remains unaltered.
 // Its right-hand counterpart occupies only unused rock/void tiles.
 for(let y=0;y<=28;y++)for(let x=6;x<=14;x++){
  const v=old[y][x];
  if(v===7)continue;
  const xx=x+13;
  if(old[y][xx]!==7)throw new Error('Isis time-vault placement overlaps native terrain');
  g[y][xx]=v;
 }
 // From original bottom corridor, this one opening leads into the
 // new passage. Both native staircases at (1,31)/(29,31) remain.
 g[29][22]=0x0b;g[29][23]=0x08;g[29][24]=0x0b;g[30][23]=0x08;
 // Door in the narrow entrance inside the second chapel; the existing
 // central stair graphic points further underground rather than to r83.
 gateFloor.set(isis.id,g[7][23]);
 approach.tileIDs=encode(g);
 const properties=base.properties.slice();
 properties[0x16]=128;
 data.rooms[isis.room]={...base,id:isis.room,name:isis.name,type:19,outer:false,pad:0,outside:0x16,
   properties,tileIDs:base.tileIDs.slice()};
 data.rooms[isis.room]=archiveRoom(data.rooms[isis.room],isis.room);
 data.actors??={};data.actors[isis.room]=[];
 for(const d of defs.slice(1)){
  const parent=data.rooms[d.approach];
  if(!parent)throw new Error('Missing vault parent '+d.id);
  const rows=decode(parent),[x,y]=d.gate;
  if(!(parent.properties[rows[y][x]&31]&128)||parent.properties[rows[y][x-1]&31]&128)
   throw new Error('Vault gate must replace a wall beside walkable floor: '+d.id);
  gateFloor.set(d.id,rows[y][x-1]);
  // Antechamber uses the same original Isis masonry, but a separate local
  // room makes it safe to preserve the exterior and the native map dimensions.
  data.rooms[d.passage]={...base,id:d.passage,name:d.name+'　いりぐち',type:19,w:5,h:5,outer:false,pad:0,outside:0x16,properties:properties.slice(),
   tileIDs:['2b3b3b3b2b','2b282a282b','2b2828282b','2b2828282b','3b3b3b3b3b']};
  data.rooms[d.room]={...base,id:d.room,name:d.name,type:19,outer:false,pad:0,outside:0x16,properties:properties.slice(),tileIDs:base.tileIDs.slice()};
  if(d===rad)data.rooms[d.room]=archiveRoom(data.rooms[d.room],d.room);
  else if(specialVaults[d.id])data.rooms[d.room]=specialRoom(data.rooms[d.room],d,data);
  data.actors[d.passage]=[];data.actors[d.room]=[];
 }
 for(const d of defs){const m=data.rooms[d.room],rows=decode(m),[x,y]=d.secondaryAt;if((rows[y][x]&31)!==8)throw new Error('Secondary vault placement '+d.id);rows[y][x]=0x2f;m.tileIDs=encode(rows);}
 installMemories(data);
 const edin=defs.find(d=>d.id==='edinbear'),g2=decode(data.rooms[edin.room]);g2[2][1]=0x2b;data.rooms[edin.room].tileIDs=encode(g2);
}
globalThis.DQ3TimeVaults=Object.freeze({defs,memories,evacuationRows,stoneAt,paintStone,memoryRoom,memorySpace,timeSand,atlantisPast,sandEligible,sandHinted,markSandHint,sandReceived,markSand,sandDestination,pastTalk,memoryWon,guardianTalk,finishGuardian,memoryPortal,memoryTransition,memoryTalk,advanceMemory,memoryStage,restore,ready,opened,claimed,open,claim,secondaryClaimed,claimSecondary,secondaryAt,gateAt,locked,isRoom,nightRoom,chestAt,transition,drawDoor,edits,install,keySeen,visibleGate,archiveSearch,revealArchive,shelves});
})();
