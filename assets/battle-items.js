/* FC Rev0A normal battle item primitive. Host must opt in; no field mutations. */
(function(g){'use strict';
const STAFF='いかづちのつえ',fireClasses="0000000002000000100010110011110301130110131100210310212103312121110011001100213121011210112000310121232200123022001110122121210013102230111",
 SWORD='おうじゃのけん',windClasses="0000000001000000000000000000000300102000000100100300111003000001100000000001111101100210022001300111101001113010311012001121122020101233000",midSpecies=Object.freeze({"dream-slime":0,"dream-crow":1,"horn-rabbit":2,"poison-toad":12,"caterpillar":13,"death-flutter":21,"varied-dog":22,"matango":23,"armor":27,"frog":29,"mage-matango":37,"hunter-fly":38,"ant":42,"bear":70,"kong":84,"snow-dragon":91});
const rubiss=name=>['ルビスのけん','ルビスのけん＋','ゆめみのけん','ルビスのしんけん','ゆめみのしんけん'].includes(name);
const ramias='ラミアスのつるぎ',sfida='スフィーダのたて';
const skySword='てんくうのつるぎ',skyShield='てんくうのたて';
const sealStaff='まふうじのつえ';
const sleepStaff='ねむりのつえ',healingStaff='けんじゃのつえ',mirrorStaff='さざなみのつえ',temptation='ゆうわくのけん';
const groupEffects=Object.freeze({[sealStaff]:'mahotone',[sleepStaff]:'rariho',[temptation]:'medapani',
 'まどうしのつえ':'mera','あまぐものつえ':'mahotone','さばきのつえ':'bagi',
 'ふぶきのつるぎ':'hyadaruko','らいじんのけん':'begiragon','くさなぎのけん':'rukanan'});
const allEffects=Object.freeze({'いなずまのけん':'iora','いなづまのけん':'iora'});
const limited=new Set([skySword,skyShield,ramias,sfida,'あまぐものつえ','さばきのつえ','ふぶきのつるぎ','らいじんのけん','くさなぎのけん',...Object.keys(allEffects)]);
const eligible=(actor,name)=>!limited.has(name)||g.DQ3FieldInventory?.canEquip(name,actor.job,actor.sex,actor.id);
const selfHeal='ちからのたて',SAGESTONE='けんじゃのいし';
const LEAF='せかいじゅのは', ANTIDOTE='どくけしそう', MOON='まんげつそう', WING='キメラのつばさ', WATER='せいすい', WEB='まだらくもいと', POWDER='どくがのこな';
const MEDICINE='きずぐすり';
const medicineAmount=maxHp=>Math.max(1,Math.floor((Number(maxHp)||1)*.50));
const memberItems=new Set([LEAF,ANTIDOTE,MOON,'やくそう',MEDICINE,'ふっかつのつえ',healingStaff]);
const oneUseGroup=new Set([WATER,WEB,POWDER]);
const shard='ほしのかけら', SPIRIT='せいれいのしずく';
const unrestrictedTarget=name=>name===ramias||name===skySword||rubiss(name)||Object.hasOwn(groupEffects,name);
const tool=name=>name===SWORD||[STAFF,'いかずちのつえ'].includes(name)||unrestrictedTarget(name);
const RING='いのりのゆびわ',REVIVAL='ふっかつのつえ',MAGICWATER='まほうのせいすい',SMILE='ほほえみのつえ',ORGAN='しのオルゴール';
const prayer=(mp,maxMp,rng=Math.random)=>{
 const capacity=(maxMp??mp)-mp;
 if(capacity<=0)return {amount:0,broken:false};
 return {amount:Math.min(capacity,10+Math.floor(rng()*25)),broken:rng()<1/8};
};
const ORB='ひかりのたま',abyssLocked=u=>u?.abyssGuard===true&&(u.abyssLight!==true||u.abyssSecondGuard===true);
const HERB='やくそう',dead=row=>!row||!Number.isInteger(row.hp)||row.hp<=0||row.condition==='dead';
const unable=row=>dead(row)||Number.isInteger(row.battleSleep)||row.battleConfused===true||['sleep','asleep','paralyzed','confused'].includes(row.condition);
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
 return g.DQ3BattleResistance?.record(target)??null;
}
function toolGroups(groups=[],encounterId){
 return groups.filter(group=>group.members.some(v=>!dead(v)));
}
function canEquipTool(actor,name){
 if(name===temptation||name===STAFF&&!['mage','sage'].includes(actor.job))return false;
 const inv=g.DQ3FieldInventory;
 return inv?.canEquip(name,actor.job,undefined,actor.id)===true&&!(actor.equippedSlots||[]).some(i=>{
   const item=actor.items[i],type=inv.iteminfo(item)?.[0];
   return type==null||type===0&&g.DQ3Church?.cursed?.includes(item);
 });
}
function list(actor,{groups=[],encounterId=null}={}){
 if(unable(actor)||!Array.isArray(actor.items))return [];
 return actor.items.flatMap((name,slot)=>!eligible(actor,name)?[]:(name===ORB&&encounterId==='zoma-abyss'&&groups.some(g=>g.members.some(u=>u.abyssGuard))||rubiss(name)&&encounterId==='zoma-abyss'&&groups.some(g=>g.members.some(u=>u.abyssSecondGuard===true)))?[{id:slot,slot,item:name,label:name,target:'self'}]:[selfHeal,RING,WING,SAGESTONE,MAGICWATER,ORGAN,SPIRIT,skyShield,sfida,ramias].includes(name)?[{id:slot,slot,item:name,label:name,target:'self'}]:Object.hasOwn(allEffects,name)&&groups.some(gr=>gr.members.some(v=>!dead(v)))?[{id:slot,slot,item:name,label:name,target:'self'}]:memberItems.has(name)?[{id:slot,slot,item:name,label:name,target:'member'}]:(oneUseGroup.has(name)||name===SMILE||name===shard)&&groups.some(gr=>gr.members.some(x=>!dead(x)))?[{id:slot,slot,item:name,label:name,target:'enemyGroup',unrestrictedGroup:true,directIfUnequippable:true}]:name===mirrorStaff&&g.DQ3FieldInventory?.canEquip(name,actor.job,undefined,actor.id)?[{id:slot,slot,item:name,label:name,target:'self'}]:tool(name)&&(unrestrictedTarget(name)?groups.some(a=>a.members.some(v=>!dead(v))):toolGroups(groups,encounterId).length)?[{id:slot,slot,item:name,label:name,target:'enemyGroup',allEnemies:rubiss(name)||name===skySword,canEquip:canEquipTool(actor,name),unrestrictedGroup:unrestrictedTarget(name),directIfUnequippable:[STAFF,'いかずちのつえ'].includes(name)||Object.hasOwn(groupEffects,name)}]:[]);
}
function targets(party,item){return Array.isArray(party)?party.filter(row=>[REVIVAL,LEAF].includes(item)?dead(row):!dead(row)&&Number.isInteger(row.maxHp)&&row.maxHp>=row.hp):[];}
function consume(actor,slot){
 actor.items=actor.items.filter((_,i)=>i!==slot);
 if(Array.isArray(actor.equippedSlots))actor.equippedSlots=actor.equippedSlots.filter(i=>i!==slot).map(i=>i>slot?i-1:i);
}
function validate({actor,party,slot,itemSlot,targetId,groups,groupId,encounterId,equip=false}={}){
 const pick=itemSlot??slot;
 if(unable(actor))return {ok:false,reason:'actor'};
 if(!Number.isInteger(pick)||pick<0)return {ok:false,reason:'item'};
 const name=actor.items?.[pick];
 if(!eligible(actor,name))return {ok:false,reason:'not-usable'};
 if(name===ORB&&!equip&&encounterId==='zoma-abyss'&&groups?.some(g=>g.members.some(u=>u.abyssGuard&&u.hp>0)))return {ok:true,slot:pick,item:name};
 if(rubiss(name)&&!equip&&encounterId==='zoma-abyss'&&groups?.some(g=>g.members.some(u=>u.abyssSecondGuard===true&&u.hp>0)))return {ok:true,slot:pick,item:name};
 if([selfHeal,RING,WING,SAGESTONE,MAGICWATER,ORGAN,SPIRIT,skyShield,sfida,ramias].includes(name)&&!equip)return {ok:true,slot:pick,item:name,target:actor};
 if((oneUseGroup.has(name)||name===SMILE||name===shard)&&!equip){
   const group=groups?.find(gr=>gr.id===groupId&&gr.members.some(x=>!dead(x)));
   return group?{ok:true,slot:pick,item:name,group}:{ok:false,reason:'target'};
 }
 if(Object.hasOwn(allEffects,name)&&!equip)return groups?.some(gr=>gr.members.some(v=>!dead(v)))?{ok:true,slot:pick,item:name}: {ok:false,reason:'target'};
 if(name===mirrorStaff)return !equip&&g.DQ3FieldInventory?.canEquip(name,actor.job,undefined,actor.id)?{ok:true,slot:pick,item:name}:{ok:false,reason:'not-usable'};
 if(tool(name)){
   if(equip&&!canEquipTool(actor,name))return {ok:false,reason:'not-equippable'};
   if((rubiss(name)||name===skySword)&&!equip){const live=(groups||[]).filter(a=>a.members.some(v=>!dead(v)));return live.length?{ok:true,slot:pick,item:name,all:live}:{ok:false,reason:'target'};}
   const group=(equip||unrestrictedTarget(name)?groups?.filter(a=>a.members.some(v=>!dead(v))):toolGroups(groups,encounterId))?.find(a=>a.id===groupId);
   return group?{ok:true,slot:pick,item:name,group,equip}:{ok:false,reason:'target'};
 }
 if(equip||!memberItems.has(name))return {ok:false,reason:'item'};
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
 const failed=()=>emit('effect',{actor:actor.id,lines:['しかし　こうかが　なかった！']});
 if(check.item===ORB){
   emit('item',{actor:actor.id,name:ORB});
   const target=input.groups.flatMap(g=>g.members).find(u=>u.abyssGuard===true&&u.abyssLight!==true);
   if(!target){failed();return {ok:true,item:ORB};}
   target.abyssLight=true;
   emit('abyss-orb',{actor:actor.id,target:target.id,lines:['ひかりのたまが　まばゆく','ひかりを　はなった！','やみのころもが　はがれた！']});
   return {ok:true,item:ORB};
 }
 if(rubiss(check.item)&&!check.equip&&input.encounterId==='zoma-abyss'){
   const target=input.groups.flatMap(g=>g.members).find(u=>u.abyssSecondGuard===true&&!u.abyssFinal);
   if(target){
     emit('item',{actor:actor.id,name:check.item});
     target.abyssFinal=true;
     emit('abyss-final',{actor:actor.id,target:target.id,lines:[check.item+'が　ひかりを　はなつ！','ふしのころもが　はがれた！']});
     return {ok:true,item:check.item};
   }
 }
 if(check.item===ORGAN){
   consume(actor,check.slot);
   emit('item',{actor:actor.id,name:ORGAN,itemMagic:true,lines:[actor.name+'は　しのオルゴールの','ふたを　あけた！']});
   emit('effect',{actor:actor.id,lines:['かなしい　しらべが','ながれはじめた……。']});
   for(const group of input.groups||[])for(const t of group.members||[]){
     if(dead(t)||t.side==='party'||(input.party||[]).some(a=>a.id===t.id))continue;
     if(abyssLocked(t)){emit('abyss-block',{actor:actor.id,target:t.id});continue;}
     if(g.DQ3BattleResistance?.resists(t,'death',rng,'zaraki')){emit('spell-fail',{actor:actor.id,target:t.id,spell:'zaraki',reason:'resisted'});continue;}
     t.hp=0;t.condition='dead';emit('spell-death',{actor:actor.id,target:t.id,spell:'zaraki',remainingHp:0,lines:[t.name+'の　いきのねを　とめた！']});emit('knockout',{actor:t.id,spell:'zaraki'});
   }
   return {ok:true,item:ORGAN};
 }
 if(check.item===SPIRIT){
   emit('item',{actor:actor.id,target:actor.id,name:SPIRIT,itemMagic:true});
   const hp=Math.min(Math.max(0,actor.maxHp-actor.hp),Math.max(1,Math.floor(actor.maxHp*.30)));
   const mp=Math.min(Math.max(0,actor.maxMp-actor.mp),Math.max(0,Math.floor(actor.maxMp*.20)));
   if(!hp&&!mp){failed();return {ok:true,item:SPIRIT,hp,mp};}
   consume(actor,check.slot);actor.hp+=hp;actor.mp+=mp;
   if(hp)emit('effectHeal',{actor:actor.id,target:actor.id,amount:hp,remainingHp:actor.hp,lines:[actor.name+'の　きずが　かいふくした！']});
   if(mp)emit('item-recover-mp',{actor:actor.id,target:actor.id,amount:mp,remainingMp:actor.mp});
   return {ok:true,item:SPIRIT,hp,mp};
 }
 if(check.item===MAGICWATER){
   emit('item',{actor:actor.id,target:actor.id,name:MAGICWATER});
   const amount=Math.max(0,Math.min(actor.maxMp-actor.mp,10+Math.floor(rng()*6)));
   if(!amount){failed();return {ok:true,item:MAGICWATER,amount};}
   consume(actor,check.slot);actor.mp+=amount;
   emit('item-recover-mp',{actor:actor.id,target:actor.id,amount,remainingMp:actor.mp});
   return {ok:true,item:MAGICWATER,amount};
 }
 if(check.item===shard){
   const live=check.group.members.filter(u=>!dead(u));const target=live.find(u=>u.id===input.targetId)||live[0];
   emit('item',{actor:actor.id,name:shard,spell:'medapani',itemMagic:true});
   if(!target||abyssLocked(target)){if(target)emit('abyss-block',{actor:actor.id,target:target.id});return {ok:true,item:shard};}
   const group={...check.group,members:[target]};
   const out=g.DQ3BattleSpells?.castItem({caster:actor,groups:[group],groupId:group.id,spellId:'medapani',rng,round:input.round,emit,physicalItem:true});
   return {ok:out?.ok===true,item:shard};
 }
 if(check.item===SMILE){
   const t=check.group.members.find(x=>!dead(x));
   emit('item',{actor:actor.id,name:SMILE});
   if(!t||t.boss||t.nativeBoss||g.DQ3BattleResistance?.resists(t,'sleep',rng,'rariho')||rng()>=.7){failed();return {ok:true,item:SMILE};}
   t.battleSmile=true;
   emit('hd-skill-effect',{actor:actor.id,target:t.id,kind:'flinch',ok:true});
   return {ok:true,item:SMILE};
 }
 if(check.item===SAGESTONE){
   emit('item',{actor:actor.id,name:SAGESTONE});
   for(const target of (input.party||[]).filter(x=>!dead(x))){
    const amount=Math.max(0,Math.min(target.maxHp-target.hp,75+Math.floor(rng()*20)));
    target.hp+=amount;emit('effectHeal',{actor:actor.id,target:target.id,amount,remainingHp:target.hp});
   }
   return {ok:true,item:SAGESTONE};
 }
 if(check.item===WING){
   emit('item',{actor:actor.id,name:WING});
   if(!input.allowBattleReturn){failed();return {ok:true,item:WING};}
   consume(actor,check.slot);return {ok:true,item:WING,departure:'wing'};
 }
 if(oneUseGroup.has(check.item)){
   const name=check.item,live=check.group.members.filter(x=>!dead(x));
   consume(actor,check.slot);emit('item',{actor:actor.id,name});
   if(live.every(abyssLocked)){for(const u of live)emit('abyss-block',{actor:actor.id,target:u.id});return {ok:true,item:name};}
   if(name===POWDER){
     const out=g.DQ3BattleSpells?.castItem({caster:actor,groups:[check.group],groupId:check.group.id,spellId:'medapani',rng,round:input.round,emit,physicalItem:true});
     return {ok:out?.ok===true,item:name};
   }
   const m=g.DQ3MedalCombat;
   if(name===WATER){
     const u=live[Math.floor(rng()*live.length)];
     if(!m?.banishable(u,rng)){failed();return {ok:true,item:name};}
     const damage=14+Math.floor(rng()*20);
     u.hp=Math.max(0,u.hp-damage);emit('effectDamage',{actor:actor.id,target:u.id,damage,remainingHp:u.hp});
     if(!u.hp){u.condition='dead';emit('knockout',{actor:u.id});}
   }else{
     let hit=false;
     for(const u of live)if(!m?.boss(u)&&u.agility>0){
       u.battleBaseAgility??=u.agility;
       const gain=-u.agility;u.agility=0;hit=true;emit('spell-buff',{actor:actor.id,target:u.id,stat:'agility',amount:gain});
     }
     if(!hit)failed();
   }
   return {ok:true,item:name};
 }
 const useEffect=(spell)=>emit('item',{actor:actor.id,name:check.item,spell,itemMagic:true});
 if(!check.equip&&(Object.hasOwn(groupEffects,check.item)||Object.hasOwn(allEffects,check.item)||[healingStaff,selfHeal].includes(check.item))){
   const spellId=groupEffects[check.item]??allEffects[check.item]??'behoimi';
   useEffect(spellId);
   const cast=g.DQ3BattleSpells?.castItem({caster:actor,groups:check.group?[check.group]:input.groups,groupId:check.group?.id,party:check.item===selfHeal?[actor]:input.party,
     targetId:check.target?.id,spellId,rng,round:input.round,emit,nativeResistance:input.nativeResistance,nativeSupport:input.nativeSupport});
   return {ok:cast?.ok===true,item:check.item,affected:cast?.affected??[]};
 }
 if(check.item===ramias&&!check.equip){
   useEffect('baikiruto');
   const cast=g.DQ3BattleSpells?.castItem({caster:actor,party:[actor],groups:input.groups,targetId:actor.id,spellId:'baikiruto',rng,round:input.round,emit,nativeSupport:input.nativeSupport});
   return {ok:cast?.ok===true,item:ramias,affected:cast?.affected??[]};
 }
 if(check.item===sfida&&!check.equip){
   useEffect('mahocanta');if(actor.battleMirror!==true)actor.battleMirrorOnce=true;
   emit('spell-special',{actor:actor.id,target:actor.id,kind:'mirror',lines:['マホターンの　こうかに','つつまれた！']});
   return {ok:true,item:sfida};
 }
 if(check.item===mirrorStaff||check.item===skyShield){
   const special=g.DQ3SpecialSpells,spell='mahocanta',s=special?.entries.find(row=>row[0]===spell);
   if(!s)return {ok:false,item:check.item};
   useEffect(spell);
   const out=special.resolve({s:{id:spell,effect:s[4]},caster:actor,round:input.round??1,emit,meta:{actor:actor.id,spell}});
   return {ok:true,item:check.item,affected:out?.affected??[]};
 }
 if(tool(check.item)){
   const name=check.item,staff=[STAFF,'いかずちのつえ'].includes(name),spell=staff?'begirama':'bagicross';
   if(check.equip){
     const inv=g.DQ3FieldInventory,known=Array.isArray(actor.equippedSlots)?actor.equippedSlots:[];
     const old=known.find(i=>inv.iteminfo(actor.items[i])?.[0]===0);
     const fresh=known.filter(i=>inv.iteminfo(actor.items[i])?.[0]!==0).concat(check.slot).sort((a,b)=>a-b);
     const delta=inv.equipmentBonuses([name],actor.job,actor.id).attack-(old===undefined?0:inv.equipmentBonuses([actor.items[old]],actor.job,actor.id).attack);
     // Remember clipped overflow on the combat instance; otherwise A→B→A
     // on the 1999 boundary permanently loses the amount clipped by B.
     // An intervening stat change supersedes the old visible-value record.
     const cap=1999;
     const change=(key,memo)=>{
       if(!Number.isFinite(actor[key])){delete actor[memo];return;}
       const prev=actor[memo],before=actor[key],raw=Math.max(0,(prev?.visible===before?prev.raw:before)+delta);
       actor[key]=Math.min(cap,raw);
       if(raw>cap)actor[memo]={visible:actor[key],raw};else delete actor[memo];
     };
     actor.equippedSlots=fresh;
     if(Number.isFinite(actor.battleRawWeaponAttack)){
       // The initial field attack was already capped. Recompute from the
       // uncapped intrinsic/equipment total and permanent mastery bonus.
       actor.battleRawWeaponAttack=Math.max(0,actor.battleRawWeaponAttack+delta);
       const base=Math.min(cap,Math.floor(actor.battleRawWeaponAttack*(100+(actor.battleAttackPerk??0))/100));
       if(Number.isFinite(actor.battleBaseAttack)){
         const oldBase=actor.battleBaseAttack;
         const scale=actor.battleAttackScale??(oldBase>0?Math.max(100,Math.round(actor.attack*100/oldBase)):100);
         actor.battleBaseAttack=base;
         actor.attack=Math.min(cap,Math.floor(base*scale/100));
         if(actor.battleHeroDance)actor.battleHeroDance.gain=actor.attack-Math.min(cap,Math.floor(base*Math.max(100,scale-50)/100));
       }else actor.attack=base;
       delete actor.battleSwapOverflow;delete actor.battleSwapBaseOverflow;
     }else{
       change('attack','battleSwapOverflow');
       change('battleBaseAttack','battleSwapBaseOverflow');
     }
     return {ok:true,equipped:true,item:name};
   }
   if(check.item===skySword){
     emit('item',{actor:actor.id,name,lines:[actor.name+'は　'+name+'を','かざした！']});
     emit('effect',{actor:actor.id,lines:['いてつくはどうが','ほとばしった！']});
     for(const group of check.all)for(const t of group.members){
       if(dead(t)||abyssLocked(t))continue;
       let changed=g.DQ3BattleSpells?.removeBuffs?.(t)===true;
       for(const k of ['battleMirror','battleMirrorOnce','battleTailwindUntil','battleMagicBoostUntil','battleCritical','battleMpFocusStart','battleMpFocusEnd']){
         if(Object.hasOwn(t,k)){delete t[k];changed=true;}
       }
       if(changed)emit('hd-skill-effect',{actor:actor.id,target:t.id,kind:'dispel',ok:true});
     }
     return {ok:true,item:name};
   }
   if(rubiss(check.item)){
     const spell='gigadein';
     emit('item',{actor:actor.id,name,spell,lines:[actor.name+'は　'+name+'を　かかげた！']});
     emit('item-thunder',{actor:actor.id,lines:['はげしい　いなずまが　おちる！']});
     for(const group of check.all)for(const target of group.members){
       if(dead(target))continue;
       const cls=target.resistances?.lightning??0;
       const damage=(name==='ルビスのしんけん'?650:175)+Math.floor(rng()*(name==='ルビスのしんけん'?201:50));
       if(g.DQ3BattleResistance?.resists(target,'lightning',rng)??(cls===3||cls>0&&rng()<(cls===1?.30:.70))){emit('spell-fail',{actor:actor.id,target:target.id,spell,reason:'resisted'});continue;}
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
     if(g.DQ3BattleResistance?.resists(target,staff?'fire':'wind',rng)??(cls===3||(cls>0&&Math.floor(rng()*256)<(cls===1?77:179)))){
       emit('spell-fail',{actor:actor.id,target:target.id,spell,reason:'resisted'});continue;
     }
     target.hp=Math.max(0,target.hp-damage);
     emit('spell-damage',{actor:actor.id,target:target.id,damage,amount:damage,remainingHp:target.hp,spell});
     if(!target.hp){target.condition='dead';emit('knockout',{actor:target.id,spell});}
   }
   return {ok:true,item:name};
 }
 const {slot,target,item}=check;
 if([LEAF,ANTIDOTE,MOON].includes(item)){
   emit('item',{actor:actor.id,target:target.id,name:item});
   if(item!==LEAF&&target.condition!==(item===ANTIDOTE?'poison':'paralyzed')){failed();return {ok:true,item};}
   consume(actor,slot);
   target.condition='normal';
   if(item===LEAF){target.hp=target.maxHp;g.DQ3BattleSpells.clearRevivalStatus(target);}
   emit('spell-status',{actor:actor.id,target:target.id,condition:item===LEAF?'revived':'normal',status:item===LEAF?'revived':'cured',remainingHp:target.hp});
   return {ok:true,item};
 }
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
     g.DQ3BattleSpells.clearRevivalStatus(target);target.hp=Math.max(1,Math.floor(target.maxHp/2));
     emit('spell-status',{actor:actor.id,target:target.id,spell:'zaoral',condition:'revived',remainingHp:target.hp});
   }else emit('spell-fail',{actor:actor.id,target:target.id,spell:'zaoral',reason:'no-effect'});
   return {ok:true,item};
 }
 const n=rng();
 if(!Number.isFinite(n)||n<0||n>=1)throw new RangeError('Battle RNG must be [0,1)');
 // Mundane concentrated medicine is obtained in the primordial world.
 // It does not restore MP, revive the fallen, or invoke magic.
 if(item===MEDICINE&&target.hp>=target.maxHp){failed();return {ok:true,item,amount:0};}
 // One physical bag slot: duplicates remain and equipment indices shift.
 consume(actor,slot);
 const old=target.hp;target.hp=Math.min(target.maxHp,target.hp+(item===MEDICINE?medicineAmount(target.maxHp):amount(Math.floor(n*256))));
 const out={ok:true,actor:actor.id,target:target.id,item,slot,amount:target.hp-old,remainingHp:target.hp};
 emit('item',{actor:actor.id,target:target.id,name:item});
 emit('effectHeal',{actor:actor.id,target:target.id,amount:out.amount,remainingHp:target.hp,lines:[(target.name||target.id)+'の　きずが　かいふくした！']});
 return out;
}
const api=Object.freeze({HERB,MEDICINE,medicineAmount,RING,REVIVAL,prayer,amount,list,targets,toolGroups,validate,use});
g.DQ3BattleItems=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
