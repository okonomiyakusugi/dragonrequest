/* Opening game runtime. No emulator or ROM code. */
(() => {
  'use strict';
  const D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  // Native Rev0A record-keeper return table, selected at the audience.
  const revivalPlaces=Object.freeze({king:['king',[9,5],'upper'],romaria:['r74',[18,4],'upper'],edinbear:['r79',[15,8],'upper'],isis:['r86',[10,5],'upper'],dama:['r51',[15,37],'upper'],samanao:['r97',[14,12],'upper'],ladatorm:['r107',[10,5],'lower']});
  const validRevivalOrigin=k=>typeof k==='string'&&Object.hasOwn(revivalPlaces,k);
  const revivalDocks=Object.freeze({king:[168,220],romaria:[50,87],edinbear:[17,43],isis:[41,109],dama:[126,132],samanao:[224,171],ladatorm:[47,51]});
  const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',KeyZ:'a',KeyX:'b',Space:'a',Enter:'a',Escape:'b',Backspace:'b'};
  const whiten='#fcfcfc', FRAME=1000/60, MENU=['はなす','じゅもん','つよさ','どうぐ','そうび','しらべる'];
  // Original measured tile sequences for two separate actors in the same camera.
  const dirs=(...groups)=>groups.flatMap(([dir,n])=>Array(n).fill(dir));
  const marchHero=dirs(['left',2],['up',6],['right',2],['up',3],['right',9],['up',7]);
  const marchMother=dirs(['left',1],['up',6],['right',2],['up',3],['right',10],['up',7]);
  const motherSprite={up:'motherUp',left:'motherLeft',right:'motherRight',down:'mother'};
  const pair=(v,fb=[0,0])=>Array.isArray(v)?v:v&&Number.isFinite(v.x)?[v.x,v.y]:fb;
  const getDir=(dx,dy)=>dx<0?'left':dx>0?'right':dy<0?'up':'down';
  async function create(canvas,opt={}){
    const lockedGameplay=opt.lockGameplayFeatures===true&&opt.comparisonOnly!==true;
    // Enforce at the runtime boundary as well as the browser launcher.
    if(lockedGameplay)opt={...opt,reserveBag:true,hdJobs:true,registrationSeeds:true,equipmentExtras:true,settingsEnabled:true,skillsEnabled:true,masteryEnabled:true,fieldSettings:{...opt.fieldSettings,mastery:true,travelers:true,bag:true,equip:true,mantan:true}};
    const lockedKeys=lockedGameplay?['bag','equip','mantan','mastery','travelers']:['mastery'];
    const masteryAvailable=opt.comparisonOnly!==true&&opt.masteryAvailable!==false;
    const transitionFx=globalThis.DQ3TransitionFX;
    const fxEnabled=!!transitionFx&&(opt.presentationEffects??!opt.manualTick)&&!opt.fastTransitions;
    const reducedMotion=opt.reducedMotion??globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;
    let screenCut=null,samanaoEscort=null;
    const reserve=globalThis.DQ3ReserveBag, medals=globalThis.DQ3MonsterMedals;
    let addonBag=opt.reserveBag===true&&!!reserve,addonDanger=opt.dangerRed===true;
    const canSettings=opt.settingsEnabled===true&&opt.comparisonOnly!==true;
    const speed=v=>Number.isInteger(v)?Math.min(8,Math.max(1,v)):3;
    const jobMastery=globalThis.DQ3JobMastery;
    let masteryRecord=Object.create(null),discoveredJobs=new Set(),travelerVisit=0,travelerOffer=null;
    const masteryLive=()=>masteryAvailable&&!comparisonOnly&&!s.checkpoint;
    function noteJobs(jobs){
      for(const job of jobs)if(typeof job==='string'&&Object.hasOwn(jobMastery?.config||{},job))discoveredJobs.add(job);
    }
    function noteCareer(row){
      if(row)noteJobs([row.job,row.careerGrowthJob,...(row.vocationLicenses||[])]);
    }
    function masteryRows(id){
      const rows=jobMastery?.labelsFor(masteryRecord[id],true,fieldParty().find(a=>a.id===id)??{id})??[];
      if(debugSession||comparisonOnly||s.checkpoint)return rows;
      return rows.map(row=>discoveredJobs.has(row.job)?row:{...row,label:'？？？？？？？？',rank:0,wins:0,nextWins:null,unknown:true});
    }
    const masterySkillBook=actor=>globalThis.DQ3_WAR_RESEARCH?.masterySkills?.(actor)||[];
    const volume=v=>Number.isInteger(v)?Math.min(10,Math.max(0,v)):10;
    const preferences={bgm:volume(opt.fieldSettings?.bgm),se:volume(opt.fieldSettings?.se),travelers:canSettings&&opt.fieldSettings?.travelers===true,mastery:masteryAvailable,textSpeed:canSettings?speed(opt.fieldSettings?.textSpeed):3,battleSpeed:canSettings?speed(opt.fieldSettings?.battleSpeed):3,
      bag:addonBag,equip:opt.equipmentExtras===true,mantan:canSettings?opt.fieldSettings?.mantan!==false:addonBag};
    const defaultBattleSpeed=preferences.battleSpeed;
    const validDisplaySpeed=v=>Number.isInteger(v)&&v>=1&&v<=8;
    function setBookSpeed(value){
      preferences.battleSpeed=validDisplaySpeed(value)?value:defaultBattleSpeed;
      credits.delete('battle');
    }
    function updateSettings(patch){
      const prevBattleSpeed=preferences.battleSpeed;
      for(const k of Object.keys(preferences)){
        if(!Object.hasOwn(patch,k)||lockedKeys.includes(k))continue;
        if(k==='textSpeed'||k==='battleSpeed'){if(Number.isInteger(patch[k]))preferences[k]=speed(patch[k]);}
        else if(k==='bgm'||k==='se'){if(Number.isInteger(patch[k]))preferences[k]=volume(patch[k]);}
        else if(typeof patch[k]==='boolean')preferences[k]=patch[k];
      }
      addonBag=preferences.bag&&!!reserve;if(!preferences.travelers)travelerOffer=null;
      if(preferences.battleSpeed!==prevBattleSpeed){credits.delete('battle');persistBookSpeed();}
      // A book-specific speed is never written over the older global fallback.
      opt.onSettingsChange?.({...preferences,...(strictBook&&slot!==null?{battleSpeed:defaultBattleSpeed}:{})});
    }
    const rates=[160,130,100,82,68,55,45,35];const credits=new Map();
    function scaledFrames(channel,setting){
      if(preferences[setting]===3||channel==='battle'&&preferences[setting]===8&&!comparisonOnly&&!s.checkpoint){credits.delete(channel);return 1;}
      const count=(credits.get(channel)||0)+rates[preferences[setting]-1],steps=Math.floor(count/100);
      credits.set(channel,count%100);return steps;
    }

    const extraFieldOn=()=>!s.quest.crownKing&&(!!debugSession||opt.hdJobs===true&&!comparisonOnly&&!s.checkpoint);
    let fieldGlow=null;
    const stealthRandom=opt.fieldSkillRandom??Math.random;
    const boundedSneak=n=>Number.isInteger(n)?Math.max(0,Math.min(128,n)):0;
    const raw=opt.maps||globalThis.DQ3_MAPS||{};
    const ext=globalThis.DQ3Extension;
    const fieldPartyVisual=globalThis.DQ3PartyField?.create();
    const hidden=globalThis.DQ3HiddenCave,tower=globalThis.DQ3HiddenTower,ice=globalThis.DQ3IceCave,abyss=globalThis.DQ3ZomaAbyss,ancient=globalThis.DQ3ThirdWorld;
    const campaign=globalThis.DQ3Campaign,shipQuest=globalThis.DQ3ShipQuest,levels=globalThis.DQ3Levels;
    const encounterSampler=opt.encounters===false?null:globalThis.DQ3_ENCOUNTERS?.create({rng:opt.battleRandom,grace:8,cooldown:6});
    const mid=globalThis.DQ3MidEncounters,midSampler=opt.encounters===false?null:mid?.create({rng:opt.battleRandom,grace:8,cooldown:6});
    const nativeEncounterRules=globalThis.DQ3NativeEncounters;
    const upperDungeonRules=globalThis.DQ3UpperDungeonObserved;
    const upperDungeonSampler=opt.encounters!==false&&opt.upperDungeonEncounters===true&&nativeEncounterRules?upperDungeonRules?.create(nativeEncounterRules,{rng:opt.encounterRandom??opt.battleRandom}):null;
    const noanielsDungeonRules=globalThis.DQ3NoanielsDungeonObserved;
    const noanielsDungeonSampler=opt.encounters!==false&&opt.upperDungeonEncounters===true&&nativeEncounterRules?
      noanielsDungeonRules?.create(nativeEncounterRules,{rng:opt.encounterRandom??opt.battleRandom}):null;
    const noanielsDefaultRooms=new Set(['r46','r163']);
    let defaultNoanielsSampler=null, defaultLowerSampler=null, defaultNajimiSampler=null,defaultAntSampler=null;
    function standardNajimi(spot){
      if(!opt.najimiLive&&!opt.najimiResearch||s.checkpoint)return null;
      if(opt.najimiLive){const party=fieldParty();if(![1,4].includes(party.length)||!party.every(u=>u.hp>0))return null;}
      const rules=globalThis.DQ3NajimiObserved,basis=globalThis.DQ3NativeEncounters;
      if(!basis||!rules?.scope(spot))return null;
      defaultNajimiSampler??=rules.create(basis,{rng:opt.encounterRandom??opt.battleRandom,strict:opt.najimiLive===true});
      return defaultNajimiSampler?[defaultNajimiSampler,rules]:null;
    }
    function standardNoaniels(spot){
      if(!opt.nativeNoanielsEntrances||s.checkpoint||!noanielsDefaultRooms.has(spot.room))return null;
      const rules=globalThis.DQ3NoanielsDungeonObserved,basis=globalThis.DQ3NativeEncounters;
      if(!basis||!rules?.scope(spot))return null;
      defaultNoanielsSampler??=rules.create(basis,{rng:opt.encounterRandom??opt.battleRandom});
      return defaultNoanielsSampler?[defaultNoanielsSampler,rules]:null;
    }
    let defaultForestSampler=null;
    function standardForest(spot){
      if(!opt.nativeForestBasement||s.checkpoint||comparisonOnly)return null;
      const rules=globalThis.DQ3ForestObserved,basis=globalThis.DQ3NativeEncounters;
      if(!basis||!rules?.scope(spot))return null;
      defaultForestSampler??=rules.create(basis,{rng:opt.encounterRandom??opt.battleRandom});
      return defaultForestSampler?[defaultForestSampler,rules]:null;
    }
    let defaultCapeSampler=null;
    function standardCape(spot){
      if(!opt.nativeCapeCave||s.checkpoint||comparisonOnly)return null;
      const rules=globalThis.DQ3CapeObserved,basis=globalThis.DQ3NativeEncounters;
      if(!basis||!rules?.scope(spot))return null;
      defaultCapeSampler??=rules.create(basis,{rng:opt.encounterRandom??opt.battleRandom});
      return defaultCapeSampler?[defaultCapeSampler,rules]:null;
    }
    function standardLower(spot){
      if(!opt.nativeLowerField||s.checkpoint||spot.room!=='lower')return null;
      const book=globalThis.DQ3UpperDungeonObserved, decoder=globalThis.DQ3NativeEncounters;
      if(!decoder||!book?.scope(spot))return null;
      defaultLowerSampler??=book.create(decoder,{rng:opt.encounterRandom??opt.battleRandom});
      return defaultLowerSampler?[defaultLowerSampler,book]:null;
    }
    const nativeSampler=opt.encounters!==false&&opt.nativeEncounters===true?nativeEncounterRules?.create({rng:opt.encounterRandom??opt.battleRandom}):null;
    const quest=globalThis.DQ3Quest,ramia=globalThis.DQ3Ramia,ghost=globalThis.DQ3GhostField;
    const lowerWorld=globalThis.DQ3World?.lower;
    const endor=globalThis.DQ3EndorCasino,counters=globalThis.DQ3EndorCounters,roadShrine=globalThis.DQ3RoadShrine,bookshop=globalThis.DQ3Bookshop;
    const maps={...(lowerWorld?{lower:{name:"アレフガルド",w:lowerWorld.w,h:lowerWorld.h,pad:0,image:"./assets/surface-atlas.png"}}:{}),...(raw.rooms||raw),...(campaign?.rooms||{}),...(endor?.rooms||{}),...(roadShrine?.rooms||{}),...(ext?{surface:ext.surfaceMap}:{})};
    const gfx=opt.gfx||globalThis.DQ3GFX||globalThis.DQ3_GFX||{};
    const text=opt.text||globalThis.DQ3_TEXT||{};
    // The black opening doesn't need an image. Don't make startup depend on
    // every map's Image.onload: some embedded viewers never dispatch it.
    const bitmaps=new Map();
    const timeoutMs=Number.isFinite(opt.assetTimeoutMs)?opt.assetTimeoutMs:7000;
    let lastAssetNotice='';
    function bitmap(src) {
      if(typeof src!=='string'||!src)return null;
      const cached=bitmaps.get(src);
      if(cached)return cached;
      const rec={state:'loading',image:null,dispose:null,src};
      bitmaps.set(src,rec);
      let i;
      try{i=new Image();}catch{rec.state='failed';return rec;}
      // Keep listening after a timeout so a late real load can still recover.
      const t=setTimeout(()=>{if(rec.state==='loading')rec.state='failed';},timeoutMs);
      const ready=()=>{clearTimeout(t);rec.state='ready';rec.image=i;};
      i.onload=ready;
      i.onerror=()=>{clearTimeout(t);rec.state='failed';};
      rec.dispose=()=>{clearTimeout(t);i.onload=i.onerror=null;};
      try {
        i.src=src;
        if(i.complete&&(i.naturalWidth||i.width))ready();
        else if(typeof i.decode==='function')i.decode().then(ready,()=>{});
      } catch {clearTimeout(t);rec.state='failed';}
      return rec;
    }
    const aliahanNight=(id=s.room)=>s.quest.overworldNight===true&&['town','castle','king'].includes(id);
    const regionalNightRooms=new Set([...(campaign?.data.regionalNights||[]),'r117',...(globalThis.DQ3NativeResidentPhases?.rooms||[])]);
    const regionalShopClosures=new Set(['r1','r9','r10','r12','r15','r20','r25','r80','r94','r116','r117']);
    const regionalNight=(id=s.room)=>s.quest.overworldNight===true&&regionalNightRooms.has(id);
    let surfaceDawnPending=false;
    const surfacePhase=()=>{
      if(screenCut?.kind==='ranarutaField')return transitionFx.ranarutaFieldPhase(screenCut.ranarutaStart,screenCut.age);
      const n=s.quest.fieldClock??(s.quest.overworldNight?151:0);
      return n===0&&surfaceDawnPending?'predawn':n<=60?'normal':n<=120?'bright':n<=150?'night':n<=180?'midnight':'predawn';
    };
    const gateOutdoor=id=>id==='r43'||id==='r44';
    // Color selection is separate from NPC schedules. These rooms retain
    // the town's field clock even when the original actor table is shared.
    const additionalNightRooms=new Set('timeVaultIsis upstairs registration r2 r4 r6 r15 r21 r24 r27 r29 r32 r33 r35 r37 r38 r39 r44 r66 r67 r69 r72 r75 r76 r77 r78 r84 r83 r97 r98 r99 r100 r109 r110 r111 r112 r114 r115 r116 r117 r125 r126 r133 r134 r138 r139 r141 r144 r146 r147 r148 r151 r152 r155'.split(' '));
    // These added underground shops and reception rooms share the upper-world
    // town clock, but are not members of the native NPC schedule table.
    // True caves, the always-dark lower world and time-echo stages are excluded.
    const serviceNightRooms=new Set(['isisBookshop','medalWell','endorCasino','roadShrine','pachisi2','pachisi3','pachisiJipangWell','pachisi5']);
    const nativeColorNight=(id=s.room)=>aliahanNight(id)||regionalNight(id)||((additionalNightRooms.has(id)||serviceNightRooms.has(id)||globalThis.DQ3TimeVaults?.nightRoom(id))&&s.quest.overworldNight===true)||((id==='r150'||id==='r86'||id==='r51'||gateOutdoor(id))&&s.quest.overworldNight===true)||
      (id==='surface'&&['night','midnight','predawn'].includes(surfacePhase()));
    const nightBackgroundNames=new Set(['town-image','town-interiorImage','luida-town','castle-image','king-image','legacy-town-atlas','legacy-castle-atlas','legacy-king-atlas','r86-atlas','r51-atlas']);
    for(const id of [...regionalNightRooms,...additionalNightRooms])nightBackgroundNames.add(id+'-atlas');
    for(const id of ['upstairs-image','registration','legacy-upstairs-atlas','legacy-registration-atlas','r42-atlas','r47-atlas','dq3-endor-casino'])nightBackgroundNames.add(id);
    const phasedBackground=(url,id=s.room)=>{
      if(typeof url!=='string')return url;
      if(globalThis.DQ3WorldTree?.isRoom(id)&&s.quest.overworldNight&&url.endsWith('/world-tree-atlas.png'))return url.replace(/\.png$/,'-night.png');
      if(id==='r61'&&url.endsWith('/r61-atlas.png'))return url+'?v=1.0.274';
      if((id==='surface'||id===ancient?.field||id===rift?.continent)&&url.endsWith('/surface-atlas.png')){
        const phase=surfacePhase();
        const atlas=phase==='normal'?url:url.replace(/\.png$/,'-'+phase+'.png');
        return id==='surface'?atlas+'?v=1.0.279':atlas;
      }
      // The oasis and Isis town use byte-identical daytime tiles, so the
      // established Isis night atlas aligns with every oasis tile as well.
      // Both aboveground halves of the Romaria checkpoint share one atlas.
      if(ancient?.isRoom(id)&&id!==ancient.field&&s.quest.overworldNight===true&&/\/(r20|r85|r107)-atlas\.png$/.test(url))return url.replace(/\.png$/,'-night.png');
      if([rift?.city,rift?.castleFloor,rift?.capital].includes(id)&&s.quest.overworldNight===true&&/legacy-(town|castle|king)-atlas\.png$/.test(url))return url.replace(/\.png$/,'-night.png');
      if(gateOutdoor(id)&&nativeColorNight(id)&&/\/r4[34]-atlas\.png$/.test(url))
        return url.replace(/r4[34]-atlas\.png$/,'r43-atlas-night.png?v=1.0.189');
      if(id==='r150'&&nativeColorNight(id)&&url.endsWith('/r150-atlas.png'))
        return url.replace(/r150-atlas\.png$/,'r80-atlas-night.png');
      // The Izanai entrance and Tedon daytime atlases are pixel-identical.
      // Reuse the existing native night palette without darkening the cave.
      if(id==='r152'&&nativeColorNight(id)&&url.endsWith('/r152-atlas.png'))
        return url.replace(/r152-atlas\.png$/,'r21-atlas-night.png');
      return nativeColorNight(id)?url.replace(/([^/]+)\.png$/, (full,name)=>nightBackgroundNames.has(name)?name+'-night.png':full):url;
    };
    const source=id=>{const r=maps[id];return r&&(r.image||r.bg||r.background);};
    const luidaInside=()=>!!ext&&s.room==='town'&&!!s.flags.luidaInterior;
    const luidaImage='./assets/luida-town.png';
    const indoor=()=>s.room==='town'&&s.x>=3&&s.x<=6&&s.y>=38&&s.y<=40;
    function notice(state){
      if(lastAssetNotice===state)return;
      lastAssetNotice=state;opt.onAssetState?.(state);
    }
    const roofView=()=>globalThis.DQ3Interiors?.view(maps[s.room],s.room,s.x,s.y)||null;
    const visibleBase=()=>{
      if(luidaInside())return luidaImage;
      if(!campaign?.rooms[s.room]&&roofView()?.zone&&nativeData()?.image)return nativeData().image;
      return indoor()?(maps.town?.interiorImage||source(s.room)):source(s.room);
    };
    // A variant uses the same map/atlas coordinates; never substitute between
    // rooms or different layers (e.g. town exterior and interiors).
    const readyPalette=new Map();
    function paletteBitmap(base,shown=false){
      const current=bitmap(phasedBackground(base));
      if(!current)return {current,usable:current};
      const key=s.room+'\0'+base;
      if(current.state==='ready'){
        if(shown)readyPalette.set(key,current);
        return {current,usable:current};
      }
      const original=readyPalette.get(key);
      return {current,usable:original?.state==='ready'?original:current};
    }
    function visibleAssetsReady(){
      if(!introVisual().world){notice('ready');return true;}
      const {current,usable}=paletteBitmap(visibleBase());
      notice(current?.state||'ready');
      return !usable||usable.state==='ready';
    }
    function retryAssets(){
      for(const [url,rec] of bitmaps)if(rec.state==='failed'){
        rec.dispose?.();bitmaps.delete(url);
      }
      visibleAssetsReady();
    }
    const c=canvas.getContext('2d',{alpha:false});
    if(!c)throw new Error('Canvas 2D is unavailable');
    canvas.width=256;canvas.height=240;c.imageSmoothingEnabled=false;
    const debugMode=opt.debugMode===true&&opt.comparisonOnly===true, debugSandbox=globalThis.DQ3DebugSandbox;
    let debugSession=null;
    const debugActor=id=>debugSession?.party.find(row=>row.id===id);
    let s,dlg=null,walk=null,sequence=null,paused=opt.startPaused===true,killed=false,loop=0,clock=0,elapsed=0,frame=0,menu=0;
    let elderAge=0, elderStep=0, elderX=112, elderY=80, elderTarget=null, elderDir='left', townCut=null, battle=null, guild=null, registration=null, shop=null;
    // Physical sources can overlap (e.g. ArrowRight + D + a held touch).
    // Last direction pressed wins, and releasing one source never releases another.
    const held=new Map(), stairSources=new Set(), dashSources=new Set(), inputs=[];
    // A B held to move must not become a dialogue advance when a step
    // triggers a cutscene. Only a fresh B press in that window can do so.
    const isDialogueButton=([source,btn])=>btn==='a'||(btn==='b'&&!dashSources.has(source));
    let lateCut=null,olivia=null,endingPlayer=null,endingMuted=true,boatTransit=null;
    let innWallet=false;
    let baharataNorthRetry=false;
    let ghostDemonDefeated=false; // FC: temporary until a floor change or another encounter.
    let residents=null, stairsCut=null, restCut=null, sealCut=null, itemPanel=null, fieldPanel=null, chapterCut=null, rescuePose=null, rockMove=null, innCut=null;
    const timing=globalThis.DQ3DialogueTiming;
    const mainReveal=timing?.create({instant:opt.fastText}), panelReveal=timing?.create({instant:opt.fastText});
    function syncPanel(){
      const v=['nativeShop','church','dama','vault'].includes(fieldPanel?.kind)?fieldPanel.api.view():s.mode==='guild'?guild?.view():s.mode==='registration'?registration?.view():shop?.state();
      if(!v||!panelReveal){panelReveal?.clear();return v;}
      const key=JSON.stringify([s.mode,v.mode??v.phase,v.messageId,v.page??0,v.lines]);
      panelReveal.sync(key,v.lines,{carry:s.mode==='shop'||s.mode==='registration',nativePrint:true});
      return v;
    }
    // The original pulse cue belongs to newly revealed quoted speech.
    // Compare before/after reveal only; draw() and button polls are silent.
    const speakMode=(lines,initial=false)=>{
      let voiced=initial;
      for(const line of lines||[])for(const ch of line){
        if(ch==='「')voiced=true;
        else if(ch==='」')voiced=false;
      }
      return voiced;
    };
    function revealWithSpeech(reveal,allowed,initial=false,rawRows=null){
      if(!reveal)return;
      const ticks=opt.fastText?1:scaledFrames(reveal,'textSpeed');if(!ticks)return;
      if(!allowed||opt.fastText||typeof opt.onSound!=='function'){reveal.tick(ticks);return;}
      const count=reveal.visibleCount(),before=rawRows?null:reveal.lines();
      const nextCount=reveal.tick(ticks);
      if(nextCount===count)return;
      let voiced=initial,played=false;
      if(rawRows?.length){
        // Captured rows reveal at their actual fixed-width tile positions.
        for(let pos=0;pos<nextCount;pos++){
          const col=pos%18,row=rawRows[Math.floor(pos/18)]||'';
          const id=parseInt(row.slice(36+2*col,38+2*col),16);
          if(id===0x70)voiced=true;
          if(pos>=count&&voiced&&Number.isFinite(id)&&![0,0x6a,0x6b,0x72,0x73].includes(id)){
            sound('dialogue-voice');break;
          }
        }
        return;
      }
      const after=reveal.lines();
      for(let row=0;row<after.length;row++){
        const prev=timing.glyphs(before[row]||''),next=timing.glyphs(after[row]);
        for(let i=0;i<next.length;i++){
          const ch=next[i];
          if(ch==='「')voiced=true;
          else if(ch==='」')voiced=false;
          if(i>=prev.length&&voiced&&!played&&!/^[\s゛゜\u3099\u309a]+$/u.test(ch)){
            sound('dialogue-voice');played=true;
          }
        }
      }
    }
    const panelLines=v=>panelReveal?.lines()||v.lines;
    const panelDone=()=>!panelReveal||panelReveal.done();
    const actorRows={...(globalThis.DQ3_NPC_DATA?.rooms||{}),...(campaign?.data.actors||{}),...(endor?.rooms?.endorCasino?{endorCasino:endor.actors('endorCasino')}:{})};
    if(gfx.actors&&globalThis.DQ3_CHAPTER_GFX)Object.assign(gfx.actors,globalThis.DQ3_CHAPTER_GFX);
    globalThis.DQ3RiftRealms?.installYamatoSprite();
    const roofAt=(x,y)=>!!(parseInt(room().tileIDs?.[y]?.slice(x*2,(x+1)*2)||'0',16)&32);
    let assaram=null,arenaVisit=null;
    // Field-only temporary disguise. Never serialized into an adventure book.
    const staffForms=Object.freeze([
      ['ホビット','r47actor4'],['おんなのひと','r12actor5'],
      ['おどりこ','r12actor8'],['おじいさん','r141actor4'],
      ['しょうにん','r94actor4'],['あらくれ','r12actor9'],
      // r12actor11 is a sleeping actor, not a walking disguise.
      ['まもの','r4actor4'],['スライム','field-rescue-slime']
    ]);
    const staffDuration=32; // Browser tuning until exact FC expiry is measured.
    let staffForm=null;
    const fieldInvisible=()=>s.edinInvisible===true||s.remuolSteps>0;
    const beginInvisibility=(item=false,steps=25)=>{
      s.remuolSteps=steps;s.remuolSource=item?'herb':'spell';s.remuolFade=false;
      // The old Edinbear flag was a gate-only workaround. The shared step
      // counter now controls movement, drawing and talk for both sources.
      s.edinInvisible=false;
      // Use the existing common FC spell cue until a native transparency-specific cue is verified.
      sound('fc-spell-cast');
    };
    const clearFieldInvisibility=(audible=false)=>{const wasInvisible=fieldInvisible();s.remuolSteps=0;s.remuolSource=null;s.remuolFade=false;s.edinInvisible=false;if(audible&&wasInvisible)sound('fc-spell-cast');};
    const residentVisible=n=>{
      // Original actor tables contain unspawned off-map slots for later
      // story phases. Preserve the records; render/block only after they
      // are placed inside the current map by its event.
      const bounds=campaign?.rooms?.[s.room];
      if(bounds&&(n.x<0||n.y<0||n.x>=bounds.w||n.y>=bounds.h))return false;
      if(s.room==='r156'&&n.id==='r156actor1'&&ghostDemonDefeated)return false;
      if(n.id?.startsWith('memory-guardian-'))return !globalThis.DQ3TimeVaults?.memoryWon(s.quest,globalThis.DQ3TimeVaults?.memoryRoom(s.room));
      if(n.warriorEcho)return rift?.yamatoWon(s.quest)&&!rift.yamatoWarriorRejoined(s.quest);
      if(n.heartEcho&&rift?.yamatoWon(s.quest))return false;
      if(s.room==='r37'&&n.id==='r37actor2'&&(s.quest.iceCaveOpen||s.quest.ramia?.f60b9&64))return false;
      if(assaram&&((s.room==='r12'&&n.id==='r12actor13night')||(s.room==='r122'&&n.id==='r122actor0night'&&assaram.father)))return false;
      if(s.room==='r204'&&[128,192].includes(s.quest.f60c5)&&[10,11,12,13].includes(n.slot)
        &&(s.event!=='quest:423'||s.page>=2))return false;
      if((s.room==='r15'&&chapterCut?.actor==='priest'&&n.slot===0)||(s.room==='r78'&&[0,1,2].includes(n.slot))||(s.room==='r24'&&n.slot===1)||(s.room==='r9'&&n.slot===3)||(s.room==='r178'&&rescuePose&&[5,6].includes(n.slot))||n.id==='r47actor0'||n.id==='r48actor0'||
       (n.hideDuring&&s.event===n.hideDuring)||n.after&&!s.flags[n.after]||n.before&&s.flags[n.before])return false;
      const view=roofView();
      if(view&&globalThis.DQ3Interiors)return globalThis.DQ3Interiors.visible(view,n);
      return n.zone==='luida'?luidaInside():n.zone==='house'?indoor():n.zone==='outside'?!luidaInside()&&!indoor()&&!roofAt(n.x,n.y):true;
    };
    // Rev 0A packs the night table independently; day slot numbers are not night identities.
    const aliahanNightResidents={
      town:[
        ['watch',4,37,4,'up',1466],
        ['east',22,33,7,'right',769],
        ['southeast',23,38,5,'right',768]
      ],
      castle:[
        ['west-guard',14,28,6,'down',777],
        ['east-guard',15,28,6,'down',778]
      ],
      king:[]
    };
    const aliahanNightText={
      391:[['＊「ああああや　どうしたの？','おうさまに　あっていらっしゃい。']],
      536:[['＊「たびびとの　やどに　ようこそ。','こんな　よふけまで','おつかれさまでした。']],
      768:[['＊「きょうは　もう　みせじまいだ。','いえで　ゆっくり　ねむって','あした　また　きておくれ！']],
      769:[['＊「おう！　ひるま　さかばであった','にいちゃんじゃねえか。ひっく。']],
      777:[['＊「おうさまは　すでに','おやすみのはずだ！']],
      778:[['＊「こんやは　やどに　とまるなどし','あさになったら　くるがよい。']],
      1466:[['＊「まあ　おそかったのねっ。','でも　ぶじで　ほんとうに','よかったわ！'],['＊「もう　うえにいって','おやすみなさい。']]
    };
    // FC Rev0A message records 1641–1654: return from defeating Baramos.
    // Text recovered verbatim; resident assignment reconstructed by context.
    const aliahanBaramosText={"1641":[["＊「なんと　まおうバラモスを","たおしなさったか！？　そなたこそ","まことの　ゆうしゃ　じゃ！"]],"1642":[["＊「アりアハンに","おかえりなさいまし！"],["＊「バラモスを　たおしたという","うわさは　すでに　ここにも","とどいていますわ！"]],"1643":[["＊「あなたこそ","まことの　ゆうしゃです！"]],"1644":[["＊「ああ！","バラモスが　いなくなったなんて","ゆめのよう　ですわ！"]],"1645":[["＊「さあ　はやく　おしろに！","おうさまも　きっと","およろこび　でしょう！"]],"1646":[["＊「これで　きっと","へいわな　よのなかが","おとずれること　でしょう。"]],"1647":[["＊「さすが　オルテガの　むすこ！","わかき　えいゆうの","たんじょうだ！"]],"1648":[["＊「おかえりなさい　ああああ。","かあさんは　うれしくて……。"],["＊「いまの　おまえの　すがたを","とうさんにも　みせたかったわ。","ああ　ああああ……。"]],"1649":[["＊「ああああくらい","りっぱな　ゆうしゃは　おらん！","このじいの　まごじゃ！"]],"1650":[["＊「さあ　はやく　おうさまの","もとへ！","おまちかね　ですぞ！"]],"1651":[["＊「バラモスが　いなくなったのに","おしろの　そとに","あそびに　いかせてもらえないの。"],["＊「おとうさまったら","けっきょく　わたしを　そとに","だしたくなかっただけなのね……。"]],"1652":[["＊「ゆうしゃ　ああああ　ばんざい"]],"1653":[["＊「おいたわしや。","おうさまは　すっかり　ちからを","なくされたようじゃ。"]],"1654":[["＊「これで　また　アりアハンのな　が","せかいに　とどろくだろう！","じつに　めでたい！"]]};
    const phaseResidents=(id,rows)=>{
      // Merchant-town rosters are selected below from native stage-specific data.
      if(id==='r117')return rows.filter(r=>r.phase==null);
      // FC Rev0A r51 actor table: slots 0–3 have both day/night flags;
      // slots 4–9 are day-only. Four visitors reappear in the inn's own
      // native night table (r92), so never render them twice.
      if(id==='r51'&&s.quest.overworldNight===true)return rows.filter(r=>r.slot>=0&&r.slot<=3);
      if(id==='r86')return rows.filter(r=>r.phase===(s.quest.overworldNight?'night':'day'));
      // Town tables are compact and independent, not alternate poses of day slots.
      if(regionalNightRooms.has(id)){
        const night=regionalNight(id)&&!(id==='r74'&&s.quest.crownKing);
        return rows.filter(a=>night?a.phase==='night':a.phase==null);
      }
      if(!aliahanNight(id))return rows;
      const retained=id==='town'?rows.filter(r=>['town-0','town-1','town-2','town-3'].includes(r.id)):[];
      return retained.concat(aliahanNightResidents[id].map(([key,x,y,type,dir,message])=>
        ({id:id+'-night-'+key,sprite:id+'Actor'+type,x,y,dir,message,zone:'outside'})));
    };
    // These original dialogue records identify sleeping or motionless residents.
    // Record 866 is a corpse: it retains its native pose and direction.
    const sleepingResidentLines=new Set([770,775,782,814,831,832,834,836,837,851,856,857,859,860,866,889,909,975,1268,1596]);
    function sleepingResident(n,id=s.room,q=s.quest){
      // The powder restores Noaniels' active daytime and nighttime dialogue.
      // Before it, the sleeping villagers use their original sleeping poses.
      if(['r11','r120'].includes(id))return !(q.f60b7&4);
      if(n.sleeping===true)return true;
      // Himiko's night pose is a fixed sleeping sprite; the hiss is her sleep dialogue.
      if(id==='r23'&&q.overworldNight===true&&(n.id==='r23actor8night'||['r23actor8night','r23actor9night'].includes(n.sprite)))return true;
      const night=q.overworldNight===true, native=globalThis.DQ3NativeNpcDialogue;
      const phaseMessage=night?n.nightMessage??n.message:n.message;
      const fallback=native?.lookup(n.id,night,!!(q.f60b7&4));
      const message=phaseMessage??(fallback?.[0]==='speech'?fallback[1]:null);
      if(sleepingResidentLines.has(message))return true;
      const lines=n.lines??campaign?.data?.messages?.[message]??globalThis.DQ3_NPC_DATA?.messages?.[message]??native?.lines(message);
      // The raw tables sometimes provide direct text instead of a numeric
      // message. Match only sleep-talking cues, not references to other sleepers.
      return Array.isArray(lines)&&/(ぐうぐう|グーグー|むにゃ|ムニャ|すやすや|スヤスヤ|スースー|コックり|こっくり|コックリ)/.test(lines.flat().join(' '));
    }
    // New story phase (not native FC dialogue): the three visitors who
    // announced their desired jobs have finished their first job change by
    // the time the player obtains a ship. Their original inn sleeping poses
    // stay on the beds, with matching dreams and identities at night.
    const damaAfterShip=()=>!comparisonOnly&&!s.checkpoint&&!!(s.quest.shipGranted||(s.quest.f60b8&128)||(s.quest.f60cb&128)||s.rotoTitle);
    const damaBaramosWon=()=>!!(s.quest.f60cb&128)||s.rotoTitle;
    const damaVisitorJobs=Object.freeze({
      r51actor6:'party:merchant:male',r51actor7:'party:mage:female',r51actor8:'party:fighter:female'
    });
    const damaVisitorSpeech=Object.freeze({
      r51actor4:[['＊「てんしょくした　ひとたちを','　　みてごらん。'],['　　それまで　つんだ　けいけんは','　　あたらしい　みちでも','　　むだには　ならぬものじゃ。']],
      r51actor5:[['＊「このあいだ　まほうつかいから','　　せんしになった　わかものが','　　おったよ。'],['　　つるぎも　じゅもんも','　　つかいこなすと　はりきって','　　しゅぎょうに　でていったぞ。']],
      r51actor6:[['＊「ぼくね　しょうにんに','　　なれたんだ！'],['　　いつか　ふねにのって','　　とおいくにで　しょうばいを','　　するんだ！']],
      r51actor7:[['＊「あたし　まほうつかいに','　　なったの！'],['　　まだ　メラしか　じしんは','　　ないけど　まいにち','　　べんきょうしているわ。']],
      r51actor8:[['＊「ついに　ぶとうかに','　　てんしょくしました。'],['　　からだは　まだ　なれませんが','　　しゅぎょうを　つづけて','　　つよくなりたいです。']],
      r51actor9:[['＊「みんな　てんしょくして','　　おったのう。'],['　　わしも　ぴちぴちギャルに','　　なりたいが……。','　　まだ　ゆるしが　でんわい。']],
      r92actor2:[['＊「はるかひがしの　うみには','　　ジパングとよばれる','　　おうごんのくにが　あるという。'],['　　ふねを　てにいれたなら','　　いちど　おとずれてみるがよい。']],
      r92actor2night:[['＊「ぐうぐう……。','　　もう　いっかい　あちょー！']],
      r92actor3night:[['＊「ぐうぐう……。','　　わしも　てんしょくを……。','　　ぴちぴちギャルじゃ……。']],
      r92actor4night:[['＊「むにゃむにゃ……。','　　ふねいっぱいの　おたから……。']],
      r92actor5night:[['＊「ひるまの　しゅぎょうで','　　みんな　つかれたようだ。']],
      r92actor6night:[['＊「すやすや……。','　　メラ……　メラミ……。']]
    });
    const damaAfterBaramosSpeech=Object.freeze({
      r51actor4:[['＊「まおうが　たおれたと','　　きいたぞ。'],['　　たたかいで　つんだ　けいけんも','　　これからは　ひとを　たすける','　　ために　いかせると　よいな。']],
      r51actor5:[['＊「ゆうしゃたちが　まおうを','　　たおしたと　いうではないか。'],['　　ちからも　まほうも','　　ひとを　まもるために','　　つかってほしいものじゃ。']],
      r51actor6:[['＊「まおうが　いなくなったなら','　　ぼくも　うみを　わたれるね！'],['　　こまっている　まちに','　　たべものを　とどける','　　しょうにんに　なるんだ！']],
      r51actor7:[['＊「まおうを　たおしたのね！'],['　　あたしも　まほうを　つかって','　　ひとびとの　くらしを','　　たすけたいな。']],
      r51actor8:[['＊「まおうが　たおされたと','　　ききました。'],['　　これからも　しゅぎょうして','　　よわい　ひとを　まもる','　　ぶとうかに　なります。']],
      r51actor9:[['＊「ほっほっほ！　ついに','　　ぴちぴちギャルに　なれたのじゃ！'],['　　まおうも　たおれたことじゃ。','　　これからは　わしも','　　じんせいを　たのしむぞい！']],
      r92actor2:[['＊「まおうが　たおされたと','　　うみのむこうにも','　　うわさが　ひろがることだろう。'],['　　いつか　ジパングへも','　　たびに　でてみたいものじゃ。']],
      r92actor2night:[['＊「ぐうぐう……。','　　もう　みんな　あんしんじゃ……。']],
      r92actor3night:[['＊「ぐうぐう……。','　　ぴちぴちギャルに','　　なれたぞい……。']],
      r92actor4night:[['＊「むにゃむにゃ……。','　　みんなに　パンを……。']],
      r92actor5night:[['＊「まおうが　たおれたと　きいた。','　　みんな　きもちよさそうに','　　ねむっているよ。']],
      r92actor6night:[['＊「すやすや……。','　　まほうで　あかりを……。']]
    });
    // Only expose the added job paths when the mastery rules are active.
    // Each named prerequisite matches DQ3JobMastery.config, and mastering
    // the prerequisite jobs means reaching their final (eighth) star.
    const damaVisitorHints=Object.freeze({
      r51actor6:[
        ['　　しょうにんに　くわえて','　　とうぞくと　まものつかいも','　　きわめてみたいな。'],
        ['　　そうしたら　レンジャーに','　　なれるんだって！']],
      r51actor7:[
        ['　　まほうつかいと　そうりょの','　　ふたつの　みちを　きわめれば','　　けんじゃに　なれるんだって。']],
      r51actor8:[
        ['　　せんしと　ぶとうかの','　　ふたつを　きわめたものが','　　バトルマスターだそうです。']],
      r92actor2night:[['　　バトルマスター……。']],
      r92actor4night:[['　　レンジャーに　なるぞ……。']],
      r92actor6night:[['　　けんじゃに　なるの……。']]
    });
    const damaBaramosHints=Object.freeze({
      r51actor6:[
        ['　　しょうにん　とうぞく','　　まものつかいを　きわめて','　　レンジャーに　なりたいな。'],
        ['　　そうすれば　どんなところへも','　　たすけに　いけるだろ？']],
      r51actor7:[
        ['　　そうりょの　みちも','　　きわめれば　けんじゃとして','　　みんなを　たすけられるわね。']],
      r51actor8:[
        ['　　ぶとうかと　そうりょを','　　きわめると　パラディンに','　　なれるそうです。'],
        ['　　ひとを　まもれる','　　そんな　パラディンに','　　なりたいものです。']],
      r92actor2night:[['　　パラディンに……。']],
      r92actor4night:[['　　レンジャー……。']],
      r92actor6night:[['　　けんじゃ……。']]
    });
    const resetResidents=()=>{
      if(assaram&&!s.quest.overworldNight){assaram=null;fieldPartyVisual?.reset?.(s,displayParty());}
      const layout=shipQuest?.placement(s.room,s.quest)||{};
      const purple=globalThis.DQ3PurpleOrb?.placement(s.room,s.quest);
      let base=phaseResidents(s.room,actorRows[s.room]||[]).filter(v=>!purple?.hideSlots?.includes(v.slot)&&!(s.room==='r23'&&((v.slot===8&&s.quest.orochiInjured)||(s.quest.orochiRevealed&&[0,4,5,8].includes(v.slot)))));
      base=globalThis.DQ3NativeResidentPhases?.rows(s.room,actorRows[s.room]||[],base,s.quest.overworldNight===true)||base;
      base=globalThis.DQ3SamanaoQuest?.residents(s.room,s.quest,base,actorRows[s.room]||[])||base;
      base=globalThis.DQ3TimeVaults?.evacuationRows(s.room,s.quest,base)||base;
      if(s.room==='r14'&&regionalNight()&&s.quest.baharataStage>=5){
        // Before rescue the FC villagers intentionally share the day layout.
        // Afterwards the item shop closes and the river couple sleep at the inn.
        base=base.filter(n=>n.slot!==11).map(n=>n.slot===15?{...n,x:23,y:3,dir:'right',sleeping:true,turn:false,wander:false,message:null,nightMessage:null}:n.slot===16?{...n,x:23,y:7,dir:'right',sleeping:true,turn:false,wander:false,message:null,nightMessage:null}:n);
      }
      if(s.room===rift?.yamatoTown)base=base.map(n=>{
        if(n.id===rift.yamatoWarrior.id)return rift.yamatoWarriorRejoined(s.quest)?
          {...n,stoneBody:false,dir:'down',sleeping:false,turn:true,wander:false}:
          {...n,stoneBody:true,dir:'down',sleeping:true,turn:false,wander:false};
        if(n.warriorEcho)return {...n,heartEcho:!rift.yamatoDewUsed(s.quest)};
        const h=rift.yamatoHearts.find(h=>h.id===n.id);if(!h)return n;
        return rift.yamatoWon(s.quest)?{...n,sprite:h.awake,dir:'down',sleeping:false,turn:true,wander:false}:
          {...n,sprite:h.asleep,dir:'right',sleeping:true,turn:false,wander:false};
      });
      // Two omitted Romaria daytime residents, from the native actor
      // table. The woman's speech was also verified in the original talk menu.
      if(s.room==='r1'&&!s.quest.overworldNight){
        base=base.concat([
          {slot:16,id:'r1restored16',sprite:'r1actor7',x:30,y:39,dir:'up',turn:true,wander:false,zone:'chapter',lines:[['＊「まおうが　せかいを','せいふくするって','しんじられませんわ。']]},
          {slot:17,id:'r1restored17',sprite:'r1actor4',x:32,y:45,dir:'up',turn:false,wander:false,zone:'chapter',message:1412}
        ]);
      }
      if(s.room==='r23'&&!s.quest.overworldNight){
        // The seven omitted daytime slots were verified by loading room 23
        // in the user's FC Rev0A ROM, reading the actor table and addressing
        // each resident via the native talk command. Day/night palettes use
        // independent actor indices; the priest and child reuse identical
        // existing sprite families, not the room-local night type number.
        const missing=[
          [16,26,41,'r23actor4','left',true,1161],
          [17,14,52,'r1actor9','right',true,1164],
          [18,18,45,'r23actor9','down',false,1160],
          [19,10,41,'r23actor11night','right',true,1156],
          [20,5,44,'r23actor9','down',false,1157],
          [21,6,50,'r23actor6','right',false,1158],
          [22,29,51,'r1actor9','down',true,1163]
        ];
        base=base.concat(missing.map(([slot,x,y,sprite,dir,turn,message])=>({slot,id:'r23restored'+slot,sprite,x,y,dir,message,turn,wander:false,zone:'chapter'})));
      }
      if(s.room==='r138'&&(s.quest.yayoiFound||s.quest.orochiRevealed)){
        base=base.concat({id:'jipang-yayoi',sprite:'r23actor9',x:5,y:s.quest.orochiRevealed?3:2,dir:'down',turn:false,wander:false,zone:'chapter'});
      }
      if(purple?.actors)base=base.map(v=>{
        const c=purple.actors.find(a=>a.slot===v.slot);
        return c?{...v,x:c.x,y:c.y,dir:c.facing,sprite:s.room+'actor'+c.type,turn:false,wander:false}:v;
      });
      if(s.room==='r117'){
        // Native FC Rev0A town rosters differ both by revolution and time of day.
        // Coordinates, role sprites and dialogue were checked using the original
        // actor RAM table and native talk command. Preserve the merchant's quest
        // dispatch (by coordinate) plus the existing item/weapon shop stock.
        const night=regionalNight(),revolution=s.quest.f60cd===255&&!(s.quest.f60b7&128);
        const make=(r,i,phase)=>{const [x,y,sprite,dir,turn,content,sleeping=false]=r;
          return {slot:i,id:'r117native-'+phase+'-'+i,x,y,sprite,dir,turn,wander:false,sleeping,zone:'chapter',
            ...(typeof content==='number'?{message:content}:['inn','shop','none'].includes(content?.[0])?{nativeService:content}:{lines:content})};
        };
        const common=[
          [31,2,'r117actor4','down',false,['inn',15]],
          [2,23,'r117actor9','right',false,null],
          [3,20,'r1actor4','right',false,[['＊「ここは　ろうやだ。']]],
          [37,14,'r1actor4','left',true,[['＊「ここは　{ED}バークのまち。']]],
          [6,5,'r117actor10','down',!night,[['＊「ついに　かくめいが　おこり','　　{ED}は　ろうやに……。','　　なんとしたことじゃ……。']]],
        ];
        const rumor=[['＊「このまちに','　　イエローオーブを　うりにきた','　　おとこが　いたみたいですよ。']];
        if(revolution){
          const rows=night?[...common,
            [38,8,'r23actor8night','right',false,770,true],
            [31,8,'r23actor9night','right',false,rumor,true],
            [26,24,'r117actor7','left',false,[['＊「よるは　しめてしまいます。','　　あした　おこしください。']]],
            [20,4,'r23actor9night','right',false,['none'],true]
          ]:[...common,
            [38,8,'r117actor8','up',true,1062],
            [21,19,'r117actor7','down',true,rumor],
            [19,3,'r117actor7','left',false,['shop',5,'weapon']],
            [8,14,'r117actor4','right',true,[['＊「いまにして　おもえば','　　{ED}さまの　じだいのほうが','　　よかったような　きもしますわ。']]],
            [18,23,'r117actor7','up',false,['shop',28,'item']],
            [22,9,'r1actor9','down',true,[['＊「ねえ　{ED}が　むかし','　　おにいちゃんたちの','　　なかまだったって　うそだよね。']]],
            [33,23,'r117actor7','up',false,[['＊「さいきんの　こどもは','　　うたが　うまいなあ。']]],
            [33,25,'r117actor4','up',false,[['＊「つぎは　うちのこが','　　うたうのよ。']]],
            [35,25,'r1actor9','up',false,[['＊「あがっちゃうなあ。','　　どきどきどき。']]],
            [41,23,'r117actor4','left',false,[['＊「ここは　ちびっこ','　　のどじまんの　かいじょうです。']]],
            [33,19,'r1actor9','down',false,[['＊「ラララ　そーらーを','　　こーえてー。']]],
            [16,2,'r1actor4','right',true,[['＊「わたしは　このまちの　へいし。','　　よそものは　さっさと　まちを','　　でてゆくがよい！']]]
          ];
          base=rows.map((r,i)=>make(r,i,night?'final-night':'final-day'));
        }else if(night){
          // The late-night gathering foreshadows the revolution; shops have
          // closed while the theatre is still open.
          base=base.filter(n=>n.slot<8);
          const rows=[
            [38,8,'r23actor8night','right',false,770,true],
            [4,11,'r117actor6','down',false,[['＊「{ED}さまは　おやすみだ。','　　かえれ　かえれ！']]],
            [4,28,'r117actor7','up',false,[['＊「このはなし　たごんは','　　なりませんぞ！']]],
            [5,27,'r117actor6','left',false,[['＊「こうなったら　かくめいを','　　おこすしか　なさそうだ。']]],
            [4,26,'r117actor7','down',false,[['＊「{ED}の　やりかたは','　　あんまりです！']]],
            [3,12,'r117actor10','down',false,[['＊「わしは　{ED}にあって','　　いってやりたいのじゃ。まちの','　　ものが　どうおもってるかを。']]]
          ];
          base=base.concat(rows.map((r,i)=>({...make(r,i+8,'early-night')})));
        }else{
          base=base.concat(make([37,14,'r117actor4','left',true,[['＊「{ED}バークに　ようこそ。']]],16,'early-day'));
        }
      }
      if(s.room==='r118')base=base.map(n=>n.slot===0?{...n,x:3,y:3}:n);
      if(s.room==='r10'&&(s.quest.f60cb&128)&&!regionalNight())
        base=base.map(n=>n.slot===5?{...n,sprite:'r10actor5night',sleeping:false}:n);
      // Rev0A has the same resident positions before and after the powder.
      // Their dialogues identify the lone awake elder in the west house.
      if(!(s.quest.f60b7&4)&&['r11','r120'].includes(s.room))
        base=base.map(n=>({...n,sleeping:true}));
      // Sue's daytime well-side woman stays beside the well. The decoded
      // placement is right-facing; let her face the player for dialogue and
      // return to the well on her next idle turn instead of rotating in place.
      if(s.room==='r25'&&!s.quest.overworldNight&&!comparisonOnly)
        base=base.map(n=>n.id==='r25actor5'?{...n,dir:'right',wander:false,order:['right']}:n);
      if(s.room==='r119')base=base.map(n=>n.slot===0?{...n,wander:true,bounds:[2,1,6,4]}:n);
      // The town's time-observer returns to the researcher's house at night.
      // Keep the native resident slot and its coordinates, and never replace
      // the injured sleeper in the adjacent room.
      if(s.room==='r67'&&s.quest.overworldNight)
        base=base.map(n=>n.id==='r67actor1'?{...n,sprite:'townActor9',turn:false,wander:false}:n);
      const edit=globalThis.DQ3LowerRoute?.actorEdits(s.room,s.quest);
      if(edit&&s.room==='r35')base=base.map(a=>a.slot===0?{...a,id:'queen-egg',sprite:'r35actor7',turn:false,wander:false}:a);
      // The Sun Stone passage depends on this guard taking real steps.
      // The Rev 0A patrol was observed at (18,5), (18,4), and (17,4).
      if(s.room==='r105')base=base.map(a=>a.slot===4?{...a,wander:true,
        bounds:[16,1,19,5],order:['up','left','left','down','up','up','up','up','down','right','down','left','down','up','up','right'],interval:128,delay:-104}:a);
      if(s.room==='r145')base=base.filter(a=>a.slot!==0);
      if(s.room==='r69')base=base.map(a=>a.slot===2?{...a,wander:true,bounds:[6,1,10,4]}:a);
      base=globalThis.DQ3GreenSilver?.actors(s.room,s.quest,base)||base;
      base=globalThis.DQ3Baramos?.modifyResidents(s.room,base,s.quest)||base;
      base=globalThis.DQ3FirstKandata?.actors(s.room,s.quest,base)||base;
      if(s.room==='r114'&&s.quest.f60cd&1){
        const row=(actorRows.r114||[]).find(a=>a.slot===1);
        if(row)base=base.filter(a=>a.slot!==1).concat({...row,x:6,y:15,dir:'down',turn:false,wander:false});
      }
      // Apply the departed member's persistent identity after all phase/position
      // edits, leaving unrelated townsfolk (including other shopkeepers) alone.
      base=base.map(n=>{
        const sprite=globalThis.DQ3MerchantQuest?.residentSprite(s.quest,s.room,n);
        return sprite?{...n,sprite}:n;
      });
      if((s.room==='r51'||s.room==='r92')&&damaAfterShip())base=base.map(n=>{
        // The old man's running gag becomes a real transformation only
        // after Baramos. Keep his original resident ID and sleeping slot.
        const sprite=damaBaramosWon()&&n.id==='r51actor9'?'r51actor8':
          damaBaramosWon()&&n.id==='r92actor3night'?'r23actor9night':damaVisitorJobs[n.id];
        return sprite?{...n,sprite}:n;
      });
      const rows=base.filter(v=>!layout.hideSlots?.includes(v.slot)&&!layout.hide?.some(p=>p[0]===v.x&&p[1]===v.y))
        .map(v=>{
         const pos=s.room==='r15'&&v.slot===0&&(s.quest.f60ba&1)?[15,3]:layout.placeSlots?.[v.slot];
         // After a wipe the party approaches the waiting scene from the north.
         // Leave both story sprites visible; only clear the east passage on the retry.
         const yieldPassage=s.room==='r178'&&baharataNorthRetry&&s.quest.baharataStage===3&&[4,8].includes(v.slot);
         const facingExit=s.room==='r178'&&[5,6].includes(v.slot)&&s.quest.baharataStage>=2;
         return pos?{...v,x:pos[0],y:pos[1],...(facingExit?{dir:'up'}:{}),...(yieldPassage?{solid:false}:{})}:v;
        });
      if(s.room==='r14'&&layout.gupta?.[0]===5){
       const g=(actorRows.r14||[]).find(v=>v.x===11&&v.y===26);
       if(g)rows.push({...g,id:'gupta-merchant',x:5,y:24,dir:'up',turn:false,wander:false});
      }
      if(s.room==='r107'&&!comparisonOnly)rows.push({id:'fairy-map-priest',sprite:'r15actor4',x:7,y:22,dir:'right',turn:true,wander:false,zone:'chapter'});
      if(s.room==='r125')rows.push(...(shipQuest?.upstairsResidents(s.quest)||[]));
      const seedMerchant=globalThis.DQ3KazaveSeedMerchant?.placement;
      if(s.room===seedMerchant?.room&&!comparisonOnly)rows.push({...seedMerchant,solid:true,zone:'chapter'});
      residents=globalThis.DQ3Residents?.create(rows.map(n=>sleepingResident(n)?{...n,sleeping:true,turn:false,wander:false}:n),(x,y,n)=>walkable(x,y)&&(!n||!globalThis.DQ3Interiors||globalThis.DQ3Interiors.samePlane(roofView(),n.x,n.y,x,y)))||null;
    };
    const room=()=>maps[s.room]||{};
    const initialEquipment=['どうのつるぎ','たびびとのふく'];
    const hasBangle=({items=[],equipment=[],equippedSlots})=>
      Array.isArray(equippedSlots)?equippedSlots.some(i=>items[i]===quest?.BANGLE):equipment.includes(quest?.BANGLE);
    const expandedGrowth=()=>s.quest?.growthUnlocked===true;
    // The World Tree blessing bridges the unused remainder of the old EXP track.
    // Every max-level character (including reserves) retains Lv99, without
    // forcing players through the several-million-point former EXP ceiling.
    function normalizeThirdWorldGrowth(){
      if(expandedGrowth()||!levels)return false;
      if(levels.levelFor(heroExperienceJob(),s.experience)>=99)s.experience=levels.maxExp;
      if(Array.isArray(s.heroGrowthStats))s.heroGrowthStats=s.heroGrowthStats.map((v,i)=>Math.min(v,levels.statLimit(i,true)));
      s.hp=Math.min(s.hp,9999);s.mp=Math.min(s.mp,999);
      const team=guild?.snapshot();
      if(team){
        let changed=false;
        for(const actor of team.roster){
          if(actor.level>=99){actor.stats.exp=levels.maxExp;changed=true;}
          for(const key of ['str','agi','vit','int','luck','attack','defense','hp','maxHp','mp','maxMp']){
            const cap=key==='hp'||key==='maxHp'?9999:key==='attack'||key==='defense'?1999:999;
            if(actor.stats[key]>cap){actor.stats[key]=cap;changed=true;}
          }
        }
        if(changed)setGuild(team);
      }
      s.quest.growthUnlocked=true;
      return true;
    }
    // Called only by the World Tree summit interaction. Keep this separate
    // from the story flag that identifies entrance into the ancient world.
    function unlockGrowthAtWorldTree(){
      if(comparisonOnly||s.checkpoint||!(s.quest.shinryuWins>0))return false;
      if(expandedGrowth()){
        say('world-tree-growth-already',null,[['たいじゅの　ひかりが','やさしく　ふりそそいでいる。']]);
        return true;
      }
      say('world-tree-growth',()=>{
        if(normalizeThirdWorldGrowth())say('world-tree-growth-unlocked',null,[
          {lines:['いのちの　ちからが','からだじゅうに　みなぎった！'],cue:'fc-spell-cast'},
          ['さらなる　せいちょうの','とびらが　ひらかれた！']
        ]);
      },[
        ['たいじゅの　こえが','こころに　ひびいた。'],
        ['いのちある　ものよ。','そなたたちに　あらたな','ちからを　さずけましょう。']
      ]);
      return true;
    }
    const growthLimit=i=>levels?.statLimit(i,expandedGrowth())??(i<5?255:65535);
    const capFieldStat=(key,v)=>expandedGrowth()?Math.min(key==='hp'||key==='maxHp'?9999:key==='attack'||key==='defense'?1999:999,Math.max(0,v)):v;
    const bangleAgi=(base,row)=>!primordialNoMagic()&&hasBangle(row)?Math.min(growthLimit(1),base*2):base;
    const cursedGear=()=>primordialNoMagic()?[]:globalThis.DQ3Church?.cursed||[];
    const knownSpellLabels=a=>{
      if(!a)return [];
      const core=globalThis.DQ3BattleSpells;
      const combat=core&&(globalThis.DQ3SpecialSpells?.wrap(core)||core);
      const labels=[...new Set([...(globalThis.DQ3FieldSpells?.list(a)||[]),...(combat?.list(a)||[])].map(x=>x.name))];
      return core?.sortKnownNames?.(labels,a)??labels;
    };
    // Build the base book from the current class and level, before inserting
    // mastery spells. Saved or carried spells must not mask the level table.
    const levelBooks=new Map();
    function nativeSpellBook(row,saved=row.spells){
      const key=row.job+':'+row.level;
      let byLevel=[];
      if(!(row.jobChanged&&row.level<=1)){
        if(!levelBooks.has(key))levelBooks.set(key,knownSpellLabels({...row,spells:undefined}));
        byLevel=levelBooks.get(key);
      }
      const supplied=[...(saved||[]),...(row.retainedSpells||[])];
      const retained=supplied.length?knownSpellLabels({...row,spells:supplied}):[];
      const labels=[...new Set([...byLevel,...retained])];
      return globalThis.DQ3BattleSpells?.sortKnownNames?.(labels,row)??labels;
    }
    const getKnownSpells=id=>knownSpellLabels(fieldParty().find(a=>a.id===id));
    function getKnownSkills(id){
      const a=fieldParty().find(p=>p.id===id);
      if(!a)return [];
      const hd=opt.hdJobs===true&&!comparisonOnly&&!s.checkpoint;
      const debug=debugActor(id);
      const learned=globalThis.DQ3_WAR_RESEARCH?.hdSkills(debug?{...a,debugSkills:debug.skills}:a,{hd:hd||!!debug,fighter:masteryLive()||!!debug})||[];
      const travel=extraFieldOn()?fieldSkillList(a):[];
      const cover=opt.skillsEnabled===true&&!comparisonOnly&&!s.checkpoint&&globalThis.DQ3_WAR_RESEARCH?.knowsCover(a,masteryLive())?['かばう']:[];
      return [...new Set([...cover,...[...learned,...travel].map(s=>s.label)])];
    }
    function cleanHeroCareer(row){
      if(!row||row.job==='vocation-hero'||!Object.hasOwn(jobMastery?.config||{},row.job))return null;
      const spells=list=>Array.isArray(list)?[...new Set(list.filter(x=>typeof x==='string'&&x.length<=24))].slice(0,128):[];
      const retainedSkills=Array.isArray(row.retainedSkills)?[...new Set(row.retainedSkills.filter(x=>typeof x==='string'&&x.length<=40))].slice(0,256):[];
      return {job:row.job,careerGrowthJob:row.careerGrowthJob===row.job?row.job:'hero',retainedSpells:spells(row.retainedSpells),careerSpells:spells(row.careerSpells),retainedSkills,
        vocationLicenses:jobMastery.cleanLicenses(row.vocationLicenses)};
    }
    function masteryBook(row,fc){
      const rules=globalThis.DQ3MasterySpells,wins=row.masteryWins;
      if(!masteryLive()||!rules||!(Object.hasOwn(rules.tables,row.job)||Object.hasOwn(rules.supplement||{},row.job)||Object.keys(wins||{}).length||row.careerSpells?.length))return fc;
      return rules.book(row,fc??nativeSpellBook(row));
    }
    function fieldParty(){
      const v=guild?.snapshot(),h=v?.hero,c=heroCap();
      // Research/checkpoint views retain the original vocation restrictions.
      const career=!comparisonOnly&&!s.checkpoint?s.heroCareer:null;
      const inv=globalThis.DQ3FieldInventory,calc=inv?.equipmentBonuses,heroJob=debugActor('hero')?.job||career?.job||'hero';
      const rawHand={id:'hero',job:heroJob,sex:h?.sex||'male',items:s.items,equipment:(s.equipment||initialEquipment).slice(),equippedSlots:s.equippedSlots};
      const heroHand=!comparisonOnly&&!s.checkpoint?inv?.canonicalBag(rawHand)??rawHand:rawHand,equipment=heroHand.equipment;
      const status={str:c[0],agi:bangleAgi(c[1],heroHand),vit:c[2],int:c[3],luck:c[4],hp:s.hp,mp:s.mp,maxHp:Math.max(c[5],s.hp),maxMp:Math.max(c[6],s.mp),exp:s.experience};
      if(calc){
        const e=calc(equipment,heroJob,'hero',h?.sex||'male');status.agi=Math.min(growthLimit(1),status.agi+(e.agility??0));status.int=Math.min(growthLimit(3),status.int+(e.intelligence??0));status.vit=Math.min(growthLimit(2),status.vit+(e.vitality??0));status.luck=!primordialNoMagic()&&equipment.includes('ふこうのかぶと')?0:Math.min(growthLimit(4),status.luck+(e.luck??0));status.attack=Math.max(0,c[0]+e.attack+(s.checkpoint&&!s.checkpointKit?32:0));status.defense=Math.floor(status.agi/2)+e.defense+(s.checkpoint&&!s.checkpointKit?34:0);
      }else{status.attack=c[0]+12+(s.checkpoint&&!s.checkpointKit?32:0);status.defense=11+Math.floor((c[1]-6)/2)+(s.checkpoint&&!s.checkpointKit?34:0);}
      if(s.checkpointId==='zoma'&&!debugActor('hero')){if(!s.checkpointKit){status.attack=258;status.defense=190;}status.agi=180;status.maxHp=Math.max(s.hp,720);status.maxMp=Math.max(s.mp,144);}
      if(expandedGrowth())for(const k of ['str','agi','vit','int','luck','hp','mp','maxHp','maxMp','attack','defense'])status[k]=capFieldStat(k,status[k]);
      const hero={id:'hero',thirdWorldUnlocked:expandedGrowth(),name:h?.name||'ああああ',job:heroJob,sex:h?.sex||'male',level:heroLevel(),
        stats:status,items:heroHand.items.slice(),equipment,cursed:cursedGear(),equippedSlots:heroHand.equippedSlots?.slice(),spells:debugActor('hero')?.spells??h?.spells,status:s.condition||null,condition:s.condition||null};
      return (assaram?.split?['hero']:(v?.party||['hero'])).map(id=>{
        if(id==='hero'){
          const row={...hero,...status,experience:status.exp,masteryWins:{...masteryRecord[id]},
            ...(career?{jobChanged:true,careerGrowthJob:career.careerGrowthJob,retainedSpells:career.retainedSpells,careerSpells:career.careerSpells,retainedSkills:career.retainedSkills,vocationLicenses:career.vocationLicenses}:{})};
          const fc=nativeSpellBook(row,h?.spells);
          return {...row,spells:debugActor('hero')?.spells??masteryBook(row,fc)};
        }
        const saved=v.roster.find(x=>x.id===id),a=!comparisonOnly&&!s.checkpoint?inv?.canonicalBag(saved)??saved:saved,stats={...saved.stats};
        if(Number.isFinite(stats.agi))stats.agi=bangleAgi(stats.agi,a);
        if(calc&&(!s.checkpoint||s.checkpointKit)){
          const native=calc(a.equipment||[],a.job,a.id,a.sex);stats.agi=Math.min(growthLimit(1),(stats.agi||0)+(native.agility??0));stats.int=Math.min(growthLimit(3),(stats.int||0)+(native.intelligence??0));stats.vit=Math.min(growthLimit(2),(stats.vit||0)+(native.vitality??0));stats.luck=!primordialNoMagic()&&(a.equipment||[]).includes('ふこうのかぶと')?0:Math.min(growthLimit(4),(stats.luck||0)+(native.luck??0));stats.attack=Math.max(0,(stats.str??stats.attack??0)+native.attack);
          stats.defense=Math.floor((stats.agi||0)/2)+native.defense;
        }
        if(expandedGrowth())for(const k of ['str','agi','vit','int','luck','hp','mp','maxHp','maxMp','attack','defense'])if(Number.isFinite(stats[k]))stats[k]=capFieldStat(k,stats[k]);
        const spells=nativeSpellBook({...a,...stats});
        const masteryWins={...masteryRecord[id]};
        const masterySpells=masteryBook({...a,...stats,masteryWins},spells);
        return {...a,thirdWorldUnlocked:expandedGrowth(),masteryWins,spells:debugActor(id)?.spells??masterySpells,stats,...stats,cursed:cursedGear(),maxHp:stats.maxHp??stats.hp??8,hp:stats.hp??stats.maxHp??8,mp:stats.mp??0,
          maxMp:stats.maxMp??stats.mp??0,status:a.condition,experience:stats.exp||0};
      });
    }
    function displayParty(){
      const rows=fieldParty();
      return globalThis.DQ3PartyField?.order(rows)||rows;
    }
    function applyFieldParty(rows){
      if(!Array.isArray(rows))return false;
      const before=fieldParty();
      if(rows.length!==before.length||new Set(rows.map(r=>r.id)).size!==rows.length||
         rows.some(r=>!before.some(b=>b.id===r.id)))return false;
      const hero=rows.find(r=>r.id==='hero'),h=before.find(r=>r.id==='hero');
      const remember=(x,b,k)=>Number.isFinite(x[k])?Math.max(0,Math.min(b[k==='hp'?'maxHp':'maxMp'],Math.trunc(x[k]))):b[k];
      const bag=a=>Array.isArray(a)?a.filter(i=>typeof i==='string'&&i.length<=24).slice(0,8):null;
      const slots=(row,l)=>Array.isArray(row.equippedSlots)?row.equippedSlots.filter(i=>Number.isInteger(i)&&i>=0&&i<l):undefined;
      if(hero){
        s.hp=remember(hero,h,'hp');s.mp=remember(hero,h,'mp');s.condition=hero.condition??null;
        s.items=bag(hero.items)||s.items;s.equipment=bag(hero.equipment)||s.equipment;
        s.equippedSlots=slots(hero,s.items.length);
      }
      if(guild){
        const snap=guild.snapshot();
        for(const rec of snap.roster){
          const row=rows.find(x=>x.id===rec.id),old=before.find(x=>x.id===rec.id);
          if(!row||!old)continue;
          rec.stats.hp=remember(row,old,'hp');rec.stats.mp=remember(row,old,'mp');rec.condition=row.condition??null;
          rec.items=bag(row.items)||rec.items;rec.equipment=bag(row.equipment)||rec.equipment;rec.equippedSlots=slots(row,rec.items.length);
        }
        if(!assaram?.split)snap.party=rows.map(r=>r.id);
        setGuild(snap);
      }
      fieldPartyVisual?.reorder?.(s,displayParty());
      return true;
    }
    function reorderFieldParty(ids){
      const members=fieldParty();
      if(ids.length!==members.length||ids.some(id=>!members.some(x=>x.id===id)))return false;
      const ok=applyFieldParty(ids.map(id=>members.find(x=>x.id===id)));
      if(ok){if(fieldPartyVisual?.reorder)fieldPartyVisual.reorder(s,displayParty());else fieldPartyVisual?.reset?.(s,displayParty());}
      return ok;
    }
    function bagRows(owner,items){
      const rows=fieldParty(), r=rows.find(x=>x.id===owner);
      if(!r)return false;if(!r.items.every((item,i)=>item===items[i]))r.equippedSlots=undefined;
      r.items=items;return applyFieldParty(rows);
    }
    const worldLayer=room=>room==='lower'||room==='surface';
    const wrapPosition=(id,x,y)=>globalThis.DQ3World?.position(id,x,y)??[x,y];
    const wrapDelta=(id,dx,dy)=>globalThis.DQ3World?.delta(id,dx,dy)??[dx,dy];
    const fieldTile=(room,x,y)=>{
      [x,y]=wrapPosition(room,x,y);
      if(room==='lower'){
        const raw=lowerWorld?.get(x,y);
        const tile=globalThis.DQ3Endgame?.terrain(s.quest,{room,x,y},raw)??raw;
        return roadShrine?.fieldTile(x,y,tile,room)??tile;
      }
      const raw=ext?.surface.get(x,y);
      const adjusted=globalThis.DQ3GreenSilver?.worldTile(x,y,raw,s.quest)??raw;
      const risen=room==='surface'?(globalThis.DQ3LastKey?.worldTile(x,y,adjusted,s.quest)??adjusted):adjusted;
      return room==='surface'?(roadShrine?.fieldTile(x,y,risen)??risen):risen;
    };
    const ancientFlight=()=>s.room===rift?.continent&&s.quest.muRamiaFlying===true;
    const airborne=()=>s.room==='surface'&&s.quest.ramia?.aboard===true||ancientFlight();
    const state=()=>({...s,addons: {bag:addonBag,dangerRed:addonDanger},lastLevelUps:(s.lastLevelUps||[]).map(a=>({...a})),reserveBag:reserve?.restore(s.reserveBag)||[],airborne:airborne(),oliviaPush:!!olivia,roomName:room().name,level:heroLevel(),quest:{...s.quest,boat:s.quest.boat?{...s.quest.boat}:null},flags:{...s.flags},items:[...s.items],menu:s.mode==='menu'||fieldPanel?{cursor:menu,party:fieldParty(),panel:fieldPanel?.api?.view?.()||null,commands:MENU.slice()}:null,
      presentationTransition:screenCut?.kind||null,innGold:innWallet?s.gold:null,innMusic:(!!innCut&&innCut.age>=77&&innCut.age<229)||!!restCut&&restCut.age>=restCut.lead&&restCut.age-restCut.lead<(restCut.night?174:171),mapMusic:screenCut?.music&&screenCut.age>=screenCut.music[0]?screenCut.music[1]:screenCut?.defeatMusic?'defeat':null,battleTransitionMusic:screenCut?.kind==='battle'&&screenCut.age>=transitionFx.battleMusicAt(reducedMotion),battleMusicCue:battle?priorBattleCue:null,encounter:battle?.state()||null, residents:npcs().map(n=>({id:n.id||n.sprite,x:n.x,y:n.y,cellX:n.cellX??n.x,cellY:n.cellY??n.y,dir:n.dir})), shop:shop?.state()||null, registration:registration?.view()||null, party:assaram?.split?['hero']:guild?.snapshot().party||['hero']});
    let questionPanel=null;
    function questionFromPanel(view){
      const menu=fieldPanel?.kind||s.mode, v=view||null;
      let yesno=false;
      if(v&&!dlg){
        if(menu==='arena')yesno=['confirm','predictionConfirm','leaveConfirm'].includes(v.phase);
        else if(menu==='nativeShop'&&v.native566)yesno=v.elapsed>=31;
        else if(panelDone()){
          const labels=(v.choices||[]).map(o=>o?.label??o);
          yesno=v.yesNo===true||labels.length===2&&labels[0]==='はい'&&labels[1]==='いいえ'||
            menu==='church'&&['confirm','more'].includes(v.phase);
        }
      }
      const key=yesno?menu+':'+(v.phase??v.mode)+':'+(v.messageId??''):null;
      if(key&&questionPanel!==key)sound('question');
      questionPanel=key;
    }
    const emit=()=>{
      const v=state();
      if(fieldPanel?.kind==='arena')questionFromPanel(v.menu?.panel);
      else if(!fieldPanel&&!['guild','registration','shop'].includes(s.mode))questionPanel=null;
      opt.onChange?.(v);
    };
    const sound=(event)=>opt.onSound?.(event);
    let wallSoundAt=null,wallSoundNext=-1;
    function wallSoundCue(){
      if(wallSoundAt===null&&frame>=wallSoundNext){
        wallSoundAt=frame+1;wallSoundNext=frame+16;
      }
    }
    let floorFlash=null,floorWipeAt=null,mayraForgeDelay=false;
    // Rev0A replaces the non-universal background palette entries, not
    // sprite or dialogue colours. Our atlas is RGB, not indexed.
    function paintFloorFlash(){
      if(!floorFlash||floorFlash.until<=frame||reducedMotion||!c.getImageData||!c.putImageData)return;
      const img=c.getImageData(0,0,256,240),pixels=img.data,[r,g,b]=floorFlash.rgb;
      for(let p=0;p<pixels.length;p+=4){
        if(pixels[p]||pixels[p+1]||pixels[p+2]){
          pixels[p]=r;pixels[p+1]=g;pixels[p+2]=b;
        }
      }
      c.putImageData(img,0,0);
    }
    const setScene=(id,pos,dir='down',stairs=false)=>{
      if(id!==s.room){digs=0;if(abyss?.isRoom(id))s.escapeAnchor=abyss.escape();else if(hidden?.isDungeon(id))s.escapeAnchor=id.startsWith("ice")?ice.escape():hidden.escape();}
      // A retained palette is only for continuous drawing within one visit
      // (field clock changes). Re-entry must wait for the destination phase.
      if(!maps[id])return false;
      // Native cached doors remain open on ordinary map revisits. Never
      // carry key provenance into a closed door (e.g. an old/reset cache).
      if(id==='r69'&&s.room!==id&&(campaign?.tile(id,8,5,s.quest)&31)!==8)
        s.prisonOrtegaKeyOpened=false;
      readyPalette.clear();
      wallSoundAt=null;wallSoundNext=-1;
      if(id!==s.room){fieldGlow=null;const loot=globalThis.DQ3ExplorationLoot;if(loot?.inRoom(id))bitmap(loot.chestAtlas);}
      if(arenaVisit&&id!==s.room){arenaVisit=null;if(fieldPanel?.kind==='arena')fieldPanel=null;}
      floorFlash=null;floorWipeAt=null;
      if(id!=='r26'&&id!=='r142')mayraForgeDelay=false;
      if(worldLayer(s.room)&&!worldLayer(id)){
       s.fieldArrival={room:id,pos:(pos||[]).slice(),dir};
       s.escapeAnchor=globalThis.DQ3WorldTree?.isRoom(id)?globalThis.DQ3WorldTree.escape():escapeEntrances.has(id)
         ?{id:'entrance',name:'そとへ　でた',room:s.room,pos:[s.x,s.y],dir:'down'}:null;
      }
      if(worldLayer(id))s.escapeAnchor=null;
      if(s.room==='r6'&&id!==s.room&&s.quest.samanaoFuneralHeard){s.quest.samanaoFuneralDone=true;s.quest.f60ca=(s.quest.f60ca||0)|8;}
      // The native exit exposes the staircase on arrival and remembers
      // the escape, but map reload removes the visible staircase again.
      if(id==='r6'&&s.room==='r95'&&s.x===23&&s.y===1&&pos?.[0]===28&&pos?.[1]===6){
        s.quest.f60b7=(s.quest.f60b7||0)|2;s.quest.samanaoGraveStair=true;
      }else if(id==='r6'||s.room==='r6')s.quest.samanaoGraveStair=false;
      if(id==='surface'&&s.room==='r141')s.quest.f60b7&=127;
      if(s.room==='r8'&&id!=='r8')s.quest.f60c4=(s.quest.f60c4||0)&128;
      if(id==='surface'&&globalThis.DQ3MerchantQuest?.phases.some(a=>a.room===s.room)){
        const ret=globalThis.DQ3MerchantQuest.action(s.quest,{kind:'exitToWorld'});
        if(ret)s.quest=ret.flags;
      }
      if(id!=='surface'||s.room!=='surface')surfaceDawnPending=false;
      // Taking the land gate after accepting the ship must not strand it
      // inside the local map. Keep a single ship, at the nearby sea berth.
      if(id==='surface'&&s.room==='r10'&&!s.aboard){
        const berth=shipQuest?.sailFromPort(s.quest);if(berth)Object.assign(s.quest,berth);
      }
      s.layer=id==='lower'?'lower':id==='surface'?'upper':(s.layer||'upper');
      if(id==='r15'&&(s.quest.f60ba&1)&&!trialActive(s.quest)){s.quest.f60ba&=~3;s.quest.trialParty=null;pos=[24,48];dir='up';}
      if(trialActive(s.quest)){
        const leavingTemple=id==='surface'&&s.room==='r15'&&(pos?.[0]!==107||pos?.[1]!==214);
        if(leavingTemple||!['surface','r15','r54','r188','r189'].includes(id)||!soloEarthTrial(s.quest)){
          cancelEarthTrial();
          if(id==='r15'){pos=[24,48];dir='up';}
        }
      }
      if(id==='r15'&&pos?.[0]===0&&pos?.[1]===3&&(s.quest.f60ba&1))s.quest.f60ba|=2;
      if((s.room==='r47'||s.room==='r48')&&id!=='r47'&&id!=='r48'){s.quest.nordLead=s.quest.nordOpened=s.quest.nordDoor=false;chapterCut=null;}
      if(['r2','r78','r79'].includes(s.room)&&!['r2','r78','r79'].includes(id))clearFieldInvisibility(true);
      if(['r2','r78'].includes(s.room)&&!['r2','r78'].includes(id)){
       s.quest.rocks=[[3,10],[5,10],[7,10]];s.quest.puzzleOpen=false;
      }
      if(s.room==='r52'&&id!=='r52')s.quest.bahDoor1=0;
      if(['r54','r188','r189'].includes(s.room)&&!['r54','r188','r189'].includes(id))s.quest.blueDoor=false;
      if((id==='r208'&&s.room!=='r207')||(s.room==='r208'&&id!=='r207'&&id!=='r208'))s.quest.goldenClawStair=false;
      if(s.room==='r178'&&id!=='r178'){s.quest.bahDoor2=0;rescuePose=null;}
      if(id!==s.room)baharataNorthRetry=id==='r178'&&s.quest.baharataStage===3&&!s.quest.shipBattle;
      if(id==='upstairs'&&s.flags.departed){elderX=112;elderY=80;elderAge=0;elderStep=0;elderTarget=null;elderDir='left';}
      if(id==='town')s.flags.kingFarewell=false;
      const reached=returnCatalog.find(d=>d.maps.includes(id))?.id;
      if(reached&&Array.isArray(s.visited)&&!s.visited.includes(reached))s.visited.push(reached);
      if(id==='zenithKeep'&&!s.visited.includes('zenith'))s.visited.push('zenith');
      if(!s.checkpoint&&!comparisonOnly){
        rift?.muRegister(s.quest,id);
        if(!abyssEpilogueScene)globalThis.DQ3WorldMap?.visit(s.quest,id);
      }
      if(!['r12','r122'].includes(id)||!s.quest.overworldNight)assaram=null;
      if(assaram?.split&&s.room==='r122'&&id==='r12'&&assaram.stage==='inside')assaram.backtrack=true;
      const arrivedRegistration=id==='registration'&&s.room!=='registration';
      if(id!==s.room)staffForm=null;
      if(primordialNoMagic(id)){
        // Magic persists neither through arrival nor on a saved primordial map.
        clearFieldInvisibility(true);s.tramana=null;s.repelSteps=0;
      }
      if(id!==s.room){ghostDemonDefeated=false;olivia=null;}
      s.room=id;[s.x,s.y]=pair(pos||room().spawn||room().start,[8,7]);s.dir=dir;
      if((worldLayer(id)||globalThis.DQ3WorldMap?.extra(id))&&!comparisonOnly&&!s.checkpoint&&!abyssEpilogueScene)globalThis.DQ3WorldMap?.survey(s.quest,id,s.x,s.y);
      if(id!=='registration')travelerOffer=null;
      else if(arrivedRegistration)chooseTraveler();

      s.mode='walk';s.event=null;s.page=-1;s.referenceFrame=null;s.flags.luidaInterior=false;walk=null;boatTransit=null;
      const merchant=globalThis.DQ3MerchantQuest;
      if(merchant?.phases?.some(a=>a.room===id)){
        const visit=merchant.action(s.quest,{kind:'enter',room:id});if(visit)s.quest=visit.flags;
      }
      if(id==='r107'&&s.layer==='lower'&&!s.quest.lateThrone)doQuest('enter');
      if(stairs){
        for(const [k,b] of held)if(D[b])stairSources.add(k);
        for(let n=inputs.length-1;n>=0;n--)if(D[inputs[n]])inputs.splice(n,1);
        opt.onStairLanding?.();
      }
      resetResidents();
      fieldPartyVisual?.reset?.(s,displayParty());
      bitmap(phasedBackground(visibleBase(),id));
      if(id==='town')bitmap(phasedBackground(maps.town?.interiorImage,id));
      opt.onScene?.(id);emit();return true;
    };
    // A field command's own message keeps its original windows behind it.
    // The scope is synchronous: walking triggers and newly started cutscenes
    // cannot inherit it from a previously dismissed conversation.
    let fieldCommandOrigin=null;
    function withFieldCommand(origin,fn){
      const previous=fieldCommandOrigin;
      fieldCommandOrigin=origin;
      try{return fn();}finally{fieldCommandOrigin=previous;}
    }
    function say(id,after,fallback){
      const got=text.events?.[id]||text[id];
      let pages=Array.isArray(got)?got:got?.pages;
      if(!pages?.length)pages=fallback;
      if(!pages?.length){after?.();return;}
      pages=pages.map(p=>typeof p==='string'?{lines:p.split('\n')}:Array.isArray(p)?{lines:p}:p);
      pages=pages.map(p=>p.lines?.some(l=>typeof l==='string'&&l.includes('\u2060'))?{...p,rows:undefined,lines:p.lines.map(l=>typeof l==='string'?l.replaceAll('ラーのかがみ\u2060','ラーのかがみ'):l)}:p);
      const name=guild?.snapshot().hero?.name;
      // The opening narration waits for the player's confirmation before the mother speaks.
      if(id==='story')pages=pages.map(p=>({...p,wait:true,auto:false,blink:true,nextMark:true,confirmClose:true}));
      // Native record 1195 contains a literal scream, not a name token.
      if(id==='npc:1195')pages=pages.map(p=>({...p,exactName:true}));
      if(name&&name!=='ああああ')pages=pages.map(p=>!p.exactName&&p.lines?.some(row=>row.includes('ああああ'))?{...p,rows:undefined,lines:p.lines.map(row=>row.replaceAll('ああああ',name))}:p);
      const introName=name||'ああああ';
      const introCarry=id==='wake'?storyPlan((text.events.story[0].lines||[]).map(line=>line.replaceAll('ああああ',introName)),introName):null;
      dlg={pages,after,age:0,choice:0,readyAge:null,holdAtReady:false,fieldCommand:fieldCommandOrigin?.room===s.room&&!fieldPanel&&!sequence&&!screenCut&&!innCut&&!restCut&&!chapterCut&&!lateCut?fieldCommandOrigin:null,...(id==='story'?{nativeStory:storyPlan(pages[0].lines,introName)}:introCarry?{introCarry}:{})};if(!pages[0].carry)mainReveal?.clear();
      s.mode='dialog';s.event=id;s.page=0;s.referenceFrame=pages[0].frame??null;
      syncMain();emit();
    }
    const maxChars=p=>Math.max(1,...(p.lines||[]).map((row,i)=>Array.from(row).length+i*18));
    const syncMain=()=>{
      if(!dlg){mainReveal?.clear();return;}
      const p=dlg.pages[s.page];
      if(p.cue&&!(p.cueAt>0))sound(p.cue);
      // Captured throne pages retain 2/1/1 preceding rows when scrolling.
      const retain=!!p.carry||(s.event==='king'&&[3,6,9].includes(s.page));
      dlg.voiceCarry=dlg.pages.slice(0,s.page).reduce((voice,prior)=>speakMode(prior.lines,voice),!!p.voiceCarry);
      mainReveal?.sync(p,p.lines,{budget:p.rows?.length?maxChars(p):null,carry:retain,slotWidth:p.rows?.length?18:0,nativePrint:s.event!=='story',rawRows:p.rows});
    };
    const visibleChars=()=>opt.fastText?Infinity:mainReveal?.visibleCount()??Math.floor(dlg.age/1.35);
    // Rev 0A original capture moves from first narration to mother on black,
    // then fades the message out, holds full black, and reveals the room.
    // Rev0A message 0387, measured one tile at a time. An accent is written
    // to the preceding row a frame before its base; blanks still cost a
    // tile. A decoder wait follows the first さ after the decimal age.
    function storyPlan(lines,name){
      let age=1;const writes=[];
      (lines||[]).slice(0,2).forEach((line,row)=>{
       const nativeName=Array.from(name.normalize('NFD'),ch=>ch==='\u3099'?'゛':ch==='\u309a'?'゜':ch).join('');
       if(row===0&&Array.from(nativeName).length<=4&&line.startsWith('それは　'+name))line='それは　'+nativeName+line.slice(4+name.length);
       const chars=Array.from(line.normalize('NFC'));
       const extra=row===0?line.indexOf('１６さい')+2:-1;
       chars.forEach((ch,x)=>{
        const n=Array.from(ch.normalize('NFD'));
        if(n.length===2&&['\u3099','\u309a'].includes(n[1])){
         writes.push({age:age++,x,row,accent:n[1]});ch=n[0];
        }
        if(ch!=='　'&&ch!==' ')writes.push({age,x,row,ch});
        age+=row===0&&extra>=2&&x===extra?2:1;
       });
      });
      return {writes,end:(writes.at(-1)?.age||1)+146};
    }
    const openingAuto=(ev,page)=>ev==='motherWelcome'&&page===1?Math.max(100,(dlg?.readyAge??40)+60):ev?.startsWith('assaram:')?(dlg?.pages[page]?.autoAt||0):ev==='wake'&&page===0?253:0;
    const autoDialogue=p=>p.auto===true||p.wait===false&&p.auto!==false;
    const readyDialogue=()=>s.event==='story'&&dlg?.nativeStory?(opt.fastText||dlg.age>=(dlg.nativeStory.writes.at(-1)?.age||1)):(mainReveal?.done()??visibleChars()>=maxChars(dlg.pages[s.page]));
    const manualDialogue=p=>!p.choice&&!openingAuto(s.event,s.page)&&!autoDialogue(p);
    const heldConfirm=()=>[...held].some(isDialogueButton);
    // Native Baharata: a continuous hold scrolls ~2f after a middle page,
    // even if released on that boundary, but allows ~92f on the final page.
    const heldDialogueReady=()=>{
      if(dlg.readyAge===null)return false;
      const elapsed=dlg.age-dlg.readyAge,more=s.page+1<dlg.pages.length;
      return more?elapsed>=2&&(dlg.holdAtReady||heldConfirm()):elapsed>=92&&heldConfirm();
    };
    function introVisual(){
      const p=dlg?.pages[s.page];
      if(!p?.black)return {world:true,text:true,dark:0};
      const age=dlg.age;
      if(s.event==='assaram:1696'&&age<94)return {world:true,text:true,dark:0};
      if(s.event==='assaram:reveal')return {world:age>=28,text:false,dark:age<34?.85:age<38?.45:0};
      if(s.event==='story')return {world:false,text:true,dark:0};
      if(s.event==='wake'&&s.page===0){
        const t=age-172;
        if(t<0)return {world:false,text:true,dark:0};
        if(t<9)return {world:false,text:true,dark:t<3?.027:t<6?.16:.68};
        if(t<65)return {world:false,text:false,dark:0};
        return {world:true,text:false,dark:t<68?.84:t<71?.57:t<74?.27:0};
      }
      return {world:false,text:true,dark:0};
    }
    function advance(answer,manual=false){
      const p=dlg.pages[s.page];
      if(dlg.audioPending||(p.warpAt?dlg.age<p.warpAt:!readyDialogue()||p.cueAt>dlg.age))return;
      if(s.event==='king'&&s.page===7&&!s.flags.reward){
        s.gold+=50;s.items.push('たびびとのふく','こんぼう','こんぼう','ひのきのぼう');s.flags.reward=true;
      }
      if(s.page+1<dlg.pages.length){
        s.page++;dlg.age=0;dlg.choice=0;dlg.readyAge=null;dlg.questionSound=false;dlg.holdAtReady=false;if(manual)sound('dialogue-confirm');syncMain();
        s.referenceFrame=dlg.pages[s.page].frame??null;
        emit();return;
      }
      if(manual&&(p.confirmClose||typeof dlg.after==='function'&&['npc:1708','npc:1709','npc:1718','npc:1725','npc:1726','npc:1699','npc:1734','npc:1738','kingSaved'].includes(s.event))||s.event==='npc:1466'&&s.room==='town'&&aliahanNight())sound('dialogue-confirm');
      const frozen=['motherWelcome','npc:1466'].includes(s.event)?{dlg,event:s.event,page:s.page,referenceFrame:s.referenceFrame}:null;
      const done=dlg.after,origin=dlg.fieldCommand;dlg=null;
      s.mode='walk';s.event=null;s.page=-1;s.referenceFrame=null;
      withFieldCommand(origin,()=>done?.(answer));
      // The original leaves the finished page on screen until blackout.
      if(restCut&&frozen){dlg=frozen.dlg;s.event=frozen.event;s.page=frozen.page;s.referenceFrame=frozen.referenceFrame;}
      if(!dlg)mainReveal?.clear();emit();
    }
    function auto(points,after,tag='hero'){
      sequence={points:points.map(p=>[...p]),after,tag,wait:0};
      s.mode='sequence';emit();
    }
    function paired(tag,hd,md,x,y,dir,after){
      sequence={tag,after,hd,md,index:0,actor:{x,y,dir,phase:tag==='mother'?1:0},mx:0,my:0,hold:tag==='wakeWalk'?22:0};
      s.mode='sequence';emit();
    }
    function nextAuto(){
      if(!sequence||walk||dlg)return;
      if(sequence.escort){
        const q=sequence,i=q.index++;
        if(i>=q.length){const done=q.after;sequence=null;s.mode='walk';done?.();emit();return;}
        samanaoEscort?.actors.forEach((a,j)=>{
          const command=q.guards[j]?.[i],move=D[command];
          [a.dx,a.dy]=move||[0,0];
          if(move)a.dir=command;
          else if(command?.startsWith('@'))a.dir=command.slice(1);
        });
        const move=q.hero[i];
        if(D[move])requestStep(move,true);
        else {if(move?.startsWith('@'))s.dir=move.slice(1);walk={x:s.x,y:s.y,n:0,forced:true,escortWait:true};}
        return;
      }
      if(sequence.hd){
        const q=sequence;
        if(q.hold>0){q.hold--;return;}
        const i=q.index;
        if(i===q.hd.length){
          if(q.tag==='mother'&&!q.turned){q.turned=true;q.actor.dir='left';q.actor.phase=0;q.previousDir=null;q.hold=15;return;}
          const done=q.after, actor=q.actor;sequence=null;s.mode='walk';done?.(actor);emit();return;
        }
        const md=q.md[i];
        [q.mx,q.my]=md?D[md]:[0,0];
        if(md){q.previousDir=q.actor.dir;q.previousPhase=q.actor.phase;q.actor.dir=md;q.actor.phase=(i+(q.tag==='mother'?1:0))&1;}
        q.index++;
        if(q.hd[i])requestStep(q.hd[i],true);
        else walk={x:s.x,y:s.y,n:0,forced:true};
        return;
      }
      if(sequence.wait-->0)return;
      const p=sequence.points[0];
      if(!p){const done=sequence.after;sequence=null;s.mode='walk';done?.();emit();return;}
      if(p[0]===s.x&&p[1]===s.y){sequence.points.shift();return;}
      const dx=Math.sign(p[0]-s.x),dy=dx?0:Math.sign(p[1]-s.y);
      requestStep(getDir(dx,dy),true);
    }
    function motherTurnBack(){
      if(comparisonOnly||s.checkpoint||debugSession){say('reminder');return;}
      s.quest.motherReturnCount=Math.min(3,(s.quest.motherReturnCount||0)+1);
      if(s.quest.motherReturnCount<3){say('reminder');return;}
      say('mother-stubborn-reminder',null,[
        ['＊「そんな　がんこな　ところは','　　おとうさんゆずり　なのかもね。'],
        ['　　それでも　きょうは','　　たいせつなひ。','　　おうさまに　ごあいさつ　なさい。']
      ]);
    }
    function startTown(){
      s.flags.departed=true;s.goal='おかあさんについていく';
      if(!setScene('town',[6,39],'left'))return;
      paired('mother',marchHero,marchMother,5,39,'left',()=>{s.flags.escorted=true;s.dir='up';say('gate',()=>{s.goal='アリアハンの　おしろへ';});});
    }
    function fadeToTown(actor){
      sound('stairs');
      townCut={age:0,actor};s.mode='sequence';emit();
    }
    function askStairs(){
      if(s.flags.stairs)return;
      s.flags.stairs=true;
      const rightBehind=s.x===7&&s.y===8;
      say('stairs',()=>paired('stairs',rightBehind?['right','right']:['up','right','right'],rightBehind?['right',null]:['right',null,null],8,8,'right',fadeToTown));
    }
    function audience(){
      if(s.flags.audience)return;
      s.flags.audience=true;s.flags.kingFarewell=true;s.goal='おうさまの　はなしをきく';
      say('king',()=>{
        s.complete=true;
        s.goal=ext?'まちの　みなみから　そとへ':'おうさまの　はなしをきいた';
        opt.onFinish?.(state());
      });
    }
    const canStartMeasuredBattle=()=>globalThis.DQ3_BATTLE&&!s.flags.crowTrace&&s.gold===50&&s.hp===15&&s.mp===6&&s.experience===0&&(!guild||guild.snapshot().party.join(',')==='hero');
    let priorBattleCue=null;
    const battleMusicCue=view=>view?.defeatAudio||view?.victoryAudio||view?.flightAudio||(
      view?.fixture==='opening-crows'&&view.sourceFrame>=15687
      ?view.sourceFrame<15766?'victory':'area':null);
    function startMeasuredBattle(){
      if(!canStartMeasuredBattle())return;
      s.mode='battle';priorBattleCue=null;
      s.goal='原作で計測した単独戦闘です。こうげきで進めます。';
      battle=globalThis.DQ3_BATTLE.create({fixture:'opening-crows',onSound:sound,heroName:fieldParty().find(a=>a.id==='hero')?.name??'ああああ',gold:s.gold,experience:s.experience,hp:s.hp,mp:s.mp,
        onUnsupported:()=>{s.goal='この戦闘見本では「こうげき」のみ検証済みです。';emit();},
        onFinish:r=>{battle=null;if(masteryLive())jobMastery?.victory(masteryRecord,[{id:'hero',job:'hero',hp:r.hp}]);Object.assign(s,{gold:s.gold+r.gold,experience:s.experience+r.experience,hp:r.hp,mp:r.mp,mode:'walk',goal:'戦闘見本を終えた（15経験値・6G）'});s.flags.crowTrace=true;emit();}
      });
      clearInputs();emit();
    }
    const trials=globalThis.DQ3ThirdTrials,nizelpha=globalThis.DQ3Nizelpha,rift=globalThis.DQ3RiftRealms;
    const storyControllers=()=>[rift,nizelpha,trials,abyss,ice,tower,globalThis.DQ3_OROCHI_BATTLE,globalThis.DQ3_BOSS_TROLL_BATTLE,globalThis.DQ3Baramos,globalThis.DQ3EndgameBattle,globalThis.DQ3ZomaStatueBattle,globalThis.DQ3_BAHARATA_BATTLE,globalThis.DQ3FirstKandataBattle];
    function startStoryBattle(id){
      const battleDef=storyControllers().map(c=>c?.spawn?.(id,c===globalThis.DQ3ZomaStatueBattle?((s.quest.f60c4||0)&96)>>5:undefined)).find(Boolean);
      if(!battleDef){doQuest('battleFinish',{battleId:id,outcome:'unavailable'});s.goal='この戦闘は準備中です。';emit();return false;}
      return startBattle(battleDef,id);
    }
    function beginScreenCut(kind,arrive,after,defeatMusic=false,extra=null){
      if(!fxEnabled||screenCut){arrive();after?.();return;}
      let old=null;
      if(!reducedMotion&&kind!=='gaiaEruption'){try{old=document.createElement('canvas');old.width=256;old.height=240;old.getContext('2d').drawImage(canvas,0,0);}catch{old=null;}}
      const mapCue=transitionFx.mapCues?.[kind];
      screenCut={kind,arrive,after,defeatMusic,age:0,old,...(extra||{}),music:defeatMusic?[reducedMotion?4:86,'castle']:mapCue?[reducedMotion?1:mapCue[1],mapCue[2]]:null};inputs.length=0;emit();
    }
    const crossMap=(id,pos,dir,silent=false,stairs=false)=>{
      bitmap(phasedBackground(source(id),id));
      const measured=transitionFx?.localRoute?.(s.room,id)??(s.room==='surface'&&id==='town'?'aliahan-in':s.room==='town'&&id==='surface'?'aliahan-out':
           s.room==='surface'&&id==='r1'?'romaria-in':s.room==='r1'&&id==='surface'?'romaria-out':null);
      const entryCue=measured==='aliahan-in'&&!silent&&fxEnabled;
      if(!silent&&!entryCue)sound('stairs');
      beginScreenCut(measured??(worldLayer(id)?'map':'map-in'),()=>setScene(id,pos,dir,stairs));
      if(entryCue&&screenCut)screenCut.aliahanEntryCue=true;
    };
    let sfcAreaSampler=null;
    // FC Happy Shoes: experience only where a natural encounter profile exists.
    function happyShoeStep(){
      if(!levels||s.aboard||primordialNoMagic())return false;
      const team=guild?.snapshot(), messages=[];
      let changed=false;
      for(const member of fieldParty()){
        if(member.hp<=0||!member.equipment?.includes('しあわせのくつ'))continue;
        const xp=levels.advance(growthExperienceJob(member),member.experience,1,expandedGrowth());
        if(xp===member.experience)continue;
        const rec=team?.roster?.find(v=>v.id===member.id);
        const before=member.level,to=levels.levelFor(growthExperienceJob(member),xp,expandedGrowth());
        if(member.id==='hero')s.experience=xp;else if(rec){rec.stats.exp=xp;changed=true;}
        if(to<=before)continue;
        const sample=levels.sample(member.job,before);
        const base=member.id==='hero'?heroCap().slice():growthFields.map((k,i)=>rec?.stats?.[k]??sample[i]);
        const cur=base.slice();
        for(let lv=before+1;lv<=to;lv++){
          const amounts=levelGrowthAmounts(member,lv-1,cur);
          amounts.forEach((v,i)=>{cur[i]+=v;});
        }
        if(member.id==='hero'){s.heroGrowthStats=cur;delete s.heroSeedMods;}
        else if(rec){growthFields.forEach((k,i)=>rec.stats[k]=cur[i]);rec.level=to;rec.stats.attack=(rec.stats.attack??base[0])+cur[0]-base[0];rec.stats.defense=(rec.stats.defense??(base[1]>>1))+(cur[1]>>1)-(base[1]>>1);}
        messages.push(member.name+'は　レベルが　あがった！');
      }
      if(changed)setGuild(team);
      if(messages.length){fieldNotice(messages,undefined,'level-up');return true;}
      return false;
    }
    // Standard play has a small post-battle travel buffer in the overworld.
    // The original research/comparison mode always uses the unmodified gate.
    // Forced encounters (whistle or harp) intentionally bypass the buffer.
    let fieldEncounterGrace=0;
    function startNormalEncounter(prev,forced=false){
      if(airborne()||globalThis.DQ3SueWell?.isRoom(s.room)||!encounterSampler||!globalThis.DQ3_NORMAL_BATTLE||!s.complete)return;
      const graceStep=!forced&&!comparisonOnly&&worldLayer(s.room)&&fieldEncounterGrace>0;
      if(graceStep)fieldEncounterGrace--;
      const spot={room:s.room,x:s.x,y:s.y,quest:s.quest,heroLead:(guild?.snapshot()?.party?.[0]??'hero')==='hero',terrain:worldLayer(s.room)?fieldTile(s.room,s.x,s.y):nativeTile(s.x,s.y),aboard:s.aboard,night:!!s.quest.overworldNight};
      spot.hunterFlyModel=opt.nativeHunterFly===true;
      let encounter;
      const measuredDungeon=!s.aboard&&(noanielsDungeonSampler&&noanielsDungeonRules.scope(spot)?[noanielsDungeonSampler,noanielsDungeonRules]:
        upperDungeonSampler&&upperDungeonRules.scope(spot)?[upperDungeonSampler,upperDungeonRules]:standardNajimi(spot)||standardNoaniels(spot)||standardForest(spot)||standardCape(spot)||standardLower(spot));
      const sfc=globalThis.DQ3SfcAreas;
      const useSfc=opt.sfcEncounterAreas===true,precise=opt.nativeEncountersPrecise!==false;
      // Original rate modifiers apply to every decoded encounter profile, not
      // only the earlier research-only floor branches.
      if(!worldLayer(s.room)){
        const lastRaw=Array.isArray(prev)?nativeTile(...prev):null;
        spot.encounterBoost=Number.isInteger(lastRaw)&&Number.isInteger(spot.terrain)&&(lastRaw&224)!==(spot.terrain&224);
      }
      spot.encounterAttractor=!primordialNoMagic()&&globalThis.DQ3GoldenClawEncounter?.inActiveBags(fieldParty())===true;
      const fullWorld=opt.worldEncounters===true&&worldLayer(spot.room);
      if(!forced&&!s.aboard&&(hidden?.sections?.some(room=>room.id===spot.room&&room.enemies?.length)||useSfc&&sfc?.scope(spot,{sfc:useSfc,precise})||fullWorld&&sfc?.worldScope(spot)||measuredDungeon||mid?.zone(spot)||nativeSampler?.zone(spot)||spot.room==='surface'&&globalThis.DQ3_ENCOUNTERS?.early(spot))&&happyShoeStep())return true;
      if(graceStep)return false;
      if(abyss?.isRoom(spot.room)||globalThis.DQ3TimeVaults?.memorySpace(spot.room))return;
      if(ancient?.isRoom(spot.room)){const rng=opt.encounterRandom??opt.battleRandom??Math.random;encounter=ancient.roll(spot,rng,forced);encounter=globalThis.DQ3TimeGuard?.replace(encounter,spot,rng)??encounter;}
      else if(hidden?.isRoom(spot.room))encounter=hidden.roll(spot.room,opt.encounterRandom??opt.battleRandom??Math.random,forced);
      else if(!comparisonOnly&&!s.checkpoint&&globalThis.DQ3DebugMonsters&&
         (useSfc&&sfc?.scope(spot,{sfc:useSfc,precise})||fullWorld&&sfc?.worldScope(spot))){
        sfcAreaSampler??=sfc.create({rng:opt.encounterRandom??opt.battleRandom,sfc:useSfc,precise});
        // Preserve the original ending's peace, then restore the ordinary
        // upper-world and dungeon decks once the postgame is awakened. A
        // player must be able to finish collecting earlier monster medals.
        const awakenedLower=spot.room==='lower'&&s.quest.shinryuWins>0;
        const restoredUpper=s.rotoTitle===true&&s.quest.shinryuWins>0&&spot.room!=='lower';
        const reopened=awakenedLower||restoredUpper;
        const result=sfcAreaSampler.step({...spot,storyLate:reopened?0:s.quest.f60c5,storyBaramos:reopened?0:s.quest.f60cb},{forced});
        if(result.kind==='battle')encounter=result.encounter;
      }else if(s.aboard)return;
      else if(forced){
        if(spot.room==='surface'&&[1,2,3,4,5,6].includes(spot.terrain)&&globalThis.DQ3_ENCOUNTERS?.early(spot)){
          const rng=opt.encounterRandom??opt.battleRandom??Math.random;
          const type=['crows-788','slime-slime-crow','crow-and-slime'][Math.floor(rng()*3)];
          if(!(s.quest.f60c5&128)&&(s.quest.f60cb&144)!==128)encounter=encounterSampler.spawn(type);
        }
      }
      else if(measuredDungeon&&!s.checkpoint){
        const [sampler,rules]=measuredDungeon;
        // A missed, unverified, or no-profile roll is terminal for this step.
        const lastRaw=!worldLayer(s.room)&&nativeTile(...prev);
        spot.encounterBoost=Number.isInteger(lastRaw)&&rules.paletteChanged(lastRaw&224,spot.terrain);
        spot.encounterAttractor=globalThis.DQ3GoldenClawEncounter?.inActiveBags(fieldParty())===true;
        const sampled=sampler.step({...spot,storyLate:s.quest.f60c5,storyBaramos:s.quest.f60cb});
        if(sampled.kind==='battle')encounter=sampled.encounter;
      }else if(!comparisonOnly&&!s.checkpoint&&opt.nativeBaharataAnt===true&&globalThis.DQ3NativeEncounters?.formation&&globalThis.DQ3BaharataAntCandidate?.scope(spot)&&
        fieldParty().length===1&&fieldParty()[0].hp>0&&!globalThis.DQ3GoldenClawEncounter?.inActiveBags(fieldParty())){
        defaultAntSampler??=globalThis.DQ3BaharataAntCandidate.create({rng:opt.encounterRandom??opt.battleRandom});
        const result=defaultAntSampler.step({...spot,storyLate:s.quest.f60c5,storyBaramos:s.quest.f60cb});
        if(result.kind==='battle')encounter=result.encounter;
      }else if(midSampler&&mid.zone(spot))encounter=midSampler.step(spot);
      else if(nativeSampler&&!s.checkpoint&&nativeSampler.zone(spot)){
        // This comparison is evaluated only for a recruited healthy group of four.
        // A failed candidate draw is not permission for a second draw on this step.
        const rows=fieldParty();
        encounter=rows.length===4&&rows.every(p=>p.hp>0)?nativeSampler.step(spot):encounterSampler.step(spot);
      }else if(s.room==='surface')encounter=encounterSampler.step(spot);
      if(!comparisonOnly&&!s.checkpoint&&encounter)encounter=ancient?.empoweredLower(encounter,s.quest,s.room)||encounter;
      if(!forced&&encounter&&s.repelSteps>0&&worldLayer(s.room)){
        const id=encounter.groups.flatMap(gr=>gr.members.map(m=>m.nativeId??gr.nativeId));
        const strength=encounter.areaLevel??globalThis.DQ3_ENEMY_NATIVE_STATS?.maxLevel(id);
        if(Number.isInteger(strength)&&heroLevel()>=strength+5)return;
      }
      if(!forced&&encounter&&extraFieldOn()&&s.sneakSteps>0&&stealthRandom()<.5)return;
      if(!forced&&!comparisonOnly&&!s.checkpoint&&encounter&&worldLayer(s.room)&&globalThis.DQ3WorldMap?.rewardReduces(fieldParty(),stealthRandom))return;
      if(encounter){if(!forced&&!comparisonOnly&&worldLayer(s.room))fieldEncounterGrace=3;beginScreenCut('battle',()=>startBattle(encounter,null));return true;}
      return false;
    }
    const heroExperienceJob=()=>debugActor('hero')?.job||(!comparisonOnly&&!s.checkpoint?s.heroCareer?.careerGrowthJob:null)||'hero';
    const heroLevel=()=>levels?.levelFor(heroExperienceJob(),s.experience,expandedGrowth())||1;
    // Existing adventure books preserve their old EXP curve until their next transfer.
    const growthExperienceJob=member=>member.id==='hero'?heroExperienceJob():member.careerGrowthJob||member.job;
    const growthFields=['str','agi','vit','int','luck','maxHp','maxMp'];
    const growthBooks=globalThis.DQ3GrowthBooks;
    const growthRates=id=>growthBooks?.rates(s.growthBooks,id);
    function modifiedGrowth(deltas,member){
      const equipment=globalThis.DQ3FieldStatus?.medalGrowth(deltas,member.equipment,growthByte)??deltas;
      return growthBooks?.growth(equipment,growthRates(member.id),growthByte,growthBooks.transferBoost(member))??equipment;
    }
    const validGrowthStats=(v,expanded=expandedGrowth())=>Array.isArray(v)&&v.length===7&&v.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(levels?.statLimit(i,expanded)??(i<5?255:65535)));
    function levelGrowthAmounts(member,oldLevel,current){
      const replay=comparisonOnly||s.checkpoint;
      const expanded=expandedGrowth();
      const rolled=replay?null:levels.roll?.(member.job,oldLevel,current.slice(),growthByte,expanded,growthBooks?.transferBoost(member)>0);
      const deltas=validGrowthStats(rolled,expanded)?rolled:levels.gain(member.job,oldLevel,oldLevel+1);
      const gains=replay?deltas:modifiedGrowth(deltas,member);
      return levels.growthAmounts(member.job,current,gains,{expanded,enforceVitals:!replay});
    }

    const baseHeroCap=()=>s.heroGrowthStats??levels?.sample(debugActor('hero')?.job||'hero',heroLevel())??[7,6,7,6,4,15,6];
    const growthByte=()=>Math.max(0,Math.min(255,Math.floor((Number((opt.growthRandom??Math.random)())||0)*256)));
    const heroCap=()=>globalThis.DQ3FieldStatItems?.caps(baseHeroCap(),s.heroSeedMods,expandedGrowth())||baseHeroCap();
    const fullWidth=n=>String(n).replace(/[0-9]/g,k=>'０１２３４５６７８９'[Number(k)]);
    const knownInns={
      town:[13,34,'left',2],r9:[8,18,'up',2],r1:[23,37,'up',3],
      r10:[35,13,'up',10],r14:[17,5,'down',12],r237:[5,6,'up',2],r80:[11,34,'left',10],r6:[3,9,'left',20],r7:[9,20,'right',1],
      r16:[10,6,'up',25],r17:[34,21,'left',20],r18:[17,15,'right',25],r26:[21,7,'down',31],
      r11:[13,20,'up',5],r12:[24,23,'right',7],r20:[22,27,'up',4],r92:[8,11,'up',2],r36:[5,8,'up',15],r22:[5,27,'left',12],r25:[6,19,'up',5]
    };
    function inn(price){
      innWallet=false;
      const raw=campaign.data.messages;
      // Native inns tested with four members and one KO charge for the living only.
      const payable=['r12','r20','r22','r25','r36'].includes(s.room)?fieldParty().filter(a=>a.hp>0&&a.condition!=='dead'):fieldParty();
      const cost=price*payable.length;
      const pages=id=>(raw[id]||[]).map(lines=>({lines:lines.map(line=>line.replaceAll('{F8}',fullWidth(cost))),blink:true}));
      const greeting=aliahanNight()||regionalNight()||s.room==='r21'&&s.quest.overworldNight||(s.room===ancient?.peaceCastle&&s.quest.overworldNight)?536:535;
      const opening=greeting===536?aliahanNightText[536].map(lines=>({lines,blink:true})):pages(535);
      say('npc:'+greeting,()=>say('innOffer',yes=>{
        const close=()=>{innWallet=false;};
        innWallet=true;
        if(!yes){say('npc:541',close,pages(541));return;}
        if(s.gold<cost){say('npc:538',close,[...pages(538),...pages(541)]);return;}
        const pay=()=>{s.gold-=cost;emit();};
        const heal=()=>{const rows=fieldParty();
         for(const a of rows)if(a.hp>0&&a.condition!=='dead'){a.hp=a.maxHp;a.mp=a.maxMp;}
         applyFieldParty(rows);
        };
        const morning=()=>{if(s.room==='r6'&&s.quest.samanaoFuneralHeard){s.quest.samanaoFuneralDone=true;s.quest.f60ca=(s.quest.f60ca||0)|8;}s.quest.fieldClock=0;s.quest.overworldNight=false;if(bookshop)s.quest.bookshop=bookshop.restock(s.quest.bookshop,opt.bookRandom);resetResidents();};
        // FC Tedon: the innkeeper is gone in daylight; only an empty message box remains.
        const done=s.room==='r21'?()=>say('tedon-inn-dawn',close,[{lines:[''],blink:false}]):()=>say('npc:540',close,pages(540));
        if(opt.fastTransitions){pay();heal();morning();done();return;}
        innCut={age:0,pay,heal,morning,done,goodNight:()=>say('npc:539',null,[{lines:['＊「では　ごゆっくり　おやすみ','ください。'],blink:false}])};
        s.mode='innRest';s.goal='やどで　ひとやすみ';clearInputs();emit();
      },pages(537).map((p,i,all)=>({...p,...(i===0?{lines:[...(opening.at(-1)?.lines||[]),...p.lines].slice(-4),carry:true}:{}),choice:i===all.length-1}))),opening.map((p,i)=>({...p,confirmClose:i===opening.length-1})));
    }
    function returnFromDefeat(defeatMusic=false){
      clearFieldInvisibility();
      if(s.checkpoint){if(debugSession){startDebugScenario(debugSession.id,debugSession.flags,debugSession.party,debugSession.recipe);return;}startResearchCheckpoint(s.checkpointId);return;}
      s.gold=Math.floor(s.gold/2);
      const rows=fieldParty();
      if(rows.some(v=>v.id==='hero')){s.hp=heroCap()[5];s.mp=heroCap()[6];s.condition=null;}
      else if(rows.length){
        rows[0].hp=rows[0].maxHp;rows[0].mp=rows[0].maxMp;
        rows[0].condition=null;applyFieldParty(rows);
      }
      if(ancient?.isRoom(s.room)&&s.quest.thirdWorldUnlocked){
        s.aboard=false;s.layer='lower';s.escapeAnchor=null;clearInputs();s.tramana=null;
        beginScreenCut('defeat',()=>setScene(ancient.village,[ancient.healer[0],ancient.healer[1]+1],'up'),()=>say('ancient-defeat',null,[['＊「よく　ぶじで　もどったね。','　　ここで　やすんでいきなさい。']]),defeatMusic);return;
      }
      // The native solo trial revives on the same map, reunites the
      // original party, then offers to split it again for another try.
      if(guild&&Array.isArray(s.quest.trialParty)&&s.quest.trialParty.length&&(s.quest.f60ba&1)){
        const before=guild.snapshot(),valid=new Set(['hero',...before.roster.map(a=>a.id)]);
        const ids=s.quest.trialParty.filter(id=>valid.has(id));
        if(!ids.includes('hero')&&s.rotoTitle!==true)ids.unshift('hero');
        if(!ids.length)ids.push('hero');
        const solo=before.party.find(id=>valid.has(id))||ids[0];
        s.aboard=false;s.tramana=null;clearInputs();
        beginScreenCut('defeat',()=>{
          s.quest.f60ba&=~3;s.quest.trialParty=null;
          setGuild({...guild.snapshot(),party:ids});s.layer='upper';setScene('r15',[14,12],'up');fieldPartyVisual?.reset?.(s,displayParty());resetResidents();
        },()=>say('npc:1575',yes=>{
          if(yes){s.quest.trialParty=ids.slice();s.quest.f60ba|=1;setGuild({...guild.snapshot(),party:[solo]});fieldPartyVisual?.reset?.(s,displayParty());resetResidents();startChapterCut('bluePriest');s.goal='ひとりで　しれんを　つづける';return;}
          say('npc:1576',null,[['＊「では　たちさるがよい。']]);
        },[['＊「おお　ああああ！','　　しんでしまうとは　しかたのない','　　やつじゃな！'],{lines:['＊「もう　いちど','　　やってみるか？'],choice:true}]),defeatMusic);
        return;
      }
      const origin=validRevivalOrigin(s.revivalOrigin)?s.revivalOrigin:'king';
      const [room,pos,layer]=revivalPlaces[origin];
      s.flags.kingFarewell=false;s.aboard=false;s.layer=layer;s.escapeAnchor=null;clearInputs();
      s.tramana=null;
      // Recovery keeps the two worlds' ships independent and follows the
      // measured record keeper's berth outside the Baramos announcement gap.
      const region=layer==='lower'?'lower':'surface',dock=revivalDocks[origin];
      const returnId=origin==='king'?'aliahan':origin==='dama'?'dharma':origin;
      const destination=returnCatalog.find(d=>d.id===returnId);
      if((s.quest.f60cb&0x90)!==0x80&&destination)
        bringOwnedShip({...destination,dock},region);
      beginScreenCut('defeat',()=>{
        s.quest.fieldClock=0;s.quest.overworldNight=false;
        setScene(room,pos,'up');s.goal='たびを　やりなおす';
      },()=>{
        if(origin==='isis'){
          say('npc:1732',()=>say('npc:1733',()=>isisQueen(true),[['＊「あなたに　もういちど','　　きかいを　あたえましょう！']]),[['＊「おお　ああああ！','　　しんでしまうとは　かわいそう。']]);return;
        }
        const openId={edinbear:1724,samanao:1737,ladatorm:1740}[origin]||1715;
        const opening=({1724:['＊「おお　ああああ！','　　しんでしまうとは　なんと','　　いなかものじゃ！'],1737:['＊「おお　ああああ！','　　そなたほどのものが　やられるとは','　　なんと　おもいがけぬ！'],1740:['＊「おお　ああああ！','　　しんでしまうとは　あわれなり！']})[openId]||['＊「おお　ああああ！','　　しんでしまうとは　ふがいない！'];
        say('npc:'+openId,()=>say('npc:1716',()=>kingLater(origin,null,true,null,true),[
          {lines:[opening[opening.length-1],'＊「そなたに　もういちど','　　きかいを　あたえよう！'],carry:true,blink:true,wait:true}
        ]),[{lines:opening,blink:true,wait:true}]);
      },defeatMusic);
    }
    function startBattle(encounter,story,fieldAfter=null,soloId=null){
      if(s.room==='r156'&&encounter?.id!=='ghost-ship-mini-demon')ghostDemonDefeated=false;
      staffForm=null;
      const team=guild?.snapshot();
      const currentParty=fieldParty().filter(a=>!soloId||a.id===soloId);
      const experienceById=new Map(currentParty.map(a=>[a.id,a.experience??0]));
      const memberById=new Map(currentParty.map(a=>[a.id,a]));
      const share=(party,reward)=>{const n=party.filter(a=>a.hp>0).length;return n?Math.floor(reward.experience/n):0;};
      // Both ordinary native attacks and optional combat paths consume the same
      // legal physical-stat range. Preserve pre-cap equipment attack separately
      // so swapping a weapon while capped can recompute the real base.
      const perkStat=(a,key,n)=>{const v=jobMastery?.stat(a,key,n)??n;return key==='attack'||key==='defense'?Math.min(1999,Math.max(0,v)):v;};
      const rawWeaponAttack=a=>{const raw=(a.str??a.stats?.str??0)+(globalThis.DQ3FieldInventory?.equipmentBonuses(a.equipment||[],a.job,a.id,a.sex)?.attack??0);return Math.max(a.attack??a.stats?.attack??0,raw);};
      const formation=currentParty.map(a=>({id:a.id,name:a.name,hp:a.hp,maxHp:Math.max(a.hp,a.maxHp||1),mp:a.mp||0,
        side:'party',thirdWorldUnlocked:expandedGrowth(),job:a.job,sex:a.sex,level:a.level,spells:a.spells,protectedCount:s.fieldRescue?.length??0,masteryWins:a.masteryWins,retainedSkills:a.retainedSkills,debugSkills:debugActor(a.id)?.skills,items:a.items?.slice()||[],equippedSlots:(a.equippedSlots??globalThis.DQ3FieldInventory?.canonicalBag(a)?.equippedSlots)?.slice(),condition:a.condition??a.status??null,maxMp:a.maxMp,attack:perkStat(a,'attack',a.attack??a.stats?.attack??5),defense:perkStat(a,'defense',a.defense??a.stats?.defense??5),agility:perkStat(a,'agility',a.agi??a.stats?.agi??4),battleRawWeaponAttack:rawWeaponAttack(a),battleAttackPerk:jobMastery?.perk(a,'attack')??0,native07c:a.int??a.stats?.int??0,nativeLuck:perkStat(a,'luck',a.luck??a.stats?.luck??0),weaponScope:a.equipment?.map(name=>globalThis.DQ3FieldInventory?.weaponScope(name)).find(Boolean)}));
      if(!formation.some(p=>p.hp)){if(story)doQuest('battleFinish',{battleId:story,outcome:'defeated'});return false;}
      const controller=story?storyControllers().find(a=>a?.spawn?.(story)):globalThis.DQ3_NORMAL_BATTLE;
      const canCast=!story||controller?.supportsSpells===true;
      const useHerbs=(!story||((!s.checkpoint||debugSession)&&controller?.supportsItems))&&!!globalThis.DQ3BattleItems;
      const baseSpells=globalThis.DQ3BattleSpells;
      const spells=canCast&&baseSpells?(globalThis.DQ3SpecialSpells?.wrap(baseSpells)||baseSpells):null;
      const observedNajimi=!story&&(encounter?.nativeForestFrogs===true||encounter?.nativeForestButterfly===true||(opt.najimiLive||opt.najimiResearch)&&['r60','r214','r215'].includes(s.room))?globalThis.DQ3NajimiActions?.prepare(encounter,spells):null;
      if(observedNajimi)encounter=observedNajimi.encounter;
      const observedForest=!story&&s.room==='r159'?globalThis.DQ3ForestObserved?.prepareEarly(encounter,formation.find(u=>u.id==='hero')?.level):null;
      const observedHunterFly=!story&&!s.checkpoint&&!comparisonOnly&&opt.nativeHunterFly===true?
       globalThis.DQ3OrdinaryHunterFly?.prepare(encounter,spells):null;
      if(observedHunterFly)encounter=observedHunterFly.encounter;
      const ordinaryMage=!story&&!comparisonOnly&&!s.checkpoint&&spells?globalThis.DQ3OrdinaryMage?.prepare(encounter):null;
      if(ordinaryMage)encounter=ordinaryMage;
      const observedAnt=!story&&!comparisonOnly&&!s.checkpoint&&opt.nativeBaharataAnt===true?
        globalThis.DQ3BaharataAntCandidate?.prepare(encounter):null;
      const mage=!story&&!comparisonOnly&&!s.checkpoint&&opt.nativeBaharataAnt===true?globalThis.DQ3P19Mage?.create(encounter,spells):null;
      const zomaMimic=!story?globalThis.DQ3ZomaMimic?.prepare(encounter,spells):null;
      // Scope is the original measured formation, not every fight with ID25.
      const observedVampire=!story&&!s.checkpoint&&!comparisonOnly&&opt.nativeNoanielsEntrances===true&&
         formation.length===1&&formation[0].hp>0&&s.room==='r163'&&encounter?.nativeDungeon===true&&
         ['25x1','22x1+25x1','22x2+25x2'].includes(encounter.groups.map(x=>x.nativeId+'x'+x.members.length).join('+'))&&spells?
         globalThis.DQ3DungeonVampire?.create(spells):null;
      const observedHoimiSlime=!story&&!s.checkpoint&&!comparisonOnly&&[1,4].includes(formation.length)&&s.room==='lower'&&opt.nativeHoimiSlime===true?globalThis.DQ3OrdinaryHoimiSlime?.create(encounter,spells,formation.length):null;
      const usesNativePhysical=ancient?.isRoom(s.room)&&expandedGrowth()||encounter?.nativeDungeon===true||
        !!mid&&encounter?.enemyArt===mid||!!nativeEncounterRules&&encounter?.enemyArt===nativeEncounterRules;
      let growthPlan=null;
      const tree=globalThis.DQ3WorldTree;
      const guardianBattle=encounter?.id===tree?.guardianKey&&!story&&!comparisonOnly&&!debugSession&&!s.checkpoint;
      const planDrop=(party,drop)=>{
        if(!drop||drop.item===worldTreeLeaf&&hasWorldTreeLeaf(party))return null;
        const receiver=party.find(a=>a.items?.length<8);
        const location=receiver?'pocket':addonBag&&reserve?.receive(s.reserveBag,drop.item,{allowImportant:drop.item==='ちいさなメダル'}).ok?'bag':guardianBattle?'pending':'exchange';
        return {...drop,location,receiver:receiver?.id??null};
      };
      function rewardPlan(party,reward,groups){
         if(growthPlan)return growthPlan.ledger;
         const records=new Map();
         const perMember=share(party,reward);
         const rows=party.map(a=>({id:a.id,name:a.name,alive:a.hp>0,
           experience:levels.advance(growthExperienceJob(memberById.get(a.id)??a),experienceById.get(a.id),a.hp>0?perMember:0,expandedGrowth())}));
         const growth=[];
         const stats=[['ちから',0],['すばやさ',1],['たいりょく',2],['うんのよさ',4],['かしこさ',3],['さいだいHP',5],['さいだいMP',6]];
         const knownAt=(v,n)=>{
          const saved=(v.id==='hero'?team?.hero:team?.roster.find(x=>x.id===v.id))?.spells;
          const row={...v,level:n,spells:saved};
          return new Set(debugActor(v.id)?knownSpellLabels(v):masteryBook(row,nativeSpellBook(row)));
         };
         if(levels)for(const r of rows){
          const member=memberById.get(r.id);if(!member||!r.alive)continue;
          const growthJob=member.job;
          const from=member.level, to=levels.levelFor(growthExperienceJob(member),r.experience,expandedGrowth());
          if(to<=from)continue;
          const saved=team?.roster.find(a=>a.id===r.id)?.stats;
          const sample=levels.sample(growthJob,from);
          const current=r.id==='hero'?heroCap().slice():growthFields.map((k,i)=>saved?.[k]??sample[i]);
          const before=current.slice();
          let known=knownAt(member,from);
          // In the expanded world a newly transferred or recruited member
          // may gain dozens of levels from one battle. Roll every level
          // exactly as before, but summarize the repeated notifications.
          const compact=expandedGrowth()&&to-from>=4&&!s.checkpoint&&!comparisonOnly;
          const learned=[];
          if(compact)growth.push({line:r.name+'は　レベル'+fullWidth(to)+'に　なった！',head:true,id:r.id,level:to});
          for(let n=from+1;n<=to;n++){
           if(!compact)growth.push({line:r.name+'は　レべルが　あがった！',head:true,id:r.id,level:n});
           const amounts=levelGrowthAmounts(member,n-1,current);
           amounts.forEach((x,i)=>{current[i]+=x;});
           if(!compact)for(const [label,i] of stats)if(amounts[i]>0)growth.push({id:r.id,stat:growthFields[i],gain:amounts[i],line:label+'が　'+fullWidth(amounts[i])+'ポイント　あがった！'});
           const next=knownAt(member,n);
           for(const spell of next)if(!known.has(spell)){
            const notice={line:'じゅもんを　ひとつ　おぼえた！',id:r.id,spell};
            if(compact)learned.push(notice);else growth.push(notice);
           }
           known=next;
          }
          if(compact){
           for(const [label,i] of stats){const gain=current[i]-before[i];if(gain>0)growth.push({id:r.id,stat:growthFields[i],gain,line:label+'が　'+fullWidth(gain)+'ポイント　あがった！'});}
           growth.push(...learned);
          }
          records.set(r.id,{from,to,before,current});
         }
         if(masteryLive()||extraFieldOn())for(const row of party){
          const member=memberById.get(row.id);
          if(!member||row.hp<=0||row.condition==='dead')continue;
          const known=knownAt(member,records.get(row.id)?.to??member.level);
          for(const name of masteryLive()?(globalThis.DQ3MasterySpells?.newlyLearned(member)||[]):[]){
           if(!known.has(name)){growth.push({id:row.id,spell:name,subject:member.name+'は',line:'じゅもんを　ひとつ　おぼえた！'});known.add(name);}
          }
          const list=a=>[...(masteryLive()?masterySkillBook(a):[]),...(extraFieldOn()?fieldSkillList(a):[])];
          const before=new Set(list(member).map(x=>x.id));
          const wins=(member.masteryWins?.[member.job]||0)+(masteryLive()?1:0);
          // Announce once per learner, even if several techniques unlock together.
          const learnedSkill=list({...member,level:records.get(row.id)?.to??member.level,masteryWins:{...member.masteryWins,[member.job]:wins}}).some(skill=>!before.has(skill.id));
          if(learnedSkill)growth.push({id:row.id,subject:member.name+'は',line:'とくぎを　おぼえた！'});
         }
         const medalPlan=medals&&!debugSession&&!comparisonOnly&&!s.checkpoint?
           medals.plan(s.monsterMedals,groups||encounter?.groups,story,opt.medalRandom??Math.random):null;
         growthPlan={records,medalPlan,ledger:{gold:Math.min(9999999,s.gold+reward.gold),perMember,gainGold:reward.gold,rows,growth,drop:planDrop(party,(guardianBattle&&!tree.guardianWon(s.quest)?{item:tree.sword,monsterName:tree.guardianName,multiple:false}:null)??reward.drop??(!story&&!fieldAfter&&!debugSession&&!comparisonOnly&&!s.checkpoint&&!ancient?.isRoom(s.room)&&!rift?.isRoom(s.room)?globalThis.DQ3Pachisi?.ticketDrop(groups||encounter?.groups,opt.pachisiTicketRandom??Math.random):null)??(!story&&expandedGrowth()&&ancient?.isRoom(s.room)&&!debugSession&&!comparisonOnly&&!s.checkpoint&&(opt.forgeDropRandom??Math.random)()<.30?{item:ancient.shard,monsterName:encounter.groups[0]?.name||'まもの',multiple:encounter.groups.length>1}:null)),medals:medalPlan?.earned||[]}};
         return growthPlan.ledger;
      }
      // Debug battles get a disposable wallet; ordinary battles spend only the carried gold.
      let debugBattleGold=10000;
      const treasury={balance:()=>debugSession?debugBattleGold:s.gold,spend(n){
        if(!Number.isInteger(n)||n<1||this.balance()<n)return false;
        if(debugSession)debugBattleGold-=n;else s.gold-=n;
        return true;
      }};
      let rules={...(usesNativePhysical?globalThis.DQ3_NATIVE_RULES?.create()||{}:{}),...(spells?{spells}:{}),...(useHerbs?{items:globalThis.DQ3BattleItems}:{}),...observedHunterFly?.rules,...observedNajimi?.rules,...observedForest,...observedAnt,...mage,
        ...(observedHunterFly&&observedAnt?{enemyAction:q=>observedAnt.enemyAction(q)??observedHunterFly.rules.enemyAction(q)}:{}),...zomaMimic?.rules,...observedVampire,...observedHoimiSlime,...(story===abyss?.fightId?abyss.rules:{}),...(trials?.rulesFor(story)||{}),...(story===nizelpha?.id?nizelpha.rules:{}),...(story===rift?.finalFight||rift?.findFight(story)||rift?.muFind(story)||rift?.memoryFind(story)||encounter?.id?.startsWith('rift-encounter-')?rift.rules:{}),...((story===ice?.fightId||story===ice?.trialFightId||story===ice?.dreamFightId||encounter?.id?.startsWith('ice-'))?ice.rules:story===tower?.fightId||encounter?.id?.startsWith('tower-')?tower.rules:{}),...(encounter?.id?.startsWith('ancient-foes-')?globalThis.DQ3AncientFoes?.rules:{}),...(story?opt.storyBattleRules:{}),...(guardianBattle?tree.guardianRules:{})};
      // The first post-clear trial must be approachable with equipment available
      // before any wishes are granted. Keep the full original rules for rematches.
      if(story===tower?.fightId&&!s.quest.shinryuWins&&!comparisonOnly&&!s.checkpoint&&!debugSession){
        rules={...rules,
          enemyActionCount:(actor,rng,turn)=>turn<=2?1:tower.rules.enemyActionCount(actor,rng),
          enemyAction:q=>{
            const action=tower.rules.enemyAction(q);
            return q.actionIndex>0&&['sleep-glare','breath','critical','sweep','bite','spell'].includes(action?.type)?null:action;
          }};
      }
      if(primordialNoMagic()){
        rules={...rules,commandSeal:'primordial'};
      }
      battle=controller.create({
        manualMessages:()=>!comparisonOnly&&!s.checkpoint&&preferences.battleSpeed===8,
        treasury,id:story,encounter,party:formation,cycleBoss:story&&!comparisonOnly&&!debugSession&&!s.checkpoint?globalThis.DQ3CycleBosses?.assess(story,formation,s.allstarCycle):null,onSound:sound,allowDebugSkills:!!debugSession,fighterSkills:!!debugSession||masteryLive()&&!zomaMimic,hdJobs:!!debugSession||opt.hdJobs===true&&!comparisonOnly&&!s.checkpoint&&!zomaMimic,skillsEnabled:opt.skillsEnabled===true&&!comparisonOnly&&!s.checkpoint&&!zomaMimic,nativeVictoryAudio:!story||!comparisonOnly,nativeAllFled:!story,nativeDrops:!story&&!debugSession&&!zomaMimic&&!comparisonOnly&&!s.checkpoint,dropRng:opt.dropRandom,smallMedalDrops:!story&&!debugSession&&!comparisonOnly&&!s.checkpoint,smallMedalRng:opt.smallMedalRandom,nativeDefeatAudio:!story&&!comparisonOnly&&!s.checkpoint,rng:opt.battleRandom,
        nativeEnemyAI:!story&&(!!debugSession||!comparisonOnly&&!s.checkpoint),nativeEnemyPrepare:!!story&&[abyss?.fightId,tower?.fightId,ice?.fightId,ice?.trialFightId,ice?.dreamFightId].includes(story),
        nativeCrowCadence:!story&&!comparisonOnly&&!s.checkpoint&&s.room==='surface'&&encounter.id==='crows-788'&&
          formation.length===1&&formation[0].id==='hero'&&formation[0].level===1,
        ...(!story||!comparisonOnly&&!s.checkpoint?{rewardLedger:rewardPlan}:{}),enemyArt:encounter?.enemyArt,dangerRed:()=>addonDanger,reducedMotion,
        rules:globalThis.DQ3TimeGuard?.wrap(ordinaryMage?globalThis.DQ3OrdinaryMage.wrap(rules):rules)??(ordinaryMage?globalThis.DQ3OrdinaryMage.wrap(rules):rules),
        canEscape:!story&&(!fieldAfter||guardianBattle),allowBattleReturn:!story&&s.room==='surface'&&!s.aboard,onFinish:r=>{
          if(r.outcome==='victory'){
            rewardPlan(r.party,r.reward,battle?.state?.().groups);
            if(growthPlan?.medalPlan)s.monsterMedals=medals.apply(s.monsterMedals,growthPlan.medalPlan);
          }
          battle=null;
          const hero=r.party.find(a=>a.id==='hero');
          if(hero){
            s.hp=hero.hp;s.mp=hero.mp;if('condition' in hero)s.condition=hero.condition||null;
            if(useHerbs&&Array.isArray(hero.items)){s.items=hero.items.slice();s.equippedSlots=hero.equippedSlots?.slice();if(Array.isArray(s.equippedSlots))s.equipment=s.equippedSlots.map(i=>s.items[i]).filter(Boolean);}
          }

          if(r.outcome==='victory'&&masteryLive())jobMastery?.victory(masteryRecord,r.party.map(row=>({...row,job:memberById.get(row.id)?.job})));
          const gains=[];
          const heroPlan=growthPlan?.records.get('hero');
          const xp=r.outcome==='victory'?share(r.party,r.reward):0;
          if(r.outcome==='victory'){s.gold=Math.min(9999999,s.gold+r.reward.gold);if(hero?.hp>0)s.experience=levels.advance(heroExperienceJob(),s.experience,xp,expandedGrowth());}
          if(heroPlan){
            s.heroGrowthStats=heroPlan.current.slice();
            // Seed gains were already included in the pre-roll current stats.
            delete s.heroSeedMods;
            gains.push({id:'hero',name:hero.name,from:heroPlan.from,level:heroPlan.to});
          }
          if(team){
            for(const a of [...r.party,...(r.banished||[])]){
              if(a.id==='hero')continue;
              const rec=team.roster.find(b=>b.id===a.id);
              rec.stats.hp=a.hp;rec.stats.mp=a.mp;if('condition' in a)rec.condition=a.condition||null;
              if(useHerbs&&Array.isArray(a.items)){rec.items=a.items.slice();rec.equippedSlots=a.equippedSlots?.slice();if(Array.isArray(rec.equippedSlots))rec.equipment=rec.equippedSlots.map(i=>rec.items[i]).filter(Boolean);}

              if(rec.stats.hp>0&&xp>0&&levels&&!(r.banished||[]).some(v=>v.id===a.id)){
                rec.stats.exp=levels.advance(growthExperienceJob(memberById.get(a.id)??rec),rec.stats.exp,xp,expandedGrowth());
                const plan=growthPlan?.records.get(rec.id);
                if(plan){
                  rec.level=plan.to;
                  gains.push({id:rec.id,name:rec.name,from:plan.from,level:plan.to});
                  growthFields.forEach((k,i)=>{rec.stats[k]=plan.current[i];});
                  rec.stats.attack=(rec.stats.attack??memberById.get(a.id)?.stats?.attack??0)+plan.current[0]-plan.before[0];
                  rec.stats.defense=(rec.stats.defense??memberById.get(a.id)?.stats?.defense??0)+Math.floor(plan.current[1]/2)-Math.floor(plan.before[1]/2);
                }
              }
            }
            const ids=r.party.map(a=>a.id);
            if(ids.length+(r.banished?.length??0)===team.party.length&&ids.every(a=>team.party.includes(a)))team.party=ids;
            setGuild(team);
          }
          if(r.outcome==='victory'&&growthPlan?.ledger.drop){
            const drop=growthPlan.ledger.drop,rows=fieldParty();
            const receiver=rows.find(a=>a.id===drop.receiver&&a.items.length<8);
            if(guardianBattle){
              s.quest.zenithGuardianWon=true;
              let committed=false;
              if(drop.location==='pocket'&&receiver){receiver.items.push(drop.item);committed=applyFieldParty(rows);}
              else if(drop.location==='bag'&&addonBag&&reserve){const saved=reserve.receive(s.reserveBag,drop.item);if(saved.ok){s.reserveBag=saved.bag;committed=true;}}
              if(committed)s.quest.zenithTreeClaims=[...new Set([...tree.zenithClaims(s.quest),'sword'])];
            }else if(drop.location==='pocket'&&receiver){receiver.items.push(drop.item);applyFieldParty(rows);}
            else if(drop.location==='bag'&&addonBag&&reserve){
              const saved=reserve.receive(s.reserveBag,drop.item,{allowImportant:drop.item==='ちいさなメダル'});if(saved.ok)s.reserveBag=saved.bag;
            }
          }
          if(r.outcome==='victory'&&!debugSession&&r.reward?.loot?.length){
            const rows=fieldParty();
            for(const item of r.reward.loot){
              if(!['やくそう','すばやさのたね'].includes(item))continue;
              const member=rows.find(a=>a.hp>0&&a.items.length<8);
              if(member)member.items.push(item);
              else if(addonBag&&reserve){const r=reserve.receive(s.reserveBag,item);if(r.ok)s.reserveBag=r.bag;}
            }
            applyFieldParty(rows);
          }
          fieldPartyVisual?.reorder?.(s,displayParty());
          s.lastLevelUps=gains;s.mode='walk';
          s.goal=gains.length?gains.map(a=>a.name+'は　レベル'+fullWidth(a.level)+'に　なった！').join('　'):r.outcome==='victory'?'せんとうに　かった':'たびを　つづける';
          if(story===rift?.watchBoss){
            if(r.outcome==='victory'){s.quest.muWatchShadowWon=true;say('watch-shadow-won',null,[
              ['はじまりのかげが　きえた！'],
              ['とざされていた　ゆめの　みちが','ふたたび　つながった。'],
              ['いしを　しらべ　もういちど','あのひへ　おもいを　とどけよう。']
            ]);}
          }else if(rift?.memoryFind(story)){
            if(globalThis.DQ3TimeVaults?.finishGuardian(s.quest,story,r.outcome)){resetResidents();say('memory-opened',null,[['きおくを　とざした　やみが','きえていった！'],['うしなわれた　ことばが','こころに　ひびく……。']]);}
          }else if(rift?.muFind(story)){
            const d=rift.muFind(story);
            if(rift.muVictory(s.quest,d.series,r.outcome)){
              say('mu-midboss-win',null,[
                ...(d.series===2?[
                  ['やみの　かげが　きえた！','まつりの　ぞうが','あらわれた。'],
                  ['ぞうを　もとの　ばしょに　もどすと','ときのほこらに　ひかりが','ひとつ　ともった。'],
                  ...(rift.raStage(s.quest)<3?[
                    ['だが　ひかりは　まだ','ただしい　ときを　しめさない。']
                  ]:[
                    ['かがみの　ひかりと　ひとつになり','ときの　みちが　ひらいた！']
                  ])
                ]:[['やみの　かげが　きえた！','ときのほこらに　ひかりが','ひとつ　ともった。']]),
                d.series===11?['＊「わしは　もう　せかいを','　　あらそう　ことは　せぬ。」']:d.series===6?['とじこめられた　こころが','ひかりとなって　かえってゆく。','ヤマトのさとへ　もどろう。']:['このちの　ひとびとから','はなしを　きいてみよう。']
              ]);
            }
          }else if(story===rift?.finalFight||rift?.findFight(story)){
            if(rift.finish(s.quest,story,r.outcome,r.turn)){
              if(story===rift.finalFight)finishFinis();
              else {
                const d=rift.findFight(story);
                const gained=!(s.allstarUnlocked&d.bit);
                if(!debugSession&&!comparisonOnly&&!s.checkpoint){
                  s.allstarUnlocked=globalThis.DQ3Allstars.mask(s.allstarUnlocked)|d.bit;
                  if(!guild)setGuild();
                  setGuild(guild.snapshot(),gained?globalThis.DQ3Allstars.entryLevel(fieldParty(),s.allstarCycle,expandedGrowth()):1);
                }
                const prizes=!debugSession&&!comparisonOnly&&!s.checkpoint?claimRiftGear(d.n):[];
                playHopeVision(d,'after',()=>say('rift-boss-win',null,[
                  ['ひとつのときの　やみが　はれた。','きぼうの　ひかりが　とどいた！'],
                  ...(gained&&!debugSession&&!comparisonOnly&&!s.checkpoint?[
                    ['そのひかりに　３つの　こころが','しずかに　こたえた。'],
                    ['３にんの　なまえが','ルイーダの　めいぼに　うかんだ！']
                  ]:[]),...prizes,rift.all(s.quest)?['１０のときに　ひかりが　ともった。','さいはてへの　みちが　ひらく！']:d.n===2&&rift.raStage(s.quest)<5?['ローレシアの　おうじが','ゆうしゃを　まっている。']:['つぎの　ときへ　すすもう。']
                ]));
              }
            }
          }else if(story===nizelpha?.id){
            if(nizelpha.finish(s.quest,r.outcome,r.turn))finishNizelphaVictory(r.turn);
          }else if(trials?.fight(story)){
            const result=trials.finish(s.quest,story,r.outcome);
            if(result)say('ancient-trial-victory',null,[
              {lines:[result.seal+'を','とりもどした！'],cue:'chest-open',blink:true},
              ...claimTrialCrystals(),
              trials.ready(s.quest)?['３つの　ひかりが　ひとつになった。','いのちのほこらに　みちが　ひらく！']:['いのちの　ひかりが　せかいを','すこしだけ　てらした。']
            ]);
          }else if(story===abyss?.fightId){
            if(r.outcome==='victory'){
              const best=abyss.finish(s.quest,r.outcome,r.turn);
              finishAbyssVictory(r.turn,best);
            }
          }else if(story===ice?.fightId){
            if(r.outcome==='victory'){
              s.quest.grandragonWon=true;
              if(!s.quest.iceSwordTaken&&r.turn<=25)s.quest.iceSwordPending=true;
              say('grandragon-result',s.quest.iceSwordPending?claimIceSword:null,[[
                fullWidth(r.turn)+'ターンで　たおした！',
                s.quest.iceSwordPending?'＊「ルビスのけんを　さずけよう。':s.quest.iceSwordTaken?'＊「みごとだ　ゆうしゃよ。':'＊「２５ターンいないに　たおせ。'
              ]]);
            }
          }else if(story===ice?.dreamFightId){
            if(r.outcome==='victory'){
              if(!s.quest.dreamBest||r.turn<s.quest.dreamBest)s.quest.dreamBest=r.turn;
              const after=s.quest.dreamZomaDone?null:finishDarkDream;
              say('dark-dream-win',after,[[
                fullWidth(r.turn)+'ターンで　たおした！',
                'ドレアム「みごとだ。',after?'　　おまえたちに　ちからを　かそう。」':'　　また　うでを　あげたようだな。」'
              ]]);
            }
          }else if(story===ice?.trialFightId){
            if(r.outcome==='victory'){
              const record=!s.quest.trialBest||r.turn<s.quest.trialBest;
              if(record)s.quest.trialBest=r.turn;
              say('grandragon-trial-result',null,[
                {lines:[fullWidth(r.turn)+'ターンで　しれんを　こえた！',
                        ...(record?['さいこうきろくを　こうしんした！']:[])],cue:'chest-open'},
                ['おくの　たびのとびらが','しずかに　ひらいた。'],
                ['＊「みごと。わしの　ぜんりょくを','　　こえたのは　おまえたちだ。」']
              ]);
            }
          }else if(story===tower?.fightId){
            if(r.outcome==='victory'){
              const allowed=tower.limit(s.quest),first=!s.quest.shinryuWins;
              const met=tower.finish(s.quest,r.outcome,r.turn);
              say('shinryu-result',met?openShinryuWishes:null,[[
                fullWidth(r.turn)+'ターンで　たおした！',
                met?'＊「ねがいを　ひとつ　かなえよう。':'＊「'+fullWidth(allowed)+'ターンいないに　たおせ。'
              ],...(first&&!comparisonOnly&&!s.checkpoint&&!debugSession?[
                ['　　せかいじゅの　こずえに','　　あらたな　ちからが　めぶいた。'],
                ['　　いのちの　ひかりを','　　たずねてみるが　よい。']
              ]:[])]);
            }
          }else if(story)doQuest('battleFinish',{battleId:story,outcome:r.outcome});
          if(r.outcome==='defeated'&&!soloId)returnFromDefeat(priorBattleCue==='defeat');
          if(r.outcome==='enemies-fled'){clearInputs();beginScreenCut('all-fled',()=>{});}
          if(['rura','wing'].includes(r.departure)&&!soloId){
            bringOwnedShip({id:'aliahan',marker:[172,219]},'surface');
            s.aboard=false;if(r.departure==='wing')sound('rura-flight');stairScene('surface',[172,219],'down',90,false);s.goal='アリアハンに　もどってきた';
          }
          fieldAfter?.(r.outcome);
          if(r.outcome==='victory'&&s.mode==='walk'&&growthPlan?.ledger.drop?.location==='exchange')offerBattleDropSwap(growthPlan.ledger.drop.item);
          emit();
        }
      });
      // A real entered battle counts even if the player later flees.
      // Leave medal/defeat-based bestiary registration untouched.
      if(battle&&!debugSession&&!comparisonOnly&&!s.checkpoint&&medals?.key){
        const keys=(encounter?.groups||[]).flatMap(gr=>gr?.name?[medals.key(gr.name)]:[])
          .filter(k=>/^[ぁ-ゖーa-z0-9-]{1,36}$/u.test(k)&&k!=='おるてが');
        s.quest.encounteredSpecies=[...new Set([...(s.quest.encounteredSpecies||[]),...keys])].slice(0,512);
      }
      clearInputs();credits.delete('battle');priorBattleCue=null;s.mode='battle';s.goal=story?'たたかい':s.room==='lower'?'アレフガルドで　せんとう':'たたかい';emit();return true;
    }
    // The postgame tale shows the second body, not a return of the player party.
    // The original ending/clear flags are untouched; this cinematic restores
    // the exact starting room, position and world afterwards.
    let abyssEpilogueScene=null,splitHeroDir='down',hopeVision=null;
    function finishAbyssVictory(turns,best){
      const score=[fullWidth(turns)+'ターンで　たおした！',...(best?['さいこうきろくを　こうしんした！']:[])];
      if(s.quest.abyssSplitHero===true){
        say('abyss-zoma-victory',null,[score,['やみの　さんちょうに','しずけさが　もどった。']]);return;
      }
      say('abyss-zoma-victory',abyssSecretLight,[score,
        ['しんゾーマ「……フフフ……。','　　かつて　わがつめで','　　ときを　も　ひきさいた。'],
        ['　　わたしが　ほろんだ　あのひ','　　いにしえの　じゅつを　つかい','　　ギアガの　おおあなを　とざした。'],
        ['　　わがじゅつが　さくのは','　　だいちばかりでは　ない。'],
        ['　　ひとの　こころと　からだを','　　べつべつの　せかいへ','　　おいやることさえ　できる！'],
        ['　　おまえの　いのちもまた','　　ふたつに　ひきさいたのだ！'],
        ['　　おまえは　もはや　ひとつの','　　からだには　もどれぬ！','　　その　なげきこそが　よい！'],
        ['　　ひとが　にくみあう　かぎり','　　その　にくしみから','　　わたしは　また　うまれる！'],
        ['　　あいするものに　あえず','　　くるしみ　いきるが　いい！','　　フハハハ……！」'],
        ['しんゾーマの　すがたが　きえた。','だが　ゆうしゃの　からだから','ひとすじの　ひかりが　こぼれた。']
      ]);
    }
    function finishNizelphaVictory(turns){
      if(!nizelpha?.ready(s.quest)||!s.quest.nizelphaBest)return;
      if(s.quest.nizelphaEpilogue){if(rift?.ready(s.quest)&&!s.quest.finisWish)riftInvitation();return;}
      const resume={room:s.room,pos:[s.x,s.y],dir:s.dir,layer:s.layer,anchor:s.escapeAnchor,fieldArrival:s.fieldArrival};
      say('nizelpha-victory',()=>nizelphaTree(resume),[
        [fullWidth(turns)+'ターンで　たおした！'],
        ['にくしみのこころ「……グググ……。','　　わたしの　ちからが','　　くずれてゆく……！'],
        ['　　だが　わたしは　きえぬ。','　　いつか　ときの　かなたで','　　また　よみがえろう……！'],
        ['やみの　なかに　ときのさけめが','あらわれた。','にくしみのこころが　きえた。'],
        {lines:['ゆうしゃが　おいかけようとすると','ふしぎな　こえが　ひびいた。'],cue:'travel-door'},
        ['＊「まちなさい。','　　まだ　そなたに　つたえたい','　　ことが　あります。」']
      ]);
    }
    function ownsTimeKeyAnywhere(){
      const k=rift.timeKey;
      return hasFieldItem(k)||s.items?.includes(k)||guild?.snapshot()?.roster.some(r=>r.items?.includes(k))||s.vault?.items?.includes(k)||s.vaultPending?.includes(k);
    }
    function timeKeyGift(after,fromTree=false){
      if(!rift?.ready(s.quest)||ownsTimeKeyAnywhere()){if(ownsTimeKeyAnywhere())s.quest.riftTimeKeyGranted=true;after?.();return;}
      const receipt=grantEventAward(rift.timeKey);
      if(!receipt){say('time-key-full',after,[[fromTree?'＊「かぎは　ほこらに':'＊「もちものが　いっぱいじゃ。',fromTree?'　　あずけておきましょう。」':'　　また　うけとりにくるがよい。」']]);return;}
      s.quest.riftTimeKeyGranted=true;
      say('time-key-gift',after,[[fromTree?'＊「ときの　かなたに　ある':'＊「ときの　とびらは','　　とびらを　ひらくには','　　このかぎが　ひつようです。」'],receipt]);
    }
    function atlantisSandSearch(){
      const vault=globalThis.DQ3TimeVaults,q=s.quest,name=vault?.timeSand;
      if(comparisonOnly||s.checkpoint||s.room!=='r4'||s.x!==9||s.y!==12||!(q.f608e&8)||!vault?.sandHinted(q)||vault.sandReceived(q))return false;
      if(hasFieldItem(name)||s.items?.includes(name)||guild?.snapshot()?.roster.some(a=>a.items?.includes(name))||s.vault?.items?.includes(name)||s.vaultPending?.includes(name)){
        vault.markSand(q);return false;
      }
      let receipt=null;
      const got=addonBag&&reserve?.receive(s.reserveBag,name,{allowImportant:true});
      if(got?.ok){s.reserveBag=got.bag;receipt=eventItemReceipt(name,'reserve');}
      else receipt=grantEventAward(name);
      if(!receipt){say('atlantis-sand-full',null,[['もちものが　いっぱいだ。']]);return true;}
      vault.markSand(q);
      say('atlantis-sand-gift',null,[
        ['たからばこを　もういちど','しらべてみた。'],
        ['ちいさな　うつわが　あった！','ただの　すなとおもって','きづかなかったようだ。'],receipt
      ]);return true;
    }
    function riftInvitation(){
      if(!ownsTimeKeyAnywhere()&&!s.quest.finisWish){timeKeyGift(riftInvitationChoice,true);return;}
      riftInvitationChoice();
    }
    function riftInvitationChoice(){
      say('rift-invitation',yes=>{
        if(!yes)return;
        beginScreenCut('travelDoor',()=>{s.layer='lower';s.aboard=false;s.escapeAnchor=null;setScene(rift.first,[12,18],'up');});
      },[{lines:['＊「ときのさけめの　おくへ','　　すすみますか？」'],choice:true}]);
    }
    function watchDreamSearch(){
      if(s.room!==rift?.watchRooms?.r216||!rift.ready(s.quest))return false;
      const p=rift.watchStone,d=D[s.dir];if(!d||!(s.x+d[0]===p[0]&&s.y+d[1]===p[1]))return false;
      if(s.quest.muWatchDreamSent){say('watch-dream-repeat',null,[['いしは　おだやかな','ひかりを　はなっている。']]);return true;}
      if(!rift.muState(s.quest).muWatchShadowWon){
        say('watch-dream-shadow',yes=>{
          if(yes)beginScreenCut('battle',()=>startStoryBattle(rift.watchBoss));
        },[
          ['いしの　なかに　あった','たびだちの　きおくが','やみに　のみこまれていく！'],
          ['＊「かぎを　わたす　ゆめさえ','　　うばえば　おまえは','　　たびだつことも　できぬ。」'],
          ['　　おまえが　つないだ　きぼうも','　　うまれなかったことに','　　なるのだ……！'],
          {lines:['その　かげに　たちむかいますか？'],choice:true}
        ]);return true;
      }
      say('watch-dream-stone',yes=>{
        if(!yes)return;
        const resume={room:s.room,pos:[s.x,s.y],dir:s.dir,layer:s.layer,anchor:s.escapeAnchor,fieldArrival:s.fieldArrival};
        s.quest.muWatchDreamSent=true;
        beginScreenCut('map-in',()=>{
          abyssEpilogueScene='hope';s.layer='lower';s.aboard=false;setScene(rift.watchDream,[9,8],'up');
        },()=>say('watch-dream-echo',()=>beginScreenCut('map-in',()=>{
          abyssEpilogueScene=null;s.layer=resume.layer;setScene(resume.room,resume.pos,resume.dir);s.escapeAnchor=resume.anchor;s.fieldArrival=resume.fieldArrival;
        }),[
          ['とおい　ときの　むこう。','ろうじんが　ゆめを　みている。'],
          ['ろうじんは　かぎを　てに','ひとりの　たびびとを','まっているようだ。'],
          ['ゆうしゃは　かつての　じぶんの','たびだちを　おもいだした……。'],
          ['その　おもいは　ひかりとなり','ときの　かなたへ　きえていった。']
        ]));
      },[
        ['やみが　はれ　いしの　おくに','うばわれかけた　きおくが','もどってきた。'],
        ['かつて　たびだった　あのひの','じぶんの　こころが　かすかに','かんじられる……。'],
        {lines:['その　こころへ','おもいを　たくしますか？'],choice:true}
      ]);return true;
    }
    function playHopeVision(d,phase,after){
      const vision=globalThis.DQ3HopeScenes?.scene(d?.n,phase);
      // Never obstruct a legacy research save if a scene is unavailable.
      if(!vision||!maps[vision.id]||comparisonOnly||debugSession||s.checkpoint){after?.();return;}
      const resume={room:s.room,pos:[s.x,s.y],dir:s.dir,layer:s.layer,anchor:s.escapeAnchor,fieldArrival:s.fieldArrival,aboard:s.aboard};
      const end=()=>beginScreenCut('map-in',()=>{
        hopeVision=null;abyssEpilogueScene=null;
        s.layer=resume.layer;s.aboard=resume.aboard;s.escapeAnchor=null;s.fieldArrival=null;
        setScene(resume.room,resume.pos,resume.dir);
        s.escapeAnchor=resume.anchor;s.fieldArrival=resume.fieldArrival;
      },after);
      beginScreenCut('map-in',()=>{
        hopeVision=vision;abyssEpilogueScene='hope';s.aboard=false;s.escapeAnchor=null;s.fieldArrival=null;
        setScene(vision.id,[8,8],'up');
      },()=>say('hope-'+d.n+'-'+phase,end,vision.pages));
    }
    function claimRiftGear(series=null){
      const pages=[];
      let dreamRelics=false;
      for(const r of rift.pendingRewards(s.quest).filter(r=>series===null||r.n===series)){
        if(awardPachisi(r.item)!==true){pages.push(['もちものが　いっぱいだ。','ほうびは　ほこらで　うけとれる。']);break;}
        rift.claimReward(s.quest,r);pages.push({lines:[r.item+'を','てにいれた！'],cue:'chest-open',blink:true});
        if(r.n===6&&['ラミアスのつるぎ','オルゴーのよろい','スフィーダのたて','セバスのかぶと'].includes(r.item))dreamRelics=true;
      }
      if(dreamRelics)pages.push(['ふしぎな　こえが　きこえた……。'],['ゆめと　うつつを　つなぐ','でんせつの　そうび。','レックに　たくしてみよ。']);
      return pages;
    }
    function riftTalk(x,y){
      const here=p=>p&&x===p[0]&&y===p[1],q=s.quest;
      if(!rift.ready(q))return false;
      const mu=rift.muState(q),seriesCount=rift.defs.filter(d=>rift.realmAccessible(q,d)).length;
      const pages=lines=>Array.from({length:Math.ceil(lines.length/3)},(_,i)=>lines.slice(i*3,i*3+3));
      const challengeMid=d=>say('mu-midboss-challenge',yes=>{if(yes&&rift.muCanFight(q,d.series))beginScreenCut('battle',()=>startStoryBattle('mu-midboss-'+d.series));},[[d.boss+'の　かげが','ゆうしゃたちを　にらんでいる。'],{lines:['たたかいますか？'],choice:true}]);
      if(s.room===rift.capital&&here(rift.capitalKing)){
        if(!mu.muPeaceCommission){
          say('mu-peace-commission',yes=>{if(yes){q.muPeaceCommission=true;say('mu-peace-first',null,[...pages(rift.muHint(q)),['ときのほこらに　おもむき','ラーミアを　よぶがよい。']]);}},[
            ['＊「そなたは　わがくにの','　　ものでは　ないようじゃな。'],
            ['　　さいしょうは　たのくにが','　　われらを　おそれていると','　　いうばかり……。'],
            ['　　わしは　もう　あらそいを','　　つづけたくは　ないのじゃ。'],
            {lines:['　　そなたの　めで　せかいを','　　みてきて　くれぬか？」'],choice:true}
          ]);return true;
        }
        const m=rift.muReport(q),fresh=m.muPeaceDelivered&~mu.muPeaceDelivered;
        say('mu-peace-report',null,[
          ...(fresh?[['＊「そうか……。','　　そのような　くるしみを','　　たみに　あたえていたとは。']]:[]),
          ...(fresh&rift.muBit(8)?[['＊「そらのくにの　おうは','　　まだ　せかいを　したがえると……。'],['　　だが　かのちの　たみも','　　わしらと　おなじく','　　へいわを　ねがっておろう。']]:[]),
          ...pages(rift.muHint(q)),
          ...(m.muPeaceReported&&!(m.muMidbossWins&rift.muBit(11))?[['　　わしの　みぎにいる','　　さいしょうと　はなしてくれ。']]:[])
        ]);return true;
      }
      if(s.room===rift.capital&&here([11,5])){
        if(rift.muCanFight(q,11)){say('mu-chancellor-unmasked',()=>challengeMid(rift.muPlan.find(d=>d.series===11)),[
          ['＊「へいわなど　いらぬ！','　　ときのとびらを　てにすれば','　　せかいは　わがものだ！」'],
          ['さいしょうの　かげが','ふしぎな　すがたに　かわった！']
        ]);return true;}
        say('mu-chancellor',null,mu.muMidbossWins&rift.muBit(11)?[['＊「わたしは　なんという','　　あやまちを……。」']]:[['＊「かがくと　ぶきこそ　ムーの','　　ほこり。　ほかのくにごときに','　　あたまを　さげることはない。」']]);return true;
      }
      if(s.room===rift.arrival&&here(rift.arrivalSpeaker)){
        if(!mu.muPeaceCommission){say('mu-arrival-guide',null,[['＊「ここは　ムーのち。','　　にしの　おうきゅうに','　　おもむくがよい。'],['　　このほこらの　おくには','　　ときを　こえる　とびらが','　　まつられておるのじゃ。」']]);return true;}
        if(!mu.muRamiaCalled){say('mu-ramia-call',yes=>{if(yes){q.muRamiaCalled=true;q.muRamiaPark=rift.ramiaPark.slice();say('mu-ramia-arrive',null,[['ゆうしゃたちは　いのった。','ラーミアが　ときをこえて','ほこらのそとに　まいおりた！']]);}},[{lines:['＊「ラーミアを　よぶか？」'],choice:true}]);return true;}
        say('mu-ramia-reminder',yes=>{if(yes){q.muRamiaPark=rift.ramiaPark.slice();say('mu-ramia-arrive',null,[['ラーミアが　ほこらのそとに','まいおりた！']]);}},[['＊「ラーミアは　このときにも','　　かけつけて　くれたのじゃ。'],{lines:['　　もういちど　よぶか？」'],choice:true}]);return true;
      }
      if(s.room===rift.atlantisSky&&rift.atlantisRaised(q)){
        if(here(rift.atlantisWitness)){say('atlantis-sky-king',null,[
          ['＊「これで　ムーの　へいも','　　われらには　とどくまい。'],
          ['　　いずれ　このそらから','　　ちじょうを　おさめるのだ。'],
          ['　　われらが　きずいた　しろの','　　こころは　ときを　こえても','　　そらを　さまようかもしれぬ。']
        ]);return true;}
        if(here([19,9])){say('atlantis-sky-sage',null,[
          ['＊「いつまでも　そらに　いられる','　　ものなのか　わからぬ。'],
          ['　　だが　いつのひか　このしろの','　　こころは　べつの　そらへ','　　たどりつくのかも　しれぬ。」']
        ]);return true;}
        if(here([9,18])){say('atlantis-sky-citizen',null,[
          ['＊「そらのうえでは　もう','　　せんそうなど　したくないわ。'],
          ['　　また　ここにくるときは','　　ルーラを　となえてね。'],
          ['　　でぐちの　とびらからは','　　ときのほこらへ　もどれるわ。」']
        ]);return true;}
      }
      const w=rift.yamatoWarrior;
      if(s.room===rift.yamatoTown&&here(w.body)){
        if(rift.yamatoWarriorRejoined(q)){residents?.face(w.id,s.dir);say('yamato-warrior-restored',null,[['＊「もう　ふたたび　こころを','　　うばわれぬように','　　このさとを　まもろう！」']]);return true;}
        if(!rift.yamatoDewUsed(q)){say('yamato-warrior-stone',null,[['タケヒコの　いしぞうだ。','たたかう　すがたのまま','いしに　されてしまっている。']]);return true;}
        say('yamato-warrior-fusion',()=>{
          beginScreenCut('noanielsWake',()=>{q.muYamatoWarriorRejoined=true;resetResidents();},()=>say('yamato-warrior-restored',null,[
            ['タケヒコの　こころが','もとの　からだに　もどった！'],
            ['タケヒコ「おお……　わたしは','　　ふたたび　いきている！'],
            ['　　そなたたちの　おかげじゃ。','　　このさとを　まもりぬこう。」']
          ]));
        },[['タケヒコの　こころが','いしぞうへと　ひきよせられる。'],['ふたつの　すがたが','かさなりあってゆく……。']]);return true;
      }
      if(s.room===rift.yamatoCave2&&here(w.cell)&&!rift.yamatoWon(q)){
        say('yamato-warrior-captive',null,[['＊「あなたには　わたしが','　　みえるのか？','　　わたしは　タケヒコ。'],['　　ばけものに　たちむかった。','　　そのとき　あかい　ひかりが','　　わたしを　つつんだのだ。」']]);return true;
      }
      if(s.room===rift.yamatoTown&&npcs().some(n=>n.id===w.heart&&here([n.cellX??n.x,n.cellY??n.y]))){
        say('yamato-warrior-echo',null,rift.yamatoDewUsed(q)?[
          ['＊「みんなが　わたしを','　　みてくれるようになった！'],
          ['　　だが　まだ　からだが','　　じぶんのものでは　ない……。'],
          ['　　あの　いしぞうの　ところへ','　　つれていってくれ。」']
        ]:[['＊「そなたは　わたしが','　　みえるのか？','　　わたしは　タケヒコ。'],['　　ほかの　ひとびとには','　　どうやら　みえぬようだ。」']]);return true;
      }
      const heart=rift.yamatoHearts.find(h=>s.room===rift.yamatoTown&&here(h.body)||s.room===rift.yamatoCave2&&here(h.cell));
      if(heart){
        if(s.room===rift.yamatoTown){
          if(rift.yamatoWon(q)){
            residents?.face(heart.id,s.dir);
            const lore=rift.yamatoWarriorRejoined(q)?[
              ['　　タケヒコさまが','　　もどってきて　くれた！']
            ]:rift.yamatoDewUsed(q)?[
              ['　　タケヒコさまが　みえるわ！','　　でも　あの　いしぞうも','　　まだ　そこに　あるの……。']
            ]:heart===rift.yamatoHearts[0]?[
              ['　　いつも　このさとを　まもる','　　タケヒコさまが　いない。','　　まものが　きたら　どうする！']
            ]:[
              ['　　あんなに　つよい　タケヒコが','　　すがたを　けすなんて……。','　　また　まものが　くるのでは。']
            ];
            say(heart.id+'-awake',null,[heart.after,...lore]);
          }
          else say(heart.id+'-sleep',null,[['……　……。','よびかけても　めを　さまさない。']]);
          return true;
        }
        if(!rift.yamatoWon(q)){say(heart.heart,null,[heart.before]);return true;}
      }
      if(s.room===rift.yamatoResearch&&here([5,6])){
        if(rift.yamatoWon(q)&&!rift.yamatoDewUsed(q)){
          if(hasFieldItem(rift.yamatoDew)){
            say('yamato-dew-hint',null,[['＊「あのせんしの　そばで','　　ゆめみのしずくを','　　つかうのじゃ。」']]);return true;
          }
          // Avoid making duplicates if the item is stored on a reserve ally
          // or in the vault, but allow recovery from a legacy missing item.
          if(guild?.snapshot()?.roster.some(m=>m.items?.includes(rift.yamatoDew))||s.vault?.items?.includes(rift.yamatoDew)||s.vaultPending?.includes(rift.yamatoDew)){
            say('yamato-dew-stored',null,[['＊「あずけた　しずくを','　　もっておいで。」']]);return true;
          }
          say('yamato-dew-origin',()=>{
            const receipt=grantEventAward(rift.yamatoDew);
            if(!receipt){say('yamato-dew-full',null,[['もちものが　いっぱいだ。','また　とりにきてくれ。']]);return;}
            say('yamato-dew-gift',null,[receipt,['＊「あのせんしの　そばで','　　それを　つかってみよ。」']]);
          },[
            ['＊「さいだんに　たまる　しずくは','　　こころの　すがたを','　　めに　うつす　ちからがある。'],
            ['　　ゆめみのしずくと　よんでおる。','　　あのせんしに　ためしてみよ。'],
            ['　　ただし　こころを　からだに','　　もどす　ちからは　ないのじゃ。」']
          ]);return true;
        }
        if(rift.yamatoWon(q)&&rift.yamatoDewUsed(q)&&!rift.yamatoWarriorRejoined(q)){
          say('yamato-dew-visible',null,[
            ['＊「しずくで　せんしの　すがたは','　　みえるように　なったか。'],
            ['　　だが　ほんとうの　からだは','　　まだ　いしのままじゃ。'],
            ['　　こころを　あの　いしぞうへ','　　もどすことが　できれば……。」']
          ]);return true;
        }
        say('yamato-red-research',null,rift.yamatoWon(q)?[
          ['＊「ひとびとの　こころは','　　もとの　からだに　もどった。'],
          ['　　とびらを　とおる　ちからは','　　まだ　のこっておるが','　　もう　こころを　とらえぬ。'],
          ['　　このじゅつは　きけんじゃ。','　　こころを　しばる　すべは','　　ふうじねば　ならぬ。」']
        ]:[
          ['＊「あかき　とびらは','　　ひとを　はこぶだけではない。'],
          ['　　こころだけを　からだから','　　ひきはなし　とじこめる','　　ことも　できるのじゃ。'],
          ['　　ムーから　わたってきた','　　ふたりの　けんきゅうしゃが','　　そのじゅつを　しらべておった。'],
          ['　　ひとりは　いくさで　きずつく','　　ひとびとを　すくうためと','　　いっておった。'],
          ['　　だが　もうひとりは','　　こころを　しばれば　くにを','　　しはいできると　いってな。'],
          ['　　わしは　とめたのじゃが','　　かれは　あるひ　よそのちへ','　　わたってしまった。'],
          ['　　それから　かれの　ゆくえを','　　しるものは　おらぬのじゃ。'],
          ['　　だれが　ひらいたのか……。','　　いまも　むこうには','　　ひとびとの　こころが……。'],
          ['　　むらを　まもろうとした','　　せんしは　からだまでも','　　いしに　されてしまった。'],
          ['　　たちむかう　ちからを','　　おそれたのかも　しれぬな。'],
          ['　　どうくつの　さいだんは','　　もとは　かみへの　いのりを','　　ささげる　ばしょじゃった。」']
        ]);return true;
      }
      if(s.room===rift.yamatoCave1&&here(rift.yamatoBoss)){
        if(rift.yamatoWon(q)){say('yamato-shadow-cleared',null,[['やみの　かげは　もういない。']]);return true;}
        if(!rift.muCanFight(q,6)){say('mu-shadow-before-commission',null,[['つよい　やみが　たちこめる。','まず　ムーの　おうと　はなそう。']]);return true;}
        challengeMid(rift.muPlan.find(d=>d.series===6));return true;
      }
      if(s.room===rift.relayRooms.r3){
        if(here([7,6])){say('mu-relay-refugee',null,[['＊「ヤマトから　ここまで','　にげてきたの。　これいじょう','　いくさが　おきなければ……。」']]);return true;}
        if(here([11,6])){say('mu-relay-guard',null,[['＊「わたしたちは　いくさを','　のぞまぬ。　だが　そらのくには','　いつ　せめてくるか　わからぬ。」']]);return true;}
        if(here([9,6])){say('mu-relay-family',null,[['＊「おくには　べつのちへ　つづく','　とびらが　あると　きいた。'],['　みんなで　いけると　いいな。」']]);return true;}
      }
      if(s.room===rift.relayRooms.r88){
        if(here([8,3])){say('mu-relay-gatekeeper',null,[['＊「ここは　ひなんの　ための','　とびらを　まつる　へやじゃ。'],['　いずれ　たみを　あたらしいちへ','　にがすときが　くるかもしれぬ。」']]);return true;}
        if(here([7,5])){say('mu-relay-close',null,[['＊「とびらを　ひらく　わざより','　とざす　わざを　まもりたい。'],['　みなを　とおしたら　わたしが','　とびらを　とざすのじゃ。」']]);return true;}
        if(here([9,5])){say('mu-relay-traveler',null,[['＊「あの　とびらの　むこうで','　へいわに　くらせるのかしら。」']]);return true;}
      }
      if(s.room==='muSite-dharma'){
        if(here([8,4])){say('mu-dharma-priest',()=>openDama(true,true),[
          ['＊「ここは　ダーマのしんでん。','　さきのものが　のこした　いしに','　いのりを　ささげるところじゃ。'],
          ['　まなんだことは　うしなわれぬ。','　いしに　やどる　さきびとの　わざが','　あたらしい　みちを　ひらくじゃろう。」']]);return true;}
        if(here([5,8])){say('mu-dharma-scholar',null,[['＊「わたしの　ししょは','　そらのくにから　このちへ','　まなびに　きたそうじゃ。'],['　ときを　ものに　ふうじる　わざを','　ひとの　ために　つかうよう','　おしえてくれた。」']]);return true;}
        if(here([11,8])){say('mu-dharma-learner',null,[['＊「いくさで　いえを　なくした。','　でも　ここなら　また　いちから','　まなびなおせると　おもうの。」']]);return true;}
      }
      const lookout=rift.watchGuards?.find(g=>g.room===s.room&&here(g.at));
      if(lookout){say(lookout.id,null,lookout.pages);return true;}
      // Antique obsidian is an ordinary carried quest object; no modern
      // mirror, boss or chest flag is consulted for this historical loop.
      if(s.room==='muSite-anatolia'&&here([4,11])){
        if(rift.raStage(q)>0){say('ra-obsidian-miner',null,[['＊「くろい　いしは　ひに　やけた','　　やまから　とれたものだ。'],['　　かがみを　つくるなら','　　まんなかの　しょくにんに','　　たのんでみるがよい。」']]);return true;}
        say('ra-obsidian-gift',()=>{
          if(rift.raStage(q)!==0)return;
          const receipt=grantEventAward(rift.raObsidian);
          if(!receipt){say('ra-obsidian-full',null,[['もちものが　いっぱいだ。','あきを　つくって　おいで。']]);return;}
          rift.raAdvance(q,0);say('ra-obsidian-received',null,[receipt]);
        },[['＊「このちの　くろいいしを','　　こくようせきと　いうのじゃ。'],['　　かたいが　よくみがけば','　　かおが　うつるほどになる。'],['　　ひとつ　さしあげよう。」']]);return true;
      }
      if(s.room==='muSite-anatolia'&&here([5,8])){
        if(rift.raStage(q)===0){say('ra-artisan-hint',null,[['＊「わたしは　いしを　みがいて','　　かがみを　つくっている。'],['　　あちらの　ろうじんから','　　こくようせきを　もらうといい。」']]);return true;}
        if(rift.raStage(q)===1){
          if(!hasFieldItem(rift.raObsidian)){say('ra-obsidian-missing',null,[['＊「こくようせきを　もって','　　また　きておくれ。」']]);return true;}
          say('ra-polish',yes=>{
            if(!yes||rift.raStage(q)!==1)return;
            if(!itemExchange(rift.raObsidian,rift.raBlank)){say('ra-polish-full',null,[['かがみを　うけとれなかった。']]);return;}
            rift.raAdvance(q,1);
            say('ra-polished',null,[['しょくにんは　いしを　みがいた！'],{lines:[rift.raBlank+'を','てにいれた！'],cue:'chest-open',blink:true},['＊「ファラオのくにでは','　　まことをうつす　かがみを','　　おうが　さがしているという。」']]);
          },[['＊「これは　よい　いしだ。','　　かがみに　してあげよう。」'],{lines:['かがみに　してもらいますか？'],choice:true}]);return true;
        }
        say('ra-artisan-done',null,[['＊「あの　かがみが','　　ひとの　ために　なるなら','　　つくった　かいが　あるよ。」']]);return true;
      }
      if(s.room==='muSite-pharao'&&here([5,8])&&(mu.muMidbossWins&rift.muBit(10))){
        const stage=rift.raStage(q),report=()=>rift.muWitness(q,10);
        if(stage===2&&hasFieldItem(rift.raBlank)){
          say('ra-pharaoh-offer',yes=>{
            report();if(!yes||rift.raStage(q)!==2)return;
            if(!itemExchange(rift.raBlank,null)){say('ra-pharaoh-missing',null,[['かがみを　もってきておくれ。']]);return;}
            rift.raAdvance(q,2);say('ra-pharaoh-blessing',()=>{
              beginScreenCut('raMirrorLight',()=>{},()=>say('ra-pharaoh-sent',null,[
                ['かがみは　ひかりに　つつまれ','すがたを　けした！'],
                ['＊「おお……　ときのほこらの','　　とびらと　ひびきあった！'],
                ['　　あのかがみは　とおい　ときの','　　みずべを　うつしておった。'],
                ['　　そこで　だれかが　まことを','　　もとめて　いるのじゃろう。'],
                ...(!(mu.muMidbossWins&rift.muBit(2))?[
                  ['　　きたの　りくのはしの　ほこらに','　　とびらを　ひらく　ぞうがある。'],
                  ['　　ぞうを　まものから　とりもどせ。','　　かがみの　ひかりが　あわせて','　　ただしい　ときを　しめそう。」']
                ]:[
                  ['　　ぞうが　とびらを　ひらき','　　かがみが　ただしい　ときを','　　しめすのじゃ。'],
                  ['　　ときのほこらへ　いくがよい。」']
                ])
              ]));
            },[
              ['ファラオは　かがみを　かかげた。','たいようの　ひかりが','かがみに　やどってゆく。'],
              ['＊「これを　ラーのかがみと　よぼう。','　　まことの　すがたを　うつす','　　かがみと　なるじゃろう。'],
              ['　　この　ひかりが','　　ひとを　すくいますように……。」']
            ]);
          },[['＊「おお　みごとな　かがみじゃ。','　　わしは　まことの　すがたを','　　うつす　ものを　もとめておる。'],{lines:['かがみを　ささげますか？'],choice:true}]);return true;
        }
        say('ra-pharaoh-hint',report,stage<3?[
          ['＊「やみは　はらわれた。','　　そなたの　たすけに　かんしゃする。'],
          ['　　アナトリアの　しょくにんに','　　かがみを　つくってもらい','　　わしのもとへ　もってきてくれ。']
        ]:[['＊「かがみは　ここには　ない。','　　とおい　ときに　わたったのだ。'],['　　そこで　ひとを　すくう　ことを','　　わしは　ねがっておる。」']]);return true;
      }
      const voice=rift.localVoice?.(s.room,x,y,q);
      if(voice){residents?.face(voice.id,s.dir);say(voice.id,null,voice.pages);return true;}
      if(s.room==='muSite-atlantis'){
        if(here([19,9])){say('atlantis-ground-sage',null,[['＊「そらへ　うかぶ　わざを','　もうすぐ　てにいれられる。'],['　めにみえぬ　ちいさな　ものが','　みずから　ふえ　このしまを','　おおっておる。'],['　ひとの　ねがいに　こたえると','　いう　ふるい　つたえが','　まことだったとはな。'],['　けれど　いつまでも　そらに','　うかんで　いられるのか……。']]);return true;}
        if(here([9,18])){say('atlantis-ground-citizen',null,[['＊「おうさまは　ムーに','　まけたくないと　おっしゃる。'],['　でも　わたしは　うみのそばで','　しずかに　くらしたいのよ。」']]);return true;}
      }
      const dungeon=rift.muDungeon?.(s.room);
      if(dungeon&&here(dungeon.bossAt)){
        if(rift.muVisible(q,rift.defs.find(t=>t.n===dungeon.mid.series))){say('mu-shadow-cleared',null,[['やみの　かげは　もういない。']]);return true;}
        if(!rift.muCanFight(q,dungeon.mid.series)){say('mu-shadow-before-commission',null,[['つよい　やみが　たちこめる。','まず　ムーの　おうと　はなそう。']]);return true;}
        challengeMid(dungeon.mid);return true;
      }
      const local=rift.muSite(s.room);
      if(local){
        const d=local.mid;
        if(d&&!local.dungeon&&local.id!=='yamato'&&here(local.bossAt)){
          if(rift.muVisible(q,rift.defs.find(t=>t.n===d.series))){say('mu-shadow-cleared',null,[['やみの　かげは　もういない。']]);return true;}
          if(!rift.muCanFight(q,d.series)){say('mu-shadow-before-commission',null,[['つよい　やみが　たちこめる。','まず　ムーの　おうと　はなそう。']]);return true;}
          challengeMid(d);return true;
        }
        if(here(local.speaker)){
          if(local.id==='necro-relay'){
            say('mu-necro-relay',null,[
              ['＊「ここは　とびらの　けんきゅうじょ。','　　とおくの　くにを　つなぐ','　　ちゅうけいち　なのじゃ。'],
              ['　　ひがしの　ヤマトからも','　　とびらを　つかって','　　ひとが　やってくる。'],
              ['　　もし　いくさが　せまっても','　　このちの　とびらから　たみを','　　にがせると　よいのだが……。'],
              ...(mu.muPeaceEvidence&rift.muBit(8)?[['　　そらに　うかんだ　くにが','　　このちを　ねらわねば','　　よいのだがな。']]:[])
            ]);return true;
          }
          const n=d?.series,won=n&&!!(mu.muMidbossWins&rift.muBit(n));
          const before={
            1:['＊「よろいだけの　きしが','　　こうざんを　あらすのじゃ。'],
            2:['＊「きたの　りくのはしで','　　まつりの　ぞうが　うばわれた。'],
            4:['＊「おうが　ふしぎな　うでわに','　　こころを　うばわれた。'],
            5:['＊「とびらを　とざす　すべを','　　あしきものに　わたせぬ。'],
            6:['＊「むらびとが　ゆめのなかから','　　もどってこないのじゃ。'],
            7:['＊「きょうも　きのうと','　　おなじひが　はじまった……。'],
            8:['＊「ムーに　まけぬ　ちからを','　　もとめた　けっかが　これか。'],
            9:['＊「ひとびとの　いのりを','　　やみが　うばってゆく！'],
            10:['＊「おうは　まことを　うつす','　　かがみを　もとめておる。']
          },after={
            1:['＊「きしは　かつて　たからを','　　まもると　ちかったそうじゃ。','　　あらそいは　もう　ごめんだ。'],
            2:['＊「まつりの　ぞうは　もとは','　　とびらを　ひらくためのもの。','　　へいきでは　なかったのじゃ。'],
            4:['＊「おうごんの　うでわは','　　とびらの　ちからを　たかめる。','　　たみに　へいわを　とりもどそう。'],
            5:['＊「とびらを　とざす　すべは','　　わが　ちすじに　ふうじよう。','　　あしきものに　わたさぬために。'],
            6:['＊「ゆめの　わたしも','　　うつつの　わたしも　わたし。','　　もう　だれも　わけては　ならぬ。'],
            7:['＊「ときのすなは　まつりの','　　どうぐを　くだいた　ものじゃ。','　　ときは　もう　みだしたくない。'],
            8:['＊「ムーの　やくそくは　まだ','　　しんじられぬ。','　　われらは　じぶんのちを　まもる。'],
            9:['＊「われらの　いのりを','　　ムーの　おうにも　つたえてくれ。','　　しはいより　へいわが　ほしい。'],
            10:['＊「ラーのかがみは　まことを','　　うつす。　ムーの　おうにも','　　まことを　みて　ほしい。']
          };
          if(won){
            if(n===8&&!rift.atlantisRaised(q)){
              say('atlantis-witness-after',()=>{
                rift.muWitness(q,n);
                if(!rift.atlantisRaise(q))return;
                // A bird left on the rising land must not become stranded
                // over the new sea. Preserve any safe berth elsewhere.
                if(rift.onAtlantis(...(q.muRamiaPark||[])))q.muRamiaPark=rift.atlantisRamiaPark.slice();
                q.muRamiaFlying=false;q.muRamiaDir=null;
                beginScreenCut('atlantisRise',()=>{
                  s.layer='lower';s.escapeAnchor=null;setScene(rift.atlantisSky,[rift.atlantisWitness[0],rift.atlantisWitness[1]+1],'up');
                },()=>say('atlantis-rise-complete',null,[
                  ['アトランチスは　そらへ','　　うかびあがった！'],
                  ['これからは　ルーラで','　　このしろへ　こられる。'],
                  ['みなみの　とびらから','　　ときのほこらへ　もどろう。']
                ]));
              },[after[n],['　　このしまを　そらに　うかべ','　　ムーの　ぶきの　とどかぬ','　　ちを　きずくのだ。'],['　　いずれ　われらは　そらから','　　すべての　くにを　したがえる。'],['　　ムーの　おうにも','　　そのように　つたえるがよい。']]);
              return true;
            }
            say('mu-witness-after',()=>{rift.muWitness(q,n);},[after[n],
            ...(n===6?[
              ['　　からだを　はこぶ　じゅつが','　　こころを　とらえる　じゅつに','　　かえられていたとは……。'],
              ['　　あの　とびらを　ひらいた','　　ものは　わからぬままじゃ。'],
              ['　　もとは　ムーと　ヤマトは','　　うみを　こえて　ものや','　　わざを　わけあっておった。'],
              ['　　ムーのたみを　にくんでは','　　おらぬ。　あのくにの　おうも','　　へいわを　のぞむならば……。'],
              ['　　さいだんは　ふたたび','　　いのりの　ばしょに　しよう。'],
              ...(rift.yamatoWarriorRejoined(q)?[
                ['　　タケヒコが　もどり','　　このさとも　こころづよい。'],
                ['　　ひとりで　まもののむれを','　　おいはらったこともある','　　たのもしい　せんしじゃ。']
              ]:rift.yamatoDewUsed(q)?[
                ['　　タケヒコの　すがたが　みえる。','　　じゃが　あの　いしぞうも','　　まだ　そこに　あるのじゃ。'],
                ['　　こころと　からだを','　　もどして　やれぬものか。']
              ]:[
                ['　　むらびとは　めざめたが','　　タケヒコの　すがたが','　　どこにも　みえぬのじゃ。'],
                ['　　どんな　まもののむれにも','　　ひとりで　たちむかった','　　つよい　せんしじゃった。'],
                ['　　まものが　また　くるのが','　　おそろしいのじゃ。'],
                ['　　けんきゅうじょの　ひとに','　　はなしを　きいてみてくれ。']
              ])
            ]:[]),
            ...(n===2?[
              ['　　とびらが　ひらいても','　　どのときへ　つながるかは','　　まだ　わからぬ。'],
              ...(rift.raStage(q)<3?[
                ['　　ファラオのくにでは　ときを','　　うつす　かがみを　さがして','　　いるという。']
              ]:[
                ['　　ファラオの　かがみは','　　すでに　ときを　こえたそうだ。'],
                rift.raStage(q)===5?['　　これで　ときの　つながりも','　　ととのったのじゃな。']:['　　ぞうと　かがみの　ひかりが','　　ただしい　みちを　ひらこう。']
              ])
            ]:[]),
            ...(n===7?[
              ['　　いしばんにも　ときと','　　ばしょを　よびだす　じゅもんを','　　ふうじておる。'],
              ['　　かけらを　あわせれば','　　むかしの　ちへ　みちが','　　ひらくという。'],
              ['　　これも　へいきとして','　　つかっては　ならぬぞ。']
            ]:[]),
            ['　　この　はなしを　ムーの','　　おうに　つたえてくれ。']]);return true;
          }
          const line=local.id==='samanao'?['＊「ムーに　うばわれた　ちを','　　わすれることなど　できぬ。」']:local.id==='elea'?['＊「われらは　あらそいを','　　のぞんでは　おらぬ。」']:['＊「あらそいの　ない　ひが','　　いつか　くると　いいのだが。」'];
          say('mu-witness-before',null,[before[n]||line,...(n===6?[
            ['　　きたの　かいだんの　したに','　　あかい　とびらが　ある。'],
            ['　　その　むこうに','　　ひとびとの　こころが','　　とじこめられたのじゃ。'],
            ['　　タケヒコという　せんしは','　　ひとりで　まもののむれを','　　おいはらう　ほどの　つわもの。'],
            ['　　あのよる　ばけものに','　　たちむかう　かれを　あかい','　　ひかりが　つつんだ。'],
            ['　　よが　あけると　タケヒコの','　　すがたをした　いしぞうが','　　そこに　たっておった……。'],
            ['　　あのせんしが　おらぬいま','　　まものが　おそってきたらと','　　ねむれぬ　ひびが　つづく。'],
            ['　　ムーの　ものたちとは','　　かつて　うみを　こえて','　　いききしておったのじゃ。'],
            ['　　だが　とびらの　わざが','　　しはいのために　つかわれると','　　なにもかも　かわってしまった。']
          ]:[])]);return true;
        }
      }
      if(s.room===rift.shrine&&[[4,6],[12,7],[20,6]].some(here)){
        const i=[[4,6],[12,7],[20,6]].findIndex(here),d=rift.defs.find(d=>d.n===mu.muLastDoor);
        if(i===2&&rift.raStage(q)===3&&(q.riftWins&rift.muBit(2))){
          say('ra-research-prince',null,[
            ['＊「ときの　むこうで','　　ローレシアの　おうじが','　　そなたを　まっておる。'],
            ['　　もういちど　あのとびらを','　　くぐってみるがよい。」']
          ]);return true;
        }
        if(i===2&&rift.raStage(q)===4){
          say('ra-research-return',null,[
            ['＊「かがみの　ひかりに','　　たからばこが　うつっておる。'],
            ['　　そなたが　かつて　てにした','　　かがみは　まだ　あるべき','　　ばしょに　とどいておらぬ。'],
            ['　　ときの　つながりが','　　とぎれた　ままでは','　　あたらしい　とびらも　ひらけぬ。'],
            ['　　サマンオサの　みなみの','　　どうくつへ　ゆくがよい。」']
          ]);return true;
        }
        say('mu-research-report',null,[
          i===0?['＊「たびのとびらを　しらべ','　　ときのとびらが　ひらいた。']:i===1?['＊「とびらを　とざす　すべも','　　しらべねば　なるまい。']:['＊「やみは　ときの　さけめから','　　しのびこんで　くるのだ。'],
          ...(i===1?[
            ['　　ときのとびらは　まことの','　　ときと　ときを　つなぐ。'],
            ['　　ひとも　ものも　そのまま','　　むこうへ　わたれるのじゃ。'],
            ['　　あかい　とびらの　なかには','　　すぎた　ひとの　きおくを','　　うつす　ものも　ある。'],
            ['　　きおくの　なかを　たどっても','　　すぎた　れきしは　かえられぬ。']
          ]:[]),
          ...(i===2?[
            ...(rift.raStage(q)<3?[
              ['　　とびらを　ひらく　ぞうと','　　ただしい　ときを　うつす','　　かがみが　ひつようなのじゃ。']
            ]:rift.raStage(q)===3?[
              ['　　ファラオの　かがみが','　　とおい　ときへ　わたった。'],
              ['　　かがみを　もとめた　ひとの','　　いのりが　きこえるようじゃ。']
            ]:rift.raStage(q)===5?[
              ['　　かがみが　あるべき　ときに','　　とどいた。　ときの　つながりが','　　ふたたび　ととのったぞ。']
            ]:[])
          ]:[]),
          ...(i===0?[
            ['　　たびのとびらの　じゅつを','　　ふくろの　なかだけに','　　こめてみたのじゃ。'],
            ['　　ちいさな　くちの　むこうに','　　おりたたんだ　くうかんが','　　ひろがっておる。'],
            ['　　まほうを　つかえぬ　ひとも','　　ふくろを　つかえるように','　　つくったのじゃ。'],
            ['　　なかのものを　とりだすには','　　すこし　ときが　かかる。'],
            ['　　たたかいの　さなかに','　　ふくろを　さがすなど','　　あぶなくて　できぬぞ。']
          ]:[]),
          seriesCount?['　　'+fullWidth(seriesCount)+'つの　とびらに','　　ひかりが　ともっておる。']:['　　まだ　とびらに','　　ひかりは　ないようじゃ。'],
          ...(d?[['　　あたらしい　とびらには','　　ふしぎな　ひかりが　ある。']]:[])
        ]);return true;
      }
      if(s.room===rift.castleFloor){
        const i=rift.timeChests.findIndex(d=>here(d.guard));if(i>=0)return timeChest(i,true);
      }
      if([rift.city,rift.castleFloor,rift.capital].includes(s.room)){
        const stories=[
          [[6,8],'rift-mu-commander',[['＊「われらの　ぐんは　むてきだ。','　　つぎは　どのくにを','　　てに　いれようか。']]],
          [[11,5],'rift-mu-minister',[['＊「オリハルコンは　かみから','　　さずかった　きんぞく。'],['　　あらそいのために　つかうことを','　　かみは　のぞんで　おられぬ。','　　このくには　どうなるのか……。']]],
          [[6,17],'rift-mu-smith',[['＊「まいにち　ぶきばかりを','　　つくれと　いわれる。'],['　　ほんとうは　くらしに　やくだつ','　　どうぐを　つくりたいのだ。']]],
          [[14,14],'rift-mu-citizen',[['＊「たたかいに　あけくれて','　　ひとびとの　こころは　すさんだ。'],['　　ルビスさまが　いつか','　　あたらしい　やすらぎのちへ','　　みちびいてくださる　という。']]]
        ];
        const extra=s.room===rift.city?[
          [[19,30],'rift-mu-recruit',[['＊「ていこくの　へいしに　なれば','　　かねも　ほうびも　もらえるぞ。']]],
          [[8,32],'rift-mu-town-smith',[['＊「まちも　しろも　ぶきのことで','　　おおいそがしだ。','　　はたけは　あれはてておる。']]],
          [[27,26],'rift-mu-town-child',[['＊「おとうさんは　せんそうへ。','　　いつ　かえってくるのかな。']]],
          [[23,40],'rift-mu-town-refugee',[['＊「ふるさとは　もう　ない。','　　どこか　あんしんして','　　くらせる　ちが　あれば……。']]],
          [[7,31],'rift-mu-town-merchant',[['＊「ぶきを　あきなえば','　　かねは　もうかる。','　　でも　こころが　いたむよ。']]]
        ]:s.room===rift.castleFloor?[
          [[12,28],'rift-mu-gate',[['＊「ここは　ムーのしろ。','　　ていこくの　ちからをみよ！']]],
          [[8,7],'rift-mu-drill',[['＊「れんしゅう　れんしゅう！','　　つぎの　せんそうは　ちかい！']]],
          [[21,22],'rift-mu-laborer',[['＊「かみにささげる　はずの','　　きんぞくが　ぶきばかりに','　　つかわれるとはなあ。'],
            ['　　むかし　とびらを　しらべていた','　　ひとりの　けんきゅうしゃが'],
            ['　　ときの　むこうに　べつの','　　せかいを　みたという。'],
            ['　　やがて　かれは','　　なにものかに　いのちを','　　ねらわれるようになった。'],
            ['　　あるよる　ひとりでに','　　ときのとびらが　ひらいた。'],
            ['　　かれは　そのひかりに','　　のみこまれるように','　　すがたを　けした……。」']]]
        ]:stories;
        const person=extra.find(([p])=>here(p));if(person){residents?.face(person[1],s.dir);say(person[1],null,person[2]);return true;}
      }
      if(s.room===rift.shrine&&here(rift.keeper)){
        if(!ownsTimeKeyAnywhere()&&!q.finisWish){timeKeyGift(()=>{if(hasFieldItem(rift.timeKey))riftTalk(x,y);});return true;}
        const service=()=>say('rift-rest',yes=>{
          if(!yes)return;
          applyFieldParty(fieldParty().map(a=>({...a,hp:a.maxHp,mp:a.maxMp,condition:null})));
          say('rift-record',save=>{if(save){if(!guild)setGuild();const ok=writeSave(guild.snapshot(),'riftShrine');say('rift-save-result',ok?savedContinue:null,[[ok?'たびの　きろくを　つけた。':'きろくが　できなかった。']]);}},[{lines:['＊「きろくも　していくか？」'],choice:true}]);
        },[{lines:['＊「ここで　やすんでゆくか？」'],choice:true}]);
        if(q.riftWall){
          const prizes=!debugSession&&!comparisonOnly&&!s.checkpoint?claimRiftGear():[];
          const finalHints=rift.all(q)&&!q.finisWish?[
            ['＊「もはや　のこるは','　　ときの　おわりだけじゃ。'],
            ['　　ときのうでわを　つけたものは','　　ときが　とまることは　ない。'],
            ['　　まもりの　たてや　よろいは','　　いのちを　つなぐ　ものに。'],
            ['　　やみを　はらう　いなずまと','　　よにんの　ちからを　しんじよ。」']
          ]:[];
          if(prizes.length)say('rift-gear-reward',service,[...prizes,...finalHints]);
          else say('mu-shrine-status',service,finalHints.length?finalHints:[[seriesCount?'＊「'+fullWidth(seriesCount)+'つの　とびらが　ひらいた。':'＊「まだ　とびらは　ひらかぬ。','　　かくちの　やみを　はらうのじゃ。']]);
          return true;
        }
        if(hasFieldItem(rift.ball)){say('rift-ball-hint',service,[['＊「その　まほうのたまを','　　かべのまえで　つかうのじゃ。」']]);return true;}
        say('rift-ball-gift',()=>{const receipt=grantEventAward(rift.ball);if(!receipt)say('rift-ball-full',null,[['もちものが　いっぱいじゃ。']]);else say('rift-ball-received',service,[receipt]);},[
          ['＊「わしは　この　ほこらを','　　まもっておる。'],
          ['　　われらは　とおくのちへ','　　ゆくために　たびのとびらを','　　しらべておった。'],
          ['　　しかし　とおい　ときへも','　　みちが　ひらいて　しまった。'],
          ['　　かべのむこうには　１０の','　　とびらが　あらわれるはず。'],
          ['　　かくちの　やみを　はらえば','　　ひとつずつ　ひらくのじゃ。'],
          ['　　その　とびらのむこうには','　　せかいを　すくうものたちが','　　おるのじゃ。'],
          ['　　だが　ときのさけめから','　　やみのかげが　しのびより','　　かれらの　いのりを　さまたげる。'],
          ['　　かげを　はらい','　　きぼうを　つたえるのじゃ。'],
          ['　　これを　つかうがよい。」']
        ]);return true;
      }
      const d=rift.get(s.room);
      if(d&&here(d.bossAt)){
        if(!rift.gateOpen(q,d)){say('time-gate-sealed',null,[['ときの　とびらを　ひらかねば','このやみには　たどりつけない。']]);return true;}
        if(d.n===2&&rift.won(q,d)){
          const stage=rift.raStage(q);
          if(stage<3){say('ra-prince-pharaoh',null,[['ローレシアのおうじ「かがみの','　　はじまりを　たずねてごらん。」']]);return true;}
          if(stage===3){
            say('ra-prince-gift',()=>{
              if(rift.raStage(q)!==3)return;
              const receipt=grantEventAward(rift.raMirror);
              if(!receipt){say('ra-prince-full',null,[['もちものが　いっぱいだ。','あきを　つくって　また　こよう。']]);return;}
              rift.raAdvance(q,3);q.muMirrorTagged=true;say('ra-prince-received',null,[receipt,
                ['おうじ「むかし　みずべで','　　このかがみを　みつけたんだ。'],
                ['　　たいようの　ひかりを　うけ','　　まるで　ぼくらを　まっていた。'],
                ['　　このかがみの　おかげで','　　ぼくたちは　なかまを','　　とりもどすことが　できた。'],
                ['　　ときおり　このかがみに','　　きみに　よくにた　ひとが','　　うつっていたんだ。'],
                ['　　もう　ぼくたちには','　　このかがみは　いらない。'],
                ['　　こんどは　きみの　ときへ','　　このかがみを　とどけてくれ。」'],
                ['ゆうしゃは　かつて　かがみを','てにいれた　どうくつを','おもいだした……。'],
                ['サマンオサの　みなみの','あの　どうくつへ……。']]);
            },[['ローレシアのおうじ「ありがとう。','　　ぼくたちは　もうだいじょうぶ。'],['　　ラーのかがみを','　　きみに　たくそう。」']]);return true;
          }
          say('ra-prince-repeat',null,[stage===4?['おうじ「かがみを　きみの　ときへ','　　とどけてくれ。」']:['おうじ「きぼうは　ときを','　　こえて　つながるんだね。」']]);return true;
        }
        if(!rift.realmAccessible(q,d)){say('ra-realm-sealed',null,[['かがみを　あるべき　ときに','とどけなければ……。']]);return true;}
        if(rift.won(q,d)){say('rift-boss-peace',null,[['このときの　やみは　きえた。','あとは　ときの　ながれを','もとに　もどすだけだ。']]);return true;}
        playHopeVision(d,'before',()=>say('rift-boss-challenge',yes=>{if(yes)beginScreenCut('battle',()=>startStoryBattle(d.fight));},[
          [d.boss.name+'の　かげが','きぼうの　ひかりを　さえぎる。'],
          {lines:['かげを　たおしますか？'],choice:true}
        ]));return true;
      }
      if(s.room===rift.last&&here(rift.finalActor)){
        if(q.finisWish){say('finis-peace',null,[['ときは　しずかに　ながれている。','フィニスの　すがたは　もう　ない。']]);return true;}
        if(q.finisBest){finishFinis();return true;}
        if(!rift.all(q))return true;
        say('finis-challenge',yes=>{
          if(yes){
            say('finis-answer-yes',()=>beginScreenCut('battle',()=>startStoryBattle(rift.finalFight)),[
              ['フィニス「よかろう。','　　ならば　このわたしに','　　しめしてみよ。'],
              ['　　せかいが　あすを　むかえるに','　　たる　ものであることを！」']
            ]);
          }else{
            say('finis-answer-no',null,[
              ['フィニス「ならば　せかいの','　　はんぶんを　おまえたちに','　　やろう。'],
              ['　　……もっとも　まもなく','　　きえる　せかいだがな。」']
            ]);
          }
        },[
          ['フィニス「おまえたちが','　　たたかってきた　ものは','　　このせかいに　つらなる'],
          ['　　いくつもの　ときの　ぞうお。','　　やみは　なんどでも','　　よみがえる。'],
          ['　　おまえたちは　きぼうを','　　ときの　かなたへ　つないだ。'],
          ['　　だが　ひらかれた　とびらは','　　せかいと　せかいの　さかいを','　　こわしつつ　ある。'],
          ['　　われは　かみの　つかい。','　　このままでは　すべての　ときが','　　やがて　ひとつに　くずれよう。'],
          ['　　ゆえに　われは　ここで','　　せかいを　おわらせる。'],
          {lines:['　　おまえたちに　この　りんねを','　　たちきる　ことが　できるか？」'],choice:true}
        ]);return true;
      }
      return false;
    }
    function finishFinis(){
      if(!rift?.ready(s.quest)||!s.quest.finisBest||s.quest.finisWish)return;
      say('finis-wish',yes=>{
        if(!yes)return;
        s.quest.finisWish=true;s.quest.nizelphaEpilogue=true;
        say('finis-end',()=>beginScreenCut('travelDoor',()=>{
          s.layer='lower';s.aboard=false;s.escapeAnchor=null;setScene('r107',[10,5],'up');
          if(!guild)setGuild();const ok=writeSave(guild.snapshot(),'ladatorm');
          if(ok)s.goal='ぼうけんのしょに　きろくした';else s.goal='おうさまに　きろくしてもらおう';
        }),[
          ['フィニス「にくしみを　うむのも','　　きぼうを　つなぐのも','　　ひとなのだな。'],
          ...(fieldParty().some(a=>a.id==='allstar-secret-12'&&a.hp>0)?[['けんきゅうしゃ「たたかいで','　　うしなったものは　もどらぬ。'],['　　だが　あしたを　いきるものに','　　きぼうを　わたすことは　できる。']]:[]),
          ['　　ならば　わたしは　もう','　　おまえたちの　あすを','　　うばいは　しまい。'],
          ['　　みらいは　おまえたちに','　　たくしたぞ。」'],
          ['７つの　ひかりが　かがやいた。','まじりあった　せかいと　ときは','それぞれの　ながれへ　もどった。'],
          ['にくしみのこころは','ときの　はざまに　ふうじられた。'],
          ['にくしみは　いつか　うまれよう。','だが　きぼうのこころも','ひとから　ひとへ　つながってゆく。'],
          ['　　　　　　　　　おわり']
        ]);
      },[
        ['フィニス「……よかろう。','　　このせかいの　ゆくすえを','　　おまえたちに　たくそう。'],
        ['　　ねがいを　ひとつ　かなえよう。','　　いま　なにを　のぞむ？」'],
        {lines:['せかいと　ときを　もとにもどす。','　　それが　おまえの　ねがいか？'],choice:true}
      ]);
    }
    function nizelphaTree(resume){
      beginScreenCut('travelDoor',()=>{s.layer='lower';s.aboard=false;s.escapeAnchor=null;s.fieldArrival=null;setScene('ancientTree',[7,6],'up');},()=>say('nizelpha-tree',()=>nizelphaFutureRosh(resume),[
        ['いのちのたいじゅ「ゆうしゃよ。','　　このちの　いのちを','　　すくってくれて　ありがとう。'],
        ['　　にくしみのこころは','　　ときの　かなたへ　のがれました。'],
        ['　　にくしみは　だれの　こころにも','　　うまれうる　もの。'],
        ['　　けれど　きぼうのこころも','　　また　ときを　こえて','　　うけつがれて　ゆくのです。'],
        ['　　ラダトームの　だいちには','　　ゾーマの　つめあとが','　　ふかく　のこっています。'],
        ['　　そのきずが　ときをこえて','　　やみを　ひきよせるのです。'],
        ['　　そなたの　ちをひくものに','　　ラダトームを　まもるよう','　　つたえてください。'],
        ['　　そのちを　まもることが','　　アレフガルドの　ひとびとの','　　あすを　まもることなのです。'],
        ['　　ときの　かなたに　いきる','　　ゆうしゃたちの　すがたを','　　いま　おみせしましょう。」']
      ]));
    }
    function nizelphaFutureRosh(resume){
      beginScreenCut('map-in',()=>{abyssEpilogueScene='rosh';setScene('ancientFutureRosh',[8,8],'up');},()=>say('nizelpha-future-rosh',()=>nizelphaFutureIshi(resume),[
        ['はるか　のちの　よ……。','べつの　せかいにも　やみが　さした。'],
        ['いのちのたいじゅは','あらたな　ゆうしゃを　えらんだ。'],
        ['ゆうしゃの　つるぎが','しずかに　ひかった。']
      ]));
    }
    function nizelphaFutureIshi(resume){
      beginScreenCut('map-in',()=>{abyssEpilogueScene='ishi';setScene('ancientFutureIshi',[8,7],'up');},()=>say('nizelpha-future-ishi',()=>nizelphaReturn(resume),[
        ['さらに　ながい　ときが　ながれた。','かわべで　ひとりの　ろうじんが','あかごを　みつけた。'],
        ['あかごは　むらで　そだち','いつしか　たびにでる　ひがきた。'],
        ['いのちは　また　つぎの　よへ','うけつがれてゆく……。']
      ]));
    }
    function nizelphaReturn(resume){
      const hasRift=!!rift?.ready(s.quest);
      beginScreenCut('map-in',()=>{
        abyssEpilogueScene=null;s.layer=hasRift?resume.layer:'lower';s.aboard=false;s.escapeAnchor=null;s.fieldArrival=null;
        setScene(hasRift?resume.room:'r107',hasRift?resume.pos:[10,5],hasRift?resume.dir:'up');
        if(hasRift){s.escapeAnchor=resume.anchor;s.fieldArrival=resume.fieldArrival;}
        s.quest.nizelphaEpilogue=true;
      },()=>say('nizelpha-return',hasRift?riftInvitation:null,hasRift?[
        ['いのちのたいじゅ「にくしみが','　　ときの　さけめに　あつまり','　　ときが　みだれています。'],
        ['　　ほかの　せかいにも','　　やみが　しのびよるでしょう。'],
        ['　　かつて　ムーと　よばれた','　　ていこくの　ほこらへ','　　おもむいてください。」']
      ]:[['ゆうしゃは　ラダトームへ','もどってきた。'],['ロトの　ちかいは　はるかな','ときの　かなたへ　うけつがれる。']]));
    }
    function abyssSecretLight(){
      if(!s.rotoTitle||s.checkpoint||!s.quest.abyssZomaBest||s.quest.abyssSplitHero)return;
      say('abyss-secret-light',abyssReturnHome,[
        {lines:['ひかりのたまと　せいけんが','しずかに　かがやきだした。'],cue:'fc-spell-cast'},
        ['ルビス「せかいだけでなく','　　あなたの　からだまでも','　　ふたつに　わけられました。'],
        ['　　こころも　からだも','　　それぞれの　せかいで','　　ひとつの　いのちとなるのです。'],
        ['　　ゆめと　うつつに　わかれようと','　　どちらかが　にせものに','　　なるのでは　ありません。'],
        ['　　かたほうは　たたかいの','　　きおくを　うしないながらも','　　ふるさとへ　かえるでしょう。'],
        ['　　もうひとりの　あなたは','　　たたかいの　きおくと　ともに','　　この　せかいに　のこるのです。'],
        ['　　その　こころは　いつか','　　ときをこえ　ほかの　いのちに','　　きぼうを　つたえるでしょう。']
      ]);
    }
    function abyssReturnHome(){
      if(!s.rotoTitle||s.checkpoint||!s.quest.abyssZomaBest||s.quest.abyssSplitHero)return;
      const saved={room:s.room,pos:[s.x,s.y],dir:s.dir,layer:s.layer,anchor:s.escapeAnchor,fieldArrival:s.fieldArrival,night:s.quest.overworldNight,clock:s.quest.fieldClock};
      const cut=(scene,room,pos,dir,callback)=>{
        beginScreenCut('map-in',()=>{
          abyssEpilogueScene=scene;s.layer='upper';s.aboard=false;s.escapeAnchor=null;s.fieldArrival=null;
          s.quest.overworldNight=false;s.quest.fieldClock=0;s.flags.departed=true;s.flags.wake=true;
          setScene(room,pos,dir);
          if(scene==='home')residents?.face('motherHome','up');
        },callback);
      };
      const finish=()=>beginScreenCut('map-in',()=>{
        abyssEpilogueScene=null;s.layer=saved.layer;s.quest.overworldNight=saved.night;s.quest.fieldClock=saved.clock;
        s.quest.abyssHomecoming=true;s.quest.abyssSplitHero=true;
        Object.assign(s.quest,globalThis.DQ3Endgame?.restore(s.quest)||{});
        setScene(saved.room,saved.pos,saved.dir);s.escapeAnchor=saved.anchor;s.fieldArrival=saved.fieldArrival;
      },()=>say('abyss-secret-legend',null,[
        ['アリアハンの　ゆうしゃは','かぞくと　しずかに　くらした。'],
        ['そして　もうひとりの　ゆうしゃは','ロトとして　たびを　つづけた。'],
        ['ふたりの　ゆうしゃの　ひみつは','とおい　とおい　のちの　よには','つたわることは　なかった……。'],['ルビス「ラダトームの　おうが','　　あなたを　まっています。」'],['　　まおうのつめあとからも','　　ふしぎな　いのちの　こえが','　　きこえてきます。']
      ]));
      const audience=()=>cut('king','king',[9,5],'up',()=>say('abyss-secret-royal',finish,[
        ['＊「アリアハンの　えいゆうよ。','　　よくぞ　もどってきた。'],
        ['　　そなたは　もう　つるぎを','　　とらずとも　よいのじゃ。'],
        ['　　そなたと　かぞくの　くらしは','　　この　アリアハンの　おうが','　　こころを　こめて　まもろう！'],
        ['＊「……ありがとうございます。','　　もう　どこへも　いかず','　　ここで　くらしたいです。」']
      ]));
      const reunion=()=>say('abyss-secret-reunion',audience,[
        ['＊「……ああ……。','　　ほんとうに　あなたなのね。'],
        ['＊「おかあさん……。','　　なんだか　ながい　ゆめを','　　みていた　きがします。」'],
        ['＊「おかえりなさい。','　　もう　こわいことは','　　なんにも　ないのよ。」'],
        ['＊「ただいま……。','　　これからは　みんなと','　　しずかに　くらします。」']
      ]);
      sound('rura-flight');cut('home','upstairs',[4,4],'down',reunion);
    }
    function stairScene(id,at,dir,frames,cue=frames!==744,warpAnchor=null){
      if(cue)sound('stairs');
      bitmap(phasedBackground(source(id),id));
      if(id==='town'&&at[0]===6&&at[1]===10)bitmap(phasedBackground(luidaImage,id));
      if(opt.fastTransitions){setScene(id,at,dir,true);if(warpAnchor)s.escapeAnchor=warpAnchor;return;}
      for(const [k,b] of held)if(D[b])stairSources.add(k);
      opt.onStairLanding?.();
      stairsCut={id,at,dir,age:0,frames,warpAnchor};
      s.mode='stair';inputs.length=0;emit();
    }
    function waterAt(id,x,y){
      [x,y]=wrapPosition(id,x,y);
      if(x<0||y<0)return false;
      if(id==='surface'&&x<256&&y<256)return fieldTile(id,x,y)===0;
      if(id==='lower'&&x<lowerWorld?.w&&y<lowerWorld?.h)return fieldTile(id,x,y)===0;
      if(id==='r145')return (nativeTile(x,y,id)&31)===28;
      return id==='r10'&&x<41&&y<40&&(campaign.tile('r10',x,y,s.quest)&31)===28;
    }
    const liveBoat=()=>s.layer==='lower'?s.quest.lowerBoat:s.quest.boat;
    function gainedBoarding(){
      if(trialActive(s.quest))cancelEarthTrial();
      const r=globalThis.DQ3MerchantQuest?.action(s.quest,{kind:'shipBoard'});
      if(r)s.quest={...s.quest,...r.flags};
    }
    // Presentation only: use the real FC sprites and trail. Boat coordinates
    // are committed by boatMove; the transient routes are never saved.
    const boatCell=(x,y,dir)=>({x,y,dir});
    const sameBoatCell=(a,b)=>a.x===b.x&&a.y===b.y;
    const boatFace=(a,b)=>{const [dx,dy]=wrapDelta(s.room,b.x-a.x,b.y-a.y);return dx>0?'right':dx<0?'left':dy>0?'down':dy<0?'up':b.dir||a.dir||s.dir;};
    const boatStepFrames=8;
    function compactBoatPath(path){return path.filter((v,i)=>!i||!sameBoatCell(v,path[i-1]));}
    function beginBoatTransit(kind,paths,after){
      if(opt.fastTransitions||reducedMotion||!paths.length){after?.();return false;}
      const routes=paths.map((p,i)=>({...p,path:compactBoatPath(p.path),start:kind==='out'?i*6:0})).filter(p=>p.path.length>1);
      if(!routes.length){after?.();return false;}
      boatTransit={kind,age:0,routes,after,frames:Math.max(...routes.map(p=>p.start+(p.path.length-1)*boatStepFrames))};
      inputs.length=0;
      return true;
    }
    function absorbBoatParty(){
      const roster=displayParty(),tail=fieldPartyVisual?.view?.(s,0,roster)||[],lead=boatCell(s.x,s.y,s.dir);
      const paths=tail.map((a,i)=>({id:a.id,sprite:a.sprite,path:[a,...tail.slice(0,i).reverse(),lead]}));
      const finish=()=>fieldPartyVisual?.reset?.(s,displayParty());
      beginBoatTransit('in',paths,finish);
    }
    function isBoatLanding(x,y){
      if(!s.aboard||!['surface','lower','r10','r145'].includes(s.room)||waterAt(s.room,x,y))return false;
      if(s.room==='r10'&&y===40)return false;
      return !(s.layer==='lower'&&chapterTransition({...s,x,y})?.boat);
    }
    function releaseBoatParty(prev){
      const roster=displayParty(),ship=boatCell(prev[0],prev[1],s.dir),lead=boatCell(s.x,s.y,s.dir);
      fieldPartyVisual?.reset?.(s,roster);
      // Everyone steps off onto the hero's current land tile. The following
      // walking step extends the normal historical trail one cell at a time.
      const paths=roster.slice(1).map(a=>({id:a.id,sprite:globalThis.DQ3PartyField?.spriteFor(a),path:[ship,lead]}));
      // Lower/upper port dispatch, hazard and encounter checks run exactly once
      // after everyone leaves the ship. Fast/reduced-motion uses normal flow.
      if(opt.fastTransitions||reducedMotion||!paths.length)return false;
      return beginBoatTransit('out',paths,()=>{fieldPartyVisual?.reset?.(s,displayParty());changeForStep(prev,true);});
    }
    function boatTransitActors(){
      if(!boatTransit)return [];
      const q=boatTransit;
      return q.routes.flatMap(r=>{
        const t=q.age-r.start,segments=r.path.length-1;
        if(t<0||q.kind==='in'&&t>=segments*boatStepFrames)return [];
        const u=Math.min(segments*boatStepFrames,t),i=Math.min(segments-1,Math.floor(u/boatStepFrames)),a=r.path[i],b=r.path[i+1],z=(u-i*boatStepFrames)/boatStepFrames;
        if(q.kind==='out'&&u===segments*boatStepFrames&&sameBoatCell(b,s))return [];
        const [dx,dy]=wrapDelta(s.room,b.x-a.x,b.y-a.y);
        return [{id:r.id,sprite:r.sprite,x:a.x+dx*z,y:a.y+dy*z,dir:boatFace(a,b),phase:Math.floor(u/4)&1}];
      });
    }
    function boatMove(prev){
      if(s.layer==='lower'){
        if(!['r145','lower'].includes(s.room))return false;
        const {room,x,y,dir}=s,b=s.quest.lowerBoat;
        if(s.aboard&&chapterTransition(s)?.boat)return false;
        if(!s.aboard&&b?.room===room&&b.x===x&&b.y===y){s.aboard=true;gainedBoarding();s.goal='ふねに　のった';absorbBoatParty();return true;}
        if(!s.aboard)return false;
        if(waterAt(room,x,y)){
          s.quest.lowerBoat={room,x,y,dir};
          // The lower layer reaches the common step dispatch after its
          // port/warp checks; do not roll again here.
          return false;
        }
        s.aboard=false;s.quest.lowerBoat={room,x:prev[0],y:prev[1],dir};s.goal='ふねを　おりた';
        return releaseBoatParty(prev);
      }
      if(!s.quest.shipGranted||!['r10','surface'].includes(s.room))return false;
      const {room,x,y,dir}=s,b=s.quest.boat;
      if(s.aboard&&room==='r10'&&shipQuest?.harborExit(x,y,dir,(a,b)=>waterAt(room,a,b))){
        const exit=shipQuest.sailFromPort(s.quest);
        if(exit){
          Object.assign(s.quest,exit);
          s.goal='ふねで　そとうみへ';setScene('surface',[exit.boat.x,exit.boat.y],'down');return true;
        }
      }
      if(!s.aboard&&b?.room===room&&b.x===x&&b.y===y){
        s.aboard=true;gainedBoarding();s.quest.boat={room,x,y,dir};s.goal='ふねに　のった';absorbBoatParty();return true;
      }
      if(!s.aboard)return false;
      if(waterAt(room,x,y)){
        if(room==='surface'){
          const scene=ghost?.next(s,(x,y)=>waterAt('surface',x,y));
          if(scene?.boarded){
            s.quest.ghostReturn={at:scene.where,dir};
            s.quest.boat={room:'surface',x:prev[0],y:prev[1],dir};
            s.aboard=false;setScene('r156',[0,22],'right');s.goal='ゆうれいせん';return true;
          }
          if(scene?.ghost)s.quest.ghost=scene.ghost;
          s.quest.boat={room,x,y,dir};
          if(doQuest('step',{from:prev}))return true;
          startNormalEncounter(prev);
        }else s.quest.boat={room,x,y,dir};
        return true;
      }
      s.aboard=false;s.quest.boat={room,x:prev[0],y:prev[1],dir:b?.dir??dir};s.goal='ふねを　おりた';
      return releaseBoatParty(prev);
    }
    function hazardAt(x,y){
      if(worldLayer(s.room))return fieldTile(s.room,x,y)===7?2:0;
      const raw=nativeTile(x,y),p=raw===null?null:nativeData()?.properties?.[raw&31];
      return p===5?2:p===6?15:0;
    }
    function orgoWalkStep(){
      if(s.aboard||airborne()||primordialNoMagic())return false;
      const party=fieldParty(),medal=globalThis.DQ3MedalCombat;
      const eligible=a=>a.hp>0&&medal?.has(a,'オルゴーのよろい');
      if(!party.some(eligible)){delete s.quest.orgoWalkCounter;return false;}
      const prior=Number.isInteger(s.quest.orgoWalkCounter)&&s.quest.orgoWalkCounter>=0&&s.quest.orgoWalkCounter<8?s.quest.orgoWalkCounter:0;
      s.quest.orgoWalkCounter=(prior+1)%8;
      if(s.quest.orgoWalkCounter)return false;
      let changed=false;for(const a of party)if(eligible(a)&&a.hp<a.maxHp){a.hp++;changed=true;}
      return changed?applyFieldParty(party):false;
    }
    function lakeSpringStep(){
      // The crossing in B2 has five recovery tiles on display plane $E0.
      // Rev0A restores MP even for fallen members, but does not revive
      // them or clear poison or any other condition.
      if(s.room!=='r163'||s.aboard||airborne()||nativeTile(s.x,s.y)!==0xf6)return false;
      const party=fieldParty();
      const healed=party.map(n=>({...n,hp:n.hp>0?n.maxHp:n.hp,mp:n.maxMp}));
      if(!healed.some((n,i)=>n.hp!==party[i].hp||n.mp!==party[i].mp))return false;
      if(!applyFieldParty(healed))return false;
      fieldNotice(['ふしぎな　ちからで','ＨＰとＭＰが　かいふくした！'],null,'fc-spell-cast',0);
      return true;
    }
    function fieldHazard(){
      const shown=displayParty(),followers=fieldPartyVisual?.view?.(s,0,shown)||[];
      const rows=fieldParty(),locations=new Map(followers.map(a=>[a.id,a]));
      const costs=rows.map(r=>{
        const a=locations.get(r.id)||s;return r.hp>0?hazardAt(a.x,a.y):0;
      });
      const crossing=costs.some(n=>n>0);
      if(s.tramana){
        if(crossing){s.tramana.started=true;return false;}
        if(s.tramana.started)s.tramana=null;
      }
      if(!crossing)return false;
      rows.forEach((r,i)=>{if(!costs[i])return;r.hp=Math.max(0,r.hp-costs[i]);if(!r.hp)r.condition=r.status='dead';});
      applyFieldParty(rows);
      const barrier=costs.includes(15);
      floorFlash={until:frame+2,nextStep:frame+5,sfx:barrier?'field-barrier':'field-swamp',rgb:barrier?[231,213,196]:[188,25,0]};
      if(!rows.some(r=>r.hp>0)){floorWipeAt=frame+2;clearInputs();return true;}
      return false;
    }
    function najimiFallAt(x,y){
      const m=['r214','r215','r216'].includes(s.room)&&nativeData();
      const t=m?nativeTile(x,y):null;
      return !s.aboard&&!airborne()&&Number.isInteger(t)&&(m.properties[t&31]&15)===7;
    }
    function enterAncientRift(){
      if(!s.rotoTitle||s.checkpoint||!ancient?.canEnter(s.quest))return false;
      if(!expandedGrowth()){
        say('ancient-rift-growth-required',()=>setScene(ancient.gate.room,ancient.gateLanding,'down'),[
          ['ルビス「いにしえの　ちへ','　　おもむくまえに','　　せかいじゅへ　ゆくのです。'],
          ['　　たいじゅの　ちからを','　　うけとりなさい。']
        ]);
        return true;
      }
      if(!s.quest.thirdWorldUnlocked&&!rift?.muBraceletEquipped(fieldParty())){
        say('ancient-rift-bracelet-required',()=>setScene(ancient.gate.room,ancient.gateLanding,'down'),[
          ['ルビス「ときを　こえるには','　　そのちからを　うけとめる','　　まもりが　ひつようです。'],
          ['　　かつて　ときを　とざす','　　すべを　まもるため','　　うみを　わたったものたちが'],
          ['　　いまも　スーに　いるはず。','　　その　ちをひくものに','　　あって　ください。」']
        ]);return true;
      }
      const first=!s.quest.thirdWorldUnlocked;
      const cross=()=>{
        if(first)s.quest.thirdWorldUnlocked=true;
        s.layer='lower';s.aboard=false;s.escapeAnchor=null;
        beginScreenCut('travelDoor',()=>setScene(ancient.village,ancient.spawn,'up',true),first?()=>say('ancient-arrival',null,[
          ['ときを　こえた　さきには','みたこともない　だいちが','ひろがっていた。'],
          ['ここでは　じゅもんの','ちからが　はたらかない。'],
          ['ただ　ときのうでわだけが','かすかに　ひかっていた。'],
          ['まずは　むらの　ひとに','はなしを　きいてみよう。']
        ]):null);
      };
      if(first)say('ancient-rift',cross,[
        {lines:['つめあとから　ひかりが','あふれだした！'],cue:'fc-spell-cast'},
        ['ルビス「ここが　ときの　さけめ。','　　わたしより　はるかに　ふるい','　　いのちのこえが　きこえます。'],
        ['　　かたわれを　もつ　あなたと','　　うでわの　ちからなら','　　ときを　こえられるでしょう。'],
        ['　　ですが　あちらでは','　　じゅもんは　きかぬはず。','　　うでわが　かえりみちです。']
      ]);else cross();
      return true;
    }
    function changeForStep(prev,resumeBoat=false){
      const {room:id,x,y,dir}=s;
      if(!resumeBoat){
      if(ancient?.isFissure(id,x,y)){
        if(enterAncientRift())return;
        if(!fxEnabled)sound('giaga-drop');
        beginScreenCut('giagaDrop',()=>setScene(id,ancient.gateLanding,'down'),()=>say('claw-blown-back',null,[['ふしぎな　ちからに','ふきあげられた！']]));return;
      }
      if(najimiFallAt(x,y)){
        const landing={up:[165,216],left:[164,218],right:[166,218],down:[165,219]}[dir];
        if(!fxEnabled)sound('giaga-drop');
        beginScreenCut('najimi-fall',()=>setScene('surface',landing,dir));return;
      }
      if(assaramStep())return;
      if(id==='surface'||id===ancient?.field){
        // Rev0A $06DF is a field-step counter; CMP #$CC wraps to dawn.
        const next=(s.quest.fieldClock??(s.quest.overworldNight?151:0))+1;
        surfaceDawnPending=next>=204;
        s.quest.fieldClock=surfaceDawnPending?0:next;
        s.quest.overworldNight=s.quest.fieldClock>=120;
      }
      if(id==='r156'&&x===0&&y===22&&dir==='left'){
        const berth=s.quest.ghostReturn;if(berth){
          // The party boarded from its own ship. Restore that berth, not
          // the ghost's tile, and never leave a walking party on the sea.
          const own=s.quest.boat,at=own?.room==='surface'&&waterAt('surface',own.x,own.y)?[own.x,own.y]:berth.at;
          if(waterAt('surface',...at)){
            s.aboard=true;s.quest.boat={room:'surface',x:at[0],y:at[1],dir:berth.dir};
            s.quest.ghostReturn=null;setScene('surface',at,berth.dir);s.goal='ゆうれいせんを　おりた';emit();return;
          }
        }
      }
      if(boatMove(prev))return;
      orgoWalkStep();
      }
      if(fieldHazard())return;
      if(samanaoArrest(false))return;
      if(lakeSpringStep())return;
      if(id===ancient?.village&&Math.abs(x-20)+Math.abs(y-17)<=2&&firstSpellScene())return;
      if(id==='r8'&&globalThis.DQ3Endgame?.statueAdvance)s.quest.f60c4=globalThis.DQ3Endgame.statueAdvance(s.quest,s);
      if(id==='r56'&&x===5&&y===2&&s.quest.f60c5===128&&!s.quest.lateEscaped&&doQuest('escapeCave'))return;
      const chapter=chapterTransition(s);
      if(rift?.raBlocked(s)&&!chapter){say('ra-door-sealed',null,rift.raStage(s.quest)<3?[['とびらは　ひかりを　もとめている。'],['ファラオの　くにに','かがみを　とどけよう。']]:[['とびらの　ひかりが　ゆらいでいる。'],['かがみを　あるべき　ときへ','とどけねば　みちは　ひらかぬ。']]);return;}
      if(rift?.blockedGate(s)&&!chapter){say('rift-sealed',null,rift.raStage(s.quest)<5&&(s.quest.riftWins&rift.muBit(2))?[['ラーのかがみを','あるべき　ときに　とどけよう。']]:[['とびらは　まだ　ひらかない。','１０のせかいの　ひかりが　ひつようだ。']]);return;}
      if(trials?.sealed(s)&&!chapter){
        const left=trials.defs.filter(d=>!trials.done(s.quest,d)).length;
        say('ancient-trials-sealed',null,[['とびらは　ひかりを　もとめている。','あと　'+fullWidth(left)+'つの　ひかりが　ひつようだ。']]);return;
      }
      if(ice?.atDreamGate(s)&&!chapter){
        say('dark-dream-sealed',null,[['このさきへ　すすむには','グランドラゴーンを　たおせ。']]);return;
      }
      if(ice?.atTrialGate(s)&&!chapter){
        say('grandragon-trial-sealed',null,[['とびらは　かたく　とざされている。','かすかに　ゆめの　かおりがする。']]);return;
      }
      if(chapter){
        if(chapter.layer||chapter.world)s.layer=chapter.layer||chapter.world;
        if(typeof chapter.aboard==='boolean')s.aboard=chapter.aboard;
        if(chapter.boat){
          const code=chapter.layer==='lower'?'lowerBoat':'boat';s.quest[code]=chapter.boat;
          if(chapter.layer==='lower')s.quest.lowerVisited=true;
        }
        if(chapter.flags)s.quest={...s.quest,...chapter.flags};
        s.goal=maps[chapter.room]?.name||'フィールド';
        if((chapter.room==='r43'||chapter.room==='r44')&&id!==chapter.room)s.quest.gateDoors=0;
        if(chapter.room==='r9'&&id==='surface')s.quest.doorOpen=false;
        if(chapter.room==='r162'&&id!=='r162')s.quest.caveDoors=0;
        if(chapter.room==='r147'&&id!=='r147')s.quest.shrineDoor=0;
        if(['travelDoor','heartDoor'].includes(chapter.cut)){
          s.goal='たびのとびらを　ぬける';
          bitmap(phasedBackground(source(chapter.room),chapter.room));
          if(!fxEnabled)sound('travel-door');
          beginScreenCut(chapter.cut,()=>setScene(chapter.room,chapter.pos,chapter.dir,true));
        }
        else if(chapter.cut==='primordialFerry'){
          s.goal='わたしぶねで　うみを　わたる';
          beginScreenCut('map',()=>setScene(chapter.room,chapter.pos,chapter.dir));
        }
        else if(transitionFx?.localRoute?.(id,chapter.room))crossMap(chapter.room,chapter.pos,chapter.dir,false,chapter.stair===true);
        else if(chapter.stair)stairScene(chapter.room,chapter.pos,chapter.dir,chapter.frames||80);
        else if(chapter.cut==='giagaDrop'){
          if(!fxEnabled)sound('giaga-drop');
          beginScreenCut('giagaDrop',()=>setScene(chapter.room,chapter.pos,chapter.dir));
        }
        else if(chapter.mapEntry||chapter.perimeter||worldLayer(id)!==worldLayer(chapter.room))crossMap(chapter.room,chapter.pos,chapter.dir,chapter.silentMapEntry===true);
        else setScene(chapter.room,chapter.pos,chapter.dir);
        return;
      }
      if(ice?.slide(id,x,y)){
        const [dx,dy]=D[dir],nx=x+dx,ny=y+dy;
        if(walkable(nx,ny)&&!npcs().some(n=>n.solid!==false&&n.x===nx&&n.y===ny)){
          walk={x:nx,y:ny,n:0,forced:false};return;
        }
      }
      if(hidden?.spring(s)){restoreHiddenSpring();return;}
      const navelWarning=globalThis.DQ3OrbQuest?.navelWarning(s.room,s.x,s.y,prev,(x,y)=>nativeTile(x,y));
      if(navelWarning){say('earth-navel-warning',null,[navelWarning]);return;}
      if(doQuest('step'))return;
      if(ext&&id==='town'&&s.flags.luidaInterior&&x===6&&y===10&&['up','down','right'].includes(dir)&&maps.registration){
        stairScene('registration',[8,2],'right',72);s.goal='ルイーダの　２かい';return;
      }
      if(ext&&id==='registration'&&x===8&&y===2){
        stairScene('town',[6,10],'left',106);if(opt.fastTransitions)s.flags.luidaInterior=true;s.goal='ルイーダの　さかば';return;
      }
      if(ext&&id==='town'&&(x===3||x===4)){
        if(y===21&&dir==='up')s.flags.luidaInterior=true;
        if(y===22&&dir==='down')s.flags.luidaInterior=false;
      }
      if(opt.measuredBattle!==false&&ext&&id==='surface'&&x===169&&y===224&&canStartMeasuredBattle()){beginScreenCut('battle',startMeasuredBattle);return;}
      const transition=ext?.transition(s);
      if(transition){
        if(transition.loc==='surface')s.goal='アリアハンの　そとへ　でた';
        else if(transition.loc==='town')s.goal='アリアハンの　まち';
        if(worldLayer(id)!==worldLayer(transition.loc))crossMap(transition.loc,transition.pos,transition.dir);
        else setScene(transition.loc,transition.pos,transition.dir);return;
      }
      if(id==='town'&&s.flags.departed&&x===6&&y===39){
        stairScene('upstairs',[9,8],'right',85);s.goal='じたくの　２かい';return;
      }
      if(id==='upstairs'&&s.flags.departed&&x===9&&y===8){
        stairScene('town',[6,39],'left',123);s.goal='じたくの　１かい';return;
      }
      if(id==='upstairs'&&x===7&&(y===8||y===9)&&!s.flags.stairs){askStairs();return;}
      if(id==='town'&&x===15&&(y===23||y===24)&&s.flags.escorted&&!s.complete){
        if(y===24)auto([[15,23]],()=>{s.dir='down';motherTurnBack();});
        else{s.dir='down';motherTurnBack();}return;
      }
      if(id==='town'&&(x===15||x===16)&&y===9){
        if(!fxEnabled)sound('stairs');
        beginScreenCut('aliahan-castle',()=>setScene('castle',[15,29],'up'));
        s.goal='おうさまの　へやへ';return;
      }
      if(id==='castle'&&x===15&&y===9){stairScene('king',[9,21],'right',91);s.goal='おうさまの　まえへ';return;}
      if(id==='king'&&!aliahanNight()&&x===9&&y===5&&!s.flags.audience){audience();return;}
      for(const e of room().exits||[]){
        if(e.x!==x||e.y!==y||(e.dir&&e.dir!==dir)||((e.room||e.to)==='home'&&!s.flags.departed))continue;
        const to=e.room||e.to;
        if(ext&&id==='castle'&&to==='town'){setScene('town',[15,9],'left');return;}
        if(ext&&id==='king'&&to==='castle'){stairScene('castle',[15,9],'left',108);return;}
        if(id==='upstairs'&&!s.flags.departed){askStairs();return;}
        if(to&&maps[to]){
          const dest=e.spawn||(Number.isFinite(e.toX)?[e.toX,e.toY]:Number.isFinite(e.tx)?[e.tx,e.ty]:null);
          setScene(to,dest,e.facing||dir);return;
        }
      }
      startNormalEncounter(prev);
    }
    function elderReserves(x,y){
      if(s.room!=='upstairs')return false;
      const xs=[Math.floor(elderX/16),Math.ceil(elderX/16)],ys=[Math.floor(elderY/16),Math.ceil(elderY/16)];
      return xs.includes(x)&&ys.includes(y)||elderTarget?.[0]===x*16&&elderTarget?.[1]===y*16;
    }
    function elderAt(){
      const key=!s.flags.wake?'g_01090_home:20':gfx.elderHomeGait?'elderHomeGait':elderDir==='left'?'elderWalkLeft':'elderWalkRight';
      return {sprite:key,id:'elderHome',x:elderX/16,y:elderY/16,cellX:Math.round(elderX/16),cellY:Math.round(elderY/16),
        dir:elderDir,solid:true,...(s.mode==='walk'?{}:{phase:0})};
    }
    function legacyNpcs(){
      const mk=(sprite,x,y,more={})=>({sprite,x,y,...more});
      const lead=sequence?.hd?sequence.actor:(s.room==='upstairs'?townCut?.actor:null);
      const motion=(walk?.n||0)/16;
      const face=lead&&motion===0&&sequence?.previousDir?sequence.previousDir:lead?.dir;
      const pose=lead&&motion===0&&sequence?.previousDir?sequence.previousPhase:lead?.phase;
      const gait=lead?'motherWalk'+face[0].toUpperCase()+face.slice(1)+(pose??0):null;
      const movingMother=lead?mk((gait&&gfx.npcs?.[gait]?gait:motherSprite[face]),lead.x+(sequence?.mx||0)*motion,lead.y+(sequence?.my||0)*motion,{solid:false}):null;
      if(s.room==='upstairs'){
        if(movingMother)return [movingMother,elderAt()];
        if(!s.flags.wake)return [mk('g_01090_home:16',4,5),elderAt()];
        if(s.flags.departed&&actorRows.upstairs?.some(n=>n.id==='motherHome'))return [elderAt()];
        if(s.flags.departed)return [mk('motherWalkRight0',4,5,{id:'motherHome',solid:true}),elderAt()];
        return [mk(s.event==='stairs'?'g_02376_stairs:52':(gfx.npcs?.motherWalkRight0?'motherWalkRight'+(s.mode==='walk'?Math.floor(frame/16)%2:0):'motherRight'),8,8,{solid:true}),elderAt()];
      }
      if(s.room==='town'){
        if(luidaInside())return [mk('luida',2,9),mk('luidaGuest',4,13),mk('luidaBank',5,18)];
        const list=[mk('townsperson',10,26),mk('townBlue',18,30)];
        if(ext&&s.complete)list.push(mk('weaponShopkeeper',20,35));
        if(movingMother)list.push(movingMother);
        else if(!s.flags.audience)list.push(mk(gfx.npcs?.motherWalkLeft0?'motherWalkLeft'+(s.mode==='walk'?Math.floor(frame/16)%2:0):'motherLeft',16,23,{event:'reminder',solid:true}));
        return list;
      }
      if(s.room==='r9'&&globalThis.DQ3Reeve){
        const v=globalThis.DQ3Reeve.rock(s.quest), def=(actorRows.r9||[]).find(r=>r.slot===3);
        const move=rockMove?.actor==='reeve-rock'?rockMove:null,t=(walk?.n||0)/16;
        const x=move?move.from[0]+(move.to[0]-move.from[0])*t:v[0];
        const y=move?move.from[1]+(move.to[1]-move.from[1])*t:v[1];
        return def?[mk(def.sprite,x,y,{id:'reeve-rock',talkable:false,phase:0,dir:def.dir})]:[];
      }
      if(s.room==='r78'){
        return (s.quest.rocks||[[3,10],[5,10],[7,10]]).map((v,i)=>{
         const def=(actorRows.r78||[]).find(r=>r.slot===i),tag='edinbear-rock:'+i;
         const c=rockMove?.actor===tag?rockMove:null,t=(walk?.n||0)/16;
         const x=c?c.from[0]+(c.to[0]-c.from[0])*t:v[0],y=c?c.from[1]+(c.to[1]-c.from[1])*t:v[1];
         return mk(def?.sprite,x,y,{id:tag,talkable:false,dir:def?.dir,phase:0});
        });
      }
      if(s.room==='r24'){
        const pos=s.quest.pirateRock||{x:26,y:11};
        const def=(actorRows.r24||[]).find(r=>r.slot===1);
        const t=(walk?.n||0)/16,c=rockMove?.actor==='pirate-rock'?rockMove:null;
        const x=c?c.from[0]+(c.to[0]-c.from[0])*t:pos.x,y=c?c.from[1]+(c.to[1]-c.from[1])*t:pos.y;
        return def?[mk(def.sprite,x,y,{id:'pirate-rock',talkable:false,dir:def.dir,phase:0})]:[];
      }
      if(s.room==='r14'&&chapterCut?.actor==='gupta'){
       const q=chapterCut,a=q.coords[q.i],b=q.coords[q.i+1],t=b?Math.max(0,Math.min(1,q.age/q.frames)):0;
       return [mk(q.sprite,a[0]+t*((b?.[0]??a[0])-a[0]),a[1]+t*((b?.[1]??a[1])-a[1]),{id:'gupta-departing',dir:q.dir,phase:t>0&&t<.5?1:0,solid:false,talkable:false})];
      }
      if(s.room==='r15'&&chapterCut?.actor==='priest'){
       const q=chapterCut,a=q.coords[q.i],b=q.coords[q.i+1],t=b?Math.max(0,q.age)/q.frames:0;
       const src=(actorRows.r15||[]).find(r=>r.slot===0);
       return src?[mk(src.sprite,a[0]+t*((b?.[0]??a[0])-a[0]),a[1]+t*((b?.[1]??a[1])-a[1]),{id:'trial-priest',dir:q.dir,phase:t>0&&t<.5?1:0})]:[];
      }
      if(s.room==='r187'&&chapterCut?.actor==='orochi-escape'){
        const q=chapterCut,t=Math.min(1,q.age/20);
        return [mk('r187actor4',34+t,12,{id:'orochi-escaping',dir:'right',phase:t<.5?1:0,solid:false,talkable:false})];
      }
      if(s.room==='r178'&&chapterCut?.actor==='baharata-kandar'){
        const q=chapterCut,y=q.age/16;
        return q.cast.map(n=>({...n,id:'kandar-departing:'+n.slot,y:n.y-y,dir:'up',phase:(q.age>>3)&1,solid:false,talkable:false}));
      }
      if(chapterCut?.actor==='kandata'&&chapterCut.scene.room===s.room)
        return globalThis.DQ3FirstKandata.sceneActors(chapterCut.scene,chapterCut.age,chapterCut.base);
      if(s.room==='r178'&&rescuePose){
        return rescueActors().map(v=>mk(v.sprite,v.x,v.y,v));
      }
      if(s.room==='r47'||s.room==='r48'){
        const open=s.quest.f60b6&32;
        let x=open?50:s.quest.nordLead?49:39,y=open||s.quest.nordLead?21:6,dir=open?'left':s.quest.nordLead?'down':'left',phase=(frame>>4)&1;
        const q=chapterCut;
        if(q?.actor==='nord'){phase=0;const a=q.coords[q.i],b=q.coords[q.i+1];x=a[0];y=a[1];dir=q.dir;
          if(b&&q.age>0){const t=Math.min(1,q.age/q.frames);x+=(b[0]-a[0])*t;y+=(b[1]-a[1])*t;phase=q.age<q.frames/2?1:0;}
        }
        return [mk('r47actor4',x,y,{id:'nord',dir,phase})];
      }
      if(s.room==='registration'){
        const people=[mk('registrationClerk',2,3,{phase:Math.floor((frame+1)/16)&1}),mk('registrationGuest',8,5),mk('registrationTavernGuest',7,10)];
        if(travelerOffer&&preferences.travelers)people.push(mk(globalThis.DQ3PartyField?.spriteFor(travelerOffer.record)||'registrationGuest',2,9,{id:'luida-traveler'}));
        return people;
      }
      if(s.room==='castle')return [mk('guard',12,28),mk('castleRightGuard',17,28)];
      if(s.room==='king'&&aliahanNight())return [];
      if(s.room==='king')return [mk(s.event==='king'?'g_07622_kingA:24':'king',9,4),mk(s.event==='king'?'g_07622_kingA:12':'courtier',11,5)];
      return (room().npcs||[]).filter(n=>!n.flag||s.flags[n.flag]);
    }
    function ortegaFamilyStatus(){
      const snap=guild?.snapshot();
      if(!snap?.roster.some(a=>a.id==='allstar-secret-3'))return s.quest.ortegaRevived?'home':null;
      return snap.party.includes('allstar-secret-3')?'party':'reserve';
    }
    function npcs(){
      const known=((chapterCut?.actor==='kandata'&&chapterCut.scene.room===s.room)?[]:residents?.view(residentVisible)||[]).map(n=>(n.id==='ancient-final-oracle'&&s.quest.nizelphaBest||rift?.findFight(n.id)&&rift.won(s.quest,rift.findFight(n.id))||rift?.muFind(n.id)&&(rift.muState(s.quest).muMidbossWins&rift.muBit(rift.muFind(n.id).series))||n.id==='finis'&&s.quest.finisWish)?{...n,sprite:rift?.findFight(n.id)?.n===2?'allstar:allstar-2-0':'r9actor4',key:rift?.findFight(n.id)?.n===2?'allstar:allstar-2-0':'r9actor4'}:n);
      const fixed=[...legacyNpcs(),...assaramActors(),...earthTrialWaiters()];
      const wt=globalThis.DQ3WorldTree;
      if(!comparisonOnly&&!s.checkpoint&&wt?.guardianAt(s.room,wt.zenithGuardianSite.x,wt.zenithGuardianSite.y,s.quest)&&wt.guardianVisible(s.quest))
        fixed.push({id:wt.guardianKey,sprite:'zenith-guardian-field',x:wt.zenithGuardianSite.x,y:wt.zenithGuardianSite.y,dir:'down',solid:true});
      if(s.room==='castle'&&s.allstarCycle>1)fixed.push({id:'cycle-sage',sprite:'r141actor4',x:23,y:18,dir:'down',solid:true,phase:(frame>>4)&1});
      if(s.room==='upstairs'&&ortegaFamilyStatus()==='home')fixed.push({id:'ortega-home',sprite:'r72actor4',x:2,y:4,dir:'down'});
      if(s.room==='upstairs'&&(s.quest.abyssSplitHero||abyssEpilogueScene==='home')){
        fixed.push({id:'abyss-upper-hero',sprite:gfx.heroTravel?'heroTravel':'hero',
          x:abyssEpilogueScene==='home'?4:5,y:abyssEpilogueScene==='home'?4:2,
          dir:abyssEpilogueScene==='home'?'down':splitHeroDir,solid:true});
      }
      if(s.room===ancient?.gate.room&&s.quest.abyssSplitHero&&s.quest.abyssZomaBest>0&&!(s.allstarSecretUnlocked&2048)&&!s.checkpoint&&!comparisonOnly)
        fixed.push({id:'ancient-researcher',sprite:'ancient-researcher',x:7,y:5,dir:'down',solid:true,phase:(frame>>4)&1});
      if(s.room==='r239'&&ancient?.released(s.quest))fixed.push({id:'rubiss-freed',sprite:'r239actor4',x:ancient.rubissSpot[0],y:ancient.rubissSpot[1],dir:'down',solid:true});
      if(s.room==='king'&&abyssEpilogueScene==='king')
        fixed.push({id:'abyss-upper-hero',sprite:gfx.heroTravel?'heroTravel':'hero',x:9,y:5,dir:'up',solid:false});

      const hiddenGuest=!comparisonOnly&&!s.checkpoint&&s.rotoTitle&&globalThis.DQ3Allstars?.secretMeet(s.room,s.quest,s.allstarSecretUnlocked);
      if(hiddenGuest)fixed.push({id:hiddenGuest.guest.id,sprite:fieldPartyVisual?.spriteFor?.({...hiddenGuest.guest,hp:1})||globalThis.DQ3PartyField?.spriteFor({...hiddenGuest.guest,hp:1})||hiddenGuest.guest.art,x:hiddenGuest.at[0],y:hiddenGuest.at[1],dir:'down',solid:true,phase:(frame>>4)&1});
      const replaced=globalThis.DQ3_NPC_DATA?.replaces?.[s.room]||[];
      const departing=s.room==='r178'&&chapterCut?.actor==='baharata-kandar';
      const escorts=samanaoEscort?.room===s.room?samanaoEscort.actors:[];
      const staged=escorts.map(a=>({...a,x:a.x+(a.dx||0)*(walk?.n||0)/16,y:a.y+(a.dy||0)*(walk?.n||0)/16,
        phase:(a.dx||a.dy)?Math.floor((walk?.n||0)/8)%2:0,talkable:false,solid:false}));
      return [...fixed.filter(n=>!replaced.includes(n.sprite)),...known.filter(n=>(!departing||![4,7,8].includes(n.slot))&&!escorts.some(a=>a.slot===n.slot)),...staged]
        .filter(n=>!globalThis.DQ3Interiors||globalThis.DQ3Interiors.visible(roofView(),n));
    }
    function nativeData(code=s.room){
      return campaign?.rooms[code]||campaign?.data.legacy?.[code]||null;
    }
    function nativeTile(x,y,code=s.room,q=s.quest){
      if(campaign?.rooms[code])return campaign.tile(code,x,y,q);
      const changed=[...(globalThis.DQ3TimeVaults?.edits(code,q)||[]),...(rift?.edits(code,q)||[]),...(globalThis.DQ3FieldKeys?.edits(code,q)||[]),...(globalThis.DQ3Treasure?.edits(code,q)||[])].find(v=>v[0]===x&&v[1]===y);
      if(changed)return changed[2];
      const v=maps[code]?.tileIDs?.[y]?.slice(x*2,(x+1)*2);
      return v?.length===2?parseInt(v,16):nativeData(code)?.outside??null;
    }
    function openLegacyDoor(x,y){
      return !!globalThis.DQ3FieldKeys?.edits(s.room,s.quest)?.some(z=>z[0]===x&&z[1]===y&&!(nativeData()?.properties[z[2]&31]&128));
    }
    function serviceCounter(x,y){
      if(x<0||y<0)return false;
      const raw=nativeTile(x,y);return raw!==null&&(raw&31)===14&&!!(nativeData()?.properties?.[14]&128);
    }
    function closedAliahanCastleDoor(x,y){
      if(s.room!=='castle')return false;
      const raw=nativeTile(x,y),p=nativeData()?.properties?.[raw&31];
      return !!(p&128)&&[11,12,13].includes(p&15);
    }
    const nativeRoomWalk=()=>(
      s.room==='registration'||s.room==='upstairs'&&s.flags.departed||s.complete&&['town','castle'].includes(s.room)
    )&&nativeData()?.properties?.length===32;
    // One roof component contains the Aliahan church. Its seats/floor share
    // the town tile properties, not the opening route's observed walk mask.
    function nativeChurchWalk(x,y){
      if(s.room!=='town'||!s.flags.departed||nativeData()?.properties?.length!==32)return false;
      const church=globalThis.DQ3Interiors?.view(maps.town,'town',27,11);
      return !!church?.zone&&church.zoneAt(x,y)===church.zone;
    }
    const openGroundExit=(x,y,dir=s.dir)=>!luidaInside()&&!indoor()&&!roofView()?.zone&&
      globalThis.DQ3OpenPerimeter?.transition({...s,x,y,dir,airborne:airborne()},(id,i,j,q)=>nativeTile(i,j,id,q));
    function walkable(x,y){
      if(s.room===rift?.watchRooms?.r216&&x===rift.watchStone[0]&&y===rift.watchStone[1])return false;
      [x,y]=wrapPosition(s.room,x,y);
      if(ortegaArchiveVisible()&&ortegaArchiveCell(x,y))return false;
      if(s.room==='r15'&&x===-1&&y===3&&!soloEarthTrial(s.quest))return false;
      if(romariaSlotAt(x,y))return false;
      if(ice?.atShrine({...s,x,y}))return true;
      if(hidden?.isRoom(s.room))return hidden.pass(s.room,x,y);
      if(campaign?.medalWellEntrance?.({...s,x,y}))return true;
      if(endor?.rooms[s.room])return endor.passable(s.room,x,y);
      if(roadShrine?.rooms[s.room])return roadShrine.passable(x,y,s.room);
      if(bookshop?.atEntry({...s,x,y})||roadShrine?.entranceAt?.({...s,x,y}))return true;
      if(fieldRescueActors().some(r=>r.x===x&&r.y===y))return false;
      const keeper=fieldRescueKeeper();if(keeper?.x===x&&keeper?.y===y)return false;
      if(closedAliahanCastleDoor(x,y))return false;
      if(najimiFallAt(x,y))return true;
      if(openGroundExit(x,y))return true;
      const b=liveBoat();
      if(s.room==='surface'&&x===162&&y===58&&(s.quest.f60b6&4))return true;
      if(s.room==='r2'&&[13,14].includes(x)&&y===36&&s.y>=37&&!fieldInvisible())return false;
      if(b&&b.room===s.room&&b.x===x&&b.y===y)return true;
      if(s.aboard&&(waterAt(s.room,x,y)||(s.room==='r10'&&shipQuest?.harborExit(x,y,s.dir,(a,b)=>waterAt(s.room,a,b)))))return true;
      const lowerAllowance=globalThis.DQ3LowerRoute?.canEnter({...s,x,y},(id,i,j)=>worldLayer(id)?fieldTile(id,i,j):nativeTile(i,j,id));
      if(lowerAllowance!=null)return lowerAllowance;
      if(globalThis.DQ3MerchantQuest?.phases.some(p=>s.room===p.room&&x===p.x+1&&y===p.y&&s.dir==='right'))return true;
      if(s.room==='r156'&&x===0&&y===22&&s.quest.ghostReturn)return true;
      if(globalThis.DQ3GreenSilver?.edge(s.room,x,y)||globalThis.DQ3SamanaoQuest?.edge?.(s.room,x,y,s.dir,s.quest))return true;
      if(globalThis.DQ3Baramos?.allowsBoundary(s.room,x,y))return true;
      if(campaign?.rooms[s.room])return campaign.allows(s.room,x,y,s.quest,s.dir);
      if(s.room==='surface'&&ext)return x>=0&&y>=0&&x<256&&y<256&&ext.canEnter(x,y,fieldTile('surface',x,y));
      if(s.room==='lower'&&lowerWorld)return x>=0&&y>=0&&x<lowerWorld.w&&y<lowerWorld.h&&ext.canEnter(x,y,fieldTile('lower',x,y));
      if(ext&&s.room==='town'&&s.complete&&(((x===24||x===25)&&y===44)||(x===-1&&(y===29||y===30))))return true;
      if(luidaInside()&&x===2&&y>=11&&y<=20)return true;
      if(luidaInside()&&x===6&&y===10)return true;
      if(x<0||y<0||x>=(room().w||room().width||16)||y>=(room().h||room().height||15))return false;
      if(nativeRoomWalk()||nativeChurchWalk(x,y)){
        const raw=nativeTile(x,y);
        return raw!==null&&(nativeData().properties[raw&31]&0x80)===0;
      }
      const requires=[
        s.room==='upstairs'&&x===7&&(y===9||y===8&&!s.flags.stairs),
        s.room==='town'&&(x===29&&y===29||x===14&&y===37),
        s.room==='castle'&&x===26&&y===22,
        s.room==='town'&&x===15&&y>=9&&y<=23,
        s.room==='castle'&&x===15&&y>=9&&y<=29,
        s.room==='king'&&x===9&&y>=5&&y<=21
      ];
      if(requires.some(Boolean))return true;
      const row=(room().walk||room().passable)?.[y];
      if(!row)return false;
      return ['.','1',1,true,'S'].includes(row[x]);
    }
    function chapterTransition(next){
      const world=globalThis.DQ3World,icon=world?.iconFootprint(world[next.room],next.x,next.y);
      // Exclude decorative top tiles before consulting any direct route.
      // Use the raw tower-top ID too, including cached older world.js builds.
      if(icon&&world[next.room]?.get(next.x,next.y)===18)return null;
      const direct=chapterTransitionRaw(next);if(direct)return direct;
      if(!next.complete||next.aboard||next.airborne||next.flying||next.quest?.ramia?.aboard||
         !['surface','lower'].includes(next.room))return null;
      if(!icon)return null;
      const entrances=icon.entrances??(icon.cells.length===4?icon.cells.filter(([,y])=>y===icon.anchor[1]):icon.cells);
      if(!entrances.some(([x,y])=>x===next.x&&y===next.y))return null;
      const [dx,dy]=D[next.dir]||[0,0];
      // Moving between halves of the same landmark after leaving it is
      // not another entrance. Only an approach from outside is a new entry.
      if(entrances.some(([x,y])=>x===next.x-dx&&y===next.y-dy))return null;
      const [x,y]=icon.anchor;
      for(const dir of [next.dir,'up','right','down','left']){
        const here={...next,x,y,dir};
        const route=chapterTransitionRaw(here)||ext?.transition(here);
        // Legacy Aliahan transitions use loc, while chapter transitions use room.
        if(route)return route.room?route:route.loc?{...route,room:route.loc,mapEntry:true}:null;
      }
      return null;
    }
    const trialActive=q=>!!(q?.f60ba&1)&&Array.isArray(q.trialParty)&&q.trialParty.length>0;
    const soloEarthTrial=q=>trialActive(q)&&(guild?.snapshot()?.party?.length??1)===1;
    const trialCandidate=rows=>rows.find(a=>a.hp>0&&a.condition!=='dead'&&a.condition!=='paralyzed');
    function originalTrialParty(team,q,roto=false){
      const valid=new Set(['hero',...team.roster.map(a=>a.id)]);
      const ids=[...new Set((q.trialParty||team.party).filter(id=>valid.has(id)))].slice(0,4);
      if(!roto&&!ids.includes('hero'))ids.unshift('hero');
      return ids.length?ids.slice(0,4):['hero'];
    }
    function cancelEarthTrial(){
      const team=guild?.snapshot(),ids=team&&originalTrialParty(team,s.quest,s.rotoTitle===true);
      s.quest.f60ba&=~3;s.quest.trialParty=null;
      if(team){setGuild({...team,party:ids});fieldPartyVisual?.reset?.(s,displayParty());}
      resetResidents();
    }
    function earthTrialWaiters(){
      if(s.room!=='r15'||!soloEarthTrial(s.quest)||!guild)return [];
      const team=guild.snapshot(),ids=originalTrialParty(team,s.quest,s.rotoTitle===true).filter(id=>!team.party.includes(id));
      const records=ids.map(id=>id==='hero'?{...team.hero,id,job:s.heroCareer?.job||'hero',hp:s.hp,condition:s.condition,equipment:s.equipment}:team.roster.find(a=>a.id===id)).filter(Boolean);
      // The map has one southern corridor. Keep the party's waiting order
      // visibly behind the challenger, never on the north return tile.
      return globalThis.DQ3PartyField.order(records.map(a=>({...a,hp:a.hp??a.stats?.hp}))).map((a,i)=>({
        id:'earth-trial-wait:'+a.id,memberId:a.id,name:a.name,sex:a.sex,
        sprite:globalThis.DQ3PartyField.spriteFor(a),x:14,y:13+i,dir:'up',phase:0,
        solid:true,talkable:a.hp>0&&a.condition!=='dead',zone:'chapter'
      }));
    }
    function chapterTransitionRaw(next){
      if((next.room==='surface'&&next.x===102&&next.y===216||next.room==='r15'&&next.x===-1&&next.y===3)&&!soloEarthTrial(next.quest))return null;
      const worldTreeEntry=!comparisonOnly&&globalThis.DQ3WorldTree?.transition(next);if(worldTreeEntry)return worldTreeEntry;
      const memoryEntry=globalThis.DQ3TimeVaults?.memoryTransition(next);if(memoryEntry)return memoryEntry;
      const riftEntry=rift?.transition(next);if(riftEntry&&!(comparisonOnly&&riftEntry.room==='muArenaAtlantis'))return riftEntry;
      const ancientEntry=ancient?.transition(next);if(ancientEntry)return ancientEntry;
      const abyssEntry=abyss?.transition(next);if(abyssEntry)return abyssEntry;
      const iceEntry=ice?.transition(next);if(iceEntry)return iceEntry;
      if(hidden?.isRoom(next.room))return hidden.transition(next);
      const extension=endor?.transition(next)||roadShrine?.transition(next);if(extension)return extension;
      if(next.room==='r8'&&next.x===25&&next.y===5&&!next.quest?.zomaStair)return null;
      const merchant=globalThis.DQ3MerchantQuest;
      if(next.room==='surface'&&next.complete&&merchant&&next.x===merchant.marker[0]&&next.y===merchant.marker[1]){
        const d=merchant.landing(next.quest);return {room:d.room,pos:[d.x,d.y],dir:d.dir};
      }
      const p=merchant?.phases?.find(v=>v.room===next.room);
      if(p&&next.x===p.x+1&&next.y===p.y&&next.dir==='right')return {room:'surface',pos:[237,75],dir:'down'};
      return globalThis.DQ3LowerRoute?.transition(next,(r,x,y)=>nativeTile(x,y,r))
       ||globalThis.DQ3Endgame?.transition(next)
       ||globalThis.DQ3Baramos?.transition(next)
       ||globalThis.DQ3SamanaoQuest?.transition?.(next)
       ||globalThis.DQ3GreenSilver?.transition(next)
       ||campaign?.transition(next);
    }
    function requestStep(dir,forced=false){
      if(!forced)dir=globalThis.DQ3LowerRoute?.direction?.(s,dir,(r,x,y)=>nativeTile(x,y,r))||dir;
      const blocked=()=>opt.onBlocked?.(dir,state());
      s.dir=dir;if(s.flags.wake)s.flags.travelClothes=true;
      const [dx,dy]=D[dir],[x,y]=wrapPosition(s.room,s.x+dx,s.y+dy);
      const gate=ice?.needed(s.room,x,y);
      if(gate&&ice.count(s.monsterMedals)<gate){
        if(!forced)iceGateNotice(gate);return;
      }
      if(!forced){
        // Samanao jail: the guard itself blocks the southern prison wing.
        // Do not seal the upper landing for visitors who just came downstairs.
        // Edinbear has a two-tile entrance. The guard steps into whichever
        // lane a visible traveler attempts to enter, then turns them away.
        if(s.room==='r2'&&dir==='up'&&s.y===37&&[13,14].includes(x)&&y===36&&!fieldInvisible()){
          const guard=residents?.view(residentVisible).find(n=>n.slot===1);
          if(guard){residents.relocate(guard.id,x,36,'down');say('npc:879',null,campaign.data.messages[879]);blocked();return;}
          blocked();return;
        }
        if(assaram?.split&&assaram.backtrack&&s.room==='r12'&&s.x===7&&s.y===18&&['down','right'].includes(dir)){blocked();return;}
        if(s.room==='town'&&s.flags.escorted&&s.x===15&&s.y===23&&!s.complete){
          if(dir==='down'){walk={x,y,n:0,forced:false};return;}
          if(dir==='left'||dir==='right'){blocked();return;}
        }
        if((['r9','r24','r78'].includes(s.room))&&doQuest('push',{canPushTo:(a,b)=>walkable(a,b)&&!residents?.block(a,b,residentVisible)}))return;
        if(doQuest('blocked',{nx:x,ny:y}))return;
        // Use the native collision table in the registration room and in the
        // hero’s home after the opening, not the observed walk mask.
        const useRoomTable=nativeRoomWalk();
        const edge=useRoomTable||campaign?.medalWellEntrance?.({...s,x,y})||nativeChurchWalk(x,y)||openGroundExit(x,y,dir)?undefined:room().edges?.[s.x+','+s.y]?.[dir];
        const returnFloor=!useRoomTable&&s.room==='upstairs'&&s.flags.departed&&(x===8&&y===8||x===9&&y===7);
        const behindMother=s.room==='upstairs'&&!s.flags.stairs&&x===7&&y===8;
        const occupant=elderReserves(x,y)||serviceCounter(x,y)||residents?.block(x,y,residentVisible)||npcs().some(n=>n.solid!==false&&n.x===x&&n.y===y);
        const terrainWall=closedAliahanCastleDoor(x,y)||!returnFloor&&!behindMother&&!openLegacyDoor(x,y)&&(typeof edge==='boolean'?!edge:!walkable(x,y));
        if(occupant||terrainWall){if(terrainWall&&!occupant)wallSoundCue();blocked();return;}
      }
      if(!forced){
       const next={...s,x,y,dir};
       const portal=chapterTransition(next)||ext?.transition(next);
       const target=portal?.room||portal?.loc||
         (s.room==='castle'&&x===15&&y===9?'king':
          s.room==='town'&&(x===15||x===16)&&y===9?'castle':
          s.room==='town'&&s.flags.luidaInterior&&x===6&&y===10?'registration':null);
       // A surface step can cross dusk or dawn. crossMap preloads after
       // that step commits the new clock, rather than guessing here.
       if(target&&s.room!=='surface')bitmap(phasedBackground(source(target),target));
      }
      walk={x,y,dx,dy,n:0,forced,boatExit:!forced&&!opt.fastTransitions&&!reducedMotion&&isBoatLanding(x,y)};
    }
    const bookStore=globalThis.DQ3AdventureBookStorage.create({decode:decodeBook});
    const strictBook=opt.requireBookSelection===true,comparisonOnly=opt.comparisonOnly===true;
    let slot=strictBook||comparisonOnly?null:1, expectedBookRaw, bookSession=0;
    const mayWriteBook=()=>slot!==null&&!comparisonOnly&&!s.checkpoint&&!assaram?.split;
    const prepareBookCopy=from=>{
      if(slot!==null||comparisonOnly||s.checkpoint)return null;
      const copy=bookStore.prepareCopy(from);
      return copy?to=>slot===null&&!comparisonOnly&&!s.checkpoint&&copy(to):null;
    };
    // Saved milestone rank, not a kill counter: rematches never add stars.
    // Derive from existing quest flags so older adventure books need no migration.
    const bookRank=data=>{
      const q=quest?.restore(data?.quest)||{};
      if(q.finisBest>0)return 7;
      if(q.nizelphaBest>0)return 6;
      if(q.abyssZomaBest>0)return 5;
      if(q.dreamBest>0)return 4;
      if(q.grandragonWon===true)return 3;
      if(q.shinryuWins>0)return 2;
      return data?.rotoTitle===true||(q.f60c5&128)?1:0;
    };
    function persistBookSpeed(){
      if(!strictBook||!mayWriteBook())return;
      const old=bookStore.inspect(slot);
      if(old.state!=='ready'||old.raw!==expectedBookRaw)return;
      const updated={...JSON.parse(old.raw),battleSpeed:preferences.battleSpeed};
      if(bookStore.write(slot,updated,old.raw))expectedBookRaw=JSON.stringify(updated);
    }
    const books=()=>comparisonOnly?[]:bookStore.list().map(({slot,state,data})=>({slot,status:state,state,
      ...(state==='ready'?{name:data.party.hero?.name||'ああああ',rank:bookRank(data),nextCycle:quest?.restore(data.quest)?.finisWish===true}:{})}));

    // Registration is separate from the story encounter and survives saves.
    function unlockSecretGuest(series){
      const all=globalThis.DQ3Allstars;
      if(!all||debugSession||comparisonOnly||s.checkpoint)return false;
      const next=all.unlockSecret(s.allstarSecretUnlocked,series);
      if(next===all.secretMask(s.allstarSecretUnlocked))return false;
      s.allstarSecretUnlocked=next;
      if(!guild)setGuild();
      setGuild(guild.snapshot(),all.entryLevel(fieldParty(),s.allstarCycle,expandedGrowth()));
      return true;
    }
    function recruitSecretGuest(series){
      const guest=globalThis.DQ3Allstars.secretCatalog.find(a=>a.series===series);
      if(!guest||!unlockSecretGuest(series))return;
      const snap=guild.snapshot(),joined=snap.party.length<4;
      if(joined){snap.party.push(guest.id);setGuild(snap);fieldPartyVisual?.reorder?.(s,displayParty());}
      say('secret-guest-joined',null,joined?[[guest.name+'が','なかまに　くわわった！']]:[[guest.name+'は','ルイーダの　さかばで','まっていると　いった。']]);
    }
    function setGuild(snapshot,newGuestLevel=1){
      if(snapshot?.roster&&(s.allstarUnlocked||s.allstarSecretUnlocked))snapshot={...snapshot,roster:globalThis.DQ3Allstars.merge(snapshot.roster,s.allstarUnlocked,s.allstarSecretUnlocked,newGuestLevel)};
      guild=globalThis.DQ3Party.create({
        stepBack:opt.stepBack===true,
        ...(snapshot||{}),
        allowHeroReserve:s.rotoTitle===true||trialActive(s.quest),
        nextCycle:s.allstarCycle>1,
        onChange(v){
          if(luidaInside()&&v.messageId===607&&v.page===2)
            fieldPartyVisual?.stageRecruit?.(s,displayParty(),(x,y)=>walkable(x,y)&&!serviceCounter(x,y)&&
              !npcs().some(n=>n.x===x&&n.y===y)&&!residents?.block(x,y,residentVisible)&&
              (!globalThis.DQ3Interiors||globalThis.DQ3Interiors.visible(roofView(),{x,y})));
          s.mode=v.mode==='closed'?'walk':'guild';s.goal=v.mode==='closed'?'ルイーダの　さかば':'ルイーダの酒場：登録済みの仲間';emit();},
        onSave:writeSave
      });
      if(s.growthBooks)s.growthBooks=growthBooks?.restoreRecord(s.growthBooks,['hero',...guild.snapshot().roster.map(x=>x.id)]);
      if(!debugSession&&!comparisonOnly){
        noteJobs(['hero']);
        for(const actor of guild.snapshot().roster)noteCareer(actor);
      }
    }
    function writeSave(snapshot,origin='luida'){
      try{
        if(!mayWriteBook())return false;
        if(typeof origin!=='string')origin='luida';
        // Non-UI legacy/integration hosts have historically entered directly.
        // A normal browser has already pinned its explicitly selected book.
        if(expectedBookRaw===undefined&&!strictBook){
          const target=bookStore.inspect(slot);
          if(target.state!=='ready'&&target.state!=='empty')return false;
          expectedBookRaw=target.raw??null;
        }
        const inv=globalThis.DQ3FieldInventory;
        const saveQuest=trialActive(s.quest)?{...s.quest,f60ba:s.quest.f60ba&~3,trialParty:null}:s.quest;
        if(trialActive(s.quest))snapshot={...snapshot,party:originalTrialParty(snapshot,s.quest,s.rotoTitle===true)};
        const savedHero=inv?.canonicalBag({id:'hero',job:s.heroCareer?.job||'hero',sex:snapshot?.hero?.sex||'male',items:s.items,equipment:s.equipment,equippedSlots:s.equippedSlots})??s;
        if(inv&&Array.isArray(snapshot?.roster))snapshot={...snapshot,roster:snapshot.roster.map(a=>inv.canonicalBag(a))};
        const data={version:1,origin,battleSpeed:preferences.battleSpeed,revivalOrigin:validRevivalOrigin(s.revivalOrigin)?s.revivalOrigin:'king',...(s.allstarCycle>1?{allstarCycle:globalThis.DQ3Allstars.cycle(s.allstarCycle)}:{}),...(s.allstarUnlocked?{allstarUnlocked:globalThis.DQ3Allstars.mask(s.allstarUnlocked)}:{}),...(s.allstarSecretUnlocked?{allstarSecretUnlocked:globalThis.DQ3Allstars.secretMask(s.allstarSecretUnlocked)}:{}),...(Object.keys(s.growthBooks||{}).length?{growthBooks:s.growthBooks}:{}),pachisiClaims:globalThis.DQ3Pachisi?.claims(s.pachisiClaims),monsterMedals:medals?.restore(s.monsterMedals),casinoCoins:counters?.normalize(s.casinoCoins)??0,discoveredJobs:[...discoveredJobs],...(s.heroCareer?{heroCareer:s.heroCareer}:{}),...(Object.keys(masteryRecord).length?{masteryRecord}:{}),...(s.fieldRescue?.length?{fieldRescue:globalThis.DQ3FieldRescue.restore(s.fieldRescue),fieldRescueClaims:globalThis.DQ3FieldRescue.restoreClaims(s.fieldRescueClaims,s.fieldRescue)}:{}),...(s.sneakSteps>0?{sneakSteps:boundedSneak(s.sneakSteps)}:{}),...(s.rotoTitle?{rotoTitle:true}:{}),quest:saveQuest,party:snapshot,reserveBag:reserve?.restore(s.reserveBag)||[],vault:globalThis.DQ3FieldVault?.normalize(s.vault),vaultMerchantMigrated:s.vaultMerchantMigrated===true,vaultPending:s.vaultPending?.slice(),hero:{
          gold:s.gold,hp:s.hp,mp:s.mp,experience:s.experience,items:[...savedHero.items],equipment:[...savedHero.equipment],equippedSlots:savedHero.equippedSlots,condition:s.condition,seedMods:globalThis.DQ3FieldStatItems?.restore(s.heroSeedMods),growthStats:validGrowthStats(s.heroGrowthStats)?s.heroGrowthStats.slice():undefined,visited:s.visited?.slice(),crowTrace:s.flags.crowTrace===true
        }};
        if(!bookStore.write(slot,data,expectedBookRaw))return false;
        expectedBookRaw=JSON.stringify(data);return true;
      }catch{return false;}
    }
    function travelerContext(){
      return {...guild?.snapshot(),enabled:preferences.travelers&&!!guild,room:s.room,comparisonOnly,checkpoint:s.checkpoint,visit:{serial:travelerVisit,spent:false}};
    }
    function chooseTraveler(){
      travelerOffer=null;
      const ctx=travelerContext(),api=globalThis.DQ3LuidaTraveler;
      if(!ctx.enabled||ctx.comparisonOnly||ctx.checkpoint||!api||globalThis.DQ3Allstars.ordinaryCount(ctx.roster)>=api.maxRoster)return;
      for(const a of ctx.roster){
        const n=Number(/^luida-traveler-(\d+)$/.exec(a.id)?.[1]);if(Number.isSafeInteger(n))travelerVisit=Math.max(travelerVisit,n);
      }
      travelerVisit++;
      const rng=opt.travelerRandom??Math.random;
      if(rng()>=.75)return;
      travelerOffer=api.offer({...ctx,visit:{serial:travelerVisit},heroLevel:heroLevel(),rng});
    }
    function talkTraveler(){
      const t=travelerOffer;
      if(!t)return;
      say('luidaTravelerTalk',()=>{
        if(travelerOffer!==t)return;
        say('luidaTravelerInvite',yes=>{
          if(travelerOffer!==t||!yes)return;
          const context=travelerContext(),r=globalThis.DQ3LuidaTraveler.decide({...context,current:t,token:t.id,yes});
          if(r.ok){setGuild({...context,roster:r.roster,party:r.party});travelerOffer=null;say('luidaTravelerJoined',null,[[t.record.name+'を','ルイーダの　めいぼに　くわえた！']]);}
          else say('luidaTravelerRejected',null,[[r.reason==='full'?'めいぼが　いっぱいです。':'めいぼに　くわえられませんでした。']]);
        },[{lines:[t.prompt],choice:true}]);
      },[t.lines]);
    }
    function drawTravelerStatus(){
      if(s.event!=='luidaTravelerInvite'||!travelerOffer)return;
      const {record:r,jobLabel,sexLabel}=travelerOffer,st=r.stats;
      windowBox(24,8,208,120,r.name);
      nativeText(jobLabel+'　'+sexLabel+'　Lv'+fullWidth(r.level),40,24);
      nativeText('H'+fullWidth(st.hp)+'　M'+fullWidth(st.mp),40,40);
      nativeText('ちか'+fullWidth(st.str)+'　すば'+fullWidth(st.agi)+'　たい'+fullWidth(st.vit),40,56);
      nativeText('かし'+fullWidth(st.int)+'　うん'+fullWidth(st.luck),40,72);
      nativeText('こうげき'+fullWidth(st.attack)+'　しゅび'+fullWidth(st.defense),40,88);
      nativeText(r.equipment.join('　')||'そうびなし',40,104);
    }
    function openRegistration(){
      if(!globalThis.DQ3Registration||!globalThis.DQ3Party)return;
      if(!guild)setGuild();
      registration ||= globalThis.DQ3Registration.create({
        stepBack:opt.stepBack===true,
        getRoster:()=>guild.snapshot().roster,
        getParty:()=>guild.snapshot().party,
        hdJobs:opt.hdJobs===true&&!comparisonOnly&&!s.checkpoint,
        seedCreation:opt.registrationSeeds===true&&!comparisonOnly&&!s.checkpoint,
        seedRandom:opt.starterSeedRandom,
        applyCreationSeeds:globalThis.DQ3FieldStatItems?.registrationProfile,
        onRegister(record){const data=guild.snapshot();data.roster.push(record);setGuild(data);return true;},
        onDelete(record){if(globalThis.DQ3Allstars.isMember(record.id))return false;const data=guild.snapshot();data.roster=data.roster.filter(c=>c.id!==record.id);setGuild(data);return true;},
        onSave:()=>writeSave(guild.snapshot()),
        onChange(v){s.mode=v.mode==='closed'?'walk':'registration';s.goal='ぼうけんしゃの　とうろくじょ';emit();}
      });
      registration.open();
    }
    function openShop(){
      if(!globalThis.DQ3_WEAPON_SHOP)return;
      if(guild&&guild.snapshot().party.join(',')!=='hero'){
        if(openNativeShop({id:'aliahan-weapon-shop',kind:'weapon',stock:globalThis.DQ3_WEAPON_SHOP.stock}))return;
        say('shopUnverified',null,[['この開発版の買い物は','勇者ひとりのときだけ試せます。']]);return;
      }
      shop=globalThis.DQ3_WEAPON_SHOP.create({
        gold:s.gold,items:s.items,getParty:fieldParty,heroName:fieldParty().find(a=>a.id==='hero')?.name??'ああああ',partySize:1,
        onPurchase:r=>{s.gold=r.gold;s.items=r.items;emit();},
        onClose:()=>{shop=null;s.mode='walk';s.goal='アリアハンの　まち';emit();}
      });
      s.mode='shop';s.goal='ぶきと　ぼうぐの　みせ';emit();
    }
    function openGuild(){
      if(!globalThis.DQ3Party)return;
      if(!guild)setGuild();
      guild.open();
    }
    function decodeBook(raw){
      try{
        const d=JSON.parse(raw,(_key,value)=>value==='はぐれメタルのたて'?'はぐメタのたて':value);
        if(!d||d.version!==1||!d.party||!d.hero)return null;
        const h=d.hero;
        if(!['gold','hp','mp','experience'].every(k=>Number.isInteger(h[k])&&h[k]>=0&&h[k]<=(k==='experience'&&quest?.restore(d.quest)?.growthUnlocked===true?levels.xpLimit(true):9999999)))return null;
        if(!Array.isArray(h.items)||h.items.length>8||!h.items.every(x=>typeof x==='string'&&x.length<=16))return null;
        if(trialActive(d.quest)){d.party={...d.party,party:originalTrialParty(d.party,d.quest,d.rotoTitle===true)};d.quest={...d.quest,f60ba:d.quest.f60ba&~3,trialParty:null};}
        globalThis.DQ3Party.create({...d.party,allowHeroReserve:d.rotoTitle===true});
        return d;
      }catch{return null;}
    }
    function savedRotoSeal(){
      if(!mayWriteBook())return undefined;
      const target=slot,epoch=bookSession, before=bookStore.inspect(target);
      if(before.state!=='ready'||(strictBook&&before.raw!==expectedBookRaw))return undefined;
      const seal=bookStore.seal(target,before.raw);
      if(!seal)return undefined;
      return ()=>{
        if(epoch!==bookSession||slot!==target||!mayWriteBook()||!seal())return;
        expectedBookRaw=JSON.stringify({...before.data,rotoTitle:true});
        s.rotoTitle=true;emit();
      };
    }
    function selectBook(target,kind,heroName,sourceSlot,displaySpeed,heroSex){
      if(comparisonOnly||s.checkpoint)return false;
      const book=bookStore.inspect(target);
      if(kind==='resume'&&book.state==='ready'){
        slot=target;return loadBook(book,true);
      }
      if(kind==='newPlus'){
        if(book.state!=='empty'||sourceSlot===target||slot!==null&&strictBook)return false;
        const src=bookStore.inspect(sourceSlot);
        if(src.state!=='ready'||quest?.restore(src.data.quest)?.finisWish!==true)return false;
        const all=globalThis.DQ3Allstars,unlocked=all.mask(src.data.allstarUnlocked)|all.mask(quest.restore(src.data.quest).riftWins);
        const name=src.data.party.hero?.name||'ああああ';
        slot=target;expectedBookRaw=null;setBookSpeed(src.data.battleSpeed);reset(name,all.freshCompanions(src.data.party.roster),unlocked,all.cycle(all.cycle(src.data.allstarCycle)+1),all.restoreSecret(src.data.allstarSecretUnlocked,src.data.party.roster),src.data.party.hero?.sex);return true;
      }
      if(kind!=='new'||book.state!=='empty')return false;
      if(heroName!=null&&typeof heroName!=='string')return false;
      if(heroSex!==undefined&&!['male','female'].includes(heroSex))return false;
      const name=(heroName??'ああああ').normalize('NFC').trim();
      if(!/^[ぁ-ゖァ-ヺー゛゜]{1,4}$/u.test(name))return false;
      const starters=globalThis.DQ3Party.starterRoster(opt.starterNameRandom);
      slot=target;expectedBookRaw=null;setBookSpeed(displaySpeed);reset(name,starters,0,1,0,heroSex);return true;
    }
    function resume(){
      if(!mayWriteBook())return false;
      const book=bookStore.inspect(slot);
      return book.state==='ready'&&loadBook(book);
    }
    // Repair old books with an intrinsic wisdom / max-MP mismatch. This is
    // not a free MP refill, and temporary accessory intelligence must never
    // become permanent MP when it is removed.
    function repairCareerMpFloor(){
      if(comparisonOnly||debugSession||s.checkpoint||!levels?.mpFloor)return;
      const expanded=expandedGrowth(),job=s.heroCareer?.job||'hero';
      if(heroLevel()>1&&levels.growsMP(job)){
        const c=heroCap().slice(),floor=levels.mpFloor(job,c[3],c[6],expanded);
        if(floor>c[6]){c[6]=floor;s.heroGrowthStats=c;delete s.heroSeedMods;}
      }
      if(guild){
        const snap=guild.snapshot();let changed=false;
        for(const row of snap.roster){
          if(row.level<=1||!levels.growsMP(row.job))continue;
          const next=levels.mpFloor(row.job,row.stats.int,row.stats.maxMp,expanded);
          if(next>row.stats.maxMp){row.stats.maxMp=next;changed=true;}
        }
        if(changed)setGuild(snap);
      }
    }
    function loadBook(book,fromTitle=false){
      clearFieldInvisibility();
      abyssEpilogueScene=null;hopeVision=null;splitHeroDir='down';staffForm=null;assaram=null;arenaVisit=null;innWallet=false;
      const d=book.data;setBookSpeed(d.battleSpeed);fieldGlow=null;s.heroCareer=cleanHeroCareer(d.heroCareer);s.sneakSteps=boundedSneak(d.sneakSteps);s.fieldRescue=globalThis.DQ3FieldRescue?.restore(d.fieldRescue)||[];s.fieldRescueClaims=globalThis.DQ3FieldRescue?.restoreClaims(d.fieldRescueClaims,s.fieldRescue)||[];
      expectedBookRaw=book.raw;++bookSession;
      if(d.rotoTitle===true)s.rotoTitle=true;
      else delete s.rotoTitle;
      screenCut=null;samanaoEscort=null;fieldEncounterGrace=0;s.lastLevelUps=[];
      endingPlayer?.release();endingPlayer=null;
      dlg=walk=sequence=townCut=battle=registration=shop=stairsCut=restCut=sealCut=itemPanel=fieldPanel=chapterCut=rescuePose=rockMove=innCut=lateCut=olivia=boatTransit=null;mainReveal?.clear();panelReveal?.clear();clearInputs();
      discoveredJobs=new Set();
      if(Array.isArray(d.discoveredJobs))noteJobs(d.discoveredJobs);
      s.allstarCycle=globalThis.DQ3Allstars.cycle(d.allstarCycle??(d.allstarUnlocked===1023&&globalThis.DQ3Allstars.mask(quest?.restore(d.quest)?.riftWins)!==1023?2:1));
      s.allstarUnlocked=globalThis.DQ3Allstars.mask(d.allstarUnlocked)|globalThis.DQ3Allstars.mask(quest?.restore(d.quest)?.riftWins);
      s.allstarSecretUnlocked=globalThis.DQ3Allstars.restoreSecret(d.allstarSecretUnlocked,d.party.roster);
      setGuild(d.party);noteCareer(s.heroCareer);
      s.growthBooks=growthBooks?.restoreRecord(d.growthBooks,['hero',...guild.snapshot().roster.map(x=>x.id)]);
      masteryRecord=jobMastery?.restore(d.masteryRecord,['hero',...guild.snapshot().roster.map(x=>x.id)])??Object.create(null);
      for(const wins of Object.values(masteryRecord))noteJobs(Object.keys(wins));
      const {gold,hp,mp,experience,items,crowTrace}=d.hero;
      const loadedQuest=quest?.restore(d.quest)||{};
      // Only reconcile a real adventure book, and defer disk writes to the next normal save.
      const loadedMedals=(!comparisonOnly&&!debugSession)?medals?.recoverBossMedals(d.monsterMedals,loadedQuest,d.rotoTitle===true):medals?.restore(d.monsterMedals);
      Object.assign(s,{gold,revivalOrigin:validRevivalOrigin(d.revivalOrigin)?d.revivalOrigin:validRevivalOrigin(d.origin)?d.origin:'king',pachisiClaims:globalThis.DQ3Pachisi?.claims(d.pachisiClaims),monsterMedals:loadedMedals,casinoCoins:counters?.normalize(d.casinoCoins)??0,hp,mp,experience,items,heroGrowthStats:validGrowthStats(d.hero.growthStats,loadedQuest.growthUnlocked===true)?d.hero.growthStats.slice():undefined,heroSeedMods:globalThis.DQ3FieldStatItems?.restore(d.hero.seedMods),reserveBag:reserve?.restore(d.reserveBag)||[],vault:globalThis.DQ3FieldVault?.normalize(d.vault),vaultMerchantMigrated:d.vaultMerchantMigrated===true,vaultPending:cleanVaultPending(d.vaultPending),equipment:Array.isArray(d.hero.equipment)?d.hero.equipment.filter(i=>typeof i==='string'&&items.includes(i)).slice(0,8):initialEquipment.filter(i=>items.includes(i)),condition:d.hero.condition??null,equippedSlots:Array.isArray(d.hero.equippedSlots)?d.hero.equippedSlots.filter(i=>Number.isInteger(i)&&i>=0&&i<items.length):undefined,quest:loadedQuest,complete:true,
        aboard:false,checkpoint:false,escapeAnchor:null,visited:restoreReturnVisits(d.hero.visited,d.origin),flags:{audience:true,reward:true,wake:true,stairs:true,departed:true,escorted:true,travelClothes:true,crowTrace},
        goal:'開発版の記録から再開'});
      repairCareerMpFloor();
      if(!comparisonOnly&&!debugSession&&s.quest.orochiCaveWon&&!s.quest.orochiSwordClaimed&&hasOrochiSword())s.quest.orochiSwordClaimed=true;
      if(!comparisonOnly)repairOwnedShips();
      if(s.quest.shipBattle)s.quest.shipBattle=null;
      s.quest.fieldDoors=[];
      s.prisonOrtegaKeyOpened=false;
      const prehistoricSave=s.quest.thirdWorldUnlocked?ancient?.savedLocation(d.origin):null;
      if(prehistoricSave){
        s.layer='lower';setScene(prehistoricSave.room,prehistoricSave.pos,'up');
      }else if(d.origin==='riftShrine'&&rift?.ready(s.quest)){s.layer='lower';setScene(rift.shrine,[10,17],'up');}
      else if(validRevivalOrigin(d.origin)){const [room,pos,layer]=revivalPlaces[d.origin];s.layer=layer;if(['king','isis','romaria','edinbear','samanao'].includes(d.origin)){s.quest.fieldClock=0;s.quest.overworldNight=false;}setScene(room,pos,'up');}
      else {setScene('town',[2,11],'up');s.flags.luidaInterior=true;}
      if(fromTitle&&validRevivalOrigin(d.origin))royalContinue(d.origin);
      emit();draw();return true;
    }
    const special=(key,fallback,more={})=>({...((globalThis.DQ3_NPC_DATA?.special||{})[key]||{lines:fallback}),...more});
    function motherMorning(){
      say('motherMorning',()=>{s.goal='さあ　いってらっしゃい';},[
        special('motherMorning',['＊「おはよう！','あさですよ　ああああや。','さあ　いってらっしゃい。'],{wait:true,blink:true})
      ]);
    }
    function beginMotherRest(night){
      restCut={age:0,night,lead:night?62:0};s.mode='rest';s.goal='じたくで　ひとやすみ';clearInputs();emit();
    }
    const ortegaBladePending=()=>s.rotoTitle&&!s.checkpoint&&ice&&s.quest.iceSwordTaken&&!s.quest.rubissBlessed&&hasFieldItem(ice.sword);
    function motherRevival(night=false){
      if(!s.quest.ortegaRevived)return false;
      const status=ortegaFamilyStatus(),split=s.quest.abyssSplitHero===true;
      const pages=[];
      if(split)pages.push(['＊「あのこは　とても　おだやかに','　　くらしているわ。'],['　　おうさまが　よくして','　　くださるの。しんぱいないわ。'],['　　ふたりとも　わたしの','　　たいせつな　こどもですよ。']);
      if(status==='home')pages.push(['＊「おとうさんが　かえってきて','　　くれたの。こんな　うれしい','　　ことは　ないわ。']);
      else if(status==='party')pages.push(['＊「おとうさんを　よろしくね。','　　ふたりとも　ぶじで','　　かえってくるのよ。']);
      else pages.push(['＊「おとうさんは　いま','　　ルイーダのみせに　いるの。','　　また　かおを　みせてね。']);
      // Preserve the father's unique Rubiss blade event even if the hidden
      // companion has already been registered, including later cycles.
      const canBless=status==='party'&&ortegaBladePending()&&fieldParty().some(a=>a.id==='allstar-secret-3'&&a.hp>0);
      if(canBless)pages.push(['　　そのけんを　おとうさんに','　　みせてごらんなさい。']);
      else if(status==='reserve'&&ortegaBladePending())pages.push(['　　そのけんを　おとうさんにも','　　みせてあげてね。']);
      else pages.push(['　　さあ　やすんでいきなさい。']);
      say('ortega-family-mother:'+status,canBless?ortegaHome:()=>beginMotherRest(night),pages);return true;
    }
    function motherStubbornGift(night=false){
      if(comparisonOnly||s.checkpoint||debugSession||!s.flags.audience||!s.complete||(s.quest.motherReturnCount||0)<3||s.quest.motherStubbornBookClaimed)return false;
      const book='がんこもののしょ',receipt=grantEventAward(book);
      if(!receipt){say('mother-stubborn-book-full',()=>beginMotherRest(night),[['＊「あなたに　わたしたい　ほんが','　　あるの。でも　もちものが','　　いっぱいね。'],['　　また　とりに　いらっしゃい。']]);return true;}
      s.quest.motherStubbornBookClaimed=true;
      say('mother-stubborn-book',()=>{if(night){if(motherRevival(true))return;say('npc:1466',()=>beginMotherRest(true),aliahanNightText[1466].map(lines=>({lines,blink:true})));}else motherVisit();},[
        ['＊「おとうさんも　がんこな','　　ひとだったわ。'],['　　これは　おとうさんが','　　たいせつに　していた　ほんよ。','　　あなたに　あげましょう。'],receipt
      ]);return true;
    }
    function motherVisit(){
      if(!s.flags.audience){say('reminder');return;}
      if(motherStubbornGift(false))return;
      if(motherRevival(false))return;
      if(s.quest.abyssSplitHero){
        say('abyss-split-mother',()=>beginMotherRest(false),[
          ['＊「おかえりなさい。','　　あのこは　とても　おだやかに','　　くらしているわ。'],
          ['　　おうさまが　よくして','　　くださるの。しんぱいないわ。'],
          ['　　ふたりとも　わたしの','　　たいせつな　こどもですよ。','　　あなたも　やすんでいきなさい。']
        ]);return;
      }

      if((s.quest.f60cb&128)&&!s.quest.ortegaRevived){say('npc:1648',()=>beginMotherRest(false),aliahanBaramosText[1648]);return;}

      say('motherWelcome',()=>beginMotherRest(false),[
        special('motherWelcome',['＊「おかえりなさい','わたしのかわいい　ああああ。'],{blink:true}),
        special('motherRest',['わたしのかわいい　ああああ。','＊「さぞや　つかれたでしょう。','さあ　もう　おやすみ。'],{carry:true,wait:false})
      ]);
    }
    function royalContinue(origin){
      const queen=origin==='isis',name=guild?.snapshot().hero?.name||'ああああ';
      const dismiss=()=>{
        if(queen){say('npc:1729',null,[{lines:['＊「たびのぶじを　いのっていますわ。'],blink:true}]);return;}
        // Continuing a recorded book is not the crown commission conversation.
        // Keep the one-time request on the king's normal interaction path.
        say('npc:1712',null,[{lines:['＊「では　ゆくがよい！',name+'よ！'],blink:true,wait:true}]);
      };
      const xp=()=>say(queen?'npc:1726':'npc:1709',dismiss,fieldParty().map(member=>{
        const person=member.name||'ゆうしゃ',remain=fullWidth(levels?.next(growthExperienceJob(member),member.experience,expandedGrowth())??0);
        if(member.level>=levels.limitFor(expandedGrowth()))return {lines:['＊「'+person+'は　もう','　　じゅうぶんに　つよい！'],blink:true};
        return {lines:['＊「'+person+'が　つぎのレべルに','なるには　あと'+remain+'の',queen?'けいけんが　ひつようです。':'けいけんが　ひつようじゃ'],blink:true};
      }));
      say(queen?'npc:1731':'npc:1714',xp,[{lines:[queen?'＊「よくぞ　もどられました。':'＊「よくぞ　もどった！'],blink:true}]);
    }
    // Ending a successfully recorded journey releases the active session,
    // never the persisted adventure book. The host already owns the FC title.
    function quitRecordedJourney(){
      if(!mayWriteBook()||bookStore.inspect(slot).state!=='ready')return;
      ++bookSession;slot=null;expectedBookRaw=undefined;paused=true;clearInputs();
      s.mode='title';s.event=null;s.page=-1;s.referenceFrame=null;
      opt.onReturnTitle?.();emit();
    }
    function savedContinue(){
      say('saved-continue',yes=>{
        if(!yes)say('saved-farewell',quitRecordedJourney,[{lines:['＊「では　しばし　やすむがよい。','　　また　あおう！」'],blink:true}]);
      },[{lines:['＊「また　すぐに','　　たびだつ　つもりか？」'],choice:true}]);
    }
    function isisQueen(skipGreeting=false){
      s.revivalOrigin='isis';
      const data=campaign?.data.messages||{};
      const pages=(id,choice=false)=>(data[id]||[]).map((lines,i,all)=>({lines,blink:true,choice:choice&&i===all.length-1}));
      const twice=recorded=>say('npc:1728',yes=>say(yes?'npc:1729':'npc:1730',!yes&&recorded?quitRecordedJourney:null,pages(yes?1729:1730)),pages(1728,true));
      const save=()=>say('npc:1727',yes=>{
        if(!yes){if(skipGreeting)say('npc:1729',null,pages(1729));else twice(false);return;}
        if(!guild)setGuild();
        if(writeSave(guild.snapshot(),'isis'))say('npc:1699',()=>twice(true),pages(1699));
        else say('saveUnavailable',()=>twice(false),[['このブラウザでは','記録を保存できませんでした。']]);
      },pages(1727,true));
      const levelsPage=()=>say('npc:1726',save,fieldParty().map(member=>{
        const name=member.name||'ゆうしゃ';
        if(member.level>=levels.limitFor(expandedGrowth()))return {lines:['＊「'+name+'は　もう','じゅうぶんに　つよい！'],blink:true};
        const remain=fullWidth(levels?.next(growthExperienceJob(member),member.experience,expandedGrowth())??0);
        return {lines:['＊「'+name+'が　つぎのレべルに','なるには　あと'+remain+'の','けいけんが　ひつようです。'],blink:true};
      }));
      if(skipGreeting)levelsPage();else say('npc:1725',levelsPage,pages(1725));
    }
    function kingLater(origin='king',continueJourney=null,skipGreeting=false,afterRecord=null,defeat=false){
      if(validRevivalOrigin(origin))s.revivalOrigin=origin;
      const goodbye=(yes,recorded)=>{
       if(yes&&afterRecord){afterRecord();return;}
       if(yes&&continueJourney){continueJourney();return;}
       if(yes&&origin==='samanao'){say('npc:1736',null,globalThis.DQ3SamanaoQuest.nativeSpeech[1736]);return;}
       say(yes?'npc:1712':'npc:1713',!yes&&recorded?quitRecordedJourney:null,[
        special(yes?'kingGo':'kingPause',yes?['＊「では　ゆくがよい！','ああああよ！']:['＊「では　しばし　やすむがよい！','また　あおう！　ああああよ！'],
          {carry:true,blink:yes,wait:yes,autoFrames:80})
       ]);
      };
      const go=recorded=>!recorded&&afterRecord?afterRecord():say('npc:1711',yes=>goodbye(yes,recorded),[
        special(recorded?'kingTravelAfterSave':'kingTravelAfterNoSave',['＊「どうじゃ？　また　すぐに','たびだつ　つもりか？'],{choice:true,carry:true})
      ]);
      const save=()=>say('npc:1710',yes=>{
        if(!yes){
          if(defeat){if(origin==='king')say('npc:1717',null,[{lines:['＊「そなたのちち　オルテガのなを','　　けがさぬようにな！','　　では　ゆけ　ああああよ！'],carry:true,blink:true,wait:true}]);else goodbye(true,false);return;}
          go(false);return;
        }
        if(!guild)setGuild();
        if(writeSave(guild.snapshot(),origin))say('kingSaved',()=>go(true),[
          special('kingRecorded',['しかと　きろくしたぞよ。'],{carry:true,blink:true})
        ]);
        else say('saveUnavailable',()=>go(false),[['このブラウザでは','記録を保存できませんでした。']]);
      },[special('kingSave',['＊「そなたらの　たびのせいかを','この　ぼうけんのしょに','きろくしても　よいかな？'],{choice:true})]);
      const expPage=()=>{
        const party=fieldParty();
        const pages=party.map(member=>{
          const name=member.name||'ゆうしゃ';
          if(member.level>=levels.limitFor(expandedGrowth()))return {lines:['＊「'+name+'は　もう','　　じゅうぶんに　つよい！'],blink:true};
          const remaining=levels?.next(growthExperienceJob(member),member.experience,expandedGrowth())??0;
          const lines=['＊「'+name+'が　つぎのレべルに','　　なるには　あと'+fullWidth(remaining)+'の','　　けいけんが　ひつようじゃ'];
          if(party.length===1&&member.id==='hero'&&name==='ああああ'&&s.experience===0)return special('kingXP',lines,{blink:true});
          return {lines,blink:true};
        });
        say('npc:1709',save,pages);
      };
      if(skipGreeting||origin==='ladatorm'||origin==='romaria'){expPage();return;}
      if(origin==='dama'){say('npc:1734',expPage,campaign?.data.messages[1734]||[['＊「ダーマのしんでんに','よくぞきた！']]);return;}
      const sailing=origin==='king'&&!defeat?aliahanShipSpeech('king'):null;if(sailing){say('aliahan-ship:king',expPage,sailing);return;}
      say('npc:1708',expPage,[special('kingReturnGreeting',['＊「よくぞ　きた！','わがアりアハンの　ゆうかんなる','わかものよ！'],{blink:true})]);
    }
    const chapterTracks={
      bluePriest:{coords:[...[11,10,9,8,7,6,5,4,3].map(y=>[14,y]),[15,3]],actor:'priest',frames:16,delay:15},
      nordLead:{coords:[[39,6],[40,6],[41,6],[41,5],[42,5],[43,5],[44,5],[45,5],[45,6],[46,6],[46,7],[47,7],[47,8],[48,8],[48,9],[48,10],[49,10],...[11,12,13,14,15,16,17,18,19,20,21].map(y=>[49,y])],frames:16,delay:40,after:'nordArrive'},
      nordChip:{coords:[[49,21],[49,20],[49,19],[49,20],[49,21]],frames:32,delay:5,hold:300,after:'nordOpened'},
      nordClear:{coords:[[49,21],[50,21]],frames:16,delay:12,after:'nordClear'}
    };
    // FC Rev0A bank 12 script $24: one step out, then the reunion line.
    const rescueEntry=[
      [0,16,24,'left',6,25,'right'],[16,15,24,'left',7,25,'right']
    ];
    // Script $25: ten movement/turn beats ending face-to-face.
    const rescueDance=[
      [0,15,24,'left',7,25,'right'],
      [16,14,24,'left',7,24,'up'],[32,13,24,'left',8,24,'right'],
      [48,13,25,'down',9,24,'right'],[64,12,25,'left',10,24,'right'],
      [80,12,24,'up',10,25,'down'],[96,13,24,'right',9,25,'left'],
      [112,13,25,'down',9,24,'up'],[128,12,25,'left',10,24,'right'],
      [144,12,25,'right',10,25,'down'],[160,12,25,'right',10,25,'left']
    ];
    // Script $26: the two turn toward the player before thanking them.
    const rescueFacing=[[0,12,25,'down',10,25,'down']];
    const rescueOutward=Array.from({length:12},(_,i)=>[i*16,12,25-i,'up',10,25-i,'up']);
    const rescuePauses={first:[rescueEntry[0]],reunion:[rescueEntry.at(-1)],
      middle:[rescueDance.at(-1)],thanks:rescueFacing};
    const rescueTracks={
      'baharata-free-captives':{pose:'first',track:rescueEntry,after:'baharataReunion',hold:'reunion'},
      'baharata-reunion-dance':{pose:'reunion',track:rescueDance,after:'baharataThanks',hold:'middle'},
      'baharata-face-hero':{pose:'middle',track:[[0,12,25,'down',10,25,'down'],[16,12,25,'down',10,25,'down']],after:'baharataGratitude',hold:'thanks'},
      'baharata-outward':{pose:'thanks',track:rescueOutward}
    };
    function rescueActors(){
      const q=chapterCut;
      const track=q?.actor==='rescue'?q.track:rescuePauses[rescuePose];
      const age=q?.actor==='rescue'?q.age:0;
      let after=track.findIndex(v=>v[0]>age);
      if(after<0)after=track.length;
      const cur=track[after-1]||track[0],next=track[after];
      return [5,6].map((slot,i)=>{
        const off=1+i*3,src=actorRows.r178?.find(v=>v.slot===slot);
        const dx=next?next[off]-cur[off]:0,dy=next?next[off+1]-cur[off+1]:0;
        const t=next?Math.max(0,Math.min(1,(age-Math.max(cur[0],next[0]-16))/16)):0;
        return {id:'rescue:'+slot,sprite:src?.sprite,x:cur[off]+t*dx,y:cur[off+1]+t*dy,
          dir:t>0?next[off+2]:cur[off+2],phase:(dx||dy)&&t>0&&t<.5?1:0,solid:false};
      });
    }
    function startChapterCut(track){
      if(track==='orochi-escape'&&s.room==='r187'){
        chapterCut={actor:'orochi-escape',age:0,end:32};
        s.mode='sequence';clearInputs();emit();return true;
      }
      if(track==='baharata-kandar-leaves'&&s.room==='r178'){
        // Rev0A bank 12 $28: slots 4, 7, 8 move two tiles north together.
        const cast=npcs().filter(n=>[4,7,8].includes(n.slot));
        chapterCut={actor:'baharata-kandar',cast,age:0,end:32};
        s.mode='sequence';clearInputs();emit();return true;
      }
      if(track==='baharata-gupta-leaves'&&s.room==='r14'){
        const start=shipQuest.PLACES.townGupta,exit=[0,12];
        const source=(actorRows.r14||[]).find(a=>a.x===start[0]&&a.y===start[1]&&
          (regionalNight(s.room)?a.phase==='night':a.phase!=='night'))||(actorRows.r14||[]).find(a=>a.x===start[0]&&a.y===start[1]);
        // Route over the FC village paths to the original west exit, not
        // through buildings or the stationary hero. Residents may turn in place.
        const blocked=new Set(npcs().filter(a=>a.solid!==false).map(a=>a.x+','+a.y));blocked.add(s.x+','+s.y);
        const route=(avoid)=>{
          const queue=[[start]],seen=new Set([start.join(',')]),moves=[[-1,0],[0,-1],[1,0],[0,1]];
          for(let i=0;i<queue.length;i++){
            const path=queue[i],[x,y]=path.at(-1);if(x===exit[0]&&y===exit[1])return [...path,[-1,12]];
            for(const [dx,dy] of moves){const nx=x+dx,ny=y+dy,key=nx+','+ny;
              if(nx<0||ny<0||nx>=room().w||ny>=room().h||seen.has(key)||avoid.has(key)||!walkable(nx,ny))continue;
              seen.add(key);queue.push([...path,[nx,ny]]);
            }
          }
          return null;
        };
        const coords=route(blocked)||route(new Set([s.x+','+s.y]));
        if(!source||!coords)return false;
        chapterCut={actor:'gupta',sprite:source.sprite,coords,frames:16,age:-12,i:0,dir:source.dir};
        s.mode='sequence';s.goal='グプタを　みおくる';clearInputs();emit();return true;
      }
      if(rescueTracks[track]&&s.room==='r178'){
        const config=rescueTracks[track];rescuePose=config.pose;
        chapterCut={...config,actor:'rescue',age:0,end:config.track.at(-1)[0]};
        s.mode='sequence';s.goal='ふたりが　ろうやから　でる';clearInputs();emit();return true;
      }
      const config=chapterTracks[track];if(!config)return false;
      chapterCut={...config,age:-(config.delay||0),i:0,actor:config.actor||'nord',dir:track==='nordLead'?'up':'down'};
      s.mode='sequence';s.goal=config.actor==='priest'?'しんかんを　まつ':'ノルドを　まつ';clearInputs();emit();return true;
    }
    function startKandataCut(key){
      const tower=globalThis.DQ3FirstKandata,scene=tower?.scene(key);
      if(!scene||scene.room!==s.room)return;
      chapterCut={actor:'kandata',scene,age:0,base:tower.actors(s.room,s.quest,actorRows[s.room]||[])};
      s.mode='sequence';clearInputs();emit();
    }
    function tickChapterCut(){
      const q=chapterCut;
      if(q.actor==='orochi-escape'){
        inputs.length=0;
        if(++q.age===20)sound('travel-door');
        if(q.age<q.end)return;
        chapterCut=null;s.mode='walk';emit();return;
      }
      if(q.actor==='baharata-kandar'){
        inputs.length=0;if(++q.age<q.end)return;
        chapterCut=null;s.mode='walk';doQuest('baharataKandarDeparted');emit();return;
      }
      if(q.actor==='kandata'){
        inputs.length=0;q.age++;
        for(const t of q.scene.tracks)if(q.age===t.at)sound(t.cue);
        if(q.age<q.scene.end)return;
        chapterCut=null;s.mode='walk';doQuest(q.scene.after);emit();return;
      }
      if(q.actor==='rescue'){
        inputs.length=0;if(++q.age<q.end)return;
        chapterCut=null;s.mode='walk';rescuePose=q.hold||null;
        if(q.after)doQuest(q.after);else s.goal='ふたりを　たすけた';emit();return;
      }
      const a=q.coords[q.i],b=q.coords[q.i+1];
      if(q.age<0){q.age++;return;}
      if(!b){
        if((q.hold||0)>0){q.hold--;return;}
        chapterCut=null;s.mode='walk';if(q.actor==='gupta'){sound('stairs');s.goal='グプタは　まちを　でた';emit();return;}if(q.after)doQuest(q.after);
        if(!q.after||q.after==='nordArrive')s.goal=q.actor==='priest'?'しんかんに　ついていく':'ノルドの　あとをおう';emit();return;
      }
      q.dir=b[0]>a[0]?'right':b[0]<a[0]?'left':b[1]>a[1]?'down':'up';
      if(++q.age>=q.frames){q.i++;q.age=0;}inputs.length=0;
    }
    const reserveQuestItems=()=>reserve?.restore(s.reserveBag)||[];
    const inReserve=item=>typeof item==='string'&&reserveQuestItems().some(row=>row.item===item);
    const ownsFieldItem=item=>!!item&&(fieldParty().some(row=>row.items.includes(item))||inReserve(item));
    // FC Rev0A: four isolated mountain tiles surround the upper world's
    // (123,76) forest. The lower-world same-coordinate event is a documented
    // FC quirk (Rimuldar NE). Normal play has additional storage; possession
    // means a leaf anywhere in the adventure book, not just active pockets.
    const worldTreeLeaf='せかいじゅのは';
    function hasWorldTreeLeaf(currentParty=fieldParty()){
      if(currentParty.some(row=>row.items?.includes(worldTreeLeaf)))return true;
      if(comparisonOnly)return false;
      const active=new Set(currentParty.map(row=>row.id));
      if(!active.has('hero')&&s.items?.includes(worldTreeLeaf))return true;
      if(guild?.snapshot()?.roster.some(row=>!active.has(row.id)&&row.items?.includes(worldTreeLeaf)))return true;
      return inReserve(worldTreeLeaf)||!!s.vault?.items?.includes(worldTreeLeaf)||!!s.vaultPending?.includes(worldTreeLeaf);
    }
    function hasOrochiSword(){
      const item='くさなぎのけん';
      return s.items?.includes(item)||guild?.snapshot()?.roster.some(row=>row.items?.includes(item))||
        inReserve(item)||!!s.vault?.items?.includes(item)||!!s.vaultPending?.includes(item);
    }
    function worldTreeZenithSearch(){
      if(comparisonOnly||!s.complete||s.checkpoint||s.aboard||airborne())return false;
      const tree=globalThis.DQ3WorldTree,c=tree?.zenithChest(s);
      if(!c)return false;
      const claims=()=>tree.zenithClaims(s.quest);
      if(claims().includes(c.id)){say('zenith-tree-empty',null,[['たからばこは　からっぽだ。']]);return true;}
      const mark=()=>{if(claims().includes(c.id))return false;s.quest.zenithTreeClaims=[...claims(),c.id];return true;};
      const noRoom=()=>say('zenith-tree-full',null,[['これいじょう　どうぐを','もてない。']]);
      const give=()=>{
        if(claims().includes(c.id))return;
        const rows=fieldParty(),who=rows.find(row=>row.items.length<8);
        if(who){who.items.push(c.item);if(applyFieldParty(rows)&&mark()){say('zenith-tree-receipt',null,[eventItemReceipt(c.item,who.name),...c.lore]);return;}}
        if(offerReceiveReserve(c.item,{onCommit:()=>{if(!mark())return false;say('zenith-tree-receipt',null,[eventItemReceipt(c.item,'reserve'),...c.lore]);return true;},onDecline:noRoom,announce:false}))return;
        noRoom();
      };
      say('zenith-tree-found',give,[{lines:['たからばこを　あけた！','なかには　'+c.item+'！']}]);
      return true;
    }
    function worldTreeLeafSearch(){
      if(!s.complete||s.checkpoint||s.aboard||airborne())return false;
      const tree=globalThis.DQ3WorldTree,opened=!comparisonOnly&&tree?.unlocked(s.quest);
      const leaf=opened&&tree?.isLeaf(s);
      const old=!opened&&['surface','lower'].includes(s.room)&&s.x===123&&s.y===76;
      if(!leaf&&!old)return false;
      const leader=fieldParty()[0]?.name||'ああああ';
      const examined=leader+'は　あしもとを　しらべた。';
      if(hasWorldTreeLeaf()){
        say('worldTreeLeaf-empty',null,[[examined,'しかし　なにも　みつからなかった！']]);return true;
      }
      const give=()=>{const rows=fieldParty(),who=rows.find(a=>a.items.length<8);
        if(who&&!hasWorldTreeLeaf()){
          who.items.push(worldTreeLeaf);
          if(applyFieldParty(rows)){
            say('worldTreeLeaf-received',null,[eventItemReceipt(worldTreeLeaf,who.name)]);return;
          }
        }
        if(offerReceiveReserve(worldTreeLeaf,{onCommit:()=>true,onDecline:()=>say('worldTreeLeaf-full',null,[['これいじょう　どうぐを','もてない。']])}))return;
        say('worldTreeLeaf-full',null,[['これいじょう　どうぐを','もてない。']]);
      };
      say('worldTreeLeaf-found',give,[[examined,'なんと　'+worldTreeLeaf+'を　みつけた！']]);
      return true;
    }

    function settleReserveQuest(before,after){
      const left=(after||[]).slice(),bag0=reserveQuestItems();
      let bag=bag0;
      for(const item of before){
        const j=left.indexOf(item);
        if(j>=0){left.splice(j,1);continue;}
        const take=reserve?.take(bag,item);if(!take?.ok)return null;
        bag=take.bag;
      }
      for(const item of left){
        const added=reserve?.receive(bag,item,{allowImportant:true});if(!added?.ok)return null;
        bag=added.bag;
      }
      return bag;
    }
    const shortcutDoorAfter=new Set(['commitFieldDoor','nordDoor','bahDoor','checkpointDoor','blueDoor','blueTemple','openLowerPortDoor']);
    function facingTimeDoor(){
      if(comparisonOnly||s.checkpoint||s.aboard||!D[s.dir])return null;
      const [dx,dy]=D[s.dir],timeVault=globalThis.DQ3TimeVaults,v=timeVault?.gateAt(s.room,s.x+dx,s.y+dy);
      if(v&&timeVault.visibleGate(s.quest,v)&&!timeVault.opened(s.quest,v))return {vault:true,d:v};
      if(!rift?.ready(s.quest)||s.quest.riftTimeKeyGranted!==true)return null;
      const d=rift.gateAt(s.room,s.x+dx,s.y+dy);
      return d&&!rift.gateOpen(s.quest,d)?{vault:false,d}:null;
    }
    function useTimeDoor(fromPanel=false){
      const d=facingTimeDoor();if(!d)return false;
      // Like native locks: an unsuccessful shortcut falls through to the
      // ordinary command menu. Successful unlocks use the normal door sound.
      if(!rift?.ready(s.quest)||!hasFieldItem(rift.timeKey))return false;
      if(d.vault?globalThis.DQ3TimeVaults?.open(s.quest,d.d):rift.openTimeDoor(s.quest,d.d)){
        if(fromPanel)closeFieldPanel(false);
        sound('door-open');emit();return true;
      }
      return false;
    }
    function tryDoorShortcut(){
      if(useTimeDoor())return true;
      const keys=globalThis.DQ3FieldKeys;
      if(s.mode!=='walk'||!keys||!nativeData()||s.aboard||!D[s.dir])return false;
      const owned=fieldParty().flatMap(({id,items})=>items.map(item=>({owner:id,item,rank:keys.itemRank(item)})))
        .concat(reserveQuestItems().map(({item})=>({owner:'reserve',item,rank:keys.itemRank(item)})))
        .filter(k=>k.rank>=0).sort((a,b)=>a.rank-b.rank);
      const tried=new Set();
      for(const {item,owner} of owned){
        if(tried.has(item))continue;
        tried.add(item);
        if(doQuest('use',{item,owner,quickKey:true}))return true;
      }
      return false;
    }
    // Event receipts are based on committed inventory, not a scripted
    // promise or a status-bar goal. Keep the actual carrier/ふくろ destination.
    const itemReceiptCue='chest-open';
    const compactReceiptText=lines=>lines.join('').replace(/[\s　]/gu,'');
    const itemAnnounced=(text,item)=>['をてにいれた','をうけとった','をみつけた','をもらった','をふくろにいれた'].some(end=>text.includes(compactReceiptText([item])+end));
    const eventItemReceipt=(item,carrier)=>{
      const label=String(item).replaceAll('ラーのかがみ\u2060','ラーのかがみ'),line=label+'を　てにいれた！';
      return {lines:carrier==='reserve'?[label+'を','ふくろに　いれた。']:
        [...(carrier?[carrier+'は']:[]),...(Array.from(line).length>20?[label+'を','てにいれた！']:[line])],
        cue:itemReceiptCue,blink:true};
    };
    // The active formation is only a view of the owned inventory. A trial,
    // temporary solo visit or party change must not look like a new award.
    // Count the hero even if absent, the whole roster, and both storage
    // systems. merchantRecord is historical metadata; its belongings are
    // already represented in the vault/overflow after departure.
    const receiptItemKey=item=>globalThis.DQ3FieldVault?.normalize({items:[item]}).items[0]??item;
    function eventInventory(party=fieldParty()){
      const snap=guild?.snapshot(),members=new Map(party.map(a=>[a.id,a]));
      for(const a of snap?.roster||[])if(!members.has(a.id))members.set(a.id,a);
      if(!members.has('hero'))members.set('hero',{id:'hero',name:snap?.hero?.name||'ああああ',items:s.items});
      const row=(id,name,items,stacked=false)=> {
        const counts=new Map(),labels=new Map();
        for(const entry of items||[]){
          const item=stacked?entry.item:entry,n=stacked?entry.count:1;
          const key=receiptItemKey(item);counts.set(key,(counts.get(key)||0)+n);labels.set(key,item);
        }
        return {id,name,counts,labels};
      };
      const rows=[...members.values()].map(a=>row(a.id,a.name,a.items));
      rows.push(row('reserve','reserve',reserve?.restore(s.reserveBag),true));
      rows.push(row('vault',null,s.vault?.items),row('vaultPending',null,s.vaultPending));
      return rows;
    }
    function eventItemDiff(before,after){
      const total=rows=>rows.reduce((acc,row)=>{for(const [item,n] of row.counts)acc.set(item,(acc.get(item)||0)+n);return acc;},new Map());
      const previous=total(before),current=total(after),gained=[];
      for(const [key,n] of current){
        if(n<=(previous.get(key)||0))continue;
        const carrier=after.find(a=>(a.counts.get(key)||0)>(before.find(b=>b.id===a.id)?.counts.get(key)||0));
        if(carrier)gained.push({item:carrier.labels.get(key)||key,carrier:carrier.name||null});
      }
      return gained;
    }
    function doQuest(kind,extra={},reserveDecision=null){
      if(!quest)return false;
      if(kind==='answer'&&extra.question==='blueTrial'&&extra.yes&&!trialCandidate(fieldParty())){
        say('earthTrial-no-challenger',null,[['＊「まずは　からだを','　　やすめてくるがよい。」']]);return true;
      }
      // Do not consume the Zoma chest's claim while the unique leaf is
      // already stored elsewhere. Original research mode keeps its chest behavior.
      if(!comparisonOnly&&kind==='search'&&s.room==='r203'&&s.x===21&&s.y===19&&
         !s.quest.treasureClaims?.includes('r203:21,19')&&hasWorldTreeLeaf()){
        say('worldTreeLeaf-held',null,[['せかいじゅのはは','すでに　もっている。']]);return true;
      }
      const talking=kind==='talk';
      const storyItem=talking&&s.room==='r113'&&s.x===9&&s.y===7&&s.dir==='up'?shipQuest?.PEPPER:
        talking&&s.room==='r141'&&({'4,4':'right','6,4':'left','5,3':'down','5,5':'up'})[s.x+','+s.y]===s.dir?globalThis.DQ3SamanaoQuest?.STAFF:
        talking&&s.room==='r74'&&(extra.actorId==='r74actor1'||s.x===18&&s.y===4&&s.dir==='up')?'きんのかんむり':
        (talking||kind==='elfExchange')&&s.room==='r132'&&s.x===24&&s.y===7&&s.dir==='up'?'ゆめみるルビー':null;
      const reserveTradeNames=talking&&s.room==='r42'?reserveQuestItems().map(r=>r.item).filter(item=>['せいなるまもり','たいようのいし','あまぐものつえ'].includes(item)):[];
      const storyOwner=storyItem?(fieldParty().find(a=>a.items?.includes(storyItem))?.id||(inReserve(storyItem)?'reserve':null)):null;
      const active=fieldParty();
      // Search rewards may stay in dialogue for several pages. Pick the
      // first available carrier now, and let the existing callback keep it.
      // Explicit item owners (keys, trades, reserve) still take priority.
      const searchOwner=kind==='search'?active.find(a=>a.items?.length<8)?.id:null;
      const queenCarrier=kind==='awardLightOrb'&&s.room==='r35'?
        (active.find(a=>a.id===extra.owner&&a.items?.length<8)||active.find(a=>a.items?.length<8))?.id:null;
      const owner=queenCarrier||extra.owner||storyOwner||searchOwner||(guild&&!guild.snapshot().party.includes('hero')?guild.snapshot().party[0]:'hero');
      const bagItem=extra.item||extra.reserveStoryItem||storyItem;
      const bag=owner==='reserve'?(inReserve(bagItem)?[bagItem]:[]):owner==='hero'?s.items:active.find(a=>a.id===owner)?.items||[];
      const m=nativeData(),input={kind,owner,goldenClawsResearch:s.goldenClawsResearch,room:s.room,world:s.layer,oliviaPush:!!olivia,night:s.quest.overworldNight===true,airborne:airborne(),
        partyBags:Object.fromEntries(active.map(p=>[p.id,p.items])),
        partyRows:active.map(p=>({...p,slot:p.id==='hero'?-1:guild?.snapshot().roster.findIndex(a=>a.id===p.id)})),
        roomId:m?.id,roomType:m?.type,width:m?.w,height:m?.h,
        properties:m?.properties,outsideTile:m?.outside,rawTile:(x,y)=>nativeTile(x,y),
        orochiSwordOwned:kind==='search'&&s.room==='r187'&&s.quest.orochiCaveWon&&hasOrochiSword(),
        x:s.x,y:s.y,dir:s.dir,items:bag,nordFacing:kind==='use'&&bagItem===quest.LETTER&&nordInFront(),reserveTradeNames,party:guild?.snapshot().party||['hero'],aboard:s.aboard,...extra,reserveAward:reserveDecision?.item};
      const bird=ramia?.action(s.quest.ramia,input);
      const merchant=globalThis.DQ3MerchantQuest,partyRows=input.partyRows;
      const market=merchant?.action(s.quest,{...input,kind:kind==='answer'&&/^merchant/.test(input.question)?input.question:kind,party:partyRows});
      const marketResult=market?{...market,items:market.items||bag,answer:market.choice,afterExtra:{candidate:market.candidate,actor:input.actor}}:null;
      const birdResult=bird?{flags:{...s.quest,ramia:bird.ramia},items:bird.items||bag,message:bird.message,substitute:bird.substitute,after:bird.after,afterExtra:{actorId:input.actorId}}:null;
      const r=birdResult||marketResult||globalThis.DQ3PurpleOrb?.action(s.quest,input)
        ||globalThis.DQ3FirstKandata?.action(s.quest,input)
        ||globalThis.DQ3GreenSilver?.action(s.quest,input)
        ||globalThis.DQ3SamanaoQuest?.action(s.quest,input)
        ||globalThis.DQ3Endgame?.action(s.quest,input)
        ||globalThis.DQ3LowerRoute?.action(s.quest,input)
        ||globalThis.DQ3Baramos?.action(s.quest,input)
        ||globalThis.DQ3OrbQuest?.action(s.quest,input)||globalThis.DQ3LastKey?.action(s.quest,input)||shipQuest?.action(s.quest,input)||globalThis.DQ3Reeve?.action(s.quest,input)||(s.goldenClawsResearch&&globalThis.DQ3GoldenClawRoute?.action(s.quest,input))||globalThis.DQ3Treasure?.action(s.quest,input)||quest.action(s.quest,input)||globalThis.DQ3FieldKeys?.action(s.quest,input);
      if(!r||reserveDecision?.item&&r.reserveAwarded!==reserveDecision.item)return false;
      if(kind==='samanaoMirrorReveal'&&r.mirrorReveal&&fxEnabled){
        draw();
        // Carry the selected reserve item through both asynchronous callbacks.
        // Without it the reserve owner has an empty input bag at transformation.
        const args=owner==='reserve'?{owner,reserveStoryItem:bagItem}:{owner};
        beginScreenCut('samanaoMirror',
          ()=>doQuest('samanaoMirrorTransform',{...args,mirrorAnimating:true}),
          ()=>doQuest('samanaoMirrorSpeak',args));
        return true;
      }
      if(input.quickKey&&(r.denied||!(r.open===true||shortcutDoorAfter.has(r.after))))return false;
      const reserveRemoval=r.removeBagSlot?.id==='reserve'?r.removeBagSlot.index:null;
      const reserveChanged=owner==='reserve'||Array.isArray(r.bagUpdates?.reserve);
      const reserveAfter=owner==='reserve'?settleReserveQuest(bag,reserveRemoval!==null
        ?(r.items||bag).filter((_,i)=>i!==reserveRemoval):r.items||bag):
        reserveChanged?settleReserveQuest(reserveTradeNames,r.bagUpdates.reserve):null;
      if(reserveChanged&&!reserveAfter){if(input.quickKey)return false;fieldNotice(['ふくろに　いれられない。']);return true;}

      if(r.overflowItem&&!reserveDecision&&offerReceiveReserve(r.overflowItem,{
        onCommit:()=>doQuest(kind,extra,{item:r.overflowItem}),
        onDecline:()=>doQuest(kind,extra,{declined:true}),
        announce:false,allowImportant:r.allowImportantOverflow===true
      }))return true;
      // A valid awakening consumes the powder exactly once at the reveal,
      // never on the preceding colour transition. Keep the cursed actors and
      // area silence until that moment; resume the same native action after.
      if(kind==='noanielsWake'&&!extra.wakeAnimated&&fxEnabled&&!(s.quest.f60b7&4)&&(r.flags.f60b7&4)){
        const args={...extra,wakeAnimated:true};
        draw(); // capture the village after closing the item-use message
        beginScreenCut('noanielsWake',()=>doQuest(kind,args));
        return true;
      }
      // Complete the dawn scene while fully black: never remove Himiko,
      // the attendant, or expose the new chest on the visible old frame.
      if(['orochiDawn','samanaoDawn'].includes(kind)&&!extra.dawnAnimated&&fxEnabled&&(r.daybreak||r.dawn)){
        const args={...extra,dawnAnimated:true};
        draw();
        beginScreenCut('orochiDawn',()=>doQuest(kind,args));
        return true;
      }
      const receiptBefore=eventInventory(active);
      const needsActors=r.night===true||r.flags.f60ba!==s.quest.f60ba||r.flags.baharataStage!==s.quest.baharataStage||r.flags.baharataHeard!==s.quest.baharataHeard;
      const previous=s.quest;
      s.quest=r.flags;
      if(validRevivalOrigin(r.nativeRecordOrigin))s.revivalOrigin=r.nativeRecordOrigin;
      const doorFlags=['nordDoor','bahDoor1','bahDoor2','gateDoors','blueDoor','blueTemple','portDoor'];
      const openedDoor=(kind==='commitFieldDoor'&&r.open===true&&r.door?.length>0)
        ||(['nordDoor','bahDoor','checkpointDoor','blueDoor','blueTemple','openLowerPortDoor'].includes(kind)&&doorFlags.some(k=>!!r.flags[k]&&r.flags[k]!==previous[k]))
        ||(kind==='use'&&globalThis.DQ3FieldKeys?.itemRank(input.item)>=0&&['doorOpen','shrineDoor','caveDoors'].some(k=>!!r.flags[k]&&r.flags[k]!==previous[k]));
      // Only a real final-key unlock of the unnamed prisoner's own bars
      // qualifies; Abacum and the other cell's key do not unlock this story.
      if(!comparisonOnly&&!s.checkpoint&&s.room==='r69'&&kind==='commitFieldDoor'&&
         openedDoor&&!input.spellDoor&&globalThis.DQ3FieldKeys?.itemRank(input.item)===2&&
         r.door.some(([x,y,t])=>x===8&&y===5&&(t&31)===8))
        s.prisonOrtegaKeyOpened=true;
      if(openedDoor)sound('door-open');
      if(Number.isInteger(r.goldFound)&&r.goldFound>0){s.gold=Math.min(9999999,s.gold+r.goldFound);s.goal=fullWidth(r.goldFound)+'ゴールドを　てにいれた';}
      if(r.ghostShipUnlocked){staffForm=null;s.quest.ghost={at:[64,108],age:0,dir:'down'};}
      if(r.stopOliviaPush){olivia=null;if(walk?.olivia)walk=null;clearInputs();}
      if(r.oliviaPush){olivia={...r.oliviaPush,i:0};clearInputs();s.goal='ふねは　おしもどされる';emit();}
      if(r.oliviaCleared)s.goal='オリビアの　のろいが　とけた';
      if(r.fieldCue)sound(r.fieldCue);
      if(r.got){const acquired=globalThis.DQ3MerchantQuest?.action(s.quest,{kind:'acquire',item:r.got});if(acquired)s.quest={...s.quest,...acquired.flags};}
      if(reserveChanged)s.reserveBag=reserveAfter;
      if(owner!=='reserve'&&r.removeBagSlot){
        const {id,index}=r.removeBagSlot;
        const remove=globalThis.DQ3FieldInventory?.removeBagSlot;
        if(remove)applyFieldParty(fieldParty().map(row=>row.id===id?remove(row,index):row));
      }else if(owner==='hero'){if(!s.items.every((item,i)=>item===r.items[i]))s.equippedSlots=undefined;s.items=r.items;}else if(owner!=='reserve'&&JSON.stringify(r.items)!==JSON.stringify(bag))bagRows(owner,r.items);
      if(r.night)s.quest.fieldClock=151;
      if(r.daybreak||r.dawn){s.quest.fieldClock=Number.isInteger(r.fieldClock)?r.fieldClock:0;s.quest.overworldNight=false;resetResidents();}
      if(r.bagUpdates)for(const [id,items] of Object.entries(r.bagUpdates))if(id!==owner&&id!=='reserve')bagRows(id,items);
      if(r.releaseMerchant&&guild){
        const team=guild.snapshot();
        team.party=team.party.filter(id=>id!==r.releaseMerchant);
        const pos=team.roster.findIndex(a=>a.id===r.releaseMerchant);
        if(pos>=0){s.quest.merchantRecord=team.roster[pos];team.roster.splice(pos,1);}
        fillVault(r.deposit?.items||s.quest.merchantRecord?.items,true);
        setGuild(team);fieldPartyVisual?.reset?.(s,displayParty());resetResidents();
      }
      if(r.boat&&s.layer==='lower')s.quest.lowerBoat=r.boat;
      if(r.pose)rescuePose=r.pose;if(needsActors||previous.orochiCaveWon!==s.quest.orochiCaveWon||previous.orochiInjured!==s.quest.orochiInjured||previous.orochiRevealed!==s.quest.orochiRevealed||r.resetActors||r.refreshActors||r.actorChange)resetResidents();
      if(r.trial&&guild){
        const team=guild.snapshot();
        if(r.trial==='solo')team.party=[trialCandidate(active)?.id||team.party[0]];
        else if(r.trial==='restore'&&Array.isArray(r.ids)){
         const ids=new Set(['hero',...team.roster.map(a=>a.id)]);
         team.party=r.ids.filter(v=>ids.has(v));
         if(!team.party.includes('hero')&&s.rotoTitle!==true)team.party.unshift('hero');
         if(!team.party.length)team.party.push('hero');
        }
        setGuild(team);fieldPartyVisual?.reset?.(s,displayParty());resetResidents();
      }
      if(r.motion){
        rockMove=r.motion;
        walk={x:r.motion.player[0],y:r.motion.player[1],n:0,forced:false};emit();return true;
      }
      if(r.blocked){opt.onBlocked?.(s.dir,state());return true;}
      if(r.full){
        say('questFull',null,[['これいじょう　どうぐを','もてない。']]);return true;
      }
      if(r.eruption){
        const args=owner==='reserve'?{owner,reserveStoryItem:bagItem}:{owner};
        beginScreenCut('gaiaEruption',()=>doQuest(r.after,args));return true;
      }
      if(r.animation){sealCut={age:0,owner,item:bagItem};s.goal='ふういんを　とく';}
      const ids=(Array.isArray(r.message)?r.message:[r.message]).filter(i=>!(extra.spellDoor&&i===339));
      const packets=r.displayLines?r.displayLines.map(lines=>({lines,id:ids.includes(100)&&lines.some(line=>line.includes('たからばこを　あけた'))?100:null})):
         ids.flatMap(id=>(campaign.data.messages[id]||[]).map((lines,i)=>{
           const merchantSubject=[1486,1488,1489,1490].includes(id)&&typeof r.substitute==='string';
           const merchantName=r.merchantName||s.quest.merchant?.name||s.quest.merchantRecord?.name||'しょうにん';
           const vaseSubject=id===349&&r.substitute===globalThis.DQ3LastKey?.VASE;
           const trialSubject=[1569,1574].includes(id)&&s.room==='r15';
           const vaseUser=active.find(a=>a.id===owner)||active.find(a=>a.hp>0)||active[0];
           const adjusted=lines.map(line=>{const text=merchantSubject?line.replaceAll('ああああ',r.substitute):vaseSubject?line.replaceAll('ああああ',vaseUser?.name||'ああああ'):trialSubject?line.replaceAll('ああああ',trialCandidate(active)?.name||active[0]?.name||'ああああ'):line;
             return id>=1484&&id<=1508?text.replaceAll('{ED}',merchantName).replaceAll('アりアハン','アリアハン').replaceAll('レべル','レベル'):text;});
           return {lines:adjusted,id:i===0?id:null,exactName:merchantSubject||vaseSubject||trialSubject};
         }));
      const pages=packets.flatMap(({lines,id,exactName})=>Array.from({length:Math.ceil(lines.length/3)},(_,i)=>({lines:lines.slice(i*3,i*3+3),id:i===0?id:null,exactName}))).map(({lines,id,exactName},i,all)=>({
        ...(exactName?{exactName:true}:{}),
        ...(id===100?{cue:'chest-open'}:{}),
        lines:lines.map(line=>line.replaceAll('{F5}',guild?.snapshot().hero?.name||'ああああ').replaceAll('{F4}',r.substitute||r.got||quest.BALL).replaceAll('{F8}',Number.isInteger(r.goldDisplay)?fullWidth(r.goldDisplay):'{F8}')),choice:!!r.answer&&i===all.length-1,blink:(!r.answer||i<all.length-1)&&!r.animation,
        ...(r.animation?{wait:false,autoFrames:45}:{})
      }));
      if(r.after==='blueReunion'){
        const w=earthTrialWaiters().find(n=>n.talkable);
        if(w)pages.unshift({lines:w.sex==='female'?['＊「ぶじで　よかったわ！','　　おかえりなさい。」']:['＊「よく　もどったな！','　　しんぱいしていたんだ。」'],blink:true},
          {lines:['＊「まあまあ　みなのもの。','　　まずは　はなしを　きけ。'],blink:true});
      }
      const earlierReceipt=extra.itemReceiptHistory||'';
      const currentReceipt=compactReceiptText(pages.flatMap(p=>p.lines));
      if(!r.reserveAwarded&&!r.answer){
        for(const {item,carrier} of eventItemDiff(receiptBefore,eventInventory())){
          if(!itemAnnounced(earlierReceipt+currentReceipt,item))pages.push(eventItemReceipt(item,carrier));
        }
      }
      // A handful of native chests show their discovery before the award
      // callback. Carry that text through the callback, not into the save.
      const itemReceiptHistory=(earlierReceipt+compactReceiptText(pages.flatMap(p=>p.lines))).slice(-2048);
      const ownerExtra=owner==='reserve'?{owner,reserveStoryItem:bagItem}:{owner};
      const done=yes=>{
        if(r.reserveAwarded){showReserveReceipt(r.reserveAwarded,()=>{if(r.after)doQuest(r.after,{...r.afterExtra,...ownerExtra});else if(r.cut&&!startLateCut(r.cut,r))startChapterCut(r.cut);});return;}
        if(r.answer)doQuest('answer',{question:r.answer,yes,...ownerExtra,...r.afterExtra});
        else if(r.after)doQuest(r.after,{...r.afterExtra,...ownerExtra,itemReceiptHistory});
        else if(r.nativeRecordOrigin==='romaria')kingLater('romaria',
          r.continueJourney?()=>doQuest(r.continueJourney,{owner}):null,false,
          r.afterRecord?()=>doQuest(r.afterRecord,{owner}):null);
        else if(r.cut==='shoalRises'){
          const reveal=()=>{
            doQuest('shoalRises',ownerExtra);
            if(!(s.quest.f60b6&4))return;
            // Legacy saves/tests could place the ship directly on the submerged
            // tile. Keep it afloat and let the player approach the revealed shrine.
            if(s.aboard&&s.room==='surface'&&s.x===162&&s.y===58){s.x=162;s.y=59;s.dir='up';s.quest.boat={room:'surface',x:162,y:59,dir:'up'};}
            s.goal='ほこらが　あらわれた';emit();
          };
          draw();beginScreenCut('shoalRise',reveal);
        }
        else if(r.cut&&startLateCut(r.cut,r)){}
        else if(r.cut){if(!startChapterCut(r.cut)){if(r.cut==='portoga-ship-granted')s.goal='ふねを　てにいれた';emit();}}
        else if(r.kandataScene)startKandataCut(r.kandataScene);
        else if(r.jump){
          if(r.jump.layer)s.layer=r.jump.layer;
          if(r.jump.cut==='travelDoor'){
            bitmap(phasedBackground(source(r.jump.room),r.jump.room));
            if(!fxEnabled)sound('travel-door');
            beginScreenCut('travelDoor',()=>setScene(r.jump.room,r.jump.pos,r.jump.dir,true),()=>{if(r.arrival)doQuest(r.arrival,{owner});});
          }
          else if(r.arrival){setScene(r.jump.room,r.jump.pos,r.jump.dir);doQuest(r.arrival,{owner});}
          else if(r.jump.cut==='giagaDrop'){
            bitmap(phasedBackground(source(r.jump.room),r.jump.room));
            if(!fxEnabled)sound('giaga-drop');
            beginScreenCut('giagaDrop',()=>setScene(r.jump.room,r.jump.pos,r.jump.dir));
          }
          else stairScene(r.jump.room,r.jump.pos,r.jump.dir,r.jump.frames||80,false);
        }
        else if(r.pyramidMummies){
          const encounter=globalThis.DQ3DebugMonsters?.field([32,32,32,32]);
          if(encounter)beginScreenCut('battle',()=>startBattle(encounter,null,outcome=>{
            if(s.quest.treasurePending!==r.pyramidMummies)return;
            if(outcome==='victory')doQuest('treasureGuardWin',{owner,treasureId:r.pyramidMummies});
            else delete s.quest.treasurePending;
          }));
        }
        else if(r.nativeMimic){const encounter=globalThis.DQ3DebugMonsters?.field([98]);if(encounter)beginScreenCut('battle',()=>startBattle(encounter,null));}
        else if(r.arpTrap){const encounter=globalThis.DQ3ArpTrap?.encounter();if(encounter)beginScreenCut('battle',()=>startBattle(encounter,null));}
        else if(r.zomaMimic){
          const encounter=globalThis.DQ3ZomaMimic?.encounter({room:s.room,x:s.x,y:s.y,rng:opt.battleRandom});
          if(encounter)beginScreenCut('battle',()=>startBattle(encounter,null));
        }
        else if(r.zomaChestFull)isisPrayerSearch(r.zomaChestFull);
        else if(r.battleId)startStoryBattle(r.battleId);
        else if(r.got){s.goal=r.got+'を　てにいれた';emit();}
        else if(r.animation){s.mode='seal';inputs.length=0;emit();}
        else if(r.open){if(m?.image&&!campaign?.rooms[s.room])bitmap(m.image);if(!openedDoor)sound('confirm');emit();}
      };
      // The shortcut applies the same confirmed action on this single press.
      if(input.quickKey&&r.after&&shortcutDoorAfter.has(r.after)){done();return true;}
      if(pages.length)say('quest:'+(r.displayId??r.message),done,pages);
      else done();
      return true;
    }
    function closeItems(){itemPanel=null;s.mode='walk';emit();}
    function openItems(){itemPanel={row:0,action:0,stage:'items'};s.mode='items';emit();}
    function itemInput(btn){
      const p=itemPanel;
      if(btn==='b'){if(p.stage==='actions'){p.stage='items';return;}closeItems();return;}
      const dy=btn==='up'?-1:btn==='down'?1:0;
      if(dy){
        const k=p.stage==='items'?'row':'action',n=p.stage==='items'?s.items.length:3;
        p[k]=Math.max(0,Math.min(n-1,p[k]+dy));return;
      }
      if(btn!=='a')return;
      if(p.stage==='items'){if(s.items[p.row]){p.stage='actions';p.action=0;}else closeItems();return;}
      const what=s.items[p.row],at=p.row,action=p.action;
      closeItems();
      if(action===0){
        if(!doQuest('use',{item:what}))say('itemUnavailable',null,[['ここでは　つかえない。']]);
      }else if(action===2&&at>1&&![quest.KEY,quest.BALL,quest.MAGIC,quest.LETTER,shipQuest?.PEPPER].includes(what)){
        say('discard',yes=>{if(yes&&s.items[at]===what)s.items.splice(at,1);},[{lines:[what+'を','すてますか？'],choice:true}]);
      }else say('itemUnverified',null,[['このそうさは　まだ','つかえない。']]);
    }
    function drawItems(){
      if(!itemPanel)return;
      const p=itemPanel,w=128,x=120,top=16,lines=s.items.length?s.items:['なし'];
      windowBox(x,top,w,16+lines.length*16);lines.forEach((n,i)=>nativeText(n,x+16,top+16+i*16));
      drawTile(114,x+8,top+16+p.row*16);
      if(p.stage==='actions'){
        windowBox(48,96,64,64);
        ['つかう','わたす','すてる'].forEach((n,i)=>nativeText(n,64,112+i*16));
        drawTile(114,56,112+p.action*16);
      }
    }
    function fieldPageCounter(right,top,page,count){
      if(count<2)return;
      const label=fullWidth(page+1)+'／'+fullWidth(count),w=label.length*8,x=right-w;
      c.fillStyle='#000';c.fillRect(x-4,top,w+8,8);
      nativeText(label,x,top);
    }
    function fieldFrameCaption(right,top,label){
      const w=[...label].length*8,x=right-w;
      c.fillStyle='#000';c.fillRect(x-2,top,w+4,8);
      nativeText(label,x,top);
    }
    const fieldPaint=()=>({windowBox,text:nativeText,tile:drawTile,cursor:(x,y)=>drawTile(114,x,y),pageCounter:fieldPageCounter,frameCaption:fieldFrameCaption});
    const TRAVEL_PAGE=6, travelFirst=row=>Math.floor(row/TRAVEL_PAGE)*TRAVEL_PAGE;
    const travelPageCount=count=>Math.max(1,Math.ceil(count/TRAVEL_PAGE));
    function travelNav(key,row,count){
      const first=travelFirst(row),pages=travelPageCount(count);
      if(key==='left'||key==='right')return pages<2?row:((first/TRAVEL_PAGE+(key==='right'?1:-1)+pages)%pages)*TRAVEL_PAGE;
      const last=Math.min(count-1,first+TRAVEL_PAGE-1);
      return Math.max(first,Math.min(last,row+(key==='down'?1:-1)));
    }
    function drawDestinations(rows,row,h,segment=null){
      const first=segment?.first??travelFirst(row),shown=rows.slice(first,segment?.end??first+TRAVEL_PAGE);
      // Rev0A spell and wing windows both start at (64,128) and are
      // 80 px wide. Added long landmarks expand only the page that needs it.
      const w=Math.max(80,24+8*Math.max(0,...shown.map(n=>[...n].length)));
      const height=16+16*Math.max(1,shown.length);
      h.windowBox(64,128,w,height);
      h.frameCaption?.(64+w-16,128,'どこへ');
      h.pageCounter(64+w-16,128+height-8,segment?.index??first/TRAVEL_PAGE,segment?.count??travelPageCount(rows.length));
      shown.forEach((n,i)=>h.text(n,80,144+i*16));
      if(shown.length)h.cursor(72,144+(row-first)*16);
    }
    function closeFieldPanel(returnToMenu=false){
      fieldPanel=null;
      if(!dlg)s.mode=returnToMenu?'menu':'walk';
      emit();
    }
    function fieldNotice(lines,after,cue,cueAt=18,warpAt=0){
      const pages=Array.isArray(lines[0])?lines.map(p=>({lines:p,blink:true})):[{lines,blink:true}];
      if(cue)pages[0]={...pages[0],cue,cueAt};
      if(warpAt)pages[pages.length-1]={...pages.at(-1),warpAt,blink:false,wait:false};
      say('fieldNotice',()=>{
       after?.();if(fieldPanel&&!dlg){s.mode='fieldPanel';emit();}
      },pages);
    }
    function mapAnchor(){
      if(worldLayer(s.room))return {key:s.room,pos:[s.x,s.y]};
      const api=globalThis.DQ3WorldMap,dungeon=rift?.muDungeon?.(s.room),loc=api?.location(dungeon?.town||rift?.muSites?.find(t=>t.id===dungeon?.site)?.room||s.room);
      if(loc)return {key:loc.key,pos:loc.d?loc.d.marker.slice():[s.x,s.y]};
      if(ancient?.isRoom(s.room)||rift?.isRoom(s.room)||globalThis.DQ3TimeVaults?.memorySpace(s.room)||hidden?.isRoom(s.room))return null;
      const aliases={home:'town',upstairs:'town',registration:'town',castle:'town',king:'town',r74:'r1',r79:'r2',r97:'r6'};
      const alias=aliases[s.room]||s.room;
      const area=returnCatalog.find(d=>d.maps.includes(alias))||returnCatalog.find(d=>d.maps.includes(s.fieldArrival?.room));
      if(area)return {key:area.room,pos:area.marker.slice()};
      // A town visited directly from an old save can lack fieldArrival.
      const origin={king:'aliahan',romaria:'romaria',isis:'isis',dama:'dharma',samanao:'samanao',edinbear:'edinbear',ladatorm:'ladatorm'}[s.revivalOrigin];
      if(revivalPlaces[s.revivalOrigin]?.[0]===s.room&&origin){
        const d=returnCatalog.find(a=>a.id===origin);if(d)return {key:d.room,pos:d.marker.slice()};
      }
      return null;
    }
    function openWorldMap(name,shortcut=false){
      const api=globalThis.DQ3WorldMap,anchor=mapAnchor(),key=anchor&&api.names[anchor.key]===name?anchor.key:api.region(name);
      if(!anchor||key!==anchor.key){fieldNotice(['このばしょでは　ちずは','つかえない。']);return 'submenu';}
      for(const d of returnCatalog.filter(d=>d.room===key&&s.visited.includes(d.id)))api.survey(s.quest,key,...d.marker);
      api.survey(s.quest,key,...anchor.pos);
      const origin=fieldPanel,rows=()=>api.extra(key)?api.knownLandmarks(s.quest,key):knownReturnDestinations(true).filter(d=>d.region===key&&Array.isArray(d.marker));
      let choices=rows(),index=api.nearestLandmark(choices,anchor.pos);
      if(api.extra(key))for(const d of choices)api.survey(s.quest,key,...d.marker);
      const select=()=>choices[index]||null;
      const back=()=>{sound('cancel');fieldPanel=origin;if(!origin)s.mode='walk';emit();};
      const cast=()=>{
        const selected=select();if(!selected)return;
        const spell=globalThis.DQ3FieldSpells,context=spellContext();
        const d=context.returnDestinations.find(v=>v.id===selected.id&&(api.extra(key)||v.region===key));
        if(!d||context.returnBlockedText||!context.canReturn&&!context.blockedReturnSpends){fieldNotice([context.returnBlockedText||(key==='ancientField'&&primordialNoMagic()?'このせかいでは　まだ　ルーラできない。':'ここからは　ルーラできない。')]);return;}
        const candidates=fieldParty().filter(a=>spell.list(a).some(v=>v.id==='rura'));
        const caster=candidates.find(a=>!spell.whyUnavailable(a)&&a.mp>=spell.mpCost(spell.catalog.rura,context,a));
        if(!caster){fieldNotice(candidates.length?(spell.whyUnavailable(candidates[0])||['MPが　たりない！']):['ルーラを　おぼえている','ものが　いない。']);return;}
        sound('confirm');castFieldSpell(caster.id,'rura',d.id);
      };
      fieldPanel={kind:'worldMap',api:{
        view:()=>({kind:'worldMap',region:key,name,position:anchor.pos.slice(),selected:select()?.id??null,landmarks:choices.map(d=>({id:d.id,name:d.name,marker:d.marker.slice()}))}),
        input:k=>{if(k==='b')return back();if(k==='a')return cast();
          if(['up','down','left','right'].includes(k)){const next=api.moveLandmark(choices,index,k);if(next!==index){index=next;sound('cursor');}emit();}
        },
        draw:()=>api.draw(c,fieldPaint(),key,s.quest,...anchor.pos,frame,select())
      }};
      clearInputs();s.mode='fieldPanel';emit();
      const chartComplete=key==='surface'&&api.complete(s.quest,key);
      // Map exploration and visiting all named locations both earn the same
      // trophy. The latter uses the fixed registry, not temporary Rura rows.
      const chartAllPlaces=key==='surface'&&returnCatalog.filter(d=>d.room===key).every(d=>s.visited.includes(d.id));
      if(key==='surface'&&!comparisonOnly&&!s.checkpoint&&ownsFieldItem(name)&&(chartComplete||chartAllPlaces)&&!s.quest.mapSurveyReward){
        const already=eventInventory().some(row=>row.counts.has(api.reward));
        if(already){s.quest.mapSurveyReward=true;}
        else{
          const first=chartComplete?'ふしぎなちずが　かんせいした！':'すべての　ばしょを　たずねた！';
          const receipt=grantEventAward(api.reward);
          if(receipt){s.quest.mapSurveyReward=true;fieldNotice([[first,'ちずが　ふしぎなひかりを','はなち　はじめた。'],receipt.lines??receipt]);}
          else fieldNotice([first,'もちものを　あけてから','もういちど　ちずを　ひらこう。']);
        }
      }
      return 'submenu';
    }
    function worldMapChest(){
      const api=globalThis.DQ3WorldMap,d=D[s.dir];if(comparisonOnly||s.checkpoint||!api||!api.chest(s.room,s.x,s.y)&&!api.chest(s.room,s.x+(d?.[0]||0),s.y+(d?.[1]||0)))return false;
      if(!(s.quest.f60b6&2)){fieldNotice(['まだ　すすめない。']);return true;}
      if(s.quest.mapUpperClaimed||ownsFieldItem(api.names.surface)){s.quest.mapUpperClaimed=true;fieldNotice(['たからばこは　からっぽだ。']);return true;}
      const receipt=grantEventAward(api.names.surface);if(!receipt){fieldNotice(['もちものが　いっぱいだ。']);return true;}
      s.quest.mapUpperClaimed=true;fieldNotice([['たからばこを　あけた！'],receipt.lines??receipt],null,'chest-open',0);return true;
    }
    function doFieldUse(payload){
      const owner=typeof payload.owner==='string'?payload.owner:payload.owner?.id||payload.ownerId||'hero';
      const name=typeof payload.item==='string'?payload.item:payload.item?.name;
      if(!name)return false;
      if(globalThis.DQ3WorldMap?.region(name)&&ownsFieldItem(name))return openWorldMap(name);
      if(primordialNoMagic()&&!['やくそう','きずぐすり','どくけしそう','まんげつそう','みずでっぽう'].includes(name)&&!/(たね|きのみ)$/.test(name)){
        fieldNotice(['しかし　なにも','おこらなかった。']);return 'submenu';
      }
      const fromReserve=owner==='reserve';
      if(fromReserve&&(!addonBag||reserve.restore(s.reserveBag)[payload.slot]?.item!==name))return false;
      if(name===rift?.yamatoDew){
        const rows=fieldParty(),actor=rows.find(a=>a.id===owner);
        const spirit=s.room===rift.yamatoTown&&npcs().find(n=>n.id===rift.yamatoWarrior.heart&&Math.abs((n.cellX??n.x)-s.x)+Math.abs((n.cellY??n.y)-s.y)===1);
        if(!spirit||!rift.yamatoWon(s.quest)||rift.yamatoDewUsed(s.quest)){
          closeFieldPanel(false);fieldNotice(['しかし　なにも　おこらなかった。']);return true;
        }
        if(fromReserve){const take=reserve.take(s.reserveBag,name);if(!take.ok)return false;s.reserveBag=take.bag;}
        else{if(!actor||!actor.items.includes(name))return false;const at=actor.items[payload.slot]===name?payload.slot:actor.items.indexOf(name);Object.assign(actor,globalThis.DQ3FieldInventory.removeBagSlot(actor,at));if(!applyFieldParty(rows))return false;}
        closeFieldPanel(false);
        s.quest.muYamatoDewUsed=true;resetResidents();
        fieldNotice([['ゆめみのしずくを　つかった！'],['せんしの　すがたが','みんなにも　みえるようになった。']],null);
        return true;
      }
      if(name===globalThis.DQ3TimeVaults?.timeSand){
        const vault=globalThis.DQ3TimeVaults,actor=fieldParty().find(a=>a.id===owner);
        const usable=a=>a.hp>0&&!['dead','paralyzed'].includes(a.condition);
        // This item is reusable. No consumption in either direction.
        if(fromReserve?!fieldParty().some(usable):!actor||!actor.items.includes(name)||!usable(actor))return false;
        const dest=!comparisonOnly&&!s.checkpoint?vault.sandDestination({...s,airborne:airborne()}):null;
        closeFieldPanel(false);
        if(!dest||!maps[dest.room]){fieldNotice(['しかし　なにも　おこらなかった。']);return true;}
        const going=dest.room===vault.atlantisPast;
        fieldNotice([[name+'を　つかった！'],
          ...(going?[['すぎさった　ひとときが','ふたたび　めのまえに　ひろがった。'],['みなみの　とびらを　くぐるか','もういちど　すなを　つかえば','もとの　きおくへ　もどれる。']]:[])],()=>{
          s.layer=dest.layer;s.aboard=false;s.escapeAnchor=null;s.fieldArrival=null;
          beginScreenCut('heartDoor',()=>setScene(dest.room,dest.pos,dest.dir));
        });
        return true;
      }
      if((name===rift?.raMirror||name===rift?.raMirrorLabel&&rift.raStage(s.quest)===4&&!s.quest.muMirrorTagged)&&!comparisonOnly&&!s.checkpoint&&rift.ready(s.quest)&&rift.raCaveSearch(s)){
        if(!hasFieldItem(name))return false;
        closeFieldPanel(false);return raCavePlace();
      }
      if(name===rift?.timeKey){
        if(!hasFieldItem(name))return false;
        if(useTimeDoor(true))return true;
        closeFieldPanel(false);fieldNotice(['しかし　なにも　おこらなかった。']);return true;
      }
      if(name==='キメラのつばさ')return openChimeraWing(owner,payload.slot);
      if(name===rift?.ball&&rift.facingWall(s)){
        const rows=fieldParty(),actor=rows.find(a=>a.id===owner);
        if(fromReserve){const take=reserve?.take(s.reserveBag,name);if(!take?.ok)return false;s.reserveBag=take.bag;}
        else {if(!actor||!actor.items.includes(name))return false;const ix=actor.items[payload.slot]===name?payload.slot:actor.items.indexOf(name);Object.assign(actor,globalThis.DQ3FieldInventory.removeBagSlot(actor,ix));if(!applyFieldParty(rows))return false;}
        closeFieldPanel(false);
        s.quest.riftWall=true;
        fieldNotice(['まほうのたまを　おいた！','かべが　くだけちった！'],null,'fc-spell-impact');return true;
      }
      if(name==='やまびこのふえ'&&ownsFieldItem(name)){
        const area=[['r32',1],['r24 r139 r140',2],['r117 r118',4],['r23 r53 r187',8],['r15 r54 r188 r189',16],['r21 r133 r134',32]];
        const heard=area.some(([rooms,bit])=>rooms.split(' ').includes(s.room)&&!((s.quest.f60ce||0)&bit));
        const actor=fromReserve?fieldParty().find(m=>m.hp>0&&m.condition!=='paralyzed'):fieldParty().find(m=>m.id===owner);
        closeFieldPanel(false);say('fieldNotice',heard?null:()=>fieldNotice(['しかし　なんの　こたえも','かえってこなかった。']),[{lines:[(actor?.name||'')+'は　やまびこのふえを','ふいた。'],cue:heard?'yamabiko-echo':'yamabiko-flute',cueAt:30,warpAt:heard?466:142,waitAudio:true,blink:false,wait:false}]);return true;
      }
      if(name==='みずでっぽう'&&ownsFieldItem(name)){
        const actor=fromReserve?fieldParty().find(a=>a.hp>0):fieldParty().find(a=>a.id===owner);
        const [dx,dy]=D[s.dir]||[0,0];
        const target=npcs().find(n=>n.talkable!==false&&(n.cellX??n.x)===s.x+dx&&(n.cellY??n.y)===s.y+dy);
        // FC reaction classes follow the sprite's pixel pattern, not the
        // room-local sprite number or palette. Unknown added NPCs use male
        // by default unless their role is explicitly marked.
        const shape=key=>{
          const src=gfx.actors?.[key]?.down?.[0];if(!src?.startsWith('!'))return null;
          const raw=atob(src.slice(1)),body=raw.slice(1+raw.charCodeAt(0)*4),seen=new Map([[0,0]]);
          return Array.from(body,c=>{const b=c.charCodeAt(0);let v=0;for(const k of [b>>4,b&15]){if(!seen.has(k))seen.set(k,seen.size);v=v*16+seen.get(k);}return v.toString(16).padStart(2,'0');}).join('');
        };
        const same=(keys)=>{const a=shape(target?.sprite);return !!a&&keys.some(k=>shape(k)===a);};
        const none=!target||same(['r23actor5','r132actor4','r9actor7','r24actor5']);
        const animal=same(['r9actor8','r132actor5','r187actor4']);
        const woman=target?.id!=='r23actor8'&&target?.id!=='r23actor8night'&&same(['townActor5','r23actor9','r51actor8','r14actor10']);
        const response=none?null:animal?'！？':woman?'きゃっ　よして！':'うわっ　つめたい！';
        closeFieldPanel(false);
        fieldNotice([[ (actor?.name||fieldParty()[0]?.name||'')+'は　みずでっぽうを','つかった！'],[response?'＊「'+response:'しかし　なにも　おこらなかった。']],()=>{
          if(response)residents?.nudge(target.id,s.dir,s,residentVisible,(x,y)=>npcs().some(n=>n.id!==target.id&&n.solid!==false&&(n.cellX??n.x)===x&&(n.cellY??n.y)===y));
          emit();
        });return true;
      }
      if(name==='ぎんのたてごと'&&ownsFieldItem(name)){
        if(s.aboard||airborne()||s.checkpoint)return false;
        closeFieldPanel(false);say('fieldNotice',()=>{if(!startNormalEncounter([s.x,s.y],true))fieldNotice(['しかし　なにも　おこらなかった！']);},[{lines:['ぎんのたてごとを　ひいた！'],cue:'silver-harp',cueAt:32,warpAt:362,waitAudio:true,blink:false,wait:false}]);return true;
      }
      if(name===globalThis.DQ3SamanaoQuest?.BONE&&s.room==='surface'){
        const info=ghost?.bearing(s.quest,s.x,s.y);
        if(info){
          const [dy,dx]=info, parts=[dy?(dy<0?'きた':'みなみ')+'に'+fullWidth(Math.abs(dy)):null,dx?(dx<0?'にし':'ひがし')+'に'+fullWidth(Math.abs(dx)):null].filter(Boolean);
          closeFieldPanel(false);say('ghost-bearing',null,[['ふなのりのほねは',parts.join('　')||'すぐ　そばを　さしている。']]);return true;
        }
      }
      if(name===globalThis.DQ3SamanaoQuest?.STAFF&&ownsFieldItem(name)){
        closeFieldPanel(false);
        if(s.aboard||airborne()||s.quest.crownKing||fieldInvisible()){
          fieldNotice(['しかし　なにも　おこらなかった！']);return true;
        }
        const actor=fromReserve?fieldParty().find(a=>a.hp>0):fieldParty().find(a=>a.id===owner);
        const previous=staffForm?.form;
        const variants=staffForms.filter(form=>form!==previous);
        const draw=Number((opt.fieldRandom??Math.random)());
        const form=variants[Math.max(0,Math.min(variants.length-1,Math.floor((Number.isFinite(draw)?draw:0)*variants.length)))];
        const intro=campaign?.data.messages[339]?.map(lines=>lines.map(line=>line.replaceAll('ああああ',actor?.name||'ああああ').replaceAll('{F4}',name)));
        // Rev0A message 339 is the ordinary item-use text. The graphic
        // conveys the result, without a separate form-name announcement.
        fieldNotice(intro||[[name+'を　つかった！']],null,'fc-spell-cast');
        staffForm={form,steps:staffDuration};emit();return true;
      }
      if(doQuest('use',{owner,item:name,itemIndex:payload.slot})){closeFieldPanel(false);return true;}
      const rows=fieldParty(),id=payload.targetId||payload.target?.id||payload.target||(fromReserve?rows[0]?.id:owner);
      const a=fromReserve?rows.find(m=>m.hp>0&&m.condition!=='paralyzed'):rows.find(m=>m.id===owner);
      const target=rows.find(m=>m.id===id);
      let reserveAfter=null;
      const useFromBag=()=>{
        if(!a)return false;
        if(fromReserve){
          const stack=reserve.restore(s.reserveBag)[payload.slot];
          if(stack?.item!==name)return false;
          reserveAfter=reserve.take(s.reserveBag,name,stack.count).bag;
          return Array.isArray(reserveAfter);
        }
        const slot=Number.isInteger(payload.slot)&&a.items[payload.slot]===name?payload.slot:a.items.indexOf(name);
        if(slot<0)return false;
        Object.assign(a,globalThis.DQ3FieldInventory.removeBagSlot(a,slot));
        return true;
      };
      const applyUse=()=>{if(!applyFieldParty(rows))return false;if(reserveAfter)s.reserveBag=reserveAfter;return true;};
      if(name==='せいすい'&&worldLayer(s.room)&&!s.aboard&&useFromBag()&&applyUse()){
        s.repelSteps=128;closeFieldPanel(false);fieldNotice(['せいすいを　つかった。']);return true;
      }
      if(name==='せいぎのそろばん'){
        const merchant=fromReserve?rows.find(m=>m.hp>0&&m.condition!=='paralyzed'&&m.job==='merchant'):a;
        if(!merchant||merchant.job!=='merchant'||!worldLayer(s.room))return false;
        closeFieldPanel(false);
        fieldNotice([[merchant.name+'は　そろばんを　はじいた。','いま　'+fullWidth(s.gold)+'ゴールド　ある。']]);
        return true;
      }
      const prayer=globalThis.DQ3BattleItems;
      if(name==='まほうのせいすい'&&a&&target){
        const recipient=fromReserve?target:a;
        if(recipient.hp<=0||recipient.mp>=recipient.maxMp){closeFieldPanel(false);fieldNotice(['しかし　こうかが　なかった。']);return true;}
        if(!useFromBag())return false;
        const amount=Math.min(recipient.maxMp-recipient.mp,10+Math.floor((opt.battleRandom?.()??Math.random())*6));
        recipient.mp+=amount;if(!applyUse())return false;
        closeFieldPanel(false);fieldNotice([[recipient.name+'の MPが',fullWidth(amount)+'　かいふくした！']]);return true;
      }
      if(name===prayer?.RING&&a&&target){
        const {amount,broken}=target.hp>0?prayer.prayer(target.mp,target.maxMp,opt.battleRandom):{amount:0,broken:false};
        if(!amount){closeFieldPanel(false);fieldNotice(['しかし　こうかが　なかった。']);return true;}
        if(broken&&!useFromBag())return false;
        target.mp+=amount;
        if(!applyUse())return false;
        closeFieldPanel(false);
        fieldNotice([[target.name+'の MPが',fullWidth(amount)+'　かいふくした！'],...(broken?[['いのりのゆびわは','こわれた！']]:[])]);
        return true;
      }
      if(growthBooks?.lookup(name)&&a&&target&&!comparisonOnly&&!s.checkpoint){
        const plan=growthBooks.plan(growthRates(id),name);
        const menuPanel=fieldPanel,back=()=>{if(fieldPanel===menuPanel)s.mode='fieldPanel';};
        if(!plan.changes.length){fieldNotice(['これいじょう','せいちょうは　かわらない。'],back);return 'submenu';}
        const lines=plan.changes.flatMap(({label,delta})=>[label+'が',delta>0?'あがりやすくなる。':'あがりにくくなる。']);
        const pages=[{lines:[target.name+'に　'+name+'を','つかうと……'],blink:true}];
        if(name===growthBooks.rare&&plan.changes.length===7&&plan.changes.every(x=>x.delta===5))
          pages.push({lines:['すべての　のうりょくが','すこし　あがりやすくなる。'],blink:true});
        else for(let i=0;i<lines.length;i+=2)pages.push({lines:lines.slice(i,i+2),blink:true});
        pages.push({lines:['つかいますか？'],choice:true});
        say('growth-book-preview',yes=>{
          if(!yes){back();return;}
          if(!useFromBag()||!applyUse()){back();return;}
          s.growthBooks=Object.assign(Object.create(null),s.growthBooks,{[id]:plan.next});
          closeFieldPanel(false);fieldNotice([target.name+'は　'+name+'を','よんだ。']);
        },pages);
        return 'submenu';
      }
      const statItems=globalThis.DQ3FieldStatItems,seed=statItems?.lookup(name);
      if(seed&&a){
        const recipient=fromReserve?target:a;
        const slot=fromReserve?payload.slot:Number.isInteger(payload.slot)&&a.items[payload.slot]===name?payload.slot:a.items.indexOf(name);
        if(slot<0||!recipient)return false;
        if(name==='ふしぎなきのみ'&&recipient.maxMp===0){closeFieldPanel(false);fieldNotice(['しかし　こうかが　なかった。']);return true;}
        const [key,label,i]=seed,rolled=statItems.roll(name,opt.battleRandom);
        const intrinsic=recipient.id==='hero'?heroCap()[i]:guild?.snapshot().roster.find(v=>v.id===recipient.id)?.stats?.[key]??recipient.stats[key];
        // A normal adventure must saturate at the current stat cap; a
        // 255+ seed must not wrap to zero. Byte-exact comparison is separate.
        const saturate=lockedGameplay||expandedGrowth();
        const delta=saturate?Math.max(0,Math.min(rolled,growthLimit(i)-intrinsic)):rolled;
        if(saturate&&!delta){closeFieldPanel(false);fieldNotice(['しかし　もうこれいじょう','ふえない！']);return true;}
        closeFieldPanel(false);
        fieldNotice([[a.name+'は　'+name+'を','つかった。'],[recipient.name+'の　'+label+'が',fullWidth(delta)+'ポイントふえた！']],()=>{
          const team=fieldParty(),u=team.find(v=>v.id===recipient.id);
          if(!u)return;
          if(fromReserve){if(!useFromBag())return;s.reserveBag=reserveAfter;}
          else {
            if(u.items[slot]!==name)return;
            Object.assign(u,globalThis.DQ3FieldInventory.removeBagSlot(u,slot));
            if(!applyFieldParty(team))return;
          }
          if(u.id==='hero'){
            const mods=statItems.restore(s.heroSeedMods);
            mods[key]=saturate?(mods[key]||0)+delta:((mods[key]||0)+delta)&(['maxHp','maxMp'].includes(key)?65535:255);
            s.heroSeedMods=mods;
          }else if(guild){
            const snap=guild.snapshot(),record=snap.roster.find(v=>v.id===u.id);
            if(record){
              const old=record.stats[key]??(key==='maxHp'?record.stats.hp:0);
              record.stats[key]=statItems.value(key,old,delta,expandedGrowth());
              setGuild(snap);
            }
          }
          emit();
        });
        return true;
      }
      if(!fromReserve&&a&&globalThis.DQ3FieldInventory?.accessory(name)){
        const inv=globalThis.DQ3FieldInventory,slot=Number.isInteger(payload.slot)&&a.items[payload.slot]===name?payload.slot:a.items.indexOf(name);
        const worn=inv.canonicalBag(a).equippedSlots.includes(slot);
        const equipped=worn?inv.removeAccessory(a,slot):inv.equipAccessory(a,slot);
        if(!equipped){fieldNotice(worn?['のろいで　'+name+'が','からだから　はずれない！']:[a.name+'は　それを','みにつけられない。']);return 'submenu';}
        rows[rows.indexOf(a)]=equipped;
        if(!applyFieldParty(rows))return false;
        closeFieldPanel(false);fieldNotice([a.name+'は　'+name+'を',worn?'はずした。':'みにつけた。']);return true;
      }
      if(!fromReserve&&name===quest?.BANGLE&&a){
        const slot=Number.isInteger(payload.slot)&&a.items[payload.slot]===name?payload.slot:a.items.indexOf(name);
        if(slot<0)return false;
        if(!hasBangle(a)){
         const inherited=globalThis.DQ3FieldInventory.canonicalBag(a).equippedSlots;
         a.equippedSlots=[...new Set([...inherited,slot])];a.equipment=a.equippedSlots.map(i=>a.items[i]);applyFieldParty(rows);
         closeFieldPanel(false);fieldNotice([a.name+'は　ほしふるうでわを','みにつけた。']);
        }else {closeFieldPanel(false);fieldNotice([a.name+'は　ほしふるうでわを','すでに　みにつけています。']);}
        return true;
      }
      if(['やくそう','きずぐすり'].includes(name)&&a&&target){
        // Protect a full-HP target in both pockets and bag, as requested.
        // Original FC consumed the herb even at maximum HP.
        if(target.hp<=0||target.hp>=target.maxHp){closeFieldPanel(false);fieldNotice(['しかし　こうかが　なかった。']);return true;}
        const used=[a.name+'は　'+name+'を','つかった！'];closeFieldPanel(false);
        say('fieldNotice',()=>{
          if(!useFromBag())return;
          const heal=name==='きずぐすり'?globalThis.DQ3BattleItems.medicineAmount(target.maxHp):30+Math.floor((opt.battleRandom?.()??Math.random())*10);
          target.hp=Math.min(target.maxHp,target.hp+heal);if(!applyUse())return;
          say('fieldNotice',null,[{lines:[...used,target.name+'の　きずが　かいふくした！'],carry:true,blink:true}]);
        },[{lines:used,blink:true,confirmClose:true}]);return true;
      }
      if(name==='きえさりそう'&&a){
        if(['r197','r195','r56'].includes(s.room)||s.aboard||airborne()||s.quest.crownKing){
          closeFieldPanel(false);fieldNotice(['しかし　こうかが　なかった。']);return true;
        }
        if(!useFromBag()||!applyUse())return false;
        closeFieldPanel(false);fieldNotice([a.name+'は　きえさりそうを','つかった！'],()=>{beginInvisibility(true);emit();});return true;
      }
      if(name==='どくけしそう'&&a&&target?.condition==='poison'){
        if(!useFromBag())return false;
        target.condition=null;if(!applyUse())return false;
        closeFieldPanel(false);fieldNotice([target.name+'の　どくが　きえた！']);return true;
      }
      if((name==='まんげつそう'||name==='せかいじゅのは')&&a&&target){
        const valid=name==='まんげつそう'?target.condition==='paralyzed'&&target.hp>0:target.hp===0;
        if(!valid){closeFieldPanel(false);fieldNotice(['しかし　こうかが　なかった。']);return true;}
        if(!useFromBag())return false;
        target.condition=null;
        if(name==='せかいじゅのは')target.hp=target.maxHp;
        if(!applyUse())return false;closeFieldPanel(false);fieldNotice([target.name+(name==='せかいじゅのは'?'は　いきかえった！':'の　しびれが　きえた！')]);return true;
      }
      return false;
    }
    // Shared per-book travel registry: add landmarks only on actual arrival.
    // Existing outdoor landings are preserved; new routes use the same entry
    // resolver as walking, so a map state change cannot misroute the spell.
    const travelRows=[
      ['aliahan','アリアハン','town',172,219,168,220],['reeve','レーベ','r9',159,193,159,187],
      ['meadow-shrine','そうげんのほこら','r27',188,215],['cape-cave','みさきのどうくつ','r45',159,223],
      ['najimi','ナジミのとう','r60',165,218],['forest-shrine','もりのほこら','r151',163,200],
      ['ijinaicave','いざないのどうくつ','r152',190,209],['romaria','ロマリア','r1',52,89,50,87],
      ['road-shrine','かいどうのほこら',roadShrine?.id],
      ['romaria-gate','ロマリアのせきしょ','r43 r44',38,73],
      ['kazave','カザーブ','r20',65,39],['shampane','シャンパーニのとう','r63',30,60],
      ['noaniels','ノアニール','r11',56,20],['elf-village','エルフのかくれざと','r132',30,24],
      ['underground-lake','ちていのみずうみ','r46',32,28],['assaram','アッサラーム','r12',86,111],
      ['nord-cave','ノルドのどうくつ','r47 r48',93,104],['desert-shrine','さばくのほこら','r30',56,147],
      ['isis','イシス','r150 r80 r85 r86 r87',36,139],['pyramid','ピラミッド','r59',34,117],
      ['olivia','オリビアのみさき','r33',88,75,89,72],['baharata','バハラタ','r14',113,154,118,158],
      ['kandata-hideout','ひとさらいのアジト','r52',120,146],['dharma','ダーマ','r51',122,129],
      ['garuna','ガルナのとう','r61',128,112],['muor','ムオル','r22',158,99],
      ['portoga','ポルトガ','r10',26,98,24,98],['edinbear','エジンベア','r2',18,43],
      ['traveler-shrine','たびびとのほこら','r36',151,142],['tedanki','テドン','r21',42,189],
      ['jipang','ジパング','r23',157,147],['orochi-cave','おろちのどうくつ','r53',158,146],
      ['shoal','あさせのほこら','r4',162,58],['samanao','サマンオサ','r6',215,154],
      ['ra-cave','ラーのどうくつ','r55',228,168],['pirate-house','かいぞくのいえ','r24',223,203],
      ['luzami','ルザミ','r19',209,243],['sue','スー','r25',214,76],['merchant-town','しょうにんのまち','r114 r115 r116 r117',237,75],
      ['arp','アープのとう','r62',203,101],['greenlad','グリンラッド','r141',194,25],
      ['prison-shrine','ほこらのろうごく','r29',78,71],['lancel','ランシール','r15',108,214],
      ['liamland','レイアムランド','r37',53,245],['necro-cave','ネクロゴンドのどうくつ','r50 r49',52,180],
      ['necro-shrine','ネクロゴンドのほこら','r32',57,171],['giaga','ギアガのおおあな','r166 r198',62,169],
      ['baramos','バラモスのしろ','r3',51,171],['dragon-queen','りゅうのじょおうのしろ','r35',103,49]
    ];
    const lowerRows=[
      ['ladatorm','ラダトーム','r7 r105 r107',62,53],['maou-cave','まおうのつめあと','r56',47,21],
      ['mountain-cave','いわやまのどうくつ','r57',48,66],['domdora','ドムドーラ','r18',44,99],
      ['melkido','メルキド','r16',92,112],['spirit-shrine','せいれいのほこら','r41',99,122],
      ['holy-shrine','せいなるほこら','r40',24,13],['rimuldar','リムルダール','r17',121,82],
      ['swamp-cave','ぬまちのどうくつ','r58',123,53],['maira','マイラ','r26',123,20],
      ['rubiss','ルビスのとう','r64 r239 r240 r241 r242',100,10],['zoma','ゾーマのしろ','r8',67,58]
    ];
    const fieldLandings=new Set(['aliahan','reeve','romaria','kazave','assaram','isis','portoga','baharata',
      'ladatorm','domdora','melkido','rimuldar','maira']);
    const buildReturnRows=(rows,room)=>rows.filter(row=>row[2]).map(([id,name,rooms,x,y,dockX,dockY])=>{
      const local=rooms.split(' '),road=id==='road-shrine';
      const marker=road?roadShrine?.at??null:[x,y];
      return {id,name,maps:local,marker,room,pos:[x,y],dir:'down',dock:Number.isInteger(dockX)&&Number.isInteger(dockY)?[dockX,dockY]:null};
    });
    const returnCatalog=[...buildReturnRows(travelRows,'surface'),...buildReturnRows(lowerRows,'lower')]
      .filter(d=>Array.isArray(d.marker));
    const restoreReturnVisits=(values,origin)=>[...new Set([
      'aliahan',...(origin==='romaria'?['romaria']:origin==='isis'?['isis']:origin==='ladatorm'?['ladatorm']:[]),
      ...(Array.isArray(values)?values.filter(id=>id==='zenith'||returnCatalog.some(d=>d.id===id)):[])
    ])];
    function knownReturnDestinations(crossAge=false){
      const region=s.layer==='lower'?'lower':'surface';
      const both=s.rotoTitle===true&&!s.checkpoint;
      const zenith=both&&s.visited.includes('zenith')?[{id:'zenith',name:'ゼニスのしろ',room:'zenithKeep',pos:[14,27],dir:'up',region:'surface'}]:[];
      const modern=[...returnCatalog.filter(d=>(both||d.room===region)&&(s.visited.includes(d.id)||d.id==='rubiss'&&ancient?.released(s.quest))).flatMap(d=>{
        const targetRegion=d.room;
        const result=returnDestination(d,targetRegion);
        return result.map(row=>({...row,region:targetRegion}));
      }),...zenith];
      const ancientEra=rift?.muEraRoom(s.room),other=rift?.muTravelList(s.quest,!crossAge)||[];
      const cross=crossAge&&rift?.muBraceletEquipped(fieldParty());
      const primordial=crossAge&&s.quest.nizelphaBest&&!s.checkpoint?
        (globalThis.DQ3WorldMap?.knownLandmarks(s.quest,'ancientField')||[]).map(d=>({id:d.id,name:d.name,room:d.room,pos:d.pos.slice(),marker:d.marker.slice(),dir:'up',region:'primordial'})):[];
      if(primordialRoom())return [...primordial,...modern,...(cross?other:[])];
      return ancientEra?[...other,...(cross?[...modern,...primordial]:[])]:[...modern,...(cross?[...other,...primordial]:[])];
    }
    function returnDestination(d,region){
      if(d.id==='rubiss'&&ancient?.released(s.quest))return [{...d,room:'r239',pos:ancient.rubissLanding,dir:'up',anchor:{id:'entrance',name:'そとへ　でた',room:'lower',pos:d.marker,dir:'down'}}];
      if(fieldLandings.has(d.id))return [d];
      const [x,y]=d.marker;
      // Only resolve portals on this world, and only to the intended place.
      for(const dir of ['up','left','right','down']){
        const a=chapterTransition({...s,room:region,x,y,dir,aboard:false,airborne:false,complete:true});
        if(!a?.aboard&&a?.pos&&d.maps.includes(a.room))return [{...d,room:a.room,pos:a.pos,dir:a.dir,anchor:{id:'entrance',name:'そとへ　でた',room:region,pos:[x,y],dir:'down'}}];
      }
      return [];
    }
    // Water reachable from these island exits. Don't move a ship for
    // inland destinations, before launch, or out of a locked harbour.
    const islandDocks=Object.freeze({
      edinbear:[17,43],luzami:[208,243],liamland:[53,242],jipang:[158,147],sue:[215,76],shoal:[162,59],
      zoma:[67,55],rubiss:[100,12]
    });
    // Original return magic carries the ship to the destination's shore.
    // Preserve known berths, and use the closest reachable coast on the
    // decoded map for added return destinations with no measured berth.
    const returnDocks=Object.freeze({
      aliahan:revivalDocks.king,romaria:revivalDocks.romaria,isis:revivalDocks.isis,
      dharma:revivalDocks.dama,edinbear:revivalDocks.edinbear,samanao:revivalDocks.samanao,
      ladatorm:revivalDocks.ladatorm
    });
    function returnShipDock(d,region){
      const marker=d.marker??(d.room===region?d.pos:null);
      if(!Array.isArray(marker))return null; // sky/third-world settlements
      const preferred=d.dock??islandDocks[d.id]??returnDocks[d.id];
      const map=region==='surface'?ext?.surface:lowerWorld;if(!map)return null;
      const valid=(x,y)=>x>=0&&y>=0&&x<map.w&&y<map.h;
      const land=(x,y)=>{[x,y]=wrapPosition(region,x,y);return valid(x,y)&&ext.canEnter(x,y,fieldTile(region,x,y));};
      const directions=[[0,1],[-1,0],[1,0],[0,-1]];
      const idx=(x,y)=>y*map.w+x,coords=i=>[i%map.w,Math.floor(i/map.w)];
      // Only water connected to the real main sea: lakes and blocked pools
      // cannot trap a magically relocated ship.
      const oceanAnchor=region==='surface'?[24,98]:[45,48],ocean=new Uint8Array(map.w*map.h);
      if(!waterAt(region,...oceanAnchor))return null;
      const sea=[idx(...oceanAnchor)];ocean[sea[0]]=1;
      for(let i=0;i<sea.length;i++){
        const [x,y]=coords(sea[i]);
        for(const [dx,dy] of directions){
          const [a,b]=wrapPosition(region,x+dx,y+dy);if(!valid(a,b)||ocean[idx(a,b)]||!waterAt(region,a,b))continue;
          ocean[idx(a,b)]=1;sea.push(idx(a,b));
        }
      }
      const seaAt=(x,y)=>{[x,y]=wrapPosition(region,x,y);return valid(x,y)&&!!ocean[idx(x,y)];};
      const adjacentLand=(x,y)=>directions.some(([dx,dy])=>land(x+dx,y+dy));
      // The raised shallow-water shrine has an explicit boardable marker.
      if(d.id==='shoal'&&Array.isArray(preferred)&&seaAt(...preferred))return preferred;
      const preferredSea=Array.isArray(preferred)&&seaAt(...preferred)&&adjacentLand(...preferred);
      // Find the nearest real shore by land steps from the destination.
      // Prefer a measured berth if its bank is in the same land component.
      const queue=[idx(...marker)],seen=new Uint8Array(map.w*map.h);seen[queue[0]]=1;
      let closest=null;
      for(let i=0;i<queue.length;i++){
        const [x,y]=coords(queue[i]);if(!valid(x,y))continue;
        for(const [dx,dy] of directions){
          const [a,b]=wrapPosition(region,x+dx,y+dy);if(!valid(a,b))continue;
          if(seaAt(a,b)&&adjacentLand(a,b)){
            if(preferredSea&&a===preferred[0]&&b===preferred[1])return preferred;
            if(!closest)closest=[a,b];
            if(!preferredSea)return closest;
          }
          const k=idx(a,b);if(land(a,b)&&!seen[k]){seen[k]=1;queue.push(k);}
        }
      }
      if(closest)return closest;
      // Isolated plateau (e.g. the Dragon Queen) cannot be left on foot.
      // Keep the verified berth if one exists; otherwise choose the closest
      // accessible ocean shore, never a trapped inland body of water.
      if(preferredSea)return preferred;
      let best=null,distance=Infinity;
      for(const i of sea){
        const [x,y]=coords(i);if(!adjacentLand(x,y))continue;
        const d=wrapDelta(region,x-marker[0],y-marker[1]).reduce((n,v)=>n+Math.abs(v),0);
        if(d<distance){best=[x,y];distance=d;}
      }
      return best;
    }
    // Arrival in Alefgard creates the port's ship but does not yet open
    // its locked gate. Keep that stage intact until the legitimate gate
    // event or an already-launched lower-world boat is recorded.
    const hasLowerShip=q=>q?.lowerBoat?.room==='lower'||q?.lowerVisited===true&&q.portDoor===true;
    function bringOwnedShip(d,region){
      const upper=region==='surface'&&(s.quest.shipGranted||s.quest.f60b8&0x80);
      if(!upper&&!(region==='lower'&&hasLowerShip(s.quest)))return false;
      const dock=returnShipDock(d,region);if(!dock)return false;
      if(upper){
        s.quest.shipGranted=true;s.quest.f60b8=(s.quest.f60b8&~0xc0)|0x80;
        s.quest.boat={room:region,x:dock[0],y:dock[1],dir:'down'};return true;
      }
      s.quest.lowerBoat={room:region,x:dock[0],y:dock[1],dir:'down'};return true;
    }
    // Correct invalid water coordinates in earned boats only. Valid ports
    // and berths (including those in the opposite world) are left untouched.
    function repairOwnedShips(){
      const q=s.quest;
      if(q.shipGranted&&(!q.boat||!waterAt(q.boat.room,q.boat.x,q.boat.y))){
        const berth=returnShipDock({id:'portoga',marker:[26,98],dock:[24,98]},'surface');
        if(berth){q.f60b8=(q.f60b8&~0xc0)|0x80;q.boat={room:'surface',x:berth[0],y:berth[1],dir:'down'};}
      }
      const invalidLower=!q.lowerBoat||!['lower','r145'].includes(q.lowerBoat.room)||!waterAt(q.lowerBoat.room,q.lowerBoat.x,q.lowerBoat.y);
      if(invalidLower&&hasLowerShip(q)){
        const berth=returnShipDock({id:'ladatorm',marker:[62,53]},'lower');
        if(berth)q.lowerBoat={room:'lower',x:berth[0],y:berth[1],dir:'down'};
      }else if(invalidLower&&q.lowerVisited){
        // Legacy arrivals without saved berth still have their ship inside
        // the locked port; restore it there, not outside the gate.
        const port=globalThis.DQ3LowerRoute?.port;
        if(port?.boat&&waterAt(port.room,...port.boat))q.lowerBoat={room:port.room,x:port.boat[0],y:port.boat[1],dir:'up'};
      }
    }
    const newEscapeEntrances=['r63','r61','r53','r54','r55','r49','r50','r58'];
    const escapeEntrances=new Set(['r45','r62','r46','r60','r151','r152','r47','r48','r52','r59','r8','r57','r64',...newEscapeEntrances]);
    const townOpenSky=new Set(['town','castle','r1','r6','r7','r9','r10','r11','r12','r14','r15','r16','r17','r18','r19','r20','r21','r22','r23','r24','r25','r26','r35','r51','r80','r85','r150',
      ...(globalThis.DQ3MerchantQuest?.phases?.map(p=>p.room)||[])]);
    const travelSky=()=>worldLayer(s.room)||((townOpenSky.has(s.room)||room().outer===true)&&
      !roofAt(s.x,s.y)&&!luidaInside()&&!indoor());
    const remakeFieldTravel=()=>!comparisonOnly||!!debugSession;
    const travelSeals=new Set(['r56','r96','r195','r197','r207','r208']);
    const endingTravelRooms=new Set(['r8','r107','r200','r201','r202','r203','r204']);
    const primordialRoom=(id=s.room)=>!!ancient?.isRoom(id)&&!rift?.isRoom(id)&&!globalThis.DQ3TimeVaults?.memorySpace(id);
    const primordialNoMagic=(id=s.room)=>primordialRoom(id)&&!s.quest.nizelphaBest;
    const primordialMagicText='このせかいでは　じゅもんの　ちからが　はたらかない。';
    const primordialCanRura=()=>rift?.muBraceletEquipped(fieldParty())===true;
    function sealedReturn(allowShip=false){
      if(globalThis.DQ3TimeVaults?.memorySpace(s.room))return 'きおくの　せかいでは　とべない。';
      if(primordialNoMagic()&&!primordialCanRura())return 'ときのうでわが　ひつようだ。';
      if((s.aboard&&!allowShip)||airborne()||s.quest.ramia?.aboard||(!s.complete&&remakeFieldTravel()))
        return 'いまは　ここから　とべない。';
      if(!remakeFieldTravel())return null;
      if(travelSeals.has(s.room))return 'ふしぎな　チカラに　かきけされた！';
      const q=s.quest;
      if(q.crownKing||q.trialParty?.length||assaram?.split||lateCut||chapterCut||sequence||
         q.ramia?.hatch>=0&&s.room==='r37'||(q.f60cb&144)===128||
         (q.f60c5&128)&&!q.lateComplete&&endingTravelRooms.has(s.room))
        return 'いまは　ここを　はなれられない。';
      return null;
    }
    function wingContext(){
      const returnBlockedText=primordialNoMagic()?'キメラのつばさは　つかえない。':sealedReturn();
      return {canReturn:!returnBlockedText&&(remakeFieldTravel()||travelSky())&&!s.quest.crownKing,
        returnDestinations:knownReturnDestinations(),returnBlockedText};
    }
    // Added dungeon floor IDs use the actual route table, never the old modern
    // layer's stale escapeAnchor. These targets stand beside, not on, the entrance.
    function extendedEscape(roomId=s.room){
      const out=(room,pos,dir='down')=>({id:'entrance',name:'そとへ　でた',room,pos:pos.slice(),dir,layer:'lower'});
      const R=rift,P=globalThis.DQ3ThirdTrials;if(!R||!P)return null;
      const d=R.muDungeon?.(roomId);if(d)return out(d.town||R.muSites.find(t=>t.id===d.site)?.room,d.returnAt);
      const trial=P.find(roomId);if(trial){return out(trial.site,[trial.gate[0]-1,trial.gate[1]],'left');}
      if(roomId===P.finalRoom)return out(ancient.shrine,[P.finalGate[0]-1,P.finalGate[1]],'left');
      const t=R.get(roomId);if(t)return out(R.shrine,[t.at[0],t.at[1]+1]);
      if(roomId===R.last)return out(R.shrine,[12,2]);
      if([R.first,R.second].includes(roomId))return out(P.finalRoom,[11,4]);
      if([R.yamatoCave1,R.yamatoCave2,R.yamatoResearch].includes(roomId))return out(R.yamatoTown,[8,4]);
      const siteId=R.raCaveFloor(roomId)?'ra-cave':R.watchFloor(roomId)?'watchtower':R.relayFloor(roomId)?'necro-relay':null;
      const site=R.muSites.find(a=>a.id===siteId);
      if(site)return out(R.continent,site.returnAt);
      return null;
    }
    function spellContext(){
      const openSky=travelSky()&&!airborne()&&!s.quest.crownKing;
      const travel={...wingContext(),returnDestinations:knownReturnDestinations(true)};
      if(primordialNoMagic()||s.aboard){travel.returnBlockedText=sealedReturn(true);travel.canReturn=!travel.returnBlockedText&&(remakeFieldTravel()||travelSky());}
      const extension=extendedEscape(),dungeon=!!extension||globalThis.DQ3WorldTree?.isRoom(s.room)||abyss?.isRoom(s.room)||hidden?.isDungeon(s.room)||[...newEscapeEntrances,'r45','r62','r228','r229','r230','r231','r46','r163','r164','r165','r47','r48','r52','r59','r60','r151','r152','r159','r160','r161','r162','r178','r187','r188','r189','r190','r191','r168','r169','r170','r219','r220','r221','r222','r232','r233','r235','r236','r238','r207','r208','r209','r210','r211','r212','r213','r214','r215','r216','r237','r8','r57','r167','r64','r239','r240','r241','r242','r200','r201','r202','r203'].includes(s.room);
      const sealing=['r197','r195','r56'].includes(s.room);
      const escapeBlocked=sealing||globalThis.DQ3TimeVaults?.isRoom(s.room)||['r204','r7','r146','r147','r83'].includes(s.room)||worldLayer(s.room)&&!s.aboard;
      return {room:s.room,x:s.x,y:s.y,surface:s.room==='surface',outdoors:openSky,
        aboard:s.aboard,...travel,freeRura:remakeFieldTravel(),
        escapeDestination:dungeon&&!escapeBlocked?(extension||s.escapeAnchor):null,blockedReturnSpends:dungeon||escapeBlocked&&!worldLayer(s.room),
        canEscape:escapeBlocked?false:undefined,escapeBlockedText:sealing?'しかし　じゅもんは　かきけされた！':undefined,
        effects:{repel:true,door:true,curse:true,time:true,chest:true,hazard:true,invisible:true}};
    }
    function applyFieldWarp(d,type,withFlightSound=false){
      if(!d?.room||!Array.isArray(d.pos))return;
      // A queued warp must never carry forced sea movement into a new map.
      if(olivia){olivia=null;if(walk?.olivia)walk=null;clearInputs();}
      if(type==='return'){
        // Return magic carries the party to land and relocates an owned vessel.
        s.aboard=false;
        const region=d.region??(s.layer==='lower'?'lower':'surface');
        s.layer=region==='lower'||region==='ancient'||region==='primordial'?'lower':'upper';
        if(region==='ancient'){if(s.quest.muRamiaCalled)s.quest.muRamiaPark=d.id==='ancient-atlantis'&&rift.atlantisRaised?.(s.quest)?(rift.atlantisRamiaPark||[166,191]).slice():d.park.slice();}
        else if(region!=='primordial')bringOwnedShip(d,region);
        // The Dragon Queen's plateau has no land or sea route off it.
        // Bring an already hatched Ramia, never grant access before hatching.
        if(region==='surface'&&d.id==='dragon-queen'&&(s.quest.ramia?.f60b9&64)&&s.quest.ramia.hatch===-1)
          s.quest.ramia={...s.quest.ramia,park:[103,50],aboard:false,dir:null,tick:0};
      }
      if(type!=='return'&&d.layer)s.layer=d.layer;
      if(withFlightSound)sound(withFlightSound==='spell'?'rura-spell-flight':'rura-flight');
      s.goal=d.name||'もどってきた';stairScene(d.room,d.pos,d.dir||'down',withFlightSound?(withFlightSound==='spell'?80:81):90,false,d.anchor);
    }
    function openChimeraWing(owner,slot){
      const item='キメラのつばさ',inventory=globalThis.DQ3FieldInventory;
      const fromReserve=owner==='reserve';
      const stack=()=>fromReserve&&addonBag?reserve.restore(s.reserveBag)[slot]:null;
      const caster=rows=>rows.find(m=>fromReserve?m.hp>0&&m.condition!=='paralyzed':m.id===owner);
      const valid=a=>a&&a.hp>0&&a.condition!=='paralyzed'&&Number.isInteger(slot)&&(fromReserve?stack()?.item===item:a.items[slot]===item);
      if(!inventory?.removeBagSlot||!valid(caster(fieldParty())))return false;
      const origin=fieldPanel,ctx=wingContext();
      if(!ctx.canReturn||!ctx.returnDestinations.length){
        fieldNotice([ctx.returnBlockedText||'しかし　なにも　おこらなかった。']);return 'submenu';
      }
      let cursor=0;
      const view=()=>({stage:'destination',cursor,destinations:ctx.returnDestinations.map(d=>d.name)});
      fieldPanel={kind:'wing',api:{view,input(k){
        if(k==='b'){fieldPanel=origin;sound('cancel');emit();return;}
        const c=wingContext(),ds=c.returnDestinations;
        if(['up','down','left','right'].includes(k)){
          const next=travelNav(k,cursor,ds.length);
          if(next!==cursor){cursor=next;sound('cursor');}
          emit();return;
        }
        if(k!=='a')return;
        const d=ds[cursor],rows=fieldParty(),a=caster(rows),i=rows.indexOf(a);
        if(!c.canReturn||!d?.room||!Array.isArray(d.pos)||!valid(a)){
          fieldPanel=origin;fieldNotice([c.returnBlockedText||'しかし　なにも　おこらなかった。']);return;
        }
        let committed=false;
        if(fromReserve){
          const next=reserve.take(s.reserveBag,item,stack()?.count);
          if(next.ok){s.reserveBag=next.bag;committed=true;}
        }else{
          rows[i]=inventory.removeBagSlot(a,slot);
          committed=applyFieldParty(rows);
        }
        if(!committed){
          fieldPanel=origin;fieldNotice(['しかし　なにも　おこらなかった。']);return;
        }
        sound('dialogue-confirm');
        closeFieldPanel(false);
        fieldNotice([a.name+'は　キメラのつばさを','つかった！'],()=>applyFieldWarp(d,'return',true),null,0,69);
      },draw(canvas,h){
        origin?.api?.draw?.(canvas,h);
        drawDestinations(view().destinations,cursor,h);
      }}};
      return 'submenu';
    }
    function castFieldSpell(casterId,spellId,targetId){
      const api=globalThis.DQ3FieldSpells;
      if(!api)return false;
      if(primordialNoMagic()&&(spellId!=='rura'||!primordialCanRura())){fieldNotice(['しかし　じゅもんは','ちからを　うしなっている。']);return true;}
      const r=api.cast({party:fieldParty(),casterId,spellId,targetId,context:spellContext(),rng:opt.battleRandom});
      if(!r)return false;
      if(r.ok||r.cost>0)applyFieldParty(r.party);
      closeFieldPanel(false);
      const successfulRura=spellId==='rura'&&r.ok&&r.transition?.type==='return'&&!!r.transition.to?.room&&Array.isArray(r.transition.to.pos);
      const castCue=successfulRura?'rura-spell-cast':r.spell&&spellId!=='remuol'?'fc-spell-cast':null;
      if(r.ok&&['r197','r195','r56'].includes(s.room)&&['door','time','invisible'].includes(r.stepEffect?.type)){
       fieldNotice([...(r.lines||[]),'しかし　じゅもんは　かきけされた！'],undefined,castCue);return true;
      }
      fieldNotice(r.lines?.length?r.lines:['しかし　なにもおこらなかった。'],()=>{
       if(r.ok&&r.stepEffect?.type==='repel'){s.repelSteps=r.stepEffect.steps||0;emit();}
       if(r.ok&&r.stepEffect?.type==='invisible'){
        beginInvisibility(false,r.stepEffect.steps||25);
        emit();
       }
       if(r.ok&&r.stepEffect?.type==='hazard'){s.tramana={started:hazardAt(s.x,s.y)>0};emit();}
       if(r.ok&&r.stepEffect?.type==='door'){
        const keys=globalThis.DQ3FieldKeys,m=nativeData();
        const input={room:s.room,x:s.x,y:s.y,dir:s.dir,roomId:m?.id,roomType:m?.type,width:m?.w,height:m?.h,
         properties:m?.properties,outsideTile:m?.outside,rawTile:(x,y)=>nativeTile(x,y)};
        const door=keys?.plan(s.quest,input);
        if(!door||!doQuest('use',{item:keys.KEYS[door.tier],owner:casterId,spellDoor:true}))
         fieldNotice(['しかし　なにも　おこらなかった！']);
       }
       if(r.ok&&r.stepEffect?.type==='time'){
        const c=spellContext();
        const urban=['town','registration','upstairs','home','castle','king','r9','r1','r10','r14','r15','r21','r23','r97','r98','r113','r6','r95'].includes(s.room);
        if((c.outdoors||urban||['r60','r237'].includes(s.room))&&!airborne()&&!(['r12','r122'].includes(s.room)&&((s.quest.f60b7&128)||(assaram&&assaram.stage!=='done')))){
         // The original spell's field palette cycles and urban fade are
         // deliberately distinct. Freeze input and keep party coordinates
         // until the native clock change / town reload is committed.
         const start=transitionFx.ranarutaStart(s.quest.fieldClock??(s.quest.overworldNight?151:0));
         const finish=()=>{
          if(s.room==='r6'){s.quest.samanaoGraveStair=false;if(s.quest.samanaoFuneralHeard){s.quest.samanaoFuneralDone=true;s.quest.f60ca=(s.quest.f60ca||0)|8;}}
          s.quest.fieldClock=s.quest.overworldNight?61:151;
          s.quest.overworldNight=s.quest.fieldClock>=120;
          if(['town','registration','upstairs','home','castle','king'].includes(s.room))setScene('town',[0,30],'right');
          else if(s.room==='r9')setScene('r9',[0,8],'right');
          else if(['r60','r237'].includes(s.room))setScene('r60',[14,39],'up');
          else if(urban&&s.fieldArrival?.pos?.length===2)setScene(s.fieldArrival.room,s.fieldArrival.pos,s.fieldArrival.dir);
          else {resetResidents();emit();}
         };
         const fieldPalette=!urban&&c.outdoors&&['surface',ancient?.field,rift?.continent].includes(s.room);
         if(fxEnabled)draw();
         if(fieldPalette&&!reducedMotion&&fxEnabled){
          for(const p of transitionFx.ranarutaPalettes){
           const url='./assets/surface-atlas'+(p==='normal'?'':'-'+p)+'.png'+(s.room==='surface'?'?v=1.0.279':'');
           bitmap(url);
          }
          beginScreenCut('ranarutaField',finish,null,false,{ranarutaStart:start,duration:transitionFx.ranarutaFieldFrames(start)});
         }else beginScreenCut('ranarutaTown',finish);
        }else fieldNotice(['しかし　なにも　おこらなかった！']);
       }
       if(r.ok&&r.stepEffect?.type==='chest'){
        const examine=globalThis.DQ3Treasure?.inspect(s.room,s.x,s.y,s.quest)||globalThis.DQ3FirstKandata?.inspect(s.room,s.x,s.y,s.quest);
        const map=nativeData(),raw=nativeTile(s.x,s.y),chest=map&&(map.properties[raw&31]&15)===3;
        const sample=s.room==='r59'&&s.x===6&&s.y===19?311:s.room==='town'&&s.x===6&&s.y===17?314:null;
        const id=chest&&s.room==='r211'?312:examine?313:sample;
        const lines=id?campaign.data.messages[id]?.flat():null;
        fieldNotice(lines?.length?lines:['しかし　なにも　おこらなかった！']);
       }
       if(r.ok&&r.transition)applyFieldWarp(r.transition.to,r.transition.type,successfulRura?'spell':false);
      },castCue,successfulRura?25:18,successfulRura?56:0);
      return true;
    }
    const whistle=Object.freeze({id:'whistle',label:'くちぶえ',mp:0});
    const merchantField=Object.freeze([Object.freeze({id:'dig',label:'あなほり',mp:0,rank:3}),Object.freeze({id:'shout',label:'おおごえ',mp:15,rank:7})]);
    let digs=0,shoutReuse=0;
    const travelRandom=opt.fieldSkillRandom??Math.random;
    const openTravelService=()=>{
      const i=Math.floor(travelRandom()*3);
      if(i===0){const stock=globalThis.DQ3FieldShop?.stock(23)||[];
        return openNativeShop({id:'travel-merchant',kind:'item',stock});
      }
      if(i===1){inn(10);return true;}
      return openChurch(true);
    };
    const fieldSkillList=actor=>{
      if(debugActor(actor?.id))actor={...actor,debugSkills:debugActor(actor.id).skills};
      const opts={mastery:masteryLive()};
      const canWhistle=actor?.hp>0&&(actor.debugSkills?.includes(whistle.id)||actor.retainedSkills?.includes(whistle.id)||opts.mastery&&jobMastery.hasRank(actor,'jester',2));
      const merchant=actor?.hp>0?merchantField.filter(v=>actor.debugSkills?.includes(v.id)||actor.retainedSkills?.includes(v.id)||opts.mastery&&jobMastery.hasRank(actor,'merchant',v.rank)):[];
      return [...(globalThis.DQ3ThiefField?.skills(actor,opts)||[]),...(globalThis.DQ3FieldRescue?.skills(actor,opts)||[]),...(canWhistle?[whistle]:[]),...merchant];
    };
    const rescueScope=()=>({enabled:extraFieldOn()&&!s.checkpoint&&!comparisonOnly,room:s.room,x:s.x,y:s.y,dir:s.dir,quest:s.quest,night:s.quest.overworldNight===true,doorOpen:s.room==='r69'&&(nativeTile(8,5)&31)===8});
    const fieldRescueActors=()=>globalThis.DQ3FieldRescue?.actors(rescueScope(),s.fieldRescue)||[];
    const fieldRescueKeeper=()=>{const k=globalThis.DQ3FieldRescue?.keeper;return rescueScope().enabled&&k?.room===s.room?k:null;};
    function tryFieldRescue(x,y){
      const api=globalThis.DQ3FieldRescue,keeper=fieldRescueKeeper();
      if(keeper?.x===x&&keeper?.y===y){
        const count=api.restore(s.fieldRescue).length;
        const redeem=()=>{
          const reward=api.pending(s.fieldRescue,s.fieldRescueClaims)[0];
          if(!reward){fieldNotice(['まものたちは　げんきじゃよ。','これからも　たすけてやってくれ。']);return;}
          const [n,item]=reward,receipt=grantEventAward(item);
          if(!receipt){fieldNotice(['もちものが　いっぱいだ。','また　うけとりに　くるがよい。']);return;}
          s.fieldRescueClaims=api.restoreClaims([...(s.fieldRescueClaims||[]),n],s.fieldRescue);
          say('rescue-reward',()=>{if(api.pending(s.fieldRescue,s.fieldRescueClaims).length)redeem();},[
            ['まものたちから　おれいの','おくりものが　とどいた！'],receipt
          ]);
        };
        const pending=api.pending(s.fieldRescue,s.fieldRescueClaims);
        say('rescue-keeper',pending.length?redeem:null,[
          ['＊「まものにも　こころがある。','　　たすけたものたちは','　　あんしんして　くらせるよう','　　ここで　せわをしよう。'],
          ['　　いままでに　ほごしたのは','　　'+fullWidth(count)+'ひき　じゃ。'],
          ...(pending.length?[['　　おれいの　おくりものを','　　あずかっておるぞ。']]:[['　　３びき　６ぴき　９ひき','　　１２ひき　たすけるたびに','　　おれいが　とどくそうじゃ。']])
        ]);return true;
      }
      const r=fieldRescueActors().find(a=>a.x===x&&a.y===y);
      if(!r)return false;
      const attempt=()=>api.protect(rescueScope(),s.fieldRescue,r.id);
      if(!attempt()){fieldNotice(['まものは　こちらを　みている。']);return true;}
      say('rescueConfirm',yes=>{
        if(!yes)return;
        const out=attempt();if(!out)return;
        s.fieldRescue=out.records;
        const pending=api.pending(s.fieldRescue,s.fieldRescueClaims);
        fieldNotice([...out.lines,...(pending.length?['ダーマの　まものがかりに','はなしを　きいてみよう。']:[])]);
      },[{lines:[...r.intro,'ほごしますか？'],choice:true}]);
      return true;
    }
    function castJobFieldSkill(id,owner){
      if(!extraFieldOn())return false;
      const rows=fieldParty(),actor=rows.find(a=>a.id===owner);
      if(actor&&debugActor(owner))actor.debugSkills=debugActor(owner).skills;
      if(primordialNoMagic()&&['remirama','shout'].includes(id)&&fieldSkillList(actor).some(v=>v.id===id)){fieldNotice([primordialMagicText]);return true;}
      if(id==='dig'||id==='shout'){
        const move=fieldSkillList(actor).find(v=>v.id===id);if(!move)return false;
        const blocked=s.aboard||airborne()||s.checkpoint;
        const land=worldLayer(s.room),terrain=land?fieldTile(s.room,s.x,s.y):nativeTile(s.x,s.y);
        if(blocked||id==='shout'&&(!land||!terrain)){fieldNotice(['ここでは　つかえない！']);return false;}
        if(id==='shout'){
          const free=actor.maxMp===0;
          if(free&&shoutReuse>0){fieldNotice(['まだ　こえが','かれている！']);return false;}
          if(!free&&actor.mp<move.mp){fieldNotice(['ＭＰが　たりない！']);return false;}
          actor.mp-=free?0:move.mp;
          if(!applyFieldParty(rows))return false;
          if(free)shoutReuse=48;
          closeFieldPanel(false);sound('fc-spell-impact');return openTravelService();
        }
        closeFieldPanel(false);
        sound('fc-spell-impact');const roll=digs++<5?travelRandom():1;
        if(roll>=.125){fieldNotice(['しかし　なにも','みつからなかった。']);return true;}
        if(roll<.04){
          const inv=globalThis.DQ3FieldInventory;
          const item=travelRandom()<.7?'やくそう':'どくけしそう';
          if(inv?.canReceive?.(actor,item)!==false&&actor.items.length<8){
            actor.items.push(item);
            if(applyFieldParty(rows)){fieldNotice([item+'を　ほりあてた！']);return true;}
          }
        }
        const coins=1+Math.floor(travelRandom()*14);
        s.gold=Math.min(9999999,s.gold+coins);
        fieldNotice([fullWidth(coins)+'ゴールドを','ほりあてた！']);
        return true;
      }
      if(id==='whistle'){
        // A vessel on an encounter-enabled water tile uses the same forced
        // encounter path as land; only flight/checkpoint remains blocked.
        if(!fieldSkillList(actor).some(v=>v.id===id)||airborne()||s.checkpoint)return false;
        closeFieldPanel(false);
        sound('fc-spell-cast');if(!startNormalEncounter([s.x,s.y],true))fieldNotice(['しかし　まものは','あらわれなかった！']);
        return true;
      }
      if(id==='wild-sense'){
        if(!fieldSkillList(actor).some(x=>x.id===id))return false;
        const report=globalThis.DQ3FieldRescue.hint(rescueScope(),s.fieldRescue);
        closeFieldPanel(false);
        fieldNotice(!report?.known?['このばしょの　けはいは','まだ　しらべられない。']:report.count?['まものの　けはいが','あと　'+fullWidth(report.count)+'ひき　する。']:report.waiting?['まものの　けはいが　するが','いまは　すがたが　みえない。']:['ほごできる　まものは','もう　のこっていない。']);
        return true;
      }
      const out=globalThis.DQ3ThiefField?.use(id,{actor,room:s.room,quest:s.quest,mastery:masteryLive()});
      if(!out?.ok){
        fieldNotice(out?.reason==='mp'?['ＭＰが　たりない！']:out?.reason==='unmapped'?['このばしょの　たからは','まだ　しらべられない。']:['しかし　なにも　おこらなかった！']);
        return false;
      }
      if(out.mpCost>0){
        actor.mp-=out.mpCost;
        if(!applyFieldParty(rows))return false;
      }
      if(id==='sneak')s.sneakSteps=out.steps;
      if(id==='remirama')fieldGlow={room:s.room,until:frame+240,points:out.points};
      closeFieldPanel(false);
      if(id==='treasure-nose')fieldNotice(out.count?['このフロアに　たからが','あと　'+fullWidth(out.count)+'こ　のこっている。']:['しらべられる　たからは','もう　のこっていない。']);
      if(id==='sneak')fieldNotice(['しばらく　まものに','みつかりにくく　なった。']);
      if(id==='remirama'&&!out.points.length)fieldNotice(['ひかる　たからは','みつからなかった。']);
      sound('fc-spell-impact');
      emit();return true;
    }
    function ruraSegments(ds){
      const pages=[];for(let i=0;i<ds.length;){let end=i+1,era=ds[i].region==='ancient';while(end<ds.length&&end-i<TRAVEL_PAGE&&(ds[end].region==='ancient')===era)end++;pages.push({first:i,end});i=end;}
      return pages.map((p,index)=>({...p,index,count:pages.length}));
    }
    function basicSpellMenu(){
      let owner=0,choice=0,targ=0,stage='owner',book='spells',ds=[],header=false;
      const PAGE=8,clamp=(n,len)=>Math.min(Math.max(0,n),Math.max(0,len-1));
      const roster=()=>fieldParty();
      const spells=actor=>globalThis.DQ3FieldSpells?.list(actor)||[];
      const skills=actor=>extraFieldOn()?fieldSkillList(actor):[];
      const entries=actor=>book==='skills'?skills(actor):spells(actor);
      // Rev0A field spells occupy one column of at most eight rows. The
      // sage's native priest and mage lists start separate pages even if
      // together they would fit in eight rows. Keep extensions in their
      // existing list order, filling the final page before adding another.
      function abilityPages(actor,ss,kind){
        const pages=[];
        const push=(from,to)=>{for(let i=from;i<to;i+=PAGE)pages.push({book:kind,first:i,end:Math.min(to,i+PAGE)});};
        const sage=kind==='spells'&&(jobMastery?.spellBase(actor?.job)||actor?.job)==='sage';
        const mageStart=sage?ss.findIndex(v=>Object.hasOwn(v.levels||{},'mage')):-1;
        const split=mageStart>0&&ss.slice(0,mageStart).some(v=>Object.hasOwn(v.levels||{},'cleric'))?mageStart:0;
        if(split)push(0,split);
        push(split,ss.length);
        return pages;
      }
      // One circular sequence, all spell pages followed by all field-skill
      // pages. Empty books have no page in the sequence. Comparison mode
      // still uses the original A-on-header input (no left/right shortcut).
      function abilityRing(actor,ss){
        const pages=[...abilityPages(actor,book==='spells'?ss:spells(actor),'spells'),
          ...abilityPages(actor,book==='skills'?ss:skills(actor),'skills')];
        if(!pages.length)pages.push({book,first:0,end:0});
        return pages.map((v,index)=>({...v,index,count:pages.length,
          bookIndex:pages.slice(0,index).filter(p=>p.book===v.book).length,
          bookCount:pages.filter(p=>p.book===v.book).length}));
      }
      const abilityPage=(actor,ss)=>{const pages=abilityRing(actor,ss);return pages.find(v=>v.book===book&&choice>=v.first&&choice<v.end)||pages.find(v=>v.book===book)||pages[0];};
      function advancePage(actor,ss,direction,sameBook=false){
        const ring=abilityRing(actor,ss),page=abilityPage(actor,ss);
        const pages=sameBook?ring.filter(v=>v.book===page.book):ring;
        if(pages.length<=1)return false;
        const at=pages.findIndex(v=>v.index===page.index),next=pages[(at+direction+pages.length)%pages.length];
        book=next.book;choice=next.first;header=false;return true;
      }
      function input(k){
        const rows=roster(),member=rows[owner],dy=k==='up'?-1:k==='down'?1:0;
        const ss=entries(member),page=abilityPage(member,ss);
        // Keep A for the original spell book. A right press on the selected
        // name opens that character's field techniques without a drawn hint.
        if(k==='right'&&stage==='owner'&&member&&extraFieldOn()){
          const reason=member.hp<=0||member.condition==='dead'?[member.name+'は　しんでいるので','とくぎを　つかえない。']:
            member.condition==='paralyzed'?[member.name+'は　からだが　しびれて','とくぎを　つかえない。']:
            member.condition==='confused'?[member.name+'は　こんらんしていて','とくぎを　つかえない。']:
            !skills(member).length?[member.name+'は　いどうちゅうの','とくぎを　おぼえていない。']:null;
          if(reason){sound('dialogue-confirm');fieldNotice(reason);}
          else{stage='list';book='skills';choice=0;header=false;sound('confirm');emit();}
          return;
        }
        if((k==='left'||k==='right')&&stage==='list'){
          if(!comparisonOnly&&advancePage(member,ss,k==='right'?1:-1)){sound('cursor');emit();}
          return;
        }
        if(stage==='destination'&&['up','down','left','right'].includes(k)){
          const pages=ruraSegments(ds),page=pages.find(p=>targ>=p.first&&targ<p.end)||pages[0];
          const next=!page?targ:k==='left'||k==='right'?pages[(page.index+(k==='right'?1:pages.length-1))%pages.length].first:Math.max(page.first,Math.min(page.end-1,targ+(k==='down'?1:-1)));
          if(next!==targ){targ=next;sound('cursor');}
          emit();return;
        }
        if(k==='b'){
          if(stage==='owner')closeFieldPanel(true);
          else if(stage==='list'){stage='owner';choice=0;book='spells';header=false;}
          else {stage='list';targ=0;}
          sound('cancel');
        }else if(dy){
          if(stage==='owner')owner=clamp(owner+dy,rows.length);
          else if(stage==='list'){
            if(header){if(dy>0){header=false;choice=page.first;sound('cursor');}}
            else if(dy<0&&choice===page.first&&page.bookCount>1){header=true;sound('cursor');}
            else choice=Math.max(page.first,Math.min(Math.max(page.first,page.end-1),choice+dy));
          }
          else targ=clamp(targ+dy,stage==='destination'?ds.length:rows.length);
        }else if(k==='a'){
          if(stage==='owner'&&member){
            const why=globalThis.DQ3FieldSpells?.whyUnavailable?.(member),spellRows=spells(member);
            if(why){sound('dialogue-confirm');fieldNotice(why);}
            else if(!spellRows.length){sound('dialogue-confirm');fieldNotice([member.name+'は　いどうちゅうの','じゅもんを　おぼえていない。']);}
            else{sound('confirm');stage='list';book='spells';choice=0;header=false;}
          }else if(stage==='list'&&header&&page.bookCount>1){
            // Keep the original header action inside the current book. Only
            // the unadvertised horizontal shortcut crosses into skills.
            advancePage(member,ss,1,true);sound('confirm');
          }else if(stage==='list'&&ss[choice]){
            // Accepted A presses get exactly one decision cue. Use the
            // native confirmation pulse on a separate voice path if a
            // spell message follows, so its first letter cannot cut it off.
            if(book==='skills'){sound('dialogue-confirm');castJobFieldSkill(ss[choice].id,member.id);return;}
            const spell=ss[choice], context=spellContext();
            if(primordialNoMagic()&&(spell.id!=='rura'||!primordialCanRura())){fieldNotice(['しかし　じゅもんは','ちからを　うしなっている。']);return;}
            if(member.mp<globalThis.DQ3FieldSpells.mpCost(spell,context,member)){sound('dialogue-confirm');fieldNotice(['ＭＰが　たりない！']);return;}
            if(spell.target==='destination'){
              if(context.returnBlockedText){sound('dialogue-confirm');fieldNotice([context.returnBlockedText]);return;}
              if((context.canReturn||context.blockedReturnSpends)&&context.returnDestinations.length){
                sound('confirm');ds=context.returnDestinations;stage='destination';targ=0;
              }else{sound('dialogue-confirm');fieldNotice(['いまは　いけるところが　ない。']);}
            }
            else if(['ally','member','single','living','dead','single-ally'].includes(ss[choice].target)){sound('confirm');stage='target';targ=0;}
            else{sound('dialogue-confirm');castFieldSpell(rows[owner].id,ss[choice].id);}
          }else if(stage==='target'&&member&&ss[choice]&&rows[targ]){
            sound('dialogue-confirm');castFieldSpell(member.id,ss[choice].id,rows[targ].id);
          }else if(stage==='destination'&&member&&ss[choice]&&ds[targ]){
            sound('dialogue-confirm');castFieldSpell(member.id,ss[choice].id,ds[targ].id);
          }
        }
        emit();
      }
      function draw(ctx,h){
        const rows=roster(),member=rows[owner],ss=entries(member),page=abilityPage(member,ss);
        const pane=(x,y,w,title,names,cur)=>{
          h.windowBox(x,y,w,16+Math.max(1,names.length)*16,title);
          names.forEach((v,i)=>h.text(v,x+16,y+16+i*16));
          if(names.length)h.cursor(x+8,y+16+cur*16);
        };
        pane(80,32,80,'じゅもん',rows.map(r=>r.name),owner);
        if(stage!=='owner'){
          const list=ss.slice(page.first,page.end),isSkill=book==='skills';
          const labels=list.map(r=>isSkill?r.label:r.name);
          const costs=list.map(r=>isSkill&&r.mp?fullWidth(r.mp):'');
          const width=Math.max(64,24+8*Math.max(0,...labels.map((label,i)=>[...label].length+(costs[i]?1+[...costs[i]].length:0))));
          const x=Math.min(160,248-width);
          // Native field spell panel has no name/title/page number. Widen
          // only when extended labels or skill MP actually need the pixels.
          h.windowBox(x,16,width,16+16*Math.max(1,list.length));
          labels.forEach((label,i)=>h.text(label,x+16,32+i*16));
          costs.forEach((mp,i)=>{if(mp)h.text(mp,x+width-8-8*[...mp].length,32+i*16);});
          if(page.bookCount>1){
            if(ctx?.fillRect){ctx.fillStyle='#000';ctx.fillRect(x+8,16,24,8);}
            h.text('→',x+16,16);
            if(header&&stage==='list')h.cursor(x+8,16);
          }
          if(list.length&&!header)h.cursor(x+8,32+(choice-page.first)*16);
        }
        if(stage==='target')pane(32,48,64,'だれに',rows.map(r=>r.name),targ);
        if(stage==='destination')drawDestinations(ds.map(r=>r.name),targ,h,ruraSegments(ds).find(p=>targ>=p.first&&targ<p.end));
      }
      return {input,draw,view:()=>{
        const a=roster()[owner],page=abilityPage(a,entries(a));
        return {stage,owner,choice,targ,book,header,page:page.index,pages:page.count,bookPage:page.bookIndex,bookPages:page.bookCount,pageFirst:page.first,pageEnd:page.end,destinations:stage==='destination'?ds.map(d=>d.name):undefined};
      }};
    }
    function showReserveReceipt(item,done){
      say('reserveReceived',done,[{lines:[item+'を','ふくろに　いれた。'],blink:true}]);
    }
    function offerReceiveReserve(item,{onCommit,onDecline,announce=true,allowImportant=false}){
      const allFull=()=>{const rows=fieldParty();return rows.length>0&&rows.every(row=>row.items.length>=8);};
      if(!addonBag||!allFull()||!reserve.receive(s.reserveBag,item,{allowImportant}).ok)return false;
      say('reserveReceive',yes=>{
        if(!yes||!addonBag||!allFull()){onDecline();return;}
        const next=reserve.receive(s.reserveBag,item,{allowImportant});
        if(!next.ok){onDecline();return;}
        const prev=s.reserveBag;
        s.reserveBag=next.bag;
        if(onCommit()!==true){s.reserveBag=prev;onDecline();return;}
        if(announce)showReserveReceipt(item);
      },[{lines:[item+'を','ふくろに　いれますか？'],choice:true}]);
      return true;
    }
    function packReserve(){
      const r=reserve.organize({party:fieldParty(),bag:s.reserveBag});
      if(!r.moved&&!r.reordered)return [r.full?'ふくろに　これいじょう　はいらない。':'ふくろに　うつす　どうぐはない。'];
      if(r.moved&&!applyFieldParty(r.party))return ['しかし　なにも　おこらなかった。'];
      s.reserveBag=r.bag;
      return [...(r.moved?['どうぐを　ふくろへ　うつした。']:[]),...(r.reordered?['ふくろの　なかみを　せいりした。']:[]),...(r.full?['いりきらない　どうぐは　のこした。']:[])];
    }
    function healPartyFully(){
      if(primordialNoMagic())return ['このせかいでは　じゅもんが','つかえない。'];
      const r=globalThis.DQ3FieldHeal?.heal({party:fieldParty(),rng:opt.battleRandom});
      if(!r)return ['まだ　つかえない。'];
      if(r.casts.length){
        if(!applyFieldParty(r.party))return ['しかし　なにも　おこらなかった。'];
        return r.reason==='full'?['なかまの　ＨＰが　かいふくした！','つかったＭＰ：'+fullWidth(r.spent)]
          :['かいふくできるだけ　かいふくした。','つかったＭＰ：'+fullWidth(r.spent)];
      }
      return [({'no-living':'かいふくできる　なかまが　いない。','already-full':'みんな　げんきだ。','no-mp':'ＭＰが　たりない！','no-magic':'つかえる　かいふくじゅもんがない。'})[r.reason]||'なにも　おこらなかった。'];
    }
    function moveReserve(req){
      const r=reserve?.move({...req,bag:s.reserveBag,party:fieldParty()});
      if(!r?.ok)return r;
      if(!applyFieldParty(r.party))return {ok:false,reason:'owner'};
      s.reserveBag=r.bag;return r;
    }
    function openSettings(){
      if(!canSettings||s.checkpoint||fieldPanel?.kind!=='status')return false;
      const from=fieldPanel;
      const api=globalThis.DQ3FieldSettings?.create({getSettings:()=>({...preferences}),setSettings:updateSettings,lockedKeys,features:[{key:'bgm',label:'BGMの おんりょう',type:'volume'},{key:'se',label:'こうかおんの おんりょう',type:'volume'},{key:'travelers',label:'ルイーダの たびびと',default:false}],onChange:emit,onBack:()=>{fieldPanel=from;openFieldPanel('status');}});
      if(!api)return false;
      fieldPanel={kind:'settings',api};s.mode='fieldPanel';api.open();return true;
    }
    function openMedalPanel(kind){
      if(!medals||comparisonOnly||s.checkpoint||debugSession)return false;
      const origin=kind==='book'?fieldPanel:null;
      const api=medals.panel({kind,getData:()=>s.monsterMedals,onSound:sound,onClose:()=>{
        if(origin){fieldPanel=origin;s.mode='fieldPanel';emit();}
        else closeFieldPanel(false);
      },onClaim:(n,item)=>{
        const record=medals.claim(s.monsterMedals,n,item);
        if(!record)return false;
        // Permanent collection perks/title need no inventory slot; equipment
        // is committed only after a successful party or reserve-bag award.
        if(medals.requiresItem(n)&&awardPachisi(item)!==true)return false;
        s.monsterMedals=record;emit();return true;
      }});
      fieldPanel={kind:'monsterMedals',api};s.mode='fieldPanel';emit();return true;
    }
    function openFieldPanel(kind){
      let api=null;
      if(kind==='status')api=globalThis.DQ3FieldStatus?.create({
        getParty:fieldParty,getGold:()=>s.gold,onReorder:reorderFieldParty,onSound:sound,...(growthBooks&&!comparisonOnly&&!s.checkpoint?{getGrowthRates:growthRates}:{}),stepBack:opt.stepBack===true,onClose:back=>closeFieldPanel(back===true),onChange:emit,
        ...(medals&&!comparisonOnly&&!s.checkpoint&&!debugSession?{onMonsterBook:()=>openMedalPanel('book')}:{}),
        ...(addonBag?{onBagSort:packReserve}:{}),...(preferences.mantan?{onAutoHeal:healPartyFully}:{}),...(canSettings?{onSettings:openSettings}:{}),...(canSettings||debugSession?{getKnownSpells,getKnownSkills}:{}),...(masteryLive()||debugSession?.party.some(x=>x.masterAll)?{getMasteryRows:masteryRows}:{})});
      else if(kind==='spell')api=basicSpellMenu();
      else api=globalThis.DQ3FieldInventory?.create({fastText:opt.fastText,equipmentExtras:preferences.equip&&!s.checkpoint,
        getParty:fieldParty,onCommit:applyFieldParty,onUse:doFieldUse,onSound:sound,
        ...(addonBag&&kind==='items'?{
          getReserve:()=>reserve.restore(s.reserveBag),onReserveMove:moveReserve,
          onReserveUse:({item,slot,target})=>doFieldUse({item,slot,target,owner:'reserve'})
        }:{}),
        stepBack:opt.stepBack===true,onClose:back=>closeFieldPanel(back===true),onChange:emit,onMessage:fieldNotice,
        canDiscard:({item})=>canDiscardFieldItem(item)
      });
      if(!api){if(kind==='items'&&quest)openItems();return;}
      fieldPanel={kind,api};s.mode='fieldPanel';
      api.open?.(kind==='equip'?'equip':'items');emit();
    }
    const cleanVaultPending=items=>Array.isArray(items)?items.filter(x=>typeof x==='string'&&x.length<=24).slice(0,8):[];
    function fillVault(items,merchant=false){
      const vault=globalThis.DQ3FieldVault;
      if(!vault||merchant&&s.vaultMerchantMigrated)return;
      const pending=cleanVaultPending(s.vaultPending);
      if(merchant){
        const result=vault.transferMerchant({vault:s.vault,items:cleanVaultPending(items)});
        s.vault=result.vault;s.vaultPending=pending.concat(result.overflow);
        s.vaultMerchantMigrated=true;return;
      }
      const restored=vault.reconcileOverflow({vault:s.vault,overflow:pending});
      s.vault=restored.vault;s.vaultPending=restored.overflow;
    }
    function openVault(){
      const vault=globalThis.DQ3FieldVault;
      if(!vault?.matches(s.room,s.x,s.y,s.dir,luidaInside()))return false;
      if(s.quest.merchantRecord?.id)fillVault(s.quest.merchantRecord.items,true);
      const api=vault.create({
        stepBack:opt.stepBack===true,
        getParty:fieldParty,getGold:()=>s.gold,getVault:()=>s.vault,
        commit:({party,gold,vault:stored})=>{
          if(!applyFieldParty(party))return false;
          s.gold=gold;s.vault=stored;fillVault([]);return true;
        },
        onClose:()=>closeFieldPanel(false),onChange:emit
      });
      fieldPanel={kind:'vault',api};s.mode='fieldPanel';api.open();return true;
    }
    function offerZenithianSatori(){
      const api=globalThis.DQ3JobMastery;
      if(!masteryLive()||s.checkpoint||!api||!(s.quest.shinryuWins>0))return false;
      const name=api.hiddenItems.zenithian,quest=s.quest;
      const pending=row=>api.eligible('zenithian',row.masteryWins)&&
        !api.zenithianClaims(quest).includes(row.id)&&
        !api.cleanLicenses(row.vocationLicenses).includes('zenithian')&&!row.items.includes(name);
      const rows=fieldParty(),candidates=rows.filter(pending);
      if(!candidates.length){
        say('zenith-satori-lore',restoreHiddenSpring,[['＊「ふたつの　たかみを　きわめし','　　ものに　てんくうの　みちが','　　ひらかれるであろう。」']]);return true;
      }
      const chosen=candidates.find(r=>r.items.length<8&&r.hp>0);
      if(!chosen){say('zenith-satori-full',restoreHiddenSpring,[['＊「どうぐに　あきを　つくり','　　また　おいでなされ。」']]);return true;}
      say('zenith-satori-offer',yes=>{
        if(s.quest!==quest)return;
        if(!yes){restoreHiddenSpring();return;}
        const current=fieldParty(),row=current.find(r=>r.id===chosen.id);
        if(!row||!pending(row)||row.items.length>=8)return;
        row.items=[...row.items,name];
        if(!applyFieldParty(current))return;
        quest.zenithianClaims=[...api.zenithianClaims(quest),row.id];
        fieldNotice([row.name+'は',name+'を　てにいれた！'],restoreHiddenSpring);
      },[{lines:['＊「おぬしは　ふたつの　みちを','　　きわめたようじゃな。']},{lines:[chosen.name+'に　てんくうの','さとりを　さずけよう。','　　うけとるかね？'],choice:true}]);return true;
    }
    function offerDamaSatori(){
      if(!masteryLive())return false;
      const candidates=[
        {bit:1,name:'ドラゴンのさとり',ready:!!(s.quest.f60cb&128)},
        {bit:2,name:'はぐれのさとり',ready:s.quest.lowerVisited===true&&!!(s.quest.f60b6&128)}
      ];
      const gift=candidates.find(g=>g.ready&&!(s.quest.hiddenSatoriReceived&g.bit));
      if(!gift)return false;
      const {name,bit}=gift, questAtOffer=s.quest;
      function pending(){return masteryLive()&&s.quest===questAtOffer&&!(s.quest.hiddenSatoriReceived&bit);}
      function mark(){if(!pending())return false;s.quest.hiddenSatoriReceived=(s.quest.hiddenSatoriReceived||0)|bit;return true;}
      function noRoom(){fieldNotice(['どうぐが　いっぱいのようじゃ。','あきを　つくったら　またおいで。']);}
      say('dama-satori-offer',yes=>{
        if(!yes){openDama(true);return;}
        if(!pending())return;
        const rows=fieldParty();
        const row=rows.find(r=>r.items.length<8&&!r.condition)||rows.find(r=>r.items.length<8);
        if(!row){if(!offerReceiveReserve(name,{onCommit:mark,onDecline:noRoom}))noRoom();return;}
        row.items=[...row.items,name];
        if(!applyFieldParty(rows)||!mark())return;
        fieldNotice([row.name+'は',name+'を　てにいれた！']);
      },[{lines:['＊「そなたらの　たびを　きいたぞ。',name+'を　さずけよう。','　　うけとるかね？'],choice:true}]);
      return true;
    }
    function openDama(skipGift=false,ancientDharma=false){
      const dama=globalThis.DQ3Dama;
      if(!guild||!(ancientDharma?s.room==='muSite-dharma':dama?.matches(s.room,s.x,s.y,s.dir)))return false;
      if(!skipGift&&offerDamaSatori())return true;
      const mastery=masteryLive();
      const api=dama.create({
        stepBack:opt.stepBack===true,
        getParty:fieldParty,onChange:emit,onSound:sound,onClose:()=>closeFieldPanel(false),hdJobs:(opt.hdJobs===true||mastery)&&!comparisonOnly&&!s.checkpoint,
        mastery,ancient:ancientDharma,masteryWins:row=>row?.masteryWins,
        onCommit:({id,job})=>{
          const snap=guild.snapshot(),i=snap.roster.findIndex(r=>r.id===id);
          const isHero=id==='hero';
          if((i<0&&!(isHero&&mastery))||!snap.party.includes(id))return false;
          const visible=fieldParty().find(a=>a.id===id);
          if(!visible)return false;
          const saved=isHero?{...visible,stats:{...visible.stats,...Object.fromEntries(growthFields.map((k,i)=>[k,heroCap()[i]]))},spells:undefined}:snap.roster[i];
          const fcRow={...visible,spells:saved.spells};
          const fcLearned=[...new Set([...nativeSpellBook(fcRow),...(visible.spells||[])])];
          const learned=mastery?(globalThis.DQ3MasterySpells?.rows(visible)||[]):[];
          const battleSkills=globalThis.DQ3_WAR_RESEARCH,hd=opt.hdJobs===true&&!comparisonOnly&&!s.checkpoint;
          const learnedSkills=[...(battleSkills?.hdSkills(visible,{hd,fighter:mastery})||[]).filter(v=>!battleSkills.isLinkSkill(v.id)),...(extraFieldOn()?fieldSkillList(visible):[])].map(v=>v.id);
          if(opt.skillsEnabled===true&&battleSkills?.knowsCover(visible,mastery))learnedSkills.push('cover');
          const changed=dama.promote(saved,job,fcLearned,(opt.hdJobs===true||mastery)&&!comparisonOnly&&!s.checkpoint,{enabled:mastery,wins:visible.masteryWins,learned,learnedSkills,ancient:ancientDharma});
          if(!changed.ok)return false;
          if(mastery&&!debugSession&&!comparisonOnly){jobMastery.rememberJob(masteryRecord,id,visible.job);jobMastery.rememberJob(masteryRecord,id,job);}
          if(isHero){
            s.heroCareer=cleanHeroCareer(changed.record);
            s.experience=0;s.heroGrowthStats=growthFields.map(k=>changed.record.stats[k]);
            s.hp=changed.record.stats.hp;s.mp=changed.record.stats.mp;delete s.heroSeedMods;
            s.items=changed.record.items.slice();s.equippedSlots=changed.record.equippedSlots.slice();s.equipment=changed.record.equipment.slice();
          }else {snap.roster[i]=changed.record;setGuild(snap);}
          if(!debugSession&&!comparisonOnly)noteJobs([visible.job,job]);
          fieldPartyVisual?.reorder?.(s,displayParty());return true;
        }
      });
      fieldPanel={kind:'dama',api};s.mode='fieldPanel';api.open();return true;
    }
    function openChurch(travel=false){
      const church=globalThis.DQ3Church;
      if(!church||!travel&&!church.matches(s.room,s.x,s.y,s.dir))return false;
      const api=church.create({
        getParty:fieldParty,getGold:()=>s.gold,getNight:()=>s.quest.overworldNight,
        commit:({party,gold})=>{if(!applyFieldParty(party))return false;s.gold=gold;return true;},
        onClose:()=>closeFieldPanel(false),onChange:emit,onSound:sound
      });
      fieldPanel={kind:'church',api};s.mode='fieldPanel';api.open();return true;
    }
    function openNativeShop(spec){
      const fieldShop=globalThis.DQ3FieldShop,forger=spec.id==='maira-items';
      // Rev0A: sale forges the sword, but the pending local bit clears only on leaving Maira.
      if(forger&&(s.quest.f60b9&32)&&!mayraForgeDelay)spec={...spec,stockIndex:45,stock:fieldShop.stock(45)};
      const tax=fieldShop?.create({
       stepBack:opt.stepBack===true,
       getParty:fieldParty,getGold:()=>s.gold,fastText:opt.fastText,onSound:sound,
       ...(addonBag?{getReserve:()=>reserve.restore(s.reserveBag)}:{}),
       commit:({party,gold,transaction})=>{
        if(transaction?.source==='reserve'){
          if(!addonBag)return false;
          if(transaction.kind==='buy'){
            if(!Number.isSafeInteger(transaction.price)||transaction.price<0||gold!==s.gold-transaction.price||gold<0||
               !spec.stock?.some(x=>x.item===transaction.item&&(spec.kind==='bargain'||x.price===transaction.price)))return false;
            const next=reserve.receive(s.reserveBag,transaction.item,{allowImportant:true});
            if(!next.ok)return false;
            s.reserveBag=next.bag;s.gold=gold;emit();return true;
          }
          if(spec.kind!=='item'||transaction.kind!=='sell'||gold!==Math.min(9999999,s.gold+transaction.price))return false;
          const next=fieldShop.reserveSale(s.reserveBag,transaction);
          if(!next)return false;
          s.reserveBag=next;s.gold=gold;emit();return true;
        }
        if(!applyFieldParty(party))return false;
        s.gold=gold;
        if(forger&&transaction?.kind==='sell'&&transaction.item==='オリハルコン'&&!(s.quest.f60b9&32)){
          s.quest.f60b9=(s.quest.f60b9||0)|32;mayraForgeDelay=true;
        }
        emit();return true;
       },
       onPurchaseBonus:transaction=>{
        if(comparisonOnly||s.checkpoint||debugSession||!['item','weapon','bargain'].includes(spec.kind)||
          ancient?.isRoom(s.room)||rift?.isRoom(s.room)||transaction.kind!=='buy'||transaction.price<500)return null;
        const receipt=grantEventAward(globalThis.DQ3Pachisi?.ticket||'すごろくけん');
        if(!receipt)return ['＊「すごろくけんの　おまけは','　　もちものが　いっぱいで','　　わたせないようだ。'];
        return ['＊「おまけに　すごろくけんを','　　１まい　どうぞ。',...receipt.lines];
       },
       onClose:()=>closeFieldPanel(false),onChange:emit
      });
      if(!tax)return false;
      fieldPanel={kind:'nativeShop',api:tax};s.mode='fieldPanel';
      if(!tax.open(spec)){closeFieldPanel(false);return false;}emit();return true;
    }
    function openBookshop(){
      const clerk=bookshop?.clerk(s);
      if(!clerk||s.checkpoint)return false;
      const getStock=()=>bookshop.restore(s.quest.bookshop);
      if(clerk.stock==='used'&&!getStock().selection.length)s.quest.bookshop=bookshop.restock(null,opt.bookRandom);
      const api=bookshop.create({kind:clerk.stock,getStock,getParty:fieldParty,gold:()=>s.gold,bag:addonBag&&!!reserve,sound,
        onClose:()=>closeFieldPanel(false),
        buy:(selected,owner)=>{
          const raw=getStock();
          const current=bookshop.stock(clerk.stock,raw).find(x=>x.item===selected.item&&x.price===selected.price);
          if(!current||current.sold)return 'sold';
          if(s.gold<current.price)return 'gold';
          if(owner==='reserve'){
            if(!addonBag)return 'full';
            const next=reserve?.receive(s.reserveBag,current.item);if(!next?.ok)return 'full';
            s.reserveBag=next.bag;
          }else{
            const rows=fieldParty(),member=rows.find(r=>r.id===owner);
            if(!member||member.items.length>=8)return 'full';
            member.items.push(current.item);if(!applyFieldParty(rows))return 'full';
          }
          s.gold-=current.price;
          if(clerk.stock==='used')s.quest.bookshop={...raw,sold:[...raw.sold,current.item]};
          return 'ok';
        }
      });
      say('bookshop:'+clerk.stock,()=>{
        fieldPanel={kind:'bookshop',api};s.mode='fieldPanel';clearInputs();emit();
      },clerk.greeting);
      return true;
    }
    function lancelShop(){
      const stock=[['せいすい',20],['キメラのつばさ',25],['きえさりそう',300]];
      let cursor=0,mode='opening',carrier=0,bought=null;
      const showStock=()=>{mode='stock';s.mode='fieldPanel';emit();};
      const open=()=>{s.mode='fieldPanel';fieldNotice(['＊「ここは　どうぐやだ。','なにを　かうかね？'],showStock);};
      function give(){
       const rows=fieldParty(),who=rows[carrier];
       if(addonBag&&carrier===rows.length){
        if(s.gold<bought[1]){fieldNotice(['おかねが　たりない。'],showStock);return;}
        const next=reserve.receive(s.reserveBag,bought[0],{allowImportant:true});
        if(!next.ok){fieldNotice(['ふくろには　これいじょう','はいらない。'],showStock);return;}
        s.reserveBag=next.bag;s.gold-=bought[1];
        fieldNotice(['＊「'+bought[0]+'だね。','どうも　ありがとう。'],showStock);return;
       }
       if(!who||who.items.length>=8){fieldNotice(['しかし　これいじょう','ものを　もてない。'],showStock);return;}
       if(s.gold<bought[1]){fieldNotice(['おかねが　たりない。'],showStock);return;}
       who.items.push(bought[0]);applyFieldParty(rows);s.gold-=bought[1];
       fieldNotice(['＊「'+bought[0]+'だね。','どうも　ありがとう。'],showStock);
      }
      const input=k=>{
       const rows=fieldParty(),dy=k==='up'?-1:k==='down'?1:0;
       if(k==='b'){if(mode==='owner')showStock();else closeFieldPanel(false);return;}
       if(mode==='stock'&&dy)cursor=Math.max(0,Math.min(stock.length-1,cursor+dy));
       if(mode==='owner'&&dy)carrier=Math.max(0,Math.min(rows.length-1+Number(addonBag),carrier+dy));
       if(k==='a'){
        if(mode==='stock'){
         bought=stock[cursor];carrier=0;
         if(s.gold<bought[1]){fieldNotice(['おかねが　たりない。'],showStock);return;}
         if(rows.length<=1&&!addonBag)give();else mode='owner';
        }else if(mode==='owner')give();
       }
       emit();
      };
      function draw(ctx,h){
       const rows=fieldParty();
       h.windowBox(32,16,128,64,'どうぐ');h.windowBox(160,16,64,32);
       h.text('Ｇ'+fullWidth(s.gold),168,32);
       stock.forEach(([n,c],i)=>{h.text(n,48,32+i*16);h.text(fullWidth(c),128,32+i*16);});h.cursor(40,32+cursor*16);
       if(mode==='owner'){const targets=addonBag?[...rows,{name:'ふくろ'}]:rows;h.windowBox(32,96,64,16+16*targets.length,'だれに');targets.forEach((a,i)=>h.text(a.name,48,112+i*16));h.cursor(40,112+carrier*16);}
      }
      fieldPanel={kind:'lancelShop',api:{input,draw,view:()=>({mode,cursor,carrier})}};
      open();
    }
    const canDiscardFieldItem=item=>!reserve?.isProtected(item)&&![quest.KEY,quest.BALL,quest.MAGIC,quest.LETTER,shipQuest?.PEPPER,globalThis.DQ3OrbQuest?.RED,globalThis.DQ3OrbQuest?.BLUE,globalThis.DQ3LastKey?.VASE,globalThis.DQ3LastKey?.KEY].includes(item);
    function offerBattleDropSwap(item){
      const inv=globalThis.DQ3FieldInventory;
      const rows=fieldParty();
      if(!inv||!rows.length)return false;
      const ask='なにか　すてますか？';
      let who=0,slot=0,phase=rows.length===1?'item':'owner';
      const onLeave=()=>{fieldPanel=null;say('battle-drop-abandon',null,[[item+'を','あきらめた。']]);};
      const open=()=>{fieldPanel=panel;s.mode='fieldPanel';emit();};
      const again=()=>say('battle-drop-full',yes=>yes===true?open():onLeave(),
        [{lines:['これいじょう　ものを　もてない。',ask],choice:true}]);
      const notice=(id,lines,then)=>{fieldPanel=null;say(id,then,[lines]);};
      const panel={kind:'battleDropSwap',api:{
        view:()=>({phase,who,slot}),
        input:k=>{
          if(k==='b'){
            if(phase==='item'&&rows.length>1){phase='owner';slot=0;sound('cancel');emit();}
            else{sound('cancel');fieldPanel=null;again();}
            return;
          }
          if(k==='up'||k==='down'){
            const n=k==='up'?-1:1;
            if(phase==='owner')who=Math.max(0,Math.min(rows.length-1,who+n));
            else slot=Math.max(0,Math.min(rows[who].items.length-1,slot+n));
            sound('cursor');emit();return;
          }
          if(k!=='a')return;
          sound('confirm');
          if(phase==='owner'){phase='item';slot=0;emit();return;}
          const current=fieldParty(),a=current.find(x=>x.id===rows[who].id);
          const old=a?.items?.[slot];
          if(!old||old!==rows[who].items[slot]||a.items.length!==8){onLeave();return;}
          if(!canDiscardFieldItem(old)||inv.isNeverDiscard(old)||(globalThis.DQ3FieldKeys?.itemRank?.(old)??-1)>=0){
            notice('battle-drop-protected',['それを　すてるなんて','とんでもない！'],open);return;
          }
          if(a.equippedSlots?.includes(slot)&&(a.cursed||[]).includes(old)){
            notice('battle-drop-cursed',['のろいで　'+old+'が','はずれない！'],open);return;
          }
          fieldPanel=null;
          say('battle-drop-confirm',yes=>{
            if(yes!==true){open();return;}
            const next=fieldParty(),index=next.findIndex(x=>x.id===a.id);
            if(index<0||next[index].items.length!==8||next[index].items[slot]!==old){onLeave();return;}
            const holder=inv.removeBagSlot(next[index],slot);
            next[index]={...holder,items:[...holder.items,item]};
            if(!applyFieldParty(next)){onLeave();return;}
            say('battle-drop-receipt',null,[[old+'を　すてて',item+'を　てにいれた！']]);
          },[{lines:[old+'を','すてても　いいですか？'],choice:true}]);
        },
        draw:(_ctx,h)=>{
          const selecting=phase==='owner',a=rows[who];
          windowBox(24,selecting?48:24,selecting?112:144,16+16*(selecting?rows.length:a.items.length),selecting?'だれが':'もちもの');
          (selecting?rows.map(p=>p.name):a.items).forEach((name,i)=>{
            if(!selecting&&a.equippedSlots?.includes(i))nativeText('E',48,40+16*i);
            nativeText(name,selecting?48:56,(selecting?64:40)+16*i);
          });
          h.cursor(32,(selecting?64:40)+16*(selecting?who:slot));
          windowBox(24,168,208,56);
          nativeText(selecting?'だれが　もちものを':'なにを　すてますか？',40,184);
          if(selecting)nativeText('すてますか？',40,200);
        }
      }};
      again();return true;
    }
    // FC Rev0A: these hidden items share the native full-bag discard flow.
    function isisPrayerSearch(chestItem=null){
      const chest=typeof chestItem==='string',ore=!chest&&s.room==='r18'&&s.x===23&&s.y===35;
      const suId='r25:15,16', su=!chest&&s.room==='r25'&&s.x===15&&s.y===16&&
        !s.quest.treasureClaims?.includes(suId)&&fieldParty().length>0&&fieldParty().every(r=>r.items.length>=8);
      if(!chest&&!su&&!ore&&(s.room!=='r87'||s.x!==6||s.y!==5))return false;
      const item=chest?chestItem:su?'いかづちのつえ':ore?'オリハルコン':'いのりのゆびわ', lead=fieldParty()[0]?.name||'ああああ';
      const claimed=()=>su?s.quest.treasureClaims?.includes(suId):ore?!!(s.quest.f60a7&8):s.quest.isisPrayerSearchDone;
      const mark=()=>{
        if(chest)return; // Normal chests already committed their open bit at discovery.
        if(su){
          s.quest.treasureClaims=[...new Set([...(s.quest.treasureClaims||[]),suId])];
          s.quest.f60a7=(s.quest.f60a7||0)|16;
          if(s.quest.treasurePending===suId)delete s.quest.treasurePending;
        }else if(ore)s.quest.f60a7=(s.quest.f60a7||0)|8;
        else {s.quest.isisPrayerSearchDone=true;s.quest.isisPrayerGiftReceived=true;}
      };
      const examined=lead+'は　あしもとを　しらべた。';
      const found='なんと　'+item+'を　みつけた！';
      // Evidence: Rev0A forced-discard item IDs that return message 298.
      const protectedIds=[16,17,22,40,50,52,54,59,63,66,71,72,75,76,79,80,81,82,83,84,85,87,88,89,90,91,92,93,107,110,111,112,114,117,118,119,120,121,122,123,124];
      const protectedItem=name=>(globalThis.DQ3FieldKeys?.itemRank?.(name)??-1)>=0||
        globalThis.DQ3FieldShop?.catalog?.some(x=>protectedIds.includes(x.id)&&x.item===(name==='こしょう'?'くろこしょう':name));
      const tooMany=fieldParty().length===1?'しかし　'+lead+'は':'しかし　'+lead+'たちは';
      const eventPrefix=chest?'zomaChest:':su?'suWell:':'isisPrayer:';
      const noted=(id,lines,after=null,carry=false)=>say(eventPrefix+id,after,[{lines,blink:true,carry}]);
      const askDiscard='なにか　すてますか？',askOwner='だれが　もちものを　すてますか？',askItem='なにを　すてますか？';
      const refuse=(prior=askDiscard)=>noted(105,[prior,lead+'は　'+item+'を','あきらめた。'],null,true);
      const commit=(carrier,clutter=-1)=>{
        const rows=fieldParty(),i=rows.findIndex(row=>row.id===carrier);
        if(i<0)return false;
        const remove=globalThis.DQ3FieldInventory?.removeBagSlot;
        if(clutter>=0){
          if(!remove||!rows[i].items[clutter])return false;
          rows[i]=remove(rows[i],clutter);
        }
        if(rows[i].items.length>=8)return false;
        rows[i]={...rows[i],items:[...rows[i].items,item]};
        if(!applyFieldParty(rows))return false;
        mark();
        return true;
      };
      const full=()=>{
        const code=fieldParty().length>1?103:102;
        const nativeFull=()=>say(eventPrefix+325,yes=>yes?discard():refuse(),[
          {lines:[tooMany,'これいじょうものを　もてない。',askDiscard],choice:true}
        ]);
        const offer=()=>{
          if(su||ore||!offerReceiveReserve(item,{onCommit:()=>{
            if(chest)return true;
            if(s.room!=='r87'||s.x!==6||s.y!==5||claimed())return false;
            mark();return true;
          },onDecline:nativeFull}))nativeFull();
        };
        if(chest)offer();
        else noted(su?'101,'+code:code,[examined,found],offer,true);
      };
      const discard=()=>{
        const rows=fieldParty();
        let phase=rows.length>1?'owner':'item',partyIndex=0,itemIndex=0,result=false,returned=false;
        const p={kind:su?'suWellDiscard':'isisPrayerDiscard',api:{
          view:()=>({phase,partyIndex,itemIndex,...(su&&returned==='protected'?{protected:true}:{})}),
          input:key=>{
            if(key==='b'){
              if(su&&phase==='item'&&rows.length>1){phase='owner';itemIndex=0;returned=true;emit();return;}
              fieldPanel=null;refuse(phase==='owner'?askOwner:askItem);return;
            }
            const cap=phase==='owner'?rows.length:rows[partyIndex].items.length;
            if(key==='up'||key==='down'){
              const delta=key==='up'?-1:1;
              if(phase==='owner')partyIndex=Math.max(0,Math.min(cap-1,partyIndex+delta));
              else itemIndex=Math.max(0,Math.min(cap-1,itemIndex+delta));
              sound('cursor');return;
            }
            if(key!=='a')return;
            sound('confirm');
            if(phase==='owner'){phase='item';return;}
            const who=rows[partyIndex],removed=who.items[itemIndex];
            if(protectedItem(removed)){
              const warning='それを　すてるなんてとんでもない！';
              if(su&&rows.length>1){phase='owner';partyIndex=itemIndex=0;returned='protected';emit();return;}
              fieldPanel=null;
              if(su){refuse(warning);return;}
              noted(298,[askItem,warning],rows.length>1?discard:()=>refuse(warning));
              return;
            }
            if(!commit(who.id,itemIndex)){fieldPanel=null;refuse(askItem);return;}
            result=true;
            noted(330,[askItem,who.name+'は　'+removed+'をすて',item+'を　てにいれた。'],()=>{fieldPanel=null;});
          },
          draw:(_c,helpers)=>{
            const owner=phase==='owner',who=rows[partyIndex];
            if(!result){
              windowBox(48,144,160,80);
              const last=owner?askOwner:askItem;
              const lines=su&&returned&&owner?(returned==='protected'?[askItem,'それを　すてるなんてとんでもない！',last]:[askOwner,askItem,last]):rows.length>1&&!owner?[askDiscard,askOwner,last]:
                ['これいじょうものを　もてない。',askDiscard,last];
              lines.forEach((line,i)=>nativeText(line,56,160+16*i));
            }
            if(owner){
              windowBox(160,48,64,16+16*rows.length);
              rows.forEach((row,i)=>nativeText(row.name,176,64+16*i));
              helpers.cursor(168,64+16*partyIndex);
            }else{
              windowBox(144,16,80,16+16*who.items.length);
              who.items.forEach((label,i)=>{
                if((result||i!==itemIndex)&&who.equippedSlots?.includes(i))nativeText('E',152,32+16*i);
                nativeText(label,160,32+16*i);
              });
              if(!result)helpers.cursor(152,32+16*itemIndex);
            }
          }
        }};
        fieldPanel=p;s.mode='fieldPanel';emit();
      };
      const begin=()=>noted(327,[examined],()=>{
        if(claimed()){noted(326,[examined,'しかし　なにも　みつからなかった！'],null,true);return;}
        const who=fieldParty().find(r=>r.items.length<8);
        if(who&&commit(who.id)){noted(101,[examined,found],null,true);return;}
        full();
      });
      if(su&&offerReceiveReserve(item,{onCommit:()=>{
        if(s.room!=='r25'||s.x!==15||s.y!==16||claimed())return false;
        mark();noted(327,[examined],()=>showReserveReceipt(item));return true;
      },onDecline:begin,announce:false}))return true;
      if(chest)full();else begin();return true;
    }
    // A visit-local event, deliberately not written to the adventure book. The
    // canonical guild keeps its party intact even while only the hero enters.
    const assaramP={
      1013:[['＊「どう？　かたこりが　なおった','　　でしょう。また　きてねっ。']],
      1686:[['＊「あーら　すてきな　おにいさん！','　　ねえ　ぱふぱふ　しましょっ。','　　いいでしょ？']],
      1687:[['＊「まあ　まじめなのね。','　　じゃあ　きがかわったら　また','　　こえをかけて　ちょうだいね。']],
      1688:[['　　いいでしょ？','＊「あら　うれしい！','　　じゃあ　あたしに　ついてきて。']],
      1689:[['＊「あら　そんなに　いっぺんに','　　おあいて　できないわよ。'],['　　おあいて　できないわよ。','＊「ひとりで　ついてきて。','　　いい？']],
      1690:[['＊「そう。じゃあ　しかたないわね。','　　さようなら　おにいさん。']],
      1693:[['＊「ねえ　あたしのよこに','　　すわっててね。']],
      1694:[['　　すわっててね。','＊「あかりを　けして','　　くらくしても　いい？']],
      1696:[['＊「けすわよ……']],
      1697:[['＊「ぱふぱふ　ぱふぱふ','{HERO}「うぷぷぷふ'],['{HERO}「うぷぷぷふ','＊「ぱふぱふ　ぱふぱふ','{HERO}「こ　これは……'],['{HERO}「こ　これは……','＊「ぱふぱふ　ぱふぱふ','{HERO}「き　きもちいい……'],['{HERO}「き　きもちいい……','＊「どうだ　ぼうず。','　　わしの　ぱふぱふは　いいだろう。']],
      1698:[['＊「あたしの　おとうさんよ。','　　ぱふぱふが　とっても','　　じょうずなの。'],['　　じょうずなの。','＊「わっはっはっ。','　　じゃあ　わしは　これで。']],
      1701:[['{ALLY}「どうだった？'],['{ALLY}「どうだった？','{HERO}「……………。'],['{HERO}「……………。','{ALLY}「そうか。じゃあ　いこう！']],
    };
    function assaramSay(id,done,{choice=false,black=false,auto=null,carry=false,leading=null}={}){
      const hero=guild?.snapshot().hero?.name||'ああああ',ally=assaram?.ally?.name||'';
      const pages=assaramP[id].map((rows,i,all)=>({
        lines:(i===0&&leading?[leading,...rows]:rows).map(t=>t.replaceAll('{HERO}',hero).replaceAll('{ALLY}',ally)),
        choice:choice&&i===all.length-1,blink:i!==all.length-1||!auto,
        carry:carry||i>0,black,auto:auto!==null&&i===all.length-1,
        blockInput:auto!==null&&i===all.length-1,autoAt:i===all.length-1?auto:0
      }));
      say('assaram:'+id,done,pages);
    }
    function assaramOffer(){
      assaramSay(1686,yes=>{
        if(!yes){assaramSay(1687);return;}
        assaram={stage:'offer',guide:{x:13,y:19,dir:'down'},split:false};
        assaramSay(1688,()=>assaramRun('guide',[[12,19],[11,19],[10,19],[9,19],[8,19],[7,19],[7,18],[7,17]],()=>{
          assaram.stage='waiting';assaram.guide.dir='down';
        }),{carry:true});
      },{choice:true});
    }
    function assaramRun(role,path,done,{lock=true,frames=16}={}){
      assaram.locked=lock;
      assaram.motion={role,path,i:0,t:0,frames,done};
      if(role==='guide')assaram.guide.solid=false;
      if(lock)clearInputs();
    }
    function assaramMotion(){
      const e=assaram,m=e.motion,a=e[m.role],target=m.path[m.i];
      if(++m.t===1&&(target[0]!==a.x||target[1]!==a.y))a.dir=target[0]<a.x?'left':target[0]>a.x?'right':target[1]<a.y?'up':'down';
      if(m.t<m.frames)return;
      a.x=target[0];a.y=target[1];m.t=0;m.i++;
      if(m.i===m.path.length){e.motion=null;e.locked=false;if(m.role==='guide')a.solid=true;m.done?.();emit();}
    }
    const assaramWaitingSpots=[[7,19],[7,20],[6,20]];
    function assaramActors(){
      if(!assaram)return [];
      const e=assaram,out=[];
      function actor(a,id,sprite,moved){
        if(!a)return;
        const m=moved&&e.motion?.role===moved?e.motion:null,target=m?.path[m.i],frac=m?m.t/m.frames:0;
        out.push({id,sprite,cellX:a.x,cellY:a.y,x:target?a.x+(target[0]-a.x)*frac:a.x,y:target?a.y+(target[1]-a.y)*frac:a.y,
          dir:a.dir,solid:a.solid!==false,phase:m?Math.floor(m.t/8)%2:0});
      }
      if(s.room==='r12'&&e.guide&&!['inside','shown','done'].includes(e.stage))actor(e.guide,'assaram-guide','r12actor7night','guide');
      if(s.room==='r12'&&e.split){
        for(const [i,a] of (e.waitingParty||[]).entries()){
          const [x,y]=assaramWaitingSpots[i];
          actor({x,y,dir:i===2?'right':'up',solid:false},'assaram-wait-'+a.id,globalThis.DQ3PartyField?.spriteFor(a));
        }
      }
      if(s.room==='r122'&&['inside','shown'].includes(e.stage)){
        actor({x:7,y:e.stage==='shown'?2:3,dir:e.hostDir||'down'},'assaram-host','r122actor5night');
        actor(e.father,'assaram-father','r122actor4night','father');
      }
      return out;
    }
    function assaramGoInside(escort){
      const e=assaram;e.stage='entryWalk';
      assaramRun('guide',escort?[[7,17],[7,16],[8,16],[8,16]]:[[7,16],[8,16],[8,16]],()=>{e.stage='inside';e.guide=null;});
    }
    function assaramAskAlone(){
      const e=assaram;
      e.stage='asking';e.guide.dir='down';
      assaramSay(1689,yes=>{
        if(!yes){e.stage='refused';assaramSay(1690,null,{leading:'　　いい？',carry:true});return;}
        e.ally=fieldParty()[1];
        e.waitingParty=displayParty().slice(1,4);
        e.split=true;e.backtrack=false;assaramGoInside(true);
        fieldPartyVisual?.reset?.(s,displayParty());emit();
      },{choice:true});
      return true;
    }
    function assaramShow(){
      const e=assaram;
      e.backtrack=false;
      assaramSay(1693,()=>assaramSay(1694,()=>assaramSay(1696,()=>assaramSay(1697,()=>{
        say('assaram:reveal',()=>assaramSay(1698,()=>assaramRun('father',[[6,3],[5,3],[4,3],[3,3],[2,3],[2,4]],()=>{e.father=null;}),{auto:166}),
          [{lines:[],black:true,blockInput:true,autoAt:43}]);
      },{black:true}),{black:true,auto:95}),{carry:true}));
    }
    function assaramStep(){
      if(!assaram)return false;
      const e=assaram;
      if(s.room==='r12'&&s.x===7&&s.y===18){
        if(e.stage==='waiting'||e.stage==='refused'){
          if(fieldParty().length>1)return assaramAskAlone();
          assaramGoInside(false);return true;
        }
        if(e.stage==='shown'&&e.split){
          e.split=false;e.stage='done';
          const reunited=displayParty();
          fieldPartyVisual?.reset?.({...s,dir:'up'},reunited);
          fieldPartyVisual?.stageRecruit?.({...s,dir:'up'},reunited,(x,y)=>assaramWaitingSpots.some(([a,b])=>a===x&&b===y));
          e.waitingParty=null;
          assaramSay(1701,null,{auto:24});return true;
        }
      }
      if(s.room==='r122'&&e.stage==='inside'&&s.x===7&&[1,2,4,5].includes(s.y)){assaramShow();return true;}
      return false;
    }
    function romariaSlotAt(px,py){
      return endor?.slotAt(s.room,px,py)||(s.quest.thirdWorldUnlocked?ancient?.peaceSlotAt?.(s.room,px,py):null)||null;
    }
    function openRomariaSlot(){
      const slot=globalThis.DQ3RomariaSlot;
      const [dx,dy]=D[s.dir];
      const cabinet=romariaSlotAt(s.x+dx,s.y+dy)||endor?.slotUnder?.(s.room,s.x,s.y);
      if(s.quest.crownKing||!cabinet)return false;
      const flow=slot.create({
        machine:cabinet.machine,
        getGold:()=>counters?.normalize(s.casinoCoins)??0,setGold:coins=>{s.casinoCoins=counters?.normalize(coins)??0;},cue:sound,
        random:opt.slotRandom??Math.random,short:reducedMotion,
        leave:()=>{s.event=null;s.page=-1;clearInputs();closeFieldPanel();}
      });
      const art=bitmap('./assets/dq4-fc-slot-art.png');
      clearInputs();s.mode='fieldPanel';s.event='romaria-slot';s.page=0;
      fieldPanel={kind:'romaria-slot',api:{view:flow.view,input:flow.input,
        tick:()=>{const before=flow.view().phase;flow.tick();if(flow.view().phase!==before)emit();},
        draw:()=>slot.draw(c,{...fieldPaint(),art:art?.state==='ready'?art.image:null},flow.view())
      }};
      emit();return true;
    }
    function tryEndorPoker(x,y){
      const ui=globalThis.DQ3EndorPokerUI;
      if(!ui||!endor?.pokerAt(s.room,s.x,s.y,s.dir,x,y))return false;
      const table=bitmap('./assets/dq4-fc-poker-table.png'),cards=bitmap('./assets/dq4-fc-poker-cards.png');
      say('endor-poker-offer',yes=>{
        if(!yes)return;
        const flow=ui.create({coins:counters?.normalize(s.casinoCoins)??0,unit:'コイン',maxCoins:counters?.MAX??999999,update:coins=>{s.casinoCoins=counters?.normalize(coins)??0;},sound,rng:opt.pokerRandom,
         leave:()=>{s.event=null;s.page=-1;clearInputs();closeFieldPanel();}
        });
        flow.input('a');
        clearInputs();s.mode='fieldPanel';s.event='endor-poker';s.page=0;
        fieldPanel={kind:'endor-poker',api:{view:flow.state,input:flow.input,
         draw:()=>ui.draw(c,{...fieldPaint(),table:table?.state==='ready'?table.image:null,cards:cards?.state==='ready'?cards.image:null},flow.state())
        }};
        emit();
      },[{lines:['＊「ここは　ポーカーのテーブルです。','　おたのしみに　なりますか？'],choice:true}]);
      return true;
    }
    function receiveCasinoPrize(item){
      const rows=fieldParty();
      const own=rows.find(r=>r.items.length<8);
      if(own){own.items=[...own.items,item];return applyFieldParty(rows);}
      if(addonBag&&reserve){
        const r=reserve.receive(s.reserveBag,item);
        if(r.ok){s.reserveBag=r.bag;return true;}
      }
      return false;
    }
    function tryEndorCounter(x,y,kindOverride){
      const kind=kindOverride??endor?.counterAt?.(s.room,s.x,s.y,s.dir,x,y);
      if(!kind||!counters)return false;
      clearInputs();s.mode='fieldPanel';s.event='endor-'+kind;s.page=0;
      const flow=counters.create({kind,useNativeOverflow:kindOverride!=='buy',get:()=>({gold:s.gold,coins:s.casinoCoins}),
        set:({gold,coins})=>{s.gold=gold;s.casinoCoins=counters.normalize(coins);},
        receive:receiveCasinoPrize,sound,
        leave:()=>{s.event=null;s.page=-1;clearInputs();closeFieldPanel();}
      });
      fieldPanel={kind:'endor-counter',api:{view:flow.view,input:flow.input,
       draw:()=>counters.draw(c,{...fieldPaint(),frame},flow.view())
      }};
      emit();return true;
    }
    function openArena(kind){
      const board=globalThis.DQ3ArenaBoard,ui=globalThis.DQ3ArenaUI,venue=s.room;
      if(venue==='muArenaAtlantis'&&(comparisonOnly||s.checkpoint||debugSession))return false;
      if(!['r72','r154','r135','r153','muArenaAtlantis'].includes(venue)||typeof board?.create!=='function'||typeof ui?.draw!=='function')return false;
      let baseline=s.gold;const book=bookSession;
      let seated=false,transfer=null,lastCue=0;
      const current=()=>s.room===venue&&bookSession===book&&arenaVisit?.venue===venue;
      const notice=()=>say('arenaUnavailable',null,[{lines:['この　しあいは','いまは　かいさいできない。'],blink:true}]);
      const fail=()=>{
        if(!current())return;
        s.gold=baseline;arenaVisit=null;fieldPanel=null;if(walk?.arena)walk=null;clearInputs();
        notice();
      };
      try{
        if(arenaVisit?.venue!==venue){
          const bit=board.venueBits?.[venue]||0;
          const flow=board.create({venue,comparisonOnly:comparisonOnly||s.checkpoint,
            specialEnabled:!debugSession&&!comparisonOnly&&!s.checkpoint,
            readEncountered:()=>{const seen=new Set(s.quest.encounteredSpecies||[]);return (medals?.bookRows(s.monsterMedals)||[]).filter(r=>Number.isInteger(r.id)&&(r.seen||seen.has(r.key))).map(r=>r.id);},
            canSpecial:()=>!!(((s.quest.arenaSpecialReady||0)|(s.quest.arenaSpecialTitles||0))&bit),
            onSpecialReady:()=>{s.quest.arenaSpecialReady=(s.quest.arenaSpecialReady||0)|bit;},
            onSpecialPlay:()=>{s.quest.arenaSpecialReady=(s.quest.arenaSpecialReady||0)&~bit;},
            onSpecialWin:()=>{if((s.quest.arenaSpecialTitles||0)&bit)return false;s.quest.arenaSpecialTitles=(s.quest.arenaSpecialTitles||0)|bit;return true;},
            readGold:()=>s.gold,exposedLevel:()=>fieldParty()[0]?.level??heroLevel(),textInstant:!!opt.fastText,heroName:()=>guild?.snapshot()?.hero?.name,
            clock:()=>s.quest.fieldClock??(s.quest.overworldNight?151:0),
            onDialogueVoice:()=>{if(((s.quest.f60b7||0)&32)===0)sound('dialogue-voice');},
            rngByte:()=>Math.floor((opt.arenaRandom?.()??Math.random())*256),
            commitGold:({expected,next})=>{
              if(!current()||s.gold!==expected||!Number.isInteger(next)||next<0||next>0xffffff)return false;
              s.gold=next;return true;
            }});
          if(!flow||['opening','handle','state'].some(n=>typeof flow[n]!=='function')){notice();return true;}
          arenaVisit={venue,flow};
        }
        const {flow}=arenaVisit;
        if(flow.opening(kind)!==true){fail();return true;}
        clearInputs();s.mode='fieldPanel';s.event='arena:'+kind;s.page=0;
        const present=()=>{
          const v=flow.state();
          return transfer?{...v,phase:transfer.age<102?'arenaWalk':'transition',frame:transfer.age}:v;
        };
        const sync=()=>{
          let next=flow.state();
          // A completed round is a new rollback boundary. For carried
          // wagers the player is already seated; start the next appearance
          // without replaying the walk from the counter.
          if(next.phase==='carryChoice'||next.phase==='titleNotice'||next.phase==='result'&&next.id===206&&next.extendedStake)baseline=s.gold;
          if(next.phase==='arrival'&&seated&&next.ticket?.carry&&!transfer){
            if(typeof flow.arrivalDone==='function')flow.arrivalDone();else flow.handle('a');
            next=flow.state();
          }
          if(next.phase==='battle'&&next.combatCue?.seq>lastCue){lastCue=next.combatCue.seq;sound(next.combatCue.name);}
          if(next.phase==='arrival'&&!seated&&!transfer){
            if(next.seat?.[0]!==7||next.seat?.[1]!==11){fail();return false;}
            const front=s.x===3&&s.y===12&&s.dir==='left',
              side=s.x===1&&s.y===13&&s.dir==='up';
            if(!front&&!side){fail();return false;}
            // Native scripted right x4 then up. The four right moves are
            // blocked by the wall when speaking from the clerk's other side.
            transfer={age:0,side};walk=null;clearInputs();
          }
          if(next.phase==='field'){s.event=null;s.page=-1;closeFieldPanel();return false;}
          if(next.phase==='blocked'&&s.gold<baseline)s.gold=baseline;
          s.event='arena:'+(next.id??next.phase);s.page=next.page??0;
          return true;
        };
        const transit=()=>{
          clearInputs();
          const age=++transfer.age;
          if(walk?.arena){
            walk.n=Math.min(16,walk.n+1);
            if(walk.n===16){walk=null;fieldPartyVisual?.step?.(s,displayParty());}
          }
          if(age>=21&&age<=85&&(age-21)%16===0){
            const dir=age===85?'up':'right';s.dir=dir;
            const [dx,dy]=D[dir],x=s.x+dx,y=s.y+dy;
            if(!transfer.side||dir==='up'){
              if(!walkable(x,y)){fail();return;}
              walk={x,y,dx,dy,n:0,arena:true};s.x=x;s.y=y;
            }
            emit();
          }else if([102,138,201,253,262,268,273].includes(age))emit();
          if(age===({r72:294,r154:291,r135:295,r153:294,muArenaAtlantis:295})[venue]){
            const expected=transfer.side?[1,12]:[7,11];
            if(s.x!==expected[0]||s.y!==expected[1]){fail();return;}
            seated=true;transfer=null;walk=null;
            if(typeof flow.arrivalDone==='function')flow.arrivalDone();
            else flow.handle('a');
            sync();emit();
          }
        };
        fieldPanel={kind:'arena',api:{
          view:()=>({...present(),kind:'arena',venue}),
          tick:()=>{
            if(!current())return false;
            try{
              if(transfer){transit();return true;}
              if(typeof flow.tick==='function'){
                const prev=flow.state();
                const heldEdge=[...held].reverse().find(isDialogueButton)?.[1]||null;
                const advancing=prev.phase==='battle'?scaledFrames('arenaBattle','battleSpeed'):1;
                if(advancing)flow.tick(advancing,heldEdge);const next=flow.state();
                if(prev.phase!==next.phase||prev.id!==next.id||prev.page!==next.page||prev.gold!==next.gold||prev.combatCue?.seq!==next.combatCue?.seq){sync();emit();}
              }
            }catch(_){fail();return true;}
            return false;
          },
          input:key=>{
            if(!current()||transfer)return;
            try{
              const prev=flow.state();
              if(prev.phase==='blocked'){
                if(key==='a'||key==='b'){arenaVisit=null;s.event=null;s.page=-1;closeFieldPanel();}
                return;
              }
              const accepted=flow.handle(key);
              if(accepted){
                const prose=['offer','predictionText','predictionReply','notice','receipt','leaveText','leaveReply','result'].includes(prev.phase);
                sound(key==='up'||key==='down'?'cursor':prose?'dialogue-confirm':'confirm');
              }
              sync();
            }catch(_){fail();}
          },
          draw:()=>{
            const v=present(),h=fieldPaint();
            if(v.phase==='arenaWalk')return;
            try{ui.draw(c,{...h,nativeText,image:path=>typeof path==='string'?bitmap(path.startsWith('./')?path:'./assets/'+path)?.image||null:null,
              frame,room:s.room,reducedMotion,heroName:guild?.snapshot()?.hero?.name},v);}catch(_){fail();}
          }
        }};
        emit();return true;
      }catch(_){if(current())fail();else notice();return true;}
    }
    const seedStatIndex={str:0,agi:1,vit:2,int:3,luck:4,maxHp:5};
    function merchantSeedValue(targetId,key){
      const i=seedStatIndex[key];if(!Number.isInteger(i))return null;
      if(targetId==='hero')return heroCap()[i];
      const stats=guild?.snapshot().roster.find(r=>r.id===targetId)?.stats;
      return stats?.[key]??(key==='maxHp'?stats?.hp:null);
    }
    function applyMerchantSeed({targetId,item}){
      const kit=globalThis.DQ3FieldStatItems, spec=kit?.lookup(item);
      if(s.room!=='r20'||fieldPanel?.kind!=='kazave-seeds'||!spec)return {ok:false};
      const who=fieldParty().find(row=>row.id===targetId);
      if(!who||who.hp<=0||who.condition==='dead')return {ok:false};
      const [key]=spec, before=merchantSeedValue(targetId,key),limit=expandedGrowth()?(key==='maxHp'?9999:999):key==='maxHp'?999:255;
      if(!Number.isSafeInteger(before)||before<0)return {ok:false};
      if(before>=limit)return {ok:false,maxed:true};
      const after=Math.min(limit,before+kit.roll(item,opt.battleRandom)),delta=after-before;
      if(targetId==='hero'){
        const mods=kit.restore(s.heroSeedMods);
        mods[key]=(mods[key]||0)+delta;s.heroSeedMods=mods;
      }else{
        const snapshot=guild.snapshot(),record=snapshot.roster.find(r=>r.id===targetId);
        if(!record)return {ok:false};
        record.stats[key]=after;setGuild(snapshot);
      }
      return {ok:true,before,after};
    }
    function tryKazaveSeedMerchant(x,y){
      const module=globalThis.DQ3KazaveSeedMerchant,p=module?.placement;
      if(!p||comparisonOnly||s.room!==p.room||x!==p.x||y!==p.y||
         !p.approach.some(a=>a.x===s.x&&a.y===s.y&&a.dir===s.dir))return false;
      residents?.face(p.id,s.dir);clearInputs();s.mode='fieldPanel';s.event='kazave-seeds';s.page=0;
      const flow=module.create({getParty:fieldParty,onApply:applyMerchantSeed,
        getStat:({targetId,key})=>merchantSeedValue(targetId,key),onSound:sound,onChange:emit,
        onClose:()=>{s.event=null;s.page=-1;clearInputs();closeFieldPanel();}
      });
      fieldPanel={kind:'kazave-seeds',api:{view:flow.view,input:flow.input,draw:()=>flow.draw(c,fieldPaint())}};
      flow.open();return true;
    }
    function nordInFront(){
      if(!['r47','r48'].includes(s.room))return false;
      const d=D[s.dir];if(!d)return false;
      const [dx,dy]=d,x=s.x+dx,y=s.y+dy;
      return npcs().some(n=>n.id==='nord'&&campaign?.actorOnDisplayPlane(s.room,n,s.quest,s)!==false&&
        (n.x===x&&n.y===y||x===39&&y===5&&s.dir==='down'&&n.x===39&&n.y===6));
    }
    function pachisiClaims(){return globalThis.DQ3Pachisi?.claims(s.pachisiClaims)||[];}
    function markPachisi(id){s.pachisiClaims=globalThis.DQ3Pachisi?.claims([...pachisiClaims(),id]);}
    function awardPachisi(name,id=null){
      if(id!==null&&pachisiClaims().includes(id))return 'already';
      if(name===worldTreeLeaf&&hasWorldTreeLeaf())return false;
      const rows=fieldParty(),owner=rows.find(row=>row.items.length<8);
      if(owner){owner.items.push(name);if(!applyFieldParty(rows))return false;}
      else{
        const got=addonBag&&reserve?.receive(s.reserveBag,name,{allowImportant:true});
        if(!got?.ok)return false;
        s.reserveBag=got.bag;
      }
      if(id!==null)markPachisi(id);
      return true;
    }
    function grantEventAward(item,id=null){
      const before=eventInventory();
      if(awardPachisi(item,id)!==true)return null;
      const change=eventItemDiff(before,eventInventory()).find(gain=>receiptItemKey(gain.item)===receiptItemKey(item));
      return change?eventItemReceipt(item,change.carrier):null;
    }
    function pachisiTreasure(){
      const item=roadShrine?.rewards?.[s.room];
      if(!item||comparisonOnly||s.checkpoint)return false;
      const [dx,dy]=D[s.dir];
      if(s.x+dx!==item.x||s.y+dy!==item.y)return false;
      const result=awardPachisi(item.item,item.id);
      if(result==='already')fieldNotice(['たからばこは　からっぽだ。']);
      else if(!result)fieldNotice(['もちものが　いっぱいだ。']);
      else fieldNotice(['たからばこを　あけた！',item.item+'を','てにいれた！'],null,'chest-open',0);
      return true;
    }
    function pachisiCounter(x,y){
      const game=globalThis.DQ3Pachisi, venue=roadShrine?.venues?.[s.room];
      const p=venue?.pachisi??(s.room===roadShrine?.id?roadShrine.pachisi:null),course=venue?.course??1,def=game?.course(course);
      if(!game||comparisonOnly||s.checkpoint||!p||x!==p.x||y!==p.y)return false;
      const claimId=id=>course===1?id:course+':'+id;
      const foyer=claimId('foyer');
      const rollLabel=def?String(def.count).replace(/[0-9]/g,n=>'０１２３４５６７８９'[n]):'１０';
      const inv=globalThis.DQ3FieldInventory;
      const claimed=id=>pachisiClaims().includes(id);
      const mark=markPachisi,award=awardPachisi;
      const holding=name=>fieldParty().some(row=>row.items.includes(name))||!!reserve?.restore(s.reserveBag)?.some(r=>r.item===name&&r.count>0);
      const payTicket=()=>{
        if(holding('ゴールドパス'))return true;
        const rows=fieldParty(),i=rows.findIndex(row=>row.items.includes(game.ticket));
        if(i>=0){rows[i]=inv.removeBagSlot(rows[i],rows[i].items.indexOf(game.ticket));return applyFieldParty(rows);}
        if(!addonBag)return false;
        const taken=reserve?.take(s.reserveBag,game.ticket);
        if(!taken?.ok)return false;s.reserveBag=taken.bag;return true;
      };
      const claimSet=(names,prefix)=>{
        const pending=names.map((name,i)=>[name,claimId(prefix+i)]).filter(([,id])=>!claimed(id));
        if(!pending.length)return {state:'claimed',received:[]};
        const received=[];
        for(const [name,id] of pending)if(award(name,id)===true)received.push(name);
        return {state:received.length===pending.length?'paid':'full',received};
      };
      const run=()=>{
        const entrant=fieldParty()[0];
        if(!entrant||entrant.hp<=0||['dead','paralyzed'].includes(entrant.condition)){
          say('pachisi-no-entrant',null,[['せんとうのひとは','すごろくに　さんかできない。']]);return;
        }
        if(!payTicket()){say('pachisi-no-ticket',null,[['すごろくけんを','もってきて　ください。'],['　　まものも　たまに','　　けんを　もっているそうだよ。'],...(course===1?[['　　ロマリアのしろの　とうや','　　カザーブのやどやにも','　　のこっているそうだ。']]:[])]);return;}
        let actorId=entrant.id;
        const actor=()=>fieldParty().find(row=>row.id===actorId);
        const money=n=>{s.gold=Math.max(0,Math.min(9999999,s.gold+n));};
        let panel;
        const show=()=>{fieldPanel=panel;s.mode='fieldPanel';emit();};
        const flow=game.create({
          actor,gold:()=>s.gold,money,claimed,rng:opt.pachisiRandom??Math.random,sound,
          item:award,mark,growthBook:rng=>{
            if(!growthBooks)return null;
            const name=growthBooks.reward(course,claimed(growthBooks.rareClaim),rng);
            return {name,key:name===growthBooks.rare?growthBooks.rareClaim:null};
          },keyPrizes:()=>{mark('4:key-room');return 'room';},
          goal:()=>{
            if(course===4){mark('4:cleared');return 'room';}
            if(def){mark(claimId('cleared'));return claimSet(def.prizes,'prize').state;}
            if(claimed('goal-gold')&&claimed('goal-sword'))return 'claimed';
            if(!claimed('goal-gold')){money(500);mark('goal-gold');}
            return award('はがねのつるぎ','goal-sword')?'paid':'full';
          },
          buy:(name,price)=>{if(s.gold<price||!award(name))return false;money(-price);return true;},
          switchActor:()=>{
            const ids=fieldParty().filter(row=>row.hp>0&&!['dead','paralyzed'].includes(row.condition)).slice(0,2).map(row=>row.id);
            const id=ids.find(id=>id!==actorId);
            if(!id)return false;actorId=id;return true;
          },
          vitals:type=>{
            const rows=fieldParty(),a=rows.find(row=>row.id===actorId);
            if(type==='m')a.mp=Math.floor(a.mp/2);
            else if(type==='mp0')a.mp=0;
            else if(type==='H')a.hp=Math.max(0,a.hp-Math.max(1,Math.floor(a.maxHp/3)));
            else {a.hp=a.maxHp;a.mp=a.maxMp;}
            if(!a.hp)a.condition='dead';applyFieldParty(rows);
          },
          stat:(key,n)=>{
            const a=actor(),before=merchantSeedValue(actorId,key);
            if(!a||!Number.isInteger(before))return false;
            const after=Math.max(1,Math.min(expandedGrowth()?(key==='maxHp'?9999:999):key==='maxHp'?Math.max(999,before):255,before+n)),delta=after-before;
            if(actorId==='hero'){
              const mods=globalThis.DQ3FieldStatItems.restore(s.heroSeedMods);mods[key]=(mods[key]||0)+delta;s.heroSeedMods=mods;if(key==='maxHp')s.hp=Math.min(s.hp,after);
            }else{
              const team=guild.snapshot(),r=team.roster.find(row=>row.id===actorId);
              if(r){
                r.stats[key]=after;if(key==='maxHp')r.stats.hp=Math.min(r.stats.hp,after);
                if(key==='str')r.stats.attack=Math.max(0,(r.stats.attack??before)+delta);
                if(key==='agi')r.stats.defense=Math.max(0,(r.stats.defense??(before>>1))+(after>>1)-(before>>1));
                setGuild(team);
              }
            }
            return delta;
          },
          experience:n=>{
            const member=actor();
            if(!member||member.hp<=0||!levels)return ['けいけんちは　ふえなかった。'];
            const key=member.job;
            const xp=levels.advance(growthExperienceJob(member),member.experience,n,expandedGrowth()),from=member.level,to=levels.levelFor(growthExperienceJob(member),xp,expandedGrowth());
            const team=guild?.snapshot(),rec=team?.roster?.find(v=>v.id===actorId);
            const base=member.id==='hero'?heroCap().slice():growthFields.map((k,i)=>rec?.stats?.[k]??levels.sample(key,from)[i]);
            const cur=base.slice(),messages=[fullWidth(Math.min(n,Math.max(0,xp-(member.experience??0))))+'の　けいけんちを','てにいれた！'];
            for(let level=from+1;level<=to;level++){
              const amounts=levelGrowthAmounts(member,level-1,cur);
              amounts.forEach((x,i)=>{cur[i]+=x;});
            }
            if(member.id==='hero'){s.experience=xp;if(to>from){s.heroGrowthStats=cur;delete s.heroSeedMods;}}
            else if(rec){
              rec.stats.exp=xp;
              if(to>from){
                growthFields.forEach((k,i)=>{rec.stats[k]=cur[i];});
                rec.level=to;rec.stats.attack=(rec.stats.attack??base[0])+cur[0]-base[0];
                rec.stats.defense=(rec.stats.defense??(base[1]>>1))+(cur[1]>>1)-(base[1]>>1);
              }
              setGuild(team);
            }
            if(to>from)messages.push(member.name+'は','レベル'+fullWidth(to)+'に　なった！');
            return messages;
          },
          fight:(kind,finish,terrain)=>{
            const e=globalThis.DQ3DebugMonsters;
            const random=opt.pachisiRandom??Math.random;
            const formation=globalThis.DQ3PachisiFormation;
            const simple=kind==='mimic'?['ミミック']:Array.isArray(kind)?formation?.card(course,kind)??kind:null;
            const norm=globalThis.DQ3MonsterMedals?.key;
            const catalog=simple?e?.debugCatalog()??[]:[];
            const choice=simple?null:formation?.encounter(kind==='search'?terrain:kind,actor().level,random,{night:s.quest.overworldNight===true});
            const ids=simple&&norm?simple.map(name=>catalog.find(row=>norm(row.name)===norm(name))?.id):choice?.ids;
            if(!ids?.length||ids.some(id=>!Number.isInteger(id)))return false;
            let native=e?.field(ids);
            if(!native&&simple&&ids.some(id=>id>=e.COUNT))native=e.make(ids);
            if(!native&&simple){
              // Fixed SFC groups are not rendered at reduced sprite scale.
              // The FC port displays the largest drawable prefix if the original group itself is too wide.
              for(let n=ids.length-1;n>0&&!native;n--)native=e.field(ids.slice(0,n));
            }
            const encounter=native&&choice?{...native,areaLevel:choice.aim,evidence:'SFC版の対戦レベル式を使用。FC画像に収まる編成。'}:native;
            if(!encounter)return false;
            beginScreenCut('battle',()=>{
              fieldPanel=null;
              if(!startBattle(encounter,null,outcome=>{show();finish(outcome);},actorId)){show();finish('defeated');}
            });return true;
          },
          close:prize=>{
            clearInputs();closeFieldPanel(false);s.goal='すごろくを　おえた';emit();
            if(course===4&&prize){
              const to=roadShrine?.prizeRoom?.(prize);
              if(to)crossMap(to,maps[to].spawn,'up');
            }
          }
        },course);
        panel={kind:'pachisi',api:{...flow,draw:()=>flow.draw(c,fieldPaint())}};
        clearInputs();show();flow.open();
      };
      if(def&&course!==4&&claimed(claimId('cleared'))){
        const pending=claimSet(def.prizes,'prize');
        if(pending.received.length){
          say('pachisi-prize',null,pending.received.map(name=>[name+'を','うけとった！']));return true;
        }
        if(pending.state==='full'){
          say('pachisi-prize-full',null,[['けいひんを　あずかっているよ。','もちものに　あきを　つくってね。']]);return true;
        }
      }
      if(!def&&claimed('goal-gold')&&!claimed('goal-sword')){
        const receipt=grantEventAward('はがねのつるぎ','goal-sword');
        if(receipt){say('pachisi-prize',null,[['おまちどうさま。','はがねのつるぎを　どうぞ。'],receipt]);return true;}
      }
      const ask=()=>say('pachisi-counter',yes=>{if(yes===true)run();},[
        {lines:['＊「サイコロは　'+rollLabel+'かい。','　　ぴったりの　めで','　　ゴールを　めざしてね。']},
        {lines:['　　すごろくけん　１まいで','　　あそんでいくかい？'],choice:true}
      ]);
      if(!claimed(foyer)&&!holding('ゴールドパス')){
        const receipt=grantEventAward(game.ticket,foyer);
        if(receipt){say('pachisi-foyer',ask,[['＊「ここは　すごろくば。','　　はじめての　おきゃくさん。','　　すごろくけんを　どうぞ。'],receipt,...(course===1?[['　　ロマリアのしろの　とうにも','　　けんが　のこっているそうだ。']]:[])]);return true;}
      }
      ask();return true;
    }
    function restoreHiddenSpring(){
      const rows=fieldParty();if(!rows.some(a=>a.hp>0&&(a.hp<a.maxHp||a.mp<a.maxMp)))return;
      const party=rows.map(a=>a.hp>0?{...a,hp:a.maxHp,mp:a.maxMp}:a);
      if(applyFieldParty(party))fieldNotice([primordialRoom()?'いずみで　ひとやすみ。':'いずみの　ちからで','ＨＰとＭＰが　かいふくした！'],null,primordialRoom()?undefined:'fc-spell-cast');
    }
    function timeChest(i,old){
      const chest=rift?.timeChests[i];
      if(!chest||!rift.ready(s.quest)||comparisonOnly||s.checkpoint)return false;
      const state=rift.chestState(s.quest,i);
      if(state===2){say('mu-chest-empty',null,[['たからばこは　からっぽだ。']]);return true;}
      const reward=old||state!==1?chest.base:chest.later;
      const collect=()=>{
        if(rift.chestState(s.quest,i)===2)return;
        if(awardPachisi(reward)!==true){say('mu-chest-full',null,[['もちものが　いっぱいだ。']]);return;}
        rift.markChest(s.quest,i,2);sound('chest-open');fieldNotice([reward+'を','てにいれた！']);emit();
      };
      if(old){
        residents?.face('rift-mu-chest-'+chest.id,s.dir);
        say('mu-chest-offer',yes=>{
          if(yes===true)collect();
          else if(yes===false){rift.markChest(s.quest,i,1);say('mu-chest-left',null,[['＊「そうか。','　　では　ここに　おいておこう。']]);}
        },[['＊「なかには　'+chest.base+'が','　　はいっている。'],{lines:['　　とっていくのか？'],choice:true}]);return true;
      }
      if(state===1){say('mu-chest-awakened',collect,[['たからばこから','ふしぎな　ひかりが　あふれた！'],['ながい　ときを　へて','あらたな　ちからが　やどった！']]);return true;}
      collect();return true;
    }
    function tedonCoffinSearch(){
      if(s.room!=='r133')return false;
      const d=D[s.dir],x=s.x+(d?.[0]||0),y=s.y+(d?.[1]||0);
      if(x!==4||![4,7].includes(y))return false;
      say('tedon-coffin',null,[[fieldParty()[0].name+'は　ひつぎを　しらべた。'],['ふたは　かたく　とざされ','あけることは　できなかった。']]);return true;
    }
    // The family record is revealed after the Time Key is obtained. Its two
    // tiles sit on the floor below the wall; match display, collision and search.
    function ortegaArchiveVisible(){
      return s.room==='upstairs'&&!comparisonOnly&&!s.checkpoint&&!debugSession&&s.quest.riftTimeKeyGranted===true&&!!rift?.ready(s.quest)&&ownsTimeKeyAnywhere();
    }
    function ortegaArchiveCell(x,y){return y===1&&(x===4||x===5);}
    function ortegaFamilyArchive(){
      const d=D[s.dir];
      if(!ortegaArchiveVisible()||!d||!ortegaArchiveCell(s.x+d[0],s.y+d[1]))return false;
      say('ortega-family-archive',null,[
        ['ときのかぎが　ほのかに　ひかった。','かすれた　もじが　うかびあがる。'],
        ['「いちぞくの　きろく」','むかし　われらの　そせんは','ムーの　ひとりの　せんしだった。'],
        ['そらの　アトランチスの　ぐんから','にげる　ひとびとを　まもった。'],
        ['ルビスに　みちびかれた　ものは','やがて　アレフガルドへ　わたった。'],
        ['だが　われらの　そせんは','このちに　のこったという。'],
        ['まだ　ここに','まもるべき　ひとが　いると。'],
        ['そのおもいを　わすれることなく','つぎの　よへ　つたえてゆこう。']
      ]);return true;
    }
    function raCavePlace(){
      if(!comparisonOnly&&!s.checkpoint&&rift?.ready(s.quest)&&rift.raCaveSearch(s)){
        const q=s.quest,stage=rift.raStage(q);
        // Existing v427 stage-4 books had indistinguishable copies. Convert
        // exactly one carried copy once; never substitute a normal mirror in
        // a new book, even when the real reward is at Luida or in the vault.
        if(stage===4&&!q.muMirrorTagged){
          if(hasFieldItem(rift.raMirror)||hasFieldItem(rift.raMirrorLabel)&&itemExchange(rift.raMirrorLabel,rift.raMirror))q.muMirrorTagged=true;
        }
        if(stage===5){say('ra-cave-complete',null,[['たからばこの　なかには','ラーのかがみが　おさめられている。']]);return true;}
        if(stage!==4||!hasFieldItem(rift.raMirror)){
          say('ra-cave-empty',null,stage===4?[
            ['たからばこは　からっぽだ。'],
            ['おうじから　たくされた','ラーのかがみを　もってこよう。']
          ]:[['たからばこは　からっぽだ。'],['ここには　まだ','なにも　はいっていない。']]);return true;
        }
        say('ra-cave-place',yes=>{
          if(!yes||rift.raStage(q)!==4)return;
          if(!itemExchange(rift.raMirror,null))return;
          rift.raAdvance(q,4);
          say('ra-cave-placed',null,[
            ['ラーのかがみを','たからばこに　おさめた。'],
            ['ゆうしゃは　かつて　このどうくつで','かがみを　てにしたことを','おもいだした……。'],
            ['あのとき　じぶんを　すくったのは','ときを　こえた　じぶんだったのだ。'],
            ['ときの　ながれが　つながった！']
          ]);emit();
        },[['ここには　かつて','ラーのかがみが　あった……。'],{lines:['かがみを　おさめますか？'],choice:true}]);return true;
      }
      return false;
    }
    function hiddenSearch(){
      if(raCavePlace())return true;
      const explore=globalThis.DQ3ExplorationLoot,prize=!comparisonOnly&&!s.checkpoint&&explore?.search(s);
      if(prize){
        if(explore.claimed(s.quest,prize)){say('exploration-empty',null,[['たからばこは　からっぽだ。']]);return true;}
        const receipt=grantEventAward(prize.item);
        if(!receipt){say('exploration-full',null,[['もちものが　いっぱいだ。','あきを　つくって　おいで。']]);return true;}
        explore.claim(s.quest,prize);
        say('exploration-treasure',null,[['たからばこを　あけた！'],receipt]);return true;
      }
      if(ortegaFamilyArchive())return true;
      const ticketSpot=!comparisonOnly&&!s.checkpoint&&!debugSession?globalThis.DQ3Pachisi?.ticketFind(s):null;
      if(ticketSpot){
        const game=globalThis.DQ3Pachisi;
        if(pachisiClaims().includes(ticketSpot.id)){say('pachisi-ticket-empty',null,[['しかし　なにも　みつからなかった！']]);return true;}
        const receipt=grantEventAward(game.ticket,ticketSpot.id);
        if(!receipt){say('pachisi-ticket-full',null,[['もちものが　いっぱいだ。']]);return true;}
        say('pachisi-ticket-found',null,[[fieldParty()[0].name+'は　あしもとを','しらべた。'],receipt]);return true;
      }
      const loot=globalThis.DQ3Treasure,ground=!comparisonOnly&&!s.checkpoint&&!debugSession?loot?.fieldAt(s):null;
      if(ground&&!loot.restore(s.quest).treasureClaims.includes(ground.id)){
        if(Number.isInteger(ground.gold)){
          if(s.gold+ground.gold>9999999){say('remake-floor-full',null,[['これいじょう　ゴールドを','もてない！']]);return true;}
          s.gold+=ground.gold;loot.fieldClaim(s.quest,ground);
          say('remake-floor-found',null,[[fieldParty()[0].name+'は　あしもとを','しらべた。'],[fullWidth(ground.gold)+'ゴールドを','てにいれた！']]);return true;
        }
        const receipt=grantEventAward(ground.item);
        if(!receipt){say('remake-floor-full',null,[['もちものが　いっぱいだ。']]);return true;}
        loot.fieldClaim(s.quest,ground);
        say('remake-floor-found',null,[[fieldParty()[0].name+'は　あしもとを','しらべた。'],receipt]);return true;
      }
      const well=globalThis.DQ3SueWell,inspection=!comparisonOnly&&!s.checkpoint&&!debugSession?well?.inspect(s):null;
      if(inspection){
        if(inspection.kind==='entrance'){
          say('sue-well-enter',yes=>{if(yes)stairScene(well.shaft,well.shaftStart,'down',105);},
            [...inspection.pages.slice(0,-1),{lines:inspection.pages.at(-1),choice:true}]);
        }else say('sue-well-artifact',null,inspection.pages);
        return true;
      }
      if(atlantisSandSearch())return true;
      const localObject=!comparisonOnly&&!s.checkpoint&&rift?.localInspect?.(s);
      if(localObject){say('ancient-local-artifact',null,localObject.pages);return true;}
      // FC Jipang basement: search beside the northeast pot, hidden woman
      // appears before the second battle; after victory she is already out.
      if(s.room==='r138'&&s.x===5&&s.y===3&&!s.quest.orochiRevealed&&!s.quest.yayoiFound){
        say('jipang-yayoi-found',()=>{s.quest.yayoiFound=true;resetResidents();emit();},[['なんと　つぼのなかに','おんなが　かくれていた！']]);return true;
      }

      const vault=globalThis.DQ3TimeVaults,v=vault?.chestAt(s);
      const archive=!comparisonOnly&&!s.checkpoint&&vault?.archiveSearch(s);
      if(archive){
        if(archive.discover){vault.revealArchive(s.quest);say('radatome-archive-revealed',null,[['ときのかぎが　ひかった。','ほんだなの　おくに','ふしぎな　とびらが　あらわれた！']]);}
        else say('historical-archive',null,archive.pages);
        return true;
      }
      const heirloom=vault?.secondaryAt(s);
      if(heirloom&&!comparisonOnly&&!s.checkpoint&&vault.opened(s.quest,heirloom)){
        if(vault.secondaryClaimed(s.quest,heirloom)){say('time-vault-empty',null,[['たからばこは　からっぽだ。']]);return true;}
        const receipt=grantEventAward(heirloom.secondary);
        if(!receipt){say('time-vault-full',null,[['もちものが　いっぱいだ。']]);return true;}
        vault.claimSecondary(s.quest,heirloom);say('time-vault-heirloom',null,[['このちに　つたわる','たからばこを　あけた！'],receipt]);return true;
      }
      if(v&&!comparisonOnly&&!s.checkpoint){
        if(!vault.opened(s.quest,v))return false;
        if(vault.claimed(s.quest,v)){say('time-vault-empty',null,[['たからばこは　からっぽだ。']]);return true;}
        const receipt=grantEventAward(v.reward);
        if(!receipt){say('time-vault-full',null,[['もちものが　いっぱいだ。']]);return true;}
        vault.claim(s.quest,v);say('time-vault-chest',null,[[ 'ながい　ときを　こえた','たからばこを　あけた！' ],receipt]);return true;
      }
      const delta=D[s.dir];
      if(rift?.ready(s.quest)&&[rift.castleFloor,'castle'].includes(s.room)){
        const i=rift.timeChests.findIndex(d=>d.at[0]===s.x&&d.at[1]===s.y||delta&&d.at[0]===s.x+delta[0]&&d.at[1]===s.y+delta[1]);
        if(i>=0)return timeChest(i,s.room===rift.castleFloor);
      }
      if(ancient?.canEnter(s.quest)&&s.room===ancient.gate.room&&
        (ancient.isFissure(s.room,s.x,s.y)||delta&&ancient.isFissure(s.room,s.x+delta[0],s.y+delta[1]))&&enterAncientRift())return true;
      const bookHint=bookshop?.hintAt(s);
      if(bookHint){say('isis-old-spellbook',null,bookHint);return true;}
      if(hidden?.isEntrance(s)&&!comparisonOnly&&!debugSession){
        const dest=hidden.atEntry();
        say('hidden-passage',()=>stairScene(dest.room,dest.pos,dest.dir,dest.frames),[['ひかりの　なかに','かくしつうろが　あらわれた！']]);
        return true;
      }
      const reward=hidden?.riddleReward?.(s,s.quest.overworldNight===true);
      const c=reward?[s.x,s.y,reward.item]:hidden?.chest(s);
      if(!c||(!reward&&hidden.opened(s)))return false;
      const id=reward?.key??hidden.claimKey(s),item=c[2];
      if(item==='ミミック'){
        const lib=globalThis.DQ3DebugMonsters,row=lib?.catalog()?.find(a=>a.name==='ミミック');
        const encounter=row&&lib.field([row.id]);
        if(encounter){
          say('ice-mimic',()=>startBattle(encounter,null,outcome=>{
            if(outcome==='victory')s.quest.hiddenCaveClaims=[...hidden.claims(s.quest),id];
          }),[{lines:['たからばこを　あけた！','なんと　ミミックだった！'],cue:'chest-open',blink:true}]);
          return true;
        }
        fieldNotice(['しかし　たからばこは','まだ　ひらかなかった！']);return true;
      }
      const grant=()=>{
        const rows=fieldParty(),who=rows.find(a=>a.items.length<8);
        if(who){who.items.push(item);if(!applyFieldParty(rows))return false;}
        else{
          const got=addonBag&&reserve?.receive(s.reserveBag,item,{allowImportant:true});
          if(!got?.ok)return false;
          s.reserveBag=got.bag;
        }
        s.quest.hiddenCaveClaims=[...hidden.claims(s.quest),id];return true;
      };
      if(grant())say('mystery-treasure',null,[{lines:[item+'を','てにいれた！'],...(reward?{}:{cue:'chest-open',blink:true})}]);
      else fieldNotice(['これいじょう　どうぐを','もてない。']);
      return true;
    }
    function openShinryuWishes(){
      if(!s.rotoTitle||!s.quest.shinryuPending||s.room!=='towerSummit')return;
      const rows=tower.wishes(s.quest);
      let cursor=0;
      const close=()=>closeFieldPanel(false);
      const draw=()=>{
        windowBox(16,32,224,24+16*rows.length,'ねがいごと');
        rows.forEach(([,label],i)=>{
          nativeText(label,40,48+i*16);
          if(cursor===i)drawTile(114,32,48+i*16);
        });
      };
      const input=k=>{
        if(k==='b'||k==='escape'){sound('cancel');close();return;}
        if(k==='down'||k==='up'){cursor=(cursor+rows.length+(k==='up'?-1:1))%rows.length;sound('cursor');emit();return;}
        if(k!=='a')return;
        const [wish,label]=rows[cursor];close();
        say('shinryu-confirm',yes=>{
          if(!yes){openShinryuWishes();return;}
          if(!tower.apply(s.quest,wish,n=>awardPachisi(n)===true)){
            say('shinryu-full',openShinryuWishes,[['もちものが　いっぱいだ。','ねがいは　まだ　かなえていない。']]);return;
          }
          const lines={
            pachisi:['ジパングの　いどに','すごろくばが　あらわれた！'],
            ortega:['オルテガが　いきかえった！','アリアハンの　いえに　かえった。'],
            ice:['レイアムランドの　ほこらに','たびのとびらが　あらわれた！'],
            book:['エッチなほんを','てにいれた！']
          };
          say('shinryu-granted',null,[{lines:lines[wish],cue:'chest-open',blink:true}]);
        },[{lines:[label,'この　ねがいで　よいか？'],choice:true}]);
      };
      fieldPanel={kind:'shinryu-wishes',api:{view:()=>({rows,cursor}),input,draw}};
      s.mode='fieldPanel';clearInputs();emit();
    }
    function iceGateNotice(n){
      const owned=ice.count(s.monsterMedals);
      const a=fullWidth(owned),b=fullWidth(n);
      say('ice-seal',null,[[owned>=n?'＊「ふういんは　とけておる。':'＊「メダルが　'+b+'まい　ひつようじゃ。',
          '　　いまは　'+a+'まい　もっておる。']]);
    }
    function claimIceSword(){
      if(s.quest.iceSwordTaken||!s.quest.iceSwordPending)return;
      if(awardPachisi(ice.sword)!==true){
        say('ice-sword-full',null,[['もちものが　いっぱいだ。','あきを　つくって　また　おいで。']]);return;
      }
      s.quest.iceSwordPending=false;s.quest.iceSwordTaken=true;
      say('ice-sword',null,[{lines:[ice.sword+'を','てにいれた！'],cue:'chest-open',blink:true}]);
    }
    // The equipped slot remains the same if a sword is transformed. A
    // bag stack trades exactly one copy, without filling any party pocket.
    function itemExchange(remove,replacement,ingredient=null){
      const inv=globalThis.DQ3FieldInventory;
      if(!inv)return false;
      const rows=fieldParty().map(inv.canonicalBag);
      let stacks=reserve?.restore(s.reserveBag)||[];
      for(const [want,give] of [[remove,replacement],...(ingredient?(Array.isArray(ingredient)?ingredient:[ingredient]).map(item=>[item,null]):[])]){
        const slotOf=a=>a.items.findIndex((item,i)=>item===want&&(give||!a.equippedSlots.includes(i)));
        const index=rows.findIndex(a=>slotOf(a)>=0);
        if(index>=0){
          const a=rows[index],slot=slotOf(a);
          if(give){a.items[slot]=give;a.equipment=a.equippedSlots.map(i=>a.items[i]);}
          else rows[index]=inv.removeBagSlot(a,slot);
        }else{
          const take=reserve?.take(stacks,want);
          if(!take?.ok)return false;
          stacks=take.bag;
          if(give){
            const put=reserve.receive(stacks,give,{allowImportant:true});
            if(!put.ok)return false;
            stacks=put.bag;
          }
        }
      }
      if(!applyFieldParty(rows))return false;
      s.reserveBag=stacks;return true;
    }
    const hasFieldItem=name=>fieldParty().some(a=>a.items.includes(name))||
      (reserve?.restore(s.reserveBag)||[]).some(x=>x.item===name);
    function elfDreamQueen(){
      const material='ゆめのしずく',sword='ゆめみのけん';
      if(s.checkpoint||s.room!=='r132'||s.x!==24||s.y!==7||s.dir!=='up'||!(s.quest.f60b7&4))return false;
      if(s.quest.elfDreamForged){
        say('elf-dream-done',null,[['＊「そのけんが　かがやくたび、','　　ひとと　エルフの　やくそくを','　　おもいだして　くださいね。」']]);return true;
      }
      if(!s.quest.elfDreamGift){
        say('elf-dream-gift',()=>{
          if(s.quest.elfDreamGift)return;
          if(awardPachisi(material)!==true){say('elf-dream-full',null,[['＊「もちものに　あきができたら','　　また　きてください。」']]);return;}
          s.quest.elfDreamGift=true;
          say('elf-dream-drop',null,[{lines:[material+'を','てにいれた！'],cue:'chest-open',blink:true}]);
        },[['＊「ノアニールに　また','　　あさが　きたのですね。」'],
           ['＊「ひとを　ゆるすこころを','　　あなたに　おそわりました。'],
           ['　　なかなおりの　あかしに','　　これを　うけとってください。」']]);return true;
      }
      if(!s.rotoTitle||!s.quest.rubissBlessed||!hasFieldItem(ice?.upgradedSword)||!hasFieldItem(material)){
        say('elf-dream-hint',null,[['＊「ちちおやの　こころをうけた','　　けんと　そのしずくを','　　また　ここへ。」']]);return true;
      }
      say('elf-dream-forge',yes=>{
        if(!yes)return;
        if(s.quest.elfDreamForged||!itemExchange(ice.upgradedSword,sword,material))return;
        s.quest.elfDreamForged=true;
        say('elf-dream-blessing',null,[
          ['＊「このしずくに　こめたのは','　　もう　だれも　ひとりに','　　しないという　ねがいです。」'],
          ['しずくが　けんに　とけこむと','ひかりが　みんなを　つつんだ！'],
          {lines:['ルビスのけんが　ゆめみのけんに','うまれかわった！'],cue:'chest-open',blink:true},
          ['＊「こおりのしんでんの　おくで','　　あらたな　とびらが','　　ひらいたようです。」']
        ]);
      },[{lines:['＊「けんに　しずくを　そそぎ','　　エルフの　ねがいを','　　やどしても　よいですか？」'],choice:true}]);return true;
    }
    function ortegaHome(){
      const ordinary=()=>say('ortega-home',null,[['＊「おお　よく　かえったな。','　　さあ　かおを　みせてくれ。'],['　　りっぱに　なったな。']]);
      if(!s.rotoTitle||s.checkpoint||!ice||!s.quest.iceSwordTaken)return ordinary();
      if(s.quest.rubissBlessed&&s.quest.abyssZomaBest>0&&s.quest.ortegaRevived&&!comparisonOnly&&!(s.allstarSecretUnlocked&4)){
        say('ortega-secret-recruit',yes=>{if(yes)recruitSecretGuest(3);},[
          ['オルテガ「おまえが　まもった','　せかいは　まだ　ひろいのだな。'],['　こんどは　ちちと　こで','　ともに　ひとびとを　まもろう。'],{lines:['　わしも　たびに　でて','　よいか？'],choice:true}]);return;
      }
      if(s.quest.rubissBlessed)return say('ortega-rubiss-done',null,[['＊「そのけんは　おまえのものだ。','　　おまえの　おもうように','　　みんなを　まもってやれ。」']]);
      if(!hasFieldItem(ice.sword))return ordinary();
      say('ortega-rubiss-show',yes=>{
        if(!yes)return say('ortega-rubiss-later',null,[['＊「そうか。みせたくなったら','　　また　おいで。」']]);
        if(s.quest.rubissBlessed||!itemExchange(ice.sword,ice.upgradedSword))return;
        s.quest.rubissBlessed=true;
        say('ortega-rubiss-blessing',null,[
          ['＊「……ルビスのけんか。','　　よく　ここまで','　　たどりついたな。」'],
          ['＊「おまえは　もう','　　わしの　せなかを','　　おいかけなくて　いい。'],
          ['　　こんどは　おまえが','　　みんなを　まもるばんだ。」'],
          ['オルテガが　けんに　ふれると','けんが　あたたかく　ひかった！'],
          {lines:['ルビスのけんの　こうげきりょくが','１６０から　２０６に　あがった！'],cue:'chest-open',blink:true}
        ]);
      },[{lines:['＊「もしかして　それは……。','　　そのけんを','　　みせてくれないか？」'],choice:true}]);
    }
    function finishDarkDream(){
      if(!s.quest.dreamBest||s.quest.dreamZomaDone)return;
      say('dark-dream-duel',()=>{
        s.quest.dreamZomaDone=true;
        s.goal='ドレアムは　ゾーマを　たおした';
        say('dark-dream-epilogue',null,[['ゾーマの　やみは　きえさった。','なかまたちは　しずかに　みおくった。']]);
      },ice.duelPages);
    }
    function claimTrialCrystals(){
      const pages=[];
      if(debugSession||comparisonOnly||s.checkpoint)return pages;
      for(const d of trials?.defs||[]){
        const id='ancient-trial-crystal:'+d.code;
        if(!trials.done(s.quest,d)||pachisiClaims().includes(id))continue;
        const receipt=grantEventAward(ancient.crystal,id);
        if(receipt)pages.push(receipt);
        else{pages.push(['もちものが　いっぱいだ。','ほうびは　かじやで　うけとれる。']);break;}
      }
      return pages;
    }
    function ancientForge(){
      const a=ancient,shards=a.shard,crystal=a.crystal;
      const count=item=>fieldParty().map(globalThis.DQ3FieldInventory.canonicalBag).reduce((n,p)=>n+p.items.filter((v,i)=>v===item&&!p.equippedSlots.includes(i)).length,0)+((reserve?.restore(s.reserveBag)||[]).find(v=>v.item===item)?.count??0);
      const options=a.forgeRecipes.filter(r=>hasFieldItem(r.from));
      const guide=[...claimTrialCrystals(),['＊「わしは　せいれいの　かじや。','　　ときを　わたる　ぶぐには','　　まだ　ねむるちからが　ある。'],['　　ほしのかけら　５こ。','　　ときのすいしょう　１こ。','　　そろえば　きたえてやろう。'],['　　さいだんの　まもりてを','　　たおすと　すいしょうが','　　てに　はいるぞ。']];
      function offer(i){
        const r=options[i];if(!r){say('ancient-forge-done',null,[['＊「いつでも　またおいで。」']]);return;}
        if(count(shards)<r.shards||count(crystal)<r.crystals){say('ancient-forge-materials',null,[['＊「まだ　そざいが　たりぬ。'],['ほしのかけら　'+fullWidth(count(shards))+'／５','ときのすいしょう　'+fullWidth(count(crystal))+'／１']]);return;}
        const type=globalThis.DQ3FieldInventory.iteminfo(r.from)[0]===0?'こうげきカ':'しゅびカ';
        say('ancient-forge-offer',yes=>{
          if(!yes){offer(i+1);return;}
          const ingredients=[...Array(r.shards).fill(shards),...Array(r.crystals).fill(crystal)];
          if(!itemExchange(r.from,r.to,ingredients)){say('ancient-forge-materials',null,[['＊「まだ　そざいが　たりぬ。」']]);return;}
          say('ancient-forge-success',null,[['かじやは　ほしのかけらを','すいしょうと　ともに','ぶぐのなかに　とけこませた！'],{lines:[r.to+'に','うまれかわった！'],cue:'chest-open',blink:true},[type+'が　'+fullWidth(r.after-r.before)+'　あがった！']]);
        },[[r.from+'を',r.to+'に　きたえる。'],[type+'　'+fullWidth(r.before)+'→'+fullWidth(r.after)],{lines:['＊「きたえて　よいか？」'],choice:true}]);
      }
      say('ancient-forge-intro',options.length?()=>offer(0):null,options.length?guide:[...guide,['　　ちからを　ひめた　ぶぐを','　　もっておいで。」']]);return true;
    }
    function openPeaceMedalVendor(){
      const vendor=globalThis.DQ3PeaceMedalVendor;
      if(!vendor||!medals||comparisonOnly||s.checkpoint||debugSession)return false;
      const count=()=>fieldParty().reduce((n,a)=>n+(a.items||[]).filter(item=>item===medals.smallName).length,0)+
        (reserve?.restore(s.reserveBag)||[]).reduce((n,a)=>n+(a.item===medals.smallName?a.count:0),0);
      const api=vendor.create({getData:()=>s.monsterMedals,getCount:count,onSound:sound,onClose:()=>closeFieldPanel(false),
        onExchange:key=>{
          const row=vendor.eligible(s.monsterMedals).find(r=>r.key===key);
          if(!row||count()<row.price)return false;
          const next=medals.apply(s.monsterMedals,{seen:{[row.key]:row.name},earned:[{key:row.key,name:row.name}]});
          if(!Object.hasOwn(next.owned,key)||!itemExchange(medals.smallName,null,Array(row.price-1).fill(medals.smallName)))return false;
          s.monsterMedals=next;return true;
        }});
      fieldPanel={kind:'medalVendor',api};s.mode='fieldPanel';clearInputs();emit();return true;
    }
    function ancientRecordPrompt(lines=[]){
      say('ancient-record',yes=>{
        if(!yes)return;
        if(!guild)setGuild();
        const ok=writeSave(guild.snapshot(),'ancient');
        say('ancient-record-result',ok?savedContinue:null,ok?[['たびの　きおくを','　　この　しょに　きざんだぞ。']]:[['きろくが　できなかった。']]);
      },[...lines,['　　そなたの　きおくを','　　きろくしておこうか？'],{lines:['ぼうけんを　きろくする？'],choice:true}]);
    }
    function ancientMeraWitness(){
      if(s.room!==ancient?.village||!s.quest.nizelphaBest||s.quest.ancientMeraSeen)return false;
      say('ancient-mera-witness',yes=>{
        s.quest.ancientMeraSeen=true;
        const reply=yes?['ちょうろう「ほう……。','　　そなたの　せかいでは','　　あたりまえの　ことなのか。」']:
          ['ちょうろう「そうか……。','　　どこでも　みられるものでは','　　ないのじゃな。」'];
        say('ancient-mera-reply',()=>ancientRecordPrompt(),[
          reply,
          ['　　ふむ……。','　　じゅもん　というのか……。'],
          ...(!s.quest.ancientFirstSpellSeen?[
            ['　　じゅもんに　くわしい　ものなら','　　たすけられる　いのちも','　　あるのかもしれぬのう……。'],
            ['　　まものに　おそわれた　ははを','　　たすけたい　こどもが','　　このむらに　おるのじゃ。']
          ]:[])
        ]);
      },[
        ['こども「ひよ　つけ！」'],
        {lines:['こどもは　メラを　となえた！'],cue:'fc-spell-cast',ancientFlame:true},
        {lines:['たきぎに　ぽっと　ひが　ついた！'],ancientFlame:true},
        {lines:['ちょうろう「……なんと！','　　あのような　ものは','　　はじめて　みた。'],ancientFlame:true},
        ['　　おとぎばなしの　せかいにだけ','　　あるものと　おもっていた。'],
        {lines:['　　そなたの　きたせかいでは','　　あたりまえなのか？'],choice:true}
      ]);return true;
    }
    function firstSpellScene(){
      if(s.room!==ancient?.village||!s.quest.nizelphaBest||s.quest.ancientFirstSpellSeen||s.mode!=='walk')return false;
      const teacher=fieldParty().find(p=>p.job==='chronomancer'&&p.hp>0&&p.condition!=='dead');
      if(!teacher)return false;
      say('ancient-first-spell',()=>{s.quest.ancientFirstSpellSeen=true;},[
        ['こども「おかあさん！','　　めを　さましてよ！'],
        ['まものに　おそわれた　ははおやは','かろうじて　いきを　している。'],
        ['こども「ぼくが　なおせたら……。','　　でも　どうすれば……。'],
        [teacher.name+'「しんじて　となえれば','　　たすけられるかも　しれない。'],
        ['　　おかあさんを　たすけたいと','　　こころから　ねがいなさい。'],
        ['　　じゅもんは　ベホマ　だ。」'],
        ['こども「おかあさん！','　　ベホマ！」'],
        {lines:['こどもは　ベホマを　となえた！'],cue:'fc-spell-cast'},
        ['はは「……ああ。','　　からだが　らくに　なったわ……。'],
        ['こども「おかあさん！','　　よかった！　よかった！」'],
        ['はは「ほんとうに　きずが……。','　　こんなことが　おこるなんて……。」'],
        [teacher.name+'「きぼうを　すててはならぬ。','　　きみたちなら　きっと','　　このせかいを　たてなおせる。'],
        ['こども「うん！','　　ぼくも　みんなを　たすけるよ！」']
      ]);return true;
    }
    function ancientTalk(x,y){
      const a=ancient;
      if(!a||!s.quest.thirdWorldUnlocked)return false;
      const here=(p)=>x===p[0]&&y===p[1];
      const face=id=>residents?.face(id,s.dir);
      const service=a.services?.find(n=>n.room===s.room&&here(n.at))||
        ((nativeTile(x,y)&31)===14?a.services?.find(n=>n.room===s.room&&n.at[0]===x+D[s.dir][0]&&n.at[1]===y+D[s.dir][1]):null);
      if(service){
        face(service.id);
        if(service.id==='ancient-mera-child'){
          if(ancientMeraWitness())return true;
          if(s.quest.ancientMeraSeen){say(service.id,null,[['＊「ひが　ついたんだよ！','　　ふしぎだねえ。」']]);return true;}
        }
        if(service.id==='ancient-village-child'||service.id==='ancient-village-mother'){
          if(firstSpellScene())return true;
          if(s.quest.ancientFirstSpellSeen){
            say(service.id,null,service.id==='ancient-village-child'?
              [['＊「ベホマを　おしえてくれて','　　ありがとう！'],['　　ぼくも　こまった　ひとを','　　たすけられるように　なるよ。」']]:
              [['＊「このこが　わたしを','　　たすけてくれたのですね。'],['　　いったい　なにが　かわったのかしら。」']]);
            return true;
          }
          if(s.quest.nizelphaBest){
            say('ancient-first-spell-wait',null,service.id==='ancient-village-child'?
              [['＊「まものに　おそわれて','　　おかあさんが……。'],['　　だれか　たすける　ほうほうを','　　しっている　ひとが　いないかな。」']]:
              [['ははおやは　かろうじて','いきを　している。']]);
            return true;
          }
        }
        if(service.kind==='medalVendor'){
          say('ancient-peace-medal',yes=>{if(yes)openPeaceMedalVendor();},[
            ['＊「ちいさなメダルと　まものの','　　メダルを　こうかんしてあげよう。','　　めずらしい　まものは　たかいぞ。'],
            ['　　であったことのある　まものの','　　メダルだけ　こうかんできるぞ。'],
            {lines:['　　こうかんしていくかね？'],choice:true}
          ]);return true;
        }
        if(service.kind==='forge')return ancientForge();
        if(service.kind==='peaceInn'){inn(service.price);return true;}
        if(service.kind==='peaceCoins')return tryEndorCounter(x,y,'buy');
        if(service.kind==='peaceRecord'){
          say(service.id,yes=>{
            if(!yes)return;if(!guild)setGuild();
            const ok=writeSave(guild.snapshot(),a.saveOrigin(s.room));
            say(service.id+'-result',ok?savedContinue:null,ok?[['たびの　きおくを','　　この　しょに　きざんだぞ。']]:[['きろくが　できなかった。']]);
          },[...service.lines,{lines:['ぼうけんを　きろくする？'],choice:true}]);return true;
        }
        if(service.kind==='item'||service.kind==='weapon'){
          const stock=globalThis.DQ3FieldInventory.ancientStock(service.id,service.items).filter(([item])=>!primordialNoMagic()||!['せいれいのしずく','いのちのいし','キメラのつばさ','まほうのせいすい','いのりのゆびわ','せいすい'].includes(item));
          return openNativeShop({id:service.id,kind:service.kind,stock:stock.map(([item,price])=>({item,price}))});
        }
        if(service.kind==='heal'){
          say('ancient-royal-rest',yes=>{if(yes){applyFieldParty(fieldParty().map(p=>primordialRoom()&&(p.hp<=0||p.condition==='dead')?p:{...p,hp:p.maxHp,mp:p.maxMp,condition:null}));fieldNotice(['てあてを　うけて　ひとやすみ。','なかまたちは　かいふくした。'],null);}},
            [['＊「とおいところから　よくぞ。','　　ここで　やすんでいきなさい。'],{lines:['　　ひとやすみ　するかい？'],choice:true}]);return true;
        }
        if(service.kind==='record'){
          const lines=s.quest.nizelphaBest?[['＊「そなたらの　おかげで','　　このちに　あすが　もどった。','　　まことに　ありがとう。']]:[['＊「わたしは　このくにを','　　おさめる　せいれい。','　　そなたらは　ときを　こえたか。'],['　　ルビスは　われらと　おなじ','　　せいれいの　いちぞく。','　　かつて　ここで　くらしていた。'],['　　ムーという　くにが','　　あらそいに　おぼれていた。','　　かみの　いかりは　ちかかった。'],['　　ムーが　ほろんだとき','　　ルビスは　こころただしき','　　ひとびとを　すくおうとした。'],['　　あらたな　だいちを　つくり','　　かのちへと　ひとびとを','　　いざなったのじゃ。'],['　　その　ちの　なは','　　アレフガルド。','　　われらは　そう　きいておる。'],['　　このちの　ひかりも　いま','　　やみに　おびやかされておる。','　　どうか　ちからを　かしてほしい。']];
          say('ancient-royal-record',yes=>{
            if(!yes)return;if(!guild)setGuild();
            const ok=writeSave(guild.snapshot(),a.saveOrigin(s.room));
            say('ancient-royal-record-result',ok?savedContinue:null,ok?[['たびの　きおくを','　　この　しょに　きざんだぞ。']]:[['きろくが　できなかった。']]);
          },[...lines,{lines:['ぼうけんを　きろくする？'],choice:true}]);return true;
        }
        say(service.id,null,thirdJourneySpeech(service.id)||service.lines);return true;
      }
      if(s.room===a.village&&here(a.elder)){
        face('ancient-elder');
        if(s.quest.nizelphaBest&&!s.quest.ancientMeraSeen)return ancientMeraWitness();
        ancientRecordPrompt(s.quest.nizelphaBest?[
          ['＊「じゅもんという　ものが','　　あるとは……。'],
          ...(!s.quest.ancientFirstSpellSeen?[
            ['　　じゅもんに　くわしい　ものなら','　　あのこを　たすけられるかも','　　しれぬのう。']
          ]:[])
        ]:[
          ['＊「たびびとよ。じゅもん？','　　はて　そんな　ものは','　　きいたことが　ないな。'],
          ['　　けがは　くすりで　なおす。','　　とおくへは　あしで　ゆく。']
        ]);return true;
      }
      if(s.room===a.village&&here(a.healer)){
        face('ancient-healer');
        say('ancient-heal',yes=>{
          if(!yes)return;
          if(applyFieldParty(fieldParty().map(p=>primordialRoom()&&(p.hp<=0||p.condition==='dead')?p:{...p,hp:p.maxHp,mp:p.maxMp,condition:null})))
            fieldNotice(['てあてを　うけて　ひとやすみ。','なかまたちは　かいふくした。'],null);
        },[['＊「たびの　つかれを','　　いやして　いくといいよ。'],{lines:['　　ここで　やすむかい？'],choice:true}]);return true;
      }
      if(s.room===a.village&&here(a.guide)){
        face('ancient-guide');say('ancient-guide',null,[
          ['＊「みたことのない　たびびとだね。','　　ようこそ　このむらへ。」'],
          ...(s.quest.nizelphaBest?[['　　このごろ　そらが　あかるいね。'],['　　ふしぎな　ちからも　ずいぶん','　　このちに　ひろがったようだよ。']]:[['　　そらに　ふしぎな　さけめが','　　あらわれたころから　もりに','　　みたこともない　まものが','　　でるように　なったよ。']]),
          ['　　きたには　いのちの','　　ほこらが　あるよ。'],
          ['　　にしには　もりと　ゆきぐに。','　　みなみの　うみの　むこうには','　　すなと　ひのやまが　あるよ。'],
          ['　　うみべの　ほこらでは','　　わたしぶねが　まっている。','　　むこうのきしまで　いけるよ。'],
          ['　　むらの　まわりで　うでを','　　ならしてゆくと　いいよ。'],
          ['　　どうぐやに　せいれいの','　　まもりの　そうびも　あるよ。'],
          ['　　くらくなると　なおさら','　　きをつけて　ゆくんだよ。'],
          ['　　むらの　きたの　ひかりから','　　もとの　せかいに　かえれるよ。']
        ]);return true;
      }
      if(s.room===a.shrine&&here(a.oracle)){
        face('ancient-oracle');
        const lines=s.quest.nizelphaBest?[
          ['＊「そなたらの　おかげで','　　いのちの　ひかりは','　　ふたたび　このちに　みちた。']
        ]:trials?.ready(s.quest)?[
          ['＊「ああ　みっつの　ひかりが','　　ひとつに　なったか。'],
          ['　　おくの　やみは　ふたつの','　　かげを　したがえておる。','　　まず　かげを　はらうのだ。'],
          ['　　おおきく　いきを　すいこんだら','　　まもりを　かためよ。'],
          ['　　くすりは　ひとりに　まかせず','　　みなで　もってゆくのだ。'],
          ['　　みぎおくの　かいだんへ。','　　そなたらを　まっている','　　ものが　おるぞ。']
        ]:[
          ['＊「このちの　いのちは','　　おおきな　きから','　　めぶいたと　いわれる。'],
          ['　　じゃが　ひかりの　そばに','　　やみも　そだつのじゃ。'],
          ['　　たいじゅ　ゆき　ほのお。','　　それぞれの　おくに','　　ひかりが　ねむる。'],
          ['　　みっつの　ひかりが','　　ひとつに　なるまで','　　みぎおくの　みちは　ひらかぬ。'],
          ['　　しれんを　ひとつ　おえるたび','　　ここで　やすみ　たびの　きろくも','　　わすれずに　しておくのだ。']
        ];
        say('ancient-oracle',restoreHiddenSpring,lines);return true;
      }
      const trial=trials?.find(s.room);
      if(trial&&s.room===trial.level2&&here(trial.guardian)){
        face(trial.fight);
        if(trials.done(s.quest,trial)){say('ancient-trial-cleared',null,[['＊「'+trial.seal+'は','　　そなたたちの　なかに　ある。']]);return true;}
        say('ancient-guardian-challenge',yes=>{if(yes)beginScreenCut('battle',()=>startStoryBattle(trial.fight));},[
          ['＊「われこそ　ひかりをまもるもの。','　　それを　もとめるならば','　　われに　ちからを　しめせ。'],
          {lines:['　　しれんを　うけるか？'],choice:true}
        ]);return true;
      }
      if(s.room===trials?.finalRoom&&here(trials.finalOracle)){
        if(s.quest.nizelphaBest){
          if(!s.quest.nizelphaEpilogue)finishNizelphaVictory(s.quest.nizelphaBest);
          else if(rift?.ready(s.quest)&&!s.quest.finisWish)riftInvitation();
          else say('ancient-final-oracle',null,[['＊「にくしみは　ときの　かなたへ','　　すがたを　けした。'],['　　われらの　いのりが','　　そなたの　せかいにも','　　とどきますように。」']]);
          return true;
        }
        say('nizelpha-challenge',yes=>{if(yes)beginScreenCut('battle',()=>startStoryBattle(nizelpha.id));},[
          ['にくしみのこころ「……グググ……。','　　いのちの　ひかりを　もつものよ。'],
          ['　　わたしは　にくしみのこころ。','　　ひとが　ひとを　にくむたび','　　ときを　こえて　そだつもの。'],
          ['　　わたしが　ときの　さけめを','　　くぐると　やみが　ひろがり','　　まものが　すがたを　えた。'],
          ['　　おまえの　きぼうのこころも','　　いずれ　にくしみに　かわる。'],
          ...(fieldParty().some(a=>a.id==='allstar-secret-12'&&a.hp>0)?[['けんきゅうしゃ「この　こえ……。','　　なぜか　きいたことが　ある。'],['　　だが　もう　にくしみに','　　こころを　ゆだねては　ならぬ。']]:[]),
          ['にくしみのこころ「その　ひかりも','　　わたしの　なかで　きえる。'],
          {lines:['　　さて　のぞみどおり','　　わたしと　たたかうか？'],choice:true}
        ]);return true;
      }
      const local=a.site(s.room);
      if(local&&here(local.actor)){
        face(local.id+'-keeper');
        const record=()=>say(local.id+'-record',yes=>{
          if(!yes)return;if(!guild)setGuild();
          const ok=writeSave(guild.snapshot(),a.saveOrigin(local.id));
          say(local.id+'-record-result',ok?savedContinue:null,ok?[['たびの　きおくを','　　この　しょに　きざんだぞ。']]:[['きろくが　できなかった。']]);
        },[{lines:['ぼうけんを　きろくする？'],choice:true}]);
        say(local.id+'-keeper',yes=>{
          if(yes){applyFieldParty(fieldParty().map(p=>primordialRoom()&&(p.hp<=0||p.condition==='dead')?p:{...p,hp:p.maxHp,mp:p.maxMp,condition:null}));if(!primordialRoom())sound('fc-spell-cast');say(local.id+'-rested',record,[[primordialRoom()?'てあてを　うけて　ひとやすみ。':'いのちの　ちからが　みちた！','なかまたちは　かいふくした。']]);}
          else record();
        },[...local.lines,...(trials?.site(local.id)?[trials.done(s.quest,trials.site(local.id))?['　　ひかりを　とりもどしたのじゃな。']:['　　ほこらの　かいだんを　すすめ。','　　そのさきに　ひかりが　ある。']]:[]),{lines:['　　ここで　やすんで','　　いきなさい。'],choice:true}]);return true;
      }
      return false;
    }
    function openCycleHints(cursor=0){
      const rows=[...globalThis.DQ3CycleBosses.rows,{label:'ときのはざま',lines:['それぞれの　せかいに　ゆかりある','なかまを　つれてゆくが　よい。']}],cap=6;
      function draw(){
        const page=Math.floor(cursor/cap),start=page*cap;
        windowBox(24,32,208,128,'ときのきおく');
        nativeText(fullWidth(page+1)+'/'+fullWidth(Math.ceil(rows.length/cap)),192,36);
        rows.slice(start,start+cap).forEach((r,i)=>{nativeText(r.label,48,48+16*i);if(cursor===start+i)drawTile(114,40,48+16*i);});
      }
      function input(k){
        if(k==='b'){sound('cancel');closeFieldPanel(false);return;}
        if(['up','down','left','right'].includes(k)){
          cursor=Math.max(0,Math.min(rows.length-1,cursor+({up:-1,down:1,left:-cap,right:cap}[k])));sound('cursor');emit();return;
        }
        if(k==='a'){const r=rows[cursor];sound('decision');closeFieldPanel(false);say('cycle-boss-hint',()=>openCycleHints(cursor),[r.lines]);}
      }
      fieldPanel={kind:'cycle-hints',api:{view:()=>({rows,cursor}),input,draw}};s.mode='fieldPanel';clearInputs();emit();
    }
    // FC Rev0A recovered dialogue records. Text is from the verified original
    // archive; actor-to-record assignment here is semantic (native dispatch
    // addresses have not yet been traced for these post-event variants).
    const postEventSpeech={"jipang-palace-post":[["＊「ここは　ヒミコさまの　おやしき…","じゃあなくなっちまったんだなあ。"]],"jipang-strength-post":[["＊「いやはや！　ああああどの！","あんたは　つよいのう。"]],"jipang-parent-post":[["＊「これからは　むすめと　ふたり","あんしんして　くらしてゆけます。","ありがとうございました。"]],"jipang-herb-post":[["＊「せいなるかわの　まちの","はるか　みなみの　しまには","きえさりそうが　あるそうじゃ。"]],"jipang-sleep-mother":[["＊「おかあさま…。むにゃむにゃ。"]],"jipang-priest-victory":[["＊「ヒミコさん　しにました。でも","こんど　あなたたち　まるで","かみさま！"],["やっぱり　おてあげね！"]],"844":[["＊「ふたたび　サブりナの","かおを　みられるなんて……。","ありがとうございました。"]],"845":[["＊「ああ　カルロス……。"]],"846":[["＊「あなたさまが　バラモスを","たおしたおかげで　ふたりの","のろいが　とけたようです。"]],"1508":[["＊「ついに　かくめいが　おこり","{ED}は　ろうやに……。","なんとしたことじゃ……。"]],"1660":[["＊「おお　あれは　まさゆめじゃった！","たいようのいし　しかと","あずかりましたぞ！"]],"1661":[["＊「よろこんで　くださいまし！","むすこのガライが　やっと","かえってくるというのです！"]],"1662":[["＊「こどもは　ゆきのふ　と","なづけました。"],["＊「この　なまえは　きっと","わたしの　いちぞくに","ひきつがれてゆくでしょう。"]],"1664":[["＊「やあ　ぼくです　ガライです。"],["＊「いつまでも　ぶらぶら　できないし","いえに　かえることに　しました！"]],"1658":[["＊「まあ！　だいまおうの　しろにいき","かえってきた　ゆうしゃさまは","はじめてですわ！"]],"1659":[["＊「やれ　いそがしい！","はやく　うたげの　じゅんびを","しなくっちゃ。"]],"1118":[["＊「おかげで　かうことができた。","ありがとうございました。"]],"1166":[["＊「あのヒミコさまが　おろちだった","なんて！　あな　おそろし！"]],"1167":[["＊「ありがとうございました。"]],"1168":[["＊「やまたのおろちが","ヒミコさまに　なりすまして","おったとは…。"]],"1169":[["＊「きっと　ほんとうの　ヒミコさまは","おろちのキバに　かかって…。"]],"1170":[["＊「なにはともあれ　めでたいことよ！"]],"1171":[["＊「ありがとうございました。"]],"1172":[["＊「ありがとうございました。"]],"1173":[["＊「ほんに　あなたは","りっぱなことを　されましたなあ！"]],"1174":[["＊「うちあけますけど","うちのこども　じつは","むすめだったんですよ。"]],"1175":[["＊「わーい！","やよいねえちゃんが","たすかったんよお！"]],"1187":[["＊「これで　このくににも","へいわな　ひびが","かえってきますわ。"]],"1188":[["＊「ありがとうございました。"]],"1189":[["＊「ほんものの　おうさまが","もどられたそうじゃ。","ながいきは　するもんじゃのう。"]],"1190":[["＊「やさしい　おとうさまが","もどってきたんです！","まるで　ゆめのようですわ！"]],"1191":[["＊「もう　こうもりや　やもりを","りょうりしなくても　いいんです！","うれしくて……。"]],"1192":[["＊「そのせつは　ごぶれいしました。","ゆるしてください。"]],"1548":[["＊「なんということじゃ！","むすこが　しんでいたなど……。"]],"1736":[["＊「そなたらは　わしのいのちの","おんじんじゃ。","きをつけて　ゆくのだぞ！"]]};
    function postEventMessage(n){
      if(!n)return null;
      const slot=n.slot,night=regionalNight();
      if(s.room==='r14'&&s.quest.baharataStage===5&&slot===14)return 1118;
      if(s.room==='r132'&&slot===4&&((s.quest.f60b7&4)||hasFieldItem('めざめのこな')))return 1548;
      if(s.quest.orochiRevealed&&s.room==='r23'){
        // Native Rev0A talk command verified these post-Orochi responses.
        // Keep the app's stable slots despite the original compacted RAM table.
        const shared={1:'jipang-palace-post',3:'jipang-parent-post',6:'jipang-strength-post'};
        const messages=night?{...shared,7:770,9:851,11:851,12:851,13:770,14:770,15:'jipang-sleep-mother',16:770,17:'jipang-priest-victory',18:770,19:770}:
          {...shared,7:1170,9:1174,10:1165,11:1167,12:1166,13:1168,14:1169,15:1172,16:1173,17:1175,18:1171,19:'jipang-priest-victory',20:1167,21:'jipang-herb-post',22:1163};
        return messages[slot]??null;
      }
      if(s.quest.f60c5&128){
        if(s.room==='r104'&&slot===0)return 1660;
        if(s.room==='r40'&&slot===1)return 1661;
        if(s.room==='r18'&&slot===11)return 1662;
        if(s.room==='r16'&&slot===6)return 1664;
        if(s.room==='r105'&&slot===0)return 1658;
        if(s.room==='r105'&&slot===3)return 1659;
      }
      if(s.quest.f60cb&128){
        if(s.room==='r10'&&slot===5)return 844;
        if(s.room==='r111'&&slot===1)return 846;
      }
      return null;
    }
    function zenithGuardianTalk(x,y){
      const tree=globalThis.DQ3WorldTree;
      if(comparisonOnly||s.checkpoint||!tree?.guardianAt(s.room,x,y,s.quest)||!tree.guardianVisible(s.quest))return false;
      const claimed=()=>tree.zenithClaims(s.quest).includes('sword');
      const mark=()=>{if(claimed())return false;s.quest.zenithTreeClaims=[...tree.zenithClaims(s.quest),'sword'];return true;};
      const wait=()=>say('zenith-guardian-pending',null,[['けんは　あずかっておこう。','また　ここへ　くるがよい。']]);
      const take=()=>{
        if(claimed())return;
        const rows=fieldParty(),who=rows.find(r=>r.items.length<8);
        if(who){who.items.push(tree.sword);if(applyFieldParty(rows)&&mark()){say('zenith-guardian-receipt',null,[eventItemReceipt(tree.sword,who.name)]);return;}}
        if(offerReceiveReserve(tree.sword,{onCommit:mark,onDecline:wait}))return;
        wait();
      };
      if(tree.guardianWon(s.quest)){say('zenith-guardian-resume',take,[['＊「やくそくの　けんを','　　うけとるが　よい。」']]);return true;}
      say('zenith-guardian-trial',()=>{
        const encounter=tree.guardianEncounter();if(!encounter)return;
        beginScreenCut('battle',()=>startBattle(encounter,null,outcome=>{
          if(outcome!=='victory')return;
          s.quest.zenithGuardianWon=true;
          if(!claimed())wait();
          else say('zenith-guardian-win',null,[['＊「みごとだ。','　　けんは　そらの　ちに　こたえる。'],['　　いのちの　きの　かごが','　　そなたらに　あらんことを。」']]);
        }));
      },[['＊「てんくうのけんは','　　そらの　ちを　つぐものの　けん。'],['　　されど　その　ちからは','　　ただ　ちすじに　よるにあらず。'],['　　いのちを　まもる　こころを','　　わたしに　しめしてみよ。」']]);
      return true;
    }
    // Original postgame story, not FC Rev0A dialogue. Only informed witnesses
    // know the cause; other residents speak of things they can observe.
    // The time-observer is a descendant of the ancient Mu researchers.
    // Ordinary day/night guidance stays intact; the inherited saying only
    // gains its significance as the player uncovers the past.
    // Ancient civilian techniques and the history preserved by Samanao.
    function storyLoreSpeech(id){
      const q=s.quest;
      if(s.checkpoint)return null;
      // Sue's separate daytime resident speaks honestly but protects a
      // secret passed down by the ancestors. The old well is only a hint.
      // The vase speaker keeps the native vase clue until the late event.
      if(!comparisonOnly&&s.room==='r25'&&id==='r25actor12'&&!regionalNight()){
        const source=campaign?.data?.messages?.[1146]||globalThis.DQ3NativeNpcDialogue?.lines(1146);
        if(source?.length)return [...source,[
          '　　でも　ひとに　はなしては',
          '　　いけないこと　ある。'
        ],...(!q.muTimeBraceletReceived?[[
          '　　ごせんぞ　ふしぎな　とびらを',
          '　　とざす　すべ　まもっていた。',
          '　　わたしたちも　それ　まもる。'
        ]]:[]),[
          '　　むかしから　いども',
          '　　たいせつに　してきたよ。'
        ]];
      }
      // Extended-world hint only. The original Edinbear and Sue records
      // remain untouched; the later royal book supplies the connection.
      // The shrine guardian inherits the memory of the floating city. The
      // original warning about Giaga remains first, before the subtle lore.
      if(!comparisonOnly&&s.room==='r4'&&id==='r4actor0'){
        const source=globalThis.DQ3NativeNpcDialogue?.lines(961);
        if(source?.length)return [...source,[
          '　　わしの　ごせんぞは',
          '　　そらに　うかぶ　みやこに',
          '　　すんでおったそうじゃ。'
        ],[
          '　　あの　わざわいを　わすれぬよう',
          '　　このかぎを　まもって',
          '　　きたのじゃ。'
        ],...(globalThis.DQ3TimeVaults?.sandHinted(q)?[
          ['　　かぎは　ひなんの　みちを','　　ひらくために　たくされた。'],
          ['　　すなも　いっしょに','　　あのはこへ　おさめたと','　　きいておる。']
        ]:[]),...(globalThis.DQ3TimeVaults?.sandReceived(q)?[
          ['　　そのみやこの　なは','　　アトランチスと　いった。'],
          ['　　みやこを　うしなった　ものは','　　ちじょうへ　にげのびた。','　　わしも　その　すえなのじゃ。'],
          ['　　ときのすなを　しまが','　　しずんだ　きおくのなかで','　　つかってみるがよい。'],
          ['　　しずむまえの　ひとときを','　　たどれるやもしれぬ。'],
          ['　　ただし　すぎた　れきしは','　　かえられぬぞ。']
        ]:[])];
      }
      if(!comparisonOnly&&s.room==='r79'&&id==='r79actor2'&&!regionalNight()){
        const source=campaign?.data?.messages?.[1143]||globalThis.DQ3NativeNpcDialogue?.lines(1143);
        if(source?.length)return [...source,['　　むかし　わがくにの　ものも','　　そのちを　おとずれたそうじゃ。']];
      }
      if(s.room==='r7'&&s.rotoTitle&&rift?.ready(q)&&(rift.muState(q).muPeaceEvidence&rift.muBit(6))){
        if(id==='r7actor7'){
          const source=campaign?.data?.messages?.[1210]||[['＊「われらの　そせんは','ギアガのおおあなを　ぬけ','このちに　うつりすんだそうだ。']];
          return [...source,['　　うみの　むこうの　しまから','　　きた　ものたちも　いたとか。'],['　　ただ　あの　おおあなを','　　ぬけられたのは','　　ほんの　ひとにぎりだった。']];
        }
        if(id==='r7actor12'){
          const source=campaign?.data?.messages?.[1216]||[['＊「きたの　どうくつには','すべてのものを　こばむ','そこなしの　ひびわれが　ある。'],['＊「まおうが　このせかいに','あらわれたとき　できたらしい。']];
          return [...source,['　　だから　あのどうくつを','　　まおうのつめあとと','　　よびならわしてきたのだ。'],['　　だが　ふるい　きろくには','　　とつぜん　だいちが　さけたと','　　あるだけなのじゃ。'],['　　ばけものを　みたものが','　　おったかどうか……。']];
        }
      }
      if(s.room==='r26'&&id==='r26actor10'&&s.rotoTitle&&rift?.ready(q)&&(rift.muState(q).muPeaceEvidence&rift.muBit(6))){
        const source=campaign?.data?.messages?.[1244]||[['＊「マイラのむらに　ようこそ。']];
        return [...source,[
          '　　このちの　ごせんぞのなかには','　　とおい　ひがしの　しまから','　　きたものも　いるそうな。'
        ],[
          '　　ふるくから　つたわる','　　きものの　かたちも','　　そのころの　なごりじゃと。'
        ]];
      }
      if(s.room==='r67'&&!q.overworldNight&&id==='r67actor1'){
        const source=globalThis.DQ3NativeNpcDialogue?.lines(774);
        if(!source?.length)return null;
        // Before obtaining the ship, her everyday native lines stand alone.
        if(!q.shipGranted&&!(q.f60b8&128)&&!(q.f60cb&128)&&!s.rotoTitle&&!q.thirdWorldUnlocked)return source;
        const pages=q.thirdWorldUnlocked?[
          ['　　ふくろに　ものが　たくさん','　　はいる　わけも','　　とびらの　じゅつに　あるとか。']
        ]:q.shipGranted||(q.f60b8&128)||(q.f60cb&128)||s.rotoTitle?[
          ['　　ごせんぞさまは　ふくろに','　　ふしぎな　まほうが　あると','　　かきのこしたそうです。']
        ]:[
          ['　　ふくろという　どうぐも','　　むかしは　ふしぎな　まほうで','　　つくられた　そうですよ。']
        ];
        return [...source,...pages];
      }
      if(s.room==='r6'&&id==='r6actor11'){
        const won=!!(q.f60cd&32);
        const source=globalThis.DQ3SamanaoQuest.nativeSpeech[won?1189:1181];
        if(!source?.length)return null;
        if(!won)return [...source,['　　そのむかしも　このくには','　　よそのくにの　ぐんぜいに','　　くるしんだ　そうじゃ。']];
        const pages=[
          ['　　このくにの　ふるいしょには','　　ムーという　ていこくのことが','　　しるされて　おる。'],
          ['　　ムーは　せかいに　いくさを','　　もたらし　やみの　じだいを','　　つくったというのじゃ。'],
          ['　　その　ムーのちが','　　のちの　アリアハンじゃと','　　しょには　あるのだが……。']
        ];
        if(q.finisWish)pages.push(['　　どこのくにも　いくさのない','　　ひびを　いのるばかりじゃ。']);
        else if(q.thirdWorldUnlocked)pages.push(['　　れきしは　わすれぬこと。','　　されど　うらみだけを','　　つないでは　ならぬぞ。']);
        return [...source,...pages];
      }
      return null;
    }
    function aliahanTimeSpeech(id){
      const q=s.quest;
      if(s.checkpoint)return null;
      if(s.room==='r67'&&q.overworldNight&&id==='r67actor1'){
        const original=globalThis.DQ3NativeNpcDialogue?.lines(774)||[];
        if(q.finisWish)return [
          ['＊「ごせんぞさまも　きっと','　　あんしんする　ことでしょう。'],
          ['　　どうか　あしたが','　　よいひで　ありますように。']
        ];
        if(q.thirdWorldUnlocked||q.nizelphaEpilogue)return [
          ['＊「とびらを　あけることより','　　とざすことが　むずかしい。'],
          ['　　それを　しらせるために','　　このしょを　のこしたのだと','　　おもうのです。']
        ];
        if(q.abyssZomaBest||q.shinryuWins>0)return [
          ['＊「しょには　とびらに　きえた','　　けんきゅうしゃのことも……。'],
          ['　　どこへ　いったのかは','　　しるされて　いません。']
        ];
        if(s.rotoTitle)return [
          ['＊「ふたつの　せかいに','　　おなじ　ひとが　いたと','　　かかれています。'],
          ['　　ごせんぞさまは','　　なにを　みたのでしょう。']
        ];
        if(q.f60cb&128)return [
          ...original,
          ['　　ときは　もとに　もどらないと','　　おもっていましたが……。','　　このしょには　ちがうことが。']
        ];
        if(q.shipGranted||(q.f60b8&128))return [
          ...original,
          ['　　ばしょだけでなく　ときまでも','　　つなぐ　とびらが　あったと','　　いうのです。']
        ];
        // Her early night studies do not identify the ancestral researcher.
        // The ship is the first milestone for the inherited time-door hint.
        return original;
      }
      if(s.room!=='town'||aliahanNight())return null;
      const original=globalThis.DQ3_NPC_DATA?.messages||{};
      if(id==='town-13'){
        if(q.finisWish)return [
          ['＊「あさが　きて　よるが　くる。','　　そして　あたらしい　ひが','　　はじまる……。'],
          ['　　あたりまえのことが','　　こんなに　うれしいとはね。']
        ];
        if(q.nizelphaEpilogue)return [
          ['＊「ときを　むすぶことよりも','　　ときを　とざすことが','　　むずかしいと……。'],
          ['　　ごせんぞさまは　それを','　　ずっと　くやんでいたとか。']
        ];
        if(q.thirdWorldUnlocked)return [
          ['＊「ごせんぞさまは　ときを','　　しらべていた　そうです。'],
          ['　　ときを　つなぐことよりも','　　ときが　ながれることを','　　だいじにせよと……。']
        ];
        if(q.abyssZomaBest)return [
          ['＊「むかし　ごせんぞさまが','　　かきのこした　しょに','　　こう　あるのです。'],
          ['　　ひとつの　いのちが','　　べつべつの　ときを','　　いきることも　ある……。']
        ];
        if(q.shinryuWins>0)return [
          ['＊「ときの　ながれに　さからうと','　　おおきな　ちからが','　　ひつようなのだそうです。'],
          ['　　ごせんぞさまの　しょに','　　そう　かいてあったのです。']
        ];
        if(s.rotoTitle)return [
          ['＊「あなたが　たびだってから','　　ずいぶん　ときが','　　すぎましたね。'],
          ['　　ごせんぞさまは　ときを','　　ただ　すぎゆくものとは','　　かんがえていなかったとか。']
        ];
        if(q.f60cb&128)return [
          ...aliahanBaramosText[1646],
          ['　　ごせんぞさまの　しょには','　　ときの　ながれを　こえる','　　すべが　あったと……。']
        ];
        if(q.shipGranted||(q.f60b8&128))return [
          ['＊「ごせんぞさまは　ときには','　　ながれが　あるのだと','　　おしえていたそうです。']
        ];
        if(q.f60b6&2)return [
          ...original[1021],
          ['　　ふしぎですね。','　　きのうには　どうしても','　　もどれないのですもの。']
        ];
        return [
          ...original[1021],
          ['　　よるは　かならず　あけるもの。','　　ちちから　そう','　　おしわりました。']
        ];
      }
      // The old witness to Aliahan's ancient wars knows only a tradition;
      // he must not identify the vanished researcher or explain Zoma.
      if(id==='town-8'&&!s.rotoTitle&&!(q.f60cb&128)&&(q.shipGranted||(q.f60b8&128)))return [
        ...original[1020],
        ['　　とびらを　ふうじたのも','　　また　とびらを　つくった','　　ものたち　だというぞ。']
      ];
      return null;
    }
    // Ship-era dialogue is a separate ordinary-world chapter, not a change
    // to the native opening, the Baramos celebration, or postgame events.
    function aliahanShipStage(){
      const q=s.quest;
      return !comparisonOnly&&!s.checkpoint&&s.flags.departed&&!s.rotoTitle&&!(q.f60cb&128)&&!!(q.shipGranted||(q.f60b8&128));
    }
    function aliahanShipSpeech(id){
      if(!aliahanShipStage())return null;
      const room=s.room,night=s.quest.overworldNight===true;
      const town=night?{
        'town-night-east':[['＊「ふねの　たびは　どうだい？','　　オレも　ひとつ　うみに','　　でてみたいもんだ。ひっく。']],
        'town-night-southeast':[['＊「このごろは　たびびとも','　　ふえてきたが　みせは','　　もう　しまったよ。']],
      }:{
        'town-5':[['＊「ふねを　てにいれたと','　　ききましたよ。'],['　　うみのむこうは　どんな','　　ところなのでしょうね。']],
        'town-6':[['＊「うみには　うみの','　　まものが　いるそうだ。','　　かいふくやくも　わすれるなよ。']],
        'town-9':[['＊「みさきに　たって','　　うみを　ながめると','　　とおくへ　いきたくなりますわ。'],['　　ふねのある　あなたが','　　うらやましいですわ。']],
        'town-11':[['＊「オルテガの　うわさは','　　うみのむこうでも　きける','　　かも　しれませぬぞ。']],
        'town-12':[['＊「しまは　まだまだ','　　せかいじゅうに　ある。','　　ふねなら　たずねられるのう。']],
        'town-14':[['＊「まちのそとに　でるのも','　　おそろしい　ごじせいです。'],['　　うみのむこうにも','　　くるしむひとが　いるのね。','　　どうか　たすけてあげて。']],
        'town-15':[['＊「われわれも　ちいさな','　　せかいに　すんでいたのだな。'],['　　ふねの　たびのはなし','　　いつか　きかせてくれよ。']]
      };
      const castle=night?{
        'castle-night-west-guard':[['＊「ゆうしゃどのとて','　　よるは　おうに　あえぬ。','　　あさまで　おまちくだされ。']],
        'castle-night-east-guard':[['＊「うみでは　ねむらずに','　　みはりを　することも','　　あるのでしょうな。'],['　　こんやは　やどで','　　ゆっくり　やすまれよ。']]
      }:{
        'castle-0':[['＊「うみのむこうには','　　どんな　おしろが　あるの？'],['　　わたしも　いつか','　　ふねに　のってみたいわ。']],
        'castle-1':[['＊「ふういんを　こえた','　　そなたに　もう　このじいの','　　おしえは　いらぬようじゃな。']],
        'castle-2':[['＊「オルテガどのの　せなかに','　　にてきましたな。'],['　　むりだけは　なさらぬよう。','　　ごぶじを　おいのりしますぞ。']],
        'castle-3':[['＊「ゆうしゃさまの　おはなしで','　　おひめさまが　また','　　そとへ　いきたいと……。'],['　　おとうさまには　ないしょで','　　ございますよ。']],
        'castle-4':[['＊「とおくの　くにの　うたも','　　いつか　このしろまで','　　とどくと　よいですわね。']],
        'castle-5':[['＊「おうさまに　うみのむこうの','　　ようすを　おしらせ','　　くだされ。']],
        'castle-6':[['＊「ながい　たびの　のちにも','　　このしろへ　おもどりとは。','　　さあ　おうさまのもとへ。']],
        'castle-7':[['＊「カギには　いろいろな','　　しゅるいが　ある。','　　とざされた　ばしょも　おおい。'],['　　たびの　とちゅうで','　　みつけられると　よいのう。']],
        'castle-8':[['＊「ふねが　あれば','　　うみの　おくに　かくれた','　　どうくつにも　いけますな。']],
        'castle-9':[['＊「うみの　むこうでは','　　わたしたちの　しらない','　　どうぐも　あるのでしょうね。']],
        'castle-10':[['＊「バコタは　あいかわらず','　　ろうのなかじゃ。'],['　　そとのせかいの　はなしを','　　きかせると　くやしがるぞ。']],
        'castle-11':[['＊「おかえりなさいませ。','　　ゆうしゃどのの　かおは','　　わすれませぬぞ。']],
        'castle-12':[['＊「いなかの　ひとびとも','　　ゆうしゃどのの　うわさで','　　もちきりですぞ。']],
        'castle-13':[['＊「レーべのむらの　ひとも','　　あなたの　たびのぶじを','　　いのっているそうです。']]
      };
      const king={
        'king-1':[['＊「とおい　くにの　ぶきでも','　　つかいこなせねば　なりませぬ。','　　そうびは　よく　おたしかめを。']],
        'king-2':[['＊「なかまの　ちからを','　　あわせられる　ゆうしゃどの。','　　きっと　まけませぬな。']],
        'king-3':[['＊「うみのうえに　いても','　　おなじ　つきが　みえるので','　　しょうか……。']],
        'king-4':[['＊「ゆうしゃさま。','　　ながい　たびでも　どうか','　　ごぶじで　いてくださいませ。']],
        'king-5':[['＊「たびの　おもいでは','　　ぼうけんのしょへ。','　　かならず　おのこしくだされ。']],
        'king-6':[['＊「うみをこえ　おおくを','　　まなんだ　ゆうしゃよ。'],['　　どんなときも　なかまを','　　しんじるのじゃぞ。']],
        'king':[['＊「おお　よくぞ　もどった！','　　うみのむこうにまで','　　そなたらの　たびは　およぶか。'],['　　どうか　きをつけて','　　すすむのじゃぞ。']]
      };
      const registration={
        'registrationGuest':[['＊「あそびにんを　つれて','　　うみを　わたるなんて','　　ほんきで　いうのかい？'],['　　だが　たびを　つづければ','　　かわるやつも　いるかもな。']],
        'registrationTavernGuest':[['＊「うみのむこうに　けんじゃに','　　なれる　ひみつが　あると','　　きいたよ。'],['　　しゅぎょうは　まだまだ','　　これからだね。']]
      };
      const home={
        'elderHome':[['＊「おまえの　ちちも','　　とおくへ　たびだって','　　いったものじゃ。'],['　　いいか　いのちを　だいじに。','　　それが　なによりじゃ。']]
      };
      const underground={
        'r67actor0':[['＊「ふねが……　でたのか。','　　そうか……　よかったな。'],['　　オレも　うみを……','　　ひとめ　みたかった……。']],
        'r69actor0':[['＊「うみのむこうへ　いけるだと？','　　くそー！　オレの　カギも','　　もっていきたかったぜ！']],
        'r69actor1':[['＊「ゆうしゃどのの　たびも','　　ここでの　みはりも','　　やすむひまが　ありませんな。']],
        'r69actor2':[['＊「うみのむこうへ　いけるのか？','　　へっ！　カギが　ありゃ','　　オレだって　いけるのによ。']]
      };
      if(room==='town')return town[id]||null;
      if(room==='castle')return castle[id]||null;
      if(room==='king'&&!night)return king[id]||null;
      if(room==='registration')return registration[id]||null;
      if(room==='upstairs')return home[id]||null;
      if(room==='r67'||room==='r69')return underground[id]||null;
      return null;
    }
    function thirdJourneySpeech(id){
      const q=s.quest;
      if(!s.rotoTitle||s.checkpoint||!abyss?.unlocked(q))return null;
      const split=ancient?.ready(q),arrived=q.thirdWorldUnlocked,peace=q.finisWish,niz=q.nizelphaEpilogue;
      const upper=!aliahanNight()&&split;
      if(upper&&id==='king-6')return peace?[
        ['＊「そなたが　もどられて','　　おうさまも　およろこびじゃ。']
      ]:[
        ['＊「ゆうしゃどのの　ことは','　　おうさまが　ひきうけられた。'],
        ['　　どうか　こころおきなく','　　そなたの　みちを　ゆかれよ。」']
      ];
      if(upper&&id==='town-8')return [
        ['＊「せんそうの　きおくが','　　うすれた　いまこそ','　　われらは　へいわを　たいせつに。'],
        ['　　たとえ　ときが　すぎても','　　おなじあやまちを　おかさぬようにな。']
      ];
      if(upper&&id==='town-14')return [
        ['＊「まちに　えがおが　もどって','　　ほんとうに　よかったですわ。']
      ];
      if(s.room==='r105'&&id==='r105actor4')return peace?[
        ['＊「ルビスさまに　いのると','　　こころが　やすらぎますわ。']
      ]:split?[
        ['＊「ルビスさまが　ふたたび','　　このちを　てらしてくださると','　　しんじていますわ。']
      ]:[
        ['＊「ルビスさまの　おちからで','　　やみを　はらえたはずなのに。','　　まものが　また　あばれています。']
      ];
      if(s.room==='r105'&&id==='r105actor8')return peace?[
        ['＊「うみは　すっかり','　　しずかに　なりましたな。']
      ]:split?[
        ['＊「きたの　がけの　ほうから','　　ときおり　ふしぎな　ひかりが','　　みえるのですよ。']
      ]:[
        ['＊「だいまおうの　しろから','　　また　なにやら　おそろしい','　　けはいが　するのです。']
      ];
      if(s.room==='r18'&&id==='r18actor7')return peace?[
        ['＊「きょうも　あさひが　まぶしい。','　　ありがたい　ことじゃ。']
      ]:split?[
        ['＊「あさひを　あびるたび','　　いのちの　ありがたみが　わかる。','　　このちを　まもりたいものじゃ。']
      ]:[
        ['＊「あさが　きても　まものは','　　つよくなる　ばかりじゃ。','　　なぜなのじゃろう。']
      ];
      if(!arrived)return null;
      if(id==='ancient-village-child')return niz?[
        ['＊「たねから　めが　でたよ！','　　こんなに　げんきだよ。」']
      ]:[
        ['＊「きょうは　たねを　まいたよ。','　　でも　そらが　くらいと','　　たねが　さむくないかな。」']
      ];
      if(id==='ancient-west-villager'&&niz)return [
        ['＊「まものの　なかにも　こころを','　　かよわせる　ものが　いるのね。','　　ふしぎだわ。」']
      ];
      if(id==='ancient-royal-minister'&&niz)return [
        ['＊「みっつの　ひかりは','　　このちを　まもっておる。'],
        [peace?'　　ときも　おだやかに　なった。':'　　にくしみは　ときのかなたへ。','　　どうか　きをつけてゆかれよ。」']
      ];
      return null;
    }
    // Native FC Rev0A message records 362 and 363: the fake king arrests
    // visitors one square in front of the throne, even when invisible.
    // Also handle existing saved positions that predate the step trigger.
    // Rev0A post-rescue front gate dialogue 1599 runs the native
    // paired actor step outward once per room visit (slots 0 and 1).
    function openSamanaoGate(){
      if(s.room!=='r97'||!(s.quest.f60cd&32))return;
      const guards=(residents?.view(residentVisible)||[]).filter(n=>n.nativeRole==='samanaoGateGuard').sort((a,b)=>a.slot-b.slot);
      if(guards.length!==2||guards[0].cellX!==15||guards[1].cellX!==13)return;
      const done=()=>{
        residents?.relocate(guards[0].id,16,27,'down');
        residents?.relocate(guards[1].id,12,27,'down');
        samanaoEscort=null;emit();
      };
      if(opt.fastTransitions||reducedMotion){done();return;}
      samanaoEscort={room:'r97',actors:guards.map(n=>({id:n.id,slot:n.slot,x:n.cellX,y:n.cellY,sprite:n.sprite,dir:n.dir,dx:0,dy:0}))};
      sequence={tag:'samanao-gate',escort:true,index:0,hero:[null,null],guards:[['right','@down'],['left','@down']],length:2,after:done};
      s.mode='sequence';clearInputs();emit();
    }
    function samanaoArrest(talking){
      const rule=globalThis.DQ3SamanaoQuest;
      if(!rule?.arrest(s.quest,s,talking))return false;
      clearFieldInvisibility(true);
      staffForm=null;
      const repeated=!!(s.quest.f60b9&1);
      s.quest.f60b9|=1;
      const {room,pos,dir,door}=rule.prison;
      const closeCell=()=>{
        // Close only the arrested party's own cell, preserving all other
        // previously unlocked doors, equipment, party, money and items.
        s.quest.fieldDoors=(s.quest.fieldDoors||[]).filter(e=>!(e[0]===room&&e[2]===door[0]&&e[3]===door[1]));
      };
      const guard=(slot,x,y,dir,sprite)=>({id:'samanao-escort-'+slot,slot,x,y,dir,sprite,dx:0,dy:0});
      const initEscort=(room,actors)=>{samanaoEscort={room,actors};};
      const escort=(hero,guards,after)=>{
        if(opt.fastTransitions){after?.();return;}
        sequence={tag:'samanao-escort',escort:true,index:0,hero,guards,length:Math.max(hero.length,...guards.map(r=>r.length)),after};
        s.mode='sequence';clearInputs();emit();
      };
      const wait=n=>Array(n).fill(null);
      const finishEscort=()=>{
        closeCell();
        const done=()=>{samanaoEscort=null;fieldPartyVisual?.reset?.(s,displayParty());say('samanao-prison',null,[rule.prisonSpeech[1]]);};
        if(opt.fastTransitions)done();else escort(wait(7),[dirs(['up',7])],done);
      };
      const enterCell=()=>say('samanao-enter-cell',()=>{
        closeCell();
        const original=s.quest.fieldDoors||[];
        s.quest.fieldDoors=[...original,['r96',96,...door,8]];
        if(opt.fastTransitions){setScene(room,pos,dir);finishEscort();}
        else escort([...dirs(['right',6]),...wait(7)],[['@up',...wait(7)]],finishEscort);
      },[rule.prisonSpeech[0]]);
      const basementEscort=()=>say('samanao-escort-basement',()=>{
        if(opt.fastTransitions){setScene(room,[2,9],'down');enterCell();}
        else escort([...dirs(['left',1],['down',8]),null],[[...dirs(['down',9]),null]],enterCell);
      },[rule.escortSpeech[1]]);
      const descend=()=>{
        sound('stairs');
        beginScreenCut('map',()=>{
          if(!opt.fastTransitions)initEscort(room,[guard(2,2,3,'up','r96actor6')]);
          setScene(room,[3,1],'left');
        },()=>opt.fastTransitions?basementEscort():escort(wait(4),[[...dirs(['up',2]),'@right',null]],basementEscort));
      };
      const castleEscort=()=>say('samanao-escort',()=>{
        if(opt.fastTransitions){descend();return;}
        const down=21-s.y;
        const hero=[...dirs(['down',down]),...wait(2),...dirs(['left',s.x-3]),...wait(2),...dirs(['up',19])];
        const left=['@down',...dirs(['down',7]),'@left',...wait(3),...dirs(['left',9]),'@up',...wait(3),...dirs(['up',18])];
        const right=['@down',...dirs(['down',9],['left',13],['up',20])];
        escort(hero,[left,right],descend);
      },[rule.escortSpeech[0]]);
      say('samanao-arrest',()=>{
        if(opt.fastTransitions){castleEscort();return;}
        initEscort('r97',[guard(11,13,12,'right','r97actor4'),guard(12,15,12,'left','r97actor4')]);
        escort(wait(1),[['down'],['down']],castleEscort);
      },repeated?rule.arrestRepeat:rule.arrestSpeech);
      return true;
    }
    function talk(){
      const towards=D[s.dir];
      if(samanaoArrest(true))return;
      // Invisible actors cannot start ordinary resident conversations or
      // counter services. Automatic step-triggered story scenes use their
      // own handlers and are unaffected. The finite step timer prevents
      // any required service from becoming permanently inaccessible.
      // The FC manual confirms unseen party members; this reaction wording
      // is a new local line, not a claimed recovered original record.
      if(towards&&fieldInvisible()){
        const [dx,dy]=towards,x=s.x+dx,y=s.y+dy;
        const raw=room().tileIDs?.[y]?.slice(x*2,(x+1)*2),counter=raw&&((parseInt(raw,16)&31)===14);
        const prisonBars=s.room==='r69'&&dx===0&&y===5&&(x===3||x===8)&&nativeTile(x,y)===0x40;
      const samanaoBars=['r95','r96'].includes(s.room)&&((nativeData()?.properties?.[nativeTile(x,y)&31]||0)&15)===13;
        const speakers=npcs().filter(n=>n.talkable!==false);
        const n=speakers.find(n=>(n.cellX??n.x)===x&&(n.cellY??n.y)===y)
          ||speakers.find(n=>n.walk?.x===x&&n.walk?.y===y&&Math.abs(n.x-x)+Math.abs(n.y-y)<=0.55)
          ||(counter||prisonBars||samanaoBars?speakers.find(n=>(n.cellX??n.x)===x+dx&&(n.cellY??n.y)===y+dy&&(!prisonBars||n.slot===0||n.slot===2)):null);
        const bed=knownInns[s.room],innAt=bed&&s.x===bed[0]&&(s.y===bed[1]||s.room==='r9'&&s.y===17)&&s.dir===bed[2];
        if(n||innAt||globalThis.DQ3FieldShop?.lookup(s.room,s.x,s.y,x,y)){
          say('invisible-talk',null,[['＊「だれかの　こえが　するが','　　すがたが　みえぬ……。']]);return;
        }
      }
      if(towards&&s.room==='r15'){
        const [dx,dy]=towards,waiting=earthTrialWaiters().find(n=>n.talkable&&n.x===s.x+dx&&n.y===s.y+dy);
        if(waiting){
          // FC behavior (gender-specific encouragement) is attested. Exact
          // lines are not in the archived native records; these are new lines.
          say('earth-trial-waiting-talk',null,waiting.sex==='female'?
            [['＊「ここで　まっているわ。','　　きをつけて　いってね。」']]:
            [['＊「ここで　まってるぜ。','　　がんばってこいよ！」']]);return;
        }
      }
      if(towards&&zenithGuardianTalk(s.x+towards[0],s.y+towards[1]))return;
      if(s.room==='r9'&&towards&&s.x+towards[0]===11&&s.y+towards[1]===2)residents?.face(regionalNight()?'r9actor0night':'r9actor0',s.dir);
      const royalSleeping=regionalNight()&&(s.room==='r113'||s.room==='r74'&&!s.quest.crownKing);
      if(openBookshop()||elfDreamQueen()||!royalSleeping&&doQuest('talk'))return;
      const script=campaign?.rooms[s.room]?campaign.data.messages:(globalThis.DQ3_NPC_DATA?.messages||{});
      const dialogue=id=>{
        const raw=globalThis.DQ3Reeve?.dialog(id)||(aliahanNight()?aliahanNightText[id]:null)||aliahanBaramosText[id]||script[id];
        if(raw){say('npc:'+id,null,s.room==='r118'&&id===1495?raw.map(page=>page.map(line=>line.replaceAll('{ED}',s.quest.merchant?.name||s.quest.merchantRecord?.name||'しょうにん'))):raw);return true;}
        return false;
      };
      const [dx,dy]=D[s.dir],x=s.x+dx,y=s.y+dy;
      const hiddenGuest=!comparisonOnly&&!s.checkpoint&&s.rotoTitle&&globalThis.DQ3Allstars?.secretMeet(s.room,s.quest,s.allstarSecretUnlocked);
      if(hiddenGuest&&x===hiddenGuest.at[0]&&y===hiddenGuest.at[1]){
        if(!globalThis.DQ3Allstars.secretWitness(hiddenGuest,fieldParty())){
          say('secret-guest-hint',null,[['＊「わたしの　こころには','　　まだ　とどかぬ　おもいがある。'],['　　'+hiddenGuest.witnessName+'に　もういちど','　　あいたいものだ……。']]);return;
        }
        say('secret-guest-recruit',yes=>{if(yes)recruitSecretGuest(hiddenGuest.series);},[...hiddenGuest.pages,
          {lines:['　　いっしょに　たびを','　　しても　よいだろうか？'],choice:true}]);return;
      }
      if(s.room==='r107'&&x===7&&y===22&&!comparisonOnly&&!s.checkpoint){
        const name=globalThis.DQ3WorldMap.names.lower;
        if(s.quest.mapLowerClaimed||ownsFieldItem(name)){say('fairy-map-priest-repeat',null,[['＊「やみの　なかでも','　　ちずが　みちを　しめします。」']]);return;}
        say('fairy-map-priest',yes=>{if(!yes)return;const receipt=grantEventAward(name);if(!receipt){say('map-full',null,[['もちものが　いっぱいだ。']]);return;}s.quest.mapLowerClaimed=true;say('fairy-map-got',null,[receipt]);},[['＊「このせかいは　くらやみ。','　　とおくへ　ゆくのは','　　たいへん　でしょう。'],['　　ようせいから　あずかった','　　ちずを　おわけしましょうか？'],{lines:['ちずを　もらいますか？'],choice:true}]);return;
      }
      if(s.room===ancient?.gate.room&&x===7&&y===5&&s.quest.abyssSplitHero&&s.quest.abyssZomaBest>0&&!(s.allstarSecretUnlocked&2048)&&!s.checkpoint&&!comparisonOnly){
        say('ancient-researcher-recruit',yes=>{
          if(!yes)return;
          if(!unlockSecretGuest(12))return;
          const snap=guild.snapshot();
          const i=snap.roster.findIndex(a=>a.id==='allstar-secret-12');
          if(i>=0)snap.roster[i]=globalThis.DQ3Allstars.researcherRecord();
          if(snap.party.length<4)snap.party.push('allstar-secret-12');
          setGuild(snap);fieldPartyVisual?.reorder?.(s,displayParty());
          say('ancient-researcher-joined',null,snap.party.includes('allstar-secret-12')?
            [['けんきゅうしゃが','なかまに　くわわった！']]:
            [['けんきゅうしゃは','ルイーダの　さかばで','まっていると　いった。']]);
        },[
          ['＊「ここは……？','　　ヤマトの　ひとびとは','　　ぶじ　なのだろうか……。'],
          ['　　わたしは　あのひから','　　さきの　ことを　なにも','　　おぼえていない。'],
          ['　　だが　こんどこそ','　　ひとびとを　すくいたい。'],
          {lines:['　　わたしも　そなたたちと','　　たびを　して　よいだろうか？'],choice:true}
        ]);return;
      }
      if(s.room==='castle'&&s.allstarCycle>1&&x===23&&y===18){
        say('cycle-sage',()=>openCycleHints(),[['＊「わしは　ときのけんじゃ。','　　おまえの　ゆくさきには','　　まえとは　ちがう　やみがある。'],['　　なかまの　えにしこそ','　　やみを　うちやぶる　かぎじゃ。','　　どの　まもののことを　きくか？']]);return;
      }
      if(s.room==='r25'&&!s.checkpoint&&!comparisonOnly){
        const person=npcs().find(n=>n.x===x&&n.y===y);
        if(person?.id==='r25actor8'&&s.rotoTitle&&rift?.muTimeReady(s.quest)){
          const q=s.quest;
          if(!q.muTimeBraceletReceived){
            say('sue-time-bracelet',()=>{
              const receipt=grantEventAward(rift.bracelet);
              if(!receipt){say('sue-bracelet-full',null,[['＊「もちものが　いっぱいじゃ。','　　また　くるがよい。」']]);return;}
              q.muTimeBraceletReceived=true;
              say('sue-time-bracelet-got',null,[receipt,['＊「だれか　ひとりでも　それを','　　そうびしていれば　ときを','　　こえることが　できるじゃろう。'],['　　じゅもんの　ない　せかいでも','　　このうでわが　あれば','　　ルーラだけは　つかえるぞ。']]);
            },[
              ['＊「わしらの　ごせんぞは','　　ときを　とざす　すべを　まもり','　　このちに　やってきた。'],
              ['　　ヤマトの　あかい　とびらを','　　とざしたものが　われらの','　　ごせんぞだと　つたわっておる。'],
              ['　　この　うでわには　ときを','　　たどる　ちからが　やどる。'],
              ['　　そなたに　たくそう。」']
            ]);return;
          }
          if(rift.ready(q)&&!q.muSueGateOpened){
            if(!rift.muBraceletEquipped(fieldParty())){say('sue-time-gate-wear',null,[['＊「うでわを　そうびして','　　もういちど　はなしかけてくれ。」']]);return;}
            say('sue-time-gate-open',()=>{q.muSueGateOpened=true;},[
              ['＊「おお　うでわが　ひかった。','　　かくしておいた　ひみつの','　　とびらを　ひらいてやろう。'],
              ['　　いえの　みぎに　ひかりが','　　あらわれるじゃろう。」']
            ]);return;
          }
          say('sue-time-descendant',null,[['＊「とびらを　とざす　すべを','　　わすれては　ならぬぞ。'],q.muSueGateOpened?['　　うでわを　はずしても','　　ひかりの　とびらは　かえりみち。']:['　　その　うでわを　たよりに','　　まおうの　つめあとを　ゆけ。']]);return;
        }
        if(person?.id==='r25actor8night'&&s.rotoTitle&&rift?.muTimeReady(s.quest)){
          const original=script[890]||globalThis.DQ3NativeNpcDialogue?.lines(890)||[];
          say('sue-night-hint',null,[...original,['＊「あさに　なったら','　　ひがしの　いえの　ひとに','　　あいなさい。」']]);return;
        }
      }
      const wellResident=!comparisonOnly&&!s.checkpoint?globalThis.DQ3SueWell?.talk(s.room,x,y):null;
      if(wellResident){residents?.face(wellResident.id,s.dir);say(wellResident.id,null,wellResident.pages);return;}
      const memories=globalThis.DQ3TimeVaults;
      const past=memories?.pastTalk(s.room,x,y);
      if(past){residents?.face(past.id,s.dir);say(past.id,null,past.pages);return;}
      const guardian=memories?.guardianTalk(s.room,x,y,s.quest);
      if(guardian){
        if(!guardian.ready)say('memory-guardian-hint',null,[['やみが　みちを　ふさいでいる。','ひとびとの　こえを　きこう。'],guardian.hint]);
        else say('memory-guardian-challenge',yes=>{if(yes)beginScreenCut('battle',()=>startStoryBattle(guardian.id));},[[guardian.name+'が','みちを　とざしている！'],guardian.hint,{lines:['たたかいますか？'],choice:true}]);return;
      }
      const remembered=memories?.memoryTalk(s.room,x,y,s.quest);
      if(remembered){say(remembered.id,()=>{
        if(remembered.hintSand)memories.markSandHint(s.quest);
        if(!remembered.advance||!memories.advanceMemory(s.quest,remembered.memory,remembered.step))return;
        if(remembered.memory==='atlantis'&&remembered.step===1)resetResidents();
        if(remembered.memory==='atlantis'&&remembered.step===2){
          beginScreenCut('atlantisFall',resetResidents,()=>say('atlantis-memory-fell',null,[
            ['てんくうのしまは　やみに','おおわれていった。'],
            ['だれが　なにをしたのか','そのすがたは　もう　みえない。'],
            ['だが　いきのびた　ものたちの','おもいは　ちじょうへと','うけつがれていった。']
          ]));
        }
      },remembered.pages);return;}
      if(s.room==='muArenaAtlantis'&&!comparisonOnly&&!s.checkpoint&&!debugSession){
        if(s.x===3&&s.y===12&&s.dir==='left'&&openArena('ticket'))return;
        if(s.x===12&&s.y===12&&s.dir==='right'&&openArena('prediction'))return;
        const researcher=npcs().find(n=>n.x===x&&n.y===y);
        if(researcher){
          const board=globalThis.DQ3ArenaBoard,champ=!!(s.quest.arenaSpecialTitles&16);
          const lines=researcher.slot===0||researcher.slot===1?[
            ['＊「ここは　まものを　たたかわせ','　　ちからを　しらべる　しせつだ。'],
            ['　　のうりょくや　せいしつ　そして','　　あいてとの　あいしょうを','　　けんきゅうしている。'],
            ['　　みものとして　かつものを','　　よそうする　ひとも　いてね。'],
            ['　　いつか　このしくみが','　　よそのくににも　ひろまるかも','　　しれないね。']
          ]:researcher.slot===2?[['＊「たたかいが　おわったら','　　まものを　やすませるのだ。'],
            ['　　けんきゅうひが　かさむからね。','　　おかねを　あつめなくては','　　ならないのさ。']]:
          [['＊「まものの　うごきを','　　しっかり　きろくしておこう。']];
          if(champ)lines.unshift(['＊「きみは　'+board.titleNames[s.room]+'！'],['　　また　けんきゅうに','　　きょうりょくしておくれ。']);
          residents?.face(researcher.id,s.dir);say('atlantis-arena-research',null,lines);return;
        }
      }
      if(rift?.isRoom(s.room)&&riftTalk(x,y))return;
      if(ancient?.isRoom(s.room)&&ancientTalk(x,y))return;
      if(pachisiCounter(x,y)||tryKazaveSeedMerchant(x,y)||tryFieldRescue(x,y))return;
      if(openRomariaSlot())return;
      if(tryEndorCounter(x,y)||tryEndorPoker(x,y))return;
      const casinoTalk=endor?.rooms[s.room]?endor.talkAt(s.room,s.x,s.y,s.dir,x,y,npcs()):null;
      if(casinoTalk){
        if(casinoTalk.actor)residents?.face(casinoTalk.actor,s.dir);
        if(casinoTalk.responses){
          say('endor-resident:'+casinoTalk.id,yes=>say(yes?'endor-resident:1287':'endor-resident:1288',null,yes?casinoTalk.responses.yes:casinoTalk.responses.no),
           casinoTalk.pages.map((lines,i)=>({lines,choice:i===casinoTalk.pages.length-1})));
        }else say('endor-resident:'+casinoTalk.id,null,casinoTalk.pages);
        return;
      }
      if(elderReserves(x,y)){
       const d={up:'down',down:'up',left:'right',right:'left'}[s.dir];
       if(elderX%16===0)elderDir=d;
       if(s.quest.ortegaRevived){
         const status=ortegaFamilyStatus();
         const pages=status==='home'?[['＊「よもや　もういちど','　　むすこに　あえるとは……。'],['　　おまえも　オルテガも','　　じまんの　かぞくじゃ。']]:
           status==='party'?[['＊「オルテガを　たのんだぞ。','　　むりだけは　させるでないぞ。']]:
           [['＊「オルテガは　また','　　たびじたくを　しておる。','　　むかしと　かわらぬのう。']];
         say('ortega-family-elder:'+status,null,pages);return;
       }
       const sailing=aliahanShipSpeech('elderHome');if(sailing){say('aliahan-ship:elderHome',null,sailing);return;}
       if(!dialogue((s.quest.f60cb&128)?1649:1023))say('elder',null,[['おまえの　ちちオルテガは','りっぱな　ゆうしゃじゃった。']]);
       return;
      }
      if(s.room==='r86'&&s.dir==='up'){
        if(!s.quest.overworldNight&&s.x===10&&s.y===5){isisQueen();return;}
        if(s.quest.overworldNight&&s.x===17&&s.y===8){say('isisQueenSleep',null,[['＊「むにゃむにゃ……。']]);return;}
      }
      if(s.room==='r79'&&!regionalNight()&&s.x===15&&s.y===8&&s.dir==='up'){
        s.revivalOrigin='edinbear';say('npc:1723',()=>kingLater('edinbear',null,true),script[1723]);return;
      }
      if(s.room==='r107'&&s.rotoTitle&&ancient?.ready(s.quest)&&x===10&&y===4){
        s.revivalOrigin='ladatorm';residents?.face(regionalNight()?'r107actor6night':'r107actor6',s.dir);
        if(!s.quest.ancientKingNews){
          say('ancient-king-news',()=>{
            s.quest.ancientKingNews=true;
            kingLater('ladatorm');
          },[
            ['ラルスおう「ゆうしゃロトよ。','　　ゆうべ　わしの　ゆめに','　　ルビスさまが　あらわれた。'],
            ['　　まおうのつめあとより','　　はるか　いにしえの　こえが','　　きこえるというのじゃ。'],
            ['　　つめの　きずには　やみが','　　ひきよせられておるそうな。'],
            ['　　このくにの　ゆくすえを','　　ルビスさまも','　　ふかく　あんじておられる。'],
            ['　　ルビスのとうへ　ゆき','　　ルビスさまに　おはなしを','　　きいてくれぬか。」']
          ]);return;
        }
        const text=s.quest.finisWish?['＊「ロトよ。われらの　ちを','　　これからも　まもってゆこう。」']:s.quest.nizelphaEpilogue?['＊「まだ　ときのさけめは','　　とじては　おらぬそうじゃ。','　　そなたの　ぶじを　いのるぞ。」']:s.quest.thirdWorldUnlocked?['＊「いにしえのちへの　たびか。','　　どうか　ぶじに　もどってくれ。」']:s.quest.ancientRubissNews?expandedGrowth()?['＊「つめあとへ　むかうのじゃ。','　　そなたの　ぶじを　いのるぞ。」']:['＊「せかいじゅの　みちを　ゆけ。','　　その　ちからが　そなたを','　　みちびくであろう。」']:['＊「ルビスさまが　まっておる。','　　ルビスのとうへ　ゆくのじゃ。」'];
        say('ancient-king-reminder',()=>kingLater('ladatorm'),[text]);return;
      }
      if(s.room==='r107'&&s.rotoTitle&&ancient?.ready(s.quest)&&x===11&&y===5){
        residents?.face(regionalNight()?'r107actor0night':'r107actor0',s.dir);
        say('ancient-minister',null,s.quest.finisWish?[['＊「おうさまの　いのりが','　　みのったのでしょうな。」']]:s.quest.ancientKingNews?[['＊「ルビスさまは　おうさまの','　　いのりを　ききとどけられた。'],['　　ゆめを　とおして　そのことを','　　おつたえに　なったのでしょう。」']]:[
          ['＊「おうさまは　このくにが','　　ひかりを　とりもどしたあとも','　　まいばん　いのっておられます。'],
          ['　　ルビスさまは　きっと','　　おうさまの　ねがいを','　　きいてくださったのでしょう。」']
        ]);return;
      }
      if(s.room==='r239'&&ancient?.released(s.quest)&&x===ancient.rubissSpot[0]&&y===ancient.rubissSpot[1]){
        if(!ancient.ready(s.quest)){say('rubiss-freed-talk',null,[['ルビス「このちに　ひかりが','　　もどったことを　ねがっています。」']]);return;}
        if(!s.quest.ancientKingNews){say('rubiss-await-king',null,[['ルビス「ラダトームの　おうが','　　あなたを　まっています。'],['　　まず　ラルスおうに','　　おあいなさい。」']]);return;}
        const muRescueLore=rift?.yamatoWon(s.quest)&&(rift.muState(s.quest).muPeaceEvidence&rift.muBit(6))?[
          ['　　はるか　むかし　ムーが','　　ほろんだときの　ことです。'],
          ['　　わたしは　こころただしき','　　ひとびとの　いのちを　すくい','　　このちへ　いざないました。'],
          ['　　わたしが　ひらいた　みちとは','　　べつに　とびらを　つくった','　　けんきゅうしゃが　いました。'],
          ['　　ヤマトの　ひとびとを','　　すくおうと　したのです。'],
          ['　　ネクロゴンドの　けんきゅうじょへ','　　ひとびとを　いざないました。'],
          ['　　けれど　そらから　おちた','　　まほうの　ひかりが','　　ヤマトのたみを　おそった。'],
          ['　　うえのせかいに　のこったのが','　　ギアガの　おおあな。'],
          ['　　ヤマトのひとびとは　かれを','　　あかきとびらへと','　　おしこんだと　ききました。'],
          ['　　ごくいちぶの　ものだけが','　　このちに　たどりつきました。'],
          ['　　ヤマトの　じゅつしゃは','　　とびらを　とざしたのです。'],
          ['　　いまも　ひとびとの　きものに','　　ふるい　ヤマトの　おもかげが','　　のこっています。'],
          ['　　やがて　けんきゅうしゃは','　　ひとびとの　まえから','　　すがたを　けしたと　ききました。'],
          ['　　このちの　さけめが　できたのは','　　それより　のちの　ことです。'],
          ['　　そのご　かれが　どうなったか','　　だれも　しりません。'],
          ['　　けれど　それが　あなたの','　　しっている　ものと','　　おなじかは　わかりません。']
        ]:[];
        if(s.quest.finisWish){say('rubiss-finis-peace',null,[
          ['ルビス「おお　ゆうしゃよ。','　　ときは　ふたたび　それぞれの','　　ながれを　とりもどしました。'],
          ...muRescueLore,
          ['　　いつか　やみが　もどっても','　　そなたの　ちかいは','　　ひとびとを　てらすでしょう。」']
        ]);return;}
        if(s.quest.nizelphaEpilogue){say('rubiss-rift-reminder',null,[
          ['ルビス「ときの　みだれを','　　おさめねば　なりません。'],
          ...muRescueLore,
          ['　　にくしみが　のがれた　さけめ','　　ムーの　ていこくへ　つづく','　　さけめへ　おむかいください。」']
        ]);return;}
        if(s.quest.ancientRubissNews){say('rubiss-rift-reminder',null,s.quest.thirdWorldUnlocked?[
          ['ルビス「いにしえの　ちには','　　わたしの　いちぞくも','　　くらしているはずです。'],
          ['　　かのちの　いのちを','　　どうか　おすくいください。」']
        ]:expandedGrowth()?[
          ['ルビス「たいじゅの　ちからが','　　あなたに　やどりましたね。'],
          ['　　ラダトームのきた、','　　まおうのつめあとへ。'],
          ['　　どうくつの　いちばんおくの','　　さけめを　しらべてください。」']
        ]:[
          ['ルビス「まずは　うえの　せかいの','　　せかいじゅを　たずねなさい。'],
          ['　　こずえの　ひかりを　しらべ','　　いのちの　ちからを','　　うけとるのです。」']
        ]);return;}
        say('rubiss-rift-news',()=>{s.quest.ancientRubissNews=true;},[
          ['ルビス「ラルスおうの　いのりを','　　うけ　わたしは　きづいたのです。'],
          ['　　かつて　あの　どうくつに','　　きざまれた　つめあとが','　　ありましたね。'],
          ['　　ゾーマとの　たたかいで','　　その　さけめは　ひろがり','　　ときにまで　きずを　のこした。'],
          ['　　ふるい　ときのとびらに','　　のこされた　じゅつのあとに','　　よく　にているのです。'],
          ['　　その　きずに　やみが　あつまり','　　ときの　むこうへも','　　しみこんでゆくのです。'],
          ['　　その　きずの　むこうから','　　わたしより　はるかに　ふるい','　　いのちのこえが　きこえます。'],
          ['　　ふたつに　わけられた','　　あなたの　いのちだけが','　　その　きずを　こえられるのです。'],
          ...(!expandedGrowth()?[['　　けれど　そのままでは','　　みずからの　いのちさえ','　　やみに　うばわれるでしょう。'],['　　うえのせかいの　せかいじゅへ。','　　こずえの　ひかりを　しらべ','　　いのちのちからを　うけなさい。']]:[]),
          ...(!s.quest.muTimeBraceletReceived?[['　　かつて　ときを　とざす　すべを','　　まもるため　うみを　わたった','　　ものたちが　いました。'],['　　その　ちをひくものが','　　いまも　スーに　いるはずです。']]:[]),
          ['　　ラダトームのきたにある','　　まおうのつめあとへ　ゆき','　　おくの　さけめを　しらべなさい。'],
          ['　　あなたたちの　ゆくさきに','　　ひかりが　ありますように。」']
        ]);return;
      }
      if(s.room==='r107'&&s.x===10&&s.y===5&&s.dir==='up'){
        const id= s.quest.f60c5&128?1739:1738;s.revivalOrigin='ladatorm';
        say('npc:'+id,()=>kingLater('ladatorm'),script[id]||[['このくにの　おうじゃ。']]);return;
      }
      if(s.room==='r2'&&s.y===37&&[13,14].includes(s.x)&&s.dir==='up'&&residents?.view(residentVisible).some(a=>a.slot===1&&a.x===s.x&&a.y===36)&&dialogue(879))return;
      if(s.room==='mysteryShrine'&&x===2&&y===1&&openChurch(true))return;
      if(s.room==='ice01'&&x===19&&y===8||s.room==='ice04'&&x===15&&y===5){iceGateNotice(ice.gates[s.room]);return;}
      if(s.room===ice?.dream.id&&x===ice.dream.actor.x&&y===ice.dream.actor.y&&s.rotoTitle&&!s.checkpoint&&s.quest.elfDreamForged&&s.quest.trialBest){
        if(s.quest.dreamBest&&!s.quest.dreamZomaDone){finishDarkDream();return;}
        say('dark-dream-challenge',yes=>{if(yes)startStoryBattle(ice.dreamFightId);},[
          ['＊「わたしは　ダークドレアム。','　　そこまで　すすんだなら','　　おまえたちの　ちからを　みせよ。」'],
          {lines:[...(s.quest.dreamBest?['さいこうきろく　'+fullWidth(s.quest.dreamBest)+'ターン']:[]),'　　いどんで　くるか？'],choice:true}
        ]);return;
      }
      if(s.room===ice?.trial.id&&x===ice.trial.actor.x&&y===ice.trial.actor.y&&s.quest.elfDreamForged&&s.rotoTitle&&!s.checkpoint){
        say('grandragon-trial-challenge',yes=>{if(yes)startStoryBattle(ice.trialFightId);},[
          {lines:['＊「こんどは　わしも','　　ちからを　おさえぬぞ。」']},
          {lines:[...(s.quest.trialBest?['さいこうきろく　'+fullWidth(s.quest.trialBest)+'ターン']:[]),'　　いどんで　くるか？'],choice:true}
        ]);return;
      }
      if(s.room==='ice06'&&x===ice?.actor.x&&y===ice.actor.y&&s.rotoTitle){
        if(s.quest.iceSwordPending){claimIceSword();return;}
        say('grandragon-challenge',yes=>{if(yes)startStoryBattle(ice.fightId);},[
          {lines:['＊「わたしは　グランドラゴーン。','　　２５ターンいないに　たおせば','　　ルビスのけんを　さずけよう。']},
          {lines:['　　いどんで　くるか？'],choice:true}
        ]);return;
      }
      if(s.room==='towerSummit'&&x===tower?.summit.x&&y===tower.summit.y&&s.rotoTitle){
        if(s.quest.shinryuPending){openShinryuWishes();return;}
        say('shinryu-challenge',yes=>{if(yes)startStoryBattle(tower.fightId);},[
         {lines:['＊「わたしは　しんりゅう。','　　'+fullWidth(tower.limit(s.quest))+'ターンいないに　たおせば','　　ねがいを　ひとつ　かなえよう。']},
         {lines:['　　いどんで　くるか？'],choice:true}
        ]);return;
      }
      if(s.room==='upstairs'&&ortegaFamilyStatus()==='home'&&x===2&&y===4){
        ortegaHome();return;
      }
      if(s.room==='zenithKeep'&&x===hidden?.riddleNpc?.x&&y===hidden?.riddleNpc?.y&&s.rotoTitle&&!s.checkpoint){
        const clue=hidden.nextRiddle(s.quest,s.monsterMedals);
        say('zenith-riddle',()=>{if(clue.key)s.quest.hiddenCaveClaims=[...new Set([...hidden.claims(s.quest),clue.key])];},clue.pages);
        return;
      }
      if(s.room==='zenithKeep'&&x===hidden?.elderNpc?.x&&y===hidden?.elderNpc?.y){
        say('zenith-elder',null,[['＊「ながい　たびだったろう。','　　ここの　つぼに　あるものは','　　もっていくがよい。」']]);return;
      }
      if(abyss?.isRoom(s.room)&&x===abyss.actor.x&&y===abyss.actor.y&&s.rotoTitle&&!s.checkpoint){
        // Refuse a challenge with no usable key for either invulnerable phase.
        // Held and equipped weapons count; a dead holder or the field reserve does not.
        const carried=new Set(fieldParty().filter(a=>a.hp>0).flatMap(a=>a.items||[]));
        if(!carried.has('ひかりのたま')||!['ルビスのけん','ルビスのけん＋','ゆめみのけん','ルビスのしんけん','ゆめみのしんけん'].some(k=>carried.has(k))){
          const lines=!carried.has('ひかりのたま')?
            ['　　ひかりのたま　さえも','　　もたぬものに　ようはない。']:
            ['　　ルビスのけんか　ゆめみのけん。','　　それを　たずさえてくるがよい。'];
          say('abyss-zoma-unready',null,[['しんゾーマ「それでは　わたしに','　　かつことなど　できぬぞ。'],lines]);return;
        }
        say('abyss-zoma-challenge',yes=>{if(yes)startStoryBattle(abyss.fightId);},[
          ['しんゾーマ「やみは　ほろびぬ。','　　いまの　わたしこそが','　　しんの　だいまおうだ。」'],
          ['　　あの　まおうのつめあとに','　　ときの　さけめを　きざんだ','　　ものは　この　わたしだ。'],
          ['　　わたしの　ちからは','　　すでに　アレフガルドの','　　まものたちにも　およんでいる。'],
          ['　　この　やみのころもには','　　どんな　ちからも','　　とどかぬぞ！」'],
          {lines:[...(s.quest.abyssZomaBest?['さいこうきろく　'+fullWidth(s.quest.abyssZomaBest)+'ターン']:[]),'　　わたしに　いどむか？'],choice:true}
        ]);return;
      }
      if(s.room==='zenithKeep'&&x===14&&y===7){
        if(offerZenithianSatori())return;
        say('zenith-welcome',restoreHiddenSpring,[['＊「よくぞ　まいった。','　　ここは　てんかいのしろ。'],['　　きたひがしの　かいだんから','　　なぞのとうへ　ゆけるぞ。'],...(!comparisonOnly&&!s.checkpoint&&!s.quest.shinryuWins?[
          ['　　このさきは　ちからだけでは','　　どうにも　ならぬこともある。'],
          ['　　いきや　じゅもんから　みをまもる','　　そうびを　ととのえるのじゃ。'],
          ['　　ダーマで　みがいた　わざも','　　きっと　やくにたつであろう。']
        ]:[])]);return;
      }
      if(s.room==='r51'&&x===15&&y===36){kingLater('dama');return;}
      if(openDama()||openVault()||openChurch())return;
      // Native Kazave merchant: direct conversation from behind the
      // counter must take priority over the nearby shop lookup.
      if(s.room==='r20'&&!regionalNight()&&x===22&&y===19&&(
        s.x===23&&s.y===19||s.x===22&&(s.y===18||s.y===20)
      )&&dialogue(1483))return;
      const shopSpec=globalThis.DQ3FieldShop?.lookup(s.room,s.x,s.y,x,y);
      if(shopSpec?.id==='elf-items'){
        if(staffForm?.form===staffForms[0]&&!fieldInvisible()&&openNativeShop(shopSpec))return;
        say('elf-shop-refusal',null,[['＊「にんげんには','　　なにも　うれません。']]);return;
      }
      if(shopSpec&&s.room==='r14'&&s.quest.baharataStage>=5&&regionalNight()&&shopSpec.kind==='item'){say('baharata-shop-closed',null,[['しかし　だれもいない。']]);return;}
      if(shopSpec&&(s.room!=='r11'||(s.quest.f60b7&4))&&!aliahanNight()&&!(regionalShopClosures.has(s.room)&&regionalNight())&&openNativeShop(shopSpec))return;
      if(s.room==='r15'&&!regionalNight()&&s.x===14&&s.y===43&&s.dir==='up'){lancelShop();return;}
      const bed=knownInns[s.room];
      if(bed&&(s.room!=='r11'||(s.quest.f60b7&4))&&(s.x===bed[0]&&(s.y===bed[1]||s.room==='r9'&&s.y===17)&&s.dir===bed[2]||s.room==='r237'&&x===5&&y===4&&walkable(s.x,s.y))){inn(bed[3]);return;}
      if(s.room==='registration'&&s.x===2&&s.y===5&&s.dir==='up'){openRegistration();return;}
      if(s.room==='town'&&!aliahanNight()&&s.complete&&s.x===20&&s.y===37&&s.dir==='up'){openShop();return;}
      if(luidaInside()&&s.x===2&&s.y===11&&s.dir==='up'&&s.complete){openGuild();return;}
      if(s.room==='king'&&!aliahanNight()&&s.dir==='up'&&x===9&&y===4){
        s.revivalOrigin='king';
        if(!s.flags.audience)audience();
        else if(s.flags.kingFarewell)say('kingReturn',null,[special('kingRetalk',['＊「では　また　あおう！','ああああ　よ！'],{blink:true})]);
        else if(s.quest.abyssSplitHero)say('abyss-split-king',()=>kingLater(),[
          ['＊「あの　ゆうしゃのことは','　　わしに　まかせるがよい。'],
          ['　　かぞくと　へいわに','　　くらせるよう　わしが','　　しっかり　まもるからのう。」']
        ]);
        else kingLater();
        return;
      }
      const raw=room().tileIDs?.[y]?.slice(x*2,(x+1)*2);
      const counter=raw&&((parseInt(raw,16)&31)===14);
      // Rev0A: only the two live 0x40 jail bars allow the adjacent aligned cell to speak.
      const prisonBars=s.room==='r69'&&dx===0&&y===5&&(x===3||x===8)&&nativeTile(x,y)===0x40;
      const samanaoBars=['r95','r96'].includes(s.room)&&((nativeData()?.properties?.[nativeTile(x,y)&31]||0)&15)===13;
      const links=globalThis.DQ3_NPC_DATA?.links||{};
      const exact=s.room==='castle'?({'12,28':links.castle?.['11'],'17,28':links.castle?.['12']})[x+','+y]:
        s.room==='king'&&x===11&&y===5?links.king?.['6']:
        null;
      if(exact&&!aliahanNight()){
        const id=s.room==='king'?'king-6':s.room==='castle'?(x===12?'castle-11':'castle-12'):null;
        const sailing=aliahanShipSpeech(id);if(sailing){residents?.face(id,s.dir);say('aliahan-ship:'+id,null,sailing);return;}
      }
      if(exact&&!aliahanNight()&&s.room==='king'){
        const lines=thirdJourneySpeech('king-6');
        if(lines){residents?.face('king-6',s.dir);say('third-journey:king-6',null,lines);return;}
      }
      if(exact&&!aliahanNight()&&dialogue(s.room==='castle'&&(s.quest.f60cb&128)&&!(s.quest.f60cb&16)?1650:exact))return;
      const speakers=npcs().filter(n=>n.talkable!==false);
      const n=speakers.find(n=>(n.cellX??n.x)===x&&(n.cellY??n.y)===y)
        ||speakers.find(n=>n.walk?.x===x&&n.walk?.y===y&&Math.abs(n.x-x)+Math.abs(n.y-y)<=0.55)
        ||(counter||prisonBars||samanaoBars?speakers.find(n=>(n.cellX??n.x)===x+dx&&(n.cellY??n.y)===y+dy&&(!prisonBars||n.slot===0||n.slot===2)):null);
      // The native upper-deck devil (message 1603) is a fixed, repeatable
      // single minidemon encounter, not a passive resident or story boss.
      if(s.room==='r156'&&n?.id==='r156actor1'){
        residents?.face(n.id,s.dir);
        const pages=globalThis.DQ3NativeNpcDialogue?.lines(1603);
        const enemy=globalThis.DQ3DebugMonsters?.field([95]);
        if(pages?.length&&enemy){
          say('npc:1603',()=>beginScreenCut('battle',()=>startBattle({...enemy,id:'ghost-ship-mini-demon'},null,outcome=>{
            if(outcome==='victory'&&s.room==='r156')ghostDemonDefeated=true;
          })),pages);return;
        }
      }
      if(n?.nativeRole==='samanaoGateGuard'){
        residents?.face(n.id,s.dir);
        say('npc:1599',openSamanaoGate,globalThis.DQ3SamanaoQuest.nativeSpeech[1599]);return;
      }
      if(n?.nativeRole==='samanaoPrisonGuard'){
        const id=(samanaoBars||s.dir==='up'&&s.x===2&&s.y===4)?1596:867;
        say('npc:'+id,null,globalThis.DQ3SamanaoQuest.nativeSpeech[id]);return;
      }
      if(n?.nativeRole==='samanaoTrueKing'){
        s.revivalOrigin='samanao';
        const name=fieldParty().find(a=>a.id==='hero')?.name||'ああああ';
        say('npc:1735',()=>kingLater('samanao',null,true),globalThis.DQ3SamanaoQuest.nativeSpeech[1735].map(p=>p.map(l=>l.replaceAll('{F5}',name))));return;
      }
      if(s.room==='r6'&&n&&[3,4,6,7,8,9].includes(n.slot)&&!s.quest.samanaoFuneralDone&&!(s.quest.f60cd&32)){
        s.quest.samanaoFuneralHeard=true;s.quest.f60ca=(s.quest.f60ca||0)|16;
      }
      if(n?.id==='jipang-yayoi'){
        say('jipang-yayoi',null,s.quest.orochiRevealed?[
          ['やよい「ありがとうございます。','　　これで　ふるさとで','　　くらしていけますわ。']
        ]:[['やよい「どうか　おみのがしを！','　　もうひとときだけ','　　ふるさとに　いさせてください。']]);return;
      }
      if(n?.id){
        const id=n.id.replace(/night$/,'');
        // This optional recollection is independent of the original key
        // quest. Count only conversations within the unlocked right cell;
        // the first two still run every existing phase-specific talk route.
        if(!comparisonOnly&&!s.checkpoint&&s.room==='r69'&&id==='r69actor2'&&
           s.prisonOrtegaKeyOpened&&(nativeTile(8,5)&31)===8&&
           s.x>=6&&s.x<=10&&s.y>=1&&s.y<=4){
          if((s.quest.prisonOrtegaTalks||0)>=2){
            residents?.face(n.id,s.dir);
            say('prison-ortega-memory',null,[
              ['＊「……おまえさん　しつこいな。','　　そういえば　オルテガも','　　そんな　やつだったっけ。'],
              ['　　わかいころは　まいにち','　　ひろばで　けんの　けいこを','　　していたよ。'],
              ['　　あるとき　けいこに　まけて','　　ないている　こどもがいた。'],
              ['　　あいつは　じぶんの　きのけんを','　　そのこに　わたし','　　おそくまで　つきあってた。'],
              ['　　つよいだけの　おとこじゃ','　　なかったんだぜ。','　　……オレも　わすれちまうとこだ。']
            ]);return;
          }
          s.quest.prisonOrtegaTalks=(s.quest.prisonOrtegaTalks||0)+1;
        }
        const loreLines=storyLoreSpeech(id);
        if(loreLines){residents?.face(n.id,s.dir);say('story-lore:'+id,null,loreLines);return;}
        const timeLines=aliahanTimeSpeech(id);
        if(timeLines){residents?.face(n.id,s.dir);say('aliahan-time:'+id,null,timeLines);return;}
        const sailing=aliahanShipSpeech(id);
        if(sailing){residents?.face(n.id,s.dir);say('aliahan-ship:'+id,null,sailing);return;}
        const lines=thirdJourneySpeech(id);
        if(lines){residents?.face(n.id,s.dir);say('third-journey:'+id,null,lines);return;}
      }
      // Celebration replaces only the residents whose native dialogue topic changes.
      // Do not force daytime greetings into the independently packed night roster.
      if(n&&s.quest.f60cb&128){
        const townReturn={'town-5':1642,'town-8':1641,'town-9':1643,'town-11':1647,'town-13':1646,'town-14':1644,'town-15':s.quest.f60cb&16?1646:1645};
        const castleReturn={'castle-0':1651,'castle-6':1650};
        const id=n.id==='baramos-celebration-maid'?(s.quest.f60cb&16?1653:1654):
          n.id?.startsWith('baramos-celebration-guard-')?1652:
          !aliahanNight()&&s.room==='town'?townReturn[n.id]:
          !aliahanNight()&&s.room==='castle'?
            (n.id==='castle-6'&&s.quest.f60cb&16?1031:castleReturn[n.id]):null;
        if(id&&dialogue(id)){if(n.id)residents?.face(n.id,s.dir);return;}
      }
      // Service entrances above retain their original approach and dialogue.
      // If spoken to from elsewhere, tell the player where to stand.
      const otherSide=s.room==='registration'&&n?.sprite==='registrationClerk'?
        ['＊「とうろくは　うけつけの','　　まえで　おねがいします。']:
        s.room==='endorCasino'?({
          'endor-actor-10':['＊「ポーカーの　おきゃくさま。','　　テーブルの　まえへ　どうぞ。'],
          'endor-actor-14':['＊「けいひんの　こうかんは','　　まどぐちの　まえへ　どうぞ。'],
          'endor-actor-15':['＊「コインを　おもとめなら','　　まどぐちの　まえへ　どうぞ。']
        })[n?.id]:null;
      if(otherSide){say('counter-approach',null,[otherSide]);return;}
      // The original western shrine leaf route remains available at every
      // stage. The newer tree is unlocked by Shinryu, not by a mere visit
      // to the leaf tile or the Baramos ending.
      if(s.room==='r34'&&['r34actor2','r34actor2night'].includes(n?.id)){
        residents?.face(n.id,s.dir);
        say('hobbit-cat-question',yes=>{
          if(!yes)return;
          const pages=[['＊「では　ここから　みなみ。','　　４つのいわやまの　まんなかを','　　しらべてください。']];
          if(!comparisonOnly&&!s.checkpoint){
            if(globalThis.DQ3WorldTree?.unlocked(s.quest)){
              pages.push(['　　いまでは　そのちに','　　おおきな　きが','　　そびえているそうです。'],
                ['　　むかし　いのちのたいじゅと','　　よばれた　ふしぎな　きが','　　あったと　ききます。'],
                ['　　あのきも　いのちを　つなぐ','　　ちからを　もつのかも','　　しれませんね。']);
            }else if((s.quest.f60cb&128)||s.rotoTitle){
              pages.push(['　　そこには　いのちを　よびもどす','　　ふしぎな　はが　あると','　　いわれています。'],
                ['　　せかいじゅのは　というそうです。']);
            }
          }
          say('hobbit-cat-hint',null,pages);
        },[{lines:['＊「にゃーん？'],choice:true}]);return;
      }
      if(s.room==='r34'&&['r34actor1','r34actor1night'].includes(n?.id)&&
         !comparisonOnly&&!s.checkpoint&&(s.quest.shipGranted||(s.quest.f60b8&128)||(s.quest.f60cb&128)||s.rotoTitle)){
        residents?.face(n.id,s.dir);
        if(s.quest.hobbitHeroKnown){
          say('hobbit-hero-known',null,[
            ['＊「おお　よくきたな。','　　オルテガさまの　おこよ。'],
            ['　　おまえさんは　おとうさまに','　　よく　にておる。','　　どうか　ぶじで　いておくれ。']
          ]);return;
        }
        const pages=campaign?.data?.messages?.[955]||globalThis.DQ3NativeNpcDialogue?.lines(955);
        say('hobbit-hero-introduction',yes=>{
          if(!yes)return;
          s.quest.hobbitHeroKnown=true;
          say('hobbit-hero-recognized',null,[
            ['＊「なんと！　オルテガさまの','　　おこさまで　あったか！'],
            ['　　そうか　あのかたの　おこも','　　こうして　たびに　でたのか。'],
            ['　　どうか　いのちを　だいじに','　　しておくれよ。']
          ]);
        },[...(pages||[]),{lines:['　　おや？　そのかお……。','　　もしや　オルテガさまの','　　おこさまでは　ないか？'],choice:true}]);return;
      }
      if(s.room==='r10'&&(n?.id==='r10actor2'||n?.id==='r10actor2night')){
        residents?.face(n.id,s.dir);
        // The visible pier bard is marked 'none' in both decoded town tables.
        // A local, non-quest line restores interaction without assigning an
        // unverified FC script or changing the other residents' event roles.
        say('portoga-pier-bard',null,[['＊「うみの　むこうには','　　まだ　みぬくにが　ある。','　　わたしは　それを　うたうのさ。']]);return;
      }
      if(nordInFront()){
        if(s.quest.f60b6&32){dialogue(421);return;}
        if(s.quest.nordLead){dialogue(420);return;}
        if(staffForm?.form===staffForms[0]){
          say('nord-hobbit',null,[['＊「おや　ホビットの　おきゃくさん。','　　こんなところまで　よくきなすった。']]);return;
        }
        say('nord-greeting',null,[['＊「わしは　ホビットの　ノルド。','　　なんの　ようだね？','　　さあ　でてゆきなされ！']]);return;
      }
      if(n?.id==='small-medal-collector'&&s.room==='medalWell'&&medals&&!comparisonOnly&&!s.checkpoint&&!debugSession){
        const offered=medals.smallTurnIn(fieldParty(),s.reserveBag);
        const before=medals.smallCount(s.quest.smallMedalCount);
        if(!offered?.count){
          say('small-medal-greeting',null,[[before?'＊「いままで　'+fullWidth(before)+'まい。':'＊「わしは　ちいさなメダルが','　　たくさん　あつまると','　　うれしいものじゃのう。']]);return;
        }
        say('small-medal-offer',yes=>{
          if(!yes)return;
          const given=medals.smallTurnIn(fieldParty(),s.reserveBag);
          if(!given?.count||!applyFieldParty(given.party))return;
          s.reserveBag=given.bag;
          s.quest.smallMedalCount=medals.smallCount(before+given.count);
          say('small-medal-received',null,[
            ['＊「おお！　'+fullWidth(given.count)+'まいも！','　　ありがたく　いただこう。'],
            before?['＊「これで　'+fullWidth(s.quest.smallMedalCount)+'まい。','　　まだまだ　あつめたいのう。']:['＊「これから　わしも','　　たくさん　あつめてみようかのう。']
          ]);return;
        },[{lines:['＊「おお　それは　ちいさなメダル！','　　わしに　ゆずってくれぬか？'],choice:true}]);return;
      }
      if(n?.id==='medal-king'&&s.room==='medalWell'&&medals&&!comparisonOnly&&!s.checkpoint&&!debugSession){
        const count=medals.progress(s.monsterMedals).owned;
        say('medal-king-greeting',yes=>{if(yes===true)openMedalPanel('king');},[
          {lines:['＊「わしは　メダルおう。','　　メダルを　あつめた　ものに','　　けいひんを　さずけよう。'],blink:true},
          {lines:[count?'＊「メダルは　'+fullWidth(count)+'まい　じゃな。':'＊「まだ　メダルは　ないようじゃ。','　　けいひんを　みていくかね？'],choice:true}
        ]);
        return;
      }
      if(n?.id==='r74actor1'&&!royalSleeping&&doQuest('talk',{actorId:n.id}))return;
      const royalLine=globalThis.DQ3FirstKandata?.residentSpeech?.(s.room,n,s.quest,regionalNight());
      if(Number.isInteger(royalLine)&&dialogue(royalLine))return;
      if(Array.isArray(royalLine)){
        residents?.face(n.id,s.dir);say('romariaRoyal:'+n.id,null,[royalLine]);return;
      }
      if(n&&n.slot>=0&&n.slot<=5&&!comparisonOnly&&!s.checkpoint&&['r72','r135','r153','r154'].includes(s.room)){
        const board=globalThis.DQ3ArenaBoard,bit=board?.venueBits?.[s.room]||0,champ=!!((s.quest.arenaSpecialTitles||0)&bit);
        const ready=!!((s.quest.arenaSpecialReady||0)&bit);
        if(champ||ready){
          const lines=champ?[
            ['＊「おお！　あんたは','　　'+board.titleNames[s.room]+'！'],
            ['　　きょうも　めずらしい　まものが','　　あつまっているぞ！']
          ]:[
            ['＊「３れんしょうだって！？','　　たいしたもんだ！'],
            ['　　とくべつしあいが','　　おまえさんを　まっているぜ！']
          ];
          residents?.face(n.id,s.dir);say('arena-special-spectator',null,lines);return;
        }
      }
      // Rev0A: traced venue rosters share the arena service slot numbers.
      if(['r72','r154','r135','r153'].includes(s.room)&&n&&[s.room+'actor'+n.slot,...(['r135','r153'].includes(s.room)?[s.room+'actor'+n.slot+'night']:[])].includes(n.id)&&(n.slot===6||n.slot===7)){
        const approach=n.slot===7?(s.x===3&&s.y===12&&s.dir==='left')||(s.room==='r72'&&s.x===1&&s.y===13&&s.dir==='up'):
          (s.x===12&&s.y===12&&s.dir==='right')||(s.room==='r72'&&s.x===14&&s.y===13&&s.dir==='up');
        if(approach){residents?.face(n.id,s.dir);if(openArena(n.slot===7?'ticket':'prediction'))return;}
      }
      if(n?.id==='r12actor13night'&&s.room==='r12'&&s.quest.overworldNight&&!s.quest.crownKing&&fieldParty()[0]?.id==='hero'&&fieldParty()[0]?.hp>0&&!assaram){assaramOffer();return;}
      if(n?.id==='assaram-guide'&&assaram?.stage==='refused'){assaramSay(1690);return;}
      if(n?.id==='assaram-host'&&assaram?.stage==='shown'){assaram.hostDir={up:'down',down:'up',left:'right',right:'left'}[s.dir];assaramSay(1013);return;}
      if(s.room==='registration'&&n?.id==='luida-traveler'&&travelerOffer){talkTraveler();return;}
      if(s.room==='registration'&&n?.sprite==='registrationGuest'){
        const sailing=aliahanShipSpeech('registrationGuest');if(sailing){say('aliahan-ship:registrationGuest',null,sailing);return;}
        say('npc:1025',null,[['＊「あそびにんは　ほんとうに','　　やくたたずだ。'],['＊「つれてゆきたいなら','　　じゅうぶんに　つよくなってから','　　シャレのつもりで　なかまにしろ。']]);return;
      }
      if(s.room==='registration'&&n?.sprite==='registrationTavernGuest'){
        const sailing=aliahanShipSpeech('registrationTavernGuest');if(sailing){say('aliahan-ship:registrationTavernGuest',null,sailing);return;}
        say('npc:1024',null,[['＊「けんじゃは　えらばれしもの。','　　しゅぎょうを　つんだものだけが','　　なれるそうな。']]);return;
      }
      if(n?.id==='town-night-watch'&&aliahanNight()){
        residents?.face(n.id,s.dir);
        bitmap(source('upstairs'));
        if(motherStubbornGift(true))return;
        if(motherRevival(true))return;
        say('npc:1466',()=>beginMotherRest(true),aliahanNightText[1466].map(lines=>({lines,blink:true})));
        return;
      }
      if(n?.id==='abyss-upper-hero'&&s.quest.abyssSplitHero){
        splitHeroDir=({up:'down',down:'up',left:'right',right:'left'})[s.dir]||'down';
        say('abyss-upper-hero-talk',null,[
          ['＊「こんにちは。','　　あなたは　たびのひと？'],
          ['　　なぜだか　なつかしい','　　きがします。'],
          ['　　たたかった　きおくは','　　ないんです。でも　いまは','　　かぞくと　しあわせです。」']
        ]);return;
      }
      if(n?.id==='motherHome'){residents?.face(n.id,s.dir);motherVisit();return;}
      if(n?.id){
        residents?.face(n.id,s.dir);
        if((s.room==='r51'||s.room==='r92')&&damaAfterShip()&&damaVisitorSpeech[n.id]){
          const won=damaBaramosWon();
          const pages=(won?damaAfterBaramosSpeech:damaVisitorSpeech)[n.id];
          const hints=masteryLive()&&(won?damaBaramosHints:damaVisitorHints)[n.id];
          say((won?'dama-after-baramos:':'dama-after-ship:')+n.id,null,hints?[...pages,...hints]:pages);return;
        }
        // Keep the native coastal-cave line and join it to the next clue.
        // This is a local rumor, not an objective arrow or forced route.
        if(!comparisonOnly&&!s.checkpoint&&s.room==='town'&&!aliahanNight()&&n.id==='town-9'&&!(s.quest.f60b6&2)&&!ownsFieldItem(quest.KEY)){
          say('aliahan-najimi-road',null,[...(script[1019]||[]),
            ['　　そのどうくつは　ナジミのとうへ','　　つうじているそうです。'],
            ['　　とうには　ふしぎな　カギを','　　もつ　ろうじんが','　　いるとか……。']]);return;
        }

        if(s.room==='r14'){
          const stage=s.quest.baharataStage||0,night=regionalNight();
          if(stage>=5&&night&&[15,16].includes(n.slot)){say('baharata-couple-sleep',null,[['＊「すうすう……。']]);return;}
          if(n.slot===5){
            const base=globalThis.DQ3NativeNpcDialogue?.lines(848)||[['＊「まおうは　すべてを','　　ほろぼすもの。']];
            const hint=s.quest.thirdWorldUnlocked?[['　　むかし　ムーの　けんきゅうしゃは','　　ひとの　こころを　すくおうと','　　ときを　しらべたと　きく。']]:stage>=5?[['　　ひとを　すくいたいという','　　こころは　つよいものじゃ。'],['　　むかしも　そうした　おもいを','　　しらべた　ひとが　おったという。']]:[['　　むかし　ひとの　こころを','　　しらべる　ものたちが','　　いたと　つたわっておる。']];
            say('baharata-seer',null,[...base,...hint]);return;
          }
          // Custom continuation lines rather than pretending to know
          // unrecovered FC dispatch records.
          if(stage>=5&&n.slot===2){say('baharata-rescued-rumor',null,[['＊「ひとさらいが　いなくなったと','　　きいたよ。　これで　たびも','　　すこし　あんしんだ。」']]);return;}
          if(stage>=5&&night&&[10,13].includes(n.slot)){say('baharata-night-greeting',null,[['＊「まあ　こんな　よふけに。','　　やどやで　やすんで','　　いかれては？」']]);return;}
        }
        const postId=postEventMessage(n);
        const postPages=postId===null?null:(postEventSpeech[postId]||campaign?.data?.messages?.[postId]||globalThis.DQ3NativeNpcDialogue?.lines(postId));
        if(Array.isArray(postPages)&&postPages.length){
          const pages=postPages.map(page=>page.map(line=>line.replaceAll('{ED}',s.quest.merchant?.name||s.quest.merchantRecord?.name||'しょうにん')));
          if(s.room==='r23'&&s.rotoTitle&&s.quest.orochiRevealed&&n.id==='r23actor11')pages.push(
            ['　　あかき　とびらを','　　ひらきしものは','　　おろちに　あらず。'],
            ['　　おろちは　そのむこうより','　　あらわれたと','　　ふるい　いいつたえには……。'],
            ['　　タケヒコという　せんしも','　　むかし　ばけものに','　　いしに　されたという。']);
          say('npc:'+postId,null,pages);return;
        }
        if(n.nativePhaseLines?.length||n.nativePhaseMessage!=null){
          const pages=n.nativePhaseLines||campaign?.data?.messages?.[n.nativePhaseMessage]||globalThis.DQ3NativeNpcDialogue?.lines(n.nativePhaseMessage);
          if(pages?.length){
            const question=n.nativePhaseQuestion;
            say(n.nativePhaseMessage!=null?'npc:'+n.nativePhaseMessage:'native-phase:'+n.id,
              question?yes=>say(question.yesId!=null?'npc:'+(yes?question.yesId:question.noId):'native-phase-answer:'+n.id,null,yes?question.yes:question.no):null,
              question?pages.map((lines,i)=>({lines,choice:i===pages.length-1})):pages);return;
          }
        }
        // Resolve the gift through the elder, not one approach tile.
        const questResidentIds=['r110actor0','r216actor0','r160actor0','r42actor0','r88actor0','r37actor0','r37actor1','r81actor1night','r137actor4','r137actor4night'];
        if(questResidentIds.includes(n.id)&&doQuest('talk',{actorId:n.id}))return;
        if(n.id==='r114actor0'&&doQuest('talk',{actor:'merchant-elder'}))return;
        if(s.room==='r69'){
          const talkLines={
            0:[1045,['＊「くそー！　あの　ナジミのとうの','　　ろうじんめ！']],
            1:[1044,['＊「しゅうじんと','　　はなしたくば　ろうやごしに','　　はなしかけるがよい。']],
            2:[1475,['＊「どうせ　ろうやをあける　カギは','　　もってないだろ！','　　あっちに　いきな！']]
          }[n.slot];
          if(talkLines){
            const pages=[talkLines[1]];
            if(n.slot===0){
              pages.push({carry:true,lines:['　　ろうじんめ！','＊「このバコタさまから','　　カギを　うばいやがった！']});
              if(s.quest.muWatchDreamSent)pages.push(['＊「あの　カギの　つくりかたは','　　ふるい　しょもつから','　　ぬすんだものよ。'],['　　だが　いまは　おれだけが','　　つくれるんだ。','　　あの　ろうじんめ！」']);
            }
            say('npc:'+talkLines[0],null,pages);return;
          }
        }
        // Rev0A: Giaga's intact/collapsed guards and the lower port guard.
        const giagaGuard=({r198actor0:971,r198actor1:970,r166actor0:1012,r145actor2:1207})[n.id];
        if(giagaGuard){
          const nativeGuardLine={1012:['＊「たいへんだ！','　　すごい　じひびきが　して','　　ひびわれが　はしった。'],1207:['＊「あんた　みないかおだね。','　　そうか！　うえの　せかいから','　　やってきたんだろう！']};
          if(dialogue(giagaGuard))return;
          if(nativeGuardLine[giagaGuard]){say('npc:'+giagaGuard,null,[nativeGuardLine[giagaGuard]]);return;}
        }
        if(s.room==='r87'&&s.quest.overworldNight===true&&n.slot===5&&s.quest.isisPrayerGiftReceived){
          say('npc:1742',null,[['＊「さあ　もう　おゆきなさい。']]);return;
        }
        // FC Rev0A daytime and nighttime hints: ask through the common yes/no panel.
        const hintBranch=s.room==='r10'&&regionalNight()&&n.id==='r10actor5night'?1427:s.room==='r25'&&n.slot===3?1429:s.room==='r30'&&n.slot===2?1426:null;
        if(hintBranch){
          const question=hintBranch===1427?[
            ['＊「ああ　いとしのサブりナ。','　　でも　いまはもう　みることも','　　はなすことすら　できない……。'],
            ['＊「サブりナを','　　しっていますか？'],
          ]:script[hintBranch];
          const hint={
            1427:[[1440,[['＊「では　つたえてください。','　　カルロスは　いまも','　　おまえを　あいしていると！']]],[1453,[['＊「そうですか……。']]]],
            1429:[[1442,[['＊「おお！　それ　よかった！']]],[1455,[['＊「ずいぶんまえ　このむらのもの','　　そこへ　まち　つくると','　　でかけたままじゃ。']]]],
            1426:[[1439,[['＊「カギは　さばくのきた','　　ピラミッドに　ねむる　ときく。','　　しかし　そのまえに　まずっ！'],['＊「イシスのしろを　たずねなされ。','　　たしか　オアシスのそばに','　　あるはずじゃ。']]],[1452,[['＊「ならば　なにも　いいますまい。']]]],
          }[hintBranch];
          if(question?.length){say('npc:'+hintBranch,yes=>{const [id,lines]=hint[yes?0:1];say('npc:'+id,null,lines);},
            question.map((lines,i,all)=>({lines,choice:i===all.length-1})));return;}
        }
        // Additional Rev0A questions. Sleeping Noaniels stays on the sleep-only route.
        const awakeNoaniels=(s.quest.f60b7&4)!==0;
        const localBranch=awakeNoaniels&&s.room==='r11'&&n.slot===9?1424:awakeNoaniels&&s.room==='r120'&&n.slot===0?1425:null;
        if(localBranch&&script[localBranch]?.length){
          const answers={
            1424:[[1437,['＊「だったら　いいけどさ。']],[1450,['＊「ふーん。あたしって　そんなに','　　みりょく　ないのかなあ…。']]],
            1425:[[1438,[['＊「オルテガは　ついきのうまで','　　その　となりのへやに','　　いたと　おもったのだが。'],['＊「たしか　カギをもとめて','　　アッサラームにむかったはず。','　　しかし…。'],['＊「あれから　なんねんもすぎて','　　オルテガは　すでにしんだなど','　　とても　しんじられぬ……。']]],[1451,['＊「そうか。ひとちがいであったか。']]],
            1431:[[1444,['＊「うそをつくな！','　　おまえのようなやつが　くるなど','　　しらされておらぬ！']],[1457,['＊「では　たちさるがいい！']]],
          }[localBranch];
          say('npc:'+localBranch,yes=>{const [id,lines]=answers[yes?0:1];say('npc:'+id,null,Array.isArray(lines[0])?lines:[lines]);},
            script[localBranch].map((lines,i,all)=>({lines,choice:i===all.length-1})));return;
        }
        // FC Rev0A daytime island hint and back-door guard responses.
        const dayBranch=s.room==='town'&&!aliahanNight()&&n.id==='town-12'?1432:null;
        if(dayBranch&&script[dayBranch]?.length){
          const answers={
            1432:[[1445,['＊「あの　しまに　そびえるのが','　　ナジミのとう　じゃ。']],[1458,['＊「そとにでれば','　　すぐに　みられるはずじゃ。']]],
            1434:[[1447,['＊「では　はいるがよい。']],[1460,['＊「それならば　おもてのほうに','　　まわるがよい。']]],
          }[dayBranch];
          say('npc:'+dayBranch,yes=>{const [id,lines]=answers[yes?0:1];say('npc:'+id,null,[lines]);},
            script[dayBranch].map((lines,i,all)=>({lines,choice:i===all.length-1})));return;
        }
        if(n.lines?.length&&(regionalNight()||n.id==='r1restored16'||s.room==='r117')){
          say('nativeResident:'+n.id,null,n.lines.map(page=>page.map(line=>line.replaceAll('{ED}',s.quest.merchant?.name||s.quest.merchantRecord?.name||'しょうにん'))));return;
        }
        const awake=!!(s.quest.f60b7&4);
        if(s.room==='r11'){
          const wakeLines={1:817,2:819,3:823,4:818,5:820,6:821,7:822,9:1424,10:824};
          if(dialogue(awake?wakeLines[n.slot]:770))return;
        }
        if(s.room==='r119'&&n.slot===0&&dialogue(awake?1526:1525))return;
        if(s.room==='r120'&&dialogue(awake?({0:1425,1:825}[n.slot]):770))return;
        if(s.room==='r132'&&n.slot===5){say('npc:1541,1542',null,[...script[1541],...script[1542]]);return;}
        // FC Rev0A Portoga castle, daytime elder: the two answers are distinct.
        if(s.room==='r113'&&!regionalNight()&&n.id==='r113actor3'&&script[1433]?.length){
          const pages=script[1433].map((lines,i,all)=>({lines,choice:i===all.length-1}));
          say('npc:1433',yes=>{
            const id=yes?1446:1459;
            say('npc:'+id,null,[yes?
              ['＊「いそがば　まわれ！','　　これが　しんじつじゃ。','　　ふあっふあっふあっ。']:
              ['＊「それは　ざんねんじゃのう。']]);
          },pages);return;
        }
        if(s.room==='r22'||s.room==='r137'){
          const nativeLine=id=>script[id]||globalThis.DQ3NativeNpcDialogue?.lines(id);
          // FC Rev 0A dispatches a second text record for these mistaken greetings.
          const first=({r22actor7:1559,r22actor9:1561,r22actor5night:1562,r137actor3:1563,r137actor3night:1563})[n.id];
          if(first){say('npc:'+first+',1560',null,[...nativeLine(first),...nativeLine(1560)]);return;}
          const ask=({r22actor2:[1428,1441,1454],r22actor2night:[1428,1441,1454],r22actor6night:[1597,1594,1594]})[n.id];
          if(ask){
            const [question,yesId,noId]=ask;
            say('npc:'+question,yes=>{const id=yes?yesId:noId;say('npc:'+id,null,nativeLine(id));},
              nativeLine(question).map((lines,i,all)=>({lines,choice:i===all.length-1})));
            return;
          }
        }
        if(s.room==='r17'&&n.slot===3&&ownsFieldItem('まほうのかぎ')&&dialogue(1628))return;
        if(s.room==='r17'&&n.slot===13&&script[1630]&&script[1631]){say('npc:1630,1631',null,[...script[1630],...script[1631]]);return;}
        const textID=(!regionalNight()?globalThis.DQ3Reeve?.message(s.room,n.slot,s.quest):null)??((s.flags.audience&&n.afterAudienceMessage)||(s.quest.overworldNight&&n.nightMessage)||n.message);
        if(textID!=null&&dialogue(textID))return;
      }
      if(n?.event){say(n.event);return;}
      const nativeNpc=globalThis.DQ3NativeNpcDialogue;
      const nativeResident=n?.nativeService||(n?.id&&nativeNpc?.lookup(n.id,s.quest.overworldNight===true,!!(s.quest.f60b7&4)))||
        (n?.id?.startsWith('r117native-')&&n.message!=null?['speech',n.message]:null);
      if(nativeResident){
        const [kind,value,subtype,otherwise]=nativeResident;
        if(kind==='none'){say('nobody',null,[['そのほうこうには　だれも　いない。']]);return;}
        if(kind==='church'&&openChurch(true))return;
        if(kind==='inn'){inn(value);return;}
        if(kind==='arena'&&openArena(value))return;
        if(kind==='shop'){
          const shop=globalThis.DQ3FieldShop,ax=n.cellX??n.x,ay=n.cellY??n.y;
          const existing=Object.values(shop?.shops||{}).find(q=>q.room===s.room&&q.stockIndex===value&&q.actor?.[0]===ax&&q.actor?.[1]===ay);
          if(shop&&openNativeShop(existing||{id:'npc-shop:'+n.id,room:s.room,kind:subtype,stockIndex:value,stock:shop.stock(value)}))return;
        }
        if(kind==='speech'||kind==='question'){
          const deferNative=message=>{
            const source=nativeNpc.lines(message);
            if(!source?.length)return null;
            const introChild=message===1566;
            const variable=introChild?(fieldParty().find(a=>a.id==='hero')?.sex==='female'?'め':'こ'):
              s.quest.merchant?.name||s.quest.merchantRecord?.name||'しょうにん';
            return source.map(row=>row.map(str=>str.replaceAll('{ED}',variable)));
          };
          const rows=deferNative(value);
          // The nighttime castle-side resident runs two native text records.
          // 1666 ends on 「ところで…」; 1413 is the actual continuation.
          if(s.room==='r1'&&n.id==='r1actor10night'&&value===1666&&rows){
            const continuation=script[1413]||deferNative(1413);
            if(continuation?.length){say('npc:1666,1413',null,[...rows,...continuation]);return;}
          }
          if(rows){
            const ask=kind==='question';
            // FC Rev0A: Isis's stationary familiar vanishes after warning
            // the party, but returns on the next map entry; no battle or
            // adventure-book flag. The native night slot remains motionless.
            const familiar=s.room==='r85'&&n.id==='r85actor10night'&&value===1531;
            say('npc:'+value,ask?yes=>{const answer=yes?subtype:otherwise;say('npc:'+answer,null,deferNative(answer));}:familiar?()=>{residents?.remove(n.id);}:null,
              rows.map((lines,i)=>({lines,choice:ask&&i===rows.length-1,blink:!ask||i!==rows.length-1})));
            return;
          }
        }
      }
      if(n){
        opt.onDialogueGap?.({room:s.room,actor:n.id??n.sprite??null,direction:s.dir});
        say('noResponse',null,[['へんじが　ない。']]);return;
      }
      say('nobody',null,[['そのほうこうには　だれも　いない。']]);
    }
    const crownCommands={
      1:[356,'おうさまは','じゅもんを　つかえない。'],
      2:[358,'おうさまは　そのむかし','とても　つよかったらしい。'],
      3:[359,'おうさまは　どうぐを　もっていない。'],
      4:[357,'おうさまは　おうの　いしょうを','すでに　みにつけてます。'],
      5:[360,'おうさまは　じぶんの　あしもとを','しらべた。　しかし　なにも','みつからなかった！']
    };
    const crownCommandNotice=()=>s.quest.crownKing&&s.event?.startsWith('crownCommand:');
    function input(btn){
      if(boatTransit)return;
      if(screenCut||innCut||restCut)return;
      syncPanel();
      if(['guild','registration','shop'].includes(s.mode)&&!panelDone())return;
      if(battle){const view=battle.input(btn);if(battle){const cue=battleMusicCue(view);if(cue!==priorBattleCue){priorBattleCue=cue;emit();}}return;}
      if(fieldPanel&&!dlg){
        // Inventory owner selection has no left action. Use it as a quiet
        // shortcut to the owned map of the currently occupied world.
        if(btn==='left'&&fieldPanel.kind==='items'&&fieldPanel.api.view?.().mode==='owner'&&!comparisonOnly&&!s.checkpoint){
          const anchor=mapAnchor(),name=anchor&&globalThis.DQ3WorldMap?.names[anchor.key];
          if(name&&ownsFieldItem(name)){sound('confirm');openWorldMap(name,true);return;}
        }
        if(!['nativeShop','church','dama','vault'].includes(fieldPanel.kind)||panelDone())fieldPanel.api.input(btn);emit();return;
      }
      if(itemPanel){itemInput(btn);return;}
      if(s.mode==='guild'){guild?.input(btn);return;}
      if(s.mode==='registration'){registration?.input(btn);return;}
      if(shop){shop.input(btn);return;}
      if(dlg){
        const p=dlg.pages[s.page];
        if(s.event==='growth-book-preview'&&btn==='b'){
          const back=dlg.after;dlg=null;s.event=null;s.page=-1;s.referenceFrame=null;mainReveal?.clear();
          s.mode='walk';back?.(false);sound('cancel');emit();return;
        }
        if(p.choice&&readyDialogue()){
          if(btn==='up'||btn==='down')dlg.choice=btn==='up'?0:1;
          if(btn==='a'||btn==='b'){if(btn==='a')sound('dialogue-confirm');advance(btn==='a'&&dlg.choice===0);}
        }else if(!p.choice&&!p.blockInput&&!openingAuto(s.event,s.page)&&(btn==='a'||btn==='b'))advance(undefined,true);
        return;
      }
      if(airborne()&&D[btn]){if(ancientFlight())s.quest.muRamiaDir=btn;else s.quest.ramia={...s.quest.ramia,dir:btn};return;}
      if(airborne()&&btn==='a'&&walk){walk.land=true;return;}
      if(s.mode==='ending'){if(btn==='a')endingPlayer?.start();return;}
      if(assaram?.locked)return;
      // The forced drift is a locked event, not ordinary navigation.
      // The pendant is usable on the immediate approach before it begins.
      if(olivia&&s.mode==='walk')return;
      if(walk&&!(walk.olivia&&s.mode!=='walk')||sequence||chapterCut||innCut||lateCut||s.mode==='ending')return;
      if(s.mode==='menu'){
        if(btn==='b'){s.mode='walk';sound('cancel');emit();return;}
        if(btn==='up'&&menu>=2){menu-=2;sound('cursor');}
        else if(btn==='down'&&menu+2<MENU.length){menu+=2;sound('cursor');}
        else if(btn==='left'&&menu%2){menu--;sound('cursor');}
        else if(btn==='right'&&!(menu%2)&&menu+1<MENU.length){menu++;sound('cursor');}
        else if(btn==='a'){
          s.mode='walk';sound('confirm');
          const royal=s.quest.crownKing&&crownCommands[menu];
          if(royal)say('crownCommand:'+royal[0],null,[royal.slice(1)]);
          else if(menu===0)withFieldCommand({room:s.room},talk);
          else if(menu===1)openFieldPanel('spell');
          else if(menu===2)openFieldPanel('status');
          else if(menu===3)openFieldPanel('items');
          else if(menu===4)openFieldPanel('equip');
          else if(menu===5)withFieldCommand({room:s.room},()=>{if(!comparisonOnly&&globalThis.DQ3WorldTree?.atGrowthPoint(s)&&typeof unlockGrowthAtWorldTree==='function'&&unlockGrowthAtWorldTree())return;if(!watchDreamSearch()&&!worldTreeZenithSearch()&&!worldTreeLeafSearch()&&!worldMapChest()&&!tedonCoffinSearch()&&!hiddenSearch()&&!pachisiTreasure()&&!openRomariaSlot()&&!isisPrayerSearch()&&!doQuest('search')){
           const script=campaign?.data.messages||{};
           const lines=[...(script[327]||[['ああああは　あしもとを　しらべた。']]),...(script[326]||[['しかし　なにも　みつからなかった！']])];
           say('emptySearch',null,lines);
          }});
          emit();
        }
        return;
      }
      if(s.mode==='subwindow'){
        if(btn==='a'||btn==='b'){s.mode='walk';sound('cancel');emit();}
        return;
      }
      if(btn==='a'&&toggleFlight())return;
      if(airborne())return;
      if(btn==='a'){if((endor?.rooms[s.room]||s.room===ancient?.peaceMarket)&&openRomariaSlot())return;if(!s.quest.crownKing&&tryDoorShortcut())return;menu=0;s.mode='menu';sound('confirm');emit();}
      else if(D[btn])requestStep(btn);
    }
    function startCredits(){
      s.mode='ending';s.goal='そして　でんせつが　はじまった';
      if((!opt.manualTick||opt.createEndingVideo)&&globalThis.DQ3EndingCredits){
        endingPlayer??=globalThis.DQ3EndingCredits.create({muted:endingMuted,createVideo:opt.createEndingVideo,onTitleSeal:savedRotoSeal(),onStatus:k=>{
          if(s.mode!=='ending')return;
          s.goal=({loading:'エンディングを　よみこんでいます',playing:'エンディング',complete:'おわり',failed:'エンディングを表示できません。Aで再試行。','waiting-for-input':'Aを押すと　エンディングが　はじまります'})[k]||s.goal;
          emit();
        }});
        endingPlayer.start();
        bitmap('./assets/ending-card.png');
      }
      opt.onFinish?.(state());
    }
    function startLateCut(key,result){
      const record={
        'zoma-collapse':[65,()=>{s.goal='ゾーマをたおした。南の通路から脱出しよう。';}],
        'lower-dawn':[64,()=>setScene('lower',[47,21],'down')],
        'roto-ceremony-gather':[40,()=>{s.x=10;s.y=21;s.dir='up';sequence={tag:'roto',points:[[10,5]],wait:0,after:()=>doQuest('step')};s.mode='sequence';nextAuto();}],
        'rainbow-bridge':[64,null],
        'rubiss-release':[56,null],
        'roto-credits':[1,startCredits],
      }[key];
      if(!record)return false;
      lateCut={key,age:0,frames:record[0],done:record[1]};s.mode='sequence';inputs.length=0;emit();return true;
    }
    function toggleFlight(){
      if(s.room===rift?.continent&&s.quest.muRamiaCalled){
        if(ancientFlight()){
          if(!rift.plain(nativeTile(s.x,s.y))){say('mu-ramia-cannot-land',null,[['ここでは　おりられない！']]);return true;}
          s.quest.muRamiaFlying=false;s.quest.muRamiaDir=null;s.quest.muRamiaPark=[s.x,s.y];
        }else{
          const p=s.quest.muRamiaPark;
          if(!p||wrapDelta(s.room,s.x-p[0],s.y-p[1]).reduce((n,d)=>n+Math.abs(d),0)>1)return false;
          s.quest.muRamiaFlying=true;s.quest.muRamiaDir=null;
        }
        fieldPartyVisual?.reset?.(s,displayParty());emit();return true;
      }
      const raw=ext?.surface.get(s.x,s.y);
      const r=ramia?.action(s.quest.ramia,{kind:'a',room:s.room,x:s.x,y:s.y,vehicle:s.aboard?1:0,water:raw===0,canLand:ext?.canEnter});
      if(!r)return false;
      s.quest.ramia=r.ramia;
      if(r.message){say('ramiaLand',null,campaign?.data.messages[r.message]||[['ここでは　おりられない！']]);return true;}
      fieldPartyVisual?.reset?.(s,displayParty());
      s.goal=r.boarded?'ラーミア：方向キーで飛行、Aで着陸':'ラーミアから　おりた';
      emit();return true;
    }
    function startFlightStep(){
      const dir=ancientFlight()?s.quest.muRamiaDir:s.quest.ramia.dir;
      if(!D[dir])return;
      const [dx,dy]=D[dir];
      const [x,y]=wrapPosition(s.room,s.x+dx,s.y+dy);
      s.dir=dir;walk={x,y,dx,dy,n:0,flight:true};
    }
    function tick(){
      frame++;
      if(boatTransit){const q=boatTransit;inputs.length=0;if(++q.age>=q.frames){boatTransit=null;q.after?.();emit();}return;}
      if(wallSoundAt!==null){
        if(s.mode!=='walk'||screenCut)wallSoundAt=null;
        else if(frame>=wallSoundAt){wallSoundAt=null;sound('wall-bump');}
      }
      if(assaram?.motion)assaramMotion();
      if(floorFlash?.sfx&&frame===floorFlash.until-1)sound(floorFlash.sfx);
      if(floorWipeAt!==null){
        if(frame>=floorWipeAt){floorWipeAt=null;returnFromDefeat();emit();}
        return;
      }
      if(screenCut){
        const q=screenCut; q.age++;inputs.length=0;
        // Rev0A's isolated pulse cue starts on native f25; the drop starts after the f17 walk.
        if(q.kind==='aliahan-in'&&q.aliahanEntryCue&&q.age===1)sound('stairs');
        if(q.kind==='aliahan-castle'&&q.age===(reducedMotion?1:21))sound('stairs');
        if(q.kind==='najimi-fall'&&q.age===(reducedMotion?1:16))sound('giaga-drop');
        if(q.kind==='giagaDrop'&&q.age===(reducedMotion?1:8))sound('giaga-drop');
        if(q.kind==='travelDoor'&&q.age===transitionFx.travelDoorCueAt(reducedMotion)||q.kind==='heartDoor'&&q.age===(reducedMotion?1:14))sound('travel-door');
        if(q.kind==='gaiaEruption'&&q.age===globalThis.DQ3GaiaEruption?.soundAt)sound('gaia-eruption');
        if(q.kind==='battle'&&q.age===transitionFx.battleMusicAt(reducedMotion)||q.music&&q.age===q.music[0])emit();
        const arriveAt=q.duration??transitionFx.arrival(q.kind,reducedMotion),endAt=q.duration??transitionFx.frames(q.kind,reducedMotion);
        if(q.age===arriveAt)q.arrive();
        if(q.age>=endAt){screenCut=null;q.after?.();emit();}
        return;
      }
      const panelView=syncPanel();revealWithSpeech(panelReveal,((s.quest.f60b7||0)&32)===0);
      if(fieldPanel?.kind!=='arena')questionFromPanel(panelView);
      const lockedPanelTick=fieldPanel?.api?.tick?.(1);
      if(lockedPanelTick===true&&fieldPanel?.kind==='arena')return;
      if(sealCut){
        if(++sealCut.age>=quest.MOVIE){const {owner,item}=sealCut;sealCut=null;doQuest('seal',{owner,item});s.mode='walk';s.goal='ふういんが　とけた';emit();return;}
        if(!dlg)return;
      }
      if(restCut){
        const q=restCut,at=++q.age-q.lead;
        // Milestones measured from the common native inn cue ($14).
        if(at===0||at===(q.night?174:171))emit();
        if(at===(q.night?8:11)){
          dlg=null;mainReveal?.clear();s.event=null;s.page=-1;s.referenceFrame=null;emit();
        }
        if(at===12){
          const rows=fieldParty();
          for(const a of rows)if(a.hp>0&&a.condition!=='dead'){a.hp=a.maxHp;a.mp=a.maxMp;}
          applyFieldParty(rows);
          if(q.night){setScene('upstairs',[4,4],'down');s.mode='rest';}
          emit();
        }
        if(at===136){
          s.quest.fieldClock=0;s.quest.overworldNight=false;
          resetResidents();residents?.face('motherHome','down');emit();
        }
        if(at===170&&!q.night){
          setScene('upstairs',[4,4],'down');s.mode='rest';residents?.face('motherHome','down');emit();
        }
        if(at===(q.night?196:193)){restCut=null;clearInputs();motherMorning();}
        return;
      }
      if(stairsCut){
        const q=stairsCut;
        if(++q.age>=q.frames){
          stairsCut=null;
          setScene(q.id,q.at,q.dir,true);
          if(q.warpAnchor)s.escapeAnchor=q.warpAnchor;
          if(maps[q.id]?.name)s.goal=maps[q.id].name;
          if(q.id==='town'&&q.at[0]===6&&q.at[1]===10)s.flags.luidaInterior=true;
          if(q.id==='town'&&q.at[0]===6&&q.at[1]===39)s.flags.homeInterior=true;
          emit();
        }
        inputs.length=0;return;
      }
      if(innCut){
        const q=innCut,age=++q.age;
        if(age===6)q.pay();
        if(age===9)q.goodNight();
        if(dlg){dlg.age++;revealWithSpeech(mainReveal,((s.quest.f60b7||0)&32)===0);}
        if(age===69){dlg=null;mainReveal?.clear();s.mode='innRest';s.event=null;s.page=-1;}
        if(age===77){q.heal();emit();}
        if(age===218){q.morning();emit();}
        if(age===229){innCut=null;q.done();}
        inputs.length=0;return;
      }
      if(s.room==='r37'&&(s.quest.ramia?.hatch??-1)>=0&&!dlg){
        const r=ramia.action(s.quest.ramia,{kind:'advance',room:s.room,frames:1});
        if(r){s.quest.ramia=r.ramia;s.mode=r.lock?'sequence':'walk';inputs.length=0;if(!r.lock){s.goal='ラーミアが　うまれた';emit();}return;}
      }
      if(lateCut){
        const q=lateCut;inputs.length=0;
        if(++q.age>=q.frames){lateCut=null;s.mode='walk';q.done?.();emit();}
        return;
      }
      if(chapterCut){tickChapterCut();return;}
      if(shop)shop.tick(1);
      if(battle){
        const advancing=scaledFrames('battle','battleSpeed');
        const view=advancing?battle.tick(advancing):battle.state(),cue=battleMusicCue(view);
        if(cue!==priorBattleCue){priorBattleCue=cue;emit();}
        if(view.phase==='result'&&view.modelPhase==='victory'&&view.encounter==='zoma'&&s.goal!=='Aで　ゾーマの　さいごのことばをきく'){
          s.goal='Aで　ゾーマの　さいごのことばをきく';emit();
        }
        const btn=inputs.shift();if(btn)input(btn);return;
      }
      if(townCut){
        // The stairs hide the map change: fade out, original-length black
        // pause, then reveal the small ground-floor room before walking.
        townCut.age++;
        if(townCut.age===108)startTown();
        if(townCut.age<125){inputs.length=0;return;}
        townCut=null;
      }
      // The original attempts a step every 128f (also turns into walls).
      // The initial trace from the bed is kept; later attempts remain collision-safe.
      if(s.room==='upstairs'&&s.flags.wake&&s.mode==='walk'){
        if(++elderAge>=81&&(elderAge-81)%128===0&&elderTarget===null){
          const route=['right','right','up','right','right','up','left','left','up','down','left','down','up','down'];
          const dir=route[elderStep++%route.length], [dx,dy]=D[dir];
          const x=elderX/16+dx,y=elderY/16+dy;elderDir=dir;
          if(walkable(x,y)&&!(s.x===x&&s.y===y)&&!(walk?.x===x&&walk?.y===y)&&!residents?.block(x,y,residentVisible))
            elderTarget=[x*16,y*16];
        }
        if(elderTarget){
          elderX+=Math.sign(elderTarget[0]-elderX);elderY+=Math.sign(elderTarget[1]-elderY);
          if(elderTarget[0]===elderX&&elderTarget[1]===elderY)elderTarget=null;
        }
      }
      if(dlg) {
        dlg.age++;
        const queuedCue=dlg.pages[s.page];if(queuedCue?.cueAt===dlg.age&&queuedCue.cue){const pageDialog=dlg,pending=sound(queuedCue.cue);if(queuedCue.waitAudio&&pending?.then){pageDialog.audioPending=true;Promise.resolve(pending).then(()=>pageDialog.audioPending=false,()=>pageDialog.audioPending=false);}}
        if(!innWallet&&s.event==='innOffer'&&dlg.pages[s.page]?.choice&&(mainReveal?.remainingFrames?.()??(readyDialogue()?0:Infinity))<=4){innWallet=true;emit();}
        revealWithSpeech(mainReveal,s.event!=='story'&&introVisual().text&&((s.quest.f60b7||0)&32)===0,dlg.voiceCarry,dlg.pages[s.page]?.rows);
        if(s.event==='assaram:reveal'&&dlg.age===16){assaram.stage='shown';assaram.father={x:7,y:3,dir:'right'};s.x=8;s.y=3;s.dir='left';fieldPartyVisual?.reset?.(s,displayParty());emit();}
        if(!dlg.questionSound&&dlg.pages[s.page]?.choice&&
           (mainReveal?.remainingFrames?.()??(readyDialogue()?0:Infinity))<=4){
          dlg.questionSound=true;sound('question');
        }
        if(dlg.readyAge===null&&readyDialogue()){dlg.readyAge=dlg.age;dlg.holdAtReady=heldConfirm();}
        const p=dlg.pages[s.page];
        const scripted=openingAuto(s.event,s.page);
        if(p.warpAt?dlg.age>=p.warpAt:scripted?dlg.age>=scripted:autoDialogue(p)&&dlg.age>maxChars(p)*1.35+(p.autoFrames||45))advance();
      }
      if(walk&&(!walk.olivia||s.mode==='walk')){
        const dash=dashSources.size>0&&canDash()&&!walk.forced&&!walk.arena&&!walk.olivia&&!walk.flight&&!walk.boatExit&&!rockMove;
        walk.n=Math.min(16,walk.n+(dash?2:1));
        if(walk.n===16){
          if(sequence?.hd){
            const q=sequence;q.actor.x+=q.mx;q.actor.y+=q.my;q.mx=q.my=0;q.previousDir=null;
            if(q.tag==='mother'&&q.index===4)q.hold=38;
            if(q.tag==='wakeWalk'&&q.index===q.hd.length){q.actor.phase=0;q.hold=14;}
          }
          if(sequence?.escort)samanaoEscort?.actors.forEach(a=>{a.x+=a.dx||0;a.y+=a.dy||0;a.dx=a.dy=0;});
          const prev=[s.x,s.y],{forced,flight,land,olivia:drift}=walk;s.x=walk.x;s.y=walk.y;walk=null;rockMove=null;
          if((worldLayer(s.room)||globalThis.DQ3WorldMap?.extra(s.room))&&!comparisonOnly&&!s.checkpoint&&!abyssEpilogueScene)globalThis.DQ3WorldMap?.survey(s.quest,s.room,s.x,s.y);
          if(shoutReuse>0&&!flight&&!s.aboard)shoutReuse--;
          if(drift){s.quest.boat={room:'surface',x:s.x,y:s.y,dir:s.dir};if(olivia&&++olivia.i>=olivia.push.length){olivia=null;s.goal='ふねは　おしもどされた';clearInputs();}}
          else if(flight){if(land)toggleFlight();}
          else if(forced&&sequence?.tag==='samanao-escort'){if(s.x!==prev[0]||s.y!==prev[1])fieldPartyVisual?.step?.(s,displayParty());}
          else if(!forced){
            const countRepel=worldLayer(s.room)&&s.repelSteps>0;
            const countSneak=extraFieldOn()&&!s.aboard&&s.sneakSteps>0;
            if(s.remuolSteps>0){s.remuolSteps--;if(!s.remuolSteps){s.remuolFade=true;s.edinInvisible=false;sound('fc-spell-cast');}}
            const staffExpired=!!staffForm&&--staffForm.steps<=0;
            if(staffExpired)staffForm=null;
            fieldPartyVisual?.step?.(s,displayParty());
            if(s.complete&&!s.aboard&&!primordialNoMagic()){
              const party=fieldParty(),phases={},previous=s.medalBikiniSteps||{};let healed=false;
              for(const a of party){
                if(a.hp<=0)continue;
                if(a.equipment.includes('めがみのゆびわ')){
                  const key=a.id+':mp',step=((previous[key]||0)+1)%(worldLayer(s.room)?4:8);phases[key]=step;
                  if(step===0&&a.mp<a.maxMp){a.mp++;healed=true;}
                }
                if(a.equipment.includes('いのちのゆびわ')||a.equipment.includes('ひかりのよろい')){
                  if(a.hp<a.maxHp){a.hp++;healed=true;}
                  continue;
                }
                if(!a.equipment.includes('しんぴのビキニ'))continue;
                const step=((previous[a.id]||0)+1)%5;
                phases[a.id]=step;
                if(step===0&&a.hp<a.maxHp){a.hp++;healed=true;}
              }
              s.medalBikiniSteps=phases;
              if(healed)applyFieldParty(party);
            }
            changeForStep(prev);
            if(countRepel&&s.repelSteps>0)s.repelSteps--;
            if(countSneak&&s.sneakSteps>0)s.sneakSteps--;
            if(s.remuolFade&&s.mode==='walk'){s.remuolFade=false;const used=s.remuolSource==='herb'?'きえさりそう':'レムオル';s.remuolSource=null;fieldNotice([used+'の　ききめが　なくなった！']);}
            // Rev0A message 431; do not overwrite a map transition or another event.
            else if(staffExpired&&s.mode==='walk'&&!screenCut&&!walk&&!dlg&&!sequence)fieldNotice(['へんげのつえの　こうかが','なくなった。']);
          }
          emit();
        }
      }
      if(boatTransit)return;
      if(!dlg&&!sequence&&!townCut&&s.mode==='walk')residents?.tick(s,walk,residentVisible);
      if(sequence&&!walk&&!dlg)nextAuto();
      if(floorFlash&&frame<floorFlash.nextStep)return;
      const b=inputs.shift();
      if(b){input(b);return;}
      // Original normal Talk acknowledges a held A or B once the text finishes.
      // This applies only to manually paged prose; never select a choice or open a menu.
      if(dlg&&manualDialogue(dlg.pages[s.page])&&heldDialogueReady()){
        advance(undefined,true);return;
      }
      if(s.mode==='walk'&&!walk){
        if(olivia){
          const at=olivia.push[olivia.i];
          if(at)walk={x:at[0],y:at[1],n:0,olivia:true};
          return;
        }
        if(airborne()){startFlightStep();return;}
        const bs=[...held].filter(([k,b])=>D[b]&&!stairSources.has(k)).map(([,b])=>b);if(bs.length)input(bs[bs.length-1]);
      }
    }
    let fieldInk=null;
    const fieldTintCtx={fillRect:(...r)=>c.fillRect(...r),set fillStyle(v){c.fillStyle=v==='#fff'&&fieldInk?fieldInk:v;}};
    function drawTile(n,x,y){gfx.drawTile?.(fieldInk?fieldTintCtx:c,n,x,y);}
    function nativeText(line,x,y,separateVoicing=false){
      let offset=0;
      for(const ch of String(line).replaceAll('ラーのかがみ\u2060','ラーのかがみ')){
        const alphabet=String(gfx.alphabet||text.fontAlphabet||'');
        // Native マーリン uses the same CHR mask for リ and り.
        const alias=k=>k==='リ'?'り':k==='ヘ'?'へ':k;
        let glyph=gfx.glyphId?.(alias(ch))??alphabet.indexOf(alias(ch));
        if((glyph<0||separateVoicing)&&offset>=0){
          const decomposed=ch.normalize('NFD');
          if(decomposed.length===2&&['\u3099','\u309a'].includes(decomposed[1])){
            glyph=alphabet.indexOf(alias(decomposed[0]));
            if(glyph>=0)drawTile(decomposed[1]==='\u3099'?106:107,x+offset,y-8);
          }
        }
        if(glyph>=0&&gfx.drawTile)drawTile(glyph,x+offset,y);
        else if(ch!==' '&&ch!=='　'){
          c.font='8px monospace';c.fillStyle=fieldInk||whiten;c.textBaseline='top';c.fillText(ch,x+offset,y);
        }
        offset+=8;
      }
    }
    function windowBox(x,y,w,h,title){
      if(gfx.drawWindow){gfx.drawWindow(fieldInk?fieldTintCtx:c,x,y,w,h,{title:typeof title==='string'?title.replaceAll('リ','り').replaceAll('ヘ','へ'):title});return;}
      c.fillStyle='#000';c.fillRect(x+1,y+1,w-2,h-2);
      c.strokeStyle=fieldInk||whiten;c.lineWidth=2;c.strokeRect(x+2,y+2,w-4,h-4);
    }
    function tri(x,y,dir){
      c.fillStyle=fieldInk||whiten;
      if(dir==='right')for(let z=0;z<4;z++)c.fillRect(x+z,y+z,1,7-z*2);
      else for(let z=0;z<4;z++)c.fillRect(x+z,y+z,7-z*2,1);
    }
    function message(){
      const p=dlg.pages[s.page],show=visibleChars();
      // FC narration and the mother's wake-up call share the normal lower
      // four-row dialogue window. Start the call below the completed narration;
      // when its third line begins, scroll both completed narration rows away.
      const messageY=144,textY=messageY+16;
      windowBox(48,messageY,160,80);
      const drawStory=(plan,scroll=0,completed=false)=>{
        for(const w of plan.writes){
          if(!completed&&!opt.fastText&&dlg.age<w.age)break;
          if(w.row<scroll)continue;
          const x=56+w.x*8,y=textY+(w.row-scroll)*16;
          if(w.accent)drawTile(w.accent==='\u3099'?106:107,x,y-8);
          else if(w.ch==='゛'||w.ch==='゜')drawTile(w.ch==='゛'?108:109,x,y);
          else nativeText(w.ch,x,y);
        }
      };
      const visible=p.rows?.length&&gfx.drawTile?null:(mainReveal?.lines()??(p.lines||[]).map((line,i)=>Array.from(line).slice(0,Math.max(0,show-i*18)).join('')));
      const drawPage=(offset=0,clip=false)=>{
        if(p.rows?.length&&gfx.drawTile){
          for(let row=0;row<p.rows.length;row++){
            const r=row+offset,hex=p.rows[row];
            if(!hex||clip&&(r<0||r>3))continue;
            for(let x=0;x<18;x++){
              if(row*18+x>=show)continue;
              const a=parseInt(hex.slice(x*2,x*2+2),16),b=parseInt(hex.slice(36+x*2,38+x*2),16);
              if(Number.isFinite(a))drawTile(a,56+x*8,textY-8+r*16);
              if(Number.isFinite(b)&&b!==115)drawTile(b,56+x*8,textY+r*16);
            }
          }
        }else visible.forEach((line,i)=>{const r=i+offset;if(!clip||r>=0&&r<4)nativeText(line,56,textY+r*16);});
      };
      if(s.event==='story'&&dlg.nativeStory)drawStory(dlg.nativeStory);
      else if(s.event==='wake'&&s.page===0&&dlg.introCarry){
        const scroll=(visible?!!visible[2]?.length:show>36)?2:0;
        drawStory(dlg.introCarry,scroll,true);drawPage(2-scroll,true);
      }else drawPage();
      if(p.choice&&(mainReveal?.done()??show>=maxChars(p))){
        windowBox(160,48,48,48);
        nativeText('はい',176,64);nativeText('いいえ',176,80);
        drawTile(114,168,64+dlg.choice*16);
      }
      const marker=p.blink??s.page+1<dlg.pages.length;
      if(!restCut&&readyDialogue()&&marker&&manualDialogue(p)&&(opt.fastText?p.nextMark:Math.floor((dlg.age-(dlg.readyAge??dlg.age))/16)%2===0)){
        const y=Math.min(messageY+72,textY+16*(p.lines?.length||3));
        if(gfx.drawTile)drawTile(115,128,y);else tri(128,y+2,'down');
      }
    }
    function drawGuild(){
      if(s.mode!=='guild'||!guild)return;
      const v=guild.view(), msg=globalThis.DQ3Party.WINDOWS.dialogue;
      if(v.lines.length){
        windowBox(msg.x,msg.y,msg.w,msg.h);
        panelLines(v).slice(0,4).forEach((line,i)=>nativeText(line,msg.x+8,msg.y+16+16*i));
      }
      if(v.choices.length&&panelDone()){
        const {x,y,w,h}=v.window;
        windowBox(x,y,w,h);
        const limit=Math.floor((h-16)/16);
        const paged=['join','list'].includes(v.mode)&&v.choices.length>limit;
        const offset=paged?Math.floor(v.cursor/limit)*limit:Math.max(0,v.cursor-limit+1);
        if(paged){const page=fullWidth(Math.floor(offset/limit)+1)+'/'+fullWidth(Math.ceil(v.choices.length/limit));nativeText(page,x+w-8-page.length*8,y-4);}
        for(let i=offset;i<Math.min(v.choices.length,offset+limit);i++){
          const q=v.choices[i], yy=y+16+(i-offset)*16;
          nativeText(q.label,x+16,yy);
          if(q.jobLabel&&w>=160)nativeText(q.jobLabel,x+96,yy);
          if(i===v.cursor)drawTile(114,x+8,yy);
        }
      }
      if(v.mode==='detail'&&v.character){
        const {x,y,w,h}=v.window,n=v.character,t=n.stats;
        windowBox(x,y,w,h,n.name);
        [
          globalThis.DQ3Party.JOBS[n.job]+'　ＬＶ '+n.level,'ちから　'+t.str,'すばやさ　'+t.agi,'たいりょく　'+t.vit,
          'かしこさ　'+t.int,'うんのよさ　'+t.luck,'ＨＰ '+t.hp+'／'+t.maxHp,'ＭＰ '+t.mp+'／'+t.maxMp,
          'こうげき　'+t.attack,'しゅび　'+t.defense
        ].forEach((line,i)=>nativeText(line,x+16,y+16+i*16));
      }
    }
    function drawRegistration(){
      if(s.mode!=='registration'||!registration)return;
      const v=registration.view();
      for(const q of v.layout){
        if(!panelDone()&&!['dialogue','verifyPrompt','stats','seedRemaining','seedStats','seedItems','seedMessage'].includes(q.kind))continue;
        const {x,y,w,h}=q;
        windowBox(x,y,w,h);
        if(q.kind==='seedRemaining'){
          nativeText('あと　'+fullWidth(v.remaining)+'かい',x+16,y+16);
        }else if(q.kind==='seedStats'&&v.character){
          const a=v.character,t=a.stats;
          nativeText(a.name,x+8,y+16);
          nativeText(globalThis.DQ3Party.JOBS[a.job],x+8,y+32);
          [['ちから',t.str],['すばやさ',t.agi],['たいりょく',t.vit],['かしこさ',t.int],
           ['うんのよさ',t.luck],['さいだいＨＰ',t.maxHp],['さいだいＭＰ',t.maxMp],
           ['こうげき',t.attack],['しゅび',t.defense]].forEach(([label,value],i)=>{
            const d=fullWidth(value); nativeText(label,x+8,y+48+12*i);
            nativeText(d,x+w-8-8*d.length,y+48+12*i);
           });
        }else if(q.kind==='seedMessage'){
          panelLines(v).slice(0,1).forEach(line=>nativeText(line,x+8,y+16));
        }else if(q.kind==='dialogue'||q.kind==='verifyPrompt'){
          panelLines(v).slice(0,3).forEach((line,i)=>nativeText(line,x+8,y+16+16*i));
        }else if(q.kind==='name'){
          nativeText('なまえ',x+8,y+16);nativeText(v.name||'',x+48,y+16);
        }else if(q.kind==='kana'){
          (v.cells||[]).forEach((cell,i)=>{
            const xx=x+16+16*cell.col,yy=y+16+16*cell.row;
            nativeText(cell.label,xx,yy);if(v.mode==='name'&&i===v.gridCursor)drawTile(114,xx-8,yy);
          });
        }else if(q.kind==='stats'&&v.character){
          const n=v.character,t=n.stats;
          [n.name,'ＬＶ　１', 'ちから　'+t.str,'すばやさ　'+t.agi,'たいりょく　'+t.vit,'かしこさ　'+t.int,
            'うんのよさ　'+t.luck,'ＨＰ '+t.hp,'ＭＰ '+t.mp].forEach((line,i)=>nativeText(line,x+16,y+16+i*16));
        }else{
          const active=(q.kind==='jobs'&&v.mode==='job')||(q.kind==='sex'&&v.mode==='sex')||['yesNo','verifyYesNo','roster','seedItems'].includes(q.kind);
          let choices=(q.kind==='jobs'&&!active&&v.job)?[{label:globalThis.DQ3Party.JOBS[v.job]}]:v.choices;
          const pitch=q.pitch??16,cap=Math.max(1,Math.floor((h-16)/pitch)),off=active?Math.max(0,v.cursor-cap+1):0;
          choices.slice(off,off+cap).forEach((row,i)=>{
            const yy=y+16+i*pitch;nativeText(row.label,x+16,yy);if(active&&i+off===v.cursor)drawTile(114,x+8,yy);
          });
        }
      }
    }
    function drawMenus(){
      if(fieldPanel?.kind==='worldMap'){fieldPanel.api.draw();return;}
      if(fieldPanel?.kind==='medalVendor'){fieldPanel.api.draw(c,fieldPaint());return;}
      if(['arena','romaria-slot','endor-poker','endor-counter','kazave-seeds','pachisi','shinryu-wishes','cycle-hints'].includes(fieldPanel?.kind)){fieldPanel.api.draw();return;}
      if(['settings','bookshop'].includes(fieldPanel?.kind)){fieldPanel.api.draw(fieldPaint());return;}
      const retained=dlg?.fieldCommand?.room===s.room&&!sequence&&!screenCut&&!innCut&&!restCut&&!chapterCut&&!lateCut&&!shop&&!itemPanel;
      if(s.mode!=='menu'&&!fieldPanel&&!retained&&!s.event?.startsWith('isisPrayer:')&&!crownCommandNotice())return;
      if(['nativeShop','church','dama','vault'].includes(fieldPanel?.kind)){
       const v=fieldPanel.api.view(),h=fieldPaint();
       if(fieldPanel.kind==='church'){
        windowBox(48,16,96,64,'コマンド');MENU.forEach((t,i)=>nativeText(t,64+(i%2)*40,32+Math.floor(i/2)*16));
        h.cursor(56,32);
       }
       fieldPanel.api.draw({...h,box:windowBox,sign:(k,x,y)=>{c.fillStyle='#fff';c.fillRect(x+1,y+3,5,1);if(k==='＋')c.fillRect(x+3,y+1,1,5);}},{lines:panelLines(v),revealChoices:panelDone()});return;
      }
      windowBox(48,16,96,64,'コマンド');
      MENU.forEach((t,i)=>nativeText(t,64+(i%2)*40,32+Math.floor(i/2)*16));
      if(gfx.drawTile)drawTile(114,56+(menu%2)*40,32+Math.floor(menu/2)*16);
      else tri(56+(menu%2)*40,32+Math.floor(menu/2)*16,'right');
      const rows=fieldParty(), helpers=fieldPaint();
      const status=globalThis.DQ3FieldStatus;
      if(status?.drawHud)status.drawHud(c,helpers,rows);
      else {
        const x=[0,160,128,80,48][rows.length];windowBox(x,160,224-x,64);
        rows.forEach((a,i)=>{const cx=x+(rows.length===1?16:8)+40*i;
         nativeText(a.name,cx,160);nativeText('H'+fullWidth(a.hp),cx,176);
         nativeText('M'+fullWidth(a.mp),cx,192);nativeText('ゆ'+fullWidth(a.level),cx,208);
        });
      }
      if(fieldPanel&&['items','equip'].includes(fieldPanel.kind))fieldPanel.api.draw?.({...helpers,box:windowBox});
      else fieldPanel?.api?.draw?.(c,helpers);
    }
    function sprite(key,dir,phase,x,y){
      if(key==='ship'){globalThis.DQ3Boat?.draw(c,dir,phase,x,y+4);return;}
      if(globalThis.DQ3PartyField?.draw(c,{sprite:key,dir,phase},x,y))return;
      if(gfx.drawSprite){gfx.drawSprite(c,key,dir,phase,x,y);return;}
      if(key!=='hero')return;
      c.fillStyle='#08aefc';c.fillRect(x+4,y+5,8,10);
      c.fillStyle='#fcc488';c.fillRect(x+5,y+2,6,6);
    }
    // FC background palette entries shared with the window ink are exact
    // white by day and #3cabff by night (measured on surface and native
    // town atlases). Other map colors, including blue water and sprites,
    // must not change. Cache the rendered atlas, not a per-frame readback.
    const dangerTerrainCache=new Map();
    function dangerTerrainImage(rec,ink){
      const img=rec?.image,src=rec?.src||'';
      if(!img||!ink||!(/^(?:surface|lower|town|castle|king|upstairs|registration|r\d+)$/.test(s.room)))return img;
      const key=src+'\0'+ink;
      if(dangerTerrainCache.has(key))return dangerTerrainCache.get(key);
      try{
        const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
        if(!w||!h)return img;
        const off=document.createElement('canvas');if(!off||off===canvas)return img;
        off.width=w;off.height=h;
        const target=off.getContext('2d');if(!target)return img;
        target.drawImage(img,0,0);
        const pixels=target.getImageData(0,0,w,h),d=pixels.data;
        const night=/-(?:night|midnight|predawn)\.png/.test(src);
        const from=night?[60,171,255]:[255,255,255],to=[1,3,5].map(i=>parseInt(ink.slice(i,i+2),16));
        let changed=false;
        for(let i=0;i<d.length;i+=4){
          if(!d[i+3]||d[i]!==from[0]||d[i+1]!==from[1]||d[i+2]!==from[2])continue;
          // Surface tile 24 is an independently white tile: its white
          // stays white even in the native midnight atlas.
          if(/surface-atlas/.test(src)&&!night){const j=i/4,x=j%w,y=Math.floor(j/w);if(x<16&&y>=48&&y<64)continue;}
          d[i]=to[0];d[i+1]=to[1];d[i+2]=to[2];changed=true;
        }
        if(changed)target.putImageData(pixels,0,0);
        const result=changed?off:img;
        if(dangerTerrainCache.size>=12)dangerTerrainCache.delete(dangerTerrainCache.keys().next().value);
        dangerTerrainCache.set(key,result);return result;
      }catch{return img;}
    }
    function fieldConditionInk(rows){
      const dead=rows.some(r=>globalThis.DQ3PartyField?.down(r));
      const danger=globalThis.DQ3_BATTLE_STATUS?.danger?.(rows);
      return addonDanger&&danger?'#f84c48':dead?'#f7b400':danger?'#2bf403':null;
    }
    function draw(){
      syncPanel();
      if(screenCut?.kind==='atlantisRise'||screenCut?.kind==='atlantisFall'){
        const paint=screenCut.kind==='atlantisFall'?rift.paintAtlantisFall:rift.paintAtlantisRise;
        paint(c,bitmap('./assets/surface-atlas.png')?.image,screenCut.age,reducedMotion);return;
      }
      const effect=screenCut&&transitionFx.plan(screenCut.kind,screenCut.age,reducedMotion);
      if(effect&&effect.scene!=='new'){
        if(effect.scene==='old'&&screenCut.old)transitionFx.paintOld(c,screenCut.old,effect);
        else {c.fillStyle='#000';c.fillRect(0,0,256,240);}
        transitionFx.paint(c,effect);return;
      }
      if(battle){battle.draw(c,gfx);if(effect)transitionFx.paint(c,effect);return;}
      const sceneLook=introVisual();
      const frameParty=fieldParty(),conditionInk=fieldConditionInk(frameParty);
      const palette=sceneLook.world?paletteBitmap(visibleBase(),true):null;
      const terrain=palette?.usable;
      if(terrain&&terrain.state!=='ready'){
        notice(palette.current.state);
        // A cut can hold its already dark interval; a direct scene change
        // leaves the previously drawn frame intact until the destination loads.
        if(effect){c.fillStyle='#000';c.fillRect(0,0,256,240);}
        return;
      }
      c.fillStyle='#000';c.fillRect(0,0,256,240);
      if(sceneLook.world){
        const elapsedWalk=walk?.arena?walk.n-16:(walk?.n||0);
        const dx=walk?(walk.dx??walk.x-s.x)*elapsedWalk:0,dy=walk?(walk.dy??walk.y-s.y)*elapsedWalk:0;
        const px=s.x*16+dx,py=s.y*16+dy;
        const camx=px-128,camy=py-112;
        const motherBlend=s.room==='town'&&sequence?.tag==='mother'&&sequence.index===4&&sequence.hold>16;
        const interior=motherBlend?dangerTerrainImage(paletteBitmap(maps.town?.interiorImage,true).usable,conditionInk):null;
        const bg=dangerTerrainImage(terrain,conditionInk);
        const bx=-camx-(room().pad||0),by=-camy-(room().pad||0);
        if(interior&&motherBlend){
          c.drawImage(interior,bx,by);
          if(bg){c.globalAlpha=(38-sequence.hold)/22;c.drawImage(bg,bx,by);c.globalAlpha=1;}
        } else if(bg&&!luidaInside()&&!campaign?.rooms[s.room]&&roofView()?.zone&&nativeData()?.image)
          globalThis.DQ3Interiors?.paint(c,bg,roofView(),camx,camy,nativeTile);
        else if(bg&&campaign?.rooms[s.room]){
          const loot=globalThis.DQ3ExplorationLoot,chip=loot?.inRoom(s.room)?bitmap(loot.chestAtlas)?.image:null;
          campaign.draw(c,bg,s.room,camx,camy,s.quest,s,chip);
        }
        else if(bg&&roadShrine?.rooms[s.room])roadShrine.draw(c,bg,camx,camy,s.room,pachisiClaims(),nativeColorNight());
        else if(bg&&worldLayer(s.room)){
          const grid=s.room==='lower'?lowerWorld:ext?.surface;
          grid?.draw(c,bg,camx,camy,(x,y)=>fieldTile(s.room,x,y));
          if(screenCut?.kind==='shoalRise'&&s.room==='surface'&&!(s.quest.f60b6&4)&&!reducedMotion){
            // Authored, brief emergence with the existing FC shrine atlas chip.
            // Exact Rev0A raster timing is not asserted.
            const h=Math.min(16,Math.max(0,Math.floor(screenCut.age/2)));
            const [dx,dy]=wrapDelta(s.room,162-px/16,58-py/16);
            if(h)c.drawImage(bg,5*16,2*16,16,h,128+dx*16,112+dy*16+16-h,16,h);
          }
        }
        else if(bg)c.drawImage(bg,bx,by);
        if(!comparisonOnly&&s.room==='surface'&&globalThis.DQ3WorldTree?.unlocked(s.quest)){
          const [tx,ty]=globalThis.DQ3WorldTree.entry;
          const [mdx,mdy]=wrapDelta(s.room,tx-px/16,ty-py/16);
          const x=128+mdx*16,y=112+mdy*16;
          if(x>-16&&x<256&&y>-16&&y<240){
            const marker=bitmap('./assets/world-tree-atlas'+(nativeColorNight('surface')?'-night':'')+'.png')?.image;
            if(marker)c.drawImage(marker,0,7*16,16,16,x,y,16,16);
          }
        }
        const stone=s.room===rift?.watchRooms?.r216?rift.watchStone:globalThis.DQ3TimeVaults?.stoneAt(s.room,s.quest);
        if(stone)globalThis.DQ3TimeVaults.paintStone(c,stone[0]*16-camx,stone[1]*16-camy);
        const memoryPortal=globalThis.DQ3TimeVaults?.memoryPortal(s.room,s.quest);
        if(s.room===rift?.yamatoResearch||memoryPortal){
          const p=memoryPortal||rift.yamatoPortalAt(s.room),red=bitmap('./assets/r187-atlas.png')?.image;
          if(red){const [mx,my]=wrapDelta(s.room,p[0]-px/16,p[1]-py/16);c.drawImage(red,0,12*16,16,16,128+mx*16,112+my*16,16,16);}
        }
        if(s.quest.muSueGateOpened&&(s.room==='r25'||s.room===rift?.arrival)){const p=s.room==='r25'?rift.sueGate:rift.arrivalSueGate;globalThis.DQ3ThirdWorld?.drawLight(c,p[0]*16-camx,p[1]*16-camy);}
        roadShrine?.drawEntrance?.(c,camx,camy,s);
        if(bookshop?.id===s.room)bookshop.drawShelves(c,camx,camy,nativeColorNight());
        if(ortegaArchiveVisible())
          for(const x of [4,5])bookshop?.paintShelf(c,x*16-camx,16-camy,nativeColorNight());
        if(!campaign?.rooms[s.room]){
         const changes=[...(rift?.edits(s.room,s.quest)||[]),...(globalThis.DQ3FieldKeys?.edits(s.room,s.quest)||[]),...(globalThis.DQ3Treasure?.edits(s.room,s.quest)||[])];
         if(changes.length){
          const atlas=dangerTerrainImage(paletteBitmap(nativeData()?.image,true).usable,conditionInk);
          if(atlas)for(const [x,y,raw] of changes)if(globalThis.DQ3Interiors?.shouldDraw(roofView(),x,y)!==false)c.drawImage(atlas,0,(raw&31)*16,16,16,x*16-camx,y*16-camy,16,16);
         }
        }
        if(s.room===ancient?.peaceMarket){
          // The market is below ground. Do not show the town atlas forest
          // filler outside the enclosing masonry, including view margins.
          c.fillStyle='#000';
          const left=Math.floor(camx/16),top=Math.floor(camy/16);
          for(let y=top;y<=top+15;y++)for(let x=left;x<=left+16;x++){
            if(x<2||x>28||y<2||y>17)c.fillRect(x*16-camx,y*16-camy,16,16);
          }
          const cabinet=globalThis.DQ3RomariaSlot?.cabinet;
          if(cabinet)for(let x=11;x<=15;x++)cabinet(c,x*16-camx,5*16-camy);
        }
        if(endor?.stairAt(s.room)){
          const [ex,ey]=endor.stairAt(s.room);
          endor.drawStair(c,ex*16-camx,ey*16-camy);
        }
        if(s.room==='mystery05'&&bg)hidden?.drawSpring(c,camx,camy);
        paintFloorFlash();
        if(s.room===ancient?.village&&s.event==='ancient-mera-witness'&&dlg?.pages[s.page]?.ancientFlame){
          const x=8*16-camx,y=6*16-camy,blink=(frame>>3)&1;
          c.fillStyle='#bc1900';c.fillRect(x+4,y+6,8,8);c.fillRect(x+6,y+2+blink*2,4,6);
          c.fillStyle='#f7b400';c.fillRect(x+6,y+7,4,6);c.fillRect(x+7,y+4+blink,2,4);
          c.fillStyle='#ffffff';c.fillRect(x+7,y+10,2,3);
        }
        if(fieldGlow?.room===s.room&&frame<fieldGlow.until&&Math.floor(frame/12)%2===0){
          const visible=globalThis.DQ3ThiefField?.markers(s.room,s.quest)||[];
          for(const p of fieldGlow.points){
            if(!visible.some(a=>a.x===p.x&&a.y===p.y)||!globalThis.DQ3Interiors?.visible(roofView(),p))continue;
            const x=p.x*16-camx+8,y=p.y*16-camy+6;
            if(x<12||x>=252||y<4||y>=236)continue;
            c.fillStyle='#ffd17d';c.fillRect(x-3,y,7,1);c.fillRect(x,y-3,1,7);
            c.fillStyle='#ffffff';c.fillRect(x-1,y-1,3,3);
          }
        }
        // The FC banquet reference temporarily darkens the throne-room
        // background and shifts its red carpet toward orange while Zoma
        // speaks. Keep actors and UI on their ordinary palettes; this is
        // independent of the party's HP and has no flashing or saved flag.
        if(dlg&&s.event==='quest:1656'&&['king','r71'].includes(s.room)){
          const image=c.getImageData(0,0,256,240),data=image.data;
          for(let i=0;i<data.length;i+=4){
            const r=data[i],g=data[i+1],b=data[i+2],warm=r>g*1.25&&r>b*1.25;
            data[i]=r*(warm?.82:.81);
            data[i+1]=g*(warm?.80:.81);
            data[i+2]=b*(warm?(r>190?.20:.50):.90);
          }
          c.putImageData(image,0,0);
        }
        const people=npcs().filter(n=>campaign?.actorOnDisplayPlane?.(s.room,n,s.quest,s)!==false&&
          !(screenCut?.kind==='samanaoMirror'&&s.room==='r98'&&n.slot===1&&!transitionFx.samanaoMirrorVisible(screenCut.age,reducedMotion))).map(n=>({...n,key:n.sprite||n.id||n.type}));
        // The future is glimpsed through original-size sprites, not a close-up of a hand.
        if(abyssEpilogueScene==='ishi'&&s.page>=1)people.push({key:'allstar:allstar-11-0',x:7,y:7,dir:'down',phase:0});

        for(const rescue of fieldRescueActors())people.push({...rescue,key:'field-rescue-'+rescue.id});
        const rescueKeeper=fieldRescueKeeper();if(rescueKeeper)people.push({...rescueKeeper,key:rescueKeeper.sprite});
        if(s.room===rift?.continent&&s.quest.muRamiaCalled&&!ancientFlight()&&s.quest.muRamiaPark)people.push({key:'ramia:flight',x:s.quest.muRamiaPark[0],y:s.quest.muRamiaPark[1],dir:'down'});
        // The native resident slot is already the egg; keep its collision
        // before birth and never paint a duplicate dynamic egg sprite.
        if(s.room==='r37'||s.room==='surface')for(const a of ramia?.actors(s.quest.ramia,s.room)||[])if(!['priestess','egg'].includes(a.kind))people.push({...a,key:'ramia:'+a.kind});
        // The ghost patrol advances on the completed sailing tile. Preview
        // that exact move while the player's ship scrolls, using its direction.
        const ghostPlan=s.room==='surface'&&s.aboard&&walk&&!walk.forced&&!walk.flight&&!walk.olivia&&!walk.boatExit&&waterAt('surface',walk.x,walk.y)
          ?ghost?.next({...s,x:walk.x,y:walk.y},(x,y)=>waterAt('surface',x,y)):null;
        const haunted=s.room==='surface'?ghost?.pose(s.quest,ghostPlan,(walk?.n||0)/16):null;
        if(haunted)people.push({key:'ghostShip',...haunted});
        const boat=liveBoat();
        if((!s.aboard||walk?.boatExit)&&boat?.room===s.room)people.push({key:'ship',x:boat.x,y:boat.y,dir:boat.dir});
        const roster=globalThis.DQ3PartyField?.order(frameParty)||frameParty,lead=roster[0];
        const hideFallParty=screenCut?.kind==='najimi-fall'&&screenCut.age>=17&&s.room!=='surface';
        const heroLook=s.flags.travelClothes&&gfx.heroTravel?'heroTravel':'hero';
        const leadSprite=globalThis.DQ3PartyField?.spriteFor(lead);
        const disguise=(key)=>key==='coffin'?key:staffForm?.form[1]||key;
        const leadKey=s.quest.crownKing?'r74actor5':disguise((lead?.id!=='hero'||leadSprite!=='hero')&&leadSprite||
          heroLook);
        if(!abyssEpilogueScene&&!hideFallParty&&!airborne()&&!s.aboard&&!boatTransit&&roster.length>1&&!fieldInvisible()){
          const tail=fieldPartyVisual?.view?.(s,walk?.escortWait?0:(walk?.n||0)/16,roster)||[];
          people.push(...tail.filter(v=>(!globalThis.DQ3Interiors||globalThis.DQ3Interiors.visible(roofView(),v))&&(!campaign?.usesPlayerDisplayPlane?.(s.room)||campaign.actorOnDisplayPlane(s.room,v,s.quest,s)!==false)).map(v=>({...v,key:disguise(v.id==='hero'&&v.sprite==='hero'?heroLook:v.sprite),phase:!walk&&s.mode==='walk'?Math.floor(frame/16)&1:v.phase})));
        }
        if(boatTransit&&!fieldInvisible())people.push(...boatTransitActors().map(v=>({...v,key:disguise(v.id==='hero'&&v.sprite==='hero'?heroLook:v.sprite)})));
        if(!abyssEpilogueScene&&!hideFallParty&&(!fieldInvisible()||airborne()||s.aboard))people.push({key:airborne()?'ramia:flight':s.aboard&&!walk?.boatExit?'ship':leadKey,x:px/16,y:py/16,dir:s.dir});
        people.sort((a,b)=>wrapDelta(s.room,0,a.y-py/16)[1]-wrapDelta(s.room,0,b.y-py/16)[1]);
        const phase=s.room==='upstairs'&&!s.flags.wake&&!sequence?.mx&&!sequence?.my?0:walk?Math.floor((frame+12)/16)%2:Math.floor(frame/16)%2;
        for(const n of people){
          if(n.hidden||!n.key||!Number.isFinite(n.x)||!Number.isFinite(n.y))continue;
          const [mdx,mdy]=wrapDelta(s.room,n.x-px/16,n.y-py/16);
          let x=128+mdx*16,y=108+mdy*16;
          if(x>=-16&&x<256&&y>=-16&&y<240){
            if(n.stoneBody&&rift?.paintYamatoStone(c,x,y)){}
            else if(n.heartEcho){c.save();c.globalAlpha=.56;sprite(n.key,n.dir||'down',n.walk?(n.phase??0):0,x,y);c.restore();}
            else if(Number.isInteger(n.endorSprite)){
              const a=bitmap('./assets/dq4-endor-actors-walk.png');
              const pose=endor?.walkPose(n.dir,n.walk?(n.phase??0):phase)??0;
              if(a?.state==='ready')c.drawImage(a.image,n.endorSprite*16,pose,16,16,x,y,16,16);
              else{
                const still=bitmap('./assets/dq4-endor-actors.png');
                if(still?.state==='ready')c.drawImage(still.image,n.endorSprite*16,0,16,16,x,y,16,16);
                else sprite('r72actor6',n.dir||'down',phase,x,y);
              }
            }
            else if(n.key.startsWith('rift-field-'))rift?.fieldSprite(c,n.key,x,y);
            else if(n.key==='nizelpha-field')nizelpha?.fieldSprite(c,x,y);
            else if(n.key==='zoma-abyss-field')abyss?.fieldSprite(c,x,y);
            else if(n.key==='shinryu-field')tower?.fieldSprite(c,x,y);
            else if(n.key==='zenith-guardian-field')globalThis.DQ3WorldTree?.drawGuardian(c,x,y,true);
            else if(n.key==='dark-dream-field')ice?.drawDream(c,x-7,y-9,30);
            else if(n.key==='grandragon-field')tower?.drawArt(c,globalThis.DQ3GbcMedalArt?.preview(ice.name),x-6,y-7,28);
            else if(n.key.startsWith('field-rescue-'))globalThis.DQ3FieldRescue.draw(c,x,y,n.key==='field-rescue-slime'?undefined:n.id);
            else if(n.key.startsWith('ramia:'))globalThis.DQ3RamiaArt?.draw(c,n.key.slice(6),n.dir||'down',n.phase??phase,x,y);
            else if(n.key==='ghostShip')globalThis.DQ3Boat?.draw(c,n.dir||'down',phase,Math.round(x),Math.round(y),['','#d8dcfa','#f6f6ff','#6a5293']);
            else sprite(n.key,n.dir||'down',n.sleeping?0:n.phase??phase,x,y);
          }
        }
        if(screenCut?.kind==='raMirrorLight'&&s.room==='muSite-pharao'){
          const age=screenCut.age,end=transitionFx.arrival('raMirrorLight',reducedMotion);
          if(age<end){
            const x=5*16-camx+8,y=8*16-camy-3-Math.floor(age/12);
            const size=Math.max(1,5-Math.floor(Math.max(0,age-14)/6));
            c.fillStyle='#f7b400';c.fillRect(x-size,y-size,size*2+1,size*2+1);
            c.fillStyle='#000000';if(size>1)c.fillRect(x-size+1,y-size+1,size*2-1,size*2-1);
            c.fillStyle='#ffffff';c.fillRect(x-size-2,y,2*size+5,1);c.fillRect(x,y-size-2,1,2*size+5);
          }
        }
        // Points of hope are tiny native-palette lights: the visions do not alter
        // the battle actors, terrain collision, or the player's saved location.
        if(hopeVision&&abyssEpilogueScene==='hope'&&hopeVision.phase==='after'&&Math.floor(frame/24)%2===0){
          for(const [tx,ty] of hopeVision.light||[]){
            const x=tx*16-camx+8,y=ty*16-camy-4;
            if(x<10||x>250||y<4||y>232)continue;
            c.fillStyle='#ffd17d';c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5);
            c.fillStyle='#ffffff';c.fillRect(x,y,1,1);
          }
        }
        // Infant's swaddling is only a tiny native-scale field prop, not a portrait.
        if(abyssEpilogueScene==='ishi'&&s.page===0){
          const bx=7*16-camx+4,by=7*16-camy+5;
          c.fillStyle='#a86818';c.fillRect(bx-1,by+4,10,3);
          c.fillStyle='#f6f6ff';c.fillRect(bx+1,by+1,6,5);
          c.fillStyle='#ffd17d';c.fillRect(bx+2,by,3,3);
        }
        if((abyssEpilogueScene==='rosh'&&s.page>=2||abyssEpilogueScene==='ishi'&&s.page>=2)&&Math.floor(frame/24)%2===0){
          const x=(abyssEpilogueScene==='rosh'?8:7)*16-camx+8,y=(abyssEpilogueScene==='rosh'?8:7)*16-camy-8;
          c.fillStyle='#ffd17d';c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5);
          c.fillStyle='#f6f6ff';c.fillRect(x,y,1,1);
        }
        c.fillStyle='#000';c.fillRect(0,0,8,240);
      }
      fieldInk=conditionInk||(nativeColorNight()?'#3cabff':null);
      drawMenus();drawItems();drawGuild();drawRegistration();if(shop)shop.draw(c,gfx,{lines:panelLines(shop.state()),revealChoices:panelDone()});
      if(dlg&&sceneLook.text){
        if(s.event==='dark-dream-duel')ice?.drawDuel(c,s.page,dlg.age);
        else drawTravelerStatus();
        message();
      }
      if(innWallet&&sceneLook.world){const amount=fullWidth(s.gold),width=Math.max(64,24+8*amount.length);windowBox(224-width,16,width,32);nativeText('G',232-width,32);nativeText(amount,216-8*amount.length,32);}
      fieldInk=null;
      if(sealCut&&sealCut.age>420&&sealCut.age<475){
        c.fillStyle=(sealCut.age&4)?'#f8f8f8':'#080808';c.globalAlpha=.45;c.fillRect(0,0,256,240);c.globalAlpha=1;
      }
      if(innCut){
        const a=innCut.age,k=a<60?0:a<69?[.25,.64,.91][Math.floor((a-60)/3)]:a<218?1:a<227?[.91,.64,.25][Math.floor((a-218)/3)]:0;
        c.fillStyle='rgba(0,0,0,'+k+')';c.fillRect(0,0,256,240);
      }
      if(restCut){
        const {night,age,lead}=restCut,t=age-lead,up=night?180:177;
        const opacity=t<2?0:t<5?.25:t<8?.64:!night&&t<11?.91:t<up?1:t<up+3?.91:t<up+6?.64:t<up+9?.25:0;
        c.fillStyle=`rgba(0,0,0,${opacity})`;c.fillRect(0,0,256,240);
      }
      if(stairsCut){
        const opacity=Math.min(1,stairsCut.age/9);
        c.fillStyle=`rgba(0,0,0,${opacity})`;c.fillRect(0,0,256,240);
      }
      const a=townCut?.age??-1;
      if(a>=4&&a<125){
        const opacity=a<14?(a-4)/10:a<114?1:(125-a)/11;
        c.fillStyle=`rgba(0,0,0,${opacity})`;c.fillRect(0,0,256,240);
      }
      if(lateCut&&['zoma-collapse','lower-dawn','rainbow-bridge','rubiss-release'].includes(lateCut.key)){
        c.fillStyle='rgba(0,0,0,'+(0.16+0.27*Math.sin(Math.PI*lateCut.age/lateCut.frames))+')';c.fillRect(0,0,256,240);
      }
      if(s.mode==='ending'||lateCut?.key==='roto-credits'){
        if(!endingPlayer?.draw(c)){
          c.fillStyle='#000';c.fillRect(0,0,256,240);
          const last=endingPlayer?.state().mode==='failed'?bitmap('./assets/ending-card.png')?.image:null;
          if(last)c.drawImage(last,0,0,256,240);
          else nativeText('そして　でんせつが　はじまった',32,112);
        }
      }
      if(sceneLook.dark){c.fillStyle=`rgba(0,0,0,${sceneLook.dark})`;c.fillRect(0,0,256,240);}
      if(screenCut?.kind==='gaiaEruption')globalThis.DQ3GaiaEruption?.paint(c,screenCut.age,reducedMotion);
      if(effect&&screenCut.kind==='travelDoor'&&effect.wave){
        // Draw the new field normally, then use a reusable untouched copy
        // so each horizontal strip samples the correct, unwarped pixel row.
        let dest=screenCut.travelFrame;
        if(!dest){dest=document.createElement('canvas');dest.width=256;dest.height=240;screenCut.travelFrame=dest;}
        dest.getContext('2d').drawImage(canvas,0,0);
        transitionFx.paintOld(c,dest,effect);
      }
      if(effect)transitionFx.paint(c,effect);
    }
    function update(now){
      if(killed)return;
      if(clock===0)clock=now;
      if(!paused&&visibleAssetsReady()){
        elapsed+=Math.max(0,Math.min(now-clock,100));
        // An interrupted animation stays slow instead of skipping a visible
        // part of the wake-up choregraphy when the browser renders again.
        const maxSteps=s.room==='upstairs'||sequence?.hd?2:4;
        let steps=0;
        while(elapsed>=FRAME&&steps<maxSteps){tick();elapsed-=FRAME;steps++;if(!visibleAssetsReady()){elapsed=0;break;}}
        if(elapsed>=FRAME)elapsed%=FRAME;
        draw();
      } else {
        elapsed=0;
        if(screenCut&&!paused){c.fillStyle='#000';c.fillRect(0,0,256,240);}
      }
      clock=now;loop=requestAnimationFrame(update);
    }
    function reset(heroName='ああああ',starters=null,allstarUnlocked=0,allstarCycle=1,allstarSecretUnlocked=0,heroSex='male'){
      digs=0;shoutReuse=0;staffForm=null;
      assaram=null;arenaVisit=null;fieldGlow=null;debugSession=null;masteryRecord=Object.create(null);discoveredJobs=new Set();noteJobs(['hero']);travelerOffer=null;travelerVisit=0;
      ++bookSession;
      screenCut=null;
      endingPlayer?.release();endingPlayer=null;
      innWallet=false;
      dlg=walk=sequence=townCut=battle=guild=registration=shop=stairsCut=restCut=sealCut=itemPanel=fieldPanel=chapterCut=rescuePose=rockMove=innCut=lateCut=olivia=boatTransit=null;mainReveal?.clear();panelReveal?.clear();
      abyssEpilogueScene=null;hopeVision=null;splitHeroDir='down';clearInputs();encounterSampler?.reset();midSampler?.reset();sfcAreaSampler?.reset();frame=menu=elderAge=elderStep=0;elderX=112;elderY=80;elderTarget=null;elderDir='left';
      s={prisonOrtegaKeyOpened:false,revivalOrigin:'king',allstarCycle:globalThis.DQ3Allstars.cycle(allstarCycle),allstarUnlocked:globalThis.DQ3Allstars.mask(allstarUnlocked),allstarSecretUnlocked:globalThis.DQ3Allstars.secretMask(allstarSecretUnlocked),monsterMedals:medals?.restore(),goldenClawsResearch:opt.goldenClawsResearch===true,room:'upstairs',x:4,y:6,dir:'down',mode:'walk',event:null,page:-1,goal:'おかあさんの　はなしをきく',quest:quest?.restore()||{},complete:false,aboard:false,checkpoint:false,visited:['aliahan'],gold:0,casinoCoins:0,hp:15,mp:6,experience:0,items:initialEquipment.slice(),equipment:initialEquipment.slice(),reserveBag:[],vault:{gold:0,items:[]},vaultPending:[],vaultMerchantMigrated:false,condition:null,flags:{},referenceFrame:null};
      if(heroName!=='ああああ'||starters||heroSex==='female')setGuild({hero:{name:heroName,sex:heroSex==='female'?'female':'male'},...(starters?{roster:starters}:{})});
      setScene(maps.upstairs?'upstairs':Object.keys(maps)[0],[4,6],'left');
      if(!opt.skipIntro){
        say('story',()=>say('wake',()=>{
          s.goal='おかあさんの　うごきをまつ';
          paired('wakeWalk',Array(13).fill(null),dirs(['left',3],['down',3],['right',7]),4,5,'down',
            ()=>{s.flags.wake=true;s.goal='かいだんから　そとへ';});
        }));
      } else {s.flags.wake=true;s.goal='かいだんから　そとへ';}
      emit();draw();
    }
    const researchScenes=Object.freeze({
      'portoga-truth':{room:'r113',at:[11,14],gold:600,items:[],goal:'老人に　はなす'},
      'assaram-night':{room:'r12',at:[13,20],gold:10000,team:true,items:[],q:{overworldNight:true,fieldClock:151},goal:'正面の人に　はなす'},
      assaram:{room:'r12',at:[2,4],gold:10000,items:[],goal:'はなす → ねぎる → かう'},
      'romaria-crown':{room:'r74',at:[18,4],gold:600,items:['きんのかんむり'],q:{crownTower:128,crownVictory:true,crownOpened:true},goal:'王さまに　はなす'},
      'isis-door':{room:'r86',at:[3,10],gold:600,items:['まほうのかぎ'],goal:'扉の正面で A'},
      'baramos-barrier':{room:'r88',at:[5,2],gold:1200,hp:100,items:[],goal:'右に一歩で　バリアを　ふむ'},
      giaga:{room:'r166',at:[21,14],dir:'left',gold:600,items:['まほうのかぎ'],q:{f60cb:128},goal:'左に一歩で　大穴に　おりる'},
      baramos:{room:'r88',at:[8,4],gold:1200,team:true,items:['さいごのかぎ','やくそう','やくそう'],q:{f60b6:34,f60b7:24},goal:'バラモスに　はなす'}
    });
    const comparisonKits={"baharata":{"hero":["はがねのつるぎ","てつのよろい","てつのたて","てつかぶと"],"warrior":["はがねのつるぎ","てつのよろい","てつのたて","てつかぶと"],"mage":["まどうしのつえ","みかわしのふく","かわのぼうし"],"cleric":["てつのやり","くさりかたびら","せいどうのたて","てつかぶと"]},"baramos":{"hero":["ゾンビキラー","まほうのよろい","みかがみのたて","てっかめん"],"warrior":["ゾンビキラー","まほうのよろい","みかがみのたて","てっかめん"],"mage":["いかづちのつえ","みずのはごろも","ふしぎなぼうし"],"cleric":["ゾンビキラー","まほうのよろい","みかがみのたて","てつかぶと"]},"zoma":{"hero":["おうじゃのけん","ひかりのよろい","ゆうしゃのたて","てっかめん"],"warrior":["らいじんのけん","まほうのよろい","みかがみのたて","てっかめん"],"mage":["いかづちのつえ","みずのはごろも","ふしぎなぼうし"],"cleric":["ゾンビキラー","まほうのよろい","みかがみのたて","ふしぎなぼうし"]}};
    function stockComparisonKit(id){
      const plan=comparisonKits[id];if(!plan)return;
      const fill=(row,items,kit)=>{const equipment=kit.slice();row.items=[...items.filter(i=>!equipment.includes(i)),...equipment].slice(0,8);row.equipment=equipment;row.equippedSlots=equipment.map(i=>row.items.indexOf(i));};
      fill(s,s.items,plan.hero);
      const team=guild.snapshot();for(const a of team.roster)fill(a,a.items||[],plan[a.job]);setGuild(team);s.checkpointKit=true;
    }
    const debugDirect={'monster-test':'baharata','baharata-minions':'baharata','baharata-kandar':'baharata','zoma-battle':'zoma'};
    const debugBase=id=>debugDirect[id]||id;
    function acceptedDebug(id){const base=debugBase(id);return debugMode&&debugSandbox&&(Object.hasOwn(researchScenes,base)||['baharata','zoma'].includes(base));}
    function debugMonsters(){return acceptedDebug('monster-test')?globalThis.DQ3DebugMonsters?.debugCatalog()??[]:[];}
    function debugFlags(id){
      if(!acceptedDebug(id)||id==='monster-test')return [];
      const base=debugBase(id),baseFlags={baharata:{f60b6:34},zoma:{f60cb:144,f60b6:128}}[base]||researchScenes[base]?.q||{};
      return debugSandbox.list(baseFlags);
    }
    function debugParty(id){
      if(!acceptedDebug(id))return [];
      const base=debugBase(id),ctx=researchScenes[base],all=base==='zoma'||base==='baharata'||ctx?.team;
      const snap=globalThis.DQ3Party.create().snapshot();
      const known=globalThis.DQ3SpecialSpells?.wrap(globalThis.DQ3BattleSpells)||globalThis.DQ3BattleSpells;
      return [snap.hero,...(all?snap.roster:[])].map(r=>{
       const xp=base==='zoma'?levels.maxExp:base==='baharata'?56711:all?140000:1400;
       const level=base==='zoma'&&r.id!=='hero'?45:levels.levelFor(r.job,xp);
       const actor={job:r.job,level,hp:1,mp:99};
       const skills=[...(globalThis.DQ3_WAR_RESEARCH?.hdSkills(actor)||[]),...fieldSkillList({...actor,id:undefined})].map(s=>s.id);
       return {name:r.name,id:r.id,job:r.job,level,equipment:comparisonKits[base]?.[r.job]||[],spells:[...new Set([...(known?.list(actor)||[]),...(globalThis.DQ3FieldSpells?.list(actor)||[])].map(s=>s.id))],skills};
      });
    }
    function debugXP(job,n){
      let low=0,high=levels.maxExp;
      while(low<high){const m=Math.floor((low+high)/2);if(levels.levelFor(job,m)>=n)high=m;else low=m+1;}
      return low;
    }
    function startDebugScenario(id,flags={},partyOverrides=[],recipe){
      if(!acceptedDebug(id)||!debugSandbox.patch({},flags))return false;
      const monsterTest=id==='monster-test', trial=monsterTest?globalThis.DQ3DebugMonsters?.make(recipe):null;
      if(monsterTest&&!trial)return false;
      const base=debugBase(id),rows=debugParty(id),p=debugSandbox.party(partyOverrides,rows.map(x=>x.id));
      if(!p||!startResearchCheckpoint(base))return false;
      debugSession={id,flags:{...flags},party:p,...(monsterTest?{recipe:recipe.slice()}: {})};
      for(const entry of p)if(entry.masterAll)masteryRecord[entry.id]=debugSandbox.masteryWins();
      s.quest=quest.restore(debugSandbox.patch(s.quest,flags));
      if(p.length){
       const team=guild.snapshot();
       for(const a of p){
        const target=a.id==='hero'?s:team.roster.find(r=>r.id===a.id);
        const retained=(target.items||[]).filter(i=>!(target.equipment||[]).includes(i)).slice(0,8-a.equipment.length);
        target.items=[...retained,...a.equipment];target.equipment=[...a.equipment];
        target.equippedSlots=a.equipment.map((_,j)=>retained.length+j);
        const x=debugXP(a.job,a.level),[str,agi,vit,int,luck,hp,baseMp]=levels.sample(a.job,a.level);
        const mp=a.masterAll?Math.max(255,baseMp):baseMp;
        if(a.id==='hero'){s.experience=x;s.hp=hp;s.mp=mp;s.heroGrowthStats=[str,agi,vit,int,luck,hp,mp];}
        else Object.assign(target,{job:a.job,level:a.level,spells:a.spells,stats:{...target.stats,str,agi,vit,int,luck,hp,mp,maxHp:hp,maxMp:mp,attack:str,defense:Math.floor(agi/2),exp:x}});
       }
       setGuild(team);s.checkpointKit=true;
      }
      if(monsterTest){
       if(!startBattle(trial))return false;
      }else if(id==='baharata-minions'||id==='baharata-kandar'){
       Object.assign(s.quest,{baharataStage:id==='baharata-kandar'?3:0,shipBattle:id});setScene('r178',[13,id==='baharata-kandar'?15:13],'up');startStoryBattle(id);
      }else if(id==='zoma-battle'){
       s.quest.f60c5=4;setScene('r204',[11,7],'up');startStoryBattle('zoma');
      }else setScene(s.room,[s.x,s.y],s.dir);
      emit();draw();return true;
    }
    function startResearchCheckpoint(id='baharata'){
      if(!comparisonOnly)return false;
      if(Object.hasOwn(researchScenes,id)){
        const r=researchScenes[id];
        if(!maps[r.room]||!quest||!levels)return false;
        reset();dlg=null;mainReveal?.clear();clearInputs();
        const experience=r.team?140000:1400;
        const team=globalThis.DQ3Party.create().snapshot();
        if(r.team){
          for(const a of team.roster){
            const n=levels.levelFor(a.job,experience),sample=levels.sample(a.job,n);
            a.level=n;a.condition=null;
            a.stats={...a.stats,str:sample[0],agi:sample[1],vit:sample[2],int:sample[3],luck:sample[4],hp:sample[5],maxHp:sample[5],mp:sample[6],maxMp:sample[6],attack:sample[0]+55,defense:65+Math.floor(sample[1]/2),exp:experience};
            a.items=['やくそう','やくそう'];a.equipment=[];
          }
          team.party.push(...team.roster.map(a=>a.id));
        }
        setGuild(team);
        Object.assign(s,{complete:true,checkpoint:true,checkpointId:id,experience,gold:r.gold,layer:'upper',items:r.items.slice(),equipment:[],quest:quest.restore(r.q||{}),
          flags:{wake:true,stairs:true,departed:true,escorted:true,audience:true,reward:true,travelClothes:true},goal:r.goal});
        stockComparisonKit(id);s.hp=r.hp??heroCap()[5];s.mp=heroCap()[6];
        setScene(r.room,r.at,r.dir||'up');emit();draw();return true;
      }
      if(id!=='baharata'&&id!=='zoma')return false;
      if(id==='zoma'){
        if(!globalThis.DQ3EndgameBattle||!maps.r204||!levels)return false;
        reset();dlg=null;mainReveal?.clear();clearInputs();
        const team=globalThis.DQ3Party.create().snapshot();
        for(const a of team.roster){
          const sample=levels.sample(a.job,45),maxHp=720,maxMp=144;
          a.level=45;a.condition=null;
          a.stats={...a.stats,str:sample[0],agi:160,vit:sample[2],int:sample[3],luck:sample[4],hp:maxHp,maxHp,mp:maxMp,maxMp,attack:248,defense:185,exp:levels.maxExp};
          a.items=['けんじゃのいし'];a.equipment=[];
        }
        team.party.push(...team.roster.map(a=>a.id));setGuild(team);
        Object.assign(s,{complete:true,checkpoint:true,checkpointId:id,experience:levels.maxExp,gold:500,hp:720,mp:144,layer:'lower',
          items:['ひかりのたま','けんじゃのいし'],equipment:[],quest:quest.restore({f60cb:144,f60b6:128,lowerVisited:true}),
          flags:{wake:true,stairs:true,departed:true,escorted:true,audience:true,reward:true,travelClothes:true},
          goal:'終盤の照合：上に1マスで四連戦が始まります。呪文と、道具の ひかりのたま・けんじゃのいし が使えます。'});
        stockComparisonKit(id);setScene('r204',[7,21],'up');emit();draw();return true;
      }
      if(!levels||!shipQuest||!maps.r14)return false;
      reset();
      dlg=null;mainReveal?.clear();chapterCut=null;clearInputs();
      const template=globalThis.DQ3Party.create().snapshot();
      for(const a of template.roster){
        const row=levels.sample(a.job,22);
        a.level=levels.levelFor(a.job,56711);
        a.stats={...a.stats,str:row[0],agi:row[1],vit:row[2],int:row[3],luck:row[4],hp:row[5],maxHp:row[5],mp:row[6],maxMp:row[6],
          attack:row[0]+(a.job==='warrior'?48:38),defense:50+Math.floor(row[1]/2),exp:56711};
      }
      template.party.push(...template.roster.map(a=>a.id));setGuild(template);
      Object.assign(s,{complete:true,checkpoint:true,checkpointId:'baharata',experience:56711,gold:400,visited:['aliahan','reeve','romaria','portoga','baharata'],
        items:[quest.KEY,quest.MAGIC,quest.LETTER],equipment:[],
        quest:quest.restore({f60b6:34,f60bf:66,f60b7:24,pyramidChests:1}),
        flags:{wake:true,stairs:true,departed:true,escorted:true,audience:true,reward:true,travelClothes:true},
        goal:'照合用の仮パーティー・通常の記録には保存しません。'});
      stockComparisonKit(id);s.hp=heroCap()[5];s.mp=heroCap()[6];
      setScene('r14',[0,12],'right');emit();draw();return true;
    }
    const canDash=()=>opt.bDash!==false&&!comparisonOnly&&s.complete&&s.mode==='walk'&&
      !airborne()&&!dlg&&!fieldPanel&&!sequence&&!townCut&&!chapterCut&&!screenCut&&!stairsCut&&!lateCut&&!boatTransit;
    const press=(b,source='api:'+b,edge=true)=>{
      if(paused||(strictBook&&slot===null&&!s.checkpoint)||(!D[b]&&b!=='a'&&b!=='b')||held.has(source))return;
      const already=[...held].some(([k,v])=>v===b&&!stairSources.has(k)&&!dashSources.has(k));
      held.set(source,b);
      if(b==='b'&&canDash()){dashSources.add(source);return;}
      if(edge&&!already)inputs.push(b);
    };
    const release=(b,source='api:'+b)=>{if(held.get(source)===b){held.delete(source);stairSources.delete(source);dashSources.delete(source);}};
    const tap=b=>{const source=Symbol(b);press(b,source);release(b,source);};
    const fallback={w:'up',s:'down',a:'left',d:'right',z:'a',x:'b',' ':'a'};
    const mapped=e=>keys[e.code]||keys[e.key]||fallback[e.key?.toLowerCase()];
    const keySource=e=>'keyboard:'+((e.code&&e.code!=='Unidentified')?e.code:e.key?.toLowerCase());
    const clearInputs=()=>{held.clear();stairSources.clear();dashSources.clear();inputs.length=0;};
    const down=e=>{
      if(e.isComposing||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const b=mapped(e);if(!b)return;
      // Enter/Space still activate a focused native button.
      if((e.key==='Enter'||e.key===' '||e.code==='Enter'||e.code==='Space')&&e.target?.closest?.('button'))return;
      e.preventDefault();
      // Auto-repeat never queues movement or accelerates it. A repeated
      // direction can recover a key latch cleared by a temporary focus loss.
      if(!e.repeat||D[b])press(b,keySource(e),!e.repeat);
    };
    const up=e=>{const source=keySource(e), b=held.get(source);if(b)release(b,source);};
    const visible=()=>{if(globalThis.document?.hidden)clearInputs();};
    if(opt.keyboard!==false){
      globalThis.addEventListener('keydown',down);
      globalThis.addEventListener('keyup',up);
      globalThis.addEventListener('blur',clearInputs);
      globalThis.document?.addEventListener('visibilitychange',visible);
    }
    reset();
    if(!opt.manualTick)loop=requestAnimationFrame(update);
    return {
      press,release,tap,state,reset:strictBook?()=>false:()=>{expectedBookRaw=undefined;reset();return true;},retryAssets,resume,startResearchCheckpoint,
      books,selectBook,prepareBookCopy,activeBook:()=>slot,
      debugFlags,debugParty,debugMonsters,debugCatalog:()=>debugMode?debugSandbox?.catalog():null,startDebugScenario,
      setAddons(on,{dangerRed=on}={}){
        addonBag=!!on&&!!reserve;addonDanger=!!dangerRed;
        if(['items','status'].includes(fieldPanel?.kind))closeFieldPanel(false);
        if(menu>=MENU.length)menu=0;
        emit();draw();return addonBag;
      },
      setEndingMuted(v){endingMuted=!!v;endingPlayer?.setMuted(endingMuted);},hasSave:()=>!comparisonOnly&&bookStore.inspect(slot??1).state==='ready',
      pause(p=true){paused=!!p;if(paused)clearInputs();},
      tick(n=1){while(n-->0)tick();draw();},
      destroy(){
        killed=true;++bookSession;endingPlayer?.release();endingPlayer=null;
        for(const rec of bitmaps.values())rec.dispose?.();
        if(loop)cancelAnimationFrame(loop);
        clearInputs();
        if(opt.keyboard!==false){
          globalThis.removeEventListener('keydown',down);
          globalThis.removeEventListener('keyup',up);
          globalThis.removeEventListener('blur',clearInputs);
          globalThis.document?.removeEventListener('visibilitychange',visible);
        }
      }
    };
  }
  globalThis.DQ3={create};
})();
