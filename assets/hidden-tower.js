/* SFC Mystery Tower route (A/B, H, C, D/E, F, G), redrawn on the FC tile atlas.
 * Reference captures: Realm of Darkness SNES Bonus Dungeon and Kyokugen map20.
 * FC screenshots/ROM assets are never loaded as runtime map overlays. */
(()=>{
'use strict';
const p=(x,y,dir='up')=>({x,y,dir});
const rect=(x,y,X,Y)=>[x,y,X,Y];
const roster=['はぐれメタル','メタルキメラ','デーモンソード','デビルウィザード','ダークトロル','バラモスエビル','ほうおう','てんのもんばん'];
// Each rectangle carves native floor. Connected horizontal and vertical
// slices preserve the paths around the void; rooms cannot see across transitions.
const tables=[
 ['towerApproach','なぞのとう　いりぐち',p(14,26),p(7,8),[],[
  rect(12,23,16,26),rect(5,19,23,21),rect(13,20,15,23),rect(5,14,8,20),rect(20,14,23,20),
  rect(7,13,21,15),rect(6,8,8,14),rect(20,8,22,14)]],
 ['tower02','なぞのとう　２かい',p(7,20),p(14,6),[[11,14,'すごろくけん'],[17,14,'ルビーのうでわ']],[
  rect(11,6,17,9),rect(8,9,20,20),rect(4,11,24,17),rect(7,16,21,20),rect(11,19,17,23)]],
 ['tower03','なぞのとう　３かい',p(14,6,'down'),p(15,25,'down'),[],[
  rect(12,6,16,12),rect(8,10,20,12),rect(5,12,8,20),rect(20,12,23,20),
  rect(8,19,20,22),rect(14,22,16,25),rect(11,13,17,15),rect(17,15,18,20)]],
 ['towerTerrace','なぞのとう　そとがわ',p(14,24),p(22,8),[[12,13,'はかいのてっきゅう']],[
  rect(12,24,16,25),rect(5,21,23,23),rect(5,17,6,22),rect(22,17,23,22),
  rect(5,16,23,18),rect(7,13,13,16),rect(17,13,21,16),rect(7,10,8,15),rect(20,10,22,15),
  rect(5,8,7,12),rect(22,8,23,12)]],
 ['tower04','なぞのとう　４かい',p(23,22,'left'),p(15,5),[[13,26,'すごろくけん'],[10,12,'しあわせのくつ']],[
  rect(21,17,24,22),rect(17,19,21,22),rect(14,21,17,25),rect(12,24,15,26),
  rect(5,22,17,23),rect(4,16,6,22),rect(7,10,8,22),rect(6,21,8,23),
  rect(8,9,14,11),rect(13,5,16,9),rect(9,11,11,15),rect(10,16,12,19),rect(11,15,12,16),
  rect(14,9,20,14),rect(19,14,20,19),rect(15,17,19,22)]],
 ['towerCrown','なぞのとう　てんぼうだい',p(14,25),p(14,14),[],[
  rect(11,22,17,25),rect(5,20,23,23),rect(5,10,7,21),rect(21,10,23,21),
  rect(5,8,23,10),rect(9,6,19,8),rect(12,9,16,16),rect(13,16,15,22)]],
 ['tower05','なぞのとう　５かい',p(14,25),p(14,5),[],[
  rect(13,23,15,25),rect(6,20,22,23),rect(6,8,7,20),rect(21,8,22,20),
  rect(13,7,15,22),rect(11,5,17,8)]],
 ['towerSummit','なぞのとう　さいじょうかい',p(14,24),null,[],[
  rect(8,21,20,24),rect(9,13,19,21),rect(10,7,18,13),rect(11,5,17,8)]]
];
const sections=tables.map(([id,name,back,next,chests,rects])=>({id,name,src:'r113',tower:true,back,next,chests,rects,
 enemies:id==='towerSummit'?[]:roster.filter(n=>['towerApproach','towerTerrace','towerCrown','tower05'].includes(id)?n!=='はぐれメタル':n!=='メタルキメラ')}));
const extra=[
 ['towerApproach',p(21,8),'tower02',p(21,20)],
 ['towerTerrace',p(6,8),'tower04',p(4,22,'right')]
];
const id='shinryu', name='しんりゅう';
function restore(q){
 const wins=Number.isInteger(q?.shinryuWins)?Math.max(0,Math.min(65535,q.shinryuWins)):0;
 const wished=Number.isInteger(q?.shinryuWished)?Math.max(0,Math.min(wins,q.shinryuWished)):0;
 return {shinryuWins:wins,shinryuWished:wished,shinryuPending:wins>wished&&q?.shinryuPending===true,ortegaRevived:q?.ortegaRevived===true};
}
const limit=q=>[35,25,15][Math.min(2,restore(q).shinryuWished)];
const wishes=q=>[
 ...(!q.pachisi5Unlocked?[['pachisi','すごろくばを　つくって']]:[]),
 ...(!q.ortegaRevived?[['ortega','オルテガを　いきかえして']]:[]),
 ['book','エッチなほんが　ほしい'],
 ...(!q.iceCaveOpen?[['ice','…………']]:[])
];
function apply(q,wish,give){
 if(!q.shinryuPending||!wishes(q).some(([k])=>k===wish))return false;
 if(wish==='book'&&!give('エッチなほん'))return false;
 if(wish==='pachisi')q.pachisi5Unlocked=true;
 if(wish==='ice')q.iceCaveOpen=true;
 if(wish==='ortega')q.ortegaRevived=true;
 q.shinryuPending=false;q.shinryuWished++;return true;
}
function finish(q,outcome,turn){
 if(outcome!=='victory')return false;
 const ok=Number.isInteger(turn)&&turn>=1&&turn<=limit(q);
 q.shinryuWins=Math.min(65535,restore(q).shinryuWins+1);q.shinryuPending=ok;
 return ok;
}
const fightId='shinryu-summit';
const stats={
 'メタルキメラ':[150,170,350,120,0,9000,50],
 'デーモンソード':[300,220,150,90,0,2800,52],
 'デビルウィザード':[350,180,170,150,255,4300,210],
 'ダークトロル':[700,330,80,50,8,3700,63],
 'バラモスエビル':[900,260,140,110,255,7300,150],
 'ほうおう':[350,250,150,90,255,3700,150],
 'てんのもんばん':[700,350,200,100,0,8500,130]
};
function drawArt(c,a,x,y,max=Infinity,zoom=1){
 if(!a)return false;
 const scale=Math.min(1,max/a.w,max/a.h),w=Math.floor(a.w*scale),h=Math.floor(a.h*scale);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const raw=parseInt(a.rows[Math.floor(j/scale)][Math.floor(i/scale)],16),color=raw?a.pal[raw]:null;
  if(color){c.fillStyle=color;c.fillRect(x+i*zoom,y+j*zoom,zoom,zoom);}
 }
 return true;
}
function encounter(label,def,count,key,boss=false){
 const source=globalThis.DQ3GbcMedalArt?.preview(label);
 if(!source)return null;
 const [maxHp,attack,defense,agility,mp,experience,gold]=def;
 const zoom=boss?2:1,w=source.w*zoom,h=source.h*zoom,gap=8;
 count=Math.min(count,Math.floor(248/(w+gap))||1);
 const positions={}, members=[];
 const resistance={death:3,banish:3,sleep:3,seal:3,defenseDown:3,blind:3,confuse:3,mpDrain:3,agilityDown:3,paralysis:3};
 for(let i=0;i<count;i++){
  const id=key+':'+i;positions[id]=[Math.floor((256-(w+gap)*count+gap)/2)+i*(w+gap),142-h];
  members.push({id,maxHp,hp:maxHp,mp,maxMp:mp,spells:[...new Set((actions[label]||[]).filter(a=>a?.type==='spell').map(a=>a.id))],...(boss?{resistances:resistance}:{})});
 }
 return {id:key,groups:[{id:key,name:label,members,attack,defense,agility,experience,gold}],
  positions,enemyArt:{art:{[key]:{w,h,baseY:142-h}},drawEnemy:(c,id,x,y)=>id===key&&drawArt(c,source,x,y,Infinity,zoom)}};
}
const spawn=key=>key===fightId?encounter(name,[7300,400,350,255,255,50000,0],1,key,true):null;
const field=(label,count)=>stats[label]?encounter(label,stats[label],count,'tower-'+roster.indexOf(label)):null;
const blaze={type:'breath',name:'しゃくねつのほのお',power:[140,170]};
const ice={type:'breath',name:'こごえるふぶき',power:[100,140]};
const wave={type:'dispel'};
const glare={type:'sleep-glare'};
const crush={type:'critical'};
const actions={
 [name]:[null,blaze,ice,wave,glare,{type:'spell',id:'ionazun'},{type:'sweep'},{type:'bite'}],
 'メタルキメラ':[null,null,{type:'flee'}],
 'デーモンソード':[null,null], 'デビルウィザード':[null,{type:'spell',id:'ionazun'},{type:'spell',id:'merazoma'}],
 'ダークトロル':[null,null,crush],'バラモスエビル':[null,blaze,ice,wave],
 'ほうおう':[null,null,{type:'spell',id:'behoimi'}],'てんのもんばん':[null,null,crush]
};
const rules={
 enemyActionCount:(a,rng)=>a.name===name?(rng()<.6?2:1):['デーモンソード','バラモスエビル'].includes(a.name)?2:1,
 enemyAction:({actor,rng})=>{const list=actions[actor.name];return list?.[Math.floor(rng()*list.length)]??null;}
};
globalThis.DQ3HiddenTower=Object.freeze({sections,extra,bookNames:[name,...roster],keepGate:p(19,5),summit:p(14,7),name,restore,limit,wishes,apply,finish,fightId,spawn,field,encounter,drawArt,rules,
 supportsSpells:true,supportsItems:true,create:q=>globalThis.DQ3_NORMAL_BATTLE.create(q),
 fieldSprite:(c,x,y)=>drawArt(c,globalThis.DQ3GbcMedalArt?.preview(name),x-4,y-6,24)});
})();
