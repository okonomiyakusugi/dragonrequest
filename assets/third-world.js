/* Original ancient-era extension, FC DQ3 re-tile.
 * Geographic source: https://dq11.org/dq11_map.html (linked world diagram)
 * and https://dq11.jp/s/pf/world/index.html (official inhabitants/geography).
 * Coastline and major landmarks were transcribed by hand from the guide's
 * labelled world diagram; no reference image, ROM, or source screenshot is
 * shipped or sampled at runtime. Ancient-era settlements, routes, terrain
 * details, bridges and encounters are original adaptations, not XI data. */
(()=>{'use strict';
const field='ancientField', village='ancientVillage', shrine='ancientSanctuary', castle='ancientCastle', castleHall='ancientCastleHall', spiritRoom='ancientRubissRoom';
const commons='ancientCastleCommons', chapel='ancientCastleChapel', garden='ancientCastleGarden', conclave='ancientCastleConclave';
const castleWingRooms=[commons,chapel,garden,conclave];
const castleStair=[21,4], castleArrival=[18,26], castleExit=[18,27];
const hallExit=[10,19], castleKing=[10,5], spiritStair=[12,17], spiritExit=[8,13];
const castleDoors=[
 {at:[15,14],room:commons,arrive:[4,14],out:[4,15],back:[15,15]},
 {at:[31,14],room:commons,arrive:[22,14],out:[22,15],back:[31,15]},
 {at:[34,20],room:chapel,arrive:[8,14],out:[8,15],back:[34,21]},
 {at:[14,7],room:garden,arrive:[7,13],out:[7,14],back:[14,8]},
 {at:castleStair,room:castleHall,arrive:[10,18],out:hallExit,back:[21,5]},
 {at:[29,7],room:conclave,arrive:[8,13],out:[8,14],back:[29,8]}
];
const commonsStair=[27,10], chapelStair=[13,5];
const castleServices={
 'ancient-spirit-smith':[conclave,[5,7]],'ancient-royal-guard':[castle,[17,21]],
 'ancient-royal-arms':[commons,[8,4]],'ancient-royal-healer':[chapel,[8,8]],
 'ancient-royal-citizen':[castle,[37,22]],'ancient-royal-minister':[castleHall,[13,8]],
 'ancient-royal-attendant':[castleHall,[6,13]]
};
const gate={room:'r197',x:5,y:6},gateLanding=[7,6],rubissSpot=[15,18],rubissLanding=[15,19];
const fissureRows={0:[9,10,11],1:[9,10,11],2:[8,9],3:[7,8,9],4:[6,7,8],5:[5,6,7],6:[4,5],7:[3,4],8:[3]};
const spawn=[16,26], returnAt=[6,4], villageExit=[16,28], elder=[6,7], healer=[24,22], guide=[12,17], shrineExit=[7,13], oracle=[7,5];
const W=146,H=114;
const ready=q=>q?.abyssSplitHero===true&&Number.isInteger(q.abyssZomaBest)&&q.abyssZomaBest>0;
const canEnter=q=>ready(q)&&(q?.ancientRubissNews===true||q?.thirdWorldUnlocked===true);
const restore=q=>({thirdWorldUnlocked:ready(q)&&q?.thirdWorldUnlocked===true,ancientKingNews:ready(q)&&(q?.ancientKingNews===true||q?.thirdWorldUnlocked===true),ancientRubissNews:ready(q)&&(q?.thirdWorldUnlocked===true||q?.ancientKingNews===true&&q?.ancientRubissNews===true)});
const released=q=>!!(q?.f60ba&32)||q?.abyssSplitHero===true&&q?.lateComplete===true;
const isFissure=(room,x,y)=>room===gate.room&&fissureRows[y]?.includes(x)===true;
const atGate=s=>s.room===gate.room&&s.x===gate.x&&s.y===gate.y;
const grid=Array.from({length:H},()=>Array(W).fill(0));
const terrain=Array.from({length:H},()=>Array(W).fill(null));
// Diagram axes in its own reference coordinate space, kept to allow editing
// against the named locations without embedding any external bitmap.
const fromRef=(x,y)=>[Math.round((x-42)/4.17),Math.round((y-140)/4.35)];
const toRef=(x,y)=>[42+x*4.17,140+y*4.35];
const main=[[73,244],[80,221],[86,204],[87,183],[94,154],[104,180],[113,197],[126,199],[135,193],[153,193],[161,181],[177,200],[205,210],[224,217],[246,222],[259,193],[281,191],[291,194],[303,203],[322,202],[328,225],[341,230],[359,213],[363,216],[379,194],[402,190],[418,194],[442,183],[457,191],[470,202],[468,213],[476,240],[477,246],[507,253],[519,259],[530,273],[550,283],[560,294],[559,318],[550,321],[528,320],[522,352],[508,362],[499,357],[492,338],[476,343],[466,338],[467,322],[449,316],[435,305],[424,316],[401,328],[378,358],[373,378],[356,390],[354,415],[370,432],[389,444],[399,454],[414,458],[435,444],[437,465],[430,485],[412,488],[403,498],[387,489],[372,492],[353,485],[337,493],[324,484],[300,471],[285,475],[279,484],[261,476],[248,479],[238,489],[222,493],[218,503],[188,510],[154,531],[138,522],[123,505],[116,493],[110,473],[105,464],[115,441],[108,428],[80,419],[89,396],[111,387],[129,378],[133,365],[145,354],[152,363],[162,349],[171,378],[181,382],[185,397],[198,397],[204,384],[206,365],[212,334],[193,313],[179,292],[166,299],[157,286],[144,298],[131,289],[117,301],[110,293],[102,296],[95,275],[88,277],[78,263]];
const south=[[226,492],[242,517],[263,519],[271,539],[288,541],[304,529],[321,533],[331,516],[346,515],[355,526],[369,539],[389,542],[402,538],[420,516],[439,514],[443,490],[454,489],[457,475],[469,486],[466,501],[476,512],[506,524],[518,510],[524,478],[518,460],[528,450],[537,432],[550,425],[555,412],[574,403],[568,423],[578,442],[573,453],[584,470],[587,490],[580,503],[582,518],[592,513],[601,509],[606,524],[591,532],[582,526],[573,539],[580,559],[578,575],[563,569],[550,561],[547,581],[536,579],[529,561],[510,583],[494,596],[476,594],[460,590],[438,594],[424,585],[408,567],[390,555],[382,546],[363,561],[361,582],[345,588],[331,603],[308,609],[295,603],[270,591],[269,576],[247,563],[239,543],[229,523]];
const islands=[
 [[306,166],[313,158],[322,161],[330,170],[319,179],[308,177]],
 [[70,363],[77,354],[85,358],[90,370],[83,383],[72,376]],
 [[104,598],[119,590],[131,587],[135,578],[145,580],[153,588],[162,595],[157,608],[145,613],[130,609],[114,614],[104,608]],
 [[589,289],[595,281],[605,283],[611,292],[604,299],[593,298]],
 [[337,502],[344,503],[354,510],[353,517],[345,517],[340,512]],
 [[409,290],[421,282],[437,291],[442,301],[431,306],[416,301]],
 [[525,392],[531,385],[536,388],[536,399],[531,406],[525,402]],
 [[559,329],[565,329],[570,343],[566,350],[560,344]]
];
const snow=[[70,145],[168,145],[250,198],[274,223],[263,246],[280,273],[254,282],[253,307],[227,354],[200,362],[156,320],[94,307],[66,270]];
const lake=[[[411,251],[421,249],[430,257],[427,268],[417,271],[410,263]],[[142,476],[148,475],[153,482],[149,489],[143,489]],[[171,429],[179,426],[184,431],[177,439],[169,437]],[[299,572],[309,565],[320,569],[324,579],[315,587],[302,585]],[[432,546],[444,538],[452,547],[451,561],[439,559],[432,553]]];
const inPoly=(x,y,p)=>{let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}return inside;};
const inside=(x,y,p)=>p.some(poly=>inPoly(x,y,poly));
const hash=(x,y)=>((Math.imul(x+31,73856093)^Math.imul(y+17,19349663))>>>0)%1000/1000;
const smooth=(x,y,span=5)=>{const i=Math.floor(x/span),j=Math.floor(y/span),u=x/span-i,v=y/span-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return (hash(i,j)*(1-s)+hash(i+1,j)*s)*(1-t)+(hash(i,j+1)*(1-s)+hash(i+1,j+1)*s)*t;};
const oval=(x,y,a,b,rx,ry)=>((x-a)/rx)**2+((y-b)/ry)**2<=1;
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
 const [rx,ry]=toRef(x,y),m=inPoly(rx,ry,main),s=inPoly(rx,ry,south),i=inside(rx,ry,islands);
 if(!(m||s||i)||inside(rx,ry,lake))continue;
 const n=smooth(x,y),small=hash(x,y),wood=oval(rx,ry,183,428,85,65)||oval(rx,ry,310,273,67,78)||oval(rx,ry,491,303,38,39),snowy=inPoly(rx,ry,snow);
 const desert=s&&rx>380&&rx<519&&ry>500,volcanic=s&&rx>=519&&ry<550;
 let area=snowy?'snow':desert?'desert':volcanic?'volcano':wood?'forest':ry<250?'high':'plains';
 terrain[y][x]=area;
 let t=area==='snow'?(n>.82?6:30):area==='desert'?(n>.77?5:1):area==='volcano'?(n>.72?6:n>.43?5:2):
   area==='forest'?(n>.57?4:n>.35?3:2):area==='high'?(n>.76?6:n>.52?5:n>.35?3:2):(n>.72?4:n>.52?3:n<.19?5:2);
 if(area==='plains'&&small<.09)t=2;
 // Interior mountain ridges not copied from the simplified source map.
 if((oval(rx,ry,216,350,16,27)||oval(rx,ry,272,321,18,27)||oval(rx,ry,457,213,12,18)||oval(rx,ry,550,480,10,22))&&n>.39)t=6;
 if(i&&!m&&!s)t=6; // scenic small islands, no false boat access
 grid[y][x]=t;
}
// Western river with two FC bridge crossings, approximate from diagram.
const riverPath=[[109,456],[139,462],[165,465],[193,460],[224,456],[245,459],[266,473]].map(p=>fromRef(...p));
for(let j=1;j<riverPath.length;j++){const [x0,y0]=riverPath[j-1],[x1,y1]=riverPath[j],steps=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=steps;k++){const x=Math.round(x0+(x1-x0)*k/steps),y=Math.round(y0+(y1-y0)*k/steps);if(grid[y]?.[x]&&!(grid[y][x]===6))grid[y][x]=0;}}
for(const ref of [[151,464],[227,457]]){const [x,y]=fromRef(...ref);for(let i=-1;i<=1;i++)if(grid[y+i]?.[x]!==undefined)grid[y+i][x]=27;}
const pass=t=>[1,2,3,4,5,8,9,12,13,17,21,27,30,31].includes(t);
const neighbors=([x,y])=>[[x,y+1],[x+1,y],[x-1,y],[x,y-1]];
const key=(x,y)=>y*W+x;
function component(start){
 const seen=new Set(),queue=[start],points=[];
 for(let q=0;q<queue.length;q++){const [x,y]=queue[q];if(!pass(grid[y]?.[x]))continue;const k=key(x,y);if(seen.has(k))continue;seen.add(k);points.push([x,y]);queue.push(...neighbors([x,y]));}
 return points;
}
function components(){
 const all=[],seen=new Set();for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!pass(grid[y][x])||seen.has(key(x,y)))continue;
  const c=component([x,y]);c.forEach(([a,b])=>seen.add(key(a,b)));all.push(c);
 }return all.sort((a,b)=>b.length-a.length);
}
// Connect genuine land components on the same mainland via a traversable
// mountain pass rather than erasing coastline. Small disconnected scraps
// remain cliff terrain (possible later sea/sky expansion).
function joinLand(){
 let comps=components();
 for(let iter=0;iter<20;iter++){
  let changed=false;
  const big=comps.filter(c=>c.length>=12);
  for(let j=1;j<big.length;j++){
   const small=new Set(big[j].map(p=>key(...p))),target=new Set(big[0].map(p=>key(...p))),seen=new Set(),queue=big[j].map(p=>[p,[]]);let solution=null;
   for(let k=0;k<queue.length;k++){
    const [p,path]=queue[k],id=key(...p);if(seen.has(id))continue;seen.add(id);
    if(target.has(id)){solution=path;break;}
    for(const next of neighbors(p)){
      const raw=grid[next[1]]?.[next[0]];if(raw&&raw!==6&&!pass(raw))continue;if(raw===undefined||raw===0)continue;
      if(!seen.has(key(...next)))queue.push([next,raw===6?[...path,next]:path]);
    }
   }
   if(solution?.length){for(const [x,y] of solution)grid[y][x]=terrain[y][x]==='snow'?30:5;changed=true;break;}
  }
  if(!changed)break;
  comps=components();
 }
 for(const c of components())if(c.length<12)for(const [x,y] of c)grid[y][x]=6;
}
joinLand();
const taken=new Set();
function place(ref,tile,candidates=null){
 const [x,y]=fromRef(...ref),pool=candidates??components().flat(), sorted=pool.filter(p=>!taken.has(key(...p))&&neighbors(p).some(([a,b])=>pass(grid[b]?.[a])&&!taken.has(key(a,b))));
 sorted.sort((a,b)=>((a[0]-x)**2+(a[1]-y)**2)-((b[0]-x)**2+(b[1]-y)**2));
 const best=sorted[0];if(!best)throw Error('No ancient landmark location for '+ref);
 taken.add(key(...best));grid[best[1]][best[0]]=tile;return Object.freeze(best.slice());
}
const villageMarker=place([338,480],17),shrineMarker=place([328,300],9);
const landmarks=[
 {id:'ancientTree',name:'いのちのたいじゅ',ref:[312,251],tile:21,theme:'grove',track:'shrine',lines:[['＊「このきから　いのちが','　　うまれたのじゃ。'],['　　あたたかな　ひかりは','　　こころのやみを　てらす。']]},
 {id:'ancientWest',name:'もりのむら',ref:[193,467],tile:17,theme:'forest',track:'town',lines:[['＊「もりの　みずと　めぐみで','　　わしらは　くらしている。'],['　　きたの　だいちは','　　ゆきで　おおわれておるぞ。']]},
 {id:'ancientSnow',name:'ゆきのほこら',ref:[105,240],tile:9,theme:'snow',track:'shrine',lines:[['＊「よくぞ　ゆきのなかを','　　ここまで　きたな。'],['　　この　ゆきの　しずけさには','　　こおりの　ひかりが　やどる。']]},
 {id:'ancientDesert',name:'すなのオアシス',ref:[442,556],tile:17,theme:'desert',track:'town',lines:[['＊「みずが　わく　ところに','　　ひとは　あつまる。'],['　　ひがしには　もえるやま。','　　その　ほのおは　だいちの','　　ちからを　ひめているという。']]},
 {id:'ancientVolcano',name:'ほのおのほこら',ref:[551,485],tile:9,theme:'fire',track:'shrine',lines:[['＊「この　かまどの　ひは','　　ひのやまの　おくから　くる。'],['　　だが　そのおくで　ゆらめく','　　ほのおの　ひかりは　べつもの。','　　わしには　ちかづけぬのじゃ。']]}
].map(a=>({...a,marker:place(a.ref,a.tile),...({
   ancientWest:{actor:[14,5],spawn:[14,32],exit:[14,33]},
   ancientDesert:{actor:[16,26],spawn:[16,30],exit:[16,31]}
 }[a.id]||{actor:[7,5],spawn:[7,12],exit:[7,13]})}));
