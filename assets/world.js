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
  const open=(packed,{wrap=false}={})=>{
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
        const i=variant(x,y,read);
        ctx.drawImage(atlas,(i%8)*16,(i>>3)*16,16,16,x*16-camx,y*16-camy,16,16);
      }
    };
    return {w,h,get,draw};
  };
  const surface=globalThis.DQ3_SURFACE_GRID?open(globalThis.DQ3_SURFACE_GRID,{wrap:true}):null;
  const lower=globalThis.DQ3_LOWER_GRID?open(globalThis.DQ3_LOWER_GRID):null;
  globalThis.DQ3World={open,surface,lower};
})();
