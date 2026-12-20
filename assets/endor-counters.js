((root)=>{
 'use strict';
 const MAX=999999, TOKEN_RATE=20;
 const prizes=Object.freeze([
  {item:'まほうのせいすい',price:30},{item:'いのりのゆびわ',price:500},
  {item:'ほほえみのつえ',price:1000},{item:'ラーのかがみ',price:2500},
  {item:'ほしふるうでわ',price:4000},{item:'はぐれメタルのたて',price:50000}
 ].map(Object.freeze));
 const normalize=v=>Number.isSafeInteger(v)?Math.max(0,Math.min(MAX,v)):0;
 function quote(q){
  if(!Number.isSafeInteger(q)||q<1||q>MAX)return null;
  // Intentional JP FC chapter-five Easter egg. Keep all other arithmetic safe.
  return q===838861?4:q*TOKEN_RATE;
 }
 const wide=(v)=>String(v).replace(/[0-9]/g,c=>String.fromCharCode(0xff10+Number(c)));
 function create({kind,get,set,receive,leave,sound=()=>{}}){
  if(!['buy','exchange'].includes(kind))throw Error('Unknown Endor counter');
  let phase='pick',digits=[0,0,0,0,0,0],col=5,itemAt=0,yes=false,note='';
  const qty=()=>Number(digits.join(''));
  const current=()=>{const q=get();return {gold:q.gold,coins:normalize(q.coins)};};
  const view=()=>({kind,phase,digits:digits.slice(),col,quantity:qty(),itemAt,yes,note,...current(),price:kind==='buy'?quote(qty()):prizes[itemAt].price});
  const error=text=>{phase='notice';note=text;};
  function action(){
   const {gold,coins}=current();
   if(kind==='buy'){
    const n=qty(),p=quote(n);
    if(p===null)return error('なんまい　かうか　きめてね。');
    if(coins+n>MAX)return error('これいじょう　コインを　もてない。');
    if(gold<p)return error('ゴールドが　たりない。');
    set({gold:gold-p,coins:coins+n});
    digits.fill(0);col=5;error(wide(n)+'まい　おまたせしました。');
   }else{
    const {price,item}=prizes[itemAt];
    if(coins<price)return error('コインが　たりない。');
    if(receive(item)!==true)return error('もちものが　いっぱいです。');
    set({gold,coins:coins-price});
    error(item+'を　うけとった！');
   }
  }
  function input(key){
   if(phase==='notice'){if(key==='a'||key==='b'){phase='pick';note='';sound('confirm');}return;}
   if(phase==='confirm'){
    if(key==='up'||key==='left')yes=true;
    else if(key==='down'||key==='right')yes=false;
    else if(key==='b'||key==='a'&&!yes){phase='pick';sound('confirm');}
    else if(key==='a'){sound('confirm');action();}
    return;
   }
   if(key==='b'){sound('confirm');leave();return;}
   if(key==='a'){if(kind==='buy'&&qty()===0)error('なんまい　かうか　きめてね。');else {phase='confirm';yes=true;}sound('confirm');return;}
   if(kind==='buy'){
    if(key==='left'||key==='right')col=Math.max(0,Math.min(5,col+(key==='left'?-1:1)));
    else if(key==='up'||key==='down')digits[col]=(digits[col]+(key==='up'?1:9))%10;
    return;
   }
   if(key==='up'||key==='down')itemAt=Math.max(0,Math.min(prizes.length-1,itemAt+(key==='up'?-1:1)));
  }
  return {view,input};
 }
 function draw(c,h,v){
  const t=(s,x,y)=>h.text(s,x,y,true);
  h.windowBox(24,16,208,48,v.kind==='buy'?'コインうりば':'けいひん');
  t('G　　'+wide(v.gold),40,32);t('コイン　'+wide(v.coins),40,48);
  if(v.kind==='buy'){
   h.windowBox(40,80,176,64);
   t('なんまい　かいますか？',56,96);
   t(v.digits.map(wide).join(' '),72,120);
   h.cursor(72+16*v.col,104);
   t(wide(v.price??0)+'G',152,136);
  }else{
   h.windowBox(24,64,208,104);
   prizes.forEach((p,i)=>{
    const y=80+i*14;
    t(p.item,48,y);const cost=wide(p.price);t(cost,216-8*cost.length,y);
    if(i===v.itemAt)h.cursor(40,y);
   });
  }
  h.windowBox(24,176,208,48);
  if(v.phase==='confirm'){
   t(v.kind==='buy'?wide(v.price)+'G　で　よろしい？':'このけいひんで　よろしい？',40,188);
   t('はい　　　いいえ',72,204);h.cursor(v.yes?64:120,204);
  }else if(v.phase==='notice')t(v.note,40,192);
  else t('A：けってい　　B：もどる',40,192);
 }
 root.DQ3EndorCounters=Object.freeze({MAX,TOKEN_RATE,normalize,quote,prizes,create,draw});
})(globalThis);
