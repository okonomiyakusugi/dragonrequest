/* FC Rev 0A field status panes. Canvas draws through supplied native glyph helpers. */
(function(g){
'use strict';
const labels=['つよさをみる','じょうたい','ならびかた'];
const JOBS={hero:'ゆうしゃ',warrior:'せんし',fighter:'ぶとうか',mage:'まほうつかい',cleric:'そうりょ',merchant:'しょうにん',jester:'あそびにん',sage:'けんじゃ','monster-wrangler':'まものつかい',thief:'とうぞく'};
const jobLabel=id=>g.DQ3JobMastery?.config?.[id]?.label||JOBS[id]||'？';
const symbols={hero:'ゆ',warrior:'せ',fighter:'ぶ',mage:'ま',cleric:'そ',merchant:'し',jester:'あ',sage:'け','monster-wrangler':'ま',thief:'と'};
const known=['str','agi','vit','int','luck','hp','mp','maxHp','maxMp','attack','defense','exp'];
const fmt=(v,n)=>typeof v==='number'&&Number.isFinite(v)?String(Math.max(0,Math.trunc(v))).replace(/[0-9]/g,c=>'０１２３４５６７８９'[c]).padStart(n,'　'):'－'.padStart(n,'　');
// HD-2D personality multipliers projected onto the five FC base stats.
const medalTraits=Object.freeze({
 'ちからのゆびわ':['ちからじまん',130,80,100,70,80],
 'インテリめがね':['ずのうめいせき',95,100,100,130,90],
 'はやてのリング':['すばしっこい',90,120,90,100,80],
 'パワーベルト':['タフネス',120,90,140,80,70],
 'しっぷうのバンダナ':['でんこうせっか',100,140,100,100,100],
 'ガーターベルト':['セクシーギャル',109,120,105,115,120],
 'くじけぬこころ':['くろうにん',110,85,120,90,70],
 'ヘビメタリング':['いっぴきおおかみ',100,110,120,110,70],
 'きんのクチバシ':['ラッキーマン',100,110,100,100,150],
 'モヒカンのけ':['おちょうしもの',100,120,95,115,110],
 'おしゃぶり':['あまえんぼう',95,100,90,105,100],
 'にげにげリング':['いくじなし',90,70,90,120,120],
 'ぎんのロザリオ':['ロマンチスト',95,110,95,115,100]
});
const medalTrait=(items=[])=>items.map(i=>Object.hasOwn(medalTraits,i)?medalTraits[i]:null).find(Boolean);
function medalGrowth(deltas,items,byte){
 const trait=medalTrait(items);if(!trait)return deltas;
 const [_,str,agi,vit,int,luck]=trait;
 return deltas.map((d,i)=>{
  const x=d*[str,agi,vit,int,luck,vit,int][i],tail=x%100;
  return Math.floor(x/100)+(tail>0&&byte()*100<tail*256?1:0);
 });
}
const title=p=>Array.from(String(p?.name||'')).slice(0,4).join('');
const width=(n,wide=false)=>Math.max(64,16*Math.ceil((16+n*(wide?48:40))/16));
function members(party=[]){
 return party.slice(0,4).filter(p=>p&&p.id).map(p=>{
  const stats=Object.fromEntries(known.map(k=>[k,p.stats?.[k]??p[k]??null]));
  for(const [property,key] of [['attack','attack'],['defense','defense'],['agi','agility'],['luck','luck']])
   stats[property]=g.DQ3JobMastery?.stat(p,key,stats[property])??stats[property];
  return {...p,name:title(p),stats,personality:medalTrait(p.equipment)?.[0]??null};
 });
}
// FC strength has four gear rows. Accessories still live in the
// inventory and are kept in equipped/stat calculations, not this panel.
function equipmentLines(equipped=[]){
 const rows=Array(4).fill(null);
 for(const item of equipped){
  const name=typeof item==='string'?item:item?.name;
  if(!name)continue;
  let slot=g.DQ3FieldInventory?.iteminfo?.(name)?.[0];
  if(!Number.isInteger(slot)){
   const native=g.DQ3FieldShop?.catalog?.find(row=>row.item===name)?.id;
   if(!Number.isInteger(native)||native<0||native>70)continue;
   slot=native<32?0:native<56?1:native<63?2:3;
  }
  if(slot>=0&&slot<4&&!rows[slot])rows[slot]=name;
 }
 return rows.filter(Boolean);
}
function drawHud(ctx,api,party){
 const p=members(party), n=p.length;if(!n)return;
 const wide=p.some(a=>a.thirdWorldUnlocked===true||a.level>99||a.stats.maxHp>999&&a.stats.maxHp<=9999), step=wide?48:40;
 const w=width(n,wide),x=224-w,y=160;
 api.windowBox(x,y,w,64,n===1?p[0].name:undefined);
 const first=x+(n===1?16:8);
 p.forEach((a,i)=>{
  const at=first+i*step;
  if(n>1){ctx.fillStyle='#000';ctx.fillRect(at,y,32,8);api.text(a.name,at,y);}
  api.text('H'+fmt(a.stats.hp,wide?4:3),at,y+16);
  api.text('M'+fmt(a.stats.mp,3),at,y+32);
  api.text((symbols[a.job]||g.DQ3JobMastery?.config[a.job]?.symbol||'？')+'：'+fmt(a.level,wide?3:2),at,y+48);
 });
}
const STAR=['0001000','0001000','1111111','0111110','0011100','0110110','0100010'];
const STAR_EDGE=['0001000','0001000','1110111','0100010','0010100','0100010','0100010'];
function star(ctx,x,y,filled){ctx.fillStyle='#fff';(filled?STAR:STAR_EDGE).forEach((row,j)=>Array.from(row).forEach((p,i)=>{if(p==='1')ctx.fillRect(x+i,y+j,1,1);}));}
const ABILITY_ROWS=4,ABILITY_COLS=2,ABILITY_LABEL=9;
const box={menu:[32,48,80,64],detail:[32,48,80,96],numbers:[112,48,112,176],equipment:[32,144,80,80],gold:[160,16,64,32]};
function create(cfg={}){
 let phase='closed',cursor=0,member=0,chosen=[],error='',onlyHero=false;
 let detailPages=[],page=-1;
 const noticePage=()=>detailPages[page];
 const reading=()=>['detail','spells','skills','mastery','growth','resistance','perks'].includes(phase);
 const groups=(rows,size)=>Array.from({length:Math.max(1,Math.ceil(rows.length/size))},(_,i)=>rows.slice(i*size,(i+1)*size));
 const known=(fn,id)=>{const rows=fn?.(id);return Array.isArray(rows)?rows.filter(s=>typeof s==='string'&&s.trim()):[];};
 function prepare(p){
  detailPages=[];
  const a=p[member];
  if(!a)return;
  for(const [type,title,fn] of [['spells','じゅもん',cfg.getKnownSpells],['skills','とくぎ',cfg.getKnownSkills]]){
   if(typeof fn!=='function')continue;
   const pages=groups(known(fn,a.id),ABILITY_ROWS*ABILITY_COLS);
   pages.forEach((rows,i)=>detailPages.push({type,title,rows,i,total:pages.length}));
  }
  const books=g.DQ3GrowthBooks;
  if(books&&typeof cfg.getGrowthRates==='function'){
   const rates=cfg.getGrowthRates(a.id);
   const transfer=books.transferBoost(a);
   const baseBonuses=books.totalBonuses(rates,transfer),trait=medalTrait(a.equipment);
   const gear=trait?[...trait.slice(1),trait[3],trait[4]]:[100,100,100,100,100,100,100];
   const bonuses=baseBonuses.map((v,i)=>(100+v)*gear[i]/100-100);
   // The visible stars should include the exact accessory growth trait.
   const ranks=books.displayRanks(a.job,rates,transfer,gear);
   detailPages.push({type:'growth',title:'せいちょう',rows:books.labels.map((label,i)=>({label,stars:ranks[i],bonus:Math.round(bonuses[i])})),remark:books.temperament(ranks),transfer,i:0,total:1});
  }
  const resistance=g.DQ3MedalCombat?.resistancePages(a)??[];
  resistance.forEach((v,i)=>detailPages.push({type:'resistance',title:'たいせい',...v,i,total:resistance.length}));
  if(masteryEnabled){
   const totals=(g.DQ3JobMastery?.perkRows(a)??[]).filter(p=>p.id!=='dual');
   const perkPages=groups(totals,7);
   perkPages.forEach((rows,i)=>detailPages.push({type:'perks',title:'マスターとくてん',rows,i,total:perkPages.length}));
   const pages=groups(mastery(p),3);
   pages.forEach((rows,i)=>detailPages.push({type:'mastery',title:'じゅくれんど',rows,i,total:pages.length}));
  }
 }
 function go(index){page=index;phase=detailPages[page]?.type||'detail';return changed();}
 const pageIndices=(...types)=>types.flatMap(type=>detailPages.flatMap((v,i)=>v.type===type?[i]:[]));
 // The normal A sequence includes only the FC-style base status and spell
 // lists. The two side branches are ordered outwards from base status;
 // B returns inward. Spell/skill categories switch horizontally, while
 // A/B advance/back through pages within the chosen ability list.
 const sideIndices=side=>pageIndices(...(side==='left'?['growth','resistance']:['mastery','perks']));
 const sideOf=type=>['growth','resistance'].includes(type)?'left':['mastery','perks'].includes(type)?'right':null;
 function switchMember(p,d){
  const next=Math.max(0,Math.min(p.length-1,member+d));
  if(next===member)return view();
  const type=phase,idx=noticePage()?.i??0;
  member=next;prepare(p);
  const pages=pageIndices(type);
  return go(pages.length?pages[Math.min(idx,pages.length-1)]:-1);
 }
 function switchSide(direction){
  if(phase==='detail'){
   const pages=sideIndices(direction);
   return pages.length?go(pages[0]):view();
  }
  const side=sideOf(phase);
  if(side){
   const pages=sideIndices(side),i=pages.indexOf(page)+(direction===side?1:-1);
   return i<0?go(-1):i<pages.length?go(pages[i]):view();
  }
  const pages=pageIndices(phase==='spells'?'skills':'spells');
  return pages.length?go(pages[0]):view();
 }
 function advanceAbility(){
  const pages=pageIndices(phase),i=pages.indexOf(page)+1;
  return i<pages.length?go(pages[i]):close();
 }
 function backAbility(){
  const pages=pageIndices(phase),i=pages.indexOf(page)-1;
  if(i>=0)return go(pages[i]);
  if(phase==='skills'){
   const spells=pageIndices('spells');
   if(spells.length)return go(spells[0]);
  }
  return go(-1);
 }
 const masteryEnabled=typeof cfg.getMasteryRows==='function'&&cfg.masteryEnabled!==false;
 const mastery=(p=get())=>masteryEnabled&&p[member]?(cfg.getMasteryRows(p[member].id)||[]).filter(x=>x&&typeof x.job==='string').map(x=>({
   job:x.job,label:x.label||jobLabel(x.job),unknown:x.unknown===true,rank:Math.max(0,Math.min(8,Math.trunc(Number(x.rank)||0))),
   wins:Math.max(0,Math.trunc(Number(x.wins)||0)),nextWins:Number.isFinite(x.nextWins)?Math.max(0,Math.trunc(x.nextWins)):null
 })): [];
 const allCommands=()=>[...labels,...(cfg.onBagSort?[g.DQ3ReserveBag?.sortLabel||'ふくろせいり']:[]),...(cfg.onAutoHeal?['まんたん']:[]),...(cfg.onMonsterBook?['ずかん']:[])];
 // Keep the original three-row window until the cursor goes past its last
 // row. Up collapses the extension again; no extra button or hint is drawn.
 const commands=()=>cursor<labels.length?labels.slice():allCommands();
 const collapseCommands=()=>{cursor=Math.min(cursor,labels.length-1);};
 function get(){return members(cfg.getParty?.()||[]);}
 function view(){const shown=noticePage();return {phase,mode:phase,cursor,member,party:get(),commands:commands(),
  ...(shown?{detailPage:{...shown,rows:shown.rows.map(r=>typeof r==='string'?r:{...r})}}:{}),
  ...(masteryEnabled?{masteryEnabled:true,masteryRows:phase==='mastery'?shown.rows.map(r=>({...r})):[]}:{}),order:[...chosen],error,onlyHero};}
 function changed(){cfg.onChange?.(view());return view();}
 function open(){phase='menu';cursor=member=0;page=-1;detailPages=[];chosen=[];error='';onlyHero=false;return changed();}
 function close(back=false){phase='closed';cfg.onClose?.(back);return changed();}
 function doOrder(p){
  if(chosen.length<p.length)return changed();
  const first=[...chosen];
  if(cfg.onReorder?.(first)===false){error='この　ならびかたには　できない。';phase='notice';return changed();}
  phase='orderComplete';return changed();
 }
 const confirm=()=>cfg.onSound?.('confirm');
 function input(k){
  const p=get(),n=p.length;
  if(phase==='closed')return view();
  if(phase==='notice'||phase==='orderComplete'){
   if(k==='b'&&cfg.stepBack){phase='menu';collapseCommands();chosen=[];error='';return changed();}
   if(k==='a'||k==='b'){if(k==='a')confirm();return close();}
   return view();
  }
  if(phase==='menu'){
   if(k==='b')return close(cfg.stepBack===true);
   if(k==='right'&&typeof cfg.onSettings==='function'){cfg.onSettings();return view();}
   if(k==='up'||k==='down'){cursor=Math.max(0,Math.min(allCommands().length-1,cursor+(k==='up'?-1:1)));return changed();}
   if(k!=='a'||!n)return view();
   confirm();member=0;
   const commanded=commands()[cursor];
   if(commanded==='ずかん'){const from=cursor;collapseCommands();if(cfg.onMonsterBook()===false)cursor=from;return view();}
   if(commanded==='ふくろせいり'||commanded==='まんたん'){
    const lines=(commanded==='ふくろせいり'?cfg.onBagSort?.():cfg.onAutoHeal?.())||['なにも　おこらなかった。'];
    error=lines;phase='notice';return changed();
   }
   if(cursor===0)phase='member';
   else if(cursor===1)phase='summary';
   else if(n===1){error=p[0].name+'には　なかまが　いません。';phase='notice';}
   else{phase='order';chosen=[];onlyHero=cfg.heroFirst===true;if(onlyHero){chosen=[p.find(a=>a.job==='hero')?.id||p[0].id];member=p.findIndex(a=>a.id!==chosen[0]);}}
   return changed();
  }
  if(reading()){
   if(k==='b'){
    const side=sideOf(phase);
    if(side)return switchSide(side==='left'?'right':'left');
    if(phase==='spells'||phase==='skills')return backAbility();
    // FC Rev0A: leaving the base status detail plays the normal decision cue.
    // Other back navigation (including extension pages) remains silent.
    confirm();
    if(!detailPages.length&&cfg.stepBack!==true)return close();
    phase='member';return changed();
   }
   if(k==='a'){
    confirm();
    if(phase==='spells'||phase==='skills')return advanceAbility();
    const spells=pageIndices('spells');
    return spells.length?go(spells[0]):close();
   }
   if(!detailPages.length&&cfg.stepBack!==true&&['up','left','right','down'].includes(k))return close();
   if(k==='up'||k==='down')return switchMember(p,k==='up'?-1:1);
   if(k==='left'||k==='right')return switchSide(k);
   return view();
  }
  if(k==='b'&&cfg.stepBack){
   if(phase==='summary'||phase==='member'||phase==='order'&&chosen.length<=(onlyHero?1:0)){phase='menu';chosen=[];return changed();}
  }
  if(phase==='summary'){if(k==='a'||k==='b'){if(k==='a')confirm();return close();}return view();}
  if(!n)return close();
  if(k==='b'){
   if(phase==='order'&&chosen.length>(onlyHero?1:0)){const id=chosen.pop();member=p.findIndex(a=>a.id===id);return changed();}
   chosen=[];return close();
  }
  if(k==='up'||k==='down'){
   const d=k==='up'?-1:1;
   for(let i=member+d;i>=0&&i<n;i+=d){
    if(phase!=='order'||!chosen.includes(p[i].id)){member=i;break;}
   }
   return changed();
  }
  if(k!=='a')return view();
  if(phase==='member'){confirm();prepare(p);return go(-1);}
  if(phase==='order'&&p[member]&&!chosen.includes(p[member].id)){
   confirm();chosen.push(p[member].id);
   member=p.findIndex(a=>!chosen.includes(a.id));
   return doOrder(p);
  }
  return view();
 }
 function draw(ctx,api){
  const p=get(),n=p.length,a=p[member], w=api.windowBox,t=api.text,c=api.cursor||(()=>{});
  const tile=api.tile||((id,x,y)=>g.DQ3GFX?.drawTile(ctx,id,x,y));
  if(phase==='closed'||!n)return;
  if(!reading()){
   const [x,y,width]=box.menu;const options=commands();w(x,y,width,16+16*options.length,'つよさ');
   options.forEach((name,i)=>t(name,56,64+i*16));c(48,64+cursor*16);
  }
  if(noticePage()&&reading()&&a){
   const v=noticePage();
   w(32,32,192,['mastery','growth','resistance','perks'].includes(phase)?176:112,a.name);
   t(v.title,48,48);
   if(v.total>1){
    const now=fmt(v.i+1,1),total=fmt(v.total,1);
    const x=208-8*(now.length+1+total.length),slash=x+now.length*8;
    t(now,x,48);t(total,slash+8,48);
    ctx.fillStyle='#fff';
    for(let j=0;j<6;j++)ctx.fillRect(slash+6-j,49+j,1,1);
   }
   if(!v.rows.length)t(phase==='mastery'?'まだ　きろくが　ありません。':phase==='perks'?'まだ　とくてんは　ありません':'おぼえていません。',48,80);
   if(phase==='mastery'){
    // Vertical input now changes party member. Display the full progress of
    // every known job directly instead of requiring a selected mastery row.
    const brief={attack:'こうげき',defense:'しゅび',critical:'かいしん',death:'そくし',agility:'すばやさ',luck:'うん',magic:'まりょく',healing:'かいふく',breath:'いき',mp:'ＭＰ',metal:'ぞくせい',element:'ぞくせい'};
    v.rows.forEach((r,i)=>{
     const y=64+i*48;
     t(Array.from(r.label).slice(0,9).join(''),48,y);
     for(let j=0;j<8;j++)star(ctx,144+j*8,y,j<r.rank);
     if(r.unknown)return;
     t('しょうり：'+fmt(r.wins,5),48,y+16);
     t(r.rank>=8?'マスター':r.nextWins==null?'つぎ：－':'つぎ：'+fmt(r.nextWins,5),144,y+16);
     const perk=(g.DQ3JobMastery?.jobPerkRows(r.job)||[]).filter(p=>p.id!=='dual');
     if(perk.length)t(perk.map(p=>brief[p.id]+(p.minus?'－':'＋')+fmt(p.value,1)+'%').join(' '),48,y+32);
    });
   }else if(phase==='perks'){
    v.rows.forEach(({label,value,minus},i)=>{
     const y=72+i*16;t(label,48,y);
     ctx.fillStyle='#fff';ctx.fillRect(155,y+3,5,1);if(!minus)ctx.fillRect(157,y+1,1,5);
     t(fmt(value,3)+'%',168,y);
    });
    t('てんしょくしても　ゆうこう',48,192);
   }else if(phase==='resistance'){
    if(g.DQ3MedalCombat?.masteredMetal(a)||g.DQ3JobMastery?.perk(a,'death'))star(ctx,81,48,true);
    t(v.caption,48,64);
    t('ごうけい',128,72);t('そうび',176,72);
    v.rows.forEach(({label,total,bonus},i)=>{
     const y=88+i*12;t(label,48,y);
     t(fmt(total,3)+'%',128,y);
     if(bonus){
      ctx.fillStyle='#fff';ctx.fillRect(169,y+3,5,1);ctx.fillRect(171,y+1,1,5);
     }
     t(fmt(bonus,3)+'%',176,y);
    });
    t(v.i===0?'いちじこうかは　のぞく':'うんのよさは　のぞく',48,194);
   }else if(phase==='growth'){
    t(v.transfer?'ほせい':'ほん',v.transfer?176:184,48);
    v.rows.forEach(({label,stars,bonus},i)=>{
     const y=64+16*i;t(label,48,y);
     for(let j=0;j<5;j++)star(ctx,128+j*8,y,j<stars);
     if(bonus){
      ctx.fillStyle='#fff';ctx.fillRect(177,y+3,5,1);
      if(bonus>0)ctx.fillRect(179,y+1,1,5);
      t(fmt(Math.abs(bonus),2)+'%',184,y);
     }
    });
    t(v.remark,48,184);
    if(v.transfer)t('てんしょく　２０％ぞう',48,196);
   }else v.rows.forEach((label,i)=>{
    const x=48+Math.floor(i/ABILITY_ROWS)*88,y=64+(i%ABILITY_ROWS)*16;
    t(Array.from(label).slice(0,ABILITY_LABEL).join(''),x,y);
   });
  }
  if(phase==='member'||phase==='order'){
   const sy=phase==='order'?80:64,visible=phase==='order'?p.filter(v=>!chosen.includes(v.id)):p;
   w(64,sy,64,16+visible.length*16);
   visible.forEach((v,i)=>t(v.name,80,sy+16+i*16));
   const selected=visible.findIndex(v=>v.id===p[member]?.id);
   if(selected>=0)c(72,sy+16+selected*16);
  }
  if(phase==='order'||phase==='orderComplete'){
   w(128,80,80,16+n*16);
   p.forEach((_,i)=>{
    t(fmt(i+1,1),144,96+i*16);
    const v=p.find(q=>q.id===chosen[i]);if(v)t(v.name,160,96+i*16);
   });
  }
  if(phase==='summary'){
   const wide=p.some(q=>q.thirdWorldUnlocked===true||q.level>99||q.stats.maxHp>999&&q.stats.maxHp<=9999), step=wide?48:40;
   const start=wide?Math.max(8,224-width(n,true)):[0,112,80,64,32][n];
   w(start,48,width(n,wide),96);
   const lines=['H','M'];
   p.forEach((q,i)=>{
    const x=start+(n===1?16:8)+i*step;t(q.name,x,64);
    lines.forEach((label,j)=>{
     const y=80+j*32;
     t(label+fmt(q.stats[j?'mp':'hp'],wide&&!j?4:3),x,y);
     t('ーーー',x+8,y+8);
     t(fmt(q.stats[j?'maxMp':'maxHp'],wide&&!j?4:3),x+8,y+16);
    });
   });
  }
  if(phase==='detail'&&a){
   const s=a.stats,wide=a.thirdWorldUnlocked===true||a.level>99||s.maxHp>999&&s.maxHp<=9999;
   if(a.personality){w(32,16,128,32);t('せいかく：'+a.personality,40,32);}
   w(...box.gold);t('G',168,32);t(fmt(api.gold?.()??cfg.getGold?.(),5),176,32);
   w(...box.detail,a.name);const job=jobLabel(a.job);t(job,job.length>6?48:56,64);
   t('せいべつ：'+(a.sex==='female'?'おんな':'おとこ'),40,80);
   t('レベル：'+fmt(a.level,wide?3:2),48,96);t('HP：'+fmt(s.hp,wide?4:3),48,112);t('MP：'+fmt(s.mp,3),48,128);
   w(...box.numbers);
   // The original status window uses the katakana カ, not the kanji 力.
   const rows=[['ちから：','str',3],['すばやさ：','agi',3],['たいりょく：','vit',3],['かしこさ：','int',3],['うんのよさ：','luck',3],['さいだいHP：','maxHp',3],['さいだいMP：','maxMp',3],['こうげきカ：','attack',3],['しゅびカ：','defense',3]];
   rows.forEach(([label,key,n],i)=>{
    if(wide)n=4;
    t(label,208-8*(n+Array.from(label).length),64+i*16);
    t(fmt(s[key],n),208-8*n,64+i*16);
   });
   // Rev0A experience label is a pure E and a separate X, not the edge E.
   tile(0x89,128,208);tile(0x67,136,208);tile(0x74,144,208);
   t(fmt(s.exp,wide?8:7),152,208);
   w(...(wide?[16,144,96,80]:box.equipment));
   equipmentLines(a.equipment).forEach((item,i)=>{
    const y=160+i*16;
    // $61 combines the equipped indicator with the left frame. Replace that
    // border tile; don't insert it as a text character inside the window.
    tile(0x61,wide?16:32,y);
    t(Array.from(item).slice(0,wide?9:7).join(''),wide?32:48,y,true);
   });
  }
  if(phase==='notice'){w(48,144,160,80);(Array.isArray(error)?error:[error]).forEach((line,i)=>t(line,56,160+16*i));}
 }
 return Object.freeze({input,open,view,draw,close});
}
const api=Object.freeze({create,drawHud,labels,members,width,equipmentLines,medalGrowth,medalPersonality:item=>Object.hasOwn(medalTraits,item)?medalTraits[item][0]:null});
g.DQ3FieldStatus=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
