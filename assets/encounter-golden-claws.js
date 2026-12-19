/* Rev 0A encounter item: research adapter, not registered with any sampler. */
(function(g){
'use strict';
const name='おうごんのつめ',nativeInner=100;
// Pass currently traveling party slots, not the whole Luida roster.
// The native scan does not test HP, conditions, equipment, rank, or quest flags.
function inActiveBags(party){
 return Array.isArray(party)&&party.slice(0,4).some(row=>Array.isArray(row?.items)&&row.items.slice(0,8).includes(name));
}
function applyNativeGate(validGate,party){
 if(!validGate||!inActiveBags(party))return validGate;
 if(!Number.isInteger(validGate.outer)||validGate.outer<0||validGate.outer>256||
    !Number.isInteger(validGate.rate)||validGate.rate<0||validGate.rate>100)
  throw new RangeError('Expected original upper byte outer and inner encounter thresholds');
 return {...validGate,rate:nativeInner};
}
const api=Object.freeze({name,nativeInner,inActiveBags,applyNativeGate});
g.DQ3GoldenClawEncounter=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
