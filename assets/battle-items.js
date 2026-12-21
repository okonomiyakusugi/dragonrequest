/* FC Rev0A normal battle item primitive. Host must opt in; no field mutations. */
(function(g){'use strict';
const STAFF='いかづちのつえ',fireClasses="0000000002000000100010110011110301130110131100210310212103312121110011001100213121011210112000310121232200123022001110122121210013102230111",
 SWORD='おうじゃのけん',windClasses="0000000001000000000000000000000300102000000100100300111003000001100000000001111101100210022001300111101001113010311012001121122020101233000",midSpecies=Object.freeze({"dream-slime":0,"dream-crow":1,"horn-rabbit":2,"poison-toad":12,"caterpillar":13,"death-flutter":21,"varied-dog":22,"matango":23,"armor":27,"frog":29,"mage-matango":37,"hunter-fly":38,"ant":42,"bear":70,"kong":84,"snow-dragon":91});
const rubiss=name=>name==='ルビスのけん'||name==='ルビスのけん＋'||name==='ゆめみのけん';
const sealStaff='まふうじのつえ';
const unrestrictedTarget=name=>rubiss(name)||name===sealStaff;
const tool=name=>name===SWORD||name===STAFF||unrestrictedTarget(name);
const RING='いのりのゆびわ',REVIVAL='ふっかつのつえ';
const prayer=(mp,maxMp,rng=Math.random)=>{
 const capacity=(maxMp??mp)-mp;
 if(capacity<=0)return {amount:0,broken:false};
 return {amount:Math.min(capacity,20+Math.floor(rng()*11)),broken:rng()<1/8};
};
const HERB='やくそう',dead=row=>!row||!Number.isInteger(row.hp)||row.hp<=0||row.condition==='dead';
const unable=row=>dead(row)||['sleep','asleep','paralyzed','confused'].includes(row.condition);
const amount=byte=>{
 if(!Number.isInteger(byte)||byte<0||byte>255)throw new RangeError('Expected an unsigned native random byte');
 return 35+((byte*15)>>8);
};
function recordId(target,group,encounterId){
 const exact=target.monsterRecordId??target.nativeId;
 if(Number.isInteger(exact)&&exact>=0&&exact<windClasses.length)return exact;
 if(Object.hasOwn(midSpecies,group.id)&&g.DQ3MidEncounters?.enemies?.[group.id]?.name===group.name)return midSpecies[group.id];
 if(['baharata-kandar','baharata-minions','shampane-kandata'].includes(encounterId)){
   if(group.id==='kandar'&&group.name==='カンダタ')return encounterId==='shampane-kandata'?136:137;
   if(/^underling(?:-[abc])?$/.test(group.id)&&group.name==='カンダタこぶん')return 138;
 }
 if(/^rev0a-region-\d+$/.test(encounterId||'')&&/^\d+$/.test(group.id)){
   const n=Number(group.id),facts=g.DQ3NativeEncounters?.stats?.[n];
   if(facts?.id===n&&facts.name===group.name&&n<windClasses.length)return n;
 }
 return null;
}
function toolGroups(groups=[],encounterId){
 return groups.filter(group=>group.members.some(v=>!dead(v))&&group.members.every(v=>dead(v)||recordId(v,group,encounterId)!==null));
}
function canEquipTool(actor,name){
 if(name===STAFF&&!['mage','sage'].includes(actor.job))return false;
 const inv=g.DQ3FieldInventory;
 return inv?.canEquip(name,actor.job)===true&&!(actor.equippedSlots||[]).some(i=>{
   const item=actor.items[i],type=inv.iteminfo(item)?.[0];
   return type==null||type===0&&g.DQ3Church?.cursed?.includes(item);
 });
}
function list(actor,{groups=[],encounterId=null}={}){
 if(unable(actor)||!Array.isArray(actor.items))return [];
 return actor.items.flatMap((name,slot)=>[HERB,RING,REVIVAL].includes(name)?[{id:slot,slot,item:name,label:name,target:'member'}]:tool(name)&&(unrestrictedTarget(name)?groups.some(a=>a.members.some(v=>!dead(v))):toolGroups(groups,encounterId).length)?[{id:slot,slot,item:name,label:name,target:'enemyGroup',allEnemies:rubiss(name),canEquip:canEquipTool(actor,name),unrestrictedGroup:unrestrictedTarget(name),directIfUnequippable:name===STAFF||name===sealStaff}]:[]);
}
function targets(party,item){return Array.isArray(party)?party.filter(row=>item===REVIVAL?dead(row):!dead(row)&&Number.isInteger(row.maxHp)&&row.maxHp>=row.hp):[];}
function consume(actor,slot){
 actor.items=actor.items.filter((_,i)=>i!==slot);
 if(Array.isArray(actor.equippedSlots))actor.equippedSlots=actor.equippedSlots.filter(i=>i!==slot).map(i=>i>slot?i-1:i);
}
function validate({actor,party,slot,itemSlot,targetId,groups,groupId,encounterId,equip=false}={}){
 const pick=itemSlot??slot;
 if(unable(actor))return {ok:false,reason:'actor'};
 if(!Number.isInteger(pick)||pick<0)return {ok:false,reason:'item'};
 const name=actor.items?.[pick];
 if(tool(name)){
   if(equip&&!canEquipTool(actor,name))return {ok:false,reason:'not-equippable'};
   if(rubiss(name)&&!equip){const live=(groups||[]).filter(a=>a.members.some(v=>!dead(v)));return live.length?{ok:true,slot:pick,item:name,all:live}:{ok:false,reason:'target'};}
   const group=(equip||unrestrictedTarget(name)?groups?.filter(a=>a.members.some(v=>!dead(v))):toolGroups(groups,encounterId))?.find(a=>a.id===groupId);
   return group?{ok:true,slot:pick,item:name,group,equip}:{ok:false,reason:'target'};
 }
 if(equip||![HERB,RING,REVIVAL].includes(name))return {ok:false,reason:'item'};
 const target=targets(party,name).find(r=>r.id===targetId);
 return target?{ok:true,slot:pick,target,item:name}:{ok:false,reason:'target'};
}
function use(input={}){
 const check=validate(input),{actor,emit=()=>{}}=input;
 if(!check.ok){
   if(actor?.id)emit('effect',{actor:actor.id,target:input.targetId,lines:['しかし　なにも　おこらなかった！']});
   return check;
 }
 const rng=input.rng??Math.random;
 if(tool(check.item)){
   const name=check.item,staff=name===STAFF,spell=staff?'begirama':'bagicross';
   if(check.equip){
     const inv=g.DQ3FieldInventory,known=Array.isArray(actor.equippedSlots)?actor.equippedSlots:[];
     const old=known.find(i=>inv.iteminfo(actor.items[i])?.[0]===0);
     const fresh=known.filter(i=>inv.iteminfo(actor.items[i])?.[0]!==0).concat(check.slot).sort((a,b)=>a-b);
     const delta=inv.equipmentBonuses([name],actor.job).attack-(old===undefined?0:inv.equipmentBonuses([actor.items[old]],actor.job).attack);
     actor.equippedSlots=fresh;actor.attack=Math.max(0,actor.attack+delta);
     if(Number.isFinite(actor.battleBaseAttack))actor.battleBaseAttack=Math.max(0,actor.battleBaseAttack+delta);
     return {ok:true,equipped:true,item:name};
   }
   if(check.item===sealStaff){
     const caster={id:actor.id,name:actor.name,side:'party',hp:actor.hp,mp:3,spells:['マホトーン']};
     emit('item',{actor:actor.id,name,lines:[actor.name+'は　つえを　かかげた！']});
     const cast=g.DQ3BattleSpells?.cast({caster,groups:[check.group],groupId:check.group.id,spellId:'mahotone',rng,
       round:input.round,emit:(kind,event)=>{if(kind!=='spell-cast')emit(kind,{...event,remainingMp:actor.mp});}});
     return {ok:cast?.ok===true,item:name,affected:cast?.affected??[]};
   }
   if(rubiss(check.item)){
     const spell='gigadein';
     emit('item',{actor:actor.id,name,spell,lines:[actor.name+'は　'+name+'を　かかげた！']});
     emit('item-thunder',{actor:actor.id,lines:['はげしい　いなずまが　おちる！']});
     for(const group of check.all)for(const target of group.members){
       if(dead(target))continue;
       const cls=target.resistances?.lightning??0;
       const damage=175+Math.floor(rng()*50);
       if(cls===3||cls>0&&rng()<(cls===1?.30:.70)){emit('spell-fail',{actor:actor.id,target:target.id,spell,reason:'resisted'});continue;}
       target.hp=Math.max(0,target.hp-damage);
       emit('spell-damage',{actor:actor.id,target:target.id,damage,amount:damage,remainingHp:target.hp,spell});
       if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell});}
     }
     return {ok:true,item:name};
   }
   // Native item dispatch 04/Begirama or 0F/Bagicross. Resolve damage before resistance; no MP or seal checks.
   emit('item',{actor:actor.id,name,spell,lines:[actor.name+'は　'+name+'を　ふりかざした！']});
   emit('item-thunder',{actor:actor.id,lines:[staff?'つえから　いかずちが　ほとばしる！':'とどろく　らいめいが　くうきを　ひきさく！']});
   for(const target of check.group.members){
     if(dead(target))continue;
     const cls=+(staff?fireClasses:windClasses)[recordId(target,check.group,input.encounterId)];
     const damage=(staff?30:60)+((Math.floor(rng()*256)*(staff?12:60))>>8);
     if(cls===3||(cls>0&&Math.floor(rng()*256)<(cls===1?77:179))){
       emit('spell-fail',{actor:actor.id,target:target.id,spell,reason:'resisted'});continue;
     }
     target.hp=Math.max(0,target.hp-damage);
     emit('spell-damage',{actor:actor.id,target:target.id,damage,amount:damage,remainingHp:target.hp,spell});
     if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell});}
   }
   return {ok:true,item:name};
 }
 const {slot,target,item}=check;
 if(item===RING||item===REVIVAL){
   emit('item',{actor:actor.id,target:target.id,name:item});
   if(item===RING){
     const {amount,broken}=prayer(target.mp,target.maxMp,rng);
     if(!amount){emit('effect',{actor:actor.id,lines:['しかし　こうかが　なかった！']});return {ok:true,item,amount};}
     target.mp+=amount;
     emit('item-recover-mp',{actor:actor.id,target:target.id,amount,remainingMp:target.mp});
     if(broken){consume(actor,slot);emit('effect',{actor:actor.id,lines:['いのりのゆびわは　こわれた！']});}
     return {ok:true,item,amount,broken};
   }
   if(rng()<.5){
     target.condition='normal';target.hp=Math.max(1,Math.floor(target.maxHp/2));
     emit('spell-status',{actor:actor.id,target:target.id,spell:'zaoral',condition:'revived',remainingHp:target.hp});
   }else emit('spell-fail',{actor:actor.id,target:target.id,spell:'zaoral',reason:'no-effect'});
   return {ok:true,item};
 }
 const n=rng();
 if(!Number.isFinite(n)||n<0||n>=1)throw new RangeError('Battle RNG must be [0,1)');
 // One physical bag slot: duplicates remain and equipment indices shift.
 consume(actor,slot);
 const old=target.hp;target.hp=Math.min(target.maxHp,target.hp+amount(Math.floor(n*256)));
 const out={ok:true,actor:actor.id,target:target.id,item:HERB,slot,amount:target.hp-old,remainingHp:target.hp};
 emit('item',{actor:actor.id,target:target.id,name:HERB});
 emit('effectHeal',{actor:actor.id,target:target.id,amount:out.amount,remainingHp:target.hp,lines:[(target.name||target.id)+'の　きずが　かいふくした！']});
 return out;
}
const api=Object.freeze({HERB,RING,REVIVAL,prayer,amount,list,targets,toolGroups,validate,use});
g.DQ3BattleItems=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