// A new royal settlement is separate from the original three sacred tests.
// Native castle pattern (Romaria/Samano/Baramos): 08 09 / 0c 0d.
const royalMarker=place([443,239],12,components()[0].filter(([x,y])=>
 [[x+1,y],[x,y-1],[x+1,y-1]].every(([a,b])=>pass(grid[b]?.[a])&&!taken.has(key(a,b)))&&
 pass(grid[y+1]?.[x])&&!taken.has(key(x,y+1))));
const [rx,ry]=royalMarker,royalEast=[rx+1,ry],royalTop=[rx,ry-1],royalTopEast=[rx+1,ry-1];
const royalMarkers=[royalMarker,royalEast,royalTop,royalTopEast];
for(const [p,tile] of [[royalEast,13],[royalTop,8],[royalTopEast,9]]){
 taken.add(key(...p));grid[p[1]][p[0]]=tile;
}
// Palette variants of the original FC Rubiss/elf poses. No new geometry.
const spiritArt=globalThis.DQ3_CHAPTER_GFX;
function spiritPalette(key,source,from,to){
 const poses=spiritArt?.[source];if(!poses)return;
 spiritArt[key]=Object.fromEntries(Object.entries(poses).map(([dir,frames])=>[dir,frames.map(f=>{
  if(!f.startsWith('!'))return f;
  const a=Array.from(atob(f.slice(1)),c=>c.charCodeAt(0));
  for(let i=1;i<1+a[0]*4;i+=4)if(from.every((v,j)=>a[i+j]===v))to.forEach((v,j)=>a[i+j]=v);
  return '!'+btoa(String.fromCharCode(...a));
 })]));
}
spiritPalette('ancient-spirit-blue','r239actor4',[0,136,44],[0,64,255]);
spiritPalette('ancient-spirit-violet','r239actor4',[0,136,44],[61,0,177]);
spiritPalette('ancient-spirit-rose','r239actor4',[0,136,44],[215,10,104]);
spiritPalette('ancient-spirit-gold','r239actor4',[0,136,44],[255,109,71]);
const forgeRecipes=Object.freeze([['しんわのよろい','そうせいのよろい',600,650],['ウロボロスのたて','むきゅうのたて',500,550],['しんぱんのかぶと','てんめいのかぶと',400,450],['ぎんがのつるぎ','てんがいのつるぎ',450,500],['ルビスのけん＋','ルビスのしんけん',206,550],['ゆめみのけん','ゆめみのしんけん',220,500]].map(([from,to,before,after])=>({from,to,before,after,shards:5,crystals:1})));
const shard='ほしのかけら',crystal='ときのすいしょう';
// Peaceful original adaptation of the southern entrance and tiered
// castle / subterranean southeast neighborhood of SFC VI 牢獄の町.
// Shape reference: https://pidlio.com/dq/dq6sfc/map/zwt03.html
// No cells, artwork, dialogue, prison rooms or event script are copied.
const peaceCastle='ancientPeaceCastle',peaceMarket='ancientPeaceMarket';
const peaceExit=[13,22],peaceDown=[13,9],peaceUp=[15,17],peaceKing=[13,4],peaceSpawn=[13,21];
const peaceSlotAt=(room,x,y)=>room===peaceMarket&&y===5&&x>=11&&x<=15?{machine:x-11}:null;
const services=[
 {room:peaceCastle,id:'ancient-peace-king',at:peaceKing,sprite:'r20actor6',kind:'peaceRecord',lines:[['＊「このしろは　たたかいでなく','　　くらしを　まもるためのもの。'],['　　たびびとよ。いそぐことはない。','　　ここで　やすんでおゆき。']]},
 {room:peaceCastle,id:'ancient-peace-guard',at:[17,14],sprite:'r132actor6',lines:[['＊「ここは　プロトンのしろ。','　　ちかには　いちが　たちます。'],['　　よるでも　あかりが　ともり','　　たびびとを　むかえますよ。」']]},
 {room:peaceCastle,id:'ancient-peace-gardener',at:[6,17],sprite:'r20actor5',lines:[['＊「なつには　みずべに','　　ちいさな　はなが　さくんだ。']]},
 {room:peaceCastle,id:'ancient-peace-inn',at:[21,10],sprite:'r20actor6',kind:'peaceInn',price:80},
 {room:peaceCastle,id:'ancient-peace-child',at:[10,18],sprite:'r20actor5',lines:[['＊「ねえ　みて！ ぼくの　ふね。','　　はっぱで　つくったんだ。'],['　　いけの　むこうまで','　　いくと　いいなあ。」']]},
 {room:peaceCastle,id:'ancient-peace-farmer',at:[20,16],sprite:'r20actor4',lines:[['＊「きょうは　かぶが　よくとれた。','　　ひとりじゃ　たべきれないから'],['　　となりの　おなべにも','　　いれてもらったよ。」']]},
 {room:peaceCastle,id:'ancient-peace-elder',at:[9,6],sprite:'r20actor3',lines:[['＊「このくにでは　ちからを','　　ひとの　くらしに　いかす。'],['　　めに　みえぬほど　ちいさな','　　ものが　ひとの　おもいに','　　こたえるという　つたえがある。'],['　　ほんとうか　どうかは','　　まだ　だれも　しらぬがな。']]},
 {room:peaceMarket,id:'ancient-peace-potter',at:[10,12],sprite:'r20actor4',lines:[['＊「かけた　ちゃわんは','　　すてずに　もっておいで。'],['　　なおしたあとが　のこるのも','　　わたしは　すきなんだよ。」']]},
 {room:peaceMarket,id:'ancient-peace-baker',at:[21,15],sprite:'r20actor3',lines:[['＊「ぱんを　やいたよ。','　　こんがり　やけた　はしっこが'],['　　わたしの　いちばんの','　　ごちそうさ。」']]},
 {room:peaceMarket,id:'ancient-peace-weapon',at:[5,6],sprite:'r20actor6',kind:'weapon',items:[['らいじんのけん',65000],['ふぶきのつるぎ',15000],['みずのはごろも',12500],['みかがみのたて',8800]]},
 {room:peaceMarket,id:'ancient-peace-item',at:[23,11],sprite:'r20actor6',kind:'item',items:[['やくそう',8],['きずぐすり',4000],['どくけしそう',10],['まんげつそう',30],['キメラのつばさ',25],['まほうのせいすい',1200],['いのりのゆびわ',2500]]},
 {room:peaceMarket,id:'ancient-peace-medal',at:[23,6],sprite:'ancient-spirit-gold',kind:'medalVendor',lines:[['＊「ちいさなメダルを　あつめている。','　　まもののメダルと　とりかえよう。']]},
 {room:peaceMarket,id:'ancient-peace-coins',at:[5,11],sprite:'r20actor5',kind:'peaceCoins'},
 {room:peaceMarket,id:'ancient-peace-slot-guide',at:[18,8],sprite:'r20actor5',lines:[['＊「スロットは　うえの　ならび。','　　だいのまえで　Ａを　おすんだ。'],['　　コインは　ひだりの　みせで','　　かっていきなよ。」']]},

 {room:castle,id:'ancient-spirit-smith',at:[8,11],sprite:'ancient-spirit-blue',kind:'forge'},
 {room:village,id:'ancient-village-shop',at:[25,12],sprite:'r20actor6',kind:'item',items:[['やくそう',8],['きずぐすり',4000],['どくけしそう',10],['まんげつそう',30],['いのりのゆびわ',2500],['まほうのせいすい',1200]]},
 {room:village,id:'ancient-village-child',at:[20,17],sprite:'r20actor5',lines:[['＊「きょうは　たねを　まいたよ。','　　おおきな　きに　なるといいな。']]},
 {room:village,id:'ancient-village-mother',at:[21,17],sprite:'r51actor8',lines:[['＊「このこは　むかしの　つたえが','　　だいすきなのよ。'],['　　きずぐすりは　くさを　にて','　　つくるの。ふしぎな　ちからは','　　いらないのよ。」']]},
 {room:village,id:'ancient-mera-child',at:[8,7],sprite:'townActor7',lines:[['＊「たきぎに　ひが　つかないなあ。','　　こまったなあ。」']]},
 {room:'ancientWest',id:'ancient-west-merchant',at:[7,27],sprite:'r20actor6',kind:'item',items:[['やくそう',8],['きずぐすり',4000],['いのちのきのみ',200],['ちからのたね',240],['スタミナのたね',120]]},
 {room:'ancientWest',id:'ancient-west-villager',at:[12,24],sprite:'r20actor5',lines:[['＊「もりに　けものとは　ちがう','　　みたこともない　まものが','　　あらわれたのよ。']]},
 {room:'ancientDesert',id:'ancient-desert-merchant',at:[16,5],sprite:'r20actor6',kind:'item',items:[['やくそう',8],['きずぐすり',4000],['どくけしそう',10],['せいすい',20],['いのりのゆびわ',2500]]},
 {room:'ancientDesert',id:'ancient-desert-villager',at:[20,20],sprite:'r20actor5',lines:[['＊「わたしぶねは　あっても','　　うみは　こわいねえ。','　　いつか　おおきな　ふねを','　　つくりたいよ。']]},
 {room:village,id:'ancient-village-host',at:[23,23],sprite:'r20actor4',lines:[['＊「はじめての　たびなら','　　いりぐち　ちかくに','　　かえりみちを　おぼえておきな。'],['　　からだを　やすめるなら','　　この　いえの　おくが　いいよ。']]},
 {room:village,id:'ancient-village-mason',at:[17,7],sprite:'r20actor3',lines:[['＊「いけの　いしを　つんだのは','　　わしの　おやじじゃった。'],['　　あれから　いくつ　むらが','　　うまれたか　しれぬなあ。']]},
 {room:'ancientWest',id:'ancient-west-lightkeeper',at:[16,23],sprite:'r239actor4',lines:[['＊「あしもとの　いしを','　　ひとつずつ　わたるのよ。'],['　　みずの　むこうの　おじいさんが','　　たびの　ことを　おしえてくれる。']]},
 {room:'ancientWest',id:'ancient-west-herbalist',at:[22,27],sprite:'r20actor4',lines:[['＊「みずべに　はえる　くさを','　　くすりに　するんだよ。'],['　　きたの　ゆきのほこらへ　いくなら','　　くすりを　わすれずにね。']]},
 {room:'ancientWest',id:'ancient-west-inn',at:[21,28],sprite:'r20actor6',kind:'heal'},
 {room:'ancientDesert',id:'ancient-desert-inn',at:[28,27],sprite:'r20actor6',kind:'heal'},
 {room:'ancientDesert',id:'ancient-desert-waterkeeper',at:[27,8],sprite:'r20actor3',lines:[['＊「いどの　みずは','　　あとから　くる　もののために','　　ひとくちぶん　のこしておくれ。']]},
 {room:'ancientDesert',id:'ancient-desert-wallkeeper',at:[27,26],sprite:'r20actor4',lines:[['＊「すなあらしの　あさには','　　いしがきが　すなに　うもれる。'],['　　うみを　わたれる　ふねが','　　いつか　できると　いいなあ。']]},
 {room:castle,id:'ancient-royal-guard',at:[13,6],sprite:'ancient-spirit-blue',lines:[['＊「ここは　せいれいのしろ。','　　われらは　せいれいの　いちぞく。'],['　　ルビスさまも　むかし','　　このしろに　おすまいだった。']]},
 {room:castle,id:'ancient-royal-arms',at:[5,10],sprite:'ancient-spirit-gold',kind:'weapon',items:[['らいじんのけん',65000],['ふぶきのつるぎ',15000],['はやぶさのけん',25000],['みずのはごろも',12500],['ドラゴンシールド',3500],['みかがみのたて',8800]]},
 {room:castle,id:'ancient-royal-healer',at:[21,10],sprite:'ancient-spirit-rose',kind:'heal'},
 {room:castle,id:'ancient-royal-citizen',at:[19,17],sprite:'r239actor4',lines:[['＊「われらは　にんげんよりも','　　ずっと　ながいいのちを　もつ。'],['　　ルビスさまの　えがおを','　　いまでも　おぼえているよ。']]},
 {room:castleHall,id:'ancient-royal-king',at:castleKing,sprite:'ancient-spirit-violet',kind:'record'},
 {room:castleHall,id:'ancient-royal-minister',at:[14,6],sprite:'r132actor6',lines:[['＊「みっつの　ひかりは　このちの','　　いのちを　まもってきた。'],['　　たいじゅ、こおり、ほのおの','　　さいだんを　たずねなされ。'],['　　ひかりが　そろったならば','　　いのちのほこらへ　むかうのじゃ。']]},
 {room:castleHall,id:'ancient-royal-attendant',at:[6,6],sprite:'ancient-spirit-rose',lines:[['＊「ひだりおくの　かいだんは','　　ルビスさまの　おへやに','　　つづいています。'],['　　おへやは　いまも','　　あのころの　ままですよ。']]},
 {room:spiritRoom,id:'ancient-rubiss-attendant',at:[10,5],sprite:'r239actor4',lines:[['＊「ルビスさまは　ときおり','　　この　まどから　とおい　そらを','　　ながめていらした。'],['　　あらそいに　つかれた　ものが','　　いきていける　だいちを','　　つくりたいと……。'],['　　ルビスさまの　ほかにも','　　あらたな　せかいを　もとめ','　　たびだった　せいれいが　いた。']]}
,
 {room:castle,id:'ancient-terrace-guard',at:[19,21],sprite:'ancient-spirit-blue',lines:[['＊「あの　おおかいだんは','　　そらへとのびる　ゆめをみて','　　わたしたちが　つくりました。」']]},
 {room:commons,id:'ancient-commons-keeper',at:[19,12],sprite:'ancient-spirit-rose',lines:[['＊「ここは　せいれいの　いこいのま。','　　ひがしの　かいだんを　のぼると','　　いのりのへやへ　つきますよ。」']]},
 {room:chapel,id:'ancient-chapel-caretaker',at:[11,10],sprite:'ancient-spirit-blue',lines:[['＊「いのりの　こえは','　　いしの　かべを　とおりぬけ、','　　そらの　はてまで　とどきます。」']]},
 {room:garden,id:'ancient-water-gardener',at:[7,4],sprite:'ancient-spirit-rose',lines:[['＊「このにわの　みずは','　　くもが　のこしていったもの。'],['　　ルビスさまは　このみずに','　　うつる　そらを　おすきでした。」']]},
 {room:conclave,id:'ancient-conclave-scribe',at:[11,8],sprite:'ancient-spirit-violet',lines:[['＊「せいれいは　このへやで','　　それぞれの　たびを　かたる。'],['　　なかには　まだ　だれもしらぬ','　　せかいを　ゆめみるものもいる。」']]}
].map(n=>{const spot=castleServices[n.id];return spot?{...n,room:spot[0],at:spot[1]}:n;});
const linkPairs=[];
// Modern mainland and southern crescent are separated by sea. Retain
// geography and connect the historical adventure using ferry stations
// rather than fabricating a land bridge. Additional major isolated land
// components, if any, are connected in the same way.
const remaining=components(), connected=[...remaining[0]];
for(const c of remaining.slice(1)){
 let best=null,dist=Infinity;
 // Shore pair nearest between two components, with a free arrival tile.
 const eligible=p=>!taken.has(key(...p))&&neighbors(p).some(q=>pass(grid[q[1]]?.[q[0]])&&!taken.has(key(...q)));
 const from=connected.filter(eligible),to=c.filter(eligible);
 for(const p of from)for(const q of to){
  const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<dist){dist=d;best=[p,q];}
 }
 if(!best)throw Error('Ancient crossing missing');
 for(const p of best){taken.add(key(...p));grid[p[1]][p[0]]=21;}
 linkPairs.push(best);connected.push(...c);
}
const landing=marker=>neighbors(marker).find(p=>pass(grid[p[1]]?.[p[0]])&&!taken.has(key(...p)));
const villageLand=landing(villageMarker),shrineLand=landing(shrineMarker),royalLand=landing(royalMarker)||landing(royalEast);
const links=linkPairs.flatMap(([a,b])=>[{marker:a,other:b,pos:landing(b)},{marker:b,other:a,pos:landing(a)}]);
for(const p of landmarks)p.land=landing(p.marker);
// Placed after all existing portal/arrival positions are resolved so
// that extending this map cannot move an existing destination.
const peaceKeep=new Set([villageLand,shrineLand,royalLand,...landmarks.map(p=>p.land),...links.map(p=>p.pos)].filter(Boolean).map(p=>key(...p)));
const peaceMarker=place([390,408],12,components()[0].filter(([x,y])=>
 [[x,y],[x+1,y],[x,y-1],[x+1,y-1],[x,y+1]].every(([a,b])=>pass(grid[b]?.[a])&&!taken.has(key(a,b))&&!peaceKeep.has(key(a,b)))));
