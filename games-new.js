(function(){
const A = window.Arcade, C = A.C, el = A.el, {board, splash, choice} = A.ui;
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const rrect = (g,x,y,w,h,r) => { g.beginPath(); if (g.roundRect) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); };

// ================= WHACK-A-GOPHER (lives, levels, gopher types, abilities) =================
A.register('whack', { mount(host, api){
  if (!document.getElementById('wl-art5-whack')) { const css = document.createElement('style'); css.id = 'wl-art5-whack';   /* ART 5: house style for the gophers */
    css.textContent = '.wl-gopher{transform-origin:50% 100%;animation:wlGBreathe 2s ease-in-out infinite;box-shadow:0 0 0 1px rgba(18,19,19,.42);filter:saturate(.9)}@keyframes wlGBreathe{0%,100%{scale:1 1}50%{scale:.986 1.028}}.wl-blink{animation:wlGBlink 3.7s step-end infinite}@keyframes wlGBlink{0%{scale:1 1}94%{scale:1 .15}97%{scale:1 1}}';
    document.head.appendChild(css); }
  const b = board(host, C.bark);
  const TYPES = {
    normal:{c:C.sand,pts:10,glyph:'• •',esc:1},
    gold:{c:C.gold,pts:30,glyph:'$ $',esc:0,tag:'GOLD'},
    bomb:{c:C.red,pts:0,glyph:'✹',esc:0,bomb:1,tag:'BOMB'},
    helmet:{c:'#c9d1cd',pts:25,glyph:'• •',esc:1,hp:2,tag:'HELMET'},
    speedy:{c:C.sky,pts:20,glyph:'» «',esc:1,fast:1,tag:'SPEEDY'},
    heart:{c:C.pink,pts:5,glyph:'♥',esc:0,tag:'+LIFE'},
    ice:{c:C.mint,pts:5,glyph:'❄',esc:0,tag:'FREEZE'},
    thief:{c:'#6b4f9e',pts:20,glyph:'◣◢',esc:0,thief:1,tag:'THIEF'},
    king:{c:C.lavender,pts:150,glyph:'♛',esc:0,tag:'KING'},
    tank:{c:'#7d8a86',pts:0,glyph:'⛑',esc:0,tag:'TANK'}, // the joke mole: level×10 helmets, stays level×2.5 s
  };
  const NEWS = {2:'NEW · RED BOMBS — DO NOT BONK', 3:'NEW · HELMETS TAKE TWO BONKS', 4:'NEW · SPEEDY BLUE GOPHERS', 6:'NEW · THIEVES STEAL POINTS IF THEY ESCAPE'};
  const ABIL = [['quake','Quake','Q / 1'],['freeze','Freeze','W / 2'],['shield','Shield','E / 3']];
  let st = null, running = false, offL = null, sayTo;
  const need = lv => 8 + lv*2;

  const run = (init) => {
    if (offL) { offL(); offL = null; }
    b.innerHTML = '';
    st = Object.assign({level:1,score:0,lives:A.lives(A.D(7,5,3)+A.U('life')),whacks:0,charges:{quake:1+A.U('charge'),freeze:1+A.U('charge'),shield:1+A.U('charge')},shield:0,bestCombo:0}, init||{});
    st.charges = Object.assign({quake:0,freeze:0,shield:0}, st.charges); st.combo = 0;
    let spawnT = .7, frozen = 0, king = null, kingT = 0, tankT = 3 + Math.random()*4;
    const learn = !!(A.edu && A.edu.on); let prob = learn ? A.problem() : null;
    const edu = ok => { try { api.edu && api.edu(ok); } catch(e){} };
    api.score(st.score);
    const hud = el('div',{position:'absolute',top:'10px',left:'16px',right:'16px',display:'flex',justifyContent:'space-between',alignItems:'center',color:C.cream,fontWeight:700,fontSize:'16px',gap:'8px'});
    const hL = el('span'), hH = el('span',{color:'#ffd0e8',letterSpacing:'1px'}), hC = el('span',{color:C.lime});
    hud.append(hL,hH,hC); b.appendChild(hud);
    const bar = el('div',{position:'absolute',top:'38px',left:'16px',right:'16px',height:'6px',background:'rgba(0,0,0,.3)',borderRadius:'999px',overflow:'hidden'});
    const barIn = el('div',{height:'100%',width:'0%',background:C.lime,transition:'width .2s'}); bar.appendChild(barIn); b.appendChild(bar);
    const msg = el('div',{position:'absolute',top:'50px',left:0,right:0,textAlign:'center',color:C.lime,fontWeight:700,fontSize:'13px',letterSpacing:'.06em',height:'16px',transition:'opacity .3s',opacity:0}); b.appendChild(msg);
    const grid = el('div',{position:'absolute',top:'74px',left:'30px',right:'30px',height:'326px',display:'grid',gridTemplateColumns:'repeat(3,1fr)',gridTemplateRows:'repeat(3,1fr)',gap:'14px',transition:'filter .3s'}); b.appendChild(grid);
    const holes = [...Array(9)].map((_,i)=>{
      const hEl = el('div',{background:'#5a3a12',borderRadius:'50%',position:'relative',overflow:'hidden',cursor:'crosshair',boxShadow:'inset 0 8px 0 rgba(0,0,0,.35)',touchAction:'none'});
      const m = el('div',{position:'absolute',left:'17%',width:'66%',height:'84%',top:'108%',borderRadius:'50% 50% 30% 30%',transition:'top .11s ease-out, transform .08s',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontWeight:700,color:C.ink,pointerEvents:'none'});
      m.className = 'wl-gopher'; m.style.animationDelay = (-i*.37)+'s';   /* ART 5: breathing + soft outline (CSS below) */
      const cap = el('div',{position:'absolute',top:0,left:0,right:0,height:'30%',background:'#5f6b67',borderRadius:'50% 50% 0 0',display:'none'});
      const face = el('div',{fontSize:'22px',lineHeight:1}), tag = el('div',{fontSize:'10px',letterSpacing:'.08em',marginTop:'3px'});
      face.style.animationDelay = (-i*1.13)+'s';
      m.append(cap,face,tag); hEl.appendChild(m); grid.appendChild(hEl);
      hEl.addEventListener('pointerdown', e=>{ e.preventDefault(); hit(i); });
      return {el:hEl,m,cap,face,tag,up:false,type:null,hp:0,ttl:0};
    });
    const ab = el('div',{position:'absolute',left:'30px',right:'30px',bottom:'12px',display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'10px'}); b.appendChild(ab);
    const abBtn = {};
    ABIL.forEach(([id,name,key])=>{ const x = el('button',{fontFamily:A.font,border:'none',borderRadius:'12px',padding:'6px 8px',fontWeight:700,fontSize:'14px',lineHeight:1.15});
      const t1 = el('div'), t2 = el('div',{fontSize:'10px',fontWeight:500,opacity:.85},key); x.append(t1,t2); x.onclick = ()=>use(id); ab.appendChild(x); abBtn[id] = [x,t1,name]; });

    const say = t => { msg.textContent = t; msg.style.opacity = 1; msg.style.color = C.lime; msg.style.fontSize = '13px'; clearTimeout(sayTo); sayTo = setTimeout(()=>{ if (learn) showProb(); else msg.style.opacity = 0; }, 2300); };
    const showProb = () => { if (!learn) return; msg.textContent = 'WHACK THE ANSWER · '+A.qText(prob); msg.style.opacity = 1; msg.style.color = '#ffffff'; msg.style.fontSize = '16px'; };
    const labelOf = () => Math.random() < .42 ? prob.a : prob.choices.filter(c=>c!==prob.a)[Math.random()*2|0];
    const setLabel = (h,v) => { h.label = v; h.face.textContent = String(v); h.face.style.fontSize = String(v).length>2 ? '18px' : '24px'; h.tag.textContent = ''; };
    const newProb = () => { prob = A.problem(); holes.forEach(x=>{ if (x.up && x.label!=null) setLabel(x,labelOf()); }); showProb(); };
    const mult = () => Math.min(4, 1 + Math.floor(st.combo/5)*.25);
    const pop = (txt,i,col) => { const h = holes[i].el; const t = el('div',{position:'absolute',left:(grid.offsetLeft+h.offsetLeft+h.offsetWidth/2)+'px',top:(grid.offsetTop+h.offsetTop+6)+'px',transform:'translateX(-50%)',color:col||C.lime,fontWeight:700,fontSize:'18px',pointerEvents:'none',transition:'transform .7s ease-out, opacity .7s',zIndex:3,textShadow:'0 2px 0 rgba(0,0,0,.45)',whiteSpace:'nowrap'},txt);
      b.appendChild(t); requestAnimationFrame(()=>{ t.style.transform='translate(-50%,-36px)'; t.style.opacity=0; }); setTimeout(()=>t.remove(),760); };
    const paint = () => { if (!st) return;
      hL.textContent = 'LV '+st.level+' · '+A.fmt(st.score);
      hH.textContent = '♥'.repeat(Math.max(0,Math.min(9,st.lives))) + (st.shield ? '  ⛉'+st.shield : '');
      hC.textContent = st.combo>1 ? 'COMBO '+st.combo+' · ×'+mult() : '';
      barIn.style.width = (king ? Math.max(0,kingT/14*100) : Math.min(100, st.whacks/need(st.level)*100)) + '%';
      barIn.style.background = king ? C.lavender : C.lime;
      ABIL.forEach(([id])=>{ const [x,t1,name] = abBtn[id], n = st.charges[id]||0; t1.textContent = name+' ×'+n;
        x.style.background = n ? C.lime : 'rgba(0,0,0,.28)'; x.style.color = n ? C.forest : '#e6d3b3'; x.style.cursor = n ? 'pointer' : 'not-allowed'; }); };
    const upTime = () => Math.max(.55, 1.45 - st.level*.08) * A.D(1.35,1,.78);
    const gapTime = () => Math.max(.26, 1.0 - st.level*.06) * A.D(1.3,1,.75);
    const show = (h,type,hp) => { const T = TYPES[type]; h.type = type; h.up = true;
      h.hp = hp || (type=='king' ? Math.round(4 + st.level/2.5) : type=='tank' ? st.level*10 : T.hp || 1);
      h.ttl = type=='king' ? 1.2 : type=='tank' ? st.level*2.5 : upTime()*(T.fast ? .55 : 1);
      h.m.style.background = T.c; h.face.textContent = T.glyph; h.tag.textContent = type=='king' ? 'KING · '+h.hp : type=='tank' ? '⛑ ×'+h.hp : (T.tag||'');
      h.cap.style.display = type=='helmet'||type=='tank' ? 'block' : 'none'; h.cap.style.height = type=='tank' ? '46%' : '30%'; h.cap.style.background = type=='tank' ? 'repeating-linear-gradient(#5f6b67 0 5px,#9aa5a1 5px 8px)' : '#5f6b67'; h.m.style.top = '16%';
      if (learn && !['bomb','heart','ice','king','tank'].includes(type)) setLabel(h,labelOf()); else { h.label = null; h.face.style.fontSize = '22px'; }
      h.face.className = h.label == null && /[•$»]/.test(T.glyph) ? 'wl-blink' : ''; };   /* ART 5: eyes blink now and then */
    const hide = h => { h.up = false; h.type = null; h.m.style.top = '108%'; };
    const pick = () => { const lv = st.level, W = [['normal',learn?72:60],['gold',learn?10:9]];
      if (learn) { if (lv>=3) W.push(['speedy',12]); if (lv>=2 && st.lives<9) W.push(['heart',4]); }
      else if (lv>=2) W.push(['bomb',9+lv]); if (!learn) { if (lv>=3) W.push(['helmet',14],['ice',4]); if (lv>=4) W.push(['speedy',12]); if (lv>=6) W.push(['thief',8]);
      if (lv>=2 && st.lives<9) W.push(['heart',3]); }
      let r = Math.random()*W.reduce((a,x)=>a+x[1],0); for (const [t,wt] of W) { if ((r-=wt) < 0) return t; } return 'normal'; };
    const flashRed = () => { b.style.boxShadow = 'inset 0 0 0 6px '+C.red; setTimeout(()=>b.style.boxShadow='',220); };
    const loseLife = (n=1) => { for (let k=0;k<n;k++) { if (st.shield>0) { st.shield--; say('SHIELD BLOCKED IT'); } else if (!A.immortal) st.lives--; }
      st.combo = 0; A.sfx('bad'); flashRed(); if (st.lives<=0) end(); };
    const spawnKing = () => { const free = holes.filter(h=>!h.up); const h = free[Math.random()*free.length|0] || holes[4]; if (h.up) hide(h); show(h,'king'); king = h; kingT = 14; };
    const levelUp = () => { st.level++; st.whacks = 0; tankT = 3 + Math.random()*5; const gift = ['quake','freeze','shield'][Math.random()*3|0]; st.charges[gift]++;
      A.sfx('win'); stat(api,'whackLevel',st.level);
      if (st.level%5==0 && !learn) { spawnKing(); say(st.level==5 ? 'BOSS · THE GOPHER KING — 14 SECONDS' : 'THE GOPHER KING RETURNS'); }
      else say(NEWS[st.level] || ('LEVEL '+st.level+' · +1 '+gift.toUpperCase())); };
    const whacked = (h,i) => { const T = TYPES[h.type], wasAns = learn && h.label!=null && h.label===prob.a; if (wasAns) { edu(true); setTimeout(newProb, 0); }
      st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo);
      const pts = Math.round(T.pts * mult() * (1 + (st.level-1)*.1));
      if (h.type=='heart') { st.lives = A.addLife(st.lives, api); pop('+1 ♥',i,'#ffd0e8'); A.sfx('coin'); }
      else if (h.type=='ice') { frozen = 3.5; pop('FREEZE',i,C.mint); A.sfx('coin'); }
      else if (h.type=='tank') { const bonus = 100*st.level; stat(api,'whackTank',1,'add'); pop('+'+bonus,i,C.gold); A.sfx('win'); say('THE TANK MOLE IS DOWN · '+(st.level*10)+' HELMETS · +'+bonus); st.score += bonus; }
      else if (h.type=='king') { king = null; stat(api,'whackKing',1,'add'); pop('+'+pts,i,C.gold); A.sfx('win'); say('THE KING IS BONKED · +'+pts); }
      else { pop('+'+pts,i,h.type=='gold'?C.gold:C.lime); A.sfx(h.type=='gold'?'coin':'hit'); }
      st.score += pts; api.score(st.score); const wasKing = h.type=='king'; hide(h);
      if (st.combo%15==0) { const gg = ['quake','freeze','shield'][Math.random()*3|0]; st.charges[gg]++; say(st.combo+'× COMBO · +1 '+gg.toUpperCase()); }
      if (!king && !wasKing) { st.whacks++; if (st.whacks >= need(st.level)) levelUp(); } };
    function hit(i){ if (!running || !st) return; const h = holes[i];
      if (!h.up) { if (st.combo) { st.combo = 0; A.sfx('step'); } paint(); return; }
      const T = TYPES[h.type];
      if (learn && h.label!=null && h.label!==prob.a) { hide(h); pop('✗',i,'#ffb3ab'); edu(false); say('NOT QUITE · '+A.solved(prob)); loseLife(); paint(); return; }
      if (learn && h.label!=null) h.hp = 1;
      if (T.bomb) { hide(h); pop('BOOM',i,C.red); loseLife(); paint(); return; }
      h.hp--;
      if (h.hp>0) { A.sfx('hit'); h.m.style.transform = 'scale(.9)'; setTimeout(()=>h.m.style.transform='',90);
        if (h.type=='helmet') { h.cap.style.display = 'none'; h.tag.textContent = 'CRACKED'; h.ttl = Math.max(h.ttl,.5); }
        if (h.type=='tank') { h.tag.textContent = '⛑ ×'+h.hp; if (h.hp%10==0) pop(h.hp+' TO GO',i,'#c9d1cd'); }
        if (h.type=='king') { const hp = h.hp, free = holes.filter(x=>!x.up); if (free.length) { hide(h); const n = free[Math.random()*free.length|0]; show(n,'king',hp); king = n; } else h.tag.textContent = 'KING · '+hp; }
        paint(); return; }
      whacked(h,i); paint(); }
    function use(id){ if (!running || !st || !(st.charges[id]>0)) return; st.charges[id]--; A.sfx('coin');
      if (id=='quake') { if (b.animate) b.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:260});
        holes.forEach((h,i)=>{ if (!h.up || TYPES[h.type].bomb || (learn && h.label!=null && h.label!==prob.a)) return; if (h.type=='king') { h.hp = Math.max(1,h.hp-2); h.tag.textContent = 'KING · '+h.hp; } else if (h.type=='tank') { h.hp = Math.max(1,h.hp-10); h.tag.textContent = '⛑ ×'+h.hp; } else { h.hp = 1; hit(i); } }); say('QUAKE!'); }
      if (id=='freeze') { frozen = 4; say('FROZEN SOLID · 4 SECONDS'); }
      if (id=='shield') { st.shield += 3; say('SHIELD UP · BLOCKS THE NEXT 3 LOST LIVES'); }
      paint(); }
    run.use = use;
    running = true; paint();
    if (init && init.level) say('WELCOME BACK · LEVEL '+st.level); else showProb();
    let pt = 0;
    offL = A.loop(dt=>{ A.mood(() => ({danger: !!(st && st.lives==1), boss: !!king})); if (!running) return;
      if (frozen>0) { frozen -= dt; grid.style.filter = 'hue-rotate(150deg) saturate(.75) brightness(1.08)'; if (frozen<=0) grid.style.filter = ''; }
      else {
        spawnT -= dt; const upN = holes.filter(h=>h.up && h.type!='king' && h.type!='tank').length, maxUp = Math.min(5, 1 + Math.floor(st.level/2));
        if (spawnT<=0) { spawnT = gapTime()*(king?1.5:1); if (upN<maxUp) { const free = holes.filter(h=>!h.up); if (free.length) show(free[Math.random()*free.length|0], pick()); } }
        for (let i=0;i<9;i++) { const h = holes[i]; if (!running) return; if (!h.up) continue; h.ttl -= dt; if (h.ttl>0) continue;
          if (h.type=='king') { const free = holes.filter(x=>!x.up), hp = h.hp; if (free.length) { hide(h); const n = free[Math.random()*free.length|0]; show(n,'king',hp); king = n; } else h.ttl = 1.2; continue; }
          const T = TYPES[h.type]; if (h.type=='tank') { hide(h); pop('HE GOT AWAY',i,'#c9d1cd'); say('THE TANK MOLE WADDLED OFF · '+h.hp+' HELMETS LEFT'); paint(); continue; } hide(h);
          if (T.thief) { const lost = Math.min(st.score, 50*st.level); st.score -= lost; api.score(st.score); pop('−'+lost,i,'#d9b8ff'); A.sfx('bad'); st.combo = 0; }
          else if (T.esc && !learn) { pop('MISSED',i,'#ffb3ab'); loseLife(); }
          else if (learn && h.label===prob.a) st.combo = 0;
          paint(); }
        if (tankT>0 && !learn) { tankT -= dt; if (tankT<=0) { const free = holes.filter(x=>!x.up); if (free.length) { show(free[Math.random()*free.length|0],'tank'); say('A TANK MOLE APPEARS · '+(st.level*10)+' HELMETS · '+(st.level*2.5)+' SECONDS'); } else tankT = 1; } }
        if (king && running) { kingT -= dt; if (kingT<=0) { hide(king); king = null; say('THE KING ESCAPED · −2 LIVES'); loseLife(2); } }
      }
      pt += dt; if (pt>.2) { pt = 0; paint(); }
    });
  };
  const end = () => { running = false; if (offL) { offL(); offL = null; } const s = st; st = null;
    stat(api,'whackCombo',s.bestCombo); A.sfx('over'); api.over(s.score);
    setTimeout(()=>splash(b,'OUT OF LIVES','Level '+s.level+' · '+A.fmt(s.score)+' points · best combo '+s.bestCombo,'Play again',()=>run()),450); };
  const offK = A.keys(e=>{ const k = e.key.toLowerCase(); const id = {q:'quake','1':'quake',w:'freeze','2':'freeze',e:'shield','3':'shield'}[k]; if (id && running && run.use) run.use(id); });
  api.snap && api.snap(()=> running && st ? {level:st.level,score:st.score,lives:st.lives,whacks:st.whacks,charges:st.charges,shield:st.shield,bestCombo:st.bestCombo} : null);
  const R = api.resume;
  if (R && R.level) choice(b,'WELCOME BACK','Level '+R.level+' · '+A.fmt(R.score||0)+' points · '+R.lives+' lives left',[['Resume',()=>run(R)],['New game',()=>run()]]);
  else splash(b,'WHACK-A-GOPHER','No clock — you have lives. Bonk gophers before they duck. Skip red bombs. Q/W/E fire Quake, Freeze and Shield.','Start',()=>run());
  return ()=>{ if (st) stat(api,'whackCombo',st.bestCombo); running = false; if (offL) offL(); offK(); clearTimeout(sayTo); };
}});

