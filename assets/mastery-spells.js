/* Optional DQ6-style mastery spells; add to the FC level book, never replace it. */
((g)=>{'use strict';
const freeze=rows=>Object.freeze(rows.map(Object.freeze));
const SPELLS=Object.freeze({
 mage:freeze([
  ['メラミ','ラリホー'],['ギラ','マヌーサ'],['ベギラマ','ルーラ'],['メダパニ','ルカナン'],
  ['イオラ','リレミト'],['ヒャダルコ','マホトラ','ラナルータ'],['ラリホーマ'],['ベギラゴン','マホカンタ']
 ]),
 cleric:freeze([
  ['ニフラム','ホイミ'],['バギ','キアリー'],['マホトーン','スカラ'],['ベホイミ','キアリク'],
  ['ザキ','スクルト'],['バギマ'],['ザラキ','ベホマ'],['ザオラル']
 ])
});
const SUPPLEMENT=Object.freeze({
 zenithian:freeze([['ホーリフレア'],[],['セレスヒール'],[],['ギガホーリー'],[],['セレスガード'],[]]),
 hero:freeze([[],['ザオ'],['デイン','ライデイン'],['ギガデイン']]),
 'vocation-hero':freeze([['アストロン'],['ザオ'],['デイン','ライデイン'],['ギガデイン']]),
 mage:freeze([[],[],[],['マホリー'],[],[],[],['メラガイアー','マヒャデドス','マダンテ']]),
 cleric:freeze([[],[],['ザオ'],[],['ベホイム','マジックバリア'],[],[],['バギムーチョ']]),
 sage:freeze([[],['ドルマ'],['ザオ'],['マホリー','ドルクマ'],['ベホイム'],['ドルモーア','ラナルータ'],['マジックバリア'],['ドルマドン','イオグランデ']]),
 paladin:freeze([[],[],[],[],['マジックバリア']]),
 'liquid-metal':freeze([[],[],[],[],[],[],[],['マダンテ']])
});
function rank(job,wins){return g.DQ3JobMastery?.info(job,wins)?.rank??1;}
function rows(actor,{includeUnsupported=false,known}={}){
 if(!actor)return [];
 const core=g.DQ3BattleSpells, special=g.DQ3SpecialSpells, field=g.DQ3FieldSpells;
 const defined=known??(name=>Object.values(core?.catalog||{}).some(s=>s.name===name)||special?.entries?.some(s=>s[1]===name)||Object.values(field?.catalog||{}).some(s=>s[0]===name||s.name===name));
 const names=[];
 for(const job of ['mage','cleric']){
  const wins=actor.masteryWins?.[job]??0;
  if(actor.job!==job&&!Object.hasOwn(actor.masteryWins||{},job))continue;
  for(const name of SPELLS[job].slice(0,rank(job,wins)).flat()){
   if(includeUnsupported||defined(name))names.push(name);
  }
 }
 for(const [job,rows] of Object.entries(SUPPLEMENT)){
  const wins=actor.masteryWins?.[job]??0;
  if(actor.job!==job&&!Object.hasOwn(actor.masteryWins||{},job))continue;
  for(const name of rows.slice(0,rank(job,wins)).flat())if(includeUnsupported||defined(name))names.push(name);
 }
 return [...new Set(names)];
}
function book(actor,fc=[],opts){
 if(!actor)return [];
 const labels=[...new Set([...fc,...(actor.retainedSpells||[]),...(actor.careerSpells||[]),...rows(actor,opts)])];
 return g.DQ3BattleSpells?.sortKnownNames?.(labels,actor)??labels;
}
function newlyLearned(actor,opts){
 if(!actor||!Object.hasOwn(SPELLS,actor.job)&&!Object.hasOwn(SUPPLEMENT,actor.job))return [];
 const before=new Set(rows(actor,opts)),job=actor.job;
 return rows({...actor,masteryWins:{...actor.masteryWins,[job]:(actor.masteryWins?.[job]??0)+1}},opts).filter(name=>!before.has(name)&&!actor.retainedSpells?.includes(name)&&!actor.careerSpells?.includes(name));
}
const api=Object.freeze({tables:SPELLS,supplement:SUPPLEMENT,rows,book,newlyLearned});
g.DQ3MasterySpells=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
