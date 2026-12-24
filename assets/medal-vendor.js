/* Optional post-story exchange. Small medals buy one unowned, previously catalogued normal monster species. */
(function(g){'use strict';
const api=()=>g.DQ3MonsterMedals;
const bossNames=['カンダタ','やまたのおろち','ボストロール','バラモス','キングヒドラ','バラモスブロス','バラモスゾンビ','ゾーマ','しんりゅう','グランドラゴーン','グランドラグーン','ダークドレアム','しんゾーマ','にくしみのこころ','フィニス','デスピサロ','オルテガ'];
function eligible(data){
 const m=api();if(!m)return [];
 const locked=new Set([...bossNames,...(g.DQ3RiftRealms?.defs||[]).map(d=>d.boss.name)].map(m.key));
 return m.bookRows(data).filter(r=>r.seen&&!r.owned&&!locked.has(r.key)).map(r=>({...r,price:price(r)}));
}
const num=n=>String(n).replace(/[0-9]/g,d=>'０１２３４５６７８９'[+d]);
// FC formation sampling: 3000 each zone/phase. Rare IDs <=25% best-zone incidence or <=3 zones and <=35% best-zone. Chest species and metal escape-specialists have separate tiers.
const rareIds=new Set([117,94,86,91,51,15,81,46,31,21]);
function price(r){
 const k=api().key(r?.name),key=api().key;
 if(['はぐれメタル','メタルキング','プラチナキング'].map(key).includes(k))return 10;
 if(['メタルスライム','メタルキメラ','メタルハンド'].map(key).includes(k))return 8;
 if(rareIds.has(r?.id)||['ひとくいばこ','ミミック','パンドラボックス'].map(key).includes(k))return 5;
 return 3;
}
const PAGE=6;
function create({getData,getCount,onExchange,onClose,onSound=()=>{}}){
 let row=0,pending=null,choice=0,note='',won='';
 const rows=()=>eligible(getData());
 function view(){
  const all=rows(),pages=Math.max(1,Math.ceil(all.length/PAGE));
  row=Math.max(0,Math.min(row,all.length-1));const page=Math.floor(row/PAGE);
  return {kind:'medalVendor',row,page,pages,rows:all.slice(page*PAGE,(page+1)*PAGE),total:all.length,count:getCount(),pending,choice,note,won};
 }
 function input(k){
  let v=view(),sel=v.rows[row-v.page*PAGE];
  if(pending){
   if(k==='b'){pending=null;note='';won='';return;}
   if(['up','down','left','right'].includes(k)){choice^=1;onSound('cursor');return;}
   if(k!=='a')return;
   onSound('dialogue-confirm');
   const wanted=pending;pending=null;won='';
   if(choice!==0){note='';return;}
   if(onExchange(wanted.key)){note='メダルを　てにいれた！';won=wanted.name;onSound('chest-open');}
   else note=getCount()<wanted.price?'ちいさなメダルが　たりない。':'こうかん　できない。';
   return;
  }
  if(k==='b'){onClose();return;}
  if(k==='a'){
   won='';
   if(!sel){note='こうかんできる　メダルがない。';return;}
   if(v.count<sel.price){note='ちいさなメダルが　たりない。';return;}
   pending={key:sel.key,name:sel.name,price:sel.price};choice=0;note='';onSound('question');return;
  }
  if(k==='left'||k==='right')row=((v.page+v.pages+(k==='right'?1:-1))%v.pages)*PAGE;
  else if(k==='up'||k==='down')row=Math.max(v.page*PAGE,Math.min(v.total-1,(v.page+1)*PAGE-1,row+(k==='down'?1:-1)));
  else return;
  note='';won='';if(row!==v.row)onSound('cursor');
 }
 function draw(c,h){
  const v=view();
  h.windowBox(16,32,224,144,'メダルこうかん');
  h.pageCounter?.(224,32,v.page,v.pages);
  h.text('ちいさなメダル　'+num(v.count)+'まい',32,48);
  if(!v.total)h.text('こうかんできる　メダルなし',32,80);
  v.rows.forEach((r,i)=>{const y=64+i*16;h.text(r.name,40,y);h.text(num(r.price)+'まい',184,y);if(i+v.page*PAGE===v.row)h.cursor(32,y);});
  if(v.pending){
   h.windowBox(8,176,160,64);
   h.text(v.pending.name,24,184);
   h.text('ちいさなメダル'+num(v.pending.price)+'まい',24,200);
   h.text('こうかんする？',24,216);
   h.windowBox(176,176,64,64);
   h.text('はい',200,192);h.text('いいえ',200,208);h.cursor(184,192+v.choice*16);
  }else if(v.note){
   h.windowBox(8,176,240,64);
   if(v.won){h.text(v.won,24,192);h.text(v.note,24,208);}
   else h.text(v.note,24,200);
  }else {
   h.windowBox(8,184,240,48);
   h.text('まものを　えらんでください。',24,200);
  }
 }
 return {view,input,draw};
}
g.DQ3PeaceMedalVendor=Object.freeze({eligible,price,create});
})(globalThis);
