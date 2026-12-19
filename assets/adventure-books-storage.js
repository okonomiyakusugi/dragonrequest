/* Isolated candidate adapter; the caller owns active-book selection and UI. */
(function(g){
'use strict';
const legacyKey='aliahan-dev-v04:luida';
const supported=Object.freeze([1,2,3]);
const key=slot=>supported.includes(slot)?slot===1?legacyKey:legacyKey+':book-'+slot:null;
function create({storage=()=>g.localStorage,decode}) {
 if(typeof decode!=='function')throw new TypeError('decode');
 function inspect(slot) {
  const target=key(slot);
  if(!target)return {state:'invalid-slot',slot};
  try {
   const store=storage();if(!store)return {state:'unavailable',slot};
   const raw=store.getItem(target);
   if(raw==null)return {state:'empty',slot};
   try {
    const data=decode(raw);
    if(data)return {state:'ready',slot,raw,data};
   }catch{}
   return {state:'corrupt',slot,raw};
  }catch{return {state:'unavailable',slot};}
 }
 function write(slot,record,expectedRaw) {
  if(!key(slot))return false;
  try {
   const raw=JSON.stringify(record);if(!decode(raw))return false;
   const store=storage(),old=store?.getItem(key(slot))??null;
   // Fail closed for missing storage/explicit predecessor, corrupt bytes,
   // or a same-tab modification different from the caller's predecessor.
   if(old!==expectedRaw||(old!==null&&!decode(old)))return false;
   store.setItem(key(slot),raw);
   return true;
  }catch{return false;}
 }
 function prepareCopy(source) {
  const book=inspect(source);
  if(book.state!=='ready')return null;
  let copied=false;
  return dest=>{
   if(copied||!key(dest)||dest===source)return false;
   try{
    const store=storage();
    if(!store||store.getItem(key(source))!==book.raw||store.getItem(key(dest))!==null)return false;
    store.setItem(key(dest),book.raw);
    copied=true;return true;
   }catch{return false;}
  };
 }
 function seal(slot,expectedRaw) {
  const state=inspect(slot);
  if(state.state!=='ready'||(expectedRaw!==undefined&&state.raw!==expectedRaw)||state.data.rotoTitle===true)return null;
  const {data,raw}=state;
  let attempted=false;
  return ()=> {
   if(attempted)return false;attempted=true;
   return write(slot,{...data,rotoTitle:true},raw);
  };
 }
 return Object.freeze({inspect,list:()=>supported.map(inspect),write,seal,prepareCopy});
}
const api=Object.freeze({create,key,supported,legacyKey});
g.DQ3AdventureBookStorage=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
