/* Independent late bosses for the normal battle UI. Native art and representative starting HP. */
(function(g){
'use strict';
const catalog=Object.freeze({
 'king-hydra':{nativeId:130,monsterRecordId:129,name:'キングヒドラ',attack:240,defense:50,agility:50,hp:448,maxHp:550,gold:350,experience:9500,regen:100},
 'baramos-bros':{nativeId:131,monsterRecordId:130,name:'バラモスブロス',attack:210,defense:200,agility:72,hp:366,maxHp:450,gold:450,experience:12200,regen:50},
 'baramos-zombie':{nativeId:132,monsterRecordId:131,name:'バラモスゾンビ',attack:360,defense:0,agility:0,hp:732,maxHp:900,gold:15,experience:14300,regen:50},
 zoma:{nativeId:134,monsterRecordId:133,name:'ゾーマ',attack:550,defense:300,agility:255,hp:1023,maxHp:1023,gold:0,experience:0,regen:100},
 'zoma-light':{nativeId:137,monsterRecordId:134,name:'ゾーマ',attack:320,defense:200,agility:80,hp:1023,maxHp:1023,gold:0,experience:0,regen:100}
});
// Rev0A bank4 $9C63..$9C95. Light-form record 0x86 reverses these
// targeted heals; the dark form follows the ordinary healing branch.
const zomaHealing=Object.freeze({hoimi:Object.freeze([25,10]),behoimi:Object.freeze([70,20]),behoma:Object.freeze([140,40])});
function zomaHealDamage(id,byte){
 const row=zomaHealing[id];
 if(!row||!Number.isInteger(byte)||byte<0||byte>255)throw RangeError('Invalid Zoma healing damage input');
 return row[0]+((row[1]*byte)>>8);
}
const clone=u=>({...u,items:Array.isArray(u.items)?u.items.slice():[]});
const rulesDefault={
 damage:(a,b,r)=>g.DQ3_NATIVE_RULES?.physicalDamage(a.attack,b.defense,Math.floor(256*r))??Math.max(0,Math.floor((a.attack-b.defense/2)/2)),
 initiative:(a,r)=>a.agility*(.5+.5*r),defend:d=>Math.floor(d/2)
};
// Matched Zoma's two measured magic/breath outputs from paired native RNG.
function zomaGearDamage(target,tag,raw){
 if(!Number.isFinite(raw)||raw<=0)return raw;
 const gear=Array.isArray(target?.equippedSlots)?target.equippedSlots.map(i=>target.items?.[i]):target?.equipment||[];
 const armor=gear.includes('ひかりのよろい');
 const shield=gear.includes('ゆうしゃのたて');
 return (tag==='spell'&&armor||tag==='breath'&&(armor||shield))?Math.floor(raw*2/3)+1:raw;
}
function createModel(cfg){
 const rule={...rulesDefault,...cfg.rules},rng=cfg.rng||Math.random;
 const debugEnabled=cfg.debugSkillsEnabled===true,hd=debugEnabled||cfg.hdJobs===true,fighterEnabled=cfg.fighterSkills===true,skillAPI=(hd||fighterEnabled||cfg.skillsEnabled)?g.DQ3_WAR_RESEARCH:null,flinch=new Set(),hdSand=new Set(),fighterDodge=new Map(),warriorCharge=new Map();
 const party=cfg.party.map(u=>({...clone(u),side:'party'})),gr=cfg.groups[0],enemy={...catalog[gr.id],...gr.members[0],side:'enemy'};
 const spellRules=typeof rule.spells?.list==='function'&&typeof rule.spells?.validate==='function'&&typeof rule.spells?.cast==='function'?rule.spells:null;
 const special=spellRules?.special,medal=g.DQ3MedalCombat;
 const liveGroups=[{...gr,members:[enemy]}];
 const items=rule.items;
 const prizeItem=(actor,cmd)=>Number.isInteger(cmd.item)&&cmd.item!==114&&typeof actor.items[cmd.item]==='string';
 const prizeArgs=(actor,cmd)=>({actor,party,groups:liveGroups,groupId:cmd.group,itemSlot:cmd.item,targetId:cmd.target,encounterId:gr.id,equip:cmd.itemEquip===true,rng,emit:add,round:turn});
 const castArgs=(caster,cmd)=>({caster,spellId:cmd.spell,targetId:cmd.target,groupId:cmd.group,party,groups:liveGroups,rng,emit:add,round:turn,noLinkEcho:cmd.noLinkEcho});
 const isZomaHeal=(cmd)=>gr.id==='zoma'&&cmd.group===gr.id&&!cmd.target&&Object.hasOwn(zomaHealing,cmd.spell);
 const validateSpell=(caster,cmd)=>spellRules?.validate({...castArgs(caster,cmd),...(isZomaHeal(cmd)?{targetId:caster.id}:{})});
 const ekey=enemy.id,base=catalog[gr.id],resultAward={gold:base.gold,experience:base.experience};
 let lightRemoved=false,phase='command',turn=1,attempts=0,events=[],reward=null,sequence=0;
 let script=0,delivered=false;
 const living=()=>party.filter(x=>x.hp>0);
 const state=()=>({phase,turn,attempts,party:party.map(clone),groups:[{...gr,members:[{...enemy}],remaining:enemy.hp>0?1:0}],
   events:events.map(v=>({...v})),reward:reward&&{...reward},finished:phase==='done',lightRemoved});
 const add=(type,value={})=>events.push({sequence:sequence++,turn,type,...value});
 const shield=(actor,target)=>skillAPI?.bossCover(actor,target,party,turn,special,add)??target;
 function suffer(a,b,raw,guards,tag='attack'){
   if(special?.immune(b,turn)){add('spell-special',{actor:a.id,target:b.id,kind:'iron-hit'});return;}
   if(tag==='attack')b=skillAPI?.deflectTarget(a,b,party,[enemy],turn,special,rng,add)??b;
   if(tag==='attack')raw=medal?.physical(a,b,Math.floor(raw),rng)??raw;
   if(tag==='attack'&&a===enemy)raw=medal?.bossShield(b,raw)??raw;
   const base=Math.max(0,Math.trunc(guards.has(b.id)?rule.defend(raw):raw));
   const d=skillAPI?.stanceDamage(b,base,turn)??base;
   b.hp=Math.max(0,b.hp-d);
   add(tag,{actor:a.id,target:b.id,damage:d,remainingHp:b.hp});
   if(!b.hp){if(skillAPI?.linkKnockout)skillAPI.linkKnockout(b,turn,add);else{if(b!==enemy)b.condition='dead';add('knockout',{actor:b.id});}}
   if(tag==='attack'&&a===enemy)medal?.bossShieldEcho(b,d,party,rng,add);
 }
 const attack=(a,b,guards)=>{const initial=b;const shelter=a===enemy?g.DQ3_LINK_SUPPORT?.intercept(party,b,turn,rng):null;if(shelter){add('cover-hit',{actor:shelter.id,target:b.id});b=shelter;}b=shield(a,b);const charged=a!==enemy&&warriorCharge.get(a.id)===turn;if(charged)warriorCharge.delete(a.id);if(a===enemy&&((fighterDodge.get(b.id)??0)>=turn&&rng()<.5||g.DQ3_LINK_SUPPORT?.evasion(b,turn,rng)||medal?.evade(b,rng))){add('dodge',{actor:a.id,target:b.id});skillAPI?.linkCounter?.(b,a,{dodge:true},turn,add,rule,rng,special);return;}if(!charged&&(spellRules?.blindMiss?.(a,rng)||hdSand.has(a.id)&&rng()<.625)){add('attack-miss',{actor:a.id,target:b.id});return;}const prev=b.hp;suffer(a,b,rule.damage(skillAPI?.linkCombatStats?.(a,turn)??a,skillAPI?.linkCombatStats?.(b,turn)??b,rng())*(charged?2:1),guards);if(a===enemy&&prev>b.hp)skillAPI?.linkCounter?.(b,a,{intercepted:initial!==b,damage:prev-b.hp},turn,add,rule,rng,special);};
 const range=(minimum,maximum)=>minimum+Math.floor(rng()*(maximum-minimum+1));
 const pick=a=>a[Math.floor(rng()*a.length)];
 const spells={flame:['breath','ほのお',30,40],strongFlame:['breath','はげしいほのお',70,90],
   blast:['spell','イオナズン',60,80],ice:['spell','マヒャド',40,60],
   chill:['breath','ふぶき',40,60],freeze:['breath','こごえるふぶき',100,140]};
 function takeTurn(guards){
   if(skillAPI&&(enemy.condition==='paralyzed'||flinch.delete(enemy.id))){add('hd-flinch',{actor:enemy.id});return;}
   const type=gr.id;
   const count=type==='baramos-zombie'?1:type==='baramos-bros'?range(1,2):2;
   for(let n=0;n<count&&enemy.hp&&living().length;n++){
    const action=type==='king-hydra'?pick(['hit','hit','hit','hit','hit','flame','flame','flame']):
      type==='baramos-bros'?pick(['blast','blast','blast','blast','hit','hit','strongFlame','strongFlame']):
      type==='zoma'?(lightRemoved?pick(['hit','hit','hit','wave','wave','chill','freeze','ice']):['freeze','ice','freeze','hit','wave'][script++%5]):'hit';
    if(action==='hit'){attack(enemy,pick(living()),guards);continue;}
    if(action==='wave'){
     for(const target of party){spellRules?.removeBuffs?.(target);delete target.battleMirror;delete target.battleTailwindUntil;delete target.battleCoverTurn;delete target.battleCoverFor;if(target.battleFormBase)special?.clearForm(target);}
     add('effect',{lines:['ゾーマは　いてつくはどうを　はなった！','からだをおおっていた　まほうが','かきけされた！']});continue;
    }
    const [tag,name,lo,hi]=spells[action],element=['chill','freeze','ice'].includes(action)?'ice':action==='blast'?'blast':'fire';
    if(tag==='spell'&&(enemy.battleSeal||(enemy.battleBlackFogUntil??0)>=turn)){add('spell-fail',{actor:enemy.id,reason:'sealed'});continue;}
    add(tag,{actor:ekey,name,...(tag==='breath'?{lines:[' '+enemy.name+'は　'+name+'を　はいた！'].map(v=>v.trimStart())}:{})});
    for(const original of living()){
     if(!enemy.hp)break;
     if(!original.hp)continue;
     const member=shield(enemy,original);
     if(tag==='breath'&&skillAPI){
      const target=skillAPI.breathTarget(enemy,member,turn,spellRules,add);if(!target)continue;
      const raw=range(lo,hi);
      suffer(enemy,target,spellRules?.mitigateBreath?.(target,raw,element,turn)??medal?.reduce(target,raw,'breath',element)??raw,guards,'effectDamage');continue;
     }
     const ward=special?.ward({id:action==='ice'?'mahyado':'ionazun',caster:enemy,target:member,kind:tag,round:turn});
     if(ward?.reflected)add('spell-special',{actor:enemy.id,target:member.id,kind:'reflected'});
     const target=ward?.target||member;
     if(ward?.blocked){add('spell-special',{actor:enemy.id,target:target.id,kind:'iron-hit'});continue;}
     const geared=range(lo,hi);
     if(tag==='spell'&&ward?.reflected&&g.DQ3BattleResistance?.resists(target,element,rng)){add('spell-fail',{actor:enemy.id,target:target.id,reason:'resisted'});continue;}
     const raw=tag==='spell'?(g.DQ3BattleSpells?.mitigateMagic?.(target,geared,turn,action==='ice'?'ice':'blast')??medal?.reduce(target,geared,'spell',action==='ice'?'ice':'blast')??geared):geared;
     const amount=tag==='breath'?spellRules?.mitigateBreath?.(target,raw,element,turn)??medal?.reduce(target,raw,'breath',element)??raw:raw;
     suffer(enemy,target,amount,guards,'effectDamage');
    }
   }
 }
 function use(a,value){
   const key=value===114?'ひかりのたま':value;
   if(!a.items.includes(value)&&!a.items.includes(key))return;
   if(key==='けんじゃのいし'){
    add('item',{actor:a.id,name:key});
    for(const target of living()){
      const amount=Math.min(range(65,85),target.maxHp-target.hp);
      target.hp+=amount;
      add('effectHeal',{actor:a.id,target:target.id,amount,remainingHp:target.hp});
    }
    return;
   }
   const effect=g.DQ3Endgame?.battleItem({battleId:gr.id,item:key,lightRemoved});
   if(!effect)return;
   add('item',{actor:a.id,name:key});
   if(!effect.changed){add('effect',{lines:['しかし　なにも　おこらなかった！']});return;}
   lightRemoved=true;script=0;
   const light=cfg.cycleBoss?g.DQ3CycleBosses.adjustUnit(catalog['zoma-light'],cfg.cycleBoss):catalog['zoma-light'];
   spellRules?.removeBuffs?.(enemy);
   Object.assign(enemy,{nativeId:light.nativeId,monsterRecordId:light.monsterRecordId,attack:light.attack,defense:light.defense,agility:light.agility,regen:light.regen});
   add('effect',{lines:['たまは　いちだんと　あかるくかがやく！']});
   add('effect',{lines:['ひかりのいとが　まおうに　からみつき','やみのころもを　はぎとった！']});
 }
 function healingZoma(a,v){
   const checked=validateSpell(a,v);
   if(!checked?.ok)return;
   const s=checked.spell;
   a.mp-=s.mp;
   const meta={actor:a.id,target:enemy.id,spell:s.id,name:s.name,spellName:s.name,mp:s.mp,cost:s.mp,remainingMp:a.mp,group:gr.id};
   add('spell-cast',meta);
   if(a.battleDarkness||(a.battleBlackFogUntil??0)>=turn){add('spell-fail',{...meta,reason:'darkness'});return;}
   if(lightRemoved){
     const damage=zomaHealDamage(s.id,Math.floor(rng()*256));
     enemy.hp=Math.max(0,enemy.hp-damage);
     add('spell-damage',{...meta,damage,amount:damage,remainingHp:enemy.hp});
     if(!enemy.hp)add('knockout',{actor:enemy.id,spell:s.id});
   }else{
     const hp=enemy.hp, n=s.id==='behoma'?enemy.maxHp:range(s.min,s.max);
     enemy.hp=Math.min(enemy.maxHp,hp+n);
     add('spell-heal',{...meta,amount:enemy.hp-hp,healed:enemy.hp-hp,remainingHp:enemy.hp});
   }
 }
 function round(cmd){
   if(phase!=='command')throw Error('Battle is not awaiting commands');
   const p=living();if(special)cmd=special.completeCommands(cmd,p,turn);
   skillAPI?.validateLinks(cmd,p,turn,special);
   if(!skillAPI&&cmd.some(v=>v.type==='linkWait'))throw new TypeError('Links are disabled');
   const moves=new Map(cmd.map(c=>[c.actor,c]));
   if(cmd.length!==p.length||p.some(x=>!moves.has(x.id)))throw Error('Each conscious member needs a command');
   for(const a of p){
    const v=moves.get(a.id);
    if(v.type==='skill'){const h=skillAPI?.hdSkills(a,{hd,fighter:fighterEnabled||debugEnabled}).find(x=>x.id===v.skill&&x.id!=='spectacle-show');
     if(!h||a.mp<h.mp||!skillAPI.validSkillMove(h,v,p,liveGroups))throw TypeError('Invalid battle skill');}
    if(v.type==='cover'&&(!cfg.skillsEnabled||!skillAPI?.knowsCover(a,fighterEnabled)||!p.some(x=>x.id===v.target&&x!==a)))throw TypeError('Invalid cover target');
    if(v.type==='item'&&prizeItem(a,v)&&!items?.validate(prizeArgs(a,v))?.ok)throw TypeError('Invalid battle item for '+a.id);
    if(v.type==='spell'&&!(g.DQ3DualCast?.validate(a,v,validateSpell)??validateSpell(a,v))?.ok)
      throw TypeError('Invalid spell command for '+a.id);
   }
   events=[];
   const escape=p.find(x=>moves.get(x.id).type==='escape');
   const guard=new Set(p.filter(x=>moves.get(x.id).type==='defend').map(x=>x.id));
   if(escape){
     attempts++;add('escape-attempt',{actor:escape.id});add('escape-blocked');
     takeTurn(new Set());
   }else{
     const order=[...p,enemy].map(x=>[x,rule.initiative(skillAPI?.initiativeActor(x,turn)??x,rng()),(special?.prioritizes(moves.get(x.id))||0)+(skillAPI?.skillPriority(moves.get(x.id)?.skill)||0)]).sort((a,b)=>b[2]-a[2]||b[1]-a[1]);
     for(const [a] of order){
       if(!a.hp||!enemy.hp||!living().length||special?.immune(a,turn)||special&&!special.canAct(a,[...party,enemy],turn))continue;
       if(moves.get(a.id)?.type==='linkWait')continue;
       if(spellRules?.losesTurn?.(a,{rng,emit:add}))continue;
       if(a!==enemy&&medal?.has(a,'はんにゃのめん')){a.battleConfused=true;delete a.battleConfusionTurns;}
       const scrambled=spellRules?.confusedTarget?.(a,a===enemy?[enemy]:party,a===enemy?party:[enemy],rng);
       if(scrambled!==undefined){if(scrambled)attack(a,scrambled,guard);spellRules?.finishConfusedAction?.(a,add);continue;}
       if(a===enemy){takeTurn(guard);continue;}
       const v=moves.get(a.id);
       if(medal?.curseStops(a,v.type,rng,add))continue;
       const repeats=skillAPI?.beastActionCount(a,v,turn)??1;
       for(let n=0;n<repeats;n++){
       if(n&&(!enemy.hp||!skillAPI.aliveToRepeat(a)||special?.immune(a,turn)))break;
       if(v.type==='attack'&&v.group===gr.id){
        if(medal)medal.bossAttack(a,enemy,{rng,emit:add,hit:()=>attack(a,enemy,guard),direct:(n,t)=>suffer(a,enemy,n,guard,t)});
        else attack(a,enemy,guard);
       }
       if(v.type==='defend')add('defend',{actor:a.id});
       if(v.type==='cover'){a.battleCoverTurn=turn;a.battleCoverFor=v.target;add('cover-ready',{actor:a.id,target:v.target});}
       if(v.type==='item'){
        if(prizeItem(a,v)){const out=items.use(prizeArgs(a,v));if(out?.equipped)attack(a,enemy,guard);}
        else if(typeof v.item!=='number'||v.item===114)use(a,v.item);
       }
       if(v.type==='skill'&&skillAPI)skillAPI.executeSkill(a,v,{party,foes:[enemy],groupWithTargets:id=>id===gr.id?liveGroups[0]:null,living:list=>list.filter(x=>x.hp>0),rnd:rng,add,rules:rule,snapshot:clone,flinch,hdSand,fighterDodge,special,turn,warriorCharge,treasury:cfg.treasury});
       if(v.type==='dragon')special?.dragonBreath(a,[enemy],turn,{rng,emit:add,scheduled:true,hit:(b,n)=>suffer(a,b,n,guard,'effectDamage')});
       if(v.type==='spell'){
        if(n&&!validateSpell(a,v)?.ok)break;
        if(v.secondSpell)g.DQ3DualCast.play(a,v,liveGroups,validateSpell,(b,w)=>isZomaHeal(w)?healingZoma(b,w):spellRules.cast(castArgs(b,w)),b=>!special?.immune(b,turn),{rng,emit:add,round:turn,party});else if(isZomaHeal(v))healingZoma(a,v);else spellRules.cast(castArgs(a,v));
       }
       }
     }
   }
   if(living().length)skillAPI?.finishFireLink([enemy],turn,add,special);
   if(!living().length){phase='defeated';add('defeated');}
   else if(!enemy.hp){phase='victory';reward=skillAPI?.rewardWithLinks({...resultAward},party)??{...resultAward};add('victory',reward);}
   else{
     const amount=Math.min(enemy.regen,enemy.maxHp-enemy.hp);
     if(amount>0){enemy.hp+=amount;add('regenerate',{actor:ekey,amount,remainingHp:enemy.hp});}
     for(const [id,end] of warriorCharge)if(end<=turn||!party.some(a=>a.id===id&&a.hp>0))warriorCharge.delete(id);
     skillAPI?.finishSkills?.(party,turn,add);special?.finishRound([...party,enemy],turn,add);skillAPI?.advanceLinkSupport?.(party,turn+1,add);turn++;
   }
   return state();
 }
 function acknowledge(){
   if(phase!=='defeated'&&phase!=='victory')return state();
   const outcome=phase;phase='done';
   if(!delivered){
    delivered=true;
    const final=party.map(clone);
    for(const member of final){spellRules?.removeBuffs?.(member);special?.clear(member);}
    cfg.onFinish?.({outcome,party:final,reward});
   }
   return state();
 }
 const canAutoRound=()=>phase==='command'&&!!special&&living().length>0&&living().every(a=>special.immune(a,turn)||special.dragon(a,turn));
 const autoRound=()=>canAutoRound()?round(living().map(a=>({actor:a.id,type:'defend'}))):state();
 return {state,round,acknowledge,canAutoRound,autoRound};
}
function spawn(id){
 const def=catalog[id],asset=g.DQ3EndgameArt?.[id];
 if(!def||id==='zoma-light'||!asset)return null;
 return {id,groups:[{id,...def,members:[{id:id+':0',hp:def.hp,maxHp:def.maxHp}]}],
  positions:{[id+':0']:[asset.baseX,asset.baseY]},gold:def.gold,experience:def.experience,canEscape:false,
  evidence:'FC版の実測敵画素と一走行の初期HP。行動・効果のブラウザ再現は照合途上。'};
}
function create(cfg){
 const e=spawn(cfg.id);if(!e)return null;
 let model;
 const art=g.DQ3EndgameArt,pixels={};
 const drawEnemy=(ctx,id,x,y)=>{
  const variant=id==='zoma'&&model?.state().lightRemoved&&art['zoma-light']?'zoma-light':id;
  const frame=art[variant];if(!frame)return false;
  const p=pixels[variant]??(pixels[variant]=atob(frame.packed));
  for(let i=0;i<frame.w*frame.h;i++){
    const c=(p.charCodeAt(i>>1)>>(i&1?0:4))&15;
    if(c){ctx.fillStyle=frame.pal[c];ctx.fillRect(x+i%frame.w,y+(i/frame.w|0),1,1);}
  }
  return true;
 };
 return g.DQ3_NORMAL_BATTLE.create({...cfg,encounter:e,enemyArt:{art,drawEnemy},canEscape:false,
   suppressVictoryMessage:cfg.id==='zoma',
   allowSpellEnemyTarget:spell=>cfg.id==='zoma'&&Object.hasOwn(zomaHealing,spell?.id),
   ...(cfg.id==='zoma'?{victoryLines:()=>['ゾーマを　やっつけた！']}:{}),
   spellCommand:cfg.spellCommand??(typeof cfg.rules?.spells?.command==='function'?cfg.rules.spells.command:undefined),
   allowFighterSkills:true,sharedBossCommands:true,createModel:opts=>(model=createModel(opts)),
   itemCommand:({actor,state})=>[...actor.items.flatMap(x=>['ひかりのたま',114].includes(x)||x==='けんじゃのいし'&&!cfg.rules?.items?[{id:x,label:x===114?'ひかりのたま':x}]:[]),
     ...(cfg.rules?.items?.list?.(actor,{groups:state.groups,encounterId:cfg.id})||[])]
 });
}
const api=Object.freeze({create,spawn,createModel,catalog,zomaHealDamage,zomaGearDamage,supportsSpells:true,supportsItems:true});
g.DQ3EndgameBattle=g.DQ3_ENDGAME_BATTLE=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
