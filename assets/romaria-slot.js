((root)=>{
 'use strict';
 const room='r72', x=10,y=14;
 const MAX=999999;
 const native=root.DQ4FCSlot;
 const MAX_BET=5;
 function create({getGold,setGold,leave,cue=()=>{},random=Math.random,short=false,machine=0}){
  const roll=()=>Math.max(0,Math.min(255,Math.floor(random()*256)||0));
  const rng=native.rng([roll(),roll(),roll()]);
  const first=rng.byte()&15;
  let indices=[first,first,first],phase='bet',stake=0,gain=0,won=[],note='',choice=0;
  let reel=null,age=0;
  let enhanced=false,remaining=0,announced=false,isJackpot=false;
  const FC_JITTER=1063, JACKPOT=7, CHANCE_GAMES=5;
  const run=(positions,source)=>native.createSpin({machine,positions,
    frameEntropy:()=>source.advance(FC_JITTER),randomByte:()=>source.byte()});
  const predict=(positions)=>{
   const sim=run(positions,native.rng(rng.snapshot()));
   for(let i=0;i<550&&!sim.state().done;i++)sim.tick();
   return sim.state();
  };
  const jackpot=w=>w.some(e=>e.role===JACKPOT);
  function guaranteedStart(start,predicted){
   return native.strips[machine].map((strip,i)=>{
    const mask=strip.length-1,delta=(predicted.index[i]-start[i])&mask;
    const target=(strip.indexOf(JACKPOT)-1)&mask;
    return (target-delta)&mask;
   });
  }
  const view=()=>{
   const v=reel?.state();
   return {phase,stake,gold:getGold(),grid:v?.grid??native.reels(machine,indices),
    offset:v?.offset??[0,0,0],indices:v?.index??indices.slice(),running:v?.stopped.map(x=>!x)??[false,false,false],
    wins:won.map(v=>v.line),gain,note,choice,age,machine,enhanced,remaining,announced:announced&&age>=94,isJackpot,stopped:v?.stopped.filter(Boolean).length??0};
  };
  function start(){
   phase='spin';age=0;gain=0;won=[];note='';announced=false;isJackpot=false;
   let setup=indices;
   if(enhanced){
    const forecast=predict(indices);
    const boosted=remaining>0;if(boosted)remaining--;
    const extra=roll()<(boosted?16:2);
    if(extra)setup=guaranteedStart(indices,forecast);
    announced=extra||jackpot(native.results(forecast.grid,stake));
   }
   reel=run(setup,rng);
   cue('dialogue-confirm');
  }
  function input(key){
   if(phase==='spin')return;
   if(phase==='result'){
    if(['left','right','up','down'].includes(key)){choice=key==='left'||key==='up'?0:1;return;}
    if(key==='b'||key==='a'&&choice===1){cue('confirm');leave();return;}
    if(key==='a'){phase='bet';reel=null;stake=0;gain=0;won=[];note='';cue('confirm');}
    return;
   }
   if(!stake&&(key==='right'||key==='left')){
    enhanced=key==='right';
    if(!enhanced)remaining=0;
    note=enhanced?'えんしゅつ　あり。':'FCの　あたりかた。';
    cue('confirm');return;
   }
   if(key==='b'){
    // Cancel before a spin: return coins inserted but not yet wagered.
    // The result/spin phases above cannot refund a completed wager.
    if(stake){setGold(Math.min(MAX,getGold()+stake));stake=0;}
    cue('confirm');leave();return;
   }
   if(key==='up'){
    const gold=getGold();
    if(!gold){note='コインが　たりない。';return;}
    setGold(gold-1);stake++;note='';cue('confirm');
    if(stake===MAX_BET||gold===1)start();
   }else if(key==='a'){
    if(!stake){note=getGold()?'うえで　コインを　いれよう。':'コインが　たりない。';return;}
    start();
   }
  }
  function tick(){
   if(phase!=='spin')return false;
   for(let n=0;n<(short?8:1);n++){
    const changes=reel.tick();
    for(const event of changes)if(event.type==='stop')cue('dialogue-confirm');
    const q=reel.state();age=q.age;
    if(q.done){
     indices=q.index;won=native.results(q.grid,stake);
     const current=getGold(),next=Math.min(MAX,current+won.reduce((n,v)=>n+v.amount,0));
     gain=next-current;setGold(next);phase='result';choice=0;isJackpot=jackpot(won);
     if(enhanced&&isJackpot){remaining=CHANCE_GAMES;cue('slot-jackpot');}
     else if(gain)cue('chest-open');
     break;
    }
   }
   return true;
  }
  return {view,input,tick};
 }
 const tile=(ctx,color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 function cabinet(ctx,px,py){
  tile(ctx,'#101010',px+1,py,14,16);
  tile(ctx,'#702616',px+2,py+1,12,14);
  tile(ctx,'#f8b43c',px+3,py+2,10,10);
  tile(ctx,'#402818',px+3,py+11,10,3);
  for(let i=0;i<3;i++){
   tile(ctx,'#fcf4d8',px+4+3*i,py+4,2,5);
   tile(ctx,'#b82135',px+4+3*i,py+6,2,1);
  }
  tile(ctx,'#fcce70',px+10,py+12,2,1);
 }
 const icons={
  c:['...g....','..g.g...','...g.g..','..r..r..','.rr.rr..','.rr.rr..','..r..r..','........'],
  w:['...a....','...a....','..aaa...','..aaa...','.aaaaa..','.aaaaa..','..aaa...','........'],
  s:['...y....','...y....','.yyyyy..','..yyy...','..yyy...','.yy.yy..','.y...y..','........'],
  m:['..yyy...','.yy.....','yy......','yy......','yy....y.','.yyyyyy.','..yyyy..','........'],
  u:['...y....','.y.y.y..','..yyy...','yyyyyyy.','..yyy...','.y.y.y..','...y....','........'],
  b:['rrrrrrrr','r......r','r.rr.r.r','r.r.rr.r','r.rr.r.r','r.r.rr.r','r.rr.r.r','rrrrrrrr'],
  '7':['.rrrrrr.','.....rr.','....rr..','...rr...','..rr....','..rr....','..rr....','........'],
  v:['........','........','........','..ddd...','..ddd...','..ddd...','........','........']
 };
 const palette={g:'#209c37',r:'#e03841',a:'#2d72eb',y:'#e7ab19',d:'#aaa19c'};
 function icon(ctx,id,x,y,k=2){
  (icons[id]||icons.v).forEach((row,r)=>Array.from(row).forEach((pixel,c)=>{
   if(palette[pixel])tile(ctx,palette[pixel],x+c*k,y+r*k,k,k);
  }));
 }
 const symbol=['v','c','w','s','m','u','b','7'];
 const wide=n=>String(n).replace(/[0-9]/g,c=>String.fromCharCode(0xff10+Number(c)));
 function draw(ctx,h,v){
  const t=(s,x,y)=>h.text(s,x,y,true);
  if(h.art){
   const img=h.art;
   ctx.drawImage(img,0,0,256,240,0,0,256,240);
   const sx=[56,104,152], sy=[56,88,120];
   for(let col=0;col<3;col++){
    ctx.save();ctx.beginPath();ctx.rect(sx[col]-7,49,31,96);ctx.clip();
    const strip=native.strips[v.machine][col],top=v.indices[col];
    const animated=v.phase==='spin'&&v.running[col];
    const shift=animated?v.offset[col]:0;
    for(let i=0;i<(animated?4:3);i++){
     const q=strip[(top+i)&(strip.length-1)];
     ctx.drawImage(img,(q-1)*16,240,16,16,sx[col],sy[0]+32*i-shift,16,16);
    }
    ctx.restore();
   }
   const lampY=[92,60,124,28,156];
   for(let i=0;i<5;i++){
    const lamp=v.wins.includes(i)?2:i<v.stake?1:0;
    ctx.drawImage(img,112+lamp*8,240,8,8,24,lampY[i],8,8);
   }
   // Original cabinet COIN display, using the book’s casino wallet.
   const amount=String(v.gold).padStart(6,' ').slice(-8);
   if(amount.length<=6)Array.from(amount).forEach((ch,i)=>{
    if(ch!==' ')ctx.drawImage(img,136+Number(ch)*8,240,8,8,88+i*8,160,8,8);
   });
   else {
    // The browser wallet can contain more than the FC six-digit casino display.
    tile(ctx,'#5b0000',86,157,66,14);
    t(wide(v.gold),86,160);
   }
   if(v.enhanced){
    const status=v.phase==='spin'&&v.announced?'おおあたり　かくてい！':v.remaining?'かくへん　あと'+wide(v.remaining)+'かい':'えんしゅつ　あり';
    if(v.phase==='spin'&&v.announced){
     const color='#ffc44d';
     tile(ctx,color,32,37,152,2);tile(ctx,color,32,151,152,2);tile(ctx,color,32,39,2,112);tile(ctx,color,182,39,2,112);
    }
    h.windowBox(32,10,152,26);t(status,40,21);
   }
   h.windowBox(24,177,208,44);
   if(v.phase==='spin')t(v.announced?'７が　そろうぞ！':'リールが　まわっている…',40,192);
   else if(v.phase==='result'){
    t((v.isJackpot&&v.enhanced?'おおあたり！　':v.gain?wide(v.gain)+'まい！　':'')+'もういちど？',40,188);
    t('はい　　　いいえ',64,204);h.cursor(v.choice?104:56,204);
   }else{
    t(v.note||'うえで　いれる　　いま '+wide(v.stake)+'まい',40,188);
    t(!v.stake?'みぎ：えんしゅつ　ひだり：FC':'A：まわす　　B：やめる',40,204);
   }
   return;
  }
  tile(ctx,'#141436',0,0,256,240);
  h.windowBox(16,8,224,32,'スロット');
  t('コイン',32,24);t(wide(v.gold)+'まい',104,24);
  h.windowBox(16,48,136,96);
  h.windowBox(160,48,80,96,'はいとう');
  native.award.slice().reverse().forEach((n,i)=>{
   const y=54+i*10;
   if(i===7){icon(ctx,'c',166,y,1);icon(ctx,'c',174,y,1);}
   else icon(ctx,symbol[7-i],170,y,1);
   t(wide(n),184,y);
  });
  const active=new Set(native.paylines.flatMap((line,i)=>(v.wins.includes(i)||v.phase==='bet'&&i<v.stake)?line.map((row,col)=>col+':'+row):[]));
  for(let col=0;col<3;col++)for(let row=0;row<3;row++){
   const left=32+36*col,top=58+26*row;
   tile(ctx,active.has(col+':'+row)?'#f6c662':'#ece4cb',left,top,30,22);
   icon(ctx,symbol[v.grid[col][row]],left+8,top+3);
  }
  h.windowBox(16,152,224,72);
  if(v.phase==='spin')t('リールが　まわっている…',32,168);
  else if(v.phase==='result'){
   t(v.gain?wide(v.gain)+'まい　てにいれた！':'はずれ。',32,168);
   t('もういちど　あそびますか？',32,184);
   t('はい　　　いいえ',56,200);h.cursor(v.choice?96:48,200);
  }else{
   t(v.note||'かけきん　'+wide(v.stake)+'まい　（さいだい５まい）',32,165);
   t('うえ：コインを　いれる',32,183);
   t('A：まわす　　 B：やめる',32,200);
  }
 }
 root.DQ3RomariaSlot=Object.freeze({room,x,y,create,cabinet,draw});
})(globalThis);
