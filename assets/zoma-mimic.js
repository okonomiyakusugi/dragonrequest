/* FC JP Rev0A: only the two ID98 encounter chests on r203. */
(function(g){'use strict';
const image={"id":98,"x":114,"baseY":90,"w":31,"h":36,"pal":["#000000","#e7d5c4","#00286d","#bef2ff","#102f00","#ffffff","#c55bff"],"rows":["0000000000000000000111000000000","0000000000000000222000110000000","0000000000000211102222001000000","0000000000222200110020020100000","0000000222220022011102222010000","0000001002002220110110001111000","0000111110222000110111111333000","0001100011020220111111333333000","0011020201102001111333330330000","0010202200110111333330004030000","0010022022011333330004444000000","0010220220113333004444440000000","0010202201130033044444400000000","0010022011330403044444000000000","0010220113004440440044440000000","0011001133044044405504440400000","0001011300440550056550444400000","0001113304405655050050444403000","0000100044405505004404444403000","0001110004405040444400044003300","0001011330440444000066604333100","0011001130044440666606663311110","0010010113304436666660666110100","0110102011300433636660666101100","0102010201133033316660666021000","1100201010113311110666066601000","1022020102011110000666066610000","1102202020110002220666606660000","0110220220102222002066606666000","0011022001102000222066660666660","0001102201000222200066666066666","0000110011022200011166666666666","0000011010200011110006666666666","0000001110011110000006666666666","0000000101110000000000666666660","0000000010000000000000006666600"]};
const id='zoma-chest-mimic',name='ミミック',member=id+':0',nativeId=98;
const rows=Object.freeze([2,2,39,39,39,34,20,32]),weights=[2,4,6,8,10,12,14,200];
const spells=Object.freeze({
 20:{id:'merami',name:'メラミ',mp:6},32:{id:'zaraki',name:'ザラキ',mp:8},
 34:{id:'rariho',name:'ラリホー',mp:3},39:{id:'mahoutora',name:'マホトラ',mp:0}
});
const active=u=>u?.hp>0&&u.condition!=='dead',byte=rng=>Math.floor(256*rng());
const clampByte=n=>Math.max(0,Math.min(255,Math.trunc(n)||0));
const sealed=u=>u?.battleSeal||u?.spellSilenced||u?.condition==='silenced';
function threshold(luck,base){return (Math.floor((384-clampByte(luck))/2)*base)>>7;}
function pick(n,masked=0){
 let bonus=0,d=7;for(let i=0;i<8;i++)if(masked&(1<<i))bonus+=Math.floor(weights[i]/d--);
 let t=0;for(let i=0;i<8;i++){if(masked&(1<<i))continue;t+=weights[i]+bonus;
  if(n<t||((255^masked)>>(i+1))===0)return [i,rows[i]];
 }
 return [-1,2];
}
function pickTarget(rows,rng){
 if(!rows.length)return null;
 const n=rows.length,k=byte(rng),limit=Math.floor(255/n)+1;
 return rows[Math.min(n-1,Math.max(0,Math.ceil(k/limit)-1))];
}
const drawEnemy=(ctx,k,x,y)=>{
 if(k!==id||!image)return false;
 for(let yy=0;yy<image.h;yy++)for(let xx=0;xx<image.w;xx++){
  const i=parseInt(image.rows[yy][xx],16);if(i){ctx.fillStyle=image.pal[i];ctx.fillRect(x+xx,y+yy,1,1);}
 }
 return true;
};
function encounter({room,x,y,rng=Math.random}={}){
 if(room!=='r203'||y!==19||(x!==19&&x!==24)||!image||typeof rng!=='function')return null;
 const hp=240-((61*byte(rng))>>8);
 return {id,nativeDungeon:true,zomaMimic:true,chest:{room,x,y},enemyArt:{art:{[id]:image},drawEnemy},
  positions:{[member]:[image.x,image.baseY]},
  groups:[{id,name,nativeId,attack:94,defense:78,agility:100,experience:735,gold:42,
    members:[{id:member,hp,maxHp:240,nativeId,mp:10,maxMp:10}]}]};
}
function valid(e){return e?.id===id&&e.zomaMimic===true&&e.chest?.room==='r203'&&e.chest.y===19&&[19,24].includes(e.chest.x)&&
 e.groups?.length===1&&e.groups[0].nativeId===98&&e.groups[0].members?.length===1;}
function prepare(e,base){
 if(!valid(e)||!base||typeof base.cast!=='function'||typeof base.validate!=='function')return null;
 const token={},reserved=new Map(),byId=Object.fromEntries(Object.values(spells).map(s=>[s.id,s]));
 function command(actor,party,rng){
  let mask=0;
  for(let i=0;i<8;i++){
   const [slot,action]=pick(byte(rng),mask);mask|=1<<slot;if(action===2)return action;
   if(sealed(actor))continue;
   if(action===34&&party.filter(active).every(a=>Number.isInteger(a.battleSleep)))continue;
   if(action===39&&party.filter(active).every(a=>!a.mp))continue;
   return action;
  }
  return 2;
 }
 function reserveEnemy({foes,party,rng}){
  reserved.clear();
  for(const actor of foes.filter(a=>a.nativeId===98&&active(a)))reserved.set(actor.id,[command(actor,party,rng),command(actor,party,rng)]);
 }
 function enemyAction({actor,party,rng}){
  if(actor.nativeId!==98)return null;
  const n=reserved.get(actor.id)?.shift()??command(actor,party,rng),s=spells[n];
  return s?{type:'spell',id:s.id,power:token}:{type:'attack'};
 }
 const accepts=q=>q.caster?.side==='enemy'&&q.caster?.nativeId===98&&q.enemyPower===token&&Boolean(byId[q.spellId]);
 const validate=q=>accepts(q)?{ok:true,spell:byId[q.spellId]}:base.validate(q);
 function cast(q){
  if(!accepts(q))return base.cast(q);
  const {caster,rng=Math.random,round,guardedTargets,emit=()=>{}}=q,s=byId[q.spellId],spell=s.id;
  if(sealed(caster))return {ok:false,reason:'sealed',spent:0};
  const insufficient=caster.mp<s.mp,spent=insufficient?0:s.mp;
  caster.mp-=spent;
  const meta={actor:caster.id,spell,name:s.name,spellName:s.name,mp:spent,cost:spent,remainingMp:caster.mp};
  emit('spell-cast',meta);
  if(insufficient){emit('spell-fail',{...meta,reason:'mp'});return {ok:false,reason:'mp',spent};}
  if(caster.battleDarkness){emit('effect',{...meta,lines:['しかし　じゅもんは　かきけされた！']});return {ok:true,spent,affected:[]};}
  let targets=q.groups.find(gr=>gr.id==='party')?.members.filter(active)||[];
  if(spell==='mahoutora'||spell==='merami')targets=[pickTarget(targets,rng)].filter(Boolean);
  const affected=[];
  for(const incoming of targets){
   if(!active(incoming))continue;
   const ward=base.special?.ward?.({id:spell,caster,target:incoming,round});
   const t=ward?.target||incoming;
   if(ward?.reflected)emit('spell-special',{...meta,target:incoming.id,kind:'reflected',reflectedTo:t.id});
   if(ward?.blocked){emit('spell-special',{...meta,target:t.id,kind:'iron-hit'});continue;}
   if(!active(t))continue;
   if(ward?.reflected&&g.DQ3BattleResistance?.resists(t,{zaraki:'death',rariho:'sleep',mahoutora:'mpDrain',merami:'fire'}[spell],rng,spell)){emit('spell-fail',{...meta,target:t.id,reason:'resisted'});continue;}
   if(spell==='zaraki'||spell==='rariho'){
    const death=spell==='zaraki';
    if(!ward?.reflected&&byte(rng)>=threshold(t.nativeLuck,death?32:96)||!death&&(Number.isInteger(t.battleSleep)||g.DQ3MedalCombat?.protects(t,'sleep',rng))){
     emit('effect',{...meta,target:t.id,lines:[t.name+(death?'は　しななかった！':'は　ねむらなかった！')]});continue;
    }
    if(death){
     const block=g.DQ3MedalCombat?.protectDeath(t,spell, rng);
     if(block){emit('effect',{...meta,target:t.id,lines:block==='stone'?['いのちのいしは　'+t.name+'の','みがわりとなり　くだけちった！']:[t.name+'は　しななかった！']});continue;}
     t.hp=0;t.condition='dead';emit('spell-death',{...meta,target:t.id,remainingHp:0,status:'dead',lines:[t.name+'は　しんでしまった！']});emit('knockout',{actor:t.id,spell});
    }else{t.battleSleep=3;emit('spell-status',{...meta,target:t.id,condition:'sleep',status:'sleep'});}
   }else if(spell==='mahoutora'){
    const amount=g.DQ3MedalCombat?.protects(t,'mpDrain',rng)?0:Math.min(t.mp||0,5+((6*byte(rng))>>8));
    if(!amount){emit('spell-fail',{...meta,target:t.id,reason:'resisted'});continue;}
    t.mp-=amount;const cap=caster.maxMp??10,before=caster.mp;caster.mp=Math.min(cap,caster.mp+amount);
    emit('spell-drain-mp',{...meta,target:t.id,amount,gained:caster.mp-before,remainingMp:t.mp,casterMp:caster.mp});
   }else {
    const rolled=52+((10*byte(rng))>>8);
    let damage=g.DQ3BattleSpells?.mitigateMagic(t,rolled,round??1,'fire')??rolled;
    if(guardedTargets?.has(t.id))damage>>=1;
    t.hp=Math.max(0,t.hp-damage);
    emit('spell-damage',{...meta,target:t.id,amount:damage,damage,remainingHp:t.hp,lines:[t.name+'は　'+String(damage).replace(/[0-9]/g,n=>'０１２３４５６７８９'[+n])+'のダメージをうけた！！']});
    if(!t.hp){t.condition='dead';emit('knockout',{actor:t.id,spell});}
   }
   affected.push(t.id);
  }
  return {ok:true,spent,affected};
 }
 return {rules:{reserveEnemy,enemyAction,enemyActionCount:actor=>actor.nativeId===98?2:1,
  initiative:(actor,roll)=>g.DQ3_NATIVE_RULES.nativeInitiative(actor.thirdWorldUnlocked===true?Math.min(999,Math.max(0,Math.trunc(actor.agility))):clampByte(actor.agility),Math.floor(roll*256)),
  targetIndex:(n,roll)=>g.DQ3_NATIVE_RULES.nativeTargetIndex(n,Math.floor(roll*256)),laterInitiativeFirst:true,
  spells:{...base,validate,cast}}};
}
g.DQ3ZomaMimic=Object.freeze({encounter,prepare,pick,threshold});
})(globalThis);
