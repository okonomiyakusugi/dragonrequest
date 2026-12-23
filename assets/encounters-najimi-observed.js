/* Rev0A measured indoor ordinary encounters. Research candidate; engine opt-in only. */
(function(g){'use strict';
 const corpus={"supported":{"1x1":"1x1","2x1":"2x1","3x1":"3x1","4x1":"4x1","5x1":"5x1","6x1":"6x1","7x1":"7x1","8x1":"8x1","4x5":"4x4","4x4":"4x4","1x8":"1x4","6x2":"6x2","6x3":"6x3","3x1+5x1":"3x1+5x1","3x1+3x1":"3x1+3x1","3x1+1x1":"3x1+1x1","1x1+3x1":"1x1+3x1","6x4":"6x4","6x5":"6x5","8x2":"8x2","8x3":"8x3","5x4+4x3":"5x4"},"art":[{"w":28,"h":39,"pal":["#000000","#220edc","#e7d5c4","#f7b400","#ffffff"],"rows":["0000000000100101000000000000","0000000000011010110000000000","0000000000111111111000000000","0000000001111100111100000000","0000001110111110011100000000","0000011111011103301110000000","0000111111011110430100000000","0000111111101011000033000000","0001111111101100333330300000","0001111111101033333333330000","0001111111101033333333333000","0011111111101030333333333000","0011111111101103003333333300","0010111111101103330033333300","0010111111011110033300333330","0001111101011111100333003330","0001110111011111111000330033","0001101110111111111110000003","0000101010111111111111000000","0000110101111111111111000000","0000010101111111111110000000","0000001010010111100100000000","0011110103303000033030000000","1110011000303044403030000000","1001101104040444440404000000","0111011044444444444444000000","1100110444444444444444400000","0001100400400004444444400000","0010004000400000444444420000","0000004000400000444444420000","0000004004400000404444020000","0000004040440000402400220000","0000044400440004022022220000","0004444440404440020222200000","0000444444420002220222200000","0040004444442222222222000000","0404040404002022222000000000","0004044040400002220000000000","0000004040400000000000000000"]},{"w":37,"h":31,"pal":["#000000","#d70a68","#ff6d47","#ffd1c7","#ffffff"],"rows":["0000000000000000002000000000000000000","0000000000000000002000000000000000000","0000000000000000000000000000000000000","0000000000000000002000000000000000000","0000000000000000002000000000000000000","0000000000000000020200000000000000000","0444440000000044022204400000000444440","4000004440000444402044440000444000004","0333330004400444020204440044000333330","0333333330044044022204404400333333330","0033333333304404402044044033333333300","0000333333330440020200440333333330000","0000033303333044422244403333033300000","0000003333033044002004403303333000000","0000000333303040220220403033330000000","0000000003330444022204440333000000000","0000004040004444400044444000404000000","0000040444404400444440044044440400000","0000040444044022044402204404440400000","0000404444044022103012204404444040000","0000404444044402103012044404444040000","0000404444044040033300404404444040000","0000404444403400333330043044444040000","0000440444440333333333330444440440000","0000040444444003303033004444440400000","0000004044400403330333040044404000000","0000030044043030330330303404400300000","0003333003440333003003330443003333000","0030333330303003333333003030333330300","0003030000033300000000033300000303000","0000000000303030000000303030000000000"]},{"w":36,"h":31,"pal":["#000000","#5f0000","#b15400","#bef2ff","#ffe000","#ffffff"],"rows":["000000000000000000000200000000000000","000000000000000020202002020000000000","000000000000000202022020200000000000","000000000000002202020202002220000000","000000000000022020222020220000000000","000000000000020222202222200222000000","000000000000222220222202222000200000","000000000000222222220220220222004400","000440000020202222022202222200040000","000004000202022002222222202202204440","004402200200200330222220222021110000","040021122203003330022222220220011440","004410022103333330222222122210010004","040010012030300302210222012111102200","000001111005055022012222011111020020","000000011030300300102222201111002200","000000000033333011120222220000120020","444000000333330221022222020222222202","404400000333300222222022222020212020","000400000333302202202222202222222202","000440000303002222222222222202220220","000040000033022222222222222222222020","000040000400022222222222222222200202","000044004400022222222222222222222020","000004444002012202222222022201222200","000000000022011122222022111010102200","000000000022100110101110101110010200","000000000002011000000000000001122000","000000000421111100000000001111000400","000000004040100000000000000001204040","000000000400000000000000000000440400"]},{"w":32,"h":24,"pal":["#000000","#0040ff","#220edc","#2eb878","#d70a68","#ffffff"],"rows":["00000000000020000000200000000000","00000000002202000002022000000000","03333000022002000002002200033330","33333330000000200020000003333333","33333333300000200020000033333333","33333333330000444440000333333333","33333444333004444444003344433333","03334424433304444444033442443330","00334222433304044404033422243300","00334222433040504050403422243300","00034424433040550550403442443000","00033444333044000004403344433000","00003333330440101010440333330000","00003333330401111111040333330000","00003333333010505050103333330000","00033333330300000000003333333000","00033333003301020201030033333000","00003300224301522251042200330000","00000034224330105010342243000000","00000333443330011103334433300000","00000033333300000000333333000000","00000003333300000000333330000000","00000333033000000000033033300000","00000330000000000000000003300000"]},{"w":36,"h":41,"pal":["#000000","#75e300","#d70a68","#ff6d47","#ffffff"],"rows":["000002000000000000000000000000000000","000022200000000000000000000000000000","000222200000000000000000000000000000","000222000000000000000000000000000000","002222000001100011000000000000000000","002220000011110100100000000000000000","002220000011001033010000000000000000","002200000010101030010000000000000000","002200000001101033010100000000000000","002200000011111100101110000000000000","002200000101111110010011000000000000","000200011111111111103301000000000000","000220011000011111034430100000330000","000022200100000044034430110000330000","000000222222000000403301100000300330","000033000402204444040011110330300330","033033000044444444404110110333333300","033003033000444444444111101003433000","000333333000044440444011011110443333","330334300004400004441111110104411033","333304001100044444441111111104410000","000044410044400040411011111104410000","000044404444444444441110111004410000","000004044444444444444111114440100000","000004044444444444444111110441100000","000000444444444444444011011000000000","000110444444444444444111101111000000","001040444444444444444101011100000000","001140444444444444444111100011100000","001040444444444444441010011110110000","000144044444444444441101111111111000","033014404444444444411011041011111000","000300040044444441111010411111010000","333333444400111110111110411011110000","330033000000000111111004411111100000","000330000000000000000444111111000000","000000000000000000004444100000000000","000000000000000000000433333330330000","000000000000000000000030033003330000","000000000000000000000003303330000000","000000000000000000000003300330000000"]},{"w":24,"h":16,"pal":["#000000","#00ab00","#75e300","#ffffff"],"rows":["020000000220000000000000","222000000220000000000000","020000000000000200000000","000000000000002220000000","000000200000000200000000","022000000000000000000000","022000000011110000200000","000002000111111300000000","000000001131311330000000","000000011303031133110000","000001111131311111112110","000121110111110111122211","011222111000001111111111","000111121111111111111100","001111222111111111000000","000111111111110000000000"]},{"w":48,"h":40,"pal":["#000000","#525252","#ff6d47","#ffd1c7"],"rows":["000022002222000000000000000000000000222200220000","002200000002220000000000000000000022200000002200","020022200000022000000000000000000220000002220020","002200000220002000000000000000000200022000002200","022020000002002200000000000000002200200000020220","020200030000200200000000000000002002000030002020","200203033030000200000000000000002000030330302002","200003303030000200000000000000002000030303300002","202000330330000000000111111000000000033033000202","002033333301020000001111111100000020103333330200","002000033300020200001011110100002020003330000200","200200000310200201010301103010102002013000002002","200220001002010201011030030110102010200100022002","020002220010012010111101101111010210010022200020","002000000111002011111111111111110200111000000200","020002220101020011111111111111110020101022200020","002200000020201011111111111111110102020000002200","000222002201001101111111111111101100102200222000","000000220011101101111111111111101101110022000000","000000001111101110111111111111011101111100000000","000000101111110111001111111100111011111101000000","000000101111111011111111111111110111111101000000","000000111111111111111111111111111111111111000000","000000111111111111111111111111111111111111000000","000000011111111110111111111111011111111110000000","000000011111111101111111111111101111111110000000","000000001111111020001111111100020111111100000000","000000000011100102220022220022201001110000000000","000000000000011110002202202200011110000000000000","000000000011101111022020020220111101110000000000","000000000111101110220020020022011101111000000000","000000000111101110220201102022011101111000000000","000000001111110111022011110220111011111100000000","000000000111110111100201102001111011111000000000","000000001111111011102011110201110111111100000000","000000001111111111022011110220111111111100000000","000000011111111111022011110220111111111110000000","000000100001111110222011110222011111100001000000","000000333333001110220111111022011100333333000000","000033333300000000000011110000000000003333330000"]},{"w":32,"h":37,"pal":["#000000","#0072a4","#6b47ff","#bc1900","#ff49df","#ffffff"],"rows":["00055500000000000000000000555000","00005050000000000000000005050000","00550505000000000000000050505500","00005505000000000000000050550000","00550050500000000000000505005500","00000500500040000004000500500000","30503055050404000040405055030503","30050305504400400400440550305003","33000030050000333300005003000033","03300330550522333322505503300330","03333030505025233252050503033330","00333300505522233222550500333300","00033303050002233220005030333000","00000033303303333330330333000000","00000003033010533501033030000000","00005550300311055011300305550000","00550005033011111111033050005500","05005050300301100110300305050050","05550003003031011013030030005550","00505503030330100103303030550500","00000030303033033033030303000000","00003300303033333333030300330000","00000003303003333330030330000000","00000000003000000000030000000000","00000000030001111110003000000000","00000000300000111110000300000000","00000000000003000000000000000000","00000000000003333330000000000000","00000000000000333300000000000000","00000000000001000000000000000000","00000000000001111100000000000000","00000000000030111000000000000000","00100001100033000000000000000000","00010011110103330000000000000000","00011111101110300000000000000000","00001111110110000000000000000000","00000011100000000000000000000000"]}],"results":{"1x1":{"groups":[[1,[[112,104,0]]]],"hp":[9]},"2x1":{"groups":[[2,[[105,104,1]]]],"hp":[10]},"3x1":{"groups":[[3,[[108,104,2]]]],"hp":[13]},"4x1":{"groups":[[4,[[112,96,3]]]],"hp":[12]},"5x1":{"groups":[[5,[[108,100,4]]]],"hp":[15]},"6x1":{"groups":[[6,[[112,120,5]]]],"hp":[10]},"7x1":{"groups":[[7,[[104,96,6]]]],"hp":[22]},"8x1":{"groups":[[8,[[112,88,7]]]],"hp":[12]},"4x4":{"groups":[[4,[[48,96,3],[88,96,3],[128,96,3],[168,96,3]]]],"hp":[12,11,11,10]},"1x4":{"groups":[[1,[[48,104,0],[88,104,0],[128,104,0],[168,104,0]]]],"hp":[9,8,9,8]},"6x2":{"groups":[[6,[[96,120,5],[128,120,5]]]],"hp":[10,9]},"6x3":{"groups":[[6,[[80,120,5],[112,120,5],[144,120,5]]]],"hp":[10,9,10]},"3x1+5x1":{"groups":[[3,[[84,104,2]]],[5,[[132,100,4]]]],"hp":[13,14]},"3x1+3x1":{"groups":[[3,[[84,104,2]]],[3,[[132,104,2]]]],"hp":[13,12]},"3x1+1x1":{"groups":[[3,[[92,104,2]]],[1,[[136,104,0]]]],"hp":[13,8]},"1x1+3x1":{"groups":[[1,[[88,104,0]]],[3,[[132,104,2]]]],"hp":[9,12]},"6x4":{"groups":[[6,[[64,120,5],[96,120,5],[128,120,5],[160,120,5]]]],"hp":[10,9,10,9]},"6x5":{"groups":[[6,[[48,120,5],[80,120,5],[112,120,5],[144,120,5],[176,120,5]]]],"hp":[10,9,10,9,10]},"8x2":{"groups":[[8,[[88,88,7],[128,88,7]]]],"hp":[12,11]},"8x3":{"groups":[[8,[[72,88,7],[112,88,7],[152,88,7]]]],"hp":[12,11,11]},"5x4":{"groups":[[5,[[36,100,4],[84,100,4],[132,100,4],[180,100,4]]]],"hp":[15,14,14,13]}}}, stats={"1":{"id":1,"experience":5,"gold":2,"agility":6,"attack":10,"defense":6,"maxHP":9,"level":1,"mp":0,"unlimitedMp":false,"name":"おおがらす"},"2":{"id":2,"experience":7,"gold":2,"agility":5,"attack":12,"defense":8,"maxHP":10,"level":2,"mp":0,"unlimitedMp":false,"name":"いっかくうさぎ"},"3":{"id":3,"experience":8,"gold":3,"agility":6,"attack":13,"defense":8,"maxHP":13,"level":3,"mp":0,"unlimitedMp":false,"name":"おおありくい"},"4":{"id":4,"experience":6,"gold":4,"agility":8,"attack":11,"defense":7,"maxHP":12,"level":3,"mp":12,"unlimitedMp":false,"name":"じんめんちょう"},"5":{"id":5,"experience":11,"gold":3,"agility":7,"attack":14,"defense":8,"maxHP":15,"level":3,"mp":0,"unlimitedMp":false,"name":"フロッガー"},"6":{"id":6,"experience":12,"gold":6,"agility":12,"attack":16,"defense":9,"maxHP":10,"level":4,"mp":0,"unlimitedMp":false,"name":"バブルスライム"},"7":{"id":7,"experience":13,"gold":10,"agility":13,"attack":11,"defense":15,"maxHP":23,"level":4,"mp":10,"unlimitedMp":false,"name":"まほうつかい"},"8":{"id":8,"experience":8,"gold":4,"agility":10,"attack":18,"defense":11,"maxHP":12,"level":4,"mp":0,"unlimitedMp":false,"name":"さそりばち"}};
 const rooms=Object.freeze(Object.fromEntries(Object.entries({
  r60:[67,128,84],r214:[67,128,84],r215:[68,256,84],r216:[null,0,0]
 }).map(([k,v])=>[k,Object.freeze(v)])));
 const lowerRooms=new Set(['']);
 const lowerProfiles=new Set([50,51,52,54,55,57,58,60,61,63]);
 const lowerLand=new Set([1,2,3,4,5,7]);
 const scope=l=>!!(l&&l.enabled!==false&&!l.aboard&&!l.airborne&&!l.flying&&
  (Object.hasOwn(rooms,l.room)));
 const copy=rows=>rows.map(({id,count})=>({id,count}));
 const key=groups=>groups.map(v=>v.id+'x'+v.count).join('+');
 function certify(raw,profile,next,strict=false,loneHeroLead=false){
  const sig=key(raw), k=Object.hasOwn(corpus.supported,sig)?corpus.supported[sig]:undefined, layout=corpus.results[k];
  if(strict&&(layout?.groups.length!==1||!((layout.groups[0][0]===6&&profile===68&&(k==='6x4'||k==='6x5')&&loneHeroLead)||([4,5].includes(layout.groups[0][0])&&layout.groups[0][1].length===4))))return {kind:'unhandled',reason:'unverified-Najimi-action-layout',profile,raw:copy(raw)};
  if(!layout)return {kind:'unhandled',reason:'allocator-layout',profile,raw:copy(raw)};
  const positions={},art={},figures={}; let cursor=0;
  const groups=layout.groups.map(([nativeId,slots],j)=>{
    const id=nativeId+'~'+j, facts=stats[nativeId];
    const members=slots.map(([x,y,palette],n)=>{
     const member=id+':'+n,observed=layout.hp[cursor++];
     // Tower HP initialization takes two calls for each final allocated slot
     // in these two species' native row; discarded fighters consume none.
     const hp=next&&[4,5,6].includes(nativeId)?(next(),facts.maxHP-(((Math.floor(facts.maxHP/4)+1)*next())>>8)):observed;
     if(!facts||!Number.isInteger(hp)||hp<1||hp>facts.maxHP)throw Error('Invalid native encounter data: '+member);
     positions[member]=[x,y];figures[id+','+x+','+y]=palette;
     return {id:member,nativeId,hp,maxHp:facts.maxHP,mp:facts.mp,maxMp:facts.mp};
    });
    art[id]={...corpus.art[slots[0][2]],baseY:slots[0][1]};
    return {...facts,id,nativeId,members};
  });
  const enemyArt={art,drawEnemy(ctx,id,x,y){
    const variant=figures[id+','+x+','+y], s=variant===undefined?art[id]:corpus.art[variant];if(!s)return false;
    for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){
     const n=parseInt(s.rows[j][i],16);if(!n)continue;ctx.fillStyle=s.pal[n];ctx.fillRect(x+i,y+j,1,1);
    }
    return true;
  }};
  return {kind:'battle',profile,raw:copy(raw),encounter:{id:'dungeon-rev0a-'+k,nativeDungeon:true,groups,positions,enemyArt,
   evidence:'原作照合済みの出現編成・配置・初期HP・一部行動。全抽選と戦闘全体の一致は未確認。'}};
 }
 function create(basis=g.DQ3NativeEncounters,{rng=Math.random,strict=false}={}){
  if(typeof basis?.formation!=='function'||typeof rng!=='function')throw TypeError('Native decoder and RNG required');
  const byte=()=>{const r=rng();if(!(r>=0&&r<1))throw RangeError('RNG must be in [0,1)');return Math.floor(r*256);};
  return Object.freeze({step(l){
   if(!scope(l))return {kind:'outside'};
   const field=l.room==='lower';
   const context={...l,room:field?undefined:+l.room.slice(1),world:field||lowerRooms.has(l.room)?'lower':'upper',aboard:false};
   let profile,outer,rate;
   if(field){
    profile=basis.profile?.(context);
    if(!lowerProfiles.has(profile))return {kind:'miss',stage:'no-profile',profile};
    const chosen=basis.gate?.(profile,context);
    if(!chosen)return {kind:'miss',stage:'no-profile',profile};
    ({outer,rate}=chosen);
   }else{
    const [id,outerGate,boost]=rooms[l.room];profile=id;outer=outerGate;
    rate=l.encounterAttractor===true?100:l.encounterBoost===true?boost:10;
   }
   if((l.storyLate&128)||(l.storyBaramos&144)===128)return {kind:'miss',stage:'story-suppressed',profile};
   if(profile===null)return {kind:'miss',stage:'no-profile',profile};
   if(outer<256&&byte()>=outer)return {kind:'miss',stage:'outer',profile};
   if(byte()>=rate)return {kind:'miss',stage:'inner',profile};
   let budget=8192;const limit=Symbol('budget');
   try{
    const raw=basis.formation(profile,context,()=>{if(--budget<0)throw limit;return byte();});
    return raw.length?certify(raw,profile,byte,strict,l.heroLead===true):{kind:'miss',stage:'selection',profile};
   }catch(e){if(e!==limit)throw e;return {kind:'unhandled',reason:'rng-budget',profile};}
  }});
 }
 const paletteChanged=(cachedPalette,rawTile)=>Number.isInteger(cachedPalette)&&cachedPalette>=0&&cachedPalette<=224&&(cachedPalette&31)===0&&Number.isInteger(rawTile)&&rawTile>=0&&rawTile<=255&&((rawTile^cachedPalette)&32)!==0;
 const api=Object.freeze({create,scope,rooms,certify,paletteChanged,certifiedKeys:Object.freeze(Object.keys(corpus.supported))});
 if(typeof module!=='undefined')module.exports=api;
 g.DQ3NajimiObserved=api;
})(globalThis);

