// Native first-battle tile wipe and map cadence. Suggest the original
// bright grayscale flash once, without the six rapid full-area flashes.
(function(g){'use strict';
const rows=["EGGIIJKLLMNOOPRS999:;<==>?@AABDE","DEGGIIJKLLNOPPRS799:;<==?@AABDEG","DDEGGIIJLLMNOPRS799:<=>>?@ABDEII","BDDEGGIJKLLNOPPS699;<=>?@AADEIIJ","ABDDEGGIJKLMNPPR69:;<>>?AADEIIJJ","@AABDEGGIJLLNOPR59:;=>?@ABEIIJJK","?@@ABDDGGIJLMOPR59:<=>@ABEIJJKKL","???@ABDDEGIKLNPR49:<>?ABEIJKKLLM",">>???@ABDEGIKMOP4:;=>ABEIJKKLMMN","==>>???ABDEGJLNP3:;>@AEIKKLMMNNN","<<==>>??@ADGGJMP3:<?BEIKKMMNNNOO",";;<<<==>?@@DGGKN2:>AEJKLMNNNOOPP",";;;;;;<<==?@BGGM2:?EJLMNNOOPPPRR","::::;;;;;<<=>@GG1<EKMNOOPPRRRRRR","99999999::::;<=G1ELNOPRRRRRRSSSS","99776655443322110112233445566779","SSSSSSSSRRPONLE<1=<;::::99999999","SSSRRRPPOONMKE?:1M@>=<<<;;;;::::","RRPPPOOONMLJEA>:2NKB@?==<<<<<;;;","PPOOOONMLKJEB?<:2PMJD@@?>==<==<<","OOOONMMKKIEB@>;:3PNLJDA@@?>>====","OONMMLKKIEBA>=;:3POMKIDBA@@?>>==","NMMLKKJGEBA?><:94RPNMKIDBA@@@?>>","MLLKKJGEBB@>=<:94RPOMLJIDDBA@@@?","LLLKJGEBB@?>=;:95RRONMLJIDDBA@A@","LKJIGEDBA?>><;;95RRPNMMKJIGDBAAA","KJIGEDBA@?>=<;:96SRPONMLKJIGDDBA","JIGEDBB@??>=<;:96SRPONMMLJJIGDDB","IGEDBBA@?>=<;;:97SRRPONMLKJJIGED","GEDBBA@??>=<;;:97SRRPONNMLKJJIGE"];
const dims=[.25,.64,.91],back=[.91,.64,.25];const roll=rows.join('');
const mapCues=Object.freeze({'aliahan-in':[90,85,'town'],'aliahan-out':[77,72,'field'],'romaria-in':[96,91,'r1'],'romaria-out':[91,86,'field']});
const arrival=(kind,reduced)=>reduced?5:kind==='all-fled'?62:kind==='defeat'?91:kind==='aliahan-castle'?104:kind==='najimi-fall'?116:mapCues[kind]?.[0]??(kind==='giagaDrop'?43:kind==='battle'?115:kind==='map-in'?93:76);
const frames=(kind,reduced)=>kind==='all-fled'&&!reduced?71:kind==='defeat'&&!reduced?107:kind==='najimi-fall'&&!reduced?130:kind==='aliahan-castle'&&!reduced?104:kind==='giagaDrop'&&!reduced?103:arrival(kind,reduced)+(reduced?1:9);
function plan(kind,t,reduced=false){
 const a=Math.max(0,Math.floor(t)),n=arrival(kind,reduced);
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
function paint(c,p){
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
const api=Object.freeze({plan,paint,arrival,frames,rows,battleMusicAt,mapCues});g.DQ3TransitionFX=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
