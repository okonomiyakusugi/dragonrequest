/* FC Rev0A enemy facts. Index by native monster ID (0..138).
 * Levels: low six bits of first byte in each 23-byte record in bank 0.
 * MP: initial $0510 captured from the native battle allocator for each ID.
 * 255 is the original unlimited-MP sentinel, not a normal maximum. */
(()=>{'use strict';
const levels=Object.freeze([1,1,2,3,3,3,4,4,4,4,4,4,5,6,6,7,6,8,8,9,9,9,10,10,10,10,10,11,11,11,11,11,12,12,13,13,13,14,14,14,16,15,15,14,17,16,30,18,19,23,21,17,19,22,25,24,18,19,25,20,21,20,21,18,18,20,22,21,21,23,23,16,23,18,23,23,25,32,24,22,12,30,24,38,25,29,32,26,27,29,36,25,33,33,16,28,35,31,34,34,34,63,37,42,63,35,38,38,24,36,35,38,40,39,36,38,39,43,42,43,30,41,41,41,42,43,44,44,45,46,63,63,63,63,63,63,63,63,63]);
const mp=Object.freeze([0,0,0,0,12,0,0,10,0,255,0,20,0,25,30,30,0,0,18,0,0,20,4,0,0,9,4,0,4,30,0,255,0,30,10,0,30,10,10,5,10,0,0,255,12,0,255,6,12,12,3,0,0,22,0,6,0,15,0,12,24,8,0,4,0,5,0,0,12,28,0,0,0,0,0,16,5,0,0,18,100,18,0,0,0,0,20,4,0,20,15,0,0,18,255,24,0,18,10,0,20,12,0,0,0,0,30,255,255,5,30,12,0,0,12,0,0,0,24,100,53,48,0,27,0,21,0,50,31,0,255,0,255,255,255,27,0,0,0]);
const has=id=>Number.isInteger(id)&&id>=0&&id<levels.length;
const get=id=>has(id)?{level:levels[id],mp:mp[id],unlimitedMp:mp[id]===255}:null;
const maxLevel=ids=>Array.isArray(ids)&&ids.length&&ids.every(has)?Math.max(...ids.map(id=>levels[id])):null;
const api=Object.freeze({levels,mp,get,maxLevel});
globalThis.DQ3_ENEMY_NATIVE_STATS=api;
if(typeof module!=='undefined')module.exports=api;
})();
