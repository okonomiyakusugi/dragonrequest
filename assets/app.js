(() => {
const get=id=>document.getElementById(id),canvas=get('play'), status=get('status'), location=get('location'), pick=get('refpick'), pic=get('refpic');
const eventChecks=Object.freeze({'portoga-truth':'老人に「はなす」と、「はい」「いいえ」で返事が変わります。','assaram-night':'夜のアッサラーム。正面の住人に「はなす」と始まります。',assaram:'武器屋に向いています。Aでコマンドを開き、「はなす」。', 'romaria-crown':'王さまに「はなす」と、王位を引き受けるか試せます。','isis-door':'まほうのかぎを所持。正面の扉に向いたままA。',baharata:'バハラタ入口。町で話を聞いて、誘拐事件を進めます。','baramos-barrier':'右に1マス進むとバリア床を踏みます。効果音は「音声オン」で確認できます。',giaga:'バラモス撃破後。左に1マスで大穴に落ちます。',baramos:'バラモスに向いています。Aでコマンドを開き、「はなす」。',zoma:'上に1マス進むと四連戦が始まります。'});
const jumpId=new URLSearchParams(window.location.search).get('compare');
const debug=window.DQ3DebugMenu?.boot(window.location.search)??{enabled:false,id:'baharata'};
const comparisonId=debug.enabled?debug.id:Object.hasOwn(eventChecks,jumpId)?jumpId:null,comparisonRun=comparisonId!==null;
let debugPanel=null;
const bootCanvas=get('bootScreen'),bootContext=bootCanvas.getContext('2d');
let launchPhase=comparisonRun?'play':'title',bookScreen=null,titleEpoch=0,mapAssetState='ready';
bootCanvas.hidden=comparisonRun;
const compareEncounter=!comparisonRun&&/(?:[?&])encounters=native(?:[&]|$)/.test(window.location?.search||'');
const compareDungeon=!comparisonRun&&/(?:[?&])encounters=dungeons(?:[&]|$)/.test(window.location?.search||'');
get('research-banner').hidden=!comparisonRun&&!compareEncounter&&!compareDungeon;
if(compareEncounter)get('research-banner').textContent='遭遇の照合中。序盤の一部で4人全員が生きている場合のみ、原作の遭遇表で抽選します。';
if(compareDungeon)get('research-banner').textContent='遭遇の照合中。下の世界の陸地と、上・下の世界の一部の洞窟・塔・城で、原作の表示を確認できた編成だけ出現します。';
if(comparisonRun){
 const note=get('research-banner'), links=document.createElement('a');
 note.textContent='確認用（保存なし）｜'+eventChecks[comparisonId]+'　';
 links.href='./events.html';links.textContent='イベント一覧';note.append(links);
}
const refs=window.DQ3_REFERENCES||[];
refs.forEach((r,i)=>{let o=document.createElement('option');o.value=i;o.textContent=r.name;pick.append(o)});
function setRef(){let r=refs[Number(pick.value)];if(r){pic.src=r.url;pic.alt=r.name}}
pick.addEventListener('change',()=>{setRef();canvas.focus({preventScroll:true});});
let game, audio, soundOn=true, scene=null;
const options=new URLSearchParams(window.location.search), settingsKey='aliahan-options-v2:preferences';
const standardPlay=!comparisonRun&&!compareEncounter&&!compareDungeon;
document.body.classList.toggle('research',!standardPlay||debug.enabled);
const readSettings=()=>{try{return JSON.parse(window.localStorage.getItem(settingsKey)||'{}')||{};}catch{return {};}};
const userSettings=standardPlay?readSettings():{};
if(standardPlay&&userSettings.mastery!==true){
 userSettings.mastery=true;
 try{window.localStorage.setItem(settingsKey,JSON.stringify(userSettings));}catch{}
}
const volume=v=>Number.isInteger(v)?Math.min(10,Math.max(0,v)):10;
const audioPreference=readSettings();
const updateVolumes=p=>{audioPreference.bgm=volume(p.bgm);audioPreference.se=volume(p.se);
 audio?.setVolumes?.({bgm:audioPreference.bgm/10,se:audioPreference.se/10});};

// Ordinary games always include completed gameplay features. Old URL
// overrides and previously persisted OFF preferences cannot change gameplay.
const bagRequested=standardPlay||options.get('bag')==='1';
const equipRequested=standardPlay;
const hdJobsRequested=standardPlay;
const seedsRequested=standardPlay;
const travelersRequested=standardPlay;
const hint=s=>s.room==='king'&&s.mode==='walk'&&s.flags?.audience&&s.flags?.kingFarewell?'王さまとの話は済みました。階段から城を出られます。':s.room==='upstairs'&&s.mode==='walk'&&s.x===4&&s.y===6?'移動できます。ベッド脇からは上に進めます。':s.room==='upstairs'&&s.mode==='sequence'?'お母さんが歩いている間はその場で待ちます。':s.hint||s.goal||'';
const names={upstairs:'自宅（2階）',downstairs:'自宅（1階）',home:'自宅',home2:'自宅',home_up:'自宅',home_down:'自宅',town:'アリアハンの町',castle:'アリアハン城',castle1:'アリアハン城',castle2:'玉座の間',throne:'玉座の間',king:'玉座の間',surface:'フィールド',registration:'ルイーダの酒場（2階）'};
function launchLabels(){
 get('retryMap').hidden=launchPhase!=='play'||mapAssetState!=='failed';
 if(launchPhase==='play')return false;
 location.textContent=launchPhase==='books'?'ぼうけんのしょ':'タイトル';
 if(launchPhase==='books')describeBooks();
 else status.textContent='タイトル';
 return true;
}
function show(s){if(launchLabels()||!s)return;const place=String(s.room||s.scene||'');location.textContent=s.encounter?.encounter==='debug-monsters'?'試験戦闘':s.roomName||names[place]||'アリアハン';
status.textContent=mapAssetState==='loading'?'場面の画像を読み込んでいます…':mapAssetState==='failed'?'場面の画像を読み込めませんでした。進行はそのままで再試行できます。':hint(s);
const arena=s.menu?.panel;
const watching=arena?.kind==='arena'&&(
 (arena.phase==='transition'&&arena.frame>=138)||
 ['appearance','battle','result','leaveText','leaveConfirm','leaveReply'].includes(arena.phase)
);
const cursedNoaniels=!(s.quest?.f60b7&4)&&['r11','r119','r120'].includes(place);
const tedonDay=!comparisonRun&&['r21','r133','r134'].includes(place)&&!s.quest?.overworldNight;
const areaTrack=cursedNoaniels?'silent':tedonDay?'tedon-day':watching?'battle':s.airborne?'ramia':place==='zenithKeep'?'castle':place==='mysteryShrine'?'shrine':place==='zomaAbyss'?'cave':/^hopeVision/.test(place)?'shrine':place==='ancientFutureRosh'?'field':place==='ancientFutureIshi'?'town':globalThis.DQ3ThirdWorld?.track(place)?globalThis.DQ3ThirdWorld.track(place):/^tower/.test(place)?'tower':globalThis.DQ3HiddenCave?.isDungeon(place)?'cave':place==='r156'||place==='r157'?place:s.aboard?'sea':(scene==='surface'||scene==='lower')?'field':s.event==='story'||(s.event==='wake'&&s.page===0)?'silent':scene;
const track=s.mode==='ending'?'silent':s.innMusic?'inn-rest':s.mapMusic?s.mapMusic:s.battleTransitionMusic&&s.mode!=='battle'?'battle':s.mode==='battle'?
 (s.battleMusicCue==='defeat'?'defeat':s.battleMusicCue==='victory'?'victory':s.battleMusicCue==='level-up'?'level-up':s.battleMusicCue==='area'?areaTrack:(['zoma','zoma-abyss','nizelpha'].includes(s.encounter?.encounter)?'zoma':'battle')):areaTrack;if(soundOn)useSound(()=>audio?.scene(track));}
function useSound(fn){try{const p=fn?.();p?.catch?.(()=>{});return p;}catch{}}
get('retryMap').addEventListener('click',()=>{game?.retryAssets?.();canvas.focus({preventScroll:true});});
const titleFrames=[[0,1],[32,32],[35,35],[38,38],[41,41],[164,164],[167,167],[170,170],[173,173]];
const titleImages=new Map();
const imageFor=f=>{
 if(!titleImages.has(f)){
  const img=new Image();img.src='./assets/boot-title-'+String(f).padStart(4,'0')+'.png';
  titleImages.set(f,img);
 }
 return titleImages.get(f);
};
const defaultPhase=()=>launchPhase!=='play';
function showLaunch(phase){launchPhase=phase;if(phase!=='books')useSound(()=>audio?.scene('silent'));bootCanvas.dataset.phase=phase;bootCanvas.hidden=phase==='play';get('restart').hidden=phase!=='play';launchLabels();}
function title(){
 const epoch=++titleEpoch;showLaunch('title');game?.pause(true);
 const started=performance.now();titleFrames.forEach(([,frame])=>imageFor(frame));
 function tick(now){
  if(titleEpoch!==epoch||launchPhase!=='title')return;
  const f=(now-started)*60/1000;
  const image=imageFor(titleFrames.reduce((prev,row)=>f>=row[0]?row[1]:prev,1));
  bootContext.fillStyle='#000';bootContext.fillRect(0,0,256,240);
  if(image.complete&&image.naturalWidth)bootContext.drawImage(image,0,0);
  if(f>=244&&game&&bookScreen){openBooks();return;}
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}
function chooseBook(slot,kind,name,source,displaySpeed,heroSex){
 if(!game.selectBook(slot,kind,name,source,displaySpeed,heroSex))return false;
 const label=get('activeBookLabel');label.textContent='使用中：冒険の書 '+slot;label.hidden=false;
 showLaunch('play');game.pause(false);show(game.state());canvas.focus({preventScroll:true});
 return true;
}
function describeBooks(){
 const state=bookScreen?.getState?.();
 if(launchPhase!=='books')return;
 const music=options.get('bookBgm')!=='0'&&['commands','slots','copyTo','confirm'].includes(state?.phase);
 useSound(()=>audio?.scene(music?'bookSelect':'silent'));
 if(!state){status.textContent='十字キーで選ぶ　Aで決定　Bで戻る';return;}
 const page=state.phase==='speed'?'おこのみの　ひょうじそくどは？':state.phase==='gender'?'せいべつを　えらんでください':state.phase==='name'||state.mode==='name'?'なまえを　いれてください':Number.isInteger(state.slot)?'ぼうけんのしょ '+state.slot:'ぼうけんのしょ';
 const msg=page+(state.phase==='name'?'。十字キーで選ぶ、Aで決定、Bで冒険の書へ戻る。「もどる」で下線を戻す。':'。十字キーで選ぶ、Aで決定、Bで戻る。');
 if(status.textContent!==msg)status.textContent=msg;
}
function openBooks(){
 if(comparisonRun||!game||!bookScreen||launchPhase==='books')return;
 ++titleEpoch;releasePad();game.pause(true);
 showLaunch('books');bookScreen.open();bookScreen.draw?.();describeBooks();canvas.focus({preventScroll:true});
}
function closeBooks(){
 if(Number.isInteger(game?.activeBook?.())){showLaunch('play');game.pause(false);canvas.focus({preventScroll:true});}
 // Native B does not leave the initial main menu.
}
function launchInput(key){
 if(launchPhase==='title')return true; // native title is timed, not a START prompt
 if(launchPhase!=='books')return false;
 bookScreen?.input(key);if(launchPhase==='books'){bookScreen?.draw?.();describeBooks();}
 return true;
}
window.addEventListener('keydown',e=>{
 if(!defaultPhase()||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target?.closest?.('[data-utility]')&&(e.key==='Enter'||e.key===' '))return;
 const key={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',z:'a',enter:'a',' ':'a',x:'b',escape:'b'}[e.key.toLowerCase()];
 if(key){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){resumeOnGesture(e);launchInput(key);}}
},true);
get('resume').addEventListener('click',openBooks);
get('restart').addEventListener('click',()=>{
 if(!game)return;
 if(!comparisonRun){openBooks();return;}
 releasePad();
 if(debugPanel)debugPanel.restart();else game.startResearchCheckpoint?.(comparisonId);
 show(game.state());canvas.focus({preventScroll:true});
});
const soundButton=get('audio');
let soundAttempt=0,soundStatus='ready',lastSoundTry=-Infinity,bookConfirmPending=null;
function bookConfirm(){
 if(!soundOn||!audio)return;
 if(audio.state?.()==='running'){bookConfirmPending=null;useSound(()=>audio.play('confirm'));}
 else bookConfirmPending=performance.now();
}
function flushBookConfirm(){
 const t=bookConfirmPending;bookConfirmPending=null;
 if(t!==null&&soundOn&&performance.now()-t<=500)useSound(()=>audio?.play('confirm'));
}
function paintSound(phase){
 soundStatus=phase;
 soundButton.setAttribute('aria-pressed',['on','ready','starting'].includes(phase)?'true':'false');
 soundButton.textContent=phase==='on'||phase==='ready'?'音声オン':phase==='starting'?'音声を開始中':phase==='retry'?'音声を再開':'音声オフ';
}
let changedAudioSession=null;
function gameMediaSession(on){
 try{
  const s=window.navigator?.audioSession;
  if(!s)return;
  if(on&&s.type!=='playback'){const prior=s.type;s.type='playback';changedAudioSession={session:s,prior};}
  else if(!on&&changedAudioSession){const {session,prior}=changedAudioSession;if(session.type==='playback')session.type=prior;changedAudioSession=null;}
 }catch{}
}
function resumeSound(force=false){
 if(!soundOn||!audio)return;
 const now=performance.now();
 if(!force&&(audio.state?.()==='running'||now-lastSoundTry<180))return;
 lastSoundTry=now;
 gameMediaSession(true);
 const attempt=++soundAttempt;
 // Invoke resume in the direct trusted gesture, not after an await or timer.
 paintSound('starting');
 useSound(()=>audio.mute(false));
 show(game?.state());
 const pending=audio.enable();
 const timer=setTimeout(()=>{if(attempt===soundAttempt&&soundOn&&soundStatus==='starting')paintSound('retry');},650);
 Promise.resolve(pending).then(ok=>{
  clearTimeout(timer);
  if(attempt===soundAttempt&&soundOn){paintSound(ok?'on':'retry');if(ok){game?.setEndingMuted?.(false);flushBookConfirm();}}
 },()=>{
  clearTimeout(timer);
  if(attempt===soundAttempt&&soundOn)paintSound('retry');
 });
}
soundButton.addEventListener('click',()=>{
 if(soundOn&&['on','ready','starting'].includes(soundStatus)){
  soundOn=false;bookConfirmPending=null;++soundAttempt;paintSound('off');game?.setEndingMuted?.(true);
  useSound(()=>audio?.mute(true));gameMediaSession(false);
 }else{
  soundOn=true;game?.setEndingMuted?.(false);resumeSound(true);
 }
 canvas.focus({preventScroll:true});
});
const resumeOnGesture=e=>{
 if(e.isTrusted&&e.target!==soundButton&&soundOn&&audio?.state?.()!=='running')resumeSound();
};
window.addEventListener('pointerup',resumeOnGesture,{capture:true,passive:true});
window.addEventListener('touchend',resumeOnGesture,{capture:true,passive:true});
window.addEventListener('keydown',resumeOnGesture,{capture:true});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&soundOn&&soundStatus!=='ready'&&audio?.state?.()!=='running')paintSound('retry');
});
const padSources=new Map();
const lastPadGesture=new WeakMap();
const recentlyHandled=b=>performance.now()-(lastPadGesture.get(b)??-Infinity)<650;
function beginPad(id,b,kind){
 if(!game||padSources.has(id))return false;
 const k=b.dataset.key;
 // A finger normally emits both pointerdown and touchstart. One launch
 // edge per button, including the touch companion after the first edge
 // selected a book and switched to gameplay.
 const companion=[...padSources.values()].some(a=>a.b===b&&a.launch);
 const launch=companion||launchPhase!=='play';
 padSources.set(id,{b,k,kind,launch});b.dataset.held='true';
 lastPadGesture.set(b,performance.now());
 if(launch){if(!companion)launchInput(k);}
 else game.press(k,id);
 return true;
}
function endPad(id){
 const held=padSources.get(id);
 if(!held)return false;
 padSources.delete(id);
 held.b.dataset.held=String([...padSources.values()].some(item=>item.b===held.b));
 lastPadGesture.set(held.b,performance.now());
 if(!held.launch)game?.release(held.k,id);
 return true;
}
function releasePad(){for(const id of padSources.keys())endPad(id);resetStick();}
for(const b of document.querySelectorAll('[data-key]')){
 const k=b.dataset.key;
 // On Windows native Enter auto-repeat must not generate repeated click edges.
 b.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault();});
 b.addEventListener('pointerdown',e=>{
  const touch=e.pointerType==='touch';
  if(!touch&&e.button!==0)return;
  if(!beginPad('pointer:'+e.pointerId,b,touch?'touch-pointer':'pointer'))return;
  // TouchEvent below owns touch gesture cancellation and release. Mouse/pen
  // still use capture, and PointerEvent-only clients can still operate.
  if(!touch){e.preventDefault();try{b.setPointerCapture?.(e.pointerId)}catch{}}
 });
 b.addEventListener('touchstart',e=>{
  if(!game)return;
  for(const t of e.changedTouches)beginPad('touch:'+t.identifier,b,'touch');
  if(e.cancelable)e.preventDefault();
 },{passive:false});
 b.addEventListener('lostpointercapture',e=>{
  const id='pointer:'+e.pointerId;
  if(padSources.get(id)?.kind==='pointer')endPad(id);
 });
 b.addEventListener('contextmenu',e=>e.preventDefault());
 // Native keyboard/AT activation emits a click, and some embedded previews
 // emit only click. Suppress only pointer events that the pad just handled.
 b.addEventListener('click',e=>{
  if((e.detail!==0&&recentlyHandled(b))||(e.detail===0&&!e.isTrusted&&recentlyHandled(b)))return;
  if(!launchInput(k))game?.tap(k);
 });
}
// Floating cardinal stick. The first contact is the neutral origin; only
// displacement decides a direction. One source per pointer permits B + stick
// multi-touch without stealing or releasing the other player's button.
const stickZone=get('moveStick');
let stickContact=null;
const stickDead=12,stickRelease=8,stickRadius=34;
function drawStick(x,y,dx=0,dy=0){
 const rect=stickZone.getBoundingClientRect(),d=Math.hypot(dx,dy),scale=d>stickRadius?stickRadius/d:1;
 stickZone.style.setProperty('--sx',(x-rect.left)+'px');stickZone.style.setProperty('--sy',(y-rect.top)+'px');
 stickZone.style.setProperty('--dx',(dx*scale)+'px');stickZone.style.setProperty('--dy',(dy*scale)+'px');
}
function releaseStickDir(q){if(q?.dir&&!q.launch)game?.release(q.dir,q.source);if(q)q.dir=null;}
function resetStick(id){
 const q=stickContact;if(!q||(id!==undefined&&q.id!==id))return false;
 stickContact=null;releaseStickDir(q);stickZone.dataset.active='false';
 for(const k of ['--sx','--sy','--dx','--dy'])stickZone.style.removeProperty(k);
 return true;
}
function beginStick(id,x,y){
 if(!game||stickContact||!Number.isFinite(x)||!Number.isFinite(y))return false;
 stickContact={id,source:'stick:'+id,x,y,dir:null,launch:launchPhase!=='play'};
 stickZone.dataset.active='true';drawStick(x,y);return true;
}
function moveStick(id,x,y){
 const q=stickContact;if(!q||q.id!==id||!Number.isFinite(x)||!Number.isFinite(y))return false;
 const dx=x-q.x,dy=y-q.y,ax=Math.abs(dx),ay=Math.abs(dy);drawStick(q.x,q.y,dx,dy);
 const distance=Math.hypot(dx,dy),horizontal=q.dir==='left'||q.dir==='right';
 let next=null;
 if(distance>=(q.dir?stickRelease:stickDead)){
  // Hysteresis keeps a nearly diagonal thumb from alternating two directions.
  const useX=q.dir?(horizontal?ax*1.18>=ay:ax>ay*1.18):ax>=ay;
  next=useX?(dx<0?'left':'right'):(dy<0?'up':'down');
 }
 if(next===q.dir)return true;
 releaseStickDir(q);q.dir=next;
 if(next){if(q.launch){if(launchPhase!=='play')launchInput(next);}else game?.press(next,q.source);}
 return true;
}
if('PointerEvent' in window){
 stickZone.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.button!==0)return;if(beginStick('p'+e.pointerId,e.clientX,e.clientY)){e.preventDefault();try{stickZone.setPointerCapture?.(e.pointerId);}catch{}}});
 stickZone.addEventListener('pointermove',e=>{if(moveStick('p'+e.pointerId,e.clientX,e.clientY)&&e.cancelable)e.preventDefault();});
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(resetStick('p'+e.pointerId)&&e.cancelable)e.preventDefault();},true);
 stickZone.addEventListener('lostpointercapture',e=>resetStick('p'+e.pointerId));
 // Pair the parallel TouchEvent stream with the captured pointer when
 // available, so older iOS WebViews cannot leave the direction held when
 // the joystick finger lifts but an A/B finger is still down.
 stickZone.addEventListener('touchstart',e=>{
   for(const t of e.changedTouches){
    if(!stickContact){if(beginStick('t'+t.identifier,t.clientX,t.clientY)){stickContact.touchId=t.identifier;break;}}
    else if(stickContact.touchId===undefined&&Math.hypot(t.clientX-stickContact.x,t.clientY-stickContact.y)<24){stickContact.touchId=t.identifier;break;}
   }
   if(e.cancelable)e.preventDefault();
 },{passive:false});
 window.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(stickContact?.touchId===t.identifier&&moveStick(stickContact.id,t.clientX,t.clientY)&&e.cancelable)e.preventDefault();},{capture:true,passive:false});
 for(const event of ['touchend','touchcancel'])window.addEventListener(event,e=>{
   for(const t of e.changedTouches)if(stickContact?.touchId===t.identifier){resetStick(stickContact.id);if(e.cancelable)e.preventDefault();break;}
 },{capture:true,passive:false});
}else{
 stickZone.addEventListener('touchstart',e=>{for(const t of e.changedTouches)if(beginStick('t'+t.identifier,t.clientX,t.clientY))break;if(e.cancelable)e.preventDefault();},{passive:false});
 window.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(moveStick('t'+t.identifier,t.clientX,t.clientY)&&e.cancelable)e.preventDefault();},{capture:true,passive:false});
 for(const event of ['touchend','touchcancel'])window.addEventListener(event,e=>{for(const t of e.changedTouches)if(resetStick('t'+t.identifier)&&e.cancelable)e.preventDefault();},{capture:true,passive:false});
}
// FC reserved buttons: tactile feedback only. Keep taps from bubbling into
// browser double-tap zoom or the six gameplay controls.
const controller=document.querySelector('.pad');
controller.addEventListener('dblclick',e=>e.preventDefault());
controller.addEventListener('contextmenu',e=>e.preventDefault());
for(const b of controller.querySelectorAll('[data-utility]')){
 const clear=()=>{b.dataset.held='false';};
 b.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType!=='touch')return;b.dataset.held='true';try{b.setPointerCapture?.(e.pointerId);}catch{}});
 for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])b.addEventListener(event,clear);
 b.addEventListener('touchstart',e=>{b.dataset.held='true';if(e.cancelable)e.preventDefault();},{passive:false});
 for(const event of ['touchend','touchcancel'])b.addEventListener(event,e=>{clear();if(e.cancelable)e.preventDefault();},{passive:false});
}
for(const event of ['pointerup','pointercancel']){
 window.addEventListener(event,e=>endPad('pointer:'+e.pointerId),true);
}
window.addEventListener('touchmove',e=>{
 for(const t of e.changedTouches){
  if(padSources.has('touch:'+t.identifier)){
   if(e.cancelable)e.preventDefault();
   break;
  }
 }
},{capture:true,passive:false});
for(const event of ['touchend','touchcancel']){
 window.addEventListener(event,e=>{
  let found=false;
  for(const t of e.changedTouches)found=endPad('touch:'+t.identifier)||found;
  if(!found)return;
  if(e.cancelable)e.preventDefault();
  // Some embedded WebViews omit pointerup/cancel even after TouchEvent ends.
  // Do not release the companion pointers early while fingers are still down.
  if(!e.touches.length){
   for(const [id,source] of padSources){if(source.kind==='touch-pointer')endPad(id);}
  }
 },{capture:true,passive:false});
}
window.addEventListener('blur',releasePad);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releasePad()});
(async()=>{try{
  status.textContent='ゲームを起動しています…';
  const loadEncounterScript=(file,check)=>window[check]?Promise.resolve(true):new Promise(resolve=>{
    const el=document.createElement('script');
    const timeout=setTimeout(()=>{el.remove();resolve(false);},5000);
    const [name,cache]=file.split('?');el.src='./assets/'+name+'.js'+(cache?'?'+cache:'');
    const done=ok=>{clearTimeout(timeout);resolve(ok);};
    el.onload=()=>done(!!window[check]);el.onerror=()=>done(false);
    document.head.appendChild(el);
  });
  const sfcEncounterAreas=standardPlay;
  // Exact FC profiles are the default. The previous SFC regional override is deliberately selectable for comparison.
  const nativeEncountersPrecise=options.get('encounters')!=='sfc';
  const [nativeReady,clawReady,localDungeonReady,noanielsReady]=await Promise.all([
    (standardPlay||compareEncounter||compareDungeon||debug.enabled)&&loadEncounterScript('encounters-native-candidate?v=1.0.307','DQ3NativeEncounters'),
    (standardPlay||compareDungeon)&&loadEncounterScript('encounter-golden-claws','DQ3GoldenClawEncounter'),
    (sfcEncounterAreas||compareDungeon||debug.enabled)&&loadEncounterScript('encounters-upper-dungeons-observed','DQ3UpperDungeonObserved'),
    (sfcEncounterAreas||compareDungeon||debug.enabled)&&loadEncounterScript('encounters-noaniels-observed','DQ3NoanielsDungeonObserved')
  ]);
  if(debug.enabled||standardPlay)await Promise.all([
    loadEncounterScript('debug-monster-facts','DQ3DebugMonsterFacts'),
    loadEncounterScript('debug-monsters?v=1.0.176','DQ3DebugMonsters')
  ]);
  const dungeonReady=compareDungeon&&nativeReady&&clawReady&&localDungeonReady&&noanielsReady&&typeof window.DQ3NativeEncounters.gate==='function';
  if(compareEncounter&&!nativeReady||compareDungeon&&!dungeonReady)get('research-banner').textContent='原作遭遇の比較データを読み込めなかったため、従来の遭遇で起動しました。';
  // The core loads first. These readers are small, but don't hold the title
  // screen or the adventure-book selector behind a mobile asset request.
  let lowerLoad=null;
  function prepareLowerField(){
    if(comparisonRun)return;
    lowerLoad??=Promise.all([
     loadEncounterScript('encounters-native-candidate?v=1.0.307','DQ3NativeEncounters'),
     loadEncounterScript('encounter-golden-claws','DQ3GoldenClawEncounter'),
     loadEncounterScript('encounters-upper-dungeons-observed','DQ3UpperDungeonObserved'),
     (compareEncounter||compareDungeon)?Promise.resolve(true):loadEncounterScript('encounters-noaniels-observed','DQ3NoanielsDungeonObserved')
    ]).then(flags=>{if(!flags.every(Boolean))lowerLoad=null;});
  }
  game=await window.DQ3.create(canvas,{goldenClawsResearch:standardPlay||compareDungeon,reserveBag:bagRequested,hdJobs:hdJobsRequested,registrationSeeds:seedsRequested,equipmentExtras:equipRequested,settingsEnabled:standardPlay,lockGameplayFeatures:standardPlay,masteryAvailable:standardPlay,fieldSettings:{bgm:volume(audioPreference.bgm),se:volume(audioPreference.se),travelers:travelersRequested,mastery:standardPlay,textSpeed:userSettings.textSpeed,battleSpeed:userSettings.battleSpeed,bag:bagRequested,equip:equipRequested,mantan:standardPlay},onSettingsChange:settings=>{updateVolumes(settings);if(standardPlay)try{window.localStorage.setItem(settingsKey,JSON.stringify(settings));}catch{}},stepBack:true,bDash:standardPlay,skillsEnabled:standardPlay,dangerRed:options.get('red')==='1',nativeEncounters:compareEncounter&&nativeReady,upperDungeonEncounters:dungeonReady,nativeLowerField:!comparisonRun,najimiLive:!comparisonRun&&!compareEncounter&&!compareDungeon,nativeHoimiSlime:!comparisonRun&&!compareEncounter&&!compareDungeon,nativeHunterFly:!comparisonRun&&!compareEncounter&&!compareDungeon,nativeBaharataAnt:!comparisonRun&&!compareEncounter&&!compareDungeon,nativeNoanielsEntrances:!comparisonRun&&!compareEncounter&&!compareDungeon,nativeForestBasement:!comparisonRun&&!compareEncounter&&!compareDungeon,nativeCapeCave:!comparisonRun&&!compareEncounter&&!compareDungeon,measuredBattle:!standardPlay&&!(compareEncounter&&nativeReady),requireBookSelection:!comparisonRun,startPaused:!comparisonRun,sfcEncounterAreas,nativeEncountersPrecise,worldEncounters:standardPlay,comparisonOnly:comparisonRun,debugMode:debug.enabled,onChange:show,onReturnTitle:()=>{releasePad();get('activeBookLabel').hidden=true;title();},onAssetState:k=>{
    mapAssetState=k;
    if(game)show(game.state());
  },onSound:k=>{if(soundOn)return useSound(()=>['olivia-song','olivia-reunion','yamabiko-flute','yamabiko-echo','silver-harp'].includes(k)?audio?.fieldCue(k):audio?.play(k));},onScene:k=>{if(['lower','r46','r163','r60','r214','r215','r151','r159','r45'].includes(k))prepareLowerField();scene=({upstairs:'home',downstairs:'home',home_up:'home',home_down:'home',king:'castle',throne:'castle',registration:'town'})[k]||k;},onFinish:show});
  get('restart').disabled=false;
  if(comparisonRun){
   const launcher=get('restart');launcher.textContent='イベントをやり直す';launcher.removeAttribute('aria-haspopup');launcher.removeAttribute('aria-controls');
   if(debug.enabled){
    debugPanel=window.DQ3DebugMenu.mount({game,canvas,initial:comparisonId,onPause:()=>{releasePad();},onChange:(state,id,label)=>{
     get('research-banner').textContent='比較専用・保存なし｜'+label+'　'+(eventChecks[id]||'');show(state);
    }});
    if(!debugPanel||!debugPanel.start(comparisonId))throw new Error('デバッグ用チェックポイントを読み込めませんでした');
    debugPanel.open();
   }else if(!game.startResearchCheckpoint(comparisonId))throw new Error('確認用イベントのロードに失敗');
  }
  else {
   bookScreen=window.DQ3BookScreen?.create(bootCanvas,{books:()=>game.books(),prepareCopy:game.prepareBookCopy,activeBook:()=>game.activeBook(),select:chooseBook,close:closeBooks,onConfirm:bookConfirm});
   if(!bookScreen)throw new Error('冒険の書の画面が読み込めませんでした。');
   title();
  }
  window.DQ3_PLAY=game;show(game.state());
  const s=document.createElement('script');s.src='./assets/audio.js?v=1.0.354';s.async=true;
  s.onload=()=>{
   audio=window.DQ3Audio;
   if(audio){
    updateVolumes(audioPreference);soundButton.disabled=false;paintSound(soundOn?'ready':'off');
    if(launchPhase==='books')describeBooks();
    audio.onState?.(state=>{
     if(soundOn&&soundStatus==='on'&&state!=='running')paintSound('retry');
    });
   }
  };
  s.onerror=()=>{get('audio').textContent='音声を利用できません';};
  document.head.appendChild(s);
  prepareLowerField();
}catch(e){document.body.classList.add('game-failed');status.textContent='起動できませんでした。Safariでページを再読み込みしてください。';console.error(e)}})();
})();