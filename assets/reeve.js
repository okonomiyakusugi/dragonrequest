/* FC Rev0A レーベ. Private original observed entry, exits, actor lines and push; no emulator dependency. */
(function(g){
'use strict';
const village='r9', rockStart=Object.freeze([23,23]), DIRECTIONS=Object.freeze({up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]});
const words=Object.freeze({"780":[["＊「ヒヒーン！"]],"1046":[["＊「まちのそとを　あるくとき","あやしげな　ばしょには","なにか　あるかも　しれぬ。"],["＊「とおくから　みるだけでなく","そのばしょまで　いくことだな。"]],"1047":[["＊「ひがしに　たびをし","やまをこえると　ちいさな","いずみが　あるという。"]],"1048":[["＊「レーべのむらに　ようこそ。"]],"1422":[["＊「とうぞくのカギは","てにいれましたか？"]],"1435":[["＊「それは　よかったですね。"]],"1448":[["＊「このむらの　みなみの　もりにも","ナジミのとうに　つうじる","どうくつが　あるとか……。"]],"1477":[["＊「よいしょ　よいしょ。","だめだ…。おもくて　おしても","びくとも　しないや。"]],"1478":[["＊「やや　すごい！","そのちからが　いつか　きっと","やくにたちましょう！"]],"1480":[["＊「いっぱい　まものたちを","やっつけてね！　あいつらが","ボクのパパとママを……。ぐすん。"]],"1483":[["＊「わ！　おきゃくさん！","こんなところに　はいってきちゃ","こまりますよ。"]]});
const at=(p,x,y)=>p?.[0]===x&&p?.[1]===y;
function rock(q){
 const p=q?.reeveRockPos;
 return Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=-2&&n<=27)?p.slice():rockStart.slice();
}
function restore(q){return {reeveRockPos:rock(q)};}
function boundary(room,x,y,dir){
 if(room!==village)return false;
 const inAxis=n=>Number.isInteger(n)&&n>=0&&n<26;
 return x===-1&&inAxis(y)&&(!dir||dir==='left') || x===26&&inAxis(y)&&(!dir||dir==='right') ||
   y===-1&&inAxis(x)&&(!dir||dir==='up') || y===26&&inAxis(x)&&(!dir||dir==='down');
}
function transition({room,x,y,dir}) {
 if(!boundary(room,x,y,dir))return null;
 return {room:'surface',pos:[159,192],dir:'down',flags:{reeveRockPos:rockStart.slice(),doorOpen:false}};
}
function message(room,slot,q){
 if(room==='r109'&&slot===0)return 1480;
 if(room!==village)return null;
 if(slot===10)return (q?.f60b7&128)?1478:1477;
 return ({0:1422,4:780,5:556,6:1048,7:1046,8:1047,9:542})[slot]??null;
}
function dialog(id){return words[id]||null;}
function action(q,e){
 if(e.room!==village)return null;
 const d=DIRECTIONS[e.dir], items=Array.isArray(e.items)?e.items.slice():[];
 const out=(other={})=>({flags:{...q},items,...other});
 if(e.kind==='answer'&&e.question==='reeveKey'){
  const id=e.yes?1435:1448;return out({displayId:'reeveKey:'+id,displayLines:dialog(id)});
 }
 if(e.kind==='talk'&&d&&e.x+d[0]===11&&e.y+d[1]===2)return out({displayId:'reeveKey',displayLines:dialog(1422),answer:'reeveKey'});
 if(e.kind!=='push'||!d)return null;
 const [x,y]=rock(q),player=[e.x+d[0],e.y+d[1]];
 if(!at(player,x,y))return null;
 const nx=x+d[0],ny=y+d[1];
 // The native room also permits the rock to be one cell ahead of a hero
 // currently crossing the edge. The next scene resets only the rock position.
 if(!e.canPushTo?.(nx,ny)&&!boundary(village,...player,e.dir))return out({blocked:true});
 const to=[nx,ny];
 return out({flags:{...q,f60b7:(q?.f60b7??0)|128,reeveRockPos:to},motion:{actor:'reeve-rock',from:[x,y],to,player}});
}
const api=Object.freeze({village,rockStart,rock,restore,boundary,transition,message,dialog,action});
g.DQ3Reeve=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
