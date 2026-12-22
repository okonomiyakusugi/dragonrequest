/* Aliahan FC Rev0A vault. Distinct from the optional SFC-inspired portable reserve. */
(function(g){
'use strict';
const unit=1000,itemCap=120,storageCap=itemCap,memberCap=8,walletCap=999999,bankCap=65535000;
const knownCurses=new Set(['はかいのつるぎ','もろはのつるぎ','じごくのよろい','なげきのたて','ふこうのかぶと','はんにゃのめん','にげにげリング','いしのかつら']);
const aliases={'とうぞくのかぎ':'とうぞくのカギ','まほうのカギ':'まほうのかぎ','さいごのカギ':'さいごのかぎ','にじのしづく':'にじのしずく','いなずまのけん':'いなづまのけん','ラーの鏡':'ラーのかがみ'};
const name=x=>typeof x==='string'&&x.length&&x.length<=24?aliases[x]||x.normalize('NFC'):null;
const ordered=items=>{
 const catalog=(g.DQ3FieldShop?.catalog||[]);
 const rank=new Map(catalog.filter(r=>r.item).map(r=>[name(r.item),r.id]));
 return items.slice().sort((a,b)=>(rank.get(a)??1024)-(rank.get(b)??1024));
};
const matches=(room,x,y,dir,inside)=>room==='town'&&inside===true&&x===3&&y===18&&dir==='right';
function normalize(v){
 const n=Number.isSafeInteger(v?.gold)?Math.floor(v.gold/unit)*unit:0;
 return {gold:Math.max(0,Math.min(bankCap,n)),items:Array.isArray(v?.items)?v.items.map(name).filter(Boolean).slice(0,storageCap):[]};
}
function itemFee(item,prices=g.DQ3FieldShop?.catalog||[]){
 const n=prices.find(x=>name(x.item)===name(item))?.price??0;
 return Math.max(1,Math.floor(n/10));
}
function transferMerchant({vault,items}={}){
 const v=normalize(vault),incoming=Array.isArray(items)?items.map(name).filter(Boolean):[];
 const merged=[...incoming.reverse(),...v.items];
 return {vault:{gold:v.gold,items:merged.slice(0,storageCap)},overflow:merged.slice(storageCap)};
}
// The original transfer drops old tails on overflow. Hosts may put them in
// the save's overflow field and reinsert them as room becomes available.
function reconcileOverflow({vault,overflow}={}){
 const v=normalize(vault),tail=Array.isArray(overflow)?overflow.map(name).filter(Boolean):[];
 const fit=storageCap-v.items.length;
 return {vault:{gold:v.gold,items:[...v.items,...tail.slice(0,fit)]},overflow:tail.slice(fit)};
}
function equipped(p){
 if(Array.isArray(p.equippedSlots))return p.equippedSlots.filter(i=>Number.isInteger(i)&&i>=0&&i<p.items.length);
 const slots=[];
 for(const it of p.equipment||[]){const i=p.items.findIndex((x,k)=>x===it&&!slots.includes(k));if(i>=0)slots.push(i);}
 return slots;
}
function transact({kind,vault,party=[],gold,amount,owner,slot}={}){
 const v=normalize(vault),fail=(reason,extra={})=>({ok:false,reason,...extra}),finish=(extra={})=>({ok:true,party,gold,vault:v,...extra});
 if(!Number.isSafeInteger(gold)||gold<0)return fail('gold');
 switch(kind){
 case 'depositGold':
 case 'withdrawGold':
  if(!Number.isSafeInteger(amount)||amount<unit||amount%unit)return fail('amount');
  if(kind==='depositGold'){
   if(gold<amount)return fail('gold');
   if(v.gold+amount>bankCap)return fail('vault-gold-full',{remaining:bankCap-v.gold});
   v.gold+=amount;return finish({gold:gold-amount});
  }
  if(v.gold<amount)return fail('vault-gold');
  if(gold+amount>walletCap)return fail('wallet-full');
  v.gold-=amount;return finish({gold:gold+amount});
 case 'depositItem':
 case 'withdrawItem': {
  const n=party.findIndex(p=>p?.id===owner),p=party[n];
  if(!p||!Array.isArray(p.items))return fail('owner');
  if(!Number.isInteger(slot)||slot<0)return fail('slot');
  const items=p.items.slice(),eq=equipped(p),next=party.slice();
  if(kind==='depositItem'){
   const it=name(items[slot]);
   if(!it)return fail('slot');
   if(v.items.length>=itemCap)return fail('vault-items-full');
   if(eq.includes(slot)&&knownCurses.has(it))return fail('cursed',{item:it});
   v.items=ordered([...v.items,it]);items.splice(slot,1);
   const remap=eq.filter(i=>i!==slot).map(i=>i>slot?i-1:i);
   next[n]={...p,items,equippedSlots:remap,equipment:remap.map(i=>items[i])};
   return finish({party:next,item:it,fee:itemFee(it)});
  }
  const it=v.items[slot];if(!it)return fail('slot');
  if(items.length>=memberCap)return fail('member-full');
  const fee=itemFee(it);if(gold<fee)return fail('fee',{fee});
  v.items.splice(slot,1);items.push(it);
  next[n]={...p,items,equippedSlots:eq,equipment:eq.map(i=>items[i])};
  return finish({gold:gold-fee,party:next,item:it,fee});
 }
 default:return fail('kind');
 }
}
const msg={"338":["のろいで　{F4}が","からだから　はずれない！"],"616":["＊「ここは　あずかりじょです。"],"617":["＊「どんな　ごようでしょう？"],"618":["＊「はいはい。","なにを　おあずかりしましょう？"],"619":["＊「１０００ゴールドいじょうなら","おあずかりします。","いかほど　おあずかりしましょう？"],"620":["＊「おきゃくさんは　そんなに","おもちじゃ　ないようで……。"],"621":["＊「{F8}ゴールド　ですね。","では　せきにんをもって","おあずかりします。"],"622":["＊「どなたの　もちものを","おあずかりしましょう？"],"623":["＊「でも　{F5}さんは　なにも","もちものが　ないみたいですが。"],"624":["＊「{F4}ですね。","＊「あとで　おかえしするとき","{F8}ゴールド　いただきますが","かまいませんか？"],"625":["＊「おやめに　なるんですね。"],"626":["＊「おきゃくさん　それは","あずかれません。","くわばら　くわばら……。"],"627":["＊「では　たいせつに","おあずかりします。"],"628":["＊「ほかに　なにか","おあずかりしましょうか？"],"629":["＊「はいはい。","なにを　おかえししましょう？"],"630":["＊「えっ？","おかねは　１ゴールドも","あずかってませんが……。"],"631":["＊「いま　あずかっている　おかねは","{F8}ゴールドですが。","いかほど　おかえししましょう？"],"632":["＊「そんなに　たくさん","あずかっていませんよ。"],"633":["＊「{F8}ゴールドですね。","はい　どうぞ。"],"634":["＊「えっ？","しなものは　なにも","あずかっていませんが……。"],"635":["＊「どれを","おかえししましょう？"],"636":["＊「{F4}ですね。","てすうりょうを　{F8}ゴールド","いただきますが　いいですね？"],"637":["＊「どなたが　おもちになりますか？"],"638":["＊「{F5}さんは　それいじょう","ものを　もてないようですが。"],"639":["＊「どうぐを　もっているひとを","けすことは　できません。"],"640":[],"641":["＊「おかねが　たりませんよ。","こりゃ　まいった。","しなものは　かえせませんね。"],"642":["＊「では　{F5}さん","おかえしします。"],"643":["＊「ほかにも　なにか","おかえししましょうか？"],"644":["＊「ほかに　ごようは？"],"645":["＊「ありがとうございました。"],"646":["＊「すみませんが","そうこが　いっぱいで","あずかることが　できません。"],"647":["＊「すみませんが","きんこが　いっぱいで","あずかることが　できません。"],"648":["＊「すみませんが","あと　{F8}ゴールドしか","あずかることが　できません。"],"649":["＊「そんなに　たくさん","もてませんよ。"],"650":["＊「でも　そんなに","おかねを　もてませんよ。"],"651":["＊「どれを　おあずかりしましょう？"]};
const num=n=>String(n).replace(/[0-9]/g,x=>'０１２３４５６７８９'[+x]);
const int=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function create(cfg={}){
 const party=()=>cfg.getParty?.()||[],gold=()=>cfg.getGold?.()||0,vault=()=>normalize(cfg.getVault?.());
 let phase='closed',cursor=0,mode='deposit',owner=null,picked=0,amount=0,messageId=null,lines=[],callback=null;
 const orders=['あずけにきた','ひきとりにきた'];
 const goods=['おかね','しなもの'];
 const yesNo=['はい','いいえ'];
 const active=()=>phase!=='closed';
 function choose(){
  switch(phase){
  case 'service':return orders;
  case 'category':return goods;
  case 'owner':return party().map(a=>a.name||a.id);
  case 'items':return mode==='deposit'?party().find(a=>a.id===owner)?.items||[]:vault().items;
  case 'confirm':case 'more':return yesNo;
  default:return [];
  }
 }
 const view=()=>({phase,cursor,amount,mode,owner,picked,messageId,lines:lines.slice(),choices:choose().slice(),gold:gold(),vault:vault()});
 function set(p,id,args={},fn=null){
  phase=p;cursor=0;messageId=id;callback=fn;
  lines=(msg[id]||[]).map(l=>l.replaceAll('{F4}',args.item||'').replaceAll('{F5}',args.name||'').replaceAll('{F8}',num(args.amount??0)));
  cfg.onChange?.();return view();
 }
 const close=()=>{set('closed',null);cfg.onClose?.();return view();};
 const more=(id=644)=>set('more',id);
 const service=()=>set('service',617);
 const end=()=>set('notice',645,{},close);
 const notice=(id,args={},next=more)=>set('notice',id,args,next);
 const request=(kind,q)=>transact({kind,party:party(),vault:vault(),gold:gold(),...q});
 function submit(r){return r.ok&&cfg.commit?.(r)!==false;}
 function category(){return set('category',mode==='deposit'?618:629);}
 function money(){
  const v=vault();
  if(mode==='deposit'&&v.gold>=bankCap)return notice(647);
  if(mode==='withdraw'&&!v.gold)return notice(630);
  amount=0;return set('amount',mode==='deposit'?619:631,{amount:v.gold});
 }
 function moneySubmit(){
  if(!amount)return notice(625);
  const r=request(mode==='deposit'?'depositGold':'withdrawGold',{amount});
  if(submit(r))return notice(mode==='deposit'?621:633,{amount});
  if(r.reason==='vault-gold-full')return notice(648,{amount:r.remaining});
  return notice(mode==='deposit'?620:r.reason==='wallet-full'?649:632);
 }
 function items(){
  if(mode==='withdraw')return vault().items.length?set('items',635):notice(634);
  if(vault().items.length>=itemCap)return notice(646);
  if(party().length!==1)return set('owner',622);
  owner=party()[0]?.id;return depositList();
 }
 function depositList(){
  const p=party().find(a=>a.id===owner);
  return p?.items?.length?set('items',651):notice(623,{name:p?.name});
 }
 function itemQuote(){
  picked=cursor;
  const it=choose()[picked];if(!it)return more();
  return set('confirm',mode==='deposit'?624:636,{item:it,amount:itemFee(it)});
 }
 function itemSubmit(){
  if(mode==='withdraw'&&party().length>1)return set('owner',637);
  if(mode==='withdraw')owner=party()[0]?.id;
  return itemCommit();
 }
 function itemCommit(){
  const whom=party().find(p=>p.id===owner);
  const r=request(mode==='deposit'?'depositItem':'withdrawItem',{owner,slot:picked});
  if(submit(r)){
   if(mode==='deposit')return notice(627,{},()=>more(628));
   return notice(642,{name:whom?.name||whom?.id},()=>more(643));
  }
  return notice(({cursed:338,'vault-items-full':646,'member-full':638,fee:641})[r.reason]||625,{name:whom?.name,item:r.item});
 }
 function input(k){
  if(!active())return view();
  if(phase==='amount'&&(k==='up'||k==='down')){
   amount=int(amount+(k==='up'?unit:-unit),0,bankCap);cfg.onChange?.();return view();
  }
  const q=choose();
  if(q.length&&(k==='up'||k==='down')){cursor=int(cursor+(k==='up'?-1:1),0,q.length-1);cfg.onChange?.();return view();}
  if(k==='b'){
   if(['service','greeting'].includes(phase))return end();
   if(phase==='notice')return callback?.()||more();
   if(cfg.stepBack){
    if(phase==='category')return service();
    if(phase==='amount')return category();
    if(phase==='items')return mode==='deposit'&&party().length>1?set('owner',622):category();
    if(phase==='owner'){if(mode==='deposit')return category();const it=vault().items[picked];return it?set('confirm',636,{item:it,amount:itemFee(it)}):items();}
    if(phase==='confirm')return set('items',mode==='deposit'?651:635);
   }
   return phase==='more'?end():notice(625);
  }
  if(k!=='a')return view();
  switch(phase){
  case 'greeting':return service();
  case 'service':mode=cursor===0?'deposit':'withdraw';return category();
  case 'category':return cursor===0?money():items();
  case 'amount':return moneySubmit();
  case 'owner':owner=q[cursor]&&party()[cursor].id;return mode==='deposit'?depositList():itemCommit();
  case 'items':return itemQuote();
  case 'confirm':return cursor===0?itemSubmit():notice(625);
  case 'more':if(cursor)return end();
   return messageId===628||messageId===643?items():service();
  case 'notice':return callback?.()||more();
  default:return view();
  }
 }
 function draw(h,presentation={}){
  if(!h||!active())return view();
  const {box,text,cursor:tri}=h;
  if(!box||!text||!tri)return view();
  const n=num(gold());
  box(160,16,64,32);text('G',168,32);text(n,216-8*n.length,32);
  box(48,144,160,80);
  (presentation.lines||lines).slice(-4).forEach((line,i)=>text(line,56,160+i*16));
  if(presentation.revealChoices===false)return view();
  if(phase==='amount'){box(160,48,64,32);text('G'+num(amount),168,64);return view();}
  const q=choose();if(!q.length)return view();
  const start=phase==='items'?int(cursor-4,0,Math.max(0,q.length-5)):0,show=q.slice(start,start+5);
  const x=phase==='items'?128:160,y=48,w=phase==='items'?120:88;
  box(x,y,w,16+show.length*16);show.forEach((label,i)=>text(label,x+16,y+16+i*16));
  tri(x+8,y+16+(cursor-start)*16);return view();
 }
 return Object.freeze({open:()=>set('greeting',616),input,view,draw,close,active});
}
const api=Object.freeze({create,matches,normalize,itemFee,transact,transferMerchant,reconcileOverflow,itemCap,storageCap,bankCap,unit});
g.DQ3FieldVault=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
