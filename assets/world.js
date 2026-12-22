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
  const lower=globalThis.DQ3_LOWER_GRID?open(globalThis.DQ3_LOWER_GRID):null;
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
    // The castle roof is decorative: only its two lower graphic tiles are doors.
    const entrances=pattern.length===4?cells.slice(2):cells;
    return {anchor,cells,entrances};
  }
  globalThis.DQ3World={open,surface,lower,iconFootprint};
})();
