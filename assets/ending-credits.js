/* Native ending follow-through, loaded by the host only on completion. */
(function(g){
'use strict';
const bounds=Object.freeze({startFrame:960,finalCardFrame:18420,titleSealFrame:18425,titleSealSeconds:290.611,endFrameExclusive:19020,nominalSeconds:18060/60.0988});
const asset='./assets/ending.mp4';
function create(opts={}){
 let media=null,mode='idle',muted=opts.muted!==false,lock=0,pending=null,titleSealPassed=false;
 const report=state=>{if(mode!==state){mode=state;opts.onStatus?.(mode);}};
 const defaultVideo=()=>{
  const v=document.createElement('video');
  v.playsInline=true;
  v.setAttribute('playsinline','');
  v.setAttribute('webkit-playsinline','');
  v.setAttribute('aria-hidden','true');
  v.tabIndex=-1;v.preload='none';
  // The element is attached for iOS media policy, without changing page layout.
  if(v.style)Object.assign(v.style,{position:'fixed',width:'1px',height:'1px',bottom:'0',right:'0',opacity:'0.001',pointerEvents:'none'});
  document.body?.appendChild(v);
  return v;
 };
 // Native writes the selected slot's clear bit at f18415 and its checksum
 // at f18425. A browser update is atomic, so use the later valid-slot frame.
 function checkTitleSeal(v){
  if(titleSealPassed||!['playing','complete'].includes(mode)||!Number.isFinite(v.currentTime)||v.currentTime<bounds.titleSealSeconds)return;
  titleSealPassed=true;opts.onTitleSeal?.();
 }
 function build(){
  const v=(opts.createVideo||defaultVideo)();
  v.loop=false;v.muted=muted;v.defaultMuted=muted;
  function watch(ev,fn){v.addEventListener?.(ev,()=>{if(media===v)fn();});}
  watch('playing',()=>{if(mode!=='complete')report('playing');});
  watch('timeupdate',()=>checkTitleSeal(v));
  watch('ended',()=>{if(mode!=='complete'){checkTitleSeal(v);report('complete');opts.onComplete?.();}});
  watch('error',()=>report('failed'));
  media=v;v.src=opts.url||asset;
  return v;
 }
 function start(){
  if(mode==='complete')return Promise.resolve(true);
  if(mode==='playing')return Promise.resolve(true);
  if(pending)return pending;
  if(mode==='failed'&&media?.error)release();
  const key=lock;
  let v;
  try{v=media||build();}
  catch(_){report('failed');return Promise.resolve(false);}
  report('loading');
  let result;
  try{result=v.play();}
  catch(err){report(err?.name==='NotAllowedError'?'waiting-for-input':'failed');return Promise.resolve(false);}
  pending=Promise.resolve(result).then(()=>{
   if(lock!==key||media!==v)return false;
   pending=null;
   if(mode==='loading')report('playing');
   return mode==='playing'||mode==='complete';
  },err=>{
   if(lock!==key||media!==v)return false;
   pending=null;
   report(err?.name==='NotAllowedError'?'waiting-for-input':'failed');
   return false;
  });
  return pending;
 }
 function draw(ctx,width=256,height=240){
  if(!media||media.readyState<2||!['playing','complete'].includes(mode))return false;
  checkTitleSeal(media);
  if(!ctx||width<=0||height<=0)return false;
  ctx.save?.();
  try{ctx.imageSmoothingEnabled=false;ctx.drawImage(media,0,0,width,height);}
  catch(_){return false;}
  finally{ctx.restore?.();}
  return true;
 }
 function state(){
  return {mode,time:Math.max(0,Number(media?.currentTime)||0),duration:Number.isFinite(media?.duration)?media.duration:null,
   muted,canResume:mode==='waiting-for-input'||mode==='failed'};
 }
 function release(){
  lock++;pending=null;titleSealPassed=false;
  if(media){
   const v=media;media=null;
   v.pause?.();v.removeAttribute?.('src');v.load?.();v.remove?.();
  }
  report('idle');
 }
 function setMuted(on){muted=!!on;if(media)media.muted=muted;return muted;}
 return Object.freeze({start,draw,state,setMuted,release});
}
const api=Object.freeze({create,bounds,asset});
g.DQ3EndingCredits=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
