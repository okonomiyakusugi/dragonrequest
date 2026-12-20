/* Optional Kazave seed merchant. All doses here are complimentary; no inventory is consulted. */
((g)=>{
'use strict';
const placement=Object.freeze({id:'kazave-seed-merchant',room:'r20',x:27,y:2,dir:'left',sprite:'r20actor6',
 approach:Object.freeze([Object.freeze({x:26,y:2,dir:'right'}),Object.freeze({x:28,y:2,dir:'left'})])});
const options=Object.freeze(['ちからのたね','すばやさのたね','スタミナのたね','かしこさのたね','ラックのたね','いのちのきのみ']);
const digits=n=>Number.isSafeInteger(n)?String(n).replace(/[0-9]/g,ch=>'０１２３４５６７８９'[Number(ch)]):'？';
function create({getParty,onApply,onClose,onChange,onSound,getStat}={}){
 let phase='closed',actor=0,seed=0,choice=0,result=null,locked=false,maxed=false;
 const party=()=>{const p=getParty?.();return Array.isArray(p)?p.slice(0,4):[];};
 const current=()=>party()[actor];
 const item=()=>options[seed];
 const stat=()=>g.DQ3FieldStatItems?.lookup(item())||null;
 const before=()=>{const p=current(),s=stat();if(!p||!s)return null;
   const [key]=s;return getStat?.({targetId:p.id,key})??p.stats?.[key]??p[key]??null;};
 const available=()=>phase==='owner'?party().map(p=>p.name):phase==='seed'?options:phase==='confirm'?['はい','いいえ']:[];
 const lines=()=>({
  owner:['＊「まちの　けんきゅうのためだ。','　　たねは　こちらで　よういするぞ。','　　だれに　たべさせるかね？'],
  seed:['＊「どの　たねに　するかね？'],
  confirm:['＊「これを　たべさせるかね？'],
  result:['＊「さあ　つぎも　ためすかね？'],
  failure:maxed?['＊「これいじょうは　のびないぞ。']:['＊「いまは　たべさせられないようだ。'],
  empty:['＊「たべさせる　ひとが　いないぞ。']
 }[phase]||[]);
 function view(){
  const p=current(),s=stat();
  return {phase,active:phase!=='closed',cursor:phase==='owner'?actor:phase==='seed'?seed:choice,
   actorIndex:actor,seedIndex:seed,target:p?.id??null,name:p?.name??null,item:item(),stat:s?.[1]??null,
   before:phase==='result'?result.before:before(),after:phase==='result'?result.after:null,
   choices:available().slice(),lines:lines(),yesNo:phase==='confirm'};
 }
 function changed(){const v=view();onChange?.(v);return v;}
 function open(){actor=seed=choice=0;result=null;phase=party().length?'owner':'empty';return changed();}
 function close(){phase='closed';result=null;onClose?.();return changed();}
 const move=(i,d,n)=>Math.max(0,Math.min(Math.max(0,n-1),i+d));
 function input(k){
  if(phase==='closed'||locked)return view();
  if(k==='up'||k==='down'){
   const d=k==='up'?-1:1;
   if(phase==='owner')actor=move(actor,d,party().length);
   if(phase==='seed')seed=move(seed,d,options.length);
   if(phase==='confirm')choice=move(choice,d,2);
   return changed();
  }
  if(k!=='a'&&k!=='b')return view();
  if(k==='a')onSound?.('dialogue-confirm');
  if(phase==='empty'||phase==='owner'&&k==='b')return close();
  if(phase==='owner'){if(current()){phase='seed';seed=0;}else phase='empty';}
  else if(phase==='seed'){
   if(k==='b')phase='owner';
   else if(current()&&stat()){choice=0;phase='confirm';}
  }else if(phase==='confirm'){
   if(k==='b'||choice!==0)phase='seed';
   else {
    const p=current();let r=null;
    locked=true;try {if(p&&stat())r=onApply?.({targetId:p.id,item:item()});} finally {locked=false;}
    const ok=r?.ok===true&&Number.isSafeInteger(r.before)&&Number.isSafeInteger(r.after);
    result=ok?{before:r.before,after:r.after}:null;maxed=r?.maxed===true;phase=ok?'result':'failure';
   }
  }else if(phase==='result'||phase==='failure'){result=null;phase='seed';}
  return changed();
 }
 function draw(_ctx,h){
  const v=view(); if(!v.active||!h)return v;
  const {windowBox:box,text:t,cursor}=h;
  if(v.phase==='owner'||v.phase==='seed'){
   const x=v.phase==='owner'?40:32, y=16, w=v.phase==='owner'?112:152;
   box(x,y,w,16+16*v.choices.length,v.phase==='owner'?'だれに':'たね');
   v.choices.forEach((label,i)=>{ t(label,x+24,y+16+16*i);if(i===v.cursor)cursor(x+8,y+16+16*i); });
   if(v.phase==='seed'){
    box(32,136,192,32);
    t(v.name+'の　'+v.stat,48,152);t(digits(v.before).padStart(5,'　'),176,152);
   }
  }else if(v.phase==='confirm'||v.phase==='result'||v.phase==='failure'){
   box(32,16,192,80,'たね');
   t(v.name,48,32);t(v.item,48,48);t(v.stat,48,64);
   t(v.after===null?digits(v.before):digits(v.before)+'→'+digits(v.after),48,80);
   if(v.phase==='confirm'){
    box(160,104,64,48);
    v.choices.forEach((label,i)=>{ t(label,176,120+16*i);if(i===v.cursor)cursor(168,120+16*i); });
   }
  }
  box(32,168,192,64);v.lines.forEach((s,i)=>t(s,40,184+16*i));
  return v;
 }
 return Object.freeze({open,close,input,view,draw,active:()=>phase!=='closed'});
}
const api=Object.freeze({create,placement,options});
g.DQ3KazaveSeedMerchant=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);

