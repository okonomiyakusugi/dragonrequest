/* DQ3 research scaffold: measurable flow separated from provisional arithmetic. */
(function (g) {
'use strict';
const INT=(n,min=0,max=65535)=>Number.isInteger(n)&&n>=min&&n<=max;
// HD-inspired optional jobs. Uses the browser battle balance; no rescue unlocks.
const hdCatalog=Object.freeze(Object.fromEntries([
 ['lick','なめまわし','monster-wrangler',1,2,'enemy','flinch'],
 ['song','やすらぎのうた','monster-wrangler',6,5,'party','heal',20,30],
 ['groom','けづくろい','monster-wrangler',11,5,'ally','heal',50,60],
 ['blade','やいばくだき','monster-wrangler',13,6,'enemy','blade'],
 ['yell','おたけび','monster-wrangler',18,4,'all','flinch'],
 ['biglick','ひゃくれつなめ','monster-wrangler',20,7,'enemy','biglick'],
 ['fire','かえんのいき','monster-wrangler',23,5,'all','breath',30,40],
 ['rock','がんせきおとし','monster-wrangler',27,14,'all','rock',80,120],
 ['parabreath','やけつくいき','monster-wrangler',36,9,'all','paralysis'],
 ['ice','かがやくいき','monster-wrangler',44,22,'all','breath',120,140],
 ['sand','すなけむり','thief',1,3,'group','sand'],
 ['sleep','ねむりアタック','thief',5,5,'enemy','sleep'],
 ['wind','ウイングブロウ','thief',9,3,'enemy','wind'],
 ['para','しびれアタック','thief',12,5,'enemy','paraHit'],
 ['assassin','アサシンアタック','thief',16,4,'enemy','assassin']
].map(([id,label,job,lv,mp,target,kind,min,max])=>[id,Object.freeze({id,label,job,lv,mp,target,kind,min,max})])));
const fighterCatalog=Object.freeze(Object.fromEntries([
 ['fighter-sweep','あしばらい',0,'enemy'],
 ['fighter-roundhouse','まわしげり',16,'group'],
 ['fighter-gale','かまいたち',32,'enemy'],
 ['fighter-evade','みかわしきゃく',60,'self'],
 ['fighter-straight','せいけんづき',90,'enemy'],
 ['fighter-vital','きゅうしょづき',125,'enemy'],
 ['fighter-throw','ともえなげ',158,'enemy'],
 ['fighter-flurry','ばくれつけん',200,'all']
].map(([id,label,baseWins,target],i)=>[id,Object.freeze({id,label,rank:i+1,baseWins,target,job:'fighter',mp:0,kind:id})])));
const warriorCatalog=Object.freeze(Object.fromEntries([
 ['warrior-focus','きあいため',2,10,'self'],
 ['warrior-recoil','もろばぎり',4,35,'enemy'],
 ['warrior-gust','しっぷうづき',5,55,'enemy'],
 ['warrior-frenzy','みなごろし',6,85,'self'],
 ['warrior-double','はやぶさぎり',7,115,'enemy'],
 ['warrior-critical','まじんぎり',8,150,'enemy']
].map(([id,label,rank,baseWins,target])=>[id,Object.freeze({id,label,rank,baseWins,target,job:'warrior',mp:0,kind:id})])));
// Existing HD-style vocations learn by either level or star rank.
const hdRanks=Object.freeze({lick:1,song:2,groom:3,blade:4,yell:4,biglick:5,fire:5,rock:6,parabreath:7,ice:8,
 sand:1,sleep:2,wind:3,para:4,assassin:5});
const expanded=Object.freeze(Object.fromEntries([
 ['time-wall','ときのかべ','chronomancer',1,18,'party','timeWall',0],
 ['time-bind','ときのしばり','chronomancer',3,20,'enemy','timeBind',0],
 ['time-rewind','ときのまきもどし','chronomancer',5,35,'ally','timeRewind',0],
 ['time-door-seal','とびらのふういん','chronomancer',7,16,'enemy','timeDoorSeal',0],
 ['zenith-slash','てんくうぎり','zenithian',2,18,'all','zenithSlash',1.6],
 ['zenith-wave','てんのはどう','zenithian',4,10,'all','dispel',0],
 ['zenith-protect','てんのまもり','zenithian',6,35,'party','zenithProtect',0],
 ['zenith-wrath','てんのいかり','zenithian',8,50,'all','zenithWrath',1.8],
 ['ember-cut','かえんぎり','armamentalist',1,5,'enemy','power',1.25,{hero:2,'vocation-hero':2}],
 ['lightning-cut','いなずまぎり','armamentalist',3,7,'enemy','power',1.5,{hero:4,'vocation-hero':4}],
 ['vacuum-cut','しんくうぎり','hero',5,7,'enemy','power',1.55,{'vocation-hero':5}],
 ['gigaslash','ギガスラッシュ','hero',6,38,'all','giga',0,{'vocation-hero':6}],
 ['meditate','めいそう','hero',5,5,'self','heal',500,{'vocation-hero':5}],
 ['sword-dance','つるぎのまい','warrior',6,10,'all','multihit',.65],
 ['metal-cut','メタルぎり','battle-master',8,6,'enemy','metal',1,{warrior:7}],
 ['sweeping-sword','さみだれけん','warrior',7,8,'all','power',1],
 ['heavy-cut','こんしんぎり','warrior',8,14,'enemy','power',2.1],
 ['flying-knee','とびひざげり','fighter',2,3,'enemy','power',1.35],
 ['sure-fist','ひっちゅうけん','fighter',3,4,'enemy','sure',1],
 ['sure-critical','かいしんひっちゅう','fighter',8,64,'enemy','critical',1],
 ['stone-shot','いしつぶて','merchant',2,3,'all','stones',0,{thief:3}],
 ['spin-cut','ぶんまわし','merchant',5,8,'group','power',.9],
 ['lunar-sault','ムーンサルト','jester',6,8,'all','lunar',1.65],
 ['hustle','ハッスルダンス','superstar',6,14,'party','heal',70,{jester:7}],
 ['twisted-lash','らせんうち','thief',6,7,'group','confuseHit',.85],
 ['hypnos','ヒュプノスハント','thief',7,11,'enemy','hypnos',1],
 ['wake-up','ツッコミ','jester',2,4,'ally','cleanse',0],
 ['store-strength','ちからため','merchant',2,3,'self','charge',0],
 ['cheer-on','おうえん','jester',5,3,'ally','charge',0],
 ['clear-ripple','いてつくはもん','fighter',8,10,'enemy','dispel',0],
 ['clear-wave','いてつくはどう','hero',2,0,'all','dispel',0,{'vocation-hero':2}],
 ['sacrifice-dance','メガザルダンス','jester',6,0,'party','sacrifice',0],
 ['howl-pack','とおぼえ','monster-wrangler',3,3,'all','howl',0],
 ['summon-pack','まものよび','monster-wrangler',5,8,'all','summon',0],
 ['magic-focus','まりょくかくせい','jester',8,16,'self','magicBoost',0],
 ['falcon-four','ちょうはやぶさぎり','battle-master',8,16,'enemy','fixedFour',.8,{hero:8,'vocation-hero':8}],
 ['mp-focus','せいしんとういつ','monster-wrangler',7,3,'self','mpFocus',0],
 ['black-fog','くろいきり','monster-wrangler',8,12,'all','blackFog',0],
 ['eerie-light','ぶきみなひかり','jester',5,6,'enemy','magicFrailty',0],
 ['reckless-strike','すてみ','fighter',5,9,'enemy','reckless',2,{paladin:4}],
 ['great-guard','だいぼうぎょ','hero',4,2,'self','greatGuard',0,{'vocation-hero':4}],
 ['stand-in','におうだち','warrior',5,4,'self','standIn',0,{paladin:5}],
 ['tailwind','おいかぜ','thief',7,8,'self','tailwind',0],
 ['deflect','うけながし','warrior',1,2,'self','deflect',0],
 ['beast-mode','ビーストモード','monster-wrangler',8,30,'self','beast',0],
 ['hire-army','ぐんたいよび','merchant',7,1,'all','army',0],
 ['love-whip','あいのムチ','monster-wrangler',6,5,'group','loveWhip',1],
 ['rekko-link','れっこういっせん','fighter',7,0,'enemy','rekkoLink',0],
 ['gospel-link','ゴスペルソング','hero',7,0,'party','gospelLink',0,{'vocation-hero':7}],
 ['fire-link','かえんじん','thief',6,0,'all','fireLink',0],
 ['metal-link','メタルキラー','thief',7,0,'enemy','metalLink',0],
 ['wave-link','はどうれんけい','sage',7,0,'all','waveLink',0],
 ['medroa-link','メドローア','mage',8,0,'all','medroaLink',0],
 ['sleep-link','スリープアタック','thief',6,0,'enemy','sleepLink',0],
 ['gospel-sword','ゴスペルソード','hero',7,0,'enemy','gospelSword',0,{'vocation-hero':7}],
 ['cross-burst','クロスマダンテ','mage',8,0,'all','crossBurst',0],
 ['lullaby-link','ユグノアのうた','sage',7,0,'all','lullabyLink',0],
 ['swift-link','はやぶさのまい','thief',7,0,'enemy','swiftLink',0,{hero:7,'vocation-hero':7}],
 ['hero-dance','ゆうしゃのまい','hero',6,0,'party','heroDance',0,{'vocation-hero':6,dancer:6,jester:7,superstar:5}],
 ['super-roulette','スーパールーレット','hero',7,0,'party','superRoulette',0,{'vocation-hero':7,thief:7,fighter:7}],
 ['fairy-polka','ようせいのポルカ','hero',8,0,'party','fairyPolka',0,{'vocation-hero':8,cleric:8,fighter:8}],
 ['shadow-link','シャドウアタック','thief',3,0,'enemy','shadowLink',0,{hero:3,'vocation-hero':3}],
 ['mera-hurricane','メラハリケーン','hero',4,0,'group','meraHurricane',0,{'vocation-hero':4,dancer:4,jester:5,superstar:3}],
 ['rose-hurricane','ローズハリケーン','hero',7,0,'all','roseHurricane',0,{'vocation-hero':7,sage:7,dancer:7,superstar:6}],
 ['holy-prayer','せいなるいのり','hero',6,0,'party','holyPrayer',0,{'vocation-hero':6,cleric:6}],
 ['lambda-prayer','ラムダのいのり','mage',7,0,'party','lambdaPrayer',0,{cleric:7}]
].map(([id,label,job,rank,mp,target,mode,n,other={}])=>[id,Object.freeze({id,label,job,rank,mp,target,kind:'expanded',mode,n,ranks:Object.freeze({[job]:rank,...other})})])));
// DQ11-inspired links. Roles, damage and rank are tuned for this battle engine.
const extraLinkRows=[
 // id, label, main job/rank, partner job/rank, scope, multiplier, elements, details, menu caption
 ['blizzard-sword','ブリザードソード','hero',5,'mage',5,'group',1.45,['ice'],{},'１くみにこおりのけん'],
 ['cyclone-slash','サイクロンぎり','hero',5,'cleric',5,'all',1.15,['wind'],{},'ぜんたいにかぜのけん'],
 ['devil-killer','あくまキラー','hero',7,'cleric',7,'all',1.15,['fire'],{family:'demon',bonus:2},'あくまにとくにきく'],
 ['diamond-melody','こんごうのせんりつ','hero',6,'cleric',6,'enemy',1.65,['earth'],{family:'machine',bonus:2,metal:2},'メタルとマシンにきく'],
 ['rest-in-peace','ごくらくおくり','hero',6,'cleric',6,'enemy',1.6,[],{family:'undead',bonus:2},'しりょうにとくにきく'],
 ['fall-in-love','フォーリンラブ','hero',5,'dancer',5,'group',1.1,[],{status:'paralyze'},'１くみをときどきまひ'],
 ['death-dream','デスドリーム','hero',6,'dancer',6,'enemy',1.25,[],{status:'sleepFirst',asleepBonus:2},'ねむらせてからつく'],
 ['dein-juggle','デインジャグリング','hero',6,'dancer',6,'all',.55,['lightning'],{hits:6,scatter:true},'いなずまを６かいなげる'],
 ['blast-slash','ばくえんぎり','hero',5,'dancer',5,'enemy',2,['fire'],{},'ほのおをまとったけん'],
 ['grand-nebula','グランドネビュラ','hero',8,'sage',8,'all',1.9,['light'],{},'ぜんたいにひかりのけん'],
 ['beast-king-rush','じゅうおうれんげき','hero',7,'sage',7,'enemy',.57,[],{hits:5},'１たいを５かいきる'],
 ['dark-dein','ダークデイン','hero',7,'sage',7,'all',1.45,['dark','lightning'],{magic:true},'ぜんたいにくろいいなずま'],
 ['war-cry-link','いっかつ','hero',4,'fighter',4,'all',0,[],{status:'flinch'},'てきぜんたいをひるませる'],
 ['icefire-dance','ひょうえんらんぶ','hero',6,'fighter',6,'enemy',.65,['fire','ice'],{hits:4,alternate:true},'ほのおとこおりで４かい'],
 ['storm-slash','ストームスラッシュ','hero',7,'fighter',7,'all',1.35,['lightning','wind'],{},'ぜんたいにかみなりとかぜ'],
 ['dragon-tiger','りゅうこげき','hero',6,'fighter',6,'enemy',.67,[],{hits:3,family:'dragon',bonus:2},'ドラゴンに３れんげき'],
 ['fire-sweep','かえんばらい','hero',4,'fighter',4,'group',.9,['fire'],{status:'flinch'},'１くみをほのおでひるます'],
 ['gallop-dance','しゅんばらんぶ','hero',6,'warrior',6,'all',.7,[],{hits:5,scatter:true},'てきをえらばず５れんげき'],
 ['dragon-king-slash','りゅうおうぎり','hero',7,'warrior',7,'enemy',1.7,[],{family:'dragon',bonus:2.25},'ドラゴンにとくにきく'],
 ['ice-storm','アイスストーム','hero',6,'warrior',6,'all',1.25,['ice'],{},'ぜんたいにこおりのかぜ'],
 ['thunder-rush','らいじんむそう','hero',7,'warrior',7,'all',1.45,['lightning'],{},'ぜんたいをかみなりでうつ'],
 ['dark-martial','まとうえんぶ','sage',5,'fighter',5,'group',1.15,['dark'],{},'１くみにやみのとうき'],
 ['ice-kick','ばくれいきゃく','sage',7,'fighter',7,'group',.65,['ice'],{hits:4,scatter:true},'１くみをこおりで４かい'],
];
const extraLinks=Object.freeze(Object.fromEntries(extraLinkRows.map(([id,label,job,rank,partner,partnerRank,target,ratio,elements,traits,hint])=>{
 const ranks=Object.freeze({[job]:rank,...(job==='hero'?{'vocation-hero':rank}:{}),[partner]:partnerRank,...(partner==='dancer'?{superstar:Math.max(1,partnerRank-1)}:{})});
 return [id,Object.freeze({id,label,job,rank,mp:0,target,kind:'expanded',mode:'extraLink',ranks,partner,ratio,elements,traits,hint})];
})));
const finalLinkRows=[
 [2,'treasure-hunter','おたからハンター','hero6 thief6','enemy',1.05,['fire'],{status:'flinch',loot:true},'ひるませてたからをぬすむ'],
 [7,'arcane-circle','ちょうぼうそうじん','hero7 mage7','party',0,[],{support:true},'ぜんいんのじゅもんきょうか'],
 [11,'flame-dance','ほのおのまい','hero6 mage6','group',.75,['fire'],{hits:4,scatter:true},'１くみをほのおで４かい'],
 [12,'thunder-drake','らいりゅううち','hero6 mage6','enemy',1.05,['lightning'],{hits:2,alternateActors:true},'かみなりの２れんげき'],
 [21,'parade-call','ナカマよび','hero5 show5','all',.42,[],{hits:8,scatter:true},'なかまをよび８れんげき'],
 [27,'youth-page','せいしゅんの１ぺん','hero5 fighter5','enemy',2.65,[],{},'１たいにいちげき'],
 [32,'miracle-zone','ミラクルゾーン','hero6 sage6','ally',0,[],{support:true},'ひとりのしょうひMP０'],
 [39,'last-stand','はいすいのかくご','hero5 warrior5','party',0,[],{support:true},'ふたりのしゅびをすてる'],
 [40,'ultima-shield','アルテマシールド','hero7 warrior7','party',0,[],{support:true},'つうこんをふせぐ'],
 [46,'ice-barrage','マヒャダイン','mage7 cleric7','all',1.05,['ice'],{magic:true,hits:5,scatter:true},'こおりのつぶてを５かい'],
 [47,'flash-shot','フラッシュショット','mage5 cleric5','group',1.0,['light'],{status:'blind'},'１くみをまぼろしでつつむ'],
 [48,'goddess-breath','めがみのいぶき','mage5 cleric5','ally',0,[],{support:true},'ひとりのMPじどうかいふく'],
 [49,'archangel','だいてんしのまもり','mage8 cleric8','party',0,[],{support:true},'たおれたら１かいふっかつ'],
 [50,'master-call','ししょうよび','show8 warrior8','enemy',3.6,[],{},'ししょうがてきをりょうだん'],
 [51,'mutual-cover','かばいあい','show6 warrior6','party',0,[],{support:true},'ふたりでかばいはんげき'],
 [52,'venom-kiss','ひゃくれつキッス','show6 warrior6','all',0,[],{status:'poison'},'ぜんたいをもうどくにする'],
 [53,'punish-flurry','おしおきむそう','show7 warrior7','enemy',.72,[],{hits:5,status:'paraFirst'},'しびれさせて５れんげき'],
 [54,'great-critical','だいまじんぎり','show7 warrior7','enemy',1.4,[],{critical:true,metal:255},'しゅびをむしするいちげき'],
 [56,'elder-vigor','おいてもげんき','sage6 fighter6','party',0,[],{support:true},'けんじゃをきょうかする'],
 [59,'pink-surge','ぼうそうピンクじん','sage7 fighter7','all',1.45,['wind','light'],{magic:true,status:'confuse'},'ぜんたいにかぜとこんらん'],
 [60,'gold-cyclone','きんのサイクロン','sage7 fighter7','group',1.4,['wind'],{dispel:true},'１くみのよいこうかをけす'],
 [61,'ice-thunder-field','ひょうらいじん','hero7 thief7 mage7','all',1.12,['ice','lightning','earth'],{field:true},'こおりとかみなりのじん'],
 [62,'beast-link','ビーストれんけい','hero7 thief7 cleric7','party',0,[],{support:true},'とうぞくが２かいこうどう'],
 [63,'acrobat-star','アクロバットスター','hero6 thief6 show6','party',0,[],{support:true},'みかわしてはんげきする'],
 [65,'black-fire-field','こくえんじん','hero8 thief8 sage8','all',1.25,['dark','fire','earth'],{field:true},'やみとほのおのじん'],
 [66,'falcon-triple','はやぶさ３れん','hero7 thief7 warrior7','enemy',.95,[],{hits:3,alternateActors:true},'３にんで１たいをきる'],
 [67,'archmage-link','だいまどうこうりん','hero8 mage8 cleric8','party',0,[],{support:true},'じゅもんを２かいとなえる'],
 [68,'speed-star','スピードスター','hero7 mage7 show7','party',0,[],{support:true},'ぜんいんのはやさをあげる'],
 [69,'satan-mode','サタンモード','hero7 fighter7 mage7','party',0,[],{support:true},'ぶとうかのちからをあげる'],
 [70,'super-miracle','ちょうミラクル','hero8 mage8 sage8','party',0,[],{support:true},'ぜんいんのしょうひMP０'],
 [71,'holy-horse','ホーリーホース','hero8 mage8 warrior8','enemy',.85,['light'],{summedAttack:true},'ひかりのうまでふみつぶす'],
 [72,'monster-zone','モンスターゾーン','hero7 cleric7 show7','party',0,[],{support:true},'こうげきしたてきをまひ'],
 [74,'saint-proof','せいじゃのあかし','hero8 cleric8 sage8','party',0,[],{support:true},'ぜんいんをふっかつかいふく'],
 [75,'knight-proof','せいきしのあかし','hero8 cleric8 warrior8','party',0,[],{support:true},'せんしへのこうげきをふせぐ'],
 [76,'spectacle-show','スペクタクルショー','hero7 show7 fighter7','all',0,[],{spectacle:true},'つうじょうのてきがへんしん'],
 [78,'night-pride','ナイトプライド','hero8 show8 warrior8','party',0,[],{support:true},'ゆうしゃののうりょくアップ'],
 [79,'jigodein','ジゴデイン','hero8 sage8 fighter8','all',1.85,['lightning'],{magic:true,status:'paralyze'},'ぜんたいにかみなりとまひ'],
 [80,'loyal-iron','ちゅうぎのてっかい','hero7 fighter7 warrior7','all',2.2,[],{},'てっかいでぜんたいをうつ'],
 [81,'giant-boulder','だいがんせきおとし','hero8 sage8 warrior8','all',2.15,['earth'],{},'おおいわでぜんたいをうつ'],
 [82,'giga-burst-link','ギガバースト','hero8 any6 any6 any6','enemy',1.1,['lightning'],{summedAttack:true},'４にんのちからで１たい'],
 [83,'minadein-link','ミナデイン','hero8 any6 any6 any6','all',2.2,['lightning'],{magic:true,summed:true},'４にんのまりょくでかみなり'],
 [84,'holy-dragon','せいりゅうのまもり','hero8 any6 any6 any6','party',0,[],{support:true},'しばらくぜんいんをまもる']
];
const roleJobs=Object.freeze({hero:['hero','vocation-hero'],show:['dancer','jester','superstar']});
const finalLinks=Object.freeze(Object.fromEntries(finalLinkRows.map(([ref,id,label,roles,target,ratio,elements,traits,hint])=>{
 const spec=roles.split(' ').map(v=>[v.slice(0,-1),Number(v.slice(-1))]);
 const jobs=k=>k==='any'?Object.keys(g.DQ3JobMastery?.config??{}):roleJobs[k]??[k];
 const ranks={};
 for(const [role,rank] of spec)for(const job of jobs(role))ranks[job]=Math.min(rank,ranks[job]??Infinity);
 // Jobs common to the lead and wildcard slots still need the lead's full rank when assigned to it.
 return [id,Object.freeze({ref,id,label,job:spec[0][0]==='show'?'dancer':spec[0][0],rank:spec[0][1],
  mp:0,target,kind:'expanded',mode:'finalLink',spec,ratio,elements,traits,hint,ranks:Object.freeze(ranks)})];
})));
const extraLinkHints=Object.freeze(Object.fromEntries(Object.values({...extraLinks,...finalLinks}).map(h=>[h.id,h.hint])));
const catalog=Object.freeze({...hdCatalog,...fighterCatalog,...warriorCatalog,...expanded,...extraLinks,...finalLinks});
const rankFor=(s,job)=>(s.spec?.some(([role])=>role==='any')?Math.min(...s.spec.filter(([role])=>role==='any'||(roleJobs[role]??[role]).includes(job)).map(x=>x[1])):s.ranks?.[job])??(s.id==='warrior-double'&&['hero','vocation-hero'].includes(job)?6:s.job===job?s.rank??hdRanks[s.id]:null);
const jobWins=(j,r)=>g.DQ3JobMastery?.config[j]?.thresholds[r-1];
// Career wins persist across transfer. All learned techniques remain available;
// cooperative techniques also retain their original participant requirements.
const careerJobs=a=>a?[...new Set([a.job,...Object.keys(a.masteryWins||{})])].filter(j=>Object.hasOwn(g.DQ3JobMastery?.config||{},j)):[];
const earnedRole=(a,j,r,id)=>Number.isInteger(r)&&(
 Array.isArray(a?.debugSkills)?a.job===j&&a.debugSkills.includes(id):(a?.masteryWins?.[j]??0)>=(jobWins(j,r)??Infinity));
const learnedRole=(a,h)=>careerJobs(a).some(j=>earnedRole(a,j,rankFor(h,j),h.id));

const requiredWins=s=>g.DQ3JobMastery?.config[s.job]?.thresholds[s.rank-1]??Math.round(s.baseWins*2/3);
// FC jobs with no natural MP still need usable physical techniques.
const nonmagic=new Set(['warrior','fighter','merchant','jester','battle-master','superstar']);
// MP-free techniques are earned from the job that teaches them, rather than
// the current vocation or current MP pool. Keep positive-cost magical skills
// paid after transferring to a no-MP vocation. A shared technique can be
// learned for free through its nonmagic route when its actual rank is earned.
const learnedWithoutMp=(s,a)=>{
 if(!s||!a)return false;
 const origins=careerJobs(a).filter(j=>earnedRole(a,j,rankFor(s,j),s.id));
 if(origins.length)return origins.some(j=>nonmagic.has(j));
 // A legacy retained skill or debug grant may lack its source career record.
 // Fall back to the canonical teaching job, never the unrelated current job.
 return nonmagic.has(s.job);
};
const armyGold=a=>50*Math.min(99,Math.max(1,Math.trunc(a?.level)||1));
// Match native battle names to verified HD-2D humanoid counterparts; other enemies get the base multiplier.
const humanoidNames=new Set(['まほうつかい','げんじゅつし','エビルマージ','エリミネーター','カンダタ','カンダタこぶん','カンダタのこぶん']);
const humanoid=t=>humanoidNames.has(t.name);
const rawSkillFor=(s,a)=>s?.id==='hire-army'?{...s,mp:0,gold:armyGold(a)}:s?.id==='falcon-four'&&learnedWithoutMp(s,a)?{...s,mp:0,limited:true}:s?.mode==='sacrifice'?{...s,mp:a?.mp??0}:s?.kind==='expanded'&&learnedWithoutMp(s,a)?{...s,mp:0}:s;
const skillFor=(s,a)=>{
 const h=rawSkillFor(s,a);
 if(!h||h.mode==='sacrifice'||!a?.linkSupport)return h;
 const mp=g.DQ3_LINK_SUPPORT?.mpCost(a,h.mp,a.linkTurn)??h.mp;
 return mp===h.mp?h:{...h,mp};
};
const hdSkills=(a,{hd=true,fighter=hd}={})=>a?Object.values(catalog).filter(s=>{
 if(a.battleSpentSkills?.includes(s.id)||isLinkSkill(s.id)&&a.battleLinkUsed)return false;
 if(s.job==='chronomancer'&&a.job!=='chronomancer')return false;
 const ranked=s.rank!=null;
 if(ranked?!fighter:!hd&&!fighter)return false;
 if(Array.isArray(a.debugSkills))return a.debugSkills.includes(s.id);
 if(!fighter)return !ranked&&(a.retainedSkills?.includes(s.id)||s.job===a.job&&(a.level??1)>=s.lv);
 if(isLinkSkill(s.id))return learnedRole(a,s);
 return a.retainedSkills?.includes(s.id)||(!ranked&&s.job===a.job&&(a.level??1)>=s.lv)||learnedRole(a,s);
}).map(s=>skillFor(s,a)):[];
const masterySkills=a=>hdSkills(a,{hd:false,fighter:true});
const knowsCover=(a,mastery=false)=>a?.job==='warrior'||a?.retainedSkills?.includes('cover')||mastery&&g.DQ3JobMastery?.hasRank(a,'warrior',1);
const fighterSkills=a=>masterySkills(a).filter(s=>s.job==='fighter');
const skillDefinitions=()=>Object.values(catalog).map(s=>({id:s.id,label:s.label,job:s.job,...(s.rank!=null?{rank:s.rank,wins:requiredWins(s)}:{})}));
// Stances expire when the round ends and do not alter save stats.
const skillPriority=id=>id==='time-wall'||id==='time-bind'||id==='time-door-seal'?1.5:id==='zenith-protect'||id==='great-guard'||id==='stand-in'||id==='deflect'?1.5:id==='lullaby-link'?1.25:id==='reckless-strike'?1:id==='warrior-gust'?.5:0;
const protectionSkills=Object.freeze(['stand-in','tailwind','great-guard','deflect','beast-mode','hire-army','love-whip','rekko-link','gospel-link','fire-link','metal-link','wave-link','medroa-link','sleep-link','gospel-sword','cross-burst','lullaby-link','swift-link','hero-dance','super-roulette','fairy-polka','shadow-link','mera-hurricane','rose-hurricane','holy-prayer','lambda-prayer',...Object.keys(extraLinks),...Object.keys(finalLinks)]);
const partners=Object.freeze({...Object.fromEntries(Object.values({...extraLinks,...finalLinks}).map(h=>[h.id,h.ranks])),'rekko-link':{sage:6,fighter:8},'gospel-link':{cleric:6,sage:6},'fire-link':{hero:4,'vocation-hero':4},'metal-link':{hero:7,'vocation-hero':7},'wave-link':{hero:6,'vocation-hero':6},'medroa-link':{sage:8,hero:8,'vocation-hero':8},'sleep-link':{hero:6,'vocation-hero':6,warrior:8},'gospel-sword':{mage:6,sage:6},'cross-burst':{cleric:8,sage:8},'lullaby-link':{hero:6,'vocation-hero':6},'swift-link':{thief:7,hero:7,'vocation-hero':7},'hero-dance':{hero:6,'vocation-hero':6,dancer:6,jester:7,superstar:5},'super-roulette':{hero:7,'vocation-hero':7,thief:7,fighter:7},'fairy-polka':{hero:8,'vocation-hero':8,cleric:8,fighter:8},'shadow-link':{thief:3,hero:3,'vocation-hero':3},'mera-hurricane':{hero:4,'vocation-hero':4,dancer:4,jester:5,superstar:3},'rose-hurricane':{hero:7,'vocation-hero':7,sage:7,dancer:7,superstar:6},'holy-prayer':{hero:6,'vocation-hero':6,cleric:6},'lambda-prayer':{mage:7,cleric:7}});
const isLinkSkill=id=>Object.hasOwn(partners,id);
const linkCrewSize=id=>finalLinks[id]?.spec.length??(['super-roulette','fairy-polka','rose-hurricane'].includes(id)?3:2);
const linkIds=c=>[c?.partner,c?.partner2,c?.partner3].filter(Boolean);
// Every participant fills just one required slot even if their past careers
// qualify them for several. Prefer the current job when assignments tie.
const rolesFor=(role)=>role==='any'?Object.keys(g.DQ3JobMastery?.config||{}):roleJobs[role]??[role];
const matchRoles=(list,roles,qualify)=>{
 if(list.length>roles.length||list.some(a=>!a)||new Set(list).size!==list.length)return null;
 const order=[];let best=null,bestScore=-1;
 function visit(n,used,score){
  if(n===list.length){if(score>bestScore){best=order.slice();bestScore=score;}return;}
  for(let j=0;j<roles.length;j++)if(!used.has(j)){
   const points=qualify(list[n],roles[j]);
   if(points<0)continue;
   order[j]=list[n];used.add(j);visit(n+1,used,score+points);used.delete(j);delete order[j];
  }
 }
 visit(0,new Set(),0);return best;
};
const roleScore=(a,jobs,rank,id)=>{
 const matched=jobs.filter(j=>earnedRole(a,j,rank(j),id));
 return matched.includes(a.job)?1:matched.length?0:-1;
};
function matchLinkRoles(h,list){
 return matchRoles(list,h.spec,(a,[role,rank])=>roleScore(a,rolesFor(role),()=>rank,h.id));
}
// The original explicitly paired techniques and three-person links must
// still have all their distinct roles after a transfer.
function legacyRoleSlots(id){
 const h=extraLinks[id];
 if(h)return [rolesFor(h.job),h.partner==='dancer'?['dancer','superstar']:rolesFor(h.partner)];
 if(id==='lambda-prayer')return [['mage'],['cleric']];
 if(id==='holy-prayer')return [rolesFor('hero'),['cleric']];
 if(['hero-dance','mera-hurricane'].includes(id))return [rolesFor('hero'),rolesFor('show')];
 if(['swift-link','shadow-link'].includes(id))return [rolesFor('hero'),['thief']];
 if(id==='super-roulette')return [rolesFor('hero'),['thief'],['fighter']];
 if(id==='fairy-polka')return [rolesFor('hero'),['cleric'],['fighter']];
 if(id==='rose-hurricane')return [rolesFor('hero'),['sage'],['dancer','superstar']];
 return null;
}
const matchLegacyRoles=(id,list)=>{
 const slots=legacyRoleSlots(id);
 return slots?matchRoles(list,slots,(a,jobs)=>roleScore(a,jobs,j=>partners[id][j],id)):null;
};
const distinctLinkRoles=(id,list)=>{
 if(finalLinks[id])return matchLinkRoles(finalLinks[id],list)!==null;
 return !legacyRoleSlots(id)||matchLegacyRoles(id,list)!==null;
};
const rewardWithLinks=(award,party)=>{
 const x=party.some(a=>a.battleRoulette)?{...award,experience:award.experience*2,gold:award.gold*2}:{...award};
 const loot=party.flatMap(a=>a.battleStolenLoot?[a.battleStolenLoot]:[]);
 return loot.length?{...x,loot}:x;
};
const metalLinkFoe=t=>[49,108].includes(t.monsterRecordId)||/^(メタルスライム|はぐれメタル)([A-ZＡ-Ｚ])?$/.test(t.name);
const linkBuffKeys=['battleTimeWall','battleDoorSealUntil','linkSupport','linkTurn','battleLambdaUntil','battleHolyPrayerUntil','battlePolka','battlePolkaDefense','battleHeroDance','battleAttackScale','battleMirror','battleMagicBoostUntil','battleCritical','battleTailwindUntil','battleBreathWard','battleMagicWardUntil','battleMagicWardStages','battleBeastFrom','battleBeastUntil','battleMpFocusStart','battleMpFocusEnd'];
function removeLinkBuffs(t){
 for(const k of linkBuffKeys)delete t[k];
 for(const [tag,k] of [['battleBaseAttack','attack'],['battleBaseDefense','defense'],['battleBaseAgility','agility']]){
  if(Number.isFinite(t[tag])&&t[k]>t[tag]){t[k]=t[tag];delete t[tag];}
 }
}
const isLink=cmd=>cmd?.type==='skill'&&isLinkSkill(cmd.skill);
function canLinkPartner(a,id='rekko-link',lead){
 if(!a||!isLinkSkill(id)||!aliveToRepeat(a)||a.battleLinkUsed)return false;
 if(finalLinks[id])return matchLinkRoles(finalLinks[id],lead?[lead,a]:[a])!==null;
 if(legacyRoleSlots(id))return matchLegacyRoles(id,lead?[lead,a]:[a])!==null;
 return Array.isArray(a.debugSkills)?a.debugSkills.includes(id):careerJobs(a).some(j=>earnedRole(a,j,partners[id][j],id));
}
const linkCastAvailable=(a,turn)=>!a.battleSeal&&!a.spellSilenced&&a.condition!=='silenced'&&!a.battleDarkness&&(a.battleBlackFogUntil??0)<turn;
const linkAffordable=(a,id)=>id!=='cross-burst'||(a?.mp??0)>=64;
function validateLinks(commands,actors,turn,special){
 const by=new Map(commands.map(v=>[v?.actor,v]));
 const used=new Set();
 for(const c of commands){
  if(!isLink(c))continue;
  const actor=actors.find(v=>v.id===c.actor),crew=linkIds(c).map(id=>actors.find(v=>v.id===id));
  if(!actor||!aliveToRepeat(actor)||crew.length+1!==linkCrewSize(c.skill)||new Set([actor,...crew]).size!==crew.length+1||!distinctLinkRoles(c.skill,[actor,...crew]))throw new TypeError('Invalid link partner');
  for(const p of crew){
   if(!canLinkPartner(p,c.skill,actor)||special?.immune(p,turn)||special?.dragon(p,turn)||used.has(p.id)||by.get(p.id)?.type!=='linkWait'||by.get(p.id)?.leader!==actor.id)throw new TypeError('Invalid link partner');
   used.add(p.id);
  }
 }
 for(const c of commands)if(c?.type==='linkWait'&&!used.has(c.actor))throw new TypeError('Unpaired link command');
}
const beastActive=(actor,turn)=>(actor.battleBeastFrom??Infinity)<=turn&&(actor.battleBeastUntil??0)>=turn;
const beastActionCount=(actor,cmd,turn)=>cmd.secondSpell?1:(beastActive(actor,turn)||g.DQ3_LINK_SUPPORT?.active(actor,'beast',turn))&&['attack','spell','skill'].includes(cmd.type)&&cmd.skill!=='beast-mode'&&!isLink(cmd)&&!(cmd.type==='spell'&&g.DQ3_LINK_SUPPORT?.extraSpell(actor,turn))?2:1;
const initiativeActor=(actor,turn)=>{
 if(!beastActive(actor,turn)&&!actor.linkSupport)return actor;
 return {...actor,agility:Math.max(beastActive(actor,turn)?Math.min(999,Math.floor((actor.agility||0)*1.5)):0,g.DQ3_LINK_SUPPORT?.speed(actor,turn)??actor.agility)};
};
const linkCombatStats=(a,round)=>a.linkSupport?{...a,...g.DQ3_LINK_SUPPORT?.physicalStats(a,round)}:a;
function linkKnockout(a,turn,add){
 if(a.side==='party')a.condition='dead';
 add('knockout',{actor:a.id});
 if(g.DQ3_LINK_SUPPORT?.onKnockout(a,turn))add('spell-status',{actor:a.id,target:a.id,condition:'revived',remainingHp:a.hp});
}
function advanceLinkSupport(party,next,add){
 for(const a of party){
  if(!a.linkSupport)continue;
  a.linkTurn=next;
  if(g.DQ3_LINK_SUPPORT?.expire(a,next))add('link-hp',{actor:a.id,target:a.id,remainingHp:a.hp});
  const n=g.DQ3_LINK_SUPPORT?.roundStart(a,next)??0;
  if(n)add('hd-mp-restored',{actor:a.id,amount:n,remainingMp:a.mp});
 }
}
function linkCounter(a,b,reaction,turn,add,rules,rnd,special){
 if(abyssLocked(b))return;
 if(!a?.hp||!b?.hp||a.side===b.side||special?.immune(b,turn))return;
 const kind=g.DQ3_LINK_SUPPORT?.counter(a,reaction,turn);
 if(kind==='attack'){
  const d=Math.min(b.hp,metalLinkFoe(b)?1:Math.max(0,Math.floor(rules.damage(linkCombatStats(a,turn),linkCombatStats(b,turn),rnd()))));
  b.hp-=d;add('hd-hurt',{actor:a.id,target:b.id,damage:d,remainingHp:b.hp});
  if(!b.hp)linkKnockout(b,turn,add);
 }else if(kind==='paralysis'&&!/^(?:zoma|baramos|king-hydra|orochi|boss-troll)/.test(b.id)&&!metalLinkFoe(b)&&rnd()<[.6,.4,.2,0][Math.max(0,Math.min(3,b.resistances?.paralysis??0))]&&!g.DQ3MedalCombat?.protects(b,'paralysis',rnd)){
  b.condition='paralyzed';add('hd-skill-effect',{actor:a.id,target:b.id,kind:'paralysis',ok:true});
 }
}
const aliveToRepeat=a=>a.hp>0&&!a.battleConfused&&!Number.isInteger(a.battleSleep)&&!['dead','paralyzed','asleep','sleep','confused'].includes(a.condition);
function deflectTarget(attacker,defender,party,foes,turn,special,rng,emit){
 if(attacker.side!=='enemy'||defender.battleDeflect!==turn||!party.includes(defender)||!aliveToRepeat(defender))return defender;
 const pool=[...party,...foes].filter(a=>a!==defender&&a.hp>0&&!special?.immune(a,turn));
 if(!pool.length||rng()>=.8)return defender;
 const other=pool[Math.floor(rng()*pool.length)];
 emit('physical-deflect',{actor:defender.id,target:other.id});return other;
}
const validSkillMove=(h,cmd,party,groups)=>!!h&&(['party','all','self'].includes(h.target)
   ||h.target==='ally'&&party.some(v=>v.hp>0&&v.id===cmd.target)
   ||h.target==='enemy'&&groups.some(gr=>gr.members.some(v=>v.hp>0&&v.id===cmd.target))
   ||h.target==='group'&&groups.some(gr=>gr.id===(cmd.target??cmd.group)&&gr.members.some(v=>v.hp>0)));
function bossCover(caster,target,party,turn,special,emit){
 const redirected=coverTarget(caster,target,party,turn,special,emit);
 if(redirected!==target||caster.side!=='enemy')return redirected;
 const guard=party.find(v=>v.battleCoverTurn===turn&&v.battleCoverFor===target.id&&aliveToRepeat(v)&&!special?.immune(v,turn));
 if(!guard)return target;
 delete guard.battleCoverTurn;delete guard.battleCoverFor;
 emit('cover-hit',{actor:guard.id,target:target.id});return guard;
}
function coverTarget(caster,target,party,turn,special,emit){
 if(!target?.hp||caster.side!=='enemy'||!party.includes(target)||target.battleStandIn===turn)return target;
 const who=party.find(a=>a.battleStandIn===turn&&a.hp>0&&!a.battleConfused&&!a.battleSleep&&!['dead','asleep','sleep','paralyzed','confused'].includes(a.condition)&&!special?.immune(a,turn));
 if(!who)return target;
 emit('cover-hit',{actor:who.id,target:target.id});return who;
}
function breathTarget(caster,target,round,spells,emit){
 const ward=spells?.special?.ward({id:'breath',kind:'breath',caster,target,round});
 if(ward?.reflected)emit('breath-reflect',{actor:target.id,target:caster.id});
 if(ward?.blocked){emit('spell-special',{actor:caster.id,target:ward.target?.id??target.id,kind:'iron-hit'});return null;}
 return ward?.target??target;
}
const stanceDamage=(target,damage,turn)=>g.DQ3_LINK_SUPPORT?.immune(target,turn)?0:target.battleGreatGuard===turn?Math.floor(damage/10):target.battleReckless===turn?Math.min(65535,damage*2):target.battleTimeWall===turn?Math.floor(damage*.6):target.ancientStance==='shell'&&(target.ancientStanceUntil??0)>=turn?Math.floor(damage*.55):damage;
function executeSkill(c,op,{party,foes,groups,allowSpectacle=false,groupWithTargets,living,rnd,add,rules,snapshot,flinch,hdSand,fighterDodge,special,turn,warriorCharge,warriorHit,warriorCritical,treasury}){
  const h=skillFor(catalog[op.skill],c), amount=(lo,hi)=>lo+Math.floor(rnd()*(hi-lo+1));
  if(!h||c.battleSpentSkills?.includes(h.id))return;
  if(c.mp<h.mp){add('hd-skill-mp',{actor:c.id});return;}
  if(h.mode==='sacrifice'&&!party.some(a=>a.id!==c.id))return;
  if(h.gold&&!treasury?.spend(h.gold)){add('hd-skill-gold',{actor:c.id,needed:h.gold});return;}
  if(isLinkSkill(h.id)){
    const crew=linkIds(op).map(id=>party.find(p=>p.id===id)),[partner,partner2,partner3]=crew,chosen=foes.find(t=>t.id===op.target);
    const target=chosen?.hp>0?chosen:living(groupWithTargets(chosen?.group)?.members??[])[0];
    const groupTargets=h.target==='group'?living(groupWithTargets(op.target)?.members??[]):[];
    if((h.target==='enemy'&&!target)||(h.target==='group'&&!groupTargets.length)||crew.length+1!==linkCrewSize(h.id)||!distinctLinkRoles(h.id,[c,...crew])||crew.some(p=>!canLinkPartner(p,h.id,c)||special?.immune(p,turn)||special?.dragon(p,turn)||special&&!special.canAct(p,[...party,...foes],turn))){add('link-fail',{actor:c.id,partner:op.partner});return;}
    if(!linkAffordable(c,h.id)||!linkAffordable(partner,h.id)||(['medroaLink','crossBurst','meraHurricane'].includes(h.mode)||h.traits?.magic)&&(!linkCastAvailable(c,turn)||!linkCastAvailable(partner,turn))){add('link-fail',{actor:c.id,partner:partner.id});return;}
    for(const a of [c,...crew])a.battleLinkUsed=true;
    const spent=h.mode==='crossBurst'?c.mp+partner.mp:0;
    if(spent)c.mp=partner.mp=0;
    add('link-begin',{actor:c.id,partner:partner.id,...(partner2?{partner2:partner2.id}:{}),...(partner3?{partner3:partner3.id}:{}),target:target?.id,name:h.label,skill:h.id,...(spent?{spentMp:spent,emptiedMp:[c.id,partner.id]}:{})});
    const linkedDamage=(a,t,raw,type='hd-hurt')=>{
     if(!t.hp)return 0;
     if(abyssLocked(t)){add('abyss-block',{actor:a.id,target:t.id});return 0;}
     const shielded=type==='spell-damage'?(g.DQ3RiftRealms?.armorDamage(t,raw,turn)??raw):raw;
     const damage=Math.min(t.hp,Math.max(0,Math.floor(shielded)));t.hp-=damage;
     add(type,{actor:a.id,target:t.id,damage,remainingHp:t.hp});
     if(!t.hp){t.condition='dead';add('knockout',{actor:t.id});}
     return damage;
    };
    if(h.mode==='lullabyLink'){
     for(const target of living(foes)){
      if(special?.immune(target,turn)){add('spell-special',{actor:c.id,target:target.id,kind:'iron-hit'});continue;}
      const lastBoss=/^(?:zoma|baramos)(?::|$)/.test(target.id);
      const tier=Math.min(3,Math.max(0,g.DQ3BattleResistance?.grade(target,'sleep')??target.resistances?.sleep??0));
      const chance=lastBoss?0:metalLinkFoe(target)?.85:[.95,.82,.6,0][tier];
      if(chance>0&&rnd()<chance){target.battleSleep=4;add('spell-status',{actor:c.id,target:target.id,condition:'sleep',status:'sleep'});}
      else add('spell-fail',{actor:c.id,target:target.id,reason:'resisted'});
     }return;
    }
    if(h.mode==='finalLink'&&h.traits.support){
     g.DQ3_LINK_SUPPORT?.apply(h.id,{party,foes,c,crew,roleOrder:matchLinkRoles(h,[c,...crew]),op,turn,add,special,rnd,rules,snapshot,living});return;
    }
    if(h.mode==='finalLink'&&h.traits.spectacle){
     const result=g.DQ3Spectacle?.transform({groups,actor:matchLinkRoles(h,[c,...crew])?.[0]??c,rng:rnd,add,eligible:allowSpectacle,turn});
     if(!result)add('link-fail',{actor:c.id,partner:op.partner});
     return;
    }
    if(h.mode==='extraLink'||h.mode==='finalLink'){
     const ordered=h.spec?matchLinkRoles(h,[c,...crew]):matchLegacyRoles(h.id,[c,...crew]);
     const lead=ordered?.[0]??c;
     const traits=h.traits;
     const tier=(t,key)=>Math.max(0,Math.min(3,Math.trunc((g.DQ3BattleResistance?.grade(t,key)??t.resistances?.[key]))||0)-((t.battleElementField?.until??0)>=turn&&t.battleElementField.elements.includes(key)?1:0));
     const boss=t=>/^(?:zoma|baramos(?:-bros|-zombie)?|king-hydra|orochi|boss-troll)(?::|$)/.test(t.id);
     // Exact names limit family bonuses to identified monsters, rather than guessing from artwork.
     const familyMatch=(t,f)=>{
      const name=t.name.replace(/[A-ZＡ-Ｚ]$/,'');
      if(f==='machine')return t.family==='machine'||['キラーマシン','キラーマシン２','メタルハンター'].includes(name);
      if(f==='dragon')return ['ドラゴン','スカイドラゴン','スノードラゴン','ドラゴンゾンビ','サラマンダー','ヒドラ','キングヒドラ','やまたのおろち','しんりゅう'].includes(name);
      if(f==='undead')return ['くさったしたい','ゾンビマスター','どくどくゾンビ','ドラゴンゾンビ','バラモスゾンビ','がいこつけんし','じごくのきし','しりょう','しりょうのきし'].includes(name);
      return f==='demon'&&['アークマージ','サタンパピー','バルログ','じごくのつかい','ベビーサタン','ミニデーモン','デーモンソード','まおうのかげ'].includes(name);
     };
     const status=(t,kind)=>{
      if(kind==='paraFirst')kind='paralyze';
      if(!t.hp||boss(t)||metalLinkFoe(t))return false;
      const key=kind==='sleepFirst'?'sleep':kind==='paralyze'?'paralysis':kind;
      if(rnd()>=[.65,.45,.25,0][tier(t,key)])return false;
      if(kind==='sleepFirst'){
       if(!Number.isInteger(t.battleSleep))t.battleSleep=3;
       add('spell-status',{actor:lead.id,target:t.id,condition:'sleep',status:'sleep'});
      }else if(kind==='paralyze'){
       t.condition='paralyzed';add('hd-skill-effect',{actor:lead.id,target:t.id,kind:'paralysis',ok:true});
      }else if(kind==='blind'){
       t.blinded=true;add('spell-status',{actor:lead.id,target:t.id,condition:'blind'});
      }else if(kind==='poison'){
       t.battleLinkPoison=turn+3;add('link-poison',{actor:lead.id,target:t.id});
      }else if(kind==='confuse'){
       t.battleConfused=true;add('spell-status',{actor:lead.id,target:t.id,condition:'confused'});
      }else if(flinch){if(!abyssLocked(t))flinch.add(t.id);add('hd-skill-effect',{actor:lead.id,target:t.id,kind:'flinch',ok:true});}
      return true;
     };
     const hit=(original,index)=>{
      const attacker=traits.alternateActors?(ordered?.[index%(ordered?.length??1)]??lead):lead;
      if(!attacker.hp||!original.hp)return;
      if(traits.field){
       if(!special?.immune(original,turn))original.battleElementField={until:turn+1,actor:lead.id,power:Math.floor((35+((ordered?.[0]?.level??1)+(ordered?.[1]?.level??1))*1.4)*h.ratio),elements:h.elements};
       return;
      }
      if(special?.immune(original,turn)){add('spell-special',{actor:lead.id,target:original.id,kind:'iron-hit'});return;}
      if(!h.ratio){status(original,traits.status);return;}
      const ward=traits.magic?special?.ward({id:h.id,caster:lead,target:original,round:turn}):null;
      if(ward?.reflected)add('spell-special',{actor:lead.id,target:original.id,kind:'reflected'});
      if(ward?.blocked){add('spell-special',{actor:lead.id,target:ward.target?.id??original.id,kind:'iron-hit'});return;}
      const t=ward?.target??original,metal=metalLinkFoe(t);
      const elements=traits.alternate?[h.elements[index%h.elements.length]]:h.elements;
      const scale=elements.length?Math.max(...elements.map(k=>[1,.8,.45,0][tier(t,k)]*(g.DQ3RiftRealms?.weaknessFactor(t,k)??1))):1;
      if(!scale||metal&&traits.magic){add('spell-fail',{actor:lead.id,target:t.id,reason:'resisted'});return;}
      for(const k of elements)g.DQ3RiftRealms?.strikeWeakness(t,k,turn,add,lead.id);
      const sleep=traits.status==='sleepFirst'&&(Number.isInteger(t.battleSleep)||status(t,'sleepFirst'));
      if(traits.status==='paraFirst'&&index===0)status(t,'paralyze');
      const sum=(traits.summed?[c,...crew]:ordered?.slice(0,2)??[c,partner]).reduce((n,a)=>n+(a.level??1),0);
      let base=traits.magic?amount(40,58)+Math.floor(sum*.85):traits.summedAttack?[c,...crew].reduce((n,a)=>n+(linkCombatStats(a,turn).attack??0),0)*.5:traits.critical?(rules.criticalDamage?.(snapshot(attacker),rnd())??attacker.attack):rules.damage(snapshot(attacker),snapshot(t),rnd());
      // Four members forfeit their individual turns and their one link per
      // fight. In the expanded world, let these two ultimate links reflect
      // all four careers' developed stats, not just their levels.
      const expandedCrew=[c,...crew];
      if(expandedCrew.length===4&&expandedCrew.every(a=>a.thirdWorldUnlocked===true)){
       if(h.id==='minadein-link'){
        const powerFor=a=>g.DQ3BattleSpells?.wisdomPower?.(75+Math.floor((a.level??1)*1.1),a.native07c??0)??75+Math.floor((a.level??1)*1.1);
        base=Math.max(base,Math.min(3200,expandedCrew.reduce((n,a)=>n+powerFor(a),0)));
       }else if(h.id==='giga-burst-link'){
        base=Math.max(base,expandedCrew.reduce((n,a)=>n+(linkCombatStats(a,turn).attack??0),0)*.9);
       }
      }
      const power=base*h.ratio*scale*(traits.family&&familyMatch(t,traits.family)?traits.bonus:1)*(sleep?traits.asleepBonus:1);
      const raw=metal?Math.min(traits.metal??1,Math.floor(power)):Math.floor(power);
      const reduced=traits.magic?(g.DQ3BattleSpells?.mitigateMagic(t,raw,turn)??raw):raw;
      const did=linkedDamage(attacker,t,stanceDamage(t,reduced,turn),traits.magic?'spell-damage':traits.critical?'critical-hit':'hd-hurt');
      if(traits.dispel&&t.hp){g.DQ3BattleSpells?.removeBuffs?.(t);removeLinkBuffs(t);add('hd-skill-effect',{actor:attacker.id,target:t.id,kind:'dispel',ok:true});}
      if(traits.loot&&did&&!attacker.battleStolenLoot&&!t.battleLootTaken){t.battleLootTaken=true;attacker.battleStolenLoot=/メタル/.test(t.name)?'すばやさのたね':'やくそう';add('link-stolen',{actor:attacker.id,target:t.id,item:attacker.battleStolenLoot});}
      if(did&&traits.status&&!['sleepFirst','paraFirst'].includes(traits.status))status(t,traits.status);
     };
     if(traits.field)add('link-field',{actor:lead.id,elemental:true});
     const targets=h.target==='all'?living(foes):h.target==='group'?groupTargets:[target];
     for(let i=0;i<(traits.hits??1)&&lead.hp;i++){
      const eligible=living(targets);
      if(!eligible.length)break;
      if(traits.scatter)hit(eligible[Math.floor(rnd()*eligible.length)],i);
      else for(const t of eligible)hit(t,i);
     }
     return;
    }
    if(h.mode==='roseHurricane'){
     const performer=matchLegacyRoles(h.id,[c,...crew])?.[2]??c;
     const tier=(t,key)=>Math.min(3,Math.max(0,Math.trunc((g.DQ3BattleResistance?.grade(t,key)??t.resistances?.[key]))||0));
     for(const t of living(foes)){
      if(special?.immune(t,turn)){add('spell-special',{actor:performer.id,target:t.id,kind:'iron-hit'});continue;}
      const scale=metalLinkFoe(t)?0:[1,.8,.45,0][tier(t,'wind')]*(g.DQ3RiftRealms?.weaknessFactor(t,'wind')??1);
      if(scale)g.DQ3RiftRealms?.strikeWeakness(t,'wind',turn,add,performer.id);
      if(!scale){add('spell-fail',{actor:performer.id,target:t.id,reason:'resisted'});continue;}
      const hit=linkedDamage(performer,t,stanceDamage(t,2*scale*rules.damage(snapshot(performer),snapshot(t),rnd()),turn));
      const boss=/^(?:zoma|baramos(?:-bros|-zombie)?|king-hydra|orochi|boss-troll)(?::|$)/.test(t.id);
      if(hit&&t.hp&&!boss&&!t.battleConfused&&rnd()<[.75,.5,.25,0][tier(t,'confuse')]){
       t.battleConfused=true;
       add('spell-status',{actor:performer.id,target:t.id,condition:'confused',status:'confused'});
      }
     }return;
    }
    if(h.mode==='meraHurricane'){
     const caster=matchLegacyRoles(h.id,[c,...crew])?.[0]??c;
     const base=Math.min(170,22+Math.floor(((c.level??1)+(partner.level??1))*1.3));
     const tiers=[1,.8,.45,0];
     const scale=(t,element)=>(tiers[Math.min(3,Math.max(0,(g.DQ3BattleResistance?.grade(t,element)??t.resistances?.[element])??0))]??1)*(g.DQ3RiftRealms?.weaknessFactor(t,element)??1);
     for(const original of groupTargets){
      if(!caster.hp)break;
      const ward=special?.ward({id:h.id,caster,target:original,round:turn});
      if(ward?.reflected)add('spell-special',{actor:caster.id,target:original.id,kind:'reflected'});
      if(ward?.blocked){add('spell-special',{actor:caster.id,target:ward.target?.id??original.id,kind:'iron-hit'});continue;}
      const t=ward?.target??original;
      const multiplier=metalLinkFoe(t)?0:Math.max(scale(t,'fire'),scale(t,'wind'));
      if(!multiplier){add('spell-fail',{actor:caster.id,target:t.id,reason:'resisted'});continue;}
      for(const k of ['fire','wind'])g.DQ3RiftRealms?.strikeWeakness(t,k,turn,add,caster.id);
      const raw=Math.floor(amount(base-8,base+8)*multiplier);
      const reduced=g.DQ3BattleSpells?.mitigateMagic(t,raw,turn)??raw;
      linkedDamage(caster,t,stanceDamage(t,reduced,turn),'spell-damage');
     }return;
    }
    if(h.mode==='medroaLink'||h.mode==='crossBurst'){
     const base=Math.min(340,140+Math.floor(((c.level??1)+(partner.level??1))*1.2));
     for(const original of living(foes)){
      if(!c.hp)break;
      const ward=special?.ward({id:h.id,caster:c,target:original,round:turn});
      if(ward?.reflected)add('spell-special',{actor:c.id,target:original.id,kind:'reflected'});
      if(ward?.blocked){add('spell-special',{actor:c.id,target:ward.target?.id??original.id,kind:'iron-hit'});continue;}
      const t=ward?.target??original;
      if(!spent&&metalLinkFoe(t)){add('spell-fail',{actor:c.id,target:t.id,reason:'resisted'});continue;}
      const raw=spent?spent*2:amount(base-20,base+20);
      const amountAfterWard=g.DQ3BattleSpells?.mitigateMagic(t,raw,turn)??raw;
      linkedDamage(c,t,stanceDamage(t,amountAfterWard,turn),'spell-damage');
     }return;
    }
    if(h.mode==='superRoulette'){
     if(!party.some(a=>a.battleRoulette)){
      c.battleRoulette=true;
      add('roulette-ready',{actor:c.id});
     }
     return;
    }
    if(h.mode==='lambdaPrayer'){
     const recipients=living(party).filter(t=>!special?.immune(t,turn));
     if(!recipients.length)return;
     add('lambda-ready',{actor:c.id});
     for(const t of recipients){
      const gain=Math.max(0,Math.min((t.maxHp??t.hp)-t.hp,Math.max(1,Math.floor((t.maxHp??t.hp)*.25))));
      if(gain){t.hp+=gain;add('hd-heal',{actor:c.id,target:t.id,amount:gain,remainingHp:t.hp});}
      if((t.battleLinkDampen??0)<turn)t.battleLambdaUntil=Math.max(turn+4,t.battleLambdaUntil??0);
     }return;
    }
    if(h.mode==='holyPrayer'){
     let affected=0;
     for(const t of living(party)){
      if(special?.immune(t,turn)||(t.battleLinkDampen??0)>=turn)continue;
      const base=t.battleBaseDefense??t.defense;
      const gain=Math.min(1999,base*2)-t.defense;
      if(gain>0){t.battleBaseDefense=base;t.defense+=gain;t.battlePolkaDefense={until:turn+3,gain};}
      else if(t.battlePolkaDefense)t.battlePolkaDefense.until=Math.max(t.battlePolkaDefense.until,turn+3);
      t.battleHolyPrayerUntil=Math.max(turn+3,t.battleHolyPrayerUntil??0);
      affected++;
     }
     if(affected)add('holy-prayer-ready',{actor:c.id});
     return;
    }
    if(h.mode==='fairyPolka'){
     let affected=0;
     for(const t of living(party)){
      if(special?.immune(t,turn)||(t.battleLinkDampen??0)>=turn)continue;
      // Do not multiply current buffs or downgrade a stronger effect.
      const atk=t.battleBaseAttack??t.attack,def=t.battleBaseDefense??t.defense;
      const atkGain=Math.min(1999,Math.floor(atk*1.5))-t.attack;
      const defGain=Math.min(1999,def*2)-t.defense;
      if(atkGain>0){t.battleBaseAttack=atk;t.attack+=atkGain;t.battleHeroDance={until:turn+3,gain:atkGain};t.battleAttackScale=150;}
      else if(t.battleHeroDance)t.battleHeroDance.until=Math.max(t.battleHeroDance.until,turn+3);
      if(defGain>0){t.battleBaseDefense=def;t.defense+=defGain;t.battlePolkaDefense={until:turn+3,gain:defGain};}
      else if(t.battlePolkaDefense)t.battlePolkaDefense.until=Math.max(t.battlePolkaDefense.until,turn+3);
      t.battlePolka=turn+3;affected++;
     }
     if(affected)add('polka-ready',{actor:c.id});
     return;
    }
    if(h.mode==='heroDance'){
     for(const t of living(party)){
      if(special?.immune(t,turn)||(t.battleLinkDampen??0)>=turn)continue;
      const base=t.battleBaseAttack??t.attack,up=Math.min(1999,Math.floor(base*1.5)),gain=up-t.attack;
      if(gain<=0)continue; // Keep stronger (or already identical) effects.
      t.battleBaseAttack=base;
      t.battleHeroDance={until:turn+3,gain};
      t.battleAttackScale=150;
      t.attack=up;
      add('spell-buff',{actor:c.id,target:t.id,stat:'attack',amount:gain,delta:gain});
     }return;
    }
    if(h.mode==='shadowLink'){
     if(special?.immune(target,turn)){add('spell-special',{actor:c.id,target:target.id,kind:'iron-hit'});return;}
     const [lure,striker]=matchLegacyRoles(h.id,[c,...crew])??[c,partner];
     add('shadow-lure',{actor:lure.id,target:target.id});
     for(const [a,scale] of [[lure,1],[striker,1.6]]){
      if(!target.hp)break;
      if(warriorHit){warriorHit(a,target,scale,false);continue;}
      const missed=rules.playerHitGate?rules.playerHitGate(snapshot(a),snapshot(target),rnd):
       rules.dodge?.(snapshot(a),snapshot(target),rnd())||a.blinded&&(rules.blindedMiss?.(snapshot(a),rnd)??rnd()<.625);
      if(missed){add('hd-skill-effect',{actor:a.id,target:target.id,kind:'miss',ok:false});continue;}
      const raw=metalLinkFoe(target)?1:rules.damage(snapshot(a),snapshot(target),rnd())*scale;
      linkedDamage(a,target,stanceDamage(target,raw,turn));
     }return;
    }
    if(h.mode==='swiftLink'){
     if(special?.immune(target,turn)){add('spell-special',{actor:c.id,target:target.id,kind:'iron-hit'});return;}
     for(const a of [c,partner])for(let i=0;i<2&&target.hp>0;i++){
      if(warriorHit){warriorHit(a,target,1,false);continue;}
      const miss=rules.playerHitGate?rules.playerHitGate(snapshot(a),snapshot(target),rnd):
       rules.dodge?.(snapshot(a),snapshot(target),rnd())||a.blinded&&(rules.blindedMiss?.(snapshot(a),rnd)??rnd()<.625);
      if(miss){add('hd-skill-effect',{actor:a.id,target:target.id,kind:'miss',ok:false});continue;}
      const raw=metalLinkFoe(target)?1:rules.damage(snapshot(a),snapshot(target),rnd());
      linkedDamage(a,target,stanceDamage(target,raw,turn));
     }return;
    }
    if(h.mode==='sleepLink'||h.mode==='gospelSword'){
     if(special?.immune(target,turn)){add('spell-special',{actor:c.id,target:target.id,kind:'iron-hit'});return;}
     const metal=metalLinkFoe(target);
     const hit=(a,mult)=>linkedDamage(a,target,metal?1:rules.damage(snapshot(a),snapshot(target),rnd())*mult);
     if(h.mode==='sleepLink'){
      hit(partner,2);
      if(target.hp>0&&hit(c,1.2)>0&&target.hp>0){
       const boss=/^(zoma|baramos|king-hydra|orochi|boss-troll)(:|-|$)/.test(target.id);
       const r=Math.min(3,Math.max(0,g.DQ3BattleResistance?.grade(target,'sleep')??target.resistances?.sleep??0));
       if(!metal&&!boss&&rnd()<[.8,.55,.27,0][r]){target.battleSleep=3;add('spell-status',{actor:c.id,target:target.id,condition:'sleep',status:'sleep'});}
       else add('spell-fail',{actor:c.id,target:target.id,reason:'resisted'});
      }return;
     }
     const drain=Math.floor(hit(c,1)/2);
     const hp=Math.max(0,Math.min(c.maxHp-c.hp,drain)),mp=Math.max(0,Math.min((c.maxMp??c.mp)-c.mp,drain));
     if(hp){c.hp+=hp;add('hd-heal',{actor:c.id,target:c.id,amount:hp,remainingHp:c.hp});}
     if(mp){c.mp+=mp;add('hd-mp-restored',{actor:c.id,amount:mp,remainingMp:c.mp});}
     return;
    }
    if(h.mode==='metalLink'){
     const deal=(a,t,lo,hi,ratio)=>{
      if(special?.immune(t,turn)){add('spell-special',{actor:a.id,target:t.id,kind:'iron-hit'});return;}
      const raw=metalLinkFoe(t)?amount(lo,hi):Math.floor(rules.damage(snapshot(a),snapshot(t),rnd())*ratio);
      const damage=Math.min(t.hp,Math.max(0,raw));t.hp-=damage;
      add('hd-hurt',{actor:a.id,target:t.id,damage,remainingHp:t.hp});
      if(!t.hp)add('knockout',{actor:t.id});
     };
     deal(partner,target,2,3,1);
     for(const t of living(foes))deal(c,t,1,2,.65);
     return;
    }
    if(h.mode==='waveLink'){
     for(const t of living(foes)){
      if(special?.immune(t,turn)){add('spell-special',{actor:c.id,target:t.id,kind:'iron-hit'});continue;}
      removeLinkBuffs(t);
      t.battleLinkDampen=turn+2;
      fighterDodge?.delete(t.id);warriorCharge?.delete(t.id);
      add('link-dampen',{actor:c.id,target:t.id});
     }return;
    }
    if(h.mode==='gospelLink'){
     for(const recipient of living(party)){
      if(special?.immune(recipient,turn))continue;
      const gain=Math.min(recipient.maxHp-recipient.hp,Math.floor(recipient.maxHp*.4));
      if(gain>0){recipient.hp+=gain;add('hd-heal',{actor:c.id,target:recipient.id,amount:gain,remainingHp:recipient.hp});}
      const old=recipient.condition;let dirty=false;
      if(['poison','paralyzed','sleep','asleep','confused','silenced','blind'].includes(old)){recipient.condition='normal';dirty=true;}
      for(const k of ['battleSleep','battleConfused','battleConfusionTurns','battleSeal','spellSilenced','blinded','battleSpellFrailtyUntil','battleSpellFrailtyStages'])if(Object.hasOwn(recipient,k)){delete recipient[k];dirty=true;}
      if(dirty)add('spell-status',{actor:c.id,target:recipient.id,condition:'normal',status:'cured',previous:old});
     }return;
    }
    if(h.mode==='fireLink'){
     const base=Math.min(110,12+Math.floor(((c.level??1)+(partner.level??1))*.65));
     for(const t of living(foes))if(!special?.immune(t,turn)){
      const old=t.battleFireLink;t.battleFireLink={until:Math.max(turn+2,old?.until??0),power:Math.max(base,old?.power??0),actor:c.id};
     }
     add('link-field',{actor:c.id});return;
    }
    if(special?.immune(target,turn)){add('spell-special',{actor:c.id,target:target.id,kind:'iron-hit'});return;}
    for(const [i,a] of [c,partner].entries()){
     if(!target.hp)break;
     const machine=target.family==='machine'&&i===1;
     let damage=Math.floor(rules.damage(snapshot(a),snapshot(target),rnd())*(machine?3:2))+(machine?10:0);
     if(/メタル/.test(target.name))damage=Math.min(1,damage);
     damage=Math.min(target.hp,Math.max(0,damage));target.hp-=damage;
     add('hd-hurt',{actor:a.id,target:target.id,damage,remainingHp:target.hp});
     if(!target.hp)add('knockout',{actor:target.id});
    }return;
  }
  c.mp-=h.mp;
  if(h.id==='sure-critical'||h.limited)c.battleSpentSkills=[...(c.battleSpentSkills||[]),h.id];
  add('hd-skill',{actor:c.id,skill:h.label,skillId:h.id,remainingMp:c.mp,...(h.gold?{goldSpent:h.gold}:{})});
  if(h.kind==='heal'){
    for(const t of living(party).filter(v=>h.target==='party'||v.id===op.target)){
      const gain=Math.min(t.maxHp-t.hp,amount(h.min,h.max));
      t.hp+=gain;add('hd-heal',{actor:c.id,target:t.id,amount:gain,remainingHp:t.hp});
    }
    return;
  }
  const selected=h.target==='enemy'?foes.find(v=>v.id===op.target):null;
  const targets=h.target==='all'?living(foes):h.target==='group'?living(groupWithTargets(op.target)?.members??[]):
    selected?.hp>0?[selected]:living(groupWithTargets(selected?.group)?.members??[]).slice(0,1);
  const announce=(t,kind,ok)=>add('hd-skill-effect',{actor:c.id,target:t.id,kind,ok});
  const hurt=(t,n)=>{
    if(abyssLocked(t)){add('abyss-block',{actor:c.id,target:t.id});return;}
    // Do not let the optional moves bypass metal immunity or deal more than legal HP.
    if(/メタル/.test(t.name))n=Math.min(1,n);
    t.hp=Math.max(0,t.hp-n);add('hd-hurt',{actor:c.id,target:t.id,damage:n,remainingHp:t.hp});
    if(!t.hp)add('knockout',{actor:t.id});
  };
  if(h.kind==='expanded'){
    const metal=t=>[49,108].includes(t.nativeId)||/メタル/.test(t.name);
    const immune=t=>special?.immune(t,turn)===true;
    const harm=(t,n,ignoreMetal=false)=>{
      if(abyssLocked(t)){add('abyss-block',{actor:c.id,target:t.id});return 0;}
      if(['summon','howl','army','stones','zenithWrath','giga'].includes(h.mode))n=g.DQ3RiftRealms?.armorDamage(t,n,turn)??n;
      const dealt=Math.min(t.hp,Math.max(0,Math.floor(ignoreMetal||!metal(t)?n:Math.min(1,n))));
      t.hp-=dealt;add('hd-hurt',{actor:c.id,target:t.id,damage:dealt,remainingHp:t.hp});
      if(!t.hp)add('knockout',{actor:t.id});
    };
    const impact=(t,scale=h.n)=>Math.floor(rules.damage(snapshot(c),snapshot(t),rnd())*scale);
    const focus=warriorCharge?.get(c.id)===turn;
    const hit=(t,scale=h.n)=>{
      if(focus)warriorCharge?.delete(c.id);
      return warriorHit?warriorHit(c,t,scale,focus):harm(t,impact(t,scale*(focus?2:1)));
    };
    if(h.mode==='timeWall'){
      for(const t of living(party)){t.battleTimeWall=turn;announce(t,'time-wall',true);}
      return;
    }
    if(h.mode==='timeBind'){
      for(const t of targets){
        const ok=!abyssLocked(t)&&!immune(t)&&rnd()<(t.battleBoss?.25:.7);
        if(ok)flinch.add(t.id);announce(t,'time-bind',ok);
      }
      return;
    }
    if(h.mode==='timeRewind'){
      const t=living(party).find(t=>t.id===op.target);
      if(t){const gain=Math.max(0,Math.min(t.maxHp,t.battleRoundHp??t.hp)-t.hp);
        if(gain){t.hp+=gain;add('hd-heal',{actor:c.id,target:t.id,amount:gain,remainingHp:t.hp});}
        else announce(t,'time-rewind',false);}
      return;
    }
    if(h.mode==='timeDoorSeal'){
      for(const t of targets){
        const ok=!abyssLocked(t)&&!immune(t);
        if(ok)t.battleDoorSealUntil=turn+2;announce(t,'time-door-seal',ok);
      }
      return;
    }
    if(h.mode==='zenithProtect'){
      for(const t of living(party)){t.battleGreatGuard=turn;announce(t,'great-guard',true);}
      return;
    }
    if(h.mode==='zenithSlash'||h.mode==='zenithWrath'){
      for(const t of targets){
       if(immune(t)||g.DQ3_LINK_SUPPORT?.immune(t,turn)){announce(t,'miss',false);continue;}
       if(h.mode==='zenithSlash')hit(t);
       else harm(t,stanceDamage(t,Math.floor((c.attack??0)*h.n*(.9+.2*rnd())),turn),true);
      }
      return;
    }
    if(h.mode==='deflect'){c.battleDeflect=turn;announce(c,'deflect',true);return;}
    if(h.mode==='beast'){
      c.battleBeastFrom=beastActive(c,turn)?turn:turn+1;
      c.battleBeastUntil=turn+amount(3,5);announce(c,'beast-mode',true);return;
    }
    if(h.mode==='standIn'){c.battleStandIn=turn;announce(c,'stand-in',true);return;}
    if(h.mode==='tailwind'){c.battleTailwindUntil=Math.min(turn+6,Math.max(turn,c.battleTailwindUntil??turn)+3);announce(c,'tailwind',true);return;}
    if(h.mode==='greatGuard'){c.battleGreatGuard=turn;announce(c,'great-guard',true);return;}
    if(h.mode==='reckless'){
      c.battleReckless=turn;
      for(const t of targets)if(immune(t))announce(t,'miss',false);else hit(t);
      return;
    }
    if(h.mode==='charge'){
      const t=h.target==='self'?c:living(party).find(v=>v.id===op.target);
      if(t&&warriorCharge){warriorCharge.set(t.id,turn+1);announce(t,'warrior-focus',true);}
      return;
    }
    if(h.mode==='magicBoost'){
      c.battleMagicBoostUntil=Math.min(turn+7,Math.max(turn,c.battleMagicBoostUntil??turn)+3);
      announce(c,'magic-focus',true);return;
    }
    if(h.mode==='dispel'){
      for(const t of targets){
        if(immune(t)){announce(t,'miss',false);continue;}
        const changed=g.DQ3BattleSpells?.removeBuffs?.(t)===true;
        if(h.id==='zenith-wave')removeLinkBuffs(t);
        const dodge=fighterDodge?.delete(t.id)===true,charge=warriorCharge?.delete(t.id)===true;
        let masked=false;for(const k of ['battleMirror','battleMirrorOnce','battleTailwindUntil','battleMagicBoostUntil','battleCritical'])if(Object.hasOwn(t,k)){delete t[k];masked=true;}
        announce(t,'dispel',changed||dodge||charge||masked);
      }
      return;
    }
    if(h.mode==='sacrifice'){
      for(const t of party.filter(u=>u.id!==c.id)){
        const before=t.hp;t.hp=t.maxHp;
        if(before<=0){t.condition='normal';g.DQ3BattleSpells?.clearRevivalStatus(t);add('spell-status',{actor:c.id,target:t.id,condition:'revived',status:'revived',remainingHp:t.hp});}
        else if(t.hp>before)add('hd-heal',{actor:c.id,target:t.id,amount:t.hp-before,remainingHp:t.hp});
      }
      c.hp=0;c.condition='dead';add('knockout',{actor:c.id});return;
    }
    if(h.mode==='howl'||h.mode==='summon'){
      for(let i=0;i<4;i++){
        const pool=living(foes);if(!pool.length)break;
        const count=Math.min(99,c.protectedCount??0),power=g.DQ3FieldRescue?.summonPower(count,c.level)??[15+count,22+count];
        const chosen=h.mode==='howl'?pool:[pool[Math.floor(rnd()*pool.length)]];
        for(const t of chosen)if(immune(t))announce(t,'miss',false);else harm(t,h.mode==='howl'?amount(10,20):amount(power[0],power[1]));
      }return;
    }
    if(h.mode==='heal'){
      for(const t of (h.target==='self'?[c]:living(party))){
        const raw=h.id==='hustle'?amount(70,80):h.n;
        const n=Math.min(t.maxHp-t.hp,g.DQ3JobMastery?.boosted(c,'healing',raw)??raw);
        t.hp+=n;add('hd-heal',{actor:c.id,target:t.id,amount:n,remainingHp:t.hp});
      }
      return;
    }
    if(h.mode==='cleanse'){
      const t=living(party).find(v=>v.id===op.target);
      if(!t)return;
      const affected=/^(paralyzed|sleep|asleep|confused)$/.test(t.condition||'')||Number.isInteger(t.battleSleep)||t.battleConfused===true;
      if(affected){
        if(/^(paralyzed|sleep|asleep|confused)$/.test(t.condition||''))delete t.condition;
        delete t.battleSleep;delete t.battleConfused;delete t.battleConfusionTurns;
      }
      announce(t,'expanded-cleanse',affected);return;
    }
    if(h.mode==='mpFocus'){
      c.battleMpFocusStart=turn+1;c.battleMpFocusEnd=Math.min(turn+6,Math.max(turn,c.battleMpFocusEnd??turn)+3);
      announce(c,'mp-focus',true);return;
    }
    if(h.mode==='blackFog'){
      for(const t of [...living(party),...living(foes)]){
        g.DQ3BattleSpells?.removeBuffs?.(t);fighterDodge?.delete(t.id);warriorCharge?.delete(t.id);
        for(const k of ['battleMirror','battleMirrorOnce','battleTailwindUntil','battleMagicBoostUntil','battleCritical','battleSpellFrailtyUntil','battleSpellFrailtyStages','battleMpFocusStart','battleMpFocusEnd'])delete t[k];
        t.battleBlackFogUntil=Math.min(turn+5,Math.max(turn-1,t.battleBlackFogUntil??turn-1)+3);
      }
      announce(c,'black-fog',true);return;
    }
    if(h.mode==='magicFrailty'){
      const t=targets[0];if(!t)return;
      const ok=!immune(t)&&rnd()<.75;
      if(ok){
        t.battleSpellFrailtyStages=Math.min(2,(t.battleSpellFrailtyUntil??0)>=turn?(t.battleSpellFrailtyStages||1)+1:1);
        t.battleSpellFrailtyUntil=Math.min(turn+6,Math.max(turn,t.battleSpellFrailtyUntil??turn)+3);
      }
      announce(t,'magic-frailty',ok);return;
    }
    if(h.mode==='fixedFour'){
      const t=targets[0];if(t){if(immune(t))announce(t,'miss',false);else for(let i=0;i<4&&t.hp>0;i++)hit(t);}return;
    }
    if(h.mode==='army'){
      const lv=armyGold(c)/50;
      for(let i=0;i<4;i++){
        const pool=living(foes);if(!pool.length)break;
        const t=pool[Math.floor(rnd()*pool.length)];
        if(immune(t))announce(t,'miss',false);
        else harm(t,amount(Math.floor(lv*1.6),Math.floor(lv*2.2)));
      }return;
    }
    if(h.mode==='multihit'){
      for(let i=0;i<4;i++){
        const candidates=living(foes);if(!candidates.length)break;
        const t=candidates[Math.floor(rnd()*candidates.length)];
        if(immune(t))announce(t,'miss',false);else hit(t);
      }return;
    }
    for(const t of targets){
      if(immune(t)){announce(t,'miss',false);continue;}
      if(h.mode==='critical'){
        if(warriorCritical)warriorCritical(c,t);else harm(t,c.attack,true);
      }else if(h.mode==='metal')harm(t,metal(t)?amount(1,2):impact(t),true);
      else if(h.mode==='sure')harm(t,impact(t));
      else if(h.mode==='stones')harm(t,amount(14,20));
      else if(h.mode==='giga'){const raw=amount(225,275),n=g.DQ3BattleResistance?.scale(t,'lightning',raw)??raw;if(n)g.DQ3RiftRealms?.strikeWeakness(t,'lightning',turn,add,c.id);harm(t,n);}
      else if(h.mode==='lunar')hit(t,Math.max(.7,h.n-(targets.length-1)*.25));
      else if(h.mode==='hypnos')hit(t,(t.battleConfused||Number.isInteger(t.battleSleep)||/^(sleep|asleep|confused)$/.test(t.condition||''))?3:1);
      else if(h.mode==='confuseHit'){const before=t.hp;hit(t);if(t.hp>0&&t.hp<before){const ok=!(g.DQ3BattleResistance?.resists(t,'confuse',rnd)??false)&&rnd()<.33;if(ok)t.battleConfused=true;announce(t,'expanded-confuse',ok);}}
      else if(h.mode==='loveWhip')hit(t,humanoid(t)?1.6:1);
      else if(h.mode==='power'){
       const e={'ember-cut':'fire','lightning-cut':'lightning','vacuum-cut':'wind'}[h.id];
       if(e&&g.DQ3RiftRealms?.armored(t)){
        if(g.DQ3BattleResistance?.grade(t,e)===3){announce(t,'miss',false);continue;}
        g.DQ3RiftRealms?.strikeWeakness(t,e,turn,add,c.id);
        harm(t,g.DQ3BattleResistance?.scale(t,e,impact(t))??impact(t));
       }else hit(t);
      }
    }
    return;
  }
  if(h.job==='warrior'){
    const landCritical=warriorCritical??((a,t)=>{const n=Math.min(t.hp,a.attack);t.hp-=n;add('critical-hit',{actor:a.id,target:t.id,damage:n,remainingHp:t.hp});if(!t.hp){if(t.side==='party')t.condition='dead';add('knockout',{actor:t.id});}});
    const landHit=warriorHit??((a,t,scale,focus)=>{const before=t.hp;hurt(t,Math.floor(rules.damage(snapshot(a),snapshot(t),rnd())*scale*(focus?2:1)));return before-t.hp;});
    if(h.id==='warrior-focus'){warriorCharge?.set(c.id,turn+1);announce(c,'warrior-focus',true);return;}
    if(h.id==='warrior-frenzy'){
      const pool=[...living(party),...living(foes)].filter(u=>!special?.immune(u,turn));
      if(pool.length)landCritical(c,pool[Math.floor(rnd()*pool.length)]);
      return;
    }
    const t=targets[0];
    if(!t)return;
    if(special?.immune(t,turn)){announce(t,'miss',false);return;}
    if(h.id==='warrior-critical'){
      if(rnd()<3/8)landCritical(c,t);else announce(t,'miss',false);
      return;
    }
    const focus=warriorCharge?.get(c.id)===turn;
    warriorCharge?.delete(c.id);
    if(h.id==='warrior-double'){
      for(let i=0;i<2&&t.hp>0;i++)landHit(c,t,.75,focus);
    }else if(h.id==='warrior-gust')landHit(c,t,.8,focus);
    else if(h.id==='warrior-recoil'){
      const dealt=landHit(c,t,1.5,focus);
      const recoil=Math.floor(dealt/4);
      if(recoil>0){
        c.hp=Math.max(0,c.hp-recoil);
        add('hd-hurt',{actor:c.id,target:c.id,damage:recoil,remainingHp:c.hp});
        if(!c.hp){c.condition='dead';add('knockout',{actor:c.id});}
      }
    }
    return;
  }
  if(h.job==='fighter'){
    // DQ6-inspired optional mechanics, balanced for the FC encounter data.
    // Protected enemies/metal enemies cannot be ejected or instant-killed.
    const metal=t=>/メタル|はぐれメタル/.test(t.name);
    const boss=t=>t.battleNoRingout||t.nativeId>=128||/ゾーマ|バラモス|やまたのおろち|ボストロール|カンダタ|キングヒドラ/.test(t.name);
    const immune=t=>special?.immune(t,turn)===true;
    const hit=(t,scale=1)=>{const n=Math.max(0,Math.floor(rules.damage(snapshot(c),snapshot(t),rnd())*scale));hurt(t,n);};
    if(h.id==='fighter-evade'){
      if(fighterDodge){fighterDodge.set(c.id,turn+2);announce(c,'fighter-evade',true);}
      else announce(c,'fighter-evade',false);
      return;
    }
    if(h.id==='fighter-flurry'){
      for(let i=0;i<4;i++){const pool=living(foes);if(!pool.length)break;const t=pool[Math.floor(rnd()*pool.length)];if(immune(t))announce(t,'miss',false);else hit(t,.5);}
      return;
    }
    for(let index=0;index<targets.length;index++){
      const t=targets[index];
      if(immune(t)){announce(t,'miss',false);continue;}
      if(h.id==='fighter-sweep'){
        const ok=!boss(t)&&!metal(t)&&rnd()<.55;if(ok)if(!abyssLocked(t))flinch.add(t.id);announce(t,'flinch',ok);
      }else if(h.id==='fighter-roundhouse'){hit(t,Math.pow(.8,index));}
      else if(h.id==='fighter-gale'){
        const mid=Math.max(1,Math.floor((c.level??1)*1.5+6));hurt(t,amount(Math.floor(mid*.8),Math.ceil(mid*1.2)));
      }else if(h.id==='fighter-straight'){if(rnd()<.75)hit(t,2);else announce(t,'miss',false);}
      else if(h.id==='fighter-vital'){
        if(!boss(t)&&!metal(t)&&rnd()<.20)hurt(t,t.hp);else announce(t,'fighter-vital',false);
      }else if(h.id==='fighter-throw'){
        if(!boss(t)&&!metal(t)&&rnd()<.50){t.hp=0;t.fled=true;add('fighter-ring-out',{actor:c.id,target:t.id});}
        else announce(t,'fighter-throw',false);
      }
    }
    return;
  }
  for(const t of targets){
    if(special?.immune(t,turn)){announce(t,h.kind,false);continue;}
    if(h.kind==='sand'){
      const ok=hdSand.has(t.id)||rnd()<.65;if(ok)if(!abyssLocked(t))hdSand.add(t.id);announce(t,'sand',ok);
    }else if(h.kind==='flinch'||h.kind==='biglick'||h.kind==='paralysis'){
      const ok=rnd()<(h.kind==='biglick'?.7:.5)&&(h.kind!=='paralysis'||(!metalLinkFoe(t)&&!(g.DQ3BattleResistance?.resists(t,'paralysis',rnd)??false)&&!g.DQ3MedalCombat?.protects(t,'paralysis',rnd)));
      if(ok){if(h.kind==='paralysis')t.condition='paralyzed';else if(!abyssLocked(t))flinch.add(t.id);if(h.kind==='biglick')t.defense=Math.floor(t.defense/2);}
      announce(t,h.kind,ok);
    }else if(h.kind==='breath'||h.kind==='rock'){
      if(h.kind==='rock'&&rnd()<.12){announce(t,'miss',false);continue;}
      const b=h.kind==='breath'?breathTarget(c,t,turn,{special},add):t;
      if(b){const n=amount(h.min,h.max),raw=h.kind==='breath'?(g.DQ3JobMastery?.boosted(c,'breath',n)??n):n;
       const e=h.id==='ice'?'ice':'fire';
       let dealt=h.kind==='breath'?(g.DQ3BattleSpells?.mitigateBreath(b,raw,e,turn)??raw):raw;
       if(h.kind==='breath'&&dealt>0&&g.DQ3RiftRealms?.strikeWeakness(b,e,turn,add,c.id))dealt=Math.floor(dealt*(g.DQ3RiftRealms?.weaknessFactor(b,e)??1));
       hurt(b,g.DQ3RiftRealms?.armorDamage(b,dealt,turn)??dealt);
      }
    }else{
      const impact=Math.max(0,rules.damage(snapshot(c),snapshot(t),rnd()));
      hurt(t,impact);
      if(!t.hp)continue;
      if(h.kind==='wind'){const n=amount(6,14);hurt(t,g.DQ3BattleResistance?.scale(t,'wind',n)??n);continue;}
      const statusKey={assassin:'death',sleep:'sleep',paraHit:'paralysis'}[h.kind];
      const ok=rnd()<(h.kind==='assassin'?.12:.5)&&(!statusKey||!(g.DQ3BattleResistance?.resists(t,statusKey,rnd)??false))&&
        (statusKey!=='paralysis'||(!metalLinkFoe(t)&&!g.DQ3MedalCombat?.protects(t,statusKey,rnd)));
      if(ok){
        if(h.kind==='blade')t.attack=Math.max(1,Math.floor(t.attack*.75));
        if(h.kind==='sleep')t.battleSleep=3;
        if(h.kind==='paraHit')t.condition='paralyzed';
        if(h.kind==='assassin'&&!/メタル/.test(t.name))hurt(t,t.hp);
      }
      if(h.kind!=='assassin'||!ok||t.hp)announce(t,h.kind,h.kind==='assassin'?false:ok);
    }
  }
}
function finishFireLink(foes,turn,add,special){
 let announced=false,fieldShown=false;
 for(const t of foes){
  if(!t.hp||special?.immune(t,turn))continue;
  const hit=(actor,n)=>{
   const damage=Math.min(t.hp,Math.max(0,n));if(!damage)return;
   t.hp-=damage;add('hd-hurt',{actor,target:t.id,damage,remainingHp:t.hp});
   if(!t.hp){t.condition='dead';add('knockout',{actor:t.id});}
  };
  if((t.battleLinkPoison??0)>=turn)hit(t.id,Math.max(1,Math.floor(t.maxHp/12)));
  const f=t.battleElementField;
  if(t.hp&&f?.until>=turn){
   const scale=Math.max(...f.elements.map(e=>[1,.8,.45,0][Math.max(0,Math.min(3,(g.DQ3BattleResistance?.grade(t,e)??t.resistances?.[e])??0))]??1));
   const n=metalLinkFoe(t)?0:Math.floor(f.power*scale);
   if(n&&!fieldShown){fieldShown=true;add('link-field-hit',{actor:f.actor,elemental:true});}
   hit(f.actor,n);
  }

  const field=t.battleFireLink;if(!field||field.until<turn||!t.hp||special?.immune(t,turn))continue;
  const scale=[1,.8,.45,0][Math.min(3,Math.max(0,g.DQ3BattleResistance?.grade(t,'fire')??t.resistances?.fire??0))]??1;
  const damage=Math.min(t.hp,Math.floor(/メタル/.test(t.name)?0:field.power*scale));
  if(!damage)continue;
  if(!announced){add('link-field-hit',{actor:field.actor});announced=true;}
  t.hp-=damage;add('hd-hurt',{actor:field.actor,target:t.id,damage,remainingHp:t.hp});
  if(!t.hp){t.condition='dead';add('knockout',{actor:t.id});}
 }
}
function finishSkills(party,turn,add,magicSuppressed=false){
 if(magicSuppressed)return;
 for(const a of party)if(a.hp>0&&(g.DQ3MedalCombat?.has(a,'しんわのよろい')||g.DQ3MedalCombat?.has(a,'そうせいのよろい'))){const gain=Math.min(a.maxHp-a.hp,Math.max(1,Math.floor(a.maxHp*.08)));if(gain>0){a.hp+=gain;add('hd-heal',{actor:a.id,target:a.id,amount:gain,remainingHp:a.hp});}}
 for(const a of party)if(a.hp>0&&Number.isInteger(a.battleMpFocusStart)&&a.battleMpFocusStart<=turn&&a.battleMpFocusEnd>=turn){
  const n=Math.max(0,Math.min((a.maxMp??a.mp)-a.mp,Math.max(1,Math.floor((a.level??1)/10)+2)));
  if(n){a.mp+=n;add('hd-mp-restored',{actor:a.id,amount:n,remainingMp:a.mp});}
 }
}
const listTypes=Object.freeze(['attack','defend','escape']);
const APPROX=Object.freeze({
 source:'仮計算: 単独3羽の実測の範囲に合わせた近似。FC版の式としては未検証。',
 damage(source,target,roll){
   const mid=Math.floor(source.attack/2-target.defense/4);
   if(mid<3)return 1+(roll>=.75?1:0);
   return Math.max(1,Math.floor(mid*(.8+.4*roll)));
 },
 initiative(c,roll){return c.agility+Math.floor(roll*8);},
 dodge(_a,_b,roll){return roll<.03;},
 defend(n){return Math.max(1,Math.floor(n/2));},
 escape(_info,roll){return roll<.5;},
});
function rngProvider(rng){
 const next=rng??Math.random;
 if(typeof next!=='function')throw new TypeError('rng must be a function');
 return ()=>{const n=next();if(!Number.isFinite(n)||n<0||n>=1)throw new RangeError('rng must return 0 <= n < 1');return n;};
}
function text(x){return typeof x==='string'&&x.length>0;}
const nativeStats=globalThis.DQ3_ENEMY_NATIVE_STATS||(typeof require==='function'?require('./encounter-native-stats.js'):null);
const abyssLocked=u=>u?.abyssGuard===true&&(u.abyssLight!==true||u.abyssSecondGuard===true);
function fighter(v,side,base,abilities,items){
 if(!v||!text(v.id)||!text(v.name))throw new TypeError('Fighter id and name required');
 const maxHp=v.maxHp??v.hp, hit=v.hp??maxHp;
 const o={id:v.id,name:v.name,maxHp,hp:hit,side,attack:v.attack??base?.attack,defense:v.defense??base?.defense,
          agility:v.agility??base?.agility, mp:v.mp??base?.mp??(side==='enemy'?nativeStats?.get(v.nativeId??base?.nativeId)?.mp:0)??0};
 if(abilities){
   if(side==='party'){
     if(Array.isArray(v.debugSkills))o.debugSkills=v.debugSkills.filter(i=>Object.hasOwn(catalog,i));
     if(typeof v.job==='string')o.job=v.job;
     if(Array.isArray(v.retainedSkills))o.retainedSkills=v.retainedSkills.filter(k=>k==='cover'||Object.hasOwn(catalog,k));
     if(INT(v.level,1,v.thirdWorldUnlocked===true?255:99))o.level=v.level;
     if(v.thirdWorldUnlocked===true)o.thirdWorldUnlocked=true;
     if(INT(v.battleRawWeaponAttack,0,65535))o.battleRawWeaponAttack=v.battleRawWeaponAttack;
     if(INT(v.battleAttackPerk,0,100))o.battleAttackPerk=v.battleAttackPerk;
     if(INT(v.protectedCount,0,99))o.protectedCount=v.protectedCount;
     const career=Object.keys(v.masteryWins||{}).filter(k=>Object.hasOwn(g.DQ3JobMastery?.config||{},k)&&INT(v.masteryWins[k],0,Number.MAX_SAFE_INTEGER));
     if(career.length)o.masteryWins=Object.fromEntries(career.map(k=>[k,v.masteryWins[k]]));
     if(INT(v.native07c,0,999))o.native07c=v.native07c;
     if(INT(v.nativeLuck,0,999))o.nativeLuck=v.nativeLuck;
   }
   if(Array.isArray(v.spells))o.spells=v.spells.slice();
   if(INT(v.maxMp))o.maxMp=v.maxMp;
   if(typeof v.condition==='string')o.condition=v.condition;
   for(const k of ['resistances','status','buffs'])if(v[k]&&typeof v[k]==='object')o[k]={...v[k]};
 }
 if(side==='party'){
   if(typeof v.sex==='string')o.sex=v.sex;
   if(Array.isArray(v.equipment))o.equipment=v.equipment.slice();
   if(Array.isArray(v.equippedSlots)){
     o.equippedSlots=v.equippedSlots.slice();
     o.items=Array.isArray(v.items)?v.items.slice():[];
   }
 }
 if(items&&side==='party'){
   if(INT(v.maxMp))o.maxMp=v.maxMp;
   o.items=Array.isArray(v.items)?v.items.slice():[];
   if(Array.isArray(v.equippedSlots))o.equippedSlots=v.equippedSlots.slice();
   if(typeof v.condition==='string')o.condition=v.condition;
 }
 if(side==='enemy'&&v.battleBoss===true)o.battleBoss=true;
 if(side==='enemy'&&v.battleMirror===true)o.battleMirror=true;
 if(side==='enemy'&&v.thirdWorldUnlocked===true)o.thirdWorldUnlocked=true;
 if(side==='enemy'&&(v.family??base?.family)==='machine')o.family='machine';
 if(side==='enemy'&&INT(v.nativeId??base?.nativeId,0,255))o.nativeId=v.nativeId??base.nativeId;
 if(side==='enemy'&&INT(v.monsterRecordId??base?.monsterRecordId,0,255))o.monsterRecordId=v.monsterRecordId??base.monsterRecordId;
 if(side==='enemy'&&(v.regeneration??base?.regeneration)!=null){
   const kind=v.regeneration??base.regeneration;
   if(!INT(kind,0,3))throw new RangeError('Invalid regeneration class');
   if(kind)o.regeneration=kind;
 }
 if(!INT(maxHp,1)||!INT(hit,0,maxHp)||!INT(o.attack)||!INT(o.defense)||!INT(o.agility)||!INT(o.mp))
   throw new RangeError('Explicit stats required for '+v.id);
 return o;
}
const pick=(arr,rng)=>arr.length?arr[Math.floor(rng()*arr.length)]:null;
const memoryBuffEffects=new Set(['defenseUp','agilityUp','attackUp','breathWard','magicWard','celestialGuard','mirror','reflect','magicReflect','spellReflect','doubleSpell','magicBoost']);
const memoryBuffSkills=new Set(['charge','warrior-focus','fighter-evade','magicBoost','mpFocus','beast','timeWall','zenithProtect','heroDance','fairyPolka','holyPrayer','lambdaPrayer','greatGuard','tailwind','deflect','standIn']);
const memoryHealSkills=new Set(['heal','sacrifice','timeRewind','gospelLink','gospelSword','holyPrayer','lambdaPrayer','cleanse','mpFocus']);
const recoveryLinks=new Set(['goddess-breath','archangel','saint-proof','fairy-polka','holy-dragon']);
const isRecovery=e=>/heal|revive|cure|sacrifice|drainmp|recover/i.test(e||'');
const mundaneSkill=h=>!!h&&!['ember-cut','lightning-cut','vacuum-cut','fighter-gale','summon-pack','howl-pack','hire-army'].includes(h.id)&&(/^(fighter-|warrior-)/.test(h.id)||['power','sure','critical','metal','multihit','fixedFour','reckless','charge','greatGuard','standIn','deflect','stones','rock','lunar','sand','flinch','sleep','paraHit','assassin','blade','loveWhip','confuseHit','hypnos','howl','summon','army'].includes(h.mode??h.kind));
function commandAllowed(id,op,actor){
 const mode=id?.startsWith('memory-guardian-')?id.slice(16):id==='primordial'?'primordial':null;
 if(!mode)return true;
 if(mode==='dharma')return op.type==='attack';
 const skill=op.type==='skill'?catalog[op.skill]:null,spells=op.type==='spell'?[op.spell,op.secondSpell?.spell].filter(Boolean).map(x=>g.DQ3BattleSpells?.catalog?.[x]):[];
 if(mode==='primordial'){
  if(op.type==='spell'||op.type==='dragon')return false;
  if(op.type==='item'&&!op.itemEquip)return ['やくそう','きずぐすり','どくけしそう','まんげつそう','まだらくもいと','どくがのこな'].includes(actor?.items?.[op.item]??op.itemName);
  if(op.type==='skill')return mundaneSkill(skill);
  return true;
 }
 if(mode==='atlantis')return op.type!=='attack'&&!(op.type==='item'&&op.itemEquip)&&(!skill||['dispel','blackFog'].includes(skill.mode)||skill.traits?.magic===true);
 if(mode==='samanao')return op.type!=='linkWait'&&!(skill&&isLinkSkill(skill.id));
 if(mode==='mu')return !spells.some(s=>memoryBuffEffects.has(s?.effect)||/ward|guard|mirror|boost|reflect/i.test(s?.effect||''))&&!(skill&&(memoryBuffSkills.has(skill.mode??skill.kind)||skill.traits?.support))&&!['cover'].includes(op.type);
 if(mode==='relay')return !spells.some(s=>isRecovery(s?.effect))&&!(skill&&(memoryHealSkills.has(skill.mode??skill.kind)||recoveryLinks.has(skill.id)));
 return true;
}
function createBattle(cfg={}){
 const rules={...APPROX,...cfg.rules}, rnd=rngProvider(cfg.rng);
 const magicSuppressed=(rules.commandSeal??cfg.encounterId)==='primordial';
 const commandOK=op=>commandAllowed(rules.commandSeal??cfg.encounterId,op,party.find(a=>a.id===op.actor));
 if(!Array.isArray(cfg.party)||cfg.party.length<1||cfg.party.length>4||!Array.isArray(cfg.groups)||!cfg.groups.length)
   throw new TypeError('1–4 party members and enemy groups required');
 const spellRules=typeof rules.spells?.list==='function'&&typeof rules.spells?.validate==='function'&&typeof rules.spells?.cast==='function'?rules.spells:null;
 const special=spellRules?.special,medal=g.DQ3MedalCombat;
 const nativeAI=cfg.nativeEnemyAI===true||cfg.nativeEnemyPrepare===true?g.DQ3EnemyActions:null, chooseNative=cfg.nativeEnemyAI===true?nativeAI?.selector():null;
 const itemRules=['list','targets','validate','use'].every(k=>typeof rules.items?.[k]==='function')?rules.items:null;
 const skills=cfg.skillsEnabled===true,hd=cfg.hdJobs===true,fighterEnabled=typeof cfg.fighterSkills==='boolean'?cfg.fighterSkills:hd,covers=new Map(),flinch=new Set(),hdSand=new Set(),fighterDodge=new Map(),warriorCharge=new Map();
 const party=cfg.party.map(v=>{
   const unit=fighter(v,'party',undefined,spellRules||skills||hd||fighterEnabled,itemRules);
   if(magicSuppressed)unit.battleNoMagic=true;
   const scope=magicSuppressed&&['ゆめみのけん','ゆめみのしんけん'].includes(medal?.weapon(unit))?null:v.weaponScope??g.DQ3FieldInventory?.weaponScope(medal?.weapon(unit));
   if(scope==='group'||scope==='all')unit.weaponScope=scope;
   if(medal?.has(unit,'ふこうのかぶと'))unit.nativeLuck=0;
   return unit;
 });
 const abyssCloakPending=new Map();
 const groups=cfg.groups.map(group=>{
   if(!text(group.id)||!text(group.name)||!Array.isArray(group.members)||!group.members.length||group.members.length>9)
     throw new TypeError('Invalid enemy group');
   if(!INT(group.gold??0)||!INT(group.experience??0,0,99999999))throw new RangeError('Invalid enemy reward');
   return {id:group.id,name:group.name,gold:group.gold??0,experience:group.experience??0,
     members:group.members.map((m,i)=>{
       const unit={...fighter({id:m.id??group.id+':'+i,name:m.name??group.name,...m},'enemy',group,spellRules),group:group.id};
       if(m.abyssGuard!==true||group.id!=='zoma-abyss')return unit;
       unit.abyssGuard=true;unit.abyssLight=false;unit.abyssSecondGuard=false;unit.abyssFinal=false;
       // Final backstop: no damage path, status effect, reflected hit, or
       // percentage/piercing skill may mutate the shrouded enemy. Only the
       // Orb item handler may unlock it. Keep its own spell list initializable.
       return new Proxy(unit,{
         set(a,key,value){
           if(key==='abyssFinal'&&a.abyssSecondGuard===true&&value===true){a.abyssFinal=true;a.abyssSecondGuard=false;return true;}
           if(abyssLocked(a)){if(key==='spells'||key==='abyssLight'&&value===true&&!a.abyssSecondGuard)a[key]=value;return true;}
           const threshold=Math.floor(a.maxHp/3);
           if(key==='hp'&&a.abyssLight===true&&!a.abyssFinal&&a.hp>threshold&&value<=threshold){
             abyssCloakPending.set(a.id,a.hp-threshold);
             a.hp=threshold;a.abyssSecondGuard=true;
             // The reactive shroud cancels disabling conditions; base stats
             // and current HP remain as they were, except the threshold cap.
             for(const k of ['condition','fled','battleSleep','battleConfused','battleConfusionTurns','battleSmile','battleSurprisedAt','battleIronUntil','battleSeal','spellSilenced','battleDarkness','battleBlackFogUntil','blinded','battleLinkPoison','battleNoReward','battleNoExp','battleNoGold'])delete a[k];
             flinch.delete(a.id);hdSand.delete(a.id);
             return true;
           }
           a[key]=value;return true;
         },
         deleteProperty(a,key){if(!abyssLocked(a))delete a[key];return true;}
       });
     })};
 });
 const ids=[...party,...groups.flatMap(gr=>gr.members)].map(x=>x.id);
 if(new Set(ids).size!==ids.length||new Set(groups.map(x=>x.id)).size!==groups.length)throw new TypeError('Duplicate combat ids');
 const foes=groups.flatMap(gr=>gr.members), living=list=>list.filter(x=>x.hp>0);
 const prepareEnemy=u=>{
   if(!nativeAI)return u;
   u.spells=[...new Set([...(u.spells||[]),...nativeAI.spellIds(u)])];
   if(chooseNative&&!u.regeneration)u.regeneration=nativeAI.regeneration(u);
   return u;
 };
 foes.forEach(prepareEnemy);
 // Keep the same initial art coordinates supplied by the renderer. The
 // model reserves real horizontal intervals when accepting a summon.
 const enemyX=new Map(),spectacleWidths=new Map();
 const enemyWidth=u=>spectacleWidths.get(u.id)??cfg.nativeEnemyWidths?.[u.group]??rules.shadowSummonProfile?.(u)?.bossWidth??g.DQ3DebugMonsters?.portrait(u.nativeId)?.w??24;
 const gap=8,span=foes.reduce((n,u)=>n+enemyWidth(u)+gap,-gap);
 let fallbackX=Math.max(0,Math.floor((256-span)/2));
 for(const u of foes){
   const proposed=cfg.nativeEnemyPositions?.[u.id]?.[0];
   enemyX.set(u.id,Number.isInteger(proposed)?proposed:fallbackX);
   fallbackX+=enemyWidth(u)+gap;
 }
 function freeEnemySlot(w,group,preferred){
   if(!Number.isInteger(w)||w<1||w>256)return null;
   const live=living(foes);
   const fits=x=>Number.isInteger(x)&&x>=0&&x+w<=256&&live.every(u=>{
     const left=enemyX.get(u.id),right=left+enemyWidth(u);
     return x+w+gap<=left||x>=right+gap;
   });
   if(fits(preferred))return preferred;
   // A matching defeated monster's vacancy is the most natural place to
   // re-use. Keep all existing living monsters still, even after a call.
   for(const u of foes)if(!u.hp&&u.group===group&&fits(enemyX.get(u.id)))return enemyX.get(u.id);
   for(const u of foes)if(!u.hp&&fits(enemyX.get(u.id)))return enemyX.get(u.id);
   // Otherwise search from the right edge of the formation, then anywhere
   // in the visible battle field. No clipping or overlap is allowed.
   const right=Math.max(0,...live.map(u=>enemyX.get(u.id)+enemyWidth(u)+gap));
   if(fits(right))return right;
   for(let x=0;x<=256-w;x++)if(fits(x))return x;
   return null;
 }
 let summonSerial=0;
 function summonInfo(species,actor){
   const same=species==='same';
   if(same)species=nativeAI?.idOf(actor)??-1;
   const group=groups.find(v=>same?v.id===actor.group:v.members.some(u=>u.nativeId===species));
   const row=g.DQ3DebugMonsterFacts?.[species],fact=g.DQ3_ENEMY_NATIVE_STATS?.get(species);
   const portrait=species>=0?g.DQ3DebugMonsters?.portrait(species):null;
   if(!same&&(!row||!fact||!portrait))return null;
   if(same&&!group)return null;
   const live=living(foes);
   if(live.length>=8||foes.length>=100)return null;
   const grpCount=groups.filter(v=>v.members.some(alive=>alive.hp>0)).length;
   if((!group||!group.members.some(u=>u.hp>0))&&grpCount>=4)return null;
   // New arrivals in an existing group use that group's art, while a
   // revival uses the original (possibly transformed) unit's own width.
   const width=same&&!actor.hp?enemyWidth(actor):cfg.nativeEnemyWidths?.[group?.id]??(same?enemyWidth(actor):portrait.w);
   if(live.reduce((n,u)=>n+enemyWidth(u)+gap,0)+width>240)return null;
   const x=freeEnemySlot(width,group?.id,same&&!actor.hp?enemyX.get(actor.id):null);
   if(x===null)return null;
   return {row,fact,portrait,group,same,species,x};
 }
 function summonEnemy(species,actor){
   const found=summonInfo(species,actor);
   if(!found)return false;
   const {row,fact,portrait,same}=found;
   const [name,hp,attack,defense,agility,experience,gold]=same?
     [actor.name,actor.maxHp,actor.battleBaseAttack??actor.attack,actor.battleBaseDefense??actor.defense,actor.battleBaseAgility??actor.agility,found.group.experience,found.group.gold]:row;
   const mp=same?actor.maxMp??fact?.mp??actor.mp:fact.mp;
   let group=found.group;
   if(!group){group={id:'called-'+species,name,experience,gold,members:[]};groups.push(group);}
   const id=group.id+':called-'+(++summonSerial);
   const u=prepareEnemy({...fighter({id,name,hp,maxHp:hp,attack,defense,agility,mp,maxMp:mp,nativeId:same?actor.nativeId:species},'enemy',group,spellRules),group:group.id});
   group.members.push(u);foes.push(u);enemyX.set(id,found.x);
   add('enemy-summon',{actor:actor.id,target:id,species:found.species,name,hp,group:group.id,enemySlotX:found.x});
   return true;
 }
 // Authored historical shadows summon a bounded, no-reward group with
 // the same non-overlap placement rules as native summons. Never resurrect
 // a slain copy, roll new medals or create ordinary encounter species.
 function summonShadow(actor) {
   const spec=rules.shadowSummonProfile?.(snapshot(actor));
   if(!spec||actor.shadowSummoned)return false;
   actor.shadowSummoned=true;
   if((actor.battleDoorSealUntil??0)>=turn){add('effect',{actor:actor.id,lines:['とびらの　ちからで','だれも　こなかった！']});return false;}
   const width=cfg.nativeEnemyWidths?.[spec.group]??spec.size[0];
   if(!Number.isInteger(width)||width<1||width>256)return false;
   const group={id:spec.group,name:spec.groupName??spec.name,gold:0,experience:0,members:[]};let called=0;
   for(let i=0;i<spec.count&&living(foes).length<8;i++){
     const x=freeEnemySlot(width,group.id,spec.preferred?.[i]);
     if(x===null)break;
     const id=group.id+':'+i,u={...fighter({id,name:spec.name,hp:spec.hp,maxHp:spec.hp,attack:spec.attack,defense:spec.defense,agility:spec.agility,mp:0,maxMp:0,spells:spec.spells,resistances:{death:2,banish:2,sleep:1,confuse:1,paralysis:1}},'enemy',group,spellRules),group:group.id,battleNoReward:true,shadowMinion:true};
     if(!called)groups.push(group);
     group.members.push(u);foes.push(u);enemyX.set(id,x);spectacleWidths.set(id,width);
     add('enemy-summon',{actor:actor.id,target:id,name:u.name,hp:u.hp,group:u.group,enemySlotX:x});called++;
   }
   if(!called)add('effect',{actor:actor.id,lines:['しかし　だれも　こなかった！']});
   return !!called;
 }
 // Rewind one recent exchange of HP, not the complete battle/inventory.
 // The small cap and one-use gate are intentional for this longer campaign.
 // Do not consume or duplicate items, gold, MP or alter story flags.
 let shadowRoundStart=null,shadowPreviousStart=null;
 function shadowRewind(actor){
   if(actor.shadowRewindUsed||actor.shadowRewindAt!==turn)return;
   actor.shadowRewindUsed=true;delete actor.shadowRewindAt;
   const before=shadowPreviousStart??shadowRoundStart;
   const updates=[];
   if(before){
     for(const u of [...living(party),actor]){
       const oldHp=before.get(u.id),limit=u===actor?Math.floor(u.maxHp*.35):u.maxHp;
       const amount=Math.max(0,Math.min(u.maxHp-u.hp,(oldHp??u.hp)-u.hp,limit));
       if(amount){u.hp+=amount;updates.push({id:u.id,hp:u.hp});}
     }
   }
   add('shadow-rewind',{actor:actor.id,updates,lines:[actor.name+'は','ときのすなを　つかった！','ひとつまえの　ときへ　もどった！']});
 }
 const voluntarilyFled=new Set(),banishedParty=[];
 // Resolve at execution, not when a player enters the commands. Keep the
 // selected group while any member is still in play; otherwise use list order.
 const groupWithTargets=id=>{
   const group=groups.find(v=>v.id===id);
   if(!group)return null;
   return group.members.some(x=>x.hp>0)?group:groups.find(v=>v.members.some(x=>x.hp>0))??null;
 };
 const snapshot=x=>spellRules||itemRules?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,Array.isArray(v)?v.slice():v&&typeof v==='object'?{...v}:v])):{...x};
 const clone=l=>l.map(snapshot);
 const pickTarget=(list,attacker)=>{
  if(!list.length)return null;
  const raw=rnd();
  const i=typeof rules.targetIndex==='function'?rules.targetIndex(list.length,raw,snapshot(attacker),rnd):Math.floor(raw*list.length);
  if(!Number.isInteger(i)||i<0||i>=list.length)throw new RangeError('Invalid battle target index');
  return list[i];
 };

 let phase='command',turn=1,attempts=0,sequence=0,events=[],award=null,delivered=false;
 // A few explicitly authored historical foes have a temporary elemental
 // shell. All other foes preserve the preexisting physical damage rules.
 const baseDamage=rules.damage;
 rules.damage=(a,t,r)=>{const n=baseDamage.call(rules,a,t,r);return g.DQ3RiftRealms?.armorDamage(t,n,turn)??n;};

 const dropKnockouts=[];
 function state(){
   return {phase,turn,attempts,ruleProvenance:rules.source,party:clone(party),
     groups:groups.map(gr=>({...gr,members:clone(gr.members),remaining:living(gr.members).length})),
     events:events.map(e=>({...e})),reward:award?{...award}:null,departure,finished:phase==='done'};
 }
 function add(type,extra={}){
   if(type==='spectacle-transform'){
     for(const a of g.DQ3Spectacle?.layout(extra.updates)??[]){enemyX.set(a.id,a.x);spectacleWidths.set(a.id,a.w);}
   }
   const targetId=extra.target??(['knockout','enemy-flee'].includes(type)?extra.actor:null);
   const crossing=abyssCloakPending.has(targetId)?foes.find(u=>u.id===targetId):null;
   if(crossing){
     const damage=abyssCloakPending.get(targetId);abyssCloakPending.delete(targetId);
     // The hit which caused the transition is real, capped at one third
     // of maximum HP. No fictitious death, banishment or excess damage.
     if(!['attack','critical-hit','hd-hurt','spell-damage','effectDamage'].includes(type)){
       type='effectDamage';extra={actor:extra.actor,target:targetId,damage,remainingHp:crossing.hp};
     }else{
       extra={...extra,damage,remainingHp:crossing.hp,...(Object.hasOwn(extra,'amount')?{amount:damage}: {})};delete extra.lines;
     }
   }
   const guarded=!crossing&&foes.find(u=>u.id===targetId&&abyssLocked(u));
   if(guarded&&!['abyss-block','spell-cast','item','link-begin','hd-skill','fighter-skill','physical-deflect','dream-swing','spell-fail'].includes(type)){
     type='abyss-block';extra={actor:extra.actor,target:guarded.id};
   }
   const event={sequence:sequence++,turn,type,...(dreamSwing?{dreamSwing:true}:{}),...extra};events.push(event);
   if(cfg.nativeDrops&&type==='knockout')dropKnockouts.push(event);
   if(crossing)events.push({sequence:sequence++,turn,type:'abyss-recloak',actor:crossing.id,target:crossing.id,remainingHp:crossing.hp,
     lines:[crossing.name+'は　ふしのころもを','まとった！','また　ちからが　とどかない！']});
 }
