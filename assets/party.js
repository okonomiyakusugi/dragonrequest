/* FC Rev 0A, Luida's downstairs counter. Reconstructed flow; no ROM runtime.
 * For evidence, supported scope and adapter interface see PARTY_NOTES.md. */
(function(g){
'use strict';
const JOBS={hero:'ゆうしゃ',warrior:'せんし',fighter:'ぶとうか',mage:'まほうつかい',cleric:'そうりょ',merchant:'しょうにん',jester:'あそびにん',sage:'けんじゃ','monster-wrangler':'まものつかい',thief:'とうぞく',...g.DQ3JobMastery?.advancedLabels};
const SEED=[
 {id:'staron',name:'スタロン',job:'warrior',sex:'male',level:1,stats:{str:10,agi:2,vit:8,int:1,luck:2,hp:17,mp:0,maxHp:17,maxMp:0,attack:10,defense:5,exp:0},equipment:['ぬののふく']},
 {id:'marin',name:'マーリン',job:'mage',sex:'male',level:1,stats:{str:2,agi:5,vit:2,int:10,luck:2,hp:8,mp:10,maxHp:8,maxMp:10,attack:2,defense:6,exp:0},equipment:['ぬののふく']},
 {id:'aran',name:'アラン',job:'cleric',sex:'male',level:1,stats:{str:3,agi:4,vit:3,int:9,luck:3,hp:9,mp:9,maxHp:9,maxMp:9,attack:3,defense:6,exp:0},equipment:['ぬののふく']},
];
// FC Rev 0A: three independent, four-entry pools in the original job order.
const STARTER_NAMES=[
 ['ライアス','ベンハ','スタロン','ハンソロ'],
 ['マーリン','キッド','イリア','ロミオ'],
 ['エルシト','スミス','アラン','ニコライ'],
];
function starterRoster(random=Math.random){
 return SEED.map((c,i)=>({...c,name:STARTER_NAMES[i][Math.floor(random()*256)&3]}));
}
const WINDOWS={
 dialogue:{x:48,y:144,w:160,h:80},menu:{x:144,y:48,w:96,h:64},yesNo:{x:160,y:48,w:48,h:48},
 roster:{x:32,y:32,w:192,h:112},party:{x:160,y:48,w:64,h:48},detail:{x:32,y:32,w:192,h:192},
};
const copy=x=>JSON.parse(JSON.stringify(x));
const number=n=>Number.isInteger(n)&&n>=0?n:null;
function char(c){
 if(!c||typeof c.id!=='string'||!c.id||typeof c.name!=='string'||!c.name.trim()||!Object.hasOwn(JOBS,c.job))throw new TypeError('Invalid party character');
 const statKeys=['str','agi','vit','int','luck','hp','mp','maxHp','maxMp','attack','defense','exp'];
 const stats=Object.fromEntries(statKeys.map(k=>[k,number(c.stats?.[k])]));
 const strings=a=>a.filter(x=>typeof x==='string'&&x.length<=24).slice(0,8);
 const equipment=Array.isArray(c.equipment)?strings(c.equipment):[];
 const items=Array.isArray(c.items)?strings(c.items):equipment.slice();
 const condition=['poison','paralyzed','dead','norm','normal','confused','curse'].includes(c.condition)?c.condition:null;
 const equippedSlots=Array.isArray(c.equippedSlots)?c.equippedSlots.filter(i=>Number.isInteger(i)&&i>=0&&i<items.length).slice(0,8):undefined;
 const spells=Array.isArray(c.spells)?[...new Set(c.spells.filter(x=>typeof x==='string'&&x.length<=24))].slice(0,128):undefined;
 const retainedSpells=Array.isArray(c.retainedSpells)?[...new Set(c.retainedSpells.filter(x=>typeof x==='string'&&x.length<=24))].slice(0,128):undefined;
 const retainedSkills=Array.isArray(c.retainedSkills)?[...new Set(c.retainedSkills.filter(x=>typeof x==='string'&&x.length<=40))].slice(0,256):[];
 const careerGrowthJob=Object.hasOwn(JOBS,c.careerGrowthJob)?c.careerGrowthJob:null;
 const careerSpells=Array.isArray(c.careerSpells)?[...new Set(c.careerSpells.filter(x=>typeof x==='string'&&x.length<=24))].slice(0,128):[];
 const vocationLicenses=g.DQ3JobMastery?.cleanLicenses(c.vocationLicenses)||[];
 return {id:c.id,name:c.name,job:c.job,sex:c.sex==='female'?'female':'male',level:number(c.level)||1,stats,equipment,items,condition,equippedSlots,spells,...(retainedSkills.length?{retainedSkills}:{}),...(careerGrowthJob?{careerGrowthJob,careerSpells,vocationLicenses}:{}),...(c.jobChanged?{jobChanged:true,retainedSpells:retainedSpells||[]}:{} )};
}
const message={
 601:[['＊「ここは　ルイーダのみせ。'],['＊「たびびとたちが','なかまをもとめて　あつまる','であいと　わかれの　さかばよ。']],
 602:[['＊「なにを　おのぞみかしら？']],
 603:[['＊「あら　そんなに　ぞろぞろ','おなかまが　いるのに？'],['＊「だれかと　わかれないかぎり','あたらしいなかまは','くわえられないわ。']],
 604:[['＊「でも　あなたには','なかまにできるひとが','ひとりも　いなくてよ。'],['＊「２かいの　とうろくじょで','なかまに　したいひとを','とうろくしてから　またきてね。']],
 605:[['＊「だれを　なかまに　くわえるの？']],
 606:[['＊「このめいぼに　いないひとを','なかまに　したいのなら','さきに　２かいに　いくといいわ。'],['＊「とうろくじょに　いけば','おのぞみのひとを　めいぼに','かきこんでくれるわよ。']],
 607:[['＊「{name}を　なかまに','くわえるのね。　わかったわ。'],['＊「{name}さーん！','{hero}さんが　およびよー！'],['{name}が　なかまに　くわわった。']],
 608:[['＊「わかれるって……だれと？','{hero}さんは　いま','ひとりぼっちでしょう？']],
 609:[['＊「だれと　わかれるの？']],
 610:[['＊「あら　やめるの？','それがいいかも　しれないわね。']],
 611:[['＊「{name}と　わかれるのね？']],
 612:[['＊「あらいやだ。','じぶんとは　わかれられないわよ。']],
 613:[['＊「{name}さん','しばらく　おやすみだわよ。']],
 614:[['＊「ほかにごようは？']],
 615:[['＊「じゃ　またいらしてね。']],
 658:[['{hero}は','{name}と　わかれた。']],
 659:[['{hero}たちは','{name}と　わかれた。']],
 660:[['＊「だったら　わるいけどできないわ。','きろくしてもいい　じょうたいに','してから　また　いらしてね。']],
 664:[['＊「だれのことを　みるのかしら？']],
 665:[['＊「あら　めいぼには　だれも','とうろくされては　いないわよ。'],['＊「２かいの　とうろくじょで','なかまに　したいひとを','とうろくしてから　またきてね。']],
 517:[['＊「じゃあ　ねんのため　いまの','じょうたいを　ぼうけんのしょに','きろくするわね？']],
};
const main=['なかまを　くわえる','なかまと　わかれる','めいぼを　みる'].map((label,id)=>({id:['join','leave','list'][id],label}));
const yesNo=[{id:'yes',label:'はい'},{id:'no',label:'いいえ'}];
function create(cfg={}){
 const hero=char({...{id:'hero',name:'ああああ',job:'hero',level:1,sex:'male'},...cfg.hero});
 const roster=(cfg.roster??SEED).map(char);
 const byID=new Map([[hero.id,hero]]);
 for(const c of roster){if(byID.has(c.id)||c.job==='hero')throw new TypeError('Duplicate or hero companion');byID.set(c.id,c);}
 let party=(cfg.party??[hero.id]).slice(),state;
 if(!party.length||cfg.allowHeroReserve!==true&&!party.includes(hero.id)||party.length>4||new Set(party).size!==party.length||party.some(id=>!byID.has(id)))throw new TypeError('Invalid party order');
 const snapshot=()=>copy({hero,roster,party});
 const free=()=>[...(cfg.allowHeroReserve===true?[hero]:[]),...roster].filter(c=>!party.includes(c.id));
 const choiceChar=c=>({id:c.id,label:c.name,character:copy(c),jobLabel:JOBS[c.job],sexLabel:c.sex==='female'?'おんな':'おとこ'});
 const cycleGreeting=[['＊「あら　あなたを　まっていたわ。'],['　　あなたの　なかまに　なりたい','　　ひとが　たくさん　いるわよ。'],['　　なつかしい　かおも','　　みえるわね。」']];
 const fmt=(id,name='')=>(id===601&&cfg.nextCycle===true?cycleGreeting:message[id]).map(page=>page.map(row=>row.replaceAll('{hero}',byID.get(party[0]).name).replaceAll('{name}',name)));
 const stateBase=(mode,id,name)=>({mode,messageId:id??null,lines:id?fmt(id,name)[0]:[],choices:[],cursor:-1,context:null});
 function view(){const {after,onA,onB,...out}=state;return copy(out);}
 function signal(){cfg.onChange?.(view(),snapshot());return view();}
 function close(){state={...stateBase('closed'),window:null};return signal();}
 function say(id,after,name='',context=null){
   const pages=fmt(id,name);
   if(id===607&&/^allstar-(?:1|2|4|5|6|7|8|9|10|11)-[0-2]$/.test(context||'')){
     pages.push([name+'は　ふと　なつかしさを','おぼえたようだった。'],
       ['＊「ふしぎだな。はじめて','　　あった　はずなのに','　　おまえを　しっている。']);
   }
   if(id===607&&context==='allstar-secret-6')pages.push(['ターニア「おにいちゃん。','　　わたしも　みんなの','　　やくに　たてるといいな。']);
   state={...stateBase('dialogue',id,name),pages,page:0,after,context,window:WINDOWS.dialogue};return signal();
 }
 function choices(mode,id,items,layout,onA,onB,context=null,name='',first=0){
   state={...stateBase(mode,id,name),choices:items,cursor:items.length?first:-1,onA,onB,context,window:mode==='leave'?{...WINDOWS[layout],h:16+16*items.length}:WINDOWS[layout]};return signal();
 }
 function ask(mode,id,onYes,onNo,context=null,subject=''){
   return choices(mode,id,yesNo,'yesNo',i=>i==='yes'?onYes():onNo(),onNo,context,subject);
 }
 function more(extra=[]){
   if(!extra.length)return ask('more',614,menu,farewell);
   state={...stateBase('more',614),lines:[...extra,...fmt(614)[0]],choices:yesNo,cursor:0,onA:i=>i==='yes'?menu():farewell(),onB:farewell,window:WINDOWS.yesNo};
   return signal();
 }
 function farewell(){return say(615,close);}
 function menu(){return choices('menu',602,main,'menu',selectMenu,farewell);}
 function save(action,yes){
   return ask('save',517,()=>{
     let result;
     try{result=cfg.onSave?.(snapshot(),{source:'luida',action});}catch{result=false;}
     // The game's state machine is synchronous. The browser adapter owns persistence.
     if(result===false||result?.then)return say(660,close);
     return yes();
   },()=>say(660,close),action);
 }
 function selectMenu(id){
   if(id==='join'){
     if(party.length>=4)return say(603,more);
     if(!free().length)return say(604,more);
     return save(id,joinList);
   }
   if(id==='leave'){
     if(party.length===1)return say(608,more);
     return save(id,leaveList);
   }
   if(!free().length)return say(665,more);
   return save(id,inspectList);
 }
 function joinList(){
   return choices('join',605,[...free().map(choiceChar),{id:null,label:'そのたのひと'}],'roster',
    id=>id===null?say(606,more):join(id),more);
 }
 function join(id){
   const c=byID.get(id);
   return say(607,more,c.name,id);
 }
 function leaveList(){
   const members=party.map(id=>byID.get(id)).map(choiceChar);
   // The hero remains visible in the selection, but cannot be removed.
   return choices('leave',609,members,'party',id=>{
     const c=byID.get(id);
     return ask('leave-confirm',611,()=>id===hero.id&&cfg.allowHeroReserve!==true?say(612,more):say(613,()=>{
       const count=party.length;
       party=party.filter(k=>k!==id);
       return more(fmt(count===2?658:659,c.name)[0]);
     },c.name),()=>say(610,more),id,c.name);
   },()=>say(610,more));
 }
 function inspectList(){
   return choices('list',664,free().map(choiceChar),'roster',id=>{
     state={...stateBase('detail'),character:copy(byID.get(id)),context:id,window:WINDOWS.detail};
     return signal();
   },more);
 }
 function input(key){
   if(state.mode==='closed')return view();
   if(state.mode==='detail'){
     if(key==='b'&&cfg.stepBack){const id=state.context;inspectList();state.cursor=Math.max(0,state.choices.findIndex(x=>x.id===id));return signal();}
     return key==='a'||key==='b'?more():view();
   }
   if(state.mode==='dialogue'){
     if(key!=='a'&&key!=='b')return view();
     if(state.page+1===state.pages.length)return state.after();
     const p=++state.page;state.lines=state.pages[p];
     // The joining notice is observable only after the companion is added.
     if(state.messageId===607&&p===2){
       const c=free().find(x=>x.id===state.context);
       if(c&&party.length<4)party=[...party,c.id];
     }
     return signal();
   }
   if(key==='a')return state.choices.length?state.onA(state.choices[state.cursor].id):view();
   if(key==='b')return state.onB();
   const paged=['join','list'].includes(state.mode)&&state.choices.length>6;
   const next=paged&&['left','right'].includes(key)?Math.max(0,Math.min(state.choices.length-1,state.cursor+(key==='left'?-6:6))):state.cursor+(key==='up'?-1:key==='down'?1:0);
   if(next>=0&&next<state.choices.length&&next!==state.cursor){state.cursor=next;return signal();}
   return view();
 }
 function open(){return state.mode==='closed'?say(601,menu):view();}
 state={...stateBase('closed'),window:null};
 return {open,close,input,view,snapshot};
}
g.DQ3Party=Object.freeze({create,starterRoster,WINDOWS:copy(WINDOWS),JOBS:{...JOBS}});
})(globalThis);
