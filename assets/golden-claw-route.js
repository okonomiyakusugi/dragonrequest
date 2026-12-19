/* FC Rev0A Pyramid basement stair; treasure and encounter rules are separate. */
(() => {
 'use strict';
 const HIDDEN='r208',COFFIN='r207',GROUND='r59';
 const sealed=(room,x,y)=>room===HIDDEN&&x===16&&y===27;
 const restore=q=>({goldenClawStair:q?.goldenClawStair===true});
 const edits=(room,q)=>room===HIDDEN&&q?.goldenClawStair?[[16,27,14]]:[];
 const stair=(room,x,y,dir,flags)=>({room,pos:[x,y],dir,stair:true,...(flags?{flags}:null)});
 function transition(s){
   const {room,x,y,quest}=s;
   if(room===GROUND&&x===1&&y===46)return stair(HIDDEN,5,42,'left',{goldenClawStair:false});
   if(room===HIDDEN&&x===5&&y===42)return stair(GROUND,1,46,'right',{goldenClawStair:false});
   if(sealed(room,x,y))return quest?.goldenClawStair?stair(COFFIN,8,18,'left'):null;
   if(room===COFFIN&&x===8&&y===18)return stair(HIDDEN,16,27,'right',{goldenClawStair:true});
   return null;
 }
 function action(q,e){
   if(!sealed(e.room,e.x,e.y)||q?.goldenClawStair)return null;
   const items=[...(e.items||[])];
   if(e.kind==='search')return {flags:{...q},items,message:[327,271],after:'revealGoldenClawStair'};
   if(e.kind==='revealGoldenClawStair')return {flags:{...q,goldenClawStair:true},items,open:true};
   return null;
 }
 const api=Object.freeze({sealed,restore,edits,transition,action});
 globalThis.DQ3GoldenClawRoute=api;
 if(typeof module!=='undefined')module.exports=api;
})();
