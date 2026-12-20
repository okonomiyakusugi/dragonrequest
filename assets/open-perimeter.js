// Four-way town/castle exits. Where the native boundary is sealed,
// these explicit gates reuse a neighboring visible floor tile. Interior
// floors, roofs and ship-only docks are not automatic world exits.
(function(g){'use strict';
const sites=Object.freeze({
 town:["surface",172,218,"down",[[16,6,16,6,29],[32,22,31,22,29],[24,44],[-1,29]]],
 castle:["town",15,9,"left",[[14,-1],[30,18,29,18,8],[14,30],[-1,18,0,18,8]]],
 r1:["surface",52,88,"down",[[15,8,15,8,8],[34,31,33,31,26],[16,48],[-1,31,0,31,26]]],
 r2:["surface",18,43,"down",[[3,32,3,32,29],[16,42,16,42,8],[15,43],[-1,28,0,28,29]]],
 r3:["surface",51,171,"down",[[37,-1,37,0,29,37,1,29,37,2,29],[42,29,41,29,26],[14,60],[-1,33,0,33,29]]],
 r6:["surface",215,154,"down",[[16,-1,16,0,29],[34,19,33,19,29],[16,40,16,39,26],[-1,13]]],
 r7:["lower",62,52,"down",[[32,-1],[50,14],[35,30],[-1,14]]],
 r8:["lower",67,58,"down",[[25,-1],[50,24],[25,48],[-1,24]]],
 r9:["surface",159,192,"down",[[8,-1],[26,13],[12,26],[-1,12]]],
 r10:["surface",25,97,"down",[[20,-1],[41,17],[0,28,0,28,26],[-1,19]]],
 r11:["surface",56,20,"down",[[18,-1],[30,14],[14,30],[-1,14]]],
 r12:["surface",86,110,"down",[[5,-1],[28,19],[16,32],[-1,19]]],
 r14:["surface",113,153,"down",[[14,-1],[30,16],[15,30,15,30,8],[-1,17]]],
 r15:["surface",108,214,"down",[[21,19,21,19,26],[29,25],[16,52],[-1,24]]],
 r16:["lower",92,111,"down",[[16,-1],[34,16,33,16,24],[11,34,11,33,24],[-1,16,0,16,24]]],
 r17:["lower",121,81,"down",[[23,-1],[47,16],[23,34],[-1,16]]],
 r18:["lower",44,98,"down",[[16,-1],[32,19],[15,39],[-1,23]]],
 r19:["surface",209,243,"down",[[19,8,19,8,22],[41,23,41,23,26],[15,40],[8,20,8,20,29]]],
 r20:["surface",65,38,"down",[[19,-1],[30,14],[14,30],[-1,14]]],
 r21:["surface",42,189,"down",[[16,-1],[33,19],[16,40],[-1,20]]],
 r22:["surface",158,99,"down",[[17,-1],[36,5],[18,36],[-1,17]]],
 r23:["surface",157,147,"down",[[19,-1],[39,31],[19,63],[-1,31]]],
 r24:["surface",223,203,"down",[[16,-1],[33,20],[16,42],[-1,20]]],
 r25:["surface",214,76,"down",[[11,-1,11,0,29],[30,14,29,14,29],[14,30],[-1,14,0,14,29]]],
 r26:["lower",123,19,"down",[[14,-1],[29,15],[14,32],[-1,15]]],
 r35:["surface",103,49,"down",[[14,-1,14,0,8],[29,21,28,21,8],[14,43],[-1,21,0,21,8]]],
 r51:["surface",122,129,"down",[[16,-1],[34,19],[16,40],[-1,19]]],
 r74:["r1",16,9,"down",[[15,-1,15,0,7],[21,13,21,13,7],[15,16,15,16,7],[10,13,10,13,7]]],
 r80:["r150",7,9,"left",[[9,-1,9,0,29],[35,22,34,22,29],[17,45,17,44,30],[-1,36]]],
 r85:["r80",15,20,"left",[[17,8,17,8,72],[36,29,35,29,30],[17,55],[-1,27]]],
 r97:["r6",5,31,"down",[[14,-1],[29,15],[14,31],[-1,15]]],
 r105:["r7",46,5,"left",[[13,-1],[21,5,21,5,8],[13,30],[-1,28]]],
 r113:["r10",3,6,"left",[[13,3,13,3,8],[23,15,23,15,8],[14,30],[4,14,4,14,8]]],
 r114:["surface",237,75,"down",[[9,-1],[19,8],[9,18],[-1,8]]],
 r115:["surface",237,75,"down",[[7,-1],[21,10],[10,21],[-1,10]]],
 r116:["surface",237,75,"down",[[15,-1],[32,12],[15,26],[-1,13]]],
 r117:["surface",237,75,"down",[[21,-1],[43,14],[21,30],[-1,14]]],
 r132:["surface",30,24,"down",[[14,-1],[30,16],[14,30],[-1,14]]],
 r150:["surface",36,138,"down",[[0,7,0,7,30],[11,14,11,14,30],[9,15],[-1,8]]],
});
const directions=['up','right','down','left'];
const changes=Object.fromEntries(Object.entries(sites).map(([room,site])=>{
 const cells=new Map();
 for(const plan of site[4])for(let i=2;i<plan.length;i+=3)cells.set(plan[i]+','+plan[i+1],plan[i+2]);
 return [room,cells];
}));
const claimed=(room,x,y)=>changes[room]?.get(x+','+y);
const edits=room=>Array.from(changes[room]??[],([xy,n])=>[...xy.split(',').map(Number),n]);
function edge(room,x,y,dir,q,lookup){
 const data=g.DQ3_CHAPTER_DATA,legacy=data?.legacy?.[room],map=data?.rooms?.[room]||legacy;
 const site=sites[room];if(!map||!site||!Number.isInteger(x)||!Number.isInteger(y))return null;
 if(room==='r1'&&q?.crownKing||room==='r8'&&(q?.f60c5&128))return null;
 const {w,h}=map;
 const side=x===-1&&y>=0&&y<h?'left':x===w&&y>=0&&y<h?'right':
   y===-1&&x>=0&&x<w?'up':y===h&&x>=0&&x<w?'down':null;
 const exit=()=>({room:site[0],pos:[site[1],site[2]],dir:site[3],perimeter:true});
 const gate=site[4][directions.indexOf(dir)];
 if(gate&&x===gate[0]&&y===gate[1])return exit();
 // Keep the observed stair-edge departures from the previous map rules.
 if(room==='r20'&&x===28&&y===-1&&dir==='up'||
    room==='r105'&&(x===27&&y===30&&dir==='down'||x===28&&y===29&&dir==='right'))return exit();
 if(!side||dir&&dir!==side)return null;
 const cx=Math.max(0,Math.min(x,w-1)),cy=Math.max(0,Math.min(y,h-1));
 const rows=legacy?g.DQ3_MAPS?.[room]?.tileIDs:map.tileIDs;
 const raw=claimed(room,cx,cy)??lookup?.(room,cx,cy,q)??parseInt(rows?.[cy]?.slice(cx*2,cx*2+2),16);
 const attr=map.properties?.[raw&31];
 if(!Number.isInteger(raw)||!Number.isInteger(attr)||(raw&32)||(raw&31)===31||attr!==0)return null;
 return exit();
}
function transition(s,lookup){return s?.complete!==false&&!s?.aboard&&!s?.airborne&&!s?.quest?.ramia?.aboard?edge(s?.room,s?.x,s?.y,s?.dir,s?.quest,lookup):null;}
const exits=room=>sites[room]?.[4]?.map(([x,y],i)=>({x,y,dir:directions[i]}))??[];
const api=Object.freeze({edge,transition,claimed,edits,exits,rooms:Object.freeze(Object.keys(sites))});g.DQ3OpenPerimeter=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
