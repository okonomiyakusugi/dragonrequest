/* Original ancient-era extension, FC DQ3 re-tile.
 * Geographic source: https://dq11.org/dq11_map.html (linked world diagram)
 * and https://dq11.jp/s/pf/world/index.html (official inhabitants/geography).
 * Coastline and major landmarks were transcribed by hand from the guide's
 * labelled world diagram; no reference image, ROM, or source screenshot is
 * shipped or sampled at runtime. Ancient-era settlements, routes, terrain
 * details, bridges and encounters are original adaptations, not XI data. */
(()=>{'use strict';
const field='ancientField', village='ancientVillage', shrine='ancientSanctuary', castle='ancientCastle', castleHall='ancientCastleHall', spiritRoom='ancientRubissRoom';
const castleStair=[13,4], castleExit=[13,22], hallExit=[10,15], castleKing=[10,4], spiritStair=[4,3], spiritExit=[8,13];
const gate={room:'r197',x:5,y:6},gateLanding=[7,6],rubissSpot=[15,18],rubissLanding=[15,19];
const fissureRows={0:[9,10,11],1:[9,10,11],2:[8,9],3:[7,8,9],4:[6,7,8],5:[5,6,7],6:[4,5],7:[3,4],8:[3]};
const spawn=[11,16], returnAt=[11,3], villageExit=[11,18], elder=[11,8], healer=[5,9], guide=[17,12], shrineExit=[7,13], oracle=[7,5];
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
 {id:'ancientSnow',name:'ゆきのほこら',ref:[105,240],tile:9,theme:'snow',track:'shrine',lines:[['＊「この　しろいだいちも','　　やがて　ひとの　すむくにに','　　なるのだろうか。'],['　　ゆきの　なかには','　　つよい　まものが　ひそむぞ。']]},
 {id:'ancientDesert',name:'すなのオアシス',ref:[442,556],tile:17,theme:'desert',track:'town',lines:[['＊「みずが　わく　ところに','　　ひとは　あつまる。'],['　　ひがしには　もえるやま。','　　その　ほのおは　だいちの','　　ちからを　ひめているという。']]},
 {id:'ancientVolcano',name:'ほのおのほこら',ref:[551,485],tile:9,theme:'fire',track:'shrine',lines:[['＊「この　ひのやまの　ちからは','　　まだ　だれにも　あつかえぬ。'],['　　いつのひか　せかいを','　　すくう　つるぎを　ここで','　　きたえるものが　あらわれよう。']]}
].map(a=>({...a,marker:place(a.ref,a.tile),actor:[7,5],spawn:[7,12],exit:[7,13]}));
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
const services=[
 {room:castle,id:'ancient-spirit-smith',at:[8,11],sprite:'ancient-spirit-blue',kind:'forge'},
 {room:village,id:'ancient-village-shop',at:[17,5],sprite:'r20actor6',kind:'item',items:[['やくそう',8],['どくけしそう',10],['まんげつそう',30],['いのりのゆびわ',2500],['まほうのせいすい',1200]]},
 {room:village,id:'ancient-village-child',at:[8,13],sprite:'r20actor5',lines:[['＊「きょうは　たねを　まいたよ。','　　おおきな　きに　なるといいな。']]},
 {room:'ancientWest',id:'ancient-west-merchant',at:[5,5],sprite:'r20actor6',kind:'item',items:[['やくそう',8],['いのちのきのみ',200],['ちからのたね',240],['スタミナのたね',120]]},
 {room:'ancientWest',id:'ancient-west-villager',at:[12,8],sprite:'r20actor5',lines:[['＊「もりの　けものも　このところ','　　おそろしい　すがたに　なった。','　　なにが　おきているのかねえ。']]},
 {room:'ancientDesert',id:'ancient-desert-merchant',at:[5,5],sprite:'r20actor6',kind:'item',items:[['やくそう',8],['どくけしそう',10],['せいすい',20],['いのりのゆびわ',2500]]},
 {room:'ancientDesert',id:'ancient-desert-villager',at:[12,8],sprite:'r20actor5',lines:[['＊「たびのとびらが　あっても','　　うみは　こわいねえ。','　　いつか　ふねを　つくりたいよ。']]},
 {room:castle,id:'ancient-royal-guard',at:[13,6],sprite:'ancient-spirit-blue',lines:[['＊「ここは　せいれいのしろ。','　　われらは　せいれいの　いちぞく。'],['　　ルビスさまも　むかし','　　このしろに　おすまいだった。']]},
 {room:castle,id:'ancient-royal-arms',at:[5,10],sprite:'ancient-spirit-gold',kind:'weapon',items:[['らいじんのけん',65000],['ふぶきのつるぎ',15000],['はやぶさのけん',25000],['みずのはごろも',12500],['ドラゴンシールド',3500],['みかがみのたて',8800]]},
 {room:castle,id:'ancient-royal-healer',at:[21,10],sprite:'ancient-spirit-rose',kind:'heal'},
 {room:castle,id:'ancient-royal-citizen',at:[19,17],sprite:'r239actor4',lines:[['＊「われらは　にんげんよりも','　　ずっと　ながいいのちを　もつ。'],['　　ルビスさまの　えがおを','　　いまでも　おぼえているよ。']]},
 {room:castleHall,id:'ancient-royal-king',at:castleKing,sprite:'ancient-spirit-violet',kind:'record'},
 {room:castleHall,id:'ancient-royal-minister',at:[14,6],sprite:'r132actor6',lines:[['＊「みっつの　ひかりは　このちの','　　いのちを　まもってきた。'],['　　たいじゅ、こおり、ほのおの','　　さいだんを　たずねなされ。'],['　　ひかりが　そろったならば','　　いのちのほこらへ　むかうのじゃ。']]},
 {room:castleHall,id:'ancient-royal-attendant',at:[6,6],sprite:'ancient-spirit-rose',lines:[['＊「ひだりおくの　かいだんは','　　ルビスさまの　おへやに','　　つづいています。'],['　　おへやは　いまも','　　あのころの　ままですよ。']]},
 {room:spiritRoom,id:'ancient-rubiss-attendant',at:[10,5],sprite:'r239actor4',lines:[['＊「ルビスさまは　ときおり','　　この　まどから　とおい　そらを','　　ながめていらした。'],['　　あらそいに　つかれた　ものが','　　いきていける　だいちを','　　つくりたいと……。'],['　　ルビスさまの　ほかにも','　　あらたな　せかいを　もとめ','　　たびだった　せいれいが　いた。']]}
];
const linkPairs=[];
// Modern mainland and southern crescent are separated by sea. Retain
// geography and connect the historical adventure using ancient travel doors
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
const rooms=[field,village,shrine,castle,castleHall,spiritRoom,...landmarks.map(a=>a.id)];
const isRoom=r=>rooms.includes(r)||globalThis.DQ3RiftRealms?.isRoom(r)===true||globalThis.DQ3ThirdTrials?.isRoom(r)===true,site=r=>landmarks.find(a=>a.id===r)||null;
const safeMarkers=[...royalMarkers.map(at=>({at,radius:3})),{at:villageMarker,radius:4},{at:shrineMarker,radius:2},...landmarks.map(a=>({at:a.marker,radius:2})),...links.map(a=>({at:a.marker,radius:1}))];
const safe=s=>s.room!==field||safeMarkers.some(({at,radius})=>Math.abs(s.x-at[0])+Math.abs(s.y-at[1])<=radius);
const fieldTile=(x,y)=>grid[y]?.[x]??0;
const props=(walk)=>Array.from({length:32},(_,i)=>walk.includes(i)?0:128);
const ids=rows=>rows.map(row=>row.map(i=>i.toString(16).padStart(2,'0')).join(''));
function install(data){
 data.rooms[field]={id:field,name:'むかしの　ロトゼタシア',type:19,w:W,h:H,outer:false,outside:0,properties:props([1,2,3,4,5,8,9,12,13,17,21,27,30,31]),image:'./assets/surface-atlas.png',tileIDs:ids(grid)};
 // An open settlement ringed by native forest chips, with an outdoor sacred
 // court, sleeping rugs, two stores of grain and vegetable plots.
 const local=Array.from({length:20},(_,y)=>Array.from({length:23},(_,x)=>y<1||x<1||x>21||y>18?25:29));
 const rect=(x1,y1,x2,y2,t)=>{for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)local[y][x]=t;};
 rect(2,2,20,18,29);rect(3,1,19,1,25);rect(1,2,1,17,25);rect(21,2,21,17,25);rect(2,18,20,18,25);
 rect(10,2,12,17,30);rect(3,12,19,14,30);rect(9,2,13,8,8);
 rect(9,2,13,2,11);rect(9,3,9,6,11);rect(13,3,13,6,11);
 local[returnAt[1]][returnAt[0]]=10;
 rect(3,5,7,11,8);rect(3,5,7,5,11);rect(3,6,3,10,11);rect(7,6,7,10,11);local[7][4]=2;local[7][6]=2;
 rect(15,4,19,8,8);rect(15,4,19,4,11);rect(15,5,15,7,11);rect(19,5,19,7,11);local[6][16]=12;local[6][18]=12;
 rect(3,15,7,16,22);rect(15,15,19,16,22);local[villageExit[1]][villageExit[0]]=30;
 const base=data.rooms.r20;
 data.rooms[village]={id:village,name:'はじまりのむら',type:19,w:23,h:20,outer:false,pad:0,outside:25,image:base.image,properties:props([8,10,26,29,30]),tileIDs:ids(local)};
 // Small, independent sacred precinct reachable across the world.
 const hall=Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>x<1||x>13||y<1||y>13?25:29));
 for(let y=2;y<=11;y++)for(let x=3;x<=11;x++)hall[y][x]=y===2||x===3||x===11||y===11?11:8;
 hall[11][7]=8;hall[12][7]=30;hall[13][7]=30;hall[4][7]=17;
 data.rooms[shrine]={id:shrine,name:'いのちのほこら',type:19,w:15,h:15,outer:false,pad:0,outside:25,image:base.image,properties:props([8,10,29,30]),tileIDs:ids(hall)};
 const actor=(id,sprite,at)=>({id,sprite,x:at[0],y:at[1],dir:'down',turn:true,wander:false,interval:128,zone:'chapter'});
 data.actors[village]=[actor('ancient-elder','r9actor4',elder),actor('ancient-healer','r20actor5',healer),actor('ancient-guide','r20actor6',guide)];
 data.actors[shrine]=[actor('ancient-oracle','r9actor4',oracle)];
 for(const place of landmarks){
   const rows=Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>x<1||x>13||y<1||y>13?(place.theme==='desert'?30:25):29));
   const paint=(a,b,c,d,t)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)rows[y][x]=t;};
   paint(3,2,11,11,8);paint(3,2,11,2,11);paint(3,3,3,10,11);paint(11,3,11,10,11);paint(3,11,11,11,11);
   rows[11][7]=8;rows[12][7]=30;rows[13][7]=30;
   if(place.theme==='grove'){
     paint(4,3,10,4,25);rows[4][7]=25;rows[6][5]=26;rows[6][9]=26;rows[8][5]=26;rows[8][9]=26;
   }else if(place.theme==='desert'){
     // Water and vegetable plots beside a desert camp, native town tiles.
     paint(1,2,2,12,30);paint(12,2,13,12,30);paint(4,7,5,9,28);paint(9,7,10,9,28);rows[4][5]=12;rows[4][9]=12;
   }else if(place.theme==='snow'){
     paint(4,4,5,4,2);paint(9,4,10,4,2);rows[9][4]=16;rows[9][10]=16;rows[4][7]=17;
   }else if(place.theme==='fire'){
     rows[4][5]=24;rows[4][9]=24;rows[8][4]=24;rows[8][10]=24;rows[4][7]=17;
   }else{
     paint(4,7,5,9,22);paint(9,7,10,9,22);rows[4][5]=12;rows[4][9]=12;
   }
   data.rooms[place.id]={id:place.id,name:place.name,type:19,w:15,h:15,outer:false,pad:0,outside:place.theme==='desert'?25:25,image:base.image,properties:props([8,10,26,29,30]),tileIDs:ids(rows)};
   data.actors[place.id]=[actor(place.id+'-keeper','r9actor4',place.actor)];
 }
 // Distinct exterior courtyard and enclosed throne room, native town atlas.
 const court=Array.from({length:24},()=>Array(27).fill(25));
 const paint=(rows,a,b,c,d,t)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)rows[y][x]=t;};
 paint(court,2,2,24,22,29);
 paint(court,2,2,24,2,11);paint(court,2,3,2,21,11);paint(court,24,3,24,21,11);
 paint(court,2,22,24,22,11);paint(court,12,22,14,22,30);
 paint(court,11,5,15,21,30);
 paint(court,8,3,18,5,8);paint(court,8,3,18,3,11);court[4][8]=11;court[4][18]=11;court[4][13]=10;
 // Two side buildings, open south entrances and a garden in each corner.
 for(const [a,b] of [[3,10],[16,23]]){
  paint(court,a,8,b,13,8);paint(court,a,8,b,8,11);paint(court,a,9,a,12,11);paint(court,b,9,b,12,11);
  court[9][a+2]=12;court[9][b-2]=12;court[12][a+1]=19;
 }
 paint(court,4,16,8,19,22);paint(court,18,19,22,20,22);
 const room=(id,name,rows)=>({id,name,type:19,w:rows[0].length,h:rows.length,outer:false,pad:0,outside:25,image:base.image,properties:props([8,9,10,26,29,30]),tileIDs:ids(rows)});
 data.rooms[castle]=room(castle,'せいれいのしろ',court);
 const royal=Array.from({length:17},()=>Array(21).fill(22));
 paint(royal,2,1,18,15,11);paint(royal,3,2,17,14,8);
 paint(royal,8,3,12,5,3);paint(royal,9,6,11,13,3);royal[3][10]=0;
 for(const y of [4,8,12]){royal[y][5]=5;royal[y][15]=5;}
 royal[15][10]=9;royal[spiritStair[1]][spiritStair[0]]=10;
 data.rooms[castleHall]={...room(castleHall,'せいれいのしろ',royal),image:data.rooms.r107.image,outside:22,properties:props([3,8,9,10])};
 // Preserved private chamber, separated by a real stair transition.
 const chamber=Array.from({length:15},()=>Array(17).fill(22));
 paint(chamber,2,2,14,13,11);paint(chamber,3,3,13,12,8);
 chamber[3][7]=13;chamber[3][8]=13;chamber[3][9]=13;
 chamber[5][4]=18;chamber[5][5]=19;chamber[4][11]=14;chamber[7][5]=16;
 chamber[13][8]=9;
 // Use the simple native room atlas; black outside retains the hidden area.
 data.rooms[spiritRoom]={...room(spiritRoom,'ルビスのへや',chamber),image:data.rooms.r107.image,outside:22,properties:props([8,9])};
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
 c.fillStyle='#0072a4';c.fillRect(x+5,y+1,6,14);c.fillRect(x+1,y+5,14,6);
 c.fillStyle='#b0ffff';c.fillRect(x+6,y+3,4,10);c.fillRect(x+3,y+6,10,4);
 c.fillStyle='#fff';c.fillRect(x+7,y+5,2,6);c.fillRect(x+5,y+7,6,2);
}
const same=(s,[x,y])=>s.x===x&&s.y===y;
function transition(s){
 if(!s.rotoTitle||s.checkpoint||!ready(s.quest))return null;
 const trial=globalThis.DQ3ThirdTrials?.transition(s);if(trial)return trial;
 const go=(room,pos,dir,more={})=>({room,pos,dir,layer:'lower',aboard:false,...more});
 if(s.room===castle&&same(s,castleStair))return go(castleHall,[10,14],'up',{stair:true,frames:80});
 if(s.room===castleHall&&same(s,spiritStair))return go(spiritRoom,[8,12],'up',{stair:true,frames:80});
 if(s.room===spiritRoom&&same(s,spiritExit))return go(castleHall,[4,4],'down',{stair:true,frames:80});
 if(s.room===castleHall&&same(s,hallExit))return go(castle,[13,5],'down',{stair:true,frames:80});
 if(s.room===castle&&s.y===castleExit[1]&&Math.abs(s.x-castleExit[0])<=1)return go(field,royalLand,'down',{mapEntry:true});
 if(s.room===field&&[royalMarker,royalEast].some(p=>same(s,p)))return go(castle,[13,21],'up',{mapEntry:true});
 if(s.room===village&&same(s,returnAt))return go(gate.room,gateLanding,'down',{cut:'travelDoor'});
 if(s.room===village&&same(s,villageExit))return go(field,villageLand,'down',{mapEntry:true});
 if(s.room===field&&same(s,villageMarker))return go(village,spawn,'up',{mapEntry:true});
 if(s.room===field&&same(s,shrineMarker))return go(shrine,[7,12],'up',{mapEntry:true});
 if(s.room===shrine&&same(s,shrineExit))return go(field,shrineLand,'down',{mapEntry:true});
 if(s.room===field){
   const local=landmarks.find(a=>same(s,a.marker));if(local)return go(local.id,local.spawn,'up',{mapEntry:true});
   const link=links.find(a=>same(s,a.marker));if(link)return go(field,link.pos,'down',{cut:'travelDoor'});
 }
 const local=site(s.room);if(local&&same(s,local.exit))return go(field,local.land,'down',{mapEntry:true});
 return null;
}
// Classic FC battle graphics, rebalanced ancient variants. Native species
// recognition/AI is retained, with fresh HP/strength/experience tables.
const recipes={
 plains:[[72,72,72],[84,84,84],[86,86,86],[76,76,76]],
 forest:[[70,70,70],[79,79,79,79],[83,83,83],[76,76,76]],
 desert:[[78,78,78],[91,91],[103,103],[90,90]],
 snow:[[91,91],[82,82,82],[93,93,93],[120,120,120]],
 volcano:[[78,78,78],[103,103],[122,122],[125,125]],
 night:[[71,71,71],[74,74,74],[97,97,97],[99,99,99]],
 high:[[92,92,92],[102,102,102],[120,120,120],[121,121,121]]
};
function roll(spot,rng=Math.random,forced=false){
 if(globalThis.DQ3RiftRealms?.isRoom(spot.room))return globalThis.DQ3RiftRealms.roll(spot,rng,forced);
 if(globalThis.DQ3ThirdTrials?.isRoom(spot.room))return globalThis.DQ3ThirdTrials.roll(spot,rng,forced);
 if(spot.room!==field||!pass(fieldTile(spot.x,spot.y))||safe(spot))return null;
 const tile=fieldTile(spot.x,spot.y),region=terrain[spot.y]?.[spot.x]||'plains',zone=spot.night&&region!=='snow'&&region!=='volcano'?'night':region;
 const rate=tile===3||tile===4?1/12:1/19;if(!forced&&rng()>=rate)return null;
 const pool=recipes[zone], choice=Math.floor(rng()*pool.length);
 let source=null;
 // Width-safe selection. No sprites are shrunk; choose the next compatible recipe.
 for(let attempt=0;attempt<pool.length&&!source;attempt++){
  const recipe=pool[(choice+attempt)%pool.length];source=globalThis.DQ3DebugMonsters?.field(recipe);
 }
 if(!source)return null;
 const strength=zone==='volcano'?1.7:zone==='snow'?1.55:zone==='high'?1.5:zone==='desert'?1.3:1;
 const count=source.groups.reduce((n,g)=>n+g.members.length,0);
 const experience=Math.floor((zone==='volcano'?320000:zone==='snow'?280000:zone==='high'?255000:zone==='desert'?220000:180000)/count);
 return {...source,id:'ancient-'+zone,zone:'ancient-'+zone,areaLevel:155,ancient:true,nativeDungeon:false,
  evidence:'オリジナル追加世界：FC版の敵画像と種族AI、第三世界専用能力値・報酬',
  groups:source.groups.map(g=>({...g,experience,gold:Math.round(g.gold*5+500),
   attack:Math.round((150+g.attack)*strength),defense:Math.round((75+g.defense*.5)*strength),agility:Math.min(255,g.agility+45),
   members:g.members.map(u=>({ ...u,hp:Math.round((180+u.maxHp*1.75)*strength),maxHp:Math.round((180+u.maxHp*1.75)*strength)}))}))};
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
const saveOrigin=r=>r===castleHall||site(r)?'ancient@'+r:'ancient';
const savedLocation=origin=>origin==='ancient@'+castleHall?{room:castleHall,pos:[10,5]}:origin==='ancient'?{room:village,pos:[elder[0],elder[1]+1]}:(typeof origin==='string'&&origin.startsWith('ancient@')&&site(origin.slice(8))?{room:origin.slice(8),pos:[7,6]}:null);
const track=r=>r===globalThis.DQ3RiftRealms?.continent?'field':r===globalThis.DQ3RiftRealms?.city?'town':[globalThis.DQ3RiftRealms?.capital,globalThis.DQ3RiftRealms?.castleFloor].includes(r)?'castle':globalThis.DQ3RiftRealms?.isRoom(r)?'cave':globalThis.DQ3ThirdTrials?.isRoom(r)?'cave':r===field?'field':r===village?'town':r===shrine?'shrine':r===castle||r===castleHall||r===spiritRoom?'castle':site(r)?.track;
globalThis.DQ3ThirdWorld=Object.freeze({forgeRecipes,shard,crystal,field,village,shrine,castle,castleHall,spiritRoom,spiritStair,spiritExit,royalMarkers,royalLand,castleStair,castleExit,hallExit,services,gate,gateLanding,rubissSpot,rubissLanding,isFissure,canEnter,released,spawn,returnAt,villageExit,villageMarker,shrineMarker,shrineExit,villageLand,shrineLand,elder,healer,guide,oracle,landmarks,links,site,track,savedLocation,saveOrigin,isRoom,atGate,ready,restore,transition,install,drawField,drawLight,fieldTile,roll,recipes,safe,empoweredLower});
})();
