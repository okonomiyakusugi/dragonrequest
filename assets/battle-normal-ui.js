/* Interactive normal battles using original recovered early enemy art. */
(function(g){
'use strict';
const baseCommands=['attack','escape','defend','item'];
const caption={attack:'たたかう',spell:'じゅもん',escape:'にげる',defend:'ぼうぎょ',item:'どうぐ',skill:'とくぎ'};
const japaneseDigits=v=>String(v).replace(/[0-9]/g,n=>'０１２３４５６７８９'[Number(n)]);
// One short line; stay inside the existing FC glyph set and two-column book.
const spellHints=Object.freeze({
 holyflare:'てきぜんたいにひかり',celesheal:'ぜんいんHPとじょうたい',gigaholy:'てき１たい たいせいむし',celesguard:'じゅもんといきをはんげん',
 rura:'たたかいからにげる',hoimi:'なかまをかいふく',behoimi:'なかまをかいふく',behoim:'なかまをかいふく',
 behoma:'なかまをぜんかい',behomalar:'ぜんいんかいふく',behomazun:'ぜんいんぜんかい',
 zao:'なかまをいきかえす',zaoral:'なかまをいきかえす',zaorik:'いきかえしてぜんかい',
 kiary:'どくをけす',kiarik:'まひをなおす',mahori:'ふうじをとく',magicbarrier:'じゅもんにそなえる',
 mera:'てき１たいにほのお',merami:'てき１たいにほのお',merazoma:'てき１たいにほのお',meragaia:'てき１たいにほのお',
 gira:'てきのグループにほのお',begirama:'てきのグループにほのお',begiragon:'てきのグループにほのお',
 io:'てきぜんたいにばくは',iora:'てきぜんたいにばくは',ionazun:'てきぜんたいにばくは',iogrande:'てきぜんたいにばくは',
 hyado:'てき１たいにこおり',hyadaruko:'てきのグループにこおり',mahyado:'てきのグループにこおり',
 hyadain:'てきぜんたいにこおり',mahyadedos:'てきぜんたいにこおり',
 bagi:'てきのグループにかぜ',bagima:'てきのグループにかぜ',bagicross:'てきのグループにかぜ',bagimucho:'てきのグループにかぜ',
 dein:'てき１たいにいなずま',raidein:'てき１たいにいなずま',gigadein:'てきぜんたいにいなずま',
 dolma:'てき１たいにやみ',dolcuma:'てき１たいにやみ',dolmoa:'てき１たいにやみ',dolmadon:'てき１たいにやみ',
 sukara:'なかまのしゅびアップ',sukuruto:'ぜんいんしゅびアップ',rukani:'てきのしゅびをさげる',rukanan:'てきのしゅびをさげる',
 piorimu:'なかまをすばやく',bomios:'てきをおそくする',baikiruto:'なかまのこうげきアップ',fubahha:'いきのダメージをへらす',
 nifram:'てきをおいはらう',bashirura:'てきをふきとばす',zaki:'てき１たいをたおす',zaraki:'てきのグループをたおす',
 rariho:'てきをねむらせる',rarihoma:'てきをふかくねむらす',zameha:'なかまをおこす',medapani:'てきをこんらんさせる',
 manusa:'てきにまぼろし',mahotone:'じゅもんをふうじる',mahoutora:'てきのMPをうばう',
 megante:'いのちとひきかえ',astron:'なかまをてつにする',mahocanta:'じゅもんをはねかえす',
 moshas:'なかまにへんしん',doragoramu:'りゅうにへんしん',parupunte:'なにかがおこる',madante:'まりょくをはなつ'
});
const skillHints=Object.freeze({
 'time-wall':'１ターンぜんいんをまもる','time-bind':'てきのうごきをとめる','time-rewind':'ターンはじめのＨＰにもどす','time-door-seal':'３ターンなかまよびをふうじる',
 'zenith-slash':'ぜんたいをきりつける','zenith-wave':'てきのほじょをうちけす','zenith-protect':'１ターンぜんいんをまもる','zenith-wrath':'ぜんたい しゅびむし',
 ...Object.fromEntries(Object.entries(g.DQ3_WAR_RESEARCH?.extraLinkHints??{}).map(([id,hint])=>[id,hint.replaceAll('てきのくみ','てきのグループ').replaceAll('１くみ','１グループ')])),
 cover:'なかまをかばう',lick:'てきをひるませる',song:'ぜんいんかいふく',groom:'なかまをかいふく',
 blade:'こうげきりょくをさげる',yell:'てきをひるませる',biglick:'しゅびをさげてひるます',
 fire:'てきぜんたいにほのお',rock:'ぜんたいにいわをおとす',parabreath:'てきをまひさせる',ice:'てきぜんたいにこおり',
 sand:'てきにまぼろし',sleep:'きるとねむることがある',wind:'かぜでついげき',para:'きるとまひすることがある',assassin:'いちげきでたおすことも',
 'fighter-sweep':'てきをひるませる','fighter-roundhouse':'てきのグループをける','fighter-gale':'かぜでてき１たいをきる',
 'fighter-evade':'こうげきをかわしやすい','fighter-straight':'あたればおおダメージ',
 'fighter-vital':'いちげきでたおすことも','fighter-throw':'てきをなげとばす','fighter-flurry':'てきに４かいこうげき',
 'warrior-focus':'つぎのこうげきがつよい','warrior-recoil':'じぶんもダメージ',
 'warrior-gust':'はやくこうげき','warrior-frenzy':'てきみかたのだれかをきる',
 'warrior-double':'てき１たいを２かいきる','warrior-critical':'かいしんかミス',
 'ember-cut':'ほのおをまとってきる','lightning-cut':'いなずまできる','vacuum-cut':'かぜをまとってきる',
 gigaslash:'ぜんたいにひかりのけん',meditate:'じぶんをかいふく',
 'sword-dance':'てきに４かいこうげき','metal-cut':'メタルにダメージ',
 'sweeping-sword':'てきぜんたいをきる','heavy-cut':'つよくきりつける','flying-knee':'てきにとびひざげり',
 'sure-fist':'てきにひっちゅう','sure-critical':'かいしんのいちげき',
 'stone-shot':'ぜんたいにいしをなげる','spin-cut':'てきのグループをなぎはらう',
 'lunar-sault':'てきぜんたいをける',hustle:'ぜんいんかいふく',
 'twisted-lash':'ムチでこんらんさせる',hypnos:'ねむりとこんらんにきく','wake-up':'まひやねむりをなおす',
 'store-strength':'じぶんのちからをためる','cheer-on':'なかまのちからをためる',
 'clear-ripple':'てきのほじょをけす','clear-wave':'てきのほじょをけす',
 'sacrifice-dance':'いのちでそせい','howl-pack':'ぜんたいに４かい',
 'summon-pack':'まものが４かいこうげき','magic-focus':'じゅもんのいりょくアップ',
 'falcon-four':'てき１たいを４かいきる','mp-focus':'あとからMPをかいふく',
 'black-fog':'じゅもんをふうじる','eerie-light':'じゅもんによわくする',
 'reckless-strike':'たがいにダメージアップ','great-guard':'ダメージをおおきくへらす',
 'stand-in':'なかまぜんいんをかばう',tailwind:'いきをはねかえす',deflect:'こうげきをうけながす',
 'beast-mode':'すばやく２かいこうどう','hire-army':'ゴールドでぐんたいをよぶ',
 'love-whip':'かいじんにきくムチ','rekko-link':'ふたりでつよくきる',
 'gospel-link':'HPとじょうたいかいふく','fire-link':'じんでてきをやきつづける',
 'metal-link':'ふたりでメタルをねらう','wave-link':'てきのほじょをふうじる',
 'medroa-link':'ふたりのぜんたいじゅもん','sleep-link':'ふたりできりねむらせる',
 'gospel-sword':'きってHPとMPをすう','cross-burst':'ぜんたい',
 'lullaby-link':'ぜんたいをふかくねむらす','swift-link':'ふたりで４かいきる',
 'hero-dance':'ぜんいんこうげきアップ','super-roulette':'けいけんちとGが２ばい',
 'fairy-polka':'ぜんいんきょうかかいふく','shadow-link':'ひきつけてふいうち','mera-hurricane':'ほのおとかぜで１グループ','rose-hurricane':'ぜんたいにかぜとこんらん','holy-prayer':'しゅびとかいふくアップ','lambda-prayer':'ぜんいんをじどうかいふく'
});
function create(cfg={}){
 const HUD=g.DQ3_BATTLE_STATUS??(typeof module!=='undefined'?require('./battle-status.js'):null);
 const enemyArt=cfg.enemyArt??g.DQ3_ENCOUNTERS;
 if(!g.DQ3_WAR_RESEARCH||!enemyArt)throw new Error('Load battle-general.js and enemy art first');
 const aff=cfg.cycleBoss;
 if(aff)cfg={...cfg,encounter:g.DQ3CycleBosses.encounter(cfg.encounter,aff),rules:g.DQ3CycleBosses.rules(cfg.rules,aff)};
 const e=cfg.encounter, p=cfg.party,skills=cfg.skillsEnabled===true&&(!cfg.createModel||cfg.sharedBossCommands===true),hd=cfg.hdJobs===true&&(!cfg.createModel||cfg.sharedBossCommands===true||cfg.allowDebugSkills===true),fighterEnabled=(typeof cfg.fighterSkills==='boolean'?cfg.fighterSkills:hd)&&(!cfg.createModel||cfg.allowDebugSkills===true||cfg.allowFighterSkills===true);
 const all=e.groups.flatMap(gr=>gr.members.map((m,i)=>({id:m.id??gr.id+':'+i,group:gr.id,w:enemyArt.art[gr.id]?.w??24})));
 const gap=12, span=all.reduce((a,x)=>a+x.w,0)+gap*(all.length-1);
 let offset=Math.max(16,Math.floor((256-span)/2));
 const slots=Object.fromEntries(all.map(u=>{const v=[u.group,offset,enemyArt.art[u.group]?.baseY??120];offset+=u.w+gap;return [u.id,v];}));
 // Native layout for the measured 2 slime + crow formation.
 if(e.id==='slime-slime-crow'){slots['slime:0'][1]=88;slots['slime:1'][1]=112;slots['crow:0'][1]=136;}
 for(const [id,[x,y]] of Object.entries(e.positions??{})){
   if(slots[id]&&Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<256&&y>=0&&y<144){slots[id][1]=x;slots[id][2]=y;}
 }
 let currentSlots=slots;
 const model=(cfg.createModel??g.DQ3_WAR_RESEARCH.createBattle)({party:p,groups:e?.groups,sharedBossCommands:cfg.sharedBossCommands===true,encounterId:e.id,cycleBoss:aff,rng:cfg.rng,treasury:cfg.treasury,rules:cfg.rules,skillsEnabled:skills,hdJobs:hd,fighterSkills:fighterEnabled,debugSkillsEnabled:cfg.allowDebugSkills===true,
   nativeEnemyAI:cfg.nativeEnemyAI===true,nativeEnemyPrepare:cfg.nativeEnemyPrepare===true,nativeEnemyPositions:Object.fromEntries(Object.entries(slots).map(([id,[,x,y]])=>[id,[x,y]])),nativeEnemyWidths:Object.fromEntries(Object.entries(enemyArt.art||{}).map(([k,v])=>[k,v.w])),canEscape:cfg.canEscape,allowSpectacle:cfg.allowSpectacle,nativeAllFled:cfg.nativeAllFled===true,nativeDrops:cfg.nativeDrops,dropRng:cfg.dropRng,allowBattleReturn:cfg.allowBattleReturn,onFinish:out=>cfg.onFinish?.({...out,encounter:e.id})});
 const spellModule=!cfg.createModel&&typeof cfg.rules?.spells?.list==='function'&&typeof cfg.rules.spells.validate==='function'&&typeof cfg.rules.spells.cast==='function'?cfg.rules.spells:null;
 const spellCommand=cfg.createModel?cfg.spellCommand:spellModule&&(cfg.spellCommand??(({actor,state})=>spellModule.list(actor,state?.turn)));
 const itemModule=!cfg.createModel&&['list','targets','validate','use'].every(k=>typeof cfg.rules?.items?.[k]==='function')?cfg.rules.items:null;
 const itemCommand=cfg.createModel?cfg.itemCommand:(itemModule?(({actor})=>itemModule.list(actor,{groups:model.state().groups,encounterId:e.id})):cfg.itemCommand);
 let age=0, phase='appearance',cursor=0, target=0, actor=0, pending=[], messages=[], box=null, action=0, choiceItems=[], choiceSpells=[], spellRow=0, noSpellMp=0, itemRow=0,itemAction=0,spellHeader=false,spellEnemyTarget=false,spellTargetHeader=false,abilitySide=null;
 let dualFirst=null,dualMode=false,dualFirstRow=0,dualFirstTarget=0,dualFirstSides=false,dualFirstHadTarget=false;
 let ledgerCache=null,growthIndex=0,growthLog=[];const levelMusicFrames=136;
 const shownGrowthLevels=new Map();
 function appendGrowth(row){
   if(Number.isInteger(row.level)&&row.head&&row.id!=null)shownGrowthLevels.set(row.id,row.level);
   if(row.subject)growthLog.push(row.subject);
   growthLog.push(row.line);
 }
 const showGrowth=rows=>shownGrowthLevels.size?rows.map(a=>shownGrowthLevels.has(a.id)?{...a,level:shownGrowthLevels.get(a.id)}:a):rows;
 const subjects={},enemyNames=new Map(),nameSeries=new Map();let currentSpectacle=null;
 for(const u of p)subjects[u.id]=u.name;
 // A name's appearance order, not its current battlefield index, chooses
 // the suffix. Dead and fled enemies keep their historical letter.
 function registerEnemy(id,name){
   if(enemyNames.get(id)===name)return;
   enemyNames.set(id,name);
   const series=nameSeries.get(name)??[];
   series.push(id);nameSeries.set(name,series);
   if(series.length===1)subjects[id]=name;
   else{
     if(series.length===2&&enemyNames.get(series[0])===name)subjects[series[0]]=name+'A';
     subjects[id]=name+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(series.length-1)%26];
   }
 }
 for(const gr of e.groups)gr.members.forEach((m,j)=>registerEnemy(m.id??gr.id+':'+j,m.name??gr.name));
 const visibleGroups=(s=model.state())=>s.groups.filter(gr=>gr.remaining>0);
 const active=(s=model.state())=>s.party.filter(u=>u.hp>0&&(cfg.rules?.spells?.special?.manual(u,[...s.party,...s.groups.flatMap(gr=>gr.members)],s.turn)??true));
 const who=id=>subjects[id]||'？';
 const commandOK=op=>g.DQ3_WAR_RESEARCH.commandAllowed(cfg.rules?.commandSeal??e.id,op,active(model.state())[actor]);
 const spellbook=(s,mp)=>spellCommand?.({party:s.party,actor:mp==null?active(s)[actor]:{...active(s)[actor],mp},state:s})?.filter(v=>v&&(typeof v.id==='string'||Number.isInteger(v.id))&&typeof (v.label??v.name)==='string'&&commandOK({type:'spell',spell:v.id}))??[];
 const standardCommands=s=>spellCommand&&spellbook(s).length
  ?['attack','spell',actor===0?'escape':'defend','item']:actor===0?baseCommands:['attack','defend','item'];
 const coverTargets=(s=model.state())=>s.party.filter(u=>u.hp>0&&u.id!==active(s)[actor]?.id);
 const canCover=s=>g.DQ3_WAR_RESEARCH.knowsCover(active(s)[actor],fighterEnabled)&&coverTargets(s).length>0;
 const isLinkSkill=id=>g.DQ3_WAR_RESEARCH.isLinkSkill(id);
 const reserved=id=>pending.some(x=>g.DQ3_WAR_RESEARCH.linkIds(x).includes(id));
 // Enumerate distinct valid teams rather than permutations of the same
 // members. A uniquely determined team can be confirmed with the skill.
 const linkCombinations=(s=model.state(),id=chosenSkill?.id,selected=[])=>{
   const api=g.DQ3_WAR_RESEARCH,list=active(s),lead=list[actor];
   const pool=list.slice(actor+1).filter(v=>api.canLinkPartner(v,id,lead)&&api.linkAffordable(v,id)&&!reserved(v.id)&&!cfg.rules?.spells?.special?.immune(v,s.turn));
   const crew=selected.map(v=>pool.find(a=>a.id===v)),needed=api.linkCrewSize(id)-1;
   if(crew.some(v=>!v)||new Set(selected).size!==selected.length||crew.length>needed)return [];
   const remaining=pool.filter(v=>!selected.includes(v.id)),result=[];
   function complete(picked,at){
     if(picked.length===needed){
       if(api.distinctLinkRoles(id,[lead,...picked]))result.push(picked.map(v=>v.id));
       return;
     }
     for(let i=at;i<remaining.length;i++)complete([...picked,remaining[i]],i+1);
   }
   complete(crew,0);return result;
 };
 const linkPartners=(s=model.state(),id=chosenSkill?.id,selected=[])=>{
   const ids=new Set(linkCombinations(s,id,selected).flat().filter(v=>!selected.includes(v)));
   return active(s).filter(v=>ids.has(v.id));
 };
 const hdBook=(s=model.state())=>(hd||fighterEnabled)?g.DQ3_WAR_RESEARCH.hdSkills(active(s)[actor],{hd,fighter:fighterEnabled}).filter(v=>commandOK({type:'skill',skill:v.id})&&(!cfg.allowedSkills||cfg.allowedSkills.includes(v.id))&&(v.id!=='spectacle-show'||cfg.allowSpectacle!==false&&!cfg.createModel&&!s.groups.some(gr=>gr.members.some(m=>m.battleSpectacle||[101,111].some(id=>id===m.nativeId||id===m.monsterRecordId)||Math.max(m.nativeId??0,m.monsterRecordId??0)>=129)))&&(!isLinkSkill(v.id)||g.DQ3_WAR_RESEARCH.aliveToRepeat(active(s)[actor])&&g.DQ3_WAR_RESEARCH.linkAffordable(active(s)[actor],v.id)&&linkPartners(s,v.id).length>0)):[];
 const skillRows=(s=model.state())=>[...(skills&&canCover(s)&&commandOK({type:'cover'})?[{id:'cover',label:'かばう'}]:[]),...hdBook(s)];
 let chosenSkill=null,skillRow=0,skillHeader=false,chosenPartners=[],manualLinkCount=0;
 const currentLinkPartners=(s=model.state())=>linkPartners(s,chosenSkill?.id,chosenPartners);
 const hdTargets=(s=model.state())=>chosenSkill?.target==='ally'?s.party.filter(v=>v.hp>0):chosenSkill?.target==='group'?visibleGroups(s):visibleGroups(s).flatMap(gr=>gr.members.filter(v=>v.hp>0)).map(v=>({...v,name:who(v.id)}));
 const canRun=()=>(skills||hdBook().length>0)&&actor===0&&cfg.canEscape!==false;
 // The native commands remain the default, even on a physical-only member
 // who has learned techniques. Right can replace the selected attack or
 // spell row in place, but the row count, cursor, and other commands stay put.
 const baseActions=s=>{
   if(!skills&&!hdBook(s).length)return standardCommands(s).filter(type=>commandOK({type})&&!(type==='escape'&&e.id.startsWith('memory-guardian-')));
   const rows=['attack'];
   if(spellbook(s).length)rows.push('spell');
   return [...rows,'defend','item'].filter(type=>commandOK({type}));
 };
 const commands=s=>{
   const rows=baseActions(s);
   if(abilitySide&&skillRows(s).length&&rows.includes(abilitySide))return rows.map(v=>v===abilitySide?'skill':v);
   return rows;
 };
 const skillView=()=>['skills','coverTarget','hdTarget','linkPartner','hdNoMp','hdNoGold'].includes(phase);
 const hasSpellTargetSides=()=>cfg.allowSpellEnemyTarget?.(choiceSpells[spellRow])===true;
 const allySpellTarget=()=>!spellEnemyTarget&&['member','ally'].includes(choiceSpells[spellRow]?.target);
 const spellTargets=(s)=>allySpellTarget()?s.party:visibleGroups(s);
 const itemTargets=(s)=>(itemModule??cfg.rules?.items)?.targets?.(s.party,choiceItems[itemRow]?.item)??active(s);
 const itemView=()=>['items','itemTarget','itemAction','itemGroup'].includes(phase);
 const weaponGroups=(s=model.state())=>itemAction===1||choiceItems[itemRow]?.unrestrictedGroup?visibleGroups(s):(itemModule??cfg.rules?.items)?.toolGroups?.(s.groups,e.id)??[];
 const spellView=()=>['spells','spellTarget'].includes(phase);
 const dualAPI=()=>g.DQ3DualCast;
 const startSpell=(dual)=>{
   dualMode=dual;dualFirst=null;dualFirstRow=dualFirstTarget=0;dualFirstHadTarget=false;
   const s=model.state();choiceSpells=spellbook(s).filter(x=>!dual||dualAPI()?.allowed(x.id));
   if(choiceSpells.length){phase='spells';target=age=spellRow=noSpellMp=0;spellHeader=false;}
 };
 function chooseSpell(group,spell,targetId){
   const selected=choiceSpells[spellRow];
   const cmd={spell,group,target:targetId};
   if(!dualMode){record('spell',group,spell,targetId);return;}
   if(!dualFirst){
    dualFirst={...cmd,mp:selected.mp};dualFirstRow=spellRow;dualFirstTarget=target;dualFirstSides=spellEnemyTarget;
    dualFirstHadTarget=phase==='spellTarget';
    const s=model.state(),member=active(s)[actor];
    choiceSpells=spellbook(s,Math.max(0,member.mp-selected.mp)).filter(x=>dualAPI()?.allowed(x.id));
    phase='spells';spellRow=target=age=noSpellMp=0;spellHeader=spellEnemyTarget=spellTargetHeader=false;
   }else{
    const {mp,...first}=dualFirst;
    record('spell',first.group,first.spell,first.target,false,null,null,null,cmd);
    dualFirst=null;dualMode=false;
   }
 }
 const SPELL_ROWS=4,SPELL_COLS=2,SPELL_PAGE=SPELL_ROWS*SPELL_COLS;
 const pageIndex=row=>Math.floor(row/SPELL_PAGE);
 const pageStart=row=>pageIndex(row)*SPELL_PAGE;
 const spellPage=()=>pageStart(spellRow);
 const pageStep=(row,dir,count)=>{
   const pages=Math.max(1,Math.ceil(count/SPELL_PAGE));
   return ((pageIndex(row)+dir+pages)%pages)*SPELL_PAGE;
 };
 const confirmedName=name=>name==='裂鋼一閃撃'||name==='れっこういっせんげき'?'れっこういっせん':String(name??'');
 const cellName=name=>Array.from(confirmedName(name)).slice(0,9).join('');
 function moveList(k,row,header,count){
   if(!count)return [0,false];
   const hasPages=count>SPELL_PAGE;
   if(k==='down'&&header)return [row,false];
   if(k==='up'&&hasPages&&row%SPELL_ROWS===0)return [row,true];
   if(k==='up'||k==='down')return [Math.max(0,Math.min(count-1,row+(k==='up'?-1:1))),header];
   if(k!=='left'&&k!=='right')return [row,header];
   const right=k==='right';
   if(header)return [pageStep(row,right?1:-1,count),header];
   const base=pageStart(row),inPage=row-base,offset=inPage%SPELL_ROWS,other=base+offset+(right?SPELL_ROWS:0);
   const inRight=inPage>=SPELL_ROWS;
   if(hasPages&&(right?(inRight||other>=count):!inRight)){
     const moved=pageStep(row,right?1:-1,count);
     return [Math.min(count-1,moved+offset+(right?0:SPELL_ROWS)),header];
   }
   return [other<count?other:row,header];
 }
 const announce=id=>{if(id)cfg.onSound?.(id);};
 const acknowledge=()=>{phase='done';model.acknowledge();};
 const choose=()=>{phase='command';cursor=target=actor=age=spellRow=noSpellMp=0;spellHeader=skillHeader=false;skillRow=0;abilitySide=null;dualMode=false;dualFirst=null;pending=[];};
 const advance=()=>{action++;age=0;if(action>=messages.length){box=null;
   const s=model.state();
   if(s.phase==='command'&&model.canAutoRound?.()){
     model.autoRound();messages=renderingViews(s);action=-1;advance();
   }else if(s.phase==='command')choose();else if(s.departure==='rura')acknowledge();else phase=s.phase==='victory'&&cfg.rewardLedger?'rewardText':'result';
 }else{box=messages[action];announce(box.attackCue);}};
 let dropPage=0;
 const hasReward=()=>['rewardText','growthPrompt','levelUp','dropText','medalText','result'].includes(phase);
 const ledgerFor=s=>hasReward()&&s.phase==='victory'&&cfg.rewardLedger&&s.reward?(ledgerCache??=(cfg.rewardLedger(s.party,s.reward,s.groups))):null;
 let medalPage=0;
 const afterDrop=()=>{phase=ledgerCache?.medals?.length?'medalText':'result';medalPage=age=0;};
 const afterGrowth=()=>{if(!ledgerCache?.drop){afterDrop();return;}phase='dropText';dropPage=age=0;};
 const medalLines=()=>[ledgerCache.medals[medalPage].name+'の','モンスターメダルを','てにいれた！'];
 const dropCopy=drop=>[
  [drop.multiple?'まものたちは':drop.monsterName+'は','たからばこを　もっていた！'],
  [(p.find(a=>a.hp>0)?.name||p[0]?.name||'')+'は　たからばこを','あけた！'],
  ['なんと　'+drop.item+'を','みつけた！', ...(drop.location==='bag'?['ふくろに　いれた。']:drop.location==='full'?['もちきれなかった。']:drop.location==='pending'?['あとで　うけとることにした。']:[])]
 ];
 const rewardCopy=(ledger)=>{const living=ledger.rows.filter(v=>v.alive);if(ledger.perMember>=100000)return [(living.length>1?'それぞれ':(living[0]?.name||ledger.rows[0]?.name||'')+'は')+'　'+japaneseDigits(ledger.perMember)+'ポイントの','けいけんちを　かくとく！',...(ledger.drop&&phase!=='result'?[]:[japaneseDigits(ledger.gainGold)+'ゴールドを　てにいれた！'])];return [living.length>1?'それぞれ':(living[0]?.name||ledger.rows[0]?.name||'')+'は',
  japaneseDigits(ledger.perMember)+'ポイントの　けいけんちをかくとく！',...(ledger.drop&&phase!=='result'?[]:[japaneseDigits(ledger.gainGold)+'ゴールドを　てにいれた！'])];};
 const growthWait=()=>ledgerCache?.growth?.[growthIndex]?.head?levelMusicFrames:16;
 const mpCostView=s=>{
   const spell=spellView(),skill=skillView();
   if(!spell&&!skill||phase==='spells'&&spellHeader||phase==='skills'&&skillHeader)return null;
   const row=spell?choiceSpells[spellRow]:phase==='skills'?skillRows(s)[skillRow]:chosenSkill;
   if(row?.id==='cross-burst'){
     const first=active(s)[actor]?.mp;
     const teams=phase==='skills'?linkCombinations(s,row.id,[]):null;
     const fixedPartner=teams?.length===1?teams[0][0]:phase==='hdTarget'?chosenPartners[0]:null;
     const second=phase==='linkPartner'?currentLinkPartners(s)[target]?.mp:s.party.find(v=>v.id===fixedPartner)?.mp;
     return {mp:[first,second].filter(Number.isInteger),all:true,linked:true,linkTechnique:true,hint:skillHints[row.id]};
   }
   if(row?.id==='cover')return {mp:[0],all:false,hint:skillHints.cover};
   if(!Number.isInteger(row?.mp)||row.mp<0)return null;
   const all=row.id==='madante'||row.id==='sacrifice-dance';
   const current=active(s)[actor]?.mp;
   const hint=(spell?spellHints:skillHints)[row.id];
   return {mp:[all&&Number.isInteger(current)?current:dualMode?(dualFirst?.mp??0)+row.mp:row.mp],all,...(skill&&isLinkSkill(row.id)?{linkTechnique:true}:{}),...(spell&&dualMode?{hint:'れんぞく'+(dualFirst?'２':'１')}:(hint?{hint}:{}))};
 };
 function shownLinkPartners(s){
   if(!['command','target','skills','linkPartner','hdTarget','coverTarget','hdNoMp','hdNoGold','spells','spellTarget','items','itemAction','itemTarget','itemGroup','runMenu'].includes(phase))return [];
   const ids=new Set(pending.flatMap(q=>g.DQ3_WAR_RESEARCH.linkIds(q)));
   let teams=[];
   if(phase==='skills'&&!skillHeader){
     const row=skillRows(s)[skillRow];
     if(isLinkSkill(row?.id))teams=linkCombinations(s,row.id);
   }else if(phase==='linkPartner'){
     const option=currentLinkPartners(s)[target];
     if(option)teams=linkCombinations(s,chosenSkill.id,[...chosenPartners,option.id]);
   }else if(phase==='hdTarget'&&isLinkSkill(chosenSkill?.id))teams=[chosenPartners];
   // Mark only partners certain in every possible team; moving a partner
   // cursor previews the concrete team, not every mutually exclusive choice.
   if(teams.length)for(const id of teams[0])if(teams.every(team=>team.includes(id)))ids.add(id);
   return [...ids];
 }
 function state(){
   const s=model.state(),ledger=ledgerFor(s),abilityCost=mpCostView(s);return {...s,party:showGrowth(HUD?.enrich(s.party,p)??s.party),modelPhase:s.phase,phase,age,cursor,target,actor,
     shownPlayer:active(s)[actor]?.id??null,linkHud:shownLinkPartners(s),...(abilityCost?{abilityCost}:{}),...(itemView()?{itemChoices:choiceItems.map(v=>({...v})),itemRow,itemAction}:{}),
     ...(phase==='itemGroup'?{itemTargets:weaponGroups(s).map(v=>({id:v.id,label:v.name}))}:{}),
     ...(phase==='itemTarget'?{itemTargets:itemTargets(s).map(v=>({id:v.id,label:v.name}))}:{}),
     ...((skills||hd)&&phase==='runMenu'?{runOptions:['にげる']}:{}),
     ...(skillView()?{skillRow,skillHeader,skillPage:pageIndex(skillRow),skillOptions:phase==='skills'?skillRows(s).map(v=>confirmedName(v.label)):phase==='hdTarget'?hdTargets(s).map(v=>v.name):phase==='linkPartner'?currentLinkPartners(s).map(v=>v.name):phase==='hdNoMp'?['ＭＰがたりない']:phase==='hdNoGold'?['ゴールドがたりない']:coverTargets(s).map(v=>v.name)}:{}),
     ...(spellCommand||skills||hd||fighterEnabled?{commandOptions:commands(s).map(v=>caption[v]),...((skills||hd||fighterEnabled)?{commandLabels:commands(s).map(v=>caption[v]),canRun:canRun()}: {}),...(spellView()?{spellChoices:choiceSpells.map(v=>({...v})),spellRow,spellHeader,spellPage:Math.floor(spellRow/SPELL_PAGE),noSpellMp:!!noSpellMp,dualMode,dualStep:dualMode?(dualFirst?2:1):0,dualFirst:dualFirst?{...dualFirst}:null}:{}),...(phase==='spellTarget'?{spellTargets:spellTargets(s).map(a=>({id:a.id,label:a.name})),...(hasSpellTargetSides()?{spellTargetHeader,spellEnemyTarget}:{})}:{} )}:{}),
     encounter:e.id,evidence:e.evidence,step:e.step??null,
     ...(ledger?{rewardLedger:ledger}:{}),
     ...(phase==='dropText'?{dropPage,dropLines:dropCopy(ledger.drop)[dropPage]}:{}),...(phase==='medalText'?{medalPage,medalLines:medalLines()}:{}),...(phase==='levelUp'?{levelUp:growthLog.at(-1),levelUpLines:growthLog.slice(-3),levelUpIndex:growthIndex}:{}),
     ...(cfg.nativeAllFled&&phase==='result'&&s.phase==='enemies-fled'&&age>=18?{flightAudio:'area'}:{}),
     ...(cfg.nativeDefeatAudio&&(phase==='action'&&box?.defeatMusic&&age>=3||phase==='result'&&s.phase==='defeated')?{defeatAudio:'defeat'}:{}),
     ...(cfg.nativeVictoryAudio&&box?.victoryMusic?{victoryAudio:'victory'}:
         cfg.nativeVictoryAudio&&hasReward()&&s.phase==='victory'?{victoryAudio:phase==='levelUp'&&ledger?.growth?.[growthIndex]?.head&&age<levelMusicFrames?'level-up':'area'}:{})};
 }
 function renderingViews(before){
   const info=model.state();const out=[];
   const hp=Object.fromEntries([...before.party,...before.groups.flatMap(r=>r.members)].map(f=>[f.id,f.hp]));
   // Called enemies only become visible when the call event is shown.
   for(const gr of info.groups)for(const u of gr.members)if(!Object.hasOwn(hp,u.id)){
     hp[u.id]=0;
   }
   const mp=Object.fromEntries(before.party.map(f=>[f.id,f.mp]));
   const conditions=Object.fromEntries(before.party.map(f=>[f.id,f.condition??null]));
   let spectacle=currentSpectacle,enemySlots=currentSlots;
   const enemyMembers=info.groups.flatMap(gr=>gr.members.map(u=>({...u,group:u.group??gr.id})));
   const newPosition=(id,x,group)=>{
     if(!Number.isInteger(x))return;
     const unit=enemyMembers.find(a=>a.id===id);group=group??unit?.group;
     if(!group)return;
     const art=enemyArt.art[group]??g.DQ3DebugMonsters?.portrait(unit?.nativeId);
     const y=enemySlots[id]?.[2]??art?.baseY??136-(art?.h??art?.rows?.length??24);
     const turned=spectacle?.find(a=>a.id===id);
     if(turned)spectacle=spectacle.map(a=>a.id===id?{...a,x}:a);
     enemySlots={...enemySlots,[id]:[group,x,y]};
   };
   const abyssLights=Object.fromEntries(before.groups.flatMap(g=>g.members).filter(u=>u.abyssGuard).map(u=>[u.id,u.abyssLight===true]));
   const abyssSecondGuards=Object.fromEntries(before.groups.flatMap(g=>g.members).filter(u=>u.abyssGuard).map(u=>[u.id,u.abyssSecondGuard===true]));
   const abyssFinals=Object.fromEntries(before.groups.flatMap(g=>g.members).filter(u=>u.abyssGuard).map(u=>[u.id,u.abyssFinal===true]));
   const emit=o=>out.push({...o,spectacle,enemySlots,hp:{...hp},mp:{...mp},conditions:{...conditions},abyssLights:{...abyssLights},abyssSecondGuards:{...abyssSecondGuards},abyssFinals:{...abyssFinals}});
   let lastSpell=null,lastMpDance=null;
   const missCopy=['ミス！','ダメージをあたえられない！'];
   // Use the already wired evasion/miss sound for physical misses in
   // either direction. The prior party-miss route did not cover dodges
   // of the enemy, and some attacks reported zero without an impact cue.
   const physicalMissCue='party-dodge';
   const measuredCrow=cfg.nativeCrowCadence===true&&before.party.length===1&&e.groups.length===1&&e.groups[0].name==='おおがらす'&&e.groups[0].members.length===3;
   const partyIds=new Set(before.party.map(v=>v.id)),crowIds=new Set(e.groups[0].members.map(v=>v.id));
   const measuredStrike=v=>v?.type==='attack'&&v.damage>0&&v.remainingHp>0&&crowIds.has(v.actor)&&partyIds.has(v.target);
   for(const [eventIndex,event] of info.events.entries()){
     const actorName=who(event.actor), targetName=who(event.target);
     const eventLines=event.lines?.map(line=>{
       for(const [id,label] of [[event.actor,actorName],[event.target,targetName]]){
         const raw=enemyNames.get(id);
         if(raw&&label!==raw&&line.startsWith(raw)&&!line.startsWith(label)&&/^[はがのにをも]/u.test(line.slice(raw.length)))return label+line.slice(raw.length);
       }
       return line;
     });
     if(event.type==='abyss-orb'){
       abyssLights[event.target]=true;
       emit({frames:58,attackCue:'fc-spell-impact',orbCycle:true,noSkipUntil:reducedMotion()?0:32,lines:eventLines});
     }else if(event.type==='abyss-recloak'){
       abyssSecondGuards[event.target]=true;
       hp[event.target]=event.remainingHp;
       emit({frames:65,attackCue:'battle-freezing-wave',noSkipUntil:24,lines:eventLines});
     }else if(event.type==='abyss-final'){
       abyssSecondGuards[event.target]=false;
       abyssFinals[event.target]=true;
       emit({frames:58,attackCue:'fc-spell-impact',lines:eventLines});
     }else if(event.type==='abyss-block'){
       emit({frames:37,lines:[abyssSecondGuards[event.target]?'ふしのころもに　さえぎられた！':'やみのころもに　さえぎられた！']});
     }else if(event.type==='enemy-summon'){
       hp[event.target]=event.hp;
       registerEnemy(event.target,event.name);newPosition(event.target,event.enemySlotX,event.group);
       emit({frames:54,lines:[who(event.target)+'が　あらわれた！']});
     }else if(event.type==='shadow-rewind'){
       for(const a of event.updates??[])hp[a.id]=a.hp;
       emit({frames:58,lines:event.lines});
     }else if(event.type==='dream-swing'){
       emit({frames:43,attackCue:'party-attack',lines:[actorName+'の　こうげき！','ゆめみのけんが　ひかる！']});
     }else if(event.type==='dream-mend'){
       for(const a of event.healed)hp[a.id]=a.hp;
       emit({frames:50,lines:['ゆめみのけんの　ひかりが','みんなの　きずを　いやした！']});
     }else if(event.type==='attack'||event.type==='critical-hit'){
       const isParty=before.party.some(q=>q.id===event.actor);
       const targetParty=before.party.some(q=>q.id===event.target);
       const direct=event.type==='attack'&&isParty!==targetParty;
       const cues=isParty!==targetParty?{attackCue:event.type==='critical-hit'?'arena-critical':isParty?'party-attack':'enemy-attack',impactCue:event.damage>0?(targetParty?'party-impact':'enemy-impact'):physicalMissCue}:{};
       const nativeCadence=measuredCrow&&measuredStrike(event)&&measuredStrike(info.events[eventIndex+1])&&event.actor!==info.events[eventIndex+1].actor;
       const beforeHit={...hp},hold=nativeCadence?53:isParty?58:56;
       const attack=event.type==='critical-hit'?(isParty?'かいしんの　いちげき！':actorName+'の　つうこんのいちげき！'):actorName+'の　こうげき！';
       hp[event.target]=event.remainingHp;
       // Rev0A #0019 for a positive enemy physical hit on the party.
       const damageCopy=direct&&!isParty&&targetParty&&event.damage>0
         ?targetName+'は　'+japaneseDigits(event.damage)+'のダメージをうけた！！'
         :targetName+'に　'+japaneseDigits(event.damage)+'のダメージ！';
       if(event.dreamSwing){
         emit({frames:25,beforeHit,impactCue:event.damage>0?'enemy-impact':null,...(event.damage===0?{attackCue:physicalMissCue}:{}),lines:event.damage?
           [...(event.type==='critical-hit'?['かいしんの　いちげき！']:[]),damageCopy]:missCopy,flash:event.damage>0?event.target:null});
         continue;
       }
       emit(event.damage===0
         ? {frames:hold+62,hold,beforeHit,...cues,lines:[attack,...missCopy]}
         : {frames:nativeCadence?138:hold+62,hold,beforeHit,...cues,lines:[attack,damageCopy],flash:event.target,partyImpact:!isParty&&event.damage>0,
             ...(nativeCadence?{attackTextAt:4,damageTextAt:60}:{})});
     }else if(event.type==='spell'||event.type==='spell-cast'||event.type==='breath'||event.type==='item'){
       if(Number.isFinite(event.remainingMp))mp[event.actor]=event.remainingMp;
       const desc=event.type==='breath'?'は　ほのおをはいた！':(event.type==='spell'||event.type==='spell-cast')?'は　'+(event.name??event.spellName)+'を　となえた！':'は　'+event.name+'を　つかった！';
       const cast=event.type==='spell'||event.type==='spell-cast',lines=eventLines??[actorName+desc];
       lastSpell=cast||event.type==='item'&&event.spell?{actor:event.actor,id:event.spell,text:lines[0]}:null;
       const measuredCast=cast&&['mera','merami','merazoma','mahyado','メラ','メラミ','メラゾーマ','マヒャド'].some(v=>[event.spell,event.name,event.spellName].includes(v));
       const breath=event.type==='breath', freezingBreath=breath&&event.name==='こごえるふぶき';
       emit({frames:cast?74:freezingBreath?60:50,spellFx:cast?'cast':null,paletteFlash:measuredCast,lines,...(cast?{attackCue:'fc-spell-cast',castTextAt:15}:event.itemMagic?{timedCue:'fc-spell-impact',timedCueAt:20}:{}),...(breath?{attackCue:'battle-breath',noSkipUntil:freezingBreath?60:0}:{})});
     }else if(event.type==='physical-deflect'){
       emit({frames:44,lines:[actorName+'は　こうげきを','うけながした！']});
     }else if(event.type==='breath-reflect'){
       emit({frames:45,lines:[actorName+'は　いきを','はねかえした！']});
     }else if(event.type==='equipment-mp'){
       if(Number.isFinite(event.remainingMp))mp[event.actor]=event.remainingMp;
     }else if(event.type==='item-thunder'){
       emit({frames:74,spellFx:'cast',attackCue:'fc-spell-cast',castTextAt:15,lines:eventLines});
     }else if(event.type==='spell-banish'||event.type==='spell-death'){
       hp[event.target]=0;
       if(event.type==='spell-death'&&eventLines&&Object.hasOwn(conditions,event.target))conditions[event.target]='dead';
       emit({frames:58,lines:eventLines??(event.type==='spell-banish'?(event.spell==='bashirura'?[targetName+'は','とおくへ　はねとばされた！']:[targetName+'は','ひかりのなかに　きえさった！']):[targetName+'は　たおれた！'])});
     }else if(event.type==='item-recover-mp'){
       mp[event.target]=event.remainingMp;
       emit({frames:58,lines:[targetName+'の MPが',japaneseDigits(event.amount)+'　かいふくした！']});
     }else if(event.type==='spell-drain-mp'){
       mp[event.actor]=event.casterMp;mp[event.target]=event.remainingMp;
       emit({frames:58,lines:lastMpDance===event.actor?[targetName+'の　ＭＰが',japaneseDigits(event.amount)+'　へった！']:[targetName+'から　ＭＰを'+japaneseDigits(event.amount),'うばった！']});lastMpDance=null;
     }else if(['effectDamage','effectHeal','spell-damage','spell-heal'].includes(event.type)){
       hp[event.target]=event.remainingHp;
       const heals=event.type==='effectHeal'||event.type==='spell-heal';
       const isSpell=event.type.startsWith('spell-')||!!lastSpell&&lastSpell.actor===event.actor&&lastSpell.id===event.spell;
       const lines=!heals&&event.damage===0?(isSpell?[targetName+'には　きかなかった。']:missCopy):eventLines??(heals?(event.spell==='hoimi'?[targetName+'の　きずが　かいふくした！']:[targetName+'の HPが',japaneseDigits(event.amount)+'　かいふくした。']):[targetName+'に　'+japaneseDigits(event.damage)+'のダメージ！']);
       const castLine=isSpell&&lastSpell?.actor===event.actor?lastSpell.text:null;
       emit({frames:58,lines:castLine?[castLine,...lines]:lines,
         spellFx:isSpell&&!heals&&event.damage>0?'hit':null,...(!heals&&event.damage>0?{timedCue:isSpell?'fc-spell-impact':partyIds.has(event.target)?'party-impact':'enemy-impact',timedCueAt:1}:!heals&&!isSpell&&event.damage===0?{timedCue:physicalMissCue,timedCueAt:1}:{}),spellTarget:isSpell&&!heals&&event.damage>0?event.target:null,meraHit:event.spell==='mera'&&!heals&&event.damage>0,flash:isSpell||heals||event.damage===0?null:event.target,partyImpact:!heals&&event.damage>0&&before.party.some(a=>a.id===event.target)});
     }else if(event.type==='spell-special'){
       if(Number.isFinite(event.remainingHp))hp[event.target]=event.remainingHp;
       const lines={mirror:[targetName+'のまえに','ひかりのかべが　あらわれた！'],iron:[actorName+'たちは','てつのかたまりに　なった！'],'iron-hit':['しかし　こうかが　なかった！'],'iron-end':['アストロンの　ききめがなくなった！'],morph:[actorName+'は　'+targetName+'に','へんしんした！'],dragon:[actorName+'は','おおきな　りゅうに　すがたをかえた！'],smash:[targetName+'は　くだけちった！'],sacrifice:[actorName+'は','ちからつき　いきたえた。'],reflected:[targetName+'は　じゅもんを','はねかえした！'],terror:[targetName+'は　にげだした！'],leave:[targetName+'は　さっていった。'],seal:['あたりは　くらやみに','おおわれた！'],critical:['すばらしい　こうげきりょくが','そなわった！'],time:['じかんが　とまった！'],surprise:['ふいを　ついた！'],order:['からだが　いれかわった！'],echo:['しかし　やまびこと　なって','かえってきた！'],nothing:['しかし　なにも　おこらなかった！']}[event.kind];
       if(lines)emit({frames:53,lines});
     }else if(event.type==='status'||event.type==='effect'){
       if(event.type==='effect'&&['poison','paralyzed','sleep'].includes(event.condition)&&Object.hasOwn(conditions,event.target))conditions[event.target]=event.condition==='sleep'?'asleep':event.condition;
       if(Number.isFinite(event.remainingMp)&&Object.hasOwn(mp,event.target))mp[event.target]=event.remainingMp;
       const suffix={confused:'は　こんらんしている！',resisted:'には　きかなかった。',recovered:'は　しょうきに　もどった。'}[event.condition];
       const lines=event.enemyGuard?[actorName+'は　みをまもっている。']:eventLines??(suffix?[targetName+suffix]:[]);
       if(lines.length){
        const paletteWave=lines.some(v=>v.includes('いてつくはどう'));
        if(lines.some(v=>v.includes('ふしぎな　おどり')))lastMpDance=event.actor;
        const actionCue=event.type==='effect'&&event.target&&lines.some(v=>v.trim()==='ミス！')?physicalMissCue:lines.some(v=>/かみくだいた|のしかかってきた/.test(v))?'enemy-attack':lines.some(v=>/ふしぎな　おどり/.test(v))?'fc-spell-impact':null;
        emit({frames:event.frames??(paletteWave?70:54),lines,paletteWave,attackCue:actionCue,noSkipUntil:paletteWave?54:actionCue?12:0,...(paletteWave?{timedCue:'battle-freezing-wave',timedCueAt:53}:{})});
       }
     }else if(event.type==='spell-status'){
       if(Number.isFinite(event.remainingHp))hp[event.target]=event.remainingHp;
       if(event.condition==='revived')newPosition(event.target,event.enemySlotX);
       conditions[event.target]=event.condition==='revived'?'normal':event.condition;
       const label=event.condition==='blind'?'は　まぼろしに　つつまれた！':event.condition==='sleep'?'は　ねむって　しまった！':event.condition==='revived'?'は　いきかえった！':event.condition==='confused'?'は　あたまが　こんらんした。':event.condition==='silenced'?'は　じゅもんを　ふうじられた！':event.status==='cured'?'は　もとに　もどった！':'の　じょうたいが　かわった！';
       emit({frames:53,lines:[targetName+label]});
     }else if(event.type==='spell-buff'){
       const what={defense:'しゅびりょく',attack:'こうげきりょく',agility:'すばやさ'}[event.stat];
       emit({frames:53,lines:[what?targetName+'の　'+what+'が':targetName+(event.stat==='celestialGuard'?'は　ひかりのかごに':event.stat==='magicWard'?'は　じゅもんから':'は　ほのおから'),'　'+(what?Math.sign(event.amount)<0?'さがった！':'あがった！':event.stat==='celestialGuard'?'つつまれた！':'まもられた！')]});
     }else if(event.type==='spell-fail'||event.type==='spell-no-target'){
       const line=event.reason==='mp'?'MPが　たりない！':event.type==='spell-no-target'?'しかし　あいてが　いなかった！':event.reason==='resisted'?targetName+'には　きかなかった。':'しかし　きかなかった！';
       const precise=event.reason==='resisted'&&event.spell==='rariho'&&event.target?.startsWith('baramos:')?targetName+'は　ねむらなかった！':line;
       emit({frames:51,lines:[precise]});
     }else if(event.type==='regenerate'){
       hp[event.actor]=event.remainingHp;
       if(cfg.showRegeneration)emit({frames:47,lines:[actorName+'の　HPが',japaneseDigits(event.amount)+'　かいふくした。']});
      }else if(event.type==='attack-miss'||event.type==='dodge'){
       if(event.dreamSwing){emit({frames:24,attackCue:physicalMissCue,lines:[targetName+'は　みをかわした！']});continue;}
       const party=before.party.some(q=>q.id===event.actor),targetParty=before.party.some(q=>q.id===event.target),hold=party?58:56;
       const attackCue=party!==targetParty?(party?'party-attack':'enemy-attack'):null;
       const impactCue=party!==targetParty?physicalMissCue:null;
       emit({frames:hold+55,hold,attackCue,impactCue,lines:[actorName+'の　こうげき！',...(event.type==='dodge'?[targetName+'は　みをかわした！']:missCopy)]});
     }
     else if(event.type==='knockout'&&!event.banished&&!['zaki','zaraki'].includes(event.spell)){
       if(before.party.some(q=>q.id===event.actor))conditions[event.actor]='dead';
       emit({frames:47,lines:[actorName+'は　たおれた！']});
     }
     else if(event.type==='hd-skill'){
       mp[event.actor]=event.remainingMp;
       const label=confirmedName(event.skill);
       const slash=/(?:ぎり|きり|斬り|斬撃|いっせん|ぶんまわし|づき|げり|なぐり|たたき|おとし|ムチ|アタック|スラッシュ)/u.test(label);
       const attackCue=['fire','parabreath','ice'].includes(event.skillId)||/(?:いき|ブレス|ふぶき|かえん)/u.test(label)?'battle-breath':
        ['clear-wave','clear-ripple','zenith-wave'].includes(event.skillId)?'battle-freezing-wave':
        ['lick','biglick'].includes(event.skillId)?null:
        slash?(partyIds.has(event.actor)?'party-attack':'enemy-attack'):'fc-spell-impact';
       emit({frames:47,attackCue,paletteWave:event.skillId==='zenith-wave',noSkipUntil:attackCue==='battle-breath'?38:12,lines:[actorName+'は　'+label+'を','つかった！',...(event.goldSpent?[japaneseDigits(event.goldSpent)+'ゴールドを　しはらった！']:[])]});
     }
     else if(event.type==='hd-skill-gold')emit({frames:47,lines:[actorName+'は　ゴールドがたりない！']});
     else if(event.type==='hd-skill-mp')emit({frames:47,lines:[actorName+'は　ＭＰがたりない！']});
     else if(event.type==='hd-mp-restored'){mp[event.actor]=event.remainingMp;emit({frames:47,lines:[actorName+'の　ＭＰが',japaneseDigits(event.amount)+'かいふく！']});}
     else if(event.type==='hd-heal'){hp[event.target]=event.remainingHp;emit({frames:47,lines:[targetName+'の　ＨＰが',' '+japaneseDigits(event.amount)+'かいふく！']});}
     else if(event.type==='hd-hurt'){hp[event.target]=event.remainingHp;const partyImpact=before.party.some(q=>q.id===event.target)&&event.damage>0;emit({frames:47,attackCue:event.damage>0?(partyImpact?'party-impact':'enemy-impact'):physicalMissCue,partyImpact,flash:event.damage>0?event.target:null,lines:event.damage===0?missCopy:[targetName+'に　'+japaneseDigits(event.damage)+'のダメージ！']});}
     else if(event.type==='hd-skill-effect'){
       const effects={'time-wall':'は　ときのかべに　まもられた！','time-bind':'の　ときが　とまった！','time-door-seal':'の　とびらが　ふうじられた！',sand:'は　まぼろしに　つつまれた！',flinch:'は　ひるんだ！',biglick:'は　ひるんで　しゅびカがさがった！',blade:'の　こうげきカが　さがった！',sleep:'は　ねむってしまった！',paralysis:'は　まひした！',paraHit:'は　まひした！','fighter-evade':'は　すばやく　みをかわす！','warrior-focus':'は　きあいを　ためた！','expanded-cleanse':'は　しょうきに　もどった！','expanded-confuse':'は　こんらんした！','magic-focus':'の　まりょくが　たかまった！',dispel:'の　ほじょこうかが　きえた！','deflect':'は　うけながす　かまえをとった！','beast-mode':'は　やせいのちからを　ときはなった！','stand-in':'は　なかまのまえに　たちはだかった！','tailwind':'の　まわりに　かぜが　ふきはじめた！','great-guard':'は　かたく　みをまもった！','mp-focus':'は　せいしんを　とういつした！','black-fog':'の　くろいきりが　ひろがった！','magic-frailty':'は　じゅもんに　よわくなった！'};
       const lines=event.ok&&event.kind==='biglick'?[targetName+'は　ひるんだ！','しゅびりょくが　さがった！']:
        event.ok&&event.kind==='flinch'?[targetName+'は','ひるんだ！']:
        [targetName+(event.ok?effects[event.kind]||'に　きいた！':event.kind==='miss'?'には　あたらなかった！':'には　きかなかった。')];
       // The FC action window has 22 character cells and three rows. A long
       // monster name must not draw through its border.
       const wrapped=lines.flatMap(text=>{
        const chars=Array.from(text);if(chars.length<=22)return [text];
        if(text.startsWith(targetName)&&Array.from(targetName).length<=22&&text.length-targetName.length<=22)return [targetName,text.slice(targetName.length)];
        return [chars.slice(0,22).join(''),chars.slice(22,44).join('')];
       });
       emit({frames:47,lines:wrapped,...(!event.ok&&event.kind==='miss'?{attackCue:physicalMissCue}:{})});
     }
     else if(event.type==='hd-flinch')emit({frames:47,lines:[actorName+'は　うごけない！']});
     else if(event.type==='link-begin'){
       for(const id of event.emptiedMp??[])mp[id]=0;
       emit({frames:60,...(event.skill==='wave-link'?{attackCue:'battle-freezing-wave'}:['medroa-link','cross-burst','mera-hurricane','dark-dein','minadein-link','jigodein','ice-barrage'].includes(event.skill)?{spellFx:'cast',attackCue:'fc-spell-cast',castTextAt:15}:{attackCue:'fc-spell-impact',noSkipUntil:12}),lines:event.partner3?['４にんの　れんけい！',event.name+'！']:event.partner2?['３にんの　れんけい！',event.name+'！']:[actorName+'と　'+who(event.partner)+'の　れんけい！',event.name+'！']});
     }
     else if(event.type==='shadow-lure')emit({frames:38,lines:[actorName+'が　てきを','ひきつけた！']});
     else if(event.type==='holy-prayer-ready')emit({frames:48,lines:['しゅびりょくと　かいふくりょくが','あがった！']});
     else if(event.type==='polka-ready')emit({frames:48,lines:['こうげきりょくと　しゅびりょくが','あがった！']});
     else if(event.type==='lambda-ready')emit({frames:48,lines:['なかまは　いのりのちからに','つつまれた！']});
     else if(event.type==='polka-recover'||event.type==='lambda-recover'){
       hp[event.actor]=event.remainingHp;mp[event.actor]=event.remainingMp;
       const gains=[event.hp?'ＨＰ '+japaneseDigits(event.hp):null,event.mp?'ＭＰ '+japaneseDigits(event.mp):null].filter(Boolean).join('　');
       emit({frames:40,lines:[actorName+(event.type==='lambda-recover'?'は　いのりのちからで':'は　ようせいのちからで'),gains+'　かいふく！']});
     }
     else if(event.type==='roulette-ready')emit({frames:48,lines:['このたたかいに　かてば','けいけんちと　ゴールドが２ばい！']});
     else if(event.type==='hero-dance-end')emit({frames:43,lines:[actorName+'の　こうげきりょくが','もとに　もどった！']});
     else if(event.type==='link-dampen')emit({frames:43,lines:[targetName+'の　つよめるちからが','かきけされた！']});
     else if(event.type==='link-field')emit({frames:43,lines:[event.elemental?'まほうじんが　ひろがった！':'てきのあしもとに　ひのじんが　ひろがった！']});
     else if(event.type==='link-field-hit')emit({frames:43,lines:[event.elemental?'まほうじんが　ばくはつした！':'ひのじんが　もえあがった！']});
     else if(event.type==='link-support')emit({frames:43,lines:[event.targets?.length?'れんけいの　ちからが　やどった！':'しかし　こうかが　なかった。']});
     else if(event.type==='link-hp'){hp[event.target]=event.remainingHp;emit({frames:43,lines:[targetName+'は　つかれはてた！']});}
     else if(event.type==='link-poison')emit({frames:43,lines:[targetName+'は　もうどくに　なった！']});
     else if(event.type==='link-stolen')emit({frames:43,lines:[event.item+'を　ぬすみだした！']});
     else if(event.type==='spectacle-transform'){
       const updates=event.updates??[];
       spectacle=g.DQ3Spectacle?.layout(updates);
       for(const a of updates){registerEnemy(a.id,a.name);hp[a.id]=a.hp;}
       emit({frames:74,spellFx:'cast',attackCue:'fc-spell-cast',castTextAt:15,lines:[event.backfire?'まものが　あばれだした！':'まものが　へんしんした！']});
       currentSpectacle=spectacle;
     }
     else if(event.type==='link-fail')emit({frames:48,lines:['しかし　れんけいできなかった！']});
     else if(event.type==='cover-ready')emit({frames:47,lines:[actorName+'は　'+targetName+'を','かばう　かまえを　とった！']});
     else if(event.type==='cover-hit')emit({frames:47,lines:[actorName+'が　'+targetName+'を　かばった！']});
     else if(event.type==='defend')emit({frames:47,lines:[actorName+'は　みをまもっている。']});
     else if(event.type==='sleep-turn')emit({frames:52,lines:[actorName+(event.woke?'は　めを　さました！':'は　ねむっている！')]});
     else if(event.type==='inactive-turn'&&event.condition==='paralyzed')emit({frames:52,lines:[actorName+'は　からだが　しびれ','うごけない！']});
     else if(event.type==='fighter-ring-out'){hp[event.target]=0;emit({frames:54,lines:[targetName+'を　なげとばした！']});}
     else if(event.type==='enemy-flee'){hp[event.actor]=0;const last=info.phase==='enemies-fled'&&info.events[eventIndex+1]?.type==='enemies-fled';emit({frames:last?57:54,attackCue:'battle-escape',...(last?{noSkipUntil:57}:{}),lines:[actorName+'は　にげだした！']});}
     else if(event.type==='escape-attempt')emit({frames:54,attackCue:'battle-escape',lines:[actorName+'は　にげだした！']});
     else if(event.type==='escape-blocked')emit({frames:65,lines:['しかし','まわりこまれてしまった！']});
     else if(event.type==='victory'&&!cfg.suppressVictoryMessage)emit({frames:cfg.nativeVictoryAudio?79:76,
       ...(cfg.nativeVictoryAudio?{victoryMusic:true,noSkipUntil:79}:{}),lines:['てきを　やっつけた！']});
     else if(event.type==='defeated')emit({frames:70,defeatMusic:true,lines:['ぜんめつ　してしまった。']});
   }
   currentSlots=enemySlots;currentSpectacle=spectacle;
   return out;
 }
 function record(c,group,item,abilityTarget,itemEquip=false,partner=null,partner2=null,partner3=null,secondSpell=null){
   const s=model.state(), a=active(s);pending.push({actor:a[actor].id,type:c,group,...(c==='item'?{item,target:abilityTarget,...(itemEquip?{itemEquip:true}:{})}:c==='spell'?{spell:item,target:abilityTarget,...(secondSpell?{secondSpell}:{})}:c==='cover'?{target:abilityTarget}:c==='skill'?{skill:item,target:abilityTarget,...(partner?{partner}:{}),...(partner2?{partner2}:{}),...(partner3?{partner3}:{})}:{})});
   if(c==='escape'){
     // Solo case verified; party escape commits the round provisionally.
     for(let i=actor+1;i<a.length;i++)if(!reserved(a[i].id))pending.push({actor:a[i].id,type:'defend'});
     actor=a.length;
   }else{do{actor++;}while(actor<a.length&&reserved(a[actor].id));}
   if(actor<a.length){phase='command';cursor=target=age=0;abilitySide=null;return;}
   const waits=pending.flatMap(q=>g.DQ3_WAR_RESEARCH.linkIds(q).map(id=>({actor:id,type:'linkWait',leader:q.actor})));
   const ordered=new Map([...pending,...waits].map(q=>[q.actor,q]));
   const before=model.state(),commands=a.map(q=>ordered.get(q.id));
   // Transformed or time-frozen members are omitted from the command UI,
   // but the combat model still requires their automatic commands.
   const completed=cfg.rules?.spells?.special?.completeCommands?.(commands,before.party.filter(q=>q.hp>0),before.turn,[...before.party,...before.groups.flatMap(gr=>gr.members)])??commands;
   model.round(completed);messages=renderingViews(before);action=-1;phase='action';advance();
 }
 // Finish immediately when only one legal combination remains; only
 // real choices create a partner-selection screen. Remember manual steps
 // separately so B never lands on a screen that was automatically skipped.
 function advanceLinkSelection(){
   const combinations=linkCombinations(model.state(),chosenSkill?.id,chosenPartners);
   if(!combinations.length){chosenPartners=[];manualLinkCount=0;phase='skills';target=skillRow;age=0;return;}
   if(combinations.length>1){phase='linkPartner';target=age=0;return;}
   chosenPartners=combinations[0];
   if(['party','all','self'].includes(chosenSkill.target))record('skill',undefined,chosenSkill.id,undefined,false,...chosenPartners);
   else{phase='hdTarget';target=age=0;}
 }
 function backLinkSelection(){
   if(manualLinkCount>0){
     chosenPartners=chosenPartners.slice(0,manualLinkCount);
     const previous=chosenPartners.pop();manualLinkCount--;
     phase='linkPartner';target=Math.max(0,currentLinkPartners().findIndex(v=>v.id===previous));
   }else{chosenPartners=[];phase='skills';target=skillRow;}
   age=0;
 }
 function input(k){
   if(k==='a'){
    const accepted=
      phase==='command'&&!!commands(model.state())[cursor]||
      phase==='target'&&!!visibleGroups()[target]||
      phase==='runMenu'&&canRun()||phase==='skills'&&(skillHeader||!!skillRows()[skillRow])||
      phase==='coverTarget'&&!!coverTargets()[target]||phase==='hdTarget'&&!!hdTargets()[target]||phase==='linkPartner'&&!!currentLinkPartners()[target]||
      phase==='spells'&&(spellHeader||!!choiceSpells[spellRow])||
      phase==='spellTarget'&&(spellTargetHeader||!!spellTargets(model.state())[target])||
      phase==='items'&&!!choiceItems[itemRow]||phase==='itemAction'||
      phase==='itemGroup'&&!!weaponGroups()[target]||
      phase==='itemTarget'&&!!itemTargets(model.state())[target]||
      phase==='growthPrompt'||phase==='rewardText'&&age>=16&&(!!ledgerCache?.drop||!!ledgerCache?.medals?.length)||phase==='medalText'||phase==='levelUp'&&age>=growthWait();
    if(accepted)announce('confirm');
   }
   // FC ordinary encounter appearance completes on its timer, not A or B.
   if(phase==='appearance')return state();
   if(phase==='runMenu'){
     if(k==='b'||k==='right'){phase='command';age=0;}
     else if(k==='a'&&canRun())record('escape');
     return state();
   }
   if(phase==='command'){
     const view=model.state(),choices=commands(view);
     if(k==='left'&&choices[cursor]==='spell'&&dualAPI()?.eligible(active(view)[actor])&&spellbook(view).some(v=>dualAPI().allowed(v.id))){
       startSpell(true);age=0;return state();
     }
     if(k==='left'&&canRun()){phase='runMenu';age=0;return state();}
     if(k==='right'&&skillRows(view).length){
       const selected=choices[cursor],base=baseActions(view);
       // A sealed battle may prohibit both ordinary attack and spell rows;
       // expose its permitted techniques on the first surviving native row
       // instead of auto-inserting a skill command or bypassing the seal.
       const sealedFallback=!base.some(x=>x==='attack'||x==='spell')&&selected===base[0];
       if(selected==='skill'||selected==='attack'||selected==='spell'||sealedFallback){
         abilitySide=selected==='skill'?null:selected;age=0;return state();
       }
     }
     if(k==='up'||k==='down')cursor=Math.max(0,Math.min(choices.length-1,cursor+(k==='up'?-1:1)));
     if(k==='a'){
       const selected=choices[cursor];
       if(selected==='attack'){phase='target';target=age=0;}
       else if(selected==='escape')record('escape');
       else if(selected==='defend')record('defend');
       else if(selected==='skill'){phase='skills';skillRow=target=age=0;skillHeader=false;}
       else if(selected==='spell'){
         startSpell(false);
       }else if(selected==='item'){
         const s=model.state(),a=active(s)[actor];
         choiceItems=itemCommand?.({party:s.party,actor:a,state:s})?.filter(v=>v&&typeof v.label==='string'&&(typeof v.id==='string'||Number.isInteger(v.id)))??[];
         if(cfg.rules?.commandSeal==='primordial')choiceItems=choiceItems.filter(x=>commandOK({type:'item',item:x.id,itemName:x.item}));
         if(e.id==='memory-guardian-atlantis')choiceItems=choiceItems.map(x=>({...x,canEquip:false}));
         if(choiceItems.length){phase='items';itemRow=target=age=0;}
         else{phase=itemCommand?'no-usable-item':'not-yet';age=0;if(!itemCommand)cfg.onUnsupported?.('items');}
       }
     }
     if(k==='b'&&actor>0){const held=pending.pop();actor=Math.max(0,active().findIndex(x=>x.id===held?.actor));cursor=0;abilitySide=null;}
     else if(k==='b'&&abilitySide){abilitySide=null;age=0;}
   }else if(phase==='target'){
     if(k==='b'){phase='command';age=0;}
     if(k==='up'||k==='down')target=Math.max(0,Math.min(visibleGroups().length-1,target+(k==='up'?-1:1)));
     if(k==='a')record('attack',visibleGroups()[target].id);
   }else if(phase==='skills'){
     if(k==='b'){phase='command';target=age=0;skillHeader=false;return state();}
     const rows=skillRows();
     [skillRow,skillHeader]=moveList(k,skillRow,skillHeader,rows.length);
     if(k==='a'&&skillHeader){skillRow=pageStep(skillRow,1,rows.length);target=skillRow;return state();}
     target=skillRow;
     if(k==='a'&&rows[skillRow]){
       chosenSkill=rows[skillRow];
       if(chosenSkill.id==='cover'){phase='coverTarget';target=age=0;}
       else if(isLinkSkill(chosenSkill.id)){chosenPartners=[];manualLinkCount=0;advanceLinkSelection();}
       else if(active()[actor].mp<chosenSkill.mp){phase='hdNoMp';age=0;}
       else if(chosenSkill.gold&&(cfg.treasury?.balance()??0)<chosenSkill.gold){phase='hdNoGold';age=0;}
       else if(['party','all','self'].includes(chosenSkill.target))record('skill',undefined,chosenSkill.id);
       else{phase='hdTarget';target=age=0;}
     }
   }else if(phase==='hdNoMp'||phase==='hdNoGold'){
     if(k==='a'||k==='b'){phase='skills';target=skillRow;age=0;}
   }else if(phase==='linkPartner'){
     if(k==='b'){backLinkSelection();return state();}
     const rows=currentLinkPartners();
     if(k==='up'||k==='down')target=Math.max(0,Math.min(rows.length-1,target+(k==='up'?-1:1)));
     if(k==='a'&&rows[target]){
       chosenPartners.push(rows[target].id);manualLinkCount++;advanceLinkSelection();
     }
   }else if(phase==='hdTarget'||phase==='coverTarget'){
     if(k==='b'){
       if(isLinkSkill(chosenSkill?.id))backLinkSelection();
       else{phase='skills';target=skillRow;}
       age=0;return state();
     }
     const rows=phase==='coverTarget'?coverTargets():hdTargets();
     if(k==='up'||k==='down')target=Math.max(0,Math.min(rows.length-1,target+(k==='up'?-1:1)));
     if(k==='a'&&rows[target]){
       if(phase==='coverTarget')record('cover',undefined,undefined,rows[target].id);
       else record('skill',undefined,chosenSkill.id,rows[target].id,false,...(isLinkSkill(chosenSkill.id)?chosenPartners:[]));
     }
   }else if(phase==='spells'){
     if(k==='b'){
       if(noSpellMp){noSpellMp=0;age=0;return state();}
       if(dualMode&&dualFirst){
         dualFirst=null;choiceSpells=spellbook(model.state()).filter(x=>dualAPI()?.allowed(x.id));
         spellRow=dualFirstRow;target=dualFirstTarget;spellHeader=false;spellEnemyTarget=dualFirstSides;spellTargetHeader=false;
         phase=dualFirstHadTarget?'spellTarget':'spells';age=noSpellMp=0;return state();
       }
       dualMode=false;dualFirst=null;phase='command';age=noSpellMp=0;return state();
     }
     [spellRow,spellHeader]=moveList(k,spellRow,spellHeader,choiceSpells.length);
     if(['up','down','left','right'].includes(k))noSpellMp=0;
     if(k==='a'){
       if(spellHeader){spellRow=pageStep(spellRow,1,choiceSpells.length);return state();}
       const sel=choiceSpells[spellRow];
       if(!sel||sel.enabled===false){noSpellMp=42;return state();}
       if(['enemyGroup','group','enemy','member','ally'].includes(sel.target)){phase='spellTarget';target=age=0;spellEnemyTarget=spellTargetHeader=false;}
       else if(['self','party','allEnemies'].includes(sel.target))chooseSpell(undefined,sel.id);
     }
   }else if(phase==='spellTarget'){
     if(k==='b'){phase='spells';age=0;spellEnemyTarget=spellTargetHeader=false;}
     if(k==='up'||k==='down'){
       if(hasSpellTargetSides()&&k==='up'&&target===0)spellTargetHeader=true;
       else if(spellTargetHeader){if(k==='down')spellTargetHeader=false;}
       else target=Math.max(0,Math.min(spellTargets(model.state()).length-1,target+(k==='up'?-1:1)));
     }
     if(k==='a'){
       if(spellTargetHeader){spellEnemyTarget=!spellEnemyTarget;spellTargetHeader=false;target=age=0;return state();}
       const sel=choiceSpells[spellRow],to=spellTargets(model.state())[target];
       if(!to)return state();
       if(allySpellTarget())chooseSpell(undefined,sel.id,to.id);
       else chooseSpell(to.id,sel.id);
     }
   }else if(phase==='items'){
     if(k==='b'){phase='command';age=0;}
     if(k==='up'||k==='down'){itemRow=Math.max(0,Math.min(choiceItems.length-1,itemRow+(k==='up'?-1:1)));target=itemRow;}
     if(k==='a'&&choiceItems[itemRow]){
       if(choiceItems[itemRow].target==='enemyGroup'){phase=choiceItems[itemRow].directIfUnequippable&&!choiceItems[itemRow].canEquip?'itemGroup':'itemAction';target=itemAction=age=0;}
       else if(['member','ally'].includes(choiceItems[itemRow].target)){phase='itemTarget';target=age=0;}
       else record('item',undefined,choiceItems[itemRow].id);
     }
   }else if(phase==='itemAction'){
     if(k==='b'){phase='items';target=itemRow;age=0;}
     if(k==='up'||k==='down')itemAction=k==='down'&&choiceItems[itemRow]?.canEquip?1:0;
     if(k==='a'){if(itemAction===0&&choiceItems[itemRow]?.allEnemies)record('item',null,choiceItems[itemRow].id);else{phase='itemGroup';target=age=0;}}
   }else if(phase==='itemGroup'){
     const rows=weaponGroups();
     if(k==='b'){const row=choiceItems[itemRow],direct=row.directIfUnequippable&&!row.canEquip;phase=direct?'items':'itemAction';target=direct?itemRow:0;age=0;}
     if(k==='up'||k==='down')target=Math.max(0,Math.min(rows.length-1,target+(k==='up'?-1:1)));
     if(k==='a'&&rows[target])record('item',rows[target].id,choiceItems[itemRow].id,undefined,itemAction===1);
   }else if(phase==='itemTarget'){
     if(k==='b'){phase='items';target=itemRow;age=0;}
     const rows=itemTargets(model.state());
     if(k==='up'||k==='down')target=Math.max(0,Math.min(rows.length-1,target+(k==='up'?-1:1)));
     if(k==='a'&&rows[target])record('item',undefined,choiceItems[itemRow].id,rows[target].id);
   }else if(phase==='action'){
     const manual=cfg.manualMessages?.()===true;
     if((k==='a'||k==='b')&&(manual?age>=box.frames:!box?.hold&&box?.spellFx!=='cast'&&age>=Math.max(14,box?.noSkipUntil??0)))advance();
   }else if(phase==='not-yet'||phase==='no-usable-item'){
     if(k==='a'||k==='b'){phase='command';age=0;}
   }else if(phase==='rewardText'){
     // XP must remain readable until the player advances to an additional
     // reward. Previously a drop/medal replaced it after only sixteen frames.
     if((k==='a'||k==='b')&&age>=16&&(ledgerCache?.drop||ledgerCache?.medals?.length))afterGrowth();
   }else if(phase==='growthPrompt'){
     if(k==='a'){growthIndex=0;growthLog=rewardCopy(ledgerCache);appendGrowth(ledgerCache.growth[0]);phase='levelUp';age=0;}
   }else if(phase==='levelUp'){
     if(k==='a'&&age>=growthWait()){
       const row=ledgerCache.growth[++growthIndex];age=0;
       if(row)appendGrowth(row);else afterGrowth();
     }
   }else if(phase==='dropText'){
     if(k==='a'||k==='b'){if(++dropPage>=dropCopy(ledgerCache.drop).length)afterDrop();else if(dropPage===1)announce('chest-open');age=0;}
   }else if(phase==='medalText'){
     if((k==='a'||k==='b')&&++medalPage>=ledgerCache.medals.length){phase='result';age=0;}
   }else if(phase==='result'){
     if(model.state().phase==='enemies-fled'){
       if(age>=56&&['a','b','up','down','left','right'].includes(k))acknowledge();
     }else if(k==='a'||k==='b')acknowledge();
   }
   return state();
 }
 function tick(frames=1){
   if(!Number.isSafeInteger(frames)||frames<0)throw new RangeError('Invalid battle ticks');
   const previousAge=age;age+=frames;noSpellMp=Math.max(0,noSpellMp-frames);
   if(phase==='action'&&box?.impactCue&&previousAge<box.hold&&age>=box.hold)announce(box.impactCue);
   if(phase==='action'&&box?.timedCue&&previousAge<box.timedCueAt&&age>=box.timedCueAt)announce(box.timedCue);
   if(phase==='appearance'&&age>=(aff?180:112))choose();
   if(phase==='action'&&age>=box.frames&&cfg.manualMessages?.()!==true)advance();
   if(phase==='rewardText'&&age>=16){
     const ledger=ledgerFor(model.state());
     if(ledger?.growth?.length){phase='growthPrompt';age=0;}
     else if(!ledger?.drop&&!ledger?.medals?.length)afterGrowth();
   }
   return state();
 }
 function line(ctx,gfx,str,x,y){
   for(const c of str){
     const lookup=gfx.glyphId??(x=>gfx.alphabet.indexOf(x==='リ'?'り':x==='ヘ'?'へ':x));
     let k=lookup(c);
     const b=c.normalize('NFD'), base=lookup(b[0]);
     if(base>=0&&(b[1]==='\u3099'||b[1]==='\u309a')){k=base;gfx.drawTile(ctx,b[1]==='\u3099'?106:107,x,y-8);}
     if(k>0)gfx.drawTile(ctx,k,x,y);
     else if(c==='）'){ctx.fillStyle='#fff';[2,3,4,4,4,3,2].forEach((dx,dy)=>ctx.fillRect(x+dx,y+dy,1,1));}
     x+=8;
   }
 }
 const reducedMotion=()=>(typeof cfg.reducedMotion==='function'?cfg.reducedMotion():cfg.reducedMotion)??g.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;
 function draw(ctx,gfx=g.DQ3GFX){
   const reduced=reducedMotion();
   const step=age-(box?.hold??0)-8;
   const [dx,dy]=!reduced&&box?.partyImpact&&step>=0&&step<24?[[0,-2],[0,0],[-2,0],[0,0]][(step>>1)&3]:[0,0];
   if((dx||dy)&&ctx.save&&ctx.restore&&ctx.translate){
     ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);
     ctx.save();ctx.translate(dx,dy);
     try{return drawScene(ctx,gfx,reduced);}finally{ctx.restore();}
   }
   return drawScene(ctx,gfx,reduced);
 }
 function drawScene(ctx,gfx,reduced){
   const v=state();
   ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);
   if(!gfx)return v;
   const hudRows=box?.conditions?model.state().party.map(u=>({...u,condition:box.conditions[u.id]??'normal'})):model.state().party;
   const preHit=box?.hold&&age<box.hold;
   const renderHp=(preHit?box?.beforeHit:undefined)??box?.hp;
   const shown=showGrowth(HUD?.enrich(hudRows,p,renderHp,box?.mp)??v.party);
   const danger=HUD?.danger?.(shown), hasDeath=shown.some(u=>u.condition==='dead'||u.hp===0);
   const red=typeof cfg.dangerRed==='function'?cfg.dangerRed():cfg.dangerRed;
   const tint=red?'#f84c48':hasDeath?'#f7b400':'#2bf403';
   const uiCtx=danger?{fillRect:(...r)=>ctx.fillRect(...r),set fillStyle(v){ctx.fillStyle=v==='#fff'?tint:v;}}:ctx;
   const f=(str,x,y)=>line(uiCtx,gfx,str,x,y);
   const win=(x,y,w,h,title)=>gfx.drawWindow(uiCtx,x,y,w,h,title?{title}:undefined);
   const sceneMembers=v.groups.flatMap(r=>r.members);
   const summonPortrait=u=>g.DQ3DebugMonsters?.portrait(u.nativeId);
   // Positions are event snapshots, not a freshly centered live-enemy
   // list: defeating or fleeing only clears that enemy's own pixels.
   const drawSlots=phase==='action'?(box?.enemySlots??currentSlots):currentSlots;
   // Original Mera/Mahyado briefly replace the entire field palette before
   // the caster caption. A single low-brightness pulse keeps the coverage
   // and ordering without reproducing the native 30 Hz strobe.
   const envelope=(t,n)=>t>=0&&t<n?Math.sin(Math.PI*t/n):0;
   const castMix=!reduced&&box?.spellFx==='cast'&&!box.paletteFlash ? .16*envelope(age,18) : 0;
   const struckMix=!reduced&&box?.spellFx==='hit'&&!box.meraHit ? .3*envelope(age,25) : 0;
   const shade=(amount,warm)=>{
     if(!amount)return ctx;
     const colors=new Map(),target=warm?[231,213,196]:[0,0,0];
     return new Proxy(ctx,{
       get(t,k){const value=Reflect.get(t,k,t);return typeof value==='function'?value.bind(t):value;},
       set(t,k,c){
         if(k==='fillStyle'&&typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)){
           if(!colors.has(c)){
             const q=[1,3,5].map((n,i)=>Math.round(parseInt(c.slice(n,n+2),16)*(1-amount)+target[i]*amount).toString(16).padStart(2,'0'));
             colors.set(c,'#'+q.join(''));
           }
           c=colors.get(c);
         }
         return Reflect.set(t,k,c,t);
       }
     });
   };
   const castContext=shade(castMix,true),hitContext=shade(struckMix,false);
   const showHud=()=>{if(phase!=='appearance'&&HUD)HUD.draw(ctx,{window:win,text:f,separator:(x,y)=>gfx.drawTile(uiCtx,120,x,y),linkMarked:id=>v.linkHud.includes(id)&&(reduced||age%32<16),linkMarker:(x,y)=>gfx.drawTile(uiCtx,114,x,y)},shown);};
   if(e.id==='zoma')showHud();
   for(const u of sceneMembers){
     if(!drawSlots[u.id])continue;
     const [id,x,y]=drawSlots[u.id];
     const spellHit=box?.spellFx==='hit'&&box.spellTarget===u.id&&age<(box.meraHit?30:25);
     if(!(renderHp?.[u.id]??u.hp)&&box?.flash!==u.id&&!spellHit)continue;
     const fxAge=age-(box?.hold??0)-9,zomaBlink=fxAge,meraBlink=age-2;
     const blink=e.id==='zoma'?zomaBlink>=0&&zomaBlink<68&&zomaBlink%17<10:fxAge>=0&&fxAge<28&&fxAge%7<4;
     if(box?.flash===u.id&&!reduced&&blink)continue;
     if(spellHit&&box.meraHit&&!reduced&&meraBlink>=0&&meraBlink<28&&meraBlink%7<4)continue;
     const paint=spellHit?hitContext:castContext;
     const display=(phase==='action'?box?.spectacle:currentSpectacle)?.find(entry=>entry.id===u.id);
     if(display){
       if(display.scale===1)display.source.draw(paint,display.x,display.y);
       else {paint.save();paint.translate(display.x,display.y);paint.scale(display.scale,display.scale);display.source.draw(paint,0,0);paint.restore();}
     }else if(enemyArt.art[id]){
       const unit=u.abyssGuard?{...u,abyssLight:box?.abyssLights?.[u.id]??u.abyssLight,abyssSecondGuard:box?.abyssSecondGuards?.[u.id]??u.abyssSecondGuard,abyssFinal:box?.abyssFinals?.[u.id]??u.abyssFinal}:u;
       const cycle=u.abyssGuard&&!reduced&&box?.orbCycle&&age<32?Math.floor(age/4):undefined;
       enemyArt.drawEnemy(paint,id,x,y,unit,cycle);
     }
     else {
       const art=summonPortrait(u);
       if(art?.rows)for(let j=0;j<art.rows.length;j++)for(let i=0;i<art.w;i++){
         const n=parseInt(art.rows[j][i],16);
         if(n&&art.pal[n]){paint.fillStyle=art.pal[n];paint.fillRect(x+i,y+j,1,1);}
       }
     }
   }
   if(e.id!=='zoma')showHud();
   if(phase==='command'||phase==='target'||phase==='runMenu'||itemView()||spellView()||skillView()){
     const title=Array.from(who(v.shownPlayer)).slice(0,4).join('');
     const commandsNow=commands(v);
     const sublistOverlaps=['items','itemAction','itemGroup'].includes(phase);
     if(!sublistOverlaps){
       win(32,144,64,16+16*commandsNow.length);
       uiCtx.fillStyle='#000';uiCtx.fillRect(40,144,8+8*Array.from(title).length,8);gfx.drawTile(uiCtx,120,40,144);f(title,48,144);
       // The extension toggles abilities with the existing keys, but the
       // visible command window retains the ordinary FC labels only.
       commandsNow.forEach((cmd,i)=>f(caption[cmd],48,160+i*16));
       if(phase==='target'||itemView()||skillView()||age%32<16)gfx.drawTile(uiCtx,114,40,160+cursor*16);
     }
     const groups=visibleGroups(v);
     const drawGroups=(gr,point=false,header=false)=>{
       win(96,144,128,16+16*gr.length);
       gr.forEach((row,i)=>{f(row.name,112,160+i*16);f('ー',176,160+i*16);f(japaneseDigits(row.remaining)+'ひき',192,160+i*16);});
       if(point){uiCtx.fillStyle='#000';uiCtx.fillRect(104,144,16,8);f('→',112,144);if(age%32<16)gfx.drawTile(uiCtx,114,104,header?144:160+target*16);}
     };
     if(phase==='target')drawGroups(groups,true);
     // The FC spell book overlays, rather than replaces, these two frames.
     if(spellView())drawGroups(groups);
     if(phase==='runMenu'){win(96,144,80,32);f('にげる',112,160);if(age%32<16)gfx.drawTile(uiCtx,114,104,160);return v;}
     // Spells and techniques share a single footer in the unused bottom
     // margin. Keep the technique list's wide labels, but free the footer
     // row rather than enclosing it inside a taller window.
     function drawAbilityCost(cost){
       if(!cost)return;
       const amounts=cost.mp.map(japaneseDigits);
       const detail=cost.linked?(amounts.length===2?amounts.join('と'):'ふたりともぜんぶ'):
         cost.all?'ぜんぶ　'+amounts[0]:amounts[0];
       const text='MP　'+detail,x=224-Array.from(text).length*8;
       f(text,x,232);
       const hint=cost.linkTechnique?'れ）'+(cost.hint||'れんけいわざ'):cost.hint;
       if(hint&&Array.from(hint).length<=Math.floor((x-40)/8))f(hint,32,232);
     }
     function drawAbilityList(rows,selected,header,showTarget=false){
       const first=pageStart(selected), local=selected-first;
       const colX=i=>72+Math.floor(i/SPELL_ROWS)*88,rowY=i=>160+(i%SPELL_ROWS)*16;
       win(56,144,184,80);
       drawAbilityCost(v.abilityCost);
       rows.slice(first,first+SPELL_PAGE).forEach((label,i)=>f(cellName(label),colX(i),rowY(i)));
       if(!header&&(age%32<16||showTarget)&&rows[selected]!=null)gfx.drawTile(uiCtx,114,colX(local)-8,rowY(local));
       if(rows.length>SPELL_PAGE){
         // FC III manual p.32/photo14: the list-header arrow is the
         // original selectable next-page affordance, not the skill toggle.
         // Keep it and its existing cursor/input; omit the added page count.
         uiCtx.fillStyle='#000';uiCtx.fillRect(64,144,24,8);f('→',72,144);
         if(header&&age%32<16)gfx.drawTile(uiCtx,114,64,144);
       }
     }
     if(skillView()){
       const rows=skillRows();
       drawAbilityList(rows.map(r=>r.label),skillRow,skillHeader,phase==='hdTarget'||phase==='coverTarget'||phase==='linkPartner');
       if(phase==='hdNoMp'){win(104,192,120,32);f('MPが　たりない！',112,208);}
       if(phase==='hdNoGold'){win(64,176,176,48);f('ゴールドが　たりない！',72,192);f(japaneseDigits(chosenSkill.gold)+'ゴールド　ひつよう',72,208);}
       if(phase==='hdTarget'||phase==='coverTarget'||phase==='linkPartner'){
         const rows=phase==='coverTarget'?coverTargets():phase==='linkPartner'?currentLinkPartners():hdTargets();
         const start=Math.floor(target/4)*4,page=rows.slice(start,start+4);
         const isLink=phase==='linkPartner', firstY=isLink?168:160;
         win(96,144,128,16+16*page.length+(isLink?8:0));
         if(isLink)f('れんけいする なかま',104,152);
         page.forEach((row,i)=>f(Array.from(row.name).slice(0,13).join(''),112,firstY+i*16));
         if(age%32<16)gfx.drawTile(uiCtx,114,104,firstY+(target-start)*16);
       }
       return v;
     }
     if(spellView()){
       const names=choiceSpells.map(row=>cellName(row.label??row.name)),first=pageStart(spellRow),local=spellRow-first;
       const page=names.slice(first,first+SPELL_PAGE);
       // FC: x=64..191, aligned with the command/group frames at y=144.
       // Both columns have their own cursor lane. Retain the native minimum
       // width for each, but grow only as required by added longer names.
       const capacity=labels=>Math.max(6,...labels.map(label=>Array.from(label).length));
       const leftCapacity=capacity(page.slice(0,SPELL_ROWS)),rightCapacity=capacity(page.slice(SPELL_ROWS));
       const colX=i=>80+(i>=SPELL_ROWS?(leftCapacity+1)*8:0);
       const rowY=i=>160+(i%SPELL_ROWS)*16;
       const width=(leftCapacity+rightCapacity+4)*8;
       win(64,144,width,80);
       page.forEach((label,i)=>f(label,colX(i),rowY(i)));
       if(!spellHeader&&(age%32<16||phase==='spellTarget')&&names[spellRow]!=null)gfx.drawTile(uiCtx,114,colX(local)-8,rowY(local));
       if(names.length>SPELL_PAGE){
         uiCtx.fillStyle='#000';uiCtx.fillRect(72,144,24,8);f('→',80,144);
         if(spellHeader&&age%32<16)gfx.drawTile(uiCtx,114,72,144);
       }
       // Keep the added cost independently of the native frame in the
       // unused bottom margin. Comparison mode has no added text here.
       const cost=v.abilityCost;
       if(skills||hd||fighterEnabled)drawAbilityCost(cost);
       if(noSpellMp){win(104,192,120,32);f('MPが　たりない！',112,208);}
       if(phase==='spellTarget'){
         const rows=spellTargets(v);
         if(!allySpellTarget())drawGroups(rows,true,spellTargetHeader);else{
           // In Rev 0A healing can switch sides through the ally window header.
           // Keep this opt-in because only the Zoma behavior is recovered here.
           const both=hasSpellTargetSides(),left=both?168:96,width=both?80:128;
           win(left,144,width,16+16*rows.length);
           if(both){uiCtx.fillStyle='#000';uiCtx.fillRect(left+8,144,16,8);f('→',left+16,144);}
           rows.forEach((row,i)=>f(Array.from(row.name).slice(0,both?8:10).join(''),left+16,160+i*16));
           if(age%32<16)gfx.drawTile(uiCtx,114,left+8,spellTargetHeader?144:160+target*16);
         }
       }
       return v;
     }
     if(phase==='itemTarget'){
       const rows=itemTargets(v);
       win(96,144,128,16+16*rows.length);
       rows.forEach((row,i)=>f(Array.from(row.name).slice(0,10).join(''),112,160+i*16));
       if(age%32<16)gfx.drawTile(uiCtx,114,104,160+target*16);
       return v;
     }
     if(['items','itemAction','itemGroup'].includes(phase)){
       const first=Math.max(0,itemRow-3);
       if(phase!=='itemGroup'){
         const x=phase==='itemAction'?96:64,w=224-x;
         win(x,144,w,80,title);
         choiceItems.slice(first,first+4).forEach((row,i)=>f(Array.from(row.label).slice(0,(w-24)/8).join(''),x+16,160+i*16));
         if(phase!=='items'||age%32<16)gfx.drawTile(uiCtx,114,x+8,160+(itemRow-first)*16);
       }
       if(phase==='itemAction'||phase==='itemGroup'&&!(choiceItems[itemRow].directIfUnequippable&&!choiceItems[itemRow].canEquip)){
         win(32,176,64,choiceItems[itemRow]?.canEquip?48:32);f('つかう',48,192);
         if(choiceItems[itemRow]?.canEquip)f('そうび',48,208);
         if(age%32<16||phase==='itemGroup')gfx.drawTile(uiCtx,114,40,192+itemAction*16);
       }
       if(phase==='itemGroup')drawGroups(weaponGroups(v),true);
     }
   }else{
     win(32,144,192,80);
     let rows=phase==='appearance'&&aff&&age>=112?[aff.matched?'ときの　えにしが　かがやく！':'まものの　まもりが　つよまった！']:phase==='appearance'?e.groups.map(gr=>gr.name+'が　あらわれた！'):phase==='no-usable-item'?['つかえる　どうぐが　ない。']:phase==='not-yet'?['どうぐは　この　たたかいでは','まだ　つかえません。']:box?.lines??[];
     if(hasReward()){
       if(v.modelPhase==='victory'){
        const ledger=v.rewardLedger;
        rows=phase==='medalText'?medalLines():phase==='dropText'?dropCopy(ledger.drop)[dropPage]:phase==='levelUp'?growthLog.slice(-3):ledger?rewardCopy(ledger):
          cfg.victoryLines?.(v)??[japaneseDigits(v.reward.experience)+'ポイントの　けいけんちをかくとく！',japaneseDigits(v.reward.gold)+'ゴールドを　てにいれた！'];
       }
       if(v.modelPhase==='escaped')rows=['うまく　にげきれた！'];
       if(v.modelPhase==='enemies-fled')rows=['まものたちは　にげだした！'.slice(0,Math.floor(age/4)+1)];
       if(v.modelPhase==='defeated')rows=['ぜんめつ　してしまった。'];
       if((phase==='result'||phase==='dropText'||phase==='medalText'||phase==='growthPrompt'||phase==='rewardText'&&age>=16||phase==='levelUp'&&age>=growthWait())&&age%32<16)gfx.drawTile(uiCtx,115,128,208);
     }
     const rowsShown=box?.attackTextAt!==undefined?age<box.attackTextAt?0:age<box.damageTextAt?1:3:preHit?1:3;
     (box?.spellFx==='cast'&&age<(box.castTextAt??18)?[]:rows.slice(0,rowsShown)).forEach((str,i)=>f(str,40,160+i*16));
     if(phase==='result'&&v.rewardLedger){
       const q=v.rewardLedger,rows=q.rows,y=80,wide=rows.some(r=>r.experience>=10000000);
       const digitsAt=(v,y)=>{const n=japaneseDigits(v);f(n,(wide?208:176)-Array.from(n).length*8,y);};
       win(wide?48:64,y,wide?176:128,32+16*rows.length);
       f('G：',104,y+16);digitsAt(q.gold,y+16);
       rows.forEach((r,i)=>{const yy=y+32+16*i;f((r.name||who(r.id))+'：',wide?64:80,yy);digitsAt(r.experience,yy);});
     }
     const pulseAge=box?.paletteWave?age-47:age,duration=box?.paletteWave?8:17;
     if(!reduced&&(box?.paletteFlash||box?.paletteWave)&&pulseAge>=0&&pulseAge<duration){
       const pulse=Math.min(1,Math.max(0,Math.min((pulseAge+1)/4,(duration-pulseAge)/5)));
       const alpha=ctx.globalAlpha??1;ctx.globalAlpha=pulse;
       ctx.fillStyle='#82776e';ctx.fillRect(8,0,248,240);ctx.globalAlpha=alpha;
     }
   }
   return v;
 }
 return Object.freeze({state,input,tick,draw});
}
const api=Object.freeze({create});g.DQ3_NORMAL_BATTLE=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