const [px,py]=peaceMarker,peaceEast=[px+1,py],peaceLand=[px,py+1];
for(const [x,y,t] of [[px+1,py,13],[px,py-1,8],[px+1,py-1,9]]){taken.add(key(x,y));grid[y][x]=t;}
const rooms=[peaceCastle,peaceMarket,field,village,shrine,castle,castleHall,spiritRoom,...castleWingRooms,...landmarks.map(a=>a.id)];
const isRoom=r=>rooms.includes(r)||globalThis.DQ3RiftRealms?.isRoom(r)===true||globalThis.DQ3ThirdTrials?.isRoom(r)===true,site=r=>landmarks.find(a=>a.id===r)||null;
const safeMarkers=[{at:peaceMarker,radius:3},...royalMarkers.map(at=>({at,radius:3})),{at:villageMarker,radius:4},{at:shrineMarker,radius:2},...landmarks.map(a=>({at:a.marker,radius:2})),...links.map(a=>({at:a.marker,radius:1}))];
const safe=s=>s.room!==field||safeMarkers.some(({at,radius})=>Math.abs(s.x-at[0])+Math.abs(s.y-at[1])<=radius);
const fieldTile=(x,y)=>grid[y]?.[x]??0;
const props=(walk)=>Array.from({length:32},(_,i)=>walk.includes(i)?0:128);
const ids=rows=>rows.map(row=>row.map(i=>i.toString(16).padStart(2,'0')).join(''));
// Hand-laid FC III precincts inspired by the shapes of other titles, not
// copies of their maps/events. Keep the existing actors and warp coordinates.
// FC IV 希望のほこら: https://pidlio.com/dq/dq4fc/map/s09.html
// FC II ロンダルキアのほこら: https://pidlio.com/dq/dq2fc/map/35.html
// FC II 炎のほこら: https://pidlio.com/dq/dq2fc/map/23.html
// FC II 精霊のほこら: https://pidlio.com/dq/dq2fc/map/34.html
const shrineStyles={
 [shrine]:{
  base:'r20',outside:'T',walk:'.p>',tiles:{T:25,g:29,'#':27,'.':8,p:30,C:16,A:17,'>':10},
  // Twin pairs of columns and a broken garden path lead to the northern oracle.
  rows:[
   'TTTTTTTTTTTTTTT',
   'TTggTTTTTTggTTT',
   'Tg###########gT',
   'Tg#.........#gT',
   'Tg#....A....#gT',
   'TT#.........#TT',
   'TT#.C.....C.#TT',
   'TT#.........#TT',
   'TT#..pppg...#TT',
   'TT#.Cp....C.#TT',
   'TT#g.ppp..>.#TT',
   'TT#g..ppp...#TT',
   'TT###g.p.g###TT',
   'TTTTTgpppgTTTTT',
   'TTTTTTTTTTTTTTT',
  ],
 },
 ancientSnow:{
  base:'r85',outside:'S',walk:'.p>',tiles:{S:17,T:25,i:28,'#':27,'.':8,p:30,C:7,A:20,F:15,'>':10},
  // The snowbound priest sits beyond three vessels; approach from the west,
  // around the narrow court. The source's one-way portal is our trial stair.
  rows:[
   'SSSSSSSSSSSSSSS',
   'SSTTTTTTTTTTTSS',
   'STSSSSSSSSSSSTS',
   'STSi#######SiTS',
   'STS#...A...#STS',
   'STp#.......#STS',
   'STp#.......#STS',
   'STp..C.C.C.#STS',
   'STp#.......#STS',
   'STp#...F...#STS',
   'STp#......>.STS',
   'STpppppp####STS',
   'STSSSSSpSSSSSTS',
   'STTTTTSpSTTTTTS',
   'SSSSSSSSSSSSSSS',
  ],
 },
 ancientVolcano:{
  base:'r20',outside:'T',walk:'.p>',tiles:{T:25,g:29,'#':27,'.':8,p:30,F:15,R:24,'>':10},
  // Three north bays of the DQII shrine become braziers, not dummy portals.
  // The eastern breach and exterior path loop back without adding a warp.
  rows:[
   'TTTTTTTTTTTTTTT',
   'TTTTTgTTgTTTTTT',
   'T##.##.##.##ggT',
   'T#.F..F..F.#ggT',
   'T#.........#ggT',
   'T#.........#ggT',
   'T#.........#ggT',
   'T#..RRRRR...ppT',
   'T#..R.F.R..#ppT',
   'T#..RRRRR..#ppT',
   'T#........>#ppT',
   'T#####.#####ppT',
   'TTTgggppppppppT',
   'TTTTggppggggggT',
   'TTTTTTTTTTTTTTT',
  ],
 },
 ancientTree:{
  base:'r20',outside:'T',walk:'.p>',tiles:{T:25,g:29,'#':27,'.':8,p:30,'~':28,C:17,A:26,'>':10},
  // Fragments of the original water-ringed sanctum and altar precinct
  // become one tree garden; the real descending floor remains the trial.
  rows:[
   'TTTTTTTTTTTTTTT',
   'TTTTTgggggTTTTT',
   'TTgggggAgggggTT',
   'TTg#########gTT',
   'Tgg#.C...C.#ggT',
   'Tg~#.......#~gT',
   'Tg~#.C...C.#~gT',
   'Tg~~...p...~~gT',
   'Tg~~...p...~~gT',
   'Tg~###.p.###~gT',
   'Tg~~...p..>~~gT',
   'Tgg~~~ppp~~~ggT',
   'TTgggggpgggggTT',
   'TTTTgggpgggTTTT',
   'TTTTTTTTTTTTTTT',
  ],
 },
};
function nativeShrine(data,id,name){
 const m=shrineStyles[id];if(!m)return null;
 const atlas=data.rooms[m.base];
 if(!atlas||m.rows.some(row=>row.length!==m.rows[0].length))throw Error('Invalid shrine '+id);
 const cells=m.rows.map(row=>Array.from(row,ch=>{
   if(!Object.hasOwn(m.tiles,ch))throw Error('Unknown shrine tile: '+ch);return m.tiles[ch];
 }));
 return {id,name,type:19,w:cells[0].length,h:cells.length,outer:false,pad:0,outside:m.tiles[m.outside],
  image:atlas.image,properties:props(Array.from(m.walk,ch=>m.tiles[ch])),tileIDs:ids(cells)};
}
function install(data){
 data.rooms[field]={id:field,name:'むかしの　ロトゼタシア',type:19,w:W,h:H,outer:false,outside:0,properties:props([1,2,3,4,5,8,9,12,13,17,21,27,30,31]),image:'./assets/surface-atlas.png',tileIDs:ids(grid)};
 // Reference plans transcribed as geometric landmarks; all chips are FC III
 // native r20. The layouts are abridged, not source-image or ROM assets.
 const base=data.rooms.r20;
 const villageRoom=(id,name,w,h,outside,sketch)=>{
   const rows=Array.from({length:h},()=>Array(w).fill(outside));
   const paint=(x1,y1,x2,y2,t)=>{for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)rows[y][x]=t;};
   const cell=(x,y,t)=>paint(x,y,x,y,t);
   const house=(x1,y1,x2,y2,gate)=>{
     paint(x1,y1,x2,y2,11);paint(x1+1,y1+1,x2-1,y2-1,8);
     paint(x1,y2,x2,y2,27);
     cell(gate,y2,8);
   };
   const bed=(x,y)=>{cell(x,y,2);cell(x+1,y,3);};
   sketch(paint,cell,house,bed);
   data.rooms[id]={id,name,type:19,w,h,outer:false,pad:0,outside,image:base.image,properties:props([7,8,9,10,26,29,30]),tileIDs:ids(rows)};
 };
 // DQ IV (FC/NES) Izmit: T-junctions around a squared central pond,
 // northwestern reception hall, divided northeast houses and a southeast inn.
 villageRoom(village,'はじまりのむら',31,29,25,(paint,cell,house,bed)=>{
   paint(1,1,29,26,29);
   paint(2,18,28,19,30);paint(11,8,12,26,30);paint(11,8,28,8,30);
   paint(16,19,17,26,30);
   house(2,2,10,10,6);paint(5,3,7,4,8);
   // Walkable stairs represent the way back to the previous world.
   cell(...returnAt,10);
   cell(4,5,5);cell(8,5,5);paint(6,11,6,12,30);
   house(2,12,9,17,6);bed(3,13);bed(7,13);
   house(14,2,20,7,17);bed(15,3);bed(18,3);
   house(22,2,28,7,25);cell(25,3,17);cell(24,4,5);cell(26,4,5);
   paint(14,10,20,16,22);paint(15,11,19,15,28);cell(17,13,28);cell(17,10,16);
   house(22,10,28,16,25);cell(23,11,0);cell(27,11,0);cell(27,15,1);
   house(3,21,10,25,7);cell(4,22,0);bed(8,22);
   house(20,20,28,25,24);cell(22,25,19);bed(26,21);bed(26,23);
   paint(27,26,29,26,28);paint(2,20,9,20,25);
   paint(1,24,1,26,25);paint(29,9,29,17,25);
   paint(14,26,18,26,30);paint(14,27,18,27,30);cell(...villageExit,30);
 });
 // DQ V (SFC) Faerie Village: still lake, stepping-stone causeway,
 // island garden, northern hall and a shelter on the southern shore.
 villageRoom('ancientWest','もりのむら',29,34,25,(paint,cell,house,bed)=>{
   paint(8,1,20,9,29);paint(6,9,22,11,29);
   paint(3,12,25,24,28);paint(4,11,24,11,28);paint(5,10,23,10,28);
   paint(5,25,23,30,29);paint(8,24,20,25,29);paint(10,23,18,24,29);
   paint(11,16,17,19,29);paint(12,15,16,20,29);
   paint(13,16,15,19,22);cell(14,17,25);
   paint(14,9,14,16,7);paint(14,17,14,18,30);paint(14,19,14,24,7);
   for(const [x,y] of [[8,13],[20,12],[7,18],[21,18],[9,21],[19,22]]){cell(x,y,26);cell(x+1,y,26);}
   house(9,2,19,9,14);cell(14,3,17);cell(11,4,5);cell(17,4,5);
   house(5,25,10,29,8);cell(6,26,0);bed(8,26);
   house(20,25,24,29,22);cell(20,29,19);bed(22,26);
   paint(13,25,15,32,30);cell(14,33,30);
   cell(6,30,25);cell(24,30,25);
 });
 // DQ VI (SFC) Calcado: weathered stone boundary, staggered buildings,
 // a broad sandy open area, southern chapel and crooked grove around a well.
 villageRoom('ancientDesert','すなのオアシス',33,32,25,(paint,cell,house,bed)=>{
   // Limit exposed padding to non-traversable wall outside; the town floor is sand.
   paint(0,0,32,0,25);paint(0,1,0,31,25);paint(32,1,32,31,25);paint(1,31,31,31,25);paint(1,1,31,30,30);
   for(const [a,b,c,d] of [[1,3,7,3],[7,1,7,3],[7,1,9,1],[21,1,23,1],[28,1,31,1],
     [1,5,1,8],[31,2,31,4],[31,10,31,14],[31,17,31,21],[1,19,1,21],[1,26,1,29],[2,30,4,30],[8,30,10,30],[29,30,31,30]])paint(a,b,c,d,24);
   house(3,6,9,12,6);cell(4,7,0);bed(7,7);
   house(11,12,16,16,13);cell(12,13,0);
   house(13,3,20,10,16);cell(14,4,0);cell(19,4,0);cell(18,9,1);
   house(26,6,30,11,28);cell(27,7,0);cell(29,7,0);
   house(4,17,9,22,7);bed(5,18);
   house(12,24,19,29,16);cell(16,25,17);cell(13,26,5);cell(18,26,5);
   house(24,24,30,29,27);cell(25,29,19);bed(28,25);
   paint(20,13,23,15,29);paint(18,16,26,20,29);paint(19,21,21,22,29);paint(23,21,26,22,29);
   for(const [x,y] of [[21,13],[22,14],[19,17],[19,19],[25,18],[25,20],[24,22]])cell(x,y,25);
   paint(21,16,24,18,28);cell(20,15,22);cell(24,19,22);cell(23,19,16);
   cell(22,20,26);cell(24,20,26);cell(16,31,30);
 });
 data.rooms[shrine]=nativeShrine(data,shrine,'いのちのほこら');
 const actor=(id,sprite,at)=>({id,sprite,x:at[0],y:at[1],dir:'down',turn:true,wander:false,interval:128,zone:'chapter'});
 data.actors[village]=[actor('ancient-elder','r9actor4',elder),actor('ancient-healer','r20actor5',healer),actor('ancient-guide','r20actor6',guide)];
 data.actors[shrine]=[actor('ancient-oracle','r9actor4',oracle)];
 for(const place of landmarks){
   const precinct=nativeShrine(data,place.id,place.name);
   if(precinct){
     data.rooms[place.id]=precinct;
     data.actors[place.id]=[actor(place.id+'-keeper','r9actor4',place.actor)];
     continue;
   }
   if(place.id==='ancientWest'||place.id==='ancientDesert'){
     data.actors[place.id]=[actor(place.id+'-keeper','r9actor4',place.actor)];
     continue;
   }
   const rows=Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>x<1||x>13||y<1||y>13?(place.theme==='desert'?30:25):29));
   const paint=(a,b,c,d,t)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)rows[y][x]=t;};
   paint(3,2,11,11,8);paint(3,2,11,2,11);paint(3,3,3,10,11);paint(11,3,11,10,11);paint(3,11,11,11,11);
   rows[11][7]=8;rows[12][7]=30;rows[13][7]=30;
   if(place.theme==='desert'){
     // Water and vegetable plots beside a desert camp, native town tiles.
     paint(1,2,2,12,30);paint(12,2,13,12,30);paint(4,7,5,9,28);paint(9,7,10,9,28);rows[4][5]=12;rows[4][9]=12;
   }else{
     paint(4,7,5,9,22);paint(9,7,10,9,22);rows[4][5]=12;rows[4][9]=12;
   }
   data.rooms[place.id]={id:place.id,name:place.name,type:19,w:15,h:15,outer:false,pad:0,outside:place.theme==='desert'?25:25,image:base.image,properties:props([8,10,26,29,30]),tileIDs:ids(rows)};
   data.actors[place.id]=[actor(place.id+'-keeper','r9actor4',place.actor)];
 }

 // FC IV Zenithia's two map sheets inform the terraces and doors.
 // All blocks are FC III. This castle still stands on the ground and
 // does not borrow IV's cloud fall or story triggers.
 const make=(w,h,fill)=>Array.from({length:h},()=>Array(w).fill(fill));
 const paint=(r,l,t,b,d,v)=>{for(let y=t;y<=d;y++)for(let x=l;x<=b;x++)r[y][x]=v;};
 const framed=(r,l,t,b,d)=>{paint(r,l,t,b,d,11);paint(r,l+1,t+1,b-1,d-1,8);};
 const at=(r,[x,y],v)=>{r[y][x]=v;};
 const outside=(id,name,rows,walk)=>({id,name,type:19,w:rows[0].length,h:rows.length,outer:false,pad:0,outside:25,image:base.image,properties:props(walk),tileIDs:ids(rows)});
 const inside=(id,rows,walk)=>{
   for(let y=0;y<rows.length-1;y++)for(let x=0;x<rows[y].length;x++)
     if(rows[y][x]===11&&rows[y+1][x]===22)rows[y][x]=27;
   return {...outside(id,'せいれいのしろ',rows,walk),image:data.rooms.r107.image,outside:22};
 };
 const court=make(43,29,25);
 paint(court,1,1,41,27,28);
 paint(court,4,9,38,23,30);paint(court,7,4,35,20,30);
 paint(court,10,2,32,9,11);paint(court,6,9,36,11,11);paint(court,3,12,38,13,11);
 paint(court,3,18,7,21,11);paint(court,36,17,39,22,11);
 paint(court,8,14,29,21,30);paint(court,30,14,38,20,30);
 paint(court,9,14,12,19,11);paint(court,25,15,27,20,11);paint(court,32,19,38,20,11);
 paint(court,8,22,28,24,11);paint(court,15,22,21,27,30);
 for(const x of [10,14,23,27])paint(court,x,23,x+1,25,11);
 for(const y of [23,25])for(const x of [17,18,19])court[y][x]=10;
 paint(court,18,26,18,27,30);
 // Two parallel ascents connect lower and upper terraces.
 paint(court,20,8,22,19,30);paint(court,33,9,34,15,30);
 for(const y of [11,13]){court[y][21]=10;court[y][33]=10;}
 paint(court,13,7,30,8,30);paint(court,19,4,23,8,30);
 paint(court,19,3,23,3,11);court[6][21]=10;
 paint(court,35,21,38,23,29);court[23][38]=11;
 paint(court,31,20,31,22,30);paint(court,28,21,35,21,30);
 for(const y of [11,13,19,20,24,25])for(let x=3;x<40;x++)
  if(court[y][x]===11&&court[y+1][x]!==11)court[y][x]=27;
 // Terrace level changes here are continuous walking paths, not pretend stairs.
 for(const row of court)for(let x=0;x<row.length;x++)if(row[x]===10)row[x]=30;
 for(const door of castleDoors){
   const [x,y]=door.at;
   if(door.room===castleHall){at(court,door.at,10);}
   else{court[y][x-1]=27;court[y][x+1]=27;at(court,door.at,13);}
   at(court,door.back,30);
 }
 // The opaque core of each masonry wing is a roof, not an enormous
 // exposed vertical wall. Native roof chip 32 is selected by bit 0x20.
 // Preserve every impassable cell and the facade/door outline.
 const masonry=t=>t===11||t===27;
 const roofCore=[];
 for(let y=1;y<court.length-1;y++)for(let x=1;x<court[y].length-1;x++){
   if(court[y][x]===11&&[[0,-1],[1,0],[0,1],[-1,0]].every(([dx,dy])=>masonry(court[y+dy][x+dx])))roofCore.push([x,y]);
 }
 for(const [x,y] of roofCore)court[y][x]=0x2b;
 data.rooms[castle]={...outside(castle,'せいれいのしろ',court,[8,10,13,26,29,30]),outer:true};
 // A/B: lower west/east rooms sharing a long corridor.
 const lower=make(30,17,22);
 framed(lower,2,2,11,9);framed(lower,12,1,22,9);framed(lower,2,8,28,15);
 paint(lower,3,8,10,9,8);paint(lower,13,8,21,9,8);paint(lower,10,12,16,14,3);
 lower[4][4]=25;lower[5][8]=17;lower[4][18]=18;lower[4][19]=19;lower[6][18]=18;lower[6][19]=19;
 lower[12][12]=16;lower[13][14]=16;
 for(const d of castleDoors.filter(d=>d.room===commons))at(lower,d.out,9);
 at(lower,commonsStair,10);
 data.rooms[commons]=inside(commons,lower,[3,8,9,10,25]);
 // C/D: prayer room with a courtyard, entered independently or by stair.
 const pray=make(17,17,22);framed(pray,2,2,14,15);
 paint(pray,7,3,9,5,3);pray[3][8]=0;
 paint(pray,4,7,6,11,25);paint(pray,5,8,5,10,28);
 pray[7][11]=17;pray[11][11]=17;at(pray,chapelStair,10);at(pray,[8,15],9);
 data.rooms[chapel]=inside(chapel,pray,[3,8,9,10,25]);
 // E: separate water garden.
 const pool=make(15,16,22);framed(pool,1,2,13,14);
 paint(pool,3,5,11,10,25);paint(pool,4,6,10,9,28);
 for(const x of [2,12])for(const y of [5,10])pool[y][x]=5;
 at(pool,[7,14],9);data.rooms[garden]=inside(garden,pool,[8,9,25]);
 // G: the right-hand meeting hall, with two banks of seating.
 const meeting=make(17,16,22);framed(meeting,1,2,15,14);
 paint(meeting,6,3,10,4,3);meeting[3][8]=0;
 for(const y of [6,9,12])for(const x of [3,4,6,10,12,13])meeting[y][x]=14;
 at(meeting,[8,14],9);data.rooms[conclave]=inside(conclave,meeting,[3,8,9]);
 // F/H: throne room, antechamber and private side chamber.
 const royal=make(21,21,22);framed(royal,3,1,17,14);framed(royal,7,13,13,19);
 paint(royal,8,12,12,14,8);paint(royal,6,3,14,11,7);paint(royal,7,4,13,10,3);
 paint(royal,9,10,11,18,3);royal[3][10]=0;royal[6][5]=5;royal[6][15]=5;
 royal[16][8]=17;royal[16][12]=17;at(royal,spiritStair,10);at(royal,hallExit,9);
 data.rooms[castleHall]=inside(castleHall,royal,[3,7,8,9,10]);
 const chamber=make(17,15,22);framed(chamber,2,2,14,13);
 chamber[3][7]=2;chamber[3][8]=2;chamber[3][9]=2;chamber[5][4]=18;chamber[5][5]=19;
 chamber[4][11]=14;chamber[7][5]=16;chamber[7][4]=5;chamber[7][12]=5;at(chamber,spiritExit,9);
 data.rooms[spiritRoom]={...inside(spiritRoom,chamber,[8,9]),name:'ルビスのへや'};
 // Southern gate, stepped entrance to raised northern royal room,
 // and a second stair leading to a welcoming market rather than a prison.
 const peacePaint=(rows,x1,y1,x2,y2,t)=>{for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)rows[y][x]=t;};
 const peaceRoom=(id,name,rows)=>({id,name,type:19,w:rows[0].length,h:rows.length,outer:false,pad:0,outside:25,image:data.rooms.r20.image,properties:props([8,9,10,26,29,30]),tileIDs:ids(rows)});
 const peaceCourt=Array.from({length:24},()=>Array(27).fill(25));
 peacePaint(peaceCourt,2,2,24,22,29);
 peacePaint(peaceCourt,2,2,24,2,11);peacePaint(peaceCourt,2,3,2,21,11);peacePaint(peaceCourt,24,3,24,21,11);peacePaint(peaceCourt,2,22,24,22,11);
 peacePaint(peaceCourt,12,11,14,22,30);
 peacePaint(peaceCourt,7,3,19,8,8);peacePaint(peaceCourt,7,3,19,3,11);
 peacePaint(peaceCourt,7,4,7,8,11);peacePaint(peaceCourt,19,4,19,8,11);peacePaint(peaceCourt,7,8,19,8,11);
 peacePaint(peaceCourt,12,8,14,8,8);peaceCourt[9][13]=10;
 peacePaint(peaceCourt,3,11,8,15,22);peacePaint(peaceCourt,3,12,5,14,28);peaceCourt[15][7]=26;
 peacePaint(peaceCourt,18,8,23,13,8);peacePaint(peaceCourt,18,8,23,8,11);peacePaint(peaceCourt,18,9,18,12,11);peacePaint(peaceCourt,23,9,23,12,11);
 peaceCourt[9][20]=2;peaceCourt[9][21]=3;peaceCourt[13][18]=27;peaceCourt[13][19]=27;peaceCourt[13][20]=19;peaceCourt[13][22]=27;peaceCourt[13][23]=27;
 peacePaint(peaceCourt,19,17,22,19,22);
 for(let y=0;y<peaceCourt.length-1;y++)for(let x=0;x<peaceCourt[y].length;x++)if(peaceCourt[y][x]===11&&[25,29,30].includes(peaceCourt[y+1][x]))peaceCourt[y][x]=27;
 data.rooms[peaceCastle]=peaceRoom(peaceCastle,'プロトンのしろ',peaceCourt);
 const market=Array.from({length:19},()=>Array(31).fill(25));
 peacePaint(market,2,2,28,17,11);peacePaint(market,3,3,27,16,8);
 peacePaint(market,4,9,26,9,30);peacePaint(market,13,6,17,16,30);
 // Four merchant stalls with real countertops and an open staff-side route.
 for(const [a,b] of [[4,8],[20,26]]){
   peacePaint(market,a,4,b,4,11);
   market[5][a]=0;market[5][b]=0;
   peacePaint(market,a,7,b,7,14);
   peacePaint(market,a,12,b,12,14);
 }
 // A clear access aisle behind each counter remains open.
 for(let x=2;x<=28;x++)if(market[17][x]===11)market[17][x]=27;
 peacePaint(market,10,5,16,5,11);
 for(let n=11;n<=15;n++)market[5][n]=11;
 market[17][15]=10;market[15][4]=22;market[15][5]=22;market[15][24]=22;market[15][25]=22;
 data.rooms[peaceMarket]=peaceRoom(peaceMarket,'プロトンの　ちかいち',market);
 for(const service of services)(data.actors[service.room]??=[]).push(actor(service.id,service.sprite,service.at));
 globalThis.DQ3ThirdTrials?.install(data);
}
function drawField(c,atlas,camx,camy){
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 const left=Math.floor(camx/16),top=Math.floor(camy/16);
 for(let y=top;y<=top+15;y++)for(let x=left;x<=left+16;x++){
  let t=fieldTile(x,y);if(t===0){let mask=0;dirs.forEach(([a,b],i)=>{if(fieldTile(x+a,y+b)!==0)mask|=1<<i;});if(mask)t=31+mask;}
  c.drawImage(atlas,(t%8)*16,(t>>3)*16,16,16,x*16-camx,y*16-camy,16,16);
 }
}
function drawLight(c,x,y){
 c.fillStyle='#000';c.fillRect(x+3,y+3,10,10);
 c.fillStyle='#00ab00';c.fillRect(x+5,y+1,6,14);c.fillRect(x+1,y+5,14,6);
 c.fillStyle='#75e300';c.fillRect(x+6,y+3,4,10);c.fillRect(x+3,y+6,10,4);
 c.fillStyle='#fff';c.fillRect(x+7,y+5,2,6);c.fillRect(x+5,y+7,6,2);
}
const same=(s,[x,y])=>s.x===x&&s.y===y;
function transition(s){
 if(!s.rotoTitle||s.checkpoint||!ready(s.quest))return null;
 const trial=globalThis.DQ3ThirdTrials?.transition(s);if(trial)return trial;
 const go=(room,pos,dir,more={})=>({room,pos,dir,layer:'lower',aboard:false,...more});
 if(s.quest.thirdWorldUnlocked===true){
   if(s.room===field&&[peaceMarker,peaceEast].some(p=>same(s,p)))return go(peaceCastle,peaceSpawn,'up',{mapEntry:true});
   if(s.room===peaceCastle&&s.y===peaceExit[1]&&Math.abs(s.x-peaceExit[0])<=1)return go(field,peaceLand,'down',{mapEntry:true});
   if(s.room===peaceCastle&&same(s,peaceDown))return go(peaceMarket,[15,16],'up',{stair:true,frames:80});
   if(s.room===peaceMarket&&same(s,peaceUp))return go(peaceCastle,[13,10],'down',{stair:true,frames:80});
 }
 const stair=(room,pos,dir)=>go(room,pos,dir,{stair:true,frames:80});
 if(s.room===castle){
   const door=castleDoors.find(d=>same(s,d.at));
   if(door)return stair(door.room,door.arrive,'up');
   if(same(s,castleExit))return go(field,royalLand,'down',{mapEntry:true});
 }else{
   const door=castleDoors.find(d=>s.room===d.room&&same(s,d.out));
   if(door)return stair(castle,door.back,'down');
 }
 if(s.room===commons&&same(s,commonsStair))return stair(chapel,[12,5],'left');
 if(s.room===chapel&&same(s,chapelStair))return stair(commons,[26,10],'left');
 if(s.room===castleHall&&same(s,spiritStair))return stair(spiritRoom,[8,12],'up');
 if(s.room===spiritRoom&&same(s,spiritExit))return stair(castleHall,[11,17],'left');
 if(s.room===field&&[royalMarker,royalEast].some(p=>same(s,p)))return go(castle,castleArrival,'up',{mapEntry:true});
 if(s.room===village&&same(s,returnAt))return go(gate.room,gateLanding,'down',{cut:'travelDoor'});
 if(s.room===village&&same(s,villageExit))return go(field,villageLand,'down',{mapEntry:true});
 if(s.room===field&&same(s,villageMarker))return go(village,spawn,'up',{mapEntry:true});
 if(s.room===field&&same(s,shrineMarker))return go(shrine,[7,12],'up',{mapEntry:true});
 if(s.room===shrine&&same(s,shrineExit))return go(field,shrineLand,'down',{mapEntry:true});
 if(s.room===field){
   const local=landmarks.find(a=>same(s,a.marker));if(local)return go(local.id,local.spawn,'up',{mapEntry:true});
   const link=links.find(a=>same(s,a.marker));if(link)return go(field,link.pos,'down',{cut:'primordialFerry'});
 }
 const local=site(s.room);if(local&&same(s,local.exit))return go(field,local.land,'down',{mapEntry:true});
 return null;
}
// Classic FC battle graphics, rebalanced ancient variants. Native species
// recognition/AI is retained, with fresh HP/strength/experience tables.
// Local encounter composition is hand-authored, with varied frontline / support
// pairings rather than repeating the same three enemies on every step.
const recipes={
 // The first village is a permanent low-risk training region, not level scaling.
 frontier:[[72,72],[84,84],[86,76],[76,76],[88,72],[84,76],[85,86],[72,84,72]],
 frontierNight:[[71,71],[74,74],[97,97],[89,97],[71,74],[74,89],[97,71],[71,74,71]],
 plains:[[72,72,72],[84,84,84],[86,76],[76,76],[88,72],[116,84],[85,86],[110,120]],
 forest:[[70,70,70],[79,79,79,79],[83,83,83],[76,76],[70,79],[83,120],[88,86],[116,79]],
 desert:[[78,78,78],[90,91],[103,103],[90,90],[77,95],[78,85],[103,78],[92,95]],
 snow:[[91,91],[82,82,82],[93,93,93],[120,120,120],[91,93],[113,82],[113,120],[82,93,93]],
 volcano:[[78,78,78],[103,103],[122,122],[125,125],[78,103],[124,125],[122,121],[103,124]],
 night:[[71,71,71],[74,74,74],[97,97,97],[99,99,99],[89,97],[106,99],[109,74],[126,100]],
 high:[[92,92,92],[102,102,102],[120,120,120],[121,121,121],[102,117],[118,119],[123,121],[127,128]]
};
const zones={
 frontier:{strength:1,hp:260,xp:220000,level:100,entry:true},frontierNight:{strength:1.15,hp:310,xp:250000,level:105,entry:true},
 plains:{strength:1,hp:500,xp:250000,level:112},forest:{strength:1.10,hp:550,xp:275000,level:122},
 night:{strength:1.18,hp:650,xp:300000,level:132},desert:{strength:1.28,hp:750,xp:320000,level:145},
 high:{strength:1.40,hp:850,xp:365000,level:158},snow:{strength:1.50,hp:950,xp:405000,level:170},
 volcano:{strength:1.65,hp:1100,xp:450000,level:180}
};
function roll(spot,rng=Math.random,forced=false){
 if(globalThis.DQ3RiftRealms?.isRoom(spot.room))return globalThis.DQ3RiftRealms.roll(spot,rng,forced);
 if(globalThis.DQ3ThirdTrials?.isRoom(spot.room))return globalThis.DQ3ThirdTrials.roll(spot,rng,forced);
 if(spot.room!==field||!pass(fieldTile(spot.x,spot.y))||safe(spot))return null;
 const tile=fieldTile(spot.x,spot.y),region=terrain[spot.y]?.[spot.x]||'plains';
 const nearVillage=Math.abs(spot.x-villageMarker[0])+Math.abs(spot.y-villageMarker[1])<=15&&['plains','forest'].includes(region);
 const zone=nearVillage?(spot.night?'frontierNight':'frontier'):spot.night&&region!=='snow'&&region!=='volcano'?'night':region;
 const rate=tile===3||tile===4?1/12:1/19;if(!forced&&rng()>=rate)return null;
 const profile=zones[zone],added=globalThis.DQ3AncientFoes?.roll(spot,zone,profile,rng);if(added)return added;
 const pool=recipes[zone],choice=Math.floor(rng()*pool.length);
 let source=null;
 // The rare metal family remains a low-HP escape-prone native enemy.
 if(rng()<.022){
   source=globalThis.DQ3DebugMonsters?.field(rng()<.3?[108,108]:[108]);
 }
 for(let attempt=0;attempt<pool.length&&!source;attempt++)source=globalThis.DQ3DebugMonsters?.field(pool[(choice+attempt)%pool.length]);
 if(!source)return null;
 const count=source.groups.reduce((n,g)=>n+g.members.length,0),strength=profile.strength;
 return {...source,id:'ancient-'+zone,zone:'ancient-'+zone,areaLevel:profile.level,ancient:true,nativeDungeon:false,
  evidence:'オリジナル追加世界：FC種別AIを保持、地形/昼夜別の混成と成長に見合う能力報酬',
  groups:source.groups.map(g=>{
   const metal=[49,108].includes(g.nativeId),hp=u=>metal?u.maxHp:Math.round(profile.hp+u.maxHp*(profile.entry?1.5:2.8)*strength);
   return {...g,experience:metal?Math.round(550000*strength):Math.floor(profile.xp/count),gold:metal?500:Math.round((g.gold*6+900)*strength),
     attack:metal?g.attack:Math.round((profile.entry?140+g.attack*.75:220+g.attack)*strength),defense:metal?g.defense:Math.round((profile.entry?80+g.defense*.5:110+g.defense*.65)*strength),
     agility:metal?g.agility:Math.min(999,Math.round((g.agility+(profile.entry?35:90))*strength)),
     members:g.members.map(u=>({...u,hp:hp(u),maxHp:hp(u),thirdWorldUnlocked:true}))};
  })};
}
// Once Shin Zoma has appeared, the damaged boundary darkens the lower
// overworld. Keep its original groups, graphics, timing and AI; only stats
// and EXP rise. The metal family's unique low HP/defense remain intact.
function empoweredLower(encounter,quest,room){
 if(room!=='lower'||!(quest?.shinryuWins>0)||!encounter?.groups?.length)return encounter;
 const cap=(n,max)=>Math.max(0,Math.min(max,Math.round(n)));
 const metal=name=>/メタル/.test(name||'');
 const groups=encounter.groups.map(g=>{
  const m=metal(g.name),attack=cap(g.attack*2.4+100,999),defense=m?g.defense:cap(g.defense*1.45+70,999),agility=cap(g.agility*1.4+30,999);
  const experience=m?Math.min(180000,Math.max(25000,g.experience*5)):Math.min(100000,Math.max(12000,g.experience*15));
  return {...g,attack,defense,agility,experience,members:g.members.map(u=>{
    const hp=m?u.maxHp:cap(Math.max(350,u.maxHp*4+120),9999);
    return {...u,attack:u.attack==null?undefined:cap(u.attack*2.4+100,999),
      defense:u.defense==null?undefined:m?u.defense:cap(u.defense*1.45+70,999),
      agility:u.agility==null?undefined:cap(u.agility*1.4+30,999),maxHp:hp,hp};
  })};
 });
 return {...encounter,groups,areaLevel:99,empoweredLower:true};
}
const saveOrigin=r=>r===peaceCastle||r===castleHall||site(r)?'ancient@'+r:'ancient';
const savedLocation=origin=>origin==='ancient@'+peaceCastle?{room:peaceCastle,pos:[13,5]}:origin==='ancient@'+castleHall?{room:castleHall,pos:[castleKing[0],castleKing[1]+1]}:origin==='ancient'?{room:village,pos:[elder[0],elder[1]+1]}:(typeof origin==='string'&&origin.startsWith('ancient@')&&site(origin.slice(8))?{room:origin.slice(8),pos:[site(origin.slice(8)).actor[0],site(origin.slice(8)).actor[1]+1]}:null);
const track=r=>r===peaceCastle?'castle':r===peaceMarket?'town':r===globalThis.DQ3RiftRealms?.continent?'field':r===globalThis.DQ3RiftRealms?.city?'town':[globalThis.DQ3RiftRealms?.capital,globalThis.DQ3RiftRealms?.castleFloor,globalThis.DQ3RiftRealms?.atlantisSky].includes(r)?'castle':globalThis.DQ3RiftRealms?.isRoom(r)?'cave':globalThis.DQ3ThirdTrials?.isRoom(r)?'cave':r===field?'field':r===village?'town':r===shrine?'shrine':r===castle||r===castleHall||r===spiritRoom||castleWingRooms.includes(r)?'castle':site(r)?.track;
globalThis.DQ3ThirdWorld=Object.freeze({peaceCastle,peaceMarket,peaceMarker,peaceEast,peaceLand,peaceSpawn,peaceSlotAt,forgeRecipes,shard,crystal,field,village,shrine,castle,castleHall,spiritRoom,castleWingRooms,castleDoors,castleArrival,commonsStair,chapelStair,spiritStair,spiritExit,royalMarkers,royalLand,castleStair,castleExit,hallExit,services,gate,gateLanding,rubissSpot,rubissLanding,isFissure,canEnter,released,spawn,returnAt,villageExit,villageMarker,shrineMarker,shrineExit,villageLand,shrineLand,elder,healer,guide,oracle,landmarks,links,site,track,savedLocation,saveOrigin,isRoom,atGate,ready,restore,transition,install,drawField,drawLight,fieldTile,roll,recipes,safe,empoweredLower});
})();