const dreamWeapon=a=>a.equippedSlots?.some(i=>['ゆめみのけん','ゆめみのしんけん'].includes(a.items?.[i]));
 let dreamSwing=false,departure=null;
 function result(type){
   phase=type;if(type==='victory'){
     award=g.DQ3Spectacle?.reward(groups)??{gold:0,experience:0};
     if(!g.DQ3Spectacle)for(const gr of groups){const count=gr.members.filter(u=>!u.fled&&!u.battleNoReward);award.gold+=gr.gold*count.filter(u=>!u.battleNoGold).length;award.experience+=gr.experience*count.filter(u=>!u.battleNoExp).length;}
     award=rewardWithLinks(award,party);
     const drop=cfg.nativeDrops&&g.DQ3NativeDrops?.select(foes,dropKnockouts,()=>Math.floor((cfg.dropRng?cfg.dropRng():rnd())*256));
     if(drop)award={...award,drop};
     else if(cfg.smallMedalDrops){
       const defeated=foes.filter(u=>u.hp<=0&&!u.fled&&!u.battleNoReward&&!u.battleSpectacle);
       const rare=g.DQ3MonsterMedals?.rollSmall(defeated.length,cfg.smallMedalRng??Math.random);
       if(rare)award={...award,drop:{...rare,monsterName:defeated[0]?.name||'まもの',multiple:defeated.length>1}};
     }
   }
   add(type,award??{});
 }
 function cursedRecoil(attacker,defender,dealt){
   if(dealt<=0||attacker.side!=='party'||defender.side!=='enemy'||!attacker.hp||
      !attacker.equippedSlots?.some(i=>attacker.items?.[i]==='もろはのつるぎ'))return;
   const damage=Math.floor(dealt/4)+1;
   attacker.hp=Math.max(0,attacker.hp-damage);
   add('effectDamage',{actor:attacker.id,target:attacker.id,damage,remainingHp:attacker.hp,
       lines:[attacker.name+'は　けんの　はんどうで',damage+'のダメージを　うけた！']});
   if(!attacker.hp)linkKnockout(attacker,turn,add);
 }
 function hurtArmor(attacker,target,dealt){
   if(dealt<=0||attacker.side!=='enemy'||target.side!=='party'||!attacker.hp)return;
   const backlash=(who,damage)=>{
    if(!who?.hp||damage<=0)return;
    who.hp=Math.max(0,who.hp-damage);
    add('effectDamage',{actor:target.id,target:who.id,damage,remainingHp:who.hp,lines:[who.name+'は　はねかえった',damage+'のダメージを　うけた！']});
    if(!who.hp)linkKnockout(who,turn,add);
   };
   if(medal?.has(target,'やいばのよろい')&&medal.banishable(attacker,rnd))backlash(attacker,Math.floor(dealt/2)+1);
   if(!magicSuppressed&&medal?.has(target,'なげきのたて'))backlash(pick(living(party),rnd),dealt);
 }
 function rubissDispel(attacker,actor){
   let changed=false;for(const [key,stat] of [['battleBaseAttack','attack'],['battleBaseDefense','defense'],['battleBaseAgility','agility']])if(Number.isFinite(actor[key])&&actor[stat]>actor[key]){actor[stat]=actor[key];delete actor[key];changed=true;}
   for(const k of ['battleMagicWardUntil','battleMagicWardStages','battleBreathWard','battleCelestialWardUntil','battleMirror','battleMagicBoostUntil','linkSupport','battlePolkaDefense','battleHeroDance','battleAttackScale'])if(Object.hasOwn(actor,k)){delete actor[k];changed=true;}
   if(changed)add('hd-skill-effect',{actor:attacker.id,target:actor.id,kind:'dispel',ok:true});
 }
 // Ordinary ancient machine: reflect one physical strike while its
 // signalled armour is active. No recursive counter and no inventory effects.
 function ancientRebound(attacker,target,guards){
   if(attacker.side!=='party'||target.side!=='enemy'||target.ancientStance!=='physical'||
      (target.ancientStanceUntil??0)<turn||target.ancientReflectUsed)return false;
   target.ancientReflectUsed=true;
   const amount=Math.min(attacker.hp,Math.max(1,Math.floor(rules.damage(snapshot(attacker),snapshot(attacker),rnd())*.5)));
   attacker.hp-=amount;
   add('effectDamage',{actor:target.id,target:attacker.id,damage:amount,remainingHp:attacker.hp,lines:[target.name+'は　こうげきを','はねかえした！']});
   if(!attacker.hp)linkKnockout(attacker,turn,add);return true;
 }
 function landCritical(attacker,actor,guards){
   if(ancientRebound(attacker,actor,guards))return 0;
   if(abyssLocked(actor)){add('abyss-block',{actor:attacker.id,target:actor.id});return 0;}
   let damage=rules.criticalDamage?.(snapshot(linkCombatStats(attacker,turn)),rnd())??g.DQ3_NATIVE_RULES?.criticalDamage(linkCombatStats(attacker,turn).attack,Math.floor(rnd()*256))??linkCombatStats(attacker,turn).attack;
   actor=deflectTarget(attacker,actor,party,foes,turn,special,rnd,add);
   damage=medal?.physical(attacker,actor,damage,rnd,true,magicSuppressed)??damage;
   if(!magicSuppressed&&['ゆうしゃのつるぎ','ハイパーノヴァ'].includes(medal?.weapon(attacker)))g.DQ3RiftRealms?.strikeWeakness(actor,'lightning',turn,add,attacker.id);
   damage=g.DQ3RiftRealms?.armorDamage(actor,damage,turn)??damage;
   const defended=guards.has(actor.id);
   if(defended)damage=rules.defend(damage);
   if(!magicSuppressed&&attacker.side==='enemy'&&medal?.has(actor,'なげきのたて'))damage=Math.floor(damage/2);
   damage=stanceDamage(actor,damage,turn);
   damage=g.DQ3_LINK_SUPPORT?.onIncoming(actor,damage,true,turn)??damage;
   if(!INT(damage,0,65535))throw new RangeError('Invalid critical damage');
   const oldHp=actor.hp;
   actor.hp=Math.max(0,actor.hp-damage);
   const dealt=oldHp-actor.hp;
   add('critical-hit',{actor:attacker.id,target:actor.id,damage,remainingHp:actor.hp,defended});
   if(actor.hp===0)linkKnockout(actor,turn,add);
   else if(dealt>0&&!abyssLocked(actor)&&attacker.side==='party'&&!magicSuppressed&&medal?.weapon(attacker)==='ルビスのしんけん')rubissDispel(attacker,actor);
   hurtArmor(attacker,actor,damage);
   cursedRecoil(attacker,actor,dealt);
   return dealt;
 }
 function physicalMiss(attacker,actor){
   if(attacker.side==='party'&&typeof rules.playerHitGate==='function')return rules.playerHitGate(snapshot(attacker),snapshot(actor),rnd);
   if(rules.dodge(snapshot(attacker),snapshot(actor),rnd()))return 'dodge';
   if((attacker.blinded||hdSand.has(attacker.id))&&
      ((rules.blindedMiss||spellRules?.blindMiss)?.({...snapshot(attacker),blinded:true},rnd)??(hdSand.has(attacker.id)&&rnd()<.625)))return 'attack-miss';
   return null;
 }
 function doWarriorHit(attacker,target,guards,scale,focus){
   if(ancientRebound(attacker,target,guards))return 0;
   if(abyssLocked(target)){add('abyss-block',{actor:attacker.id,target:target.id});return 0;}
   const miss=!focus&&physicalMiss(attacker,target);
   if(miss){add('hd-skill-effect',{actor:attacker.id,target:target.id,kind:'miss',ok:false});return 0;}
   let damage=Math.floor(rules.damage(snapshot(attacker),snapshot(target),rnd())*scale*(focus?2:1));
   if(guards.has(target.id))damage=rules.defend(damage);
   damage=stanceDamage(target,damage,turn);
   if(/メタル/.test(target.name))damage=Math.min(1,damage);
   if(!INT(damage))throw new RangeError('Invalid skill damage');
   const dealt=Math.min(damage,target.hp);
   target.hp-=dealt;
   add('hd-hurt',{actor:attacker.id,target:target.id,damage:dealt,remainingHp:target.hp});
   if(!target.hp){if(target.side==='party')target.condition='dead';add('knockout',{actor:target.id});}
   return dealt;
 }
 function combat(attacker,actor,guards,special=false,estimate=null,poison=false,normalAttack=false,hitStatus=null){
   if(!actor?.hp)return;
   if(ancientRebound(attacker,actor,guards))return 0;
   if(abyssLocked(actor)){add('abyss-block',{actor:attacker.id,target:actor.id});return 0;}
   const requested=actor;
   if(attacker.side==='enemy'&&actor.side==='party'){const p=g.DQ3_LINK_SUPPORT?.intercept(party,actor,turn,rnd);if(p){add('cover-hit',{actor:p.id,target:actor.id});actor=p;}}
   actor=coverTarget(attacker,actor,party,turn,spellRules?.special,add);
   if(skills&&attacker.side==='enemy'&&actor.side==='party'&&!spellRules?.special?.immune(actor,turn)&&covers.has(actor.id)){
     const guard=covers.get(actor.id);covers.delete(actor.id);
     if(guard.hp>0&&!Number.isInteger(guard.battleSleep)&&!guard.battleConfused&&!['asleep','sleep','paralyzed','confused'].includes(guard.condition)&&!spellRules?.special?.immune(guard,turn)&&
       (!spellRules?.special||spellRules.special.canAct(guard,[...party,...foes],turn))){
       add('cover-hit',{actor:guard.id,target:actor.id});actor=guard;
     }
   }
   if(spellRules?.special?.immune(actor,turn)||g.DQ3_LINK_SUPPORT?.immune(actor,turn)){add('spell-special',{actor:attacker.id,target:actor.id,kind:'iron-hit'});return;}
   if(attacker.side==='enemy'&&actor.side==='party'&&((fighterDodge.get(actor.id)??0)>=turn&&rnd()<.5||g.DQ3_LINK_SUPPORT?.evasion(actor,turn,rnd)||medal?.evade(actor,rnd))){add('dodge',{actor:attacker.id,target:actor.id});linkCounter(actor,attacker,{dodge:true},turn,add,rules,rnd,spellRules?.special);return;}
   const eq=normalAttack&&attacker.side==='party'?medal?.weapon(attacker):null;
   if(eq==='アサシンダガー'&&cfg.canEscape!==false&&medal?.assassination(actor,rnd)){
    const damage=actor.hp;actor.hp=0;
    add('spell-death',{actor:attacker.id,target:actor.id,damage,remainingHp:0,lines:[actor.name+'の　きゅうしょを　ついた！']});linkKnockout(actor,turn,add);return damage;
   }
   if(eq==='どくばり'){
    const fatal=actor.side==='enemy'&&!medal.boss(actor)&&cfg.canEscape!==false&&rnd()<1/8;
    const damage=fatal?actor.hp:1;
    actor.hp=Math.max(0,actor.hp-damage);
    add(fatal?'spell-death':'attack',{actor:attacker.id,target:actor.id,damage,remainingHp:actor.hp,...(fatal?{lines:[actor.name+'の　きゅうしょを　ついた！']}: {})});
    if(!actor.hp)linkKnockout(actor,turn,add);
    return damage;
   }
   let critOverride;
   if(eq==='まじんのオノ'){const p=rnd();if(p<1/8){add('attack-miss',{actor:attacker.id,target:actor.id});return;}critOverride=p<1/4;}
   if(eq==='はかいのつるぎ')critOverride=rnd()<1/16;
   if(attacker.battleCritical||special&&(typeof rules.criticalDamage==='function'||chooseNative))return landCritical(attacker,actor,guards);
   const focus=warriorCharge.get(attacker.id)===turn;
   if(focus)warriorCharge.delete(attacker.id);
   const miss=!focus&&physicalMiss(attacker,actor);
   if(miss){add(miss,{actor:attacker.id,target:actor.id});return;}
   // Native party crits, where enabled, are rolled after the hit gates.
   const perkCrit=normalAttack?(g.DQ3JobMastery?.perk(attacker,'critical')??0)+(eq==='さいしゅうおうぎ'?25:0):0;
   if(attacker.side==='party'&&(critOverride??((perkCrit>0&&rnd()<perkCrit/100)||(typeof rules.criticalDamage==='function'&&rules.playerCritical?.(snapshot(attacker),snapshot(actor),rnd))))){
     return landCritical(attacker,actor,guards);
   }
   if(!magicSuppressed&&['ゆうしゃのつるぎ','ハイパーノヴァ'].includes(eq))g.DQ3RiftRealms?.strikeWeakness(actor,'lightning',turn,add,attacker.id);
   let amt=attacker.linkSupport||actor.linkSupport?rules.damage(snapshot(linkCombatStats(attacker,turn)),snapshot(linkCombatStats(actor,turn)),rnd()):estimate??rules.damage(snapshot(attacker),snapshot(actor),rnd());
   if(!magicSuppressed&&(eq==='じごくのまそう'||eq==='てんがいのつるぎ'))amt=rules.damage(snapshot(linkCombatStats(attacker,turn)),{...snapshot(actor),defense:eq==='じごくのまそう'?0:Math.floor(linkCombatStats(actor,turn).defense/2)},rnd());
   if(focus&&!/メタル/.test(actor.name))amt=Math.min(65535,amt*2);
   actor=deflectTarget(attacker,actor,party,foes,turn,spellRules?.special,rnd,add);
   if(abyssLocked(actor)){add('abyss-block',{actor:attacker.id,target:actor.id});return 0;}
   amt=medal?.physical(attacker,actor,amt,rnd,!normalAttack,magicSuppressed)??amt;
   if(guards.has(actor.id))amt=rules.defend(amt);
   if(!magicSuppressed&&attacker.side==='enemy'&&medal?.has(actor,'なげきのたて'))amt=Math.floor(amt/2);
   amt=stanceDamage(actor,amt,turn);
   if(!INT(amt,0,65535))throw new RangeError('Damage rule returned invalid value');
   const oldHp=actor.hp;
   actor.hp=Math.max(0,actor.hp-amt);
   const dealt=oldHp-actor.hp;
   add('attack',{actor:attacker.id,target:actor.id,damage:amt,remainingHp:actor.hp,defended:guards.has(actor.id)});
   if(actor.hp===0)linkKnockout(actor,turn,add);
   if(eq&&!magicSuppressed&&dealt>0&&actor.hp>0&&!abyssLocked(actor)){const down=medal?.weaponDebuff(attacker,actor,rnd)??0;if(down)add('spell-buff',{actor:attacker.id,target:actor.id,stat:'defense',amount:-down,delta:-down});if(eq==='ルビスのしんけん')rubissDispel(attacker,actor);}
   hurtArmor(attacker,actor,amt);
   cursedRecoil(attacker,actor,dealt);
   if(attacker.side==='enemy'&&amt>0)linkCounter(actor,attacker,{intercepted:requested!==actor,damage:amt},turn,add,rules,rnd,spellRules?.special);
   if(actor.hp>0&&poison&&amt>0){
     // The observed adapter needs the equipment check here; the generic
     // status path already performs it in applyEnemyStatus. Never roll twice.
     if(rules.afterPoisonHit){if(!medal?.protects(actor,'poison',rnd))rules.afterPoisonHit({attacker,target:actor,rng:rnd,emit:add});}
     else if(nativeAI)applyEnemyStatus(attacker,actor,'poison',true);
   }
   if(actor.hp>0&&amt>0&&hitStatus)applyEnemyStatus(attacker,actor,hitStatus,true);
   return dealt;
 }
 function dreamStrike(c,guards){
   add('dream-swing',{actor:c.id});
   let total=0;
   dreamSwing=true;
   try{
     for(const target of living(foes))total+=combat(c,target,guards)??0;
   }finally{dreamSwing=false;}
   if(!total)return;
   const amount=Math.min(medal?.weapon(c)==='ゆめみのしんけん'?9999:50,Math.max(1,Math.floor(total/4))), healed=[];
   for(const a of living(party)){
     if(a.condition==='dead')continue;
     const gain=Math.max(0,Math.min(amount,a.maxHp-a.hp));
     if(gain){a.hp+=gain;healed.push({id:a.id,hp:a.hp,gain});}
   }
   if(healed.length)add('dream-mend',{actor:c.id,healed});
 }
 function spellInput(caster,c){
   return {caster,spellId:c.spell,targetId:c.target,groupId:c.group,party,groups,rng:rnd,emit:add,round:turn,noLinkEcho:c.noLinkEcho,allowBattleReturn:cfg.allowBattleReturn===true};
 }
 function itemInput(actor,c){
   return {actor,itemSlot:c.item,targetId:c.target,party,groups,groupId:c.group,encounterId:cfg.encounterId,equip:c.itemEquip===true,rng:rnd,emit:add,round:turn,allowBattleReturn:cfg.allowBattleReturn===true};
 }
 function sleepUsesTurn(actor){
   return !!spellRules?.losesTurn?.(actor,{rng:rnd,emit:add,sleepRecovery:rules.sleepRecovery});
 }
 function confusion(actor,guards){
   const enemy=actor.side==='enemy';
   const target=spellRules?.confusedTarget?.(actor,enemy?foes:party,enemy?party:foes,rnd);
   if(target===undefined)return false;
   add('effect',{actor:actor.id,lines:[actor.name+'は　こんらんしている！']});
   if(target)combat(actor,target,guards);
   spellRules?.finishConfusedAction?.(actor,add);
   return true;
 }
 function applyEnemyStatus(actor,target,status,onHit=false){
   if(!target?.hp||special?.immune(target,turn))return;
   if(status==='sleep'?Number.isInteger(target.battleSleep):target.condition&&target.condition!=='normal'&&target.condition!=='norm')return;
   if(medal?.protects(target,status,rnd))return;
   const luck=Math.max(0,Math.min(255,target.nativeLuck??0));
   const chance=onHit?(((384-luck)>>1)*96>>7)/256:.60*(1-luck/384);
   if(rnd()>=chance)return;
   if(status==='sleep')target.battleSleep=3;
   else target.condition=status;
   const line=status==='sleep'?'は　ねむってしまった！':status==='poison'?'は　どくに　おかされた！':'は　からだが　しびれた！';
   add('effect',{actor:actor.id,target:target.id,condition:status,lines:[target.name+line]});
 }
 let lastTimeStop=-1;
 function enemyAction(actor,guards,actionIndex=0){
   {
     const q={actor:snapshot(actor),party:clone(party),enemies:clone(foes),turn,actionIndex,rng:rnd,canCall:(species)=>!!summonInfo(species,actor)};
     const traced=rules.enemyAction?.(q);
     if(nativeAI&&!traced)prepareEnemy(actor);
     const choice=traced??chooseNative?.(q);
     // Scripted actions used exclusively by regular ancient encounters.
     if(choice?.release)delete actor.ancientPending;
     if(choice?.type==='ancient-cancel'){
       delete actor.ancientPending;add('effect',{actor:actor.id,lines:choice.lines});return;
     }
     if(choice?.type==='ancient-prepare'){
       actor.ancientPending={key:choice.key,hp:actor.hp};add('effect',{actor:actor.id,lines:choice.lines});return;
     }
     if(choice?.type==='ancient-lock'){
       const t=living(party).slice().sort((a,b)=>b.defense-a.defense)[0];
       if(t){actor.battleFocusTarget=t.id;add('effect',{actor:actor.id,target:t.id,lines:[actor.name+'は',t.name+'に　ねらいを　さだめた！']});}return;
     }
     if(choice?.type==='ancient-stance'){
       if(actor.ancientMirror){delete actor.battleMirror;delete actor.ancientMirror;}
       actor.ancientStance=choice.mode;actor.ancientStanceUntil=turn+1;delete actor.ancientReflectUsed;
       if(choice.mode==='magic'){actor.battleMirror=true;actor.ancientMirror=true;}
       add('effect',{actor:actor.id,lines:choice.lines});return;
     }
     if(choice?.type==='ancient-recover'){
       if(choice.clean){delete actor.blinded;delete actor.battleSeal;delete actor.battleConfused;delete actor.battleSleep;
         if(actor.condition!=='dead')actor.condition='normal';
         for(const [key,stat] of [['battleBaseAttack','attack'],['battleBaseDefense','defense'],['battleBaseAgility','agility']])
           if(Number.isFinite(actor[key])&&actor[stat]<actor[key]){actor[stat]=actor[key];delete actor[key];}
       }
       if(choice.dispel)for(const u of living(party)){g.DQ3BattleSpells?.removeBuffs?.(u);removeLinkBuffs(u);delete u.battleMirror;delete u.battleMirrorOnce;}
       const amount=Math.max(0,Math.min(actor.maxHp-actor.hp,choice.amount??0));actor.hp+=amount;
       actor.mp=Math.min(actor.maxMp??actor.mp,actor.mp+(choice.mp??0));
       add('effect',{actor:actor.id,lines:[actor.name+'は　ちからを　とりもどした！'],remainingMp:actor.mp});
       if(amount)add('regenerate',{actor:actor.id,amount,remainingHp:actor.hp});return;
     }
     if(choice?.type==='ancient-burst'){
       add('effect',{actor:actor.id,lines:[actor.name+'は　メガンテを　となえた！']});
       for(const u of living(party)){
         const v=coverTarget(actor,u,party,turn,special,add);if(!v?.hp||special?.immune(v,turn))continue;
         const raw=choice.power[0]+Math.floor(rnd()*(choice.power[1]-choice.power[0]+1));const damage=Math.min(v.hp,stanceDamage(v,guards.has(v.id)?Math.floor(raw/2):raw,turn));
         v.hp-=damage;add('effectDamage',{actor:actor.id,target:v.id,damage,remainingHp:v.hp});if(!v.hp)linkKnockout(v,turn,add);
       }
       actor.hp=0;actor.condition='dead';actor.battleNoReward=true;add('knockout',{actor:actor.id});return;
     }
     if(choice?.type==='shadow-rewind-tell'){
       if(!actor.shadowRewindUsed){actor.shadowRewindAt=turn+1;add('effect',{actor:actor.id,lines:[actor.name+'は','ときのすなを　てにした。']});}return;
     }
     if(choice?.type==='shadow-rewind'){shadowRewind(actor);return;}
     if(choice?.type==='shadow-summon'){
       add('effect',{actor:actor.id,lines:actor.id.startsWith('mu-midboss-8')?[actor.name+'は','ぶんしんした！']:[actor.name+'は','なかまを　よんだ！']});
       summonShadow(actor);return;
     }
     if(choice?.type==='time-stop'&&lastTimeStop!==turn){
       const target=pickTarget(living(party).filter(u=>!u.battleTimeStop),actor);
       if(target){lastTimeStop=turn;
         // The same bracelet already carries the party across eras.
         // Holding it in inventory is not enough; only its wearer is protected.
         const timeBracelet=Array.isArray(target.equippedSlots)
           ?target.equippedSlots.some(i=>target.items?.[i]==='ときのうでわ')
           :target.equipment?.includes('ときのうでわ');
         if(timeBracelet){add('effect',{actor:actor.id,target:target.id,kind:'time-guard',lines:[actor.name+'は　ときを　とめた！','ときのうでわが　ひかり',target.name+'の　ときを　まもった！']});return;}
         target.battleTimeStop=true;
         add('effect',{actor:actor.id,target:target.id,lines:[actor.name+'は　ときを　とめた！',target.name+'の　ときが　とまった！']});return;}
     }
     if(choice?.type==='physical-only'){
       let target=choice.focus?living(party).find(u=>u.id===actor.battleFocusTarget):null;
       if(!target){target=pickTarget(living(party),actor);if(choice.focus&&target)actor.battleFocusTarget=target.id;}
       if(target)combat(actor,target,guards);return;
     }
     if(choice?.type==='wait'){add('effect',{actor:actor.id,lines:choice.lines??[actor.name+'は　ようすを　みている。']});return;}
     if(choice?.type==='restore-mp'){
       actor.mp=actor.maxMp??actor.mp;add('effect',{actor:actor.id,lines:choice.lines??[actor.name+'の　まりょくが　もどった！'],remainingMp:actor.mp});return;
     }
     if(choice?.type==='meditate'){
       const amount=Math.min(actor.maxHp-actor.hp,choice.amount??500);actor.hp+=amount;
       add('effect',{actor:actor.id,lines:[actor.name+'は　めいそうした！']});
       add('regenerate',{actor:actor.id,amount,remainingHp:actor.hp});return;
     }
     if(choice?.type==='summon'){
       add('effect',{actor:actor.id,lines:[actor.name+'は　なかまを　よんだ！']});
       if((actor.battleDoorSealUntil??0)>=turn){add('effect',{actor:actor.id,lines:['とびらの　ちからで','だれも　こなかった！']});return;}
       if(!summonEnemy(choice.species,actor))add('effect',{actor:actor.id,lines:['しかし　だれも　こなかった！']});return;
     }
     if(choice?.type==='multi-strike'&&Number.isInteger(choice.hits)){
       add('effect',{actor:actor.id,lines:choice.lines??[actor.name+'は　つづけて　おそいかかった！']});
       for(let i=0;i<Math.min(4,Math.max(1,choice.hits));i++){
        const t=(choice.focus&&living(party).find(u=>u.id===actor.battleFocusTarget))||pickTarget(living(party),actor);if(!t||!actor.hp)break;
        const estimate=Math.max(1,Math.floor(rules.damage(snapshot(actor),choice.pierce?{...snapshot(t),defense:0}:snapshot(t),rnd())*Math.max(.1,Math.min(2,choice.ratio??1))));
        combat(actor,t,guards,false,estimate);
       }return;
     }
     if(choice?.type==='status-attack'){combat(actor,pickTarget(living(party),actor),guards,false,null,false,false,choice.status);return;}
     if(choice?.type==='status-breath'){
       const name={sleep:'あまいいき',poison:'どくのいき',paralyzed:'やけつくいき'}[choice.status];
       add('breath',{actor:actor.id,name,lines:[actor.name+'は　'+name+'を　はいた！']});
       for(const u of living(party))applyEnemyStatus(actor,u,choice.status);
       return;
     }
     if(choice?.type==='mp-dance'&&(choice.all||choice.amount)){
       const victims=choice.all?living(party):[pickTarget(living(party),actor)].filter(Boolean);
       if(!victims.length)return;
       add('effect',{actor:actor.id,lines:[actor.name+'は　ふしぎな　おどりを','おどった！']});
       for(const u of victims){const n=Math.min(u.mp,choice.amount??(3+Math.floor(rnd()*8)));u.mp-=n;
        add('spell-drain-mp',{actor:actor.id,target:u.id,remainingMp:u.mp,casterMp:actor.mp,amount:n,gained:0});}
       return;
     }
     if(choice?.type==='mp-dance'){
       const u=pickTarget(living(party),actor);if(!u)return;
       const n=Math.min(u.mp,3+Math.floor(rnd()*8));u.mp-=n;
       add('effect',{actor:actor.id,target:u.id,remainingMp:u.mp,lines:[actor.name+'は　ふしぎな　おどりを','おどった！']});
       add('spell-drain-mp',{actor:actor.id,target:u.id,remainingMp:u.mp,casterMp:actor.mp,amount:n,gained:0});
       return;
     }
     if(choice?.type==='flee'){
       actor.hp=0;actor.fled=true;voluntarilyFled.add(actor.id);add('enemy-flee',{actor:actor.id});return;
     }
     if(choice?.type==='poison-attack'){combat(actor,pickTarget(living(party),actor),guards,false,null,true);return;}
     if(choice?.type==='guard'){
       if(choice.absorbs!==false)guards.add(actor.id);
       add('effect',{actor:actor.id,...(Number.isInteger(choice.frames)?{frames:choice.frames,enemyGuard:true}:{}),lines:[actor.name+'は　みをまもっている。']});return;
     }
     if(choice?.type==='critical'||choice?.type==='critical-roll'){
       const target=(choice.focus&&living(party).find(u=>u.id===actor.battleFocusTarget))||pickTarget(living(party),actor);
       const crit=choice.type==='critical'||Math.floor(rnd()*256)<choice.threshold;
       if(choice.lines)add('effect',{actor:actor.id,lines:choice.lines});
       if(target&&!crit&&choice.missOnFail){add('effect',{actor:actor.id,target:target.id,lines:['ミス！']});return;}
       if(target)combat(actor,target,guards,crit);
       return;
     }
     if(choice?.type==='sweep'||choice?.type==='bite'){
       const bite=choice.type==='bite';
       add('effect',{actor:actor.id,lines:choice.lines??[actor.name+(bite?'は　かみくだいた！':'は　のしかかってきた！')]});
       const victims=bite?[pickTarget(living(party),actor)]:living(party);
       for(const u of victims){
        if(!u?.hp)continue;
        const v=coverTarget(actor,u,party,turn,special,add);
        if(!v?.hp||special?.immune(v,turn))continue;
        const n=Math.max(0,bite?150+Math.floor(rnd()*51):Math.floor(actor.attack/2-v.defense/4));
        const d=stanceDamage(v,guards.has(v.id)?Math.floor(n/2):n,turn);
        v.hp=Math.max(0,v.hp-d);
        add('effectDamage',{actor:actor.id,target:v.id,damage:d,remainingHp:v.hp});
        if(!v.hp)linkKnockout(v,turn,add);
       }
       return;
     }
     if(choice?.type==='dispel'){
       add('effect',{actor:actor.id,lines:[actor.name+'は　いてつくはどうを','はなった！']});
       for(const u of living(party)){
        g.DQ3BattleSpells?.removeBuffs?.(u);removeLinkBuffs(u);
        delete u.battleMirror;delete u.battleMirrorOnce;delete u.battleMagicBoostUntil;delete u.battleTailwindUntil;
        fighterDodge.delete(u.id);warriorCharge.delete(u.id);guards.delete(u.id);
       }
       return;
     }
     if(choice?.type==='sleep-glare'){
       const u=pickTarget(living(party),actor);
       if(u){
        add('effect',{actor:actor.id,lines:[actor.name+'は　あやしいひとみで',u.name+'を　みつめた！']});
        if(!special?.immune(u,turn)&&!medal?.protects(u,'sleep',rnd)){
         u.battleSleep=3;
         add('effect',{actor:actor.id,target:u.id,lines:[u.name+'は　ねむってしまった！']});
        }
       }
       return;
     }
     if(choice?.type==='breath'&&Array.isArray(choice.power)&&choice.power.length===2&&choice.power.every(v=>INT(v,0,999))&&choice.power[0]<=choice.power[1]){
       add('breath',{actor:actor.id,name:choice.name??'ほのお',...(traced?{}:{lines:[actor.name+'は　'+(choice.name??'ほのお')+'を　はいた！']})});
       for(const u of living(party)){
        if(!actor.hp)break;
        if(!u.hp)continue;
        const v=breathTarget(actor,coverTarget(actor,u,party,turn,special,add),turn,spellRules,add);if(!v)continue;
        const n=choice.power[0]+Math.floor(rnd()*(choice.power[1]-choice.power[0]+1));
        const element=choice.element??(/(ふぶき|吹雪|つめたい|こごえ|かがやく)/.test(choice.name||'')?'ice':'fire');
        const reduced=spellRules?.mitigateBreath?.(v,n,element,turn)??medal?.reduce(v,n,'breath',element)??n;
        const d=stanceDamage(v,choice.guardable&&guards.has(v.id)?Math.floor(reduced/2):reduced,turn);
        v.hp=Math.max(0,v.hp-d);add('effectDamage',{actor:actor.id,target:v.id,damage:d,remainingHp:v.hp});
        if(!v.hp)linkKnockout(v,turn,add);
       }return;
     }
     // Non-spell elemental waves used by the authored ancient shadows.
     // They emit ordinary effect/damage events; guard and elemental gear
     // work, while spell reflection and the breath ward do not apply.
     if(choice?.type==='element-wave'&&Array.isArray(choice.power)){
       add('effect',{actor:actor.id,lines:choice.lines??[actor.name+'は　'+choice.name+'を　はなった！']});
       const victims=choice.single?[pickTarget(living(party),actor)]:living(party);
       for(const u of victims){
        if(!u?.hp)continue;
        const v=coverTarget(actor,u,party,turn,special,add);if(!v?.hp||special?.immune(v,turn))continue;
        const n=choice.power[0]+Math.floor(rnd()*(choice.power[1]-choice.power[0]+1));
        const reduced=medal?.reduce(v,n,'spell',choice.element)??n;
        const d=stanceDamage(v,guards.has(v.id)?Math.floor(reduced/2):reduced,turn);
        v.hp=Math.max(0,v.hp-d);add('effectDamage',{actor:actor.id,target:v.id,damage:d,remainingHp:v.hp});
        if(!v.hp)linkKnockout(v,turn,add);
       }return;
     }
     if(choice?.type==='fusion'&&spellRules){
       if(g.DQ3DualCast?.enemyFusion(actor,choice.spells,[{id:'party',members:party}],{rng:rnd,emit:add,round:turn,party:foes}))return;
     }
     if(choice?.type==='spell'&&spellRules){
       const spell=spellRules.list(actor,turn).find(v=>v.id===choice.id);
       const targetId=choice.target??(spell?.target==='member'?actor.id:pickTarget(living(party),actor)?.id);
       const input={caster:actor,spellId:choice.id,targetId,groupId:'party',
         party:choice.groupOnly?foes.filter(u=>u.group===actor.group):foes,groups:[{id:'party',members:party}],rng:rnd,emit:add,round:turn,enemyPower:choice.power,guardedTargets:guards,coverTarget:t=>choice.id==='bashirura'?t:coverTarget(actor,t,party,turn,special,add)};
       if(choice.id==='zaoral'||choice.id==='zaorik'){
         const revived=foes.find(u=>u.id===targetId&&!u.hp&&!u.fled);
         if(revived&&foes.some(u=>u.id.includes(':called-'))){
           const reserve=summonInfo('same',revived);
           if(!reserve){
             add('spell-cast',{actor:actor.id,spell:choice.id,name:spell?.name??'ザオリク',remainingMp:actor.mp});
             add('spell-fail',{actor:actor.id,spell:choice.id,reason:'missing-target'});return;
           }
           input.emit=(type,extra)=>{
             if(type==='spell-status'&&extra?.target===revived.id&&extra.condition==='revived'){
               enemyX.set(revived.id,reserve.x);
               add(type,{...extra,enemySlotX:reserve.x});
             }else add(type,extra);
           };
         }
       }
       if(spellRules.validate(input)?.ok){
         const unlimited=nativeAI&&actor.mp===255&&g.DQ3_ENEMY_NATIVE_STATS?.get(actor.nativeId)?.unlimitedMp;
         const beforeBanish=choice.id==='bashirura'?clone(party):null;
         if(beforeBanish&&(targetId==='hero'||living(party).length===1)){
           const cost=spell?.mp??7;if(!unlimited)actor.mp=Math.max(0,actor.mp-cost);
           add('spell-cast',{actor:actor.id,spell:choice.id,name:'バシルーラ',remainingMp:actor.mp});
           add('spell-fail',{actor:actor.id,target:targetId,reason:'resisted'});return;
         }
         if(choice.id==='megante'&&nativeAI&&!traced){
           add('spell-cast',{actor:actor.id,spell:'megante',name:'メガンテ',remainingMp:actor.mp-1});
           actor.mp=Math.max(0,actor.mp-1);
           for(const u of living(party)){
             if(special?.immune(u,turn)||medal?.protectDeath(u,'megante',rnd)||rnd()<.15){add('spell-fail',{actor:actor.id,target:u.id,reason:'resisted'});continue;}
             u.hp=0;u.condition='dead';add('spell-special',{actor:actor.id,target:u.id,kind:'smash',remainingHp:0});
           }
           actor.hp=0;actor.condition='dead';actor.battleNoReward=true;add('spell-special',{actor:actor.id,target:actor.id,kind:'sacrifice',remainingHp:0});return;
         }
         spellRules.cast(input);
         if(beforeBanish){
           for(let i=party.length-1;i>=0;i--){
             const u=party[i],old=beforeBanish.find(v=>v.id===u.id);
             if(u.fled&&!u.hp&&old?.hp>0){
               const restored={...u,hp:old.hp,condition:old.condition};delete restored.fled;
               banishedParty.push(restored);party.splice(i,1);
             }
           }
         }
         if(unlimited)actor.mp=255;
         return;
       }
       if(choice.attemptFail){
         const name=g.DQ3BattleSpells?.catalog?.[choice.id]?.name??(choice.id==='megante'?'メガンテ':'じゅもん');
         add('spell-cast',{actor:actor.id,spell:choice.id,name,remainingMp:actor.mp});
         add('spell-fail',{actor:actor.id,spell:choice.id,reason:'mp'});return;
       }
       if(!traced&&nativeAI){add('effect',{actor:actor.id,lines:[actor.name+'は　ようすを　みている。']});return;}
     }
   }
   combat(actor,pickTarget(living(party),actor),guards);
 }
 const turnOrder=(list,commands)=>list.map((c,i)=>[c,rules.initiative(snapshot(initiativeActor(c,turn)),rnd()),i,(special?.prioritizes(commands?.get(c.id),c,[...party,...foes],turn)||0)+skillPriority(commands?.get(c.id)?.skill)])
  .sort((a,b)=>b[3]-a[3]||b[1]-a[1]||(rules.laterInitiativeFirst?b[2]-a[2]:a[2]-b[2]));
 function repeatEnemy(actor,guards){
   if(actor.battleSpectacleAt===turn)return;
   if(actor.battleWeakUntil===turn-1&&g.DQ3RiftRealms?.armored(actor))add('effect',{actor:actor.id,lines:['まりょくの　かべが','ふたたび　あらわれた！']});
   const n=rules.enemyActionCount?.(snapshot(actor),rnd,turn)??(chooseNative?nativeAI?.count(actor,rnd):null)??1;
   if(!INT(n,1,3))throw new RangeError('Invalid enemy action count');
   for(let i=0;i<n&&activeEnemy(actor)&&!['dead','paralyzed'].includes(actor.condition);i++)enemyAction(actor,guards,i);
 }
 const activeEnemy=actor=>actor.hp>0&&living(party).length>0;
 function enemyTurn(guards){
   const order=turnOrder(living(foes));
   rules.reserveEnemy?.({foes:clone(living(foes)),party:clone(living(party)),rng:rnd,turn});
   for(const [e] of order){if(!living(party).length)break;if(flinch.delete(e.id)||e.battleSmile){delete e.battleSmile;add('hd-flinch',{actor:e.id});continue;}if(!sleepUsesTurn(e)&&!confusion(e,guards))repeatEnemy(e,guards);}
 }
 function round(commands){
   if(phase!=='command')throw new Error('Battle is not awaiting commands');
   const actors=living(party), usable=living(foes);
   for(const a of actors)a.battleRoundHp=a.hp;
   if(!actors.length||!usable.length)throw new Error('Both sides need a conscious fighter');
   if(!Array.isArray(commands)||commands.length!==actors.length)throw new TypeError('Provide each living party member one command');
   validateLinks(commands,actors,turn,special);
   const by=new Map(commands.map(c=>[c?.actor,c])), enemySpells=new Set();
   for(const actor of actors){
     const c=by.get(actor.id);
     if(c&&!commandOK(c))continue;
     if(c?.type==='linkWait')continue;
     if(c?.type==='skill'){
       const h=(hd||fighterEnabled)&&hdSkills(actor,{hd,fighter:fighterEnabled}).find(v=>v.id===c.skill);
       if(!h||actor.mp<h.mp||!(['party','all','self'].includes(h.target)||h.target==='ally'&&actors.some(v=>v.id===c.target)||h.target==='enemy'&&usable.some(v=>v.id===c.target)||h.target==='group'&&groups.some(v=>v.id===c.target&&living(v.members).length)))throw new TypeError('Invalid skill or target for '+actor.id);
       continue;
     }
     if(c?.type==='cover'){
       if(!skills||!knowsCover(actor,fighterEnabled)||!actors.some(v=>v!==actor&&v.id===c.target))throw new TypeError('Invalid cover target');
       continue;
     }
     if(c?.type==='dragon'&&special?.dragon(actor,turn))continue;
     if(c?.type==='spell'&&spellRules){
       const validation=g.DQ3DualCast?.validate(actor,c,(a,v)=>spellRules.validate(spellInput(a,v)))??spellRules.validate(spellInput(actor,c));
       if(!validation?.ok)throw new TypeError('Invalid spell or target for '+actor.id);
       if(c.group&&['enemyGroup','group','enemy'].includes(validation.spell?.target))enemySpells.add(actor.id);
     }else if(c?.type==='item'&&itemRules){
       if(!itemRules.validate(itemInput(actor,c))?.ok)throw new TypeError('Invalid item or target for '+actor.id);
     }else if(!c||!listTypes.includes(c.type)||c.type==='attack'&&!groups.some(gr=>gr.id===c.group&&living(gr.members).length))
       throw new TypeError('Invalid command or empty target group for '+actor.id);
   }
   events=[];covers.clear();
   if(cfg.encounterId==='mu-midboss-7'){
     shadowPreviousStart=shadowRoundStart;
     shadowRoundStart=new Map([...party,...foes].map(u=>[u.id,u.hp]));
   }
   for(const foe of usable)if(foe.ancientStance&&(foe.ancientStanceUntil??0)<turn){
     if(foe.ancientMirror){delete foe.battleMirror;delete foe.ancientMirror;}
     delete foe.ancientStance;delete foe.ancientStanceUntil;delete foe.ancientReflectUsed;
   }
   const guards=new Set(actors.filter(c=>by.get(c.id).type==='defend'&&commandOK(by.get(c.id))).map(c=>c.id));
   const escape=actors.find(c=>by.get(c.id).type==='escape'&&commandOK(by.get(c.id)));
   if(escape){
     attempts++;
     add('escape-attempt',{actor:escape.id,attempt:attempts});
     const permitted=cfg.canEscape!==false;
     const success=permitted&&!!rules.escape({attempts,party:clone(actors),enemies:clone(usable)},rnd());
     if(success){result('escaped');return state();}
     add('escape-blocked',{actor:escape.id,allowed:permitted});
     // Confirmed for solo; whole party behavior is a research assumption.
     enemyTurn(new Set());
   } else {
     if(rules.reserveBeforeInitiative===true)rules.reserveEnemy?.({foes:clone(foes),party:clone(actors),rng:rnd,turn,commands:clone(commands)});
     const order=turnOrder([...actors,...usable],by);
     if(rules.reserveBeforeInitiative!==true)rules.reserveEnemy?.({foes:clone(usable),party:clone(actors),rng:rnd,turn});
     actions:for(const [c] of order){
       if(!c.hp||!living(party).length||!living(foes).length||special?.immune(c,turn)||special&&!special.canAct(c,[...party,...foes],turn))continue;
       if(c.side==='party'&&c.battleTimeStop){
         delete c.battleTimeStop;add('effect',{actor:c.id,lines:[c.name+'は　ときが　とまり','うごけない！']});continue;
       }
       if(c.side==='party'&&!commandOK(by.get(c.id))){add('effect',{actor:c.id,lines:[c.name+'の　ちからは','ふうじられている！']});continue;}
       if(by.get(c.id)?.type==='linkWait')continue;
       if(c.side==='enemy'&&(flinch.delete(c.id)||c.battleSmile)){delete c.battleSmile;add('hd-flinch',{actor:c.id});continue;}
       if(special?.immune(c,turn)||sleepUsesTurn(c))continue;
       if(c.side==='party'&&!magicSuppressed&&medal?.has(c,'はんにゃのめん')){c.battleConfused=true;delete c.battleConfusionTurns;}
       if(confusion(c,guards))continue;
       if(c.side==='enemy'){repeatEnemy(c,guards);continue;}
       if(special?.dragon(c,turn)&&special.dragonBreath(c,living(foes),turn,{rng:rnd,emit:add,hit:(target,raw)=>{
        if(abyssLocked(target)){add('abyss-block',{actor:c.id,target:target.id});return;}
        const amount=stanceDamage(target,raw,turn);
        target.hp=Math.max(0,target.hp-amount);
        add('effectDamage',{actor:c.id,target:target.id,damage:amount,remainingHp:target.hp});
        if(!target.hp)add('knockout',{actor:target.id});
       }}))continue;
       const op=by.get(c.id);
       const eq=medal?.weapon(c);
       if(!magicSuppressed&&(medal?.has(c,'じごくのよろい')&&rnd()<1/3||op.type==='attack'&&eq==='はかいのつるぎ'&&rnd()<1/4)){
         add('effect',{actor:c.id,lines:[c.name+'は　のろいで','うごけなかった！']});continue;
       }
       const repeats=beastActionCount(c,op,turn);
       let lastTarget=null;
       for(let n=0;n<repeats;n++){
       if(n&&(!aliveToRepeat(c)||!living(foes).length||special?.immune(c,turn)))break;
       if(op.type==='skill'){
         executeSkill(c,op,{party,foes,groups,allowSpectacle:cfg.allowSpectacle!==false,groupWithTargets,living,rnd,add,rules,snapshot,flinch,hdSand,fighterDodge,special,turn,warriorCharge,treasury:cfg.treasury,warriorHit:(a,t,scale,focus)=>doWarriorHit(a,t,guards,scale,focus),warriorCritical:(a,t)=>landCritical(a,t,guards)});
         continue;
       }
       if(op.type==='cover'){
        const target=party.find(v=>v.id===op.target);
        if(target?.hp>0&&!covers.has(target.id)){covers.set(target.id,c);add('cover-ready',{actor:c.id,target:target.id});}
        continue;
       }
       if(op.type==='defend'){add('defend',{actor:c.id});continue;}
       if(op.type==='spell'){
        if(op.secondSpell){
         const out=g.DQ3DualCast.play(c,op,groups,(a,v)=>spellRules.validate(spellInput(a,v)),(a,v)=>spellRules.cast(spellInput(a,v)),a=>!special?.immune(a,turn),{rng:rnd,emit:add,round:turn,party});
         if(out?.departure==='rura'){departure='rura';phase='escaped';return state();}
         if(out?.interruptRound)break actions;
         continue;
        }
        let spellOp=op;
        if(enemySpells.has(c.id)){
         const group=groupWithTargets(op.group);
         if(group&&group.id!==op.group)spellOp={...op,group:group.id,target:op.target?living(group.members)[0]?.id:undefined};
        }
         const args=spellInput(c,spellOp);
         if(n&&!spellRules.validate(args)?.ok)break;
        const out=spellRules.cast(args);
        if(out?.departure==='rura'){departure='rura';phase='escaped';return state();}
        if(out?.interruptRound)break actions;
        continue;
       }
       if(op.type==='item'){
         const played=itemRules.use(itemInput(c,op));
         if(played?.departure==='wing'){departure='wing';phase='escaped';return state();}
         if(!played?.equipped)continue;
         c.weaponScope=magicSuppressed&&['ゆめみのけん','ゆめみのしんけん'].includes(medal?.weapon(c))?null:g.DQ3FieldInventory?.weaponScope(medal?.weapon(c));
       }
       if(!magicSuppressed&&op.type==='attack'&&eq==='りりょくのつえ'&&c.mp>=3){
         c.mp-=3;add('equipment-mp',{actor:c.id,remainingMp:c.mp});
       }
       const group=groupWithTargets(op.group);
       const candidates=living(group?.members??[]);
       if(op.type==='attack'&&!magicSuppressed&&dreamWeapon(c)){dreamStrike(c,guards);continue;}
       if(op.type==='attack'&&c.weaponScope){
         for(const target of c.weaponScope==='all'?living(foes):candidates)combat(c,target,guards,false,null,false,true);
         continue;
       }
       const retained=n&&candidates.find(t=>t.id===lastTarget);
       const chosen=!retained&&candidates.length&&rules.playerTarget?.(snapshot(c),clone(candidates),rnd);
       const target=retained||(chosen?candidates.find(t=>t.id===chosen.id):pickTarget(candidates,c));
       if(!target){add('no-target',{actor:c.id,group:op.group});continue;}
       lastTarget=target.id;
       combat(c,target,guards,false,chosen?.damage,false,true);
       if(op.type==='attack'&&(eq==='はやぶさのけん'||!magicSuppressed&&eq==='ラミアスのつるぎ'&&medal?.ramiasRepeat(c,rnd))&&aliveToRepeat(c)){
         const next=target.hp>0?target:pick(living(group?.members??[]),rnd);
         if(next)combat(c,next,guards,false,null,false,true);
       }
       }
     }
   }
   if(living(party).length)finishFireLink(foes,turn,add,special);
   if(!magicSuppressed&&living(foes).length)for(const a of living(party)){
     if(special?.immune(a,turn))continue;
     const amount=medal?.orgoHeal(a)??0;if(amount>0){a.hp+=amount;add('regenerate',{actor:a.id,amount,remainingHp:a.hp});}
   }
   for(const foe of foes)if(abyssCloakPending.has(foe.id))add('effectDamage',{target:foe.id});
   if(!living(party).length||living(party).every(u=>u.condition==='paralyzed'))result('defeated');
   else if(!living(foes).length)result(cfg.nativeAllFled&&foes.every(f=>voluntarilyFled.has(f.id))?'enemies-fled':'victory');
   else {
     if(typeof rules.regenerate==='function'||chooseNative)for(const foe of living(foes)){
       if(!foe.regeneration)continue;
       const base=[0,20,50,100][foe.regeneration]??0;
       const want=rules.regenerate?.({foe:{...foe},round:turn},rnd())??Math.floor(base*(.88+.24*rnd()));
       if(!INT(want))throw new RangeError('Invalid regeneration amount');
       const recovered=Math.min(want,foe.maxHp-foe.hp);
       if(recovered>0){foe.hp+=recovered;add('regenerate',{actor:foe.id,amount:recovered,remainingHp:foe.hp});}
     }
     for(const [id,expires] of warriorCharge)if(expires<=turn||!party.find(a=>a.id===id&&a.hp>0))warriorCharge.delete(id);
     finishSkills(party,turn,add,magicSuppressed);special?.finishRound([...party,...foes],turn,add);advanceLinkSupport(party,turn+1,add);
     turn++;
   }
   return state();
 }
 function acknowledge(){
   if(!['victory','defeated','escaped','enemies-fled'].includes(phase))return state();
   const outcome=phase;
   phase='done';
   if(!delivered){delivered=true;const final=clone(party);final.forEach(a=>{delete a.battleNoMagic;special?.clear(a);});cfg.onFinish?.({outcome,departure,turn,party:final,banished:clone(banishedParty).map(a=>{special?.clear(a);return a;}),reward:award?{...award}:null});}
   return state();
 }
 if(!living(party).length||!living(foes).length)throw new RangeError('Both sides must start with living fighters');
 const canAutoRound=()=>phase==='command'&&!!special&&living(party).length>0&&living(party).every(a=>special.immune(a,turn)||!special.manual(a,[...party,...foes],turn));
 const autoRound=()=>canAutoRound()?round(living(party).map(a=>({actor:a.id,type:'defend'}))):state();
 return Object.freeze({state,round,acknowledge,canAutoRound,autoRound});
}
/* Rates are accepted only explicitly; never claim a measured original rate by default. */
function createEncounterSampler(cfg={}){
 const rnd=rngProvider(cfg.rng);
 if(!cfg.zones||typeof cfg.zones!=='object')throw new TypeError('Explicit encounter zones required');
 let steps=0;
 function step({zone,terrain}={}){
   const z=cfg.zones[zone], rate=z?.rates?.[terrain];
   if(!z||rate==null)return null;
   if(!Number.isFinite(rate)||rate<0||rate>1||!Array.isArray(z.entries)||!z.entries.length)throw new RangeError('Invalid encounter zone');
   if(z.entries.some(e=>!text(e.id)||!Number.isFinite(e.weight)||e.weight<=0))throw new RangeError('Invalid encounter weights');
   steps++;
   if(rnd()>=rate)return null;
   const all=z.entries.reduce((a,e)=>a+e.weight,0);
   let r=rnd()*all;
   for(const e of z.entries){r-=e.weight;if(r<0)return {id:e.id,zone,terrain,step:steps};}
   return {id:z.entries.at(-1).id,zone,terrain,step:steps};
 }
 return Object.freeze({step,steps:()=>steps});
}
const observations=Object.freeze({
 earlySurfaceNames:Object.freeze(['おおがらす','スライム']),
 firstCrows:Object.freeze({hp:Object.freeze([7,8,8]),goldTotal:6,experienceTotal:15}),
 slimeCrowSample:Object.freeze({fieldX:170,fieldY:224,slimeHp:Object.freeze([8,6]),crowHp:Object.freeze([8]),goldTotal:6,experienceTotal:13,heroFinalHp:3}),
 notes:'Early replay confirms candidate species and one group sample. No original zone table, encounter rate, escape odds, multi-party reward division, AI or damage formula implied.',
});
const api=Object.freeze({extraLinkHints,finalLinks,knowsCover,advanceLinkSupport,linkCombatStats,linkKnockout,linkCounter,hdSkills,fighterSkills,masterySkills,skillDefinitions,commandAllowed,executeSkill,finishSkills,stanceDamage,skillPriority,protectionSkills,validSkillMove,bossCover,coverTarget,breathTarget,deflectTarget,beastActionCount,initiativeActor,aliveToRepeat,canLinkPartner,isLinkSkill,linkAffordable,linkCrewSize,linkIds,distinctLinkRoles,rewardWithLinks,validateLinks,finishFireLink,createBattle,createEncounterSampler,provisionalRules:APPROX,observations});
g.DQ3_WAR_RESEARCH=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
