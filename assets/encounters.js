/* Measured opening field enemy art and formations; appearance rates provisional. */
(function(g){
'use strict';
const ART={"crow":{"pal":["#000000","#220edc","#f7b400","#ffffff","#e7d5c4"],"w":28,"h":39,"baseY":104,"rows":["0000000000100101000000000000","0000000000011010110000000000","0000000000111111111000000000","0000000001111100111100000000","0000001110111110011100000000","0000011111011102201110000000","0000111111011110320100000000","0000111111101011000022000000","0001111111101100222220200000","0001111111101022222222220000","0001111111101022222222222000","0011111111101020222222222000","0011111111101102002222222200","0010111111101102220022222200","0010111111011110022200222220","0001111101011111100222002220","0001110111011111111000220022","0001101110111111111110000002","0000101010111111111111000000","0000110101111111111111000000","0000010101111111111110000000","0000001010010111100100000000","0011110102202000022020000000","1110011000202033302020000000","1001101103030333330303000000","0111011033333333333333000000","1100110333333333333333300000","0001100300300003333333300000","0010003000300000333333340000","0000003000300000333333340000","0000003003300000303333040000","0000003030330000304300440000","0000033300330003044044440000","0003333330303330040444400000","0000333333340004440444400000","0030003333334444444444000000","0303030303004044444000000000","0003033030300004440000000000","0000003030300000000000000000"]},"slime":{"pal":["#000000","#0072a4","#ffffff","#d70a68"],"w":15,"h":16,"baseY":120,"rows":["000000010000000","000000010000000","000000010000000","000000010000000","000000111000000","000001111100000","000111111111000","002211111111100","022111111111110","121112111211111","111121212121111","111121212121111","111312111213111","111331111133111","011133333331110","000111111111000"]}};
const ENEMIES=Object.freeze({
 crow:Object.freeze({nativeId:1,name:'おおがらす',attack:6,defense:6,agility:6,gold:2,experience:5,statProvenance:'調整中: 攻撃・守備・すばやさ'}),
 slime:Object.freeze({nativeId:0,name:'スライム',attack:5,defense:5,agility:4,gold:2,experience:4,statProvenance:'調整中: 3戦闘値; 個別報酬は観測した合計からの推定'}),
});
const formations=Object.freeze([
  ['crows-788',[['crow',[7,8,8]]],'計測済みの3羽編成'],
  ['slime-slime-crow',[['slime',[8,6]],['crow',[8]]],'計測済みの混成'],
  ['crow-and-slime',[['crow',[8]],['slime',[7]]],'計測済みの混成'],
  ['crows-pair',[['crow',[7,8]]],'仮編成'],
  ['slimes-pair',[['slime',[8,6]]],'仮編成'],
  ['crow-single',[['crow',[8]]],'仮編成'],
  ['slime-single',[['slime',[6]]],'仮編成']
]);
const names=Object.freeze(Object.fromEntries(formations.map(q=>[q[0],q[2]])));
function spawn(id){
 const f=formations.find(q=>q[0]===id);if(!f)return null;
 const [,rows,evidence]=f;
 return {id,evidence,groups:rows.map(([k,hp])=>({id:k,...ENEMIES[k],members:hp.map((n,i)=>({id:k+':'+i,hp:n}))}))};
}
function random(f){const n=f();if(!Number.isFinite(n)||n<0||n>=1)throw new RangeError('rng result out of bounds');return n;}
const early=({room,x,y})=>room==='surface'&&x>=152&&x<=194&&y>=191&&y<=241;
const terrainRates=Object.freeze({1:1/25,2:1/18,3:1/16,4:1/25,5:1/18,6:1/18,7:1/25,8:1/25,9:1/18,10:1/18,11:1/25,12:1/25,13:1/20,14:1/25,15:1/20,16:1/25,17:1/25,18:1/18,19:1/18,21:1/25,27:0});
function create(cfg={}){
 const rng=cfg.rng??Math.random;
 let grace=cfg.grace??8, steps=0;
 if(typeof rng!=='function'||!Number.isInteger(grace)||grace<0)throw new TypeError('Invalid encounter options');
 function step(loc){
   if(!loc||loc.enabled===false)return null;
   const zone=early(loc)?{rate:terrainRates[loc.terrain]??0,id:'aliahan-research',pool:[0,1,2]}:cfg.customZone?.(loc);
   if(!zone)return null;
   const rate=zone.rate??0;
   if(!Number.isFinite(rate)||rate<0||rate>1||!Array.isArray(zone.pool)||!zone.pool.length)throw new RangeError('Bad zone configuration');
   if(!rate)return null;
   steps++;
   if(grace>0){grace--;return null;}
   if(random(rng)>=rate)return null;
   const chosen=zone.pool[Math.floor(random(rng)*zone.pool.length)];
   const data=typeof chosen==='string'?spawn(chosen):formations[chosen]&&spawn(formations[chosen][0]);
   if(!data)throw new RangeError('Unknown normal formation '+chosen);
   grace=cfg.cooldown??6;
   return {...data,zone:zone.id,step:steps,rateEvidence:'仮の遭遇調整; 原作の地帯と確率未復元'};
 }
 return Object.freeze({step,spawn,reset(){steps=0;grace=cfg.grace??8;},steps:()=>steps});
}
function drawEnemy(ctx,id,x,y){
 const sprite=ART[id];if(!sprite)return false;
 for(let j=0;j<sprite.h;j++)for(let i=0;i<sprite.w;i++){
   const c=sprite.pal[Number(sprite.rows[j][i])];if(c==='#000000')continue;
   ctx.fillStyle=c;ctx.fillRect(x+i,y+j,1,1);
 }
 return true;
}
const api=Object.freeze({create,spawn,drawEnemy,art:ART,names,early,terrainRates});
g.DQ3_ENCOUNTERS=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
