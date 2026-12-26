/* Rev 0A adventure-book selector; native tile art via the existing glyph API.
 * Persistence and logo timing are owned by the host, not this renderer. */
(function (g) {
  'use strict';
  const KANA = [
    ['あ','い','う','え','お','は','ひ','ふ','へ','ほ'],
    ['か','き','く','け','こ','ま','み','む','め','も'],
    ['さ','し','す','せ','そ','や',null,'ゆ',null,'よ'],
    ['た','ち','つ','て','と','ら','り','る','れ','ろ'],
    ['な','に','ぬ','ね','の','わ',null,'を',null,'ん'],
    ['っ','ゃ','ゅ','ょ','゛','゜','もどる',null,'おわり',null],
  ];
  const X = [48,64,80,96,112,136,152,168,184,200];
  const CELLS = KANA.flatMap((r,y)=>r.flatMap((label,x)=>label?
    [{label,x,y,span:y===5&&x>=6?2:1}]:[]));
  const NUM = '０１２３４５６７８';
  const DEFAULT_SPEED=4;
  // Same seven-dot star as the mastery/growth status pages.
  const STAR=['0001000','0001000','1111111','0111110','0011100','0110110','0100010'];
  const COMMANDS = [['resume','ぼうけんをする'],['new','ぼうけんのしょをつくる'],['copy','ぼうけんのしょをうつす'],['newPlus','つぎのぼうけんへ'],['debug','デバッグ']];
  const ACTIVE = new Set(['a','b','up','right','down','left']);

  function create(canvas, cfg={}) {
    const ctx = canvas?.getContext('2d'), gfx = cfg.gfx || g.DQ3GFX;
    if(!ctx||!gfx?.drawTile||!gfx?.drawWindow)throw new TypeError('DQ3BookScreen requires native glyphs and a 2D canvas');
    ctx.imageSmoothingEnabled=false;
    let phase='closed', rows=[], commands=[], options=[], kind=null;
    let top=0, choice=0, cell=0, confirmation=0, picked=null, copyCommit=null, copySlots=[], copyCursor=0, chars=[], edit=0, displaySpeed=DEFAULT_SPEED, gender=0, error='';
    const active=()=>Number.isInteger(cfg.activeBook?.());
    const phaseName=()=>phase==='top'?'commands':phase;
    const acquireRows=()=>{
      let data=[];try{data=cfg.books?.()||[];}catch{}
      return [1,2,3].flatMap(slot=>{
        const n=data.find?.(b=>b?.slot===slot);if(!n)return [];
        return [{slot,status:n.status||n.state,nextCycle:n.nextCycle===true,rank:Number.isInteger(n.rank)&&n.rank>=1&&n.rank<=7?n.rank:0,name:typeof n.name==='string'?Array.from(n.name).slice(0,4).join(''):''}];
      });
    };
    const text=(str,x,y)=>{
      for(const ch of String(str)){
        const [base,mark]=ch.normalize('NFD');
        const accent=mark==='\u3099'?106:mark==='\u309a'?107:0;
        const id=gfx.glyphId(accent?base:ch);
        if(id>=0&&accent)gfx.drawTile(ctx,accent,x,y-8);
        if(id>=0)gfx.drawTile(ctx,id,x,y);
        x+=8;
      }
    };
    const win=(x,y,w,h,title)=>gfx.drawWindow(ctx,x,y,w,h,title?{title}:{});
    const cursorAt=(x,y)=>gfx.drawTile(ctx,114,x,y);
    const clear=()=>{ctx.fillStyle='#000';ctx.fillRect(0,0,256,240);};

    function topScreen(){
      win(48,64,112,16+16*Math.max(commands.length,1));
      if(!commands.length){text('しょを　よめません',56,80);return;}
      commands.forEach(([,s],i)=>text(s,64,80+i*16));
      cursorAt(56,80+top*16);
    }
    function slotScreen(){
      const named=kind==='resume'||kind==='copy'||kind==='newPlus';
      const ranked=named&&options.some(b=>b.rank>0);
      const x=named?(ranked?56:80):112, y=named?96:128, w=named?(ranked?168:144):96;
      win(x,y,w,16+16*Math.max(options.length,1));
      options.forEach((b,i)=>{
        const rowY=y+16+i*16;
        text('ぼうけんのしょ　'+NUM[b.slot]+(named?'：'+(b.name||'ああああ'):''),x+16,rowY);
        if(ranked&&b.rank){
          const sx=x+w-32;ctx.fillStyle='#fff';
          STAR.forEach((row,j)=>Array.from(row).forEach((v,k)=>{if(v==='1')ctx.fillRect(sx+k,rowY+j,1,1);}));
          text(NUM[b.rank],sx+8,rowY);
        }
      });
      if(options.length)cursorAt(x+8,y+16+choice*16);
    }
    function copyScreen(){
      win(112,128,96,16+16*copySlots.length,kind==='newPlus'?'つぎのしょ':undefined);
      copySlots.forEach((b,i)=>text('ぼうけんのしょ　'+NUM[b.slot],128,144+i*16));
      if(copySlots.length)cursorAt(120,144+copyCursor*16);
    }
    function nameScreen(placeCursor=true){
      win(80,32,96,48,'なまえ');
      ctx.fillStyle='#000';ctx.fillRect(111,33,1,2);
      text(chars.join('')+'＊'.repeat(4-chars.length),112,48);
      // The underline points at the next character, not the box cursor.
      if(placeCursor&&edit<4){ctx.fillStyle='#fff';ctx.fillRect(112+edit*8,57,8,2);}
      win(32,64,192,112);
      CELLS.forEach(c=>{
        const x=X[c.x], y=80+16*c.y;
        text(c.label,x,y);
      });
      if(placeCursor){const c=CELLS[cell];cursorAt(X[c.x]-8,80+16*c.y);}
    }
    function genderScreen(){
      nameScreen(false);
      win(160,96,48,48);
      text('おとこ',176,112);text('おんな',176,128);
      cursorAt(168,112+gender*16);
    }
    function speedScreen(){
      win(40,64,176,64);
      text('おこのみの　ひょうじそくどは？',56,80);
      text('はやい',56,96);text('おそい',176,96);
      for(let i=1;i<=8;i++)text(NUM[i],64+(i-1)*16,112);
      cursorAt(56+(displaySpeed-1)*16,112);
    }
    function askScreen(){
      win(32,32,192,48);
      text('きろくしていない　しんこうを',40,48);
      text('やめて　よいですか？',40,64);
      win(168,80,56,48);
      text('はい',184,96);text('いいえ',184,112);
      cursorAt(176,96+16*confirmation);
    }
    function draw(){
      if(phase==='closed')return false;
      clear();
      if(!['name','gender','speed'].includes(phase))topScreen();
      if(['slots','confirm','copyTo'].includes(phase))slotScreen();
      if(phase==='copyTo')copyScreen();
      if(phase==='name')nameScreen();
      if(phase==='gender')genderScreen();
      if(phase==='speed')speedScreen();
      if(phase==='confirm')askScreen();
      if(error){win(32,192,192,32);text(error,40,208);}
      return true;
    }
    function refresh(){
      rows=acquireRows();
      commands=COMMANDS.filter(([key])=>key==='newPlus'? !active()&&rows.some(b=>b.status==='empty')&&rows.some(b=>b.nextCycle) : key==='debug'? !active()&&typeof cfg.onDebug==='function' : key==='copy'
        ? !active()&&typeof cfg.prepareCopy==='function'&&rows.some(b=>b.status==='empty')&&rows.some(b=>b.status==='ready')
        : rows.some(b=>b.status===(key==='new'?'empty':'ready')));
      top=Math.min(top,Math.max(commands.length-1,0));
      if(kind){options=rows.filter(b=>kind==='newPlus'?b.status==='ready'&&b.nextCycle:b.status===(kind==='new'?'empty':'ready'));choice=Math.min(choice,Math.max(options.length-1,0));}
    }
    function open(){
      resetCopy();top=choice=cell=0;chars=[];edit=0;displaySpeed=DEFAULT_SPEED;gender=0;error='';refresh();draw();
    }
    function close(){
      phase='closed';cfg.close?.();
    }
    function resetCopy(){
      phase='top';top=0;kind=null;picked=null;copyCommit=null;copySlots=[];copyCursor=0;refresh();
    }
    function descend(){
      kind=commands[top][0];choice=0;phase='slots';picked=null;refresh();
    }
    function activate(){
      const name=kind==='new'?chars.join('').normalize('NFC'):undefined;
      let ok=false;
      if(picked)try{ok=cfg.select?.(picked.slot,kind,name,undefined,kind==='new'?displaySpeed:undefined,kind==='new'?(gender===1?'female':'male'):undefined)===true;}catch{}
      if(ok){close();return;}
      phase='slots';chars=[];edit=0;picked=null;error='このしょは　つかえません';refresh();
    }
    function finish(){
      if(kind==='new'&&!edit)return;
      if(active()){phase='confirm';confirmation=1;}
      else activate();
    }
    function finishBack(){
      if(kind==='new')phase='speed';
      else phase='slots';
    }
    function gridMove(key){
      const c=CELLS[cell];
      if(key==='left'||key==='right'){
        const row=CELLS.filter(v=>v.y===c.y);
        const next=row[row.indexOf(c)+(key==='left'?-1:1)];
        if(next)cell=CELLS.indexOf(next);
      }else if(key==='up'||key==='down'){
        const dy=key==='up'?-1:1;
        for(let y=c.y+dy;y>=0&&y<KANA.length;y+=dy){
          const next=CELLS.find(v=>v.y===y&&v.x<=c.x&&c.x<v.x+v.span);
          if(next){cell=CELLS.indexOf(next);break;}
        }
      }
    }
    function enterKana(){
      const k=CELLS[cell].label;
      if(k==='もどる'){edit=Math.max(0,edit-1);}
      else if(k==='おわり'){if(edit){phase='gender';gender=0;}}
      else{
        chars[edit++]=k;if(edit===4){phase='gender';gender=0;}
      }
    }
    function input(key){
      if(phase==='closed'||!ACTIVE.has(key))return false;
      if(key==='b'&&error){error='';draw();return true;}
      error='';
      const dy=key==='up'?-1:key==='down'?1:0;
      if(phase==='top'){
        refresh();
        if(dy&&top+dy>=0&&top+dy<commands.length)top+=dy;
        else if(key==='a'&&commands[top]){
          const id=commands[top][0];
          if(id!=='copy')cfg.onConfirm?.();
          if(id==='debug')cfg.onDebug?.();
          else descend();
        }
        else if(key==='b'&&active())close();
      }else if(phase==='slots'){
        refresh();
        if(dy&&choice+dy>=0&&choice+dy<options.length)choice+=dy;
        else if(key==='b'){phase='top';kind=null;picked=null;refresh();}
        else if(key==='a'&&options[choice]){
          if(kind!=='copy')cfg.onConfirm?.();
          picked=options[choice];
          if(kind==='new'){chars=[];edit=0;cell=0;phase='name';}
          else if(kind==='copy'||kind==='newPlus'){
            if(kind==='newPlus'){const src=picked.slot;copyCommit=to=>cfg.select?.(to,'newPlus',undefined,src)===true;}
            else copyCommit=cfg.prepareCopy(picked.slot);
            copySlots=rows.filter(b=>b.status==='empty');copyCursor=0;
            if(copyCommit&&copySlots.length)phase='copyTo';
            else {resetCopy();error='うつせませんでした';}
          }else finish();
        }
      }else if(phase==='copyTo'){
        if(key==='b'){phase='slots';picked=null;copyCommit=null;copySlots=[];copyCursor=0;refresh();}
        else if(dy&&copyCursor+dy>=0&&copyCursor+dy<copySlots.length)copyCursor+=dy;
        else if(key==='a'){
          const ok=copyCommit?.(copySlots[copyCursor]?.slot)===true;
          if(ok&&kind==='newPlus'){close();return true;}
          resetCopy();if(!ok)error='つかえませんでした';
        }
      }else if(phase==='name'){
        if(key==='a'){if(CELLS[cell].label!=='おわり'||edit>0)cfg.onConfirm?.();enterKana();}
        else if(key==='b'){phase='slots';picked=null;cell=edit=0;chars=[];refresh();}
        else gridMove(key);
      }else if(phase==='gender'){
        if(dy)gender=Math.max(0,Math.min(1,gender+dy));
        else if(key==='b'){phase='name';if(edit===4)edit=3;}
        else if(key==='a'){cfg.onConfirm?.();phase='speed';displaySpeed=DEFAULT_SPEED;}
      }else if(phase==='speed'){
        if(key==='left'||key==='right')displaySpeed=Math.max(1,Math.min(8,displaySpeed+(key==='left'?-1:1)));
        else if(key==='b')phase='gender';
        else if(key==='a'){cfg.onConfirm?.();finish();}
      }else if(phase==='confirm'){
        if(dy)confirmation=dy===-1?0:1;
        else if(key==='b'||key==='a'&&confirmation===1)finishBack();
        else if(key==='a')activate();
      }
      draw();return true;
    }
    const getState=()=>({
      phase:phaseName(),mode:kind,slot:phase==='copyTo'?copySlots[copyCursor]?.slot??null:picked?.slot??options[choice]?.slot??null,
      cursor:phase==='top'?top:phase==='slots'?choice:phase==='confirm'?confirmation:phase==='copyTo'?copyCursor:phase==='speed'?displaySpeed-1:phase==='gender'?gender:cell,
      name:chars.join(''),edit,error,...(phase==='speed'?{displaySpeed}:{}),...(['gender','speed'].includes(phase)?{sex:gender?'female':'male'}:{}),
      choices:(phase==='top'?commands.map(([,s])=>s):phase==='slots'?options.map(b=>'ぼうけんのしょ '+b.slot):phase==='gender'?['おとこ','おんな']:phase==='speed'?Array.from({length:8},(_,i)=>NUM[i+1]):[]),
    });
    return Object.freeze({open,input,draw,isOpen:()=>phase!=='closed',getState});
  }
  const api=Object.freeze({create});
  g.DQ3BookScreen=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
