/* One collectible per species. Reward milestones are cumulative, never spend medals. */
(function(g){
'use strict';
const bossNames=['カンダタ','やまたのおろち','ボストロール','バラモス','キングヒドラ','バラモスブロス','バラモスゾンビ','ゾーマ','しんりゅう','グランドラゴーン','ダークドレアム','しんゾーマ','にくしみのこころ','せいなるきょぞう'];
const key=name=>typeof name==='string'?name.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[\s　・]/g,''):'';
const bossKeys=new Set(bossNames.map(key));
const prizes=Object.freeze([
 [2,'とげのむち'],[3,'かわのドレス'],[5,'ガーターベルト'],[8,'やいばのブーメラン'],[12,'シルバートレイ'],[15,'いのりのゆびわ'],
 [20,'ちからのゆびわ'],[23,'インテリめがね'],[27,'はやてのリング'],[30,'ふっかつのつえ'],[35,'パワーベルト'],[40,'はやてのベスト'],
 [50,'ドラゴンテイル'],[60,'しのびのふく'],[65,'ほのおのブーメラン'],[70,'しっぷうのバンダナ'],[75,'バスターウィップ'],
 [80,'ドラゴンクロウ'],[85,'せいぎのそろばん'],[90,'ドラゴンローブ'],[95,'しんぴのビキニ'],[100,'めがみのたて'],[105,'グリンガムのむち'],[110,'そうてんのトーガ'],
 [150,'メダルりつ２ばい'],[180,'まもののまもり'],[200,'せかいのころも'],[205,'まものはかせ']
].map(Object.freeze));
// Stable species keys survive reordering and spelling corrections in old saves.
const displayNames={
 'バりイドドッグ':'バリイドドッグ','アントべア':'アントベア','べホマスライム':'ベホマスライム',
 'べビーサタン':'ベビーサタン','エりミネーター':'エリミネーター','デッドぺッカー':'デッドペッカー',
 'マりンスライム':'マリンスライム','へルコンドル':'ヘルコンドル','グりズりー':'グリズリー',
 'スライムべス':'スライムベス','マクロべータ':'マクロベータ','ライオンへッド':'ライオンヘッド',
 'ダースりカント':'ダースリカント'
};
const storyOrder=['カンダタこぶん','カンダタ','やまたのおろち','ボストロール','バラモス','キングヒドラ','バラモスブロス','バラモスゾンビ','ゾーマ'];
const muOrder=[1,6,7,10,4,5,9,2,8,11];
const memories=['やぼうのきし','おごりのきし','かいこんのきし','ぼうきゃくのあくま','ぜつぼうのきし'];
// Display order only. Stable normalized names remain the saved collection keys.
const addedOrder=Object.freeze({
 proto:['ゴーレム','いしにんぎょう','ミステリドール','メタルハンター','メタルドラゴン','キラーマジンガ','デスマシーン','プロト・シャドウ','バズズプライム','モノリス・タイタン','ゲノム・プライム','じげんりゅう','ドラゴロード・オリジン','シドー・オリジン','バラモス・オリジン','ゾーマ・オリジン'],
 ancient:['キングスライム','メタルキング','まどうし','ようじゅつし','まどうしゅうと','ワイトキング','どぐうせんし','デビルアーマー','マジックアーマー','サイクロプス','アトラス','シルバーデビル','デビルロード','バズズ','メカバーン','クロノス・ドラゴン','エンシェント・シャドウ','エンシェント・キメラ'],
 late:['ゴールデンスライム','プラチナキング','スライムオリジン','ガイアゴーレム','アカシック・ドール','オリハルコン・ハンター','キラーカイザー','オメガマシン','アストラル・ドラゴン','エンペラー・アーマー','アルケイン・ソーサラー','アビス・チェスト','えでんのいひつ','タイタン・ギガンテス','エンペラー・バズズ','ゲノムロード','ジェノシドー','エンペラー・ドラゴロード','ジェネシス・シドー','インペリアル・バラモス','エンシェント・ゾーマ']
});
function addedInEra(era){
 const pool=(g.DQ3AncientFoes?.pool||[]).filter(m=>m.era===era);
 const order=new Map((addedOrder[era]||[]).map((n,i)=>[key(n),i]));
 return pool.slice().sort((a,b)=>(order.get(key(a.name))??Number.MAX_SAFE_INTEGER)-(order.get(key(b.name))??Number.MAX_SAFE_INTEGER)||a.tier-b.tier);
}

function catalog(){
 const found=new Map(),native=new Map(),R=g.DQ3RiftRealms;
 const add=(name,section)=>{const k=key(name);if(!k||k==='おるてが'||found.has(k))return;
   found.set(k,{...(native.get(k)||{key:k,name}),section});};
 for(const [id,r] of (g.DQ3DebugMonsterFacts||[]).entries()){
   const name=r?.[0],k=key(name);if(!k||k==='おるてが'||native.has(k))continue;
   native.set(k,{key:k,name:displayNames[name]||name,id});
 }
 const story=new Set(storyOrder.map(key));
 for(const r of native.values())if(!story.has(r.key))add(r.name,'fc');
 for(const name of storyOrder)add(name,'story');
 for(const name of g.DQ3HiddenTower?.bookNames||[])if(key(name)!==key('しんりゅう'))add(name,'tower');
 add('しんりゅう','tower');
 if(g.DQ3WorldTree?.guardianName)add(g.DQ3WorldTree.guardianName,'tower');
 for(const name of g.DQ3IceCave?.bookNames||[])if(!['グランドラゴーン','ダークドレアム'].includes(name))add(name,'ice');
 for(const name of ['グランドラゴーン','ダークドレアム',...(g.DQ3ZomaAbyss?.bookNames||[])])add(name,'ice');
 for(const m of addedInEra('proto'))add(m.name,'primordial');
 for(const n of g.DQ3TimeGuard?.names||[])add(n,'primordial');
 for(const n of g.DQ3Nizelpha?.bookNames||[])add(n,'primordial');
 for(const m of addedInEra('ancient'))add(m.name,'mu');
 add('はじまりのかげ','mu');
 for(const n of muOrder){const d=R?.muPlan.find(p=>p.series===n);if(d)add(d.boss+'のかげ','mu');}
 for(const name of memories)add(name,'memory');
 for(const d of R?.defs||[]){for(const f of d.foes)add(f.name,'history');add(d.boss.name,'history');}
 for(const name of R?.names||[])if(name!=='フィニス')add(name,'history');
 for(const m of addedInEra('late'))add(m.name,'history');
 if(R?.names.includes('フィニス'))add('フィニス','final');
 // Keep ordinary encounters first, followed by fixed story encounters in
 // campaign order. Do not reuse the medal reward boss set for presentation:
 // the original Kandar henchman is story-only, and new variants remain
 // ordinary even if their names refer to famous bosses.
 const fixed=new Set([...storyOrder,...bossNames,'はじまりのかげ',...memories,
   ...(R?.muPlan||[]).map(m=>m.boss+'のかげ'),...(R?.defs||[]).map(d=>d.boss.name),'フィニス'].map(key));
 const isFixed=([k,r])=>fixed.has(k)&&!g.DQ3AncientFoes?.get(r.name);
 const entries=[...found.entries()];
 return new Map([...entries.filter(v=>!isFixed(v)),...entries.filter(isFixed)]);
}
function restore(src){
 const clean=rows=>Object.fromEntries(Object.entries(rows&&typeof rows==='object'?rows:{}).slice(0,512)
   .filter(([k,v])=>/^[ぁ-ゖーa-z0-9-]{1,36}$/u.test(k)&&typeof v==='string'&&v.length>0&&v.length<=24).map(([k,v])=>k===key('せいなるもんばん')?[key('せいなるきょぞう'),'せいなるきょぞう']:k===key('ニズゼルファ')?[key('にくしみのこころ'),'にくしみのこころ']:[k,k===key('しんゾーマ')?'しんゾーマ':v]));
 const seen=clean(src?.seen),owned=clean(src?.owned);
 return {seen:{...seen,...owned},owned,claimed:[...new Set((Array.isArray(src?.claimed)?src.claimed:[]).filter(n=>prizes.some(([i])=>i===n)))]};
}
function plan(before,groups,story,rng=Math.random){
 const saved=restore(before),names=catalog(),seen=new Map(),earned=[];
 const chance=medalRate(saved);
 for(const gr of groups||[])for(const enemy of gr?.members||[]){
   if(g.DQ3Nizelpha?.armIds.includes(gr.id))continue;
   if(enemy.hp>0||enemy.fled||enemy.battleSpectacle||enemy.shadowMinion||(!story&&enemy.battleNoReward))continue;
   const name=gr.name||enemy.name,k=key(name);
   if(!k||seen.has(k)||k==='おるてが'||!/^[ぁ-ゖーa-z0-9-]{1,36}$/u.test(k))continue;
   const known=names.get(k);
   // Some story battles use older native ID numbering. Names are stable.
   const boss=bossKeys.has(k)||!!story&& !/こぶん|みならい/.test(k);
   const canonical=known?.name||name;
   seen.set(k,canonical);
   if(!Object.hasOwn(saved.owned,k)&&(boss||rng()<chance))earned.push({key:k,name:canonical});
 }
 return {seen:Object.fromEntries(seen),earned};
}
function apply(before,out){
 const a=restore(before);
 if(!out)return a;
 return restore({seen:{...a.seen,...out.seen},owned:{...a.owned,...Object.fromEntries(out.earned.map(v=>[v.key,v.name]))},claimed:a.claimed});
}
// Ordinary saves record these victories independently of the collection.
function recoverBossMedals(data,q,rotoTitle=false){
 const out=restore(data),earned=[];
 const bits=(field,mask)=>Number.isInteger(q?.[field])&&!!(q[field]&mask);
 if(q?.crownVictory===true||[4,5].includes(q?.baharataStage)||bits('f60ba',128))earned.push('カンダタ');
 if(q?.orochiCaveWon===true||q?.orochiRevealed===true||q?.orochiDawnPending===true||q?.orochiInjured===true)earned.push('やまたのおろち');
 if(bits('f60cd',32))earned.push('ボストロール');
 if(bits('f60cb',128))earned.push('バラモス');
 // Waves won occupy the high bits; a nonzero low step counter alone is not a victory.
 if(bits('f60c4',224))earned.push('だいまじん');
 const late=[
   [1,'キングヒドラ'],[2,'バラモスブロス'],[4,'バラモスゾンビ'],[128,'ゾーマ']
 ];
 const stage=q?.f60c5===192?128:q?.f60c5;
 const position=late.findIndex(([value])=>value===stage);
 // The original ending seals only the title in the last adventure book.
 // That title certifies the mandatory final four victories even after the
 // encounter flags revert to the last pre-ending normal save.
 if(rotoTitle===true)for(const [,name] of late)earned.push(name);
 else for(let i=0;i<=position;i++)earned.push(late[i][1]);
 if(q?.shinryuWins>0)earned.push('しんりゅう');
 if(q?.grandragonWon===true)earned.push('グランドラゴーン');
 if(q?.dreamBest>0)earned.push('ダークドレアム');
 for(const d of g.DQ3ThirdTrials?.defs||[])if(g.DQ3ThirdTrials.done(q,d))earned.push(d.boss);
 const R=g.DQ3RiftRealms;
 if(R){const m=R.muState(q);
   for(const d of R.muPlan)if(m.muMidbossWins&R.muBit(d.series))earned.push(d.boss+'のかげ');
   if(m.muWatchShadowWon)earned.push('はじまりのかげ');
 }
 for(const [i,d] of (g.DQ3TimeVaults?.memories||[]).entries())if(g.DQ3TimeVaults.memoryWon(q,d))earned.push(memories[i]);
 if(q?.abyssZomaBest>0)earned.push('しんゾーマ');
 if(q?.nizelphaBest>0&&g.DQ3Nizelpha?.ready(q))earned.push('にくしみのこころ');
 for(const d of g.DQ3RiftRealms?.defs||[])if(g.DQ3RiftRealms.won(q,d))earned.push(d.boss.name);
 if(q?.finisBest>0)earned.push('フィニス');
 if(g.DQ3WorldTree?.guardianWon(q))earned.push(g.DQ3WorldTree.guardianName);
 const known=catalog();
 for(const name of earned){
   const k=key(name),label=out.owned[k]||known.get(k)?.name||name;
   out.owned[k]=label;out.seen[k]=label;
 }
 return out;
}
// Use only the canonical species list for the completion count. Unknown
// legacy keys remain in the save, but cannot inflate progress or block 100%.
function bookRows(data){
 const q=restore(data);
 return [...catalog().values()].map(r=>({...r,seen:Object.hasOwn(q.seen,r.key),owned:Object.hasOwn(q.owned,r.key)}));
}
const completePrize=205;
function progress(data){
 const rows=bookRows(data);
 return {owned:rows.filter(r=>r.owned).length,seen:rows.filter(r=>r.seen).length,total:rows.length};
}
const requiresItem=n=>n!==150&&n!==completePrize;
const title=data=>restore(data).claimed.includes(completePrize)?'まものはかせ':'';
const medalRate=data=>restore(data).claimed.includes(150)?.50:.25;
function readyPrize(data,n){
 const row=prizes.find(([i])=>n===i);if(!row)return false;
 const p=progress(data);
 return n===completePrize?p.total>=completePrize&&p.owned===p.total:p.owned>=n;
}
function claim(data,n,item){
 const record=restore(data);
 if(record.claimed.includes(n)||!prizes.some(([i,name])=>i===n&&name===item)||!readyPrize(record,n))return null;
 return {...record,claimed:[...record.claimed,n]};
}
function prizeNotice(n,item){
 return n===150?'メダルが　でやすくなった！':n===completePrize?'まものはかせの　しょうごう！':item+'を　もらった！';
}
const digits=n=>String(n).replace(/[0-9]/g,d=>'０１２３４５６７８９'[+d]);
const PAGE=6;
// Default FC-profile encounter regions derived from the current world and room tables.
const bookLocations=Object.freeze({"0":["ちかつうろ",14],"1":["ナジミのとう",7],"2":["ちかつうろ",8],"3":["ナジミのとう",6],"4":["ナジミのとう",14],"5":["ナジミのとう",7],"6":["ナジミのとう",7],"7":["いざないのどうくつ",12],"8":["いざないのどうくつ",7],"9":["ガルナのとう",26],"10":["いざないのどうくつ",1],"11":["いざないのどうくつ",12],"12":["ロマリアのせきしょしゅうへん",5],"13":["いざないのどうくつ",9],"14":["シャンパーニのとう",8],"15":["カザーブしゅうへん",9],"16":["シャンパーニのとう",7],"17":["シャンパーニのとう",9],"18":["シャンパーニのとう",12],"19":["シャンパーニのとう",7],"20":["シャンパーニのとう",12],"21":["りゅうのじょおうのしろしゅうへん",9],"22":["ちていのみずうみ",16],"23":["ちていのみずうみ",6],"24":["ピラミッド",10],"25":["ちていのみずうみ",11],"26":["ちていのみずうみ",8],"27":["ちきゅうのへそ",18],"28":["ちきゅうのへそ",14],"29":["ピラミッド",5],"30":["アッサラームしゅうへん",7],"31":["ピラミッド",2],"32":["ピラミッド",8],"33":["ちきゅうのへそ",12],"34":["ポルトガしゅうへん",4],"35":["ピラミッド",9],"36":["ピラミッド",3],"37":["ちきゅうのへそ",11],"38":["ちきゅうのへそ",13],"39":["バハラタしゅうへん",10],"40":["バハラタのとうぞくのアジト",8],"41":["ノルドのどうくつしゅうへん",8],"42":["ちきゅうのへそ",7],"43":["サマンオサみなみのどうくつ",9],"44":["ガルナのとう",6],"45":["バハラタのとうぞくのアジト",3],"46":["バラモスのしろ",2],"47":["ちきゅうのへそ",6],"48":["ガルナのとう",6],"49":["ちきゅうのへそ",23],"50":["テドンしゅうへん",6],"51":["バハラタのとうぞくのアジト",6],"52":["ちきゅうのへそ",6],"53":["ジパングのどうくつ",9],"55":["アープのとう",1],"56":["ガルナのとう",1],"57":["ムオルしゅうへん",9],"58":["ガルナのとう",11],"59":["アープのとう",10],"60":["ちきゅうのへそ",8],"61":["ムオルしゅうへん",9],"62":["ちきゅうのへそ",12],"63":["うみ",6],"64":["ゆうれいせん",3],"65":["うみ",1],"66":["うみ",1],"67":["ゆうれいせん",6],"68":["ゆうれいせん",5],"69":["アープのとう",11],"70":["ジパングのどうくつ",9],"71":["やまたのおろちのすみか",15],"72":["アープのとう",8],"73":["ガルナのとう",19],"74":["アープのとう",7],"75":["アープのとう",11],"76":["アープのとう",11],"77":["りゅうのじょおうのしろしゅうへん",4],"78":["やまたのおろちのすみか",2],"79":["スーしゅうへん",12],"80":["りゅうのじょおうのしろしゅうへん",14],"81":["サマンオサのどうくつ",2],"82":["グリンラッドしゅうへん",5],"83":["ドムドーラしゅうへん",6],"84":["ラーのどうくつしゅうへん",4],"85":["サマンオサのどうくつ",5],"86":["ルビスのとう",11],"87":["りゅうのじょおうのしろしゅうへん",11],"88":["りゅうのじょおうのしろしゅうへん",10],"89":["サマンオサのどうくつ",4],"90":["いわやまのどうくつ",6],"91":["バラモスのしろ",7],"92":["ネクロゴンドのどうくつ",5],"93":["ネクロゴンドのどうくつ",7],"94":["いわやまのどうくつ",2],"95":["ネクロゴンドのどうくつ",10],"96":["ゆうれいせん",3],"97":["サマンオサのどうくつ",3],"99":["ネクロゴンドのどうくつ",11],"100":["ネクロゴンドのどうくつ",5],"102":["バラモスのしろ",8],"103":["ゾーマのしろ",11],"104":["ドムドーラしゅうへん",8],"105":["ルビスのとう",15],"106":["ルビスのとう",5],"107":["ゾーマのしろ",6],"108":["ルビスのとう",19],"109":["マイラしゅうへん",11],"110":["ネクロゴンドのどうくつ",3],"111":["ドムドーラしゅうへん",7],"112":["ゾーマのしろ",6],"113":["マイラしゅうへん",7],"114":["アレフガルドのうみ",1],"115":["アレフガルドのうみ",1],"116":["いわやまのどうくつ",7],"117":["ゾーマのしろ",1],"118":["ルビスのとう",1],"119":["ゾーマのしろ",7],"120":["ルビスのとう",4],"121":["ルビスのとう",6],"122":["ゾーマのしろ",4],"123":["ゾーマのしろ",4],"124":["ゾーマのしろ",4],"125":["ゾーマのしろ",1],"126":["ゾーマのしろ",1],"127":["ゾーマのしろ",1],"128":["ゾーマのしろ",1]});
function bookArea(row){
 const added=g.DQ3AncientFoes?.get(row?.name);if(added)return added.area;
 const bossAreas={'ひとくいばこ':'ピラミッドほか','ミミック':'ルビスのとうほか','カンダタこぶん':'シャンパーニのとうほか','やまたのおろち':'ジパングほか','バラモス':'バラモスのしろ','ゾーマ':'ゾーマのしろ','しんりゅう':'なぞのとう','グランドラゴーン':'こおりのどうくつ','カンダタ':'シャンパーニのとうほか','ボストロール':'サマンオサほか','キングヒドラ':'ゾーマのしろほか','バラモスブロス':'ゾーマのしろほか','バラモスゾンビ':'ゾーマのしろほか'};
 if(bossAreas[row?.name])return bossAreas[row.name];
 const a=bookLocations[row?.id];
 const k=key(row?.name),places=[];
 const add=p=>{if(p&&!places.includes(p))places.push(p);};
 if(a)add(a[0]);
 const hiddenContains=d=>d.enemies?.some(n=>key(typeof n==='number'?g.DQ3DebugMonsterFacts?.[n]?.[0]:n)===k);
 for(const d of g.DQ3HiddenCave?.sections||[])if(d.id?.startsWith('mystery')&&hiddenContains(d))add('なぞのどうくつ');
 if(Number.isInteger(row?.id)&&(row.id===108||Object.values(g.DQ3ThirdWorld?.recipes||{}).some(deck=>deck.some(formation=>formation.includes(row.id)))))add('プロトン');
 for(const d of g.DQ3ThirdTrials?.defs||[])if(key(d.boss)===k||d.monsters.some(n=>key(n)===k))add(d.name.replace(/　/g,''));
 const R=g.DQ3RiftRealms,shadow=R?.muPlan.find(d=>key(d.boss+'のかげ')===k);
 if(shadow)add(shadow.series===11?'ムーていこく':shadow.series===6?'ヤマトのどうくつ':shadow.series===2?'きたのほこら':R.muSites.find(d=>d.id===shadow.site)?.title.replace(/　/g,''));
 if(g.DQ3HiddenTower?.bookNames.some(n=>key(n)===k))add('なぞのとう');
 if(k===key('ダークドレアム'))add('むげんのさいだん');
 else if((g.DQ3HiddenCave?.sections||[]).some(d=>d.id?.startsWith('ice')&&d.id!=='iceBridge'&&hiddenContains(d)))add('こおりのどうくつ');
 for(const d of g.DQ3RiftRealms?.defs||[])if(key(d.boss.name)===k||d.foes.some(f=>key(f.name)===k))add(d.title);
 const memoryId=({'やぼうのきし':'mu','おごりのきし':'atlantis','かいこんのきし':'samanao','ぼうきゃくのあくま':'dharma','ぜつぼうのきし':'relay'})[k];
 if(memoryId)add(g.DQ3TimeVaults?.memories.find(m=>m.id===memoryId)?.name);
 if(k===key('しんゾーマ'))add('やみのさんちょう');
 if(k===key('にくしみのこころ'))add('やみのしんでん');
 if(k===key('フィニス'))add('ときのさいはて');
 if(k===key('はじまりのかげ'))add('みはりのとう');
 if(k===key('ときのもんばん')){add('プロトン');add('ときのはざま');}
 if(k===key(g.DQ3WorldTree?.guardianName))add('せかいじゅ');
 return places.length?places[0]+((places.length>1||a?.[1]>1)?'ほか':''):null;
}
function bookDrop(row){
 const name=row?.name,k=key(name);
 const added=g.DQ3AncientFoes?.describe(name);if(added)return added;
 if(k===key('やまたのおろち'))return {item:'くさなぎのけん',oneIn:1,story:true};
 if(k&&k===key(g.DQ3WorldTree?.guardianName))return {item:g.DQ3WorldTree.sword,oneIn:1,story:true};
 // Ordinary encounters alone consult the FC drop table. Boss-only IDs
 // and new story foes must not advertise unreachable raw table entries.
 if(!Number.isInteger(row?.id)||row.id>=129)return null;
 return g.DQ3NativeDrops?.describe(row.id)||null;
}

const dreamArt=r=>r?.key===key('ダークドレアム')?g.DQ3ArenaExArt?.['dark-dream']:r?.key===key('しんゾーマ')?g.DQ3ZomaAbyss?.portrait():r?.key===key('にくしみのこころ')?g.DQ3Nizelpha?.portrait():g.DQ3RiftRealms?.portrait(r?.name)??g.DQ3TimeGuard?.portrait(r?.name)??g.DQ3WorldTree?.guardianPortrait(r?.name)??null;
const bookPortrait=r=>g.DQ3AncientFoes?.portrait(r?.name)??g.DQ3DebugMonsters?.portrait(r.id)??g.DQ3GbcMedalArt?.preview(r.key)??g.DQ3GbcMedalArt?.portrait(r.key)??dreamArt(r)??null;

function panel({getData,onClose,onClaim,kind='book',onSound=()=>{}}){
 let row=0,note='',cache=null,last=null,detail=false,gold=false;
 const rowsFor=()=>{
   const data=getData();
   if(cache&&data===last)return cache;
   last=data;
   const q=restore(data),book=bookRows(q),p=progress(q);
   const rows=kind==='book'?book:prizes.map(([n,item])=>{
     const claimed=q.claimed.includes(n),ready=readyPrize(q,n);
     return {n,item:ready||claimed?item:'？？？？',claimed,ready};
   });
   return cache={rows,owned:p.owned,total:p.total,title:title(q)};
 };
 const normalArt=r=>r?.seen?bookPortrait(r):null;
 // Unique species absent from the GBC source: derive a circular gold medal
 // from its actual campaign battle sprite, never label it original GBC art.
 const derived=new Map();
 const goldArt=r=>{
   if(!r?.owned)return null;
   const native=g.DQ3GbcMedalArt?.get(r.key);
   if(native)return native;
   if(derived.has(r.key))return derived.get(r.key);
   const src=normalArt(r);if(!src)return null;
   const pal=[null,'#503000','#ac7c00','#f8b800','#f8d878'];
   const sw=src.w,sh=src.rows.length,scale=Math.min(32/sw,32/sh,1);
   const dw=Math.max(1,Math.round(sw*scale)),dh=Math.max(1,Math.round(sh*scale));
   const ox=(46-dw)>>1,oy=(46-dh)>>1;
   const colors=src.pal.map((c,i)=>{
     if(!i||!c)return 0;
     const v=parseInt(c.slice(1),16),light=((v>>16)*3+((v>>8)&255)*6+(v&255))/10;
     return light<60?1:light<140?2:light<205?3:4;
   });
   const sample=(x,y)=>{
     if(x<0||y<0||x>=dw||y>=dh)return 0;
     return parseInt(src.rows[Math.min(sh-1,Math.floor(y*sh/dh))][Math.min(sw-1,Math.floor(x*sw/dw))],16)||0;
   };
   let rows=Array.from({length:46},(_,y)=>Array.from({length:46},(_,x)=>{
     const d=Math.hypot(x-22.5,y-22.5);
     if(d>22.8)return 0;
     if(d>21.6)return 1;
     if(d>20.4)return x+y<45?4:2;
     if(d>19.3)return 3;
     if(d>18.5)return 1;
     if(x>=ox&&x<ox+dw&&y>=oy&&y<oy+dh){
       const sx=x-ox,sy=y-oy,v=sample(sx,sy);
       if(v){
         if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>!sample(sx+dx,sy+dy)))return 1;
         if(colors[v])return colors[v];
       }
     }
     return 3;
   }).join(''));
   const out={rows,w:46,h:46,pal,origin:'custom-battle'};
   derived.set(r.key,out);return out;
 };
 const artSize=(r,src,gold)=>{
   const medalFit=Math.min(3,176/src.w,112/src.rows.length);
   const base=gold?(medalFit>=1?Math.floor(medalFit):medalFit):r.key===key('しんゾーマ')?96/src.w:
     [key('しんりゅう'),key('グランドラゴーン')].includes(r.key)?2:
     r.key===key('ダークドレアム')?(src.scale||1):1;
   const fit=Math.min(base,176/src.w,128/src.rows.length);
   return {w:Math.max(1,Math.floor(src.w*fit)),h:Math.max(1,Math.floor(src.rows.length*fit))};
 };
 const status=()=>{
   const {rows,owned,total,title}=rowsFor();
   const pages=Math.max(1,Math.ceil(rows.length/PAGE)),page=Math.min(pages-1,Math.floor(row/PAGE));
   return {kind,row,page,pages,rows:rows.slice(page*PAGE,(page+1)*PAGE),count:rows.length,owned,total,title,note,
     ...(detail&&kind==='book'?{detail:{name:rows[row].name,view:gold?'medal':'monster',canToggle:!!goldArt(rows[row]),owned:rows[row].owned,drop:bookDrop(rows[row]),area:bookArea(rows[row]),medalOrigin:goldArt(rows[row])?.origin??null}}:{})};
 };
 function input(k){
   const v=status();
   const selected=v.rows[row-v.page*PAGE];
   if(detail&&kind==='book'){
     if(k==='b'){detail=false;gold=false;onSound('cancel');}
     else if(k==='left'||k==='right'){
       // The detail browser follows the same canonical order as the list.
       // Unseen entries remain hidden, just as when selecting them with A.
       const {rows}=rowsFor(),step=k==='right'?1:-1;
       for(let distance=1;distance<rows.length;distance++){
         const next=(row+step*distance+rows.length)%rows.length;
         if(!rows[next].seen)continue;
         row=next;
         if(gold&&!goldArt(rows[row]))gold=false;
         onSound('cursor');break;
       }
     }
     else if(k==='a'&&goldArt(selected)){gold=!gold;onSound('confirm');}
     return;
   }
   if(k==='b'){onSound('cancel');onClose();return;}
   if(k==='a'&&kind==='book'){
     if(selected?.seen){detail=true;gold=false;note='';onSound('confirm');}
     return;
   }
   if(k==='right'||k==='left')row=((v.page+v.pages+(k==='right'?1:-1))%v.pages)*PAGE;
   else if(k==='up'||k==='down')row=Math.max(v.page*PAGE,Math.min(v.count-1,(v.page+1)*PAGE-1,row+(k==='down'?1:-1)));
   else if(k==='a'&&kind==='king'){
     const r=v.rows[row-v.page*PAGE];if(!r)return;
     if(r.claimed)note='もう　わたしたぞ。';
     else if(!r.ready)note='メダルが　たりぬようじゃ。';
     else if(onClaim(r.n,r.item)){note=prizeNotice(r.n,r.item);onSound('confirm');}
     else note='にもつに　あきを　つくるのじゃ。';
     return;
   }else return;
   note='';if(row!==v.row)onSound('cursor');
 }
 function draw(ctx,h){
   const v=status(),first=v.page*PAGE;
   if(v.detail){
     const r=v.rows[row-first],source=gold?goldArt(r):normalArt(r);
     h.windowBox(24,24,208,192,r.name);
     if(!gold)h.text('ばしょ：'+(v.detail.area||'ふめい'),40,40);
     const drop=v.detail.drop;
     if(!gold){const item=drop?.item||'なし';h.text('おとす：'+item,40,56);}
     else h.text('きんいろの　メダルえ',40,56);
     if(source){
       const sh=source.rows.length,sw=source.w,{w:dw,h:dh}=artSize(r,source,gold);
       const ox=Math.floor((256-dw)/2),oy=64+Math.floor((128-dh)/2);
       // One canvas pixel per native battle pixel, except bosses drawn at a
       // documented larger battle size. Only downsample to prevent clipping.
       for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){
         const i=parseInt(source.rows[Math.floor(y*sh/dh)]?.[Math.floor(x*sw/dw)],16);
         if(i&&source.pal[i]){ctx.fillStyle=source.pal[i];ctx.fillRect(ox+x,oy+y,1,1);}
       }
     }else h.text('すがたは　じゅんびちゅう',48,120);
     if(!gold&&drop&&!drop.story){h.text(drop.oneIn===1?'かならず':'１／'+digits(drop.oneIn),40,200);h.text(v.detail.canToggle?'A きりかえ':'B もどる',144,200);}
     else if(v.detail.canToggle)h.text('A きりかえ  B もどる',40,200);
     else {
       h.text(r.owned?'メダルえ　じゅんびちゅう':'メダルなし',40,200);
       h.text('B もどる',168,200);
     }
     return;
   }
   h.windowBox(24,56,208,152,kind==='book'?'モンスターずかん':'メダルおう');
   h.pageCounter?.(216,56,v.page,v.pages);
   h.text(kind==='book'?'かいしゅうりつ '+digits(v.total?Math.floor(v.owned*100/v.total):0)+'％':'あつめたメダル '+digits(v.owned)+'まい',40,72);
   if(kind==='book'){h.text(v.title||'A すがた',40,88);h.text(digits(v.owned)+'／'+digits(v.total),168,88);}
   else h.text('まいすう　けいひん',40,88);
   v.rows.forEach((r,i)=>{
     const y=104+i*16;
     if(kind==='book'){
       h.text(r.seen?r.name:'？？？？？？',48,y);
       if(r.owned)h.text('あり',184,y);
     }else {
       h.text((r.n===completePrize?'ぜんぶ':digits(r.n).padStart(3,'　')),48,y);
       h.text(r.item,80,y);
       if(r.claimed)h.text('すみ',200,y);
     }
     if(i+first===v.row)h.cursor(32,y);
   });
   if(v.note){h.windowBox(16,208,224,32);h.text(v.note,32,224);}
 }
 return {input,draw,view:status};
}
// Separate ordinary small medals from the species collection. One ultra-rare
// drop opportunity per defeated enemy, at most one extra item per fight, and
// never overwrite an ordinary monster drop.
const smallName='ちいさなメダル',smallRate=4096;
const smallCount=x=>Number.isSafeInteger(x)&&x>=0?Math.min(x,999999):0;
function rollSmall(defeated,rng=Math.random){
 if(!Number.isSafeInteger(defeated)||defeated<=0)return null;
 for(let i=0;i<Math.min(32,defeated);i++)if(rng()<1/smallRate)return {item:smallName,rare:true};
 return null;
}
function smallTurnIn(party,bag){
 const inv=g.DQ3FieldInventory,reserve=g.DQ3ReserveBag;
 if(!inv||!reserve)return null;
 let count=0;
 const rows=(party||[]).map(row=>{let next={...row,items:[...(row.items||[])]};for(let i=next.items.length-1;i>=0;i--)if(next.items[i]===smallName){next=inv.removeBagSlot(next,i);count++;}return next;});
 const stacks=reserve.restore(bag);const held=stacks.find(row=>row.item===smallName)?.count||0;
 count+=held;return {count,party:rows,bag:stacks.filter(row=>row.item!==smallName)};
}
g.DQ3MonsterMedals=Object.freeze({key,prizes,restore,plan,apply,progress,readyPrize,claim,requiresItem,title,medalRate,recoverBossMedals,bookRows,bookDrop,bookArea,bookPortrait,panel,smallName,smallRate,smallCount,rollSmall,smallTurnIn});
})(globalThis);
