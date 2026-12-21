/* Course topology transcribed from the SFC course 1 board, rendered as new FC-style tiles. */
((g)=>{'use strict';
const cols=7;
const grid=[
 '...G...','...g...','...O...','...d...','...g...','...f...','...L...',
 'mgbg...','h..!...','r..D...','q..vTgB','f..g..O','a..H..h',
 'dKP?..?','...f..u','...i..Y','...NpgS','...f...','...F...','...g...','...A...'
];
const tiles=new Map();
grid.forEach((row,y)=>{if(row.length!==cols)throw Error('Invalid pachisi row '+y+': '+row);for(let x=0;x<cols;x++)if(row[x]!=='.')tiles.set(y*cols+x,row[x]);});
const start=20*cols+3,goal=3;
const stock=[['はがねのつるぎ',1300],['かわのドレス',420],['てつのたて',1200]];
const ticket='すごろくけん';
const goods={L:'いのちのきのみ',T:ticket,B:'ブーメラン',K:'かわのぼうし',Y:'やくそう',N:'せいなるナイフ'};
const terrain={g:16,f:112,h:208};
const look={
 A:['#44009c','Ｓ','スタート'],G:['#44009c','Ｇ','ゴール'],g:['#007800','', 'くさ'],f:['#005800','木','もり'],h:['#ac5000','山','やま'],
 O:['#585858','穴','おとしあな'],d:['#0058f8','－','５０Ｇへる'],i:['#a04400','＋','５０Ｇふえる'],u:['#a04400','＋','１００Ｇふえる'],
 a:['#0058f8','２','２マスもどる'],b:['#0058f8','３','３マスもどる'],F:['#a04400','３','３マスすすむ'],
 p:['#a04400','＋','サイコロ＋１'],P:['#a04400','＋','サイコロ＋２'],q:['#a04400','＋','サイコロ＋３'],D:['#0058f8','－','サイコロ－２'],
 m:['#5c0094','Ｍ','ＭＰはんげん'],H:['#ac2800','Ｈ','ＨＰがへる'],r:['#b80060','◇','かいふく'],v:['#b80000','敵','せんとう'],
 '!':['#5c0094','！','のうりょくへんか'],'?':['#5c0094','？','なにがおこるか？'],S:['#b80060','店','よろずや'],
 ...Object.fromEntries(Object.keys(goods).map(k=>[k,['#785000','宝',goods[k]]]))
};
// Build the branch graph from named junction rows, rather than from proximity.
const main=Array.from({length:21},(_,i)=>(20-i)*7+3);
const left=[13*7+3,13*7+2,13*7+1,13*7,12*7,11*7,10*7,9*7,8*7,7*7,7*7+1,7*7+2,7*7+3];
const right=[16*7+3,16*7+4,16*7+5,16*7+6,15*7+6,14*7+6,13*7+6,12*7+6,11*7+6,10*7+6,10*7+5,10*7+4,10*7+3];
const next=new Map();
for(const p of [main,left,right])for(let i=0;i<p.length-1;i++){
 const list=next.get(p[i])||[];if(!list.includes(p[i+1]))list.push(p[i+1]);next.set(p[i],list);
}
const loot=['やくそう','どくけしそう','キメラのつばさ','こんぼう','かわのたて','かわのぼうし','けいこぎ','どくばり','ちからのたね','すばやさのたね','ふしぎなきのみ','いのちのきのみ'];
const statKeys=['str','agi','vit','int','luck'],statNames=['ちから','すばやさ','たいりょく','かしこさ','うんのよさ'];
const mystery=[[2,0],[2,1],[2,2],[2,3],[1,4],[1,5],[1,6],[2,7],[2,8],[2,9],[2,10],[2,11],[3,12],[2,13],[3,14],[3,15],[3,16],[3,17],[3,18],[3,19],[1,20],[2,21],[1,22]].flatMap(([n,k])=>Array(n).fill(k));
const claims=raw=>Array.from(new Set(Array.isArray(raw)?raw.filter(x=>x==='foyer'||x==='goal-sword'||x==='goal-gold'||Number.isInteger(x)&&Object.hasOwn(goods,tiles.get(x))):[]));
const w=n=>String(n).replace(/[0-9]/g,x=>'０１２３４５６７８９'[x]);
const ink={'Ｓ':['01111','10000','01110','00001','11110'],'Ｇ':['01111','10000','10111','10001','01110'],'Ｍ':['10001','11011','10101','10001','10001'],'Ｈ':['10001','10001','11111','10001','10001'],'＋':['00100','00100','11111','00100','00100'],'－':['00000','00000','11111','00000','00000'],'木':['00100','01110','11111','01110','00100'],'山':['00100','01110','01110','11111','11111'],'穴':['00000','01110','11011','11111','01110'],'宝':['01110','11111','10101','11111','01110'],'敵':['00100','01110','10101','11111','01110'],'店':['11111','10101','11111','10001','10101'],'◇':['00100','01010','10001','01010','00100']};
function create(api){
 const roll=n=>Math.min(n-1,Math.floor(Math.max(0,Math.min(.999999,(api.rng||Math.random)()))*n));
 let mode='command',index=0,selected=0,at=start,route=[start],cursor=start,turns=10,steps=0,back=false,age=0;
 let die=0,message=[],done=null,safe=false,control=false,shopRow=0;
 let options=[],depth=0;
 const note=(lines,then=ready)=>{message=lines;done=then;mode='note';age=0;};
 const stop=lines=>note(lines,()=>{mode='closed';api.close();});
 const turn=()=>{if(api.actor()?.hp<=0)return stop(['たおれてしまった。','すごろくは　おしまい。']);if(!api.gold())return stop(['おかねが　なくなった。','すごろくは　おしまい。']);if(turns<=0)return stop(['サイコロが　なくなった。','すごろくは　おしまい。']);mode='command';index=0;};
 function ready(){turn();}
 function arrive(){at=route.at(-1);settle(tiles.get(at));}
 function hop(){
  if(steps<=0){arrive();return;}
  if(back||at===goal){back=true;
   if(route.length<=1){steps=0;arrive();return;}
   route.pop();at=route.at(-1);steps--;return;
  }
  const choices=next.get(at)||[];
  if(choices.length>1){mode='fork';options=choices;selected=0;return;}
  if(!choices.length){steps=0;arrive();return;}
  at=choices[0];route.push(at);steps--;
 }
 function movement(n,extra){if(!extra)depth=0;steps=Math.abs(n);back=n<0;age=0;mode='move';}
 function stat(id,amount){api.stat(statKeys[id],amount);note([statNames[id]+'が',amount>0?'あがった！':'さがった！']);}
 function gainMoney(n){api.money(n);note([w(Math.abs(n))+'Ｇ',n>0?'てにいれた！':'へってしまった。']);}
 function item(n,key=null){const r=api.item(n,key);note(r==='already'?['なにも　はいっていない。']:r? [n+'を','てにいれた！']:['もちものが　いっぱいだ。']);}
 function fight(kind){mode='wait';if(!api.fight(kind,outcome=>{if(outcome==='defeated')stop(['せんとうに　まけてしまった。','すごろくは　おしまい。']);else ready();}))note(['まものは　にげていった。']);}
 const pit=()=>{api.sound('giaga-drop');stop(['おとしあなに　おちた！','すごろくは　おしまい。']);};
 const shift=n=>note([w(Math.abs(n))+'マス',n>0?'すすむ！':'もどる！'],()=>movement(n,true));
 function inspect(){
  const n=roll(16);
  if(n===0)pit();else if(n<3)fight('search');
  else if(n===3)gainMoney(20+roll(131));else if(n<10)gainMoney(1+roll(9));
  else if(n<14){
   const j=roll(12),chance=[2,2,1,2,2,2,4,64,256,256,256,256][j];
   if(!roll(chance))item(loot[j]);else note(['なにも　みつからなかった。']);
  }else note(['なにも　みつからなかった。']);
 }
 function mysteryEffect(){
  const m=mystery[roll(mystery.length)];
  if(m<5)return stat(m,2);
  if(m<9)return stat(m-5,-1-roll(3));
  if(m===9){route=[start];at=start;return note(['ふりだしに　もどった。']);}
  if(m===10||m===11)return fight(m===10?'dog':'merman');
  if(m===12)return gainMoney(-Math.ceil(api.gold()/2));
  if(m===13)return gainMoney(Math.floor(api.gold()/2));
  if(m===14){safe=true;return note(['まものの　けはいが　きえた。']);}
  if(m===15)return pit();
  if(m===16){mode='statdie';return;}
  if(m===17)return item(loot[roll(loot.length)]);
  if(m===18){if(api.switchActor())return note(['コマが　いれかわった！']);return note(['なにも　おこらなかった。']);}
  if(m===19){control=true;return note(['つぎの　でめを　えらべる！']);}
  if(m===20||m===21)return shift(m===20?6:-5);
  turns+=10;return note(['サイコロが　１０かい　ふえた！']);
 }
 function settle(k){
  if(++depth>10){ready();return;}
  if(k==='G'){const reward=api.goal();stop(reward==='claimed'?['ゴール！','けいひんは　うけとりずみ。']:reward==='full'?['ゴール！　５００Ｇ。','けんは　もちものに　あきを！']:['ゴール！','けいひんを　てにいれた！']);return;}
  if(k==='O')return pit();
  if(k==='!'){mode='statdie';return;}
  if(k==='?')return mysteryEffect();
  if(k==='m'||k==='H'||k==='r'){api.vitals(k);return note([k==='m'?'ＭＰが　はんぶんに　なった。':k==='H'?'ダメージを　うけた！':'ＨＰとＭＰが　かいふくした！']);}
  if(k==='v')return fight('battle');
  if(k==='a'||k==='b'||k==='F')return shift(k==='a'?-2:k==='b'?-3:3);
  if(k==='p'||k==='P'||k==='q'||k==='D'){
   const n=k==='p'?1:k==='P'?2:k==='D'?-2:3;turns=Math.max(0,turns+n);
   return note(['サイコロが　'+w(Math.abs(n))+'かい',n>0?'ふえた！':'へった！']);
  }
  if(k==='d'||k==='i'||k==='u')return gainMoney(k==='d'?-50:k==='i'?50:100);
  if(k==='S'){mode='shopask';index=0;return;}
  if(goods[k])return item(goods[k],at);
  if(Object.hasOwn(terrain,k)){
   if(!safe&&roll(256)<terrain[k])return fight(k);
   mode='search';index=0;return;
  }
  ready();
 }
 function rollDie(value){
  control=false;die=value;turns--;api.sound('confirm');
  note(['サイコロは　'+w(die)+'！'],()=>movement(die,false));
 }
 const commands=['サイコロをふる','マップをみる','つよさをみる','やめる'];
 function input(k){
  if(mode==='move'||mode==='wait'||mode==='closed')return;
  if(mode==='note'){
   if(k==='a'||k==='b'){const f=done;done=null;f?.();}return;
  }
  if(mode==='fork'){
   const dir=v=>v===at+1?'right':v===at-1?'left':v===at-7?'up':'down';
   if(options.some(p=>dir(p)===k))selected=options.findIndex(p=>dir(p)===k);
   if(k==='a'){at=options[selected];route.push(at);steps--;age=0;mode='move';api.sound('confirm');}return;
  }
  if(mode==='map'){
   const d={up:-7,down:7,left:-1,right:1}[k];
   if(d&&cursor+d>=0&&cursor+d<147&&(Math.abs(d)===7||Math.floor((cursor+d)/7)===Math.floor(cursor/7)))cursor+=d;
   if(k==='b'||k==='a')mode='command';return;
  }
  if(mode==='info'){if(k==='a'||k==='b')mode='command';return;}
  if(mode==='statdie'){if(k==='a'){const n=roll(6);stat(n%5,n===5?-1:1);}return;}
  if(mode==='chooseDie'){
   if(k==='left'||k==='up')selected=(selected+5)%6;
   if(k==='right'||k==='down')selected=(selected+1)%6;
   if(k==='b')mode='command';if(k==='a')rollDie(selected+1);return;
  }
  if(mode==='shop'){
   if(k==='up')shopRow=Math.max(0,shopRow-1);if(k==='down')shopRow=Math.min(stock.length-1,shopRow+1);
   if(k==='b')return ready();
   if(k==='a'){const [name,price]=stock[shopRow],r=api.buy(name,price);note(r?[name+'を　かった！']:['おかねか　あきが　たりない。'],()=>{mode='shop';});}return;
  }
  if(['search','leave','shopask'].includes(mode)){
   if(k==='up'||k==='down'||k==='left'||k==='right')index^=1;
   if(k==='b'){if(mode==='leave')mode='command';else ready();}
   if(k==='a'){
    if(mode==='leave'){if(index===0)stop(['すごろくを　やめた。']);else mode='command';}
    else if(mode==='search'){if(index===0)inspect();else ready();}
    else if(index===0){mode='shop';shopRow=0;}else ready();
   }
   return;
  }
  if(k==='up'||k==='down'){index=(index+(k==='down'?1:3))%4;api.sound('cursor');return;}
  if(k==='b'){mode='leave';index=0;return;}
  if(k!=='a')return;
  if(index===0){if(control){mode='chooseDie';selected=0;}else rollDie(1+roll(6));}
  else if(index===1){mode='map';cursor=at;}else if(index===2)mode='info';
  else{mode='leave';index=0;}
 }
 function draw(ctx,h){
  ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);
  h.windowBox(8,8,96,224);
  const xy=id=>[15+(id%7)*12,14+Math.floor(id/7)*10];
  for(const [id,to] of next){const [x,y]=xy(id);
   for(const dest of to){const [nx,ny]=xy(dest);ctx.fillStyle='#787878';ctx.fillRect(Math.min(x,nx)+5,Math.min(y,ny)+4,Math.abs(x-nx)+2,Math.abs(y-ny)+2);}
  }
  for(const [id,key] of tiles){
   const [x,y]=xy(id),[color,symbol]=look[key];
   ctx.fillStyle=color;ctx.fillRect(x,y,11,9);
   if(symbol&&ink[symbol]){
    ctx.fillStyle='#fcfcfc';ink[symbol].forEach((row,j)=>Array.from(row).forEach((ch,i)=>{if(ch==='1')ctx.fillRect(x+3+i,y+2+j,1,1);}));
   }else if(symbol)h.text(symbol,x+2,y+1);
  }
  const mark=(id,color)=>{const [x,y]=xy(id);ctx.fillStyle=color;
   ctx.fillRect(x,y,11,1);ctx.fillRect(x,y+8,11,1);ctx.fillRect(x,y,1,9);ctx.fillRect(x+10,y,1,9);
  };
  h.text('ゴール',65,15);h.text('スタート',65,216);
  if(mode==='map')mark(cursor,'#f8b800');
  if(mode==='fork')mark(options[selected],'#f8b800');
  mark(at,'#fcfcfc');const [ax,ay]=xy(at);
  if(api.pawn)api.pawn(ctx,ax+3,ay+2);else{ctx.fillStyle='#001088';ctx.fillRect(ax+2,ay+1,7,7);ctx.fillStyle='#ffd1c7';ctx.fillRect(ax+4,ay+3,3,2);ctx.fillStyle='#fcfcfc';ctx.fillRect(ax+3,ay+2,5,1);ctx.fillStyle='#4088fc';ctx.fillRect(ax+3,ay+5,5,2);}
  h.windowBox(112,8,136,72,'すごろく');
  h.text(api.actor()?.name??'',128,24);h.text('のこり　'+w(turns)+'かい',128,40);
  h.text(w(api.gold())+'ゴールド',128,56);
  h.windowBox(112,88,136,136);
  const text=lines=>lines.forEach((line,i)=>h.text(line,128,104+i*16));
  if(mode==='command'){text(commands);h.cursor(120,104+index*16);if(die)h.text('でめ　'+w(die),128,184);}
  else if(mode==='map'){const key=tiles.get(cursor);text(['マップ',key?look[key][2]:'',key&&goods[key]&&api.claimed(cursor)?'かいしゅうずみ':'','Ａ／Ｂ　もどる']);}
  else if(mode==='info'){const a=api.actor();text(['ＬＶ '+w(a.level),'ＨＰ '+w(a.hp)+'／'+w(a.maxHp),'ＭＰ '+w(a.mp)+'／'+w(a.maxMp),'Ａ／Ｂ　もどる']);}
  else if(mode==='fork')text(['どちらへすすむ？','じゅうじキーで','えらんで Ａ']);
  else if(mode==='note'){const wrapped=message.flatMap(line=>{const chars=Array.from(line);return Array.from({length:Math.ceil(chars.length/14)},(_,i)=>chars.slice(i*14,i*14+14).join(''));});text(wrapped);h.text('▼',208,192);}
  else if(mode==='statdie')text(['のうりょくが','かわるマスだ。','Ａ　サイコロ']);
  else if(mode==='chooseDie')text(['でめをえらぶ','＜　'+w(selected+1)+'　＞','Ａ　けってい']);
  else if(mode==='shop'){stock.forEach(([name,n],i)=>{h.text(name,128,104+i*32);h.text(w(n)+'ゴールド',144,120+i*32);});h.cursor(120,104+shopRow*32);}
  else if(['search','leave','shopask'].includes(mode)){text([mode==='leave'?'やめますか？':mode==='search'?'あしもとを':'かいものする？',mode==='search'?'しらべますか？':'','はい','いいえ']);h.cursor(120,136+index*16);}
  else if(mode==='move')text(['でめ　'+w(die),'あと　'+w(steps)+'マス']);
 }
 function tick(){if(mode==='move'&&++age>=7){age=0;hop();}}
 return {input,tick,draw,view:()=>({mode,at,turns,index,steps,selected,die,message}),open:ready};
}
g.DQ3Pachisi=Object.freeze({create,ticket,claims,tiles:Object.freeze([...tiles]),edges:Object.freeze([...next]),start,goal});
})(globalThis);
