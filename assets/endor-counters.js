((root)=>{
 'use strict';
 const MAX=999999, TOKEN_RATE=20;
 const prizes=Object.freeze([
  {item:'まほうのせいすい',price:30},{item:'いのりのゆびわ',price:500},
  {item:'ほほえみのつえ',price:1000},{item:'ラーのかがみ',price:2500},
  {item:'ほしふるうでわ',price:4000},{item:'はぐメタのたて',price:50000}
 ].map(Object.freeze));
 const normalize=v=>Number.isSafeInteger(v)?Math.max(0,Math.min(MAX,v)):0;
 function quote(q,useNativeOverflow=true){
  if(!Number.isSafeInteger(q)||q<1||q>MAX)return null;
  // Intentional JP FC chapter-five Easter egg. Keep all other arithmetic safe.
  return useNativeOverflow&&q===838861?4:q*TOKEN_RATE;
 }
 const wide=(v)=>String(v).replace(/[0-9]/g,c=>String.fromCharCode(0xff10+Number(c)));
 function create({kind,get,set,receive,leave,useNativeOverflow=true,sound=()=>{}}){
  if(!['buy','exchange'].includes(kind))throw Error('Unknown Endor counter');
  let phase='pick',digits=[0,0,0,0,0,0],col=5,itemAt=0,yes=false,note='';
  const qty=()=>Number(digits.join(''));
  const current=()=>{const q=get();return {gold:q.gold,coins:normalize(q.coins)};};
  const view=()=>({kind,phase,digits:digits.slice(),col,quantity:qty(),itemAt,yes,note,...current(),price:kind==='buy'?quote(qty(),useNativeOverflow):prizes[itemAt].price});
  const error=text=>{phase='notice';note=text;};
  function action(){
   const {gold,coins}=current();
   if(kind==='buy'){
    const n=qty(),p=quote(n,useNativeOverflow);
    if(p===null)return error('＊「なんまい　おもとめになりますか？');
    if(coins+n>MAX)return error('＊「もう　これいじょう　コインを　もてないようですね。');
    if(gold<p)return error('＊「おや？　ゴールドが　たりないようですね。');
    set({gold:gold-p,coins:coins+n});
    digits.fill(0);col=5;error('＊「はい。'+wide(n)+'まいですね。\n　　ありがとうございました。');
   }else{
    const {price,item}=prizes[itemAt];
    if(coins<price)return error('＊「コインが　たりないようですね。');
    if(receive(item)!==true)return error('＊「おや？　もちものが　いっぱいのようですね。');
    set({gold,coins:coins-price});
    error('＊「はい。'+item+'です。\n　　ありがとうございました。');
   }
  }
  function input(key){
   if(phase==='notice'){if(key==='a'||key==='b'){phase='pick';note='';sound('confirm');}return;}
   if(phase==='confirm'){
    if(key==='up'||key==='left')yes=true;
    else if(key==='down'||key==='right')yes=false;
    else if(key==='b'||key==='a'&&!yes){if(kind==='buy'){digits.fill(0);col=5;}phase='pick';sound('confirm');}
    else if(key==='a'){sound('confirm');action();}
    return;
   }
   if(key==='b'){sound('confirm');leave();return;}
   if(key==='a'){if(kind==='buy'&&qty()===0){sound('confirm');leave();return;}phase='confirm';yes=true;sound('confirm');return;}
   if(kind==='buy'){
    if(key==='left'||key==='right')col=Math.max(0,Math.min(5,col+(key==='left'?-1:1)));
    else if(key==='up'||key==='down')digits[col]=(digits[col]+(key==='up'?1:9))%10;
    return;
   }
   if(key==='up'||key==='down')itemAt=Math.max(0,Math.min(prizes.length-1,itemAt+(key==='up'?-1:1)));
  }
  return {view,input};
 }
 // FC IV opening question follows the supplied screenshot, with this game's rate.
 // Other lines are local FC-style wording, not claimed as ROM transcriptions.
 function rows(text,width){
  return text.split('\n').flatMap(line=>{const chars=Array.from(line),out=[];for(let i=0;i<chars.length;i+=width)out.push(chars.slice(i,i+width).join(''));return out;});
 }
 function drawCoinSeller(c,h,v){
  const t=(s,x,y)=>h.text(s,x,y,true);
  // FC IV coin entry retains the town command panel over the room.
  h.windowBox(32,16,96,80,'コマンド');
  const menu=[['はなす','じゅもん'],['つよさ','どうぐ'],['そうび','さくせん'],['とびら','しらべる']];
  menu.forEach(([left,right],i)=>{t(left,48,32+16*i);t(right,88,32+16*i);});
  h.windowBox(160,16,64,32);
  t('G',168,32);
  const gold=wide(v.gold);
  t(gold,216-gold.length*8,32);
  h.windowBox(144,48,80,32);
  t('C',152,64);
  const selecting=v.phase==='pick';
  const digits=(selecting?v.digits:String(v.coins).padStart(6,'0').split('')).map(wide);
  const frame=h.frame??Math.floor((globalThis.performance?.now?.()??0)*.06);
  if(selecting&&!(Math.floor(frame/16)%2))digits[v.col]='＊';
  t(digits.join(''),168,64);
  h.windowBox(32,144,192,80);
  if(v.phase==='confirm'){
   t('＊「'+wide(v.quantity)+'まいですね。',40,152);
   t('　　'+wide(v.price)+'ゴールドに',40,168);
   t('　　なりますが　よろしいですか？',40,184);
   h.windowBox(160,48,48,48);
   t('はい',176,64);t('いいえ',176,80);
   h.cursor(168,v.yes?64:80);
  }else if(v.phase==='notice'){
   rows(v.note,20).forEach((line,i)=>t(line,40,160+i*16));
  }else{
   t('　'+wide(v.coins)+'まい　コインがあります。',40,152);
   t('＊「１まい'+wide(TOKEN_RATE)+'ゴールドに',40,168);
   t('　　なりますが',40,184);
   t('　　なんまい　おもとめになりますか？',40,200);
  }
 }
 function draw(c,h,v){
  if(v.kind==='buy'){drawCoinSeller(c,h,v);return;}
  const t=(s,x,y)=>h.text(s,x,y,true);
  h.windowBox(24,16,208,48,'けいひん');
  t('G　　'+wide(v.gold),40,32);t('コイン　'+wide(v.coins),40,48);
  h.windowBox(24,64,208,104);
  prizes.forEach((p,i)=>{
   const y=80+i*14;
   t(p.item,48,y);const cost=wide(p.price);t(cost,216-8*cost.length,y);
   if(i===v.itemAt)h.cursor(40,y);
  });
  h.windowBox(24,176,208,48);
  if(v.phase==='confirm'){
   t('＊「'+wide(v.price)+'まいの　コインと',40,184);
   t('　　こうかんしますか？',40,196);
   t('はい　　　いいえ',72,208);h.cursor(v.yes?64:120,208);
  }else if(v.phase==='notice')rows(v.note,22).forEach((line,i)=>t(line,40,184+i*12));
  else {t('＊「コインと　けいひんを',40,184);t('　　こうかんいたします。',40,196);t('　　どれに　なさいますか？',40,208);}
 }
 root.DQ3EndorCounters=Object.freeze({MAX,TOKEN_RATE,normalize,quote,prizes,create,draw});
})(globalThis);
