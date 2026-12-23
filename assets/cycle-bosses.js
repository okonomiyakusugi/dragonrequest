/* Second-cycle-only affinity profiles and in-world clues. The first cycle is
 * untouched; unfavorable encounters remain winnable. Identity, not vocation,
 * determines the affinity, and a living companion must be present at entry. */
(function(g){'use strict';
const roto=['allstar-1-0','allstar-2-0','allstar-2-1','allstar-2-2'];
const row=(id,label,ids,lines,effect='guard')=>Object.freeze({id,label,ids,lines,effect});
const rows=[
 row('shampane-kandata','カンダタ（とう）',['allstar-4-1'],['おてんばな　おうじょの　こぶしが','ぬすっとの　まもりを　くだく。']),
 row('baharata-kandar','カンダタ（どうくつ）',['allstar-8-1'],['かつて　さんぞくで　あった　おとこは','ぬすっとの　てぐちを　しっておる。']),
 row('orochi-cave','やまたのおろち',['allstar-1-2'],['りゅうの　おうが　そばに　おれば','へびの　ほのおも　おそれは　せぬ。'],'flame'),
 row('samanao-boss-troll','ボストロール',['allstar-2-2'],['けものの　すがたで　くるしんだ','おうじょが　いつわりの　おうを','みやぶるであろう。'],'troll'),
 row('baramos','バラモス',['allstar-4-2'],['まぞくを　ひきいた　まおうなら','バラモスの　まりょくを　おさえよう。'],'magic'),
 row('zoma','まおうのしろ',roto,['ロトのちを　ひく　ものを','まおうのしろに　つれてゆけ。','４つの　やみに　たちむかえる。'],'roto'),
 row('shinryu-summit','しんりゅう',['allstar-1-2'],['てんの　りゅうは　ちの　りゅうを','みとめるで　あろう。']),
 row('grandragon-ice','グランドラゴーン',['allstar-6-1'],['きたえた　からだを　ほこる','たくましき　せんしの　こぶしが','こおりの　りゅうを　うちやぶる。']),
 row('dark-dream-final','ダークドレアム',['allstar-6-0','allstar-6-2'],['まぼろしの　だいちの　ゆうしゃと','あおき　けんしに　えにしが　ある。']),
 row('zoma-abyss','しんゾーマ',roto,['ロトのちを　ひく　ものたちは','ふたたび　やみに　たちむかう。','ひかりと　せいなるけんを　つかえ。'],'roto'),
 row('ancient-guardian-tree','いのちの　まもりて',['allstar-11-0','allstar-11-1','allstar-11-2'],['いのちの　たいじゅに　えにしある','たびびとが　こころを　しずめよう。']),
 row('ancient-guardian-snow','こおりの　まもりて',['allstar-11-0','allstar-11-1','allstar-11-2'],['いのちの　たいじゅに　えにしある','たびびとが　こおりを　とかそう。']),
 row('ancient-guardian-fire','ほのおの　まもりて',['allstar-11-0','allstar-11-1','allstar-11-2'],['いのちの　たいじゅに　えにしある','たびびとが　ほのおを　しずめよう。']),
 row('nizelpha','ニズゼルファ',['allstar-11-0','allstar-11-1','allstar-11-2'],['すぎさりし　ときを　もとめた','ものたちが　やみを　うちやぶる。']),
 row('rift-finis','フィニス',[],['３つの　ことなる　せかいの','なかまを　ともなえば','ときの　ちからに　あらがえよう。'],'three')
];
const alias={'baharata-minions':'baharata-kandar','orochi-jipang':'orochi-cave','zoma-statues':'zoma','king-hydra':'zoma','baramos-bros':'zoma','baramos-zombie':'zoma','grandragon-trial':'grandragon-ice'};
const map=new Map(rows.map(x=>[x.id,x]));
const byId=id=>map.get(alias[id]||id)||null;
const riftSeries=id=>/^rift-boss-(1|2|4|5|6|7|8|9|10|11)$/.exec(id)?.[1];
const profile=id=>{
 const series=riftSeries(id);
 if(series)return row(id,'ときのはざま',g.DQ3Allstars.catalog.filter(x=>x.series===+series).map(x=>x.id),['そのせかいから　きた　なかまは','かつての　てきの　ちからを　しる。']);
 return byId(id);
};
function assess(id,party,cycle){
 if(!(cycle>=2))return null;
 const p=profile(id);if(!p)return null;
 const live=(party||[]).filter(x=>x.hp>0&&x.condition!=='dead');
 const matched=p.effect==='three'?new Set(live.flatMap(a=>g.DQ3Allstars.catalog.filter(b=>b.id===a.id).map(b=>b.series))).size>=3:live.some(x=>p.ids.includes(x.id));
 return {id,matched,effect:p.effect};
}
const scale=(n,f,cap=65535,add=0)=>Number.isFinite(n)?Math.max(0,Math.min(cap,Math.round(n*f+add))):n;
function adjustUnit(u,p,expanded=u?.thirdWorldUnlocked===true){
 if(!p)return u;
 const b={...u},good=p.matched,statCap=expanded?1999:999;
 // Strong without the affinity, still defeatable without a mandatory character.
 for(const [k,f,cap,add] of [['hp',good?1.08:1.65,65535,0],['maxHp',good?1.08:1.65,65535,0],
 ['attack',good?.94:1.22,statCap,0],['defense',good?.74:1.55,statCap,good?0:8],['agility',good?.96:1.10,999,0],
 ['regen',good?.35:1.20,65535,0]])if(Number.isFinite(b[k]))b[k]=scale(b[k],f,cap,add);
 return b;
}
function encounter(e,p){
 if(!p||!e)return e;
 return {...e,groups:e.groups.map(gr=>{
   const expanded=gr.thirdWorldUnlocked===true||gr.members.some(m=>m.thirdWorldUnlocked===true);
   const group=adjustUnit(expanded?{...gr,thirdWorldUnlocked:true}:gr,p,expanded);
   return {...group,members:gr.members.map(m=>{
     // Several FC boss models read member stats directly; preserve both sources.
     const v=expanded?{...m,thirdWorldUnlocked:true}:{...m};
     for(const k of ['attack','defense','agility','regen'])if(v[k]===undefined&&gr[k]!==undefined)v[k]=gr[k];
     return adjustUnit(v,p,expanded||v.thirdWorldUnlocked===true);
   })};
 })};
}
function rules(base,p){
 if(!p)return base;
 const out={...base};
 if(p.effect==='troll')out.regenerate=({foe},r)=>foe.regeneration===3?(p.matched?25:110)+Math.floor(r*12):base?.regenerate?.({foe},r)??0;
 if(p.effect==='flame')out.spellDamage=(q,r)=>q.name==='ほのお'&&q.kind==='breath'?Math.round((30+Math.floor(r*10))*(p.matched?.55:1.35)):base?.spellDamage?.(q,r);
 if(p.effect==='magic'){
   out.spellDamage=(q,r)=>{
    const range=q.name==='メラゾーマ'?[90,120]:q.name==='ほのお'?[75,95]:q.name==='イオナズン'?[55,70]:null;
    return range?Math.floor((range[0]+r*(range[1]-range[0]+1))*(p.matched?.65:1.25)):base?.spellDamage?.(q,r);
   };
   out.regenerate=(q,r)=>Math.round((88+r*25)*(p.matched?.55:1.2));
 }
 return out;
}
g.DQ3CycleBosses=Object.freeze({rows,assess,profile,encounter,rules,adjustUnit,sage:[23,18]});
})(globalThis);
