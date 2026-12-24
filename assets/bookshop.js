/* Isis bookshop. Native room tiles, one shop day per completed inn stay. */
((g)=>{'use strict';
const id='isisBookshop', name='イシスの　ほんや',origin='r80',enter=[2,33],street=[2,34],spawn=[12,21],exit=[12,22];
const cp=[{id:'new-books',x:12,y:3,talk:[12,5],dir:'down',stock:'new',sprite:'r113actor4',greeting:[['＊「ようこそ。　どんな　たびにも','　　やくにたつ　ほんが　ある。','　　さあ　てにとって　ごらん。']]},
 {id:'used-books',x:22,y:19,talk:[21,19],dir:'left',stock:'used',sprite:'r72actor6',greeting:[['＊「しーっ。　あまり　おおごえを','　　ださんで　くれよ。','　　きょうは　こんな　ほんが　ある。']]}];
const catalog=[
 ['ごうけつのしょ',1000],['はやてのしょ',1000],['タフのしょ',800],['ちえのしょ',800],['かいうんのしょ',650],
 ['いのちのしょ',1500],['まりょくのしょ',1500],['おてんばのしょ',1350],['てつじんのしょ',1600],
 ['きれもののしょ',1600],['ひねくれのしょ',1350]
].map(([item,price],i)=>Object.freeze({item,price,rare:i>=7}));
const lookup=new Map(catalog.map(r=>[r.item,r])),pageSize=4;
const newRows=catalog.filter(r=>!r.rare);
const oldPrice=r=>r.rare?r.price:Math.floor(r.price*.7);
function restore(raw){
 const selection=Array.isArray(raw?.selection)?[...new Set(raw.selection.filter(n=>lookup.has(n)))].slice(0,3):[];
 return {selection,sold:Array.isArray(raw?.sold)?[...new Set(raw.sold.filter(i=>selection.includes(i)))]:[]};
}
const pick=(rs,rng)=>rs[Math.min(rs.length-1,Math.max(0,Math.floor((Number(rng())||0)*rs.length)))];
function restock(src,rng=Math.random){
 const old=restore(src),selection=[];
 const first=pick(newRows,rng),second=pick(newRows.filter(r=>r!==first),rng);
 const rare=rng()<.25,pool=catalog.filter(r=>r.rare===rare&&r!==first&&r!==second);
 for(const row of [first,second,pick(pool.length?pool:newRows.filter(r=>r!==first&&r!==second),rng)])selection.push(row.item);
 // Reopening is stable, and an actual overnight stay always changes the shelf.
 if(selection.every((n,i)=>old.selection[i]===n)){
  const r=lookup.get(selection[2]);selection[2]=catalog.find(x=>x.rare===r.rare&&!selection.includes(x.item)).item;
 }
 return {selection,sold:[]};
}
const stock=(kind,raw)=>kind==='new'?newRows.map(r=>({...r,sold:false})):restore(raw).selection.map(item=>{
 const r=lookup.get(item);return {...r,price:oldPrice(r),sold:restore(raw).sold.includes(item)};
});
const full=n=>String(n).replace(/[0-9]/g,c=>'０１２３４５６７８９'[+c]);
const labels=['ちから','すばやさ','たいりょく','かしこさ','うんのよさ','さいだいＨＰ','さいだいＭＰ'];
function effect(item){
 return (g.DQ3GrowthBooks?.lookup(item)||[]).flatMap((n,i)=>n?[labels[i]+'　'+(n>0?'＋':'－')+full(Math.abs(n))+'％']:[]);
}
function create(cfg){
 let page=0,row=0,mode='stock',carrier=0,note='';
 const opts=()=>stock(cfg.kind,cfg.getStock());
 const targets=()=>[...cfg.getParty(),...(cfg.bag?[{id:'reserve',name:'ふくろ'}]:[])];
 const current=()=>opts()[page*pageSize+row];
 const maxPage=()=>Math.max(1,Math.ceil(opts().length/pageSize));
 const visible=()=>opts().slice(page*pageSize,(page+1)*pageSize);
 const view=()=>({kind:cfg.kind,page,row,mode,carrier,note,rows:visible(),items:opts(),target:targets()[carrier]?.id});
 const back=()=>{mode='stock';note='';};
 function input(k){
  const delta=k==='up'?-1:k==='down'?1:0;
  if(k==='b'){
   if(mode==='stock')cfg.onClose();else back();
   cfg.sound('cancel');return;
  }
  if(mode==='stock'){
   if(k==='left'||k==='right'){page=(page+maxPage()+(k==='right'?1:-1))%maxPage();row=0;note='';if(maxPage()>1)cfg.sound('cursor');return;}
   if(delta){const next=Math.max(0,Math.min(visible().length-1,row+delta));if(next!==row)cfg.sound('cursor');row=next;note='';return;}
   if(k!=='a'||!current())return;
   const v=current();
   if(v.sold){note='それは　うりきれだよ。';return;}
   if(cfg.gold()<v.price){note='おかねが　たりないよ。';return;}
   mode='owner';carrier=0;note='';cfg.sound('confirm');return;
  }
  if(delta){const next=Math.max(0,Math.min(targets().length-1,carrier+delta));if(next!==carrier)cfg.sound('cursor');carrier=next;note='';return;}
  if(k!=='a'||!current()||!targets()[carrier])return;
  const res=cfg.buy(current(),targets()[carrier].id);
  if(res==='ok'){back();note='おかいあげ　ありがとう！';cfg.sound('chest-open');}
  else note=res==='gold'?'おかねが　たりないよ。':res==='sold'?'それは　うりきれだよ。':'これいじょう　もてないよ。';
 }
 function draw(h){
  const list=visible(),x=24;
  h.windowBox(x,16,144,88,cfg.kind==='new'?'ほんや':'ふるほん');
  h.windowBox(168,16,80,32);h.text('Ｇ'+full(cfg.gold()),176,32);
  if(maxPage()>1)h.pageCounter(160,16,page,maxPage());
  list.forEach((v,i)=>{
   h.text(v.item,40,36+i*16);
   const label=v.sold?'うりきれ':full(v.price);h.text(label,160-label.length*8,36+i*16);
  });
  if(list.length)h.cursor(32,36+row*16);
  if(mode==='owner'){
   h.windowBox(24,112,96,16+16*targets().length,'だれに');
   targets().forEach((v,i)=>h.text(v.name,40,128+i*16));h.cursor(32,128+carrier*16);
   h.windowBox(128,112,112,72,'のびやすさ');effect(current().item).forEach((v,i)=>h.text(v,136,128+i*16));
  }else{
   h.windowBox(24,112,208,72,'のびやすさ');
   if(current())effect(current().item).forEach((v,i)=>h.text(v,40,128+i*16));
  }
  if(note){h.windowBox(24,200,208,32);h.text(note,40,216);}
 }
 return {input,draw,view};
}
const atEntry=s=>s.room===origin&&s.x===enter[0]&&s.y===enter[1]&&!s.aboard&&!s.checkpoint;
const transition=s=>atEntry(s)?{room:id,pos:spawn,dir:'up',stair:true,frames:80}:
 s.room===id&&s.x===exit[0]&&s.y===exit[1]?{room:origin,pos:street,dir:'down',stair:true,frames:80}:null;
const facing={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const clerk=s=>{
 if(s.room!==id)return null;
 const [main,used]=cp,d=facing[s.dir];
 if(s.dir==='up'&&s.x===main.talk[0]&&s.y===main.talk[1])return main;
 // The discreet used-book seller has no counter; face directly towards him.
 return d&&s.x+d[0]===used.x&&s.y+d[1]===used.y?used:null;
};
const shelf=[];
for(const y of [6,9,12,15,18])for(const [a,b] of [[4,9],[15,20]])for(let x=a;x<=b;x++)shelf.push([x,y]);
// Ordinary shelves hold in-world lore. No special label or UI hints for secrets.
const shelfLore=new Map([
 ['3,3',[["ゆうしゃの　でんき。","たびのはてに　えたちからは","けんにも　たてにも　やどる。"]]],
 ['4,3',[["せんしの　しなんしょ。","ひゃくせんの　つわものは","けんを　おいても　つよし。"]]],
 ['5,3',[["ぶとうかの　おしえ。","こぶしを　きわめしものは","かぜよりも　はやく　うごく。"]]],
 ['6,3',[["まほうの　おくぎ。","ほのおの　まじゅつしは","ちからを　えいえんに　やどす。"]]],
 ['7,3',[["いのりの　しょ。","そうりょの　ふかき　いのりは","いやしの　ひかりを　つよめる。"]]],
 ['10,3',[["あきんどの　てちょう。","たびを　しらぬ　きんかより","うんを　みがくことが　たいせつ。"]]],
 ['11,3',[["あそびにんの　にっき。","わらうものには　ふくがくる。","たびのはてにも　ふくは　くる。"]]],
 ['12,3',[["おどりこの　まきもの。","おどりを　きわめし　あしは","いくさにも　かぜを　よぶ。"]]],
 ['13,3',[["まものの　いきを　しる　ほん。","けものの　こえに　したがえば","いきの　ちからが　つよくなる。"]]],
 ['3,6',[["かげを　あるく　ものの　ほん。","とうぞくの　かるき　あしは","たとえ　たびを　おえても　かるい。"]]],
 ['4,6',[["つるぎと　こぶしの　でんき。","ふたつの　みちを　きわめた","つわものの　けんは　いわをも　さく。"]]],
 ['5,6',[["まほうせんしの　おしえ。","つるぎと　まほうを　きわめれば","ことばにさえ　ちからが　やどる。"]]],
 ['6,6',[["せいなる　きしの　でんき。","しんじんぶかき　きしの　たて","しの　まほうをも　はねのける。"]]],
 ['7,6',[["けんじゃの　いのり。","まことの　ちえを　えたものは","わずかな　まりょくで　ことばを"],["つむぐ。"]]],
 ['10,6',[["ふるい　まどうしょが　ある。","みちを　きわめし　けんじゃ","さゆうのてに　ひをたたえる"]]],
 ['11,6',[["たびげいにんの　ほん。","うたと　おどりを　きわめれば","きずつくものの　こころを　いやす。"]]],
 ['12,6',[["りゅうに　まつわる　でんせつ。","りゅうの　さとりを　えたものは","そのいきに　つよきほのおを　やどす。"]]],
 ['13,6',[["ぎんの　まものの　でんせつ。","かがやく　からだを　きわめれば","まほうも　いきも　そのみを　さける。"]]],
 ['3,9',[["ダーマの　おしえ。","いちど　みにつけた　おくぎは","ほかの　みちを　ゆくとも　きえぬ。"]]],
 ['4,9',[["もりを　わたる　たびびと。","けものと　くさきを　しるものは","からだを　つよく　まもる。"]]],
 ['5,9',[["ほのおと　こおりの　しょ。","あいおいれぬ　ふたつの　ちから","ひとつとなれば　すべてを　つらぬく。"]]],
 ['6,9',[["まほうの　いずみの　はなし。","ひとの　まりょくを　うばうもの","そのいのちを　もって　いずみと"],["なる。"]]],
 ['7,9',[["ときの　まどうしょ。","はやきものと　おそきものが","であえば　ときは　かたむく。"]]],
 ['10,9',[["まぼろしの　しょ。","まどわしと　ねむりの　あいだに","ふかき　ゆめが　ひそんでいる。"]]],
 ['11,9',[["しの　もんの　でんせつ。","かがやく　ひかりと　とおきかぜ","まものを　べつの　せかいへ　はこぶ。"]]],
 ['12,9',[["りゅうのじょおうの　でんき。","やみを　しりぞけし　ゆうしゃは","じょおうの　しろの　おくを"],["たずねよ。"]]],
 ['13,9',[["てんくうの　りゅうの　しょ。","はやく　りゅうを　しりぞければ","ねがいは　そらに　とどくだろう。"]]],
 ['3,12',[["こおりの　ちの　でんせつ。","ことばなき　ねがいの　さきに","とこしえの　こおりが　ねむる。"]]],
 ['4,12',[["ルビスの　ものがたり。","かの　けんに　ちちの　おもいを","かさねしとき　あらたな　ひかりが。"]]],
 ['5,12',[["エルフの　ものがたり。","ゆめを　すくいしものに　しずく","ひかりの　けんと　まじわるという。"]]],
 ['6,12',[["まものの　メダルの　ほん。","あらゆる　まものの　あかしを","あつめる　おうが　いどの　したに。"]]],
 ['7,12',[["ふしぎな　たねの　ものがたり。","カザーブの　さかばには","きまえのよい　しょうにんが　いる。"]]],
 ['10,12',[["すごろくの　でんせつ。","さいごの　あそびばの　さきに","すべてを　のばす　ほんが　ある。"]]],
 ['11,12',[["ふしぎな　つえの　でんせつ。","こびとの　すがたに　なりしもの","エルフも　こころを　ひらくだろう。"]]],
 ['12,12',[["いのちの　しょ。","いくつもの　まなびは　かさなり","やがて　そのみの　ちを　つくる。"]]],
 ['13,12',[["こおりの　たびの　きろく。","まものの　あかしを　たずさえよ。","こおりの　もんは　それを　みる。"]]],
 ['16,7',[["やみの　まおうの　でんき。","かの　おおいなる　まものより","なお　おそろしき　ものが　いる。"]]],
 ['17,7',[["ふたりの　まほうつかいの　ほん。","ちいさな　ほのおを　かさねれば","ひとつより　おおきな　ひとなる。"]]],
 ['18,7',[["いかずちの　まきもの。","てんの　いかずちを　ふたたび","よべば　そらも　たたずむ。"]]],
 ['19,7',[["いのりと　ことばの　しょ。","ちいさな　ふたつの　いやしも","あわされば　みなを　すくう。"]]],
 ['20,7',[["いずみの　きろく。","なぞの　ちかどうの　おくに","きずを　いやす　みずが　わく。"]]],
 ['16,10',[["たびびとの　にっき。","ロマリアの　きたの　もりに","さいころの　おとが　する。"]]],
 ['17,10',[["ふるい　あきんどの　にっき。","よいほんは　うりきれても","よくあさには　まれに　みつかる。"]]],
 ['18,10',[["ふるい　こもんじょ。","かりそめの　すがたは　いつか","もとの　すがたに　もどりゆく。"]]],
 ['19,10',[["ぎんいろの　まものの　えほん。","すばしこい　かげを　みつけたら","けんの　さきに　うんを　たくそう。"]]],
 ['20,10',[["ゆうしゃの　ちからの　ほん。","あたらしい　みちを　ゆくにも","こころの　ひは　きえることなし。"]]],
 ['16,13',[["たびの　なかまの　きろく。","ひとりでは　なしえぬ　ことも","ともに　ちからを　あわせれば。"]]],
 ['17,13',[["ふるい　しじんの　きろく。","ガライの　いえの　ちかに","ぎんの　ねいろが　ねむる。"],["そのたからの　みぎに","しの　しらべも　ねむる。","まものの　いきのねを　とめる。"]]],
 ['18,13',[["さばくの　ものがたり。","すなの　うみを　わたるもの","みずと　やくそうを　わすれるな。"]]],
 ['19,13',[["こどもの　えほん。","りゅうは　うみを　こえた。","やがて　そらに　きえた。"]]],
 ['20,13',[["イシスの　れきし。","さばくの　ほとりに　みずがわき","ひとびとは　そこに　しろを　たてた。"]]]
]);
// Preserve all previous readable lore in the new symmetric rows.
const lorePages=[...shelfLore.values()],laidLore=new Map(shelf.map(([x,y],i)=>[
 x+','+y,lorePages[i]||[['ふるい　ほんが　ずらりと','ならんでいる。']]
]));
function hintAt(s){
 if(s.room!==id)return null;
 const dir=facing[s.dir];
 const pages=dir&&laidLore.get((s.x+dir[0])+','+(s.y+dir[1]));
 return pages?pages.map(x=>[...x]):null;
}
function install(data){
 const src=data.rooms.r113;if(!src)return;
 const w=25,h=24,room=Array.from({length:h},()=>Array(w).fill(0x16));
 for(let y=1;y<=20;y++)for(let x=1;x<=23;x++)room[y][x]=x===1||x===23||y===1?0x0b:0x08;
 for(let y=20;y<=22;y++)for(let x=1;x<=23;x++)room[y][x]=x>=11&&x<=13?0x03:0x0b;
 room[exit[1]][exit[0]]=0x09;
 for(let x=1;x<=23;x++)room[23][x]=0x0b;
 shelf.forEach(([x,y])=>room[y][x]=0x0b);
 // A centered counter for the main clerk. The south stair and the front
 // of it are linked by a single unobstructed aisle; the used seller stands
 // unceremoniously in the southeast corner, without any counter.
 for(let y=2;y<=4;y++)for(let x=10;x<=14;x++)if(y===4||x===10||x===14)room[y][x]=0x0e;
 for(let y=5;y<=19;y++)room[y][12]=0x03;
 const props=src.properties.slice();props[0x16]=128;props[0x0e]=128;
 data.rooms[id]={id,name,w,h,type:src.type,outside:0x16,outer:false,pad:0,image:src.image,
  properties:props,tileIDs:room.map(row=>row.map(n=>n.toString(16).padStart(2,'0')).join(''))};
 data.actors[id]=cp.map(a=>({id:a.id,x:a.x,y:a.y,dir:a.dir,sprite:a.sprite,turn:false}));
}
// FC DQ4 Objects sheet, x=84 y=4, 16×16. Reference:
// https://www.realmofdarkness.net/dq/wp-content/img/nes/dw4/sprites/tiles-objects.png
// Four original pixel indices remapped to the exact DQ3 r113 atlas colors.
const shelfPixels=Object.freeze(["0212112211221120","0121221122112210","0011111111111100","0200000000000020","0203011000333020","0203011010333020","0203011010333020","0203011010333020","0022222222222200","0200000000000020","0201110000301020","0201110330301020","0201110330301020","0122222222222210","0011111111111100","0000000000000000"]);
const shelfPalette=Object.freeze(['#000000','#ff6d47','#ffda9a','#d70a68']);
const shelfNightPalette=Object.freeze(['#000000','#5f0000','#b15400','#5b0000']);
const shelfCanvases=[null,null];
function paintShelf(c,px,py,night=false){
 const palette=night?shelfNightPalette:shelfPalette;
 for(let y=0;y<16;y++){
  const row=shelfPixels[y];
  for(let x=0;x<16;){
   let n=x+1;while(n<16&&row[n]===row[x])n++;
   c.fillStyle=palette[+row[x]];c.fillRect(px+x,py+y,n-x,1);x=n;
  }
 }
}
function drawShelves(c,camX,camY,night=false){
 const key=night?1:0;
 if(!shelfCanvases[key]&&typeof document!=='undefined'){
  const shelfCanvas=document.createElement('canvas');shelfCanvas.width=shelfCanvas.height=16;paintShelf(shelfCanvas.getContext('2d'),0,0,night);shelfCanvases[key]=shelfCanvas;
 }
 const shelfCanvas=shelfCanvases[key];
 for(const [x,y] of shelf){
  const a=x*16-camX,b=y*16-camY;if(a<-16||a>256||b<-16||b>240)continue;
  if(shelfCanvas)c.drawImage(shelfCanvas,a,b);else paintShelf(c,a,b,night);
 }
}
g.DQ3Bookshop=Object.freeze({id,origin,enter,street,spawn,exit,cp,catalog,restore,restock,stock,create,atEntry,transition,clerk,hintAt,install,drawShelves,paintShelf});
})(globalThis);
