/* FC Rev 0A battle HUD, independently testable from battle progression. */
(function(g){
'use strict';
const JOBS=Object.freeze({hero:'ゆ',warrior:'せ',fighter:'ぶ',mage:'ま',cleric:'そ',merchant:'し',jester:'あ',sage:'け','monster-wrangler':'ま',thief:'と'});
const LABEL=Object.freeze({hero:'ゆうしゃ',warrior:'せんし',fighter:'ぶとうか',mage:'まほうつかい',cleric:'そうりょ',merchant:'しょうにん',jester:'あそびにん',sage:'けんじゃ','monster-wrangler':'まものつかい',thief:'とうぞく',...g.DQ3JobMastery?.advancedLabels});
const WIDTH=[0,64,96,144,176]; 
const CONDITION=Object.freeze({
 dead:'しに',poison:'どく',paralyzed:'マヒ',asleep:'ねむり',confused:'こんらん',curse:'のろい'
});
const name=v=>Array.from(String(v??'')).slice(0,4).join('');
const digits=(v,n)=>Number.isFinite(v)&&v>=0
  ? String(Math.min(10**n-1,Math.floor(v))).replace(/[0-9]/g,k=>'０１２３４５６７８９'[+k]).padStart(n,'　')
  : '－'.padStart(n,'　');
function enrich(party,source=[],hp=null,mp=null){
 const base=new Map(source.map(a=>[a.id,a]));
 return party.map(a=>{
   const meta=base.get(a.id)||{};
   const actualHp=Number.isFinite(hp?.[a.id])?hp[a.id]:a.hp;
   const actualMp=Number.isFinite(mp?.[a.id])?mp[a.id]:a.mp;
   const job=a.job??meta.job??(a.id==='hero'?'hero':null);
   return {...a,hp:actualHp,mp:actualMp,job,jobName:LABEL[job]||null,
     level:a.level??meta.level??null,
     maxMp:a.maxMp??meta.maxMp??null,
     condition:actualHp===0?'dead':a.condition??a.status??meta.condition??meta.status??null};
 });
}
const danger=members=>members.some(a=>a.condition==='dead'||a.status==='dead'||a.hp<=0||Number.isFinite(a.hp)&&Number.isFinite(a.maxHp)&&a.maxHp>0&&a.hp*4<=a.maxHp);
function draw(ctx,ui,party){
 const members=party.slice(0,4), n=members.length;
 if(!n)return false;
 const wide=members.some(a=>a.thirdWorldUnlocked===true||a.level>99||a.maxHp>999&&a.maxHp<=9999),step=wide?48:40;
 const x=32,y=16,w=wide?16*Math.ceil((16+n*step)/16):WIDTH[n];
 ui.window(x,y,w,64);
 members.forEach((u,i)=>{
   const tx=x+(n%2?16:8)+step*i;
   if(tx>x+8&&ui.separator){
     ctx.fillStyle='#000';ctx.fillRect(tx-8,y,8,8);
     if(ui.linkMarked?.(u.id)&&ui.linkMarker)ui.linkMarker(tx-8,y);else ui.separator(tx-8,y);
   }
   ctx.fillStyle='#000';ctx.fillRect(tx,y,32,8);ui.text(name(u.name),tx,y);
   ui.text('H'+digits(u.hp,wide?4:3),tx,y+16);
   ui.text('M'+digits(u.mp,3),tx,y+32);
   ui.text((JOBS[u.job]||g.DQ3JobMastery?.config[u.job]?.symbol||'？')+'：'+((u.condition==='dead'||u.hp===0)?'しに':digits(u.level,wide?3:2)),tx,y+48);
 });
 return true;
}
const api=Object.freeze({draw,enrich,danger,JOBS,LABEL,CONDITION});
g.DQ3_BATTLE_STATUS=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
