/* FC Japanese Rev0A church: measured priest cells, revival, poison and curse services. */
(function(g){
'use strict';
const raw={"512":"＊「たのもしき　カミの　しもべよ\nわが　きょうかいに　どんな\nごようじゃな？","513":"＊「こんな　よふけに\nわが　きょうかいに　なんの\nごようじゃな？","514":"＊「おお　わが　しゅよ！\nぜんち　ぜんのうの　カミよ！\n\n","518":"＊「なにを　おのぞみじゃな？","519":"＊「どなたを　ちりょう　される？","520":"＊「{F5}どのは　どくに\nおかされては　いませんぞ。\n\n","521":"＊「されば　わが　きょうかいに\n{F8}ゴールドの　ごきふを。\nよろしいですかな？","523":"＊「どなたの　のろいを\nとくのじゃな？","524":"＊「{F5}どのは\nのろわれては　いませんぞ。\n\n","526":"＊「どなたを　このよへ\nよびもどすのじゃな？","527":"＊「ごじょうだんを。　{F5}どのは\nいきていらっしゃる！\n\n","528":"＊「ちゅうじつなる　カミの　しもべ\n{F5}の　さまよえる　みたまを\nいまここに　よびもどしたまえ！","531":"＊「きょうかいへの　きふは\nカミへの　かんしゃの　きもち。\nそれを　おしむとは　なさけない。\n\n","532":"＊「なんと　きふをするには　おかねが\nたりないでは　ありませんか！\nおお　カミよ！　ゆるしたまえ！\n\n＊「こんな　びんぼーなひとに\nむりな　きふをたのんだ\nわたしが　わるかったのです！\n\n","533":"＊「ほかに　ごようは\nおありかな？","534":"＊「では　おきをつけて。\nカミの　ごかごの　あらんことを。","522":"＊「おお　カミよ　おちからを！\n{F5}より　どくのけがれを\nけしさりたまえっ！","525":"＊「おお　カミよ！　おちからを！\nいまわしき　のろいを\n{F5}より　けしさりたまえっ！"};
const services=['どくのちりょう','のろいをとく','いきかえらせる'];
const full=n=>String(n).replace(/[0-9]/g,k=>'０１２３４５６７８９'[+k]);
const fee=level=>10+10*Math.floor(Math.max(1,Math.min(99,Math.trunc(level)||1))**2/10);
const poisonFee=level=>4+(Math.max(1,Math.min(99,Math.trunc(level)||1))>>2);
const curseFee=level=>30*Math.max(1,Math.min(99,Math.trunc(level)||1));
const cursed=Object.freeze(['はかいのつるぎ','もろはのつるぎ','じごくのよろい','なげきのたて','ふこうのかぶと','はんにゃのめん','にげにげリング','いしのかつら']);
function curseSlot(row){
 if(!row||!row.items)return -1;
 const gear=Array.isArray(row.equippedSlots)?row.equippedSlots:(row.equipment||[]).flatMap(x=>[row.items.indexOf(x)]);
 return row.items.findIndex((name,i)=>gear.includes(i)&&cursed.includes(name));
}
const matches=(room,x,y,dir)=>dir==='up'&&(room==='town'&&x===27&&y===11||room==='r1'&&x===3&&y===28||room==='r14'&&x===6&&y===5||room==='r9'&&x===22&&y===15||room==='r7'&&x===24&&y===4||room==='r128'&&x===2&&y===5||room==='r12'&&x===2&&y===12||room==='r20'&&x===4&&y===3||room==='r22'&&x===5&&y===7||room==='r80'&&x===29&&y===18||room==='r31'&&x===11&&y===12||room==='r92'&&x===3&&y===4);
function create(cfg){
 let phase='closed',cursor=0,service=0,target=null,price=0,pages=[],page=0,id=null,after=null;
 const party=()=>cfg.getParty();
 const state=()=>({phase,cursor,service,price,page,messageId:id,lines:pages[page]||[],target});
 function set(p,m,callback=null){
  phase=p;id=m;cursor=page=0;after=callback;
  const name=party().find(x=>x.id===target)?.name||'';
  const text=raw[m]?.replaceAll('{F5}',name).replaceAll('{F8}',full(price));
  pages=m==='revived'?[[name+'は　いきかえった！']]:(text||'').split(/\n{2,}/).filter(Boolean).map(b=>b.split('\n').map(x=>x.startsWith('＊')?x:'　　'+x));
  cfg.onChange?.();
 }
 function close(){phase='closed';cfg.onClose?.();}
 const another=()=>set('more',533);
 const goodbye=()=>set('notice',534,close);
 function pick(row){
  target=row?.id;if(!row)return;
  if(service===0){if(row.condition!=='poison'){set('notice',520,another);return;}price=poisonFee(row.level);set('confirm',521);return;}
  if(service===1){if(curseSlot(row)<0){set('notice',524,another);return;}price=curseFee(row.level);set('confirm',521);return;}
  if(row.hp>0){set('notice',527,another);return;}
  price=fee(row.level);set('confirm',521);
 }
 function donate(){
  const rows=party(),row=rows.find(x=>x.id===target),gold=cfg.getGold();
  const poison=service===0, curse=service===1;
  if(!row||(poison?row.condition!=='poison':curse?curseSlot(row)<0:row.hp>0)){set('notice',poison?520:curse?524:527,another);return;}
  if(gold<price){set('notice',532,another);return;}
  if(!cfg.commit({party:rows,gold:gold-price})){another();return;}
  set('notice',poison?522:curse?525:514,()=>{
   const next=party(),who=next.find(x=>x.id===target);
   if(curse){
    const slot=curseSlot(who);
    const remove=g.DQ3FieldInventory?.removeBagSlot;
    if(slot>=0&&remove){Object.assign(who,remove(who,slot));cfg.commit({party:next,gold:cfg.getGold()});}
    another();return;
   }
   if(poison){
    if(who?.condition==='poison'){
     who.condition=who.status=null;cfg.commit({party:next,gold:cfg.getGold()});
    }
    another();return;
   }
   // Finish the priest's prayer before restoring the dead member and playing the result.
   set('notice',528,()=>{
    const revived=party(),member=revived.find(x=>x.id===target);
    if(!member||member.hp>0){another();return;}
    member.hp=member.maxHp;member.mp=member.maxMp;member.condition=member.status=null;
    if(!cfg.commit({party:revived,gold:cfg.getGold()})){another();return;}
    cfg.onSound?.('fc-spell-impact');
    set('notice','revived',another);
   });
  });
 }
 function input(k){
  const rows=party(),count=phase==='service'?services.length:phase==='target'?rows.length:phase==='confirm'||phase==='more'?2:0;
  if(count&&(k==='up'||k==='down')){cursor=(cursor+(k==='down'?1:count-1))%count;cfg.onChange?.();return;}
  if(k!=='a'&&k!=='b')return;
  if(k==='a'&&count>0)cfg.onSound?.('dialogue-confirm');
  if(phase==='notice'){if(k==='a'){if(page+1<pages.length){page++;cfg.onChange?.();}else after?.();}return;}
  if(phase==='service'){if(k==='b'){another();return;}service=cursor;set('target',[519,523,526][service]);return;}
  if(phase==='target'){if(k==='b'){set('service',518);return;}pick(rows[cursor]);return;}
  if(phase==='confirm'){if(k==='b'||cursor===1)set('notice',531,another);else donate();return;}
  if(phase==='more'){if(k==='b'||cursor===1)goodbye();else set('service',518);}
 }
 function draw({box,text,cursor:point},options={}){
  const shown=options.lines||state().lines;
  box(48,144,176,80);shown.forEach((x,i)=>text(x,56,160+i*16));
  if(phase==='confirm'){box(160,16,64,32);text('Ｇ'+full(cfg.getGold()),168,32);}
  if(options.revealChoices===false)return;
  const pane=(x,y,w,v)=>{box(x,y,w,16+v.length*16);v.forEach((r,i)=>text(r,x+16,y+16+i*16));point(x+8,y+16+cursor*16);};
  if(phase==='service')pane(144,48,80,services);
  if(phase==='target')pane(160,48,64,party().map(r=>r.name+(r.hp<=0?'＊':'')));
  if(phase==='confirm'||phase==='more')pane(160,48,48,['はい','いいえ']);
 }
 return Object.freeze({open:()=>set('service',cfg.getNight?.()?513:512),input,view:state,draw});
}
const api=Object.freeze({create,matches,fee,poisonFee,curseFee,curseSlot,cursed});
g.DQ3Church=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
