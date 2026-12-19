/* Independent crossover spectator. Does not load main game, saves or wallet. */
(function(g){
'use strict';
const rivalIds=['shinryu','dark-dream','grandragon'];
const rivalNames=['しんりゅう','ダークドレアム','グランドラゴーン'];
const playable=i=>Math.max(0,Math.min(rivalIds.length-1,Number.isInteger(i)?i:0));
const rngByte=()=>typeof g.crypto?.getRandomValues==='function'?g.crypto.getRandomValues(new Uint8Array(1))[0]:Math.floor(Math.random()*256);
function controller({initial=0,create,byte=rngByte}){
 if(typeof create!=='function')throw TypeError('showcase model required');
 let screen='menu',selection=playable(initial),engine=null,lines=[],hidden=[],delay=0,age=0,winner=null,issue='';
 function setMenu(){screen='menu';engine=null;lines=[];hidden=[];delay=0;age=0;winner=null;issue='';}
 function key(key){
  if(screen==='menu'){
   if(key==='up')selection=playable(selection-1);
   else if(key==='down')selection=playable(selection+1);
   else if(key==='a'){engine=create({rngByte:byte,rival:rivalIds[selection]});
    if(!engine||typeof engine.next!=='function'){screen='error';issue='しあいを　はじめられない。';return false;}
    screen='entry';delay=42;age=0;lines=[];hidden=[];
   }else return false;
   return true;
  }
  if(key==='b'||(screen==='result'||screen==='error')&&key==='a'){setMenu();return true;}
  return false;
 }
 function choose(id){if(screen!=='menu')return false;const k=rivalIds.indexOf(id);if(k<0)return false;selection=k;return true;}
 function tick(n=1){
  if(!Number.isInteger(n)||n<0||n>20)throw RangeError('invalid view time');
  for(let i=0;i<n;i++){
   if(screen!=='entry'&&screen!=='watch')return;
   age++;if(--delay>0)continue;
   const event=engine.next();
   if(event?.kind!=='text'&&event?.kind!=='result'){screen='error';issue='しあいを　つづけられない。';return;}
   lines=Array.isArray(event.lines)?event.lines.slice(0,4):[];
   const actual=typeof engine.view==='function'?engine.view():null;
   hidden=(Array.isArray(event.hidden)?event.hidden:Array.isArray(actual?.hidden)?actual.hidden:[]).slice();
   if(event.kind==='result'){screen='result';winner=event.winner;return;}
   screen='watch';delay=Math.max(14,Math.min(200,Number(event.frames)||38));
  }
 }
 function state(){return {screen,selection,rival:rivalIds[selection],rivalName:rivalNames[selection],lines:lines.slice(),hidden:hidden.slice(),
  age,winner,issue,match:engine?.view?.()??null};}
 return Object.freeze({key,choose,tick,state});
}
function mount(doc){
 const cv=doc.getElementById('screen'), status=doc.getElementById('status'), panel=doc.getElementById('selection'),audio=doc.getElementById('audio');
 if(!cv||!g.DQ3ArenaExModel||!g.DQ3GFX)return null;
 const ctx=cv.getContext('2d',{alpha:false}),gfx=g.DQ3GFX;
 if(!ctx)return null;
 ctx.imageSmoothingEnabled=false;
 const model=controller({initial:rivalIds.indexOf(new URL(g.location.href).searchParams.get('rival')),create:g.DQ3ArenaExModel.create});
 const drawText=(str,x,y)=>{
  for(let ch of String(str)){
   if(ch==='リ')ch='り';
   const [base,voicing]=ch.normalize('NFD');
   const id=gfx.glyphId?.(ch)??gfx.alphabet?.indexOf(ch)??-1;
   if(voicing==='\u3099'||voicing==='\u309a'){
    const i=gfx.glyphId?.(base)??gfx.alphabet?.indexOf(base)??-1;
    if(i>=0)gfx.drawTile(ctx,i,x,y);
    gfx.drawTile(ctx,voicing==='\u3099'?106:107,x,y-8);
   }else if(id>=0)gfx.drawTile(ctx,id,x,y);
   x+=8;
  }
 };
 function box(x,y,w,h){gfx.drawWindow(ctx,x,y,w,h);}
 const sprites=new Map();
 function nativeArt(id,art,x,y,newPal=null){
  if(!art)return false;
  let raw=sprites.get(id);if(!raw&&art.packed){raw=g.atob(art.packed);sprites.set(id,raw);}
  const pal=newPal||art.pal;
  for(let j=0;j<art.h;j++)for(let i=0;i<art.w;i++){
   const k=j*art.w+i,n=raw?((raw.charCodeAt(k>>1)>>(k&1?0:4))&15):parseInt(art.rows[j][i],16);
   if(n){ctx.fillStyle=pal[n];ctx.fillRect(x+i,y+j,1,1);}
  }
  return true;
 }
 function rivalArt(id){const api=g.DQ3ArenaExArt;
  const row=api?.art?.[id]||api?.[id];
  if(row?.rows){
   const w=row.w??row.rows[0].length,h=row.h??row.rows.length,scale=row.scale??1,x=184-Math.floor(w*scale/2),y=143-h*scale;
   if(typeof api?.draw==='function')return api.draw(ctx,id,x,y,{mirror:true})!==false;
   return nativeArt(id,{...row,w,h},x,y);
  }
  return false;
 }
 const goldHydra=['#000000','#fff1a8','#f7cb45','#ad710c','#462806','#e66b3d','#ffffff'];
 const assets=()=>Object.freeze({zoma:g.DQ3EndgameArt?.['zoma-light'],hydra:g.DQ3OrochiBattle?.art?.orochi||g.DQ3_OROCHI_BATTLE?.art?.orochi});
 let oldStatus='';
 function draw(){
  const state=model.state();ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);
  let title='';
  if(state.screen==='menu'){
   box(24,30,208,104);drawText('とくべつ　しあい',56,48);
   rivalNames.forEach((name,i)=>drawText(name,56,72+i*16));
   gfx.drawTile(ctx,114,40,72+state.selection*16);
   box(24,148,208,68);drawText('ゾーマの　あいてを　えらぶ。',40,164);drawText('しあいは　じどうで　すすむ。',40,180);
   title='対戦相手を選び、Aで観戦を始めます。';
  }else if(state.screen==='entry'&&state.age<20){
   title='観戦開始';
  }else if(state.screen==='error'){
   box(24,144,208,64);drawText(state.issue,40,160);drawText('Ａで　もどる。',40,176);title='試合を始められませんでした。';
  }else{
   const {zoma,hydra}=assets();
   if(!state.hidden.includes(0))nativeArt('light-zoma',zoma,33,64);
   if(!state.hidden.includes(1)){
    if(state.rival==='grandragon')nativeArt('grandragon',hydra,152,80,goldHydra);
    else rivalArt(state.rival);
   }
   box(24,144,208,80);
   for(const [i,s] of state.lines.entries())drawText(String(s).slice(0,24),32,160+i*16);
   title=state.screen==='result'?'結果が出ました。Aで対戦相手の選択へ戻れます。':'ゾーマ 対 '+state.rivalName+'を観戦中。Bで観戦を終了します。';
  }
  if(panel)panel.hidden=state.screen!=='menu';
  for(const [i,b] of [...doc.querySelectorAll('[data-rival]')].entries())b.setAttribute('aria-pressed',String(i===state.selection));
  if(title!==oldStatus&&status){status.textContent=title;oldStatus=title;}
 }
 for(const el of doc.querySelectorAll('[data-key]'))el.addEventListener('click',()=>{model.key(el.dataset.key);draw();});
 for(const el of doc.querySelectorAll('[data-rival]'))el.addEventListener('click',()=>{model.choose(el.dataset.rival);draw();});
 const keys={ArrowUp:'up',ArrowDown:'down',Enter:'a',Escape:'b',KeyZ:'a',KeyX:'b'};
 g.addEventListener('keydown',e=>{const k=keys[e.code||e.key];if(!k||e.repeat||e.metaKey||e.ctrlKey||(e.target?.closest?.('button,a')&&e.key==='Enter'))return;
  e.preventDefault();model.key(k);draw();
 });
 if(audio?.addEventListener){
  const tune=new g.Audio('./assets/zoma-full.mp3');tune.loop=true;tune.volume=.65;
  audio.addEventListener('click',async()=>{
   if(!tune.paused){tune.pause();audio.textContent='音楽オフ';audio.setAttribute('aria-pressed','false');return;}
   try{await tune.play();audio.textContent='音楽オン';audio.setAttribute('aria-pressed','true');}catch{audio.textContent='音楽を再生できません';}
  });
 }
 let last=0,acc=0;
 function loop(t){if(!last)last=t;acc+=Math.min(140,t-last);last=t;
  const n=Math.min(8,Math.floor(acc/(1000/60)));
  if(n){acc-=n*(1000/60);model.tick(n);draw();}
  g.requestAnimationFrame(loop);
 }
 draw();g.requestAnimationFrame(loop);return {model,draw};
}
const api=Object.freeze({controller,mount});
g.DQ3ArenaEx=api;
if(typeof module==='object'&&module.exports)module.exports=api;
if(g.document)mount(g.document);
})(globalThis);
