/* Standalone fantasy exhibition. Not an original FC/SFC fight or monster ABI.
   No wallet, real campaign inventory, world encounter, or save operations. */
(function(g){'use strict';
 const TURN_LIMIT=36;
 const move=(verb,name,lo,hi)=>Object.freeze({verb,name,lo,hi});
 const ice=move('となえた','マヒャド',82,118),frost=move('をはいた','こごえるふぶき',120,178);
 const fire=move('をはいた','しゃくねつのほのお',92,145),bite=move('','かみつき',95,150);
 const blade=move('','はげしい　きりつけ',90,155),lightning=move('となえた','ギガデイン',88,152);
 const claw=move('','りゅうの　するどいツメ',108,168),bright=move('をはいた','かがやくいき',112,164);
 const roster=Object.freeze({
  zoma:Object.freeze({id:'zoma',name:'ゾーマ',maxHp:1023,attack:320,defense:200,agility:80,heal:[30,41],
   moves:['hit','hit','hit',frost,frost,ice,'wave',ice]}),
  shinryu:Object.freeze({id:'shinryu',name:'しんりゅう',maxHp:1080,attack:312,defense:178,agility:82,heal:[21,30],
   moves:['hit','hit',fire,fire,bite,bite,frost,'wave']}),
  'dark-dream':Object.freeze({id:'dark-dream',name:'ダークドレアム',maxHp:995,attack:335,defense:191,agility:142,heal:[19,28],
   moves:['hit','hit','hit',blade,blade,lightning,frost,'wave']}),
  grandragon:Object.freeze({id:'grandragon',name:'グランドラゴーン',maxHp:1040,attack:329,defense:176,agility:108,heal:[22,33],
   moves:['hit','hit',claw,claw,bright,bright,fire,'wave']})
 });
 const wide=n=>String(n).replace(/[0-9]/g,d=>'０１２３４５６７８９'[d]);
 function create({rngByte=()=>Math.floor(Math.random()*256),rival='shinryu'}={}){
  if(!['shinryu','dark-dream','grandragon'].includes(rival)||typeof rngByte!=='function')return null;
  const rules=[roster.zoma,roster[rival]], fighters=rules.map(({moves,heal,...s})=>({...s,hp:s.maxHp}));
  const queue=[];let round=0,hidden=[],finished=false,winner=null,last=null;
  function rng(){const x=rngByte();if(!Number.isInteger(x)||x<0||x>255)throw RangeError('Exhibition RNG requires a byte');return x;}
  const amount=(lo,hi,x)=>lo+(((hi-lo+1)*x)>>>8);
  const priority=(s,byte)=>{const low=s.agility>>>2;return low+(((s.agility-low)*byte)>>>8);};
  const snapshots=()=>fighters.map(x=>({...x}));
  const view=()=>({rival,form:'light',round,roundLimit:TURN_LIMIT,fighters:snapshots(),
    hidden:hidden.slice(),finished,winner,exhibition:true});
  const message=(lines,frames,extra={})=>({kind:'text',lines,frames,round,hidden:hidden.slice(),...extra});
  function finish(slot){
   winner=slot;finished=true;
   const lines=slot===null?['ひきわけ！','しあいは　ここまで。']: [fighters[slot].name+'の　かち！','しあいは　ここまで。'];
   last={kind:'result',winner:slot,lines,round,frames:1,hidden:hidden.slice(),fighters:snapshots()};
   return {...last,lines:lines.slice(),hidden:hidden.slice()};
  }
  function strike(i){
   const j=1-i,from=fighters[i],to=fighters[j],choice=rules[i].moves[rng()>>>5];
   if(choice==='wave'){
    queue.unshift(()=>message(['しかし　けすものは　なかった！'],48,{actor:i,target:j,action:'wave'}));
    return message([from.name+'は','いてつくはどうを　はなった！'],50,{actor:i,target:j,action:'wave'});
   }
   const damage=choice==='hit'?
    Math.max(1,((from.attack-(to.defense>>>1))*(Math.min(153,Math.max(102,rng()))>>>2))>>>6):
    amount(choice.lo,choice.hi,rng());
   const action=choice==='hit'?'attack':choice.verb==='となえた'?'spell':choice.verb==='をはいた'?'breath':'skill';
   const first=choice==='hit'?[from.name+'の　こうげき！']:
    choice.verb==='となえた'?[from.name+'は',choice.name+'を　となえた！']:
    choice.verb==='をはいた'?[from.name+'は',choice.name+'を　はいた！']:
    [from.name+'の',choice.name+'！'];
   queue.unshift(()=>{
    const lost=Math.min(to.hp,damage);to.hp-=lost;
    if(!to.hp){
     queue.length=0;
     queue.push(()=>{hidden=[j];return message([to.name+'は　たおれた！'],58,{actor:i,target:j,action:'knockout'});},()=>finish(i));
    }
    return message([to.name+'に　'+wide(damage)+'のダメージ！'],58,{actor:i,target:j,damage,hp:to.hp,action});
   });
   return message(first,action==='attack'?32:54,{actor:i,target:j,action});
  }
  function next(){
   if(finished)return {...last,hidden:hidden.slice(),lines:last.lines.slice(),fighters:snapshots()};
   for(;;){
    if(queue.length){const row=queue.shift()();if(row)return row;continue;}
    if(round>=TURN_LIMIT)return finish(null);
    round++;
    const order=fighters.map((x,i)=>[i,priority(x,rng())]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
    for(const [i] of order)queue.push(()=>fighters[i].hp&&fighters[1-i].hp?strike(i):null);
    queue.push(()=>{
     if(round===TURN_LIMIT)return null;
     for(const [i,f] of fighters.entries()){
      if(f.hp>0){const [lo,hi]=rules[i].heal;f.hp=Math.min(f.maxHp,f.hp+amount(lo,hi,rng()));}
     }
     return null;
    });
   }
  }
  return Object.freeze({next,view});
 }
 const api=Object.freeze({create});
 g.DQ3ArenaExModel=api;
 if(typeof module==='object'&&module?.exports)module.exports=api;
})(globalThis);