// ================= TRAILHEAD DEFENSE (tower defense) =================
// Trailhead Defense lives in games-td.js now (bigger maps, more towers, one fast canvas).

// ================= CRITTER CROSSING (frogger-style) =================
A.register('crossing', { mount(host, api){
  // 39f (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp = 'cx-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 480, 480), T = 40; c.style.touchAction = 'none';
  const DENX = [48,144,240,336,432];
  const learn = !!(A.edu && A.edu.on); let prob = null, denLab = [];
  const newProb = () => { if (!learn) return; prob = A.problem(); const open = [0,1,2,3,4].filter(i=>!dens[i]);
    const opts = [prob.a, ...A.moreChoices(prob,8).filter(x=>x!==prob.a)].slice(0,open.length).sort(()=>Math.random()-.5); denLab = []; open.forEach((d,k)=>denLab[d]=opts[k]); };
  let st='ready', level=1, score=0, lives=3, dens=[0,0,0,0,0], px=240, pr=11, furthest=11, lanes=[], deadT=0, deadMsg='', time=0, shieldN=0, slowT=0, pickup=null, fly=null, flyT=4, resumed=false, banner=null, hopA=0;

  // ---- 39f (Games Polish, lap 1): records, critter looks, pops, banners that wait their turn ----
  const INK = '#2B2A26', CREAM = '#FBF7EE', GOLD = '#E2B84A', TAU = Math.PI*2, TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const HB = {x:w/2 - 78, y:h/2 + 74, w:156, h:40};       /* the How to play button on the start and end screens */
  // records live on this device only (like wl-2048-rec). Nothing in them ever goes down.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-cross-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-cross-rec', JSON.stringify(REC)); } catch(e) {} };
  const SK = [{k:'plain', n:'Green', need:0}, {k:'spots', n:'Spotted', need:1000}, {k:'lily', n:'Lily Hat', need:3000}, {k:'star', n:'Gold Star', need:7000}];   /* critter looks, earned by your best score */
  const skNow = () => { const e = SK.find(x => x.k == REC.sk); return e && rn('bs') >= e.need ? e.k : 'plain'; };
  let pops = [], sparks = [], banQ = [], shT = 0, overT = 0, crossed = 0, flies = 0, lostN = 0, newSk = '', newBest = false, best0 = 0, helpOpen = false, helpEl = null, bgC = null, face = 0, hox = 0, hoy = 0, resp = false, dfx = null, denT = [0,0,0,0,0];
  const say = (txt, sub, t) => { const b = {t:t || 1.4, txt, sub}; if (banner && banner.t > 0) { if (banQ.length < 3) banQ.push(b); } else banner = b; };
  const pop = (x, y, txt, col, life, big) => { pops.push({x:Math.max(40, Math.min(w - 40, x)), y:Math.max(16, y), txt, col:col || CREAM, life:life || .9, big:!!big}); if (pops.length > 8) pops.shift(); };
  const track = () => { if (level > rn('bl')) REC.bl = level;
    if (score > rn('bs')) { const b4 = rn('bs'); REC.bs = score; if (best0 > 0 && !newBest) { newBest = true; say('NEW BEST SCORE'); } else if (!best0) newBest = true;
      const ne = SK.filter(e => e.need > b4 && e.need <= score).pop(); if (ne) { REC.sk = ne.k; newSk = ne.n; say('NEW LOOK: ' + ne.n.toUpperCase()); saveRec(); } } };
  // the hooks below are called from the old rule lines. They only count, draw and play a sound.
  const onShield = () => { pop(px, pr*T + 6, 'SHIELD POPPED', '#BFE3EE', 1.1); };
  const onLost = m => { lostN++; dfx = {x:px, r:pr, m, t:0}; if (!A.lowFx && (m == 'SPLAT' || m == 'CHOMP')) shT = .3; if (pr >= 1 && pr <= 5) A.tone(150, .16, 'sine', .05);
    if (lives > 0) pop(w - 70, 11*T - 2, lives == 1 ? 'LAST LIFE' : lives + ' LIVES LEFT', '#F3C2B8', 1.5); saveRec(); };
  const onDen = (i, bonus) => { crossed++; REC.d = rn('d') + 1; denT[i] = .6; pop(DENX[i], 58, '+' + A.fmt(bonus), GOLD, 1.1, true); A.tone(520 + dens.filter(Boolean).length*70, .1, 'triangle', .05);
    if (!A.lowFx) for (let k = 0; k < 10; k++) { const a = k/10*TAU; sparks.push({x:DENX[i], y:24, vx:Math.cos(a)*70, vy:Math.sin(a)*50 + 20, t:.5, col:k % 2 ? GOLD : CREAM}); } };
  const onFly = () => { flies++; REC.f = rn('f') + 1; };
  const onLevel = () => { REC.lv = rn('lv') + 1; track(); saveRec(); };
  const onPick = kind => { REC.p = rn('p') + 1; pop(px, 6*T - 4, kind == 'shield' ? 'SHIELD' : 'SLOW', '#BFE3EE', 1); };
  const endRun = () => { REC.g = rn('g') + 1; track(); saveRec(); overT = .7; };

  const mkLanes = () => { const s = (1 + (level-1)*.14) * A.D(.8,1,1.2), L = [];
    const defs = [
      {r:1,dir:1,sp:45,kind:'log',len:3,gap:1.1}, {r:2,dir:-1,sp:58,kind:'turtle',len:3,gap:.9}, {r:3,dir:1,sp:76,kind:'log',len:2,gap:1.4},
      {r:4,dir:-1,sp:40,kind:level>=3?'gator':'log',len:4,gap:1.0}, {r:5,dir:1,sp:54,kind:'turtle',len:2,gap:1.2},
      {r:7,dir:-1,sp:70,kind:'truck',len:2,gap:2.6}, {r:8,dir:1,sp:95,kind:'car',len:1,gap:3.2}, {r:9,dir:-1,sp:50,kind:'tractor',len:1.5,gap:2.4}, {r:10,dir:1,sp:135,kind:'racer',len:1,gap:5.5}];
    defs.forEach(d=>{ const lane = Object.assign({},d,{sp:d.sp*s*(.9+Math.random()*.2),objs:[]}); const span = (d.len + d.len*d.gap)*T, n = Math.ceil((w + d.len*T)/span) + 1, off = Math.random()*span;
      for (let i=0;i<n;i++) lane.objs.push({x:i*span+off-span,len:d.len,ph:Math.random()*6.28,dive:i%2==0}); lane.wrap = n*span; L.push(lane); }); return L; };
  const reset = () => { level = 1; score = 0; lives = A.lives(A.D(5,4,3)+A.U('life')); dens = [0,0,0,0,0]; shieldN = A.U('shield'); slowT = 0; pickup = null; fly = null; resumed = false; lanes = mkLanes(); respawn(); api.score(0); newProb();
    crossed = 0; flies = 0; lostN = 0; newSk = ''; newBest = false; best0 = rn('bs'); pops.length = 0; sparks.length = 0; banQ.length = 0; banner = null; shT = 0; dfx = null; deadT = 0; denT = [0,0,0,0,0]; };
  const respawn = () => { px = 240; pr = 11; furthest = 11; resp = true; face = 0; };
  const submerged = o => level>=2 && o.dive && Math.sin(time*1.1+o.ph) < -.55;
  const sinking = o => level>=2 && o.dive && Math.sin(time*1.1+o.ph) < -.2;
  const laneOf = r => lanes.find(l=>l.r==r);
  const die = m => { if (deadT>0 || st!='play') return;
    if (shieldN>0) { shieldN--; onShield(); say('SHIELD POPPED', 'Back to the start, no life lost'); A.sfx('blip'); respawn(); return; }
    if (!A.immortal) lives--; deadT = .9; deadMsg = m; A.sfx('bad'); onLost(m);
    if (lives<=0) { st = 'dead'; A.sfx('over'); endRun(); api.over(score); } };
  const hop0 = (dx,dy) => { if (st!='play' || deadT>0) return; pr = Math.max(0,Math.min(11,pr+dy)); px = Math.max(20,Math.min(w-20,px+dx*T)); hopA = 1; A.sfx('step');
    if (pr<furthest) { furthest = pr; score += 10; api.score(score); track(); }
    if (pr==0) { const i = DENX.findIndex(x=>Math.abs(px-x)<24);
      if (i<0 || dens[i]) return die(i<0 ? 'HEDGE' : 'DEN TAKEN');
      if (learn && denLab[i]!==prob.a) { try { api.edu && api.edu(false); } catch(e){} say('WRONG DEN', A.solved(prob), 2.4); return die('WRONG'); }
      if (learn) { try { api.edu && api.edu(true); } catch(e){} }
      dens[i] = 1; let bonus = 100*level; if (fly && fly.i==i) { bonus += 200; fly = null; onFly(); say('FIREFLY BONUS +200'); }
      score += bonus; api.score(score); A.sfx('point'); onDen(i, bonus);
      if (dens.every(Boolean)) { score += 500*level; level++; lives = A.addLife(lives, api); dens = [0,0,0,0,0]; lanes = mkLanes(); A.sfx('win');
        say('LEVEL '+level+'  ·  +'+A.fmt(500*(level-1)), (level==2?'Some turtles dive now':level==3?'Gators! Ride the back, not the jaws':'Everything is faster')+'  ·  +1 life', 2);
        api.score(score); stat(api,'crossLevel',level); onLevel(); }
      track(); saveRec(); newProb(); respawn(); } };
  // 39f: the hop itself is the old rule (hop0). This only adds which way the critter looks and a short slide from where it was.
  const hop = (dx,dy) => { if (st!='play' || deadT>0 || helpOpen) return; const x0 = px, r0 = pr; resp = false; hop0(dx,dy);
    if (!resp && deadT<=0 && st=='play') { face = dx>0 ? Math.PI/2 : dx<0 ? -Math.PI/2 : dy>0 ? Math.PI : 0; hox = x0 - px; hoy = (r0 - pr)*T; } else { hox = hoy = 0; } };
  const tick = dt => { time += dt; if (slowT>0) slowT -= dt; const m = (slowT>0 ? .5 : 1) * (1 - .1*A.U('slow')); hopA = Math.max(0,hopA-dt*8);
    lanes.forEach(l=>l.objs.forEach(o=>{ o.x += l.dir*l.sp*m*dt; if (l.dir>0 && o.x>w) o.x -= l.wrap; if (l.dir<0 && o.x+o.len*T<0) o.x += l.wrap; }));
    flyT -= dt; if (flyT<=0) { flyT = 6+Math.random()*4; const free = [0,1,2,3,4].filter(i=>!dens[i]); fly = free.length && Math.random()<.75 ? {i:free[Math.random()*free.length|0],t:5} : null; }
    if (fly) { fly.t -= dt; if (fly.t<=0) fly = null; }
    if (!pickup && Math.random()<dt*.07) pickup = {x:40+40*(Math.random()*11|0),kind:Math.random()<.5?'shield':'slow',t:9};
    if (pickup) { pickup.t -= dt; if (pickup.t<=0) pickup = null; }
    if (deadT>0) { deadT -= dt; if (deadT<=0) respawn(); return; }
    if (pr>=1 && pr<=5) { const l = laneOf(pr), o = l.objs.find(o=>px>o.x+4 && px<o.x+o.len*T-4 && !(l.kind=='turtle' && submerged(o)));
      if (!o) return die('SPLASH'); px += l.dir*l.sp*m*dt; if (px<6 || px>w-6) return die('SWEPT AWAY');
      if (l.kind=='gator' && (l.dir>0 ? px>o.x+(o.len-1)*T : px<o.x+T)) return die('CHOMP'); }
    if (pr>=7 && pr<=10) { const l = laneOf(pr); if (l.objs.some(o=>px+12>o.x+3 && px-12<o.x+o.len*T-3)) return die('SPLAT'); }
    if (pickup && pr==6 && Math.abs(px-pickup.x)<24) { if (pickup.kind=='shield') { shieldN++; say('SHIELD', 'Survives one hit', 1.2); } else { slowT = 6; say('SLOW', 'Traffic and river at half speed', 1.2); } onPick(pickup.kind); pickup = null; A.sfx('coin'); } };
  const fxStep = dt => { if (shT > 0) shT -= dt; if (overT > 0) overT -= dt; if (dfx) { dfx.t += dt; if (dfx.t > .9 && st != 'dead') dfx = null; }
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = banQ.length ? banQ.shift() : null; }
    for (let i = 0; i < 5; i++) if (denT[i] > 0) denT[i] -= dt;
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 18*dt; if (pops[i].life <= 0) pops.splice(i, 1); }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t -= dt; s.x += s.vx*dt; s.y += s.vy*dt; if (s.t <= 0) sparks.splice(i, 1); } };

  // ---------- 39f: drawn art, house style (ink outlines, flat muted colours) ----------
  const rr = (q, x, y, bw, bh, r) => { q.beginPath(); if (q.roundRect) q.roundRect(x, y, bw, bh, r); else q.rect(x, y, bw, bh); };
  const heartPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x, y + s*.95); q.bezierCurveTo(x - s*1.7, y - s*.1, x - s*.75, y - s*1.25, x, y - s*.35); q.bezierCurveTo(x + s*.75, y - s*1.25, x + s*1.7, y - s*.1, x, y + s*.95); q.closePath(); };
  const shieldPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x - s, y - s*.9); q.lineTo(x + s, y - s*.9); q.lineTo(x + s, y); q.quadraticCurveTo(x + s, y + s*.85, x, y + s*1.15); q.quadraticCurveTo(x - s, y + s*.85, x - s, y); q.closePath(); };
  const glassPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x - s*.8, y - s); q.lineTo(x + s*.8, y - s); q.lineTo(x - s*.8, y + s); q.lineTo(x + s*.8, y + s); q.closePath(); };
  const starPath = (q, x, y, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); };
  // small signs on any canvas: 0 heart, 1 shield, 2 hourglass
  const sign = (q, i, x, y, s) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.4, s*.28); if (i == 0) { heartPath(q, x, y, s); q.fillStyle = '#D9705F'; } else if (i == 1) { shieldPath(q, x, y, s); q.fillStyle = '#6FB6D9'; } else { glassPath(q, x, y, s); q.fillStyle = '#E08A4A'; } q.fill(); q.stroke(); };
  const token = (q, kind, x, y, r) => { q.fillStyle = CREAM; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.stroke(); sign(q, kind == 'shield' ? 1 : 2, x, y, r*.52); };
  const fireflyTo = (q, x, y, s, glow) => { if (glow) { q.fillStyle = 'rgba(246,227,161,.4)'; q.beginPath(); q.arc(x, y, s*2.5, 0, TAU); q.fill(); }
    q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 1.5; q.fillStyle = 'rgba(251,247,238,.9)'; q.beginPath(); q.ellipse(x - s*.8, y - s*.7, s*.85, s*.45, -.5, 0, TAU); q.fill(); q.stroke(); q.beginPath(); q.ellipse(x + s*.8, y - s*.7, s*.85, s*.45, .5, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = GOLD; q.beginPath(); q.ellipse(x, y + s*.15, s*.62, s, 0, 0, TAU); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(x, y - s*.75, s*.42, 0, TAU); q.fill(); };
  // the critter on any canvas, drawn around (0, 0), looking up. sq = hop stretch 0..1, mood: 0 normal, 1 blink, 2 dazed
  const frogTo = (q, look, sq, mood) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2;
    const body = look == 'star' ? GOLD : '#8DBF5A', dark = look == 'star' ? '#B98C2E' : '#5E9447';
    q.fillStyle = dark; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(s*10.5, 8 + sq*5, 5.5, 4 + sq*3, s*.5, 0, TAU); q.fill(); q.stroke(); }
    for (const s of [-1, 1]) { q.beginPath(); q.ellipse(s*10.5, -4 - sq*4, 3.6, 3, 0, 0, TAU); q.fill(); q.stroke(); }
    q.fillStyle = body; q.beginPath(); q.ellipse(0, 1, 11.5, 11 + sq*2, 0, 0, TAU); q.fill(); q.stroke();
    if (look == 'spots') { q.fillStyle = dark; [[-4.5, 3, 2.3], [4, 6, 2], [2.5, -.5, 1.6], [-2, 8, 1.4]].forEach(d => { q.beginPath(); q.arc(d[0], d[1], d[2], 0, TAU); q.fill(); }); }
    if (look == 'lily') { q.lineWidth = 1.3; q.fillStyle = '#F3C2B8'; for (let k = 0; k < 5; k++) { const a = k/5*TAU - Math.PI/2; q.beginPath(); q.ellipse(Math.cos(a)*3.4, 4 + Math.sin(a)*3.4, 2.8, 1.9, a, 0, TAU); q.fill(); q.stroke(); } q.fillStyle = GOLD; q.beginPath(); q.arc(0, 4, 1.9, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (look == 'star') { q.lineWidth = 1.3; q.fillStyle = CREAM; starPath(q, 0, 4.5, 4.6); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    q.fillStyle = CREAM; q.lineWidth = 1.8; for (const s of [-1, 1]) { q.beginPath(); q.arc(s*6.2, -8, 4.5, 0, TAU); q.fill(); q.stroke(); }
    if (mood == 2) { q.lineWidth = 1.6; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*6.2 - 2, -10); q.lineTo(s*6.2 + 2, -6); q.moveTo(s*6.2 + 2, -10); q.lineTo(s*6.2 - 2, -6); q.stroke(); } }
    else if (mood == 1) { q.lineWidth = 1.6; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*6.2 - 2.6, -8); q.lineTo(s*6.2 + 2.6, -8); q.stroke(); } }
    else { q.fillStyle = INK; for (const s of [-1, 1]) { q.beginPath(); q.arc(s*6.2, -8.8, 2, 0, TAU); q.fill(); } } };
  const wheel = (x, y, r) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#B8B2A2'; g.beginPath(); g.arc(x, y, r*.42, 0, TAU); g.fill(); };
  const VCOL = ['#6FB6D9', '#D9705F', '#E2B84A', '#B58BB0'];
  const vehicle = (kind, x, y, L, dir, idx) => { const f = dir > 0 ? 1 : -1, front = dir > 0 ? x + L - 2 : x + 2; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5;
    g.fillStyle = 'rgba(43,42,38,.25)'; rr(g, x + 4, y + 31, L - 8, 5, 3); g.fill();
    const bus = kind == 'truck' && idx % 2 == 1, win = '#CFE6EE';
    if (kind == 'truck' && !bus) { const cabW = 26, cabX = dir > 0 ? x + L - cabW - 2 : x + 2, boxX = dir > 0 ? x + 2 : x + cabW + 4, bw = L - cabW - 6;
      g.fillStyle = '#EDE6D2'; rr(g, boxX, y + 6, bw, 26, 4); g.fill(); g.stroke(); g.fillStyle = '#7FA66B'; g.fillRect(boxX + 5, y + 15, bw - 10, 7); g.lineWidth = 1.5; g.strokeRect(boxX + 5, y + 15, bw - 10, 7); g.lineWidth = 2.5;
      g.fillStyle = '#5E8FB0'; rr(g, cabX, y + 10, cabW, 22, 5); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; rr(g, dir > 0 ? cabX + cabW - 12 : cabX + 4, y + 13, 8, 9, 2); g.fill(); g.stroke();
      wheel(boxX + 11, y + 33, 5); wheel(boxX + bw - 11, y + 33, 5); wheel(cabX + cabW/2, y + 33, 5); }
    else if (bus) { g.fillStyle = GOLD; rr(g, x + 2, y + 7, L - 4, 25, 6); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; for (let k = 0; k < Math.floor((L - 14)/14); k++) { rr(g, x + 8 + k*14, y + 11, 10, 9, 2); g.fill(); g.stroke(); } g.fillStyle = INK; g.fillRect(x + 4, y + 24, L - 8, 2); wheel(x + 14, y + 33, 5); wheel(x + L - 14, y + 33, 5); }
    else if (kind == 'tractor') { const cab = dir > 0 ? x + 6 : x + L - 30; g.fillStyle = '#8A6A4A'; rr(g, cab, y + 3, 24, 18, 3); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; rr(g, cab + 4, y + 6, 16, 8, 2); g.fill(); g.stroke(); g.lineWidth = 2.5;
      g.fillStyle = '#E08A4A'; rr(g, x + 3, y + 15, L - 6, 15, 5); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(dir > 0 ? x + L - 13 : x + 9, y + 6, 4, 10);
      if (!A.lowFx) { g.fillStyle = 'rgba(251,247,238,'+(.35 + .2*Math.sin(time*8 + idx)).toFixed(2)+')'; g.beginPath(); g.arc(dir > 0 ? x + L - 11 : x + 11, y + 1 - Math.sin(time*5 + idx)*2, 4, 0, TAU); g.fill(); }
      wheel(dir > 0 ? x + 16 : x + L - 16, y + 29, 9); wheel(dir > 0 ? x + L - 11 : x + 11, y + 32, 5.5); }
    else { const racer = kind == 'racer', top = racer ? y + 14 : y + 9, hgt = racer ? 17 : 22, col = racer ? '#B58BB0' : VCOL[idx % 4];
      if (!racer) { g.fillStyle = col; rr(g, x + 9, top - 5, L - 18, 12, 5); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; rr(g, x + 12, top - 2, L - 24, 6, 2); g.fill(); g.stroke(); g.lineWidth = 2.5; }
      g.fillStyle = col; rr(g, x + 2, top, L - 4, hgt, racer ? 8 : 6); g.fill(); g.stroke();
      if (racer) { g.fillStyle = CREAM; g.fillRect(x + 6, top + hgt/2 - 2, L - 12, 4); g.fillStyle = win; g.lineWidth = 1.5; rr(g, dir > 0 ? x + L - 19 : x + 9, top - 3, 10, 7, 3); g.fill(); g.stroke(); g.lineWidth = 2.5; g.fillStyle = INK; g.fillRect(dir > 0 ? x + 1 : x + L - 5, top - 4, 4, 8); }
      wheel(x + 10, y + 33, 5); wheel(x + L - 10, y + 33, 5); }
    g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.arc(front, y + 24, 2.6, 0, TAU); g.fill(); g.stroke();
    if (!A.lowFx) { g.fillStyle = 'rgba(246,227,161,.12)'; g.beginPath(); g.moveTo(front, y + 22); g.lineTo(front + f*30, y + 12); g.lineTo(front + f*30, y + 36); g.lineTo(front, y + 26); g.fill(); } };
  const log = (x, y, L) => { g.lineJoin = 'round'; g.fillStyle = '#A9825C'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y + 7, L, 26, 12); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(43,42,38,.4)'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let k = 0; k < Math.floor((L - 24)/20); k++) { g.beginPath(); g.moveTo(x + 14 + k*20, y + 14 + (k % 2)*8); g.lineTo(x + 24 + k*20, y + 14 + (k % 2)*8); g.stroke(); }
    g.fillStyle = '#DDBE8C'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(x + L - 8, y + 20, 5, 10.5, 0, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x + L - 8, y + 20, 2, 5, 0, 0, TAU); g.stroke();
    g.fillStyle = '#7FA66B'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + L*.32, y + 9, 6, 3.2, -.3, 0, TAU); g.fill(); g.stroke(); };
  const turtle = (cx, cy, k, ph, dir) => { const pad = A.lowFx ? 0 : Math.sin(time*6 + ph + k)*2.2, f = dir > 0 ? 1 : -1; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2; g.fillStyle = '#B5C98A';
    [[-10, -11 + pad], [10, -11 - pad], [-10, 11 - pad], [10, 11 + pad]].forEach(d => { g.beginPath(); g.arc(cx + d[0], cy + d[1], 3.8, 0, TAU); g.fill(); g.stroke(); });
    g.beginPath(); g.arc(cx + f*16, cy, 5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(cx + f*18, cy - 2, 1.2, 0, TAU); g.fill();
    g.fillStyle = '#7FA66B'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(cx, cy, 14, 12.5, 0, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(43,42,38,.45)'; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, 5.5, 0, TAU); g.stroke(); g.beginPath(); for (let a = 0; a < 6; a++) { const an = a*Math.PI/3; g.moveTo(cx + Math.cos(an)*5.5, cy + Math.sin(an)*5.5); g.lineTo(cx + Math.cos(an)*12, cy + Math.sin(an)*10.5); } g.stroke(); };
  const gator = (x, y, L, dir, ph) => { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5; g.fillStyle = '#6E8F5E'; rr(g, x, y + 9, L, 22, 10); g.fill(); g.stroke();
    const bx = dir > 0 ? x : x + T, bl = L - T; g.fillStyle = '#4F6E4A'; g.lineWidth = 1.5; for (let k = 0; k < Math.floor((bl - 12)/14); k++) { g.beginPath(); g.moveTo(bx + 8 + k*14, y + 16); g.lineTo(bx + 13 + k*14, y + 10); g.lineTo(bx + 18 + k*14, y + 16); g.closePath(); g.fill(); g.stroke(); }
    const mx = dir > 0 ? x + L - T : x, open = A.lowFx ? 2 : 1 + Math.max(0, Math.sin(time*3 + ph))*5; g.lineWidth = 2.5;
    g.fillStyle = '#D9705F'; g.fillRect(mx + 3, y + 14, T - 6, 12);
    g.fillStyle = '#6E8F5E'; rr(g, mx, y + 6 - open, T, 12, 5); g.fill(); g.stroke(); rr(g, mx, y + 22 + open*.5, T, 11, 5); g.fill(); g.stroke();
    g.fillStyle = CREAM; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(mx + 5 + k*8, y + 18 - open); g.lineTo(mx + 11 + k*8, y + 18 - open); g.lineTo(mx + 8 + k*8, y + 23 - open); g.closePath(); g.fill(); g.stroke(); }
    const ex = dir > 0 ? mx + 7 : mx + T - 7; g.fillStyle = GOLD; g.lineWidth = 1.5; g.beginPath(); g.arc(ex, y + 9 - open, 3.6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(ex - 1, y + 7 - open, 2, 4.5); };
  // the ground is drawn once: hedge with five den notches, river, grass strip, road, start lawn
  const mkBg = () => { const b = document.createElement('canvas'); b.width = w*2; b.height = h*2; const q = b.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round';
    let sd = 2311; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#6FA3B5'; q.fillRect(0, 0, w, 6*T); q.fillStyle = 'rgba(251,247,238,.08)'; for (let r = 1; r <= 5; r += 2) q.fillRect(0, r*T, w, T);
    q.strokeStyle = 'rgba(251,247,238,.3)'; q.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = rnd()*w, y = T + 8 + rnd()*(5*T - 16); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 6, y - 3, x + 12, y); q.stroke(); }
    // hedge: one shape with a notch for every den
    q.fillStyle = '#3F6B4A'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.moveTo(-6, -6); q.lineTo(-6, T - 1);
    DENX.forEach(x => { q.lineTo(x - 23, T - 1); q.lineTo(x - 23, 14); q.quadraticCurveTo(x - 23, 5, x - 14, 5); q.lineTo(x + 14, 5); q.quadraticCurveTo(x + 23, 5, x + 23, 14); q.lineTo(x + 23, T - 1); });
    q.lineTo(w + 6, T - 1); q.lineTo(w + 6, -6); q.closePath(); q.fill(); q.stroke();
    q.strokeStyle = '#5E8A5A'; q.lineWidth = 2; for (let i = 0; i < 46; i++) { const x = rnd()*w, y = 7 + rnd()*26; if (DENX.some(d => Math.abs(x - d) < 29)) continue; q.beginPath(); q.arc(x, y, 4, Math.PI*1.1, Math.PI*1.9); q.stroke(); }
    for (let x = 6; x < w; x += 11) { q.beginPath(); q.arc(x, 3, 4, Math.PI*.1, Math.PI*.9); q.stroke(); }
    // a lily pad in every den
    DENX.forEach(x => { q.fillStyle = '#7FA66B'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.ellipse(x, 28, 15, 7, 0, .35, TAU - .1); q.lineTo(x, 28); q.closePath(); q.fill(); q.stroke(); });
    // grass strip
    q.fillStyle = '#8DB56B'; q.fillRect(0, 6*T, w, T);
    q.strokeStyle = '#5E8A5A'; q.lineWidth = 1.8; for (let i = 0; i < 44; i++) { const x = rnd()*w, y = 6*T + 9 + rnd()*24; q.beginPath(); q.moveTo(x - 3, y - 4); q.lineTo(x, y + 2); q.lineTo(x + 3, y - 5); q.stroke(); }
    for (let i = 0; i < 9; i++) { const x = 14 + rnd()*(w - 28), y = 6*T + 9 + rnd()*22; q.fillStyle = [CREAM, GOLD, '#F3C2B8'][i % 3]; q.strokeStyle = INK; q.lineWidth = 1.2; q.beginPath(); q.arc(x, y, 3, 0, TAU); q.fill(); q.stroke(); }
    // road
    q.fillStyle = '#5F5E63'; q.fillRect(0, 7*T, w, 4*T); for (let i = 0; i < 120; i++) { q.fillStyle = i % 2 ? 'rgba(251,247,238,.06)' : 'rgba(43,42,38,.14)'; q.fillRect(rnd()*w, 7*T + 5 + rnd()*(4*T - 12), 2.5, 2.5); }
    q.fillStyle = 'rgba(251,247,238,.78)'; for (let r = 8; r <= 10; r++) for (let x = 6; x < w; x += 40) { rr(q, x, r*T - 2, 22, 4, 2); q.fill(); }
    q.fillStyle = '#D8D2BF'; q.fillRect(0, 7*T, w, 4); q.fillRect(0, 11*T - 4, w, 4);
    // start lawn
    q.fillStyle = '#7FA66B'; q.fillRect(0, 11*T, w, T); q.strokeStyle = '#5E8A5A'; q.lineWidth = 1.8; for (let i = 0; i < 30; i++) { const x = rnd()*w, y = 11*T + 9 + rnd()*24; q.beginPath(); q.moveTo(x - 3, y - 4); q.lineTo(x, y + 2); q.lineTo(x + 3, y - 5); q.stroke(); }
    q.strokeStyle = INK; q.lineWidth = 3; [6*T, 7*T, 11*T].forEach(y => { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); });
    return b; };
  const pill = (x, y, pw2, ph, fill) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y, pw2, ph, ph/2); g.fill(); g.stroke(); };
  const inkText = (s, x, y, col, mw) => { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText(s, x, y, mw); g.fillStyle = col; A.FT(g, s, x, y, mw); };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 34px '+A.font; A.FT(g, big, w/2, h/2 - 84, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 48 + i*23, w - 28));
    g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'How to play', w/2, HB.y + 25); };
  const draw = () => { const lo = !!A.lowFx, look = skNow(); if (!bgC) bgC = mkBg();
    g.save(); if (shT > 0 && !lo) g.translate((Math.random() - .5)*7*shT/.3, (Math.random() - .5)*7*shT/.3);
    g.drawImage(bgC, 0, 0, w, h);
    // moving ripples on the river
    if (!lo) { g.strokeStyle = 'rgba(251,247,238,.3)'; g.lineWidth = 2; g.lineCap = 'round'; for (let r = 1; r <= 5; r++) for (let k = 0; k < 4; k++) { const xx = ((k*131 + r*37 + time*(r % 2 ? 18 : -14)) % (w + 60) + w + 60) % (w + 60) - 30, yy = r*T + 12 + (k % 3)*9; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 8, yy - 3, xx + 16, yy); g.stroke(); } }
    g.textAlign = 'center';
    DENX.forEach((x, i) => {
      if (dens[i]) { const k = denT[i] > 0 && !lo ? 1 + .25*Math.sin(denT[i]/.6*Math.PI) : 1; g.save(); g.translate(x, 22); g.scale(k*.82, k*.82); g.rotate(Math.PI); frogTo(g, look, 0, 1); g.restore(); }
      else if (learn && denLab[i] != null) { g.font = '700 '+(String(denLab[i]).length > 2 ? 13 : 17)+'px '+A.font; inkText(denLab[i], x, 23, CREAM, 40); }
      if (fly && fly.i == i) fireflyTo(g, x + (lo ? 0 : Math.sin(time*3)*4), 16 + (lo ? 0 : Math.sin(time*5)*2), 5, lo || Math.sin(time*9) > -.3); });
    lanes.forEach(l => { const y = l.r*T; l.objs.forEach((o, oi) => { const L = o.len*T; if (o.x > w + 40 || o.x + L < -40) return;
      if (l.kind == 'log') { if (!lo) { g.strokeStyle = 'rgba(251,247,238,.4)'; g.lineWidth = 2; g.beginPath(); const bx = l.dir > 0 ? o.x - 4 : o.x + L + 4; g.moveTo(bx, y + 12); g.lineTo(bx - l.dir*7, y + 12); g.moveTo(bx, y + 28); g.lineTo(bx - l.dir*9, y + 28); g.stroke(); } log(o.x, y, L); }
      else if (l.kind == 'turtle') { const sub = submerged(o), sk = sinking(o); g.globalAlpha = sub ? .2 : sk ? .55 : 1; for (let k = 0; k < o.len; k++) turtle(o.x + k*T + T/2, y + T/2, k, o.ph, l.dir); g.globalAlpha = 1;
        if (sk && !sub) { g.strokeStyle = 'rgba(251,247,238,.75)'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.ellipse(o.x + L/2, y + T/2, L/2, 15, 0, 0, TAU); g.stroke(); g.setLineDash([]); } }
      else if (l.kind == 'gator') gator(o.x, y, L, l.dir, o.ph);
      else vehicle(l.kind, o.x, y, L, l.dir, oi); }); });
    if (pickup) { const bob = lo ? 0 : Math.sin(time*5)*2; if (pickup.t < 2 && Math.sin(time*18) > .2) g.globalAlpha = .45; token(g, pickup.kind, pickup.x, 6*T + 20 + bob, 12); g.globalAlpha = 1; }
    // banners sit on the grass strip, under the critter, so they never hide the road or the river
    if (banner && banner.t > 0 && st == 'play') { g.globalAlpha = Math.min(1, banner.t/.25); pill(w/2 - 168, 6*T + 3, 336, 34, GOLD); g.fillStyle = INK; g.textAlign = 'center';
      if (banner.sub) { g.font = '800 13px '+A.font; A.FT(g, banner.txt, w/2, 6*T + 17, 316); g.font = '600 11px '+A.font; A.FT(g, banner.sub, w/2, 6*T + 31, 316); } else { g.font = '800 15px '+A.font; A.FT(g, banner.txt, w/2, 6*T + 25, 316); } g.globalAlpha = 1; }
    // score and level on the left, lives (and shield, slow time) on the right
    g.textAlign = 'center'; g.font = '700 14px '+A.font; pill(6, 11*T + 7, 128, 26, CREAM); g.fillStyle = INK; A.FT(g, 'Lv '+level+'  ·  '+A.fmt(score), 70, 11*T + 25, 114);
    { const n = Math.max(0, lives), last = st == 'play' && n == 1, items = []; if (last) items.push(['t', 'LAST LIFE', 74]); else if (n <= 3) for (let i = 0; i < n; i++) items.push([0, '', 19]); else items.push([0, 'x '+n, 22 + String(n).length*9 + 14]);
      if (shieldN > 0) items.push([1, ''+shieldN, 34]); if (slowT > 0) items.push([2, ''+Math.ceil(slowT), 34]);
      const tw = items.reduce((a, it) => a + it[2], 0) + 16; let x = w - 6 - tw; pill(x, 11*T + 7, tw, 26, last ? GOLD : CREAM); x += 8; g.font = '700 13px '+A.font;
      items.forEach(it => { if (it[0] === 't') { g.textAlign = 'center'; g.fillStyle = INK; A.FT(g, it[1], x + it[2]/2, 11*T + 25); } else { sign(g, it[0], x + 9, 11*T + 20, it[0] == 0 ? 6.5 : 6); if (it[1]) { g.textAlign = 'left'; g.fillStyle = INK; A.FT(g, it[1], x + 20, 11*T + 25); } } x += it[2]; }); }
    // the critter (or what happened to it)
    if (dfx && (deadT > 0 || st == 'dead')) { const y = dfx.r*T + T/2, wet = dfx.r >= 1 && dfx.r <= 5, k = Math.min(1, dfx.t/.6);
      if (wet) { g.strokeStyle = 'rgba(251,247,238,'+(1 - k).toFixed(2)+')'; g.lineWidth = 2.5; for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(dfx.x, y, 8 + k*22 - i*6, 4 + k*10 - i*3, 0, 0, TAU); g.stroke(); } }
      else { g.save(); g.translate(dfx.x, y); if (dfx.m == 'SPLAT') g.scale(1.25, .7); frogTo(g, look, 0, 2); g.restore(); }
      g.textAlign = 'center'; g.font = '800 15px '+A.font; inkText(dfx.m + '!', Math.max(56, Math.min(w - 56, dfx.x)), Math.max(18, y - 20 - k*6), '#F3C2B8'); }
    else if (st != 'dead') { const sl = lo ? 0 : hopA, fx2 = px + hox*sl, fy = pr*T + T/2 + hoy*sl - Math.sin(hopA*Math.PI)*(lo ? 0 : 5), blink = !lo && (time % 3.2) < .12;
      g.fillStyle = 'rgba(43,42,38,.25)'; g.beginPath(); g.ellipse(px + hox*sl, pr*T + T/2 + hoy*sl + 12, 12 - hopA*3, 4, 0, 0, TAU); g.fill();
      A.charAnim(g, fx2, fy, {seed:4, box:[-26, -24, 52, 46], feet:13}, time, q => { q.rotate(face); frogTo(q, look, hopA, blink ? 1 : 0); });
      if (shieldN > 0) { g.strokeStyle = '#6FB6D9'; g.lineWidth = 3; g.setLineDash([6, 5]); g.lineDashOffset = lo ? 0 : -time*14; g.beginPath(); g.arc(fx2, fy, 19, 0, TAU); g.stroke(); g.setLineDash([]); } }
    if (learn && prob) { g.textAlign = 'center'; g.font = '700 17px '+A.font; inkText(A.qText(prob), w/2, 11*T + 26, '#D5F367', 170); }
    for (const s of sparks) { g.globalAlpha = Math.min(1, s.t*3); g.fillStyle = s.col; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(s.x, s.y, 2.6, 0, TAU); g.fill(); g.stroke(); } g.globalAlpha = 1;
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.3); g.font = '800 '+(q.big ? 19 : 14)+'px '+A.font; g.textAlign = 'center'; inkText(q.txt, q.x, q.y, q.col); } g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    const go = TOUCH ? 'Tap or press Space' : 'Click or press Space';
    if (st == 'ready') overlay(resumed ? 'PAUSED' : 'CRITTER CROSSING', resumed ? ['Level '+level+'  ·  '+A.fmt(score)+' points', go+' to keep crossing'] : ['Hop over the road and across the river', TOUCH ? 'Swipe to hop  ·  tap to hop forward' : 'Arrow keys or W A S D hop', 'Reach all 5 dens at the top', go+' to start']);
    if (st == 'dead') overlay(newBest && score > 0 ? 'NEW BEST!' : 'OUT OF LIVES', [A.fmt(score)+' points  ·  level '+level, crossed+(crossed == 1 ? ' den' : ' dens')+' reached'+(flies ? '  ·  '+flies+(flies == 1 ? ' firefly' : ' fireflies') : ''), 'Best score: '+A.fmt(rn('bs')), newSk ? 'New look: '+newSk+'!' : '', go+' to try again'].filter(Boolean), newBest && score > 0 ? GOLD : null);
  };
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = () => { if (helpOpen || st == 'play') return; helpOpen = true; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'cx-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:8px 12px;width:462px;max-height:470px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    const line = (hd, tx) => { const d = mk('div', 'font-size:11.5px;line-height:1.24;margin:0 0 3px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    card.appendChild(mk('div', 'font-size:16px;font-weight:700;margin:0 0 3px', 'How to play'));
    line('Hop.', 'Arrow keys or W A S D hop one step. On a touch screen swipe the way you want to go, or tap to hop forward.');
    line('Road and river.', 'Wait for a gap in the traffic. You cannot swim: ride the logs and the turtles, and hop off before the edge.');
    line('Dens.', 'Hop into an empty den at the top. The hedge and a taken den cost a life. Reach all 5 to finish the level.');
    line('Levels.', 'From level 2 some turtles dive (a dashed ring warns you). From level 3 gators swim: ride the back, never the jaws. Every level is faster.');
    line('Points.', '10 a row, 100 times the level for a den, 500 times the level for all 5 dens, plus one more life.');
    line('Lives.', 'You start with '+A.lives(A.D(5,4,3)+A.U('life'))+'. After a miss you start again from the bottom. Your dens stay.');
    const ig = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:3px 0 0'); ig.dataset.gp = 'cx-things';
    [['fly', 'Firefly in a den: reach it for +200'], ['shield', 'Shield on the grass: saves you once'], ['slow', 'Hourglass on the grass: 6 slow seconds']].forEach(([k, tx]) => { const d = mk('div', 'font-size:10.5px;font-weight:600;line-height:1.15;display:flex;align-items:center;gap:4px'), cv = document.createElement('canvas'); cv.width = 60; cv.height = 60; cv.style.cssText = 'width:30px;height:30px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2);
      if (k == 'fly') fireflyTo(q, 15, 17, 6, true); else token(q, k, 15, 15, 12); d.dataset.thing = k; d.append(cv, document.createTextNode(tx)); ig.appendChild(d); });
    card.appendChild(ig);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your records on this device'));
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'cx-rec';
    [['Best score', rn('bs'), 'bs'], ['Highest level', rn('bl'), 'bl'], ['Dens reached', rn('d'), 'd'], ['Fireflies', rn('f'), 'f'], ['Levels finished', rn('lv'), 'lv'], ['Games finished', rn('g'), 'g']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your critter (a better best score earns more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px'); const cur = skNow();
    SK.forEach(e => { const open = rn('bs') >= e.need, bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'); cv.width = 68; cv.height = 64; cv.style.cssText = 'width:34px;height:32px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(17, 16); frogTo(q, e.k, 0, 0);
      bt.append(cv, mk('div', '', open ? e.n : e.need.toLocaleString('en-US')+' points')); if (open) bt.onclick = () => { REC.sk = e.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:13.5px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'cx-ok'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey = e => { if (!helpOpen) return; if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  reset();
  const R = api.resume; if (R && R.level) { level = R.level; score = R.score; lives = R.lives; dens = R.dens || [0,0,0,0,0]; shieldN = R.shieldN||0; lanes = mkLanes(); respawn(); api.score(score); resumed = true; newProb();
    const n0 = k => Math.max(0, Math.floor(+R[k] || 0)); crossed = n0('crossed'); flies = n0('flies'); lostN = n0('lostN'); }
  // a game starts (or a saved one goes on) unless the card is open or the end screen has only just appeared (0.7 s)
  const begin = () => { if (helpOpen || overT > 0 || st == 'play') return; if (st == 'dead') reset(); st = 'play'; best0 = rn('bs'); track(); };
  const offK = A.keys(e=>{ if (helpOpen) return; const k = e.key.length==1 ? e.key.toLowerCase() : e.key;
    if (st!='play') { if ((k==' ' || k=='Enter') && !e.repeat) begin(); return; }
    const m = {ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]}[k]; if (m && !e.repeat) hop(m[0],m[1]); });
  // 39f: a press on the start or end screen starts (or opens the card); in play a tap hops forward and a mouse drag hops the way it went (a finger swipe comes from the arcade as an arrow key)
  const pt = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left)*w/r.width, y:(e.clientY - r.top)*h/r.height}; };
  let pd = null;
  c.addEventListener('pointerdown', e => { if (helpOpen) return; if (st != 'play') { const q = pt(e); if (q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp(); return; } begin(); return; } pd = {x:e.clientX, y:e.clientY, t:performance.now()}; });
  c.addEventListener('pointerup', e => { if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y, d = Math.hypot(dx, dy), ms = performance.now() - pd.t; pd = null; if (st != 'play' || helpOpen) return;
    if (d < 14 && ms < 450) hop(0, -1); else if (d >= 28 && e.pointerType == 'mouse') { if (Math.abs(dx) > Math.abs(dy)) hop(dx > 0 ? 1 : -1, 0); else hop(0, dy > 0 ? 1 : -1); } });
  c.addEventListener('pointercancel', () => { pd = null; });
  const offL = A.loop(dt=>{ A.mood(() => ({danger: st=="play" && lives==1, boss: false})); if (st=='play') tick(dt); fxStep(dt); draw(); });
  // 39f: the snapshot gained this game's three counters (dens reached, fireflies, misses); an old one without them loads with zeros
  api.snap && api.snap(()=> st=='play' || (st=='ready' && resumed) ? {level,score,lives,dens,shieldN,crossed,flies,lostN} : null);
  A._dbg = A._dbg || {}; A._dbg.cross = { gp: () => ({st, level, score, lives, dens:dens.slice(), px, pr, furthest, shieldN, slowT, deadT, deadMsg, overT, crossed, flies, lostN, pops:pops.map(q => q.txt), sparks:sparks.length, shT, ban:banner && banner.t > 0 ? banner.txt : '', banSub:banner && banner.t > 0 ? banner.sub || '' : '', banQ:banQ.map(q => q.txt), helpOpen, HB, rec:REC, recBad, look:skNow(), newSk, newBest, resumed, face, hopA, pickup:pickup && {x:pickup.x, kind:pickup.kind}, fly:fly ? fly.i : -1, isTouch:TOUCH, lanes:lanes.map(l => [l.r, l.kind, l.objs.length, l.sp])}),
    help: () => openHelp(),
    set: o => { if (o.px != null) px = o.px; if (o.pr != null) { pr = o.pr; furthest = Math.min(furthest, pr); } if (o.lives != null) lives = o.lives; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); } if (o.level != null) { level = o.level; lanes = mkLanes(); } if (o.shieldN != null) shieldN = o.shieldN; if (o.dens) dens = o.dens.slice(); if (o.pickup !== undefined) pickup = o.pickup; if (o.fly !== undefined) { fly = o.fly == null ? null : {i:o.fly, t:5}; flyT = 99; } if (o.time != null) time = o.time; },
    // stop every lane; put things in lane r at these x places (an empty list clears the lane)
    still: () => { lanes.forEach(l => { l.sp = 0; }); }, lane: (r, xs) => { const l = laneOf(r); l.objs = xs.map(x => ({x, len:l.len, ph:0, dive:false})); },
    snap: () => ({level,score,lives,dens,shieldN,crossed,flies,lostN}) };
  return ()=>{ offK(); offL(); window.removeEventListener('keydown', helpKey, true); closeHelp(); saveRec(); try { delete A._dbg.cross; } catch(e) {} };
}});

