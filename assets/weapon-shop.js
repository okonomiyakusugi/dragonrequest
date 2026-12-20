/* FC Rev 0A — Aliahan weapon shop, observed solo schema. No ROM runtime. */
(function(g){
'use strict';
const ID='aliahan-weapon-shop', CAPACITY=8;
const stock=Object.freeze([
 ['hinoki-stick','ひのきのぼう',5],['club','こんぼう',30],['copper-sword','どうのつるぎ',100],
 ['cloth','ぬののふく',10],['traveler-clothes','たびびとのふく',70],['leather-armor','かわのよろい',150],
 ['leather-shield','かわのたて',90],
].map(([id,item,price])=>Object.freeze({id,item,price})));
const MSG={
 542:['＊「ここは　ぶきと　ぼうぐのみせだ。','　　うってるものを　みるかね？'],
 543:['＊「なにを　かうかね？'],
 544:['＊「すまないが','　　おかねが　たりないみたいだ。'],
 545:item=>['＊「'+item+'だね。','　　どうも　ありがとう。'],
 547:hero=>['＊「おや？　わるいが　'+hero+'は','　　それいじょう　もてないみたいだ。'],
 549:['＊「どこかで　うるかすてるかしてから','　　また　きてくれよなっ。'],
 553:hero=>['＊「ほらよっ　'+hero+'さん！'],
 554:['＊「ほかに　なにか　かうかね？'],
 555:['＊「また　きてくれよなっ。'],
};
const w=Object.freeze({
 greeting:{x:48,y:144,w:160,h:80}, list:{x:32,y:16,w:128,h:128},
 gold:{x:160,y:16,w:64,h:32}, yesNo:{x:160,y:48,w:48,h:48},
});
const ids=Object.freeze([542,543,544,545,547,549,553,554,555]);
function create(cfg={}){
 let gold=cfg.gold??50, items=[...(cfg.items??[])];
 const heroName=typeof cfg.heroName==='string'&&[...cfg.heroName].length>0&&[...cfg.heroName].length<=4?cfg.heroName:'あいいい';
 if(!Number.isSafeInteger(gold)||gold<0||items.some(x=>typeof x!=='string')||items.length>CAPACITY)throw new TypeError('Invalid solo shop inventory');
 if(cfg.partySize!=null&&cfg.partySize!==1)throw new RangeError('Only the measured solo weapon-shop branch is available');
 let phase='greeting', choice=0, cursor=0, history=[], messages=[], stocked=false, elapsed=0, lastPurchase=null;
 function add(n,arg){
   const list=typeof MSG[n]==='function'?MSG[n](arg):MSG[n];
   history.push(...list);messages.push(n);
 }
 const gearPreview=()=>phase==='list'?g.DQ3FieldInventory?.shopPreview(stock[cursor]?.item,cfg.getParty?.()||[]):null;
 function state(){
   const lines=history.slice(-3), yesNo=phase==='greeting'||phase==='more';
   return {shop:ID,phase,gold,items:items.slice(), heroName,cursor,choice,yesNo,stocked,preview:gearPreview(),
           lines, messageId:messages.at(-1)??null,messages:messages.slice(),elapsed,
           lastPurchase:lastPurchase?{...lastPurchase,items:lastPurchase.items.slice()}:null};
 }
 function sync(){const s=state();cfg.onChange?.(s);return s;}
 function enter(newPhase){phase=newPhase;elapsed=0;}
 function done(){enter('done');const s=state();cfg.onClose?.(s);return sync();}
 function openList(){choice=cursor=0;stocked=true;add(543);enter('list');return sync();}
 function askMore(){add(554);choice=0;enter('more');return sync();}
 function leave(msg=555){add(msg);enter('farewell');return sync();}
 function select(){
   const row=stock[cursor];
   if(gold<row.price){add(544);enter('insufficient');return sync();}
   if(items.length>=CAPACITY){add(547,heroName);enter('capacity');return sync();}
   gold-=row.price;items.push(row.item);
   lastPurchase={...row,gold,items:items.slice()};
   add(545,row.item);add(553,heroName);enter('purchased');
   cfg.onPurchase?.({...lastPurchase,items:lastPurchase.items.slice()});
   return sync();
 }
 add(542);
 function input(btn){
   if(phase==='done')return state();
   if(phase==='greeting'||phase==='more'){
     if(btn==='up'||btn==='down'){choice=btn==='up'?0:1;return sync();}
     if(btn==='b'||(btn==='a'&&choice===1))return leave();
     if(btn==='a')return openList();
   } else if(phase==='list'){
     if(btn==='up'||btn==='down'){
       cursor=Math.max(0,Math.min(stock.length-1,cursor+(btn==='up'?-1:1)));
       return sync();
     }
     if(btn==='a')return select();
     if(btn==='b')return leave();
   } else if(btn==='a'||btn==='b'){
     if(phase==='insufficient')return askMore();
     if(phase==='capacity')return leave(549);
     if(phase==='farewell')return done();
     // Successful delivery automatically reaches the purchase-more question.
   }
   return state();
 }
 function tick(frames=1){
   if(!Number.isSafeInteger(frames)||frames<0)throw new TypeError('Invalid frame count');
   elapsed+=frames;
   if(phase==='purchased'&&elapsed>=96)return askMore();
   return state();
 }
 function draw(ctx,gfx=g.DQ3GFX,presentation={}){
   const s=state();
   if(phase==='done'||!gfx)return s;
   const fw=(b)=>gfx.drawWindow(ctx,b.x,b.y,b.w,b.h);
   const num=(n)=>String(n);
   const alphabet=gfx.alphabet;
   const tile=(k,x,y)=>gfx.drawTile(ctx,k,x,y);
   function line(text,x,y){
     for(const ch of text){
       let k=alphabet.indexOf(ch);
       if(k<0){
         const base=ch.normalize('NFD');
         if(ch>='0'&&ch<='9')k=1+Number(ch);
         else if(base.length===2){k=alphabet.indexOf(base[0]);if(base[1]==='\u3099'||base[1]==='\u309a')tile(base[1]==='\u3099'?106:107,x,y-8);}
       }
       if(k>0)tile(k,x,y);
       x+=8;
     }
   }
   if(s.stocked&&presentation.revealChoices!==false){
     fw(w.list);fw(w.gold);
     for(const [i,r] of stock.entries()){
       const y=32+i*16;line(r.item,48,y);line(num(r.price),152-num(r.price).length*8,y);
     }
     line('G',168,32);line(num(gold),216-num(gold).length*8,32);
     if(elapsed%32<16||phase!=='list')tile(114,40,32+cursor*16);
   }
   fw(w.greeting);
   (presentation.lines||s.lines).forEach((r,i)=>line(r,56,160+i*16));
   if(presentation.revealChoices!==false)g.DQ3FieldInventory?.drawShopPreview(s.preview,{box:(x,y,w,h,title)=>gfx.drawWindow(ctx,x,y,w,h,{title}),text:line,sign:(k,x,y)=>{ctx.fillStyle='#fff';ctx.fillRect(x+1,y+3,5,1);if(k==='＋')ctx.fillRect(x+3,y+1,1,5);}});
   if(s.yesNo&&presentation.revealChoices!==false){
     fw(w.yesNo);line('はい',176,64);line('いいえ',176,80);
     if(elapsed%32<16)tile(114,168,64+choice*16);
   } else if(presentation.revealChoices!==false&&(phase==='insufficient'||phase==='capacity'||phase==='farewell')&&elapsed%32<16)tile(115,128,208);
   return s;
 }
 return Object.freeze({state,input,tick,draw});
}
const api=Object.freeze({id:ID,create,stock,capacity:CAPACITY,messageIds:ids});
g.DQ3_WEAPON_SHOP=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
