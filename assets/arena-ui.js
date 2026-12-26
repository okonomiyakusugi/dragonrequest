/* FC arena presentation. Uses the host tile renderer and already loaded art. */
(function(root){
 'use strict';
 const names={48:"ガルーダ",61:"デッドペッカー",63:"マリンスライム","115":"クラーゴン","116":"ダースリカント","54":"ひとくいばこ","72":"ビッグホーン","85":"ガメゴン","64":"しびれくらげ","73":"しびれあげは","51":"さつじんき","77":"デスストーカー","62":"じごくのよろい","67":"ガニラス","102":"うごくせきぞう","117":"だいまじん","88":"グリズリー","92":"トロル","17":"ぐんたいガニ",47:"キラーエイプ",30:'あばれザル',96:'テンタクルス',13:'キャタピラー',14:'こうもりおとこ',16:'キラービー',19:'おばけキノコ',112:'ゴールドマン',131:'バラモスゾンビ',32:'ミイラおとこ',12:'ポイズントード',66:'だいおうイカ',104:'スライムベス',0:'スライム',1:'おおがらす',2:'いっかくうさぎ',3:'おおありくい',4:'じんめんちょう',5:'フロッガー',6:'バブルスライム',7:'まほうつかい',8:'さそりばち',10:'おばけありくい',15:'アニマルゾンビ',34:'ドルイド',42:'アントベア',70:'ごうけつぐま',56:'おおくちばし',21:'デスフラッター',11:'アルミラージ'};
 const crops={48:[0,48,82,52,0],61:[0,36,88,56,0],63:[0,21,117,19,0],"115":[0,52,88,47,0],"116":[0,64,80,56,0],"54":[0,31,90,36,0],"72":[0,44,91,44,0],"85":[0,46,92,42,0],"64":[0,16,104,23,0],"73":[0,32,96,24,0],"51":[0,63,93,43,0],"77":[0,63,93,43,0],"62":[0,40,95,41,0],"67":[0,48,104,32,0],"102":[0,58,72,72,0],"117":[0,58,72,72,0],"88":[0,64,80,56,0],"92":[0,64,85,59,0],"17":[0,48,104,32,0],47:[0,53,80,56,0],30:[0,53,80,56,0],96:[0,52,88,47,0],13:[0,40,105,31,0],14:[0,48,88,41,0],16:[0,32,88,37,0],19:[0,31,99,37,0],112:[0,56,90,38,0],131:[0,64,82,60,0],32:[0,40,89,45,0],66:[0,52,88,47,0],104:[0,15,120,16,0],12:[0,36,100,41,0],0:[0,15,120,16],1:[0,28,104,39],2:[0,37,104,31,0],3:[75,111,104,31],4:[79,111,96,24],5:[75,111,100,41],6:[79,103,120,16],7:[70,118,96,40,18,2],8:[0,32,88,37,0],10:[0,36,104,31,0],15:[71,111,104,32],34:[70,114,96,40],42:[0,36,104,31,0],70:[0,64,80,56],56:[0,36,88,56,0],21:[0,28,104,39,0],11:[0,37,104,31,0]};
 const defaultX={'48,54,54':[64,122,162],'4,0,3,5':[48,88,116,164],'4,0,3':[72,112,140],'0,0,4,1':[64,88,112,152]};
 const battlePhases=new Set(['arrival','appearance','battle','leaveText','leaveConfirm','leaveReply','result','carryChoice','titleNotice']);
 // Generic NES RGB palette, shared with the game's artwork. Native entry
 // subtracts a 16-color band at each three-frame boundary, clamping to black.
 const nes='525252 0000b4 0000a0 3d00b1 690074 5b0000 5f0000 401800 102f00 084a08 006700 004212 00286d 000000 000000 000000 e7d5c4 0040ff 220edc 6b47ff 9f00d7 d70a68 bc1900 b15400 5b6a00 038c00 00ab00 00882c 0072a4 000000 000000 000000 f8f8f8 3cabff 8179ff c55bff f248ff ff49df ff6d47 f7b400 ffe000 75e300 2bf403 2eb878 18e2e5 787878 000000 000000 ffffff bef2ff b8b8f8 d8b8f8 ffb6ff ffc3ff ffd1c7 ffda9a f8ed88 ddff83 b8f8b8 acf8f5 b0ffff f8d8f8 000000 000000'.split(' ').map(s=>'#'+s);
 const colorIndex=new Map(nes.map((x,i)=>[x,i]));
 function film(frame,venue){
  if(!Number.isInteger(frame)||frame<0)throw new RangeError('Expected an elapsed arena frame');
  const key=venue==='muArenaAtlantis'?'135':String(venue).replace(/^r/,'');
  const shift=({72:2,135:4,153:3})[key]??0,black=key==='72'||key==='135'?202:201;
  const at=frame-shift;
  if(frame<138)return {scene:'field'};
  if(frame<black)return {scene:'wipe',wipe:Math.min(39,frame-138)};
  if(at<253)return {scene:'black'};
  if(at<262)return {scene:'monsters',dim:3-Math.floor((at-253)/3)};
  if(at<268)return {scene:'monsters',dim:0};
  if(at<272)return {scene:'window',dim:0,rows:at-267};
  return {scene:'window',dim:0,rows:5,appear:at>=291&&at<343,appearRows:at<297?0:Math.min(4,1+Math.floor((at-297)/5)),ready:frame>=(key==='72'?390:387+shift)};
 }
 function openBattleWindow(ctx,windowBox,rows){
  if(rows===5){windowBox(32,144,192,80);return;}
  // The top and sides grow on their own; the bottom exists only on f272.
  ctx.fillStyle='#fff';ctx.fillRect(34,145,188,1);ctx.fillRect(33,146,190,1);
  ctx.fillRect(33,147,3,1);ctx.fillRect(220,147,3,1);
  ctx.fillRect(33,148,2,rows*16-4);ctx.fillRect(221,148,2,rows*16-4);
 }
 function renderUnits(ctx,figures,hidden,dim=0){
  for(const f of figures)if(!f)throw new RangeError('Unsupported arena sprite layout');
  figures.forEach((f,i)=>{
   if(hidden.has(i))return;
   const [x,y,w,hh]=f.b;
   const pal=dim?f.pal.map(color=>{
    const idx=colorIndex.get(String(color).toLowerCase());
    const lowered=(idx??15)-dim*16;return nes[lowered<0?15:lowered]||'#000000';
   }):f.pal;
   for(let j=0;j<hh;j++)for(let k=0;k<w;k++){
    const p=parseInt(f.rows[j][k],16);
    if(p){ctx.fillStyle=pal[p];ctx.fillRect(x+k,y+j,1,1);}
   }
  });
 }
 const wide=v=>String(v).replace(/[0-9]/g,n=>'０１２３４５６７８９'[n]).replaceAll('.','．');
 function labels(es){
  const totals=new Map,seen=new Map;
  for(const e of es)totals.set(e.species,(totals.get(e.species)||0)+1);
  return es.map(e=>{
   const i=seen.get(e.species)||0;seen.set(e.species,i+1);
   return (names[e.species]||e.name||'？')+(totals.get(e.species)>1?String.fromCharCode(65+i):'');
  });
 }
 function sprites(es,art=root.DQ3ArenaArt||root.DQ3NativeEncounters?.art){
  const xs=defaultX[es.map(e=>e.species).join(',')];
  return es.map((e,i)=>{
   if(e.ancientKey){
    const m=root.DQ3AncientFoes?.byKey(e.ancientKey),a=m?.sprite,b=e.bounds;
    if(!m||!['proto','ancient'].includes(m.era)||!a?.rows||!a.pal||!Array.isArray(b)||b.length!==4||!b.every(Number.isInteger)||b[0]<0||b[0]+b[2]>256||b[1]!==136-a.h||b[2]!==a.w||b[3]!==a.h||b[1]+b[3]>144)return null;
    return {b,pal:a.pal,rows:a.rows};
   }
   const a=art?.[e.species]||(e.exhibition?root.DQ3DebugMonsters?.portrait(e.species):null);
   if(e.exhibition){
    const b=e.bounds;
    if(!a?.pal||!a.rows||!Array.isArray(b)||b.length!==4||!b.every(Number.isInteger)||b[0]<0||b[0]+b[2]>256||b[1]!==a.baseY||b[2]!==a.w||b[3]!==a.rows.length||b[1]+b[3]>144)return null;
    return {b,pal:a.pal,rows:a.rows};
   }
   const crop=crops[e.species];if(!crop||!a?.rows||!a?.pal)return null;
   const [lo,hi,y,h,y0,adj]=crop;
   const b=e.bounds??(xs&&[xs[i],y,hi-lo,h]);
   if(!Array.isArray(b)||b.length!==4||!b.every(Number.isInteger)||b[0]<0||b[0]+b[2]>256||b[1]!==y||b[2]!==hi-lo||b[3]!==h||a.w<hi)return null;
   const first=y0??a.rows.findIndex(r=>/[1-9a-f]/i.test(r.slice(lo,hi)));
   if(first<0||a.baseY+first+(adj||0)!==y||!a.rows[first+h-1])return null;
   return {b,pal:a.pal,rows:a.rows.slice(first,first+h).map(r=>r.slice(lo,hi))};
  });
 }
 function supports(es,art){return Array.isArray(es)&&es.length>=2&&es.length<=4&&sprites(es,art).every(Boolean);}
 function lines(v,ns,hero){
  const p=v.page||0,e=v.entry||{},a=ns[e.actor]||'',t=ns[e.target]||'',win=ns[v.result?.winner]||'',who=ns[v.selected]||'';
  if(v.id===18010&&Array.isArray(e.exLines))return e.exLines;
  switch(v.id){
   case 652:case 655:
    if(v.ticket?.special&&(v.phase==='confirm'||v.phase==='choices'||p===2))
      return ['＊「とくべつしあいだ！','　　かけふだは　'+wide(v.ticket.stake)+'Ｇ。','　　どうだ　かうかい？'];
    return [
    ['＊「さあ　てにあせ　にぎる','　　かくとうぎ　スタジアムは','　　こちらだよ！'],
    ['　　こちらだよ！','＊「どの　モンスターが　かつか','　　ズバりあてれば　もうかるぜ！'],
    ['＊「かけふだは','　　１まい　'+wide(v.ticket?.stake??0)+'ゴールドだ。','　　どうだ　かうかい？']
   ][v.phase==='confirm'||v.phase==='choices'?2:p]||[];
   case 653:return ['　　どうだ　かうかい？','＊「なんだ　やめるのか。','＊「それじゃ　また　きてくれよな！'];
   case 654:return ['＊「あれ　おきゃくさん','　　おかねが　たりないみたいだよ。','＊「それじゃ　また　きてくれよな！'];
   case 657:return ['＊「それじゃ　また　きてくれよな！'];
   case 656:return p===0?(v.ticket?.carry?['＊「'+who+'だね。','　　まいどありい！']:['　　どうだ　かうかい？','＊「'+who+'だね。','　　まいどありい！']):['＊「おっ　そろそろ　しあいが','　　はじまるころだ。','　　さあ　スタジアムへいっておくれ！'];
   case 1667:return v.specialAvailable?['＊「とくべつしあいも　あるぞ！','　　つぎの　よそうは　５ゴールド！','　　おききに　なりますか？']:['＊「つぎの　しあいのよそうが','　　たったの５ゴールド！','　　おききに　なりますか？'];
   case 1668:return p===0?['　　おききに　なりますか？','＊「よろしい！　では　よそうを','　　おきかせしましょう！']:['　　おきかせしましょう！','＊「つぎはズバり　'+(ns[e.slot]||''),'　　これっきゃありませんよ！'];
   case 1669:return ['＊「おや？　たった５ゴールドすら','　　はらえない？','　　かえったほうが　いいですよ。'];
   case 203:return ['＊「おや　おかえりですか？','かけきんが　パーになっちゃいますけど','いいんですか？'];
   case 204:return ['かけきんが　パーになっちゃいますけど','いいんですか？','＊「それじゃ　またどうぞ！'];
   case 206:{
    const amount=wide(v.result?.credit??0),line=hero+'は　'+amount+'ゴールドをてにいれた！';
    return v.result?.carryAmount!==undefined&&[...line].length>22?[win+'は　みごと　かちのこった！',hero+'は　'+amount+'ゴールドを','てにいれた！']:[win+'は　みごと　かちのこった！',line];
   }
   case 18001:return v.result?.specialNext?['とくべつしあいが　かいさいされる！','うけとった　'+wide(v.result.carryAmount)+'Ｇを','つぎの　しあいに　かけるかい？']:['うけとった　'+wide(v.result?.carryAmount??0)+'ゴールドを','つぎの　しあいに　かけるかい？'];
   case 18002:return [v.ticket?.special?'とくべつしあい　'+wide(v.ticket.stake)+'Ｇ！':'かけきん　'+wide(v.ticket?.stake??0)+'ゴールド。','かつと　おもう　モンスターを','えらんでおくれ！'];
   case 18003:return ['＊「どの　しあいを','　　みていくかね？'];
   case 18004:return ['とくべつしあいに　かった！',v.specialTitle+'の','しょうごうを　てにいれた！'];
   case 207:return [win+'が　かちのこった！',hero+'の　よそうは　はずれてしまった！'];
   case 208:return [['＊「じょうないの　みなさまに','もうしあげます。'],['もうしあげます。','＊「ただいまの　しょうぶは','ひきわけと　いたします。'],['ひきわけと　いたします。','＊「なお　かけきんは　おかえししますので','またのしょうぶを　おたのしみください。']][p]||[];
   case 9:return ns.map(n=>n+'が　あらわれた！');
   case 1:return [a+'の　こうげき！'];
   case 2:return [e.breath?a+'は　'+e.breath+'を　はいた！':a+'は　'+(e.spell||'マヌーサ')+'を　となえた！'];
   case 12:return [e.breath?a+'は　'+e.breath+'を　はいた！':e.spell?a+'は　'+e.spell+'をとなえた！':a+'の　こうげき！',...(e.critical?['つうこんの　いちげき！']:[]),t+'に　'+wide(e.damage)+'のダメージ！'];
   case 13:return [...(e.critical?[a+'の　こうげき！','つうこんの　いちげき！',t+'に　'+wide(e.damage)+'のダメージ！']:[]),t+'を　たおした！'];
   case 17:return [a+'の　こうげき！','つうこんの　いちげき！'];
   case 21:return [a+'は　ルカナンを　となえた！',t+'の','しゅびりょくを　'+wide(e.loss)+'さげた！'];
   case 18:return [t+'には　きかなかった'+(e.spell==='ルカナン'?'。':'')];
   case 32:return ['MPが　たりない！'];
   case 34:return [a+'の　こうげき！','ミス！',t+'から　ダメージをうばえない！'];
   case 47:return [t+'は　まぼろしにつつまれた！'];
   case 65:return [a+'は　マホトーンを　となえた！',t+'のじゅもんを　ふうじこめた！'];
   case 25:return [t+'を　ねむらせた！'];
   case 26:return [t+'は　ねむらなかった！'];
   case 27:return [a+'は　ねむっている。'];
   case 28:return [a+'は　めをさました！'];
   case 122:return [a+'の　こうげき！',...(e.critical?['つうこんの　いちげき！']:[]),'ミス！',t+'は　ダメージを　うけない！'];
   default:return [];
  }
 }
 function copy(v,heroName=''){
  if(!v)return [];
  if(v.phase==='blocked')return ['このしあいは　かいさいできません。'];
  const fight=battlePhases.has(v.phase)||v.phase==='transition';
  const es=(fight?v.matchEntries:null)||v.entries||[];
  // Native appearance #9 prints each unit's species alone, even if the
  // ticket list and subsequent actor/target labels require A/B suffixes.
  const rows=v.phase==='transition'||v.id===9?lines({...v,id:9},es.map(e=>names[e.species]||e.name||'？'),heroName):lines(v,labels(es),heroName);
  return es.some(e=>e.ancientKey)?rows.flatMap(line=>{const chars=[...line];return Array.from({length:Math.ceil(chars.length/22)},(_,i)=>chars.slice(i*22,i*22+22).join(''));}):rows;
 }
 function draw(ctx,h,v){
  if(!v||v.phase==='field')return false;
  const nativeText=h.nativeText||h.text,{windowBox,cursor}=h;
  const text=(t,x,y)=>nativeText(t,x,y,true);
  const yesno=(y)=>{windowBox(160,y,48,48);text('はい',176,y+16);text('いいえ',176,y+32);cursor(168,y+16+(v.cursor===1?16:0));};
  const gold=()=>{const n=wide(v.gold),left=v.extendedStake?Math.min(160,216-(n.length+2)*8):160;windowBox(left,16,224-left,32);text('G',left+8,32);text(n,216-n.length*8,32);};
  const battle=battlePhases.has(v.phase),es=(battle||v.phase==='transition'?v.matchEntries:null)||v.entries||[],ns=labels(es);
  const hero=typeof h.heroName==='function'?h.heroName():h.heroName||'';
  if(v.phase==='transition'){
   const t=film(v.frame,h.venue??v.venue??h.room);
   if(t.scene==='field')return true;
   if(t.scene==='wipe'){
    if(root.DQ3TransitionFX?.paint)root.DQ3TransitionFX.paint(ctx,{wipe:t.wipe,dark:0});
    return true;
   }
   ctx.fillStyle='#000000';ctx.fillRect(0,0,256,240);
   if(t.scene==='black')return true;
   renderUnits(ctx,sprites(es,h.art||root.DQ3ArenaArt||root.DQ3NativeEncounters?.art),new Set(),t.dim);
   if(t.scene==='window'){
    openBattleWindow(ctx,windowBox,t.rows);
    if(t.appear){
     const q=Array.isArray(v.uiLines)?v.uiLines:copy(v,hero).slice(0,t.appearRows);
     q.slice(0,4).forEach((s,i)=>text(s,40,160+16*i));
    }
   }
   return true;
  }
  if(battle){
   ctx.fillStyle='#000000';ctx.fillRect(0,0,256,240);
   const hidden=new Set(v.hiddenSlots||[]);
   if(v.phase==='battle'&&!h.reducedMotion&&Number.isInteger(v.hitBlinkSlot))hidden.add(v.hitBlinkSlot);
   if((v.phase==='result'||v.phase==='carryChoice'||v.phase==='titleNotice')&&Number.isInteger(v.result?.winner))ns.forEach((_,i)=>{if(i!==v.result.winner)hidden.add(i);});
   renderUnits(ctx,sprites(es,h.art||root.DQ3ArenaArt||root.DQ3NativeEncounters?.art),hidden);
   if((v.id===206&&v.showGold!==false)||(v.id===208&&v.page===2)||v.phase==='carryChoice')gold();
  }else{
   windowBox(48,16,96,64,'コマンド');
   ['はなす　　しゅもん','つよさ　　どうぐ','そうび　　しらべる'].forEach((s,i)=>text(s,64,32+i*16));
   cursor(56,32);
   if(['confirm','choices','receipt','notice','predictionConfirm','predictionReply'].includes(v.phase))gold();
   if(v.phase==='choices'||v.phase==='receipt'){
    const ancient=es.some(e=>e.ancientKey);
    windowBox(ancient?32:64,64,ancient?192:128,16+16*es.length);
    for(let i=0;i<es.length;i++){
     const y=80+i*16; text(ns[i],ancient?48:80,y);text('＊',ancient?160:144,y);
     text(wide((es[i].oddsTenths/10).toFixed(1)),ancient?176:160,y);
    }
    cursor(ancient?40:72,80+16*(v.phase==='receipt'?(v.selected||0):v.cursor));
   }
  }
  const ancient=es.some(e=>e.ancientKey)||h.room==='muArenaAtlantis';
  const x=battle||ancient?32:48;
  const override=Array.isArray(v.uiLines)?v.uiLines:Array.isArray(v.lines)?v.lines:battle&&typeof h.battleLines==='function'?h.battleLines(v):undefined;
  const ls=override??copy(v,hero);
  if(ls.length||battle){
   windowBox(x,144,battle||ancient?192:160,80);
   ls.slice(0,battle?4:3).forEach((s,i)=>text(s,x+8,160+i*16));
  }
  if(v.phase==='confirm'||v.phase==='predictionConfirm')yesno(48);
  if(v.phase==='leaveConfirm')yesno(16);
  if(v.phase==='venueChoice'&&v.ready!==false){
   windowBox(96,48,120,48);text('ふつうのしあい',112,64);text('とくべつしあい',112,80);cursor(104,64+(v.cursor===1?16:0));
  }
  if(v.phase==='carryChoice'&&v.ready!==false){
   windowBox(120,48,96,48);text('うけとる',136,64);text('かさねがけ',136,80);cursor(128,64+(v.cursor===1?16:0));
  }
  if(v.ready===true&&v.blink===true&&ls.length&&ls.length<4&&typeof h.tile==='function')h.tile(115,128,208);
  return true;
 }
 const api=Object.freeze({draw,copy,film,supports});
 root.DQ3ArenaUI=api;
 if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
