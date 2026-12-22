/* Optional protection cameo. One registered creature, not a full HD-2D catalogue. */
((g)=>{'use strict';
const a=Object.freeze({id:'wrangler:aliahan-jail-slime-v1',room:'r69',x:8,y:2,species:'スライム'});
const roster=Object.freeze([a]),keen=Object.freeze({id:'wild-sense',label:'やせいのかん',rank:3,level:10,mp:0});
const restore=v=>Array.isArray(v)&&v.includes(a.id)?[a.id]:[];
const protectedId=(v,id)=>restore(v).includes(id);
const on=s=>s?.enabled===true;
const skills=(u,{mastery=false}={})=>(Array.isArray(u?.debugSkills)?u.debugSkills.includes(keen.id):u?.retainedSkills?.includes(keen.id)||(mastery?g.DQ3JobMastery?.hasRank(u,'monster-wrangler',keen.rank):u?.job==='monster-wrangler'&&u.level>=keen.level))&&u.hp>0&&u.condition!=='dead'?[keen]:[];
const hint=(s,v)=>!on(s)?null:{room:s.room,known:roster.some(r=>r.room===s.room),count:roster.filter(r=>r.room===s.room&&!protectedId(v,r.id)).length};
const actor=(s,v)=>on(s)&&s.room===a.room&&!protectedId(v,a.id)?a:null;
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function protect(s,v,id){
 const r=actor(s,v),d=directions[s?.dir];
 if(!r||id!==r.id||!d||s.doorOpen!==true||s.x+d[0]!==r.x||s.y+d[1]!==r.y)return null;
 return {id:r.id,records:[...restore(v),r.id],lines:['スライムを　ほごした！']};
}
const pixels=['.......##.......','......####......','.....######.....','...##########...','..############..','.##############.','.####.####.####.','#####.####.#####','################','####........####','.##############.','..############..'];
function draw(ctx,x,y){
 ctx.fillStyle='#33acf2';pixels.forEach((r,j)=>[...r].forEach((p,i)=>{if(p==='#')ctx.fillRect(x+i,y+j+4,1,1);}));
 ctx.fillStyle='#d8f2ff';ctx.fillRect(x+5,y+7,3,1);
}
const api=Object.freeze({definitions:Object.freeze([keen]),roster,restore,protected:protectedId,skills,hint,actor,protect,draw});
g.DQ3FieldRescue=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
