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
 const rewards=Object.freeze({pachisi4Dress:{x:7,y:4,item:'ひかりのドレス',id:'4:prize0'},pachisi4North:{x:4,y:6,item:'いのちのゆびわ',id:'4:key0'},pachisi4Lower:{x:8,y:13,item:'グリンガムのむち',id:'4:key1'}});
 const prizeSpots={goal:{target:'pachisi4Dress',x:4,y:7},key:{target:'pachisi4North',x:12,y:7}};
 const unlocked=(claims,kind)=>Array.isArray(claims)&&(kind==='goal'?claims.includes('4:cleared'):['4:key-room','4:key0','4:key1'].some(v=>claims.includes(v)));
 function add(key,name,lines,spawn,exit,{course,clerk,cave=false,link=null}={}){
  const w=lines[0].length,h=lines.length;
  if(lines.some(row=>row.length!==w))throw new Error('Pachisi layout width: '+key+' '+lines.map((r,i)=>r.length!==w?i+':'+r.length:'').filter(Boolean).join(','));
  const pachisi=clerk?Object.freeze({id:'pachisi-attendant'+(course===1?'':course),sprite:'r113actor4',x:clerk[0],y:clerk[1],dir:clerk[2]||'down'}):null;
  const npcs=pachisi?[pachisi]:[];
  rooms[key]=Object.freeze({npcs,name,w,h,pad:0,spawn,image:'./assets/'+(cave==='rock'?'r47':cave?'r29':'r42')+'-atlas.png'});
  layouts[key]={lines,spawn,exit,link,cave};
  if(course)venues[key]=Object.freeze({course,pachisi});
 }
 // The SFC foyer's two wings: left runner and basins, one crossing,
 // a shorter right room. This is just the building, never the board.
 const foyer=Array.from({length:28},()=>Array(19).fill(' '));
 for(let y=1;y<=25;y++)for(let x=2;x<=16;x++){
  if(x>9&&y>=24)continue;
  foyer[y][x]=y===1||x===2||x===16||x===9&&(y<=10||y>=13)||x>9&&y===23?'#':'.';
 }
 for(let y=9;y<=26;y++)for(let x=4;x<=7;x++)foyer[y][x]='+';
 for(let x=2;x<=9;x++)if(x!==5)foyer[26][x]='#';
 for(const x of [4,7]){
  for(let y=4;y<=7;y++)foyer[y][x]=y===4||y===7?'R':'~';
 }
 for(const y of [10,15,20,25])for(const x of [3,8])foyer[y][x]='I';
 for(const y of [3,8,15,21])for(const x of [11,15])foyer[y][x]='I';
 for(let y=15;y<=21;y++)for(let x=12;x<=14;x++)foyer[y][x]='+';
 for(let x=12;x<=14;x++)foyer[19][x]='C';
 for(let y=5;y<=8;y++)for(let x=12;x<=14;x++)foyer[y][x]='+';
 add(id,'かいどうのほこら',foyer.map(row=>row.join('')),[5,25],[5,26],{course:1,clerk:[13,18,'up']});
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
 // FC tile adaptation of the SFC north cavern (ring) and lower cavern (whip).
 add('pachisi4Dress','すごろくばの　ゴール',[
 '               ',
 '   #########   ',
 '   #..F.F..#   ',
 '   #.+++++.#   ',
 '   #.++B++.#   ',
 '   #.+++++.#   ',
 '   #...+...#   ',
 '   ####+####   ',
 '      #U#      ',
 '               '
 ],[7,7],[7,8]);
 add('pachisi4North','カギのさき　２かい',[
 '                 ',
 '    #########    ',
 '   ##.F.F...##   ',
 '   #..###....### ',
 '  ##..# ##...U.# ',
 '  #...#  #.....# ',
 '  #.B.#  #..#### ',
 '  #...####..#    ',
 '  ###.......#    ',
 '    ##..#####    ',
 '     #.......#   ',
 '     #.~~~...#   ',
 '  ####.~~~...#   ',
 '  #....~~~...#   ',
 '  ########.###   ',
 '         #U#     ',
 '                 '
 ],[10,14],[10,15],{cave:'rock',link:{cell:[13,4],target:'pachisi4Lower',returnPos:[12,4],stair:true}});
 add('pachisi4Lower','カギのさき　１かい',[
 '                 ',
 '           ####  ',
 '           #U.#  ',
 '         ###..#  ',
 '         #...##  ',
 '       ###.###   ',
 '       #...#     ',
 '  ######.####    ',
 '  #.........#    ',
 '  #..#####..#    ',
 '  #..#   #..#    ',
 '  #..#####..#    ',
 '  #...F+F...#    ',
 '  #...++B...#    ',
 '  #...+++...#    ',
 '  ###########    ',
 '                 '
 ],[12,3],[12,2],{cave:'rock'});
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
  if(room==='pachisi4')for(const [kind,p] of Object.entries(prizeSpots))if(x===p.x&&y===p.y&&unlocked(s.pachisiClaims,kind))return arrive(p.target,'up',true);
  if(room==='surface'&&s.complete&&!s.aboard&&!s.airborne&&!s.quest?.ramia?.aboard){
   const p=fieldEntries.find(v=>x===v.x&&y===v.y);if(p)return arrive(p.target,'up');
  }
  const w=entranceAt(s);if(w)return arrive(w.target,'down',true);
  const z=layouts[room];if(!z)return null;
  if(z.link&&matches(x,y,z.link.cell))return arrive(z.link.target,'up',z.link.stair);
  if(!matches(x,y,z.exit))return null;
  const f=fieldEntries.find(v=>v.target===room);
  if(f)return {room:'surface',pos:f.returnPos,dir:f.returnDir,mapEntry:true};
  const entry=Object.values(prizeSpots).find(p=>p.target===room);
  if(entry)return {room:'pachisi4',pos:[entry.x,entry.y+1],dir:'down',stair:true};
  const parent=Object.keys(layouts).find(k=>layouts[k].link?.target===room);
  if(parent)return {room:parent,pos:layouts[parent].link.returnPos,dir:'down',stair:true};
  const fromWell=wellEntries.find(v=>v.target===room);
  return fromWell?{room:fromWell.origin,pos:fromWell.returnPos,dir:fromWell.returnDir,stair:true}:null;
 }
 const normal={'#':0x1b,'.':0x00,'+':0x08,C:0x0e,P:0x06,I:0x15,O:0x05,b:0x02,U:0x09};
 const cavern={...normal,'.':0x08,'~':0x1c,'#':0x1b};
 const rock={'#':0x00,'.':0x13,'+':0x13,C:0x13,P:0x0a,I:0x13,O:0x0a,U:0x0e};
 function draw(ctx,atlas,camx,camy,room=id,claims=[],night=false){
  const z=layouts[room];if(!z)return;
  // Hand-painted rugs and counters follow the same night palette as the atlas.
  const shade=color=>night?({'#881044':'#5b0000','#a82448':'#5f0000','#b82848':'#5f0000','#ec844c':'#b15400','#fce4a0':'#f7b400','#ac5000':'#5f0000','#e7d5c4':'#525252','#585858':'#000000','#b8a090':'#525252'}[color]??color):color;
  const indices=room===id?{...normal,'.':0x08,'+':0x08,R:0x0b,'~':0x1c}:z.cave==='rock'?rock:z.cave?cavern:normal,left=Math.floor(camx/16),top=Math.floor(camy/16);
  ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);
  for(let y=top;y<=top+15;y++)for(let x=left;x<=left+16;x++){
   const ch=tile(room,x,y),t=rewards[room];
   const portal=room==='pachisi4'&&Object.entries(prizeSpots).some(([kind,p])=>p.x===x&&p.y===y&&unlocked(claims,kind));
   const prizeRock=z.cave==='rock'&&!!rewards[room];
   const i=portal?indices.U:prizeRock&&['.','F','B','~'].includes(ch)?0x13:ch==='F'?0x0f:ch==='B'?(z.cave==='rock'?0x13:0x08):indices[ch];if(i===undefined)continue;
   ctx.drawImage(atlas,0,i*16,16,16,x*16-camx,y*16-camy,16,16);
   if(room===id&&ch==='+'){
    // Carry a single rug border along adjoining cells instead of tiling
    // separate mats; gaps at the side are real passable floor.
    const px=x*16-camx,py=y*16-camy;
    ctx.fillStyle=shade('#881044');ctx.fillRect(px,py,16,16);
    ctx.fillStyle=shade('#a82448');
    for(let j=1;j<16;j+=4)for(let k=(j&4)?1:3;k<16;k+=4)ctx.fillRect(px+k,py+j,1,1);
    ctx.fillStyle=shade('#ec844c');
    if(tile(room,x-1,y)!=='+')ctx.fillRect(px,py,2,16);
    if(tile(room,x+1,y)!=='+')ctx.fillRect(px+14,py,2,16);
    if(tile(room,x,y-1)!=='+')ctx.fillRect(px,py,16,2);
    if(tile(room,x,y+1)!=='+')ctx.fillRect(px,py+14,16,2);
   }
   // Use true floor under the marked counters/pillars; the rock atlas
   // has bed halves and chests at the old placeholder indices.
   if(z.cave==='rock'&&(ch==='C'||ch==='I')){
    const px=x*16-camx,py=y*16-camy;
    const rect=(color,a,b,w,h)=>{ctx.fillStyle=shade(color);ctx.fillRect(px+a,py+b,w,h);};
    if(ch==='C'){rect('#5c1800',0,2,16,12);rect('#ec844c',0,2,16,3);rect('#fce4a0',0,5,16,2);rect('#ac5000',0,7,16,4);rect('#e7d5c4',1,12,14,2);}
    else{rect('#585858',3,1,10,14);rect('#e7d5c4',3,1,10,3);rect('#b8a090',5,4,6,9);rect('#e7d5c4',3,13,10,2);}
   }
   if(z.cave==='rock'&&ch==='+'){
    const px=x*16-camx,py=y*16-camy;
    ctx.fillStyle=shade('#881044');ctx.fillRect(px,py,16,16);ctx.fillStyle=shade('#b82848');
    for(let j=1;j<16;j+=4)for(let k=(j&4)?1:3;k<16;k+=4)ctx.fillRect(px+k,py+j,1,1);
   }
   if(prizeRock||ch==='B'){
    const px=x*16-camx,py=y*16-camy;
    const rect=(color,a,b,w,h)=>{ctx.fillStyle=shade(color);ctx.fillRect(px+a,py+b,w,h);};
    if(ch==='~'){
     rect('#001850',0,0,16,16);rect('#003078',1,3,14,11);
     rect('#1070b0',3,5,7,1);rect('#1070b0',7,11,6,1);
    }
    if(ch==='F'){
     rect('#5c1800',6,6,4,8);rect('#ec5800',5,3,6,6);
     rect('#f8b800',7,2,3,5);rect('#fce4a0',7,6,3,2);
    }
    if(ch==='B'){
     rect('#200800',1,4,14,10);rect('#ac5000',2,5,12,8);
     rect('#fcb881',3,5,10,2);rect('#f8b800',2,8,12,2);rect('#fcfcfc',7,8,2,2);
    }
   }
   if(t?.x===x&&t.y===y&&claims.includes(t.id)){
    ctx.fillStyle=shade('#200800');ctx.fillRect(x*16-camx+4,y*16-camy+4,8,5);
    ctx.fillStyle=shade('#ac5000');ctx.fillRect(x*16-camx+4,y*16-camy+9,8,1);
   }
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
  rooms:Object.freeze(rooms),venues:Object.freeze(venues),rewards,prizeSpots,prizeRoom:kind=>prizeSpots[kind]?.target,fieldTile,entranceAt,transition,passable,draw,drawEntrance});
})(globalThis);
