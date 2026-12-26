/* Rev0A roof planes. Resolve both draw and interaction against the same map plane. */
(()=>{'use strict';
 const cache=new WeakMap();
 // Native outside roof swatches plus inside black-surround probes.
 const verifiedShrineRoofs=new Set(['r97','r33','r36','r89','muRelayBasement','r116','r117','r148','r151']);
 const roofs=map=>!!map&&(map.outer===true||map.id==='town'||map.id==='castle');
 function eligible(map,room){
   return !!map&&(room==='town'||room==='castle'||verifiedShrineRoofs.has(room)||roofs(map));
 }
 function topology(map){
   let t=cache.get(map);if(t)return t;
   const w=map.w,h=Math.min(map.h,map.tileIDs?.length||0);
   const codes=new Uint8Array(w*h),zones=new Uint16Array(w*h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)codes[y*w+x]=parseInt(map.tileIDs[y].slice(x*2,x*2+2),16)||0;
   let id=0;
   for(let i=0;i<codes.length;i++){
     if(!(codes[i]&32)||zones[i])continue;
     zones[i]=++id;const queue=[i];
     for(let n=0;n<queue.length;n++){
       const at=queue[n],x=at%w,y=(at-x)/w;
       for(const j of [x>0?at-1:-1,x+1<w?at+1:-1,y>0?at-w:-1,y+1<h?at+w:-1]){
         if(j>=0&&!zones[j]&&(codes[j]&32)){zones[j]=id;queue.push(j);}
       }
     }
   }
   const zoneAt=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<w&&y>=0&&y<h?zones[y*w+x]:0;
   t=Object.freeze({zoneAt});cache.set(map,t);return t;
 }
 const view=(map,room,x,y)=>{
   if(room==='r122'&&map?.tileIDs?.length){
     // Assaram's theatre has two indoor display planes. Unmarked border
     // tiles to the east belong to the east room, not the west room.
     const zoneAt=(x,y)=>{
       if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=map.w||y>=map.h)return 0;
       const raw=parseInt(map.tileIDs[y].slice(x*2,x*2+2),16);
       return raw&32?1:2;
     };
     return {room,zone:zoneAt(x,y),zoneAt};
   }
   if(!eligible(map,room)||!map.tileIDs?.length)return null;
   const {zoneAt}=topology(map);
   return {room,zone:zoneAt(x,y),zoneAt};
 };
 // An indoor view keeps even its own covered wall cells. All cells outside
 // the active component are solid black, including unflagged doorway cells.
 function shouldDraw(v,x,y){
   return !v?.zone||v.zoneAt(x,y)===v.zone;
 }
 function tile(v,raw,x,y){
   if(raw==null||!shouldDraw(v,x,y))return null;
   return v&&!v.zone&&(raw&32)?32:raw&31;
 }
 function visible(v,actor){
   if(!v)return true;
   const x=actor.cellX??Math.round(actor.x),y=actor.cellY??Math.round(actor.y);
   return v.zoneAt(x,y)===v.zone;
 }
 const samePlane=(v,fromX,fromY,toX,toY)=>!v||v.zoneAt(fromX,fromY)===v.zoneAt(toX,toY);
 // For maps that currently use a precomposed PNG, supply their 16×528 atlas;
 // only the camera-sized region is drawn; the caller clears the canvas first.
 function paint(ctx,atlas,v,camx,camy,readTile){
   if(!atlas||!v?.zone)return false;
   const l=Math.floor(camx/16),t=Math.floor(camy/16);
   for(let y=t;y<t+16;y++)for(let x=l;x<l+17;x++){
     if(!shouldDraw(v,x,y))continue;
     const n=tile(v,readTile(x,y),x,y);if(n==null)continue;
     ctx.drawImage(atlas,0,n*16,16,16,x*16-camx,y*16-camy,16,16);
   }
   return true;
 }
 const api=Object.freeze({view,shouldDraw,tile,visible,samePlane,paint});
 globalThis.DQ3Interiors=api;
 if(typeof module==='object'&&module.exports)module.exports=api;
})();
