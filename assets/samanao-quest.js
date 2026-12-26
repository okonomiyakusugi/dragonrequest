/* FC Japanese Rev.0A Samanao progression, independent of map rendering and battle. */
(()=>{'use strict';
const MIRROR='ラーのかがみ',STAFF='へんげのつえ', BONE='ふなのりのほね',LOVE='あいのおもいで';
const TROLL='samanao-boss-troll', TROLL_FLAG=32;
const PLACES=Object.freeze({
 town:Object.freeze({room:'r6',world:Object.freeze([215,154]),pos:Object.freeze([0,13])}),
 cave:Object.freeze({room:'r55',world:Object.freeze([228,168]),pos:Object.freeze([53,39])}),
 mirror:Object.freeze({room:'r191',x:16,y:15,item:0x51}),
 throne:Object.freeze({room:'r98',x:13,y:6,actor:Object.freeze([13,5])}),
 staff:Object.freeze({room:'r98',x:13,y:3,item:0x54}),
 greenlad:Object.freeze({room:'r141',world:Object.freeze([194,25]),pos:Object.freeze([0,59]),x:4,y:4,dir:'right',actor:Object.freeze([5,4])}),
 ghost:Object.freeze({room:'r156',initial:Object.freeze([64,108]),exit:Object.freeze([0,22])}),
 loveChest:Object.freeze({room:'r157',x:13,y:52,item:0x6b})
});
function restore(q){
 const byte=k=>Number.isInteger(q?.[k])?q[k]&255:0;
 return {f6098:byte('f6098'),f609d:byte('f609d'),f60a5:byte('f60a5'),f60b6:byte('f60b6'),f60b7:byte('f60b7'),f60b9:byte('f60b9'),f60cb:byte('f60cb'),f60cd:byte('f60cd'),samanaoGraveStair:q?.samanaoGraveStair===true&&!!(byte('f60b7')&2),samanaoMirrorRevealed:q?.samanaoMirrorRevealed===true,samanaoVictoryPending:q?.samanaoVictoryPending===true,samanaoBattle:q?.samanaoBattle===TROLL?TROLL:null,samanaoFuneralHeard:q?.samanaoFuneralHeard===true||!!(byte('f60ca')&16),samanaoFuneralDone:q?.samanaoFuneralDone===true||!!(byte('f60ca')&8)||!!(byte('f60cd')&TROLL_FLAG)};
}
function reenter(q){return {...q,...restore(q),samanaoMirrorRevealed:false,samanaoVictoryPending:false,samanaoBattle:null};}
function edits(room,q){
 const f=restore(q);
 // The original chest replaces a floor after the dawn scene; its acquisition
 // flag, distinct from the battle flag, controls availability on re-entry.
 if(room==='r6'&&f.samanaoGraveStair)return [[28,6,9]];
 if(room==='r98'&&(f.f60cd&TROLL_FLAG))return [[13,3,(f.f60a5&2)?31:15]];
 return [];
}
// Native records 362/363 recovered from the user's FC Rev0A data.
const arrestSpeech=Object.freeze([
 ['＊「うぬらは　どこから','　　はいってきたのじゃ？','　　あやしい　やつめ！'],
 ['＊「このものらを','　　ろうに　ぶちこんで　おけい！']
]);
const arrestRepeat=Object.freeze([['＊「どうやって　ろうからでた！？','　　しかし　かえってくるとは','　　ばかなやつめ！']]);
const escortSpeech=Object.freeze([['＊「さあ　くるんだっ！'],['＊「さあ　こっちだ！']]);
const prisonSpeech=Object.freeze([['＊「はいるんだ！'],['＊「おとなしく　しているんだぞ！']]);
// Native records 426/427, dispatched by bank5 $BE8F–$BEB9.
// The mirror's special success path does not print generic item-use text.
const mirrorSpeech=Object.freeze([
 [['なんと　カガミには','ねむっている　ばけもののすがたが','うつしだされている！']],
 [['＊「みーたーなあ？'],['＊「けけけけけっ！','いきてかえすわけには','いかぬぞえ。']]
]);
const prison=Object.freeze({room:'r96',pos:Object.freeze([8,9]),dir:'right',door:Object.freeze([3,9])});
function arrest(q,s,talking=false){
 if(s.room!=='r97'||s.night||q?.overworldNight||(q?.f60cd&TROLL_FLAG))return false;
 if(s.x===14&&s.y===13)return true;
 if(!talking)return false;
 const d={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[s.dir];
 return !!d&&s.x+d[0]===14&&s.y+d[1]===11;
}
/* FC Rev0A native resident schedules.
 * Original room variants: bank 9 $BD48/$BD6D/$BD7B (r6 funeral end F3;
 * boss defeated F4..F9). Actor list decoding from bank D $8198 and
 * fixed bank F $F369..F430, $F49D, $F507. The profile rows are
 * [x,y,global sprite number,direction,fixed flag,dialogue group,code].
 * Off-map placeholders are deliberately not rendered. */
const nativeProfiles=Object.freeze({"6":{"day":[[1,9,7,"right",1,0,28],[28,31,5,"down",0,2,203],[17,25,8,"down",1,2,205],[21,6,20,"up",1,0,236],[22,7,7,"up",1,0,237],[21,7,28,"up",1,0,0],[20,7,5,"up",1,0,238],[21,8,25,"up",1,0,239],[20,9,25,"up",1,0,240],[22,9,13,"up",1,0,241],[29,24,5,"left",1,0,242],[24,35,8,"left",0,2,204]],"night":[[1,9,7,"right",1,0,28],[28,31,5,"down",0,2,203],[17,25,8,"down",1,2,205],[21,6,20,"up",1,0,236],[22,7,7,"up",1,0,237],[21,7,28,"up",1,0,0],[20,7,5,"up",1,0,238],[21,8,25,"up",1,0,239],[20,9,25,"up",1,0,240],[22,9,13,"up",1,0,241],[29,24,5,"left",1,0,242],[24,35,8,"right",0,2,204]]},"243":{"day":[[12,4,20,"down",1,0,6],[17,25,8,"down",1,2,205],[1,9,7,"right",1,0,29],[29,15,13,"up",1,0,241],[18,38,5,"left",1,0,243],[31,23,7,"left",0,0,52],[25,35,8,"down",0,2,204],[28,31,5,"down",0,2,203],[14,18,5,"right",0,2,200],[25,4,25,"up",1,2,201],[25,21,11,"down",0,2,202]],"night":[[12,4,20,"down",1,0,6],[17,25,8,"down",1,2,205],[1,9,7,"right",1,0,29],[29,15,25,"up",1,0,244],[8,22,5,"left",1,0,243],[29,18,45,"right",1,0,245]]},"249":{"day":[[12,4,20,"down",1,0,6],[17,25,8,"down",1,2,205],[1,9,7,"right",1,0,29],[29,15,13,"up",1,0,241],[18,38,5,"left",1,0,243],[31,23,7,"left",0,0,52],[25,35,8,"down",0,2,212],[28,31,5,"down",0,2,211],[14,18,5,"right",0,2,200],[25,4,25,"up",1,0,254],[25,21,11,"down",0,2,210]],"night":[[12,4,20,"down",1,0,6],[17,25,8,"down",1,2,205],[1,9,7,"right",1,0,29],[29,15,25,"up",1,0,254],[8,22,5,"left",1,0,243],[29,18,45,"right",1,0,245]]},"93":{"day":[[2,3,4,"right",0,3,213]],"night":[]},"246":{"day":[[2,3,4,"right",0,3,241]],"night":[]},"94":{"day":[[2,5,7,"down",1,3,214]],"night":[[3,5,7,"up",1,0,246],[2,4,4,"right",1,0,247]]},"95":{"day":[[17,31,32,"right",1,1,2]],"night":[[17,31,32,"right",1,1,2]]},"248":{"day":[[1,10,3,"up",1,1,5]],"night":[[1,10,3,"up",1,1,5]]},"96":{"day":[[15,11,9,"left",0,1,1],[18,2,3,"down",0,1,0],[2,3,2,"up",1,1,139],[12,1,56,"left",1,0,178],[8,2,10,"left",0,0,255]],"night":[[15,11,9,"left",0,1,1],[18,2,3,"down",0,1,0],[2,3,2,"up",1,1,139],[12,1,56,"left",1,0,178],[8,2,10,"left",0,0,255]]},"247":{"day":[[12,1,56,"left",1,0,178],[1,3,2,"up",1,1,4]],"night":[[12,1,56,"left",1,0,178],[1,3,2,"up",1,1,4]]},"97":{"day":[[15,27,2,"down",1,0,69],[13,27,2,"down",1,0,248],[12,14,9,"right",0,0,250],[16,16,9,"left",0,0,251],[7,7,2,"left",0,0,249],[14,7,2,"down",1,0,248],[14,11,0,"down",1,0,0],[13,1,6,"left",0,2,206],[27,7,2,"down",1,2,30],[22,9,11,"right",0,2,207],[24,12,11,"up",0,2,208],[13,12,2,"right",1,2,209],[15,12,2,"left",1,2,209]],"night":[[15,27,2,"down",1,0,69],[13,27,2,"down",1,0,248],[12,14,9,"right",0,0,250],[16,16,9,"left",0,0,251],[7,7,2,"up",1,0,249],[14,7,2,"down",1,0,89],[60,29,6,"left",1,0,0],[20,17,43,"right",1,0,253],[20,15,43,"right",1,0,252]]},"244":{"day":[[15,27,2,"down",1,1,140],[13,27,2,"down",1,1,140],[7,17,9,"up",0,1,3],[7,7,2,"left",0,1,10],[14,7,2,"down",1,0,248],[13,1,6,"left",0,2,213],[27,7,2,"down",1,2,30],[22,9,11,"right",0,2,207],[24,12,11,"up",0,2,214],[14,11,0,"down",1,1,179],[13,12,2,"right",1,2,215],[15,12,2,"left",1,2,215]],"night":[[15,27,2,"down",1,1,140],[13,27,2,"down",1,1,140],[7,17,9,"up",0,1,3],[7,7,2,"up",1,1,10],[14,7,2,"down",1,0,89],[20,17,43,"right",1,0,163],[20,15,43,"right",1,0,163]]},"98":{"day":[[13,55,23,"down",1,0,0]],"night":[[13,55,23,"down",1,0,0],[13,5,32,"right",1,1,65]]},"245":{"day":[],"night":[[13,5,32,"right",1,0,82]]},"99":{"day":[],"night":[]},"100":{"day":[],"night":[]}});
const nativeSpeech=Object.freeze({"770":[["＊「ぐうぐう……。"]],"777":[["＊「おうさまは　すでに","おやすみのはずだ！"]],"851":[["＊「すやすや……。"]],"866":[["へんじがない。","ただの　しかばね　のようだ。"]],"867":[["＊「ここは　ろうごく。","たちさられよ！"]],"924":[["＊「てんにまします　われらがカミよ。","ブレナンの　めいふくを","いのりたまえ。アーメン。"]],"925":[["＊「おうさまの　わるぐちを","いっただけで　しけいだなんて…。"]],"926":[["＊「ブレナンよおー。おまえは","いいやつ　だったのになー。"]],"927":[["＊「あんたあー。","なんでしんだのよー？","うっうっ……。"]],"928":[["＊「おーい　おいおい……。"]],"929":[["＊「ねえ　もう　とうちゃんは","かえってこないの？"]],"930":[["＊「みせのものは","そうしきに　さんれつしている","らしい。"]],"931":[["＊「わたしは　サイモンのむすこ。","ゆくえしれずになった　おやじを","さがして　たびをしている。"],["＊「うわさでは　どこかの　ろうやに","いれられたと　きいたのだが……。"]],"932":[["＊「どんな　なぐさめの　ことばも","いまのわたしには　かなしいだけ。","うっうっ……。"]],"933":[["＊「とうちゃん……。","むにゃむにゃ……。"]],"934":[["＊「もう　みせじまいだ。","あしたに　してくんなっ。"]],"935":[["＊「へんげのつえを　つかうと","なんにでも　ばけられるそうだな。"]],"936":[["＊「ここは　サマンオサのおしろだ。"]],"937":[["＊「おうさまは　まおうに","こころを　うってしまわれたので","あろうか…。"]],"938":[["＊「おうさまは","りっぱなかたですわ。","おほほほほ。"]],"939":[["＊「おうさまのためなら","なんでも　いたしますわ。","おほほほほ。"]],"940":[["＊「ひ！　おうさま！","なにとぞ　おゆるしを！","ぐうぐう……。"]],"941":[["＊「ああ　カミさま！　きょうも","いのちが　ありました。","アーメン……。"]],"942":[["＊「ありがとうございました。","おっとも　じょうぶつ","できることでしょう。うっうっ。"]],"943":[["＊「わたしは　たびの　しじんです。"],["＊「はるかロマりアの　ほくとう","みずうみの　ほこらのろうごくで","くちはてた　サイモンのように"],["＊「わたしも　ここで　いっしょうを","おえるのでしょうか？　ああ！"]],"944":[["＊「しんじつのすがたを　うつす","ラーのかがみが","みなみの　どうくつにあるそうだ。"]],"945":[["＊「まものたちが　ひとに","とりつきはじめたのですわ。","おお　こわい……。"]],"946":[["＊「だれか　そこにおるのか？","わしは　このくにの　おうじゃ。"],["＊「なにものかが　わしから","へんげのつえを　うばい　わしに","ばけおった。おお　くちおしや…。"]],"947":[["＊「まあ　あなたさまは！","わたしは　ろうやに　とじこめられ","ていた　おどりこです。"],["＊「ありがとうございました。"]],"948":[["＊「おかげで　ろうやにいたものたちも","だしてもらえました。","ありがとうございました。"]],"949":[["＊「なに？　ほんものの　おうさまが","もどって　みんな　だしてもらえた","と？"],["＊「そうか……。","すると　オレは　ただの","まぬけだな。"]],"954":[["＊「よのなか　いろんなことが","あるものよ。"]],"1009":[["＊「だれじゃ　わしを　おこすのは？","むにゃ　むにゃ…。","あすに　せい。あすに……。"]],"1177":[["＊「ここは　サマンオサのまち　です。"]],"1178":[["＊「どうして　こんなことに……。","おっとも　むねんだったと","おもいますわ。うっうっ……。"]],"1179":[["＊「おおくのひとたちが　まいにち","しけいに　なっているんです。"],["＊「むかしは　おやさしい　おうさま　","だったのに……。"]],"1180":[["＊「いのちがおしいなら","おしろには　いかないほうが","いいよ。"]],"1181":[["＊「ながいきなんか","するんじゃなかったわい。"]],"1182":[["＊「おうさまは　よるになると","２かいで　ひとりで","ねているそうじゃ。"]],"1183":[["＊「あんなに　やさしかった","おとうさまなのに……。"],["＊「ひめには　おとうさまが","べつじんのように　おもえて","なりませんわ。"]],"1184":[["＊「ここは　おしろの","だいどころです。"]],"1185":[["＊「じゃまを　しないでください。","しょくじが　おくれると　わたしら","しけいに　なってしまいます。"]],"1186":[["＊「なんだ　おまえは？"]],"1187":[["＊「これで　このくににも","へいわな　ひびが","かえってきますわ。"]],"1188":[["＊「ありがとうございました。"]],"1189":[["＊「ほんものの　おうさまが","もどられたそうじゃ。","ながいきは　するもんじゃのう。"]],"1190":[["＊「やさしい　おとうさまが","もどってきたんです！","まるで　ゆめのようですわ！"]],"1191":[["＊「もう　こうもりや　やもりを","りょうりしなくても　いいんです！","うれしくて……。"]],"1192":[["＊「そのせつは　ごぶれいしました。","ゆるしてください。"]],"1431":[["＊「おうさまに　よばれてきたのか？"]],"1434":[["＊「ここは　かってぐちだ。","ごようききの　ものか？"]],"1444":[["＊「うそをつくな！","おまえのようなやつが　くるなど","しらされておらぬ！"]],"1447":[["＊「では　はいるがよい。"]],"1457":[["＊「では　たちさるがいい！"]],"1460":[["＊「それならば　おもてのほうに","まわるがよい。"]],"1593":[["＊「おうさまが","おかしくなったのは","へんげのつえの　せいだ。"],["＊「オレは　そう　おもうんだが","あんた　どうおもう？"]],"1594":[["＊「うーん。やっぱりなあ。","あんたは　そういうと","おもったよ。"]],"1595":[["＊「わっはっはっ。","おきゃくさん　まちがえたね。","むこうへ　まわっておくれっ。"]],"1596":[["＊「わたしは　ねむっている。","だから　これは　わたしの","ねごとだ。"],["＊「たしかに　さいきんの","おうさまは　おかしい。だが","おうさまには　さからえぬ。"],["＊「わたしは　ここから　うごけぬが","うわさでは　このちかろうには","ぬけあなが　あるそうだ……。"]],"1597":[["＊「どうだ？","オレのよそうは　あたったろう？"]],"1599":[["＊「やや！　あなたさまは！","さあ　おはいりください。"]],"1735":[["＊「ふたたび　ここに　すわれるとは","おもわなかった。","れいをいうぞ　{F5}！"]],"1736":[["＊「そなたらは　わしのいのちの","おんじんじゃ。","きをつけて　ゆくのだぞ！"]]});
const artByRoom={
 r6:{5:'r6actor5',7:'r6actor4',8:'r6actor6',11:'r97actor8',13:'r6actor10',20:'r6actor7',25:'r6actor9',28:'r6actor8',45:'r1actor8night'},
 r93:{4:'r93actor4'},r94:{4:'r94actor5night',7:'r94actor4'},
 r95:{3:'r96actor5',32:'r95actor4'},r96:{2:'r96actor6',3:'r96actor5',9:'r96actor4',10:'r96actor8',56:'r96actor7'},
 r97:{0:'r97actor6',2:'r97actor4',6:'r97actor7',9:'r97actor5',11:'r97actor8',43:'nativePhase97_8'},r98:{32:'r95actor4night'},r99:{},r100:{}
};
const nativeRoomVariants={r6:[6,249],r93:[93,246],r94:[94,94],r95:[95,248],r96:[96,247],r97:[97,244],r98:[98,245],r99:[99,99],r100:[100,100]};
const question=(id,yes,no)=>({nativePhaseMessage:id,nativePhaseLines:nativeSpeech[id],nativePhaseQuestion:{yesId:yes,noId:no,yes:nativeSpeech[yes],no:nativeSpeech[no]}});
function dialogue(room,group,code){
 if(group===0){
  if(code===0)return {nativeService:['none']};
  if(code===6)return {nativeService:['church']};
  if(code===0x1c||code===0x1d)return {nativeService:['inn',20]};
  if(code===0x34)return {nativeService:['shop',22,'item']};
  if(code===0x45)return question(1431,1444,1457);
 }
 if(group===2&&code===0x1e)return question(1434,1447,1460);
 if(group===3&&code===0xd5)return question(1593,1594,1594);
 if(group===3&&code===0xf1)return question(1597,1594,1594);
 if(group===1&&code===0x8b)return {nativePhaseMessage:867,nativePhaseLines:nativeSpeech[867],nativeRole:'samanaoPrisonGuard',turnOnTalk:false};
 if(group===1&&code===0xb3)return {nativePhaseMessage:1735,nativeRole:'samanaoTrueKing'};
 let id=group===0&&code>=0x50?code+688:group===1&&code<0x68?code+944:group===2&&code>=0x26?code+977:null;
 if(group===1&&code===0x8c)return {nativePhaseMessage:1599,nativePhaseLines:nativeSpeech[1599],nativeRole:'samanaoGateGuard'};
 if(group===3&&code===0xd6)id=1595;
 return id==null?{}:{nativePhaseMessage:id,nativePhaseLines:nativeSpeech[id]};
}
function residents(room,q,base,source){
 const variants=nativeRoomVariants[room];if(!variants)return base;
 const flags=restore(q),won=!!(flags.f60cd&TROLL_FLAG),night=q?.overworldNight===true;
 // The native sleeper and true imprisoned king use global sprite32.
 // Mirror transformation replaces the bedroom actor with global23
 // (identical to the preserved Ghost Ship field actor).
 if(room==='r98'&&flags.samanaoVictoryPending)return [];
 if(room==='r98'&&!won&&flags.samanaoMirrorRevealed)return [{
  id:'samanao-mirror-monster',slot:1,x:13,y:5,sprite:'r156actor5',dir:'down',turn:false,wander:false,turnOnTalk:false,zone:'chapter'
 }];
 const variant=room==='r6'&&!won&&flags.samanaoFuneralDone?243:variants[won?1:0];
 const rows=nativeProfiles[variant]?.[night?'night':'day']||[];
 const bounds=globalThis.DQ3_CHAPTER_DATA?.rooms?.[room];
 return rows.flatMap(([x,y,art,dir,fixed,group,code],slot)=>{
  if(bounds&&(x>=bounds.w||y>=bounds.h))return [];
  // Keep stable identities for the optional ancient-history elder and
  // native sources used by other field story handlers.
  const old=source?.find(a=>a.x===x&&a.y===y&&a.phase==null);
  let id=old?.id||room+'native-'+variant+'-'+slot;
  if(room==='r6'&&(code===0xcc||code===0xd4)&&group===2)id='r6actor11';
  const baseSprite=artByRoom[room]?.[art];
  const sprite=night&&room==='r94'&&art===7?'r94actor4night':baseSprite;
  const sleep=(room==='r98'&&art===32)||art===43||art===45;
  const info=dialogue(room,group,code);
  return [{id,slot,x,y,sprite,dir,turn:!fixed&&!sleep,wander:!fixed&&!sleep,sleeping:sleep,turnOnTalk:art<32,zone:'chapter',...info}];
 });
}
const OLIVIA=Object.freeze({
  room:'surface',trigger:Object.freeze([86,72]),startFrom:Object.freeze([87,72]),
  push:Object.freeze([[87,72],[88,72],[89,72],[90,72],[91,72]].map(Object.freeze)),
  framesPerTile:16,clearedMask:0x40
});
const inOlivia=(e)=>e.room==='surface'&&e.aboard===true&&!e.airborne;
const atOlivia=(e)=>inOlivia(e)&&e.x===86&&e.y===72;
// This remake deliberately locks menus during the forced drift. Use
// the pendant on the immediate eastern approach, facing the cape.
const reunionWater=e=>inOlivia(e)&&e.y===72&&e.x===87;
const canUseLove=e=>reunionWater(e)&&e.dir==='left'&&!e.oliviaPush;
function action(q,e){
 if(!e||typeof e.kind!=='string')return null;
 const flags={...q,...restore(q)}, items=Array.isArray(e.items)?e.items.slice():[];
 const at=({room,x,y})=>e.room===room&&e.x===x&&e.y===y;
 const out=(message,extra={})=>({flags,items,message,...extra});
 const use=(id)=>e.kind==='use'&&e.item===id&&(items.includes(id)||e.spellDoor&&id===globalThis.DQ3FieldKeys?.KEYS[2]);
 // Rev0A C $9F07: room 6, x28/y6, tile04 to tile09; the escape
 // flag ($60B7 bit1) is set only on arriving from the basement exit.
 if(e.room==='r6'&&e.x===28&&e.y===6&&(flags.f60b7&2)&&!flags.samanaoGraveStair){
  if(e.kind==='search')return out([327,271],{after:'revealSamanaoGraveStair'});
  if(e.kind==='revealSamanaoGraveStair'){flags.samanaoGraveStair=true;return out(null,{terrain:true});}
 }

 if(use(MIRROR)&&at(PLACES.throne)&&!(flags.f60cd&TROLL_FLAG)&&!flags.samanaoBattle){
  return out(426,{displayLines:mirrorSpeech[0],after:'samanaoMirrorReveal'});
 }
 if(['samanaoMirrorReveal','samanaoMirrorTransform','samanaoMirrorSpeak'].includes(e.kind)&&at(PLACES.throne)&&!(flags.f60cd&TROLL_FLAG)&&!flags.samanaoBattle&&items.includes(MIRROR)){
  if(e.kind==='samanaoMirrorReveal')return out(null,{mirrorReveal:true,after:'samanaoMirrorTransform'});
  if(e.kind==='samanaoMirrorTransform'){
   flags.samanaoMirrorRevealed=true;
   return out(null,{resetActors:true,...(e.mirrorAnimating?{}:{after:'samanaoMirrorSpeak'})});
  }
  if(flags.samanaoMirrorRevealed)return out(427,{displayLines:mirrorSpeech[1],after:'startBossTroll'});
 }
 if(e.kind==='startBossTroll'&&at(PLACES.throne)&&!(flags.f60cd&TROLL_FLAG)&&!flags.samanaoBattle&&flags.samanaoMirrorRevealed){
  if(!items.includes(MIRROR))return null;
  flags.samanaoBattle=TROLL;
  return out(null,{battleId:TROLL});
 }
 if(e.kind==='battleFinish'&&flags.samanaoBattle===TROLL&&e.battleId===TROLL){
  flags.samanaoBattle=null;flags.samanaoMirrorRevealed=false;
  if(e.outcome!=='victory')return out(null,{resetActors:true});
  // Bank1 $BEF0: victory narrative 42 then 41; only after these
  // records does the native clock become $3C (60) and the castle reload.
  flags.samanaoVictoryPending=true;
  return out([42,41],{displayLines:[['にせのおうさまは　いなくなった！'],['すぐさま　ほんものの　おうさまが','ろうやから　たすけだされ……。'],['そして　よが　あけた。']],resetActors:true,after:'samanaoDawn'});
 }
 if(e.kind==='samanaoDawn'&&flags.samanaoVictoryPending&&!(flags.f60cd&TROLL_FLAG)){
  flags.samanaoVictoryPending=false;flags.f60cd|=TROLL_FLAG;flags.samanaoFuneralDone=true;
  return out(null,{dawn:true,fieldClock:60,terrain:true,bossTrollVictory:true,resetActors:true});
 }
 if(e.room===PLACES.greenlad.room&&([{x:4,y:4,dir:'right'},{x:6,y:4,dir:'left'},{x:5,y:3,dir:'down'},{x:5,y:5,dir:'up'}].some(v=>e.x===v.x&&e.y===v.y&&e.dir===v.dir))){
  const hand=items.indexOf(STAFF);
  if(e.kind==='talk'){
   if(flags.f60b9&8)return out(1592);
   if(hand<0)return out([1585,1587]);
   return out(1588,{answer:'greenladStaffTrade'});
  }
  if(e.kind==='answer'&&e.question==='greenladStaffTrade'&&!(flags.f60b9&8)&&hand>=0){
   if(!e.yes)return out(1591);
   return out([1589,1590],{after:'greenladGiveBone'});
  }
  if(e.kind==='greenladGiveBone'&&!(flags.f60b9&8)&&hand>=0){
   items.splice(hand,1,BONE);flags.f60b7|=128;flags.f60b9|=8;flags.f60cb|=64;
   return out(null,{got:BONE,itemId:0x6e,ghostShipUnlocked:true});
  }
 }
 if(e.kind==='step'&&atOlivia(e)&&e.dir==='left'&&!(flags.f60b6&64)&&!e.oliviaPush)
  return out(266,{after:'armOliviaPush',fieldCue:'olivia-song'});
 if(e.kind==='armOliviaPush'&&atOlivia(e)&&!(flags.f60b6&64))
  return out(null,{oliviaPush:OLIVIA});
 if(use(LOVE)){
  if(!canUseLove(e)||flags.f60b6&64)return out([339,257],{substitute:LOVE});
  return out([339,264],{substitute:LOVE,stopOliviaPush:true,after:'oliviaReunion'});
 }
 if(e.kind==='oliviaReunion'&&reunionWater(e)&&items.includes(LOVE)&&!(flags.f60b6&64)){
  flags.f60b6|=64;return out([267,265],{oliviaCleared:true,fieldCue:'olivia-reunion'});
 }
 const capacity=Math.min(8,Math.max(0,e.capacity??8));
 const chest=(name,id,after)=>{
  if(items.length>=capacity){
   if(e.reserveAward!==name)return out(null,{full:true,overflowItem:name,allowImportantOverflow:true});
   return out(e.kind==='search'?[327,100]:null,{got:name,itemId:id,terrain:true,reserveAwarded:name});
  }
  if(e.kind==='search')return out([327,100,101],{substitute:name,after});
  items.push(name);return out(null,{got:name,itemId:id,terrain:true});
 };
 if(['search','awardRaMirror'].includes(e.kind)&&at(PLACES.mirror)&&!(flags.f609d&1)){
  const result=chest(MIRROR,PLACES.mirror.item,'awardRaMirror');
  if(result.got)flags.f609d|=1;
  return result;
 }
 if(['search','awardLoveMemory'].includes(e.kind)&&at(PLACES.loveChest)&&!(flags.f6098&16)){
  const result=chest(LOVE,PLACES.loveChest.item,'awardLoveMemory');
  if(result.got)flags.f6098|=16;
  return result;
 }
 if(['search','awardTransformationStaff'].includes(e.kind)&&at(PLACES.staff)&&(flags.f60cd&TROLL_FLAG)&&!(flags.f60a5&2)){
  const result=chest(STAFF,PLACES.staff.item,'awardTransformationStaff');
  if(result.got)flags.f60a5|=2;
  return result;
 }
 return null;
}
// Japanese FC Rev0A, bank E $BC70–$BCBE: room 100 ($BE72) uses
// records 09–0C; room 98 ($BE73) uses records 0D–10 in $BDB8.
// Direction indexes 0/1/2/3 are up/right/down/left. The native tile's
// property 7 marks open sky, including the same property outside the map.
// Roof tile 1E has property 0 and must remain traversable. Room 99 is not
// in the native fall table; its enclosing walls do not permit falling.
const roofFalls=Object.freeze({
 r100:Object.freeze({up:['r6',6,29],right:['r6',7,30],down:['r98',25,8],left:['r98',20,3]}),
 r98:Object.freeze({up:['r6',5,29],right:['r6',7,31],down:['r6',6,32],left:['r6',4,31]})
});
const roofDirections={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
function edge(room,x,y,dir,q){
 const row=roofFalls[room]?.[dir],d=roofDirections[dir];
 const m=globalThis.DQ3_CHAPTER_DATA?.rooms?.[room];
 if(!row||!d||!m||!Number.isInteger(x)||!Number.isInteger(y))return null;
 const px=x-d[0],py=y-d[1];
 if(px<0||py<0||px>=m.w||py>=m.h||x< -1||y< -1||x>m.w||y>m.h)return null;
 const rawAt=(a,b)=>globalThis.DQ3Campaign?.tile(room,a,b,q)??(a<0||b<0||a>=m.w||b>=m.h?m.outside:parseInt(m.tileIDs[b].slice(a*2,a*2+2),16));
 const from=m.properties[rawAt(px,py)&31],to=m.properties[rawAt(x,y)&31];
 // An earlier build allowed walking onto sky cells. If a player is
 // already on such a cell, the next outward step may also recover them
 // by applying the same native destination; never enter from a wall.
 if((from&128)||(to&15)!==7)return null;
 return {room:row[0],pos:row.slice(1),dir,cut:'giagaDrop',fall:true};
}
function transition(s){
 if(!s)return null;
 if(s.room==='r6'&&s.x===28&&s.y===6&&restore(s.quest).samanaoGraveStair)return {room:'r95',pos:[23,1],dir:'left',stair:true};
 return edge(s.room,s.x,s.y,s.dir,s.quest);
}
const api=Object.freeze({MIRROR,STAFF,BONE,LOVE,TROLL,TROLL_FLAG,PLACES,OLIVIA,restore,reenter,edits,edge,transition,action,arrest,arrestSpeech,arrestRepeat,escortSpeech,prisonSpeech,prison,residents,nativeSpeech,nativeProfiles});
globalThis.DQ3SamanaoQuest=api;if(typeof module!=='undefined')module.exports=api;
})();
