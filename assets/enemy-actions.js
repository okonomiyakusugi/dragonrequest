/* Enemy action tables derived from the supplied FC Rev0A records (139 IDs, 8 slots).
   Slot weight tables match the three tables in bank 4. The JS simulation uses
   independent RNG and gameplay guards; it is not the original 6502 instruction trace.
   GBC additions have authored patterns, not purported FC records. */
(function(g){'use strict';
const rows=[[1,0,2,2,2,2,7,2,7,2],[0,0,2,2,2,2,2,2,2,2],[0,0,2,7,2,2,2,7,2,2],[1,0,2,2,2,2,2,2,2,2],[1,0,2,2,2,2,38,2,38,2],[2,0,2,2,1,2,2,2,2,2],[0,0,7,2,5,2,7,5,2,2],[1,0,19,19,2,7,19,19,19,19],[0,0,2,2,2,8,2,8,2,8],[0,0,2,54,54,2,54,54,54,54],[1,0,2,2,2,7,2,2,2,2],[1,0,7,2,7,2,2,34,2,34],[1,0,7,5,2,2,5,2,2,5],[0,0,45,45,2,2,2,2,45,2],[0,0,2,2,35,2,2,2,35,2],[0,0,2,2,2,41,2,41,2,41],[0,0,7,2,6,2,2,2,6,6],[2,0,2,8,2,2,8,2,8,2],[1,0,2,2,19,19,2,19,19,19],[0,0,2,7,2,16,2,16,2,2],[0,0,7,2,17,2,2,2,2,17],[0,3,7,2,2,2,2,2,2,2],[1,0,2,2,2,2,2,37,2,37],[1,0,7,2,4,7,4,16,2,16],[2,0,2,8,2,2,8,2,8,2],[0,0,22,2,2,2,2,22,2,22],[1,0,7,2,8,5,2,38,2,2],[1,0,3,2,59,2,2,2,59,2],[2,0,2,1,2,2,2,3,7,35],[1,0,2,2,34,2,2,2,34,2],[0,0,3,8,2,2,2,2,8,2],[2,0,9,41,46,2,35,38,49,49],[0,0,2,2,3,2,2,2,2,2],[0,0,2,2,46,2,46,2,2,2],[1,0,2,2,28,2,2,28,28,28],[1,0,2,10,2,7,2,10,2,10],[0,0,3,2,61,2,2,61,61,2],[2,0,7,2,2,2,22,22,49,49],[0,0,7,2,2,23,23,2,23,23],[0,0,8,2,2,38,2,2,2,38],[1,0,2,7,38,40,2,2,40,38],[0,0,10,2,10,10,2,10,2,10],[0,0,2,7,2,2,2,2,2,2],[0,0,56,2,56,2,56,2,56,2],[1,0,7,2,7,2,23,2,23,2],[0,0,7,9,2,8,7,2,8,9],[0,0,51,11,27,35,34,40,20,27],[1,0,2,8,2,2,2,8,2,2],[1,0,2,2,2,2,24,2,24,2],[0,0,2,7,19,7,2,19,7,19],[1,0,2,2,7,2,2,2,2,41],[0,0,2,3,2,2,3,2,2,2],[0,0,7,13,25,32,32,25,33,13],[3,3,0,40,0,50,0,40,0,2],[0,0,3,16,2,2,2,2,2,16],[1,0,35,7,35,2,2,35,3,2],[0,3,2,2,2,2,2,2,2,2],[1,0,7,59,22,59,22,59,34,22],[0,0,11,2,11,2,2,11,2,11],[2,0,2,35,2,2,2,35,2,50],[0,0,2,24,24,50,50,2,2,24],[3,3,37,2,37,2,37,2,37,2],[0,0,3,2,3,2,2,2,3,2],[0,0,46,2,46,2,7,46,2,46],[0,0,8,2,6,2,8,6,2,6],[0,0,37,37,2,2,2,2,37,2],[0,0,2,2,2,2,2,2,2,2],[0,0,3,2,2,2,2,3,2,2],[1,0,22,2,2,22,2,22,2,50],[0,0,2,2,42,2,42,2,42,2],[0,0,2,2,2,2,2,2,2,2],[0,0,0,2,2,2,2,1,2,2],[0,0,2,2,16,2,2,16,16,2],[0,0,6,2,6,2,2,6,2,6],[0,0,1,63,5,17,5,17,2,5],[0,1,2,28,2,2,28,2,2,28],[1,0,2,37,2,2,37,2,37,2],[0,0,2,3,8,2,2,2,3,2],[0,0,2,11,11,2,2,2,10,2],[2,0,7,2,2,2,2,61,61,55],[3,0,24,50,42,50,24,50,42,7],[0,0,2,26,2,26,2,2,26,2],[0,0,13,2,13,2,2,13,16,13],[0,0,3,2,11,2,11,2,10,2],[1,0,62,2,62,2,2,62,2,2],[0,0,2,2,2,16,16,2,16,2],[3,3,57,7,0,57,7,0,57,7],[2,3,0,0,0,0,0,33,33,33],[0,0,2,2,3,2,2,2,2,2],[2,0,7,39,61,55,39,47,50,47],[2,0,2,2,2,11,46,11,2,44],[0,1,14,2,13,2,2,13,2,13],[0,0,3,2,2,2,2,2,3,2],[0,0,13,2,2,13,13,26,26,26],[3,2,38,2,37,41,40,9,0,7],[1,0,13,20,2,20,13,2,20,20],[0,1,2,2,2,2,2,2,2,2],[3,3,37,2,37,2,37,2,37,2],[2,3,2,2,39,39,39,34,20,32],[0,3,2,2,18,2,2,18,2,2],[0,0,2,31,2,32,2,31,2,32],[1,3,11,2,11,2,2,11,2,11],[0,0,3,2,2,2,2,2,2,2],[0,0,12,2,12,2,12,2,2,12],[0,0,2,2,7,2,7,2,7,2],[2,0,2,8,2,8,2,8,8,60],[0,0,2,2,31,2,16,16,31,31],[2,0,7,2,10,9,46,20,61,51],[0,0,7,2,7,23,7,7,23,7],[0,0,2,63,38,2,2,63,38,2],[1,0,2,35,2,24,2,35,2,24],[3,0,2,2,3,2,2,3,2,2],[0,0,2,2,7,2,7,2,2,2],[1,0,2,2,2,2,14,13,13,14],[0,0,2,62,2,26,2,62,2,26],[1,2,3,7,2,2,2,2,2,2],[0,0,3,7,7,2,3,2,2,2],[0,1,2,2,2,2,3,3,2,2],[1,0,2,2,27,56,2,2,27,56],[2,0,13,2,25,25,48,48,48,48],[1,0,7,44,40,40,40,51,51,51],[1,1,7,2,2,2,21,2,21,57],[0,3,11,11,11,2,2,2,2,11],[1,0,42,2,42,2,2,42,2,2],[0,0,11,62,11,2,62,11,2,11],[0,0,2,32,2,32,2,32,2,32],[0,0,13,2,14,14,2,2,14,14],[1,0,30,2,21,44,30,2,21,44],[1,3,3,2,2,2,2,2,50,50],[0,3,2,2,2,2,11,2,11,11],[0,2,12,25,2,25,12,25,2,25],[0,0,2,2,2,2,2,2,2,2],[3,3,25,2,12,21,42,2,25,40],[3,3,15,27,15,2,43,15,44,15],[0,3,27,14,2,2,2,43,15,43],[2,0,30,2,34,2,2,51,51,51],[0,0,2,1,2,2,3,2,2,2],[2,0,2,3,2,2,2,2,2,2],[0,0,2,2,2,2,2,2,2,2]];
const weights=[[32,32,32,32,32,32,32,32],[18,22,26,30,34,38,42,46],[2,4,6,8,10,12,14,200]];
const spells=['mera','merami','merazoma','hyado','gira','begirama','ionazun','hyadaruko','mahyado','bagi','bagima','bagicross','zaki','zaraki','megante','rariho','mahotone','rukani','rukanan','manusa','mahoutora','medapani','bomios','bashirura',null,'mahocanta','sukuruto','sukuruto','zaoral','zaorik','hoimi','behoimi','behoma','behomalar','behomazun','hoimi','behoimi','behoma','behomalar','behomazun'];
const spellFor=op=>spells[op-19]??null;
const calls={59:9,60:117,61:71,62:86,63:89};
const breaths=[['ひのいき',8,12],['ほのお',35,45],['はげしいほのお',80,100],['つめたいいき',10,20],['こごえるふぶき',40,60],['かがやくいき',100,140]];
// Explicit battle patterns for additions. These are balancing choices rather
// than claims about original GBC bytes; bespoke boss rules take priority.
const ext={
 'ほうおう':[57,57,57,2,2,15,7,57],
 'てんのもんばん':[2,2,2,2,3,3,3,2],
 'メタルキメラ':[7,7,2,20,7,7,2,7],
 'デビルウィザード':[25,25,21,21,48,48,2,44],
 'キラークラブ':[2,2,2,2,46,46,8,3],
 'ダークトロル':[3,2,3,2,2,2,2,3],
 'デーモンソード':[2,2,3,50,2,2,50,3],
 'バラモスエビル':[25,25,12,14,43,2,2,21],
 'しんりゅう':[12,15,43,3,2,25,16,2],
 'シルバーベア':[3,3,2,2,2,2,2,2],
 'ホワイトライオン':[50,50,24,24,2,2,3,2],
 'キースドラゴン':[11,12,2,2,11,2,12,2],
 'パンドラボックス':[32,32,39,39,20,2,32,2],
 'アイアンナイト':[2,2,3,3,2,2,59,2],
 'ダースドラゴン':[12,12,12,2,2,2,3,12],
 'メタルハンド':[7,7,7,2,2,7,8,7],
 'ダースギズモ':[12,12,11,2,2,2,12,2],
 'はがねのきょぞう':[3,3,3,2,2,2,2,2],
 'グランドラゴーン':[12,15,43,3,25,21,2,2]
};
const nkey=s=>String(s??'').replace(/[りリ]/g,'リ').replace(/[べベ]/g,'ベ').replace(/[へヘ]/g,'ヘ');
const names=()=>g.DQ3DebugMonsterFacts||[];
const idOf=a=>Number.isInteger(a?.monsterRecordId)&&a.monsterRecordId<rows.length?a.monsterRecordId:Number.isInteger(a?.nativeId)&&a.nativeId<rows.length?a.nativeId:names().findIndex(r=>nkey(r[0])===nkey(a?.name));
const rowFor=a=>Object.hasOwn(ext,a?.name)?[0,0,...ext[a.name]]:rows[idOf(a)]??null;
const spellIds=a=>[...new Set([...(rowFor(a)?.slice(2)||[]).map(spellFor).filter(Boolean),...(a?.name==='ダークドレアム'?['merazoma','ionazun','gigadein']:[])])];
const alive=a=>a.hp>0&&!a.fled;
const pick=(r,rng)=>r.length?r[Math.floor(rng()*r.length)]:null;
const injured=a=>alive(a)&&a.hp<a.maxHp;
function planSlot(a,op,party,enemies,rng,canCall){
 const live=party.filter(alive),friends=enemies.filter(alive),id=idOf(a);
 const target=()=>pick(live,rng)?.id;
 switch(op){
 case 0:return {type:'wait'};
 case 1:return {type:'guard'};
 case 2:return {type:'attack'};
 case 3:return {type:'critical-roll',threshold:64};
 case 4:case 5:case 6:return {type:'status-attack',status:['sleep','poison','paralyzed'][op-4]};
 case 7:{
   // Metal monsters and rotating patterns flee independently of level.
   const hero=party.find(p=>p.id==='hero')??party[0];
   const lv=g.DQ3_ENEMY_NATIVE_STATS?.get(id)?.level??0;
   if(id===49||id===108||id===86||id===94||id>=31||/メタル/.test(a.name)||hero?.level>lv+5)return {type:'flee'};
   return null;
 }
 case 8:return canCall('same',a)?{type:'summon',species:'same'}:null;
 case 9:return {type:'mp-dance'};
 case 10:case 11:case 12:case 13:case 14:case 15:{
  const [name,lo,hi]=breaths[op-10];return {type:'breath',name,power:[lo,hi]};}
 case 16:case 17:case 18:return {type:'status-breath',status:['sleep','poison','paralyzed'][op-16]};
 case 43:return {type:'dispel'};
 }
 if(calls[op]!=null)return canCall(calls[op],a)?{type:'summon',species:calls[op]}:null;
 const spell=spellFor(op);
 if(!spell)return null;
 if(a.battleSeal||a.spellSilenced||a.condition==='silenced')return null;
 if(op===33&&id===87&&a.hp>a.maxHp/4)return null;
 const base=g.DQ3BattleSpells?.catalog?.[spell];
 const cost=base?.mp??(spell==='mahocanta'?8:spell==='megante'?1:0);
 if(a.mp<cost)return id===52?{type:'spell',id:spell,target:target(),attemptFail:true}:null;
 let aim;
 if(op===47||op===48){aim=pick(enemies.filter(u=>!u.hp&&!u.fled),rng);if(!aim)return null;}
 if(op>=49&&op<=58){
   if(op<=53){
     aim=(op<=51&&injured(a))?a:pick(friends.filter(injured),rng);
     if(!aim)return null;
   }else aim=pick(friends.filter(injured),rng)??a;
 }
 if(op===45||op===46){if(!friends.some(v=>v.defense<(v.battleBaseDefense??v.defense)*3))return null;}
 return {type:'spell',id:spell,target:aim?.id??target(),...(op===45?{groupOnly:true}:{})};
}
function selector(){
 const rotation=new Map();
 return function({actor,party,enemies,turn,rng,canCall=()=>false}){
  const row=rowFor(actor);if(!row)return null;
  const [mode,,...ops]=row,key=actor.id;
  // Special priority behaviors apparent in the native cliff tables.
  if(idOf(actor)===87&&actor.hp<=actor.maxHp/4){const d=planSlot(actor,33,party,enemies,rng,canCall);if(d)return d;}
  for(let tries=0,rejected=0;tries<8;tries++){
   let i=0;
   if(mode===3){i=rotation.get(key)??0;rotation.set(key,(i+1)%8);}
   else{
    // The existing arena trace confirms additive redistribution on rejection,
    // rather than normalizing the remaining weights.
    const w=weights[mode],draw=Math.floor(rng()*256);
    let delta=0,divisor=7,cut=0;
    for(i=0;i<8;i++)if(rejected&(1<<i))delta+=Math.floor(w[i]/divisor--);
    for(i=0;i<8;i++){
      if(rejected&(1<<i))continue;
      cut+=w[i]+delta;
      if(draw<cut||((255^rejected)>>(i+1))===0)break;
    }
    if(i>=8)break;rejected|=1<<i;
   }
   const chosen=planSlot(actor,ops[i],party,enemies,rng,canCall);
   if(chosen)return chosen;
  }
  return {type:'wait'};
 };
}
function count(a,rng){
 if(Object.hasOwn(ext,a?.name))return ['デーモンソード','バラモスエビル','しんりゅう'].includes(a.name)?2:1;
 const n=rowFor(a)?.[1]??0;
 // Both high bits designate exactly two actions. Other flags denote variable
 // repetition; Clawgon has three possible actions rather than two.
 return n===3?2:n?(idOf(a)===115?1+Math.floor(rng()*3):1+Math.floor(rng()*2)):1;
}
const regenClasses=Object.freeze({101:3,102:2,111:3,113:1,123:2,129:3,130:2,131:2,132:3,133:3,134:3,137:2});
const regeneration=a=>Object.hasOwn(ext,a?.name)?0:regenClasses[idOf(a)]??0;
g.DQ3EnemyActions=Object.freeze({regeneration,rows:Object.freeze(rows.map(Object.freeze)),weights:Object.freeze(weights.map(Object.freeze)),ext:Object.freeze(ext),rowFor,spellIds,selector,count,idOf,spellFor,planSlot});
if(typeof module!=='undefined')module.exports=g.DQ3EnemyActions;
})(globalThis);
