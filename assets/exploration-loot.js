/* Optional exploration prizes in the original extension maps.
 * The chest is drawn over its existing floor; native collision and display planes
 * remain untouched. The claim is stored on the adventure book's quest state. */
(()=>{'use strict';
const records=[
 {"room":"riftFirst","x":10,"y":9,"item":"いのちのきのみ","id":"rift-corridor-1"},
 {"room":"riftSecond","x":14,"y":9,"item":"まほうのせいすい","id":"rift-corridor-2"},
 {"room":"riftRealm1","x":14,"y":23,"item":"ちからのたね","id":"realm429-1-1"},
 {"room":"riftRealm1","x":15,"y":2,"item":"せかいじゅのは","id":"realm429-1-2"},
 {"room":"riftRealm2","x":1,"y":31,"item":"いのりのゆびわ","id":"realm429-2-1"},
 {"room":"riftRealm2","x":10,"y":1,"item":"ちいさなメダル","id":"realm429-2-2"},
 {"room":"riftRealm4","x":10,"y":1,"item":"ラックのたね","id":"realm429-4-1"},
 {"room":"riftRealm4","x":8,"y":4,"item":"せかいじゅのは","id":"realm429-4-2"},
 {"room":"riftRealm5","x":14,"y":29,"item":"せかいじゅのは","id":"realm429-5-1"},
 {"room":"riftRealm5","x":13,"y":33,"item":"ふしぎなきのみ","id":"realm429-5-2"},
 {"room":"riftRealm6","x":29,"y":17,"item":"まほうのせいすい","id":"realm429-6-1"},
 {"room":"riftRealm6","x":26,"y":19,"item":"すばやさのたね","id":"realm429-6-2"},
 {"room":"riftRealm7","x":3,"y":1,"item":"いのりのゆびわ","id":"realm429-7-1"},
 {"room":"riftRealm7","x":13,"y":9,"item":"せかいじゅのは","id":"realm429-7-2"},
 {"room":"riftRealm8","x":8,"y":18,"item":"いのちのきのみ","id":"realm429-8-1"},
 {"room":"riftRealm8","x":5,"y":20,"item":"ちいさなメダル","id":"realm429-8-2"},
 {"room":"riftRealm9","x":2,"y":5,"item":"ふしぎなきのみ","id":"realm429-9-1"},
 {"room":"riftRealm9","x":4,"y":8,"item":"せかいじゅのは","id":"realm429-9-2"},
 {"room":"riftRealm10","x":6,"y":1,"item":"ちからのたね","id":"realm429-10-1"},
 {"room":"riftRealm10","x":3,"y":3,"item":"いのりのゆびわ","id":"realm429-10-2"},
 {"room":"riftRealm11","x":4,"y":10,"item":"せかいじゅのは","id":"realm429-11-1"},
 {"room":"riftRealm11","x":1,"y":8,"item":"ふしぎなきのみ","id":"realm429-11-2"},
 {"room":"ancientTrial-tree-1","x":22,"y":16,"item":"いのちのきのみ","id":"trial429-tree-1"},
 {"room":"ancientTrial-tree-2","x":1,"y":13,"item":"ちいさなメダル","id":"trial429-tree-2"},
 {"room":"ancientTrial-snow-1","x":21,"y":7,"item":"すばやさのたね","id":"trial429-snow-1"},
 {"room":"ancientTrial-snow-2","x":28,"y":10,"item":"せかいじゅのは","id":"trial429-snow-2"},
 {"room":"ancientTrial-fire-1","x":17,"y":24,"item":"ちからのたね","id":"trial429-fire-1"},
 {"room":"ancientTrial-fire-2","x":16,"y":14,"item":"いのりのゆびわ","id":"trial429-fire-2"},
 {"room":"muDungeon-mu-mine","x":37,"y":14,"item":"まほうのせいすい","id":"explore-mu-mu-mine"},
 {"room":"muDungeon-bering-shrine","x":22,"y":4,"item":"いのりのゆびわ","id":"explore-mu-bering-shrine"},
 {"room":"muDungeon-aegean-palace","x":11,"y":18,"item":"スタミナのたね","id":"explore-mu-aegean-palace"},
 {"room":"muDungeon-eluna","x":17,"y":19,"item":"いのちのきのみ","id":"explore-mu-eluna"},
 {"room":"muDungeon-arya","x":8,"y":4,"item":"ふしぎなきのみ","id":"explore-mu-arya"},
 {"room":"muDungeon-seld","x":7,"y":29,"item":"ちからのたね","id":"explore-mu-seld"},
 {"room":"muDungeon-pharao","x":25,"y":5,"item":"いのりのゆびわ","id":"explore-mu-pharao"},
 {"room":"muSite-watchtower","x":3,"y":13,"item":"ちいさなメダル","id":"explore-mu-watch-muSite-watchtower"},
 {"room":"muWatch3","x":7,"y":6,"item":"すばやさのたね","id":"explore-mu-watch-muWatch3"},
 {"room":"muWatch4","x":12,"y":19,"item":"いのりのゆびわ","id":"explore-mu-watch-muWatch4"},
 {"room":"muSite-necro-relay","x":31,"y":13,"item":"ちいさなメダル","id":"explore-mu-relay-muSite-necro-relay"},
 {"room":"muRelayBasement","x":15,"y":15,"item":"ラックのたね","id":"explore-mu-relay-muRelayBasement"},
 {"room":"muRelayChamber","x":12,"y":18,"item":"いのちのきのみ","id":"explore-mu-relay-muRelayChamber"},
];
const defs=Object.freeze(records.map(d=>Object.freeze(d))),byCell=new Map(defs.map(d=>[d.room+':'+d.x+','+d.y,d])),ids=new Set(defs.map(d=>d.id));
const restore=q=>({explorationClaims:[...new Set((Array.isArray(q?.explorationClaims)?q.explorationClaims:[]).filter(id=>ids.has(id)))]});
const claimed=(q,d)=>!!d&&Array.isArray(q?.explorationClaims)&&q.explorationClaims.includes(d.id);
const claim=(q,d)=>{if(!q||!d||!ids.has(d.id)||claimed(q,d))return false;q.explorationClaims=[...restore(q).explorationClaims,d.id];return true;};
const cell=(room,x,y)=>byCell.get(room+':'+x+','+y)||null;
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const search=s=>{if(!s||s.checkpoint)return null;const here=cell(s.room,s.x,s.y),d=dirs[s.dir];return here||(d?cell(s.room,s.x+d[0],s.y+d[1]):null);};
// Both graphics use the existing FC III treasure-room atlas (r83).
// The original closed and empty chest chips are 15 and 31 respectively.
const chestAtlas='./assets/r83-atlas.png';
const rooms=new Set(defs.map(d=>d.room)),inRoom=r=>rooms.has(r);
function draw(ctx,room,x,y,q,px,py,atlas){
 const d=cell(room,x,y);if(!d||!atlas)return false;
 const chip=claimed(q,d)?31:15;
 ctx.drawImage(atlas,0,chip*16,16,16,px,py,16,16);
 return true;
}
globalThis.DQ3ExplorationLoot=Object.freeze({defs,cell,search,restore,claimed,claim,draw,inRoom,chestAtlas});
})();
