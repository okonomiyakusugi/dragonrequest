((root)=>{
 'use strict';
 // Japanese FC IV slot: PRG bank 23, reel and pay tables at A4B5/A5FD and 9F4C.
 const strips=[[[7,6,4,2,1,6,4,1,2,1,3,5,4,3,1,2],[7,6,2,1,2,1,2,5,3,5,1,3,2,5,4,2],[7,5,6,4,3,2,1,3,1,2,3,1,4,1,2,3]],[[5,7,6,1,4,2,1,1,6,3,4,2,1,3,4,2],[5,7,6,3,4,2,5,1,3,2,4,2,1,2,5,2],[5,7,6,1,4,3,2,3,2,1,1,3,1,3,4,2]],[[7,6,4,1,2,3,2,1,2,3,2,5,1,2,1,2],[7,6,1,3,1,2,1,5,2,1,2,3,1,2,4,2],[7,5,6,4,1,3,1,3,2,1,3,1,3,1,3,2]],[[7,6,2,4,3,2,4,1,2,4,2,5,4,2,4,2],[7,6,3,4,3,4,5,3,1,3,4,3,4,3,1,2],[7,5,6,3,5,1,5,5,3,2,5,4,5,1,5,3]],[[7,7,7,4,4,4,6,4,4,1,1,1,4,4,4,1,1,1,4,5,4,4,4,2,4,4,3,4,4,1,1,1],[7,7,7,3,3,5,3,3,2,3,1,1,1,3,3,3,4,3,1,1,1,1,3,3,3,1,1,1,6,3,3,3],[7,7,7,2,2,6,2,2,4,2,2,2,1,1,1,2,2,5,2,2,3,2,2,1,1,1,2,2,2,1,1,1]]];
 const award=[5, 10, 20, 50, 100, 200, 500, 1000];
 const slowdown=[96, 0, 32, 24, 18, 12, 8, 6, 0, 0, 16, 24, 0, 32, 0, 48];
 const paylines=[[1,1,1],[2,2,2],[0,0,0],[2,1,0],[0,1,2]];
 function rng(seed){
  let [lo,hi,step]=seed.map(n=>n&255);
  return {
   advance:n=>{lo=(lo+n)&255;},
   snapshot:()=>[lo,hi,step],
   byte(){
    // FC IV fixed-bank C891/C8AD; shift with polynomial $1021.
    for(let pass=0;pass<2;pass++)for(let i=0;i<8;i++){
     const mix=(hi^((255<<i)&255))&128;
     hi=((hi<<1)|(lo>>>7))&255;lo=(lo<<1)&255;
     if(mix){lo^=33;hi^=16;}
    }
    step=(step+1)&255;return (lo+step)&255;
   }
  };
 }
 function reels(machine,positions){
  const p=strips[machine];
  return p.map((r,i)=>[0,1,2].map(n=>r[(positions[i]+n)&(r.length-1)]));
 }
 function results(grid,stake){
  return paylines.slice(0,stake).map((row,line)=>{
   const [a,b,c]=row.map((y,x)=>grid[x][y]);
   const role=a===b?(b===c?a:a===1?0:-1):-1;
   return {line,role,amount:role>=0?award[role]:0};
  }).filter(x=>x.amount);
 }
 function createSpin({machine=0,positions,randomByte,frameEntropy=()=>{}}){
  const index=positions.slice(),offset=[0,0,0],speed=[1,0,0],flags=[0,0,0],slow=[0,0,0];
  const mask=strips[machine][0].length-1;
  let age=0,timer=180,driver=0,accelerate=5;
  const state=()=>({age,index:index.slice(),offset:offset.slice(),stopped:flags.map(f=>f===129),done:flags.every(f=>f===129),grid:reels(machine,index)});
  function tick(){
   if(flags.every(f=>f===129))return [];
   for(let i=0;i<3;i++)if(flags[i]!==129){
    offset[i]+=speed[i];
    if(offset[i]>=32){offset[i]&=31;index[i]=(index[i]+1)&mask;}
   }
   age++;frameEntropy();
   let changes=[];
   if(--timer===0&&driver<3){
    flags[driver]=1;slow[driver]=randomByte()&63;
    changes.push({type:'decelerate',reel:driver++});timer=60;return changes;
   }
   if(accelerate>=0){
    if(--accelerate===0){
     if(speed[0]<4)speed[0]++;
     else if(speed[0]<8){speed[1]++;speed[0]++;}
     else if(speed[1]<8){speed[1]++;speed[2]++;}
     else if(speed[2]<8)speed[2]++;
     else accelerate=-1;
     if(accelerate!==-1)accelerate=5;
    }
    return changes;
   }
   for(let i=0;i<3;i++)if(flags[i]===1&&--slow[i]<0){
    if(--speed[i]>=3)speed[i]--;
    if(speed[i]===0){
     flags[i]=129;offset[i]=(offset[i]-1)&31;
     changes.push({type:'stop',reel:i});
    }else slow[i]=slowdown[8+speed[i]]||31-offset[i];
   }
   return changes;
  }
  return {state,tick};
 }
 root.DQ4FCSlot=Object.freeze({strips,award,paylines,rng,reels,results,createSpin});
})(globalThis);
