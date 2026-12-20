// Rev0A settlements with verified exits. Each side allowance was observed in
// original movement; named doors/portals/ship routes still take priority.
(function(g){'use strict';
const sites=Object.freeze({
 castle:['town',15,9,'udr','left'],
 r10:['surface',25,97,'ulr','down'],
 r14:['surface',113,153,'udlr','down'],
 r2:['surface',18,43,'udlr','down'],
 r20:['surface',65,38,'udlr','down'],
 r21:['surface',42,189,'udlr','down'],
 r24:['surface',223,203,'udlr','down'],
 r35:['surface',103,49,'ud','down'],
 r150:['surface',36,138,'udlr','down'],
 r7:['lower',62,52,'udlr','down'],
 r16:['lower',92,111,'u','down'],
 r17:['lower',121,81,'udlr','down'],
 r18:['lower',44,98,'udlr','down'],
 r26:['lower',123,19,'ud','down'],
 r105:['r7',46,5,'udlr','left']
});
function edge(room,x,y,dir,q,lookup){
 const data=g.DQ3_CHAPTER_DATA,legacy=data?.legacy?.[room],map=data?.rooms?.[room]||legacy;
 const site=sites[room];if(!map||!site||!Number.isInteger(x)||!Number.isInteger(y))return null;
 const {w,h}=map;
 const side=x===-1&&y>=0&&y<h?'left':x===w&&y>=0&&y<h?'right':
   y===-1&&x>=0&&x<w?'up':y===h&&x>=0&&x<w?'down':null;
 if(!side||dir&&dir!==side||!site[3].includes(side[0]))return null;
 const cx=Math.max(0,Math.min(x,w-1)),cy=Math.max(0,Math.min(y,h-1));
 const rows=legacy?g.DQ3_MAPS?.[room]?.tileIDs:map.tileIDs;
 const raw=lookup?.(room,cx,cy,q)??parseInt(rows?.[cy]?.slice(cx*2,cx*2+2),16);
 const attr=map.properties?.[raw&31];if(!Number.isInteger(raw)||!Number.isInteger(attr)||(raw&32)||(attr&128))return null;
 return {room:site[0],pos:[site[1],site[2]],dir:site[4],perimeter:true};
}
function transition(s,lookup){return !s?.aboard&&!s?.airborne?edge(s?.room,s?.x,s?.y,s?.dir,s?.quest,lookup):null;}
const api=Object.freeze({edge,transition,rooms:Object.freeze(Object.keys(sites))});g.DQ3OpenPerimeter=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
