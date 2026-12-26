/* FC Rev 0A field equipment and item windows. UI state is not persisted. */
(function(g){
'use strict';
const capacity=8, BAG_PAGE=6, categories=['ぶき','よろい','たて','かぶと'];
const actions=['つかう','わたす','すてる'];
const digits=n=>String(Math.max(0,Math.trunc(Number(n)||0))).replace(/[0-9]/g,d=>'０１２３４５６７８９'[+d]);
const equipmentTable=Object.freeze({"ひのきのぼう":[0,2,255,-1],"こんぼう":[0,7,253,-3],"どうのつるぎ":[0,12,253,-6],"せいなるナイフ":[0,14,255,-7],"てつのやり":[0,28,253,-14],"てつのオノ":[0,40,241,-20],"はがねのつるぎ":[0,33,121,-16],"まどうしのつえ":[0,15,10],"どくばり":[0,10,2],"てつのつめ":[0,30,64],"おうごんのつめ":[0,55,64],"とげのむち":[0,18,185],"おおばさみ":[0,48,16],"くさりがま":[0,24,253,-12],"らいじんのけん":[0,95,17],"ふぶきのつるぎ":[0,80,17],"まじんのオノ":[0,90,16],"あまぐものつえ":[0,16,14],"ガイアのつるぎ":[0,48,17],"さざなみのつえ":[0,33,14],"はかいのつるぎ":[0,110,17],"りりょくのつえ":[0,55,14],"ゾンビキラー":[0,65,61],"はやぶさのけん":[0,5,41],"おおかなづち":[0,55,16],"いなずまのけん":[0,85,17],"いかづちのつえ":[0,30,10],"おうじゃのけん":[0,120,1],"くさなぎのけん":[0,63,25],"ドラゴンキラー":[0,77,17],"さばきのつえ":[0,35,12],"ぬののふく":[1,4,255],"けいこぎ":[1,10,200],"かわのよろい":[1,12,61],"はでなふく":[1,28,128],"てつのよろい":[1,25,49],"はがねのよろい":[1,32,17],"まほうのよろい":[1,40,29],"みかわしのふく":[1,20,255],"ひかりのよろい":[1,75,1],"てつのまえかけ":[1,22,32],"ぬいぐるみ":[1,15,255],"ぶとうぎ":[1,23,72],"まほうのほうい":[1,30,12],"みずのはごろも":[1,40,2],"くさりかたびら":[1,20,61],"たびびとのふく":[1,8,191],"あぶないみずぎ":[1,1,255],"こうらのよろい":[1,16,61],"だいちのよろい":[1,50,17],"ドラゴンメイル":[1,45,17],"やいばのよろい":[1,55,17],"てんしのローブ":[1,35,14],"かわのたて":[2,4,189],"てつのたて":[2,12,49],"ちからのたて":[2,40,17],"ゆうしゃのたて":[2,50,1],"せいどうのたて":[2,7,61],"みかがみのたて":[2,30,29],"きんのかんむり":[3,6,191],"てつかぶと":[3,16,29],"ふしぎなぼうし":[3,8,174],"ターバン":[3,8,160],"かわのぼうし":[3,2,191],"てっかめん":[3,25,17]});
// DQIV-inspired prize; this port allows every vocation to equip it.
const liquidShield=Object.freeze([2,60,255]);
const table=()=>g.DQ3NativeGearData||equipmentTable;
// Medal prizes that have no FC record. Original equipment retains its FC data.
// Zenithian equipment is limited by current vocation or Solo's immutable
// historical companion ID. The personal bonus is independent of name/job.
const skyGear=Object.freeze({'てんくうのつるぎ':[350,650],'てんくうのよろい':[320,700],'てんくうのたて':[260,600],'てんくうのかぶと':[180,500]});
const skySolo=id=>id==='allstar-4-0';
const skyEligible=(job,id)=>job==='zenithian'||skySolo(id);
const skyItem=item=>Object.hasOwn(skyGear,item);
const skyPower=(item,id)=>skyGear[item]?.[skySolo(id)?1:0];
const dq6Gear=Object.freeze({'ラミアスのつるぎ':[400,700],'オルゴーのよろい':[320,650],'スフィーダのたて':[260,550],'セバスのかぶと':[180,450]});
const dq6Reck=id=>id==='allstar-6-0';
const dq6Item=item=>Object.hasOwn(dq6Gear,item);
const dq6Eligible=(job,id)=>job==='hero'||job==='vocation-hero'||dq6Reck(id);
const legendItem=item=>skyItem(item)||dq6Item(item);
const legendEligible=(item,job,id)=>skyItem(item)?skyEligible(job,id):dq6Eligible(job,id);
const legendPower=(item,id)=>skyItem(item)?skyPower(item,id):dq6Gear[item]?.[dq6Reck(id)?1:0];
const medalGear=Object.freeze({
 'ほしふるうでわ':[4,0,255],
 'ラミアスのつるぎ':[0,400,0],'オルゴーのよろい':[1,320,0],'スフィーダのたて':[2,260,0],'セバスのかぶと':[3,180,0],
 'てんくうのつるぎ':[0,350,0],'てんくうのよろい':[1,320,0],
 'てんくうのたて':[2,260,0],'てんくうのかぶと':[3,180,0],
 // Third-world bridge equipment: purchasable, not a replacement for unique
 // realm trophies or upgraded Rubiss/Dream swords.
 'せいれいのつるぎ':[0,300,511],'せいれいのよろい':[1,240,511],
 'せいれいのたて':[2,190,511],'せいれいのかぶと':[3,130,511],

 'そうせいのよろい':[1,650,511],'むきゅうのたて':[2,550,511],'てんめいのかぶと':[3,450,511],'てんがいのつるぎ':[0,500,511],
 'ルビスのしんけん':[0,550,255],'ゆめみのしんけん':[0,500,255],'ほしのかけら':[4,0,511],'ときのうでわ':[4,0,511],
 'ゆうしゃのつるぎ':[0,500,511],'ひかりのたいけん':[0,600,511],'ぎんがのつるぎ':[0,450,511],
 'オーロラのつえ':[0,280,511],'さいしゅうおうぎ':[0,350,511],'ハイパーノヴァ':[0,380,511],
 'ゴッドアックス':[0,480,511],'じごくのまそう':[0,470,511],
 'しんわのよろい':[1,600,511],'ウロボロスのたて':[2,500,511],'しんぱんのかぶと':[3,400,511],'ぎんがのうでわ':[4,0,511],'ゆうしゃのうでわ':[4,250,511],
 'ムーのけん':[0,140,511],'ムーのしんけん':[0,320,511],'ムーのたて':[2,72,511],'しんムーのたて':[2,145,511],
 'ルビスのけん':[0,160,255],'ルビスのけん＋':[0,206,255],'ゆめみのけん':[0,220,255],'おうごんのティアラ':[3,50,255],'ごうけつのうでわ':[4,0,255],
 'はかいのてっきゅう':[0,135,33],'ルビーのうでわ':[4,0,255],'しあわせのくつ':[4,0,255],
 'かわのドレス':[1,16,255],'ガーターベルト':[4,4,255],
 'ほのおのゆびわ':[4,0,511],'こおりのゆびわ':[4,0,511],'めざましリング':[4,0,511],'まよけのすず':[4,0,511],
 'ブーメラン':[0,19,163],'やいばのブーメラン':[0,24,161],'シルバートレイ':[2,22,255],
 'ちからのゆびわ':[4,0,255],'インテリめがね':[4,0,255],
 'はやてのリング':[4,0,255],'ふっかつのつえ':[0,40,14],
 'パワーベルト':[4,0,255],'はやてのベスト':[1,52,255],
 'まふうじのつえ':[0,20,14],'もろはのつるぎ':[0,115,17],
 'マジカルスカート':[1,25,255],'とんがりぼうし':[3,21,140],
 'モーニングスター':[0,30,12],'ひかりのドレス':[1,90,255],'ふしぎなボレロ':[1,30,255],
 'いのちのゆびわ':[4,0,255],'めがみのゆびわ':[4,0,255],'ドラゴンテイル':[0,62,177],'しのびのふく':[1,64,232],
 'ほのおのブーメラン':[0,65,161],'しっぷうのバンダナ':[4,0,255],
 'バスターウィップ':[0,77,177],'ドラゴンクロウ':[0,95,64],
 'せいぎのそろばん':[0,122,32],'ドラゴンローブ':[1,94,14],
 'しんぴのビキニ':[1,101,255],'めがみのたて':[2,84,29],
 'グリンガムのむち':[0,118,177],'そうてんのトーガ':[1,132,255],
 'まもののまもり':[4,0,511],'せかいのころも':[1,520,511],'せかいのしるべ':[4,0,511]
});
// SFC/GBC additions. Bit 8 is thief; existing FC masks are unchanged.
const remakeGear=Object.freeze({
 'まほうのビキニ':[1,40,511],'ほほえみのつえ':[0,33,14],
 'ぎんのかみかざり':[3,20,511],'ふうじんのたて':[2,35,505],'カメのこうら':[1,15,162],
 'ルーンスタッフ':[0,40,14],'くろしょうぞく':[1,29,320],'まほうのまえかけ':[1,45,32],
 'ブロンズナイフ':[0,8,386],'チェーンクロス':[0,27,424],
 'ホーリーランス':[0,35,12],'はがねのむち':[0,40,393],
 'パワーナックル':[0,40,320],'バトルアックス':[0,60,16],
 'バスタードソード':[0,105,17],
 'じごくのよろい':[1,65,17],'なげきのたて':[2,35,17],
 'ふこうのかぶと':[3,35,17],'はんにゃのめん':[3,255,255],'せいなるまもり':[4,0,1],
 'ねむりのつえ':[0,30,14],'けんじゃのつえ':[0,50,14],'ゆうわくのけん':[0,50,432],
 'おなべのフタ':[2,2,511],'うろこのたて':[2,12,445],
 'まほうのたて':[2,25,447],'ドラゴンシールド':[2,32,273],'にげにげリング':[4,0,511],
 'おしゃぶり':[4,0,511],'ルーズソックス':[4,5,511],'いしのかつら':[4,15,511],
 'うさぎのしっぽ':[4,0,511],'モヒカンのけ':[4,3,511],'ぎんのロザリオ':[4,4,511],
 'うさみみバンド':[3,15,160],'シルクハット':[3,20,160],'きのぼうし':[3,6,445],
 'はがねのはりせん':[0,31,160],'パーティドレス':[1,40,384],'アサシンダガー':[0,25,258],
 'まじゅうのツメ':[0,95,320],'やみのころも':[1,78,448],
 'くじけぬこころ':[4,0,511],'ヘビメタリング':[4,0,511],'きんのクチバシ':[4,0,511],
 'けがわのフード':[3,10,511],'ステテコパンツ':[1,10,436],'かわのこしまき':[1,24,177],
 'くろずきん':[3,18,320],'おしゃれなスーツ':[1,42,384]
});
const medalBonuses=Object.freeze({
 'ぎんがのうでわ':{attack:400},'ゆうしゃのうでわ':{attack:450},
 'ごうけつのうでわ':{attack:15},'ルビーのうでわ':{defense:3},'しあわせのくつ':{luck:50},'いのちのゆびわ':{vitality:25},'めがみのゆびわ':{intelligence:33},'ちからのゆびわ':{attack:9},'インテリめがね':{intelligence:15},
 'はやてのリング':{agility:22},'にげにげリング':{agility:7},'うさぎのしっぽ':{luck:8},'パワーベルト':{attack:13},
 'はやてのベスト':{agility:30},'しっぷうのバンダナ':{agility:36},
 'くじけぬこころ':{vitality:10},'ヘビメタリング':{agility:10},'きんのクチバシ':{luck:20}
});
const medalWeaponScopes=Object.freeze({
 'ゆめみのしんけん':'all',
 'ハイパーノヴァ':'all',
 'ゆめみのけん':'all','はかいのてっきゅう':'all','とげのむち':'group','ブーメラン':'all','やいばのブーメラン':'all','ほのおのブーメラン':'all',
 'モーニングスター':'group','チェーンクロス':'group','はがねのむち':'group','ドラゴンテイル':'group','バスターウィップ':'group','グリンガムのむち':'group'
});
const accessory=item=>iteminfo(item)?.[0]===4;
function equipAccessory(a,slot){
 const p=clean(a),name=p.items[slot];
 if(!accessory(name)||!wearable(name,iteminfo(name),a))return null;
 const equippedSlots=[...new Set([...p.equippedSlots,slot])];
 return {...p,equippedSlots,equipment:equippedSlots.map(i=>p.items[i])};
}

function removeAccessory(a,slot){
 const p=clean(a),name=p.items[slot];
 if(!accessory(name)||!p.equippedSlots.includes(slot)||(p.cursed||g.DQ3Church?.cursed||[]).includes(name))return null;
 const equippedSlots=p.equippedSlots.filter(i=>i!==slot);
 return {...p,equippedSlots,equipment:equippedSlots.map(i=>p.items[i])};
}
function iteminfo(item){
 if(typeof item!=='string')return null;
 if(item==='はぐメタのたて'||item==='はぐれメタルのたて')return liquidShield;
 const source=table(),key=({'いなづまのけん':'いなずまのけん','いかずちのつえ':'いかづちのつえ'})[item]??item.replace('ずく','づく');
 if(Object.hasOwn(remakeGear,item))return remakeGear[item];
 return Object.hasOwn(source,item)?source[item]:Object.hasOwn(source,key)?source[key]:Object.hasOwn(medalGear,item)?medalGear[item]:null;
}
// One-cycle trophies cannot be discarded; intentional transfer/equip/bag use remain available.
const neverDiscard=new Set(['ラーのかがみ\u2060','こくようせき','こくようのかがみ','せかいのしるべ','ときのすな','まもののまもり','せかいのころも','ふしぎなちず','ようせいのちず','ゆめみのしずく',...Object.keys(skyGear),...Object.keys(dq6Gear),'ゆうしゃのつるぎ', 'ひかりのたいけん', 'ぎんがのつるぎ', 'オーロラのつえ', 'さいしゅうおうぎ', 'ハイパーノヴァ', 'ゴッドアックス', 'じごくのまそう', 'しんわのよろい', 'ウロボロスのたて', 'しんぱんのかぶと', 'ぎんがのうでわ', 'ゆうしゃのうでわ', 'そうせいのよろい', 'むきゅうのたて', 'てんめいのかぶと', 'てんがいのつるぎ', 'ムーのけん', 'ムーのしんけん', 'ムーのたて', 'しんムーのたて','ルビスのしんけん','ゆめみのしんけん','ときのすいしょう','ときのかぎ','ときのうでわ','ルビスのけん','ルビスのけん＋','ゆめみのけん','ゆめのしずく','とうぞくのカギ','まほうのカギ','さいごのカギ','とうぞくのかぎ','まほうのかぎ','さいごのかぎ','まほうのたま','おうのてがみ','くろこしょう','ドラゴンのさとり','はぐれのさとり','てんくうのさとり']);
const gearJob=job=>{
 const native=g.DQ3JobMastery?.gear(job)||job;
 return native==='thief'||native==='monster-wrangler'?'merchant':native;
};
const useTargets=new Set(['やくそう','きずぐすり','どくけしそう','せかいじゅのは','まんげつそう','いのりのゆびわ']);
const isBook=item=>!!g.DQ3GrowthBooks?.lookup(item);
const bagTargets=item=>item==='まほうのせいすい'||useTargets.has(item)||!!g.DQ3FieldStatItems?.lookup(item)||isBook(item);
const gearEffects=Object.freeze({
 'ゆめみのしずく':'こころの　すがたを　うつす',
 'ラミアスのつるぎ':'バイキルト／ついげき',
 'オルゴーのよろい':'ほのおけいげん／ＨＰかいふく',
 'スフィーダのたて':'つめたいいき／マホターン',
 'セバスのかぶと':'そくし・じょうたいいじょう・ＭＰに　つよい',
 'てんくうのつるぎ':'いてつくはどう／ぶつりきょうか',
 'てんくうのよろい':'じゅもん・いきに　つよい',
 'てんくうのたて':'じゅもん・いき／マホカンタ',
 'てんくうのかぶと':'ねむり・こんらん・マヒ・そくしに　つよい',
 'せいれいのたて':'じゅもん・いきを　２５％けいげん',
 'せいれいのよろい':'どく・ねむり・マヒに　つよい',
 'せいれいのしずく':'せんとうでＨＰ３０％　ＭＰ２０％',
 'きずぐすり':'ＨＰ５０％　かいふく',
 'ときのうでわ':'ときをこえる／ときをまもる',
 'まもののまもり':'どく・ねむり・こんらん・マヒに　つよい',
 'せかいのしるべ':'フィールドの　てきが　すこしへる',
 'せかいのころも':'じゅもん・いきを　２５％けいげん',

 'そうせいのよろい':'まいターン　ＨＰかいふく','むきゅうのたて':'じゅもん・いき　５０％へる','てんがいのつるぎ':'しゅびはんぶん　むし・ダウン',
 'ルビスのしんけん':'てきの　よいこうかを　けす','ゆめみのしんけん':'ぜんたいこうげき・ＨＰかいふく','ほしのかけら':'せんとうで　メダパニ',
 'ゆうしゃのつるぎ':'いなずまの　ちから','ひかりのたいけん':'りょうてもち　たてふか','ぎんがのつるぎ':'しゅびりょくを　さげる','ゴッドアックス':'しゅびりょくを　さげる',
 'オーロラのつえ':'じゅもんのいりょくアップ','さいしゅうおうぎ':'かいしんが　でやすい','ハイパーノヴァ':'ぜんたい　いなずまこうげき','じごくのまそう':'しゅびりょくを　むしする',
 'しんわのよろい':'まいターン　ＨＰかいふく','ウロボロスのたて':'じゅもん・いきを　５０％けいげん','ぎんがのうでわ':'こうげきカ　＋４００','ゆうしゃのうでわ':'こうげき＋４５０　しゅび＋２５０','ときのうでわ':'じだいをこえて　ルーラができる',
 'はやぶさのけん':'２かい　こうげき','どくばり':'１ダメージか　いちげき',
 'まじんのオノ':'かいしんやミスが　でやすい','はかいのつるぎ':'のろいで　うごけないことも',
 'りりょくのつえ':'こうげきで　ＭＰをつかう','ドラゴンキラー':'りゅうに　つよい',
 'ゾンビキラー':'ニフラムがきくてきに　つよい','みかわしのふく':'こうげきを　よけやすい',
 'やいばのよろい':'うけたこうげきを　はねかえす','なげきのたて':'なかまにも　ダメージ',
 'じごくのよろい':'じゅもんに　つよいが　のろい',
 'はんにゃのめん':'のろいで　こんらんする','ふこうのかぶと':'うんのよさが　０になる',
 'まほうのよろい':'じゅもんに　つよい','まほうのほうい':'じゅもんに　つよい',
 'みずのはごろも':'じゅもん・ほのおに　つよい','ひかりのよろい':'じゅもん・ほのおに　つよい',
 'ドラゴンメイル':'ほのおに　つよい','ゆうしゃのたて':'ほのお・ふぶきに　つよい',
 'てんしのローブ':'ザキ・ザラキに　つよい','せいなるまもり':'そくしを　ふせぐ',
 'ほのおのゆびわ':'ほのお・イオを　２５％けいげん','こおりのゆびわ':'こおりを　２５％けいげん',
 'めざましリング':'ねむりを　５０％ふせぐ','まよけのすず':'こんらん・ふうじを　５０％ふせぐ',
 'ふしぎなぼうし':'じゅもんのＭＰを　へらす','ふしぎなボレロ':'じゅもんのＭＰを　へらす',
 'ちからのたて':'せんとうで　じぶんをかいふく',
 'まどうしのつえ':'せんとうで　メラ','あまぐものつえ':'せんとうで　マホトーン',
 'さばきのつえ':'せんとうで　バギ','ふぶきのつるぎ':'せんとうで　ヒャダルコ',
 'いなずまのけん':'せんとうで　イオラ','らいじんのけん':'せんとうで　ベギラゴン',
 'くさなぎのけん':'せんとうで　ルカナン','ねむりのつえ':'せんとうで　ラリホー','けんじゃのつえ':'せんとうで　ベホイミ','さざなみのつえ':'せんとうで　マホカンタ','ゆうわくのけん':'せんとうで　メダパニ','チェーンクロス':'グループこうげき','はがねのむち':'グループこうげき','まほうのたて':'じゅもんダメージをへらす','ドラゴンシールド':'ほのお・ふぶきを　ふせぐ','ルビスのけん':'せんとうで　ギガデイン','ルビスのけん＋':'せんとうで　ギガデイン','ゆめみのけん':'ぜんたいこうげき・みかたのＨＰかいふく','いのちのゆびわ':'たいりょく＋２５／１ほでＨＰ＋１','まふうじのつえ':'せんとうで　マホトーン','マジカルスカート':'こうげきじゅもんに　つよい','モーニングスター':'てき１グループをこうげき','ひかりのドレス':'じゅもんと　いきに　つよい','ふっかつのつえ':'せんとうで　ザオラル','しんぴのビキニ':'５ほで　HPが１かいふく','せいぎのそろばん':'しょうにんが　Gをかぞえる','とげのむち':'てき１グループをこうげき','やいばのブーメラン':'てきぜんたいをこうげき','ドラゴンテイル':'１グループ・りゅうに　つよい','しのびのふく':'こうげきを　よけやすい','ほのおのブーメラン':'ぜんたいに　ほのおのこうげき','バスターウィップ':'てき１グループをこうげき','ドラゴンクロウ':'りゅうに　つよい','ドラゴンローブ':'ほのお・ふぶきを　へらす','めがみのたて':'じゅもんと　いきに　つよい','グリンガムのむち':'てき１グループをこうげき','そうてんのトーガ':'じゅもん・どく・ねむり・マヒに つよい','ほしふるうでわ':'すばやさが　２ばい','いかづちのつえ':'せんとうで　ベギラマ','おうじゃのけん':'せんとうで　バギクロス', 'おうごんのつめ':'もっていると　てきがふえる','ひかりのよろい':'じゅもん・いきに　つよくＨＰかいふく','ゆうしゃのたて':'いきに　つよい','はかいのつるぎ':'かいしん・のろいで　うごけないことも','もろはのつるぎ':'のろい・こうげきの　はんどう','じごくのよろい':'じゅもんに　つよいが　のろい','なげきのたて':'なかまにも　ダメージ','ふこうのかぶと':'うんのよさが　０になる','はんにゃのめん':'のろいで　こんらんする','にげにげリング':'すばやさ＋７／のろいあり','いしのかつら':'しゅび＋１５／のろいあり','まほうのまえかけ':'じゅもんダメージをへらす','ほほえみのつえ':'てきを　ほほえませる','うさぎのしっぽ':'うんのよさ＋８','アサシンダガー':'ときどき　てきをいちげきでたおす','やみのころも':'こうげきを４ぶんの１で　よける','しあわせのくつ':'うん＋５０／あるくと　けいけんち','めがみのゆびわ':'かしこさ＋３３／あるくとＭＰかいふく'});
function equipmentBonuses(equipment=[],job,id,sex){
 const originalJob=job;job=gearJob(job);
 let attack=0,defense=0,agility=0,intelligence=0,vitality=0,luck=0;
 const used=new Set(),allowedGear=(equipment||[]).filter(item=>{
  const row=iteminfo(item);
  return !!row&&(typeof originalJob!=='string'||(sex===undefined?itemAllowed(item,row,originalJob,id):wearable(item,row,{job:originalJob,id,sex})))&&(!legendItem(item)||legendEligible(item,originalJob,id));
 });
 const mainWeapon=allowedGear.find(item=>iteminfo(item)?.[0]===0);
 for(const item of allowedGear){
  const row=iteminfo(item);
  if(row[0]!==4&&used.has(row[0])||row[0]===2&&twoHanded(mainWeapon))continue;
  const power=legendItem(item)?legendPower(item,id):row[0]===0&&job==='fighter'&&Number.isInteger(row[3])?row[3]:row[1];
  if(row[0]!==4)used.add(row[0]);if(row[0]===0)attack+=power;else defense+=power;
  const extra=medalBonuses[item];
  attack+=extra?.attack??0;defense+=extra?.defense??0;luck+=extra?.luck??0;agility+=extra?.agility??0;intelligence+=extra?.intelligence??0;vitality+=extra?.vitality??0;
 }
 return {attack,defense,...(agility?{agility}:{}),...(intelligence?{intelligence}:{}),...(vitality?{vitality}:{}),...(luck?{luck}:{})};
}
function allowed(row,job){
 job=gearJob(job);
 if(!row)return false;
 if(row[2]==null)return true;
 const jobs=['hero','mage','cleric','sage','warrior','merchant','fighter','jester'];
 const idx=jobs.indexOf(job);return idx<0||!!(row[2]&(1<<idx));
}
const sexRestrictedGear=new Set(['ゆうわくのけん','あぶないみずぎ','まほうのみずぎ','まほうのビキニ','ぎんのかみかざり','かわのドレス','ガーターベルト','マジカルスカート','しんぴのビキニ','ひかりのドレス','ルーズソックス','うさみみバンド','パーティドレス']);
const maleRestrictedGear=new Set(['シルクハット','ステテコパンツ','おしゃれなスーツ','きんのクチバシ']);
function itemAllowed(item,row,job,id){
 if(legendItem(item))return legendEligible(item,job,id);
 if(!Object.hasOwn(remakeGear,item))return allowed(row,job);
 const base=g.DQ3JobMastery?.gear(job)||job;
 const jobs=['hero','mage','cleric','sage','warrior','merchant','fighter','jester','thief'];
 const i=jobs.indexOf(base==='monster-wrangler'?'merchant':base);
 return i>=0&&!!(row[2]&(1<<i));
}
const wearable=(item,row,a)=>itemAllowed(item,row,a.job,a.id)&&(!sexRestrictedGear.has(item)||a.sex==='female')&&(!maleRestrictedGear.has(item)||a.sex==='male');
const twoHanded=item=>item==='ひかりのたいけん';
function clean(p){
 const items=(p.items??p.equipment??[]).filter(v=>typeof v==='string').slice(0,capacity);
 const equipped=[];
 if(Array.isArray(p.equippedSlots)){
  for(const v of p.equippedSlots)if(Number.isInteger(v)&&v>=0&&v<items.length&&!equipped.includes(v))equipped.push(v);
 }else{
  for(const item of p.equipment||[]){
   const i=items.findIndex((v,k)=>v===item&&!equipped.includes(k));
   if(i>=0)equipped.push(i);
  }
 }
 // Legacy books can contain duplicated, incompatible or stale equipment
 // indices. Repair equip flags only; never delete the owner's held items.
 const categoriesUsed=new Set(),permitted=[];
 for(const i of equipped){
  const name=items[i],row=iteminfo(name);if(!row||!Number.isInteger(row[0])||row[0]<0||row[0]>4)continue;
  if(typeof p.job==='string'&&!(p.sex===undefined?itemAllowed(name,row,p.job,p.id):wearable(name,row,p)))continue;
  if(row[0]!==4&&categoriesUsed.has(row[0]))continue;
  if(row[0]!==4)categoriesUsed.add(row[0]);permitted.push(i);
 }
 const slots=permitted.some(i=>twoHanded(items[i]))?permitted.filter(i=>iteminfo(items[i])?.[0]!==2):permitted;
 return {...p,items,equippedSlots:slots,equipment:slots.map(i=>items[i]),stats:p.stats?{...p.stats}:undefined};
}
function remove(from,index){const p=clean(from);p.items.splice(index,1);p.equippedSlots=p.equippedSlots.filter(i=>i!==index).map(i=>i>index?i-1:i);p.equipment=p.equippedSlots.map(i=>p.items[i]);return p;}
function strongestHeld(p){
 const jobs=['hero','mage','cleric','sage','warrior','merchant','fighter','jester'];
 const job=gearJob(p.job);
 if(!jobs.includes(job)||!Array.isArray(p.items)||p.items.length>8||p.items.some(x=>typeof x!=='string'))return p;
 const old=clean(p).equippedSlots,keep=new Set(),lock=new Set(),best=new Map();
 const bad=new Set(['はかいのつるぎ','もろはのつるぎ','じごくのよろい','なげきのたて','ふこうのかぶと','はんにゃのめん','にげにげリング','いしのかつら',...(Array.isArray(p.cursed)?p.cursed:[])]);
 const valid=r=>Array.isArray(r)&&Number.isInteger(r[0])&&r[0]>=0&&r[0]<4&&Number.isInteger(r[1]);
 for(const i of old){
  const item=p.items[i],r=iteminfo(item);
  if(bad.has(item)){
   if(!valid(r)){keep.add(i);continue;}
   keep.add(i);lock.add(r[0]);
  }else if(!valid(r))keep.add(i);
 }
 p.items.forEach((item,i)=>{
  const r=iteminfo(item);if(!valid(r)||lock.has(r[0])||bad.has(item)||!wearable(item,r,p))return;
  const n=legendItem(item)?legendPower(item,p.id):r[0]===0&&job==='fighter'&&Number.isInteger(r[3])?r[3]:r[1],prior=best.get(r[0]);
  if(n<0||(n===0&&!old.includes(i))||twoHanded(item)&&lock.has(2))return;
  if(!prior||n>prior.n||n===prior.n&&old.includes(i)&&!old.includes(prior.i))best.set(r[0],{n,i});
 });
 if(twoHanded(p.items[best.get(0)?.i]))best.delete(2);
 for(const {i} of best.values())keep.add(i);
 const equippedSlots=[...old.filter(i=>keep.delete(i)),...keep];
 return equippedSlots.length===old.length&&equippedSlots.every((i,k)=>i===old[k])?p:{...p,equippedSlots,equipment:equippedSlots.map(i=>p.items[i])};
}
function create(cfg={}){
 let party=[],mode='closed',operation='items',ownerIndex=0,row=0,act=0,recipient=0,category=0,notice=null,resumeNotice=null;
 let proposed=null,parts=new Set(),partIndex=0,typed=null, externalNotice=false,noticeMode=null,bagRow=0,bagBack='owner',bagGiveBack='bag',recipientBack=0;
 const bagEnabled=()=>operation==='items'&&typeof cfg.getReserve==='function'&&typeof cfg.onReserveMove==='function';
 const bag=()=>bagEnabled()?cfg.getReserve():[];
 const bagOption={id:'reserve',name:'ふくろ'};
 const recipients=(reserveTarget=false)=>[...party.map(p=>({id:p.id,name:p.name||p.id})),...(reserveTarget&&bagEnabled()?[bagOption]:[])];
 const reasonText={protected:'たいせつなものは　わたせない。',equipped:'そうびを　はずしてから。','member-full':'もちものが　いっぱいです。','stack-full':'これいじょうは　はいらない。',slot:'うつせる　どうぐが　ない。'};
 const ready=()=>!typed||typed.done();
 const fresh=()=>{party=(cfg.getParty?.()||[]).slice(0,4).map(clean);};
 const owner=()=>party[ownerIndex];
 const active=()=>owner()?.items[row]||null;
 const choices=()=>owner()?.items.map((item,slot)=>({item,slot,record:iteminfo(item)}))
   .filter(v=>v.record?.[0]===category&&wearable(v.item,v.record,owner())&&!(category===2&&owner().equipment.some(twoHanded))&&!(twoHanded(v.item)&&owner().equippedSlots.some(i=>iteminfo(owner().items[i])?.[0]===2&&owner().cursed?.includes(owner().items[i]))))
   .concat({item:'なにももたない',slot:-1,record:null})||[{item:'なにももたない',slot:-1}];
 const slotAt=(a,i)=>a.equippedSlots.find(n=>iteminfo(a.items[n])?.[0]===i);
 const partChanges=i=>proposed&&slotAt(owner(),i)!==slotAt(proposed,i);
 const chosenProposal=()=>{
  const a=owner();if(!proposed||!a)return a;
  const part=i=>iteminfo(a.items[i])?.[0];
  const keep=new Set([...a.equippedSlots.filter(i=>!parts.has(part(i))),...proposed.equippedSlots.filter(i=>parts.has(part(i)))]);
  const selected=[...a.equippedSlots.filter(i=>keep.delete(i)),...keep];
  const equippedSlots=clean({...a,equippedSlots:selected}).equippedSlots;
  return equippedSlots.length===a.equippedSlots.length&&equippedSlots.every((i,k)=>i===a.equippedSlots[k])?a:
   {...a,equippedSlots,equipment:equippedSlots.map(i=>a.items[i])};
 };
 const proposalRows=()=>{
  if(!proposed)return [];
  const x=chosenProposal(),list=x.equippedSlots.map(i=>x.items[i]);
  const rows=categories.map((category,i)=>({category,item:x.items[slotAt(x,i)]||'なし',change:partChanges(i),selected:parts.has(i)&&partChanges(i)}));
  for(const item of list)if(!categories[iteminfo(item)?.[0]])rows.push({category:'そのほか',item});
  return rows;
 };
 const status=(a=owner())=>{const cap=a?.thirdWorldUnlocked===true?1999:Infinity;return a?{attack:Math.min(cap,Math.max(0,Number(a.stats?.str||0)+equipmentBonuses(a.equipment,a.job,a.id).attack)),
  defense:Math.min(cap,Math.floor(Number(a.stats?.agi||0)/2)+equipmentBonuses(a.equipment,a.job,a.id).defense)}:null;};
 const cursedPrior=(a,cur)=>a.equippedSlots.find(i=>iteminfo(a.items[i])?.[0]===category&&i!==cur.slot&&a.cursed?.includes(a.items[i]));
 const candidateSlots=(a,cur)=>[...a.equippedSlots.filter(i=>iteminfo(a.items[i])?.[0]!==category&&!(twoHanded(cur.item)&&iteminfo(a.items[i])?.[0]===2)),...(cur.slot>=0?[cur.slot]:[])];
 const preview=()=>{
  const a=owner(),cur=mode==='equip'?choices()[row]:null;
  return cfg.equipmentExtras===true&&a&&cur&&cursedPrior(a,cur)===undefined?status(clean({...a,equippedSlots:candidateSlots(a,cur)})):null;
 };
 const transferPreview=()=>{
  const item=mode==='bagRecipient'?bag()[bagRow]?.item:active();
  const dest=party[recipient];
  const p=['recipient','bagRecipient'].includes(mode)&&dest&&(mode==='bagRecipient'||recipient!==ownerIndex)?shopPreview(item,[dest]):null;
  const trait=g.DQ3FieldStatus?.medalPersonality(item);
  return p?{...p,effect:gearEffects[item]||(trait?'せいかくが　'+trait+'に':null)}:null;
 };
 function view(){
   return {mode,operation,owner:owner()?.id??null,ownerIndex,row,action:act,recipient,category,
    items:[...(owner()?.items||[])],...(bagEnabled()?{bag:bag().map(r=>({...r})),bagRow,ownerChoices:recipients(),recipientChoices:recipients(mode==='recipient'&&recipient===party.length)}:{}),equipment:[...(owner()?.equipment||[])],equippedSlots:[...(owner()?.equippedSlots||[])],
    party:party.map(x=>({id:x.id,name:x.name||x.id})),choices:operation==='equip'?choices():[],notice:notice?[...notice]:null,transferPreview:transferPreview(),values:status(),...(cfg.equipmentExtras===true&&operation==='equip'?{preview:preview(),...(['equipConfirm','equipParts'].includes(mode)?{proposal:proposalRows(),proposalValues:status(chosenProposal()),partIndex,yesNo:mode==='equipConfirm'}: {})}: {})};
 }
 function commit(next){const output=next.map(clean);if(cfg.onCommit?.(output)===false)return false;party=output;return true;}
 function open(which='items'){
  fresh();operation=which==='equip'?'equip':'items';ownerIndex=row=act=recipient=category=bagRow=recipientBack=0;bagBack='owner';
  proposed=null;notice=null;typed=null;externalNotice=false;mode='owner';return view();
 }
 function close(back=false){
  mode='closed';proposed=null;notice=null;typed=null;externalNotice=false;cfg.onClose?.(back);return view();
 }
 function inform(lines,go=close){
  notice=lines;resumeNotice=go;noticeMode=mode;mode='notice';externalNotice=typeof cfg.onMessage==='function';
  if(externalNotice)cfg.onMessage(lines,()=>{
   if(mode!=='notice')return;
   notice=null;externalNotice=false;
   go();
  });
  else{typed=g.DQ3DialogueTiming?.create({instant:cfg.fastText===true});typed?.sync('items',lines);}
  return view();
 }
 function tick(frames=1){typed?.tick(frames);}
 function selectEquip(cat=category){
  category=cat;const all=choices();
  const eq=owner().equippedSlots.find(i=>iteminfo(owner().items[i])?.[0]===category);
  row=all.findIndex(a=>a.slot===eq);
  if(row<0)row=all.length-1;mode='equip';return view();
 }
 function reserveMove(direction,next){
  const withdrawing=direction==='withdraw';
  const from=owner(),dest=party[next],stack=bag()[bagRow];
  if(withdrawing&&(!stack||!dest))return view();
  const back=()=>{if(withdrawing){mode='bag';bagRow=Math.max(0,Math.min(bagRow,bag().length-1));}
    else{mode=owner()?.items.length?'item':'owner';row=Math.max(0,Math.min(row,(owner()?.items.length||0)-1));}return view();};
  const response=cfg.onReserveMove({direction,owner:withdrawing?dest.id:from.id,slot:withdrawing?bagRow:row});
  if(!response?.ok)return inform([reasonText[response?.reason]||'しかし　なにも　おこらなかった！'],()=>{
    if(withdrawing){mode='bagRecipient';return view();}mode='recipient';return view();
  });
  fresh();
  return inform(withdrawing?['ふくろから　'+response.item+'を',dest.name+'に　わたした。']:[from.name+'は　'+response.item+'を','ふくろに　いれた。'],back);
 }
 function give(next){
  if(next===party.length&&bagEnabled())return reserveMove('deposit',next);
  if(next===ownerIndex||party.length<=1)return inform([owner().name+'は　わたすふりをしたが','けっきょく　じぶんで　もった。']);
  const dest=party[next];
  if(!dest||dest.items.length>=capacity)return inform(['しかし　'+(dest?.name||'')+'は　これいじょう','ものを　もてない。']);
  if(owner().equippedSlots.includes(row)&&owner().cursed?.includes(active()))return inform(['のろいで　'+active()+'が','からだから　はずれない！']);
  const item=active(),all=party.slice();
  all[ownerIndex]=remove(owner(),row);all[next]={...dest,items:[...dest.items,item]};
  if(!commit(all))return inform(['しかし　なにも　おこらなかった！']);
  return inform([owner().name+'は　'+item+'を',dest.name+'に　てわたした。']);
 }
 function useReserve(next){
  const stack=bag()[bagRow];if(!stack)return view();
  const result=cfg.onReserveUse?.({item:stack.item,slot:bagRow,target:party[next]?.id});
  if(result===true){mode='closed';return view();}
  if(result==='submenu')return view();
  return inform(['ここでは　それは','つかえない。'],()=>{mode='bagAction';return view();});
 }
 function discard(){
  const item=active();
  if(neverDiscard.has(item)||cfg.protectedItems?.includes(item)||cfg.canDiscard?.({item,owner:owner().id})===false)
   return inform(['それを　すてるなんてとんでもない！']);
  if(owner().equippedSlots.includes(row)&&owner().cursed?.includes(item))return inform(['のろいで　'+item+'が','からだから　はずれない！']);
  const all=party.slice();all[ownerIndex]=remove(owner(),row);
  if(!commit(all))return inform(['しかし　なにも　おこらなかった！']);
  return inform([owner().name+'は　'+item+'を','なげすてた。']);
 }
 function use(next=ownerIndex){
  if((owner().stats?.hp===0||owner().status==='dead')&&!g.DQ3FieldStatItems?.lookup(active()))return inform([owner().name+'は　しんでいるので','どうぐを　つかえない。']);
  if(owner().status==='paralyzed')return inform([owner().name+'は　うごけないので','どうぐを　つかえない。']);
  const effective={owner:owner().id,item:active(),slot:row,target:party[next]?.id??owner().id};
  const used=cfg.onUse?.(effective);
  if(used===true){mode='closed';return view();}
  if(used==='submenu')return view();
  return inform(['しかし　なにも　おこらなかった！']);
 }
 function chooseEquip(){
  const cur=choices()[row];
  if(!cur)return view();
  const a=owner();
  const prior=a.equippedSlots.find(i=>iteminfo(a.items[i])?.[0]===category);
  if(prior!==undefined&&prior!==cur.slot&&a.cursed?.includes(a.items[prior]))
   return inform(['のろいで　'+a.items[prior]+'が','からだから　はずれない！'],()=>selectEquip());
  const equippedSlots=candidateSlots(a,cur);
  const next=party.slice();
  next[ownerIndex]={...a,equippedSlots};
  if(!commit(next))return inform(['しかし　なにも　おこらなかった！'],()=>selectEquip());
  if(category<3)return selectEquip(category+1);
  mode='equipResult';return view();
 }
 function cancelProposal(){proposed=null;parts.clear();mode='owner';return view();}
 function offerStrongest(){
  const a=owner();if(!a)return view();
  if(a.stats?.hp===0||a.status==='dead')return inform([a.name+'は　しんでいるので','そうびできない。'],()=>{mode='owner';return view();});
  proposed=strongestHeld(a);
  if(proposed===a){proposed=null;return inform(['そうびは　かわりません。'],()=>{mode='owner';return view();});}
  parts=new Set([0,1,2,3]);partIndex=0;act=1;mode='equipConfirm';return view();
 }
 function chooseStrongest(){
  if(!proposed||act!==0)return cancelProposal();
  const chosen=chosenProposal(),a=owner(),next=party.slice();next[ownerIndex]=chosen;proposed=null;parts.clear();
  if(chosen!==a&&!commit(next))return inform(['しかし　なにも　おこらなかった！'],cancelProposal);
  mode='equipResult';return view();
 }
 const confirm=(dialogue=false)=>cfg.onSound?.(dialogue?'dialogue-confirm':'confirm');
 function input(k){
  if(mode==='closed')return view();
  if(mode==='notice'){
   if(!externalNotice&&(k==='a'||k==='b')&&ready()){if(k==='a')confirm();const next=resumeNotice;notice=null;typed=null;return next();}
   return view();
  }
  const delta=k==='up'?-1:k==='down'?1:0,clip=(n,count)=>Math.max(0,Math.min(Math.max(0,count-1),n+delta));
  if(bagEnabled()){
   if(k==='right'&&['owner','item'].includes(mode)){bagBack=mode;mode='bag';bagRow=Math.max(0,Math.min(bagRow,bag().length-1));return view();}
   if(mode==='recipient'){
    if(k==='right'&&recipient<party.length){recipientBack=recipient;recipient=party.length;return view();}
    if((k==='left'||k==='up')&&recipient===party.length){recipient=recipientBack;return view();}
    if(k==='down'&&recipient===party.length)return view();
   }
   if((k==='left'||k==='b')&&mode==='bagTarget'){mode='bagAction';return view();}
   if((k==='left'||k==='b')&&mode==='bagRecipient'){mode=bagGiveBack;return view();}
   if((k==='left'||k==='b')&&mode==='bagAction'){mode='bag';return view();}
   if(mode==='bag'&&(k==='left'||k==='right')){
    const count=Math.max(1,Math.ceil(bag().length/BAG_PAGE));
    // Left at the first page returns to the native person/item list. On
    // subsequent pages it retains its existing previous-page operation.
    if(k==='left'&&bagRow<BAG_PAGE){mode=bagBack;return view();}
    if(count>1)bagRow=((Math.floor(bagRow/BAG_PAGE)+(k==='right'?1:-1)+count)%count)*BAG_PAGE;
    return view();
   }
  }
  if(k==='right'&&mode==='owner'&&operation==='equip'&&cfg.equipmentExtras===true)return offerStrongest();
  if(k==='left'&&mode==='equipConfirm'){mode='equipParts';return view();}
  if((k==='b'||k==='right')&&mode==='equipParts'){mode='equipConfirm';act=1;return view();}
  if(k==='b'){
   if(cfg.stepBack&&operation==='items'){
    if(mode==='bag'){mode=bagBack;return view();}
    if(mode==='item'){mode='owner';return view();}
    if(mode==='action'){mode='item';return view();}
    if(mode==='recipient'||mode==='target'){mode='action';return view();}
    if(mode==='owner')return close(true);
   }
   // Native inventory cancels the whole field menu; equipment can
   // step back through already confirmed categories without undoing them.
   if(mode==='equipConfirm')return cancelProposal();
   if(mode==='equip'&&category>0)return selectEquip(category-1);
   if(cfg.stepBack&&operation==='equip'){
    if(mode==='equip'||mode==='equipResult'){mode='owner';return view();}
    if(mode==='owner')return close(true);
   }
   return close();
  }
  if(delta){
   if(mode==='owner')ownerIndex=clip(ownerIndex,party.length);
   else if(mode==='item')row=clip(row,owner().items.length);
   else if(mode==='action'||mode==='bagAction')act=clip(act,mode==='bagAction'?2:actions.length);
   else if(mode==='recipient'||mode==='target'||mode==='bagRecipient'||mode==='bagTarget')recipient=clip(recipient,party.length);
   else if(mode==='bag'){
    const first=Math.floor(bagRow/BAG_PAGE)*BAG_PAGE;
    bagRow=Math.min(Math.max(first,Math.min(bag().length-1,first+BAG_PAGE-1)),Math.max(first,bagRow+delta));
   }
   else if(mode==='equip')row=clip(row,choices().length);
   else if(mode==='equipConfirm')act=clip(act,2);
   else if(mode==='equipParts')partIndex=clip(partIndex,4);
   return view();
  }
  if(k!=='a')return view();
  if(mode==='owner'){
   if(!owner())return close();
   if(operation==='equip'){
    if(owner().stats?.hp===0||owner().status==='dead'){confirm(true);return inform([owner().name+'は　しんでいるので','そうびできない。'],()=>{mode='owner';return view();});}
    confirm();return selectEquip(0);
   }
   if(!owner().items.length){confirm(true);return inform([owner().name+'は','まだ　どうぐを　もっていない。'],()=>{mode='owner';return view();});}
   confirm();row=0;mode='item';
  } else if(mode==='item'){
   if(!active())return view();confirm();act=0;mode='action';
  } else if(mode==='action'){
   if(act===0){
    if((party.length>1&&(useTargets.has(active())||isBook(active())))||['やくそう','きずぐすり','どくけしそう'].includes(active())){confirm();recipient=0;mode='target';return view();}
    confirm(true);return use();
   }
   if(act===1){
    if(party.length<2&&!bagEnabled()){confirm(true);return give(ownerIndex);}
    confirm();recipient=0;mode='recipient';
   }else {confirm(true);return discard();}
  }else if(mode==='recipient'){confirm(true);return give(recipient);}
  else if(mode==='bag'){
   const stack=bag()[bagRow];
   if(!stack)return view();
   if(cfg.onReserveUse){confirm();act=0;mode='bagAction';return view();}
   confirm();recipient=Math.min(ownerIndex,party.length-1);mode='bagRecipient';bagGiveBack='bag';
  }else if(mode==='bagAction'){
   const stack=bag()[bagRow];if(!stack){mode='bag';return view();}
   if(act===0){
    if(party.length>1&&bagTargets(stack.item)){confirm();recipient=0;mode='bagTarget';return view();}
    confirm(true);return useReserve(recipient);
   }
   confirm();recipient=Math.min(ownerIndex,party.length-1);mode='bagRecipient';bagGiveBack='bagAction';
  }else if(mode==='bagRecipient'){confirm(true);return reserveMove('withdraw',recipient);}
  else if(mode==='bagTarget'){confirm(true);return useReserve(recipient);}
  else if(mode==='target'){confirm(true);return use(recipient);}
  else if(mode==='equipConfirm'){confirm();return chooseStrongest();}
  else if(mode==='equipParts'&&partChanges(partIndex)){confirm();if(parts.has(partIndex))parts.delete(partIndex);else parts.add(partIndex);return view();}
  else if(mode==='equip'&&choices()[row]){confirm();return chooseEquip();}
  else if(mode==='equipResult'){confirm();return close();}
  return view();
 }
 function draw(first,arg){
  if(mode==='closed')return;
  const renderer=arg||first,{box:boxFn,windowBox,text,cursor}=renderer;
  const box=boxFn||windowBox;
  if(!box||!text||!cursor)return;
  const person=(x,y,title,sel,recipient=false,includeBag=false)=>{const off=recipient?16:24;
   const list=recipients(includeBag);
   box(x,y,recipient?64:80,16+16*list.length,title);
   list.forEach((p,i)=>text(p.name||p.id,x+off,y+16+16*i));
   if(list.length)cursor(x+off-8,y+16+16*sel);
  };
  const itemList=(rs,req,title)=>{const w=Math.max(80,...rs.map(v=>24+8*Array.from(v.item).length)),x=(operation==='equip'?232:224)-w;
   box(x,16,w,16+16*rs.length,title);
   rs.forEach((v,i)=>{
    if(owner().equippedSlots.includes(v.slot))text('E',x,32+16*i);
    text(v.item,x+16,32+16*i);
   });if(rs.length)cursor(x+8,32+16*req);
  };
  const realMode=mode==='notice'?(['bag','bagAction','bagRecipient','bagTarget'].includes(noticeMode)?noticeMode:operation==='equip'?'equipResult':owner()?.items.length?'action':'owner'):mode;
  if(['bag','bagAction','bagRecipient','bagTarget'].includes(realMode)){
   const rows=bag(),first=Math.floor(bagRow/BAG_PAGE)*BAG_PAGE,display=rows.slice(first,first+BAG_PAGE);
   box(64,48,168,128,'ふくろ');
   renderer.pageCounter?.(216,48,first/BAG_PAGE,Math.ceil(rows.length/BAG_PAGE));

   if(!display.length)text('なにも　ない。',80,64);
   display.forEach((r,i)=>{
    const yy=64+16*i;
    text(Array.from(r.item).slice(0,14).join(''),88,yy);
    text(digits(r.count).padStart(2,'　'),200,yy);
    if(first+i===bagRow)cursor(72,yy);
   });
   if(realMode==='bagRecipient'||realMode==='bagTarget')person(0,16,'だれに',recipient,true);
   if(realMode==='bagRecipient')drawTransfer(transferPreview(),{box,text});
   if(realMode==='bagAction'){
    box(152,0,72,48);text('つかう',168,16);text('わたす',168,32);cursor(160,16+16*act);
   }
   return;
  }
  if(operation==='equip'){
   person(32,64,'そうび',ownerIndex);
   if(realMode==='equipConfirm'||realMode==='equipParts'){
    const rows=proposalRows().slice(0,5),from=status(),to=status(chosenProposal()),n=v=>digits(v).padStart(3,'　');
    box(24,8,208,16+16*rows.length,'さいきょう');
    rows.forEach(({category,item,selected},i)=>{text(category,40,24+16*i);if(selected)text('E',88,24+16*i);text(item,104,24+16*i);});
    box(24,104,208,48,'そうびご');
    text('こうげきカ　'+n(from.attack)+'→'+n(to.attack),40,120);
    text('　しゅびカ　'+n(from.defense)+'→'+n(to.defense),40,136);
    box(24,152,144,64);
    if(realMode==='equipParts'){
     cursor(32,24+16*partIndex);
     text('Ａで　ぶいをきりかえ',32,168);text('みぎで　かくにん',32,184);
    }else{
     text('こちらの　そうびに',32,168);text('かわります。',32,184);text('よろしいですか？',32,200);
     box(176,152,56,48);text('はい',192,168);text('いいえ',192,184);cursor(184,168+16*act);
     text('ひだり：ぶいを　えらぶ',40,224);
    }
   }
   if(realMode==='equip'||realMode==='equipResult'){
    const z=status(),q=realMode==='equip'?preview():null;
    if(q&&z){
     const wide=owner()?.thirdWorldUnlocked===true,n=v=>digits(v).padStart(wide?4:3,'　'),y=wide?184:16;
     box(16,y,wide?144:128,48,'そうびご');
     text('こうげきカ'+n(z.attack)+'→'+n(q.attack),24,y+16);
     text('　しゅびカ'+n(z.defense)+'→'+n(q.defense),24,y+32);
    }else{const wide=owner()?.thirdWorldUnlocked===true;box(48,32,wide?112:96,48);
     if(z){text('こうげきカ：'+digits(z.attack).padStart(wide?4:3,'　'),64,48);text('　しゅびカ：'+digits(z.defense).padStart(wide?4:3,'　'),64,64);}
    }
    if(realMode==='equip')itemList(choices(),row,categories[category]);
   }
  }else{
   person(80,48,'どうぐ',ownerIndex);
   if(['item','action','recipient','target'].includes(realMode))itemList(owner().items.map((item,slot)=>({item,slot})),Math.min(row,owner().items.length-1));
   if(['action','recipient','target'].includes(realMode)){
    box(32,96,48,64,'どうする');actions.forEach((name,i)=>text(name,48,112+16*i));cursor(40,112+16*act);
   }
   if(realMode==='recipient'||realMode==='target')person(32,16,'だれに',recipient,true,realMode==='recipient'&&recipient===party.length);
   if(realMode==='recipient')drawTransfer(transferPreview(),{box,text});
  }
  if(notice&&!externalNotice){box(48,144,160,80);(typed?.lines()||notice).slice(0,4).forEach((s,i)=>text(s,56,160+i*16));}
 }
 return Object.freeze({open,view,input,tick,draw,close});
}
// Read-only equipment comparison for stocked shop rows; no purchase or equip.
function shopPreview(item,party=[]){
 const row=iteminfo(item),bangle=item==='ほしふるうでわ';
 if(!bangle&&(!row||!Number.isInteger(row[0])||row[0]<0||row[0]>3))return null;
 const stat=!bangle&&row[0]===0?'attack':'defense';
 const rows=party.slice(0,4).map(a=>{
  const eq=Array.isArray(a.equippedSlots)?clean(a).equipment:[...(a.equipment||[])];
  const identical=eq.includes(item), prior=bangle?undefined:eq.find(v=>iteminfo(v)?.[0]===row[0]);
  const eligible=bangle||wearable(item,row,a);
  const locked=!identical&&((!!prior&&(a.cursed||[]).includes(prior))||twoHanded(item)&&eq.some(v=>iteminfo(v)?.[0]===2&&(a.cursed||[]).includes(v))||row?.[0]===2&&eq.some(twoHanded));
  const old=equipmentBonuses(eq,a.job,a.id), next=bangle?old:equipmentBonuses([...eq.filter(v=>iteminfo(v)?.[0]!==row[0]),item],a.job,a.id);
  const strength=a.stats?.str??a.str, agility=a.stats?.agi??a.agi;
  const cap=a.thirdWorldUnlocked===true?1999:Infinity;
  const base=stat==='attack'?strength:Number.isFinite(agility)?Math.floor(agility/2):null;
  const difference=bangle?identical?0:Number.isFinite(agility)?Math.floor(Math.min(a.thirdWorldUnlocked===true?999:255,agility*2)/2)-Math.floor(agility/2):null
   :Number.isFinite(base)?Math.min(cap,Math.max(0,base+next[stat]))-Math.min(cap,Math.max(0,base+old[stat])):next[stat]-old[stat];
  return {id:a.id,name:a.name||a.id,eligible,locked,delta:eligible&&!locked?difference:null};
 });
 return rows.length?{item,stat,rows}:null;
}
function drawTransfer(preview,{box,text}){
 if(!preview)return;
 const r=preview.rows[0],stat=preview.stat==='attack'?'こうげきカ':'しゅびカ';
 const label=!r.eligible?'そうびできない':r.locked?'のろいで　かえられない':r.delta==null?'そうびできる':stat+'　'+(r.delta===0?'かわらない':digits(Math.abs(r.delta))+(r.delta>0?'ふえる':'へる'));
 box(24,184,208,preview.effect?48:32,'そうびしたとき');
 text(label,40,200);
 if(preview.effect)text(preview.effect,40,216);
}
function drawShopPreview(preview,{box,text,sign}){
 if(!preview)return;
 box(160,48,88,16+16*preview.rows.length,preview.stat==='attack'?'こうげき':'しゅび');
 preview.rows.forEach(({name,eligible,locked,delta},i)=>{
  const y=64+i*16,label=!eligible?'だめ':locked?'のろい':delta==null?'－':(delta>0?'＋':delta<0?'－':'')+digits(Math.abs(delta));
  text(Array.from(name).slice(0,4).join(''),168,y);
  const x=240-8*Array.from(label).length;
  if(sign&&['＋','－'].includes(label[0])){sign(label[0],x,y);text(label.slice(1),x+8,y);}
  else text(label,x,y);
 });
}
// Paid upgrades bridge the large stat jump following Shin-Zoma. Old
// shops remain unchanged; the peaceful market shares the same honest prices.
const ancientPrice=Object.freeze({'せいれいのつるぎ':55000,'せいれいのよろい':48000,'せいれいのたて':36000,'せいれいのかぶと':26000,'せいれいのしずく':6000,'きずぐすり':4000});
const ancientStock=(id,base=[])=>{
 const rows=(items)=>items.map(item=>[item,ancientPrice[item]]);
 if(id==='ancient-royal-arms'||id==='ancient-peace-weapon')
    return [...rows(['せいれいのつるぎ','せいれいのよろい','せいれいのたて','せいれいのかぶと']),...base];
 if(id==='ancient-village-shop')
    return [...rows(['せいれいのしずく','せいれいのたて','せいれいのよろい','せいれいのかぶと']),['いのちのいし',10000],...base];
 if(id==='ancient-peace-item'||id==='ancient-desert-merchant')
    return [...rows(['せいれいのしずく']),['いのちのいし',10000],...base];
 return base;
};
const api=Object.freeze({ancientStock,ancientPrice,create,shopPreview,drawShopPreview,equipmentNames:()=>[...new Set([...Object.keys(table()),...Object.keys(medalGear),...Object.keys(remakeGear),'はぐメタのたて'])],equipAccessory,removeAccessory,accessory,weaponScope:item=>medalWeaponScopes[item]??null,canonicalBag:clean,twoHanded,removeBagSlot:remove,isNeverDiscard:item=>neverDiscard.has(item),equipmentBonuses,iteminfo,strongestHeld,skyItem,skyEligible,skySolo,skyPower,dq6Item,dq6Reck,dq6Eligible,legendItem,legendEligible,legendPower,canEquip:(item,job,sex,id)=>sex===undefined?itemAllowed(item,iteminfo(item),job,id):wearable(item,iteminfo(item),{job,sex,id}),categories:Object.freeze(categories)});
g.DQ3FieldInventory=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
