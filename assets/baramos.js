/* FC Rev0A Baramos branch. Verified layout/events; battle spell damage and RNG are provisional. */
(function(g){
'use strict';
const freeze=(v)=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const id='baramos', roomIds=freeze([3,88,89,90]), messageIds=freeze([1618,1619,1655,1656,1657]);
const layout=freeze({"castle":{"world":[51,171],"room":3,"arrival":[9,59],"bossRoom":88,"bossStair":[30,11],"bossRoomArrival":[10,13],"bossActor":[8,3],"talk":[8,4,"up"],"message":1618,"victoryMessage":1619,"entryBit":[24759,32],"winBit":[24779,128],"battle":{"monster":144,"observedHp":[807,858,888],"maxHp":900,"attack":220,"defense":100,"agility":85,"experience":0,"gold":0,"actionsPerRound":2,"actionCycle":["イオナズン","こうげき","ほのお","メラゾーマ","こうげき","イオナズン","メダパニ"],"regeneration":{"nominal":100,"observed":[99,100,107],"cap":900}}},"return":{"floor":70,"stairFrom":[15,10,"up"],"throne":71,"enter":[9,21],"king":[9,4],"talk":[9,5,"up"],"messageIds":[1655,1656,1657],"afterMessage":[1657],"zomaBit":[24779,16],"guards":[[11,6],[7,6],[7,9],[11,9],[11,12],[7,12]],"maid":[10,5]},"routes":{"3":[{"at":[15,4],"to":89,"pos":[15,4]},{"at":[30,11],"to":88,"pos":[10,13]},{"at":[24,20],"to":90,"pos":[24,20]},{"at":[7,25],"to":90,"pos":[7,25]},{"at":[14,25],"to":89,"pos":[14,26]},{"at":[24,29],"to":90,"pos":[24,29]},{"at":[38,30],"to":90,"pos":[38,30]},{"at":[6,33],"to":89,"pos":[6,34]},{"at":[15,33],"to":90,"pos":[15,33]},{"at":[6,35],"to":89,"pos":[6,36]},{"at":[24,35],"to":89,"pos":[24,36]},{"at":[38,35],"to":90,"pos":[38,35]},{"at":[6,39],"to":89,"pos":[6,40]},{"at":[15,39],"to":90,"pos":[15,39]},{"at":[19,39],"to":90,"pos":[19,39]},{"at":[32,53],"to":89,"pos":[32,54]}],"88":[{"at":[10,13],"to":3,"pos":[30,11]}],"89":[{"at":[15,4],"to":3,"pos":[15,4]},{"at":[14,26],"to":3,"pos":[14,25]},{"at":[6,34],"to":3,"pos":[6,33]},{"at":[6,36],"to":3,"pos":[6,35]},{"at":[24,36],"to":3,"pos":[24,35]},{"at":[6,40],"to":3,"pos":[6,39]},{"at":[32,54],"to":3,"pos":[32,53]}],"90":[{"at":[24,20],"to":3,"pos":[24,20]},{"at":[7,25],"to":3,"pos":[7,25]},{"at":[24,29],"to":3,"pos":[24,29]},{"at":[38,30],"to":3,"pos":[38,30]},{"at":[15,33],"to":3,"pos":[15,33]},{"at":[38,35],"to":3,"pos":[38,35]},{"at":[15,39],"to":3,"pos":[15,39]},{"at":[19,39],"to":3,"pos":[19,39]}]}});
const evidence='能力・７手周期・２回行動・睡眠/封印時の行動・自動回復・報酬・敵の画素を原作確認。初期HP・自動回復と呪文威力の乱数の全範囲は未照合。';
const art=freeze({baramos:{"id":"baramos","w":77,"h":64,"baseY":80,"nativeX":90,"pal":["#000000","#75e300","#c55bff","#038c00","#ff6d47","#ffe000","#5b6a00","#ffffff","#ffda9a","#ff49df"],"rows":["00000000000000000000000000000050000000000000000000000000000000000000000000000","00000000000000000000000000000655000000000000000000000000000000000000000000000","00000000000000000000000000000655000000000000000000000000000000000000000000000","00000000000000000000000000000655500000000000000000000000000000000000000000000","00000000000000000000000000000655500000000000000000000000000000000000000000000","00000000000000000000000000000065550000060000000000000000000000000000000000000","00000000000000000000000000000065555000600600000000000000000000000000000000000","00000000000000000000000000000065550555006000000000000000000000000000000000000","00000000000000000000000000000065505550550000000002222222220000057700000000000","00000000000000002222200000000655555555505000002222222222000000056000000000000","00000000000000222222222200005550055555555500222222222200000000506000000000000","00000000000000002222222222050505505555065502222222222000000000560000000000000","00000000000000000222222222005050555555005502222222220000070000505000000000000","00000000000000000022222220566506055555555502222222220000075005666555000000000","00000000000000000002222200606070655000555022222222202200066556066666500000000","00000000000000000002222206770770550555055022022222202202206666666606700000000","00000000000000000220222050006006555500505502202222022044400666666600070000000","00000000000000222220000005555665505055050502202222020240033066066000000000000","00000000000002222200555555555555056055050550202222020200110100000100000000000","00000000000000002205050555555555560555050550202220202201111011333010000000000","00000000000022220200666655556066605550505050022220202031111100000310000000000","00000000000222207020000066060900055550550556022202020301111011303331000000000","00000000000222057022020500009999055005565566022202020301111011303331000000000","00000077550002056022200500099990550605565606022020201010111113333333000000000","00000006605550566002205000090005555055606606022020201010111113333333000000000","00000000066605660302205000005555550066606060220202031101001113333333000000000","00000000000606666030205055555566660666060602200020311101111133333330000000000","00000000005660666033020566666660006660600022002203111110113333333330000000000","00000000556666666001022000000006666000022200220031101110333333333300000000000","00000005666666660010102222222088008802200022003311130111033333330000000000000","00000006060666001010110000220880880880022200333111130111033333002000000000000","00000007601000330111011077000800880080307703311111130111000000402220000000000","00000007000333001011013000030880000880300033111111133011304440440022200000000","00000000011000331001033007703088888803077031111111133011304444044402222000000","00000000013303333113030307703300000003077031111111133011304444044440222200000","00000000013303333333030330001133333301000331111111333011304444404444022220000","00000000013330333330301130770111110010770311111111333011130444404444022222000","00000000201333333330031130770011001100770311111111333011130444440444402222200","00000000200133333300331133007700880077003311111113330111130444440444402222200","00000002204003330030331113300088008800033111111113330111330444440444440222220","00000002044400003330311111330080990800311111111133330111330444444044440222220","00000022044044033330311011130809799080111111111000000011333044444044444022220","00000220440444033330331100330809999080111111100111111103333044444044444022222","00002204440444033313031111003080990803111111011111111110333044444044444022222","00022044440444403111031111113088008803111110111111111111033044444044444022222","00022044404444403111033111113300880033111101110011111111103044440444444402222","00220444404444403311103111111333003331111101110301111111103044440444444402222","00220444404444030311103311111113333111111011103301111111130444404444444402222","02204444404440330311110311111111111111111011103011111111130444444444000402222","02204444440440333011111031111111111111110111031111111111113044444400000002222","02204444440444033111111103111111111111110111031111111111113044444000000002220","22044444444440331111111110011111111111101110311111001111113044444000000002220","22044444444403311111111111111111111110011110311110550111133304440000000022200","22040004444433311111111111111111111001111103111105555001133304000000000022200","22040000044033111100011110001111111111111031110005575060333300000000000022000","22000000004033111111100001110111111111110111106660570660033300000000000222000","22000000000333310000111111111111111111001111060005006005500000000000000220000","22200000000330001111011111111111111100111111005556660555555000000000002200000","02200000000001111111111111111111100011111110550666005566657000000000020000000","02200000001110000000011111111111111111111105556066660606007000000000000000000","00220000010000555555660011111111111111110005766066660660000000000000000000000","00000000000555055005566660011111111110000000760006666000000000000000000000000","00000000005560556055666000000000000000000000000000000000000000000000000000000","00000000077607760776600000000000000000000000000000000000000000000000000000000"]}});
const num=v=>Number.isInteger(v)?v&255:0;
const roomName=x=>typeof x==='number'?'r'+x:x;
const isThrone=r=>['king','r71'].includes(roomName(r));
const at=(e,x,y,dir)=>e.x===x&&e.y===y&&(!dir||e.dir===dir);
const victory=q=>!!(num(q?.f60cb)&0x80), heralded=q=>victory(q)&&!!(num(q?.f60cb)&0x10);
// The native battle bit is transient and is never restored from a save alone.
function restore(q,{resumeBattle=false}={}){
 const inBattle=resumeBattle&&q?.baramosBattle===true&&!victory(q);
 return {f60cb:num(q?.f60cb),f60b7:(num(q?.f60b7)&~0x20)|(inBattle?0x20:0),
  f60c0:num(q?.f60c0),f60c1:num(q?.f60c1),baramosBattle:inBattle};
}
function action(q,e){
 if(!e)return null;
 const flags={...q,...restore(q,{resumeBattle:true})};
 const items=Array.isArray(e.items)?e.items.slice():[];
 const out=(message,extra={})=>({flags,items,message,...extra});
 const r=roomName(e.room);
 const faceBoss=r==='r88'&&(at(e,8,4,'up')||e.actorId==='r88actor0'), faceKing=isThrone(r)&&at(e,9,5,'up');
 if(e.kind==='talk'&&faceBoss&&!victory(flags)&&!flags.baramosBattle)
  return out(1618,{after:'baramosStart',afterExtra:{actorId:e.actorId}});
 if(e.kind==='baramosStart'&&faceBoss&&!victory(flags)&&!flags.baramosBattle){
  flags.f60b7|=0x20;flags.baramosBattle=true;
  return out(null,{battleId:id});
 }
 if(e.kind==='battleFinish'&&e.battleId===id&&flags.baramosBattle){
  flags.f60b7&=~0x20;flags.baramosBattle=false;
  if(e.outcome!=='victory')return out(null);
  flags.f60cb|=0x80;flags.f60c0=3;flags.f60c1=0x14;
  // The battle UI displays the original zero-reward shattering text itself.
  return out(null,{refreshActors:true,resetActors:true});
 }
 if(e.kind==='talk'&&faceKing&&victory(flags)&&!flags.lateComplete&&!flags.abyssSplitHero)
  return heralded(flags)?out(1657):out(1655,{after:'baramosZoma'});
 if(e.kind==='baramosZoma'&&faceKing&&victory(flags)&&!heralded(flags))
  return out(1656,{after:'baramosZomaHeard'});
 if(e.kind==='baramosZomaHeard'&&faceKing&&victory(flags)&&!heralded(flags)){
  flags.f60cb|=0x10;flags.f60c0=6;flags.f60c1=0x18;
  return out(1657,{refreshActors:true,resetActors:true});
 }
 return null;
}
function allowsBoundary(room,x,y){
 return roomName(room)==='r3'&&y===60&&(x===9||x===10);
}
function transition(s){
 const {x,y,dir}=s, room=roomName(s.room);
 if(room==='surface'&&s.complete!==false&&s.aboard!==true&&s.ramia?.aboard!==true&&s.quest?.ramia?.aboard!==true&&s.vehicle!==2&&at(s,51,171))
  return {room:'r3',pos:[9,59],dir:'up',stair:false};
 if(allowsBoundary(room,x,y))return {room:'surface',pos:[51,171],dir:'down',stair:false};
 const exit=layout.routes[room?.slice(1)]?.find(v=>at(s,...v.at));
 return exit?{room:'r'+exit.to,pos:exit.pos.slice(),dir:dir||'up',stair:true}:null;
}
function modifyResidents(room,rows=[],q={},options={}){
 const r=roomName(room);
 if(r==='r88'&&victory(q))return rows.filter(v=>!(v.x===8&&v.y===3));
 if(!isThrone(r)||!victory(q)||q.lateComplete||q.abyssSplitHero)return rows;
 // Legacy king is drawn separately by the opening engine. Keep that actor if an
 // alternate host includes it in the resident list, and stage only the entourage.
 const keep=rows.filter(v=>v.x===9&&v.y===4);
 const base={turn:false,wander:false,zone:'outside'};
 const maid={...base,id:'baramos-celebration-maid',slot:1,x:10,y:5,dir:'down',sprite:options.maidSprite||'kingActor8'};
 const guards=heralded(q)?[]:layout.return.guards.map(([x,y],i)=>({...base,id:'baramos-celebration-guard-'+i,slot:i+2,x,y,dir:x<9?'right':'left',sprite:options.guardSprite||'kingActor6'}));
 return [...keep,maid,...guards];
}
function spawn(battleId=id,{hp=888}={}){
 if(battleId!==id)return null;
 const cap=layout.castle.battle,maxHp=cap.maxHp;
 if(!Number.isInteger(hp)||hp<1||hp>maxHp)throw RangeError('Invalid Baramos HP');
 return {id,groups:[{id,name:'バラモス',experience:0,gold:0,members:[
  {id:'baramos:0',name:'バラモス',hp,maxHp,attack:cap.attack,defense:cap.defense,agility:cap.agility,mp:255}]}],
  positions:{'baramos:0':[art.baramos.nativeX,art.baramos.baseY]},canEscape:false,
  evidence};
}
function drawEnemy(ctx,name,x,y){
 const a=art[name];if(!a)return false;
 for(let j=0;j<a.h;j++)for(let i=0;i<a.w;i++){const color=parseInt(a.rows[j][i],16);if(color){ctx.fillStyle=a.pal[color];ctx.fillRect(x+i,y+j,1,1);}}
 return true;
}
function createModel({party,groups,rng=Math.random,rules={},fighterSkills=false,debugSkillsEnabled=false,hdJobs=false,skillsEnabled=false,treasury,onFinish}={}){
 const g0=groups?.[0], f0=g0?.members?.[0];
 if(g0?.id!==id||groups.length!==1||g0.members.length!==1||!Array.isArray(party)||!party.length||party.length>4)
  throw TypeError('Baramos expects one enemy and one to four heroes');
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Math.trunc(Number(n)||0)));
 const copy=a=>({...a,...(Array.isArray(a.items)?{items:a.items.slice()}:{}),
  ...(Array.isArray(a.equippedSlots)?{equippedSlots:a.equippedSlots.slice()}:{}),
  ...(Array.isArray(a.spells)?{spells:a.spells.slice()}:{})});
 const heroes=party.map(a=>{
   if(!a?.id||typeof a.name!=='string'||!a.name)throw TypeError('Battle actor id/name required');
   const maxHp=clamp(a.maxHp??a.hp,1,a.thirdWorldUnlocked===true?9999:999);
   return {...copy(a),side:'party',maxHp,hp:clamp(a.hp,0,maxHp),mp:clamp(a.mp,0,999),confusion:0};
 });
 if(!heroes.some(a=>a.hp>0)||new Set(heroes.map(a=>a.id)).size!==heroes.length)throw TypeError('Unique actors and a living party required');
 const foe={...f0,side:'enemy',group:g0.id};
 const spellRules=typeof rules.spells?.list==='function'&&typeof rules.spells?.validate==='function'&&typeof rules.spells?.cast==='function'?rules.spells:null;
 const special=spellRules?.special;
 const itemRules=['list','validate','use'].every(k=>typeof rules.items?.[k]==='function')?rules.items:null;
 const liveGroups=[{...g0,members:[foe]}];
 const skills=g.DQ3_WAR_RESEARCH,warriorCharge=new Map(),flinch=new Set(),hdSand=new Set(),fighterDodge=new Map();
 const skillFor=(actor,cmd)=>(fighterSkills||hdJobs||debugSkillsEnabled)&&skills?.hdSkills(actor,{hd:hdJobs||debugSkillsEnabled,fighter:fighterSkills})
   .find(move=>move.id===cmd.skill&&move.id!=='spectacle-show'&&actor.mp>=move.mp&&skills.validSkillMove(move,cmd,heroes,liveGroups));
 // Rev0A enemy record 132; battle encounter ID 144 is not the table index.
 // Resistance selectors 8 (defense), 6 (sleep), 7 (seal), 9 (blind), 11 (confusion).
 const tiers={defenseDown:1,sleep:2,seal:2,blind:1,confuse:3};
 const nativeResistance=(target,element,rng)=>{
   if(target!==foe||!Object.hasOwn(tiers,element))return undefined;
   const cls=tiers[element];
   return cls===3||Math.floor(rng()*256)<(cls===1?77:179);
 };
 const castArgs=(caster,c)=>({caster,spellId:c.spell,targetId:c.target,groupId:c.group,party:heroes,groups:liveGroups,rng:roll,emit:add,round:turn,noLinkEcho:c.noLinkEcho,nativeResistance,nativeSupport:true});
 const itemArgs=(actor,c)=>({actor,itemSlot:c.item,targetId:c.target,groupId:c.group,groups:liveGroups,encounterId:id,equip:c.itemEquip===true,party:heroes,rng:roll,emit:add,round:turn,nativeResistance,nativeSupport:true});
 let phase='command',turn=1,next=0,sequence=0,attempts=0,events=[],reward=null,sent=false;
 const living=()=>heroes.filter(a=>a.hp>0);
 const state=()=>({phase,turn,attempts,ruleProvenance:evidence,party:heroes.map(copy),
  groups:[{...g0,remaining:foe.hp>0?1:0,members:[{...foe}]}],events:events.map(a=>({...a})),reward:reward&&{...reward},finished:phase==='done'});
 const add=(type,extra={})=>events.push({type,sequence:sequence++,turn,...extra});
 function roll(){
  const r=rng();if(!Number.isFinite(r)||r<0||r>=1)throw RangeError('Battle roll must be in [0,1)');
  return r;
 }
 const pick=arr=>arr.length?arr[Math.floor(roll()*arr.length)]:null;
 const randint=(lo,hi)=>lo+Math.floor(roll()*(hi-lo+1));
 const value=n=>{
   if(!Number.isFinite(n)||n<0)throw RangeError('Battle damage must be finite and non-negative');
   return Math.floor(n);
 };
 function hurt(a,b,amount,type='attack',extra={}){
   if(special?.immune(b,turn)){add('spell-special',{actor:a.id,target:b.id,kind:'iron-hit'});return;}
   const damage=(fighterSkills&&skills?.stanceDamage?skills.stanceDamage(b,value(amount),turn):value(amount));
   b.hp=Math.max(0,b.hp-damage);
   add(type,{actor:a.id,target:b.id,damage,remainingHp:b.hp,...extra});
   if(b.hp===0){b.condition='dead';add('knockout',{actor:a.id,target:b.id});}
 }
 const medal=g.DQ3MedalCombat;
 function hit(a,b,guards,scale=1,focus=false,critical=false){
   if(!b?.hp)return;
   if(a===foe)b=skills?.bossCover(a,b,heroes,turn,special,add)??b;
   if(!critical&&((rules.dodge?.(a,b,roll())??false)||a===foe&&((fighterDodge.get(b.id)??0)>=turn&&roll()<.5||g.DQ3_LINK_SUPPORT?.evasion(b,turn,roll)||medal?.evade(b,roll)))){add('dodge',{actor:a.id,target:b.id});return;}
   if(!critical&&(spellRules?.blindMiss?.(a,roll)||hdSand.has(a.id)&&roll()<.625)){add('attack-miss',{actor:a.id,target:b.id});return;}
   const r=roll();
   const raw=critical?a.attack:(rules.damage?.(a,b,r)??g.DQ3_NATIVE_RULES?.physicalDamage(a.attack,b.defense,Math.floor(r*256))
     ??Math.floor(Math.max(0,a.attack-(b.defense>>1))/2));
   const base=Math.floor(raw*scale*(focus?2:1)), dmg=medal?.physical(a,b,base,roll,critical)??base, before=b.hp;
   const guarded=guards.has(b.id)&&!critical;
   const rawFinal=guarded?rules.defend?.(dmg)??Math.floor(dmg/2):dmg;
   const final=a===foe?medal?.bossShield(b,rawFinal)??rawFinal:rawFinal;
   hurt(a,b,final,critical?'critical-hit':'attack',{defended:guarded});
   if(a===foe)medal?.bossShieldEcho(b,final,heroes,roll,add);
   return before-b.hp;
 }
 const cycle=layout.castle.battle.actionCycle;
 function chooseEnemyAction(){
   for(let i=0;i<cycle.length;i++){
    const action=cycle[next++%cycle.length];
    if(!foe.battleSeal||action==='こうげき'||action==='ほのお')return action;
   }
   return null;
 }
 function enemyAction(guards,action){
   if(!foe.hp||!living().length||!action)return;
   if(action==='こうげき'){hit(foe,pick(living()),guards);return;}
   const ranged=(lo,hi,b,kind)=>value(rules.spellDamage?.({name:action,actor:foe,target:b,kind},roll())??randint(lo,hi));
   if(action==='メダパニ'){
    let b=pick(living());
    b=skills?.bossCover(foe,b,heroes,turn,special,add)??b;
    add('spell',{actor:foe.id,target:b.id,name:action});
    const ward=special?.ward({id:'medapani',caster:foe,target:b,round:turn});
    if(ward?.reflected)add('spell-special',{actor:foe.id,target:b.id,kind:'reflected'});
    if(ward?.blocked){add('spell-special',{actor:foe.id,target:ward.target?.id,kind:'iron-hit'});return;}
    b=ward?.target||b;
    const lands=!(g.DQ3BattleResistance?.resists(b,'confuse',roll)??false)&&!medal?.protects(b,'confuse',roll)&&(rules.confusion?rules.confusion(foe,b,roll()):!g.DQ3BattleSpells?.enemyPartyStatusResists(b,'medapani',roll));
    if(lands){b.battleConfused=true;b.battleConfusionTurns=3;add('status',{actor:foe.id,target:b.id,condition:'confused'});}
    else add('status',{actor:foe.id,target:b.id,condition:'resisted'});
    return;
   }
   const one=action==='メラゾーマ', breath=action==='ほのお';
   const range=one?[90,120]:breath?[75,95]:[55,70];
   add(breath?'breath':'spell',{actor:foe.id,name:action});
   const targets=one?[pick(living())]:living();
   for(const original of targets){
    const member=skills?.bossCover(foe,original,heroes,turn,special,add)??original;
    const ward=special?.ward({id:one?'merazoma':'ionazun',caster:foe,target:member,kind:breath?'breath':'spell',round:turn});
    if(ward?.reflected)add('spell-special',{actor:foe.id,target:member.id,kind:'reflected'});
    const b=ward?.target||member;
    if(ward?.blocked){add('spell-special',{actor:foe.id,target:b.id,kind:'iron-hit'});continue;}
    const raw=ranged(...range,b,breath?'breath':'spell');
    if(!breath&&ward?.reflected&&g.DQ3BattleResistance?.resists(b,one?'fire':'blast',roll)){add('spell-fail',{actor:foe.id,target:b.id,reason:'resisted'});continue;}
    const amount=breath?(spellRules?.mitigateBreath?.(b,raw,'fire',turn)??medal?.reduce(b,raw,'breath','fire')??raw):(g.DQ3BattleSpells?.mitigateMagic(b,raw,turn,one?'fire':'blast')??medal?.reduce(b,raw,'spell',one?'fire':'blast')??raw);
    hurt(foe,b,guards.has(b.id)?Math.floor(amount/2):amount,'effectDamage');
   }
 }
 function foeTurn(guards){
   if(!foe.hp||!living().length||special?.immune(foe,turn))return;
   // Native sleep consumes the first scheduled entry even if the enemy
   // cannot move, and the second action can execute on the waking turn.
   const first=chooseEnemyAction(),lost=spellRules?.losesTurn?.(foe,{rng:roll,emit:add})===true;
   if(lost&&(Number.isInteger(foe.battleSleep)||['sleep','asleep','paralyzed'].includes(foe.condition)))return;
   if(!lost)enemyAction(guards,first);
   if(foe.hp&&living().length)enemyAction(guards,chooseEnemyAction());
 }
 function round(commands){
  if(phase!=='command')throw Error('Battle is not waiting for commands');
  const current=living(), by=new Map();
  if(!Array.isArray(commands))throw TypeError('One command per living ally');
  if(special)commands=special.completeCommands(commands,current,turn);
  if(commands.length!==current.length)throw TypeError('One command per living ally');
  skills?.validateLinks(commands,current,turn,special);
  for(const c of commands){
   const actor=current.find(a=>a.id===c?.actor);
   if(!actor||by.has(c.actor)||!(['attack','defend','escape'].includes(c.type)
      ||c.type==='linkWait'&&(fighterSkills||hdJobs||debugSkillsEnabled)||c.type==='cover'&&skillsEnabled&&actor.job==='warrior'&&current.some(x=>x.id===c.target&&x!==actor)||c.type==='skill'&&skillFor(actor,c)||c.type==='item'&&itemRules?.validate(itemArgs(actor,c))?.ok||c.type==='dragon'&&special?.dragon(actor,turn)||c.type==='spell'&&(g.DQ3DualCast?.validate(actor,c,(a,v)=>spellRules?.validate(castArgs(a,v)))??spellRules?.validate(castArgs(actor,c)))?.ok)||(c.type==='attack'&&c.group!==id))
    throw TypeError('Invalid Baramos command');
   by.set(c.actor,c);
  }
  events=[];
  const guards=new Set(current.filter(v=>by.get(v.id).type==='defend').map(a=>a.id));
  const flee=current.find(a=>by.get(a.id).type==='escape');
  if(flee){
   attempts++;add('escape-attempt',{actor:flee.id,attempts});add('escape-blocked',{actor:flee.id,allowed:false});
   foeTurn(new Set());
  }else{
   const order=[...current,foe].map((a,i)=>[a,rules.initiative?.(a,roll())??((g.DQ3_NATIVE_RULES?.nativeInitiative(Math.min(999,Math.max(0,a.agility|0)),Math.floor(roll()*256))??(a.agility+randint(0,7)))),i,(special?.prioritizes(by.get(a.id))||0)+(fighterSkills&&by.get(a.id)?.type==='skill'?(skills?.skillPriority?.(by.get(a.id).skill)||0):0)]).sort((a,b)=>b[3]-a[3]||b[1]-a[1]||a[2]-b[2]);
   for(const [a] of order){
    if(!a.hp||!foe.hp||!living().length||special?.immune(a,turn)||special&&!special.canAct(a,[...heroes,foe],turn))continue;
    if(by.get(a.id)?.type==='linkWait')continue;
    if(a===foe){if(!flinch.delete(a.id)&&a.condition!=='paralyzed')foeTurn(guards);continue;}
    if(spellRules?.losesTurn?.(a,{rng:roll,emit:add}))continue;
    if(a!==foe&&medal?.has(a,'はんにゃのめん')){a.battleConfused=true;delete a.battleConfusionTurns;}
    const muddled=spellRules?.confusedTarget?.(a,a===foe?[foe]:heroes,a===foe?heroes:[foe],roll);
    if(muddled!==undefined){if(muddled)hit(a,muddled,guards);spellRules?.finishConfusedAction?.(a,add);continue;}
    if(a.confusion>0){
     const choices=living().filter(b=>b.id!==a.id);
     if(choices.length){add('status',{actor:a.id,target:a.id,condition:'confused'});hit(a,pick(choices),guards);}
     else add('status',{actor:a.id,target:a.id,condition:'confused'});
     if(--a.confusion===0)a.condition=null;
     continue;
    }
    const cmd=by.get(a.id);
    if(medal?.curseStops(a,cmd.type,roll,add))continue;
    if(cmd.type==='dragon'){special?.dragonBreath(a,[foe],turn,{rng:roll,emit:add,scheduled:true,hit:(t,n)=>hurt(a,t,n,'effectDamage')});continue;}
    if(cmd.type==='defend'){add('defend',{actor:a.id});continue;}
    if(cmd.type==='cover'){a.battleCoverTurn=turn;a.battleCoverFor=cmd.target;add('cover-ready',{actor:a.id,target:cmd.target});continue;}
    if(cmd.type==='spell'){if(cmd.secondSpell)g.DQ3DualCast.play(a,cmd,liveGroups,(b,v)=>spellRules.validate(castArgs(b,v)),(b,v)=>spellRules.cast(castArgs(b,v)),b=>!special?.immune(b,turn),{rng:roll,emit:add,round:turn,party:heroes});else spellRules.cast(castArgs(a,cmd));continue;}
    if(cmd.type==='item'){const out=itemRules.use(itemArgs(a,cmd));if(out?.equipped)hit(a,foe,guards);continue;}
    if(cmd.type==='skill'){
     if(!skillFor(a,cmd)){add('hd-skill-mp',{actor:a.id});continue;}
     skills.executeSkill(a,cmd,{party:heroes,foes:[foe],groups:liveGroups,groupWithTargets:key=>key===id?liveGroups[0]:null,
      living:rows=>rows.filter(u=>u.hp>0),rnd:roll,add,rules:{damage:rules.damage??((x,y,r)=>g.DQ3_NATIVE_RULES.physicalDamage(x.attack,y.defense,Math.floor(r*256)))},
      snapshot:copy,special,turn,warriorCharge,treasury,flinch,hdSand,fighterDodge,warriorHit:(src,dst,scale,focus)=>hit(src,dst,guards,scale,focus),
      warriorCritical:(src,dst)=>hit(src,dst,guards,1,false,true)});
     continue;
    }
    const focus=fighterSkills&&warriorCharge.get(a.id)===turn;if(focus)warriorCharge.delete(a.id);
    if(medal)medal.bossAttack(a,foe,{rng:roll,emit:add,hit:()=>hit(a,foe,guards,1,focus),direct:(n,t)=>hurt(a,foe,n,t)});
    else hit(a,foe,guards,1,focus);
   }
  }
  if(living().length)skills?.finishFireLink([foe],turn,add,special);
  if(!living().length){phase='defeated';add('defeated');}
  else if(!foe.hp){phase='victory';reward={experience:0,gold:0};add('victory',reward);}
  else {
   const wanted=value(rules.regenerate?.({foe:{...foe},round:turn},roll())??randint(88,112));
   const amount=Math.min(wanted,foe.maxHp-foe.hp);
   if(amount>0){foe.hp+=amount;add('regenerate',{actor:foe.id,amount,remainingHp:foe.hp});}
   for(const [actor,expires] of warriorCharge)if(expires<=turn||!heroes.some(a=>a.id===actor&&a.hp>0))warriorCharge.delete(actor);
   skills?.finishSkills?.(heroes,turn,add);special?.finishRound([...heroes,foe],turn,add);skills?.advanceLinkSupport?.(heroes,turn+1,add);turn++;
  }
  return state();
 }
 function acknowledge(){
  if(phase==='victory'||phase==='defeated'){
   const outcome=phase;phase='done';
   if(!sent){
    sent=true;
    const final=heroes.map(copy);
    for(const member of final){spellRules?.removeBuffs?.(member);special?.clear(member);}
    onFinish?.({outcome,party:final,reward:reward&&{...reward}});
   }
  }
  return state();
 }
 const canAutoRound=()=>phase==='command'&&!!special&&living().length>0&&living().every(a=>special.immune(a,turn)||special.dragon(a,turn));
 const autoRound=()=>canAutoRound()?round(living().map(a=>({actor:a.id,type:'defend'}))):state();
 return Object.freeze({state,round,acknowledge,canAutoRound,autoRound});
}
function create(cfg={}){
 if(!g.DQ3_NORMAL_BATTLE)throw Error('Baramos requires battle-normal-ui.js');
 const encounter=spawn(cfg.id??id,cfg);
 if(!encounter)throw RangeError('Unknown Baramos encounter');
 return g.DQ3_NORMAL_BATTLE.create({...cfg,encounter,canEscape:false,createModel,nativeMiss:true,allowFighterSkills:true,sharedBossCommands:true,
  spellCommand:cfg.spellCommand??(typeof cfg.rules?.spells?.command==='function'?cfg.rules.spells.command:undefined),
  ...(cfg.rules?.items?{itemCommand:({actor,state})=>cfg.rules.items.list(actor,{groups:state.groups,encounterId:encounter.id})}:{}),
  enemyArt:{art,drawEnemy},suppressVictoryMessage:true,
  victoryLines:()=>['まおうバラモスは　こなごなに','くだけちった！']});
}
const api=Object.freeze({id,roomIds,messageIds,layout,restore,action,allowsBoundary,transition,modifyResidents,spawn,create,createModel,art,drawEnemy,supportsSpells:true,supportsItems:true});
g.DQ3Baramos=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
