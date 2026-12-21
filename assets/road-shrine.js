/* Optional new shrine, not part of the FC campaign map or progression. */
((g)=>{'use strict';
 const id='roadShrine',at=Object.freeze([56,54]),fieldExit=Object.freeze([56,55]);
 const tiles=[
  'ttttttttttttttt',
  'ttttttttttttttt',
  'tttgggggggggttt',
  'ttgggggggggggtt',
  'ttgg#######ggtt',
  'ttgg#.....#ggtt',
  'ttgg#.....#ggtt',
  'ttgg#.....#ggtt',
  'ttgg#.....#ggtt',
  'ttgg###.###ggtt',
  'ttggggg.gggggtt',
  'ttggggg.gggggtt',
  'ttttggg.gggtttt',
  'ttttttt.ttttttt'
 ];
 const atlasIndices={t:0x19,g:0x1d,'#':0x1b,'.':0x08};
 const pachisi=Object.freeze({id:'pachisi-attendant',sprite:'r113actor4',x:7,y:5,dir:'down'});
 const room=Object.freeze({npcs:[pachisi],name:'かいどうのほこら',w:tiles[0].length,h:tiles.length,pad:0,image:'./assets/r42-atlas.png'});
 const rooms=Object.freeze({[id]:room});
 const tile=(x,y)=>tiles[y]?.[x]||'t';
 const passable=(x,y)=>['g','.'].includes(tile(x,y));
 const fieldTile=(x,y,raw)=>x===at[0]&&y===at[1]?21:raw;
 function transition(s){
  if(s.room==='surface'&&s.complete&&!s.aboard&&!s.airborne&&!s.quest?.ramia?.aboard&&s.x===at[0]&&s.y===at[1])
   return {room:id,pos:[7,11],dir:'up'};
  if(s.room===id&&s.x===7&&s.y===13)
   return {room:'surface',pos:fieldExit,dir:'down'};
  return null;
 }
 function draw(ctx,atlas,camx,camy){
  const left=Math.floor(camx/16),top=Math.floor(camy/16);
  for(let y=top;y<=top+15;y++)for(let x=left;x<=left+16;x++){
   ctx.drawImage(atlas,0,atlasIndices[tile(x,y)]*16,16,16,x*16-camx,y*16-camy,16,16);
  }
 }
 g.DQ3RoadShrine=Object.freeze({id,at,fieldExit,pachisi,rooms,fieldTile,transition,passable,draw});
})(globalThis);
