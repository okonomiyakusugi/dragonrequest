// Exit only across a real, unobstructed map boundary. Never patch the
// map art or turn an interior wall, cliff or coastline into a doorway.
(function(g){'use strict';
const sites=Object.freeze({
 town:["surface",172,218,"down"],
 castle:["town",15,9,"left"],
 r1:["surface",52,88,"down"],
 r2:["surface",18,43,"down"],
 r3:["surface",51,171,"down"],
 r6:["surface",215,154,"down"],
 r7:["lower",62,52,"down"],
 r8:["lower",67,58,"down"],
 r9:["surface",159,192,"down"],
 r10:["surface",25,97,"down"],
 r11:["surface",56,20,"down"],
 r12:["surface",86,110,"down"],
 r14:["surface",113,153,"down"],
 r15:["surface",110,214,"right"],
 r16:["lower",92,111,"down"],
 r17:["lower",121,81,"down"],
 r18:["lower",44,98,"down"],
 r19:["surface",209,243,"down"],
 r20:["surface",65,38,"down"],
 r21:["surface",42,189,"down"],
 r22:["surface",158,99,"down"],
 r23:["surface",157,147,"down"],
 r24:["surface",223,203,"down"],
 r25:["surface",214,76,"down"],
 r26:["lower",123,19,"down"],
 r35:["surface",103,49,"down"],
 r51:["surface",122,129,"down"],
 r80:["r150",7,9,"left"],
 r85:["r80",15,20,"left"],
 r97:["r6",5,31,"down"],
 r105:["r7",46,5,"left"],
 r113:["r10",3,6,"left"],
 r114:["surface",237,75,"down"],
 r115:["surface",237,75,"down"],
 r116:["surface",237,75,"down"],
 r117:["surface",237,75,"down"],
 r132:["surface",30,24,"down"],
 r141:["surface",194,25,"down"],
 r150:["surface",36,138,"down"],
});
function edge(room,x,y,dir,q,lookup){
 const data=g.DQ3_CHAPTER_DATA,legacy=data?.legacy?.[room],map=data?.rooms?.[room]||legacy;
 const site=sites[room];if(!map||!site||!Number.isInteger(x)||!Number.isInteger(y))return null;
 if((room==='r1'&&q?.crownKing)||(room==='r8'&&(q?.f60c5&128)))return null;
 const {w,h}=map;
 const side=x===-1&&y>=0&&y<h?'left':x===w&&y>=0&&y<h?'right':
   y===-1&&x>=0&&x<w?'up':y===h&&x>=0&&x<w?'down':null;
 if(!side||dir&&dir!==side)return null;
 const cx=Math.max(0,Math.min(x,w-1)),cy=Math.max(0,Math.min(y,h-1));
 const rows=legacy?g.DQ3_MAPS?.[room]?.tileIDs:map.tileIDs;
 const raw=lookup?.(room,cx,cy,q)??parseInt(rows?.[cy]?.slice(cx*2,cx*2+2),16);
 const attr=map.properties?.[raw&31];
 if(!Number.isInteger(raw)||!Number.isInteger(attr)||(raw&32)||(raw&31)===31||(attr&128))return null;
 // These three unblocked stair edges were observed in the original.
 const stairEdge=(room==='r20'&&x===28&&y===-1)||
    (room==='r105'&&(x===27&&y===30||x===28&&y===29));
 if(attr!==0&&!stairEdge)return null;
 return {room:site[0],pos:[site[1],site[2]],dir:site[3],perimeter:true};
}
function transition(s,lookup){return s?.complete!==false&&!s?.aboard&&!s?.airborne&&!s?.quest?.ramia?.aboard?edge(s?.room,s?.x,s?.y,s?.dir,s?.quest,lookup):null;}
const api=Object.freeze({edge,transition,rooms:Object.freeze(Object.keys(sites))});g.DQ3OpenPerimeter=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
