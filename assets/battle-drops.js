/* JP FC Rev0A monster drop records. No ROM needed by the game. */
((g)=>{'use strict';
 const records=Object.freeze([814,813,810,556,836,810,818,828,789,765,810,556,818,810,28,805,810,388,781,827,818,772,797,835,388,788,69,20,342,84,765,780,811,492,788,797,828,836,317,805,925,789,38,781,453,341,845,836,77,771,764,68,878,923,7,101,796,3,804,388,694,770,292,836,868,765,805,413,558,318,764,260,828,867,820,615,301,46,845,787,692,85,525,836,804,516,166,685,764,846,788,805,12,165,286,533,349,53,126,118,686,232,421,765,812,76,684,924,588,318,486,110,598,765,404,805,772,108,485,149,524,182,846,109,780,525,765,485,117,429,486,158,607,527,527,7,7,7,7]),names=Object.freeze({"0":"ひのきのぼう","1":"こんぼう","2":"どうのつるぎ","3":"せいなるナイフ","4":"てつのやり","5":"てつのオノ","6":"はがねのつるぎ","8":"どくばり","9":"てつのつめ","10":"とげのむち","12":"くさりがま","13":"らいじんのけん","14":"ふぶきのつるぎ","15":"まじんのオノ","18":"さざなみのつえ","19":"はかいのつるぎ","20":"もろはのつるぎ","22":"ゆうわくのけん","29":"くさなぎのけん","32":"ぬののふく","35":"はでなふく","36":"てつのよろい","37":"はがねのよろい","39":"みかわしのふく","42":"ぬいぐるみ","43":"ぶとうぎ","48":"たびびとのふく","50":"まほうのビキニ","51":"こうらのよろい","52":"だいちのよろい","53":"ドラゴンメイル","56":"かわのたて","60":"なげきのたて","61":"せいどうのたて","64":"てつかぶと","65":"ふしぎなぼうし","66":"ふこうのかぶと","69":"かわのぼうし","73":"しあわせのくつ","74":"おうごんのつめ","75":"ほしふるうでわ","76":"さとりのしょ","85":"いのちのいし","86":"きえさりそう","95":"ちからのたね","96":"すばやさのたね","97":"スタミナのたね","98":"ラックのたね","99":"かしこさのたね","100":"いのちのきのみ","101":"やくそう","102":"どくけしそう","103":"せいすい","104":"キメラのつばさ","105":"せかいじゅのは","108":"まんげつそう","109":"みずでっぽう","115":"どくがのこな"});
 function fromName(name){
  let result=null;
  for(const [id,v] of (g.DQ3DebugMonsterFacts||[]).entries()){
   if(v?.[0]===name){if(result!==null)return null;result=id;}
  }
  return result;
 }
 function describe(id){
  if(!Number.isInteger(id)||!Object.hasOwn(records,id))return null;
  const row=records[id],rate=row&7,itemId=row>>3,item=names[itemId];
  if(!item||itemId===29)return null; // Kusanagi belongs to its dedicated story path.
  return {monsterId:id,itemId,item,rate,oneIn:rate===0?1:rate===7?2048:4<<rate};
 }
 function roll(id,draw){
  const data=describe(id);if(!data)return null;
  const {rate,itemId,item}=data;
  const byte=()=>{const n=draw();if(!Number.isInteger(n)||n<0||n>255)throw new RangeError('Invalid drop RNG byte');return n;};
  if(rate&&(rate===7?(byte()!==0||byte()>=32):byte()>=(64>>rate)))return null;
  return {monsterId:id,itemId,item};
 }
 function select(foes,events,draw){
  const indexed=new Map(foes.map(a=>[a.id,a]));
  for(let i=events.length-1;i>=0;i--){
   const e=events[i];if(e.type!=='knockout')continue;
   const a=indexed.get(e.actor);if(!a||a.fled||a.battleNoReward||a.hp>0)continue;
   if(a.battleSpectacle)return null;
   const added=g.DQ3AncientFoes?.get(a.name);
   const out=added?g.DQ3AncientFoes.drop(a.name,draw):roll(a.monsterRecordId??a.nativeId??fromName(a.name),draw);
   return out?{...out,monsterName:a.name,multiple:foes.filter(a=>!a.fled&&!a.battleNoReward).length>1}:null;
  }
  return null;
 }
 g.DQ3NativeDrops=Object.freeze({roll,select,describe,records,fromName});
})(globalThis);
