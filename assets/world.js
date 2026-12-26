/* Archived Japanese FC Rev0A terrain. Surface graphics from the supplied capture. */
(() => {
  'use strict';
  const dirs=[[0,-1],[1,0],[0,1],[-1,0]], mask=(value,n)=>((value%n)+n)%n;
  const unpack=({w,h,data})=>{
    if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>65536)throw new Error('Invalid world size');
    const grid=new Uint8Array(w*h);
    let p=0;
    for(const ch of atob(data)){
      const b=ch.charCodeAt(0), n=(b>>5)+1;
      if(p+n>grid.length||p%w+n>w)throw new Error('Invalid world data run');
      grid.fill(b&31,p,p+n);p+=n;
    }
    if(p!==grid.length)throw new Error('Truncated world');
    return grid;
  };
  const open=(packed,{wrap=false,ice=false}={})=>{
    const {w,h}=packed, grid=unpack(packed);
    const get=(x,y)=>wrap?grid[mask(y,h)*w+mask(x,w)]:x>=0&&y>=0&&x<w&&y<h?grid[y*w+x]:0;
    const variant=(x,y,read)=>{
      const t=read(x,y);if(t!==0)return t;
      let n=0;
      for(let i=0;i<dirs.length;i++){
        const [dx,dy]=dirs[i], v=read(x+dx,y+dy);
        if(v!==0&&v!==27)n|=1<<i;
      }
      return n?31+n:0;
    };
    const draw=(ctx,atlas,camx,camy,read=get)=>{
      const left=Math.floor(camx/16),top=Math.floor(camy/16);
      for(let y=top;y<=top+15;y++)for(let x=left;x<=left+16;x++){
        const raw=variant(x,y,read), row=mask(y,h);
        // The native surface stores snow and sand as terrain ID 1.
        // Select only a display chip; collision, route and encounter still read ID 1.
        const i=ice&&raw===1&&(row<100||row>=230)?24:raw;
        ctx.drawImage(atlas,(i%8)*16,(i>>3)*16,16,16,x*16-camx,y*16-camy,16,16);
      }
    };
    return {w,h,get,draw};
  };
  const surface=globalThis.DQ3_SURFACE_GRID?open(globalThis.DQ3_SURFACE_GRID,{wrap:true,ice:true}):null;
  const lower=globalThis.DQ3_LOWER_GRID?open(globalThis.DQ3_LOWER_GRID,{wrap:true}):null;
  // FC multi-tile landmarks: exact neighboring graphics identify the
  // implicit halves of a castle, town or tower without touching blank terrain.
  function iconFootprint(map,x,y){
    if(!map||!Number.isInteger(x)||!Number.isInteger(y))return null;
    const n=map.get(x,y),valid=(a,b)=>a>=0&&b>=0&&a<map.w&&b<map.h;
    let left=x,top=y,pattern,anchor;
    if([8,9,12,13].includes(n)){left=x-(n===9||n===13?1:0);top=y-(n===12||n===13?1:0);pattern=[[0,0,8],[1,0,9],[0,1,12],[1,1,13]];anchor=[left,top+1];}
    else if(n===10||n===11){left=x-(n===11?1:0);pattern=[[0,0,10],[1,0,11]];anchor=[left,top];}
    else if(n===18||n===14){top=y-(n===14?1:0);pattern=[[0,0,18],[0,1,14]];anchor=[left,top+1];}
    else return null;
    if(!pattern.every(([i,j,t])=>valid(left+i,top+j)&&map.get(left+i,top+j)===t))return null;
    const cells=pattern.map(([i,j])=>[left+i,top+j]);
    // The castle roof and tower top are decorative; only the bottom row is a door.
    const entrances=pattern.length===4||n===18||n===14?cells.filter(([,row])=>row===anchor[1]):cells;
    return {anchor,cells,entrances};
  }
  // Canonical tile coordinates and shortest deltas across the field seam.
  // Local maps, sky islands and the bounded primordial land are not loops.
  const period=room=>room==='surface'?surface:room==='lower'?lower:
    room===globalThis.DQ3RiftRealms?.continent?globalThis.DQ3AncientMuWorldData:null;
  const position=(room,x,y)=>{const m=period(room);return m?[mask(x,m.w),mask(y,m.h)]:[x,y];};
  const delta=(room,dx,dy)=>{const m=period(room);return m?
    [mask(dx+m.w/2,m.w)-m.w/2,mask(dy+m.h/2,m.h)-m.h/2]:[dx,dy];};
  globalThis.DQ3World={open,surface,lower,iconFootprint,period,position,delta};
  const names={surface:'ふしぎなちず',lower:'ようせいのちず',riftAliahan:'ふしぎなちず',ancientField:'ふしぎなちず'},block=8;
  const extra=k=>k==='riftAliahan'||k==='ancientField';
  const mapFor=k=>extra(k)?globalThis.DQ3Campaign?.rooms?.[k]:globalThis.DQ3World[k];
  // These coordinates are derived from the actual entrance table, not a second
  // hand-transcribed world diagram. No marker is shown until its room is visited.
  function landmarks(key){
    const R=globalThis.DQ3RiftRealms,T=globalThis.DQ3ThirdWorld,P=globalThis.DQ3ThirdTrials;
    if(key==='riftAliahan'&&R){
      const base=[
        {id:'ancient-mu-arrival',name:'ときのほこら',room:R.arrival,marker:R.landSites?.find(d=>d.id==='mu-arrival')?.anchor??[R.landStart[0],R.landStart[1]-1],maps:[R.arrival]},
        {id:'ancient-mu-capital',name:'ムーていこく',room:R.city,marker:[172,219],maps:[R.city,R.castleFloor,R.capital]},
        {id:'ancient-mu-time',name:'ときのさいし',room:R.shrine,marker:R.landShrine,maps:[R.shrine,...R.defs.map(d=>d.room),R.last]}
      ];
      return [...base,...R.muSites.map(t=>({id:'ancient-'+t.id,name:t.title,room:t.room,marker:t.anchor,
        maps:[t.room,...(t.id==='ra-cave'?Object.values(R.raCaveRooms):t.id==='watchtower'?Object.values(R.watchRooms):t.id==='necro-relay'?Object.values(R.relayRooms):t.id==='yamato'?[R.yamatoResearch,R.yamatoCave1,R.yamatoCave2]:t.id==='atlantis'?[R.atlantisSky,'muArenaAtlantis']:[])]}))].filter(d=>Array.isArray(d.marker));
    }
    if(key==='ancientField'&&T){
      return [
        {id:'primordial-village',name:'はじまりのむら',room:T.village,marker:T.villageMarker,pos:T.spawn,maps:[T.village]},
        {id:'primordial-castle',name:'せいれいのしろ',room:T.castle,marker:T.royalMarkers[0],pos:T.castleArrival,maps:[T.castle,T.castleHall,T.spiritRoom,...T.castleWingRooms]},
        {id:'primordial-peace',name:'プロトンのしろ',room:T.peaceCastle,marker:T.peaceMarker,pos:T.peaceSpawn,maps:[T.peaceCastle,T.peaceMarket]},
        {id:'primordial-shrine',name:'いのちのほこら',room:T.shrine,marker:T.shrineMarker,pos:[7,12],maps:[T.shrine,P?.finalRoom]},
        ...T.landmarks.map(t=>({id:'primordial-'+t.id,name:t.name,room:t.id,marker:t.marker,pos:t.spawn,maps:[t.id,...(P?.site(t.id)?[P.site(t.id).level1,P.site(t.id).level2]:[])]}))
      ].filter(d=>Array.isArray(d.marker)&&Array.isArray(d.pos));
    }
    return [];
  }
  const landmarkRestore=q=>Object.fromEntries(['riftAliahan','ancientField'].map(k=>{
    const allowed=new Set(landmarks(k).map(d=>d.id));
    return [k,[...new Set((Array.isArray(q?.[k])?q[k]:[]).filter(v=>allowed.has(v)))]];
  }));
  function knownLandmarks(q,key){
    const saved=landmarkRestore(q?.mapLandmarks)[key]||[];
    // Existing saves tracked fast-travel visits in Mu; recognize those too.
    const old=key==='riftAliahan'?(q?.muRuraVisited||[]):key==='ancientField'&&q?.thirdWorldUnlocked?['primordial-village',...(globalThis.DQ3ThirdTrials?.defs||[]).filter(d=>q.ancientTrials&d.bit).map(d=>'primordial-'+d.site)]:[];
    return landmarks(key).filter(d=>saved.includes(d.id)||old.includes(d.id));
  }
  function location(room){
    if(extra(room))return {key:room};
    for(const key of ['riftAliahan','ancientField']){
      const d=landmarks(key).find(v=>v.maps.includes(room));
      if(d)return {key,d};
    }
    return null;
  }
  function visit(q,room){
    const a=location(room);if(!a?.d)return;
    const v=landmarkRestore(q.mapLandmarks),before=v[a.key].length;
    if(!v[a.key].includes(a.d.id))v[a.key].push(a.d.id);
    if(v[a.key].length!==before)q.mapLandmarks=v;
    survey(q,a.key,...a.d.marker);
  }
  const surveyRestore=q=>Object.fromEntries(Object.keys(names).map(k=>{
    const m=mapFor(k),n=m?Math.ceil(m.w/block)*Math.ceil(m.h/block):0;
    return [k,[...new Set((Array.isArray(q?.[k])?q[k]:[]).filter(v=>Number.isInteger(v)&&v>=0&&v<n))]];
  }));
  const region=item=>Object.keys(names).find(k=>names[k]===item);
  const reward='せかいのしるべ';
  function complete(q,key='surface'){
    const m=mapFor(key);if(!m||!Object.hasOwn(names,key))return false;
    return surveyRestore(q?.mapSurvey)[key].length===Math.ceil(m.w/block)*Math.ceil(m.h/block);
  }
  // One living equipped member is enough; copies do not stack.
  const rewardReduces=(party,rng=Math.random)=>party.some(a=>a.hp>0&&a.equipment?.includes(reward))&&rng()<.25;
  function survey(q,key,x,y){
    const m=mapFor(key);if(!m||!Number.isInteger(x)||!Number.isInteger(y))return;
    const width=Math.ceil(m.w/block),height=Math.ceil(m.h/block),base=surveyRestore(q.mapSurvey);
    const seen=new Set(base[key]);const cx=Math.floor(x/block),cy=Math.floor(y/block);
    const prev=seen.size;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      let a=cx+dx,b=cy+dy;if(globalThis.DQ3World.period(key)){a=mask(a,width);b=mask(b,height);}
      if(a>=0&&a<width&&b>=0&&b<height)seen.add(b*width+a);
    }
    if(seen.size!==prev){base[key]=[...seen];q.mapSurvey=base;}
  }
  const color=(t,y,key)=>t===0?'#000088':t===1?(key==='surface'&&(y<100||y>=230)?'#fcfcfc':'#e4a058'):[2,3].includes(t)?'#00a800':t===4?'#087800':t===5?'#4c7c00':t===6?'#8c6c44':t===7?'#742070':[8,9,10,11,12,13,14,18].includes(t)?'#f8b800':t===15?'#e40058':t===27?'#0848b0':'#688858';
  const mapCache=new Map(), colors=new Map();
  const rgb=c=>{if(!colors.has(c))colors.set(c,[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255]);return colors.get(c);};
  function nearestLandmark(rows,pos){
    if(!rows.length)return -1;
    let best=0,distance=Infinity;
    rows.forEach((d,i)=>{const n=(d.marker[0]-pos[0])**2+(d.marker[1]-pos[1])**2;if(n<distance){distance=n;best=i;}});
    return best;
  }
  function moveLandmark(rows,index,dir){
    const v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[dir],a=rows[index];if(!v||!a)return index;
    let best=index,score=Infinity;
    for(let i=0;i<rows.length;i++){if(i===index)continue;const b=rows[i];
      const dx=b.marker[0]-a.marker[0],dy=b.marker[1]-a.marker[1],forward=dx*v[0]+dy*v[1],cross=Math.abs(dx*v[1]-dy*v[0]);
      if(forward<=0)continue;const n=Math.hypot(dx,dy)*(1+cross/forward);
      if(n<score){best=i;score=n;}
    }
    return best;
  }
  function drawMap(ctx,h,key,q,x,y,frame=0,selection=null){
    const m=mapFor(key);if(!m)return false;
    const scale=Math.min(192/m.w,176/m.h),w=Math.round(m.w*scale),ht=Math.round(m.h*scale),ox=Math.floor((256-w)/2),oy=32+Math.floor((176-ht)/2);
    const ref=q?.mapSurvey?.[key],shoalRaised=key==='surface'&&!!(q?.f60b6&4),raised=key==='riftAliahan'&&globalThis.DQ3RiftRealms?.atlantisRaised(q),visited=extra(key)?knownLandmarks(q,key):[],landmarkKey=visited.map(d=>d.id).join(',');
    const visitedCells=new Set(visited.flatMap(d=>{const site=globalThis.DQ3RiftRealms?.landSites?.find(t=>'ancient-'+t.id===d.id);return (site?.cells??[d.marker]).map(p=>p.join(','));}));
    const read=(a,b)=>{
      if(extra(key)){
        if(raised&&globalThis.DQ3RiftRealms?.onAtlantis(a,b))return visitedCells.has(a+','+b)?15:0;
        const t=parseInt(m.tileIDs[b]?.slice(a*2,a*2+2),16)&31;
        // Unknown icons appear as terrain, never as a town or a revealed landmark.
        if([8,9,10,11,12,13,14,15,17,18,21].includes(t)&&!visitedCells.has(a+','+b))return 2;
        return t;
      }
      return key==='surface'?(globalThis.DQ3LastKey?.worldTile(a,b,m.get(a,b),q)??m.get(a,b)):m.get(a,b);
    };let cached=mapCache.get(key);
    if(!cached||cached.ref!==ref||cached.shoalRaised!==shoalRaised||cached.raised!==raised||cached.landmarkKey!==landmarkKey){
      const visible=new Set(surveyRestore(q.mapSurvey)[key]),bw=Math.ceil(m.w/block),img=ctx.createImageData(w,ht);
      const pixel=(px,py,c)=>{if(px>=0&&py>=0&&px<w&&py<ht)img.data.set(rgb(c),(py*w+px)*4);};
      for(let py=0;py<ht;py++)for(let px=0;px<w;px++){
        const wx=Math.min(m.w-1,Math.floor(px*m.w/w)),wy=Math.min(m.h-1,Math.floor(py*m.h/ht));
        pixel(px,py,visible.has(Math.floor(wy/block)*bw+Math.floor(wx/block))?color(read(wx,wy),wy,key):'#4c4c4c');
      }
      // Make town/castle and cave symbols legible even when downsampled.
      for(let wy=0;wy<m.h;wy++)for(let wx=0;wx<m.w;wx++){
        if(!visible.has(Math.floor(wy/block)*bw+Math.floor(wx/block)))continue;
        const t=read(wx,wy);if(extra(key)?!visited.some(d=>d.marker[0]===wx&&d.marker[1]===wy):![8,10,15,18].includes(t)&&!(shoalRaised&&wx===162&&wy===58&&t===21))continue;
        const c=t===15?'#fc78d8':'#f8b800',a=Math.floor(wx*w/m.w),b=Math.floor(wy*ht/m.h);
        for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)pixel(a+dx,b+dy,c);
      }
      cached={ref,img,shoalRaised,raised,landmarkKey};mapCache.set(key,cached);
    }
    // Only one cached bitmap and the current-location cursor per frame.
    ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);h.windowBox(8,8,240,224,names[key]);
    ctx.putImageData(cached.img,ox,oy);
    const px=ox+Math.min(w-1,Math.floor(mask(x,m.w)*w/m.w)),py=oy+Math.min(ht-1,Math.floor(mask(y,m.h)*ht/m.h));
    ctx.fillStyle='#fcfcfc';ctx.fillRect(px-2,py,5,1);ctx.fillRect(px,py-2,1,5);
    ctx.fillStyle='#d82800';ctx.fillRect(px,py,1,1);
    if(selection?.marker){
      const sx=ox+Math.min(w-1,Math.floor(mask(selection.marker[0],m.w)*w/m.w)),sy=oy+Math.min(ht-1,Math.floor(mask(selection.marker[1],m.h)*ht/m.h));
      // Four inward-facing L corners, mirrored about the selected landmark.
      // The current-location cross stays red, including when selection overlaps.
      ctx.fillStyle='#f8b800';for(const dx of [-1,1])for(const dy of [-1,1]){
        const cx=sx+dx*5,cy=sy+dy*5;
        ctx.fillRect(cx-Math.max(0,dx)*2,cy,3,1);
        ctx.fillRect(cx,cy-Math.max(0,dy)*2,1,3);
      }
      const label=selection.name;h.text(label,Math.max(16,128-4*Array.from(label).length),216);
    }else h.text('いま　いる　ばしょ',64,216);
    return true;
  }
  const chest=(r,x,y)=>r==='r160'&&x===11&&y===19;
  const tile=(r,x,y,q)=>chest(r,x,y)?q?.mapUpperClaimed?31:18:null;
  globalThis.DQ3WorldMap=Object.freeze({names,region,surveyRestore,survey,complete,extra,landmarks,knownLandmarks,landmarkRestore,location,visit,reward,rewardReduces,draw:drawMap,nearestLandmark,moveLandmark,chest,tile});
})();
