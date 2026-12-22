/* FC stat items are consumed by the owner, not passed to a target prompt.
 * The browser uses PRNG bits for the measured +1..3 range; the FC uses parity + carry. */
(function(g){'use strict';
const items=Object.freeze({
 'ちからのたね': ['str','ちから',0],
 'すばやさのたね': ['agi','すばやさ',1],
 'スタミナのたね': ['vit','たいりょく',2],
 'かしこさのたね': ['int','かしこさ',3],
 'ラックのたね': ['luck','うんのよさ',4],
 'いのちのきのみ': ['maxHp','さいだいＨＰ',5],
 'ふしぎなきのみ': ['maxMp','さいだいＭＰ',6]
});
function lookup(name){return Object.hasOwn(items,name)?items[name]:null;}
function roll(name,rng=Math.random){
 const spec=lookup(name);if(!spec)return null;
 const r=Math.max(0,Math.min(255,Math.floor((Number(rng())||0)*256)));
 return name==='ふしぎなきのみ'?2+(r&1):name==='いのちのきのみ'?2+(r&3):1+(r&1)+((r>>1)&1);
}
const value=(key,base,delta,expanded=false)=>expanded?Math.max(key==='maxHp'?1:0,Math.min(key==='maxHp'?9999:999,(base||0)+delta)):['maxHp','maxMp'].includes(key)?Math.max(key==='maxHp'?1:0,((base||0)+delta)&65535):((base||0)+delta)&255;
const fields=['str','agi','vit','int','luck','maxHp','maxMp'];
function restore(v){
 const out={};for(const k of fields)if(Number.isInteger(v?.[k])&&Math.abs(v[k])<=65535)out[k]=v[k];return out;
}
function caps(base,v,expanded=false){
 const d=restore(v);return base.map((n,i)=>fields[i]&&(d[fields[i]]||expanded)?value(fields[i],n,d[fields[i]]||0,expanded):n);
}
// Optional registration preview uses the existing FC initial profiles.
function registrationProfile(base,mods){
 const bonus=Object.fromEntries(fields.slice(0,5).map(k=>[k,Math.max(0,Math.min(18,Math.floor(Number(mods[k])||0)))]));
 const s={...base.stats};
 for(const k of fields.slice(0,5))s[k]=Math.min(255,s[k]+bonus[k]);
 s.attack+=s.str-base.stats.str;
 s.defense+=Math.floor(s.agi/2)-Math.floor(base.stats.agi/2);
 s.hp=s.maxHp+=2*(s.vit-base.stats.vit);
 if(base.stats.maxMp>0)s.mp=s.maxMp+=2*(s.int-base.stats.int);
 return {...base,stats:s};
}
const api=Object.freeze({lookup,roll,value,restore,caps,registrationProfile});g.DQ3FieldStatItems=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