(()=>{'use strict';
// Rev0A classes for these three native actors. Independent action selection;
// field restrictions/reservation scheduling are not represented by this table.
const rows=Object.freeze({
 4:Object.freeze({actions:Object.freeze([2,2,2,2,38,2,38,2]),weights:Object.freeze([18,22,26,30,34,38,42,46])}),
 5:Object.freeze({actions:Object.freeze([2,2,1,2,2,2,2,2]),weights:Object.freeze([2,4,6,8,10,12,14,200])}),
 6:Object.freeze({actions:Object.freeze([7,2,5,2,7,5,2,2]),weights:Object.freeze([32,32,32,32,32,32,32,32])})
});
function choose(id,b,rejected=0){
 const row=rows[id];if(!row||!Number.isInteger(b)||b<0||b>255||!Number.isInteger(rejected)||rejected<0||rejected>255)
   throw new RangeError('unsupported Najimi selection');
 if(rejected===255)return null;
 let add=0,div=7,cut=0;
 for(let i=0;i<8;i++)if(rejected&(1<<i))add+=Math.floor(row.weights[i]/div--);
 for(let i=0;i<8;i++){
  if(rejected&(1<<i))continue;
  cut+=row.weights[i]+add;
  if(b<cut||((255^rejected)>>(i+1))===0)return {slot:i,action:row.actions[i]};
 }
 throw new Error('inconsistent action table');
}
function pick(id,draw,eligible){
 let rejected=0;
 for(let i=0;i<8;i++){
  const c=choose(id,draw(),rejected);
  if(eligible(c))return c;
  rejected|=1<<c.slot;
 }
 return null;
}

'use strict';
// Isolated first adapter. Existing generic renderer/turn engine is NOT
// evidence of native event cadence. Do not enable without native field QA.

const active=u=>u.hp>0&&u.condition!=='dead';
const byte=r=>Math.floor(r()*256);
const guardStatus=u=>Number.isInteger(u.battleSleep)||u.battleConfused||['sleep','asleep','confused','paralyzed'].includes(u.condition);
function prepare(encounter,base){
 if(!encounter?.nativeDungeon||encounter.groups?.length!==1||!base?.validate||!base?.cast)return null;
 const g=encounter.groups[0],species=g.nativeId;
 if(!([4,5].includes(species)&&g.members.length===4)&&!(species===6&&[4,5].includes(g.members.length))&&!(species===5&&encounter.nativeForestFrogs===true&&[2,3].includes(g.members.length))&&!(species===4&&encounter.nativeForestButterfly===true&&[2,3].includes(g.members.length)))return null;
 if(!g.members.every(u=>u.nativeId===species))return null;
 const prepared=species===4?{...encounter,groups:[{...g,members:g.members.map(m=>({...m,spells:['manusa']}))}]}:encounter;
 const reservations=new Map();
 function enemyAction({actor,party,rng}){
  if(actor.nativeId!==species||!active(actor)||!party.some(active))return null;
  if(species===5||species===6){return reservations.get(actor.id)??{type:'attack'};}
  const s=pick(species,()=>byte(rng),({action})=>action===2||(
   actor.mp>=4&&!actor.battleSeal&&!actor.spellSilenced&&actor.condition!=='silenced'&&party.some(t=>active(t)&&!t.blinded)
  ));
  return s?.action===38?{type:'spell',id:'manusa'}:{type:'attack'};
 }
 const rules={enemyAction};
 // Native eligibility and effect mask both ignore targets already blinded.
 if(species===4)rules.spells={...base,cast(input){
   if(input.caster?.side==='enemy'&&input.caster.nativeId===4&&input.spellId==='manusa'){
    const groups=input.groups.map(r=>r.id==='party'?{...r,members:r.members.filter(t=>active(t)&&!t.blinded)}:r);
    return base.cast({...input,groups});
   }
   return base.cast(input);
 }};
 if(species===5||species===6)rules.reserveEnemy=({foes,party,rng})=>{
   reservations.clear();
   const hero=party?.[0];
   for(const e of foes)if(e.nativeId===species&&active(e)&&!guardStatus(e)){
    if(species===5){
     const s=pick(5,()=>byte(rng),()=>true);
     reservations.set(e.id,{type:s.action===1?'guard':'attack',absorbs:false});
    }else{
     const s=pick(6,()=>byte(rng),({action})=>action!==7||(hero?.id==='hero'&&hero.level>9));
     reservations.set(e.id,{type:s?.action===7?'flee':s?.action===5?'poison-attack':'attack'});
    }
   }
 };
 // Ordinary hostile ID6 hit after damage; don't run on miss, KO, or existing poison.
 if(species===6)rules.afterPoisonHit=({attacker,target,rng,emit})=>{
   if(attacker.nativeId!==6||target.side!=='party'||target.hp<=0||!['normal','norm',null,undefined].includes(target.condition))return;
   const rawLuck=target.nativeLuck;
   if(!Number.isInteger(rawLuck)||rawLuck<0||rawLuck>(target.thirdWorldUnlocked===true?999:255))return;
   const luck=Math.min(255,rawLuck);
   const threshold=( ((384-luck)>>1)*96 )>>7;
   if(byte(rng)>=threshold)return;
   target.condition='poison';
   emit('effect',{actor:attacker.id,target:target.id,condition:'poison',lines:[target.name+'は　どくに　おかされた！']});
 };
 return {encounter:prepared,rules};
}
globalThis.DQ3NajimiActions=Object.freeze({prepare});
})();
