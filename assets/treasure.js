/* Ordinary chests. Only rows checked in the original game belong in the roster. */
(function(g){
'use strict';
const rows=[
 // Hidden original-unused item: hinted in the Isis antiquarian shelf.
 ['r144',3,4,null,'しのオルゴール'],
 ['castle',2,7,31,'キメラのつばさ'],['castle',3,7,31,128],
 ['castle',2,8,31,'ちからのたね'],['castle',3,8,31,336],
 ['castle',2,9,31,'すばやさのたね'],['castle',3,9,31,'けいこぎ'],
 ['town',6,17,63,null],['r42',7,8,31,null],
 ['r117',2,4,63,240],['r117',6,4,63,'ラックのたね'],
 ...Array.from({length:7},(_,i)=>['r12',20+i,1,31,null]),
 // FC chest locations: matched original room tile positions and location/loot table.
 ["r3",30,34,31,"まじんのオノ"],
 ["r3",30,35,31,"いのりのゆびわ"],
 ["r3",30,36,31,"ふこうのかぶと"],
 ["r17",40,26,31,"いのちのゆびわ"],
 ["r46",2,17,95,"キメラのつばさ"],
 ["r46",24,23,159,288],
 ["r52",19,2,127,232],
 ["r52",29,2,159,"せいすい"],
 ["r52",39,2,95,null,null,null,true],
 ["r52",14,6,127,"やくそう"],
 ["r52",43,6,95,552],
 ["r52",8,61,63,null,null,null,true],
 ["r54",36,22,159,"だいちのよろい"],
 ["r54",3,41,223,248],
 ["r54",26,41,127,null,null,null,"nativeMimic"],
 ["r54",3,49,127,null,null,null,"nativeMimic"],
 ["r54",26,49,159,"かしこさのたね"],
 ["r57",37,14,95,1016],
 ["r57",43,25,127,"いのりのゆびわ"],
 ["r53",38,34,95,"はんにゃのめん"],
 ["r61",32,31,63,"かしこさのたね"],
 ["r64",16,16,31,null,null,null,"nativeMimic"],
 ["r64",19,16,31,1016],
 ["r85",6,6,95,64],
 ["r85",7,6,95,72],
 ["r85",29,6,95,"たびびとのふく"],
 ["r85",30,6,95,"いのちのきのみ"],
 ["r85",6,7,95,"キメラのつばさ"],
 ["r85",7,7,95,"かしこさのたね"],
 ["r85",29,7,95,"どくがのこな"],
 ["r85",30,7,95,80],
 ["r105",2,12,31,null],
 ["r105",2,13,31,null],
 ["r105",2,14,31,null],
 ["r139",1,4,31,"ちからのたね"],
 ["r139",2,5,31,"キメラのつばさ"],
 ["r144",2,4,31,"ぎんのたてごと"],
 ["r157",12,41,127,128],
 ["r157",13,41,127,136],
 ["r157",14,41,127,144],
 ["r157",12,42,127,null,null,null,"nativeMimic"],
 ["r157",13,42,127,"まんげつそう"],
 ["r163",26,5,127,"ちからのたね"],
 ["r163",2,11,95,"せいなるナイフ"],
 ["r164",18,9,63,"いのちのきのみ"],
 ["r164",15,25,95,"せいすい"],
 ["r164",3,29,63,224],
 ["r164",15,30,127,48],
 ["r164",39,31,95,80],
 ["r167",4,19,63,null,null,null,"nativeMimic"],
 ["r167",5,19,63,"じごくのよろい"],
 ["r167",35,29,127,"きえさりそう"],
 ["r168",13,9,127,784],
 ["r168",31,23,127,"いなづまのけん"],
 ["r168",3,28,127,"やいばのよろい"],
 ["r178",4,4,63,"ちからのたね"],
 ["r178",5,4,63,"いのちのきのみ"],
 ["r178",4,5,63,"かしこさのたね"],
 ["r178",5,5,63,"すばやさのたね"],
 ["r189",28,14,95,"やくそう"],
 ["r190",32,3,159,null,null,null,"nativeMimic"],
 ["r190",34,3,159,null,null,null,"nativeMimic"],
 ["r190",11,4,191,"いのちのきのみ"],
 ["r190",20,4,191,"やくそう"],
 ["r190",27,4,191,320],
 ["r190",32,6,159,null,null,null,"nativeMimic"],
 ["r190",34,6,159,null,null,null,"nativeMimic"],
 ["r190",8,8,191,24],
 ["r190",29,13,191,128],
 ["r190",10,14,191,568],
 ["r190",20,16,191,56],
 ["r190",26,16,191,"ちからのたね"],
 ["r190",14,17,191,"キメラのつばさ"],
 ["r190",41,21,127,null,null,null,"nativeMimic"],
 ["r190",44,21,127,null,null,null,"nativeMimic"],
 ["r190",51,25,159,null,null,null,"nativeMimic"],
 ["r190",54,25,159,"いのちのいし"],
 ["r190",40,26,63,"やくそう"],
 ["r190",32,30,63,"スタミナのたね"],
 ["r190",36,30,63,24],
 ["r190",52,31,95,null,null,null,"nativeMimic"],
 ["r191",9,17,63,"ぬいぐるみ"],
 ["r197",10,6,31,"いのちのいし",0x609e,32],
 ["r197",4,10,31,null,0x609e,8,"nativeMimic"],
 ["r220",28,2,31,248],
 ["r220",28,19,31,null,null,null,true],
 ["r222",20,20,31,"てつかぶと"],
 ["r240",17,13,63,"まんげつそう"],
 ["r240",18,13,63,null,null,null,"nativeMimic"],
 ["r240",17,14,63,null,null,null,"nativeMimic"],
 ["r240",18,14,63,960],
 ["r240",17,27,63,"いのちのきのみ"],
 ["r240",18,27,63,"スタミナのたね"],
 ["r240",17,28,63,"いのちのきのみ"],
 ["r240",18,28,63,"いのちのきのみ"],
 ["r241",7,2,63,null,null,null,"nativeMimic"],
 // Both cave entrances use the same physical chests and claim flags.
 ['r47',35,4,0x5f,'けいこぎ'],
 ['r47',36,4,0x5f,'こんぼう'],
 // FC Portoga castle's three barrier chests, west to east.
 ['r113',14,18,31,88],
 ['r113',15,18,31,'スタミナのたね'],
 ['r113',16,18,31,'まだらくもいと'],
 ['r214',2,7,0x3f,40,0x60a1,4],
 ['r215',13,8,0x1f,'かわのぼうし',0x60a1,2],
 ['r215',16,25,0x7f,'キメラのつばさ',0x60a1,1],
 ['r159',11,15,0x5f,32,0x6098,8],
 ['r159',37,24,0x5f,'やくそう',0x6098,4],
 ['r159',39,24,0x5f,'すばやさのたね',0x6098,2],
 ['r45',39,3,0x3f,16,0x6090,128],
 ['r45',37,17,0x9f,'たびびとのふく',0x6090,64],
 ['r45',32,33,0x3f,'やくそう',0x6090,32],
 ['r161',4,2,0x3f,'どくけしそう',0x6098,1],
 ['r161',2,39,0x5f,'せいなるナイフ',0x6099,128],
 // FC Pyramid map: Rev0A chest tiles (0x17) and the floor-by-floor FC loot map.
 ['r59',5,5,31,null],
 ['r59',22,6,31,null],
 ['r59',23,6,31,null],
 ['r59',6,16,31,null],
 ['r59',6,19,31,null,null,null,true],
 ['r59',6,22,31,null,null,null,true],
 ['r59',9,32,31,null],
 ['r59',36,32,31,null],
 ['r209',4,35,31,null],
 ['r211',10,12,31,176,null,null,'pyramidMummies'],
 ['r211',11,12,31,40,null,null,'pyramidMummies'],
 ['r211',12,12,31,'ちからのたね',null,null,'pyramidMummies'],
 ['r211',13,12,31,80,null,null,'pyramidMummies'],
 ['r211',13,13,31,'すばやさのたね',null,null,'pyramidMummies'],
 ['r211',13,14,31,112,null,null,'pyramidMummies'],
 ['r211',13,15,31,24,null,null,'pyramidMummies'],
 ['r211',12,15,31,304,null,null,'pyramidMummies'],
 ['r211',11,15,31,'キメラのつばさ',null,null,'pyramidMummies'],
 ['r211',10,15,31,56,null,null,'pyramidMummies'],
 ['r211',10,14,31,'やくそう',null,null,'pyramidMummies'],
 ['r211',10,13,31,24,null,null,'pyramidMummies'],
 ['r212',4,4,31,'はでなふく'],
 ['r219',20,17,0x3f,'さとりのしょ',0x60a2,128],
 ['r63',29,25,0x1f,'キメラのつばさ',0x6093,16],
 ['r233',22,4,0x7f,384,0x60a3,16],
 ['r238',4,5,0x1f,null,0x60a3,8],
 ['r238',9,5,0x1f,null,0x60a3,4],
 ['r197',3,3,0x1f,'ゆうしゃのたて',0x609e,64],
 ['r197',8,9,0x1f,1016,0x609e,16],
 ['r197',7,13,0x1f,960,0x609e,4],
 ['r242',14,21,0x1f,'ひかりのよろい',0x60a4,1],
 ['r25',15,16,null,'いかづちのつえ',0x60a7,16],
 ['r20',22,18,0x1f,'どくばり',0x608f,4],
 ['r20',22,20,0x1f,'こんぼう',0x608f,2],
 ['r165',17,19,0x1f,'ゆめみるルビー',0x609a,128],
 ['r229',11,11,31,'やまびこのふえ',0x60a2,8],
 ['r229',12,11,31,552,0x60a2,4],
 ['r229',11,12,31,'いのちのきのみ',0x60a2,2],
 ['r229',12,12,31,'いのちのきのみ',0x60a2,1],
 ['r231',4,17,31,'ぬののふく',0x60a3,64],
 ['r231',2,15,31,null,0x60a3,128,true],
 ['r231',15,17,31,null,0x60a3,32,true],
 ['r202',4,39,0x3f,'もろはのつるぎ',0x609e,2],
 ['r203',19,19,0x1f,null,0x609e,1,'zomaMimic'],
 ['r203',20,19,0x1f,'いのちのいし',0x609f,128],
 ['r203',21,19,0x1f,'せかいじゅのは',0x609f,64],
 ['r203',22,19,0x1f,'けんじゃのいし',0x609f,32],
 ['r203',23,19,0x1f,'いのりのゆびわ',0x609f,16],
 ['r203',24,19,0x1f,null,0x609f,8,'zomaMimic']
];
const entries=rows.map(([room,x,y,open,reward,address,mask,trap])=>({
 id:room+':'+x+','+y,room,x,y,open,address,mask,...(trap?{trap}:{}),...(Number.isInteger(reward)?{gold:reward}:reward?{item:reward}:{empty:!trap})
}));
// SFC remake ground rewards that have an identifiable counterpart on
// the unchanged FC geometry. Do not manufacture nonexistent pots/cabinets.
// Source: https://way78.com/dq3/sfc/itemget.html and
// https://dqwiz.net/dq3re/medal.html (SFC, not mobile substitutions).
const fieldEntries=[
 ['r9',23,23,'ちいさなメダル','reeve-rock'],
 ['r4',9,11,'ちいさなメダル'],
 ['r25',15,14,'ちいさなメダル','day'],
 ['r148',8,7,'ちいさなメダル'],
 ['r33',18,20,'ちいさなメダル'],
 ['r35',14,4,'ちいさなメダル'],
 ['r37',8,18,'ちいさなメダル'],
 // Existing FC cemetery tiles 0x17 and the adjacent paths.
 ['r20',14,3,'ちいさなメダル'],
 ['r80',6,39,'ちいさなメダル'],
 ['r6',29,4,'ちいさなメダル'],
 ['r6',26,6,'すばやさのたね'],
 ['r6',27,8,'すごろくけん'],
 // The unique northeast swamp, island grave and flower ring, and
 // the north-centre of the travel shrine's central decorative tile ring.
 ['r21',24,7,'ちいさなメダル'],
 ['r19',18,13,'ラックのたね'],
 ['r19',38,11,'ちいさなメダル'],
 ['r39',10,9,'ちいさなメダル'],
 // SFC furnishing rewards adapted to their identifiable FC rooms.
 // These are loose floor finds at the corresponding wall, not new furniture.
 // Ariahan: hero's two rooms, southeast castle room, separate prison cells.
 ['upstairs',8,1,'ちからのたね'],
 ['upstairs',2,1,5],
 ['castle',24,28,'ちいさなメダル','day'],
 ['castle',28,28,'どくけしそう','day'],
 ['r69',1,1,500,'day'],
 ['r69',10,1,'ちからのたね','day'],
 // Reeve: northeast locked house, and the elder's upper room.
 ['r9',20,1,'かしこさのたね'],
 ['r110',2,3,'どくけしそう'],
 // Small shrine: northwest inside the gated shrine, southwest/east pot pair.
 ['r27',1,3,'ちいさなメダル'],
 ['r27',2,3,'キメラのつばさ'],
 // Romaria: public inn and its private sleeping room; garden east of pool.
 ['r1',23,40,'まんげつそう'],
 ['r1',27,39,'どくけしそう'],
 ['r1',19,2,'ちいさなメダル'],
 // Noaniels: northeast house, southwest house, inn upper room, item-shop wall.
 ['r11',25,6,'ちからのたね'],
 ['r11',2,27,'すばやさのたね'],
 ['r120',9,5,'まんげつそう'],
 ['r11',5,12,'すごろくけん'],
 // Isis: southeast weapon shop and eastern castle room.
 ['r80',30,33,'ちいさなメダル'],
 ['r85',30,10,'すごろくけん'],
 // Portoga: inn bedroom, northeast paddock, northern house upper room,
 // and the western shore's separate basement.
 ['r10',37,12,'すごろくけん'],
 ['r10',38,6,'ちいさなメダル'],
 ['r112',3,2,'ちからのたね'],
 ['r111',5,4,'ちいさなメダル'],
 // Baharata: the pepper shop stair is beside the customer who mentions
 // the closed pepper shop; the inn and eastern home retain their rooms.
 ['r125',1,5,'たびびとのふく'],
 ['r14',23,18,'すごろくけん'],
 ['r14',23,2,'ちいさなメダル'],
 // Muor market's upper room, away from the Ortega helmet conversation.
 ['r137',1,2,'すごろくけん'],
 ['r137',2,2,'ちいさなメダル'],
 // Lancel's western dwelling.
 ['r15',2,39,'すごろくけん'],
 ['r15',2,42,5],
 // Jipang: north-east and north-west houses, basement pottery, and
 // the east palace rooms. Leave Yayoi's original pot (5,3) untouched.
 ['r23',31,40,'きのぼうし'],
 ['r23',3,44,'ふしぎなきのみ'],
 ['r23',7,44,'どくがのこな'],
 ['r138',5,5,'ちからのたね'],
 ['r138',5,6,'ちいさなメダル'],
 ['r23',26,17,'ちからのたね'],
 ['r23',27,20,'ちいさなメダル'],
 ['r23',25,5,'うろこのたて'],
 ['r23',26,5,'けいこぎ'],
 // Pirate house: north-west captain's room and north pot / barrel room;
 // the basement jail reward remains behind the native prison door.
 ['r24',3,5,'ルーズソックス'],
 ['r24',10,5,'すごろくけん'],
 ['r24',14,5,'すごろくけん'],
 ['r24',12,5,'ちいさなメダル'],
 ['r140',3,1,'ちいさなメダル','day'],
 // Samanao eastern ground-floor room, king's bedroom and dungeon bed.
 ['r97',25,10,'ちいさなメダル'],
 ['r98',17,4,'こんぼう'],
 ['r95',16,30,'いのちのいし','troll'],
 ['r96',2,1,'ちいさなメダル','troll'],
 // The northern cabinet of the transformation elder's single room.
 ['r141',3,4,'ちいさなメダル'],
 ['r141',4,4,'シルクハット'],
 // Alefgard's harbour: room by the bed, west wall, and northeast pier.
 ['r145',8,11,'ラックのたね'],
 ['r145',5,18,'ちからのたね'],
 ['r145',25,8,'ちいさなメダル'],
 // Ladatorm town: flower patch east of the weapon shop, castle-town
 // northeast edge, the church-linked prison and southeast dwelling.
 ['r7',11,8,'ふしぎなきのみ'],
 ['r7',29,2,'ちいさなメダル'],
 ['r101',5,2,'すごろくけん'],
 ['r103',5,2,'いのちのきのみ'],
 // Ladatorm Castle: eastern wall and the cat's actual front (facing left),
 // kitchen, guest quarters, and the room containing the solar stone.
 ['r105',26,7,'すごろくけん'],
 ['r105',24,5,'すごろくけん'],
 ['r105',17,11,'ちいさなメダル'],
 ['r108',1,3,'すごろくけん'],
 ['r106',3,1,'すばやさのたね'],
 ['r106',4,2,550],
 // Garai's house equivalent is the shrine above the silver harp room.
 ['r40',8,5,'ちいさなメダル'],
 // Domdora: inn, resident who sneezes, and northeast pasture corner.
 ['r18',17,17,'うさみみバンド'],
 ['r18',6,36,'ちいさなメダル'],
 ['r18',29,32,'ちいさなメダル'],
 // Mercado: northwest enclosure, southwest open space, and empty
 // southeast shop counter front.
 ['r16',4,4,'ちいさなメダル'],
 ['r16',6,26,'いのりのゆびわ'],
 ['r16',24,26,'すごろくけん'],
 // Maira: the smith's western home, southern home, bath entrance and
 // the existing shop room upstairs. Fairy-flute location is unchanged.
 ['r26',2,17,'ぬののふく'],
 ['r26',3,17,'すごろくけん'],
 ['r26',9,27,'すごろくけん'],
 ['r26',11,9,'ちいさなメダル'],
 ['r142',1,1,'すごろくけん'],
 ['r142',2,1,'ちいさなメダル'],
 // Rimuldar: northwest house and the northern western dwelling's
 // separate upper room. Not the existing Ortega inn chest.
 ['r17',15,4,'かしこさのたね'],
 ['r17',16,3,'すごろくけん'],
 ['r17',17,3,'ちいさなメダル'],
 ['r129',2,2,'ちいさなメダル'],
 ['r129',3,1,'ちからのたね'],
 ['r129',1,4,'さとりのしょ'],
 // Remaining room-correspondence finds: FC architecture kept unchanged.
 // Kazave upper sleeping quarters; Assaram southeast inn.
 ['r131',8,7,'いのちのきのみ'],
 ['r12',23,22,'どくがのこな','thief-key'],
 // Desert shrine's northwestern interior, two distinct finds.
 ['r30',3,2,'ちいさなメダル'],
 ['r30',4,2,'すごろくけん'],
 // Sue's northern and southeastern dwelling, not the well/old facility.
 ['r25',14,2,'ちいさなメダル'],
 ['r25',20,23,'すばやさのたね'],
 // Samanao northwest approach and eastern house.
 ['r6',8,2,'すごろくけん'],
 ['r6',23,14,'ちからのたね'],
 // Ariahan hero's ground-floor home and two palace levels.
 ['town',5,38,'やくそう'],
 ['king',2,21,'ラックのたね','day'],
 ['castle',3,3,'ちいさなメダル','thief-key-day'],
 // Edinbear's distinct southwest and southeast exterior gardens.
 ['r2',2,35,'ちいさなメダル'],
 ['r2',17,40,'ちいさなメダル'],
 // Tedon's northern coffin southwest (GBC documented counterpart);
 // the existing inspect-tomb interaction remains separate.
 ['r133',3,5,'いのちのきのみ'],
 // Prison shrine's northwest locked cell and the hobbit shrine's
 // northern throne area; Lancel's east temple dead end.
 ['r29',4,7,'ちいさなメダル'],
 ['r34',7,1,'ちいさなメダル'],
 ['r15',27,3,'ちいさなメダル'],
 // Rain shrine central decorative floor and northeast approach.
 ['r41',9,9,'ちいさなメダル'],
 ['r41',14,3,'ぎんのロザリオ'],
 // Remaining SFC non-chest rewards, adapted to corresponding accessible FC
 // floor positions where the original furniture/room shape differs.
 ['town',5,11,25],
 ['town',27,12,'ちいさなメダル','night'],
 ['r9',4,3,'ちからのひみつ'],
 ['r1',2,32,'ちいさなメダル'],
 ['r1',2,33,'かわのぼうし'],
 ['r1',5,37,'くじけぬこころ'],
 ['r1',6,37,'あたまがさえるほん'],
 ['r1',30,5,'すごろくけん','night'],
 ['r1',18,25,'ちいさなメダル'],
 ['r1',27,23,'ちいさなメダル'],
 ['r77',5,3,'ずるっこのほん'],
 ['r77',4,4,'ちいさなメダル','final-key'],
 ['r131',2,2,'けがわのフード'],
 ['r20',24,18,'ステテコパンツ'],
 ['r119',6,2,'かなしいものがたり'],
 ['r120',8,5,'かわのこしまき'],
 ['r132',22,7,'ちいさなメダル'],
 ['r121',12,3,'ユーモアのほん','magic-key'],
 ['r121',10,3,'ちいさなメダル','magic-key'],
 ['r30',5,2,'おてんばじてん'],
 ['r80',13,5,'すばやさのたね'],
 ['r81',3,1,'ステテコパンツ'],
 ['r82',3,1,'あたまがさえるほん','night'],
 ['r85',30,17,'まけたらあかん'],
 ['r111',7,1,'かなしいものがたり'],
 ['r36',12,8,'ちいさなメダル','final-key'],
 ['r51',18,26,'ちいさなメダル'],
 ['r92',2,12,'ひのきのぼう'],
 ['r92',11,12,'ちいさなメダル'],
 ['r22',4,29,'かわのこしまき'],
 ['r22',5,8,'いのちのきのみ'],
 ['r22',29,15,'ちいさなメダル','final-key'],
 ['r21',27,19,55],
 ['r134',3,2,'くろずきん','day'],
 ['r2',29,1,'おしゃれなスーツ'],
 ['r2',30,1,'パーティドレス'],
 ['sueWellShaft',12,3,'すごろくけん'],
 ['r23',21,57,'ぬののふく'],
 ['r23',11,5,'ふしぎなきのみ'],
 ['r19',29,11,'ちからのひみつ'],
 ['r19',30,11,'かいうんのほん'],
 ['r97',0,6,'ちいさなメダル'],
 ['r97',19,1,'いのちのきのみ'],
 ['r98',16,3,'ずるっこのほん'],
 ['r32',3,2,'すごろくけん'],
 ['r32',6,2,'ちいさなメダル'],
 ['r32',9,2,'すごろくけん'],
 ['r102',4,2,'かいうんのほん'],
 ['r102',5,2,'あまえんぼうじてん'],
 ['r108',2,3,'ステテコパンツ'],
 ['r40',7,5,'モヒカンのけ'],
 ['r18',7,11,'おしゃぶり'],
 ['r18',5,33,'ユーモアのほん'],
 ['r18',27,22,'ちいさなメダル'],
 ['r16',9,6,'ヘビメタリング'],
 ['r16',4,18,'すごろくけん'],
 ['r16',5,18,'パーティドレス'],
 ['r16',6,18,'やさしくなれるほん'],
 ['r16',4,19,'しゅくじょへのみち'],
 ['r16',5,19,'あたまがさえるほん'],
 ['r16',6,19,'ごうけつのひけつ'],
 ['r16',8,19,'まけたらあかん'],
 ['r26',24,10,'ふしぎなきのみ'],
 ['r26',17,13,'ちいさなメダル'],
 ['r17',36,22,'くじけぬこころ'],
 ['r128',2,9,'ちいさなメダル'],
 ['r129',2,3,'きんのクチバシ'],
 ['r42',5,8,'ちいさなメダル'],
 ['zenithKeep',11,17,'ちいさなメダル'],
].map(([room,x,y,item,gate])=>Object.freeze({id:'remake-floor:'+room+':'+x+','+y,room,x,y,...(Number.isInteger(item)?{gold:item}:{item}),open:null,fieldOnly:true,gate}));
entries.push(...fieldEntries);
function fieldAvailable(e,q){
 if(e?.gate==='night'&&q?.overworldNight!==true)return false;
 if(e?.gate==='magic-key'&&!(q?.pyramidChests&1)&&!(q?.f608e&8))return false;
 if(e?.gate==='final-key'&&!(q?.f608e&8))return false;
 if(['thief-key','thief-key-day'].includes(e?.gate)&&!(q?.f60bf&2))return false;
 if(e?.gate==='thief-key-day'&&q?.overworldNight===true)return false;
 if(e?.gate==='troll'&&!(q?.f60cd&32))return false;
 if(e?.gate==='day'&&q?.overworldNight===true)return false;
 if(e?.gate==='reeve-rock'){
  const rock=g.DQ3Reeve?.rock(q)||[23,23];
  return rock[0]!==e.x||rock[1]!==e.y;
 }
 return !!e;
}
function fieldAt(s){
 const e=fieldEntries.find(e=>e.room===s.room&&e.x===s.x&&e.y===s.y);
 return fieldAvailable(e,s.quest)?e:null;
}
function fieldClaim(q,e){
 if(!fieldEntries.includes(e)||!fieldAvailable(e,q))return false;
 const saved=restore(q);
 if(saved.treasureClaims.includes(e.id))return false;
 q.treasureClaims=[...saved.treasureClaims,e.id];
 return true;
}
const bySite=new Map(entries.map(e=>[e.room+':'+e.x+','+e.y,Object.freeze(e)]));
const caveRoom=r=>r==='r48'?'r47':r;
const nativeKey=box=>!box.fieldOnly&&Number.isInteger(box.address)&&(box.room==='r202'||box.room==='r203')?'f'+box.address.toString(16):null;
const byte=x=>Number.isInteger(x)?x&255:0;
const restore=q=>{
 const set=new Set(Array.isArray(q?.treasureClaims)?q.treasureClaims:[]);
 const wins=new Set(Array.isArray(q?.pyramidGuardWins)?q.pyramidGuardWins:[]);
 return {pyramidGuardWins:entries.filter(e=>e.trap==='pyramidMummies'&&wins.has(e.id)&&!set.has(e.id)).map(e=>e.id),f609e:byte(q?.f609e),treasureClaims:entries.filter(e=>{
  const key=nativeKey(e);
  return set.has(e.id)||key&&(byte(q?.[key])&e.mask);
 }).map(e=>e.id)};
};
function remember(flags,box){
 flags.treasureClaims.push(box.id);
 flags.pyramidGuardWins=flags.pyramidGuardWins.filter(id=>id!==box.id);
 const key=nativeKey(box);
 if(key)flags[key]=byte(flags[key])|box.mask;
}
function edits(room,q){
 const claimed=new Set(restore(q).treasureClaims);
 if(typeof q?.treasurePending==='string')claimed.add(q.treasurePending);
 return entries.filter(e=>e.room===caveRoom(room)&&claimed.has(e.id)&&Number.isInteger(e.open)).map(e=>[e.x,e.y,e.open]);
}
function recipient(e,owner,items){
 if(items.length<8)return owner;
 const nativeOrder=Array.isArray(e.partyRows)?e.partyRows.map(x=>x.id):Object.keys(e.partyBags||{});
 return nativeOrder.find(id=>id!==owner&&Array.isArray(e.partyBags?.[id])&&e.partyBags[id].length<8);
}
function action(q,e){
 if(e.kind==='treasureRubyNote'&&e.room==='r165'&&e.x===17&&e.y===19&&restore(q).treasureClaims.includes('r165:17,19'))
  return {flags:q,items:(e.items||[]).slice(),message:331};
 if(!['search','treasureOpen','treasureClaim','treasureGuardWin'].includes(e.kind))return null;
 let box=bySite.get(caveRoom(e.room)+':'+e.x+','+e.y);
 if(!box||box.fieldOnly)return null;
 if(box.room==='r117'&&(q?.f60cd&128))box={...box,item:undefined,gold:undefined,empty:true};
 const flags={...q,...restore(q)},items=(e.items||[]).slice(),owner=e.owner||'hero';
 const out=(message,more={})=>({flags,items,message,...more});
 if(flags.treasureClaims.includes(box.id))return e.kind==='search'?out([327,326]):null;
 if(e.kind!=='search'&&e.treasureId!==box.id)return null;
 const guarded=box.trap==='pyramidMummies';
 if(e.kind==='treasureGuardWin'){
  if(!guarded||flags.treasurePending!==box.id)return null;
  if(!flags.pyramidGuardWins.includes(box.id))flags.pyramidGuardWins.push(box.id);
  return out(null,{after:'treasureClaim',afterExtra:{treasureId:box.id}});
 }
 const to=box.item?recipient(e,owner,items):null;
 // The authorised full-inventory branch never alters a carrier's inventory.
 const ground=box.open===null;
 if(box.item&&!to&&!nativeKey(box)&&(!guarded||flags.pyramidGuardWins.includes(box.id))&&(e.kind!=='search'||ground)){
  if(e.reserveAward===box.item&&(e.kind!=='treasureClaim'||flags.treasurePending===box.id)){
   delete flags.treasurePending;
   remember(flags,box);
   return out(e.kind==='search'?327:e.kind==='treasureOpen'?100:null,
     {reserveAwarded:box.item,got:box.item,substitute:box.item});
  }
  delete flags.treasurePending;
  return out(null,{full:true,overflowItem:box.item});
 }
 // The Su well is searched on the ground south of the well, not opened as a chest.
 if(e.kind==='search'&&box.open===null){
  if(!to)return out(null,{full:true});
  flags.treasurePending=box.id;
  return out(327,{after:'treasureClaim',afterExtra:{treasureId:box.id}});
 }
 if(e.kind==='search')return out(327,{after:'treasureOpen',afterExtra:{treasureId:box.id}});
 if(e.kind==='treasureOpen'){
  flags.treasurePending=box.id;
  return out(100,{after:'treasureClaim',afterExtra:{treasureId:box.id}});
 }
 if(flags.treasurePending!==box.id)return null;
 if(guarded&&!flags.pyramidGuardWins.includes(box.id))return out(null,{
  displayId:'pyramidMummies',displayLines:[['どこからともなく　ぶきみな　こえが','きこえてきた……。']],pyramidMummies:box.id
 });
 delete flags.treasurePending;
 remember(flags,box);
 if(box.trap==='zomaMimic')return out(428,{zomaMimic:true,displayLines:[['{F5}は　たからばこを　あけた！','なんと　たからばこは','ミミックだった！']]});
 if(box.trap==='nativeMimic')return out(428,{nativeMimic:true,displayLines:[['なんと　たからばこは','ミミックだった！']]});
 if(box.trap===true)return out(429,{arpTrap:true});
 if(box.empty)return out(329,{open:true});
 if(!box.item)return out(38,{goldDisplay:box.gold,goldFound:box.gold,open:true});
 const aftermath=box.id==='r165:17,19'?{after:'treasureRubyNote'}:{};
 if(!to&&nativeKey(box))return out(101,{zomaChestFull:box.item,substitute:box.item});
 if(to===owner){items.push(box.item);return out(101,{got:box.item,substitute:box.item,...aftermath});}
 return out(101,{got:box.item,substitute:box.item,bagUpdates:{[to]:[...e.partyBags[to],box.item]},...aftermath});

}
function inspect(room,x,y,q){
 const box=bySite.get(caveRoom(room)+':'+x+','+y);
 return box&&(!box.fieldOnly||fieldAvailable(box,q))&&!box.empty&&!box.trap&&!restore(q).treasureClaims.includes(box.id)&&q?.treasurePending!==box.id?(box.gold?'gold':'item'):null;
}
const api=Object.freeze({entries:Object.freeze(entries),restore,edits,action,inspect,fieldAt,fieldClaim});
g.DQ3Treasure=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
