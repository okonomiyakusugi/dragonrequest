/* Explicit, evidence-tagged transition data; keep independent of scene engine. */
(() => {
 'use strict';
 const surface=globalThis.DQ3World?.surface;
 if(!surface)return;
 const surfaceMap={w:surface.w,h:surface.h,pad:0,image:'./assets/surface-atlas.png'};
 // These map transitions are from Rev0A town/field replay, not guide coordinates.
 const townExit=[172,218];
 const go=(loc,x,y,dir)=>({loc,pos:[x,y],dir});
 function transition(s) {
   const {room,x,y,dir,complete}=s;
   if(room==='town'&&complete&&((y===44&&(x===24||x===25)&&dir==='down')||(x===-1&&(y===29||y===30)&&dir==='left')))return go('surface',...townExit,'down');
   if(room==='surface'&&y===218&&((x===172&&dir!=='left')||(x===173&&dir!=='right')))return go('town',0,30,'right');
   return null;
 }
 // Ground classes only. Whole game transportation, animated terrain,
 // encounters and location progression are intentionally outside this layer.
 const ground=new Set([1,2,3,4,5,7,8,9,10,11,12,13,14,15,17,18,19,21,27]);
 const canEnter=(x,y,raw=surface.get(x,y))=>ground.has(raw);
 globalThis.DQ3Extension={surface,surfaceMap,transition,canEnter,townExit};
})();
