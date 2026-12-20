/* FC DQ IV Japanese Endor poker gameplay; card IDs are 0..52. Browser model, no executable ROM data. */
(function(g){'use strict';
const JOKER=52;
const PAY=Object.freeze([500,100,50,20,8,5,4,2,1]);
const JOB=Object.freeze(['ロイヤルストレートフラッシュ','ファイブカード','ストレートフラッシュ','フォーカード','フルハウス','フラッシュ','ストレート','スリーカード','ツーペア']);
const MAX=999999, CASH_LIMIT=10000;
const rank=id=>id===JOKER?0:(id>>2)+1;
const suit=id=>id===JOKER?-1:id&3;
const strength=id=>id===JOKER?12:id<4?255:(id>>2)-1;
const card=id=>({id,suit:suit(id),rank:rank(id),label:id===JOKER?'ジョーカー':(['A','2','3','4','5','6','7','8','9','10','J','Q','K'][id>>2])});
function evaluate(hand){
  if(!Array.isArray(hand)||hand.length!==5||new Set(hand).size!==5||hand.some(id=>!Number.isInteger(id)||id<0||id>52))throw Error('Invalid poker hand');
  const joker=hand.includes(JOKER), distinct=hand.filter(id=>id!==JOKER);
  const counts=Array.from({length:13},()=>0);
  for(const id of distinct)counts[id>>2]++;
  const occupied=counts.flatMap((n,i)=>n?[i]:[]);
  const flush=distinct.every(id=>suit(id)===suit(distinct[0]));
  const windows=Array.from({length:9},(_,i)=>Array.from({length:5},(_,z)=>i+z)).concat([[9,10,11,12,0]]);
  const straight=occupied.length===distinct.length&&windows.some(w=>occupied.every(n=>w.includes(n)));
  const royal=flush&&straight&&!joker&&counts[0]&&counts[12];
  counts.sort((a,b)=>b-a);
  const [a,b]=counts;
  const best=royal?0:a===4&&joker?1:flush&&straight?2:a+(joker?1:0)>=4?3:
    a===3&&b===2||joker&&a===2&&b===2?4:flush?5:straight?6:a+(joker?1:0)>=3?7:
    !joker&&a===2&&b===2?8:-1;
  return {id:best,multiplier:PAY[best]||0,label:JOB[best]||null};
}
// Native shuffle mutates a 53 card deck using 200 pairs of uniform positions.
function shuffle(deck,rng=Math.random){
  for(let i=0;i<200;i++){
    const x=Math.floor(rng()*53),y=Math.floor(rng()*53);
    [deck[x],deck[y]]=[deck[y],deck[x]];
  }
  return deck;
}
function redraw(deck,holds){
  let p=5;
  for(let i=0;i<5;i++)if(!holds[i]){[deck[i],deck[p]]=[deck[p],deck[i]];p++;}
  return deck.slice(0,5);
}
// FC double-up setup biases which rolls exist, not which of four cards you pick.
// Two random round mod-8 indices bias a harder table; a third privileges one
// candidate when forcing a mid-high dealer. Duplicated indices follow native priority.
function doubleDeck(deck,round,indices,rng=Math.random){
  let x=5;
  function swapUntil(y,lo,hi){
    while(deck[y]<lo||deck[y]>=hi){
      if(x>=53)throw Error('Invalid double-up deck');
      [deck[y],deck[x]]=[deck[x],deck[y]];x++;
    }
  }
  const slot=()=>1+Math.floor(rng()*4);
  const t=round&7;
  if(t===indices[0]||t===indices[1]){
    const outside=y=>{
      while(deck[y]>=4&&deck[y]<36){[deck[y],deck[x]]=[deck[x],deck[y]];x++;}
    };
    outside(0);const p=slot();x++;outside(p);
  }else if(t===indices[2]){
    swapUntil(0,4,16);const p=slot();x++;swapUntil(p,4,12);
  }else{
    swapUntil(0,4,36);
    if(deck.slice(1,5).every(id=>id>=4&&id<36)){
      const p=slot();x++;while(deck[p]>=4&&deck[p]<36){
        [deck[p],deck[x]]=[deck[x],deck[p]];x++;
      }
    }
  }
  return deck.slice(0,5);
}
function compare(reference,pick){
  if(reference===JOKER)return 'lost'; // Native immediate dealer Joker loss.
  const left=strength(reference), right=strength(pick);
  return right>left?'won':right===left?'tie':'lost';
}
function create(opt={}){
  const rng=opt.random||Math.random;
  const cap=Number.isInteger(opt.maxCoins)?Math.max(MAX,Math.min(0xffffff,opt.maxCoins)):MAX;
  const init=Math.floor(rng()*53);
  const deck=Array.from({length:53},(_,i)=>(init+52-i)%53);
  let coins=Math.max(0,Math.min(cap,Math.trunc(opt.coins||0))),previousBet=Math.max(1,Math.min(10,Math.trunc(opt.previousBet||1))),bet=0;
  let phase=opt.skipWelcome?(coins?'wager':'poor'):'welcome',payout=0,collected=0,hand=[],holds=[],selected=0,deal=false,yes=true,handResult=null,round=0,indices=[],picked=null,show=false,outcome=null;
  if(opt.skipWelcome)bet=Math.min(previousBet,coins);
  const stats={hands:Array(9).fill(0),top:0,topTake:0,totalBet:0,totalTake:0};
  const snapshot=()=>({phase,coins,bet,payout,collected,hand:hand.map((id,i)=>phase==='double-pick'&&i>0?null:card(id)),holds:holds.slice(),selected,deal,yes,handResult,round,picked,show,outcome,stats:{...stats,hands:stats.hands.slice()}});
  function chooseWager(){
    phase=coins?'wager':'poor';bet=Math.min(previousBet,coins);
    hand=[];holds=[];selected=0;deal=false;yes=true;handResult=null;round=0;
    indices=[];picked=null;show=false;outcome=null;payout=0;collected=0;
  }
  function collect(){
    const before=coins;
    coins=Math.min(cap,coins+payout);collected=coins-before;
    stats.totalTake+=payout;stats.top=Math.max(stats.top,payout);stats.topTake=Math.max(stats.topTake,payout);
    payout=0;phase='replay';yes=true;
  }
  function newDouble(){
    shuffle(deck,rng);hand=doubleDeck(deck,round,indices,rng);
    selected=1;picked=null;show=false;phase=hand[0]===JOKER?'round-loss':'double-pick';
    if(phase==='round-loss')lose();
  }
  function lose(){stats.top=Math.max(stats.top,payout);phase='round-loss';payout=0;outcome='lost';}
  function acceptBet(){
    coins-=bet;stats.totalBet+=bet;previousBet=bet;phase='hold';selected=0;deal=false;holds=[false,false,false,false,false];payout=0;outcome=null;show=false;handResult=null;round=0;picked=null;
    shuffle(deck,rng);hand=deck.slice(0,5);
  }
  function input(key){
    if(phase==='welcome'){if(key==='a')chooseWager();else if(key==='b')phase='exit';return snapshot();}
    if(phase==='poor'){if(key==='a'||key==='b')phase='exit';return snapshot();}
    if(phase==='wager'){
      if(key==='b'&&opt.allowWagerCancel){phase='exit';return snapshot();}
      if(key==='up'&&bet<coins){bet=Math.min(10,bet+1);if(bet===10)acceptBet();}
      if(key==='down')bet=Math.max(1,bet-1);
      if(key==='a')acceptBet();
    }else if(phase==='hold'){
      if(deal&&['up','left','right'].includes(key))deal=false;
      else if(key==='down')deal=true;
      else if(key==='up')deal=false;
      else if(key==='left')selected=(selected+4)%5;
      else if(key==='right')selected=(selected+1)%5;
      else if(key==='a'||key==='b'){
        if(!deal)holds[selected]=!holds[selected];
        else {hand=redraw(deck,holds);handResult=evaluate(hand);payout=bet*handResult.multiplier;
          if(payout){stats.hands[handResult.id]++;phase='win';yes=true;}else {outcome='lost';phase='round-loss';}}
      }
    }else if(phase==='win'){
      if(key==='a'||key==='b'){phase='double-offer';yes=true;}
    }else if(phase==='double-offer'||phase==='replay'){
      if(key==='left'||key==='up')yes=true;
      else if(key==='right'||key==='down')yes=false;
      else if(key==='a'||key==='b'){
        if(phase==='replay'){if(yes)chooseWager();else phase='exit';}
        else if(!yes)collect();
        else {if(!indices.length)indices=Array.from({length:3},()=>Math.floor(rng()*8));newDouble();}
      }
    }else if(phase==='double-pick'){
      if(key==='left')selected=Math.max(1,selected-1);
      else if(key==='right')selected=Math.min(4,selected+1);
      else if(key==='a'){
        picked=selected;show=true;outcome=compare(hand[0],hand[selected]);
        if(outcome==='tie')phase='round-tie';
        else if(outcome==='lost')lose();
        else {payout*=2;phase='win';round++;}
      }
    }else if(phase==='round-tie'||phase==='round-loss'){
      if(key==='a'||key==='b'){
        if(phase==='round-tie'){round++;newDouble();}
        else {phase='replay';yes=true;}
      }
    }
    if(phase==='double-offer'&&payout>=CASH_LIMIT)collect();
    return snapshot();
  }
  return Object.freeze({input,state:snapshot});
}
const api=Object.freeze({JOKER,PAY,JOB,MAX,CASH_LIMIT,rank,suit,strength,card,evaluate,shuffle,redraw,compare,doubleDeck,create});
if(typeof module==='object'&&module.exports)module.exports=api;
else g.DQ4EndorPoker=api;
})(globalThis);
