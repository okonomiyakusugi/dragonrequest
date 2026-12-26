// Native first-battle tile wipe and map cadence. Suggest the original
// bright grayscale flash once, without the six rapid full-area flashes.
(function(g){'use strict';
const rows=["EGGIIJKLLMNOOPRS999:;<==>?@AABDE","DEGGIIJKLLNOPPRS799:;<==?@AABDEG","DDEGGIIJLLMNOPRS799:<=>>?@ABDEII","BDDEGGIJKLLNOPPS699;<=>?@AADEIIJ","ABDDEGGIJKLMNPPR69:;<>>?AADEIIJJ","@AABDEGGIJLLNOPR59:;=>?@ABEIIJJK","?@@ABDDGGIJLMOPR59:<=>@ABEIJJKKL","???@ABDDEGIKLNPR49:<>?ABEIJKKLLM",">>???@ABDEGIKMOP4:;=>ABEIJKKLMMN","==>>???ABDEGJLNP3:;>@AEIKKLMMNNN","<<==>>??@ADGGJMP3:<?BEIKKMMNNNOO",";;<<<==>?@@DGGKN2:>AEJKLMNNNOOPP",";;;;;;<<==?@BGGM2:?EJLMNNOOPPPRR","::::;;;;;<<=>@GG1<EKMNOOPPRRRRRR","99999999::::;<=G1ELNOPRRRRRRSSSS","99776655443322110112233445566779","SSSSSSSSRRPONLE<1=<;::::99999999","SSSRRRPPOONMKE?:1M@>=<<<;;;;::::","RRPPPOOONMLJEA>:2NKB@?==<<<<<;;;","PPOOOONMLKJEB?<:2PMJD@@?>==<==<<","OOOONMMKKIEB@>;:3PNLJDA@@?>>====","OONMMLKKIEBA>=;:3POMKIDBA@@?>>==","NMMLKKJGEBA?><:94RPNMKIDBA@@@?>>","MLLKKJGEBB@>=<:94RPOMLJIDDBA@@@?","LLLKJGEBB@?>=;:95RRONMLJIDDBA@A@","LKJIGEDBA?>><;;95RRPNMMKJIGDBAAA","KJIGEDBA@?>=<;:96SRPONMLKJIGDDBA","JIGEDBB@??>=<;:96SRPONMMLJJIGDDB","IGEDBBA@?>=<;;:97SRRPONMLKJJIGED","GEDBBA@??>=<;;:97SRRPONNMLKJJIGE"];
const dims=[.25,.64,.91],back=[.91,.64,.25];const roll=rows.join('');
const gateEnvelope=[[83,0],[84,1.5],[150,4],[190,9],[214,18],[238,24],[262,33],[286,45],[310,51],[334,67],[355,76],[469,88],[494,79],[518,70],[552,50],[600,29],[624,17],[648,8],[672,6],[720,4],[744,1.5],[809,0]];
function travelWave(t){
 if(t<gateEnvelope[0][0])return 0;
 for(let j=1;j<gateEnvelope.length;j++){
  const [b,g]=gateEnvelope[j];if(t<=b){const [a,f]=gateEnvelope[j-1];return f+(g-f)*(t-a)/(b-a);}
 }
 return 0;
}
// FC Rev0A, direct movement/portal routine from initialized native room,
// unmodified wait loop. Values relative to SE $82, not button onset:
// destination first visible, BGM command, cue route, full black, routine end.
// A single smooth black fade replaces isolated one-frame raster flicker.
const localMap=Object.freeze({
 'local-152-160':[71,66,'r160',4,83],'local-160-152':[65,60,'r152',9,77],
 'local-146-147':[67,56,'r147',10,73],'local-147-146':[59,54,'r146',4,71],
 'local-6-97':[88,82,'r97',8,100],'local-97-6':[129,121,'r6',10,138],
 'local-10-113':[81,76,'r113',9,93],'local-113-10':[109,101,'r10',10,118]
});
const localRoute=(from,to)=>{const key='local-'+String(from).replace(/^r/,'')+'-'+String(to).replace(/^r/,'');return Object.hasOwn(localMap,key)?key:null;};
const mapCues=Object.freeze({...localMap,gaiaEruption:[1954,1,'silent'],'aliahan-in':[90,85,'town'],'aliahan-out':[77,72,'field'],'romaria-in':[96,91,'r1'],'romaria-out':[91,86,'field']});
const gaiaEnd=()=>g.DQ3GaiaEruption?.end??1954;
// Rev0A bank C $9590–$964D sets the destination clock and cycles
// the seven background palettes in 3-frame steps (41-X or 45-X).
// Palette 1 and 3 have their own native-color atlases.
const ranarutaPalettes=Object.freeze(['normal','ranaruta-morning','bright','ranaruta-evening','night','midnight','predawn']);
const ranarutaStart=clock=>Math.max(0,Math.min(6,Math.floor((Number(clock)||0)/30)));
const ranarutaFieldFrames=start=>3*((start<4?41:45)-start);
const ranarutaFieldPhase=(start,age)=>ranarutaPalettes[(start+Math.floor(Math.max(0,Math.min(ranarutaFieldFrames(start)-1,age-1))/3))%7];
// Town path ($965A–$9783): step through the original 3-frame palette
// progression, conceal the map reload, then gradually reveal the new map.
// The exact reload latency depends on the room; use a short black hold.

const arrival=(kind,reduced)=>kind==='raMirrorLight'?(reduced?4:40):kind==='samanaoMirror'?(reduced?1:68):kind==='ranarutaTown'?(reduced?5:90):kind==='ranarutaField'?123:kind==='shoalRise'?(reduced?5:32):kind==='orochiDawn'?(reduced?5:24):kind==='heartDoor'?(reduced?5:40):['atlantisRise','atlantisFall'].includes(kind)?(reduced?5:150):kind==='noanielsWake'?(reduced?5:24):kind==='gaiaEruption'?gaiaEnd():reduced?5:kind==='travelDoor'?386:kind==='all-fled'?62:kind==='defeat'?91:kind==='aliahan-castle'?104:kind==='najimi-fall'?116:mapCues[kind]?.[0]??(kind==='giagaDrop'?43:kind==='battle'?115:kind==='map-in'?93:76);
const frames=(kind,reduced)=>kind==='raMirrorLight'?(reduced?8:64):kind==='samanaoMirror'?(reduced?2:136):kind==='ranarutaTown'?(reduced?8:171):kind==='ranarutaField'?123:kind==='shoalRise'?(reduced?7:48):kind==='orochiDawn'?(reduced?8:45):kind==='heartDoor'?(reduced?7:82):['atlantisRise','atlantisFall'].includes(kind)?(reduced?7:152):localMap[kind]&&!reduced?localMap[kind][4]:kind==='noanielsWake'?(reduced?7:48):kind==='gaiaEruption'?gaiaEnd():kind==='travelDoor'&&!reduced?810:kind==='all-fled'&&!reduced?71:kind==='defeat'&&!reduced?107:kind==='najimi-fall'&&!reduced?130:kind==='aliahan-castle'&&!reduced?104:kind==='giagaDrop'&&!reduced?103:arrival(kind,reduced)+(reduced?1:9);
// Native bank C $A784: old sprite show four frames, hide 1..8;
// then new sprite hide four frames, show 1..8. Map never flashes.
function samanaoMirrorVisible(age,reduced=false){
 if(reduced||age>=136)return true;
 let t=Math.max(0,Math.floor(age)),reverse=t>=68;if(reverse)t-=68;
 for(let i=1;i<=8;i++){if(t<4)return !reverse;t-=4;if(t<i)return reverse;t-=i;}
 return true;
}
function plan(kind,t,reduced=false){
 const a=Math.max(0,Math.floor(t)),n=arrival(kind,reduced);
 // Noaniels: a single gentle palette wash on the powder reveal. The
 // measured FC item routine supplies the two messages and quest flag; this
 // short presentation is an authored transition, not a captured raster trace.
 // The ancient heart door does not use the long native ripple: a single
 // steady red wash gives way to darkness, then fades at the destination.
 if(kind==='raMirrorLight')return {scene:'new',dark:0,flash:reduced?0:.35*Math.max(0,1-Math.abs(a-40)/24),done:a>=frames(kind,reduced)};
 if(kind==='samanaoMirror')return {scene:'new',dark:0,done:a>=frames(kind,reduced)};
 if(kind==='ranarutaField')return {scene:'new',dark:0};
 if(kind==='ranarutaTown'){
  if(reduced)return {scene:a<n?'blank':'new',dark:a<n?1:0,done:a>=8};
  if(a<81)return {scene:'old',dark:Math.min(1,Math.floor(a/3)/26)};
  if(a<n)return {scene:'blank',dark:1};
  return {scene:'new',dark:Math.max(0,1-Math.floor((a-n)/3)/26),done:a>=171};
 }
 if(kind==='shoalRise')return {scene:'new',dark:0,done:a>=frames(kind,reduced)};
 if(kind==='heartDoor'){
  if(reduced)return {scene:a<n?'blank':'new',dark:a<n?1:0,done:a>=7};
  if(a<28)return {scene:'old',red:.52*Math.min(1,a/14),dark:a<18?0:(a-18)/10};
  if(a<40)return {scene:'blank',dark:1};
  return {scene:'new',red:.48*Math.max(0,(82-a)/42),dark:Math.max(0,(52-a)/12),done:a>=82};
 }
 if(kind==='orochiDawn'){
  if(reduced)return {scene:a<7?'blank':'new',dark:a<7?1:0,done:a>=8};
  if(a<12)return {scene:'old',dark:Math.min(.95,a/12)};
  if(a<32)return {scene:'blank',dark:1};
  return {scene:'new',dark:Math.max(0,(45-a)/13),done:a>=45};
 }
 if(kind==='noanielsWake'){
  if(reduced)return {scene:a<n?'old':'new',dark:0,done:a>=frames(kind,reduced)};
  const flash=Math.max(0,.42*(a<n?a/n:(48-a)/(48-n)));
  return {scene:a<n?'old':'new',dark:0,flash,done:a>=48};
 }
 if(localMap[kind]&&!reduced){
  const blackAt=localMap[kind][3],end=localMap[kind][4];
  if(a<blackAt)return {scene:'old',dark:Math.min(.95,a/blackAt)};
  if(a<n)return {scene:'blank',dark:1};
  return {scene:'new',dark:0,done:a>=end};
 }
 if(kind==='gaiaEruption')return {scene:'new',dark:0,done:a>=n};
 if(kind==='travelDoor'&&!reduced){
  // Rev0A contact-relative raster timings measured in the Romaria shrine.
  // The destination continues rippling after the palette has returned.
  const phase=(a-84)*(Math.PI*2/125);
  if(a<355){
   const wave=travelWave(a);
   return {scene:'old',dark:a<331?0:dims[Math.floor((a-331)/8)],wave,phase};
  }
  if(a<469)return {scene:'blank',dark:1};
  return {scene:'new',dark:back[Math.floor((a-469)/8)]??0,wave:travelWave(a),phase,done:a>=810};
 }
 if(kind==='all-fled'&&!reduced){
  if(a<11)return {scene:'old',dark:a<2?0:dims[Math.floor((a-2)/3)]};
  if(a<n)return {scene:'blank',dark:1};
  return {scene:'new',dark:back[Math.floor((a-n)/3)]??0,done:a>=71};
 }
 if(kind==='defeat'&&!reduced){
  // Native sampled f13193–13299: three 3f fade levels, black, reverse fade.
  if(a<10)return {scene:'old',dark:a===0?0:dims[Math.floor((a-1)/3)]};
  if(a<n)return {scene:'blank',dark:1};
  return {scene:'new',dark:back[Math.floor((a-n)/3)]??0,done:a>=107};
 }
 if(kind==='aliahan-castle'&&!reduced){
  if(a<21)return {scene:'old',dark:0};
  if(a<30)return {scene:'old',dark:dims[Math.floor((a-21)/3)]};
  if(a<104)return {scene:'blank',dark:1};
  return {scene:'new',dark:0,done:true};
 }
 if(kind==='najimi-fall'&&!reduced){
  if(a<41)return {scene:'new',dark:0};
  if(a<50)return {scene:'new',dark:dims[Math.floor((a-41)/3)]};
  if(a<121)return {scene:'blank',dark:1};
  return {scene:'new',dark:back[Math.floor((a-121)/3)]??0,done:a>=130};
 }
 if(kind==='giagaDrop'&&!reduced){
  if(a<35)return {scene:'old',dark:a<32?0:.5};
  if(a<94)return {scene:'blank',dark:1};
  return {scene:'new',dark:a<97?.98:a<100?.82:a<103?.35:0,done:a>=103};
 }
 if(a>=n)return {scene:'new',dark:reduced||a>=n+9?0:back[Math.floor((a-n)/3)],done:a>=frames(kind,reduced)};
 if(reduced)return {scene:'blank',dark:1};
 if(kind==='battle'&&a<72)return {scene:'old',dark:0,flash:a>=1&&a<=14?.28*(15-a)/14:0,wipe:a<36?null:a-36};
 if(kind!=='battle'&&a<9)return {scene:'old',dark:dims[Math.floor(a/3)]};
 return {scene:'blank',dark:1};
}
function paintOld(c,old,p){
 if(!p.wave){c.drawImage(old,0,0);return;}
 // Shift horizontal strips of the frozen source frame. No flashing or
 // screenshot recapture: the warp must not recursively distort itself.
 const offset=y=>Math.round(p.wave*Math.sin(y*Math.PI/32+p.phase));
 for(let y=0;y<240;){
  const shift=offset(y);
  let end=y+1;while(end<240&&offset(end)===shift)end++;
  const rows=end-y;
  c.drawImage(old,0,y,256,rows,shift,y,256,rows);
  if(shift>0)c.drawImage(old,256-shift,y,shift,rows,0,y,shift,rows);
  if(shift<0)c.drawImage(old,0,y,-shift,rows,256+shift,y,-shift,rows);
  y=end;
 }
}
function paint(c,p){
 if(p.red){c.save();c.globalAlpha=p.red;c.fillStyle='#b81810';c.fillRect(0,0,256,240);c.restore();}
 if(p.flash){
  c.save();
  c.globalCompositeOperation='saturation';c.globalAlpha=Math.min(.5,p.flash*3);
  c.fillStyle='#bcbcbc';c.fillRect(0,0,256,240);
  c.globalCompositeOperation='source-over';c.globalAlpha=p.flash;
  c.fillStyle='#f8f8f8';c.fillRect(0,0,256,240);
  c.restore();
 }
 if(p.dark){c.save();c.globalAlpha=p.dark;c.fillStyle='#000';c.fillRect(0,0,256,240);c.restore();}
 if(p.wipe==null)return;
 c.fillStyle='#000';
 for(let y=0;y<30;y++)for(let x=0;x<32;){
  if(roll.charCodeAt(y*32+x)-48>p.wipe){x++;continue;}
  let r=x+1;while(r<32&&roll.charCodeAt(y*32+r)-48<=p.wipe)r++;
  c.fillRect(x*8,y*8,(r-x)*8,8);x=r;
 }
}
const battleMusicAt=reduced=>reduced?1:36;
const travelDoorCueAt=reduced=>reduced?1:84;
const api=Object.freeze({plan,paintOld,paint,arrival,frames,rows,battleMusicAt,travelDoorCueAt,mapCues,localRoute,ranarutaPalettes,ranarutaStart,ranarutaFieldFrames,ranarutaFieldPhase,samanaoMirrorVisible});g.DQ3TransitionFX=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
