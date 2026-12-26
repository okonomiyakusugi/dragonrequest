/* FC Rev 0A field shops. Transaction engine is standalone; no simulator runtime. */
(function(g){
'use strict';
const catalog=[{"id":0,"item":"ひのきのぼう","price":5},{"id":1,"item":"こんぼう","price":30},{"id":2,"item":"どうのつるぎ","price":100},{"id":3,"item":"せいなるナイフ","price":200},{"id":4,"item":"てつのやり","price":750},{"id":5,"item":"てつのオノ","price":2500},{"id":6,"item":"はがねのつるぎ","price":1500},{"id":7,"item":"まどうしのつえ","price":1500},{"id":8,"item":"どくばり","price":10},{"id":9,"item":"てつのつめ","price":770},{"id":10,"item":"とげのむち","price":320},{"id":11,"item":"おおばさみ","price":3700},{"id":12,"item":"くさりがま","price":550},{"id":13,"item":"らいじんのけん","price":65000},{"id":14,"item":"ふぶきのつるぎ","price":15000},{"id":15,"item":"まじんのオノ","price":500},{"id":16,"item":"あまぐものつえ","price":0},{"id":17,"item":"ガイアのつるぎ","price":0},{"id":18,"item":"さざなみのつえ","price":7000},{"id":19,"item":"はかいのつるぎ","price":45000},{"id":20,"item":"もろはのつるぎ","price":5000},{"id":21,"item":"りりょくのつえ","price":2500},{"id":22,"item":"ゆうわくのけん","price":0},{"id":23,"item":"ゾンビキラー","price":9800},{"id":24,"item":"はやぶさのけん","price":25000},{"id":25,"item":"おおかなづち","price":6500},{"id":26,"item":"いなづまのけん","price":7500},{"id":27,"item":"いかづちのつえ","price":2500},{"id":28,"item":"おうじゃのけん","price":35000},{"id":29,"item":"くさなぎのけん","price":1000},{"id":30,"item":"ドラゴンキラー","price":15000},{"id":31,"item":"さばきのつえ","price":2700},{"id":32,"item":"ぬののふく","price":10},{"id":33,"item":"けいこぎ","price":80},{"id":34,"item":"かわのよろい","price":150},{"id":35,"item":"はでなふく","price":1300},{"id":36,"item":"てつのよろい","price":1100},{"id":37,"item":"はがねのよろい","price":2400},{"id":38,"item":"まほうのよろい","price":5800},{"id":39,"item":"みかわしのふく","price":2900},{"id":40,"item":"ひかりのよろい","price":0},{"id":41,"item":"てつのまえかけ","price":700},{"id":42,"item":"ぬいぐるみ","price":350},{"id":43,"item":"ぶとうぎ","price":800},{"id":44,"item":"まほうのほうい","price":4400},{"id":45,"item":"じごくのよろい","price":7000},{"id":46,"item":"みずのはごろも","price":12500},{"id":47,"item":"くさりかたびら","price":480},{"id":48,"item":"たびびとのふく","price":70},{"id":49,"item":"あぶないみずぎ","price":78000},{"id":50,"item":"まほうのビキニ","price":0},{"id":51,"item":"こうらのよろい","price":300},{"id":52,"item":"だいちのよろい","price":0},{"id":53,"item":"ドラゴンメイル","price":9800},{"id":54,"item":"やいばのよろい","price":0},{"id":55,"item":"てんしのローブ","price":3000},{"id":56,"item":"かわのたて","price":90},{"id":57,"item":"てつのたて","price":700},{"id":58,"item":"ちからのたて","price":15000},{"id":59,"item":"ゆうしゃのたて","price":0},{"id":60,"item":"なげきのたて","price":10},{"id":61,"item":"せいどうのたて","price":180},{"id":62,"item":"みかがみのたて","price":8800},{"id":63,"item":"きんのかんむり","price":0},{"id":64,"item":"てつかぶと","price":1000},{"id":65,"item":"ふしぎなぼうし","price":8},{"id":66,"item":"ふこうのかぶと","price":0},{"id":67,"item":"ターバン","price":160},{"id":68,"item":"はんにゃのめん","price":2},{"id":69,"item":"かわのぼうし","price":80},{"id":70,"item":"てっかめん","price":3500},{"id":71,"item":"せいなるまもり","price":0},{"id":72,"item":"いのちのゆびわ","price":0},{"id":73,"item":"しあわせのくつ","price":100},{"id":74,"item":"おうごんのつめ","price":15000},{"id":75,"item":"ほしふるうでわ","price":0},{"id":76,"item":"さとりのしょ","price":0},{"id":77,"item":"ちいさなメダル","price":0},{"id":78,"item":"いのりのゆびわ","price":2500},{"id":79,"item":"くろこしょう","price":0},{"id":80,"item":"けんじゃのいし","price":0},{"id":81,"item":"ラーのかがみ","price":0},{"id":82,"item":"かわきのつぼ","price":0},{"id":83,"item":"やみのランプ","price":0},{"id":84,"item":"へんげのつえ","price":0},{"id":85,"item":"いのちのいし","price":0},{"id":86,"item":"きえさりそう","price":300},{"id":87,"item":"まほうのたま","price":0},{"id":88,"item":"とうぞくのかぎ","price":0},{"id":89,"item":"まほうのかぎ","price":0},{"id":90,"item":"さいごのかぎ","price":0},{"id":91,"item":"ゆめみるルビー","price":0},{"id":92,"item":"めざめのこな","price":0},{"id":93,"item":"おうのてがみ","price":0},{"id":94,"item":"オリハルコン","price":30000},{"id":95,"item":"ちからのたね","price":240},{"id":96,"item":"すばやさのたね","price":80},{"id":97,"item":"スタミナのたね","price":120},{"id":98,"item":"ラックのたね","price":60},{"id":99,"item":"かしこさのたね","price":160},{"id":100,"item":"いのちのきのみ","price":200},{"id":101,"item":"やくそう","price":8},{"id":102,"item":"どくけしそう","price":10},{"id":103,"item":"せいすい","price":20},{"id":104,"item":"キメラのつばさ","price":25},{"id":105,"item":"せかいじゅのは","price":5},{"id":106,"item":"しのオルゴール","price":10},{"id":107,"item":"あいのおもいで","price":0},{"id":108,"item":"まんげつそう","price":30},{"id":109,"item":"みずでっぽう","price":20},{"id":110,"item":"ふなのりのほね","price":0},{"id":111,"item":"やまびこのふえ","price":0},{"id":112,"item":"ようせいのふえ","price":0},{"id":113,"item":"ぎんのたてごと","price":10},{"id":114,"item":"ひかりのたま","price":0},{"id":115,"item":"どくがのこな","price":500},{"id":116,"item":"まだらくもいと","price":35},{"id":117,"item":"たいようのいし","price":0},{"id":118,"item":"にじのしずく","price":0},{"id":119,"item":"シルバーオーブ","price":0},{"id":120,"item":"レッドオーブ","price":0},{"id":121,"item":"イエローオーブ","price":0},{"id":122,"item":"パープルオーブ","price":0},{"id":123,"item":"ブルーオーブ","price":0},{"id":124,"item":"グリーンオーブ","price":0},{"id":125,"item":"","price":370},{"id":126,"item":"","price":78000},{"id":127,"item":"","price":100}], stockIds=[[3,12,4,6,5],[21,25,23,38,44,61,70],[0,1,2,32,48,34,56],[3,10,12,33,34,56,69],[4,6,9,36,43,61,57],[23,30,31,38,44,53,62],[23,30,31,38,44,53,62],[5,11,39,67,64,21],[47,36,61,57,41,49],[6,5,11,36,39,37,57],[31,25,37,39,43,70],[3,4,5,25,39,44,70],[0,1,8,10,32,35,43],[9,31,23,30,38,62,7],[7,31,30,24,44,53,55],[6,25,53,46,62,70],[23,31,44,53,58,49],[24,19,39,38,62,70],[5,25,37,38,57,70],[12,4,6,34,51,47,61],[103,104,108,116,7,39],[78,86,104,115,116,55],[101,102,103,104,108,115],[101,102,104],[101,102,103,104,67],[101,102,103,104,108,41],[101,69],[101,103,104,69],[101,103,104,115,116,86],[101,103,104,115,116,86],[101,102,103,104,108,116],[102,108],[101,102,103,104,108,69],[101,102,103,104,108,69],[101,102,103,104,108],[101,102,103,104,108,116],[101,102,103,104,108,41],[101,102,103,104,108,115],[103,104,86],[101,102,103,104,108,115,86],[101,102,103,104,108,86],[101,103,104,108],[101,102,103,104,108,115],[101,102,103,104,108],[101,102,103,104,108,41,69],[101,103,104,108,28]], capacity=8;
// Append remake gear without renumbering the FC catalog or rearranging its first page.
const remakeStock={
 2:[['おなべのフタ',50]],
 3:[['ブロンズナイフ',80]],
 4:[['チェーンクロス',1000],['うろこのたて',600]],
 8:[['チェーンクロス',1000],['うろこのたて',600],['ホーリーランス',2300]],
 9:[['ホーリーランス',2300]],
 11:[['はがねのむち',3100],['パワーナックル',7100]],
 12:[['まほうのたて',2000],['バトルアックス',8700]],
 13:[['パワーナックル',7100],['ドラゴンシールド',3500],['ほのおのゆびわ',8500],['こおりのゆびわ',8500]],
 14:[['パワーナックル',7100],['ドラゴンシールド',3500]],
 17:[['ドラゴンシールド',3500],['バスタードソード',31000]],
 21:[['ねむりのつえ',4200]],
 25:[['めざましリング',1600]],31:[['まよけのすず',2200]],
 41:[['けんじゃのつえ',15000]],45:[['けんじゃのつえ',15000]]
};
for(const [index,rows] of Object.entries(remakeStock))for(const [item,price] of rows){
 let row=catalog.find(x=>x.item===item);
 if(!row){row={id:catalog.length,item,price};catalog.push(row);}
 stockIds[index].push(row.id);
}
// Treasure-only items use a notional valuation; never put them into shop stock.
for(const [item,price] of [['にげにげリング',100],['おしゃぶり',410],['ルーズソックス',2200],['いしのかつら',200],['うさぎのしっぽ',270],['モヒカンのけ',60],['ぎんのロザリオ',880],['うさみみバンド',520],['シルクハット',1200],['きのぼうし',140],['はがねのはりせん',1300],['パーティドレス',11800],['アサシンダガー',5500],['まじゅうのツメ',550],['やみのころも',16500],['くじけぬこころ',250],['ヘビメタリング',680],['きんのクチバシ',7700],['けがわのフード',250],['ステテコパンツ',120],['かわのこしまき',800],['くろずきん',1200],['おしゃれなスーツ',13200]])if(!catalog.some(x=>x.item===item))catalog.push({id:catalog.length,item,price});
for(const [item,price] of [['ほほえみのつえ',120],['まほうのせいすい',0],['ふしぎなきのみ',0],['ぎんのかみかざり',760],['ふうじんのたて',770],['カメのこうら',330],['ルーンスタッフ',6800],['くろしょうぞく',2400],['まほうのまえかけ',9900],['すごろくけん',0]])if(!catalog.some(v=>v.item===item))catalog.push({id:catalog.length,item,price});
// Ancient stock is supplied by service-specific shops. Register resale
// values only; do not insert these into FC stock indexes.
for(const [item,price] of Object.entries(g.DQ3FieldInventory?.ancientPrice||{}))if(!catalog.some(x=>x.item===item))catalog.push({id:catalog.length,item,price});
const keyed=new Map(catalog.filter(r=>r.item).map(r=>[r.item.normalize('NFC'),r]));
const aliases={'いなずまのけん':'いなづまのけん','オりハルコン':'オリハルコン','どくけしそう':'どくけしそう','ラーのかがみ':'ラーのかがみ','とうぞくのカギ':'とうぞくのかぎ','まほうのカギ':'まほうのかぎ','さいごのカギ':'さいごのかぎ','こしょう':'くろこしょう','ぎんのたてごと':'ぎんのたてごと'};
const lookupItem=item=>keyed.get(aliases[item]||item?.normalize?.('NFC'))||((g.DQ3FieldInventory?.ancientPrice?.[item]>0)?{item,price:g.DQ3FieldInventory.ancientPrice[item]}:undefined);
const salePrice=item=>{if(item==='ゆうわくのけん')return 7350;const p=lookupItem(item)?.price;return p>0?Math.max(1,Math.floor(p*3/4)):0;};
const RESERVE='@reserve', RESERVE_PAGE=6, STOCK_PAGE=7;
function reserveSale(raw,tx){
 const reserve=g.DQ3ReserveBag,item=lookupItem(tx?.item);
 if(!reserve||!item||reserve.isProtected(tx.item)||reserve.isProtected(item.item)||
    !Number.isSafeInteger(tx.slot)||tx.slot<0||salePrice(tx.item)<=0||tx.price!==salePrice(tx.item))return null;
 const rows=reserve.restore(raw),r=rows[tx.slot];
 if(!r||r.item!==tx.item||r.count!==tx.count)return null;
 if(--r.count===0)rows.splice(tx.slot,1);
 return rows;
}
function stock(index){return(stockIds[index]||[]).map(id=>({...catalog[id]}));}
const shops={
 'elf-items':{id:'elf-items',room:'r132',kind:'item',stockIndex:21,actor:[13,8],counter:[13,9],stand:[13,10]},
 'samanao-weapon':{id:'samanao-weapon',room:'r94',kind:'weapon',stockIndex:13,actor:[2,6],stand:[2,7],exactUp:true},
 'noaniels-items':{id:'noaniels-items',room:'r11',kind:'item',stockIndex:20,actor:[7,4],stand:[6,4]},
 'assaram-bargain-weapon':{id:'assaram-bargain-weapon',room:'r12',kind:'bargain',stockIndex:7,actor:[2,2],counter:[2,3],stand:[2,4],exactUp:true},
 'assaram-bargain-item':{id:'assaram-bargain-item',room:'r12',kind:'bargain',stockIndex:30,actor:[2,15],counter:[2,16],stand:[2,17],exactUp:true},
 'assaram-weapon':{id:'assaram-weapon',room:'r12',kind:'weapon',stockIndex:8,actor:[24,10],stand:[24,11]},
 'assaram-item':{id:'assaram-item',room:'r12',kind:'item',stockIndex:31,actor:[23,2],counter:[23,3],stand:[23,4]},
 'kazave-item':{id:'kazave-item',room:'r20',kind:'item',stockIndex:25,actor:[22,19],counter:[21,19],stand:[20,19]},
 'su-weapon':{id:'su-weapon',room:'r25',kind:'weapon',stockIndex:12,actor:[19,19],counter:[20,19],stand:[21,19]},
 'su-item':{id:'su-item',room:'r25',kind:'item',stockIndex:39,actor:[6,8],counter:[6,9],stand:[6,10]},
 'baharata-items':{id:'baharata-items',room:'r14',kind:'item',stockIndex:35,actor:[11,15],counter:[11,16],stand:[11,17]},
 'ladatorm-items':{id:'ladatorm-items',room:'r7',kind:'item',stockIndex:40,actor:[24,24],counter:[23,24],stand:[22,24]},
 'ladatorm-weapon':{id:'ladatorm-weapon',room:'r7',kind:'weapon',stockIndex:14,actor:[5,6],counter:[5,7],stand:[5,8]},
 'maira-items':{id:'maira-items',room:'r142',kind:'item',stockIndex:41,actor:[4,3],counter:[4,4],stand:[4,5]},
 'isis-east':{id:'isis-east',room:'r80',kind:'item',stockIndex:32,actor:[31,25],counter:[30,25]},
 'isis-west':{id:'isis-west',room:'r80',kind:'item',stockIndex:33,actor:[3,25],counter:[4,25]},
 'isis-weapon':{id:'isis-weapon',room:'r80',kind:'weapon',stockIndex:9,actor:[31,31],counter:[31,32]},

 ...{"r26-weapon-134":{"id":"r26-weapon-134","room":"r26","kind":"weapon","stockIndex":15,"actor":[25,17],"stand":[25,18]},"r17-weapon-138":{"id":"r17-weapon-138","room":"r17","kind":"weapon","stockIndex":17,"actor":[39,8],"stand":[39,10],"counter":[39,9]},"r18-item-11c":{"id":"r18-item-11c","room":"r18","kind":"item","stockIndex":42,"actor":[11,1],"stand":[11,2]},"r18-weapon-134":{"id":"r18-weapon-134","room":"r18","kind":"weapon","stockIndex":16,"actor":[9,9],"stand":[9,11],"counter":[9,10]},"r18-weapon-138":{"id":"r18-weapon-138","room":"r18","kind":"weapon","stockIndex":16,"actor":[10,11],"stand":[9,11]},"r1-item-140":{"id":"r1-item-140","room":"r1","kind":"item","stockIndex":44,"actor":[5,35],"stand":[5,37],"counter":[5,36]},"r1-weapon-144":{"id":"r1-weapon-144","room":"r1","kind":"weapon","stockIndex":19,"actor":[9,35],"stand":[9,37],"counter":[9,36]},"r9-item-124":{"id":"r9-item-124","room":"r9","kind":"item","stockIndex":24,"actor":[5,4],"stand":[5,6],"counter":[5,5]},"r9-weapon-134":{"id":"r9-weapon-134","room":"r9","kind":"weapon","stockIndex":3,"actor":[16,20],"stand":[16,21]},"r20-weapon-134":{"id":"r20-weapon-134","room":"r20","kind":"weapon","stockIndex":4,"actor":[2,24],"counter":[3,24],"stand":[4,24]}},
 'aliahan-weapon-shop':{id:'aliahan-weapon-shop',room:'town',kind:'weapon',stockIndex:2,actor:[20,35],counter:[20,36]},
 'aliahan-item-shop':{id:'aliahan-item-shop',room:'town',kind:'item',stockIndex:23,actor:[10,26],counter:[10,27],stand:[10,28]},
 'lancel-weapon-shop':{id:'lancel-weapon-shop',room:'r15',kind:'weapon',stockIndex:11,actor:[24,41],counter:[23,41],stand:[22,41]},
 'portoga-item-shop':{id:'portoga-item-shop',room:'r10',kind:'item',stockIndex:34,actor:[30,8],counter:[30,9],stand:[30,10]},
 'lancel-item-shop':{id:'lancel-item-shop',room:'r15',kind:'item',stockIndex:38,actor:[14,41],counter:[14,42],stand:[14,43]},
};
for(const v of Object.values(shops)){v.stock=Object.freeze(stock(v.stockIndex).map(Object.freeze));Object.freeze(v);}
Object.freeze(shops);
function lookup(room,x,y,tx,ty){
 if(room===15)room='r15';
 // Rev0A: walk from the village entry, then face south at the north
 // counter. An isolated position probe can fail to initialize the shop.
 if(room==='r9'&&x===16&&y===18&&tx===16&&ty===19)return shops['r9-weapon-134'];
 return Object.values(shops).find(v=>v.room===room&&(v.exactUp?x===v.stand[0]&&y===v.stand[1]&&tx===x&&ty===y-1:((v.actor[0]===tx&&v.actor[1]===ty)||(v.counter?.[0]===tx&&v.counter?.[1]===ty)||(v.stand?.[0]===x&&v.stand?.[1]===y&&tx===x&&ty===y-1))))||null;
}
const clone=a=>({ ...a,items:[...(a.items||[])],equipment:[...(a.equipment||[])],equippedSlots:Array.isArray(a.equippedSlots)?[...a.equippedSlots]:null});
function clean(a){
 const p=clone(a);
 if(p.equippedSlots===null){p.equippedSlots=[];for(const it of p.equipment){const i=p.items.findIndex((x,j)=>x===it&&!p.equippedSlots.includes(j));if(i>=0)p.equippedSlots.push(i);}}
 p.equippedSlots=[...new Set(p.equippedSlots)].filter(i=>Number.isInteger(i)&&i>=0&&i<p.items.length);
 p.equipment=p.equippedSlots.map(i=>p.items[i]);return p;
}
const message={"542":"＊「ここは　ぶきと　ぼうぐのみせだ。\nうってるものを　みるかね？","543":"＊「なにを　かうかね？","544":"＊「すまないが\nおかねが　たりないみたいだ。\n\n","545":"＊「{F4}だね。\nどうも　ありがとう。","546":"＊「だれが　もつかね？","547":"＊「おや？　わるいが　{F5}は\nそれいじょう　もてないみたいだ。\n\n","548":"＊「ほかの　ひとが　もつかね？","549":"＊「どこかで　うるかすてるかしてから\nまた　きてくれよなっ。","550":"＊「{F5}は　これを\nそうびできないが　いいかね？","551":"＊「じゃあ　このかんおけに\nいれておくぜっ。","552":"＊「じゃあ　どうぐぶくろに\nいれておくぜっ。","553":"＊「ほらよっ　{F5}さん！","554":"＊「ほかに　なにか　かうかね？","555":"＊「また　きてくれよなっ。","556":"＊「ここは　どうぐやです。\nどんな　ごようでしょう？","557":"＊「どれを　おもとめですか？","558":"＊「すみません。　それを　かうには\nおかねが　たりませんが……。\n\n","559":"＊「{F4}ですね。\nまいど　ありがとうございます。","560":"＊「どなたが　おもちになりますか？","561":"＊「{F5}さんは　これを\nつかえませんが　かまいませんか？","562":"＊「でも　{F5}さんはそれいじょう\nものを　もてないようですよ。\n\n","563":"＊「べつのひとが　もちますか？","564":"＊「では　このかんおけに\nいれておきますからね。","565":"＊「では　{F5}さんの\nどうぐぶくろに　いれておきます。","566":"＊「ほかに　なにか　ひつようですか？","567":"＊「どなたの　もちものを\nうってくれますか？","568":"＊「{F5}さんは　うれるものを\nなにも　もっていませんが。\n\n","569":"＊「どれを　うってくれますか？","570":"＊「すみませんが\nその　しなものは　うちでは\nかいとれません。\n\n","571":"＊「{F4}ですね。\nそれなら　{F8}ゴールドで\nかいましょう。　いいですか？","572":"＊「どうも　ありがとうございます。","573":"\n\n＊「うーん　ざんねんです……。\n\n","574":"＊「それは　ざんねんです……。\n\n","575":"＊「ほかに　なにか　うって\nくれますか？","576":"＊「では　またの　おこしを\nおまちしてます。"};
const number=n=>String(n).replace(/[0-9]/g,d=>'０１２３４５６７８９'[+d]);
const bargaining={"1512":"＊「おお！　わたしの　ともだち！\nおまちしておりました。\nうっているものを　みますか？","1513":"＊「まあ　そういわずに\nみていってくださいよ。","1514":"＊「おや？　おきにめしませんでした？\nそれは　ざんねんです。\nまた　きっと　きてくださいね。","1515":"＊「おお！　おめがたかい！\n{F8}ゴールドですが\nおかいになりますよね？","1516":"＊「おお　おきゃくさん\nかいものじょうず。\nわたし　まいってしまいます。","1517":"＊「では　{F8}ゴールドに\nいたしましょう。\nこれなら　いいでしょう？","1518":"＊「おお　これいじょうまけると\nわたし　おおぞんします！\nでも　あなた　ともだち！","1519":"＊「おお　あなた　ひどいひと！\nわたしに　くびつれといいますか？\nわかりました。","1520":"＊「そうですか。ざんねんです。\nまた　きっと　きてくださいね。","1521":"＊「おお　かってくれますか？\nわたしたち　いつまでも　ともだち\nまた　きっと　きてくださいね。","1522":"＊「おお　でも　あなたたち\nもちものが　いっぱいです。\nまた　きっと　きてくださいね。","1523":"＊「おお　でも　おかねが\nたりません！\nまた　きっと　きてくださいね。"};
function lines(id,ctx){
 const raw=(message[id]||bargaining[id]||'').replaceAll('{F4}',ctx.item||'').replaceAll('{F5}',ctx.name||'').replaceAll('{F8}',number(ctx.cost??0));
 return raw.split('\n').filter(Boolean).map(s=>s.startsWith('＊')?s:'　　'+s);
}
function create(cfg={}){
 let def=null, localParty=Array.isArray(cfg.party)?cfg.party.map(clean):[],localGold=Number(cfg.gold||0);
 let haggle=0;
 let phase='closed',cursor=0,ownerId=null,pending=null,stocked=false,messageId=null,dialogue=[],lastTransaction=null,elapsed=0,purchaseBonus=null,bonusThenClose=false;
 const party=()=>((cfg.getParty?.()||localParty).map(clean));
 const gold=()=>Number(cfg.getGold?.()??localGold)||0;
 const wp=()=>def?.kind==='weapon';
 const timedShop=()=>['lancel-item-shop','su-item'].includes(def?.id);
 const who=id=>party().find(p=>p.id===id);
 const canBuyReserve=()=>typeof cfg.getReserve==='function'&&typeof cfg.commit==='function'&&!!g.DQ3ReserveBag;
 const hasReserve=()=>def?.kind==='item'&&canBuyReserve();
 const buyers=()=>[...party(),...(canBuyReserve()?[{id:RESERVE,name:'ふくろ'}]:[])];
 const stacks=()=>hasReserve()?g.DQ3ReserveBag.restore(cfg.getReserve()):[];
 const sellers=()=>[...party(),...(hasReserve()?[{id:RESERVE,name:'ふくろ'}]:[])];
 const ownReserve=()=>ownerId===RESERVE;
 const reservePage=()=>Math.floor(cursor/RESERVE_PAGE);
 const stockSelection=()=>phase==='buyList'||phase==='bargainList';
 const stockPage=()=>Math.floor((stockSelection()?cursor:Math.max(0,def?.stock.findIndex(x=>x.item===pending?.item)??0))/STOCK_PAGE);
 function backToSellers(){
  const i=sellers().findIndex(x=>x.id===ownerId);
  sellStart();cursor=Math.max(0,i);cfg.onChange?.(view());return view();
 }
 function goto(next,id,ctx={}){
  phase=next;cursor=0;elapsed=0;if(id!=null){messageId=id;dialogue=id==='reserveFull'?['＊「ふくろには　これいじょう','　　はいりませんよ。']:id==='reserveEmpty'?['＊「ふくろには　なにも','　　はいっていませんが。']:id==='ticketBonus'?ctx.lines.slice():lines(id,ctx);}else{messageId=null;dialogue=[];}
  const out=view();if(id!=null)cfg.onMessage?.(dialogue.slice(),out);cfg.onChange?.(out);return out;
 }
 function open(shop){
  if(typeof shop==='string')shop=shops[shop]; if(!shop)return false;
  const rows=shop.stock||stock(shop.stockIndex);
  if(!rows.length||!party().length)return false;
  def={...shop,stock:rows.map(r=>({...r}))};ownerId=null;pending=null;stocked=false;lastTransaction=null;purchaseBonus=null;bonusThenClose=false;
  haggle=0;
  if(def.kind==='bargain')goto('bargainIntro',1512);
  else goto(wp()?'weaponGreeting':'itemGreeting',wp()?542:556);return true;
 }
 const active=()=>phase!=='closed';
 const confirmPhases=new Set(['bargainIntro','bargainQuote','weaponGreeting','fullOther','equipConfirm','moreBuy','moreSell','sellConfirm']);
 function choices(){
  if(confirmPhases.has(phase))return ['はい','いいえ'];
  if(phase==='itemGreeting')return ['かいにきた','うりにきた'];
  if(phase==='buyList'||phase==='bargainList')return def.stock.map(x=>x.item);
  if(phase==='buyWho'||phase==='sellWho')return (phase==='sellWho'?sellers():buyers()).map(x=>x.name||'ゆうしゃ');
  if(phase==='sellList')return ownReserve()?stacks().map(x=>x.item):who(ownerId)?.items||[];
  return [];
 }
 const gearPreview=()=>['buyList','bargainList'].includes(phase)?g.DQ3FieldInventory?.shopPreview(def.stock[cursor]?.item,party()):null;
 function view(){return {shop:def?.id||null,kind:def?.kind||null,phase,cursor,ownerId,stocked,
  active:active(),gold:gold(),messageId,lines:dialogue.slice(),choices:choices().slice(),
  stock:def?.stock.map(x=>({...x,price:def.kind==='bargain'?x.price*(16>>haggle):x.price}))||[],pending:pending?{...pending}:null,lastTransaction:lastTransaction?{...lastTransaction}:null,
  stockPage:stocked?stockPage():null,
  reservePage:ownReserve()&&phase==='sellList'?reservePage():null,
  preview:gearPreview(),yesNo:confirmPhases.has(phase),elapsed,native566:timedShop()&&messageId===566};}
 function commit(p,newGold,change){
   if(!Number.isSafeInteger(newGold)||newGold<0||p.some(a=>a.items.length>capacity))return false;
   if(cfg.commit?.({party:p.map(clean),gold:newGold,transaction:change})===false)return false;
   localParty=p.map(clean);localGold=newGold;lastTransaction=change;cfg.onTransaction?.(change);
   // Grant only after the underlying purchase committed exactly once.
   if(change.kind==='buy')purchaseBonus=cfg.onPurchaseBonus?.(change)||null;
   return true;
 }
 function list(){stocked=true;return goto('buyList',wp()?543:557);}
 function showPurchaseBonus(closeAfter=false){
  if(!Array.isArray(purchaseBonus)||!purchaseBonus.length)return false;
  const msg=purchaseBonus;purchaseBonus=null;bonusThenClose=closeAfter;stocked=false;pending=null;
  return goto('purchaseBonus','ticketBonus',{lines:msg});
 }
 function moreBuy(){stocked=false;pending=null;return showPurchaseBonus()||goto('moreBuy',wp()?554:566);}
 function moreSell(){pending=null;return goto('moreSell',575);}
 function bye(id){stocked=false;pending=null;return goto('farewell',id||(wp()?555:576));}
 function close(){phase='closed';cursor=0;dialogue=[];messageId=null;const out=view();cfg.onClose?.(out);return out;}
 function requestBuy(){const row=def.stock[cursor];if(!row)return view();
  pending={kind:'buy',item:row.item,price:row.price};
  if(row.price>gold()){stocked=false;return goto('noGold',wp()?544:558);}
  stocked=false;return buyers().length===1?recipient(buyers()[0].id):goto('buyWho',wp()?546:560);
 }
 function recipient(id){
  if(id===RESERVE&&canBuyReserve()){
    ownerId=id;return buyReserve();
  }
  if(def.kind==='bargain'){const a=who(id);return a?bargainBuy(a.id):bye(1522);}
  const p=who(id);if(!p)return moreBuy();ownerId=id;
  if(p.items.length>=capacity)return goto('full',wp()?547:562,{name:p.name});
  const eq=g.DQ3_FIELD_INVENTORY||g.DQ3FieldInventory||globalThis.DQ3FieldInventory;
  if(eq?.iteminfo?.(pending.item)&&!eq.canEquip(pending.item,p.job,p.sex,p.id))return goto('equipConfirm',wp()?550:561,{name:p.name});
  return buy();
 }
 function buyReserve(){
  if(!pending||gold()<pending.price)return goto('noGold',wp()?544:558);
  if(!g.DQ3ReserveBag.receive(cfg.getReserve(),pending.item,{allowImportant:true}).ok)
    return goto('buyReserveFull','reserveFull');
  if(!commit(party(),gold()-pending.price,{...pending,source:'reserve',ownerId:RESERVE}))return moreBuy();
  return def.kind==='bargain'?bye(1521):goto('bought',wp()?545:559,{item:pending.item});
 }
 function buy(){
  const rows=party(),p=rows.find(a=>a.id===ownerId);if(!p||!pending)return moreBuy();
  if(p.items.length>=capacity)return goto('full',wp()?547:562,{name:p.name});
  if(gold()<pending.price)return goto('noGold',wp()?544:558);
  p.items.push(pending.item);
  if(!commit(rows,gold()-pending.price,{...pending,ownerId}))return moreBuy();
  return goto('bought',wp()?545:559,{item:pending.item});
 }
 function sellStart(){
  stocked=false;pending=null;
  const opts=sellers();if(opts.length===1)return sellOwner(opts[0].id);
  return goto('sellWho',567);
 }
 function sellOwner(id){ownerId=id;
  if(ownReserve())return stacks().length?goto('sellList',569):goto('noReserveItems','reserveEmpty');
  const p=who(id);
  if(!p?.items.length)return goto('noItems',568,{name:p?.name||'ゆうしゃ'});
  return goto('sellList',569);
 }
 function quote(){
  const stack=ownReserve()?stacks()[cursor]:null;
  const item=ownReserve()?stack?.item:who(ownerId)?.items[cursor];if(!item)return moreSell();
  if(stack){
   const tx={kind:'sell',source:'reserve',item,price:salePrice(item),slot:cursor,count:stack.count};
   if(!reserveSale(stacks(),tx))return goto('cannotSell',570);
   pending=tx;return goto('sellConfirm',571,{item,cost:tx.price});
  }
  const owner=who(ownerId);
  if(owner?.equippedSlots?.includes(cursor)&&g.DQ3Church?.cursed?.includes(item))return goto('cannotSell',570);
  // The single quest ore cannot be bought by ordinary merchants; the Mayra smith can.
  const price=lookupItem(item)?.id===94&&def.id!=='maira-items'?0:salePrice(item);if(!price)return goto('cannotSell',570);
  pending={kind:'sell',item,price,slot:cursor};
  return goto('sellConfirm',571,{item,cost:price});
 }
 function sell(){
  if(ownReserve()){
   if(pending?.source!=='reserve'||!reserveSale(stacks(),pending))return moreSell();
   if(!commit(party(),Math.min(9999999,gold()+pending.price),{...pending,ownerId}))return moreSell();
   return goto('sold',572);
  }
  const rows=party(),p=rows.find(a=>a.id===ownerId);
  if(!p||!pending||p.items[pending.slot]!==pending.item||p.equippedSlots?.includes(pending.slot)&&g.DQ3Church?.cursed?.includes(pending.item))return moreSell();
  p.items.splice(pending.slot,1);p.equippedSlots=p.equippedSlots.filter(i=>i!==pending.slot).map(i=>i>pending.slot?i-1:i);
  p.equipment=p.equippedSlots.map(i=>p.items[i]);
  if(!commit(rows,Math.min(9999999,gold()+pending.price),{...pending,ownerId}))return moreSell();
  return goto('sold',572);
 }
 function bargainQuote(index){
   const item=def.stock[index];if(!item)return view();
   haggle=0;pending={kind:'buy',item:item.item,base:item.price,price:16*item.price};
   return goto('bargainQuote',1515,{cost:pending.price});
 }
 function bargainBuy(id){
   const rows=party(),a=id?rows.find(v=>v.id===id&&v.items.length<capacity):rows.find(v=>v.items.length<capacity);
   if(!a)return bye(1522);
   if(pending.price>gold())return bye(1523);
   a.items.push(pending.item);
   if(!commit(rows,gold()-pending.price,{...pending,ownerId:a.id}))return bye(1522);
   return bye(1521);
 }
 function input(key){
   if(!active())return view();
   if(timedShop()&&(messageId===559||messageId===566&&elapsed<31))return view();
   const opts=choices();
   if((key==='up'||key==='down')&&opts.length){cursor=Math.max(0,Math.min(opts.length-1,cursor+(key==='up'?-1:1)));return view();}
   if(stockSelection()&&(key==='left'||key==='right')&&opts.length>STOCK_PAGE){
     const page=Math.max(0,Math.min(Math.ceil(opts.length/STOCK_PAGE)-1,stockPage()+(key==='right'?1:-1)));
     if(page!==stockPage())cursor=page*STOCK_PAGE;
     return view();
   }
   if(key!=='a'&&key!=='b')return view();
   const yes=key==='a'&&cursor===0, a=key==='a';
   if(a&&opts[cursor]!==undefined)cfg.onSound?.('dialogue-confirm');
   if(key==='b'&&cfg.stepBack){
     if(phase==='buyWho'){
       const i=def.stock.findIndex(x=>x.item===pending?.item);
       pending=null;ownerId=null;list();cursor=Math.max(0,i);cfg.onChange?.(view());return view();
     }
     if(phase==='buyList'){stocked=false;return goto(wp()?'weaponGreeting':'itemGreeting',wp()?542:556);}
     if(phase==='sellList'&&sellers().length>1)return backToSellers();
   }
   switch(phase){
     case 'bargainIntro':if(!yes)return goto('bargainIntro',1513);stocked=true;return goto('bargainList',null);
     case 'bargainList':return a?bargainQuote(cursor):bye(1514);
     case 'bargainQuote':
       if(yes)return canBuyReserve()?goto('buyWho',560):bargainBuy();
       if(haggle===3)return bye(1520);
       pending.price=pending.base*(16>>++haggle);
       return goto('bargainCounter',[1516,1518,1519][haggle-1]);
     case 'bargainCounter':return goto('bargainQuote',1517,{cost:pending.price});
     case 'weaponGreeting': return yes?list():bye();
     case 'itemGreeting': return !a?bye():cursor===0?list():sellStart();
     case 'buyList': return a?requestBuy():bye();
     case 'buyWho': return a?recipient(buyers()[cursor]?.id):moreBuy();
     case 'noGold':case 'bought':return moreBuy();
     case 'buyReserveFull': return goto('buyWho',wp()?546:560);
     case 'full': return canBuyReserve()||party().some(p=>p.id!==ownerId&&p.items.length<capacity)?goto('fullOther',wp()?548:563):wp()?bye(549):moreBuy();
     case 'fullOther':return yes?goto('buyWho',wp()?546:560):moreBuy();
     case 'equipConfirm':return yes?buy():buyers().length>1?goto('buyWho',wp()?546:560):moreBuy();
     case 'moreBuy':return yes?list():bye();
     case 'sellWho':return a?sellOwner(sellers()[cursor]?.id):goto('itemGreeting',556);
     case 'sellList':return a?quote():ownReserve()?backToSellers():goto('itemGreeting',556);
     case 'noReserveItems':return backToSellers();
     case 'sellConfirm':
       if(!a&&ownReserve()){const i=pending?.slot||0;pending=null;goto('sellList',569);cursor=Math.min(i,Math.max(0,stacks().length-1));cfg.onChange?.(view());return view();}
       return yes?sell():goto('declineSell',573);
     case 'sold':case 'declineSell':case 'cannotSell':return moreSell(); case 'noItems':return bye();
     case 'moreSell':return yes?sellStart():bye();
     case 'purchaseBonus':if(a)cfg.onSound?.('dialogue-confirm');return bonusThenClose?close():moreBuy();
     case 'farewell':return showPurchaseBonus(true)||close();
     default:return view();
   }
 }
 function tick(f=1){elapsed+=Math.max(0,Number(f)||0);if(phase==='bought'&&elapsed>=(timedShop()?56:96))return moreBuy();return view();}
 function draw(helpers,presentation={}){
  if(!active()||!helpers)return view();
  const {box,text,cursor:tri}=helpers; if(!box||!text||!tri)return view();
  const revealed=presentation.revealChoices!==false;
  const drawGold=()=>{const n=number(gold()),right=n.length>5?248:224;box(160,16,right-160,32);text('G',168,32);text(n,right-8-n.length*8,32);};
  if(revealed&&(stocked||['sellList','sellConfirm','sold','moreSell','buyWho','equipConfirm'].includes(phase)))drawGold();
  if(stocked&&revealed){
   const page=stockPage(),count=Math.ceil(def.stock.length/STOCK_PAGE),start=page*STOCK_PAGE,rows=def.stock.slice(start,start+STOCK_PAGE);
   box(32,16,128,16+16*rows.length);
   if(count>1){if(helpers.pageCounter)helpers.pageCounter(148,16,page,count);else text(number(page+1)+'の'+number(count),124,16);}
   rows.forEach((r,i)=>{const y=32+i*16,n=number(def.kind==='bargain'?r.price*(16>>haggle):r.price);text(r.item,48,y);text(n,152-n.length*8,y);});
   if(stockSelection())tri(40,32+(cursor-start)*16);
  }
  box(48,144,160,80);(presentation.lines||dialogue).slice(-4).forEach((l,i)=>text(l,56,160+i*16));
  if(!revealed)return view();
  g.DQ3FieldInventory?.drawShopPreview(gearPreview(),{box,text,sign:helpers.sign});
  if(confirmPhases.has(phase)){box(160,48,48,48);choices().forEach((v,i)=>text(v,176,64+i*16));tri(168,64+cursor*16);}
  if(phase==='itemGreeting'){box(160,48,64,48);choices().forEach((v,i)=>text(v,176,64+i*16));tri(168,64+cursor*16);}
  if(phase==='sellList'&&ownReserve()){
    const all=stacks(),page=reservePage(),start=page*RESERVE_PAGE,rows=all.slice(start,start+RESERVE_PAGE);
    box(40,16,120,16+16*rows.length);
    rows.forEach((r,i)=>{const y=32+16*i,n=number(r.count);text(r.item,56,y);text(n,152-8*n.length,y);});
    if(rows.length)tri(48,32+16*(cursor-start));
    if(all.length>RESERVE_PAGE)text(number(page+1)+'／'+number(Math.ceil(all.length/RESERVE_PAGE)),176,64);
    return view();
  }
  if(phase==='buyWho'||phase==='sellWho'||phase==='sellList'){const opts=choices(),x=phase==='sellList'?144:72,y=phase==='sellList'?16:32;
    box(x,y,phase==='sellList'?104:88,16+16*opts.length);opts.forEach((v,i)=>text(v,x+16,y+16+i*16));if(opts.length)tri(x+8,y+16+cursor*16);}
  return view();
 }
 if(cfg.shop)open(cfg.shop);
 return Object.freeze({open,input,draw,view,state:view,snapshot:view,active,close,tick});
}
const api=Object.freeze({create,shops,lookup,catalog,stock,salePrice,reserveSale,capacity});
g.DQ3FieldShop=g.DQ3_FIELD_SHOP=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
