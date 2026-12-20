((root)=>{
 'use strict';
 const room='r72', x=10,y=14;
 const MAX=0xffffff;
 const stripes=[
  'cwvcmcsbwcuvwscmwcuvscm7',
  'mcswcvbcmuwcsc7vcmcuwvsw',
  'wcuvmcscwvbcmw7scmcvcswu'
 ];
 const pay={c:10,w:20,s:50,m:100,u:200,b:500,'7':1000};
 const lines=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]];
 const visible=(centers)=>stripes.map((strip,i)=>[-1,0,1].map(d=>strip[(centers[i]+d+strip.length)%strip.length]));
 const outcome=(grid,stake)=>lines.slice(0,stake).map((rows,i)=>{
  const [a,b,c]=rows.map((row,col)=>grid[col][row]);
  return {line:i,amount:a===b&&b===c?(pay[a]||0):a==='c'&&b==='c'?5:0};
 }).filter(v=>v.amount);
 function create({getGold,setGold,leave,cue=()=>{},random=Math.random,short=false}){
  const stops=short?[10,16,23]:[38,60,82];
  let phase='bet', stake=0, shown=[0,0,0], landed=[], won=[], gain=0,age=0,stopped=0,note='';
  const view=()=>({phase,stake,gold:getGold(),grid:visible(shown),wins:won.map(v=>v.line),gain,note,stopped});
  function input(key){
   if(phase==='spin')return;
   if(key==='b'){cue('confirm');leave();return;}
   if(phase==='result'){
    if(key!=='a'&&key!=='up')return;
    phase='bet';won=[];gain=0;note='';cue('confirm');
    if(key==='a')return;
   }
   if(key==='up'){
    if(stake>=5)return;
    if(getGold()<=stake){note='ゴールドが　たりない。';return;}
    stake++;note='';cue('confirm');return;
   }
   if(key==='down'&&stake){stake--;note='';cue('confirm');return;}
   if(key!=='a')return;
   const gold=getGold();
   if(!stake){note=gold?'うえで　ゴールドを　かけよう。':'ゴールドが　たりない。';return;}
   if(gold<stake){note='ゴールドが　たりない。';return;}
   landed=stripes.map(s=>Math.max(0,Math.min(s.length-1,Math.floor(random()*s.length)||0)));
   setGold(gold-stake);
   age=0;stopped=0;phase='spin';won=[];gain=0;note='';cue('confirm');
  }
  function tick(){
   if(phase!=='spin')return false;
   age++;
   for(let i=0;i<3;i++){
    if(age===stops[i]){shown[i]=landed[i];stopped++;cue('confirm');}
    else if(age<stops[i]&&age%3===i)shown[i]=(shown[i]+1)%stripes[i].length;
   }
   if(stopped===3){
    won=outcome(visible(shown),stake);
    const current=getGold(),next=Math.min(MAX,current+won.reduce((n,v)=>n+v.amount,0));
    gain=next-current;setGold(next);
    phase='result';stake=0;
    if(gain)cue('chest-open');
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
 const wide=n=>String(n).replace(/[0-9]/g,c=>String.fromCharCode(0xff10+Number(c)));
 function draw(ctx,h,v){
  const t=(s,x,y)=>h.text(s,x,y,true);
  tile(ctx,'#141436',0,0,256,240);
  h.windowBox(16,8,224,32,'スロット');
  t('しょじきん',32,24);t(wide(v.gold)+' G',104,24);
  h.windowBox(16,48,136,96);
  h.windowBox(160,48,80,96,'はいとう');
  Object.entries({c:10,w:20,s:50,m:100,u:200,b:500,'7':1000}).sort((a,b)=>a[1]-b[1]).forEach(([id,n],i)=>{
   icon(ctx,id,168,57+i*11,1);t(wide(n),184,57+i*11);
  });
  const active=new Set(lines.flatMap((line,i)=>(v.wins.includes(i)||v.phase==='bet'&&i<v.stake)?line.map((row,col)=>col+':'+row):[]));
  for(let col=0;col<3;col++)for(let row=0;row<3;row++){
   const left=32+36*col,top=58+26*row;
   tile(ctx,active.has(col+':'+row)?'#f6c662':'#ece4cb',left,top,30,22);
   icon(ctx,v.grid[col][row],left+8,top+3);
  }
  h.windowBox(16,152,224,72);
  if(v.phase==='spin')t('リールが　まわっている…',32,168);
  else if(v.phase==='result'){
   t(v.gain?wide(v.gain)+' G　てにいれた！':'はずれ。',32,168);
   t('A　つづける　　B　やめる',32,192);
  }else{
   t(v.note||'かけきん　'+wide(v.stake)+' G　（さいだい５ G）',32,165);
   t('うえ：ふやす　した：へらす',32,183);
   t('A：まわす　　 B：やめる',32,200);
  }
 }
 root.DQ3RomariaSlot=Object.freeze({room,x,y,create,cabinet,draw,outcome});
})(globalThis);
