/* Sue well expansion. A quiet, abandoned deep observation facility inspired
 * by underground research sites, not a representation of any real design.
 * All visual geometry uses existing FC tiles (r239 and r10 water). No
 * battles, treasure, environmental damage or progress flags are added. */
(()=>{'use strict';
const shaft='sueWellShaft',hall='sueWellHall',entrance=[15,15],returnAt=[15,16];
const shaftUp=[10,2],shaftStart=[10,3],shaftDown=[10,36],hallUp=[22,2],hallStart=[22,3];
const T={wall:0,joint:1,screen:10,mark:11,railA:12,railB:13,up:14,down:15,floor:16,walk:19,stone:4,water:8,void:30};
const rooms=[shaft,hall],isRoom=r=>rooms.includes(r);
const grid=(w,h)=>Array.from({length:h},()=>Array(w).fill(T.void));
const box=(g,x0,y0,x1,y1,t)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=t;};
const shell=(g,x0,y0,x1,y1)=>{box(g,x0,y0,x1,y1,T.wall);box(g,x0+1,y0+1,x1-1,y1-1,T.floor);};
const encode=g=>g.map(row=>row.map(x=>x.toString(16).padStart(2,'0')).join(''));
const properties=Array.from({length:32},(_,i)=>[T.floor,T.walk,T.up,T.down].includes(i)?0:128);
const make=(id,name,g,image)=>({id,name,type:19,w:g[0].length,h:g.length,outer:false,pad:0,outside:T.void,properties:properties.slice(),image,tileIDs:encode(g)});
const objects=Object.freeze([
 {room:shaft,at:[7,5],pages:[['ふるく　さびついた　きかい。','いまは　うごかないようだ。']]},
 {room:shaft,at:[13,20],pages:[['くらい　たてあなが','ずっと　したまで　つづいている。']]},
 {room:hall,at:[22,10],pages:[['おおきな　うつわのような','ふしぎな　ものが　ある。'],['どこにも　ひかりはなく','おとひとつ　きこえない。']]},
 {room:hall,at:[40,12],pages:[['ちいさな　しるしが','いくつも　ならんでいる。'],['この　きかいは　もう','つかわれていないようだ。']]},
 {room:hall,at:[5,13],pages:[['いしに　きざまれた　しるし。','なんの　いみか　わからない。']]},
 {room:hall,at:[22,29],pages:[['ふるい　いしが　はめこまれ','おくへ　みちが　のびている。'],['ながいあいだ　だれも','ここを　とおらなかったようだ。']]}
]);
const residents=Object.freeze([
 {room:shaft,id:'sue-well-keeper',at:[6,4],sprite:'r25actor10',pages:[
 ['＊「うえの　むらの　ものは','　　ここを　まもってきた。'],
 ['　　なかの　きかいには','　　てを　ふれぬようにな。']]},
 {room:hall,id:'sue-well-record',at:[7,19],sprite:'r25actor8',pages:[
 ['＊「ふるい　きろくには','　　みずを　とおして','　　めにみえぬものを……。'],
 ['　　そのさきが　けずれておる。','　　なにを　しらべたのかは','　　わしにも　わからぬ。']]},
 {room:hall,id:'sue-well-water',at:[35,19],sprite:'r25actor6',pages:[
 ['＊「むかしは　このみずを','　　しらべたのではないとか。'],
 ['　　いまは　ただ　いどの　みずが','　　ここにも　ながれておる。'],
 ['　　ごせんぞが　なにをしたのか','　　もう　だれもしらぬ。']]}
]);
function install(data){
 const native=data.rooms.r239;if(!native?.image)return;
 const atlas='./assets/sue-well-atlas.png';
 // Deep vertical shaft with two inspection walkways and connecting bridges.
 const a=grid(21,39);
 shell(a,5,1,15,7);
 shell(a,4,6,16,32);
 shell(a,5,31,15,37);
 // continuous shaft walls on both sides; void remains impassable
 box(a,8,8,12,29,T.void);box(a,7,8,7,29,T.wall);box(a,13,8,13,29,T.wall);
 for(const y of [15,24]){box(a,7,y,13,y+1,T.walk);}
 // Main footpaths and open thresholds between the three levels of the shaft.
 box(a,6,6,14,7,T.floor);box(a,6,31,14,32,T.floor);
 a[shaftUp[1]][shaftUp[0]]=T.up;a[shaftDown[1]][shaftDown[0]]=T.down;
 a[5][7]=T.screen;a[20][13]=T.joint;
 // The water below can be seen from the shaft's lower walkway.
 box(a,8,26,12,29,T.water);
 // Steel-looking repeated native bars frame the dark hoist opening.
 for(const y of [10,12,18,20,27,29]){a[y][7]=T.joint;a[y][13]=T.joint;}
 data.rooms[shaft]=make(shaft,'いどの　おく',a,atlas);
 // Broad central excavation, side corridors, an abandoned gallery and a
 // huge octagonal observation vessel with concentric, nonmoving wall chips.
 const b=grid(45,38);
 shell(b,5,6,39,33);shell(b,19,1,25,7);
 box(b,20,6,24,7,T.floor);b[hallUp[1]][hallUp[0]]=T.up;
 shell(b,1,10,10,22);shell(b,34,10,43,22);
 box(b,5,15,10,17,T.floor);box(b,34,15,39,17,T.floor);
 // Dormant equipment in the side galleries.
 for(let x=3;x<=7;x+=2){b[12][x]=T.screen;b[13][x]=T.joint;}
 for(let y=12;y<=19;y+=2){b[y][40]=T.screen;b[y][41]=T.joint;}
 // A wide, continuous walk-around bay surrounds the vessel. The 17x15
 // octagon is solid; no one can walk through the painted instruments.
 const oct=(x,y,rX,rY,cut)=>Math.abs(x-22)<=rX&&Math.abs(y-18)<=rY&&Math.abs(x-22)+Math.abs(y-18)<=rX+rY-cut;
 for(let y=10;y<=26;y++)for(let x=13;x<=31;x++){
  if(!oct(x,y,9,8,4))continue;
  let t=!oct(x,y,8,7,4)?(x+y)%2?T.stone:T.wall:
    !oct(x,y,6,5,3)?T.joint:
    !oct(x,y,4,3,2)?T.screen:T.mark;
  b[y][x]=t;
 }
 // Old open water channels flank the vessel. Bridges keep a connected
 // walking circuit, with a broad dry way to the south inspection point.
 box(b,11,9,11,30,T.water);box(b,33,9,33,30,T.water);
 box(b,11,30,33,31,T.water);
 for(const y of [15,16,17,27,28]){box(b,11,y,11,y,T.walk);box(b,33,y,33,y,T.walk);}
 box(b,19,30,25,31,T.walk);
 // Additional dead machinery on the south wall, outside the walking loop.
 shell(b,17,32,27,36);box(b,20,32,24,33,T.floor);
 for(let x=20;x<=24;x++){b[29][x]=T.screen;b[35][x]=T.joint;}
 data.rooms[hall]=make(hall,'ふるい　かんそくしつ',b,atlas);
 data.actors??={};
 for(const id of rooms)data.actors[id]=residents.filter(a=>a.room===id).map(a=>({id:a.id,sprite:a.sprite,x:a.at[0],y:a.at[1],dir:'down',phase:null,turn:true,wander:false,interval:128,zone:'chapter'}));
}
const at=(s,p)=>s.x===p[0]&&s.y===p[1];
function transition(s){
 if(s.room===shaft&&at(s,shaftUp))return {room:'r25',pos:returnAt.slice(),dir:'up',stair:true,frames:105};
 if(s.room===shaft&&at(s,shaftDown))return {room:hall,pos:hallStart.slice(),dir:'down',stair:true,frames:105};
 if(s.room===hall&&at(s,hallUp))return {room:shaft,pos:[shaftDown[0],shaftDown[1]-1],dir:'up',stair:true,frames:105};
 return null;
}
const D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function inspect(s){
 const d=D[s.dir];if(!d)return null;
 const x=s.x+d[0],y=s.y+d[1];
 if(s.room==='r25'&&x===entrance[0]&&y===entrance[1]){
  // The hidden FC staff at the well's southern foot is always handled
  // before this optional branch, including the native full-inventory flow.
  const q=s.quest||{},staffFound=Boolean((q.f60a7&16)||q.treasureClaims?.includes('r25:15,16'));
  if(at(s,returnAt)&&!staffFound)return null;
  return {kind:'entrance',pages:[['いどの　おくを　のぞいた。','くらい　そこへ　つながる','ふるい　はしごが　ある。'],['おりてみますか？']]};
 }
 if(!isRoom(s.room))return null;
 const found=objects.find(o=>o.room===s.room&&o.at[0]===x&&o.at[1]===y);
 return found?{kind:'artifact',pages:found.pages}:null;
}
const talk=(room,x,y)=>residents.find(a=>a.room===room&&a.at[0]===x&&a.at[1]===y)??null;
globalThis.DQ3SueWell=Object.freeze({shaft,hall,shaftStart,hallStart,isRoom,install,transition,inspect,talk});
})();
