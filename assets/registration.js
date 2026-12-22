/* FC Rev 0A: Luida's second-floor character registration. Independent UI state
 * machine, not a renderer. See REGISTRATION_NOTES.md for evidence/limits. */
(function(g){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const JOBS=[
 ['warrior','せんし'],['cleric','そうりょ'],['mage','まほうつかい'],
 ['fighter','ぶとうか'],['merchant','しょうにん'],['jester','あそびにん'],
].map(([id,label])=>({id,label}));
const EXTRA_JOBS=[{id:'monster-wrangler',label:'まものつかい'},{id:'thief',label:'とうぞく'}];
const SEX=[{id:'male',label:'おとこ'},{id:'female',label:'おんな'}];
const YN=[{id:'yes',label:'はい'},{id:'no',label:'いいえ'}];
const SEED_CHOICES=[
 ['str','ちからのたね','ちから'],
 ['agi','すばやさのたね','すばやさ'],
 ['vit','スタミナのたね','たいりょく'],
 ['int','かしこさのたね','かしこさ'],
 ['luck','ラックのたね','うんのよさ'],
].map(([id,label,stat])=>({id,label,stat}));
const CELLS_RAW=[
 ['あ','い','う','え','お','は','ひ','ふ','へ','ほ'],
 ['か','き','く','け','こ','ま','み','む','め','も'],
 ['さ','し','す','せ','そ','や',null,'ゆ',null,'よ'],
 ['た','ち','つ','て','と','ら','り','る','れ','ろ'],
 ['な','に','ぬ','ね','の','わ',null,'を',null,'ん'],
 ['っ','ゃ','ゅ','ょ','゛','゜','もどる',null,'おわり',null],
];
const GRID=CELLS_RAW.flatMap((r,y)=>r.flatMap((label,x)=>label?[{id:label,label,row:y,col:x,span:y===5&&x>=6?2:1}]:[]));
const WINDOWS={
 dialogue:{x:48,y:144,w:160,h:80},yesNo:{x:160,y:48,w:48,h:48},
 name:{x:80,y:32,w:96,h:48},kana:{x:32,y:64,w:192,h:112},
 jobs:{x:64,y:80,w:80,h:112},sex:{x:160,y:96,w:48,h:48},
 stats:{x:32,y:48,w:192,h:176},verifyPrompt:{x:48,y:16,w:128,h:32},
 verifyYesNo:{x:176,y:16,w:48,h:48},roster:{x:32,y:32,w:192,h:112},
 seedRemaining:{x:128,y:8,w:120,h:32},seedStats:{x:8,y:8,w:112,h:176},
 seedItems:{x:128,y:48,w:120,h:112},seedMessage:{x:8,y:192,w:240,h:40},
};
const M={
 588:[
  ['＊「ここは　ぼうけんしゃの','とうろくじょ。'],
  ['＊「あなたが　なかまにしたいひとを','とうろくして　さしあげましょう。'],
  ['＊「ここで　とうろくしておけば','したの　さかばで　ぼうけんに','つれだすことが　できます。'],
  ['＊「あたらしいひとを　めいぼに','とうろくしますか？'],
 ],
 589:[['＊「これいじょう　とうろくするには','だれかを　けさねばなりませんが','いいですか？']],
 590:[['＊「きが　かわりましたか。','それが　いいかもしれませんね。']],
 591:[['＊「だれを　けしますか？']],
 592:[['＊「{name}さんを　けすのですね？','けすと　２どと　かえりませんが','いいですか？']],
 593:[['＊「{name}さんは　きえました。','これで　あたらしいひとを','めいぼに　とうろくできます。']],
 594:[['＊「だれを　とうろくしますか？']],
 595:[['＊「おや？　そのひとなら','すでに　とうろくされていますが。']],
 596:[['＊「ろと！？','ロトで　ございますか！？','これは　おそれおおい！'],
      ['＊「ロトとは　かみにちかしきもの','という　いみの　ことば。'],
      ['＊「しんの　ゆうしゃのみが','そのなを　なのれるとききます。'],
      ['＊「たとえ　わたしでも','そのひとだけは','とうろく　できません。']],
 597:[['＊「おや　やめるのですね。','わかりました。']],
 598:[['＊「このひとで　いいですか？']],
 599:[['＊「べつのひとを　とうろくしますか？']],
 600:[['＊「では　あたらしいひとを','とうろくしたくなったら','また　おこしください。']],
 639:[['＊「どうぐを　もっているひとを','けすことは　できません。']],
 662:[['＊「では　いまの　じょうたいを','ぼうけんのしょに　きろくします。','いいですか？']],
 663:[['＊「もうしわけありませんが','ゆうしゃをけすことは','できません。']],
};
const statKeys=['str','agi','vit','int','luck','hp','mp','maxHp','maxMp','attack','defense','exp'];
const FIXTURES={
 'warrior:male':[[9, 2, 8, 2, 2, 17, 0, 17, 0, 9, 5, 0],['ぬののふく']],
 'warrior:female':[[9, 2, 8, 2, 3, 17, 0, 17, 0, 9, 5, 0],['ぬののふく']],
 'cleric:male':[[5, 4, 4, 8, 3, 11, 8, 11, 8, 5, 6, 0],['ぬののふく']],
 'cleric:female':[[4, 5, 4, 9, 2, 11, 9, 11, 9, 4, 6, 0],['ぬののふく']],
 'mage:male':[[2, 5, 3, 10, 2, 9, 10, 9, 10, 2, 6, 0],['ぬののふく']],
 'mage:female':[[3, 6, 2, 9, 3, 8, 9, 8, 9, 3, 7, 0],['ぬののふく']],
 'fighter:male':[[17, 10, 5, 5, 2, 12, 0, 12, 0, 17, 9, 0],['ぬののふく']],
 'fighter:female':[[16, 8, 5, 5, 1, 12, 0, 12, 0, 16, 8, 0],['ぬののふく']],
 'merchant:male':[[5, 1, 4, 6, 3, 11, 0, 11, 0, 5, 4, 0],['ぬののふく']],
 'merchant:female':[[5, 1, 6, 6, 4, 14, 0, 14, 0, 5, 4, 0],['ぬののふく']],
 'jester:male':[[4, 2, 6, 2, 9, 14, 0, 14, 0, 4, 5, 0],['ぬののふく']],
 'jester:female':[[4, 2, 6, 3, 9, 14, 0, 14, 0, 4, 5, 0],['ぬののふく']],
};
const canonical=name=>String(name).normalize('NFKC').trim().replace(/[ァ-ヶ]/g,c=>String.fromCodePoint(c.codePointAt(0)-96));
function fixture(basis){
 if(EXTRA_JOBS.some(c=>c.id===basis.job)){
  const [str,agi,vit,int,luck,hp,mp]=g.DQ3Levels.sample(basis.job,1);
  return {stats:{str,agi,vit,int,luck,hp,mp,maxHp:hp,maxMp:mp,attack:str,defense:Math.floor(agi/2)+4,exp:0},equipment:['ぬののふく'],provenance:'optional-fc-balance'};
 }
 const saved=FIXTURES[basis.job+':'+basis.sex];
 if(!saved)return {stats:Object.fromEntries(statKeys.map(k=>[k,null])),equipment:[],provenance:'unmeasured'};
 return {stats:Object.fromEntries(statKeys.map((k,i)=>[k,saved[0][i]])),equipment:saved[1].slice(),provenance:'observed-fixed-profile'};
}
function create(cfg={}){
 let roster=copy(cfg.roster??[]),serial=0;
 const capacity=Number.isInteger(cfg.capacity)&&cfg.capacity>0?cfg.capacity:11;
 let state,buf=[],grid=0,job=null,sex=null,candidate=null,seedBase=null,seedMods={},remaining=0;
 const randomSeed=cfg.seedRandom??Math.random;
 const currentRoster=()=>copy(cfg.getRoster?.()??roster);
 const currentParty=()=>[...(cfg.getParty?.()??cfg.party??[])];
 const activeBlocked=id=>currentParty().includes(id);
 const currentNames=()=>[cfg.getHeroName?.()??cfg.heroName??'ああああ',...currentRoster().map(c=>c.name)];
 const jobRows=cfg.hdJobs===true?[...JOBS,...EXTRA_JOBS]:JOBS;
 const windows=(...keys)=>keys.map(k=>({kind:k,...WINDOWS[k],...(cfg.hdJobs===true&&k==='jobs'?{x:128,y:16,h:128,w:104,pitch:14}:{})}));
 const fmt=(id,name='')=>M[id].map(page=>page.map(row=>row.replaceAll('{name}',name)));
 const base=(mode,messageId=null,lines=[],choices=[],cursor=-1,layout=[])=>({mode,messageId,lines,choices,cursor,layout});
 function view(){
   const {next,yes,no,choose,...out}=state;
   if(['name','job','sex'].includes(state.mode)){out.name=buf.join('');out.cells=GRID;out.gridCursor=grid;}
   if(['job','sex','confirm'].includes(state.mode))out.job=job;
   if(state.mode==='confirm'||state.mode==='seed')out.character=candidate;
   if(state.mode==='seed')out.remaining=remaining;
   return copy(out);
 }
 const snapshot=()=>({roster:currentRoster()});
 function signal(){cfg.onChange?.(view(),snapshot());return view();}
 function stop(){state=base('closed');return signal();}
 function say(id,next,name=''){
   const pages=fmt(id,name);
   state={...base('dialogue',id,pages[0],[],-1,windows('dialogue')),page:0,pages,next};return signal();
 }
 function ask(mode,id,yes,no,name='',layout=windows('dialogue','yesNo'),carry=[]){
   state={...base(mode,id,[...carry,...fmt(id,name).at(-1)].slice(-3),YN,0,layout),yes,no};return signal();
 }
 function select(mode,id,choices,choose,next,layout){
   state={...base(mode,id,id?fmt(id)[0]:[],choices,0,layout),choose,next};return signal();
 }
 function bye(){return say(600,stop);}
 function again(carry=[]){return ask('again',599,save,bye,'',windows('dialogue','yesNo'),carry);}
 function cancel(){return say(597,()=>again(fmt(597)[0]));}
 function save(){
   return ask('save',662,()=>{
     let ok;
     try{ok=cfg.onSave?.(snapshot(),{source:'registration'});}catch{ok=false;}
     if(ok===false||ok?.then)return bye();
     return (g.DQ3Allstars?.ordinaryCount(currentRoster())??currentRoster().length)>=capacity?full():enterName();
   },bye);
 }
 function full(){
   return ask('full',589,()=>select('delete-list',591,
     currentRoster().filter(c=>!g.DQ3Allstars?.isMember(c.id)).map(c=>({id:c.id,label:c.name,character:c})),remove,()=>say(590,bye),windows('dialogue','roster')),()=>say(590,bye));
 }
 function remove(id){
   const c=currentRoster().find(v=>v.id===id);
   if(!c)return bye();
   if(c.job==='hero'||g.DQ3Allstars?.isMember(id)||activeBlocked(id))return say(663,bye);
   if(c.equipment?.length||c.items?.length||c.inventory?.length)return say(639,bye);
   return ask('delete-confirm',592,()=>{
     let ok;
     try{ok=cfg.onDelete?.(copy(c));}catch{ok=false;}
     if(ok===false||ok?.then)return bye();
     roster=currentRoster().filter(v=>v.id!==id);
     return say(593,enterName,c.name);
   },()=>say(590,bye),c.name);
 }
 function enterName(){
   buf=[];grid=0;job=sex=candidate=seedBase=null;seedMods={};remaining=0;
   state=base('name',594,fmt(594)[0],[],-1,windows('dialogue','name','kana'));
   return signal();
 }
 function nameDone(){
   if(!buf.length)return view();
   const n=canonical(buf.join(''));
   if(n==='ろと')return say(596,()=>again(fmt(596).at(-1).slice(-2)));
   if(currentNames().some(name=>canonical(name)===n))return say(595,()=>again(fmt(595)[0]));
   return select('job',594,jobRows,id=>{
     job=id;return select('sex',594,SEX,id=>confirm(id),cancel,windows('dialogue','name','kana','jobs','sex'));
   },cancel,windows('dialogue','name','kana','jobs'));
 }
 function newID(){for(;;){const id='registered-'+(++serial);if(!currentRoster().some(x=>x.id===id)&&!currentParty().includes(id))return id;}}
 function confirm(id){
   sex=id;const basis={id:newID(),name:buf.join(''),job,sex,level:1};
   let custom=null;
   try{custom=cfg.provision?.(copy(basis));}catch{}
   candidate={...basis,...fixture(basis)};
   if(custom&&typeof custom==='object'&&!custom.then){
     if(custom.stats)candidate.stats={...candidate.stats,...custom.stats};
     if(Array.isArray(custom.equipment))candidate.equipment=custom.equipment.slice(0,8);
     candidate.provenance='adapter';
   }
   if(cfg.seedCreation===true&&typeof cfg.applyCreationSeeds==='function'){
     seedBase=copy(candidate);seedMods={};remaining=randomSeed()<1/64?6:5;
     return seedSelect(['たねを　えらんでください。']);
   }
   return finalConfirm();
 }
 function seedSelect(lines=[],at=0){
   const choices=[...(remaining?SEED_CHOICES:[]),{id:'finish',label:'おわり'}];
   state={...base('seed',null,lines,choices,Math.min(at,choices.length-1),
     windows('seedRemaining','seedStats','seedItems','seedMessage')),choose:useSeed,next:finalConfirm};
   return signal();
 }
 function useSeed(id){
   if(id==='finish')return finalConfirm();
   const seed=SEED_CHOICES.find(x=>x.id===id);
   if(!seed||remaining<=0)return view();
   const n=1+Math.floor(randomSeed()*3);
   seedMods[id]=(seedMods[id]||0)+n;
   candidate=cfg.applyCreationSeeds(copy(seedBase),{...seedMods});
   remaining--;
   return seedSelect([seed.stat+'が　'+String(n).replace(/[0-9]/g,x=>'０１２３４５６７８９'[x])+'あがった！'],state.cursor);
 }
 function finalConfirm(){
   return ask('confirm',598,()=>{
     let ok;
     try{ok=cfg.onRegister?.(copy(candidate));}catch{ok=false;}
     if(ok===false||ok?.then)return cancel();
     roster=[...currentRoster().filter(x=>x.id!==candidate.id),copy(candidate)];
     return again();
   },cancel,'',windows('stats','verifyPrompt','verifyYesNo'));
 }
 function enterCell(){
   const c=GRID[grid].id;
   if(c==='もどる'){buf.pop();return signal()}
   if(c==='おわり')return nameDone();
   if(c==='゛'||c==='゜'){
     if(!buf.length)return view();
     const mark=c==='゛'?'\u3099':'\u309a';
     const last=buf.at(-1).normalize('NFD')[0];
     const accent=(last+mark).normalize('NFC');
     if(Array.from(accent).length===1)buf[buf.length-1]=accent;
     return signal();
   }
   buf.push(c);return buf.length===4?nameDone():signal();
 }
 function moveGrid(k){
   const c=GRID[grid];
   if(k==='left'||k==='right'){
     const row=GRID.filter(v=>v.row===c.row);
     const j=row.indexOf(c)+(k==='left'?-1:1);if(j>=0&&j<row.length)grid=GRID.indexOf(row[j]);
     return signal();
   }
   const dy=k==='up'?-1:k==='down'?1:0;
   if(!dy)return view();
   for(let y=c.row+dy;y>=0&&y<CELLS_RAW.length;y+=dy){
     const match=GRID.find(v=>v.row===y&&v.col<=c.col&&v.col+v.span>c.col);
     if(match){grid=GRID.indexOf(match);break;}
   }
   return signal();
 }
 function input(k){
   if(state.mode==='closed')return view();
   if(state.mode==='name'){
     if(k==='a')return enterCell();
     if(k==='b'){if(!buf.length)return view();buf.pop();return signal();}
     return moveGrid(k);
   }
   if(state.mode==='dialogue'){
     if(k!=='a'&&k!=='b')return view();
     const p=state.page+1;
     if(p>=state.pages.length)return state.next();
     state.page=p;state.lines=state.pages[p];return signal();
   }
   if(k==='a')return state.choose?state.choose(state.choices[state.cursor].id):state.cursor?state.no():state.yes();
   if(k==='b'){
     if(cfg.stepBack&&state.mode==='sex'){const i=jobRows.findIndex(r=>r.id===job);nameDone();if(i>=0){state.cursor=i;return signal();}return view();}
     if(cfg.stepBack&&state.mode==='job'){
       state=base('name',594,fmt(594)[0],[],-1,windows('dialogue','name','kana'));
       return signal();
     }
     return state.choose?state.next():state.no();
   }
   const next=state.cursor+(k==='up'?-1:k==='down'?1:0);
   if(next>=0&&next<state.choices.length&&next!==state.cursor){state.cursor=next;return signal();}
   return view();
 }
 function open(){
   if(state.mode!=='closed')return view();
   state={...base('dialogue',588,fmt(588)[0],[],-1,windows('dialogue')),page:0,pages:fmt(588).slice(0,-1),
     next:()=>ask('register',588,save,bye,'',windows('dialogue','yesNo'),['つれだすことが　できます。'])};
   return signal();
 }
 state=base('closed');
 return {open,close:stop,input,view,snapshot};
}
g.DQ3Registration=Object.freeze({create,JOBS:copy(JOBS),WINDOWS:copy(WINDOWS),GRID:copy(GRID)});
})(globalThis);
