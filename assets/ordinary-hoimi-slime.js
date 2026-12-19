(function(g){'use strict';
// Requires the authenticated lower-world composition, a
// healthy solo attacker/defender.
const rows=[2,54,54,2,54,54,54,54], ticket={};
const target=(foes,actor,rng)=>{
 const live=foes.filter(x=>x.hp>0), other=live.filter(x=>x.group!==actor.group), pool=other.length?other:live.filter(x=>x.group===actor.group);
 if(!pool.length)return null;
 const byte=Math.floor(rng()*256),step=(255/pool.length|0)+1;
 return pool[Math.min(pool.length-1,Math.max(0,Math.ceil(byte/step)-1))];
};
const unstable=a=>a.condition&&a.condition!=='normal'||a.battleDarkness||a.battleSeal||a.spellSilenced||a.battleSleep||a.battleConfusion||a.battleIron;
function create(e,base,partySize=1){
 if(!e?.nativeDungeon||e.groups.map(x=>x.nativeId+'x'+x.members.length).join('+')!=='0x3+9x2+57x2+108x1'||!base?.validate||!base?.cast)return null;
 const reserved=new Map();
 const accepts=c=>c.caster?.nativeId===9&&c.enemyPower===ticket&&c.spellId==='hoimi';
 const spell={id:'hoimi',name:'ホイミ',mp:3};
 return {
  reserveBeforeInitiative:true,
  reserveEnemy({foes,party,rng,turn,commands}){
   reserved.clear();
   if(![1,4].includes(partySize)||party.length!==partySize||commands?.length!==party.length||!commands.every(c=>['attack','defend'].includes(c?.type))||party.some(a=>a.hp<=0)||party.some(unstable)||foes.some(x=>x.hp>0&&unstable(x)))return;
   for(const a of foes.filter(x=>x.hp>0&&x.nativeId===9&&x.mp===255)){
    const slot=Math.floor(rng()*8),act=rows[slot];
    if(act!==54)continue;
    const t=target(foes,a,rng);
    if(t)reserved.set(a.id,{turn,type:'spell',id:'hoimi',target:t.id,power:ticket});
   }
  },
  enemyAction({actor,enemies,turn}){
   const c=reserved.get(actor.id);reserved.delete(actor.id);
   if(c?.turn===turn&&actor.mp===255&&!unstable(actor)&&!enemies.some(x=>x.id===c.target&&x.hp>0&&unstable(x)))return c;
   return null; // deliberately falls back to unmodified battle logic
  },
  spells:{...base,
   validate(c){return accepts(c)?{ok:true,spell}:base.validate(c);},
   cast(c){
    if(!accepts(c))return base.cast(c);
    const {caster,targetId,emit}=c,t=c.party.find(x=>x.id===targetId&&x.hp>0&&!unstable(x));
    const meta={actor:caster.id,spell:'hoimi',name:'ホイミ',spellName:'ホイミ',cost:0,mp:0,remainingMp:255};
    emit('spell-cast',meta);
    // Original announces the cast but produces no heal/result text on a vanished reservation.
    if(!t)return {ok:true,spent:0,affected:[]};
    // In this sole formation every eligible target max HP <=30. Native
    // Hoimi's validated base minimum is 30; result clamps to that max.
    c.rng();c.rng(); // The two native $AD63 requests observed on healing, even with HP clamp.
    const old=t.hp;t.hp=t.maxHp;
    emit('spell-heal',{...meta,target:t.id,amount:t.hp-old,healed:t.hp-old,remainingHp:t.hp});
    return {ok:true,spent:0,affected:[t.id]};
   }
  }
 };
}
g.DQ3OrdinaryHoimiSlime={create};
})(globalThis);
