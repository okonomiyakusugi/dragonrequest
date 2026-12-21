/* New Pachisi venues, laid out by hand with existing FC atlases.
 * SFC layout reference: https://dq3.pidlio.com/dq3sfc/map/sg01.html (sg02–sg05).
 * Board routes live in DQ3Pachisi, not on these walkable approach maps. */
((g)=>{'use strict';
 const id='roadShrine',at=Object.freeze([56,54]),fieldExit=Object.freeze([56,55]);
 // Existing FC overworld and town maps have no Pachisi entrances. These
 // placements preserve their existing roads, story warps, and buildings.
 const fieldEntries=[
  {target:id,x:at[0],y:at[1],returnPos:fieldExit,returnDir:'down'},
  {target:'pachisi2',x:74,y:118,returnPos:[74,119],returnDir:'down'},
  {target:'pachisiCave',x:76,y:58,returnPos:[76,59],returnDir:'down',tile:15}
 ];
 const wellEntries=[
  {origin:'r26',target:'pachisiMayraWell',x:19,y:16,returnPos:[19,17],returnDir:'down'},
  {origin:'r23',target:'pachisiJipangWell',x:20,y:52,returnPos:[20,53],returnDir:'down',requires:'pachisi5Unlocked'}
 ];
 const rooms={},venues={},layouts={};
 function add(key,name,lines,spawn,exit,{course,clerk,cave=false,link=null}={}){
  const w=lines[0].length,h=lines.length;
  if(lines.some(row=>row.length!==w))throw new Error('Pachisi layout width: '+key+' '+lines.map((r,i)=>r.length!==w?i+':'+r.length:'').filter(Boolean).join(','));
  const pachisi=clerk?Object.freeze({id:'pachisi-attendant'+(course===1?'':course),sprite:'r113actor4',x:clerk[0],y:clerk[1],dir:'down'}):null;
  const npcs=pachisi?[pachisi]:[];
  rooms[key]=Object.freeze({npcs,name,w,h,pad:0,spawn,image:'./assets/'+(cave==='rock'?'r47':cave?'r29':'r42')+'-atlas.png'});
  layouts[key]={lines,spawn,exit,link,cave};
  if(course)venues[key]=Object.freeze({course,pachisi});
 }
 // Course 1: long carpeted hall, attendant at the north end, side stations.
 add(id,'かいどうのほこら',[
 '               ',
 '  ############ ',
 '  #bbO.#O.P#   ',
 '  #....#...#   ',
 '  #....CC..#   ',
 '  #....+...#   ',
 '  #....+...#   ',
 '  #....+...#   ',
 '  #....+...#   ',
 '  #....+...#   ',
 '  #....+...#   ',
 '  #....+...#   ',
 '  #....+...#   ',
 '      #+#      ',
 '      #+#      ',
 '               '
 ],[7,11],[7,14],{course:1,clerk:[7,5]});
 // Course 2: broad, symmetric reception with central runner and pillars.
 add('pachisi2','だい２すごろくば',[
 '                 ',
 '  #############  ',
 '  #P.........P#  ',
 '  #....CCC....#  ',
 '  #.....+.....#  ',
 '  #.I..+++..I.#  ',
 '  #....+++....#  ',
 '  #....+++....#  ',
 '  #....+++....#  ',
 '  #.I..+++..I.#  ',
 '  #.....+.....#  ',
 '  #####+++#####  ',
 '      #.+.#      ',
 '      ##+##      ',
 '        +        ',
 '                 '
 ],[8,12],[8,14],{course:2,clerk:[8,4]});
 // Course 3: short cave approach with two pools and a connecting corridor.
 add('pachisiCave','すごろくばのどうくつ',[
 '                 ',
 '  #############  ',
 '  #....#......#  ',
 ' ##~~~.#..U...#  ',
 ' #.~~~........#  ',
 ' #.~~~.#####..## ',
 ' #.....#...#...# ',
 ' ##.#.....~~~..# ',
 '  #.#.....~~~..# ',
 '  #.......~~~..# ',
 '  ##...........# ',
 '   ####...###### ',
 '      #...#      ',
 '      ##.##      ',
 '        .        ',
 '                 '
 ],[8,13],[8,14],{cave:true,link:{cell:[10,3],target:'pachisi3',returnPos:[10,4],stair:true}});
 add('pachisi3','だい３すごろくば',[
 '               ',
 '  ###########  ',
 '  #I..O...I.#  ',
 '  #...CC....#  ',
 '  #...++....#  ',
 '  #...++....#  ',
 '  #...++....#  ',
 '  #.I.++..I.#  ',
 '  #...++....#  ',
 '  ####++#####  ',
 '     #+.#      ',
 '     #U##      ',
 '               ',
 '               '
 ],[6,10],[6,11],{course:3,clerk:[6,4],cave:'rock'});
 // Course 4: well shaft, pool, then cave reception leading to the board.
 add('pachisiMayraWell','マイラのいど',[
 '               ',
 '      ###      ',
 '      #U#      ',
 '      #.#      ',
 '      #.#      ',
 '   ####.####   ',
 '   #.......#   ',
 '  ##.~~~...##  ',
 '  #..~~~....#  ',
 '  #..~~~.U..#  ',
 '  #.........#  ',
 '  ###########  ',
 '               ',
 '               '
 ],[7,3],[7,2],{cave:true,link:{cell:[9,9],target:'pachisi4',returnPos:[9,8],stair:true}});
 add('pachisi4','だい４すごろくば',[
 '                 ',
 '   ###########   ',
 '   #P.......P#   ',
 '  ##...CCC...##  ',
 '  #.....+.....#  ',
 '  #..I.+++..I.#  ',
 '  #....+++....#  ',
 '  #....+++....#  ',
 '  #..I.+++..I.#  ',
 '  ##....+....##  ',
 '   #####.#####   ',
 '       #.#       ',
 '       #U#       ',
 '                 '
 ],[8,11],[8,12],{course:4,clerk:[8,4]});
 // Course 5: access replaces no normal Jipang route; only available after
 // the separate post-game wish flag has been set.
 add('pachisiJipangWell','ジパングのいど',[
 '               ',
 '      ###      ',
 '      #U#      ',
 '      #.#      ',
 '      #.#      ',
 '      #.#      ',
 '   ####.####   ',
 '   #.......#   ',
 '  ##.~~~...##  ',
 '  #..~~~....#  ',
 '  #..~~~U...#  ',
 '  #.........#  ',
 '  ###########  ',
 '               '
 ],[7,3],[7,2],{cave:true,link:{cell:[8,10],target:'pachisi5',returnPos:[8,9],stair:true}});
 add('pachisi5','だい５すごろくば',[
 '                 ',
 '     #######     ',
 '     #P...P#     ',
 '   ###.CCC.###   ',
 '   #....+....#   ',
 '  ##.I.+++.I.##  ',
 '  #....+++....#  ',
 '  #..I.+++..I.#  ',
 '  #....+++....#  ',
 '  #..I.+++..I.#  ',
 '  ##....+....##  ',
 '   #####.#####   ',
 '      #...#      ',
 '      ##U##      ',
 '                 ',
 '                 '
 ],[8,12],[8,13],{course:5,clerk:[8,4]});
 const tile=(room,x,y)=>layouts[room]?.lines[y]?.[x]||' ';
 const passable=(x,y,room=id)=>{const clerk=venues[room]?.pachisi;return !(clerk?.x===x&&clerk.y===y)&&'.+U'.includes(tile(room,x,y));};
 const matches=(x,y,pos)=>x===pos[0]&&y===pos[1];
 const entranceAt=s=>wellEntries.find(v=>s.room===v.origin&&s.x===v.x&&s.y===v.y&&(!v.requires||s.quest?.[v.requires]===true));
 const fieldTile=(x,y,raw,world='surface')=>{const f=world==='surface'?fieldEntries.find(v=>x===v.x&&y===v.y):null;return f?(f.tile??21):raw;};
 const arrive=(room,dir,stair=false)=>({room,pos:layouts[room].spawn,dir,...(stair?{stair:true}:{mapEntry:true})});
 function transition(s){
  const {room,x,y}=s;
  if(room==='surface'&&s.complete&&!s.aboard&&!s.airborne&&!s.quest?.ramia?.aboard){
   const p=fieldEntries.find(v=>x===v.x&&y===v.y);if(p)return arrive(p.target,'up');
  }
  const w=entranceAt(s);if(w)return arrive(w.target,'down',true);
  const z=layouts[room];if(!z)return null;
  if(z.link&&matches(x,y,z.link.cell))return arrive(z.link.target,'up',z.link.stair);
  if(!matches(x,y,z.exit))return null;
  const f=fieldEntries.find(v=>v.target===room);
  if(f)return {room:'surface',pos:f.returnPos,dir:f.returnDir,mapEntry:true};
  const parent=Object.keys(layouts).find(k=>layouts[k].link?.target===room);
  if(parent)return {room:parent,pos:layouts[parent].link.returnPos,dir:'down',stair:true};
  const fromWell=wellEntries.find(v=>v.target===room);
  return fromWell?{room:fromWell.origin,pos:fromWell.returnPos,dir:fromWell.returnDir,stair:true}:null;
 }
 const normal={'#':0x1b,'.':0x00,'+':0x08,C:0x0e,P:0x06,I:0x15,O:0x05,b:0x02,U:0x09};
 const cavern={...normal,'.':0x1a,'~':0x1c,'#':0x1b};
 const rock={'#':0x00,'.':0x04,'+':0x12,C:0x0c,P:0x0a,I:0x16,O:0x0c,U:0x0e};
 function draw(ctx,atlas,camx,camy,room=id){
  const z=layouts[room];if(!z)return;
  const indices=z.cave==='rock'?rock:z.cave?cavern:normal,left=Math.floor(camx/16),top=Math.floor(camy/16);
  ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);
  for(let y=top;y<=top+15;y++)for(let x=left;x<=left+16;x++){
   const i=indices[tile(room,x,y)];if(i===undefined)continue;
   ctx.drawImage(atlas,0,i*16,16,16,x*16-camx,y*16-camy,16,16);
  }
 }
 function drawEntrance(ctx,camx,camy,s){
  const v=wellEntries.find(e=>s.room===e.origin&&(!e.requires||s.quest?.[e.requires]===true));if(!v)return;
  const x=v.x*16-camx,y=v.y*16-camy;
  // An FC-palette 16-pixel well icon; no SFC sprite is embedded.
  for(const [color,rects] of [
   ['#000',[[2,3,12,10],[4,2,8,12]]],
   ['#e4d4b4',[[4,3,8,1],[3,4,10,3],[3,8,10,2],[4,11,8,2]]],
   ['#585858',[[3,7,10,1],[3,10,10,1],[6,11,1,2],[10,8,1,2]]],
   ['#001878',[[5,5,6,2]]],
   ['#6098fc',[[7,5,4,1]]]
  ]){
   ctx.fillStyle=color;for(const [a,b,w,h] of rects)ctx.fillRect(x+a,y+b,w,h);
  }
 }
 g.DQ3RoadShrine=Object.freeze({id,at,fieldExit,pachisi:venues[id].pachisi,
  rooms:Object.freeze(rooms),venues:Object.freeze(venues),fieldTile,entranceAt,transition,passable,draw,drawEntrance});
})(globalThis);
