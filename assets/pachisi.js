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
// FC adaptation of several remake-era ticket locations. The original
// treasure and event coordinates remain untouched; these are dry floor
// cells beside furnishings, represented as a single loose ticket each.
const ticketCaches=Object.freeze([
 {id:'ticket-cache:romaria',room:'r77',at:[3,4]},
 {id:'ticket-cache:kazave',room:'r20',at:[24,4]},
 {id:'ticket-cache:assaram',room:'r121',at:[11,8]},
 {id:'ticket-cache:isis',room:'r82',at:[8,4]}
]);
const ticketFind=s=>ticketCaches.find(d=>d.room===s.room&&d.at[0]===s.x&&d.at[1]===s.y)??null;
// One bonus roll per eligible battle, only if an original drop did not
// occur. The eight remake drop families retain their ordinary FC items.
// Magicians/druids near the early courses have a rarer additional chance.
const ticketOdds=Object.freeze({7:32,34:32,32:16,40:16,48:16,53:16,69:16,86:16,93:16,100:16});
function ticketDrop(groups,rng=Math.random){
 const defeated=(groups||[]).flatMap(gr=>(gr.members||[]).filter(u=>u.hp<=0&&!u.fled&&!u.battleNoReward&&!u.battleSpectacle).map(u=>({...u,monsterRecordId:u.monsterRecordId??u.nativeId??gr.nativeId??g.DQ3NativeDrops?.fromName(u.name??gr.name),name:u.name??gr.name})));
 const eligible=defeated.filter(u=>Object.hasOwn(ticketOdds,u.monsterRecordId));
 if(!eligible.length)return null;
 const chosen=eligible.reduce((a,u)=>ticketOdds[u.monsterRecordId]<ticketOdds[a.monsterRecordId]?u:a);
 return rng()<1/ticketOdds[chosen.monsterRecordId]?{item:ticket,monsterName:chosen.name,multiple:defeated.length>1}:null;
}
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
const statKeys=['str','agi','vit','int','luck'],statNames=['ちから','すばやさ','たいりょく','かしこさ','うんのよさ'];
const catalog=g.DQ3PachisiCourses||{};
 const exact=g.DQ3PachisiRoutes||{};
 const links=(n,previous)=>exact[n]?new Map(Object.entries(exact[n]).map(([id,[f,b]])=>[+id,[...new Set([...f,...b])]])):previous;
 const courseDefinitions=Object.fromEntries(Object.entries(catalog).map(([n,d])=>{
  const tiles=new Map(),edges=new Map();
  d.floors.forEach((floor,i)=>{
   floor.tiles.forEach(([id,v])=>tiles.set(i*512+(+n===2&&id>=123&&id<=188&&id%13===6?id-13:id),v));
   floor.edges.forEach(([id,v])=>edges.set(i*512+id,v.map(x=>i*512+x)));
  });
  return [n,{...d,tiles,edges:links(n,edges),start:[...tiles].find(([,x])=>x==='A')[0],goal:[...tiles].find(([,x])=>x==='G')[0]}];
 }));
 const validClaim=x=>{
  if(x==='4:key-room'||x===g.DQ3GrowthBooks?.rareClaim&&typeof x==='string')return true;
  if(typeof x!=='string')return false;
  if(ticketCaches.some(d=>d.id===x))return true;
  // Third-world trial crystal gifts use the same persisted per-cycle claim list.
  if(/^ancient-trial-crystal:(tree|snow|fire)$/.test(x))return true;
  const m=/^([2-5]):(foyer|cleared|prize[0-1]|key[0-1]|tile[0-9]+)$/.exec(x);
  if(!m)return false;
  const d=courseDefinitions[m[1]];
  return !!d&&(!m[2].startsWith('tile')||['item','mimic'].includes(d.tiles.get(+m[2].slice(4))?.[0]));
 };
 const claims=raw=>Array.from(new Set(Array.isArray(raw)?raw.filter(x=>validClaim(x)||x==='foyer'||x==='goal-sword'||x==='goal-gold'||Number.isInteger(x)&&Object.hasOwn(goods,tiles.get(x))):[]));
