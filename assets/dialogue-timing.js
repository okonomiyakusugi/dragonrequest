/* Shared deterministic FC-style dialogue reveal. No drawing, input, or waits
 * of its own except explicit frame counts supplied by the host. */
(function(g){
'use strict';
const DEFAULT_SPEED=1.35;
const asLines=lines=>Array.isArray(lines)?lines.map(line=>String(line??'')):[];
const count=n=>n===Infinity?Infinity:Math.max(0,Math.trunc(Number(n)||0));
const nonNegative=(value,otherwise=0)=>Number.isFinite(value)&&value>=0?value:otherwise;
const positive=(value,otherwise)=>Number.isFinite(value)&&value>0?value:otherwise;
const segmenter=typeof g.Intl?.Segmenter==='function'?new g.Intl.Segmenter('ja',{granularity:'grapheme'}):null;
function glyphs(value){
 const text=String(value??'');
 if(segmenter)return Array.from(segmenter.segment(text),x=>x.segment);
 // Older embedded browsers still keep Japanese combining dakuten attached.
 // This fallback is not intended as the full Unicode grapheme specification.
 const a=[];
 for(const k of text){
  const cp=k.codePointAt(0);
  if(a.length&&((cp>=0x300&&cp<=0x36f)||cp===0x3099||cp===0x309a||(cp>=0xfe00&&cp<=0xfe0f)))a[a.length-1]+=k;
  else a.push(k);
 }
 return a;
}
function visible(parts,n){
 let left=count(n);
 return parts.map(part=>{const lim=Math.min(left,part.length);left-=lim;return part.slice(0,lim).join('');});
}
function slice(lines,n){return visible(asLines(lines).map(glyphs),n);}
function create(options={}){
 const speed=positive(options.framesPerGlyph,DEFAULT_SPEED),alwaysInstant=!!options.instant;
 let sheet=null;
 function plan(){
  if(!sheet)return {visible:0,finished:true,completion:0};
  const {age,delay,needed,overlap,instant,framesPerGlyph,stops}=sheet;
  if(stops){
   const finish=stops.at(-1)??0, passed=Math.max(0,age-delay);
   let lo=0,hi=stops.length;while(lo<hi){const mid=(lo+hi)>>1;if(stops[mid]<=passed)lo=mid+1;else hi=mid;}
   return {visible:Math.min(needed,overlap+lo),finished:age>=delay+finish,completion:delay+finish};
  }
  const finishedAt=delay+(instant?0:Math.ceil(Math.max(0,needed-overlap)*framesPerGlyph-1e-9));
  const newCount=instant&&age>=delay?Infinity:Math.floor(Math.max(0,age-delay)/framesPerGlyph+1e-9);
  return {visible:Math.min(needed,overlap+newCount),finished:age>=finishedAt,completion:finishedAt};
 }
 const visibleCount=()=>plan().visible;
 function done(){return plan().finished;}
 function lines(){return sheet?visible(sheet.parts,visibleCount()):[];}
 function clear(){sheet=null;}
 function sync(id,raw,opts={}){
  const next=asLines(raw);
  const same=sheet&&Object.is(id,sheet.id)&&sheet.target.length===next.length&&sheet.target.every((r,i)=>r===next[i]);
  if(same)return false; // a state observer may provide a fresh array every frame
  const previous=opts.carry?lines():[];
  // Ignore the not-yet-shown tail; blank carry rows would contribute zero and
  // could otherwise prevent recognition of the visible suffix's location.
  while(previous.length&&previous.at(-1)==='')previous.pop();
  let match=Math.min(previous.length,next.length);
  while(match&&!next.slice(0,match).every((r,i)=>r===previous[previous.length-match+i]))match--;
  const parts=next.map(glyphs), actual=parts.reduce((n,r)=>n+r.length,0);
  const needed=opts.budget==null?actual:count(nonNegative(opts.budget,actual));
  const slotWidth=Number.isInteger(opts.slotWidth)&&opts.slotWidth>0?opts.slotWidth:0;
  const overlap=Math.min(needed,slotWidth?match*slotWidth:parts.slice(0,match).reduce((n,r)=>n+r.length,0));
  const instant=opts.instant==null?alwaysInstant:!!opts.instant;
  let stops=null;
  if(opts.nativePrint&&!instant){
   const tokens=opts.rawRows?.length?null:parts.flat();stops=[];let t=0;
   for(let i=overlap;i<needed;i++){
    const top=opts.rawRows?.[Math.floor(i/(slotWidth||18))],col=i%(slotWidth||18);
    const above=top?.slice(col*2,col*2+2);
    const accent=opts.rawRows?.length?['6a','6b','6c','6d'].includes(above):/[\u3099\u309a]/u.test((tokens[i]||'').normalize('NFD'));
    t+=accent?2:1;
    stops.push(t);
   }
  }
  sheet={id,target:next,parts,age:0,overlap,needed,stops,delay:count(nonNegative(opts.delay)),
   autoAfter:opts.autoAfter==null?null:count(nonNegative(opts.autoAfter,0)),
   framesPerGlyph:positive(opts.framesPerGlyph,speed),instant};
  return true;
 }
 function tick(n=1){if(sheet)sheet.age+=count(nonNegative(n,0));return visibleCount();}
 function readyForAuto(){
  if(!sheet||sheet.autoAfter==null)return false;
  const p=plan();return p.finished&&sheet.age>=p.completion+sheet.autoAfter;
 }
 return Object.freeze({sync,tick,lines,done,readyForAuto,visibleCount,remainingFrames:()=>sheet?Math.max(0,plan().completion-sheet.age):0,clear});
}
g.DQ3DialogueTiming=Object.freeze({create,slice,glyphs,DEFAULT_SPEED});
})(globalThis);
