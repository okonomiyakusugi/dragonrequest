/* Explicit opt-in comparison launcher. Never opens, imports or writes books. */
(function(root){
'use strict';
const groups=Object.freeze([
 ['試験戦闘',[['monster-test','モンスターを えらぶ']]],
 ['進行イベント',[['baharata','バハラタ：誘拐事件の前'],['baharata-minions','バハラタ：こぶん4体戦'],['baharata-kandar','バハラタ：カンダタ戦'],['romaria-crown','ロマリア：王冠を返す'],['portoga-truth','ポルトガ：老人の質問']]],
 ['町・ダンジョン',[['assaram','アッサラーム：武器の値切り'],['assaram-night','アッサラーム：夜の住人'],['isis-door','イシス：鍵で扉を開ける'],['baramos-barrier','バラモス城：バリア床']]],
 ['終盤',[['baramos','バラモス戦の直前'],['giaga','ギアガの大穴'],['zoma','ゾーマ：四連戦の直前'],['zoma-battle','ゾーマ：最終戦に直接入る']]]
]);
const known=new Set(groups.flatMap(([,rows])=>rows.map(r=>r[0])));
function boot(query){
 const opt=new URLSearchParams(query),jump=opt.get('compare');
 return Object.freeze({enabled:opt.get('debug')==='1',id:known.has(jump)?jump:'baharata'});
}
function catalog(raw){
 if(!Array.isArray(raw))return [];
 const used=new Set();
 return raw.filter(x=>x&&typeof x.id==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(x.id)&&x.id!=='constructor'&&x.id!=='prototype'&&
  typeof x.label==='string'&&x.label.length>0&&x.label.length<=100&&typeof x.value==='boolean'&&!used.has(x.id)&&used.add(x.id))
 .map(x=>({id:x.id,label:x.label,value:x.value,group:typeof x.group==='string'&&x.group.length<=45?x.group:'イベントフラグ'}));
}
function mount({game,canvas,initial,onPause,onChange,doc=document}){
 if(!known.has(initial)||!game||typeof game.startDebugScenario!=='function'||typeof game.debugFlags!=='function'||typeof game.debugParty!=='function'||typeof game.debugCatalog!=='function')return null;
 const btn=doc.getElementById('debugOpen'),panel=doc.getElementById('debugPanel'),select=doc.getElementById('debugScenario'),flagRoot=doc.getElementById('debugFlags'),partyRoot=doc.getElementById('debugParty');
 const monsterRoot=doc.getElementById('debugMonsters');
 const launch=doc.getElementById('debugLaunch'),clear=doc.getElementById('debugClear'),close=doc.getElementById('debugClose'),out=doc.getElementById('debugStatus');
 if(![btn,panel,select,flagRoot,partyRoot,launch,clear,close,out].every(Boolean))return null;
 for(const [name,rows] of groups){
  const og=doc.createElement('optgroup');og.label=name;
  for(const [id,label] of rows){const o=doc.createElement('option');o.value=id;o.textContent=label;og.append(o);}
  select.append(og);
 }
 const monsterRows=game.debugMonsters?.()||[];
 const monsterById=new Map(monsterRows.map(row=>[String(row.id),row]));
 let active=initial, applied=Object.create(null), fields=[],partyFields=[],partyApplied=[],opened=false,recipeApplied=[0],monsterFields=[];
 function showMonsters(recipe){
  if(!monsterRoot)return;
  monsterRoot.replaceChildren();
  monsterRoot.hidden=select.value!=='monster-test';
  monsterFields=[];
  if(monsterRoot.hidden)return;
  const box=doc.createElement('fieldset'), title=doc.createElement('legend');
  title.textContent='たたかう モンスター（1〜4体）';box.append(title);
  const hint=doc.createElement('p');
  hint.textContent='FC版139件＋追加19種。追加分はFC風グラフィックの試験用で、能力は仮の値です。';
  box.append(hint);
  if(monsterById.size<139){
   const msg=doc.createElement('p');msg.textContent='モンスターデータを読み込めませんでした。ページを再読み込みしてください。';box.append(msg);monsterRoot.append(box);return;
  }
  for(let i=0;i<4;i++){
   const label=doc.createElement('label'),sel=doc.createElement('select'),empty=doc.createElement('option'),info=doc.createElement('small');
   empty.value='';empty.textContent='なし';sel.append(empty);
   for(const first of [0,20,40,60,80,100,120,...(monsterById.size>139?[139]:[])]){
    const group=doc.createElement('optgroup');group.label=first===139?'追加モンスター（グラフィック試験）':'番号 '+first+'〜'+Math.min(first+19,138);
    for(let id=first;id<=(first===139?monsterById.size-1:Math.min(first+19,138));id++){
     const row=monsterById.get(String(id)),o=doc.createElement('option');o.value=String(id);o.textContent=String(id).padStart(3,'0')+' '+row.name+(row.art?'':'（仮画像）');group.append(o);
    }
    sel.append(group);
   }
   sel.value=recipe[i]==null?'':String(recipe[i]);
   const summarize=()=>{const r=monsterById.get(sel.value);info.textContent=r?'HP '+r.maxHP+' / MP '+(r.unlimitedMp?'∞':r.mp)+' / こうげき '+r.attack+' / しゅび '+r.defense:'';};
   sel.addEventListener('change',summarize);summarize();
   label.append(doc.createTextNode((i+1)+'体目 '),sel,info);box.append(label);monsterFields.push(sel);
  }
  monsterRoot.append(box);
 }
 function getRecipe(){
  const ids=monsterFields.map(s=>s.value).filter(Boolean);
  return ids.length&&ids.every(id=>monsterById.has(id))?ids.map(Number):null;
 }
 const itemFields=[['equipment','そうび',4],['spells','おぼえた　じゅもん',80],['skills','おぼえた　とくぎ',180]];
 const validId=id=>(typeof id==='string'&&id.length>0&&id.length<=60&&id!=='__proto__'&&id!=='constructor'&&id!=='prototype')||Number.isInteger(id)&&id>=0&&id<=65535;
 const optionRows=rows=>Array.isArray(rows)?rows.filter(q=>q&&validId(q.id)&&typeof q.label==='string'&&q.label.length>0&&q.label.length<=100).slice(0,180):[];
 function knownValue(items,id){return items.some(x=>x.id===id);}
 function selectParty(id,saved=[]){
  const c=game.debugCatalog()||{}, jobOptions=optionRows(c.jobs);
  partyRoot.replaceChildren();partyFields=[];
  const rows=game.debugParty(id);
  for(const r of (Array.isArray(rows)?rows.slice(0,4):[])){
   const jobs=jobOptions.filter(x=>r?.id==='hero'||x.id!=='hero');
   if(!r||!validId(r.id)||typeof r.name!=='string'||!knownValue(jobs,r.job)||!Number.isInteger(r.level)||r.level<1||r.level>99)continue;
   const base={id:r.id,job:r.job,level:r.level,masterAll:false};
   for(const [k,,limit] of itemFields)base[k]=[...new Set(Array.isArray(r[k])?r[k].filter(v=>knownValue(optionRows(c[k]),v)):[])].slice(0,limit);
   const v=saved.find(q=>q.id===r.id)||base;
   const group=doc.createElement('fieldset'),legend=doc.createElement('legend');legend.textContent=r.name.slice(0,32);group.append(legend);
   const level=doc.createElement('input'),label=doc.createElement('label');level.type='number';level.min='1';level.max='99';level.step='1';level.value=String(v.level);
   label.append(doc.createTextNode('レベル '),level);group.append(label);
   const job=doc.createElement('select'), jl=doc.createElement('label');
   for(const [i,j] of jobs.entries()){const op=doc.createElement('option');op.value=String(i);op.textContent=j.label;job.append(op);}
   job.value=String(jobs.findIndex(j=>j.id===v.job));jl.append(doc.createTextNode('しょくぎょう '),job);group.append(jl);
   const all=doc.createElement('input'),allLabel=doc.createElement('label'),allNote=doc.createElement('small'),abilityDetails=[];
   all.type='checkbox';all.checked=v.masterAll===true;
   allLabel.append(all,doc.createTextNode(' 全職業 ★8（じゅもん・とくぎも全開放）'));group.append(allLabel);
   allNote.textContent='デバッグ限定。レベル・職業・装備はそのまま、MPは最低255。';group.append(allNote);
   const buckets={};
   for(const [k,name,limit] of itemFields){
    const options=optionRows(c[k]),sub=doc.createElement('details'),heading=doc.createElement('summary');heading.textContent=name;sub.append(heading);
    buckets[k]=options.map(opt=>{const item=doc.createElement('label'),i=doc.createElement('input');i.type='checkbox';i.checked=v[k].includes(opt.id);item.append(i,doc.createTextNode(' '+opt.label+({field:'（フィールド）',battle:'（せんとう）',both:'（りょうほう）'}[opt.context]||'')));sub.append(item);return {id:opt.id,input:i};});
    if(k==='skills')for(const opt of optionRows(c.unavailableSkills)){
      const note=doc.createElement('p');note.textContent=opt.label;sub.append(note);
    }
    group.append(sub);if(k!=='equipment')abilityDetails.push(sub);
   }
   const sync=()=>{for(const section of abilityDetails)section.hidden=all.checked;};
   all.addEventListener('change',sync);sync();
   partyFields.push({base,level,job,jobs,buckets,all,sync});partyRoot.append(group);
  }
  if(partyFields.length>1){
   const action=doc.createElement('button');action.type='button';action.textContent='全員を 全職業★8 にする';
   action.addEventListener('click',()=>{for(const row of partyFields){row.all.checked=true;row.sync();}});
   partyRoot.prepend(action);
  }
 }
 function partyValues(){
  const out=[];
  for(const {base,level,job,jobs,buckets,all} of partyFields){
   const lv=Number(level.value),j=jobs[+job.value]?.id;
   if(!Number.isInteger(lv)||lv<1||lv>99||!validId(j))return null;
   const v={id:base.id,job:j,level:lv,masterAll:all.checked};
   for(const [k,,limit] of itemFields){v[k]=buckets[k].filter(x=>x.input.checked).map(x=>x.id);if(v[k].length>limit)return null;}
   const same=!v.masterAll&&v.job===base.job&&v.level===base.level&&itemFields.every(([k])=>v[k].length===base[k].length&&v[k].every(x=>base[k].includes(x)));
   if(!same)out.push(v);
  }
  return out;
 }
 const label=id=>groups.flatMap(g=>g[1]).find(r=>r[0]===id)?.[1]||'';
 function rebuild(defaults=false){
  flagRoot.replaceChildren();fields=[];
  const testing=select.value==='monster-test';
  flagRoot.hidden=testing;
  showMonsters(!defaults&&select.value===active?recipeApplied:[0]);
  const rows=catalog(game.debugFlags(select.value));
  const sections=new Map();
  for(const r of rows){
   let group=sections.get(r.group);
   if(!group){group=doc.createElement('fieldset');const title=doc.createElement('legend');title.textContent=r.group;group.append(title);flagRoot.append(group);sections.set(r.group,group);}
   const row=doc.createElement('label'), input=doc.createElement('input');input.type='checkbox';
   input.checked=!defaults&&select.value===active&&Object.hasOwn(applied,r.id)?applied[r.id]:r.value;
   row.append(input,doc.createTextNode(' '+r.label));group.append(row);fields.push({input,row:r});
  }
  selectParty(select.value,!defaults&&select.value===active?partyApplied:[]);
  if(!rows.length){const msg=doc.createElement('p');msg.textContent='この場面に切り替えられるフラグはありません。';flagRoot.append(msg);}
 }
 function open(){
  if(opened)return;opened=true;onPause?.();game.pause?.(true);panel.hidden=false;btn.setAttribute('aria-expanded','true');
  select.value=active;rebuild();out.textContent='';select.focus();
 }
 function dismiss(){
  if(!opened)return;opened=false;panel.hidden=true;btn.setAttribute('aria-expanded','false');game.pause?.(false);canvas.focus({preventScroll:true});
 }
 function start(id,values,party=[],recipe=[0]){
  if(!known.has(id))return false;
  const flags=Object.create(null),allowed=new Set(catalog(game.debugFlags(id)).map(x=>x.id));
  for(const k of Object.keys(values||{}))if(allowed.has(k)&&typeof values[k]==='boolean')flags[k]=values[k];
  onPause?.();
  if(game.startDebugScenario(id,flags,party,recipe)!==true){out.textContent='この比較場面を開始できませんでした。';return false;}
  active=id;applied=flags;partyApplied=party;
  if(id==='monster-test')recipeApplied=recipe.slice();
  const title=id==='monster-test'?'試験戦闘（未照合）｜'+recipe.map(i=>monsterById.get(String(i))?.name).filter(Boolean).join('・'):label(id);
  onChange?.(game.state(),id,title);return true;
 }
 select.addEventListener('change',()=>{rebuild();out.textContent='';});
 launch.addEventListener('click',()=>{
  const v=Object.create(null);for(const {input,row} of fields)if(input.checked!==row.value)v[row.id]=input.checked;
  const party=partyValues();if(!party){out.textContent='レベルは1〜99です。そうびは4点まで選べます。';return;}
  const recipe=select.value==='monster-test'?getRecipe():[0];
  if(!recipe){out.textContent='モンスターを1体以上選んでください。';return;}
  if(start(select.value,v,party,recipe))dismiss();
 });
 clear.addEventListener('click',()=>{rebuild(true);out.textContent='初期値に戻しました。「この条件で開始」で再開します。';});
 close.addEventListener('click',dismiss);btn.addEventListener('click',()=>opened?dismiss():open());
 doc.addEventListener('keydown',e=>{
  if(e.key==='F2'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){opened?dismiss():open();}return;}
  if(!opened)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss();return;}
  if(e.key==='Tab'){
   const f=[...panel.querySelectorAll('button:not([disabled]),select:not([disabled]),input:not([disabled]),a[href],summary')].filter(x=>!x.getClientRects||x.getClientRects().length>0);
   if(f.length&&((e.shiftKey&&doc.activeElement===f[0])||(!e.shiftKey&&doc.activeElement===f.at(-1))||!panel.contains(doc.activeElement))){
    e.preventDefault();(e.shiftKey?f.at(-1):f[0]).focus();
   }
  }
  // Leave native control keyboard semantics intact, but stop gameplay listeners.
  e.stopPropagation();
 },true);
 btn.hidden=false;select.value=initial;
 return Object.freeze({open,restart:()=>start(active,applied,partyApplied,recipeApplied),start});
}
const api=Object.freeze({boot,catalog,mount,groups});
root.DQ3DebugMenu=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
