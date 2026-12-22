/* Optional Luida 2F traveler. Pure generation and roster transaction. No map, UI or storage writes. */
((g)=>{'use strict';
const jobs=Object.freeze({
 warrior:Object.freeze({label:'せんし',weapon:'こんぼう',kit:'かわのよろい'}),
 cleric:Object.freeze({label:'そうりょ',weapon:'こんぼう',kit:'かわのたて'}),
 mage:Object.freeze({label:'まほうつかい',weapon:'ひのきのぼう',kit:'かわのぼうし'}),
 fighter:Object.freeze({label:'ぶとうか',weapon:null,kit:'けいこぎ'}),
 merchant:Object.freeze({label:'しょうにん',weapon:'ひのきのぼう',kit:'かわのたて'}),
 jester:Object.freeze({label:'あそびにん',weapon:'ひのきのぼう',kit:'かわのぼうし'})
});
const names=Object.freeze({
 male:Object.freeze(['アルト','ガイル','カイト','ルーク','リオン','マルス','ノイル','トリス']),
 female:Object.freeze(['リーナ','ミリア','サーラ','ティナ','フィナ','ルナ','マリナ','エリナ'])
});
const lines=Object.freeze([
 Object.freeze(['＊「このさきの　まちまで','　　いくところなのです。']),
 Object.freeze(['＊「ひとりたびも　よいですが、','　　なかまが　いたらと　おもいます。']),
 Object.freeze(['＊「たびの　はなしを','　　もっと　ききたいですね。']),
 Object.freeze(['＊「いつか　とおくのうみも','　　みてみたいものです。'])
]);
const prompt='なかまに　さそいますか？';
const state=v=>({serial:Number.isSafeInteger(v?.serial)&&v.serial>=0&&v.serial<1e9?v.serial:0,spent:v?.spent===true});
const draw=(rng,n)=>{const v=rng();if(!Number.isFinite(v)||v<0||v>=1)throw new RangeError('traveler random must be in [0,1)');return Math.floor(v*n);};
const clone=o=>JSON.parse(JSON.stringify(o));
const accessible=e=>e?.enabled===true&&e.room==='registration'&&e.comparisonOnly!==true&&e.checkpoint!==true;
const MAX_ROSTER=11;
function offer(e={}){
 if(!accessible(e)||state(e.visit).spent)return null;
 const levels=e.levels??g.DQ3Levels,inv=e.inventory??g.DQ3FieldInventory;
 if(!levels?.sample||!levels?.levelFor||!inv?.canEquip||!inv?.equipmentBonuses)return null;
 const rng=e.rng??Math.random,visit=state(e.visit);
 const heroLevel=Number.isInteger(e.heroLevel)?Math.max(1,Math.min(99,e.heroLevel)):1;
 const maxLv=Math.min(16,Math.max(1,Math.floor(heroLevel*.6)));
 const sex=['male','female'][draw(rng,2)],js=Object.keys(jobs),job=js[draw(rng,js.length)],spec=jobs[job];
 const taken=new Set([e.hero?.name,...(e.roster||[]).map(a=>a?.name)]);
 const pool=names[sex].filter(n=>!taken.has(n));
 if(!pool.length)pool.push(...names[sex==='male'?'female':'male'].filter(n=>!taken.has(n)));
 if(!pool.length)return null;
 const name=pool[draw(rng,pool.length)],level=1+draw(rng,maxLv),sample=levels.sample(job,level);
 const rngKit=draw(rng,2),rngWeapon=draw(rng,2),script=lines[draw(rng,lines.length)].slice();
 if(!Array.isArray(sample)||sample.length<7)return null;
 const id='luida-traveler-'+visit.serial;
 if((e.roster||[]).some(a=>a.id===id))return null;
 let lo=0,hi=levels.maxExp??9999999;
 while(lo<hi){const mid=Math.floor((lo+hi)/2);if(levels.levelFor(job,mid)>=level)hi=mid;else lo=mid+1;}
 if(levels.levelFor(job,lo)!==level)return null;
 const [str,agi,vit,int,luck,maxHp,maxMp]=sample;
 const equipment=[rngWeapon&&spec.weapon,heroLevel>=8&&rngKit&&spec.kit||'ぬののふく']
  .filter(item=>typeof item==='string'&&inv.canEquip(item,job));
 const bonus=inv.equipmentBonuses(equipment,job);
 const stats={str,agi,vit,int,luck,hp:maxHp,maxHp,mp:maxMp,maxMp,attack:str+bonus.attack,defense:(agi>>1)+bonus.defense,exp:lo};
 const record={id,name,job,sex,level,stats,items:equipment.slice(),equipment,equippedSlots:equipment.map((_,i)=>i)};
 return {id,serial:visit.serial,record,jobLabel:spec.label,sexLabel:sex==='female'?'おんな':'おとこ',lines:script,prompt};
}
function decide(e={}){
 const visit=state(e.visit),roster=e.roster,party=e.party;
 if(!accessible(e)||visit.spent||!Array.isArray(roster)||!Array.isArray(party)||!e.current||e.token!==e.current.id||e.current.serial!==visit.serial||e.current.id!=='luida-traveler-'+visit.serial||e.current.record?.id!==e.token)return {ok:false,reason:'unavailable'};
 if(e.yes!==true)return {ok:false,reason:'declined'};
 if((g.DQ3Allstars?.ordinaryCount(roster)??roster.length)>=MAX_ROSTER)return {ok:false,reason:'full'};
 if(roster.some(a=>a.id===e.token||a.name===e.current.record.name)||e.hero?.name===e.current.record.name)return {ok:false,reason:'duplicate'};
 return {ok:true,visit:{serial:visit.serial,spent:true},roster:[...roster,clone(e.current.record)],party:party.slice(),removeActor:true};
}
const api=Object.freeze({offer,decide,state,prompt,maxRoster:MAX_ROSTER});
g.DQ3LuidaTraveler=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
