/* Optional field settings. Storage and effective game timing are owned by engine. */
(function(g){
'use strict';
const defaults=Object.freeze([
 {key:'textSpeed',label:'もじの はやさ',type:'speed'},
 {key:'battleSpeed',label:'せんとうの はやさ',type:'speed'},
 {key:'bag',label:'ふくろ'},
 {key:'equip',label:'そうび べんりきのう'},
 {key:'mantan',label:'まんたん'},
].map(Object.freeze));
const digits='０１２３４５６７８９';
function create(cfg={}){
 const extra=Array.isArray(cfg.features)?cfg.features:[];
 const rows=[...defaults,...extra.filter(r=>r&&typeof r.key==='string'&&typeof r.label==='string'&&r.label.trim())];
 const locked=new Set(cfg.lockedKeys||[]);
 const distinct=new Set(),opts=rows.filter(r=>!locked.has(r.key)&&!distinct.has(r.key)&&distinct.add(r.key));
 const visibleCount=8;
 let phase='closed',cursor=0;
 const value=(r,all)=>r.type==='volume'?Math.min(10,Math.max(0,Number.isInteger(all[r.key])?all[r.key]:10)):r.type==='speed'
  ?Math.min(8,Math.max(1,Number.isInteger(all[r.key])?all[r.key]:3))
  :typeof all[r.key]==='boolean'?all[r.key]:r.default!==false;
 function view(){
  const all=cfg.getSettings?.()||{},first=Math.max(0,cursor-visibleCount+1);
  return {phase,mode:phase,cursor,first,rows:opts.map(r=>({...r,value:value(r,all)}))};
 }
 function update(){const v=view();cfg.onChange?.(v);return v;}
 function open(){phase='settings';cursor=0;return update();}
 function input(k){
  if(phase==='closed')return view();
  if(k==='b'){phase='closed';cfg.onBack?.();return update();}
  if(k==='up'||k==='down'){
   const next=Math.min(opts.length-1,Math.max(0,cursor+(k==='up'?-1:1)));
   if(cursor!==next){cursor=next;return update();}
  }else if(['left','right','a'].includes(k)){
   const row=opts[cursor],v=value(row,cfg.getSettings?.()||{});
   const next=row.type==='volume'?Math.min(10,Math.max(0,v+(k==='left'?-1:1))):row.type==='speed'?Math.min(8,Math.max(1,v+(k==='left'?-1:1))):
    k==='left'?false:k==='right'?true:!v;
   if(next!==v){cfg.setSettings?.({[row.key]:next});return update();}
  }
  return view();
 }
 function draw(h){
  const v=view();if(v.phase==='closed')return v;
  const box=h.windowBox||h.box,rows=v.rows.slice(v.first,v.first+visibleCount);
  box(24,40,208,16+16*rows.length,'せってい');
  rows.forEach((r,i)=>{
   const y=56+16*i;
   h.text(Array.from(r.label.replaceAll(' ','　')).slice(0,16).join(''),40,y);
   h.text(r.type==='volume'?String(r.value*10).replace(/[0-9]/g,n=>digits[n])+'%':r.type==='speed'?digits[r.value]:r.value?'オン':'オフ',r.type==='volume'?192:r.type==='speed'?208:200,y);
  });
  h.cursor(32,56+16*(v.cursor-v.first));
  return v;
 }
 return Object.freeze({open,input,view,draw});
}
g.DQ3FieldSettings=Object.freeze({create});
})(globalThis);
