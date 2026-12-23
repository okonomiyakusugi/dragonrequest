/* Extra postgame route: FC DQ4 Death Mountain terrain silhouette (Realm of Darkness
 * NES Necrosaro's Mountain), independently re-tiled with FC DQ3 cave chips.
 * The 16-pixel reference grid was reduced to horizontal walking intervals;
 * no DQ4 reference image is loaded at runtime. */
(()=>{
'use strict';
const id='zomaAbyss',name='しんゾーマ',fightId='zoma-abyss',gate={room:'r204',x:11,y:2},start={x:14,y:44},exit={x:14,y:45},actor={x:20,y:3};
const ranges=[[16,25],[15,26],[15,26],[15,26],[15,26],[15,26],[15,25],[16,25],[18,24],[16,23],[13,19],[11,18],[10,17],[10,17],[11,18],[12,21],[15,24],[18,26],[20,28],[22,29],[22,29],[20,28],[18,27],[15,25],[12,23],[10,20],[9,17],[8,15],[8,16],[9,18],[10,23],[12,26],[16,28],[21,28],[21,27],[19,26],[17,25],[15,23],[13,21],[12,20],[11,19],[10,19],[10,18]];
const can=(x,y)=>y===exit.y&&x===exit.x||y>=2&&y<=44&&x>=ranges[y-2][0]&&x<=ranges[y-2][1];
const restore=q=>({abyssZomaBest:Number.isInteger(q?.abyssZomaBest)&&q.abyssZomaBest>0?Math.min(65535,q.abyssZomaBest):0,abyssHomecoming:q?.abyssHomecoming===true&&q?.abyssZomaBest>0,abyssSplitHero:q?.abyssSplitHero===true&&q?.abyssZomaBest>0});
const unlocked=q=>Number.isInteger(q?.shinryuWins)&&q.shinryuWins>0;
const atGate=(s)=>s.room===gate.room&&s.x===gate.x&&s.y===gate.y;
const isRoom=room=>room===id;
const destination=(room,pos,dir)=>({room,pos,dir,layer:'lower',stair:true,frames:90});
const transition=s=>{
 if(atGate(s)&&s.rotoTitle&&!s.checkpoint&&unlocked(s.quest))return destination(id,[start.x,start.y],'up');
 if(isRoom(s.room)&&s.x===exit.x&&s.y===exit.y)return destination(gate.room,[gate.x,gate.y+1],'down');
 return null;
};
const escape=()=>({id:'abyss-return',name:'ゾーマのま',room:gate.room,pos:[gate.x,gate.y+1],dir:'down',layer:'lower'});
function tile(x,y){
 if(x===exit.x&&y===exit.y)return 0x0f;
 if(can(x,y))return 0x11;
 // Reference cliff drops extend below each ledge. Every decorative cliff and
 // deep-red floor is impassable, even if the base FC tile ordinarily allows it.
 for(let k=1;k<=4;k++)if(can(x,y-k))return k===1?0x04:0x08;
 return y>=18?0x0a:0x17;
}
function install(data){
 const base=data.rooms.r46,W=39,H=47;
 const props=Array(32).fill(128);props[0x11]=0;props[0x0f]=1;
 data.rooms[id]={id,name:'やみのさんちょう',type:19,w:W,h:H,outside:0x17,outer:false,pad:0,image:base.image,properties:props,
 tileIDs:Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>tile(x,y).toString(16).padStart(2,'0')).join(''))};
 data.actors[id]=[{id:'abyss-zoma-actor',sprite:'zoma-abyss-field',...actor,dir:'down',turn:false}];
}
function drawHole(c,px,py){
 c.fillStyle='#383838';c.fillRect(px+1,py+3,14,10);c.fillRect(px+4,py+1,8,14);
 c.fillStyle='#000';c.fillRect(px+3,py+4,10,8);c.fillRect(px+5,py+2,6,12);
 c.fillStyle='#797979';c.fillRect(px+4,py+2,8,1);
}
const darkPalette=Object.freeze(["#000000","#525252","#bcbcbc","#000000","#7c7c7c","#3d00b1","#690074","#9f00d7","#000000"]),lightPalette=Object.freeze(["#000000","#690074","#ffffff","#e7d5c4","#525252","#3d00b1","#f7b400","#c55bff","#00286d"]);
const cyclePalettes=Object.freeze([["#000000","#525252","#bcbcbc","#000000","#525252","#525252","#5f0000","#bc1900","#000000"],["#000000","#525252","#bcbcbc","#000000","#7c7c7c","#3d00b1","#690074","#9f00d7","#000000"],["#000000","#000000","#bcbcbc","#525252","#7c7c7c","#00286d","#525252","#0072a4","#000000"],["#000000","#525252","#e7d5c4","#7c7c7c","#525252","#000000","#525252","#bc1900","#000000"],["#000000","#5f0000","#ffffff","#bc1900","#525252","#3d00b1","#d70a68","#ff6d47","#690074"],["#000000","#00286d","#b0ffff","#0040ff","#525252","#3d00b1","#9f00d7","#18e2e5","#0000b4"],["#000000","#690074","#e7d5c4","#3d00b1","#525252","#084a08","#00ab00","#18e2e5","#00882c"],["#000000","#5f0000","#ffda9a","#d70a68","#525252","#bc1900","#690074","#ff6d47","#3d00b1"]].map(Object.freeze));
const finalPalette=Object.freeze(["#000000","#401800","#e7d5c4","#525252","#5b6a00","#084a08","#5f0000","#00882c","#401800"]);
const palette=(light=false,cycle,secondGuard=false,final=false)=>Number.isInteger(cycle)&&cycle>=0&&cycle<cyclePalettes.length?cyclePalettes[cycle]:final?finalPalette:secondGuard?darkPalette:light?lightPalette:darkPalette;
let pixels=null;
function draw(c,x,y,w,light=false,cycle,secondGuard=false,final=false){
 const src=globalThis.DQ3EndgameArt.zoma,scale=w/src.w,h=Math.floor(src.h*scale),pal=palette(light,cycle,secondGuard,final);
 if(!pixels)pixels=atob(src.packed);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=Math.min(src.w-1,Math.floor(i/scale))+src.w*Math.min(src.h-1,Math.floor(j/scale));
  const n=(pixels.charCodeAt(k>>1)>>(k&1?0:4))&15;
  if(n){c.fillStyle=pal[n];c.fillRect(x+i,y+j,1,1);}
 }
}
function portrait(light=false){
 const src=globalThis.DQ3EndgameArt?.zoma;if(!src)return null;
 const raw=atob(src.packed);return {w:src.w,pal:palette(light).slice(),rows:Array.from({length:src.h},(_,y)=>Array.from({length:src.w},(_,x)=>{const k=y*src.w+x;return ((raw.charCodeAt(k>>1)>>(k&1?0:4))&15).toString(16);}).join(''))};
}
const hp=20000;
function spawn(key){
 if(key!==fightId)return null;
 const w=96,h=Math.floor(globalThis.DQ3EndgameArt.zoma.h*w/globalThis.DQ3EndgameArt.zoma.w),x=(256-w)>>1,y=142-h;
 return {id:fightId,groups:[{id:fightId,name,attack:500,defense:380,agility:255,experience:65000,gold:0,members:[{
  id:fightId+':0',abyssGuard:true,abyssLight:false,spells:['mahyado','ionazun','merazoma','zaraki'],hp,maxHp:hp,mp:999,maxMp:999,regeneration:3,resistances:{death:3,sacrifice:3,banish:3,sleep:3,seal:3,defenseDown:2,blind:3,confuse:3,mpDrain:3,agilityDown:2,paralysis:3,fire:2,ice:2,blast:1,wind:1,lightning:1}}]}],
  positions:{[fightId+':0']:[x,y]},enemyArt:{art:{[fightId]:{w,h,baseY:y}},drawEnemy:(c,k,x,y,unit,cycle)=>k===fightId&&draw(c,x,y,w,unit?.abyssLight===true,cycle,unit?.abyssSecondGuard===true,unit?.abyssFinal===true)},canEscape:false};
}
const breath={type:'breath',name:'かがやくいき',power:[160,200]};
const lava={type:'breath',name:'しゃくねつのほのお',power:[150,190]};
const phase1=[null,breath,{type:'spell',id:'mahyado'},{type:'dispel'},{type:'spell',id:'ionazun'},null];
const phase2=[breath,lava,{type:'dispel'},{type:'critical'},{type:'spell',id:'merazoma'},{type:'spell',id:'zaraki'}];
// The final form has shed the holy robes: a physical undead attack table.
const phase3=[{type:'poison-attack'},{type:'status-breath',status:'poison'},{type:'status-breath',status:'paralyzed'},{type:'critical'},{type:'critical'},{type:'sweep'},{type:'spell',id:'zaraki'},{type:'dispel'}];
const rules={
 criticalDamage:(actor,r)=>globalThis.DQ3_NATIVE_RULES?.criticalDamage(actor.attack,Math.floor(r*256))??actor.attack,
 enemyActionCount:()=>2,
 enemyAction:({actor,rng})=>{const row=actor.abyssFinal===true?phase3:actor.hp<=hp/2?phase2:phase1;return row[Math.floor(rng()*row.length)];}
};
const finish=(q,outcome,turn)=>{
 if(outcome!=='victory'||!Number.isInteger(turn)||turn<1)return false;
 const prior=restore(q).abyssZomaBest;
 if(!prior||turn<prior){q.abyssZomaBest=Math.min(65535,turn);return true;}
 return false;
};
globalThis.DQ3ZomaAbyss=Object.freeze({id,name,bookNames:[name],portrait,palette,fightId,gate,start,exit,actor,can,isRoom,unlocked,atGate,transition,escape,install,drawHole,restore,spawn,rules,finish,
 fieldSprite:(c,x,y)=>draw(c,x-7,y-11,30),supportsSpells:true,supportsItems:true,create:q=>globalThis.DQ3_NORMAL_BATTLE.create({...q,allowSpectacle:false})});
})();
