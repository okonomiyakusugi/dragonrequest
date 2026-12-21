((root)=>{
 'use strict';
 const casino='endorCasino',romaria='r72';
 // JP FC IV Endor region 4, floor 1, native 31×19 decompressed room grid.
 const tiles=[
  '2a2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2a2b2b2b2a2b2b2b2a',
  '2a3838383838383838383838383838282828282828282a2727272a2727272a',
  '2a2727272727272727272727272727283939393939282a2727272a2727272a',
  '2a27272727272a2b2b2b2a27272727282828282828282b2b302b2b2727272a',
  '2a272727272a2b2121212b2a2727272828282828282828282828282727272a',
  '2a27272a2b2b21212121212b2b2a272727272727272727272727272727272a',
  '2a27272a332e21212121212e332a272727272727272727272727272a2b2b2a',
  '2a27272b2b2a21212121212a2b2b272727272727272727272727272b27312a',
  '2a272727272b2a2121212a2b2727272727272727272727272727273027312a',
  '2a27272727272b2a2b2a2b272727272828282828282828282727272a27312a',
  '2a2727272727272a272a272727272728282b2b2b2b2b28282727272b2b2b2a',
  '2a2727272727272b302b27272727272828302727273028282727272727272a',
  '2a27272727272727272727272727272828303030303028282727272727272a',
  '2a2727272727272727272727272727282836363636362828272b2a2727272a',
  '2a272727272727272727272727272728282828282828282827322a2727272a',
  '2b2b2b2b2b2b2b2b2b2b2b2b2b2a27272727272727272727272b2b2727272a',
  '070707070707070707070707072a272727272727272727272727272727272a',
  '070707070707070707070707072a272727272727272727272727272727272a',
  '070707070707070707070707072b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b',
 ];
 const door=[25,14], stair=[6,16];
 const rooms=Object.freeze({[casino]:{name:'エンドールの　カジノ',w:31,h:19,pad:0,spawn:[25,14],
  image:'./assets/dq3-endor-casino.png',tileIDs:tiles}});
 const equal=(pos,x,y)=>pos[0]===x&&pos[1]===y;
 const tile=(x,y)=>Number.isInteger(x)&&x>=0&&x<31&&Number.isInteger(y)&&y>=0&&y<19?parseInt(tiles[y].slice(x*2,x*2+2),16):-1;
 function passable(room,x,y){
  if(room!==casino)return false;
  return [0x21,0x27,0x28,0x2e,0x32,0x36].includes(tile(x,y));
 }
 function transition(s){
  if(s.room===romaria&&equal(stair,s.x,s.y))return {room:casino,pos:[25,14],dir:'left',stair:true,frames:72};
  if(s.room===casino&&equal(door,s.x,s.y))return {room:romaria,pos:[7,16],dir:'right',stair:true,frames:72};
  return null;
 }
 const slotAt=(room,x,y)=>room===casino&&x>=16&&x<=20&&y===2?{machine:x-16}:null;
 const pokerAt=(room,px,py,d,x,y)=>room===casino&&d==='up'&&px===19&&py===13&&x===19&&y===12;
 const counterAt=(room,px,py,d,x,y)=>{
  if(room!==casino)return null;
  if(d==='up'&&px===24&&(py===4||py===3))return 'buy';
  if(d==='right'&&py===8&&(px===26||px===27))return 'exchange';
  return null;
 };
 // Native Chapter 5 starting poses; only these five actors wander.
 // Stagger attempted steps at the observed 128/64-frame cadence. The
 // direction orders are local routes, not a copy of the original RNG.
 const roster=[
  [6,16,3,'up'],[7,4,12,'down'],[8,8,10,'down'],[9,12,3,'down'],
  [10,19,11,'down'],[11,18,13,'up'],[12,23,13,'down'],[13,15,7,'down'],
  [14,28,8,'left'],[15,24,2,'down'],[16,21,6,'down'],[17,19,3,'up']
 ];
 const patrol={
  7:{bounds:[1,7,6,14],interval:128,delay:-65,order:['left','up','left','down','right','right','up','down']},
  9:{bounds:[10,2,14,3],interval:128,delay:-49,order:['right','up','left','left','down','right','up','right']},
  13:{bounds:[14,3,18,8],interval:128,delay:-33,order:['up','left','up','right','right','down','left','down']},
  16:{bounds:[20,4,26,10],interval:128,delay:-17,order:['right','down','right','up','left','down','left','up']},
  17:{bounds:[19,3,24,4],interval:64,delay:-1,order:['down','right','right','right','right','right','left','left','left','left','left','up']}
 };
 const facingIndex=Object.freeze({up:0,right:1,down:2,left:3});
 const walkPose=(dir,phase)=>16*(2*(facingIndex[dir]??2)+(phase===1?1:0));
 const actors=room=>room===casino?roster.map(([id,x,y,dir])=>({
  id:'endor-actor-'+id,sprite:'endor-actor-'+id,endorSprite:id-6,x,y,dir,solid:true,
  ...(patrol[id]?{wander:true,...patrol[id]}:{}),zone:'chapter'
 })): [];
 const messages={"1152":[["＊「ここん　とうざいの　モンスターたちが","わざを　きそいあう　てにあせにぎる","かくとうじょうは　こちら！"],["どのモンスターが　かつか？","ズバりあてて　ガッポりもうけましょう！"]],"1286":[["＊「どうだ？　もうかってるか？"]],"1287":[["＊「よーし　それなら　つよきで　いくんだ。","かってるときは　つよき　だぜ！"]],"1288":[["＊「つきは　そのうち　やってくるさ。","ここは　たえて　がんばれよ！"]],"1597":[["＊「ようこそ　カジノへ。"],["ここでは　コインしか　つかえません。","つきあたりの　キャッシャーで","コインを　かってくださいね"]],"1598":[["＊「やったー！","ダブルアップで　８まいが　１６まい！","もう　やみつきだぜ！"]],"1599":[["＊「きょうは　どうも","ついてないわねえ"]],"1600":[["＊「コインが　たまったら","みぎの　こうかんじょで　しなものに","かえることができます。"]],"1601":[["＊「いくら　かったところで","コインは　おかねには　もどらない。"],["むりをせず","あまった　おかねで　たのしむのが","りこうな　やりかた　だろう"]],"1602":[["＊「おお！　きょうの　かせぎが","ぜんぶパーです。とほほ……。"]],"2323":[["マーニャ「はなしかけないで！","きが　ちるでしょ！"],["マーニャ「まけたぶんを　とりもどして","いもうとのミネアを","びっくりさせてやるんだから！"]]};
 const layoutPages=pages=>pages.flatMap(lines=>{
  const sliced=lines.flatMap(line=>Array.from(line).reduce((out,ch,i)=>{if(i%19===0)out.push('');out[out.length-1]+=ch;return out;},[]));
  return Array.from({length:Math.ceil(sliced.length/4)},(_,i)=>sliced.slice(i*4,i*4+4));
 });
 const linesFor={6:2323,7:1286,8:1152,9:1602,11:1598,12:1597,13:1600,16:1601,17:1599};
 function talkAt(room,x,y,d,tx,ty,live){
  if(room!==casino)return null;
  const here=(live||[]).find(n=>(n.cellX??n.x)===tx&&(n.cellY??n.y)===ty);
  const key=x===8&&y===12&&d==='up'?8:here?.endorSprite===undefined?null:here.endorSprite+6;
  const id=linesFor[key];if(!id)return null;
  return {id,pages:layoutPages(messages[id]),actor:here?.id,responses:key===7?{yes:layoutPages(messages[1287]),no:layoutPages(messages[1288])}:null};
 }
 // Existing FC stair tile compiled into pixels so it is present on the
 // very first room frame, even while the map atlas is loading.
 const stairRows=["0000000000000000","2222222222222111","2000000000011101","2000000001110101","2000000111010101","2000011101022212","2001110101022212","2011010222122212","2001010222122212","2002221222122212","2002221222120002","2012221222000202","2012221200020202","2012220002020202","2000000000000002","2222222222222222"];
 const stairPalette=['#000000','#525252','#e7d5c4'];
 function drawStair(c,x,y){
  for(const [dy,row] of stairRows.entries()){
   for(let start=0;start<16;){
    const color=row[start];let end=start+1;
    while(end<16&&row[end]===color)end++;
    c.fillStyle=stairPalette[color];c.fillRect(x+start,y+dy,end-start,1);start=end;
   }
  }
 }
 const stairAt=room=>room===romaria?stair:null;
 root.DQ3EndorCasino=Object.freeze({rooms,transition,passable,slotAt,pokerAt,counterAt,talkAt,actors,walkPose,stairAt,drawStair});
})(globalThis);
