/* FC battle spell effects shared by the regular combat controllers. */
(()=>{'use strict';
const h={hero:7,cleric:3,sage:3}, m=l=>({mage:l,sage:l}), c=l=>({cleric:l,sage:l});
const entries=[
 ['nifram','ニフラム',2,'enemyGroup','banishGroup',0,0,h,'banish'],
 ['bashirura','バシルーラ',7,'enemyGroup','banishSingle',0,0,c(20),'agilityDown'],
 ['zaki','ザキ',7,'enemyGroup','deathSingle',0,0,c(22),'death'],
 ['zaraki','ザラキ',7,'enemyGroup','deathGroup',0,0,c(29),'death'],
 ['bomios','ボミオス',3,'enemyGroup','slow',100,100,m(13),'agilityDown'],
 ['rariho','ラリホー',3,'enemyGroup','sleep',0,0,{hero:18,...c(10)},'sleep'],
 // Optional DQ6 mastery spell; no FC level grants it.
 ['rarihoma','ラリホーマ',5,'enemyGroup','sleep',0,0,{},'sleep'],
 ['medapani','メダパニ',5,'enemyGroup','confuse',0,0,m(27),'confuse'],
 ['manusa','マヌーサ',4,'enemyGroup','blind',0,0,c(7),'blind'],
 ['mahotone','マホトーン',3,'enemyGroup','seal',0,0,{hero:20,...c(14)},'seal'],
 ['mahoutora','マホトラ',0,'enemyGroup','drainMp',5,10,m(15),'mpDrain'],
];
const single=new Set(['deathSingle','banishSingle','confuse','drainMp']);
const effects=new Set(entries.map(s=>s[4]));
const knownResistance=Object.freeze([0,77,179,255]);
function resists(u,s,rng){
 // Native class thresholds are measured for sleep/blind; other spell elements
 // have no claim of native fidelity until their rules/fixtures provide one.
 const n=u?.resistances?.[s.element];
 if(!Number.isInteger(n)||n<0||n>3)return undefined;
 if(!n)return false;
 if(n===3)return true;
 if(s.element==='sleep'||s.element==='blind')return Math.floor(rng()*256)<knownResistance[n];
 const rate=s.id==='zaraki'?[1,.55,.2,0]:[1,.7,.3,0];
 return rng()>=rate[n];
}
function apply({s,caster,u,rng,notify=()=>{},emit=()=>{}}){
 if(!effects.has(s.effect))return undefined;
 if(!u||!(u.hp>0))return false;
 switch(s.effect){
  case 'deathSingle':case 'deathGroup':case 'banishSingle':case 'banishGroup':{
   const banished=s.effect.startsWith('banish');
   if(!banished){
    const block=globalThis.DQ3MedalCombat?.protectDeath(u,s.id,rng);
    if(block){notify('effect',u,{lines:[block==='stone'?'いのちのいしが　くだけちった！':u.name+'は　しななかった！']});return true;}
   }
   u.hp=0;
   if(banished){u.fled=true;notify('spell-banish',u,{status:'banished',remainingHp:0});}
   else {u.condition='dead';notify('spell-death',u,{status:'dead',remainingHp:0});}
   emit('knockout',{actor:u.id,spell:s.id,banished});
   return true;
  }
  case 'slow':{
   if(!u.agility)return false;
   if(!Number.isFinite(u.battleBaseAgility))u.battleBaseAgility=u.agility;
   const delta=-u.agility;u.agility=0;
   notify('spell-buff',u,{stat:'agility',amount:delta,delta});return true;
  }
  case 'sleep':
   if(Number.isInteger(u.battleSleep))return false;
   u.battleSleep=s.id==='rarihoma'?4:3;notify('spell-status',u,{condition:'sleep',status:'sleep'});return true;
  case 'confuse':
   if(u.battleConfused)return false;
   u.battleConfused=true;if(caster.side==='enemy'&&u.side==='party')u.battleConfusionTurns=3;notify('spell-status',u,{condition:'confused',status:'confused'});return true;
  case 'blind':
   if(u.blinded)return false;
   u.blinded=true;notify('spell-status',u,{condition:'blind',status:'blind'});return true;
  case 'seal':
   if(u.battleSeal)return false;
   u.battleSeal=true;notify('spell-status',u,{condition:'silenced',status:'silenced'});return true;
  case 'drainMp':{
   const old=Math.max(0,Number(u.mp)||0);
   if(!old)return false;
   const amount=Math.min(old,s.min+Math.floor(rng()*(s.max-s.min+1)));
   u.mp=old-amount;
   const before=Number(caster.mp)||0,max=Number.isFinite(caster.maxMp)?caster.maxMp:65535;
   caster.mp=Math.max(before,Math.min(max,before+amount));
   notify('spell-drain-mp',u,{amount,gained:caster.mp-before,remainingMp:u.mp,casterMp:caster.mp});
   return true;
  }
 }
 return false;
}
const api=Object.freeze({entries:Object.freeze(entries.map(Object.freeze)),apply,resists,isSingle:effect=>single.has(effect)});
globalThis.DQ3BattleSpellExtra=api;if(typeof module!=='undefined')module.exports=api;
})();
