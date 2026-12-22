/* First encounter only: distinct native monster record 136 (not Baharata ID 137). */
(()=>{'use strict';
const id='shampane-kandata';
const rawArt=globalThis.DQ3FirstKandataArt||{};
const art={...rawArt,'underling-a':rawArt.underling,'underling-b':rawArt.underling,'underling-c':rawArt.underling};
const slots=[2,1,2,2,3,2,2,2];
const catalog={
 kandar:{name:'カンダタ',attack:65,defense:42,agility:19,experience:2200,gold:0,mp:0},
 underling:{name:'カンダタこぶん',attack:55,defense:31,agility:20,experience:80,gold:0,mp:0}
};
function spawn(key){
 if(key!==id)return null;
 const groups=[['kandar',140],['underling-a',52],['underling-b',50],['underling-c',45]].map(([type,hp],i)=>({
  id:type,...catalog[i?'underling':'kandar'],members:[{id:i?'underling:'+(i-1):'kandar:0',hp,maxHp:i?60:150,monsterRecordId:i?138:136}]}));
 const positions={'kandar:0':[55,93],'underling:0':[116,95],'underling:1':[164,95],'underling:2':[212,95]};
 return {id,groups,positions,experience:2440,gold:0,canEscape:false,evidence:'FC Rev 0A native record 136 and 138; HP and displayed positions from one original battle run.'};
}
function drawEnemy(ctx,id,x,y){
 const img=art[id];if(!img)return false;
 for(let j=0;j<img.h;j++)for(let i=0;i<img.w;i++){
  const v=+img.rows[j][i];if(v){ctx.fillStyle=img.pal[v];ctx.fillRect(x+i,y+j,1,1);}
 }
 return true;
}
function create(cfg={}){
 const encounter=spawn(cfg.id);
 if(!encounter)throw RangeError('Unknown first-Kandata formation');
 const n=globalThis.DQ3_NATIVE_RULES;
 return globalThis.DQ3_NORMAL_BATTLE.create({...cfg,encounter,enemyArt:{art,drawEnemy},nativeMiss:true,canEscape:false,
  rules:n.create({overrides:{
   laterInitiativeFirst:true,
   dodge:(a,d,r)=>!(a.side==='party'&&d.id.startsWith('kandar:'))&&n.nativeDodge(Math.floor(r*256)),
   defend:n=>n>>1,
   criticalDamage:(a,r)=>n.criticalDamage(a.attack,Math.floor(r*256)),
   enemyAction:({actor,rng})=>{
    if(!actor.id.startsWith('kandar:'))return null;
    const nativeSlot=slots[Math.floor(rng()*8)];
    if(nativeSlot===1)return {type:'guard'};
    if(nativeSlot===3)return {type:'critical-roll',threshold:32};
    return null;
   },
   targetIndex:(count,r,actor,rng)=>actor.side!=='enemy'?Math.floor(r*count):actor.id.startsWith('kandar:')
    ?n.kandarTargetIndex(count,Math.floor(r*256),rng):n.nativeTargetIndex(count,Math.floor(r*256)),
   initiative:({agility,thirdWorldUnlocked},r)=>n.nativeInitiative(Math.min(thirdWorldUnlocked===true?999:255,agility),Math.floor(r*256)),
   ...cfg.rules
  }})
 });
}
const api=Object.freeze({spawn,create,art,drawEnemy,supportsSpells:true,supportsItems:true});
globalThis.DQ3FirstKandataBattle=api;
if(typeof module!=='undefined')module.exports=api;
})();
