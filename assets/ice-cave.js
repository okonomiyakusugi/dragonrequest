/* GBC d26 maps (Pidlio 01–07), remapped to recolored FC tiles. The original
   grade gates become two cumulative thresholds in the single-medal book. */
(()=>{
'use strict';
const p=(x,y,dir='up')=>({x,y,dir});
const r=(x,y,X,Y)=>[x,y,X,Y];
const late=['シルバーベア','ホワイトライオン','キースドラゴン','パンドラボックス','アイアンナイト','ダースドラゴン','メタルハンド','ダースギズモ','はがねのきょぞう','キラークラブ'];
const early=['ひとくいばこ','ミミック','やまたのおろち','ボストロール','バラモスブロス','バラモスゾンビ',136,137,138];
const bridge=['まほうつかい','さそりばち','ホイミスライム','くさったしたい','ゾンビマスター'];
const mid=['はぐれメタル','バラモスエビル','シルバーベア','ホワイトライオン','キースドラゴン','メタルハンド','ダースギズモ'];
const west=mid.map(v=>v==='バラモスエビル'?'アイアンナイト':v);
const deep=['パンドラボックス','アイアンナイト','ダースドラゴン','メタルハンド','はがねのきょぞう'];
const data=[
 ['ice01','こおりのどうくつ　ちか１かい',p(18,27),p(18,9),38,31,[
  r(13,12,23,24),r(17,20,19,27),r(17,6,19,15),r(15,10,21,14),
  r(3,5,8,7),r(6,7,11,10),r(9,10,14,13),r(22,11,28,13),r(27,8,31,11),r(30,5,35,9),
  r(3,14,15,15),r(21,15,34,16),r(3,19,14,20),r(22,19,33,20),r(7,23,15,25),
  r(6,23,8,27),r(22,23,28,25),r(27,23,29,27),r(22,24,24,29)],
  [[4,5,'ミミック'],[15,15,'ほしふるうでわ'],[33,19,'めがみのゆびわ'],[23,29,'ふしぎなきのみ']],early],
 ['ice02','こおりのどうくつ　ちか２かい',p(6,5,'right'),p(23,27),36,33,[
  r(4,5,33,7),r(4,5,6,13),r(6,11,11,13),r(9,9,11,24),r(9,8,16,10),r(14,10,17,12),
  r(11,21,16,23),r(16,23,23,25),r(3,19,5,28),r(3,26,12,28),r(5,18,9,20),
  r(12,27,15,30),r(15,28,18,30),r(17,25,19,29),r(21,5,23,25),
  r(18,15,23,16),r(23,12,29,13),r(18,18,23,19),r(23,21,28,22),
  r(23,24,24,27),r(22,26,26,29),r(24,29,33,30),r(30,13,32,30),r(28,12,32,14)],
  [[32,5,'いのちのゆびわ'],[10,11,'いのちのきのみ'],[15,11,'ごうけつのうでわ'],[18,18,'ちからのたね'],[27,22,'ふしぎなきのみ'],[5,27,'ちからのたね'],[25,28,'いのりのゆびわ']],mid],
 ['ice03West','こおりのどうくつ　ちか３かい',p(11,23),p(24,10,'right'),27,28,[
  r(9,22,12,24),r(5,21,9,24),r(4,10,6,23),r(5,8,12,11),r(9,12,11,16),
  r(9,10,22,11),r(21,10,24,11)],[],west],
 ['iceBridge','こおりのどうくつ　こおりのはし',p(3,9,'right'),p(24,9,'right'),28,19,[r(3,8,24,10)],[],bridge],
 ['ice03East','こおりのどうくつ　ちか３かい',p(4,9,'right'),p(14,24,'down'),29,28,[
  r(4,9,23,11),r(10,6,22,9),r(11,11,13,21),r(19,11,22,17),r(22,15,24,17),r(18,15,20,23),r(11,21,14,24)],
  [[23,16,'ちからのたね']],mid],
 ['ice04','こおりのどうくつ　ちか４かい',p(11,31,'up'),p(14,4,'up'),30,35,[
  r(6,30,18,32),r(9,24,16,31),r(10,19,16,25),r(10,14,17,20),
  r(12,10,16,14),r(9,7,19,12),r(12,4,16,8),r(8,4,11,6),r(17,4,20,6)],
  [[16,28,'おうごんのティアラ']],deep],
 ['iceTemple','こおりのしんでん　ちか４かい',p(15,28),p(15,7),31,31,[
  r(14,19,16,28),r(5,5,25,19)],[[8,13,'グリンガムのむち']],[]],
 ['ice05','こおりのしんでん　ちか５かい',p(13,27),p(23,5),32,31,[
  r(12,25,18,27),r(11,20,13,27),r(12,20,16,22),r(15,16,17,23),
  r(16,24,19,27),r(18,9,20,26),r(20,9,26,11),r(25,10,26,14),r(22,13,26,15),
  r(22,5,24,10),r(8,11,11,18),r(8,16,16,17),r(5,5,11,12),r(7,4,9,6)
 ],[[7,4,'かいうんのしょ'],[11,23,'ちからのたね']],deep],
 ['ice06','こおりのしんでん　ちか６かい',p(10,31),null,23,35,[
  r(7,28,14,31),r(6,24,15,27),r(8,26,12,30),r(9,19,11,25),r(7,16,14,19),
  r(5,5,16,17),r(7,4,14,5)],[],[]]
];
const sections=data.map(([id,name,back,next,w,h,rects,chests,enemies])=>({id,name,back,next,w,h,rects,chests,enemies,src:'r113',ice:true}));
const trial={id:'iceTrial',name:'しれんのしんでん',back:p(12,19),w:25,h:23,src:'r113',ice:true,
  rects:[r(11,14,13,19),r(8,10,16,15),r(4,6,20,12),r(10,4,14,7)],
  chests:[],enemies:[],gate:p(14,12),actor:p(12,5)};
const dream={id:'iceDream',name:'むげんのさいだん',back:p(11,16),w:23,h:21,src:'r113',ice:true,
  rects:[r(10,11,12,16),r(7,7,15,13),r(5,4,17,8),r(10,3,12,5)],
  chests:[],enemies:[],gate:p(17,10),actor:p(11,4)};
const shrine={room:'r37',x:7,y:7,returnPos:[7,8]};
const entry=sections[0];
const destination=(room,pos,dir='up')=>({room,pos,dir,layer:'upper',cut:'travelDoor'});
const atShrine=s=>s.rotoTitle===true&&!s.checkpoint&&s.quest?.iceCaveOpen===true&&s.room===shrine.room&&s.x===shrine.x&&s.y===shrine.y;
const atTrialGate=s=>s.room==='ice06'&&s.x===trial.gate.x&&s.y===trial.gate.y;
const atDreamGate=s=>s.room===trial.id&&s.x===dream.gate.x&&s.y===dream.gate.y;
const transition=s=>{
 if(atShrine(s))return destination(entry.id,[entry.back.x,entry.back.y]);
 if(s.rotoTitle===true&&!s.checkpoint&&s.quest?.elfDreamForged===true&&atTrialGate(s))return destination(trial.id,[12,18]);
 if(s.rotoTitle===true&&!s.checkpoint&&s.quest?.elfDreamForged===true&&s.quest?.trialBest>0&&atDreamGate(s))return destination(dream.id,[11,15]);
 if(s.room===dream.id&&s.x===dream.back.x&&s.y===dream.back.y)return destination(trial.id,[16,10],'left');
 if(s.room===trial.id&&s.x===trial.back.x&&s.y===trial.back.y)return destination('ice06',[14,13],'down');
 return null;
};
const escape=()=>({id:'ice-exit',name:'レイアムランド',room:shrine.room,pos:shrine.returnPos,dir:'down',layer:'upper'});
const back=()=>destination(shrine.room,shrine.returnPos,'down');
const gates={ice01:70,ice04:110};
const needed=(room,x,y)=>{const s=sections.find(z=>z.id===room);return s?.next?.x===x&&s.next.y===y?gates[room]??0:0;};
const count=medals=>Object.keys(globalThis.DQ3MonsterMedals.restore(medals).owned).length;
const layout=(room,x,y,raw)=>room==='iceTemple'&&x>=7&&x<=23&&y>=6&&y<=17&&
 [7,14,21].some(a=>x===a||x===a+2)&&[6,11,16].some(b=>y===b||y===b+1)?0x1b:
 (room==='iceBridge'||(room==='ice03West'&&y===10&&x>=10&&x<=22)||(room==='ice05'&&x>=6&&x<=10&&y>=8&&y<=11))&&raw===8?0x03:raw;
const alternate={
  iceTemple:[[9,8,14,9],[15,8,20,9],[22,8,7,14],[9,13,21,18],[22,13,14,18],[9,18,21,13],[15,18,9,14],[22,18,14,12]]
};
const tilePortal=(s)=>alternate[s.room]?.find(([x,y])=>s.x===x&&s.y===y)??null;
const slide=(room,x,y)=>room==='ice03West'&&y===10&&x>=11&&x<=20||
 room==='ice05'&&x>=6&&x<=10&&y>=8&&y<=11;
const palette='ice-atlas.png';
const name='グランドラゴーン',fightId='grandragon-ice',actor=p(10,7),sword='ルビスのけん',upgradedSword='ルビスのけん＋',trialFightId='grandragon-trial',dreamFightId='dark-dream-final',dreamName='ダークドレアム';
const restore=q=>({iceCaveOpen:q?.iceCaveOpen===true,grandragonWon:q?.grandragonWon===true,
 iceSwordTaken:q?.iceSwordTaken===true,rubissBlessed:q?.rubissBlessed===true,elfDreamGift:q?.elfDreamGift===true,elfDreamForged:q?.elfDreamForged===true,dreamZomaDone:q?.dreamZomaDone===true,dreamBest:Number.isInteger(q?.dreamBest)&&q.dreamBest>0&&q.dreamBest<=65535?q.dreamBest:0,trialBest:Number.isInteger(q?.trialBest)&&q.trialBest>0&&q.trialBest<=65535?q.trialBest:0,iceSwordPending:q?.grandragonWon===true&&q?.iceSwordTaken!==true&&q?.iceSwordPending===true});
const stats={
 'シルバーベア':[350,220,110,80,0,2500,140],'ホワイトライオン':[450,245,140,95,28,3500,140],
 'キースドラゴン':[550,260,170,77,0,4200,150],'パンドラボックス':[750,275,160,145,255,6000,400],
 'アイアンナイト':[300,210,190,73,0,3300,120],'ダースドラゴン':[700,290,200,90,0,4500,220],
 'メタルハンド':[180,200,400,150,0,2000,90],'ダースギズモ':[240,195,170,105,0,3200,100],
 'はがねのきょぞう':[1000,380,195,80,0,6500,450],'キラークラブ':[280,200,220,85,0,2500,110]
};
const field=(label,count)=>{
 const enc=stats[label]?globalThis.DQ3HiddenTower?.encounter(label,stats[label],count,'ice-'+late.indexOf(label)):null;
 if(enc)for(const g of enc.groups)for(const m of g.members)m.spells=(actions[label]||[]).filter(a=>a?.type==='spell').map(a=>a.id);
 return enc;
};
const spawn=id=>{
 if(id===dreamFightId)return spawnDream();
 if(id!==fightId&&id!==trialFightId)return null;
 const hard=id===trialFightId;
 const out=globalThis.DQ3HiddenTower?.encounter(name,hard?[16000,450,385,210,255,0,0]:[10000,420,360,150,255,0,0],1,id,true);
 if(out)for(const group of out.groups)for(const m of group.members){
  m.spells=[...new Set((hard?[...stageOne,...stageTwo]:actions[name]).filter(a=>a?.type==='spell').map(a=>a.id))];
  if(hard)m.resistances.sleep=2;
 }
 return out;
};
const drawDream=(c,x,y,max=Infinity)=>{
 const art=globalThis.DQ3ArenaExArt?.['dark-dream'];
 return globalThis.DQ3HiddenTower?.drawArt(c,art,x,y,max,max===Infinity?(art?.scale||1):1);
};
function spawnDream(){
 const art=globalThis.DQ3ArenaExArt?.['dark-dream'];if(!art)return null;
 const w=art.w*art.scale,h=art.h*art.scale,id=dreamFightId,unit=id+':0',maxHp=22000;
 const position=[Math.floor((256-w)/2),142-h];
 return {id,groups:[{id,name:dreamName,members:[{id:unit,hp:maxHp,maxHp,mp:999,maxMp:999,
   spells:['gigadein','merazoma','baikiruto'],resistances:{death:3,banish:3,sleep:3,seal:3,blind:3,confuse:3,mpDrain:1,agilityDown:2,defenseDown:3,paralysis:3,fire:0,ice:1,wind:1,blast:0,lightning:0}}],attack:500,defense:410,agility:230,experience:0,gold:0}],
   positions:{[unit]:position},enemyArt:{art:{[id]:{w,h,baseY:position[1]}},drawEnemy:(c,key,x,y)=>key===id&&drawDream(c,x,y)}};
}
const duelPages=[
 {lines:['ダークドレアムは　やみを　さいて','ゾーマの　まえに　たった。'],cue:'travel-door'},
 ['ゾーマ「なにものだ。','　　わが　やみを　おそれぬか。」'],
 ['ドレアム「わたしは　やみに','　　ひざを　つきは　しない。」'],
 {lines:['ゾーマの　ふぶきが　おそう！','だが　ドレアムは　うごかない。'],cue:'battle-breath'},
 {lines:['ドレアムの　ひとふりが','やみを　まっぷたつに　した！'],cue:'party-attack'},
 {lines:['ゾーマは　ひかりのなかに','きえさった。'],cue:'enemy-impact'},
 ['ドレアム「やくそくは　はたした。','　　つぎに　あうひまで……。」']
];
// Duel is a separate epilogue scene: the existing credits and main quest
// flags do not change. Art comes from the already shipped arena and Zoma.
let zomaPixels=null;
function drawDuel(c,stage,age){
 const flash=(stage===3||stage===4||stage===5)&&age<8;
 c.fillStyle=flash?'#273364':'#000';c.fillRect(0,0,256,240);
 const z=globalThis.DQ3EndgameArt?.['zoma-light'];
 if(z&&stage<5){
  if(!zomaPixels)zomaPixels=globalThis.atob(z.packed);
  const shake=stage===4&&age<10?((-1)**Math.floor(age/3))*3:0;
  for(let j=0;j<z.h;j++)for(let i=0;i<z.w;i++){
   const k=j*z.w+i,n=(zomaPixels.charCodeAt(k>>1)>>(k&1?0:4))&15;
   if(n){c.fillStyle=z.pal[n];c.fillRect(29+i+shake,51+j,1,1);}
  }
 }
 drawDream(c,stage===4?143:151,49);
}
const fire=(n,l,h)=>({type:'breath',name:n,power:[l,h]});
const breath=fire('はげしいほのお',80,100),inferno=fire('しゃくねつのほのお',140,170);
const actions={
 [name]:[{type:'spell',id:'ionazun'},inferno,{type:'sweep'},{type:'bite'},{type:'sleep-glare'},{type:'dispel'},breath,null],
 'キースドラゴン':[null,breath],'ダースドラゴン':[null,inferno],'パンドラボックス':[null,{type:'spell',id:'zaraki'}],
 'ダースギズモ':[null,breath],'ホワイトライオン':[null,{type:'spell',id:'behoimi'}],'はがねのきょぞう':[null,{type:'critical'}],
 'メタルハンド':[null,{type:'flee'}]
};
const frozen=fire('かがやくいき',165,195);
const stageOne=[{type:'sweep'},inferno,{type:'bite'},{type:'dispel'},{type:'spell',id:'ionazun'},{type:'sleep-glare'}];
const stageTwo=[frozen,{type:'sweep'},{type:'bite'},{type:'dispel'},{type:'spell',id:'merazoma'},{type:'sleep-glare'}];
const final=a=>a.id?.startsWith(dreamFightId+':');
// Three recognizable SFC VI attack families, with a predictable
// added-world rotation and a third ordinary action below half HP.
const dreamSlash=(name,hits,ratio)=>({type:'multi-strike',hits,ratio,lines:['ダークドレアムは　'+name+'を','はなった！']});
const dreamCross={type:'element-wave',name:'グランドクロス',element:'wind',power:[180,230],lines:['ダークドレアムは','グランドクロスを　はなった！']};
const dreamWind={type:'element-wave',name:'かまいたち',element:'wind',single:true,power:[145,180],lines:['ダークドレアムは','かまいたちを　はなった！']};
function dreamAction(turn,index,rng){
 const beat=(turn-1)%7;
 if(index===2)return null;
 if(beat===0)return index===0?(rng()<.5?{type:'spell',id:'gigadein'}:frozen):(rng()<.5?dreamWind:dreamSlash('つきさし',1,1.25));
 if(beat===1)return index===0?dreamCross:null;
 if(beat===2)return index===0?{type:'dispel'}:{type:'spell',id:'merazoma'};
 if(beat===3)return index===0?inferno:{type:'sweep',lines:['ダークドレアムは','おぞましいおたけびを　あげた！']};
 if(beat===4)return index===0?dreamSlash('はやわざ',3,.5):{type:'wait',lines:['ダークドレアムは　けんを','ふりかざした。']};
 const pool=[dreamSlash('はやぶさぎり',2,.75),{type:'sleep-glare'},{type:'spell',id:'baikiruto'},dreamSlash('ドラゴンぎり',1,1.2),null];
 return pool[Math.floor(rng()*pool.length)];
}
const hard=a=>a.id?.startsWith(trialFightId+':');
const danger=a=>a.hp<=Math.floor(a.maxHp/2);
const rules={
 enemyActionCount:(a,rng)=>final(a)?(danger(a)?3:2):hard(a)?danger(a)?3:2:a.name===name&&rng()<.6?2:1,
 enemyAction:({actor,rng,turn=1,actionIndex=0})=>{if(final(actor))return dreamAction(turn,actionIndex,rng);const row=hard(actor)?(danger(actor)?stageTwo:stageOne):actions[actor.name];return row?.[Math.floor(rng()*row.length)]??null;}
};
const api={sections,trial,trialFightId,atTrialGate,dream,dreamFightId,dreamName,drawDream,drawDuel,duelPages,atDreamGate,atShrine,transition,entry,escape,back,shrine,gates,needed,count,layout,tilePortal,alternate,slide,palette,
 bookNames:[name,dreamName,...late],name,fightId,actor,sword,upgradedSword,restore,field,spawn,rules,
 supportsSpells:true,supportsItems:true,create:q=>globalThis.DQ3_NORMAL_BATTLE.create(q)};
globalThis.DQ3IceCave=Object.freeze(api);
})();
