// Optional SFC-inspired field reserve. This is not part of the FC original.
(function(g){'use strict';
const capacity=8,maxStack=99;
const blocked=new Set(['ラーのかがみ\u2060','こくようせき','こくようのかがみ','せかいのしるべ','ときのすな','ふしぎなちず','ようせいのちず','ゆめみのしずく','ルビスのしんけん','ゆめみのしんけん','ときのすいしょう','ときのかぎ','ときのうでわ','とうぞくのかぎ','まほうのかぎ','さいごのかぎ','まほうのたま','おうのてがみ','くろこしょう','かわきのつぼ','ラーのかがみ','へんげのつえ','ふなのりのほね','あいのおもいで','ひかりのたま','やみのランプ','ガイアのつるぎ','あまぐものつえ','せいなるまもり','たいようのいし','にじのしずく','にじのしづく','ようせいのふえ','やまびこのふえ','おうごんのつめ','ゆめみるルビー','めざめのこな','オリハルコン','きんのかんむり','さとりのしょ','ルビスのけん','ルビスのけん＋','ゆめのしずく','ゆめみのけん','ちいさなメダル','しのオルゴール','みずでっぽう','てんくうのさとり']);
const norm=s=>typeof s==='string'&&s.length>0&&s.length<=24?s.normalize('NFC'):null;
const isProtected=item=>{const s=norm(item);return !!s&&(blocked.has(s.replace(/カギ/g,'かぎ'))||s.endsWith('オーブ'));};
function restore(raw){const stacks=new Map();if(!Array.isArray(raw))return [];for(const row of raw){const item=norm(row?.item),n=row?.count;if(!item||!Number.isSafeInteger(n)||n<=0)continue;stacks.set(item,Math.min(maxStack,(stacks.get(item)||0)+n));}return [...stacks].map(([item,count])=>({item,count}));}
function receive(bag,item,{allowImportant=false}={}){
 item=norm(item);
 if(!item||!allowImportant&&isProtected(item))return {ok:false,reason:'protected'};
 const stacks=restore(bag),stack=stacks.find(r=>r.item===item);
 if(stack?.count>=maxStack)return {ok:false,reason:'stack-full'};
 if(stack)stack.count++;else stacks.push({item,count:1});
 return {ok:true,bag:stacks};
}
function gear(row){const items=row.items,valid=i=>Number.isInteger(i)&&i>=0&&i<items.length;if(Array.isArray(row.equippedSlots))return [...new Set(row.equippedSlots.filter(valid))];const slots=[];for(const item of row.equipment||[]){const i=items.findIndex((x,k)=>x===item&&!slots.includes(k));if(i>=0)slots.push(i);}return slots;}
function move({bag,party,owner,slot,direction}={}){
 const err=reason=>({ok:false,reason});if(!Array.isArray(party))return err('owner');
 const i=party.findIndex(p=>p?.id===owner),member=party[i];if(i<0||!Array.isArray(member.items))return err('owner');
 if(!Number.isInteger(slot)||slot<0)return err('slot');const stacks=restore(bag),items=member.items.slice(),slots=gear(member);let item,remapped=slots;
 if(direction==='deposit'){item=norm(items[slot]);if(!item)return err('slot');if(slots.includes(slot))return err('equipped');const stack=stacks.find(r=>r.item===item);if(stack?.count===maxStack)return err('stack-full');if(stack)stack.count++;else stacks.push({item,count:1});items.splice(slot,1);remapped=slots.map(n=>n>slot?n-1:n);
 }else if(direction==='withdraw'){const stack=stacks[slot];if(!stack)return err('slot');if(items.length>=capacity)return err('member-full');item=stack.item;items.push(item);if(--stack.count===0)stacks.splice(slot,1);
 }else return err('direction');const next=party.slice();next[i]={...member,items,equippedSlots:remapped,equipment:remapped.map(n=>items[n])};return {ok:true,bag:stacks,party:next,item};
}
function take(bag,item,expectedCount){
 const stacks=restore(bag),index=stacks.findIndex(r=>r.item===item);
 if(index<0||expectedCount!=null&&stacks[index].count!==expectedCount)return {ok:false,reason:'slot'};
 if(--stacks[index].count===0)stacks.splice(index,1);
 return {ok:true,bag:stacks,item};
}
const sortLabel='ふくろせいり';
// Keep both implemented battle items and original equipment/consumables
// normally kept on hand for in-battle effects. This applies to batch packing,
// not an intentional manual move via わたす.
const questKeep=new Set(['きえさりそう']);
const battleKeep=new Set(['てんくうのつるぎ','てんくうのたて','ラミアスのつるぎ','スフィーダのたて','せいれいのしずく','やくそう','きずぐすり','どくけしそう','せかいじゅのは','まんげつそう','けんじゃのいし','ひかりのたま','いのりのゆびわ',
 'ちからのたて','あまぐものつえ','ふぶきのつるぎ','いなずまのけん','いなづまのけん','まふうじのつえ','ねむりのつえ','けんじゃのつえ','ゆうわくのけん','いのちのいし','どくがのこな','まだらくもいと','せいすい','まどうしのつえ','さばきのつえ','いかづちのつえ',
 'さざなみのつえ','らいじんのけん','ふぶきのつるぎ','ゆうわくのけん','おうじゃのけん','くさなぎのけん','いなずまのけん','いなづまのけん','ちからのたて']);
// Sort by the live equipment metadata, so newly introduced equipment also
// belongs to its actual type rather than a guessed suffix. Within each type
// use Japanese name order, with a code-unit tie-break for aliases.
const recovery=new Set(['やくそう','きずぐすり','どくけしそう','まんげつそう','せかいじゅのは','せかいじゅのしずく','まほうのせいすい','けんじゃのいし','せいれいのしずく','いのりのゆびわ','いのちのいし']);
const support=new Set(['キメラのつばさ','せいすい','きえさりそう','どくがのこな','まだらくもいと','すごろくけん','ふくびきけん','ぎんのたてごと']);
const collator=new Intl.Collator('ja');
function sortCategory(item){
 const inventory=g.DQ3FieldInventory,kind=inventory?.iteminfo(item)?.[0];
 if(Number.isInteger(kind)&&kind>=0&&kind<=4)return kind; // ぶき・よろい・たて・かぶと・アクセサリ
 if(recovery.has(item))return 5;
 if(support.has(item))return 6;
 if(g.DQ3FieldStatItems?.lookup(item))return 7;
 if(g.DQ3GrowthBooks?.lookup(item))return 8;
 if(isProtected(item)||inventory?.isNeverDiscard(item))return 10;
 return 9;
}
function sortStacks(bag){
 return restore(bag).sort((a,b)=>sortCategory(a.item)-sortCategory(b.item)||collator.compare(a.item,b.item)||(a.item<b.item?-1:a.item>b.item?1:0));
}
function organize({party=[],bag}={}){
 let rows=Array.isArray(party)?party.slice():[],stacks=restore(bag),moved=0,full=0;
 for(let i=0;i<rows.length;i++){
  for(let slot=0;slot<(rows[i]?.items?.length||0);){
   const item=norm(rows[i].items[slot]);
   if(!item||isProtected(item)||battleKeep.has(item)||questKeep.has(item)||gear(rows[i]).includes(slot)){slot++;continue;}
   const r=move({bag:stacks,party:rows,owner:rows[i].id,slot,direction:'deposit'});
   if(!r.ok){if(r.reason==='stack-full')full++;slot++;continue;}
   rows=r.party;stacks=r.bag;moved++;
  }
 }
 const sorted=sortStacks(stacks),reordered=sorted.some((r,i)=>r.item!==stacks[i].item);
 return {party:rows,bag:sorted,moved,full,reordered};
}
const api=Object.freeze({capacity,maxStack,restore,isProtected,receive,take,move,organize,sortCategory,sortStacks,sortLabel});g.DQ3ReserveBag=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
