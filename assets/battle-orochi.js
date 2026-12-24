/* Orochi battle bridge: native reference stats, reward, positions and indexed art.
 * Private custom model reuses the shared battle UI hook. */
(function(g){'use strict';
const ids=Object.freeze(['orochi-cave','orochi-jipang']);
const orochi={"w":64,"h":64,"baseY":80,"pal":["#000000","#0040ff","#038c00","#084a08","#401800","#ff49df","#ffffff"],"rows":["0000000000000000000000011100000000000011100000000000000000000000","0000000000000000000000111000000000000001110000000000000000000000","0000000000000000000001110011000000001100111000000000000000000000","0000000000000000000001110110000000000110111000000000000000000000","0000000000000000000010001110000000000111000100000000000000000000","0000000000000000022010220110000000000110220102200000000000000000","0000000000000000020202020010110000110100202020200000000000000000","0000000000000000005020502201100000011022050205000000000000000000","0000000000000000305505503020100000010203055055030000000000000000","0000000000000002230030032020100000010202300300322000000000000000","0000000000000000003323320502011001102050233233000000000000000000","0000000000000002222222205002010000102005022222222000000000000000","0000000000000022222222205520200000020255022222222200000000000000","0000000000000020202220055002200000022005500222020200000000000000","0000000000000102222005650550200000020550565002222010000000000000","0000000000001006046556500005200000025000056556406001000000000000","0000000000011000045500500550200000020550050055400001100000000000","0000000000111000105465000005020000205000005645010001110000000000","0000000000110001104050005550220000220555000504011000110000000000","0000000001111011040100000005020000205000000010401101111000000000","0000000001001111001101055555220000225555501011001111001000000000","0000000000220011111111100002220000222000011111111100220000000000","0000000202020200110000010553200000023550100000110020202020000000","0000000020503222002222200030200000020300022222002223050200000000","0000000505503202220222222033220000223302222220222023055050000000","0220002020030220222202202203320000233022022022220220300202000220","2202222223302222050522222220320000230222222250502222033222222022","2222222222220022050505020220332002330220205050502200222222222222","0646422222205502050505052222033003302222505050502055022222246460","0044464460055050500050552202033003302022550500050505500644644400","0000044446555550000000505222030220302225050000000555550444400060","0000005550555500000000055222202222022225500000000055550555000000","0000555005550000000000000202202222022020000000000000555005550000","0000000655000000000002055222220220222225502000000000005560000000","0006465500000000000022050222222222222220502200000000000055646000","0000550000000000000222002202202222022022002220000000000000550000","0000000000000000000220552222222112222222550220000000000000000000","0000000000000000002222022222202112022222202222000000000000000000","0000000000000000202022222022022002202202222202020000000000000000","0000000000000002022222222222022112202222222222202000000000000000","0000000000000022022220220222020110202220220222202200000000000000","0000000000000222020222222222022002202222222220202220000000000000","0000000000000230222222222222022112202222222222220320000000000000","0000000000002030222220222020202112020202220222220302000000000000","0000000000002330222022222220222002220222222202220332000000000000","0000000000002330022222202220202112020222022222200332000000000000","0000000000000302222233222020020110200202223322222030000000000000","0000000000000002020303322220222112220222233030202000000000000000","0000000000000022223333332330202112020332333333222200000000000000","0000000000022020233330333303050220503033330333320202200000000000","0000000000620223333303333303055005503033333033333220260000000000","0000000000000230333000033023300220033203300003330320000000000000","0000000000060233333300000022322002232200000033333320600000000000","0000000000000033333330000002020220202000000333333300000000000000","0000000000006003333333000005222222225000003333333006000000000000","0000000000002203330036000000220220220000006300333022000000000000","0000000000060023000000000000022002200000000000003200600000000000","0000000000000630000000000000060000600000000000000360000000000000","0000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000050550500000000000000000000000000000","0000000000000000000000000000050550500000000000000000000000000000","0000000000000000000000000000056556500000000000000000000000000000","0000000000000000000000000000005005000000000000000000000000000000","0000000000000000000000000000005555000000000000000000000000000000"]};
const art=Object.freeze({orochi});
function spawn(id){
 const which=ids.indexOf(id);if(which<0)return null;
 const hp=which===0?280:284;
 return {id,evidence,positions:{'orochi:0':[96,80]},experience:8040,gold:200,canEscape:false,
  native:{enemyId:21,actionsPerTurnObserved:2,breathObserved:true,secondHpIsSample:true},
  groups:[{id:'orochi',name:'やまたのおろち',attack:120,defense:68,agility:50,experience:8040,gold:200,
   members:[{id:'orochi:0',hp,maxHp:hp}]}]};
}
function drawEnemy(ctx,id,x,y){
 const p=art[id];if(!p)return false;
 for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){const index=+p.rows[j][i];if(index){ctx.fillStyle=p.pal[index];ctx.fillRect(x+i,y+j,1,1);}}
 return true;
}
// Native captures: both encounters have two action slots, observed
// as strike/strike, breath/breath, and the two mixed orders. Exact RNG/weights,
// breath endpoint distribution, and party resistances are not established.
const evidence='FC Rev 0A：通常打撃・ほのお・毎ラウンド2回行動・戦闘画像を確認。選択率、乱数列、耐性と行動順は暫定。';
function createModel({party,groups,rng=Math.random,rules={},onFinish,fighterSkills=false,hdJobs=false,debugSkillsEnabled=false,skillsEnabled=false,treasury}){
 const gr=groups?.[0],orig=gr?.members?.[0];
 if(!orig||gr.id!=='orochi'||groups.length!==1||gr.members.length!==1||!Array.isArray(party)||!party.length||party.length>4)
   throw new TypeError('Orochi expects one enemy and a party of one to four');
 const foes={...gr,...orig,side:'enemy'};
 delete foes.members;
 const spellRules=rules.spells?.list&&rules.spells?.validate&&rules.spells?.cast?rules.spells:null;
 const medal=g.DQ3MedalCombat,special=spellRules?.special,skills=(fighterSkills||hdJobs||skillsEnabled||debugSkillsEnabled)?g.DQ3_WAR_RESEARCH:null;
 const usable=a=>skills?.hdSkills(a,{fighter:fighterSkills,hd:hdJobs||debugSkillsEnabled}).filter(v=>v.id!=='spectacle-show')??[];
 const itemRules=rules.items?.list&&rules.items?.validate&&rules.items?.use?rules.items:null;
 const heroes=party.map(h=>({...h,side:'party',maxHp:h.maxHp??h.hp,mp:h.mp||0,
  ...(Array.isArray(h.items)?{items:h.items.slice()}:{}),
  ...(Array.isArray(h.equippedSlots)?{equippedSlots:h.equippedSlots.slice()}:{}),
  ...(Array.isArray(h.spells)?{spells:h.spells.slice()}:{})}));
 const spellGroups=[{...gr,members:[foes]}];
 const copy=x=>({...x,...(Array.isArray(x.items)?{items:x.items.slice()}:{}),
  ...(Array.isArray(x.equippedSlots)?{equippedSlots:x.equippedSlots.slice()}:{}),
  ...(Array.isArray(x.spells)?{spells:x.spells.slice()}:{})});
 if(!heroes.some(a=>a.hp>0)||new Set(heroes.map(h=>h.id)).size!==heroes.length)throw new TypeError('Living, uniquely identified party required');
 let phase='command',events=[],attempts=0,turn=1,sequence=0,reward=null,sent=false;
 const living=()=>heroes.filter(a=>a.hp>0);
 const state=()=>({phase,turn,attempts,ruleProvenance:evidence,party:heroes.map(copy),
   groups:[{...gr,remaining:+(foes.hp>0),members:[{...foes}]}],events:events.map(x=>({...x})),reward:reward&&{...reward},finished:phase==='done'});
 const add=(type,x={})=>events.push({type,sequence:sequence++,turn,...x});
 const shield=(actor,target)=>skills?.bossCover(actor,target,heroes,turn,special,add)??target;
 const roll=()=>{const v=rng();if(!Number.isFinite(v)||v<0||v>=1)throw new RangeError('Roll outside [0,1)');return v;};
 function amount(n){if(!Number.isFinite(n)||n<0)throw new RangeError('Invalid Orochi damage');return Math.floor(n);}
 function hurt(a,b,n,type,guarded){
   if(special?.immune(b,turn)){add('spell-special',{actor:a.id,target:b.id,kind:'iron-hit'});return;}
   const damage=amount(skills?.stanceDamage(b,n,turn)??n);b.hp=Math.max(0,b.hp-damage);
   add(type,{actor:a.id,target:b.id,damage,remainingHp:b.hp,defended:guarded});
   if(!b.hp){if(skills?.linkKnockout)skills.linkKnockout(b,turn,add);else{b.condition='dead';add('knockout',{actor:b.id,target:b.id});}}
 }
 const guardedDamage=(n,b,guards)=>guards.has(b.id)?(rules.defend?.(n)??Math.floor(n/2)):n;
 function hit(a,b,guards){
   if(!b?.hp)return;
   const first=b,p=a===foes?g.DQ3_LINK_SUPPORT?.intercept(heroes,b,turn,roll):null;
   if(p){add('cover-hit',{actor:p.id,target:b.id});b=p;}
   b=shield(a,b);
   const miss=roll();if((rules.dodge?.(a,b,miss)??(miss<.03))||a===foes&&(g.DQ3_LINK_SUPPORT?.evasion(b,turn,roll)||medal?.evade(b,roll))){
     add('dodge',{actor:a.id,target:b.id});if(a===foes)skills?.linkCounter?.(b,a,{dodge:true},turn,add,rules,roll,special);return;
   }
   if(spellRules?.blindMiss?.(a,roll)){add('attack-miss',{actor:a.id,target:b.id});return;}
   const r=roll(),aa=skills?.linkCombatStats?.(a,turn)??a,bb=skills?.linkCombatStats?.(b,turn)??b;
   const n=amount(rules.damage?.(aa,bb,r)??g.DQ3_NATIVE_RULES.physicalDamage(aa.attack,bb.defense,Math.floor(r*256)));
   b=skills?.deflectTarget(a,b,heroes,[foes],turn,special,roll,add)??b;
   const before=b.hp,rawFinal=guardedDamage(medal?.physical(a,b,n,roll)??n,b,guards);
   const final=a===foes?medal?.bossShield(b,rawFinal)??rawFinal:rawFinal;hurt(a,b,final,'attack',guards.has(b.id));
   if(a===foes)medal?.bossShieldEcho(b,final,heroes,roll,add);
   if(a===foes&&before>b.hp)skills?.linkCounter?.(b,a,{intercepted:b!==first,damage:before-b.hp},turn,add,rules,roll,special);
 }
 function foeAction(guards,slot){
   const targets=living();if(!foes.hp||!targets.length)return;
   const r=roll(), move=rules.orochiAction?.({turn,slot},r)??(r<.5?'attack':'breath');
   if(move==='attack'){hit(foes,targets[Math.floor(roll()*targets.length)],guards);return;}
   if(move!=='breath')throw new TypeError('Unknown Orochi action');
   add('breath',{actor:foes.id,name:'ほのお'});
   for(const original of targets){
     if(!foes.hp)break;
     if(!original.hp)continue;
     const protectedTarget=shield(foes,original);
     const target=skills?skills.breathTarget(foes,protectedTarget,turn,spellRules,add):protectedTarget;if(!target)continue;
     const r=roll(),n=amount(rules.spellDamage?.({name:'ほのお',actor:foes,target,kind:'breath'},r)??(30+Math.floor(r*10)));
     hurt(foes,target,guardedDamage(spellRules?.mitigateBreath?.(target,n,'fire',turn)??medal?.reduce(target,n,'breath','fire')??n,target,guards),'effectDamage',guards.has(target.id));
   }
 }
 const spellInput=(actor,c)=>({caster:actor,spellId:c.spell,targetId:c.target,groupId:c.group,party:heroes,groups:spellGroups,rng:roll,emit:add,round:turn,noLinkEcho:c.noLinkEcho});
 const itemInput=(actor,c)=>({actor,itemSlot:c.item,targetId:c.target,groupId:c.group,groups:spellGroups,encounterId:gr.id,equip:c.itemEquip===true,party:heroes,rng:roll,emit:add,round:turn});
 function round(commands){
   if(phase!=='command')throw new Error('Orochi battle is not waiting for commands');
   const current=living(),by=new Map();
   if(special&&Array.isArray(commands))commands=special.completeCommands(commands,current,turn);
   if(!Array.isArray(commands)||commands.length!==current.length)throw new TypeError('One command per living actor required');
   skills?.validateLinks(commands,current,turn,special);
   for(const c of commands){
     const a=current.find(a=>a.id===c?.actor);
     if(!a||by.has(c.actor))throw new TypeError('Invalid Orochi command');
     const valid=c.type==='dragon'?special?.dragon(a,turn):c.type==='spell'?(g.DQ3DualCast?.validate(a,c,(b,v)=>spellRules?.validate(spellInput(b,v)))??spellRules?.validate(spellInput(a,c)))?.ok:
      c.type==='skill'?usable(a).some(v=>v.id===c.skill&&a.mp>=v.mp&&skills.validSkillMove(v,c,current,spellGroups)):
      c.type==='cover'?skillsEnabled&&skills?.knowsCover(a,fighterSkills)&&current.some(x=>x.id===c.target&&x!==a):
      c.type==='item'?itemRules?.validate(itemInput(a,c))?.ok:
      c.type==='attack'?c.group===gr.id:c.type==='defend'||c.type==='escape'||c.type==='linkWait'&&!!skills;
     if(!valid)throw new TypeError('Invalid Orochi command');
     by.set(c.actor,c);
   }
   events=[];
   const guards=new Set(current.filter(a=>by.get(a.id).type==='defend').map(a=>a.id));
   const flee=current.find(a=>by.get(a.id).type==='escape');
   if(flee){
     attempts++;add('escape-attempt',{actor:flee.id,attempt:attempts});add('escape-blocked',{actor:flee.id,allowed:false});
     const none=new Set();foeAction(none,0);foeAction(none,1);
   }else{
     const order=[...current,foes].map((a,i)=>{const r=roll(),f=skills?.initiativeActor(a,turn)??a;return [a,rules.initiative?.(f,r)??(f.agility+Math.floor(r*8)),i,(special?.prioritizes(by.get(a.id))||0)+(skills?.skillPriority(by.get(a.id)?.skill)||0)];})
       .sort((a,b)=>b[3]-a[3]||b[1]-a[1]||a[2]-b[2]);
     for(const [actor] of order){
       if(!actor.hp||!foes.hp||!living().length||special?.immune(actor,turn)||special&&!special.canAct(actor,[...heroes,foes],turn))continue;
       if(by.get(actor.id)?.type==='linkWait')continue;
       if(spellRules?.losesTurn?.(actor,{rng:roll,emit:add}))continue;
       if(actor!==foes&&medal?.has(actor,'はんにゃのめん')){actor.battleConfused=true;delete actor.battleConfusionTurns;}
       const scrambled=spellRules?.confusedTarget?.(actor,actor===foes?[foes]:heroes,actor===foes?heroes:[foes],roll);
       if(scrambled!==undefined){if(scrambled)hit(actor,scrambled,guards);spellRules?.finishConfusedAction?.(actor,add);continue;}
       if(actor===foes){foeAction(guards,0);foeAction(guards,1);}
       else {
        const chosen=by.get(actor.id);
        if(medal?.curseStops(actor,chosen.type,roll,add))continue;
        const repeats=skills?.beastActionCount(actor,chosen,turn)??1;
        for(let n=0;n<repeats;n++){
        if(n&&(!foes.hp||!skills.aliveToRepeat(actor)||special?.immune(actor,turn)))break;
        if(chosen.type==='dragon')special?.dragonBreath(actor,[foes],turn,{rng:roll,emit:add,scheduled:true,hit:(b,n)=>hurt(actor,b,n,'effectDamage',false)});
        else if(chosen.type==='skill')skills.executeSkill(actor,chosen,{party:heroes,foes:[foes],groupWithTargets:id=>id===gr.id&&foes.hp>0?spellGroups[0]:null,living:list=>list.filter(x=>x.hp>0),rnd:roll,add,rules,snapshot:copy,special,turn,treasury});
        else if(chosen.type==='defend')add('defend',{actor:actor.id});
        else if(chosen.type==='cover'){actor.battleCoverTurn=turn;actor.battleCoverFor=chosen.target;add('cover-ready',{actor:actor.id,target:chosen.target});}
        else if(chosen.type==='spell'){if(chosen.secondSpell)g.DQ3DualCast.play(actor,chosen,spellGroups,(b,v)=>spellRules.validate(spellInput(b,v)),(b,v)=>spellRules.cast(spellInput(b,v)),b=>!special?.immune(b,turn),{rng:roll,emit:add,round:turn,party:heroes});else{const args=spellInput(actor,chosen);if(n&&!spellRules.validate(args)?.ok)break;spellRules.cast(args);}}
        else if(chosen.type==='item'){const out=itemRules.use(itemInput(actor,chosen));if(out?.equipped)hit(actor,foes,guards);}
        else if(medal)medal.bossAttack(actor,foes,{rng:roll,emit:add,hit:()=>hit(actor,foes,guards),direct:(n,t)=>hurt(actor,foes,n,t,false)});
        else hit(actor,foes,guards);
        }
       }
     }
   }
   if(living().length)skills?.finishFireLink([foes],turn,add,special);
   if(!living().length){phase='defeated';reward={gold:0,experience:0};add('defeated');}
   else if(!foes.hp){phase='victory';const base={gold:gr.gold,experience:gr.experience};reward=skills?.rewardWithLinks(base,heroes)??base;add('victory',reward);}
   else {skills?.finishSkills?.(heroes,turn,add);special?.finishRound([...heroes,foes],turn,add);skills?.advanceLinkSupport?.(heroes,turn+1,add);turn++;}
   return state();
 }
 function acknowledge(){
   if(phase==='victory'||phase==='defeated'){
     const outcome=phase;phase='done';
     if(!sent){
    sent=true;
    const finalParty=heroes.map(a=>{const v=copy(a);spellRules?.removeBuffs?.(v);special?.clear(v);return v;});
    onFinish?.({outcome,party:finalParty,reward:{...reward}});
   }
   }
   return state();
 }
 const canAutoRound=()=>phase==='command'&&!!special&&living().length>0&&living().every(a=>special.immune(a,turn)||special.dragon(a,turn));
 const autoRound=()=>canAutoRound()?round(living().map(a=>({actor:a.id,type:'defend'}))):state();
 return Object.freeze({state,round,acknowledge,canAutoRound,autoRound});
}

function create(cfg={}){
 const encounter=spawn(cfg.id);if(!encounter)throw new RangeError('Unknown native Orochi formation');
 if(!g.DQ3_NORMAL_BATTLE||!g.DQ3_NATIVE_RULES)throw new Error('Load normal battle and native physical rules first');
 const rules=g.DQ3_NATIVE_RULES.create({overrides:cfg.rules||{}});
 return g.DQ3_NORMAL_BATTLE.create({...cfg,encounter,enemyArt:{art,drawEnemy},canEscape:false,nativeMiss:true,createModel,allowFighterSkills:true,sharedBossCommands:true,
   ...(rules.spells?{spellCommand:({actor})=>rules.spells.list(actor)}:{}),
   ...(rules.items?{itemCommand:({actor,state})=>rules.items.list(actor,{groups:state.groups,encounterId:encounter.id})}:{}),
   rules});
}
const api=Object.freeze({ids,art,spawn,drawEnemy,create,createModel,supportsSpells:true,supportsItems:true});
g.DQ3_OROCHI_BATTLE=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
