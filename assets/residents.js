/* Cell-based actor motion. Source traces and local actor data are kept separate. */
(() => {
 'use strict';
 const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 const opposite={up:'down',down:'up',left:'right',right:'left'};
 function create(rows,canEnter){
   const residents=rows.map((n,i)=>({...n,origin:[n.x,n.y],dir:n.dir||'down',age:Number.isFinite(n.delay)?-n.delay:-i*11,walk:null,choice:0}));
   const occupies=(n,x,y)=>(n.x===x&&n.y===y)||(n.walk?.x===x&&n.walk?.y===y);
   function tick(hero,next,visible=()=>true){
     for(const n of residents){
       if(!visible(n)||n.sleeping||!n.wander&&!n.turn)continue;
       if(n.walk){if(++n.walk.frame>=16){n.x=n.walk.x;n.y=n.walk.y;n.walk=null;}continue;}
       if(Math.abs(n.x-hero.x)>9||Math.abs(n.y-hero.y)>8)continue;
      if(++n.age<(n.interval||42))continue;
       n.age=0;
       const opts=n.order||['down','right','up','left'];
       const dir=opts[n.choice++%opts.length],d=directions[dir];if(!d)continue;
       if(!n.wander){n.dir=dir;continue;}
       const [x,y]=[n.x+d[0],n.y+d[1]],b=n.bounds;
       if(b&&(x<b[0]||x>b[2]||y<b[1]||y>b[3]))continue;
       if(!canEnter(x,y,n)||hero.x===x&&hero.y===y||next?.x===x&&next?.y===y||
          residents.some(k=>k!==n&&visible(k)&&k.solid!==false&&occupies(k,x,y)))continue;
       n.dir=dir;n.walk={x,y,frame:0};
     }
   }
   const view=(visible=()=>true)=>residents.filter(visible).map(n=>{
     const w=n.walk,t=w?w.frame/16:0;
     return {...n,walk:w?{...w}:null,cellX:n.x,cellY:n.y,x:n.x+t*((w?.x??n.x)-n.x),y:n.y+t*((w?.y??n.y)-n.y),
       phase:w?(w.frame<8?1:0):undefined};
   });
   const block=(x,y,visible)=>residents.some(n=>n.solid!==false&&visible(n)&&occupies(n,x,y));
   function face(id,from){const n=residents.find(a=>a.id===id);if(n&&!n.sleeping&&!n.walk&&opposite[from]&&n.turnOnTalk!==false)n.dir=opposite[from];}
   // A water-pistol reaction can clear a traversable adjacent square,
   // but never moves a fixed guard, sleeper, story actor, or shop counter.
   function nudge(id,away,hero,visible=()=>true,blocked=()=>false){
     const n=residents.find(a=>a.id===id);
     if(!n||n.sleeping||n.walk||(!n.wander&&(!n.turn||n.wander===false)))return false;
     for(const dir of [away,...['left','right','up','down'].filter(d=>d!==away)]){
       const d=directions[dir];if(!d)continue;
       const x=n.x+d[0],y=n.y+d[1],b=n.bounds;
       if(x===hero.x&&y===hero.y||b&&(x<b[0]||x>b[2]||y<b[1]||y>b[3])||!canEnter(x,y,n)||blocked(x,y)||residents.some(k=>k!==n&&visible(k)&&k.solid!==false&&occupies(k,x,y)))continue;
       n.x=x;n.y=y;n.dir=dir;n.age=0;return true;
     }
     return false;
   }
   function remove(id){const i=residents.findIndex(a=>a.id===id);if(i<0)return false;residents.splice(i,1);return true;}
   function relocate(id,x,y,dir){
     const n=residents.find(a=>a.id===id);if(!n)return false;
     n.x=x;n.y=y;n.walk=null;n.dir=dir||n.dir;n.age=0;return true;
   }
   return {tick,view,block,face,remove,nudge,relocate};
 }
 globalThis.DQ3Residents={create};
})();
