(function(root){
 'use strict';
 const W=['welcome','poor','wager','hold','win','double-offer','double-pick','round-tie','round-loss','replay'];
 const suit=['heart','diamond','club','spade'];
 const icons={
  heart:['0110110','1111111','1111111','0111110','0011100','0001000'],
  diamond:['0001000','0011100','0111110','1111111','0111110','0011100','0001000'],
  club:['0011100','0011100','0111110','1111111','1101011','0001000','0011100'],
  spade:['0001000','0011100','0111110','1111111','1101011','0001000','0011100']
 };
 const wide=n=>String(n).replace(/[0-9]/g,c=>String.fromCharCode(0xff10+Number(c)));
 function create({gold,coins=gold,maxCoins=0xffffff,unit='Ｇ',update,leave,sound=()=>{},rng,skipWelcome=false,allowWagerCancel=true}){
  const model=root.DQ4EndorPoker.create({coins,maxCoins,random:rng,skipWelcome,allowWagerCancel});
  const state=()=>({...model.state(),unit,allowWagerCancel});
  function input(key){
   const before=model.state(),after=model.input(key);
   if(before.coins!==after.coins)update(after.coins);
   if(before.phase!==after.phase||before.selected!==after.selected||before.bet!==after.bet||before.deal!==after.deal||before.yes!==after.yes||before.holds.join()!==after.holds.join())sound('dialogue-confirm');
   if(after.phase==='exit')leave();
  }
  return {state,input};
 }
 function rect(c,k,x,y,w,h){c.fillStyle=k;c.fillRect(x,y,w,h);}
 function paintSuit(c,kind,x,y,k=2){
  const color=['heart','diamond'].includes(kind)?'#b01a37':'#232042';
  icons[kind]?.forEach((row,i)=>Array.from(row).forEach((pix,j)=>{if(pix==='1')rect(c,color,x+k*j,y+k*i,k,k);}));
 }
 function drawCard(c,h,row,x,y){
  rect(c,'#171127',x,y,32,49);
  rect(c,'#fef7dc',x+1,y+1,30,47);
  if(!row){
   rect(c,'#4c2686',x+3,y+3,26,43);
   for(let i=0;i<5;i++)for(let j=0;j<8;j++)if((i+j)%2===0)rect(c,'#8668b2',x+4+i*5,y+5+j*5,4,4);
   return;
  }
  if(row.rank===0){
   rect(c,'#8b3084',x+7,y+13,18,17);
   rect(c,'#fcdda6',x+8,y+21,16,13);
   for(const d of [10,20])rect(c,'#342433',x+d,y+25,2,3);
   return;
  }
  const rank=row.label;
  for(const [idx,char] of Array.from(rank).entries()){
   c.save();c.translate(x+4+idx*6,y+4);h.text(char,0,0,false);c.restore();
  }
  paintSuit(c,suit[row.suit],x+9,y+20);
  paintSuit(c,suit[row.suit],x+21,y+39,1);
 }
 function draw(c,h,v){
  const t=(s,x,y)=>h.text(s,x,y,true);
  const unit=v.unit||'Ｇ',amount=n=>wide(n)+' '+unit;
  const yesno=y=>{t('はい',72,y);t('いいえ',144,y);h.cursor(v.yes?64:136,y);};
  if(h.table)c.drawImage(h.table,0,0);else rect(c,'#006700',8,8,240,224);
  h.windowBox(16,8,224,40,'ポーカー');
  t('しょじきん　'+amount(v.coins),32,24);
  if(!W.includes(v.phase))return;
  if(v.phase==='wager')t('かけきん　'+amount(v.bet),32,48);
  if(v.phase==='double-pick'||v.phase==='double-offer')t('はいとう　'+amount(v.payout),32,48);
  if(v.hand.length||v.phase==='wager'){
   for(let i=0;i<5;i++){
    const x=16+48*i;
    const card=v.hand[i],id=card?.id??53;
    if(h.cards)c.drawImage(h.cards,id%9*40,Math.floor(id/9)*56,40,56,x,80,40,56);
    else drawCard(c,h,card,x+4,80);
    if(v.phase==='hold')t(v.holds[i]?'のこす':'かえる',x+8,144);
   }
   if(v.phase==='hold'&&!v.deal||v.phase==='double-pick')h.cursor(32+48*v.selected,64);
   if(v.picked!=null&&v.phase!=='double-pick'&&v.phase!=='wager')h.cursor(32+48*v.picked,64);
   if(v.phase==='hold'){
    t('くばる',112,160);
    if(v.deal)h.cursor(96,160);
   }
  }
  h.windowBox(16,176,224,56);
  switch(v.phase){
   case 'welcome':t('ポーカーを　あそびますか？',32,184);t('A：あそぶ　　B：やめる',32,200);break;
   case 'poor':t(unit==='Ｇ'?'ゴールドが　たりない。':'コインが　ありません。',32,184);t('また　おこしください。',32,200);break;
   case 'wager':t('かけきんを　きめてください！',32,184);t(v.allowWagerCancel?'うえ・した　A：きめる　B：もどる':'うえ・したで　１～１０',32,200);break;
   case 'hold':t('のこす　カードを　えらんで',32,184);t('きまったら　くばるを　おす。',32,200);break;
   case 'win':t((v.round?'かった！':v.handResult?.label||'あたり！'),32,184);t(amount(v.payout)+'　あたりました。',32,200);break;
   case 'double-offer':t('ダブルアップに　ちょうせん？',32,184);t('せいこう：'+amount(v.payout*2),32,200);yesno(216);break;
   case 'double-pick':t('ひだりより　つよい　カードを',32,184);t('４まいから　えらんでください。',32,200);break;
   case 'round-tie':t('ひきわけです！',32,184);t('もういちど……。',32,200);break;
   case 'round-loss':t('ざんねんでした！',32,184);break;
   case 'replay':t('もういちど　ポーカーに',32,184);t('ちょうせんしますか？',32,200);yesno(216);break;
  }
 }
 root.DQ3EndorPokerUI=Object.freeze({create,draw});
})(globalThis);