const w=n=>String(n).replace(/[0-9]/g,x=>'０１２３４５６７８９'[x]);
const ink={'Ｓ':['01111','10000','01110','00001','11110'],'Ｇ':['01111','10000','10111','10001','01110'],'Ｍ':['10001','11011','10101','10001','10001'],'Ｈ':['10001','10001','11111','10001','10001'],'＋':['00100','00100','11111','00100','00100'],'－':['00000','00000','11111','00000','00000'],'木':['00100','01110','11111','01110','00100'],'山':['00100','01110','01110','11111','11111'],'穴':['00000','01110','11011','11111','01110'],'宝':['01110','11111','10101','11111','01110'],'敵':['00100','01110','10101','11111','01110'],'店':['11111','10101','11111','10001','10101'],'◇':['00100','01010','10001','01010','00100'],'！':['00100','00100','00100','00000','00100'],'？':['01110','10001','00110','00000','00100'],'２':['01110','10001','00010','00100','11111'],'３':['11110','00001','01110','00001','11110']};
// Known in-board drops, decoded from C8D532 square types $40 and
// C89BB7 coordinates. C8F323 allows a random drop to continue only on board 5's last floor.
// https://showa-yojyo.github.io/dqbook/dq3_sugoroku.html
const boardDrops={
 3:{624:86},
 4:{557:44,553:40},
 5:{699:152,736:185,1079:624,1708:1189,1664:1189,1660:1189,1704:1189,1627:1189,1628:1189,1631:1189,1630:1189}
};
const randomDrops={5:{3:1189}};
// Native backward neighbor for each landing (C8D532's direction flags).
const fallEntryFrom={3:{86:85},4:{40:39,44:43},5:{152:167,185:170,624:607,1189:1204}};
function create(api,course=1){
 const def=courseDefinitions[course],tiles=def?.tiles??baseTiles,next=def?.edges??links(course,baseEdges),start=def?.start??baseStart,goal=def?.goal??baseGoal;
 const width=id=>def?.floors[Math.floor(id/512)]?.w??7;
 const local=id=>id%512;
 const coord=id=>[local(id)%width(id),Math.floor(local(id)/width(id))];
 const itemKey=id=>course===1?id:course+':tile'+id;
 const tag=id=>{const t=tiles.get(id);return Array.isArray(t)?t[0]:t;};
 const extLook={money:['#a04400','＋','ゴールド'],roll:['#a04400','＋','サイコロ'],shift:['#a04400','＋','マスいどう'],
  stairs:['#bcbcbc','◇','かいだん'],portal:['#0058f8','◇','たびのとびら'],inn:['#b80060','◇','やどや'],
  sign:['#585858','！','かんばん'],shop:look.S,mp0:look.m,reverse:['#0058f8','－','Ｕターン'],
  item:['#785000','宝','たからもの'],mimic:['#785000','宝','たからばこ'],key:['#785000','◇','ひみつのカギ']};
 const appearance=id=>{const t=tiles.get(id);
  if(!t)return null;
  if(!Array.isArray(t))return extLook[t]??look[t];
  const [k,n]=t,[color,symbol,label]=extLook[k];
  if(['money','roll','shift'].includes(k))return [n<0?'#0058f8':color,n<0?'－':symbol,label+(n<0?'－':'＋')+w(Math.abs(n))];
  return [color,symbol,k==='item'?n:label];
 };
 const opposite=['up','down','left','right'];
 const diceKeys=[...statKeys,'maxHp'],diceNames=[...statNames,'さいだいＨＰ'];
 let statDice=[];
 function startStatDice(){
  statDice=[];mode='statdie';
 }
 function rollStatDice(){
  if(statDice.length>=3)return;
  const face=roll(6)+1;statDice.push(face);api.sound('confirm');
  if(statDice.length!==3)return;
  const [slot,magnitude,sign]=statDice,idx=slot-1,amount=sign<=3?-magnitude:magnitude;
  const change=api.stat(diceKeys[idx],amount);
  const done=()=>{statDice=[];ready();};
  if(typeof change!=='number'||!Number.isFinite(change)||change===0)
   return note([diceNames[idx]+'は','かわらなかった。'],done);
  return note([diceNames[idx]+'が　'+w(Math.abs(change)),
   change>0?'あがった！':'さがった！'],done);
 }
 const diePips=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
 function drawStatDiceFace(ctx,n,x,y){
  ctx.fillStyle=n?'#fcfcfc':'#7c7c7c';
  ctx.fillRect(x+1,y,12,14);ctx.fillRect(x,y+1,14,12);
  if(!n){ctx.fillStyle='#000';ctx.fillRect(x+1,y+1,12,12);return;}
  ctx.fillStyle=n===1?'#b80028':'#101010';
  for(const i of diePips[n])ctx.fillRect(x+2+i%3*4,y+2+Math.floor(i/3)*4,2,2);
 }
 let portalLock=null,reversePending=false,mapFloor=0,activeStock=stock;
 const topology=exact[course]??{};
 function warp(at){
  if(portalLock===at)return false;
  const dest=topology[at]?.[2];
  if(dest==null||dest===at||!tiles.has(dest))return false;
  portalLock=dest;
  return dest;
 }
 function shiftTo(dest){
  api.sound(tag(at)==='stairs'?'stairs':'warp');
  at=dest;route=[dest];back=false;
 }

 const roll=n=>Math.min(n-1,Math.floor(Math.max(0,Math.min(.999999,(api.rng||Math.random)()))*n));
 let mode='command',index=0,selected=0,at=start,route=[start],cursor=start,turns=def?.count??10,steps=0,back=false,age=0;
 let die=0,message=[],done=null,safe=false,control=false,shopRow=0;
 let options=[],depth=0;
 const note=(lines,then=ready)=>{message=lines;done=then;mode='note';age=0;};
 const stop=(lines,prize)=>note(lines,()=>{mode='closed';api.close(prize);});
 const turn=()=>{if(api.actor()?.hp<=0||api.actor()?.condition==='paralyzed')return stop(['たおれてしまった。','すごろくは　おしまい。']);if(!api.gold())return stop(['おかねが　なくなった。','すごろくは　おしまい。']);if(turns<=0)return stop(['サイコロが　なくなった。','すごろくは　おしまい。']);mode='command';index=0;};
 function ready(){turn();}
 function arrive(){at=route.at(-1);settle(tiles.get(at));}
 function hop(){
  if(steps<=0){arrive();return;}
  const node=topology[at],prev=route.at(-2);
  if(!back&&at===goal&&!node?.[0].length)back=true;
  if(tag(at)==='stairs'&&node?.[2]!=null&&!node[0].length){
   // At the end of a lane, the original stair stops the roll here.
   steps=0;arrive();return;
  }
  let choices=back?(node?.[1]??[]):(node?.[0]??((next.get(at)||[]).filter(x=>x!==prev)));
  if(back&&choices.length>1&&choices.includes(prev))choices=[prev];
  if(back&&at!==start&&!node&&!choices.length&&prev!=null&&tiles.has(prev))choices=[prev];
  if(choices.length>1){mode='fork';options=choices;selected=0;return;}
  if(!choices.length){steps=0;arrive();return;}
  at=choices[0];
  if(back&&at===prev)route.pop();else route.push(at);
  steps--;
 }
 function movement(n,extra){if(!extra)depth=0;steps=Math.abs(n);back=n<0||reversePending;if(reversePending)reversePending=false;portalLock=tag(at)==='stairs'?at:null;age=0;mode='move';}
 function stat(id,amount){
  const actual=api.stat(statKeys[id],amount);
  if(actual===0)return note([statNames[id]+'は','かわらなかった。']);
  note([statNames[id]+'が　'+w(Math.abs(typeof actual==='number'?actual:amount)),amount>0?'あがった！':'さがった！']);
 }
 function gainMoney(n){const before=api.gold();api.money(n);const delta=api.gold()-before;note(delta===0?['ゴールドは　かわらない。']:[w(Math.abs(delta))+'Ｇ',delta>0?'てにいれた！':'へってしまった。']);}
 function item(n,key=null){const r=api.item(n,key);note(r==='already'?['なにも　はいっていない。']:r? [n+'を','てにいれた！']:['もちものが　いっぱいだ。']);}
 function fight(kind){mode='wait';if(!api.fight(kind,outcome=>{if(outcome==='defeated')stop(['せんとうに　まけてしまった。','すごろくは　おしまい。']);else {if(kind==='mimic'&&outcome==='victory')api.mark?.(itemKey(at));ready();}},tag(at)))note(['まものは　にげていった。']);}
 const pit=(random=false)=>{
  api.sound('giaga-drop');
  const target=random?randomDrops[course]?.[Math.floor(at/512)]:boardDrops[course]?.[at];
  if(target!=null&&tiles.has(target)){
   at=target;route=[fallEntryFrom[course][target],target];portalLock=null;back=false;steps=0;
   return note(['おとしあなに　おちた！','したの　かいに　ついた。'],()=>{const k=tiles.get(target);if(['stairs','portal'].includes(tag(target))||Array.isArray(k)&&k[0]==='shift'&&k[1]<0||k==='a'||k==='b')return ready();settle(k);});
  }
  return stop(['おとしあなに　おちた！','すごろくは　おしまい。']);
 };
 const shift=n=>note([w(Math.abs(n))+'マス',n>0?'すすむ！':'もどる！'],()=>movement(n,true));
 const tables=g.DQ3PachisiEvents;
 const unit=()=>Math.max(0,Math.min(.999999999,(api.rng||Math.random)()));
 const findItem=(check=true)=>{
  const [name,den]=tables.loot(course,roll(tables.lootLength(course)));
  if(!check||!roll(den))return item(name);
  return note(['なにも　みつからなかった。']);
 };
 function inspect(){
  const pick=tables.foot(course,unit());
  if(pick===0)return pit(true);
  if(pick===1)return fight('search');
  if(pick===2||pick===3){const [lo,hi]=tables.gold(course,pick-2);return gainMoney(lo+roll(hi-lo+1));}
  if(pick===4)return findItem();
  return note(['なにも　みつからなかった。']);
 }
 function restart(){route=[start];at=start;portalLock=null;return note(['ふりだしに　もどった。']);}
 function mysteryEffect(){
  const [kind,a,b,c]=tables.mystery(course,unit());
  switch(kind){
   case 'stat': return stat(a,b===c?b:b-roll(b-c+1));
   case 'restart':return restart();
   case 'battle':return fight(a);
   case 'halve':return gainMoney(-Math.ceil(api.gold()/2));
   case 'boost':return gainMoney(Math.floor(api.gold()/2));
   case 'safe':safe=true;return note(['まものの　けはいが　きえた。']);
   case 'end':return pit(true);
   case 'statdie':return startStatDice();
   case 'item':return findItem(false);
   case 'swap':return note([api.switchActor()?'コマが　いれかわった！':'なにも　おこらなかった。']);
   case 'choose':control=true;return note(['つぎの　でめを　えらべる！']);
   case 'shift':return shift(a);
   case 'roll':turns+=a;return note(['サイコロが　'+w(a)+'かい','ふえた！']);
   case 'inn':{
    const to=g.DQ3PachisiInnTargets?.[course]?.[Math.floor(at/512)];
    if(to===undefined||tag(to)!=='inn')return ready();
    at=to;route=[to];portalLock=null;back=false;api.sound('warp');return note(['やどやに　とばされた！'],()=>settle('inn'));
   }
   case 'exp':return note(api.experience?.(a)??[w(a)+'の　けいけんち！']);
   case 'personality':{
    const book=api.growthBook?.(unit);
    return book?item(book.name,book.key):note(['なにも　おこらなかった。']);
   }
   default:ready();
  }
 }
 function settle(k){
  if(++depth>10){ready();return;}
  if(def&&(Array.isArray(k)||extLook[k])){
   const [kind,n]=Array.isArray(k)?k:[k];
   if(kind==='money')return gainMoney(n);
   if(kind==='roll'){turns=Math.max(0,turns+n);return note(['サイコロが　'+w(Math.abs(n))+'かい',n>0?'ふえた！':'へった！']);}
   if(kind==='shift'){if(at!==goal&&n<0&&!topology[at]?.[1].length&&route.length<=1)return ready();return shift(n);}
   if(kind==='stairs'||kind==='portal'){
    const dest=warp(at);
    if(dest!==false){shiftTo(dest);return note([kind==='stairs'?'かいだんを　とおった。':'たびのとびらを　くぐった。']);}
    return ready();
   }
   if(kind==='shop'){activeStock=def.shops[n==='②'?1:0]||stock;mode='shopask';index=0;return;}
   if(kind==='inn'){mode='innask';index=0;return;}
   if(kind==='sign')return note(['かんばんを　よんだ。',n==='↑'?'うえの　みちが　つづく。':n==='→'?'みぎの　みちが　つづく。':'とびらを　さがしてね。']);
   if(kind==='key'){const r=api.keyPrizes?.();if(r==='room')return stop(['カギのとびらが　ひらいた！','おくの　へやへ　すすもう。'],'key');return note(r==='claimed'?['なにも　はいっていない。']:r==='full'?['もちものが　いっぱいだ。']:['かくしべやの　たからを','てにいれた！']);}
   if(kind==='mp0'){api.vitals('mp0');return note(['ＭＰが　なくなった。']);}
   if(kind==='item')return item(n,itemKey(at));
   if(kind==='mimic'){if(api.claimed(itemKey(at)))return note(['なにも　はいっていない。']);return fight('mimic');}
  }
  if(k==='reverse')return restart();

  if(k==='G'&&!back){const reward=api.goal();if(reward==='room')return stop(['ゴール！','おくの　へやへ　すすもう。'],'goal');stop(reward==='claimed'?['ゴール！','けいひんは　うけとりずみ。']:reward==='full'?(def?['ゴール！','けいひんは　うけつけで。']:['ゴール！　５００Ｇ。','けんは　もちものに　あきを！']):['ゴール！','けいひんを　てにいれた！']);return;}
  if(k==='O')return pit();
  if(k==='!')return startStatDice();
  if(k==='?')return mysteryEffect();
  if(k==='m'||k==='H'||k==='r'){api.vitals(k);return note([k==='m'?'ＭＰが　はんぶんに　なった。':k==='H'?'ダメージを　うけた！':'ＨＰとＭＰが　かいふくした！']);}
  if(k==='v')return fight('battle');
  if(k==='a'||k==='b'||k==='F')return shift(k==='a'?-2:k==='b'?-3:3);
  if(k==='p'||k==='P'||k==='q'||k==='D'){
   const n=k==='p'?1:k==='P'?2:k==='D'?-2:3;turns=Math.max(0,turns+n);
   return note(['サイコロが　'+w(Math.abs(n))+'かい',n>0?'ふえた！':'へった！']);
  }
  if(k==='d'||k==='i'||k==='u')return gainMoney(k==='d'?-50:k==='i'?50:100);
  if(k==='S'){activeStock=stock;mode='shopask';index=0;return;}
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
   const [ax,ay]=coord(at);
   const dir=v=>{const [x,y]=coord(v);return x>ax?'right':x<ax?'left':y<ay?'up':'down';};
   if(opposite.includes(k)){const pick=options.findIndex(p=>dir(p)===k);if(pick>=0)selected=pick;}
   if(k==='a'){at=options[selected];if(back&&at===route.at(-2))route.pop();else route.push(at);steps--;age=0;mode='move';api.sound('confirm');}return;
  }
  if(mode==='map'){
   const [x,y]=coord(cursor),floor=def?.floors[mapFloor]??{w:7,h:21};
   const [dx,dy]=({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]})[k]??[0,0];
   if(x+dx>=0&&x+dx<floor.w&&y+dy>=0&&y+dy<floor.h)cursor+=dx+dy*floor.w;
   if(k==='a'&&def?.floors.length>1){mapFloor=(mapFloor+1)%def.floors.length;cursor=mapFloor*512;}
   else if(k==='b'||k==='a')mode='command';return;
  }
  if(mode==='info'){if(k==='a'||k==='b')mode='command';return;}
  if(mode==='statdie'){if(k==='a')rollStatDice();return;}
  if(mode==='chooseDie'){
   if(k==='left'||k==='up')selected=(selected+5)%6;
   if(k==='right'||k==='down')selected=(selected+1)%6;
   if(k==='b')mode='command';if(k==='a')rollDie(selected+1);return;
  }
  if(mode==='shop'){
   if(k==='up')shopRow=Math.max(0,shopRow-1);if(k==='down')shopRow=Math.min(activeStock.length-1,shopRow+1);
   if(k==='b')return ready();
   if(k==='a'){const [name,price]=activeStock[shopRow],r=api.buy(name,price);note(r?[name+'を　かった！']:['おかねか　あきが　たりない。'],()=>{mode='shop';});}return;
  }
  if(['search','leave','shopask','innask'].includes(mode)){
   if(k==='up'||k==='down'||k==='left'||k==='right')index^=1;
   if(k==='b'){if(mode==='leave')mode='command';else ready();}
   if(k==='a'){
    if(mode==='leave'){if(index===0)stop(['すごろくを　やめた。']);else mode='command';}
    else if(mode==='search'){if(index===0)inspect();else ready();}
    else if(mode==='innask'){
     if(index===0&&api.gold()>=def.inn){api.money(-def.inn);api.vitals('r');api.sound('inn');note(['ＨＰとＭＰが　かいふくした！']);}
     else if(index===0)note(['おかねが　たりない。']);
     else ready();
    }
    else if(index===0){mode='shop';shopRow=0;}else ready();
   }
   return;
  }
  if(k==='up'||k==='down'){index=(index+(k==='down'?1:3))%4;api.sound('cursor');return;}
  if(k==='b'){mode='leave';index=0;return;}
  if(k!=='a')return;
  if(index===0){if(control){mode='chooseDie';selected=0;}else rollDie(1+roll(6));}
  else if(index===1){mode='map';cursor=at;mapFloor=Math.floor(at/512);}else if(index===2)mode='info';
  else{mode='leave';index=0;}
 }
 // A normal FC map cell and walking sprite are both 16×16 pixels.
 // Keep that size in play; only the separate overview shrinks the board.
 function boardViewport(){
  const broad=mode==='map',floor=broad?mapFloor:Math.floor(at/512),span=def?.floors[floor]??{w:7,h:21};
  const area=broad?{x:14,y:13,w:228,h:165}:{x:16,y:16,w:80,h:192};
  const pitch=broad?Math.max(1,Math.min(15,Math.floor(area.w/span.w),Math.floor(area.h/span.h))):16;
  const columns=broad?span.w:Math.min(span.w,Math.floor(area.w/pitch));
  const rows=broad?span.h:Math.min(span.h,Math.floor(area.h/pitch));
  const [ax,ay]=coord(at);
  const originX=broad?0:Math.max(0,Math.min(span.w-columns,ax-Math.floor(columns/2)));
  const originY=broad?0:Math.max(0,Math.min(span.h-rows,ay-Math.floor(rows/2)));
  const width=columns*pitch,height=rows*pitch;
  const left=area.x+Math.floor((area.w-width)/2),top=area.y+Math.floor((area.h-height)/2);
  return {broad,floor,pitch,columns,rows,originX,originY,left,top,width,height};
 }
 function draw(ctx,h){
  ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);
  const view=boardViewport(),{broad,floor,pitch,columns,rows,originX,originY,left,top,width,height}=view;
  h.windowBox(8,8,broad?240:96,broad?176:224);
  const tileSize=broad?Math.max(1,pitch-1):16;
  const xy=id=>{const [x,y]=coord(id);return [left+(x-originX)*pitch,top+(y-originY)*pitch];};
  const visible=id=>{
   if(Math.floor(id/512)!==floor)return false;
   const [x,y]=coord(id);return x>=originX&&x<originX+columns&&y>=originY&&y<originY+rows;
  };
  // Limit edge drawing explicitly so the narrow play window cannot spill
  // into the command panel. A floor-changing route isn't a line on this map.
  const edgeRect=(x,y,w,h)=>{
   const a=Math.max(left,x),b=Math.max(top,y),r=Math.min(left+width,x+w),d=Math.min(top+height,y+h);
   if(a<r&&b<d)ctx.fillRect(a,b,r-a,d-b);
  };
  for(const [id,to] of next){
   if(Math.floor(id/512)!==floor)continue;const [x,y]=xy(id);
   for(const dest of to){if(Math.floor(dest/512)!==floor)continue;const [nx,ny]=xy(dest);ctx.fillStyle='#787878';edgeRect(Math.min(x,nx)+(pitch>>1)-1,Math.min(y,ny)+(pitch>>1)-1,Math.abs(x-nx)+2,Math.abs(y-ny)+2);}
  }
  for(const [id,key] of tiles){
   if(!visible(id))continue;const [x,y]=xy(id),[color,symbol]=appearance(id);
   ctx.fillStyle=color;ctx.fillRect(x,y,tileSize,tileSize);
   if(!broad){ctx.fillStyle='#000';ctx.fillRect(x+15,y,1,16);ctx.fillRect(x,y+15,16,1);}
   if(symbol&&pitch>=7&&ink[symbol]){
    const scale=broad?1:2;
    const offset=Math.floor((tileSize-5*scale)/2);
    ctx.fillStyle='#fcfcfc';ink[symbol].forEach((row,j)=>Array.from(row).forEach((ch,i)=>{if(ch==='1')ctx.fillRect(x+offset+i*scale,y+offset+j*scale,scale,scale);}));
   }else if(symbol&&pitch>=10)h.text(symbol,x+Math.floor((tileSize-8)/2),y+Math.floor((tileSize-8)/2));
   else if(symbol&&tileSize>=2){ctx.fillStyle='#fcfcfc';ctx.fillRect(x+Math.floor((tileSize-2)/2),y+Math.floor((tileSize-2)/2),2,2);}
  }
  const mark=(id,color)=>{
   if(!visible(id))return;
   const [x,y]=xy(id);ctx.fillStyle=color;
   ctx.fillRect(x,y,tileSize,1);ctx.fillRect(x,y+tileSize-1,tileSize,1);ctx.fillRect(x,y,1,tileSize);ctx.fillRect(x+tileSize-1,y,1,tileSize);
  };
  if(!broad&&def)h.text(w(floor+1)+'かい',66,219);
  if(mode==='map')mark(cursor,'#f8b800');
  if(mode==='fork')mark(options[selected],'#f8b800');
  if(visible(at)){
   mark(at,'#fcfcfc');const [ax,ay]=xy(at);
   if(broad){
    ctx.fillStyle='#fcfcfc';ctx.fillRect(ax+Math.floor((tileSize-2)/2),ay+Math.floor((tileSize-2)/2),Math.min(2,tileSize),Math.min(2,tileSize));
   }else{
    const actor=api.actor(),party=g.DQ3PartyField,key=party?.spriteFor(actor)??'hero';
    const phase=mode==='move'?(Math.floor(age/4)&1):1;
    if(api.pawn)api.pawn(ctx,ax,ay,16);
    else if(!party?.draw?.(ctx,{sprite:key,dir:'down',phase},ax,ay)&&!g.DQ3GFX?.drawSprite?.(ctx,key==='hero'?'heroTravel':key,'down',phase,ax,ay)){
     ctx.fillStyle='#001088';ctx.fillRect(ax+4,ay+3,8,11);ctx.fillStyle='#ffd1c7';ctx.fillRect(ax+5,ay+4,6,4);
    }
   }
  }
  if(broad){
   const a=appearance(cursor);
   h.windowBox(8,192,240,40);
   h.text(w(floor+1)+'かい　'+(a?.[2]??''),18,200);
   h.text((def?.floors.length>1?'Ａ　かいきりかえ　':'')+((goods[tiles.get(cursor)]||tag(cursor)==='item')&&api.claimed(itemKey(cursor))?'かいしゅうずみ　':'')+'Ｂ　もどる',18,217);
   return;
  }
  h.windowBox(112,8,136,72,def?'すごろく '+w(course):'すごろく');
  h.text(api.actor()?.name??'',128,24);h.text('のこり　'+w(turns)+'かい',128,40);
  h.text(w(api.gold())+'ゴールド',128,56);
  h.windowBox(112,88,136,136);
  const text=lines=>lines.forEach((line,i)=>h.text(line,128,104+i*16));
  if(mode==='statdie'||(mode==='note'&&statDice.length===3)){
   h.text('のうりょくの サイコロ',120,102);
   for(let j=0;j<3;j++){
    const x=128+j*38;
    drawStatDiceFace(ctx,statDice[j],x,122);
    h.text(w(j+1),x+3,140);
   }
   if(mode==='note'){
    message.forEach((line,i)=>h.text(line,120,164+i*16));
    h.text('▼',208,199);
   }else{
    if(statDice.length>0)h.text(diceNames[statDice[0]-1]+(statDice.length>1?'  '+w(statDice[1]):''),120,160);
    h.text(['どの のうりょく？','なんポイント？','あがるか さがるか？'][statDice.length],120,177);
    h.text('Ａ　サイコロ',120,197);
   }
  }
  else if(mode==='command'){text(commands);h.cursor(120,104+index*16);if(die)h.text('でめ　'+w(die),128,184);}
  else if(mode==='map'){const key=tiles.get(cursor);text(['マップ',key?appearance(cursor)[2]:'',key&&(goods[key]||tag(cursor)==='item')&&api.claimed(itemKey(cursor))?'かいしゅうずみ':(def?.floors.length>1?'Ａ　かいをきりかえ':''),'Ｂ　もどる']);}
  else if(mode==='info'){const a=api.actor();text(['ＬＶ '+w(a.level),'ＨＰ '+w(a.hp)+'／'+w(a.maxHp),'ＭＰ '+w(a.mp)+'／'+w(a.maxMp),'Ａ／Ｂ　もどる']);}
  else if(mode==='fork')text(['どちらへすすむ？','じゅうじキーで','えらんで Ａ']);
  else if(mode==='note'){const wrapped=message.flatMap(line=>{const chars=Array.from(line);return Array.from({length:Math.ceil(chars.length/14)},(_,i)=>chars.slice(i*14,i*14+14).join(''));});text(wrapped);h.text('▼',208,192);}
  else if(mode==='chooseDie')text(['でめをえらぶ','＜　'+w(selected+1)+'　＞','Ａ　けってい']);
  else if(mode==='shop'){activeStock.forEach(([name,n],i)=>{h.text(name,128,104+i*32);h.text(w(n)+'ゴールド',144,120+i*32);});h.cursor(120,104+shopRow*32);}
  else if(['search','leave','shopask','innask'].includes(mode)){text([mode==='leave'?'やめますか？':mode==='search'?'あしもとを':mode==='innask'?'やすみますか？':'かいものする？',mode==='search'?'しらべますか？':mode==='innask'?w(def.inn)+'ゴールド':'','はい','いいえ']);h.cursor(120,136+index*16);}
  else if(mode==='move')text(['でめ　'+w(die),'あと　'+w(steps)+'マス']);
 }
 function tick(){if(mode==='move'&&++age>=7){age=0;hop();}}
 return {input,tick,draw,view:()=>({mode,at,turns,index,steps,selected,die,message,floor:Math.floor(at/512),options:[...options],statDice:[...statDice],boardViewport:boardViewport()}),open:ready};
}
const baseTiles=tiles,baseEdges=next,baseStart=start,baseGoal=goal;
g.DQ3Pachisi=Object.freeze({create,ticket,ticketCaches,ticketFind,ticketOdds,ticketDrop,claims,tiles:Object.freeze([...tiles]),edges:Object.freeze([...next]),start,goal,course:n=>courseDefinitions[n]});
})(globalThis);