// ================= TIMBER STACK (falling blocks) =================
A.register('stack', { mount(host, api){
  const {g,w,h} = A.canvas(host), CW = 10, CH = 20, S = 22, BX = 20, BY = 20;
  const SH = {I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]],B:[[1]]};
  const COL = {I:C.sky,O:C.gold,T:C.lavender,S:C.green,Z:C.red,J:'#4f8fd6',L:C.orange,B:'#ff6a3d'};
  let grid, cur, next = [], hold = null, canHold = true, score = 0, lines = 0, level = 1, saws = 1, st = 'ready', dropT = 0, lockT = 0, resumed = false, banner = null, bag = [], quizzing = false, chances = 1;
  const edu = ok => { try { api.edu && api.edu(ok); } catch(e){} };
  const draw7 = () => { if (!bag.length) bag = 'IOTSZJL'.split('').sort(()=>Math.random()-.5); const k = bag.pop(); return level>=2 && Math.random()<A.D(.09,.07,.05) ? 'B' : k; };
  const rot = m => m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  const rotL = m => m[0].map((_,i)=>m.map(r=>r[r.length-1-i]));
  const fits = (m,x,y) => m.every((row,r)=>row.every((v,c)=>!v || (x+c>=0 && x+c<CW && y+r<CH && (y+r<0 || !grid[y+r][x+c]))));
  const spawnP = (k) => { k = k || next.shift(); while (next.length<3) next.push(draw7()); cur = {k,m:SH[k].map(r=>r.slice()),x:Math.floor((CW-SH[k][0].length)/2),y:0}; lockT = 0; dropT = 0;
    if (!fits(cur.m,cur.x,cur.y) && A.immortal) { for (let i=0;i<8;i++) { grid.pop(); grid.unshift(Array(CW).fill(0)); } banner = {t:1.2,txt:'IMMORTAL',sub:'Eight rows cleared'}; }
    if (!fits(cur.m,cur.x,cur.y)) { const die = () => { st = 'dead'; A.sfx('over'); stat(api,'stackLines',lines); api.over(score); };
      if (A.learnOn() && chances>0) { chances--; quizzing = true; A.quiz(host,'STACKED OUT · ANSWER FOR A SECOND CHANCE',ok=>{ quizzing = false; edu(ok); if (ok) { for (let i=0;i<5;i++) { grid.pop(); grid.unshift(Array(CW).fill(0)); } banner = {t:1.6,txt:'SECOND CHANCE',sub:'Five rows cleared'}; if (!fits(cur.m,cur.x,cur.y)) die(); } else die(); }); }
      else die(); } };
  const reset = () => { grid = [...Array(CH)].map(()=>Array(CW).fill(0)); score = 0; lines = 0; level = 1; saws = 1+A.U('saw'); hold = null; canHold = true; bag = []; next = [draw7(),draw7(),draw7()]; resumed = false; spawnP(); api.score(0); };
  const clearLines = () => { const full = []; for (let r=0;r<CH;r++) if (grid[r].every(v=>v)) full.push(r); if (!full.length) return;
    full.forEach(r=>{ grid.splice(r,1); grid.unshift(Array(CW).fill(0)); }); const n = full.length, before = lines; lines += n;
    score += [0,100,300,500,800][Math.min(4,n)]*level; if (n>=4) banner = {t:1.6,txt:'TIMBER!',sub:'Four lines at once'};
    const nl = 1 + Math.floor(lines/10); if (nl>level) { level = nl; banner = {t:1.6,txt:'LEVEL '+level,sub:level==2?'Ember blocks appear — they burn a 3×3 hole':'Faster drops'}; }
    if (A.learnOn() && Math.floor(lines/5) > Math.floor(before/5)) { quizzing = true; A.quiz(host,'BONUS · ANSWER FOR A SAW',ok=>{ quizzing = false; edu(ok); if (ok) { saws++; banner = {t:1.2,txt:'+1 SAW'}; } }); }
    const gained = Math.floor(lines/10) - Math.floor(before/10); if (gained>0) { chances += gained; saws += gained; setTimeout(()=>banner = {t:1.4,txt:'+1 SAW',sub:'Press X to saw off the bottom row'},900); }
    stat(api,'stackMulti',n); stat(api,'stackLines',lines); api.score(score); A.sfx(n>=4?'win':'point'); };
  const lock = () => { const ember = cur.k=='B';
    cur.m.forEach((row,r)=>row.forEach((v,c)=>{ if (v && cur.y+r>=0) grid[cur.y+r][cur.x+c] = cur.k; }));
    if (ember) { let n = 0; for (let r=cur.y-1;r<=cur.y+1;r++) for (let c=cur.x-1;c<=cur.x+1;c++) if (r>=0 && r<CH && c>=0 && c<CW && grid[r][c]) { grid[r][c] = 0; n++; }
      score += n*15*level; api.score(score); A.tone(90,.25,'sawtooth',.07); banner = {t:1,txt:'EMBER BURN',sub:n+' blocks burned'}; }
    else A.sfx('blip');
    clearLines(); canHold = true; spawnP(); };
  const move = dx => { if (fits(cur.m,cur.x+dx,cur.y)) { cur.x += dx; lockT = Math.min(lockT,.25); } };
  const turn = d => { const m2 = d>0 ? rot(cur.m) : rotL(cur.m); for (const k of [0,-1,1,-2,2]) if (fits(m2,cur.x+k,cur.y)) { cur.m = m2; cur.x += k; lockT = Math.min(lockT,.25); A.sfx('flip'); return; } };
  const soft = () => { if (fits(cur.m,cur.x,cur.y+1)) { cur.y++; score += 1; api.score(score); dropT = 0; } };
  const hard = () => { let n = 0; while (fits(cur.m,cur.x,cur.y+1)) { cur.y++; n++; } score += n*2; api.score(score); lock(); };
  const doHold = () => { if (!canHold) return; const k = cur.k; if (hold) spawnP(hold); else spawnP(); hold = k; canHold = false; A.sfx('flip'); };
  const saw = () => { if (saws<=0) return A.sfx('bad'); saws--; grid.pop(); grid.unshift(Array(CW).fill(0)); while (!fits(cur.m,cur.x,cur.y) && cur.y>-2) cur.y--; score += 50*level; api.score(score); A.tone(300,.2,'sawtooth',.05); banner = {t:.9,txt:'SAWED'}; };
  const tick = dt => { if (banner) banner.t -= dt; dropT += dt; const iv = Math.max(.05,.8*Math.pow(.84,level-1))*A.D(1.25,1,.8);
    if (dropT>=iv) { dropT = 0; if (fits(cur.m,cur.x,cur.y+1)) cur.y++; }
    if (!fits(cur.m,cur.x,cur.y+1)) { lockT += dt; if (lockT>.5) lock(); } else lockT = 0; };
  const cell = (x,y,k,ghost) => { const col = COL[k]; if (ghost) { g.strokeStyle = col; g.globalAlpha = .45; g.lineWidth = 2; g.strokeRect(x+2,y+2,S-4,S-4); g.globalAlpha = 1; return; }
    g.fillStyle = col; rrect(g,x+1,y+1,S-2,S-2,4); g.fill(); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x+4,y+8,S-8,2); g.fillRect(x+6,y+14,S-12,2);
    if (k=='B') { g.fillStyle = C.gold; g.font = '700 14px '+A.font; g.textAlign = 'center'; A.FT(g, '✹',x+S/2,y+S/2+5); } };
  const mini = (k,x,y) => { const m = SH[k], s = 14; m.forEach((row,r)=>row.forEach((v,c)=>{ if (v) { g.fillStyle = COL[k]; rrect(g,x+c*s,y+r*s,s-2,s-2,3); g.fill(); } })); };
  const draw = () => { g.fillStyle = C.ink; g.fillRect(0,0,w,h);
    g.fillStyle = '#1d2a24'; g.fillRect(BX,BY,CW*S,CH*S); g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 1;
    for (let x=0;x<=CW;x++) { g.beginPath(); g.moveTo(BX+x*S,BY); g.lineTo(BX+x*S,BY+CH*S); g.stroke(); }
    for (let r=0;r<CH;r++) for (let c=0;c<CW;c++) if (grid[r][c]) cell(BX+c*S,BY+r*S,grid[r][c]);
    if (cur && st!='dead') { let gy = cur.y; while (fits(cur.m,cur.x,gy+1)) gy++;
      cur.m.forEach((row,r)=>row.forEach((v,c)=>{ if (v && gy+r>=0) cell(BX+(cur.x+c)*S,BY+(gy+r)*S,cur.k,true); }));
      cur.m.forEach((row,r)=>row.forEach((v,c)=>{ if (v && cur.y+r>=0) cell(BX+(cur.x+c)*S,BY+(cur.y+r)*S,cur.k); })); }
    const X = 262; g.textAlign = 'left'; g.fillStyle = C.lime; g.font = '700 12px '+A.font; A.FT(g, 'NEXT',X,34);
    next.slice(0,3).forEach((k,i)=>mini(k,X,44+i*48));
    g.fillStyle = C.lime; A.FT(g, 'HOLD · C',X+120,34); if (hold) mini(hold,X+120,44);
    const rows = [['SCORE',A.fmt(score)],['LINES',lines],['LEVEL',level],['SAWS · X','×'+saws]];
    rows.forEach(([a,b],i)=>{ g.fillStyle = '#9fb8ad'; g.font = '700 11px '+A.font; A.FT(g, a,X,210+i*44); g.fillStyle = '#fff'; g.font = '700 20px '+A.font; A.FT(g, String(b),X,232+i*44); });
    g.fillStyle = '#9fb8ad'; g.font = '500 11px '+A.font; ['← → move   ↑ rotate   Z rotate back','↓ soft drop   Space hard drop'].forEach((t,i)=>A.FT(g, t,X,404+i*16));
    if (banner && banner.t>0) { g.globalAlpha = Math.min(1,banner.t); g.fillStyle = 'rgba(1,86,64,.9)'; rrect(g,BX+10,180,CW*S-20,banner.sub?70:44,12); g.fill(); g.fillStyle = C.lime; g.textAlign = 'center'; g.font = '700 22px '+A.font; A.FT(g, banner.txt,BX+CW*S/2,210); if (banner.sub) { g.fillStyle = '#fff'; g.font = '500 11px '+A.font; A.FT(g, banner.sub,BX+CW*S/2,234,CW*S-30); } g.globalAlpha = 1; }
    if (st=='ready') A.overlayText(g,w,h,resumed?'PAUSED':'TIMBER STACK',resumed?'Lines '+lines+' · Space to keep stacking':'Clear lines · every 10 earns a saw · Space');
    if (st=='dead') A.overlayText(g,w,h,'STACKED OUT','Lines '+lines+' · score '+A.fmt(score)+' · Space to replay');
  };
  reset();
  const R = api.resume; if (R && R.grid) { grid = R.grid; score = R.score; lines = R.lines; level = R.level; saws = R.saws; hold = R.hold || null; next = R.next && R.next.length ? R.next.slice() : next; spawnP(); api.score(score); resumed = true; }
  const offK = A.keys(e=>{ const k = e.key.length==1 ? e.key.toLowerCase() : e.key;
    if (st!='play') { if (k==' ' || k=='Enter') { if (st=='dead') reset(); st = 'play'; } return; }
    if (k=='ArrowLeft' || k=='a') move(-1); else if (k=='ArrowRight' || k=='d') move(1); else if (k=='ArrowUp' || k=='w') turn(1); else if (k=='z') turn(-1);
    else if (k=='ArrowDown' || k=='s') soft(); else if (k==' ') hard(); else if (k=='c' || k=='Shift') doHold(); else if (k=='x') saw(); });
  const offL = A.loop(dt=>{ if (st=='play' && !quizzing) tick(dt); draw(); });
  api.snap && api.snap(()=> st=='play' || (st=='ready' && resumed) ? {grid,score,lines,level,saws,hold,next} : null);
  return ()=>{ offK(); offL(); };
}});
})();
