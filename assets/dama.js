/* FC Rev0A Dama shrine. Host owns roster writes and save policy. */
((g)=>{'use strict';
const BOOK='さとりのしょ';
const JOBS={hero:'ゆうしゃ',warrior:'せんし',cleric:'そうりょ',mage:'まほうつかい',fighter:'ぶとうか',merchant:'しょうにん',jester:'あそびにん',sage:'けんじゃ','monster-wrangler':'まものつかい',thief:'とうぞく'};
const ordinary=['warrior','cleric','mage','fighter','merchant'];
const text={
588:[['＊「いにしえの　じくうしの','　　ちからは　そなただけのもの。','　　ほかのしょくには　つけぬ。」']],
577:[['＊「ここは　てんしょくの　しんでん。','　　しょくぎょうを　かえたいものが','　　くるところじゃ。'],['＊「てんしょくを　ごきぼうかな？']],
578:[['＊「どなたの　しょくぎょうを','　　かえたいのじゃ？']],
579:[['＊「おろかものめ！','　　ゆうしゃを　やめたいというか？','　　それだけは　ならんっ！']],
580:[['＊「なんと　{name}は　まだ','　　いちにんまえの{job}に','　　なってないというに……。'],['＊「みじゅくものの　ぶんざいで','　　もう　しょくを　かえたいとは','　　なにごとじゃ！']],
581:[['＊「{name}が　なりたいのは','　　どの　しょくぎょう　じゃな？']],
582:[['＊「ばかめ！','　　それなら　もう　なっておるでは','　　ないかっ！']],
583:[['＊「{name}は　{job}に','　　なりたいともうすか？']],
584:[['＊「いちど　レべル１に　もどり','　　しゅぎょうを　しなおすかくごも','　　おありじゃな？']],
585:[['＊「よろしい。','　　では　いまから　{name}は','　　{job}じゃ！']],
586:[['＊「さあ　ゆくがよい。']],587:[['＊「そうか。　てんしょくを','　　せぬのじゃな？','　　それも　よかろう。']],
666:[['＊「たわけが！　{name}は　いま','　　しんでおるでは　ないか！']],
516:[['＊「よろしい。　では　おぬしに','　　かつをいれて　しんぜよう。'],['＊「かーーーーっ']],515:[['{name}は　さとりをひらいて','けんじゃに　なった。']]
};
const matches=(room,x,y,dir)=>(room==='r51'||room===51)&&x===13&&y===14&&dir==='up';
const reject=(row,mode={})=>row?.job==='chronomancer'?588:!row?579:mode.enabled!==true&&(row.id==='hero'||row.job==='hero')?579:row.condition==='dead'||row.status==='dead'||(row.hp??row.stats?.hp)===0?666:mode.enabled!==true&&(row.level||1)<20?580:null;
const extra=['monster-wrangler','thief'];
const basic=['warrior','fighter','mage','cleric','dancer','thief','monster-wrangler','merchant','jester'];
const advanced=['battle-master','sage','armamentalist','paladin','ranger','superstar'];
// The ancient sacred stone eases the entry threshold to an advanced
// vocation by one star. It never writes mastery wins or grants perks.
// Special licenses and the vocational hero retain their modern rules.
const eligible=(api,job,wins,ancient=false)=>{
 if(api.eligible(job,wins))return true;
 if(!ancient||!advanced.includes(job))return false;
 if(job==='sage'&&api.info('jester',wins?.jester)?.rank>=7)return true;
 const req=api.config[job]?.requirements;
 return !!req?.length&&req.every(id=>api.info(id,wins?.[id])?.rank>=7);
};
const jobLabel=job=>JOBS[job]||g.DQ3JobMastery?.config?.[job]?.label||'';
const choices=(row,hdJobs=false,mastery={})=>{
 if(reject(row,mastery))return [];
 const api=g.DQ3JobMastery;
 if(mastery.enabled!==true||!api)return [...ordinary,...(hdJobs?extra:[]),...(row.job==='jester'||row.items?.includes(BOOK)?['sage']:[])];
 const wins=mastery.wins??row.masteryWins??{},licenses=api.cleanLicenses(row.vocationLicenses);
 return [...basic,...advanced.filter(job=>eligible(api,job,wins,mastery.ancient)||job==='sage'&&row.items?.includes(BOOK)),
  ...(row.id==='hero'?['hero']:api.eligible('vocation-hero',wins)?['vocation-hero']:[]),
  ...Object.keys(api.hiddenItems).filter(k=>licenses.includes(k)||(row.items?.includes(api.hiddenItems[k])&&(k!=='zenithian'||api.eligible(k,wins))))];
};
const half=n=>Math.max(0,Math.floor((Number(n)||0)/2));
function resetStats(row,next){
 const s0=row.stats||row,stats={...s0};
 for(const n of ['str','agi','vit','int','luck','maxHp','maxMp','mp'])stats[n]=half(s0[n]);
 if(extra.includes(next)||advanced.includes(next)||next==='zenithian'){
  const starter=g.DQ3Levels?.sample(next,1)?.[6]||0;
  stats.maxMp=Math.max(stats.maxMp,starter);stats.mp=Math.min(stats.maxMp,Math.max(stats.mp,starter));
 }
 stats.maxHp=Math.max(1,stats.maxHp);stats.hp=stats.maxHp;stats.exp=0;stats.attack=stats.str;stats.defense=half(stats.agi);
 return stats;
}
function promote(row,next,known=[],hdJobs=false,mastery={}){
 const blocked=reject(row,mastery);if(blocked)return {ok:false,messageId:blocked};
 if(next===row.job)return {ok:false,messageId:582};
 if(!choices(row,hdJobs,mastery).includes(next))return {ok:false,messageId:587};
 if(mastery.enabled===true){
  const api=g.DQ3JobMastery,inv=g.DQ3FieldInventory,licenses=api.cleanLicenses(row.vocationLicenses);
  const item=next==='sage'&&!eligible(api,next,mastery.wins??row.masteryWins??{},mastery.ancient)?BOOK:Object.hasOwn(api.hiddenItems,next)&&!licenses.includes(next)?api.hiddenItems[next]:null;
  const hand=inv.canonicalBag(row);
  if(item){
   const idx=hand.items.indexOf(item);if(idx<0)return {ok:false,messageId:587};
   Object.assign(hand,inv.removeBagSlot(hand,idx));if(Object.hasOwn(api.hiddenItems,next))licenses.push(next);
  }
  hand.equippedSlots=hand.equippedSlots.filter(i=>inv.canEquip(hand.items[i],next,hand.sex,hand.id));hand.equipment=hand.equippedSlots.map(i=>hand.items[i]);
  const uniq=x=>[...new Set(x.filter(k=>typeof k==='string'&&k.length<=24))].slice(0,128);
  const {spells,...record}=hand;
  const retainedSkills=[...new Set([...(row.retainedSkills||[]),...(mastery.learnedSkills||[])].filter(x=>typeof x==='string'&&x.length<=40))].slice(0,256);
  const reset={level:1,stats:resetStats(row,next),equipment:[],equippedSlots:[]};
  return {ok:true,consume:!!item,record:{...record,...reset,job:next,jobChanged:true,vocationLicenses:licenses,
    careerGrowthJob:next,retainedSkills,retainedSpells:uniq([...(row.retainedSpells||[]),...known]),
    careerSpells:uniq([...(row.careerSpells||[]),...(mastery.learned||[])])}};
 }
 const stats=resetStats(row,next);
 const items=[...(row.items||[])],consume=next==='sage'&&row.job!=='jester';
 if(consume)items.splice(items.indexOf(BOOK),1);
 const retainedSpells=[...new Set([...(row.retainedSpells||[]),...(row.spells||[]),...known].filter(x=>typeof x==='string'))].slice(0,128);
 const retainedSkills=[...new Set([...(row.retainedSkills||[]),...(mastery.learnedSkills||[])].filter(x=>typeof x==='string'&&x.length<=40))].slice(0,256);
 const {spells,...base}=row;
 return {ok:true,consume,record:{...base,id:row.id,job:next,careerGrowthJob:next,level:1,stats,items,equipment:[],equippedSlots:[],jobChanged:true,retainedSpells,retainedSkills}};
}
function create(cfg){
 let mode='closed',cursor=0,page=0,id=null,target=null,next=null,pages=[],after;
 const row=()=>cfg.getParty().find(a=>a.id===target);
 const mastery=()=>({enabled:cfg.mastery===true,wins:cfg.masteryWins?.(row()),ancient:cfg.ancient===true});
 const opts=()=>mode==='member'?cfg.getParty().map(a=>[a.id,a.name]):mode==='job'?choices(row(),cfg.hdJobs===true,mastery()).map(a=>[a,jobLabel(a)]):['welcome','confirm','reset'].includes(mode)?[['yes','はい'],['no','いいえ']]:[];
 const rankFor=job=>cfg.mastery===true?g.DQ3JobMastery?.info(job,mastery().wins?.[job]??row()?.masteryWins?.[job])?.rank??null:null;
 const view=()=>({mode,cursor,page,messageId:id,lines:pages[page]||[],choices:(mode==='welcome'&&page<pages.length-1?[]:opts()).map(([id,label])=>{
  const rank=mode==='job'?rankFor(id):null;return {id,label,...(rank===null?{}:{rank,mastered:rank===8})};
 }),target,next});
 function set(m,t,fn){
  mode=m;id=t;page=cursor=0;after=fn;
  let a=row(),name=a?.name||'',job=jobLabel(next||a?.job);
  pages=(text[t]||[]).map(p=>p.map(s=>s.replaceAll('{name}',name).replaceAll('{job}',job)));cfg.onChange?.();
 }
 function close(){mode='closed';cfg.onClose?.();}
 const farewell=()=>set('notice',586,close);
 const refused=n=>set('notice',n,farewell);
 function commit(){
  if(!cfg.onCommit?.({id:target,job:next}))return refused(587);
  return next==='sage'&&cfg.mastery!==true?set('notice',516,()=>set('notice',515,farewell)):set('notice',585,farewell);
 }
 function input(k){
  const rows=opts(),shown=mode==='welcome'?page===pages.length-1:true;
  if((k==='up'||k==='down')&&rows.length&&shown){cursor=Math.max(0,Math.min(rows.length-1,cursor+(k==='up'?-1:1)));cfg.onChange?.();return;}
  if(k!=='a'&&k!=='b'||mode==='closed')return;
  if(mode==='notice'||!shown){if(page+1<pages.length){cfg.onSound?.('dialogue-confirm');page++;cfg.onChange?.();}else after?.();return;}
  if(k==='b'){
   if(cfg.stepBack){
    if(mode==='reset')return set('confirm',583);
    if(mode==='confirm'){set('job',581);cursor=Math.max(0,opts().findIndex(([id])=>id===next));cfg.onChange?.();return;}
    if(mode==='job'){set('member',578);cursor=Math.max(0,cfg.getParty().findIndex(a=>a.id===target));cfg.onChange?.();return;}
    if(mode==='member'){set('welcome',577);page=pages.length-1;cfg.onChange?.();return;}
   }
   return refused(587);
  }
  if(rows[cursor])cfg.onSound?.('dialogue-confirm');
  switch(mode){
   case 'welcome': return cursor?refused(587):set('member',578);
   case 'member': {target=rows[cursor]?.[0];const n=reject(row(),mastery());return n?refused(n):set('job',581);}
   case 'job': next=rows[cursor]?.[0];return next===row()?.job?refused(582):set('confirm',583);
   case 'confirm': return cursor?refused(587):set('reset',584);
   case 'reset': return cursor?refused(587):commit();
  }
 }
 function draw({box,text,cursor:point},o={}){
  box(32,144,176,80);(o.lines||view().lines).forEach((s,i)=>text(s,40,160+i*16));
  if(o.revealChoices===false||mode==='welcome'&&page+1<pages.length)return;
  const rows=opts();if(!rows.length)return;
  const enhanced=mode==='job'&&(cfg.hdJobs===true||rows.some(([id])=>advanced.includes(id)));
  const masterList=mode==='job'&&cfg.mastery===true;
  const [x,y,w]=masterList?[112,8,128]:mode==='job'?(enhanced?[136,8,104]:[144,16,88]):mode==='member'?[160,48,64]:[160,48,48];
  const pitch=enhanced?14:16;
  const limit=masterList?8:rows.length,start=masterList?Math.min(Math.max(0,rows.length-limit),Math.max(0,cursor-limit+1)):0;
  const visible=rows.slice(start,start+limit);
  const header=masterList?8:0;
  box(x,y,w,16+header+visible.length*pitch);
  if(masterList)text('じゅく',x+w-32,y+8);
  visible.forEach(([job,label],i)=>{
   const yy=y+16+header+i*pitch;text(label,x+16,yy);
   if(masterList){const rank=rankFor(job);if(rank!==null)text((rank===8?'★':'　')+'１２３４５６７８'[rank-1],x+w-24,yy);}
  });
  point(x+8,y+16+header+(cursor-start)*pitch);
 }
 return {open(){target=next=null;set('welcome',577);},input,view,draw};
}
const api=Object.freeze({matches,reject,choices,promote,create,BOOK});
g.DQ3Dama=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
