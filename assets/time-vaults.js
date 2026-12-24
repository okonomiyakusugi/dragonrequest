/* Ancient heirloom vaults in the present world. Additions are independent
 * of native story rooms; a vault never shares the FC chest's claim flag.
 * Door graphics are shared with the time-realm doors. */
(()=>{'use strict';
const isis=Object.freeze({id:'isis',approach:'r84',gate:[23,7],stair:[23,5],room:'timeVaultIsis',entry:[2,5],chest:[3,2],
  name:'イシスのしろ　ちかふかく',reward:'ほしのかけら'});
// One independent vault per historic town/castle. The extra rooms are
// attached to existing walls; no native chest, stair, resident or floor is moved.
// Rewards are provisional data definitions pending the scenario/item review.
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
const defs=Object.freeze([isis,...placements.map(([id,r,x,y,name,reward,lower])=>Object.freeze({id,approach:'r'+r,gate:[x,y],passage:'timePassage_'+id,room:'timeVault_'+id,entry:[2,5],chest:[3,2],name:name+'　ときのたからべや',reward:'ほしのかけら',secondaryCandidate:reward==='ほしのかけら'?null:reward,lower:!!lower}))]);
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
const shelves=[];
for(const [d,books] of [[isis,upperBooks],[rad,lowerBooks]])for(let i=0;i<books.length;i++){
 const x=5+(i%3)*3,y=2+Math.floor(i/3)*3;
 for(const dx of [0,1])shelves.push({room:d.room,x:x+dx,y,book:books[i]});
}
for(const [i,book] of pharaoBooks.entries())for(const x of [3+i*7,4+i*7])shelves.push({room:'muSite-pharao',x,y:6,book});
const shelfAt=(r,x,y)=>shelves.find(b=>b.room===r&&b.x===x&&b.y===y);

const ready=q=>globalThis.DQ3RiftRealms?.ready(q)===true;
const same=(p,x,y)=>p[0]===x&&p[1]===y;
const validSet=xs=>Array.isArray(xs)?[...new Set(xs.filter(x=>defs.some(d=>d.id===x)))]:[];
const restore=q=>{
 const claimed=ready(q)?validSet(q?.timeVaultClaims):[];
 const opened=ready(q)?[...new Set([...validSet(q?.timeVaultDoors),...claimed])]:[];
 return {timeVaultDoors:opened,timeVaultClaims:claimed,radatomeArchiveFound:ready(q)&&(q?.radatomeArchiveFound===true||opened.includes('radatomeCastle'))};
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
const gateAt=(r,x,y)=>defs.find(d=>d.approach===r&&same(d.gate,x,y))??null;
const locked=(r,x,y,q)=>{const d=gateAt(r,x,y);return !!d&&!opened(q,d);};
const isRoom=r=>defs.some(d=>d.room===r||d.passage===r);
const nightRoom=r=>defs.some(d=>!d.lower&&(d.room===r||d.passage===r));
const direction={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function chestAt(s){
 const delta=direction[s.dir];
 return defs.find(d=>d.room===s.room&&(same(d.chest,s.x,s.y)||delta&&same(d.chest,s.x+delta[0],s.y+delta[1])))??null;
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
 return defs.flatMap(d=>d.room===r&&claimed(q,d)?[[...d.chest,63]]:d.passage&&d.approach===r&&opened(q,d)?[[...d.gate,gateFloor.get(d.id)??0x08]]:[]);
}
function encode(rows){return rows.map(r=>r.map(v=>v.toString(16).padStart(2,'0')).join(''));}
function decode(m){return m.tileIDs.map(r=>r.match(/../g).map(v=>parseInt(v,16)));}
function archiveRoom(m,r){
 const g=Array.from({length:11},(_,y)=>Array.from({length:15},(_,x)=>y===0||y===10?0x3b:x===0||x===14?0x2b:0x28));
 g[5][2]=0x2a;g[2][3]=0x2f;
 for(const b of shelves.filter(b=>b.room===r))g[b.y][b.x]=0x2b;
 return {...m,w:15,h:11,tileIDs:encode(g)};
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
  data.actors[d.passage]=[];data.actors[d.room]=[];
 }
}
globalThis.DQ3TimeVaults=Object.freeze({defs,restore,ready,opened,claimed,open,claim,gateAt,locked,isRoom,nightRoom,chestAt,transition,drawDoor,edits,install,keySeen,visibleGate,archiveSearch,revealArchive,shelves});
})();
