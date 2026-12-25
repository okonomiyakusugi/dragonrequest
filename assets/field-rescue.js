/* Optional protection of peaceful monsters. Individual IDs survive old saves. */
((g)=>{'use strict';
const roster=Object.freeze([
 {id:'wrangler:aliahan-jail-slime-v1',room:'r69',x:8,y:2,species:'スライム',nativeId:0,gate:'jail',intro:['スライムが　こちらを　みている。']},
 {id:'wrangler:reeve-rabbit',room:'r9',x:19,y:15,species:'いっかくうさぎ',nativeId:2,intro:['いっかくうさぎが','おそるおそる　ちかづいてきた。']},
 {id:'wrangler:kazave-cat',room:'r20',x:22,y:10,species:'キャットフライ',nativeId:28,night:true,intro:['キャットフライは　まるくなり','ふるえている。']},
 {id:'wrangler:noaniel-mushroom',room:'r11',x:24,y:12,species:'おばけキノコ',nativeId:19,gate:'noaniel',intro:['おばけキノコは　じっとして','あなたを　おそれている。']},
 {id:'wrangler:isis-bee',room:'r80',x:7,y:9,species:'さそりばち',nativeId:8,night:true,intro:['さそりばちは　つばさを　たたみ','おとなしくしている。']},
 {id:'wrangler:portoga-crab',room:'r10',x:36,y:18,species:'ぐんたいガニ',nativeId:17,intro:['ぐんたいガニは　はさみを　とじ','こちらを　みつめている。']},
 {id:'wrangler:yamato-frog',room:'r23',x:33,y:26,species:'フロッガー',nativeId:5,gate:'orochi',intro:['フロッガーは　にげずに','おとなしく　まっている。']},
 {id:'wrangler:sue-baby',room:'r25',x:25,y:16,species:'ベビーサタン',nativeId:52,intro:['ベビーサタンは　さみしそうに','こちらを　みあげている。']},
 {id:'wrangler:samanao-ape',room:'r6',x:12,y:13,species:'キラーエイプ',nativeId:47,gate:'troll',intro:['キラーエイプは　いくさをおそれ','みを　かがめている。']},
 {id:'wrangler:myra-marine',room:'r26',x:18,y:23,species:'マリンスライム',nativeId:63,intro:['マリンスライムは　からのなかから','そっと　かおを　だした。']},
 {id:'wrangler:rimuldar-gizmo',room:'r17',x:34,y:14,species:'ギズモ',nativeId:18,intro:['ギズモは　ただ　おだやかに','ただよっている。']},
 {id:'wrangler:eluna-rabbit',room:'muSite-eluna',x:22,y:9,species:'アルミラージ',nativeId:11,gate:'eluna',intro:['アルミラージは　さけぶこともなく','そばに　よってきた。']}
].map(Object.freeze));
const keeper=Object.freeze({id:'wrangler-keeper',room:'r51',x:25,y:30,sprite:'r51actor6',dir:'down',solid:true});
const rewards=Object.freeze([[3,'ちからのたね'],[6,'はやてのリング'],[9,'ドラゴンテイル'],[12,'グリンガムのむち']].map(Object.freeze));
const keen=Object.freeze({id:'wild-sense',label:'やせいのかん',rank:3,level:10,mp:0});
const restore=v=>Array.isArray(v)?roster.filter(a=>v.includes(a.id)).map(a=>a.id):[];
const protectedId=(v,id)=>restore(v).includes(id);
const restoreClaims=(v,records)=>Array.isArray(v)?rewards.filter(([n])=>v.includes(n)&&restore(records).length>=n).map(([n])=>n):[];
const pending=(records,claimed)=>{const n=restore(records).length,c=restoreClaims(claimed,records);return rewards.filter(([threshold])=>n>=threshold&&!c.includes(threshold));};
const on=s=>s?.enabled===true;
const skills=(u,{mastery=false}={})=>(Array.isArray(u?.debugSkills)?u.debugSkills.includes(keen.id):u?.retainedSkills?.includes(keen.id)||(mastery&&g.DQ3JobMastery?.hasRank(u,'monster-wrangler',keen.rank))||(u?.job==='monster-wrangler'&&u.level>=keen.level))&&u.hp>0&&u.condition!=='dead'?[keen]:[];
function gate(r,s){
 const q=s?.quest||{};
 if(r.gate==='noaniel')return !!(q.f60b7&4);
 if(r.gate==='orochi')return q.orochiRevealed===true||!!(q.f60b9&128);
 if(r.gate==='troll')return !!(q.f60cd&32);
 if(r.gate==='eluna')return !!(g.DQ3RiftRealms?.muState(q).muPeaceEvidence&g.DQ3RiftRealms?.muBit(5));
 return true;
}
const here=(s,v)=>on(s)?roster.filter(r=>r.room===s.room&&!protectedId(v,r.id)&&gate(r,s)):[];
const actors=(s,v)=>here(s,v).filter(r=>!r.night||s.night===true);
const actor=(s,v)=>actors(s,v)[0]||null;
const hint=(s,v)=>!on(s)?null:{room:s.room,known:true,count:actors(s,v).length,waiting:here(s,v).length-actors(s,v).length};
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function protect(s,v,id){
 const r=actors(s,v).find(a=>a.id===id),d=directions[s?.dir];
 if(!r||!d||r.gate==='jail'&&s.doorOpen!==true||s.x+d[0]!==r.x||s.y+d[1]!==r.y)return null;
 const records=restore([...restore(v),id]);
 return {id:r.id,records,lines:[r.species+'を　ほごした！','これで　'+String(records.length).replace(/\d/g,n=>'０１２３４５６７８９'[n])+'ひきに　なった。']};
}
// Each rescue adds power. Training increases the contribution without
// changing the familiar unprotected base.
function summonPower(count,level=1){
 const n=Math.max(0,Math.min(roster.length,Math.trunc(Number(count)||0))),step=4+Math.floor(Math.max(0,Math.min(255,Number(level)||0))/40);
 return [15+n*step,22+n*(step+1)];
}
const pixels=['.......##.......','......####......','.....######.....','...##########...','..############..','.##############.','.####.####.####.','#####.####.#####','################','####........####','.##############.','..############..'];
function drawSlime(ctx,x,y){
 ctx.fillStyle='#33acf2';pixels.forEach((r,j)=>[...r].forEach((p,i)=>{if(p==='#')ctx.fillRect(x+i,y+j+4,1,1);}));
 ctx.fillStyle='#d8f2ff';ctx.fillRect(x+5,y+7,3,1);
}
const portraits=new Map();
function mask(id){
 if(portraits.has(id))return portraits.get(id);
 const r=roster.find(a=>a.id===id),src=g.DQ3DebugMonsters?.portrait(r?.nativeId);
 if(!src?.rows||!src?.pal)return null;
 // Scale existing native monster pixel geometry to the 16x16 field frame.
 const points=[];for(let y=0;y<src.h;y++)for(let x=0;x<src.w;x++){const k=parseInt(src.rows[y][x],16);if(k>0&&src.pal[k])points.push([x,y,k]);}
 if(!points.length)return null;
 const l=Math.min(...points.map(p=>p[0])),t=Math.min(...points.map(p=>p[1])),w=Math.max(...points.map(p=>p[0]))-l+1,h=Math.max(...points.map(p=>p[1]))-t+1;
 const scale=Math.min(14/w,14/h),dw=Math.max(1,Math.round(w*scale)),dh=Math.max(1,Math.round(h*scale)),out=[];
 for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){
  const k=parseInt(src.rows[t+Math.min(h-1,Math.floor((y+.5)*h/dh))][l+Math.min(w-1,Math.floor((x+.5)*w/dw))],16);
  if(k>0&&src.pal[k])out.push([Math.floor((16-dw)/2)+x,16-dh+y,src.pal[k]]);
 }
 // Field actors have a single three-color palette plus transparency.
 const counts=new Map();for(const p of out)counts.set(p[2],(counts.get(p[2])||0)+1);
 const keep=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0]);
 const rgb=c=>/^#[0-9a-f]{6}$/i.test(c)?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):[0,0,0];
 const dist=(a,b)=>rgb(a).reduce((sum,v,i)=>sum+(v-rgb(b)[i])**2,0);
 const result=out.map(([x,y,c])=>[x,y,keep.includes(c)?c:keep.reduce((best,k)=>dist(c,k)<dist(c,best)?k:best,keep[0])]);
 portraits.set(id,result);return result;
}
function draw(ctx,x,y,id=roster[0].id){
 if(id===roster[0].id){drawSlime(ctx,x,y);return true;}
 const rows=mask(id);if(!rows?.length)return false;
 for(const [dx,dy,color] of rows){ctx.fillStyle=color;ctx.fillRect(x+dx,y+dy,1,1);}return true;
}
const api=Object.freeze({definitions:Object.freeze([keen]),roster,keeper,rewards,restore,restoreClaims,pending,summonPower,protected:protectedId,skills,hint,actor,actors,protect,mask,draw});
g.DQ3FieldRescue=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
