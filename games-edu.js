(function(){
const A = window.Arcade, C = A.C, el = A.el, {splash, choice} = A.ui;
const rrect = (g,x,y,w,h,r) => { g.beginPath(); if (g.roundRect) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); };
const edu = (api,ok) => { try { api.edu && api.edu(ok); } catch(e){} };
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const TOPIC = () => ({add:'ADDITION',sub:'SUBTRACTION',mult:'MULTIPLICATION',div:'DIVISION',skip:'SKIP COUNTING',spell:'SPELLING',multi:'TWO-STEP MATH',mixed:'MIXED'}[A.edu.topic]||'MATH');

// ================= FLAPPER MATH =================
A.flapMath = (host, api) => {
  const {c,g,w,h} = A.canvas(host), TOPB = 58, GROUND = h-30, G = A.D(104,92,82), SP = A.D(92,108,124), GAPX = A.D(300,270,250);
  const bands = [0,1,2].map(i=>TOPB + (GROUND-TOPB)/3*(i+.5));
  let y, vy, cols, score, state='ready', resumed=false, deadMsg='', deadSub='';
  const addCol = x => cols.push({x, p:A.problem(), entered:0, band:-1, ok:0, done:0});
  const reset = () => { y = bands[1]; vy = 0; cols = []; score = 0; resumed = false; addCol(w+60); api.score(0); };
  reset();
  const R = api.resume; if (R && R.edu && R.cols) { y = R.y; cols = R.cols; score = R.score; api.score(score); resumed = true; }
  const die = (m,sub) => { if (state!='play') return; if (A.immortal) { if (y > GROUND-BR-1) { y = GROUND-BR-2; vy = -290; } cols.forEach(cl=>{ if (cl.entered && !cl.done) { cl.ok = 1; cl.band = -2; } }); return; } state = 'dead'; deadMsg = m; deadSub = sub||''; A.sfx('over'); api.over(score); };
  const flap = () => { if (state=='dead') { reset(); state = 'ready'; return; } state = 'play'; vy = -290; A.sfx('flip'); };
  const offK = A.keys(e=>{ if (e.key==' ' || e.key=='ArrowUp') flap(); }); c.addEventListener('mousedown', flap);
  const BX = 100, BR = 13, PW = 46;
  const offL = A.loop(dt=>{
    if (state=='play') { vy += 820*dt; y += vy*dt;
      cols.forEach(cl=>cl.x -= SP*dt); const last = cols[cols.length-1]; if (last.x < w-GAPX) addCol(last.x+GAPX);
      for (const cl of cols) { if (cl.done) continue;
        const over = cl.x < BX+BR && cl.x+PW > BX-BR;
        if (over) { const bi = bands.findIndex(b=>Math.abs(y-b) < G/2-BR+2);
          if (!cl.entered) { cl.entered = 1; cl.band = bi; if (bi<0) { die('CRASHED','Aim for the gaps'); break; }
            if (cl.p.choices[bi]!==cl.p.a) { edu(api,false); die('WRONG ANSWER', A.solved(cl.p)+' · Space to try again'); break; } cl.ok = 1; }
          else if (bi!==cl.band) { die('CRASHED','Stay in your gap'); break; } }
        if (cl.ok && cl.x+PW < BX-BR) { cl.done = 1; score++; api.score(score); edu(api,true); A.sfx('point'); } }
      cols = cols.filter(cl=>cl.x > -70);
      if (y > GROUND-BR) die('GROUNDED','Keep flapping'); if (y < TOPB+BR) { y = TOPB+BR; vy = Math.max(vy,0); } }
    g.fillStyle = C.sky; g.fillRect(0,0,w,h);
    g.fillStyle = C.forest; g.beginPath(); g.moveTo(0,h-30); [[80,h-110],[170,h-60],[260,h-150],[360,h-70],[440,h-120],[480,h-80]].forEach(p=>g.lineTo(...p)); g.lineTo(w,h); g.lineTo(0,h); g.fill();
    cols.forEach(cl=>{ const segs = [[TOPB, bands[0]-G/2],[bands[0]+G/2, bands[1]-G/2],[bands[1]+G/2, bands[2]-G/2],[bands[2]+G/2, GROUND]];
      g.fillStyle = C.green; segs.forEach(([a,b])=>{ rrect(g,cl.x,a,PW,b-a,6); g.fill(); });
      g.fillStyle = '#028a4e'; segs.forEach(([a,b])=>{ g.fillRect(cl.x-4,a,PW+8,6); g.fillRect(cl.x-4,b-6,PW+8,6); });
      cl.p.choices.forEach((v,i)=>{ const cy = bands[i], show = cl.done; g.fillStyle = show ? (v===cl.p.a ? C.lime : 'rgba(255,255,255,.5)') : '#ffffff';
        g.beginPath(); g.arc(cl.x+PW/2, cy, 21, 0, 7); g.fill(); g.fillStyle = C.forest; g.font = '700 '+(String(v).length>4?12:String(v).length>3?14:String(v).length>2?16:20)+'px '+A.font; g.textAlign = 'center'; A.FT(g, v, cl.x+PW/2, cy+7); }); });
    g.save(); g.translate(BX,y); g.rotate(Math.max(-.4,Math.min(.6,vy/500)));
    A.charAnim(g, 0, 0, {seed:16, box:[-BR-4, -BR-4, BR*2+20, BR*2+8], feet:BR}, performance.now()/1000, g => {   /* ART 5 */
    g.fillStyle = C.gold; g.beginPath(); g.arc(0,0,BR,0,7); g.fill(); g.fillStyle = C.orange; g.fillRect(9,-3,10,6); g.fillStyle = C.ink; g.beginPath(); g.arc(4,-5,3,0,7); g.fill(); }); g.restore();
    g.fillStyle = C.forest; g.fillRect(0,0,w,TOPB);
    const next = cols.find(cl=>!cl.done);
    g.fillStyle = C.lime; g.font = '700 11px '+A.font; g.textAlign = 'left'; A.FT(g, 'LEARN MODE · '+TOPIC(),14,20);
    g.fillStyle = '#fff'; g.font = '700 28px '+A.font; A.FT(g, next ? A.qText(next.p) : '', 14, 48);
    g.textAlign = 'right'; g.fillStyle = C.lime; g.font = '700 30px '+A.font; A.FT(g, score, w-14, 44);
    if (state=='ready') A.overlayText(g,w,h,resumed?'PAUSED':'FLAPPER MATH',resumed?score+' right so far · flap to continue':'Fly through the right answer · Space or tap');
    if (state=='dead') A.overlayText(g,w,h,deadMsg,deadSub||('Score '+score+' · Space to reset'));
  });
  api.snap && api.snap(()=> state=='play' || (state=='ready' && resumed) ? {edu:1, y, score, cols:cols.map(cl=>({...cl}))} : null);
  return () => { offK(); offL(); c.removeEventListener('mousedown', flap); };
};

// ================= SNAKE MATH =================
A.snakeMath = (host, api) => {
  const {g,w,h} = A.canvas(host), N = 16, S = w/N, TOPR = 2;
  let snake, dir, nd, apples, p, score, lives, t, state='ready', resumed=false, flash=0;
  const free = () => { let x, y, k = 0; do { x = Math.random()*N|0; y = TOPR + (Math.random()*(N-TOPR)|0); k++; } while (k<500 && (snake.some(s=>s.x==x&&s.y==y) || apples.some(a=>a.x==x&&a.y==y) || Math.abs(x-snake[0].x)+Math.abs(y-snake[0].y)<3)); return {x,y}; };
  const newQ = () => { p = A.problem(); apples = []; p.choices.forEach(v=>{ const f = free(); apples.push({...f, v}); }); };
  const body = () => { snake = [{x:8,y:9},{x:7,y:9},{x:6,y:9}]; dir = {x:1,y:0}; nd = dir; };
  const reset = () => { body(); score = 0; lives = A.D(5,3,2); t = 0; resumed = false; apples = []; newQ(); api.score(0); };
  reset();
  const R = api.resume; if (R && R.edu && R.snake) { snake = R.snake; dir = R.dir; nd = dir; score = R.score; lives = R.lives; p = R.p; apples = R.apples; api.score(score); resumed = true; }
  const hurt = msg => { if (!A.immortal) lives--; flash = .35; A.sfx('bad'); if (lives<=0) { state = 'dead'; A.sfx('over'); api.over(score); } return msg; };
  const offK = A.keys(e=>{ const m = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[e.key];
    if (state!='play' && (e.key==' ' || m)) { if (state=='dead') reset(); state = 'play'; }
    if (m && (m[0]!=-dir.x || m[1]!=-dir.y)) nd = {x:m[0], y:m[1]}; });
  const offL = A.loop(dt=>{ flash = Math.max(0, flash-dt);
    if (state=='play') { t += dt; const sp = Math.max(.1, A.D(.2,.16,.13) - score*.002);
      while (t>sp) { t -= sp; dir = nd; const hd = {x:snake[0].x+dir.x, y:snake[0].y+dir.y};
        if (hd.x<0 || hd.y<TOPR || hd.x>=N || hd.y>=N || snake.some(s=>s.x==hd.x&&s.y==hd.y)) { hurt(); if (state=='play') body(); break; }
        snake.unshift(hd); const ai = apples.findIndex(a=>a.x==hd.x&&a.y==hd.y);
        if (ai>=0) { if (apples[ai].v===p.a) { score++; api.score(score); edu(api,true); A.sfx('point'); newQ(); }
          else { edu(api,false); hurt(); snake.pop(); if (snake.length>3) snake.pop(); if (state=='play') newQ(); } }
        else snake.pop(); } }
    g.fillStyle = C.forest; g.fillRect(0,0,w,h);
    g.fillStyle = 'rgba(255,255,255,.04)'; for (let i=0;i<N;i++) for (let j=TOPR;j<N;j++) if ((i+j)%2) g.fillRect(i*S,j*S,S,S);
    apples.forEach(a=>{ g.fillStyle = C.pink; g.beginPath(); g.arc(a.x*S+S/2, a.y*S+S/2, S/2-1, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 '+(String(a.v).length>3?9:String(a.v).length>2?11:14)+'px '+A.font; g.textAlign = 'center'; A.FT(g, a.v, a.x*S+S/2, a.y*S+S/2+5); });
    snake.forEach((s,i)=>{ g.fillStyle = i?C.green:C.lime; g.fillRect(s.x*S+1, s.y*S+1, S-2, S-2); });
    g.fillStyle = C.ink; g.fillRect(0,0,w,TOPR*S);
    g.fillStyle = C.lime; g.font = '700 11px '+A.font; g.textAlign = 'left'; A.FT(g, 'LEARN MODE · '+TOPIC()+' · EAT THE ANSWER',12,18);
    g.fillStyle = '#fff'; g.font = '700 26px '+A.font; A.FT(g, A.qText(p), 12, 50);
    g.textAlign = 'right'; g.fillStyle = '#ffd0e8'; g.font = '700 16px '+A.font; A.FT(g, '♥'.repeat(Math.max(0,lives))+'   '+score+' right', w-12, 42);
    if (flash>0) { g.fillStyle = 'rgba(255,69,57,'+flash+')'; g.fillRect(0,0,w,h); }
    if (state=='ready') A.overlayText(g,w,h,resumed?'PAUSED':'SNAKE MATH',resumed?'Space or an arrow to continue':'Eat the apple with the right answer · Space');
    if (state=='dead') A.overlayText(g,w,h,'OUT OF LIVES',score+' right · last one: '+A.solved(p));
  });
  api.snap && api.snap(()=> state=='dead' || (state=='ready' && !resumed) ? null : {edu:1, snake, dir, score, lives, p, apples});
  return () => { offK(); offL(); };
};

// ================= TRACE & WRITE (handwriting) =================
// Scoring: points for covering the letter, MINUS points for ink outside the lines.
// Camera mode: write on paper, hold it up, the camera reads it and scores it the same way.
// 40f (Games Polish lap 1): drawn stars and button pictures, a strip that shows the round, Undo, notes that do not block the pen,
// a How to play card, records, pens and the Trail words to earn. makeGuide, grade and the camera's capture are the old lines.
// 42q (Games Polish lap 2): a green dot where each letter starts, a tap goes on from the stars, a card with two pages,
// From Memory (look, then write with the shape hidden; own records, no points, never the saved round) and the Night ink pen.
A.register('trace', { mount(host, api){
  const TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), DK = '#2B2A26', now = () => performance.now();
  const wrap = el('div',{width:'480px',fontFamily:A.font,userSelect:'none',background:C.forest,borderRadius:'12px',overflow:'hidden',position:'relative'}); wrap.dataset.gp = 'tw-wrap'; host.appendChild(wrap);
  const top = el('div',{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'6px',padding:'8px 10px'}); wrap.appendChild(top);
  const setBox = el('div',{display:'flex',background:'rgba(255,255,255,.15)',borderRadius:'999px',padding:'3px',gap:'2px'}); top.appendChild(setBox);
  const helpB = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',border:'none',borderRadius:'999px',padding:'7px 12px',cursor:'pointer',background:'rgba(255,255,255,.18)',color:'#fff',whiteSpace:'nowrap'},'How to play'); helpB.dataset.gp = 'tw-help'; top.appendChild(helpB);
  const {c,g,w,h} = A.canvas(wrap,480,370); c.style.borderRadius = '0'; c.style.touchAction = 'none'; c.style.cursor = 'crosshair'; c.dataset.gp = 'tw-page';
  const bot = el('div',{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1.25fr 1.25fr',gap:'6px',padding:'8px 10px'}); wrap.appendChild(bot);
  const svg = (body, s, mr) => '<svg width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:'+(mr == null ? 5 : mr)+'px" aria-hidden="true">'+body+'</svg>';
  const SO = ' stroke="'+DK+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const IC = {
    cam: svg('<path d="M8 7l1.5-3h5L16 7z" fill="#C9B79A"'+SO+'/><rect x="3" y="7" width="18" height="13" rx="3" fill="#EDE9D8"'+SO+'/><circle cx="12" cy="13.5" r="3.6" fill="#7FB6C9"'+SO+'/>'),
    pen: svg('<path d="M4 20l1.2-4.8L16.5 3.9l3.6 3.6L8.8 18.8z" fill="#F2C14E"'+SO+'/><path d="M4 20l1.2-4.8 3.6 3.6z" fill="#EDE9D8"'+SO+'/>'),
    flip: svg('<path d="M5 9a7.5 7.5 0 0 1 13-2.5M19 15a7.5 7.5 0 0 1-13 2.5" fill="none" stroke="#EDE9D8" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 2.5v4.5H14M5.500 21.500V17H10" fill="none" stroke="#EDE9D8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
    snap: svg('<circle cx="12" cy="12" r="9" fill="#EDE9D8"'+SO+'/><circle cx="12" cy="12" r="4.5" fill="#D9694A"'+SO+'/>'),
    ok: svg('<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="'+C.forest+'" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'),
    lock: svg('<path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#EDE9D8" stroke-width="2.4" stroke-linecap="round"/><rect x="5" y="11" width="14" height="10" rx="2.500" fill="#F2C14E"'+SO+'/>', 14, 3)
  };
  const mkb = (t,fn,main,ic) => { const x = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'14px',border:'none',borderRadius:'999px',padding:'11px 3px',cursor:'pointer',background:main?C.lime:'rgba(255,255,255,.18)',color:main?C.forest:'#fff',whiteSpace:'nowrap'}); if (ic) x.innerHTML = ic; x.appendChild(document.createTextNode(t)); x.onclick = () => { fn(); x.blur(); }; return x; };
  const SETS = {upper:['ABC','ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')], lower:['abc','abcdefghijklmnopqrstuvwxyz'.split('')], digits:['123','0123456789'.split('')], words:['Words',['cat','dog','sun','map','owl','fox','bee','elk','pine','moss','lake','fern','bug','hat','tree','fish']],
    trail:['Trail',['camp','tent','trail','creek','ridge','cabin','river','acorn','maple','otter','stone','cedar','brook','hawk','deer','frog','trout','birch','heron','moose','canoe','lodge','robin','berry']],   // 50r: eight more trail words
    days:['Days',['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','January','February','March','April','May','June','July','August','September','October','November','December']],
    pairs:['Aa','ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(ch => ch + ch.toLowerCase())]};   // 48i: letter pairs, the capital and its small letter side by side   // 44o: the days of the week and the months, each with its capital letter
  const TRAIL_NEED = 24, DAYS_NEED = 60, MAPLE_NEED = 12, PAIRS_NEED = 40, LOCKS = {trail:TRAIL_NEED, days:DAYS_NEED, pairs:PAIRS_NEED}, LNAME = {trail:'Trail words open', days:'Days and months open', pairs:'Letter pairs open'};
  const PENS = [{k:'pine',n:'Pine green',c:C.forest,need:0},{k:'berry',n:'Berry',c:'#8E2F5A',need:30},{k:'lake',n:'Lake blue',c:'#1F5F9E',need:90},{k:'gold',n:'Gold star',c:'#A8770B',need:200},{k:'ink',n:'Night ink',c:'#2E2A4F',need:20,m:1},{k:'maple',n:'Maple red',c:'#A83E2B',need:MAPLE_NEED,m:2},{k:'plum',n:'Plum',c:'#5E3A8C',need:5,m:3},{k:'fern',n:'Fern',c:'#4F7F2A',need:12,m:4}];   // 50r: Fern is for 12 letter pairs traced for 2 or 3 stars (m:4, record pw)
  const FERN_NEED = 12; let wiped = null, XB = null;   // 50r: wiped = the lines Clear took away (Undo brings them back); XB = the BEST / MEDALS pill on the page   // 46e: Plum is for 5 medal points (m:3)
  // 46e: medals, worked out each time from records that already exist (nothing new is stored). lim = bronze, silver, gold.
  const MED = [{k:'c', n:'Tracing', rec:'bs', lim:[1000,1700,2400], u:' points', say:'Points in your best tracing round.'}, {k:'m', n:'From Memory', rec:'mb', lim:[6,11,15], u:' stars', say:'Stars in your best From Memory round (of 18).'}, {k:'h', n:'Careful hand', rec:'p3', lim:[10,40,100], u:' three-star traces', say:'Traces checked with three stars.'}];
  const MNM = ['', 'Bronze', 'Silver', 'Gold'], MCOL = ['', '#C08552', '#C9CCD1', '#F2C14E'], PLUM_NEED = 5, fmtN = v => Math.round(v).toLocaleString('en-US'); let newMd = null;
  const NEED_M = 3, MN = 6;   // 42q: From Memory opens after 3 finished rounds; a memory round is 6
  let mode = 'c', kept = null, lookT = 0, lookLen = 1, dots = [], helpPage = 0, helpAt = 0, mNew = false, held = 0, kbFoc = false, focId = '';
  let set = 'upper', round = [], idx = 0, strokes = [], cur = null, score = 0, stars = [], guide = null, feedback = null, done = false, live = true, adv = null, advMs = 2200;
  let cam = false, stream = null, video = null, camMsg = '', countdown = 0, cdTimer = null, inkC = null, badC = null;
  let noteM = null, sure = null, pid = null, pMouse = false, helpOpen = false, helpEl = null, endEl = null, ban = null, banQ = [], said = [], parts = [], badSnap = null, pendingEnd = false;
  // ---- records on this device: counts only go up; a file that cannot be read is never written over ----
  const RK = 'wl-trace-rec'; let REC = {}, recBad = false;
  try { const s = localStorage.getItem(RK); if (s != null) { const o = JSON.parse(s); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v > 0 && isFinite(v) ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem(RK, JSON.stringify(REC)); } catch(e){} };
  const trailOpen = () => rn('st') >= TRAIL_NEED, setOpen = k => !LOCKS[k] || rn('st') >= LOCKS[k];
  const medalOf = e => { const v = rn(e.rec); return v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; }, mPts = () => MED.reduce((a, e) => a + medalOf(e), 0);
  const medLine = (e, fresh) => { const m = medalOf(e); return fresh ? 'New: the ' + MNM[m] + ' medal!' : m >= 3 ? 'Gold medal.' : m ? MNM[m] + ' medal. ' + MNM[m+1] + ' at ' + fmtN(e.lim[m]) + '.' : 'Next: Bronze medal at ' + fmtN(e.lim[0]) + e.u + '.'; };
  // the tier and the points are read BEFORE the record moves; returns the new tier (0 = no new medal)
  const gotMedal = (e, m0, p0) => { const m1 = medalOf(e); if (m1 <= m0) return 0; newMd = {k:e.k, m:m1}; say(MNM[m1].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase()); try { A.tone(660, .1, 'triangle', .05, .25); A.tone(990, .16, 'triangle', .05, .37); } catch(x) {}
    const pl = PENS.find(q => q.m == 3); if (p0 < PLUM_NEED && mPts() >= PLUM_NEED) { REC.pk = pl.k; say('NEW PEN: ' + pl.n.toUpperCase()); } return m1; };
  const has = e => e.m == 3 ? mPts() >= e.need : rn(e.m == 4 ? 'pw' : e.m == 2 ? 'dw' : e.m ? 'ms' : 'st') >= e.need, mOpen = () => rn('rd') >= NEED_M;
  const penNow = () => PENS.find(e => e.k == REC.pk && has(e)) || PENS[0];
  const note = m => { noteM = {m, t:now()+2200}; };
  const say = t => { if ((ban && ban.txt == t) || banQ.includes(t)) return; said.push(t); banQ.push(t); };   // 48i: the same words are never shown twice in a row
  const segBtns = {};
  const pickSet = k => { if (set==k || helpOpen || countdown) return;
    if (!setOpen(k)) { note(LNAME[k]+' at '+LOCKS[k]+' stars. You have '+rn('st')+'.'); A.sfx('flip'); return; }
    if (!done && stars.length && !(sure && sure.k==k && now() < sure.t)) { sure = {k, t:now()+3000}; note('Tap '+SETS[k][0]+' again to leave this round'); A.sfx('flip'); return; }
    sure = null; noteM = null; set = k; paintSeg(); newRound(); A.sfx('blip'); };
  Object.entries(SETS).forEach(([k])=>{ const x = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'12.5px',border:'none',borderRadius:'999px',padding:'5px 7px',cursor:'pointer',whiteSpace:'nowrap'}); x.dataset.set = k; x.onclick = () => { pickSet(k); x.blur(); }; segBtns[k] = x; setBox.appendChild(x); });
  const SETKEYS = Object.keys(SETS);
  const paintSeg = () => Object.entries(segBtns).forEach(([k,x])=>{ const shut = !setOpen(k) && set!=k; x.style.background = set==k ? C.lime : 'transparent'; x.style.color = set==k ? C.forest : '#fff'; x.style.opacity = shut ? '.7' : '1'; x.dataset.open = shut ? '0' : '1'; x.innerHTML = shut ? IC.lock : ''; x.appendChild(document.createTextNode(SETS[k][0])); });
  const fontSize = t => t.length>1 ? Math.min(230, 430/(t.length*.62)) : 250;
  const BASE = 290, CELL = 4, GW = Math.ceil(w/CELL), GH = Math.ceil(h/CELL), TOL = 9, INK = 12;
  const mk = () => { const o = document.createElement('canvas'); o.width = w; o.height = h; return o; };
  const toGrid = (o, thr) => { const s = document.createElement('canvas'); s.width = GW; s.height = GH; const x = s.getContext('2d'); x.drawImage(o,0,0,GW,GH);
    const d = x.getImageData(0,0,GW,GH).data, m = new Uint8Array(GW*GH); for (let i=0;i<m.length;i++) m[i] = d[i*4+3] > thr ? 1 : 0; return m; };
  const dil = (m,r) => { const out = new Uint8Array(m.length); for (let y=0;y<GH;y++) for (let x=0;x<GW;x++) if (m[y*GW+x]) for (let dy=-r;dy<=r;dy++) for (let dx=-r;dx<=r;dx++) { const X = x+dx, Y = y+dy; if (X>=0&&Y>=0&&X<GW&&Y<GH) out[Y*GW+X] = 1; } return out; };
  const makeGuide = t => { const fs = fontSize(t), font = '700 '+fs+'px '+A.font;
    const o = mk(), x = o.getContext('2d'); x.font = font; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#000'; x.fillText(t, w/2, BASE);
    const tc = mk(), y = tc.getContext('2d'); y.font = font; y.textAlign = 'center'; y.textBaseline = 'alphabetic'; y.fillStyle = '#000'; y.strokeStyle = '#000'; y.lineWidth = TOL*2; y.lineJoin = 'round'; y.fillText(t, w/2, BASE); y.strokeText(t, w/2, BASE);
    const G = toGrid(o,140), T = toGrid(tc,40);
    let x0 = GW, x1 = 0, y0 = GH, y1 = 0; for (let i=0;i<G.length;i++) if (G[i]) { const gx = i%GW, gy = i/GW|0; if (gx<x0) x0 = gx; if (gx>x1) x1 = gx; if (gy<y0) y0 = gy; if (gy>y1) y1 = gy; }
    return {t, fs, G, T, tc, box:{x:x0*CELL, y:y0*CELL, w:(x1-x0+1)*CELL, h:(y1-y0+1)*CELL}}; };
  const inkTo = (x, col) => { x.strokeStyle = col; x.lineWidth = INK; x.lineCap = 'round'; x.lineJoin = 'round';
    strokes.forEach(s=>{ x.beginPath(); s.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)); if (s.length==1) x.lineTo(s[0].x+.1,s[0].y); x.stroke(); }); };
  const strokesCanvas = () => { const o = mk(); inkTo(o.getContext('2d'), penNow().c); return o; };
  // red copy of the ink that sits outside the allowed band
  const outsideOf = ink => { const o = mk(), x = o.getContext('2d'); x.drawImage(ink,0,0); x.globalCompositeOperation = 'source-in'; x.fillStyle = C.red; x.fillRect(0,0,w,h); x.globalCompositeOperation = 'destination-out'; x.drawImage(guide.tc,0,0); return o; };
  const grade = (ink, lenient) => { const I = toGrid(ink,60), ID = dil(I,2);
    let gN = 0, cov = 0, iN = 0, out = 0;
    for (let i=0;i<I.length;i++) { if (guide.G[i]) { gN++; if (ID[i]) cov++; } if (I[i]) { iN++; if (!guide.T[i]) out++; } }
    const covF = cov/Math.max(1,gN), outF = out/Math.max(1,iN), q = Math.max(0, covF - outF*1.2), th = lenient ? [.74,.58,.42] : [.8,.62,.45];
    const st = q>=th[0] ? 3 : q>=th[1] ? 2 : q>=th[2] ? 1 : 0;
    return {st, q, cov:Math.round(covF*100), out:Math.round(outF*120)}; };
  // 42q: where a letter is started when it is written by hand (a place in the letter's own box: 0,0 is its top left). The dot is then moved onto the shape itself.
  const START = {A:[.5,0],B:[0,0],C:[.92,.2],D:[0,0],E:[0,0],F:[0,0],G:[.92,.2],H:[0,0],I:[.5,0],J:[.8,0],K:[0,0],L:[0,0],M:[0,0],N:[0,0],O:[.5,0],P:[0,0],Q:[.5,0],R:[0,0],S:[.9,.15],T:[.5,0],U:[0,0],V:[0,0],W:[0,0],X:[0,0],Y:[0,0],Z:[0,0],
    a:[.12,.22],b:[0,0],c:[.9,.25],d:[.72,.36],e:[.1,.48],f:[.85,.05],g:[.8,.08],h:[0,0],i:[.5,.4],j:[.7,.4],k:[0,0],l:[.5,0],m:[0,0],n:[0,0],o:[.5,0],p:[0,0],q:[.8,.08],r:[0,0],s:[.88,.18],t:[.45,0],u:[0,0],v:[0,0],w:[0,0],x:[0,0],y:[0,0],z:[0,0],
    0:[.5,0],1:[.7,0],2:[.08,.22],3:[.1,.14],4:[.7,0],5:[.25,0],6:[.8,.05],7:[0,0],8:[.75,.1],9:[.9,.2]};
  const mkDots = () => { const t = guide.t, G = guide.G, out = [], x = g; x.save(); x.font = '700 '+guide.fs+'px '+A.font; let px = w/2 - x.measureText(t).width/2; const R = Math.max(2, Math.round(guide.fs/60));
    for (let n = 0; n < t.length; n++) { const ch = t[n], adv = x.measureText(ch).width, a0 = Math.max(0, Math.floor(px/CELL)), a1 = Math.min(GW-1, Math.ceil((px+adv)/CELL)), sp = START[ch]; px += adv; if (!sp) continue;
      let x0 = GW, x1 = -1, y0 = GH, y1 = -1; for (let gy = 0; gy < GH; gy++) for (let gx = a0; gx <= a1; gx++) if (G[gy*GW+gx]) { if (gx<x0) x0 = gx; if (gx>x1) x1 = gx; if (gy<y0) y0 = gy; if (gy>y1) y1 = gy; }
      if (x1 < 0) continue; let tx = x0 + sp[0]*(x1-x0), ty = y0 + sp[1]*(y1-y0), bd = 1e9, bx = -1, by = -1;
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) if (G[gy*GW+gx]) { const d = (gx-tx)*(gx-tx)+(gy-ty)*(gy-ty); if (d < bd) { bd = d; bx = gx; by = gy; } }
      for (let it = 0; it < 2; it++) { let sx = 0, sy = 0, c2 = 0; for (let gy = Math.max(y0, Math.round(by)-R); gy <= Math.min(y1, Math.round(by)+R); gy++) for (let gx = Math.max(x0, Math.round(bx)-R); gx <= Math.min(x1, Math.round(bx)+R); gx++) if (G[gy*GW+gx]) { sx += gx; sy += gy; c2++; } if (c2) { bx = sx/c2; by = sy/c2; } }
      out.push({x:bx*CELL+CELL/2, y:by*CELL+CELL/2, r:t.length > 5 ? Math.max(3, Math.min(5, guide.fs/24)) : t.length > 1 ? 5 : 7, q:t.length > 5 && n > 0}); }   /* 44o: smaller dots on the long Days words, and only the capital's dot has a ring */
    x.restore(); return out; };
  const looking = () => mode == 'm' && !feedback && !done && (held > 0 || now() < lookT);
  // 44o: the look does not run down behind the card or while the window is away
  const hold = () => { if (!held && mode == 'm' && !feedback && !done && now() < lookT) held = lookT - now(); };
  const letGo = () => { if (held && !helpOpen) { lookT = now() + held; held = 0; } };
  const load = () => { held = 0; wiped = null; strokes = []; cur = null; pid = null; feedback = null; inkC = null; badC = null; camMsg = ''; guide = makeGuide(round[idx]); dots = mode == 'c' ? mkDots() : [];
    if (mode == 'm') { lookLen = round[idx].length > 1 ? 3600 : 2600; lookT = now() + lookLen; if (helpOpen) hold(); } };   /* 46e: a shape dealt under the open card waits for it too */
  const newRound = () => { clearTimeout(adv); if (endEl) { endEl.remove(); endEl = null; } const pool = SETS[set][1].slice().sort(()=>Math.random()-.5); round = pool.slice(0, mode=='m' ? MN : set=='digits'?10:8); idx = 0; score = 0; stars = []; done = false; newMd = null; if (mode == 'c') api.score(0); load(); };
  const step = () => { adv = null; if (!live) return; if (idx+1 < round.length) { idx++; load(); } else (mode == 'm' ? finishM : finishRound)(); };
  const goOn = () => { if (!feedback || adv == null || now() - feedback.t0 < 450) return; clearTimeout(adv); A.sfx('flip'); step(); };   // 42q: a tap or Enter goes on from the stars
  const burst = () => { for (let i=0;i<14;i++) { const a = -Math.PI/2 + (Math.random()-.5)*2.4, v = 90+Math.random()*120; parts.push({x:w/2-60+Math.random()*120, y:h-56, vx:Math.cos(a)*v, vy:Math.sin(a)*v, t0:now(), r:3+Math.random()*3}); } };
  const award = (r, viaCam) => { stars.push(r.st); badSnap = null; const pts = Math.round(r.q*200) + r.st*50; score += pts; api.score(score); edu(api, r.st>=2); if (r.st==3) stat(api,'traceStars',3);
    const why = r.st == 3 || viaCam ? '' : 100 - r.cov >= r.out ? 'c' : 'o';   // 46e: the line says what cost the star: the part not covered, or the ink outside
    feedback = {s:r.st, msg:why == 'c' ? ['Cover more of the shape','Good start. Cover more of it','Nice! Cover the whole shape'][r.st] : why == 'o' ? ['Slow down and stay inside','Good start. Stay inside more','Nice! Stay inside the lines'][r.st] : ['Try that one again next time','Good start','Nice writing!','Perfect!'][r.st], why, cov:r.cov, out:r.out, pts, t0:now()};
    A.sfx(['flip','blip','point','coin'][r.st]); if (r.st==3 && !A.lowFx) burst();
    if (!A.immortal) { const was = rn('st'), m0 = medalOf(MED[2]), p0 = mPts(); REC.n = rn('n')+1; REC.st = was + r.st; if (r.st==3) REC.p3 = rn('p3')+1;
      if (was < TRAIL_NEED && REC.st >= TRAIL_NEED) { say('TRAIL WORDS ARE OPEN'); paintSeg(); }
      if (was < PAIRS_NEED && REC.st >= PAIRS_NEED) { say('LETTER PAIRS ARE OPEN'); paintSeg(); }
      if (was < DAYS_NEED && REC.st >= DAYS_NEED) { say('DAYS AND MONTHS ARE OPEN'); paintSeg(); }
      if (set == 'days' && r.st >= 2) { const d0 = rn('dw'); REC.dw = d0 + 1; if (d0 < MAPLE_NEED && REC.dw >= MAPLE_NEED) { REC.pk = 'maple'; say('NEW PEN: MAPLE RED'); } }
      if (set == 'pairs' && r.st >= 2) { const q0 = rn('pw'); REC.pw = q0 + 1; if (q0 < FERN_NEED && REC.pw >= FERN_NEED) { REC.pk = 'fern'; say('NEW PEN: FERN'); } }   /* 50r */
      PENS.forEach(e=>{ if (e.need && !e.m && was < e.need && REC.st >= e.need) { REC.pk = e.k; say('NEW PEN: '+e.n.toUpperCase()); } });
      gotMedal(MED[2], m0, p0); saveRec(); }
    adv = setTimeout(step, advMs); };
  // 42q: From Memory. The writing is fitted onto the hidden shape (as the camera does) and graded by the same grade(); nothing reaches the arcade.
  const fitCanvas = () => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; strokes.forEach(s => s.forEach(p => { if (p.x<x0) x0 = p.x; if (p.x>x1) x1 = p.x; if (p.y<y0) y0 = p.y; if (p.y>y1) y1 = p.y; }));
    x0 -= INK/2; y0 -= INK/2; x1 += INK/2; y1 += INK/2; const bw = x1-x0, bh = y1-y0, B = guide.box, k = Math.max(.25, Math.min(4, Math.min(B.w/bw, B.h/bh))), o = mk(), x = o.getContext('2d');
    x.translate(B.x + (B.w-bw*k)/2, B.y + (B.h-bh*k)/2); x.scale(k, k); x.translate(-x0, -y0); x.strokeStyle = penNow().c; x.lineWidth = INK/k; x.lineCap = 'round'; x.lineJoin = 'round';
    strokes.forEach(s=>{ x.beginPath(); s.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)); if (s.length==1) x.lineTo(s[0].x+.1,s[0].y); x.stroke(); }); return o; };
  const awardM = r => { stars.push(r.st); const why = r.st == 0 || r.st == 3 ? '' : 100 - r.cov >= r.out ? 'c' : 'o';   // 48i: From Memory says what cost the star too
    feedback = {s:r.st, msg:why == 'c' ? ['', 'Good start. Part is not covered', 'Nice! Not all of it is covered'][r.st] : why == 'o' ? ['', 'Good start. Some lines do not fit', 'Nice! A line or two do not fit'][r.st] : ['Look closely next time','Good start','Nice writing!','Just like the shape!'][r.st], why, cov:r.cov, out:r.out, pts:0, t0:now(), m:1};
    A.sfx(['flip','blip','point','coin'][r.st]); if (r.st==3 && !A.lowFx) burst();
    if (!A.immortal) { const was = rn('ms'), e = PENS.find(q => q.m); REC.ms = was + r.st; if (was < e.need && REC.ms >= e.need) { REC.pk = e.k; say('NEW PEN: '+e.n.toUpperCase()); } saveRec(); }
    adv = setTimeout(step, advMs); };
  const finishM = () => { done = true; const total = stars.reduce((a,b)=>a+b,0), best0 = rn('mb'); mNew = total > best0 && best0 > 0 && !A.immortal; A.sfx('win');
    let fresh = 0; if (!A.immortal) { const m0 = medalOf(MED[1]), p0 = mPts(); REC.mg = rn('mg')+1; if (total > best0) REC.mb = total; fresh = gotMedal(MED[1], m0, p0); saveRec(); }
    endEl = choice(wrap, mNew ? 'NEW BEST FROM MEMORY' : 'FROM MEMORY DONE', total+' of '+round.length*3+' stars. No points here: it is practice.\n' + medLine(MED[1], fresh), [['Again',()=>{ endEl = null; newRound(); }], ['Back to tracing',()=>{ endEl = null; swap('c'); }]]); endEl.dataset.gp = 'tw-end'; endMedal(MED[1]); };
  const swap = m => { if (m == mode || helpOpen || (feedback && !done) || countdown || cam || pendingEnd || !live) return false; if (m == 'm' && !mOpen()) return false;
    /* 46e: the stars of the LAST shape of a finished round no longer hold the end card's From Memory / Back to tracing button back */
    clearTimeout(adv); adv = null; if (endEl) { endEl.remove(); endEl = null; } sure = null; noteM = null;
    if (m == 'm') { kept = !done && (idx>0 || stars.length) ? {set, round:round.slice(), idx, score, stars:stars.slice()} : null; mode = 'm'; newRound(); }
    else { mode = 'c'; if (kept) { set = kept.set; round = kept.round; idx = kept.idx; score = kept.score; stars = kept.stars; kept = null; done = false; paintSeg(); api.score(score); load(); } else newRound(); }
    paintBtns(); A.sfx('blip'); return true; };
  const check = () => { if (done || feedback || helpOpen) return; if (looking()) return; if (cam) return snap(); if (mode == 'm') { if (!strokes.length) { note('Write it on the lines first'); A.sfx('flip'); return; } cur = null; pid = null; inkC = fitCanvas(); badC = outsideOf(inkC); awardM(grade(inkC,true)); return; }
    if (!strokes.length) { note(TOUCH ? 'Trace the shape with a finger first' : 'Trace the shape first'); A.sfx('flip'); return; }
    cur = null; pid = null; inkC = strokesCanvas(); badC = outsideOf(inkC); award(grade(inkC,false)); };
  const finishRound = () => { done = true; const total = stars.reduce((a,b)=>a+b,0), best0 = rn('bs'); stat(api,'traceRound',total); if (total >= round.length*3) api.perfect && api.perfect(); A.sfx('win');
    let fresh = 0; if (!A.immortal) { const m0 = medalOf(MED[0]), p0 = mPts(); REC.rd = rn('rd')+1; if (total >= round.length*3) REC.pr = rn('pr')+1; if (score > best0) REC.bs = score; fresh = gotMedal(MED[0], m0, p0); saveRec(); }
    api.over(score);
    endEl = choice(wrap, score > best0 && best0 > 0 && !A.immortal ? 'NEW BEST ROUND' : 'ROUND DONE', total+' of '+round.length*3+' stars, '+fmtN(score)+' points' + (rn('rd') == NEED_M && !A.immortal ? '. From Memory is open!' : '') + '\n' + medLine(MED[0], fresh), [['New round',()=>{ endEl = null; newRound(); }]].concat(mOpen() ? [['From Memory',()=>{ endEl = null; swap('m'); }]] : [])); endEl.dataset.gp = 'tw-end'; endMedal(MED[0]); };

  // ---------- camera ----------
  const stopCam = () => { if (stream) stream.getTracks().forEach(t=>t.stop()); stream = null; if (video) { video.srcObject = null; } clearInterval(cdTimer); countdown = 0; };
  const startCam = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { note('No camera on this device or browser'); return; }
    camMsg = 'Starting camera...'; cam = true; paintBtns();
    try { stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}, width:{ideal:1280}, height:{ideal:720}}, audio:false}); }
    catch(e) { cam = false; paintBtns(); note(e && e.name=='NotAllowedError' ? 'Camera permission was blocked' : 'Camera not available here. Try arcade.wilderland.academy'); return; }
    if (!live || !cam) { stopCam(); return; }
    video = video || Object.assign(document.createElement('video'), {muted:true, playsInline:true}); video.setAttribute('playsinline',''); video.srcObject = stream;
    try { await video.play(); } catch(e){}
    camMsg = ''; };
  const FR = {x:90, y:30, w:300, h:300};  // on-screen frame the paper should fill
  const vidRect = () => { const vw = video.videoWidth, vh = video.videoHeight, s = Math.max(w/vw, h/vh); return {s, ox:(w-vw*s)/2, oy:(h-vh*s)/2}; };
  const snap = () => { if (!video || !video.videoWidth || countdown) return; countdown = 3; A.sfx('blip');
    cdTimer = setInterval(()=>{ countdown--; if (countdown>0) { A.sfx('blip'); return; } clearInterval(cdTimer); capture(); }, 800); };
  const capture = () => {
    const {s, ox, oy} = vidRect(), sx = (FR.x-ox)/s, sy = (FR.y-oy)/s, sw = FR.w/s, sh = FR.h/s, N = 220;
    const cc = document.createElement('canvas'); cc.width = N; cc.height = N; const x = cc.getContext('2d', {willReadFrequently:true}); x.drawImage(video, sx, sy, sw, sh, 0, 0, N, N);
    const id = x.getImageData(0,0,N,N), d = id.data, gray = new Float32Array(N*N);
    for (let i=0;i<N*N;i++) gray[i] = d[i*4]*.3 + d[i*4+1]*.59 + d[i*4+2]*.11;
    // local background (box blur) so shadows on the paper don't count as ink
    const R = 14, bg = new Float32Array(N*N), sat = new Float64Array((N+1)*(N+1));
    for (let y=0;y<N;y++) { let row = 0; for (let xx=0;xx<N;xx++) { row += gray[y*N+xx]; sat[(y+1)*(N+1)+xx+1] = sat[y*(N+1)+xx+1] + row; } }
    for (let y=0;y<N;y++) for (let xx=0;xx<N;xx++) { const a = Math.max(0,xx-R), b = Math.max(0,y-R), e = Math.min(N,xx+R+1), f = Math.min(N,y+R+1);
      bg[y*N+xx] = (sat[f*(N+1)+e] - sat[b*(N+1)+e] - sat[f*(N+1)+a] + sat[b*(N+1)+a]) / ((e-a)*(f-b)); }
    const dark = new Uint8Array(N*N), M = 8; let cnt = 0;
    for (let y=M;y<N-M;y++) for (let xx=M;xx<N-M;xx++) { const i = y*N+xx; if (bg[i]-gray[i] > Math.max(18, bg[i]*.16)) { dark[i] = 1; cnt++; } }
    // drop specks
    const clean = new Uint8Array(N*N); let x0 = N, x1 = 0, y0 = N, y1 = 0, n = 0;
    for (let y=1;y<N-1;y++) for (let xx=1;xx<N-1;xx++) { const i = y*N+xx; if (!dark[i]) continue; let k = 0; for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) k += dark[i+dy*N+dx]; if (k>=4) { clean[i] = 1; n++; if (xx<x0) x0 = xx; if (xx>x1) x1 = xx; if (y<y0) y0 = y; if (y>y1) y1 = y; } }
    if (n < 40 || (x1-x0) < 14 && (y1-y0) < 14) { note('No writing seen. Use a dark marker and fill the frame'); return; }
    if (n > N*N*.35) { note('Too dark. Hold plain white paper in the frame'); return; }
    const ic = document.createElement('canvas'); ic.width = N; ic.height = N; const ix = ic.getContext('2d'), od = ix.createImageData(N,N);
    for (let i=0;i<N*N;i++) if (clean[i]) { od.data[i*4] = 1; od.data[i*4+1] = 86; od.data[i*4+2] = 64; od.data[i*4+3] = 255; }
    ix.putImageData(od,0,0);
    // fit the writing onto the guide letter
    const bw = x1-x0+1, bh = y1-y0+1, B = guide.box, k = Math.min(B.w/bw, B.h/bh), dw = bw*k, dh = bh*k, dx0 = B.x + (B.w-dw)/2, dy0 = B.y + (B.h-dh)/2;
    inkC = mk(); const ox2 = inkC.getContext('2d'); ox2.imageSmoothingEnabled = true;
    const thick = Math.max(1, Math.min(5, Math.round(INK/2 - k*1.2)));
    for (let a=0;a<8;a++) ox2.drawImage(ic, x0, y0, bw, bh, dx0+Math.cos(a*Math.PI/4)*thick, dy0+Math.sin(a*Math.PI/4)*thick, dw, dh);
    ox2.drawImage(ic, x0, y0, bw, bh, dx0, dy0, dw, dh);
    badC = outsideOf(inkC); A.sfx('flip'); award(grade(inkC,true), true); };

  const btns = {};
  const paintBtns = () => { bot.innerHTML = ''; bot.style.gridTemplateColumns = cam ? '1fr 1fr 1fr 1.3fr' : '1fr 1fr 1fr 1.25fr 1.25fr';
    if (cam) bot.append(btns.exit, btns.skip, btns.flip, btns.snap); else bot.append(btns.undo, btns.clear, btns.skip, mode == 'm' ? btns.back : btns.cam, btns.check); };
  const undo = () => { if (feedback || cam || helpOpen) return; if (!strokes.length) { if (wiped && !done && !looking()) { strokes = wiped; wiped = null; cur = null; pid = null; noteM = null; A.sfx('blip'); } return; }   /* 50r: Undo right after Clear brings the lines back */
    strokes.pop(); cur = null; pid = null; A.sfx('flip'); };
  const wipe = () => { if (feedback || cam || helpOpen) return; if (strokes.length) { wiped = strokes; if (!done) note('Cleared. Undo brings your lines back'); } strokes = []; cur = null; pid = null; A.sfx('flip'); };
  btns.undo = mkb('Undo',undo); btns.undo.dataset.gp = 'tw-undo';
  btns.clear = mkb('Clear',wipe); btns.clear.dataset.gp = 'tw-clear';
  const skip = ()=>{ if (done || feedback || countdown || helpOpen) return; stars.push(0); A.sfx('flip'); if (mode == 'm') { if (idx+1<round.length) { idx++; load(); } else finishM(); return; } badSnap = null; edu(api,false); if (idx+1<round.length) { idx++; load(); } else finishRound(); }; btns.skip = mkb('Skip', skip); btns.skip.dataset.gp = 'tw-skip';
  btns.cam = mkb('Camera',()=>{ if (!feedback && !helpOpen) startCam(); },false,IC.cam); btns.cam.dataset.gp = 'tw-cam';
  btns.check = mkb('Check',check,true,IC.ok); btns.check.dataset.gp = 'tw-check';
  btns.back = mkb('Tracing',()=>{ swap('c'); },false,IC.pen); btns.back.dataset.gp = 'tw-back';
  btns.exit = mkb('Trace',()=>{ cam = false; stopCam(); paintBtns(); },false,IC.pen);
  btns.flip = mkb('Flip',async ()=>{ if (!stream) return; const f = (stream.getVideoTracks()[0].getSettings().facingMode=='user') ? 'environment' : 'user'; stopCam();
    try { stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:f},audio:false}); video.srcObject = stream; await video.play(); } catch(e) { note('Only one camera here'); startCam(); } },false,IC.flip);
  btns.snap = mkb('Snap',check,true,IC.snap);
  paintBtns();

  // one finger or the mouse owns the line: a second finger (or the side of the hand) cannot break it
  const pt = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX-r.left)*w/r.width, y:(e.clientY-r.top)*h/r.height}; };
  c.addEventListener('pointerdown', e=>{ letGo(); if (feedback && !helpOpen) { e.preventDefault(); goOn(); return; } if (XB && !cam && !done && !helpOpen && pid == null) { const q = pt(e); if (q.x >= XB.x && q.x <= XB.x+XB.w && q.y >= XB.y && q.y <= XB.y+XB.h) { e.preventDefault(); kbFoc = false; A.sfx('blip'); openHelp(3); return; } }   /* 50r: the BEST / MEDALS pill opens the Medals page */
    if (done || feedback || cam || helpOpen || pid != null || looking()) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch(_){} pid = e.pointerId; pMouse = e.pointerType == 'mouse'; cur = [pt(e)]; strokes.push(cur); noteM = null; wiped = null; });
  c.addEventListener('pointermove', e=>{ if (!cur || e.pointerId != pid) return; e.preventDefault(); const p = pt(e), l = cur[cur.length-1]; if (Math.hypot(p.x-l.x,p.y-l.y)>2) cur.push(p); });
  const up = e => { if (e && e.pointerId != pid) return; cur = null; pid = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const onBlur = () => { cur = null; pid = null; hold(); }; window.addEventListener('blur', onBlur); const onFocus = () => letGo(); window.addEventListener('focus', onFocus);
  const offK = A.keys(e=>{ if (helpOpen || e.ctrlKey || e.metaKey || e.altKey) return false; const k = e.key.length==1 ? e.key.toLowerCase() : e.key;
    if (k=='Enter' || k==' ') { if (e.repeat) return; if (done && endEl) { endEl.remove(); endEl = null; newRound(); A.sfx('blip'); } else if (feedback) goOn(); else check(); }
    else if (k=='z') { if (!e.repeat) undo(); }
    else if (k=='Backspace' || k=='c') { if (!e.repeat) wipe(); }
    else if (k=='h') { if (!e.repeat) { kbFoc = false; openHelp(mode == 'm' ? 1 : 0); } }
    else if (k=='s') { if (!e.repeat && !cam) skip(); }   /* 48i: S skips, 1 to 7 pick a set (the same ask-twice rule as a tap) */
    else if (k >= '1' && k <= '7' && SETKEYS[+k-1]) { if (!e.repeat && !cam && !feedback) pickSet(SETKEYS[+k-1]); }
    else return false; });

  // ---- drawing ----
  const starPath = (q,x,y,r) => { q.beginPath(); for (let i=0;i<10;i++) { const a = -Math.PI/2 + i*Math.PI/5, rr = i%2 ? r*.46 : r; q.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr); } q.closePath(); };
  const starAt = (q,x,y,r,on,off) => { if (r <= 0) return; starPath(q,x,y,r); q.fillStyle = on ? '#F2C14E' : (off || '#DDD7C2'); q.fill(); q.lineWidth = Math.max(1, r*.2); q.lineJoin = 'round'; q.strokeStyle = on || off ? DK : '#B4AE9C'; q.stroke(); };
  // 46e: a drawn medal (two ribbon tails, a bronze, silver or gold disc with a ring and a small star); m 0 is its empty dashed place
  const medalAt = (q, x, y, R, m) => { q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineCap = 'round'; q.lineWidth = Math.max(1.3, R*.16); q.strokeStyle = DK;
    if (!m) { q.setLineDash([R*.3, R*.34]); q.strokeStyle = '#9C9788'; q.beginPath(); q.arc(0, R*.3, R*.78, 0, 7); q.stroke(); q.restore(); return; }
    [[-1, '#B5533C'], [1, '#2F6F8F']].forEach(d => { const s = d[0]; q.beginPath(); q.moveTo(s*R*.78, -R*1.2); q.lineTo(s*R*.22, -R*1.2); q.lineTo(-s*R*.28, -R*.2); q.lineTo(s*R*.3, -R*.2); q.closePath(); q.fillStyle = d[1]; q.fill(); q.stroke(); });
    q.beginPath(); q.arc(0, R*.3, R*.78, 0, 7); q.fillStyle = MCOL[m]; q.fill(); q.stroke();
    q.lineWidth = Math.max(1, R*.08); q.globalAlpha = .5; q.beginPath(); q.arc(0, R*.3, R*.56, 0, 7); q.stroke(); q.globalAlpha = 1;
    if (R >= 7) { starPath(q, 0, R*.3, R*.36); q.fillStyle = '#FBF7EE'; q.fill(); q.lineWidth = Math.max(1, R*.09); q.stroke(); } q.restore(); };
  const endMedal = e => { if (!endEl) return; const mm = medalOf(e), cv = document.createElement('canvas'); cv.width = 96; cv.height = 112; cv.style.cssText = 'width:48px;height:56px;display:block;margin:0 0 -6px'; cv.dataset.gp = 'tw-endmed'; cv.dataset.m = mm; const q = cv.getContext('2d'); q.scale(2, 2); medalAt(q, 24, 27, 20, mm); if (endEl.children[1]) endEl.children[1].style.whiteSpace = 'pre-line'; endEl.insertBefore(cv, endEl.firstChild); };
  const pencilAt = (q,x,y,col) => { q.save(); q.translate(x,y); q.rotate(-.95); q.lineWidth = 1.6; q.lineJoin = 'round'; q.strokeStyle = DK;
    const poly = (pts, f) => { q.beginPath(); pts.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1])); q.closePath(); q.fillStyle = f; q.fill(); q.stroke(); };
    poly([[10,-5],[38,-5],[38,5],[10,5]], '#F2C14E'); poly([[38,-5],[43,-5],[43,5],[38,5]], '#B9B4A6'); poly([[43,-5],[49,-5],[49,5],[43,5]], '#D98C8C'); poly([[0,0],[10,-5],[10,5]], '#EDE9D8'); poly([[0,0],[4.5,-2.2],[4.5,2.2]], col); q.restore(); };
  const strip = () => { const n = round.length, tw = 34, gp = n>8 ? 6 : 10, x0 = (w - (n*tw+(n-1)*gp))/2; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i=0;i<n;i++) { const x = x0+i*(tw+gp), dn = i < stars.length, cu = !done && !dn && i==idx, t = round[i];
      g.globalAlpha = dn || cu ? 1 : .6; rrect(g,x,7,tw,28,7); g.fillStyle = cu ? '#FFF3C4' : dn ? (stars[i]>=2 ? '#DCEBC6' : '#F0E2CB') : '#F1EDDD'; g.fill(); g.lineWidth = cu ? 2.6 : 1.6; g.strokeStyle = DK; g.stroke();
      g.fillStyle = C.forest; g.font = '700 '+(t.length>1 ? (t.length>4 ? 9 : 10) : 16)+'px '+A.font; A.FT(g, t.length>5 ? t.slice(0,3) : t, x+tw/2, 21.5); g.globalAlpha = 1;
      if (dn) for (let j=0;j<3;j++) starAt(g, x+tw/2+(j-1)*11, 45.5, 5.4, j < stars[i]); }
    g.textBaseline = 'alphabetic'; };
  const drawGuide = (alpha, ga) => { const fs = guide.fs; g.save(); g.globalAlpha = alpha;
    g.strokeStyle = '#9fb8d6'; g.lineWidth = 2; [BASE-fs*.72, BASE].forEach(y=>{ g.beginPath(); g.moveTo(16,y); g.lineTo(w-16,y); g.stroke(); });
    g.setLineDash([10,8]); g.strokeStyle = '#c9a3c9'; g.beginPath(); g.moveTo(16,BASE-fs*.5); g.lineTo(w-16,BASE-fs*.5); g.stroke(); g.setLineDash([]);
    if (ga != null) { if (ga <= 0) { g.restore(); return; } g.globalAlpha = alpha*ga; }
    g.font = '700 '+fs+'px '+A.font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    // the allowed band, faint, so kids can see where "inside the lines" ends
    g.strokeStyle = feedback ? 'rgba(0,180,81,.16)' : 'rgba(1,86,64,.07)'; g.lineWidth = TOL*2; g.lineJoin = 'round'; g.strokeText(guide.t, w/2, BASE);
    g.fillStyle = feedback ? '#cfe9d6' : '#e3e0d0'; A.FT(g, guide.t, w/2, BASE);
    g.setLineDash([3,7]); g.strokeStyle = '#9a9a9b'; g.lineWidth = 2; g.strokeText(guide.t, w/2, BASE); g.setLineDash([]); g.restore(); };
  const dotAt = (d, T) => { if (!A.lowFx && !d.q) { g.globalAlpha = .35 + .25*Math.sin(T/260); g.beginPath(); g.arc(d.x, d.y, d.r+4+1.5*Math.sin(T/260), 0, 7); g.lineWidth = 2; g.strokeStyle = '#1E7A46'; g.stroke(); g.globalAlpha = 1; }
    g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fillStyle = '#3FA65A'; g.fill(); g.lineWidth = 2; g.strokeStyle = DK; g.stroke(); g.beginPath(); g.arc(d.x-d.r*.3, d.y-d.r*.3, d.r*.28, 0, 7); g.fillStyle = '#DDF2C4'; g.fill(); };
  const eyeAt = (x, y) => { g.beginPath(); g.moveTo(x-11, y); g.quadraticCurveTo(x, y-10, x+11, y); g.quadraticCurveTo(x, y+10, x-11, y); g.closePath(); g.fillStyle = '#FBF7EE'; g.fill(); g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = DK; g.stroke();
    g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fillStyle = '#5B4B8A'; g.fill(); g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fillStyle = DK; g.fill(); };
  const pill = (txt, y, fill, col, eye) => { g.font = '700 14px '+A.font; const tw = g.measureText(txt).width, bw = tw + 30 + (eye ? 30 : 0); rrect(g, w/2-bw/2, y, bw, 28, 14); g.fillStyle = fill; g.fill(); g.lineWidth = 2.2; g.strokeStyle = DK; g.stroke();
    if (eye) eyeAt(w/2-bw/2+24, y+14); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; A.FT(g, txt, w/2 + (eye ? 15 : 0), y+14.5); g.textBaseline = 'alphabetic'; };
  const calAt = (q, x, y) => { q.lineJoin = 'round'; q.lineWidth = 1.8; q.strokeStyle = DK; rrect(q, x, y+2, 18, 15, 3); q.fillStyle = '#FBF7EE'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(x+3, y+2); q.arcTo(x, y+2, x, y+5, 3); q.lineTo(x, y+7); q.lineTo(x+18, y+7); q.lineTo(x+18, y+5); q.arcTo(x+18, y+2, x+15, y+2, 3); q.closePath(); q.fillStyle = '#C9553D'; q.fill(); q.stroke();
    q.lineCap = 'round'; q.beginPath(); q.moveTo(x+5, y); q.lineTo(x+5, y+4); q.moveTo(x+13, y); q.lineTo(x+13, y+4); q.stroke(); q.fillStyle = DK; [[5,10.5],[9,10.5],[13,10.5],[5,14],[9,14]].forEach(d => q.fillRect(x+d[0]-1, y+d[1]-1, 2.2, 2.2)); };
  // 46e: the camera's frame: a dashed edge, four drawn corners and a faint copy of the shape that shows how big to write (it is only on the screen, never in the picture that is checked)
  const frameAt = () => { const x = FR.x, y = FR.y, W = FR.w, Hh = FR.h, L = 36, B = guide && guide.box; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (B && B.w > 0 && B.h > 0 && !countdown) { const k = Math.min(W*.8/B.w, Hh*.8/B.h); g.save(); g.translate(x+W/2, y+Hh/2); g.scale(k, k); g.translate(-(B.x+B.w/2), -(B.y+B.h/2)); g.font = '700 '+guide.fs+'px '+A.font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillText(guide.t, w/2, BASE); g.setLineDash([5/k, 7/k]); g.lineWidth = 2/k; g.strokeStyle = 'rgba(255,255,255,.5)'; g.strokeText(guide.t, w/2, BASE); g.restore(); }
    g.setLineDash([8, 9]); g.globalAlpha = .8; g.strokeStyle = C.lime; g.lineWidth = 2.5; rrect(g, x, y, W, Hh, 14); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    const cn = () => { g.beginPath(); [[x,y,1,1],[x+W,y,-1,1],[x,y+Hh,1,-1],[x+W,y+Hh,-1,-1]].forEach(c => { g.moveTo(c[0], c[1]+c[3]*L); g.arcTo(c[0], c[1], c[0]+c[2]*L, c[1], 14); g.lineTo(c[0]+c[2]*L, c[1]); }); };
    g.strokeStyle = DK; g.lineWidth = 9; cn(); g.stroke(); g.strokeStyle = '#FBF7EE'; g.lineWidth = 4.5; cn(); g.stroke(); g.restore(); };
  // 48i: two letter tiles, a tall one and a small one: the label of a letter pair
  const pairAt = (q, x, y) => { q.lineJoin = 'round'; q.lineWidth = 1.8; q.strokeStyle = DK; rrect(q, x, y, 11, 17, 3); q.fillStyle = '#FBF7EE'; q.fill(); q.stroke(); rrect(q, x+9, y+6, 10, 11, 3); q.fillStyle = '#F6E3A1'; q.fill(); q.stroke();
    q.fillStyle = C.forest; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '700 10px '+A.font; q.fillText('A', x+5.5, y+9); q.font = '700 8px '+A.font; q.fillText('a', x+14, y+11.5); q.textBaseline = 'alphabetic'; };
  const DAYS7 = SETS.days[1].slice(0, 7);
  const draw = () => { const T = now(), lT = held ? T + held : lookT; g.fillStyle = mode == 'm' ? '#F1EFF8' : '#fbf8ec'; g.fillRect(0,0,w,h);
    const camLive = cam && !feedback && video && video.videoWidth;
    if (camLive) { const {s, ox, oy} = vidRect(); g.drawImage(video, ox, oy, video.videoWidth*s, video.videoHeight*s);
      g.fillStyle = 'rgba(1,86,64,.55)'; g.fillRect(0,0,w,FR.y); g.fillRect(0,FR.y+FR.h,w,h-FR.y-FR.h); g.fillRect(0,FR.y,FR.x,FR.h); g.fillRect(FR.x+FR.w,FR.y,w-FR.x-FR.w,FR.h);
      frameAt();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 15px '+A.font; A.FT(g, 'Write  "'+guide.t+'"  big on paper and fill the frame', w/2, 22);
      g.font = '700 50px '+A.font; g.textAlign = 'left'; g.fillStyle = C.lime; A.FT(g, guide.t.length>3?'':guide.t, 14, 80);
      g.textAlign = 'center'; g.font = '500 13px '+A.font; g.fillStyle = '#fff'; A.FT(g, 'Dark marker on white paper works best. Then press Snap.', w/2, h-10);
      if (countdown) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(w/2,h/2,52,0,7); g.fill(); g.fillStyle = '#fff'; g.font = '700 64px '+A.font; g.textBaseline = 'middle'; A.FT(g, countdown, w/2, h/2+2); g.textBaseline = 'alphabetic'; } }
    else if (cam && !feedback) { drawGuide(.5); g.fillStyle = C.forest; g.textAlign = 'center'; g.font = '700 16px '+A.font; A.FT(g, camMsg || 'Waiting for the camera...', w/2, 78); }
    else if (guide && mode == 'm' && !feedback) drawGuide(1, done ? 0 : Math.max(0, Math.min(1, (lT-T)/350)));
    else if (guide) drawGuide(1);
    if (!camLive) {
      if (inkC) { g.drawImage(inkC,0,0,w,h); if (badC) g.drawImage(badC,0,0,w,h); }
      else if (!cam) { inkTo(g, penNow().c); if (cur && pMouse) { const p = cur[cur.length-1]; pencilAt(g, p.x, p.y, penNow().c); } }
      if (mode == 'c' && !cam && !feedback && !done && !inkC) dots.forEach(d => { if (!strokes.some(s => s.some(p => (p.x-d.x)*(p.x-d.x)+(p.y-d.y)*(p.y-d.y) < 256))) { d.t1 = 0; dotAt(d, T); }
        else { if (!d.t1) { d.t1 = T; d.n1 = (d.n1 || 0) + 1; if (cur) { try { A.tone(1040, .05, 'sine', .035); } catch(x) {} } }   /* 50r: the dot pops with a soft tick when the line reaches it */
          const a = (T - d.t1) / 320; if (a < 1 && !A.lowFx) { g.globalAlpha = 1 - a; g.beginPath(); g.arc(d.x, d.y, d.r + 3 + a*13, 0, 7); g.lineWidth = 3 - a*2; g.strokeStyle = '#3FA65A'; g.stroke(); g.globalAlpha = 1; } } });
      strip();
      if (mode == 'm' && !done && !feedback) { if (T < lT) { if (!(ban || banQ.length)) pill('LOOK CLOSELY', 60, '#E4DDF5', DK, 1); const f = Math.max(0, (lT-T)/lookLen); rrect(g, w/2-70, 93, 140, 7, 3.5); g.fillStyle = '#FBF7EE'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = DK; g.stroke(); if (f > .03) { rrect(g, w/2-69, 94, 138*f, 5, 2.5); g.fillStyle = '#5B4B8A'; g.fill(); } }
        else if (!strokes.length && !(ban || banQ.length)) pill('FROM MEMORY: WRITE  ' + (idx+1) + ' OF ' + round.length, 60, '#E4DDF5', DK); }
      if (!cam && !strokes.length && !feedback && !(noteM && T < noteM.t)) { g.fillStyle = '#4a4a4a'; g.font = '500 14px '+A.font; g.textAlign = 'center'; A.FT(g, mode == 'm' ? (T < lT ? 'Look at the shape. It will hide in a moment.' : 'Now write it on the lines. Then press Check.') : dots.length && set == 'days' ? 'Days and months start with a capital letter. Start at the green dots.' : dots.length && set == 'pairs' ? 'The capital letter first, then the small one. Start at the green dots.' : dots.length ? 'Start at the green dot. Ink outside the grey shape costs points.' : 'Trace inside the grey shape. Ink outside the lines costs points.', w/2, h-14); } }
    // 44o: the best round on the page, and what kind of word a Days word is
    XB = null;   /* 50r: the best round is a pill now, and with no best round yet it says MEDALS: a press on it opens the Medals page */
    if (!camLive && !cam && !done && !(ban || banQ.length)) { const bv = mode == 'm' ? rn('mb') : rn('bs'), mm = medalOf(MED[mode == 'm' ? 1 : 0]), tx = bv > 0 ? 'BEST ' + A.fmt(bv) : 'MEDALS'; g.font = '700 11px '+A.font; const sx = w-16-g.measureText(tx).width-9, L = (bv > 0 && !mm ? sx-8 : sx-17-11) - 4;
      rrect(g, L, 56, w-8-L, 23, 11.5); g.fillStyle = mode == 'm' ? '#E9E5F4' : '#F1EDDD'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = DK; g.stroke(); XB = {x:L-8, y:51, w:w-L+8, h:34};
      g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = '#55544A'; A.FT(g, tx, w-16, 68);
      if (bv > 0) { starAt(g, sx, 67.5, 5.4, true); if (mm) medalAt(g, sx-17, 66, 7, mm); } else { starAt(g, sx, 67.5, 5.4, false, '#DDD7C2'); medalAt(g, sx-17, 65.5, 7, 0); } g.textBaseline = 'alphabetic';
      if (set == 'days' && guide && !feedback && !(mode == 'm' && T >= lT)) { calAt(g, 14, 58); g.font = '700 11px '+A.font; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#6B6A5F'; A.FT(g, DAYS7.includes(guide.t) ? 'A DAY OF THE WEEK' : 'A MONTH', 38, 68); g.textBaseline = 'alphabetic'; }
      if (set == 'pairs' && guide && !feedback && !(mode == 'm' && T >= lT)) { pairAt(g, 14, 58); g.font = '700 11px '+A.font; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#6B6A5F'; A.FT(g, 'CAPITAL AND SMALL', 40, 68); g.textBaseline = 'alphabetic'; } }
    // a banner under the strip, one at a time
    if (ban && T > (banQ.length ? ban.t - 550 : ban.t)) ban = null; if (!ban && banQ.length) ban = {txt:banQ.shift(), t:T+1800};   /* 48i: 1.25 s when another banner waits */
    if (ban && !camLive) { g.font = '700 15px '+A.font; const bw = g.measureText(ban.txt).width+36; rrect(g,w/2-bw/2,58,bw,30,15); g.fillStyle = '#F2C14E'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = DK; g.stroke(); g.fillStyle = DK; g.textAlign = 'center'; g.textBaseline = 'middle'; A.FT(g, ban.txt, w/2, 73.5); g.textBaseline = 'alphabetic'; }
    if (feedback) { const by = h-78, e = (T-feedback.t0)/1000; rrect(g,40,by,400,70,16); g.fillStyle = 'rgba(1,86,64,.95)'; g.fill(); g.lineWidth = 2; g.strokeStyle = DK; g.stroke();
      g.font = '700 16px '+A.font; const msg = feedback.m ? feedback.msg : feedback.msg+'  +'+feedback.pts, mw = g.measureText(msg).width, x0 = w/2-(84+8+mw)/2;
      for (let j=0;j<3;j++) { const on = j < feedback.s, a = A.lowFx || !on ? 1 : Math.max(0, Math.min(1, (e-j*.17)/.26)), sc = a < .7 ? a/.7*1.3 : 1.3-(a-.7)/.3*.3; starAt(g, x0+14+j*28, by+24, 12*sc, on, '#3F7466'); }
      g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '700 16px '+A.font; A.FT(g, msg, x0+92, by+30);
      g.textAlign = 'center'; g.font = '600 14px '+A.font; g.fillStyle = feedback.why == 'c' ? '#FFD08A' : C.lime; A.FT(g, 'Covered '+feedback.cov+'%', w/2-80, by+56); g.fillStyle = feedback.out>0 ? '#ff9a8a' : C.lime; A.FT(g, 'Outside the lines -'+feedback.out, w/2+70, by+56); }
    else if (noteM && T < noteM.t) { const by = h-56; g.font = '700 14px '+A.font; const bw = Math.min(460, g.measureText(noteM.m).width+40); rrect(g,w/2-bw/2,by,bw,42,16); g.fillStyle = 'rgba(1,86,64,.95)'; g.fill(); g.lineWidth = 2; g.strokeStyle = DK; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; A.FT(g, noteM.m, w/2, by+26); }
    if (parts.length) { parts = parts.filter(p => T-p.t0 < 800); parts.forEach(p=>{ const t = (T-p.t0)/1000; g.globalAlpha = Math.max(0, 1-t/.8); starAt(g, p.x+p.vx*t, p.y+p.vy*t+160*t*t, p.r, true); }); g.globalAlpha = 1; } };
  const offL = A.loop(draw);

  // ---- the How to play card ----
  const cardFoc = () => helpEl ? [...helpEl.querySelectorAll('button')].filter(x => x.dataset.live == '1' || x.dataset.gp == 'tw-ok') : [];
  const cardKey = e => { if (!helpOpen) return; const k = e.key; const a = document.activeElement;
    if (k == 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); const L = cardFoc(); if (!L.length) return; let i = L.indexOf(a); i = i < 0 ? (e.shiftKey ? L.length-1 : 0) : (i + (e.shiftKey ? L.length-1 : 1)) % L.length; kbFoc = true; helpEl.dataset.kb = '1'; focId = L[i].dataset.fid || ''; L[i].focus(); return; }   /* 44o: Tab walks the card and stays in it */
    if ((k == 'h' || k == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; } if ((k=='Enter' || k==' ') && a && helpEl && helpEl.contains(a) && a.dataset.live == '1') { e.stopImmediatePropagation(); return; }   /* 42q: a focused tab or button is pressed, not the card closed */
    if (k=='Escape' || k=='Enter' || k==' ') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); } else if (k.length==1 || k=='Backspace') e.stopImmediatePropagation(); };
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; window.removeEventListener('keydown', cardKey, true); if (helpEl) { helpEl.remove(); helpEl = null; } letGo(); };
  const openHelp = (pg, same) => { if (helpOpen || countdown || !live) return; hold(); helpOpen = true; helpPage = pg == 3 ? 3 : pg == 2 ? 2 : pg ? 1 : 0; if (!same) helpAt = now(); cur = null; pid = null; window.addEventListener('keydown', cardKey, true);
    const m = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn, css) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;' + (css || 'display:block;margin:0 auto'); const q = cv.getContext('2d'); q.scale(2,2); fn(q); return cv; };
    helpEl = m('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'tw-card';
    const card = m('div', 'background:#FBF7EE;border:3px solid '+DK+';border-radius:16px;padding:9px 13px;width:462px;max-height:456px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { e.stopPropagation(); kbFoc = false; if (helpEl) helpEl.dataset.kb = '0'; };
    const sty = m('style', '', '[data-gp=tw-card] button:focus{outline:none}[data-gp=tw-card][data-kb="1"] button:focus{outline:3px solid #1F5F9E;outline-offset:1px}'); let downOut = false; helpEl.onpointerdown = () => { downOut = true; }; helpEl.onclick = () => { if (downOut) closeHelp(); };
    const liveB = (bt, fn, id) => { bt.dataset.live = '1'; bt.dataset.fid = id || ''; bt.onclick = () => { if (now() - helpAt < 350) return; fn(); }; return bt; };   // the tap that opened the card cannot press what the card put under the finger
    const line = (hd, txt, icon) => { const d = m('div', 'font-size:12.5px;line-height:1.23;margin:0 0 3px'); if (icon) d.appendChild(icon); d.append(m('b', '', hd+' '), document.createTextNode(txt)); card.appendChild(d); };
    const head = s => card.appendChild(m('div', 'font-size:12.5px;font-weight:700;margin:5px 0 3px', s));
    const ic = 'display:inline-block;vertical-align:-4px;margin-right:4px', sp = html => { const s = m('span', ''); s.innerHTML = html; return s; };
    const tabs = m('div', 'display:flex;gap:5px;margin:0 0 6px');
    ['How to play', 'From Memory', 'Days', 'Medals'].forEach((t, i) => { const on = helpPage == i, bt = m('button', 'flex:1;border:'+(on ? '3px' : '1.5px')+' solid '+DK+';border-radius:999px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:12.5px;color:#015640;cursor:pointer', t); bt.dataset.tab = i; bt.dataset.on = on ? '1' : '0';
      if (i == 1 && !mOpen() || i == 2 && !setOpen('days')) bt.innerHTML = IC.lock.replace(/#EDE9D8/g, DK) + t; liveB(bt, () => { if (helpPage == i) return; closeHelp(); openHelp(i, 1); }, 'tab'+i); tabs.appendChild(bt); });
    card.appendChild(tabs);
    const penBtn = e => { const cu = penNow().k, open = has(e), bt = m('button', 'border:'+(cu==e.k ? '3px' : '1.5px')+' solid '+DK+';border-radius:10px;background:'+(cu==e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 1px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(72, 30, q => { q.strokeStyle = e.c; q.lineWidth = 6; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(8,20); q.bezierCurveTo(18,-4,26,34,36,14); q.bezierCurveTo(42,2,50,30,64,10); q.stroke(); }), m('div', '', open ? e.n : e.m == 4 ? e.need+' letter pairs' : e.m == 3 ? e.need+' medal points' : e.m == 2 ? e.need+' day words' : e.m ? e.need+' by memory' : e.need+' stars'));
      if (open) liveB(bt, () => { REC.pk = e.k; saveRec(); const pg = helpPage; closeHelp(); openHelp(pg, 1); }, 'pen'+e.k); return bt; };
    const recGrid = (list, key, cols) => { const gr = m('div', 'display:grid;grid-template-columns:repeat('+cols+',1fr);gap:4px;text-align:center'); gr.dataset.gp = key;
      list.forEach(([n, k]) => { const d = m('div', 'background:#EDE9D8;border:1.5px solid '+DK+';border-radius:8px;padding:2px 1px'); d.append(m('div', 'font-size:14px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), m('div', 'font-size:9.5px;font-weight:600;line-height:1.1', n)); d.firstChild.dataset.rec = k; gr.appendChild(d); }); card.appendChild(gr); };
    if (!helpPage) {
      line('Trace.', TOUCH ? 'Draw over the grey shape with one finger. Stay inside it.' : 'Hold the mouse button and draw over the grey shape. Stay inside it.');
      line('Green dot.', 'Every letter and number has a green dot. Start your line there.', pic(18, 18, q => { q.beginPath(); q.arc(9, 9.5, 6, 0, 7); q.fillStyle = '#3FA65A'; q.fill(); q.lineWidth = 2; q.strokeStyle = DK; q.stroke(); }, ic));
      line('Check.', 'Press Check' + (TOUCH ? '' : ' (Enter or Space)') + '. Points for the part of the shape you covered, points off for ink outside the lines. That ink turns red.');
      line('Stars.', 'Three for a careful trace, two for a good one, one for a start. Every star adds 50 points. ' + (TOUCH ? 'Tap the page' : 'Click or press Enter') + ' to go on.', pic(18, 18, q => starAt(q, 9, 9.5, 7.5, true), ic));
      line('Undo and Clear.', 'Undo takes back your last line' + (TOUCH ? '' : ' (Z)') + '. Clear wipes the page' + (TOUCH ? '' : ' (C)') + '. Skip moves on with no stars' + (TOUCH ? '.' : ' (S). H opens this card, 1 to 7 pick a set.'));
      line('Camera.', 'Write big on white paper with a dark marker and press Snap.', sp(IC.cam));
      line('Sets.', 'A round is 8 shapes, or all 10 numbers. Trail words open at ' + TRAIL_NEED + ' stars, letter pairs (Aa) at ' + PAIRS_NEED + ', Days at ' + DAYS_NEED + '.', pic(21, 18, q => pairAt(q, 1, 0.5), ic));
      head('Your records on this device');
      recGrid([['Best round', 'bs'], ['Stars', 'st'], ['Three-star traces', 'p3'], ['Traces checked', 'n'], ['Rounds', 'rd'], ['Perfect rounds', 'pr']], 'tw-rec', 6);
      head('Pens (earn stars to get more)');
      const row = m('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px'); PENS.filter(e => !e.m || e.m == 1).forEach(e => row.appendChild(penBtn(e))); card.appendChild(row);
    } else if (helpPage == 3) {
      line('Medals.', 'Bronze, silver and gold in three places. They are worked out from your records on this device, so what you did before counts. Medals give no points and no tickets.', pic(20, 22, q => medalAt(q, 10, 11, 8, 3), ic));
      MED.forEach(e => { const mm = medalOf(e), row = m('div', 'display:flex;align-items:center;gap:8px;background:#EDE9D8;border:1.5px solid '+DK+';border-radius:10px;padding:5px 8px;margin:0 0 5px'); row.dataset.md = e.k; row.dataset.m = mm; row.dataset.v = rn(e.rec);
        row.appendChild(pic(34, 42, q => medalAt(q, 17, 20, 14, mm), 'flex:none;display:block'));
        const mid = m('div', 'flex:1;min-width:0'); mid.append(m('div', 'font-size:13px;font-weight:700;line-height:1.15', e.n + ': ' + (mm ? MNM[mm] + ' medal' : 'no medal yet')), m('div', 'font-size:11.5px;line-height:1.2', e.say + ' Yours: ' + fmtN(rn(e.rec)) + '.')); row.appendChild(mid);
        const lims = m('div', 'display:flex;gap:4px;flex:none'); e.lim.forEach((v, i) => { const got = mm > i, d = m('div', 'width:50px;text-align:center;border:1.5px solid '+DK+';border-radius:8px;padding:2px 0;background:'+(got ? '#F6E3A1' : '#FBF7EE')+';opacity:'+(got ? 1 : .7)); d.dataset.tier = i+1; d.dataset.got = got ? '1' : '0'; d.append(pic(18, 21, q => medalAt(q, 9, 10, 7, i+1)), m('div', 'font-size:10.5px;font-weight:700;line-height:1.1', fmtN(v))); lims.appendChild(d); }); row.appendChild(lims); card.appendChild(row); });
      const pts = m('div', 'font-size:12.5px;font-weight:700;margin:6px 0 3px', 'Medal points: ' + mPts() + ' of 9 (bronze 1, silver 2, gold 3). The Plum pen is for ' + PLUM_NEED + '.'); pts.dataset.gp = 'tw-mpts'; pts.dataset.pts = mPts(); card.appendChild(pts);
      const prow = m('div', 'display:grid;grid-template-columns:repeat(2,140px);justify-content:center;gap:6px'); prow.append(penBtn(PENS.find(q => q.m == 3)), penBtn(PENS.find(q => q.m == 4))); card.appendChild(prow);
      const fl = m('div', 'font-size:12px;line-height:1.2;margin:4px 0 0;text-align:center', 'The Fern pen is for ' + FERN_NEED + ' letter pairs (Aa) traced for 2 or 3 stars. Yours: ' + Math.min(rn('pw'), 9999) + '.'); fl.dataset.gp = 'tw-fern'; fl.dataset.n = rn('pw'); card.appendChild(fl);   /* 50r */
    } else if (helpPage == 2) {
      line('Days.', 'A sixth set: the seven days of the week and the twelve months of the year. A round is 8 of them. They count for points, stars and your best round like every other set.', pic(20, 18, q => calAt(q, 1, 1), ic));
      line('Capital letter.', 'In English the name of a day or a month always starts with a capital letter: Monday, June. The rest is small letters.');
      line('Long words.', 'Wednesday and September are the longest. Long words are written smaller, so go slowly. A small label on the page says if the word is a day or a month.');
      line('From Memory.', 'Pick Days and then play From Memory to write them with the shape hidden.');
      head('Days records on this device');
      recGrid([['Day and month words traced for 2 or 3 stars', 'dw'], ['Stars in total', 'st']], 'tw-drec', 2);
      head('The pen to earn here');
      const row = m('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px'), e = PENS.find(q => q.m == 2); row.append(m('div', ''), penBtn(e), m('div', '')); card.appendChild(row);
      if (!setOpen('days')) { const lk = m('div', 'margin:8px 0 0;background:#EDE9D8;border:1.5px solid '+DK+';border-radius:10px;padding:6px 8px;font-size:12.5px;font-weight:700;text-align:center'); lk.dataset.gp = 'tw-dlock'; lk.innerHTML = IC.lock.replace(/#EDE9D8/g, DK); lk.appendChild(document.createTextNode('Opens at ' + DAYS_NEED + ' stars. You have ' + Math.min(rn('st'), DAYS_NEED) + '.')); card.appendChild(lk); }
      else if (set != 'days' || mode == 'm') { const go = liveB(m('button', 'display:block;margin:8px auto 0;border:2px solid '+DK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F2C14E;color:'+DK, 'Trace Days'), () => { closeHelp(); if (mode == 'm' && !swap('c')) { note('Finish this one first'); return; } pickSet('days'); }, 'dgo'); go.dataset.gp = 'tw-dgo'; card.appendChild(go); }
    } else {
      line('Look.', 'A letter, number or word from the set you picked shows for a moment. Look closely: then the shape hides and only the lines stay.', pic(26, 18, q => { q.beginPath(); q.moveTo(2, 9); q.quadraticCurveTo(13, -1, 24, 9); q.quadraticCurveTo(13, 19, 2, 9); q.closePath(); q.fillStyle = '#FBF7EE'; q.fill(); q.lineWidth = 2; q.lineJoin = 'round'; q.strokeStyle = DK; q.stroke(); q.beginPath(); q.arc(13, 9, 4, 0, 7); q.fillStyle = '#5B4B8A'; q.fill(); q.stroke(); }, ic));
      line('Write.', 'Write it by yourself, as big or as small as you like, anywhere on the page. Then press Check.');
      line('Stars.', 'Check lays your writing over the hidden shape and gives up to three stars. A round is ' + MN + ' shapes.');
      line('Practice.', 'From Memory gives no points and no tickets, and it has no camera. Your tracing round waits for you: the Tracing button brings it back.');
      head('From Memory records on this device');
      recGrid([['Best round (of ' + MN*3 + ' stars)', 'mb'], ['Stars from memory', 'ms'], ['Rounds', 'mg']], 'tw-mrec', 3);
      head('The pen to earn here');
      const row = m('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px'), e = PENS.find(q => q.m); row.append(m('div', ''), penBtn(e), m('div', '')); card.appendChild(row);
      if (!mOpen()) { const lk = m('div', 'margin:8px 0 0;background:#EDE9D8;border:1.5px solid '+DK+';border-radius:10px;padding:6px 8px;font-size:12.5px;font-weight:700;text-align:center'); lk.dataset.gp = 'tw-mlock'; lk.innerHTML = IC.lock.replace(/#EDE9D8/g, DK); lk.appendChild(document.createTextNode('Opens after ' + NEED_M + ' finished tracing rounds. You have ' + Math.min(rn('rd'), NEED_M) + '.')); card.appendChild(lk); }
      else { const go = liveB(m('button', 'display:block;margin:8px auto 0;border:2px solid '+DK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F2C14E;color:'+DK, mode == 'm' ? 'Back to tracing' : 'Play From Memory'), () => { const to = mode == 'm' ? 'c' : 'm'; closeHelp(); if (!swap(to)) note('Finish this one first'); }, 'mgo'); go.dataset.gp = 'tw-mgo'; card.appendChild(go); }
    }
    const ok = m('button', 'display:block;margin:7px auto 0;border:none;border-radius:999px;padding:6px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'tw-ok'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); helpEl.appendChild(sty); wrap.appendChild(helpEl); helpEl.dataset.kb = kbFoc ? '1' : '0';
    if (same && kbFoc && focId) { const f = cardFoc().find(x => x.dataset.fid == focId); if (f) f.focus(); } };
  helpB.onclick = () => { openHelp(mode == 'm' ? 1 : 0); helpB.blur(); };

  // ---- the saved round ----
  const okSnap = s => !!s && typeof s == 'object' && !!SETS[s.set] && Array.isArray(s.round) && s.round.length >= 1 && s.round.length <= 26 && s.round.every(t => typeof t == 'string' && t.length >= 1 && t.length <= 9)
    && Number.isInteger(s.idx) && s.idx >= 0 && s.idx <= s.round.length && typeof s.score == 'number' && isFinite(s.score) && s.score >= 0 && Array.isArray(s.stars) && s.stars.length <= s.round.length && s.stars.every(v => v === 0 || v === 1 || v === 2 || v === 3)
    && (s.idx < s.round.length || s.stars.length == s.round.length);
  paintSeg();
  const RS = api.resume, good = okSnap(RS);
  if (good) { set = RS.set; paintSeg(); round = RS.round.slice(); score = RS.score; stars = RS.stars.slice(); api.score(score);
    if (RS.idx < round.length) { idx = RS.idx; load(); }
    // saved while the last trace of the round was showing its stars: the round still has to end and be paid
    else { idx = round.length-1; load(); pendingEnd = true; setTimeout(()=>{ if (!live) return; pendingEnd = false; finishRound(); }, 60); } }
  else { if (RS) { badSnap = RS; try { console.warn('Trace & Write: the saved round could not be read and is left as it is'); } catch(e){} } newRound(); }
  // 42q: a From Memory round is never the saved round; the tracing round that was put aside is
  const snapFn = ()=> badSnap ? badSnap : pendingEnd ? RS : mode == 'm' ? (kept ? {set:kept.set, round:kept.round, idx:kept.idx, score:kept.score, stars:kept.stars} : null) : !done && (idx>0 || stars.length) ? {set, round, idx: feedback ? Math.min(idx+1, round.length) : idx, score, stars} : null;
  api.snap && api.snap(snapFn);
  const fillGuide = () => { strokes = []; cur = null; pid = null; const G = guide.G; for (let y=1;y<GH;y+=2) { let x = 0; while (x < GW) { if (G[y*GW+x]) { let x1 = x; while (x1+1 < GW && G[y*GW+x1+1]) x1++; strokes.push([{x:x*CELL+2,y:y*CELL+2},{x:x1*CELL+2,y:y*CELL+2}]); x = x1+1; } else x++; } } };
  (A._dbg = A._dbg || {}).trace = { gp:()=>({set, round:round.slice(), idx, score, stars:stars.slice(), done, cam, helpOpen, fb:feedback ? {s:feedback.s, pts:feedback.pts, cov:feedback.cov, out:feedback.out, msg:feedback.msg, why:feedback.why || ''} : null, note:noteM && now() < noteM.t ? noteM.m : '', strokes:strokes.length, pts:strokes.reduce((a,s)=>a+s.length,0),
      rec:Object.assign({}, REC), recBad, camMsg, camLive:!!(cam && video && video.videoWidth), countdown, pen:penNow().k, trail:trailOpen(), said:said.slice(), sparks:parts.length, badSnap:!!badSnap, box:guide && guide.box, end:!!endEl,
      mode, looking:looking(), kept:!!kept, helpPage, mOpen:mOpen(), dots:dots.map(d => ({x:d.x, y:d.y, r:d.r, hit:strokes.some(q => q.some(p => (p.x-d.x)*(p.x-d.x)+(p.y-d.y)*(p.y-d.y) < 256)), on:!!guide.G[Math.floor(d.y/CELL)*GW+Math.floor(d.x/CELL)]})), fbm:!!(feedback && feedback.m), t:guide && guide.t, NEED_M, MN, DAYS_NEED, MAPLE_NEED, PAIRS_NEED, pairsOpen:setOpen('pairs'), ban:ban ? ban.txt : '', banQ:banQ.slice(), daysOpen:setOpen('days'), held, kbFoc, foc:focId, lookLeft:held ? held : Math.max(0, lookT-now()), fs:guide && guide.fs, medals:MED.map(medalOf), mpts:mPts(), newMd, mline:MED.map(e => medLine(e)), MED:MED.map(e => ({k:e.k, rec:e.rec, lim:e.lim.slice()})), PLUM_NEED, FERN_NEED, XB:XB && {x:XB.x, y:XB.y, w:XB.w, h:XB.h}, wiped:wiped ? wiped.length : 0, pops:dots.map(d => d.n1 || 0)}),
    help:openHelp, fill:fillGuide, check, swap, say, skip, art:{pairAt}, snapNow:snapFn, goOn, set:o=>{ if (o.adv != null) advMs = o.adv; if (o.st != null) { REC.st = o.st; paintSeg(); } if (o.round) { round = o.round.slice(); idx = 0; stars = []; score = 0; done = false; load(); } if (o.look != null) lookT = now() + o.look; if (o.rec) { Object.assign(REC, o.rec); saveRec(); paintSeg(); } if (o.score != null) score = o.score; } };
  return () => { live = false; clearTimeout(adv); closeHelp(); stopCam(); offK(); offL(); window.removeEventListener('blur', onBlur); window.removeEventListener('focus', onFocus); try { delete A._dbg.trace; } catch(e){} };
}});

// ================= ROOT OUT THE CORRUPTION (invasive-species tower stacker) =================
const SPECIES = [
  // natives
  {n:'Quaking Aspen',k:'tree',inv:0,c:'#9fe07a',f:'An aspen grove is often one living thing — the trees share a single root system. Utah’s “Pando” clone covers about 106 acres.'},
  {n:'Blue Columbine',k:'flower',inv:0,c:'#a9c8ff',f:'Colorado’s state flower since 1899. Its long spurs hold nectar for hummingbirds and long-tongued moths.'},
  {n:'Ponderosa Pine',k:'tree',inv:0,c:'#00B451',f:'Thick, plated bark lets grown ponderosas survive low-intensity wildfires. Some people say the bark smells like vanilla.'},
  {n:'Big Sagebrush',k:'grass',inv:0,c:'#c7d9b8',f:'Greater sage-grouse depend on sagebrush — in winter it is almost all they eat.'},
  {n:'Blue Grama',k:'grass',inv:0,c:'#D5F367',f:'Colorado’s state grass. Its curved seed heads look like tiny eyebrows, and it survives drought by going dormant.'},
  {n:'Showy Milkweed',k:'flower',inv:0,c:'#FBB99D',f:'Monarch caterpillars eat only milkweed, and its toxins make them taste bad to birds.'},
  {n:'Greenback Cutthroat',k:'fish',inv:0,c:'#64CDF5',f:'Colorado’s state fish was once thought extinct. In 2012 scientists found the true greenback surviving in one small creek near Colorado Springs.'},
  {n:'American Beaver',k:'mammal',inv:0,c:'#c48a4a',f:'Beaver dams slow rivers, raise groundwater and create wetlands that hundreds of other species use.'},
  {n:'Bur Oak',k:'tree',inv:0,c:'#7fbf6a',f:'Bur oak’s thick, corky bark helps it survive prairie fires. Its acorns are some of the largest of any North American oak.'},
  {n:'Rocky Mtn Juniper',k:'tree',inv:0,c:'#5fae8c',f:'Its blue “berries” are really tiny cones. Birds eat them and spread the seeds.'},
  {n:'Mountain Bluebird',k:'bird',inv:0,c:'#8fd0ff',f:'Bluebirds nest in tree holes and nest boxes. Their blue is structural — feathers scatter light; there is no blue pigment.'},
  {n:'Pasqueflower',k:'flower',inv:0,c:'#E9B9F7',f:'One of the first wildflowers to bloom in spring, often while snow is still on the ground. Its fuzzy hairs trap warmth.'},
  // invasives
  {n:'Cheatgrass',k:'grass',inv:1,c:'#d9c27a',f:'From Eurasia. It dries out early in the year and fuels more frequent wildfires across the West, which natives can’t keep up with.'},
  {n:'Tamarisk',k:'tree',inv:1,c:'#d8a0b8',f:'Also called saltcedar. Planted for erosion control in the 1800s, it pulls salt up from deep soil and leaves it on the surface, crowding out cottonwoods and willows.'},
  {n:'Russian Olive',k:'tree',inv:1,c:'#b9c4bf',f:'Planted as windbreaks, it now crowds riverbanks. It adds nitrogen to soil, changing conditions for native plants.'},
  {n:'Canada Thistle',k:'flower',inv:1,c:'#c9a3e0',f:'Despite the name, it came from Europe and Asia. Its creeping roots can spread several feet sideways in one season.'},
  {n:'Leafy Spurge',k:'grass',inv:1,c:'#e6e07a',f:'Its milky sap is toxic to cattle and irritates skin. Its roots can grow more than 20 feet deep, so pulling it rarely works.'},
  {n:'Zebra Mussel',k:'mussel',inv:1,c:'#e8d7b0',f:'Each mussel filters about a liter of water a day, stripping out food native species need. Clean, drain and dry boats to stop them spreading.'},
  {n:'Emerald Ash Borer',k:'bug',inv:1,c:'#3fd18a',f:'This Asian beetle has killed hundreds of millions of North American ash trees. It was found in Boulder, Colorado in 2013.'},
  {n:'Kudzu',k:'vine',inv:1,c:'#6fcf6f',f:'“The vine that ate the South.” In summer it can grow up to a foot a day, smothering trees under a blanket of leaves.'},
  {n:'Purple Loosestrife',k:'flower',inv:1,c:'#d17be0',f:'A single plant can make over 2 million seeds a year, turning diverse wetlands into one purple monoculture.'},
  {n:'Burmese Python',k:'snake',inv:1,c:'#c9b07a',f:'Released and escaped pets now breed in Florida’s Everglades, where raccoon, opossum and rabbit numbers have crashed.'},
  {n:'European Starling',k:'bird',inv:1,c:'#7a7a9a',f:'About 100 starlings were released in New York’s Central Park in 1890–91. Today there are tens of millions, competing with bluebirds for nest holes.'},
  {n:'Myrtle Spurge',k:'flower',inv:1,c:'#b5d98a',f:'Once a popular rock-garden plant, it is now a Colorado “List A” noxious weed — by law it must be wiped out wherever it’s found.'},
];
const drawIcon = (g,k,x,y,col) => { g.save(); g.translate(x,y); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 2;
  if (k=='tree') { g.beginPath(); g.moveTo(0,-8); g.lineTo(7,5); g.lineTo(-7,5); g.fill(); g.fillRect(-1,5,2,3); }
  else if (k=='flower') { for (let i=0;i<5;i++){ const a=i*1.256; g.beginPath(); g.arc(Math.cos(a)*4,Math.sin(a)*4,3,0,7); g.fill(); } g.fillStyle='#121313'; g.beginPath(); g.arc(0,0,2,0,7); g.fill(); }
  else if (k=='grass') { [-5,0,5].forEach(o=>{ g.beginPath(); g.moveTo(o,7); g.quadraticCurveTo(o+2,0,o+(o||2),-8); g.stroke(); }); }
  else if (k=='fish') { g.beginPath(); g.ellipse(-1,0,7,4,0,0,7); g.fill(); g.beginPath(); g.moveTo(5,0); g.lineTo(10,-4); g.lineTo(10,4); g.fill(); }
  else if (k=='mammal') { g.beginPath(); g.ellipse(0,1,7,5,0,0,7); g.fill(); g.fillRect(5,1,5,3); }
  else if (k=='bird') { g.beginPath(); g.arc(0,0,6,0,7); g.fill(); g.beginPath(); g.moveTo(5,-1); g.lineTo(10,1); g.lineTo(5,3); g.fill(); }
  else if (k=='mussel') { g.beginPath(); g.ellipse(0,0,8,5,0,0,7); g.fill(); g.strokeStyle='#121313'; g.lineWidth=1; [-4,0,4].forEach(o=>{ g.beginPath(); g.moveTo(o,-5); g.lineTo(o+2,5); g.stroke(); }); }
  else if (k=='bug') { g.beginPath(); g.ellipse(0,0,4,7,0,0,7); g.fill(); g.lineWidth=1.5; [-3,1,5].forEach(o=>{ g.beginPath(); g.moveTo(-7,o-2); g.lineTo(7,o-2); g.stroke(); }); }
  else if (k=='vine') { g.beginPath(); for (let a=0;a<12;a+=.3) { const r=a*.7; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.stroke(); }
  else if (k=='snake') { g.beginPath(); g.moveTo(-9,0); g.bezierCurveTo(-5,-8,-1,8,3,0); g.bezierCurveTo(5,-5,8,-3,9,0); g.lineWidth=3; g.stroke(); }
  g.restore(); };
A.ROOT_SPECIES = SPECIES;

A.register('rootout', { mount(host, api){
  // 39w (Games Polish, lap 1): drawn scene, pointer input, own start and end screens, How to play card with a field guide, records, bases to earn.
  // 42a (lap 2): pause (Enter, the round button, leaving the window), Field Check (a practice mode: no score, no tickets, own records), a two-page card, the Field Notebook base.
  // 44d (lap 3): Second Look (the names Field Check got wrong are kept and asked again), N IN A ROW, a drawn picture in the field guide, the H key, Tab and Enter on the card.
  // 45u (lap 4): medals for the tallest tower and the best Field Check round (read from the records, no new field), the Crown base, a Medals page in the card, the next medal and the perfect drops shown during a tower.
  // 47p (lap 5): four more medals read from counts that were always kept (r, p, k, xr), medal points, the Wildflower Meadow at 6 points (REC.mw, the one new field), a Medals pill, End this tower on the pause screen, banners that wait their turn.
  // 50f (lap 6): the Nest Box with a bluebird at 12 medal points (REC.nb), the best run of perfect drops (REC.pr) named on the PERFECT banner, super seeds explained in the card.
  // The rules are the old ones: species chances, speeds, landing, perfects, corruption, the Kudzu King, every score line, the snapshot (it gained boss).
  const wrap = el('div',{width:'480px',margin:'0 auto',fontFamily:A.font,userSelect:'none',position:'relative'}); wrap.dataset.gp = 'ro-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap,480,420); c.style.borderRadius = '12px 12px 0 0'; c.style.touchAction = 'manipulation'; c.style.cursor = 'pointer';
  const panel = el('div',{background:C.forest,borderRadius:'0 0 12px 12px',padding:'10px 12px',display:'flex',flexDirection:'column',gap:'8px'}); wrap.appendChild(panel);
  const fact = el('div',{background:'#fbf8ec',borderRadius:'10px',padding:'8px 10px',height:'91px',overflow:'hidden',boxSizing:'border-box',color:C.ink,fontSize:'13px',lineHeight:1.35}); fact.dataset.gp = 'ro-fact'; panel.appendChild(fact);
  const btnRow = el('div',{display:'grid',gridTemplateColumns:'1.2fr 1.2fr 1fr',gap:'8px'}); panel.appendChild(btnRow);
  const INK = '#2B2A26', TAU = Math.PI*2, TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2-72, y:306, w:144, h:32};
  const mkb = (fn,bg,fg) => { const x = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'14px',border:'none',borderRadius:'999px',padding:'10px 6px',cursor:'pointer',background:bg,color:fg,lineHeight:1.1},''); x.onclick = e=>{ e.stopPropagation(); fn(); x.blur(); }; return x; };
  const plantB = mkb(()=>press(null),C.lime,C.forest), rootB = mkb(()=>root(),'#7a3fa0','#ffffff'), pullB = mkb(()=>pull(),C.gold,C.forest);
  plantB.dataset.gp = 'ro-plant'; rootB.dataset.gp = 'ro-root'; pullB.dataset.gp = 'ro-pull'; btnRow.append(plantB,rootB,pullB);
  const LH = 28, GROUND = h-34, BASEW = A.D(240,210,180), MAXINF = A.D(5,4,3), LANE = 70, SHOWN = 7;
  let showList = (() => { try { return localStorage.getItem('wl-root-list') != '0'; } catch(e) { return true; } })();   /* 19b: the invasives list at the side (L hides it) */
  // records live on this device only (like wl-pong-rec). Counts only go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-root-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o=='object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  if (!REC.seen || typeof REC.seen != 'object' || Array.isArray(REC.seen)) REC.seen = {};
  if (!REC.miss || typeof REC.miss != 'object' || Array.isArray(REC.miss)) REC.miss = {};   // 44d: names Field Check got wrong, until they are put right
  const rn = k => { const v = Number(REC[k]); return v===v && v>0 && v<1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-root-rec',JSON.stringify(REC)); } catch(e){} };
  const upR = (k,v) => { if (!A.immortal && v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { if (!A.immortal) REC[k] = rn(k)+1; };
  const SK = [{k:'soil',n:'Healthy Soil',need:0},{k:'log',n:'Mossy Log',need:12},{k:'stone',n:'River Stone',need:25},{k:'gold',n:'Gold Star',need:45},{k:'book',n:'Field Notebook',need:12,m:1},{k:'crown',n:'Crown',need:0,cr:1}];   // bases, earned by the tallest tower (m: by the best Field Check round)
  // 45u: medals. TMED = tallest tower, QMED = best Field Check round (of 12). The Crown base needs both golds.
  const TMED = [8,18,32], QMED = [8,10,12], MEDN = ['','Bronze','Silver','Gold'], MEDC = ['','#C58B5A','#C9CED3','#E3B93C'];
  const medOf = (v,L) => v >= L[2] ? 3 : v >= L[1] ? 2 : v >= L[0] ? 1 : 0, medT = () => medOf(rn('bh'),TMED), medQ = () => medOf(rn('qb'),QMED), crownOpen = () => medT()==3 && medQ()==3;
  const medLine = k => { const m = k=='q' ? medQ() : medT(), L = k=='q' ? QMED : TMED, at = v => k=='q' ? v+' of 12 right' : 'height '+v; return m==3 ? 'Gold medal held.' : m ? MEDN[m]+' medal. '+MEDN[m+1]+' at '+at(L[m])+'.' : 'Next: Bronze medal at '+at(L[0])+'.'; };
  // 47p: six medals. The first two are lap 4's (they keep their own banners); the other four read counts the record file always had.
  const MDS = [{k:'bh',n:'Tall Tower',L:TMED,d:'Tallest tower',old:1},{k:'qb',n:'Field Check',L:QMED,d:'Best round of 12',old:1},{k:'r',n:'Root Puller',L:[25,100,300],d:'Invasives rooted out'},{k:'p',n:'Sure Hand',L:[20,80,250],d:'Perfect drops'},{k:'k',n:'King Breaker',L:[1,3,8],d:'Kudzu Kings beaten'},{k:'xr',n:'Put Right',L:[3,10,25],d:'Names put right'}];
  const mdOf = e => medOf(rn(e.k),e.L), mPts = () => MDS.reduce((a,e)=>a+mdOf(e),0), MW_NEED = 6, mwOpen = () => mPts() >= MW_NEED, mwNow = () => mwOpen() && REC.mw !== 0;
  const NB_NEED = 12, NBX = 384, nbOpen = () => mPts() >= NB_NEED, nbNow = () => nbOpen() && REC.nb === 1;   // 50f: the Nest Box (a look only)
  let nbNew = false, nbOn = false, hopT = 0, run = 0, pr0 = 0, pressing = false;
  let md0 = {}, pts0 = 0, newMds = [], mwNew = false, mwOn = false, bq = [], endArm = 0, gaveUp = false;
  const has = s => s.cr ? crownOpen() : (s.m ? rn('qb') : rn('bh')) >= s.need;
  const skNow = () => { const s = SK.find(x=>x.k==REC.pk); return s && has(s) ? s.k : 'soil'; };
  let layers, cur, score, health, pulls, perfects, state='ready', resumed=false, camY=0, banner=null, spreadT=0, fx=[], seen={}, rooted=0, flash=0, boss=null, seeds=0;
  let t=0, overT=0, shT=0, parts=[], pops=[], frags=[], landT=0, bossHit=0, newSk='', why='', fresh=false, badSnap=null, helpOpen=false, helpEl=null, bgP=null;
  // 42a: mode 'c' = the tower, 'q' = Field Check. The tower's own state is left alone while Field Check is up.
  let mode='c', paused=false, padT=0, qs='ready', qList=[], qi=0, qRight=0, qMarks=[], qAns=null, qT=0, qSk='', helpPage=0, qKind='n', qLen=12, qRun=0, kbFoc=false, newMed=0, qMed=0;
  const NEED_Q = 2, QN = 12, PB = {x:25,y:h-25,r:15}, MB = {x:w/2-72,y:346,w:144,h:32}, QA = {x:42,y:318,w:190,h:50}, QB = {x:248,y:318,w:190,h:50}, XB = {x:w/2-104,y:384,w:208,h:30};
  const qOpen = () => rn('g') >= NEED_Q, inB = (q,b) => q.x>=b.x && q.x<=b.x+b.w && q.y>=b.y && q.y<=b.y+b.h;
  const missList = () => SPECIES.map((s,i)=>REC.miss[s.n] ? i : -1).filter(i=>i>=0), showXB = () => mode=='q' && (qs=='ready' || qs=='done') && missList().length > 0;
  const showMB = () => mode=='q' ? (qs=='ready' || qs=='done') : !paused && (state=='dead' || (state=='ready' && !resumed));
  const level = () => 1 + Math.floor(layers.length/8);
  const tagsVisible = () => A.diff=='easy' || level()<=2;
  const top = () => layers[layers.length-1];
  const topY = () => GROUND - layers.length*LH + camY;
  const burst = (x,y,n,sp,cols) => { if (A.lowFx) return; for (let i=0;i<n;i++) { const a = Math.random()*TAU, v = sp*(.35+Math.random()*.65); parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:.4+Math.random()*.35,col:cols[i%cols.length],sz:2.5+Math.random()*2.5}); } if (parts.length > 90) parts.splice(0,parts.length-90); };
  const pop = (x,y,txt,col) => { pops.push({x:Math.max(40,Math.min(w-40,x)),y,txt,col:col||'#FBF7EE',t:.9}); if (pops.length > 6) pops.shift(); };
  const shake = v => { if (!A.lowFx) shT = v; };
  const pickSpecies = () => { const pInv = Math.min(boss ? .62 : .5, .28 + level()*.025 + (boss ? .15 : 0)); const inv = Math.random()<pInv ? 1 : 0, pool = SPECIES.filter(s=>s.inv===inv); return pool[Math.random()*pool.length|0]; };
  const spawn = () => { const tp = top(); const sp = pickSpecies(); const speed = (130 + level()*18) * A.D(.8,1,1.2);
    cur = {sp:SPECIES.indexOf(sp), w:tp.w, x: Math.random()<.5 ? -tp.w : w, dir: 1, speed, fall:null}; cur.dir = cur.x<0 ? 1 : -1; };
  const showFact = (s, verdict, good, quiet) => { fact.innerHTML = ''; const head = el('div',{display:'flex',alignItems:'center',gap:'8px',marginBottom:'3px'});
    head.append(el('span',{fontWeight:700,fontSize:'14px',color:C.forest},s.n), el('span',{fontSize:'10px',fontWeight:700,letterSpacing:'.08em',padding:'2px 7px',borderRadius:'999px',background:s.inv?'#7a3fa0':'#00B451',color:'#fff'},s.inv?'INVASIVE':'NATIVE'));
    if (verdict) head.append(el('span',{marginLeft:'auto',fontSize:'12px',fontWeight:700,color:good?'#007a37':'#B3001B'},verdict));
    fact.append(head, el('div',{fontWeight:500},s.f)); if (!quiet && !seen[s.n]) { seen[s.n] = 1; stat(api,'rootSpecies',Object.keys(seen).length); } if (!REC.seen[s.n]) { REC.seen[s.n] = 1; saveRec(); } };
  const paintBtns = () => { const K = TOUCH ? '' : '  (Space)';
    if (mode=='q') { plantB.textContent = (qs=='ask' ? 'Native' : qs=='shown' ? (qi+1 >= qLen ? 'Finish' : 'Next') : qs=='done' ? 'Again' : 'Start') + K; rootB.textContent = 'Invasive' + (TOUCH ? '' : '  (R)'); rootB.style.opacity = qs=='ask' ? 1 : .5;
      pullB.textContent = qs=='ready' ? QN+' names' : Math.min(qi+1,qLen)+' of '+qLen; pullB.style.opacity = .5; return; }
    rootB.style.opacity = 1; plantB.textContent = (paused ? 'Go on' : state=='dead' ? 'Play again' : state=='ready' ? (resumed ? 'Continue' : 'Start') : 'Plant') + (TOUCH ? '' : '  (Space)'); rootB.textContent = 'Root out' + (TOUCH ? '' : '  (R)');
    pullB.textContent = 'Weed puller: '+pulls+(TOUCH ? '' : '  (W)'); pullB.style.opacity = pulls ? 1 : .5; };
  const guide = () => { fact.innerHTML = ''; fact.append(el('div',{fontWeight:700,color:C.forest,marginBottom:'3px'},'Field guide'), el('div',{fontWeight:500},'Plant native species to grow the tower. Root out invasive ones before they land. If one lands, its corruption spreads down the tower. How to play has the rules and your field guide.')); };
  const reset = () => { layers = [{x:(w-BASEW)/2, w:BASEW, sp:-1, inf:0}]; score = 0; health = A.D(5,3,2)+A.U('health'); pulls = 1+A.U('pull'); perfects = 0; boss = null; seeds = 0; camY = 0; spreadT = 0; fx = []; rooted = 0; resumed = false; banner = null; api.score(0); spawn();
    parts = []; pops = []; frags = []; landT = 0; newSk = ''; newMed = 0; why = ''; bq = []; newMds = []; mwNew = false; nbNew = false; gaveUp = false; endArm = 0; run = 0; pr0 = rn('pr'); paintBtns(); guide(); };
  // 47p: an important banner (imp) that is replaced in its first 0.4 s is kept and shown afterwards instead of being lost
  const say = (txt,sub,col,imp) => { bq = bq.filter(b=>b.txt != txt); if (banner && banner.imp && banner.t > 1.2 && banner.txt != txt && state=='play') { bq.push(banner); if (bq.length > 4) bq.shift(); } banner = {txt,sub,col:col||C.lime,t:1.6,imp:imp?1:0}; };
  const later = (txt,sub,col) => { if (banner && banner.imp && banner.t > 1.2 && banner.txt != txt) { bq = bq.filter(b=>b.txt != txt); bq.push({txt,sub,col,t:1.6,imp:1}); if (bq.length > 4) bq.shift(); } else say(txt,sub,col,1); };
  const mdFill = () => { MDS.forEach(e=>{ md0[e.k] = mdOf(e); }); pts0 = mPts(); mwOn = mwNow(); nbOn = nbNow(); bgP = null; };
  // medals earned just now (old bests are never announced: md0 holds what was there when the game opened)
  const medNews = play => { if (A.immortal) return; const got = []; MDS.forEach(e=>{ const m = mdOf(e); if (m > md0[e.k]) { md0[e.k] = m; if (!e.old) got.push({n:e.n,m}); } }); const p1 = mPts(); let mw = false, nb = false;
    if (pts0 < MW_NEED && p1 >= MW_NEED && REC.mw == null) { REC.mw = 1; mw = true; mwNew = true; mwOn = true; bgP = null; saveRec(); } if (pts0 < NB_NEED && p1 >= NB_NEED && REC.nb == null) { REC.nb = 1; nb = true; nbNew = true; nbOn = true; saveRec(); } if (p1 > pts0) pts0 = p1; if (!got.length && !mw && !nb) return;
    got.forEach(x=>{ newMds = newMds.filter(y=>y.n != x.n); newMds.push(x); if (play) later(MEDN[x.m].toUpperCase()+' MEDAL: '+x.n.toUpperCase(), x.m==3 ? 'All three '+x.n+' medals are yours' : 'The Medals page has all six', MEDC[x.m]); });
    if (mw && play) later('NEW: THE WILDFLOWER MEADOW',MW_NEED+' medal points: the meadow is in bloom',C.gold); if (nb && play) later('NEW: THE NEST BOX',NB_NEED+' medal points: a bluebird has moved in',C.gold); if (play) { A.sfx('win'); burst(w/2,125,14,180,['#F0C94A','#E0655A','#FBF7EE']); } else { A.tone(660,.09,'triangle',.05); } };
  const newsLine = () => { const L = newMds.slice(); let s = ''; if (L.length && mode=='c' && newMed) L.unshift({n:'Tall Tower',m:newMed});
    if (L.length==1) s = 'New medal: '+L[0].n+', '+MEDN[L[0].m].toLowerCase()+'!'; else if (L.length) s = 'New medals: '+L.slice(0,-1).map(x=>x.n).join(', ')+' and '+L[L.length-1].n+'.'; else if (mode=='c' && newMed) s = 'New: '+MEDN[newMed]+' medal!'; else if (mode=='q' && qKind=='n' && qMed) s = 'New: '+MEDN[qMed]+' medal!';
    if (mwNew) s += (s ? ' ' : '')+'The meadow is in bloom!'; if (nbNew) s += (s ? ' ' : '')+'A bluebird has moved in!'; return s; };
  let kingMsg = null; const hitBoss = n => { if (!boss) return false; boss.hp -= n; bossHit = .3; A.tone(300,.08,'square',.04); if (boss.hp <= 0) { const bonus = 300*level(); score += bonus; api.score(score); pulls += 2; health++; seeds += 3; boss = null; stat(api,'rootBoss',1,'add'); inc('k'); A.sfx('win');
      kingMsg = ['KUDZU KING DEFEATED!','+'+bonus+', +2 weed pullers, +1 health, 3 super seeds']; say(kingMsg[0],kingMsg[1],C.gold,1); burst(w/2,60,26,220,['#F0C94A','#9CC63A','#FBF7EE']); shake(.25); paintBtns(); return true; } return false; };
  const loseHealth = (msg) => { if (!A.immortal) health--; flash = .35; shake(.25); A.sfx('bad'); say(msg, health==1 ? 'LAST HEALTH' : health+' HEALTH LEFT', C.red); if (health<=0) end('ECOSYSTEM COLLAPSED'); };
  const end = (wy) => { state = 'dead'; why = wy; overT = .7; A.sfx('over'); stat(api,'rootHeight',layers.length-1); inc('g'); upR('bs',score); saveRec(); api.over(score); banner = null; bq = []; medNews(false); paintBtns(); };
  function drop(){ if (state=='ready') { state = 'play'; resumed = false; paintBtns(); return; } if (state!='play' || !cur || cur.fall) return; cur.fall = {y:0}; A.sfx('flip'); }
  // one press: Space, Enter, the Plant button, or a click or tap on the board
  function press(q){ if (helpOpen) return;
    if (mode=='q') { qPress(q); return; }
    if (paused) { if (q && inB(q,HB)) { openHelp(0); return; } if (q && inB(q,XB)) { givePress(); return; } resume(); return; }
    if (q && state=='play' && Math.hypot(q.x-PB.x,q.y-PB.y) <= PB.r+8) { pause(); return; }
    if (q && state!='play' && showMB() && inB(q,MB)) { mbPress(); return; }
    if (q && state!='play' && inB(q,XB)) { openHelp(2); return; }
    if (q && state!='play' && q.x>=HB.x && q.x<=HB.x+HB.w && q.y>=HB.y && q.y<=HB.y+HB.h) { openHelp(0); return; }
    if (q) { const LB = listBox(); if (q.x>=LB.x && q.x<=LB.x+LB.w && q.y>=LB.y && q.y<=LB.y+LB.h && state=='play') { toggleList(); return; } }
    if (state=='dead') { if (overT > 0) return; reset(); state = 'play'; paintBtns(); return; } drop(); }
  const listBox = () => showList ? {x:w-124, y:106, w:118, h:24} : {x:w-96, y:106, w:90, h:20};
  const toggleList = () => { showList = !showList; try { localStorage.setItem('wl-root-list', showList ? '1' : '0'); } catch(e){} };
  function root(){ if (mode=='q') { qPick(1); return; } if (paused || helpOpen || state!='play' || !cur || cur.fall) return; const s = SPECIES[cur.sp]; fresh = true;
    if (s.inv) { const pts = 30*level(); say('ROOTED OUT!','+'+pts,C.lime); const beat = hitBoss(1); score += pts; api.score(score); rooted++; inc('r'); if (rooted % 20 == 0) { seeds += 3; if (!beat) say('SUPER SEEDS: 3','Your next 3 plantings land perfectly',null,1); } stat(api,'rootPulled',1,'add'); edu(api,true); A.sfx('coin'); showFact(s,'Good call',true);
      fx.push({x:cur.x,y:LANE,w:cur.w,sp:cur.sp,t:.5}); pop(cur.x+cur.w/2,LANE-4,'+'+pts,'#D5F367'); burst(cur.x+cur.w/2,LANE+LH/2,12,170,['#C9A3E0','#7a3fa0','#FBF7EE']); }
    else { edu(api,false); showFact(s,'That one was native',false); pop(cur.x+cur.w/2,LANE-4,'NATIVE!','#FFB4A8'); loseHealth('THAT WAS NATIVE!'); }
    if (state=='play') medNews(true); else medNews(false);
    if (state=='play') spawn(); }
  function pull(){ if (mode=='q' || paused || helpOpen || state!='play' || pulls<=0) return; const has = layers.some(l=>l.inf); if (!has) { say('NO CORRUPTION','Save your weed puller',C.gold); return; }
    pulls--; fresh = true; const before = layers.length; layers.forEach((l,i)=>{ if (i && l.inf) burst(l.x+l.w/2, GROUND-(i+1)*LH+camY+LH/2, 7, 150, ['#C9A3E0','#7a3fa0','#9CC63A']); });
    layers = layers.filter((l,i)=>i==0 || !(l.inf && SPECIES[l.sp] && SPECIES[l.sp].inv)); layers.forEach(l=>{ l.inf = 0; });
    const removed = before - layers.length; score += 40*removed; api.score(score); A.sfx('win'); say('CORRUPTION PULLED','Removed '+removed+' invasive layer'+(removed==1?'':'s')+', tower healed'); if (removed) pop(w/2,topY()-10,'+'+40*removed,'#D5F367'); if (cur && !cur.fall) cur.w = Math.min(cur.w, top().w); paintBtns(); }
  const land = () => { const tp = top(), s = SPECIES[cur.sp]; const l = Math.max(cur.x, tp.x), r = Math.min(cur.x+cur.w, tp.x+tp.w), ly = topY() - LH; fresh = true;
    if (r-l < 4) { run = 0; pop(cur.x+cur.w/2,ly,'MISS','#FFB4A8'); if (!A.lowFx) frags.push({x:cur.x,y:ly,w:cur.w,vy:120,t:.6,col:s.c}); loseHealth('MISSED THE TOWER'); if (state=='play') spawn(); return; }
    let nx = l, nw = r-l, perfect = Math.abs(cur.x-tp.x) < 5; if (!perfect && seeds > 0 && !s.inv) { seeds--; perfect = true; nx = tp.x; }
    const beat = perfect && !s.inv && hitBoss(1);
    if (perfect) { nx = tp.x; nw = Math.min(BASEW, tp.w + 4); perfects++; inc('p'); run++; hopT = .4; if (run >= 2) upR('pr',run); if (perfects%5==0) { pulls++; say('5 PERFECTS','+1 weed puller',null,1); } else say('PERFECT',run >= 3 ? '+25    '+run+' in a row'+(run > pr0 && !A.immortal ? ': your best run' : '') : '+25'); score += 25; A.sfx('point'); A.tone(620+(perfects%5)*70,.07,'triangle',.04); pop(nx+nw/2,ly-6,'+25','#F0C94A'); burst(nx+nw/2,ly+LH/2,10,150,['#F0C94A','#FBF7EE']); }
    if (!perfect) run = 0;
    if (!perfect && !A.lowFx) { if (cur.x < l-1) frags.push({x:cur.x,y:ly,w:l-cur.x,vy:60,t:.6,col:s.c}); if (cur.x+cur.w > r+1) frags.push({x:r,y:ly,w:cur.x+cur.w-r,vy:60,t:.6,col:s.c}); }
    layers.push({x:nx, w:nw, sp:cur.sp, inf: s.inv ? 1 : 0}); landT = .16; if (!A.lowFx) { burst(nx,ly+LH-2,3,60,['#E8DCC0']); burst(nx+nw,ly+LH-2,3,60,['#E8DCC0']); }
    if (s.inv) { edu(api,false); showFact(s,'It took root!',false); say('INVASIVE TOOK ROOT','Corruption will spread: use the weed puller',C.lavender); A.sfx('bad'); }
    else { score += 10*level(); edu(api,true); showFact(s,'Planted',true); if (!perfect) { A.sfx('hit'); pop(nx+nw/2,ly-6,'+'+10*level()); } }
    api.score(score); stat(api,'rootHeight',layers.length-1);
    if (layers.length % 20 == 0 && !boss) { const hp = 4 + level(); boss = {hp, max:hp, t:8}; say('THE KUDZU KING ARRIVES','Root out invasives and land perfect blocks to beat him',C.lavender,1); A.sfx('bad'); }
    if (layers.length%10==1 && layers.length>1) { pulls++; say('HEIGHT '+(layers.length-1),tagsVisible()?'+1 weed puller':'+1 weed puller. Labels are hidden now: trust what you learned',null,1); saveRec(); }
    { const was = rn('bh'), m0 = medT(), c0 = crownOpen(); upR('bh',layers.length-1); const now = rn('bh'); let nb = false; SK.forEach(k=>{ if (!k.m && k.need && was < k.need && now >= k.need) { REC.pk = k.k; newSk = k.n; nb = true; say('NEW BASE: '+k.n.toUpperCase(),'Bases are picked in How to play',C.gold,1); saveRec(); } });
      const m1 = medT(); if (m1 > m0) { newMed = m1; const cr = !c0 && crownOpen(); if (cr) { REC.pk = 'crown'; newSk = 'Crown'; } if (cr || !nb) say(MEDN[m1].toUpperCase()+' MEDAL', cr ? 'Both golds: the Crown base is yours' : m1==3 ? 'Your tallest tower is '+now+' high' : MEDN[m1+1]+' at height '+TMED[m1], MEDC[m1], 1); A.sfx('win'); burst(w/2,125,16,190,[MEDC[m1],'#FBF7EE']); saveRec(); } }
    if (beat && kingMsg) say(kingMsg[0],kingMsg[1],C.gold,1); medNews(true);
    paintBtns(); spawn(); };
  // 42a: pause. A paused game is still state 'play', so it is saved like a running one. Going on slides the block in again from the side (a pause cannot be used to line up a drop).
  const pause = () => { if (mode!='c' || state!='play' || paused || helpOpen) return false; paused = true; padT = .35; endArm = 0; paintBtns(); return true; };
  const resume = () => { if (!paused || padT > 0) return false; paused = false; endArm = 0; if (cur && !cur.fall) cur.x = cur.dir > 0 ? -cur.w : w; paintBtns(); return true; };
  // 47p: End this tower, on the pause screen only. Two presses (the first one arms it for 3 s); it ends the game like any other ending, with the score it has.
  const canGive = () => mode=='c' && paused && state=='play' && !helpOpen;
  const givePress = () => { if (!canGive() || padT > 0) return false; if (endArm <= 0) { endArm = 3; A.tone(330,.06,'triangle',.04); return true; } endArm = 0; paused = false; gaveUp = true; end('TOWER ENDED'); return true; };
  const showGP = () => !helpOpen && (mode=='q' ? (qs=='ready' || qs=='done') && !showXB() : !paused && state!='play');   // the Medals pill
  // 42a: Field Check. Twelve names, native or invasive, no clock. It never calls api.score, api.over, edu or stat.
  const shuf = a => { for (let i=a.length-1;i>0;i--) { const j = Math.random()*(i+1)|0, x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  const qGuide = () => { fact.innerHTML = ''; const left = missList().length; fact.append(el('div',{fontWeight:700,color:C.forest,marginBottom:'3px'},qKind=='x' && qs!='ready' ? 'Second Look' : 'Field Check'), el('div',{fontWeight:500}, qKind=='x' && qs=='done' ? 'You put '+qRight+' of '+qLen+' right this time. '+(left ? left+(left==1 ? ' name is' : ' names are')+' still on your list: Second Look asks again whenever you like.' : 'Your list is empty. Names you miss in Field Check will be kept here for a Second Look.') : qKind=='x' ? 'Second Look. The names you missed come up again: say if each one is native or invasive. A right answer takes the name off your list.' : qs=='done' ? 'You knew '+qRight+' of '+QN+'. Every name you met is in your field guide in How to play. A round with all '+QN+' right earns the Field Notebook base.' : 'Practice for the tower. A name comes up: say if it is native or invasive, then read about it. No clock, no score and no tickets here.')); };
  const qStart = kind => { if (kind=='x') { const m = shuf(missList()).slice(0,QN); if (!m.length) return false; qList = m; qKind = 'x'; qLen = m.length; newMds = []; mwNew = false; nbNew = false; pops = []; qi = 0; qRight = 0; qMarks = []; qAns = null; qSk = ''; qMed = 0; qRun = 0; qs = 'ask'; paintBtns(); qGuide(); return true; }
    qKind = 'n'; qLen = QN; qRun = 0; newMds = []; mwNew = false; nbNew = false; pops = []; const nat = shuf(SPECIES.map((s,i)=>s.inv ? -1 : i).filter(i=>i>=0)), inv = shuf(SPECIES.map((s,i)=>s.inv ? i : -1).filter(i=>i>=0)), k = Math.min(inv.length, 4 + (Math.random()*5|0));
    qList = shuf(inv.slice(0,k).concat(nat.slice(0,QN-k))); qi = 0; qRight = 0; qMarks = []; qAns = null; qSk = ''; qMed = 0; qs = 'ask'; paintBtns(); qGuide(); };
  const qPick = v => { if (mode!='q' || qs!='ask' || helpOpen) return; const s = SPECIES[qList[qi]], good = (s.inv ? 1 : 0) == v; qAns = {ok:good, v}; qMarks.push(good ? 1 : 0);
    if (good) { hopT = .4; qRight++; qRun++; if (!A.immortal && REC.miss[s.n]) delete REC.miss[s.n]; A.sfx('coin'); A.tone(500+Math.min(qRun,8)*45,.07,'triangle',.04); burst(w/2,150,12,170,['#F0C94A','#9CC63A','#FBF7EE']); if (qRun >= 3) pop(156,166,qRun+' IN A ROW','#F0C94A'); }
    else { qRun = 0; if (!A.immortal) REC.miss[s.n] = 1; A.sfx('bad'); shake(.12); } saveRec();
    showFact(s, good ? 'Right' : 'Not this time', good, true); qs = 'shown'; qT = .35; paintBtns(); };
  const qEnd = () => { qs = 'done'; overT = .7; if (qKind=='x') { inc('xg'); if (!A.immortal) REC.xr = rn('xr')+qRight; saveRec(); medNews(false); A.sfx(qRight >= qLen ? 'win' : 'point'); paintBtns(); qGuide(); return; } const was = rn('qb'), m0 = medQ(), c0 = crownOpen(); inc('qg'); upR('qb',qRight); if (qRight >= QN) inc('qp'); if (was < QN && rn('qb') >= QN) { REC.pk = 'book'; qSk = 'Field Notebook'; } qMed = medQ() > m0 ? medQ() : 0; if (!c0 && crownOpen()) { REC.pk = 'crown'; qSk = qSk ? qSk+' and Crown' : 'Crown'; } saveRec(); medNews(false); A.sfx(qRight >= 9 ? 'win' : 'point'); paintBtns(); qGuide(); };
  const qNext = () => { if (qs!='shown' || qT > 0) return; if (qi+1 >= qLen) { qEnd(); return; } qi++; qAns = null; qs = 'ask'; paintBtns(); };
  function qPress(q){ if (qs=='ready' || qs=='done') { if (q && inB(q,HB)) { openHelp(1); return; } if (q && inB(q,MB)) { mbPress(); return; } if (q && showXB() && inB(q,XB)) { xbPress(); return; } if (q && showGP() && inB(q,XB)) { openHelp(2); return; } if (overT > 0) return; qStart(); return; }
    if (qs=='shown') { qNext(); return; }
    if (q) { if (inB(q,QA)) qPick(0); else if (inB(q,QB)) qPick(1); return; } qPick(0); }
  const xbPress = () => { if (helpOpen || mode!='q' || (qs!='ready' && qs!='done') || overT > 0) return false; return qStart('x'); };   // 44d: Second Look
  // the way in and out: never during a tower game, over a waiting saved tower, or in the 0.7 s of an end screen
  const swap = m => { if (m==mode || helpOpen || overT > 0) return false;
    if (m=='q') { if (state=='play' || resumed || !qOpen()) return false; mode = 'q'; qs = 'ready'; qKind = 'n'; qLen = QN; qAns = null; newMds = []; mwNew = false; nbNew = false; parts = []; pops = []; banner = null; paintBtns(); qGuide(); return true; }
    if (m!='c' || qs=='ask' || qs=='shown') return false; mode = 'c'; newMds = []; mwNew = false; nbNew = false; parts = []; paintBtns(); guide(); return true; };
  const mbPress = () => { if (overT > 0) return; if (mode=='c' && !qOpen()) { openHelp(1); return; } swap(mode=='c' ? 'q' : 'c'); };
  const tick = dt => { if (banner && banner.t<90) banner.t -= dt; if ((!banner || banner.t <= 0) && bq.length) { banner = bq.shift(); banner.t = 1.6; }
    if (boss) { boss.t -= dt; if (boss.t <= 0) { boss.t = A.D(10,8,6); const idx = layers.map((l,i)=>i>0 && !l.inf ? i : -1).filter(i=>i>0); if (idx.length) { const i = idx[idx.length-1]; layers[i].inf = 1; layers[i].pt = .6; say('THE KUDZU KING STRIKES','He corrupted a native layer',C.lavender); A.tone(90,.25,'sawtooth',.06); } } } flash = Math.max(0,flash-dt); fx.forEach(f=>f.t-=dt); fx = fx.filter(f=>f.t>0);
    const targetCam = Math.max(0,(layers.length-SHOWN)*LH); camY += (targetCam-camY)*Math.min(1,dt*6);
    if (cur) { if (!cur.fall) { cur.x += cur.dir*cur.speed*dt; if (cur.x+cur.w > w+20) cur.dir = -1; if (cur.x < -20) cur.dir = 1; }
      else { cur.fall.y += 900*dt; const startY = LANE, targetY = GROUND - layers.length*LH + camY - LH; if (startY + cur.fall.y >= targetY) land(); } }
    if (layers.some(l=>l.inf)) { spreadT += dt; const every = A.D(7,5.5,4.2);
      if (spreadT >= every) { spreadT = 0; const idxs = layers.map((l,i)=>l.inf?i:-1).filter(i=>i>0); let spread = false;
        idxs.forEach(i=>{ const below = i-1; if (below>0 && !layers[below].inf) { layers[below].inf = 1; layers[below].w = Math.max(16, layers[below].w*.85); layers[below].pt = .6; spread = true; } });
        if (spread) { A.tone(110,.2,'sawtooth',.05); say('CORRUPTION SPREADS','A native layer was overrun',C.lavender); }
        const n = layers.filter(l=>l.inf).length; if (n >= MAXINF && !A.immortal) end('TOWER OVERRUN'); } } else spreadT = 0; };
  // ---- drawing ----
  const mix = (a,b,k) => { const pa = parseInt(a.slice(1),16), pb = parseInt(b.slice(1),16), ch = s => Math.round(((pa>>s)&255) + (((pb>>s)&255)-((pa>>s)&255))*k); return 'rgb('+ch(16)+','+ch(8)+','+ch(0)+')'; };
  const txt = (q,s,x,y,px,col,al,mw,wt) => { q.font = (wt||700)+' '+px+'px '+A.font; q.textAlign = al||'center'; q.fillStyle = col; if (mw == null) A.FT(q,s,x,y); else A.FT(q,s,x,y,mw); };
  const heart = (q,x,y,s) => { q.beginPath(); q.moveTo(x,y+s*.9); q.bezierCurveTo(x-s*1.4,y,x-s*.6,y-s,x,y-s*.3); q.bezierCurveTo(x+s*.6,y-s,x+s*1.4,y,x,y+s*.9); q.fillStyle = '#E0655A'; q.fill(); q.lineWidth = 1.8; q.strokeStyle = INK; q.stroke(); };
  const seedIc = (q,x,y) => { q.lineWidth = 1.8; q.strokeStyle = INK; q.beginPath(); q.ellipse(x,y+2,4,5.5,0,0,TAU); q.fillStyle = '#C48A4A'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(x,y-3); q.quadraticCurveTo(x+7,y-11,x+1,y-10); q.quadraticCurveTo(x-2,y-7,x,y-3); q.fillStyle = '#9CC63A'; q.fill(); q.stroke(); };
  const pine = (q,x,y,s,col) => { q.lineWidth = 2.5; q.strokeStyle = INK; q.fillStyle = '#7A5230'; q.beginPath(); q.rect(x-s*.09,y-s*.2,s*.18,s*.2); q.fill(); q.stroke(); q.fillStyle = col; [[.5,.2,.62],[.4,.45,.84],[.3,.68,1]].forEach(k=>{ q.beginPath(); q.moveTo(x,y-s*k[2]-s*.12); q.lineTo(x+s*k[0]*.62,y-s*k[1]+s*.02); q.lineTo(x-s*k[0]*.62,y-s*k[1]+s*.02); q.closePath(); q.fill(); q.stroke(); }); };
  const king = (q,x,y,s) => { q.save(); q.translate(x,y); q.scale(s,s); q.lineWidth = 2.2; q.strokeStyle = INK; q.lineJoin = 'round';
    [[-11,2,-.6],[11,2,.6]].forEach(k=>{ q.save(); q.translate(k[0],k[1]); q.rotate(k[2]); q.beginPath(); q.ellipse(0,0,6,3.5,0,0,TAU); q.fillStyle = '#5E9A4A'; q.fill(); q.stroke(); q.restore(); });
    q.beginPath(); q.arc(0,2,10,0,TAU); q.fillStyle = '#6FB35A'; q.fill(); q.stroke();
    q.beginPath(); q.moveTo(-8,-6); q.lineTo(-9,-15); q.lineTo(-4,-10); q.lineTo(0,-17); q.lineTo(4,-10); q.lineTo(9,-15); q.lineTo(8,-6); q.closePath(); q.fillStyle = '#F0C94A'; q.fill(); q.stroke();
    q.fillStyle = INK; q.beginPath(); q.arc(-3.6,2,1.7,0,TAU); q.arc(3.6,2,1.7,0,TAU); q.fill(); q.lineWidth = 1.8; q.beginPath(); q.moveTo(-7,-2.5); q.lineTo(-1.5,-.5); q.moveTo(7,-2.5); q.lineTo(1.5,-.5); q.moveTo(-3,7.5); q.quadraticCurveTo(0,5.5,3,7.5); q.stroke(); q.restore(); };
  const drawBase = (q,x,y,bw,look) => { q.lineWidth = 2.5; q.strokeStyle = INK; q.lineJoin = 'round';
    if (look=='log') { rrect(q,x,y,bw,LH,9); q.fillStyle = '#8A5E36'; q.fill(); q.stroke(); q.save(); rrect(q,x,y,bw,LH,9); q.clip(); q.fillStyle = '#7FA84A'; q.fillRect(x,y,bw,7); q.restore(); rrect(q,x,y,bw,LH,9); q.stroke(); q.lineWidth = 1.6; [x+11,x+bw-11].forEach(cx=>{ q.beginPath(); q.ellipse(cx,y+LH/2+3,5,7,0,0,TAU); q.fillStyle = '#D9B98A'; q.fill(); q.stroke(); q.beginPath(); q.ellipse(cx,y+LH/2+3,2,3,0,0,TAU); q.stroke(); }); }
    else if (look=='stone') { rrect(q,x,y,bw,LH,11); q.fillStyle = '#9AA39A'; q.fill(); q.stroke(); q.fillStyle = '#7E877E'; [[.12,.7],[.3,.3],[.72,.72],[.88,.35]].forEach(k=>{ q.beginPath(); q.arc(x+bw*k[0],y+LH*k[1],2.2,0,TAU); q.fill(); }); }
    else if (look=='gold') { rrect(q,x,y,bw,LH,6); q.fillStyle = '#E3B93C'; q.fill(); q.stroke(); [x+13,x+bw-13].forEach(cx=>{ q.beginPath(); for (let i=0;i<10;i++) { const a = -Math.PI/2+i*TAU/10, r = i%2 ? 3.2 : 7.5; q.lineTo(cx+Math.cos(a)*r,y+LH/2+Math.sin(a)*r); } q.closePath(); q.fillStyle = '#FBF2C0'; q.fill(); q.lineWidth = 1.6; q.stroke(); }); }
    else if (look=='crown') { rrect(q,x,y,bw,LH,7); q.fillStyle = '#7A2F3A'; q.fill(); q.stroke(); q.save(); rrect(q,x,y,bw,LH,7); q.clip(); q.fillStyle = '#E3B93C'; q.fillRect(x,y+LH-6,bw,6); q.restore(); q.lineWidth = 1.6; q.beginPath(); q.moveTo(x+2,y+LH-6); q.lineTo(x+bw-2,y+LH-6); q.stroke();
      [x+15,x+bw-15].forEach(cx=>{ const cy = y+LH/2-2; q.beginPath(); q.moveTo(cx-7,cy+5); q.lineTo(cx-8,cy-5); q.lineTo(cx-3.5,cy-.5); q.lineTo(cx,cy-7); q.lineTo(cx+3.5,cy-.5); q.lineTo(cx+8,cy-5); q.lineTo(cx+7,cy+5); q.closePath(); q.fillStyle = '#F0C94A'; q.fill(); q.lineWidth = 1.6; q.stroke(); }); q.lineWidth = 2.5; rrect(q,x,y,bw,LH,7); q.stroke(); }
    else if (look=='book') { rrect(q,x,y,bw,LH,5); q.fillStyle = '#F3E9CC'; q.fill(); q.stroke(); q.fillStyle = '#B5523B'; q.fillRect(x+1.5,y+1.5,10,LH-3); q.fillRect(x+bw-11.5,y+1.5,10,LH-3); q.lineWidth = 1.8; q.beginPath(); q.moveTo(x+11.5,y); q.lineTo(x+11.5,y+LH); q.moveTo(x+bw-11.5,y); q.lineTo(x+bw-11.5,y+LH); q.stroke(); q.strokeStyle = '#C9B88A'; q.beginPath(); q.moveTo(x+20,y+23.5); q.lineTo(x+bw-20,y+23.5); q.moveTo(x+20,y+5.5); q.lineTo(x+bw-20,y+5.5); q.stroke(); q.strokeStyle = INK; rrect(q,x,y,bw,LH,5); q.lineWidth = 2.5; q.stroke(); }
    else { rrect(q,x,y,bw,LH,6); q.fillStyle = '#3d6b4f'; q.fill(); q.stroke(); q.lineWidth = 1.6; q.strokeStyle = '#9CC63A'; [x+12,x+bw-12].forEach(cx=>{ q.beginPath(); q.moveTo(cx,y+LH-6); q.lineTo(cx,y+9); q.moveTo(cx,y+14); q.quadraticCurveTo(cx+6,y+12,cx+6,y+7); q.moveTo(cx,y+17); q.quadraticCurveTo(cx-6,y+15,cx-6,y+10); q.stroke(); }); }
    txt(q,'HEALTHY SOIL',x+bw/2,y+(look=='crown'?16:18),12,look=='soil'||look=='crown'?'#fff':INK,'center',bw-50); };
  const drawBlock = (x,y,bw,spi,inf,showTag,al) => { const s = SPECIES[spi], hide = !showTag;
    const col = inf ? '#6b3a85' : hide ? '#c9a77a' : s.c; g.fillStyle = 'rgba(0,0,0,.2)'; rrect(g,x+2,y+3,bw,LH-2,6); g.fill();
    g.fillStyle = col; rrect(g,x,y,bw,LH-2,6); g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke();
    if (inf) { g.strokeStyle = '#d9a8ff'; g.lineWidth = 2; g.beginPath(); for (let k=3;k<bw-2;k+=6) g.lineTo(x+k, y+6+Math.sin((k+(A.lowFx?0:t*1000)/120)/5)*4); g.stroke(); }
    g.save(); g.beginPath(); g.rect(x+2,y,bw-4,LH); g.clip(); drawIcon(g,s.k,x+14,y+LH/2-1,inf?'#f0d8ff':'#121313');
    g.fillStyle = inf ? '#ffffff' : '#121313'; g.font = '700 12px '+A.font; g.textAlign = 'left'; A.FT(g, s.n, x+28, y+17); g.restore();
    if (showTag && s.inv && !inf) { g.fillStyle = '#7a3fa0'; g.beginPath(); g.arc(x+bw-7,y+1,8,0,TAU); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff'; g.font = '700 11px '+A.font; g.textAlign = 'center'; A.FT(g, '!',x+bw-7,y+5); } };
  // the far hills and pines are drawn once
  const paint = () => { const d = window.devicePixelRatio||1; bgP = document.createElement('canvas'); bgP.width = w*d; bgP.height = 240*d; const q = bgP.getContext('2d'); q.scale(d,d); q.lineJoin = 'round'; q.lineWidth = 2.5; q.strokeStyle = INK;
    q.beginPath(); q.moveTo(-4,120); [[90,40],[190,100],[300,10],[400,90],[484,50]].forEach(p=>q.lineTo(p[0],p[1])); q.lineTo(484,244); q.lineTo(-4,244); q.closePath(); q.fillStyle = '#A9CDBD'; q.fill(); q.stroke();
    q.beginPath(); q.moveTo(-4,170); q.quadraticCurveTo(110,110,230,160); q.quadraticCurveTo(350,205,484,140); q.lineTo(484,244); q.lineTo(-4,244); q.closePath(); q.fillStyle = '#86B79A'; q.fill(); q.stroke();
    [[26,196,46],[70,206,36],[404,190,44],[452,200,54],[336,214,30]].forEach((p,i)=>pine(q,p[0],p[1],p[2],i%2?'#4F8A62':'#3F7A56'));
    q.beginPath(); q.moveTo(-4,214); q.quadraticCurveTo(240,196,484,214); q.lineTo(484,244); q.lineTo(-4,244); q.closePath(); q.fillStyle = '#9CC67A'; q.fill(); q.stroke();
    if (mwOn) [[30,233],[75,227],[118,235],[160,225],[205,232],[250,224],[292,233],[335,227],[378,234],[420,226],[458,233]].forEach((p,i)=>flowerAt(q,p[0],p[1],4.2,MWC[(i+1)%4])); };
  const STARS = [[40,60],[120,30],[200,84],[262,44],[330,96],[420,50],[452,150],[30,170],[150,140],[300,170]];
  const overlay = (big, lines, tint, med) => { g.fillStyle = tint||'rgba(1,60,45,.82)'; g.fillRect(0,0,w,h); let y = 150 - (big.length-1)*17; const lh = lines.length > 5 ? 20 : 23; if (med != null) medalAt(g,w/2,y-46,13,med,'rgba(251,247,238,.7)'); big.forEach(b=>{ g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.font = '700 30px '+A.font; g.textAlign = 'center'; g.strokeText(b,w/2,y); g.fillStyle = '#D5F367'; g.fillText(b,w/2,y); y += 36; });
    y += 2; lines.forEach(s=>{ txt(g,s,w/2,y,15,'#fff','center',440,500); y += lh; });
    rrect(g,HB.x,HB.y,HB.w,HB.h,16); g.fillStyle = '#FBF7EE'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); txt(g,'How to play',HB.x+HB.w/2,HB.y+21,14,'#015640');
    if (showMB()) { const lock = mode=='c' && !qOpen(); rrect(g,MB.x,MB.y,MB.w,MB.h,16); g.fillStyle = lock ? '#DAD5C2' : '#F6E3A1'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); if (lock) lockAt(g,MB.x+22,MB.y+17); txt(g,mode=='q' ? 'Back to the tower' : 'Field Check',MB.x+MB.w/2+(lock?8:0),MB.y+21,14,'#015640','center',MB.w-20); }
    if (showXB()) { const n = missList().length; rrect(g,XB.x,XB.y,XB.w,XB.h,15); g.fillStyle = '#CFE6EE'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); lensAt(g,XB.x+21,XB.y+14,6.5); txt(g,(TOUCH ? 'Second Look: ' : 'Second Look (L): ')+n+(n==1 ? ' name' : ' names'),XB.x+XB.w/2+12,XB.y+20,13,'#015640','center',XB.w-48); }
    if (showGP()) { rrect(g,XB.x+24,XB.y,XB.w-48,XB.h,15); g.fillStyle = '#FBF7EE'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); medalAt(g,XB.x+46,XB.y+18.5,6,3); txt(g,'Medals '+mPts()+' of '+MDS.length*3,XB.x+XB.w/2+10,XB.y+20,13,'#015640','center',XB.w-100); }
    if (canGive()) { const arm = endArm > 0; rrect(g,XB.x,XB.y,XB.w,XB.h,15); g.fillStyle = arm ? '#E0655A' : '#F3C9BF'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); txt(g,arm ? (TOUCH ? 'Tap again to end it' : 'Press again to end it') : 'End this tower'+(TOUCH ? '' : ' (G)'),XB.x+XB.w/2,XB.y+20,13,arm ? '#fff' : '#7A2F3A','center',XB.w-24); } };
  // 47p: the Wildflower Meadow (flowers on the grass and the front hill, two butterflies; looks only)
  const MWX = [20,48,84,400,436,464], MWC = ['#E0655A','#FBF7EE','#C9A3E0','#F0C94A'];
  const flowerAt = (q,x,y,s,col) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.8,s*.34); q.beginPath(); q.moveTo(x,y); q.lineTo(x,y-s*1.9); q.stroke(); q.lineWidth = Math.max(1.3,s*.24); q.beginPath(); q.ellipse(x+s*.6,y-s*.7,s*.58,s*.27,-.6,0,TAU); q.fillStyle = '#5E9A4A'; q.fill(); q.stroke();
    for (let i=0;i<5;i++) { const a = -Math.PI/2+i*TAU/5; q.beginPath(); q.arc(x+Math.cos(a)*s*.62,y-s*2.3+Math.sin(a)*s*.62,s*.5,0,TAU); q.fillStyle = col; q.fill(); q.stroke(); } q.beginPath(); q.arc(x,y-s*2.3,s*.42,0,TAU); q.fillStyle = col=='#F0C94A' ? '#B5523B' : '#F0C94A'; q.fill(); q.stroke(); q.lineCap = 'butt'; };
  const flyAt = (q,x,y,s,col,fl) => { q.save(); q.translate(x,y); q.lineJoin = 'round'; q.strokeStyle = INK; [-1,1].forEach(k=>{ const sq = .4+.6*fl; q.lineWidth = 1.7; q.beginPath(); q.ellipse(k*s*.62*sq,-s*.3,s*.6*sq,s*.52,-.4*k,0,TAU); q.fillStyle = col; q.fill(); q.stroke(); q.beginPath(); q.ellipse(k*s*.48*sq,s*.4,s*.42*sq,s*.36,.4*k,0,TAU); q.fillStyle = '#FBF2C0'; q.fill(); q.stroke(); });
    q.lineWidth = 2.6; q.lineCap = 'round'; q.beginPath(); q.moveTo(0,-s*.6); q.lineTo(0,s*.65); q.stroke(); q.lineCap = 'butt'; q.restore(); };
  const flies = () => { if (!mwOn) return; const lo = !!A.lowFx, tt = lo ? 0 : t; flyAt(g,70+Math.sin(tt*.7)*34,232+Math.sin(tt*1.1+1)*36,7,'#E0655A',lo ? 1 : Math.abs(Math.sin(tt*9))); flyAt(g,56+Math.sin(tt*.5+2)*28,318+Math.cos(tt*.9)*16,6,'#C9A3E0',lo ? 1 : Math.abs(Math.sin(tt*8+1))); };
  // 50f: the Nest Box on its post and the bluebird (looks only). birdAt: (x,y) is where its feet are, dir 1 looks right, wing 0 is folded, otherwise -1..1 is a wing beat.
  const nestAt = (q,x,gy) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2; q.beginPath(); q.rect(x-2.5,gy-27,5,27); q.fillStyle = '#8A5E36'; q.fill(); q.stroke(); rrect(q,x-12,gy-50,24,25,3); q.fillStyle = '#E8D2A6'; q.fill(); q.stroke();
    q.beginPath(); q.moveTo(x-16,gy-48); q.lineTo(x,gy-58); q.lineTo(x+16,gy-48); q.closePath(); q.fillStyle = '#B5523B'; q.fill(); q.stroke(); q.beginPath(); q.arc(x,gy-40,4.2,0,TAU); q.fillStyle = INK; q.fill(); q.lineWidth = 1.5; q.beginPath(); q.arc(x,gy-31,1.7,0,TAU); q.fillStyle = '#8A5E36'; q.fill(); q.stroke(); };
  const birdAt = (q,x,y,s,dir,wing) => { q.save(); q.translate(x,y); q.scale(dir*s,s); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2/s;
    if (!wing) { q.beginPath(); q.moveTo(-1,-1.5); q.lineTo(-1,0); q.moveTo(2.5,-1.5); q.lineTo(2.5,0); q.stroke(); }
    q.beginPath(); q.moveTo(-6,-7); q.lineTo(-14,-9.5); q.lineTo(-13,-4.5); q.lineTo(-6,-3.5); q.closePath(); q.fillStyle = '#4F7FB0'; q.fill(); q.stroke();
    q.beginPath(); q.ellipse(0,-6.5,8,5.6,-.12,0,TAU); q.fillStyle = '#6E9BC5'; q.fill(); q.stroke(); q.beginPath(); q.ellipse(2.6,-4.6,4.6,2.7,-.1,0,TAU); q.fillStyle = '#D98A5F'; q.fill();
    q.beginPath(); q.moveTo(10,-13.3); q.lineTo(14,-11.6); q.lineTo(10,-10.2); q.closePath(); q.fillStyle = '#E3B93C'; q.fill(); q.stroke();
    q.beginPath(); q.arc(6.2,-12,4.5,0,TAU); q.fillStyle = '#6E9BC5'; q.fill(); q.stroke(); q.beginPath(); q.arc(7.6,-12.8,1,0,TAU); q.fillStyle = INK; q.fill();
    q.beginPath(); if (wing) q.ellipse(-1.5,-9-4.5*wing,3.2,6.5,-.5+.5*wing,0,TAU); else q.ellipse(-1.8,-7,5,2.9,.3,0,TAU); q.fillStyle = '#4F7FB0'; q.fill(); q.stroke(); q.lineCap = 'butt'; q.restore(); };
  const bird = gy => { if (!nbOn) return; const lo = !!A.lowFx, tt = lo ? 0 : t, k = Math.max(0,Math.min(1,(camY-8)/48)), hop = hopT > 0 && !lo ? Math.sin((1-hopT/.4)*Math.PI)*6 : 0;
    const fx2 = 416+Math.sin(tt*.6)*32, fy = 346+Math.sin(tt*1.3)*10, x = NBX+(fx2-NBX)*k, y = gy-57+(fy-(gy-57))*k-hop; birdAt(g,x,y,1,k > .05 && Math.cos(tt*.6) > 0 ? 1 : -1,k > .05 ? (lo ? .6 : Math.sin(t*15)) : hop > 1 ? .8 : 0); };
  const lensAt = (q,x,y,r) => { q.lineCap = 'round'; q.lineWidth = r*.75+2.4; q.strokeStyle = INK; q.beginPath(); q.moveTo(x+r*.8,y+r*.8); q.lineTo(x+r*1.75,y+r*1.75); q.stroke(); q.lineWidth = r*.75-1; q.strokeStyle = '#B5523B'; q.stroke(); q.lineCap = 'butt'; q.beginPath(); q.arc(x,y,r,0,TAU); q.fillStyle = '#EAF6F8'; q.fill(); q.lineWidth = 2.5; q.strokeStyle = INK; q.stroke(); q.lineWidth = 1.5; q.strokeStyle = '#8FB9C6'; q.beginPath(); q.arc(x,y,r*.55,Math.PI*1.05,Math.PI*1.55); q.stroke(); q.strokeStyle = INK; };
  // 45u: a medal on a short ribbon (tier 1 bronze, 2 silver, 3 gold; tier 0 is a dashed empty place)
  const medalAt = (q,x,y,r,tier,dash) => { q.lineJoin = 'round'; if (!tier) { q.setLineDash([3,3]); q.lineWidth = 1.8; q.strokeStyle = dash||'rgba(43,42,38,.5)'; q.beginPath(); q.arc(x,y,r,0,TAU); q.stroke(); q.setLineDash([]); q.strokeStyle = INK; return; }
    q.lineWidth = Math.max(1.4,r*.16); q.strokeStyle = INK; [-1,1].forEach(k=>{ q.beginPath(); q.moveTo(x+k*r*.85,y-r*1.75); q.lineTo(x+k*r*.2,y-r*1.75); q.lineTo(x-k*r*.15,y-r*.4); q.lineTo(x+k*r*.5,y-r*.4); q.closePath(); q.fillStyle = k < 0 ? '#B5523B' : '#C96A52'; q.fill(); q.stroke(); });
    q.beginPath(); q.arc(x,y,r,0,TAU); q.fillStyle = MEDC[tier]; q.fill(); q.stroke(); q.lineWidth = Math.max(1,r*.11); q.strokeStyle = 'rgba(43,42,38,.4)'; q.beginPath(); q.arc(x,y,r*.6,0,TAU); q.stroke(); q.strokeStyle = INK; };
  const lockAt = (q,x,y) => { q.lineWidth = 2; q.strokeStyle = INK; q.beginPath(); q.arc(x,y-3,4,Math.PI,0); q.stroke(); rrect(q,x-6,y-3,12,9,2.5); q.fillStyle = '#C9A24A'; q.fill(); q.stroke(); };
  const pauseAt = (q,x,y,r) => { q.beginPath(); q.arc(x,y,r,0,TAU); q.fillStyle = '#FBF7EE'; q.fill(); q.lineWidth = 2.5; q.strokeStyle = INK; q.stroke(); q.fillStyle = INK; q.fillRect(x-5.5,y-6,4,12); q.fillRect(x+1.5,y-6,4,12); };
  const markAt = (q,x,y,r,good) => { q.beginPath(); q.arc(x,y,r,0,TAU); q.fillStyle = good ? '#7FB86A' : '#E0655A'; q.fill(); q.lineWidth = 2.5; q.strokeStyle = INK; q.stroke(); q.lineWidth = r*.32; q.lineCap = 'round'; q.lineJoin = 'round'; q.strokeStyle = '#FBF7EE'; q.beginPath(); if (good) { q.moveTo(x-r*.45,y+r*.05); q.lineTo(x-r*.1,y+r*.4); q.lineTo(x+r*.5,y-r*.35); } else { q.moveTo(x-r*.38,y-r*.38); q.lineTo(x+r*.38,y+r*.38); q.moveTo(x+r*.38,y-r*.38); q.lineTo(x-r*.38,y+r*.38); } q.stroke(); q.lineCap = 'butt'; };
  const view = () => mode=='q' ? (qs=='ready' ? [['FIELD CHECK'],['Native or invasive? '+QN+' names, no clock.','Practice only: no score and no tickets.', medLine('q'), TOUCH ? 'Tap to start' : 'Space or click to start'], medQ()]
      : qs=='done' && qKind=='x' ? [[qRight >= qLen ? 'ALL PUT RIGHT' : 'SECOND LOOK DONE'],['You knew '+qRight+' of '+qLen+' this time', missList().length ? 'Still on your list: '+missList().length : 'Your list is empty'].concat(newsLine() ? [newsLine()] : []).concat([overT > 0 ? '' : TOUCH ? 'Tap for a new Field Check' : 'Space or click for a new Field Check'])]
      : qs=='done' ? [[qRight >= QN ? 'ALL '+QN+' RIGHT' : 'FIELD CHECK DONE'],['You knew '+qRight+' of '+QN, 'Best round: '+rn('qb')+' of '+QN, newsLine() || medLine('q')].concat(qSk ? ['New base earned: '+qSk] : []).concat([overT > 0 ? '' : TOUCH ? 'Tap to go again' : 'Space or click to go again']), medQ()] : null)
    : paused ? [['PAUSED'],['Height '+(layers.length-1)+'    Score '+A.fmt(score), health==1 ? 'Last health' : health+' health left', TOUCH ? 'Tap to go on' : 'Enter, Space or click to go on']]
    : state=='ready' ? (resumed ? [['SAVED TOWER'],['Height '+(layers.length-1)+', score '+A.fmt(score), TOUCH ? 'Tap to continue' : 'Space or click to continue']] : [['ROOT OUT','THE CORRUPTION'],['Plant natives to grow the tower.','Root out invasives before they land.', medLine('t'), TOUCH ? 'Tap to start' : 'Space or click to start'], medT()])
    : state=='dead' ? [[why||'GAME OVER'],['Height '+(layers.length-1)+'    Score '+A.fmt(score), 'Invasives rooted out: '+rooted, 'Tallest tower ever: '+Math.max(rn('bh'),0), newsLine() || medLine('t')].concat(newSk ? ['New base earned: '+newSk] : []).concat([overT > 0 ? '' : TOUCH ? 'Tap to play again' : 'Space or click to play again']), medT()] : null;
  const draw = () => { const lo = !!A.lowFx, H = layers.length-1, sun = Math.max(0,Math.min(1,(H-15)/12)), night = Math.max(0,Math.min(1,(H-35)/12));
    g.save(); if (shT > 0 && !lo) g.translate((Math.random()-.5)*8*shT/.25,(Math.random()-.5)*8*shT/.25);
    const sky = g.createLinearGradient(0,0,0,h); sky.addColorStop(0, night ? mix('#F0B48A','#27365C',night) : mix('#BFE6F7','#F0B48A',sun)); sky.addColorStop(1, night ? mix('#F7E6C4','#5E6E92',night) : mix('#EAF6E3','#F7E6C4',sun)); g.fillStyle = sky; g.fillRect(-8,-8,w+16,h+16);
    if (night > 0) { g.fillStyle = '#FBF7EE'; STARS.forEach((s,i)=>{ g.globalAlpha = night*(lo ? .8 : .55+.45*Math.sin(t*2+i*1.9)); g.beginPath(); g.arc(s[0],s[1],1.6,0,TAU); g.fill(); }); g.globalAlpha = 1; }
    g.lineWidth = 2.5; g.strokeStyle = INK; g.beginPath(); g.arc(64,150-Math.min(60,camY*.05),17,0,TAU); g.fillStyle = night > .5 ? '#F3EED8' : mix('#F6D860','#E8833A',sun); g.fill(); g.stroke();
    if (!bgP) paint(); const by = GROUND - 226 + camY*.3; g.drawImage(bgP,0,by,w,240); if (by+240 < h) { g.fillStyle = '#9CC67A'; g.fillRect(0,by+238,w,h); }
    if (night > 0) { g.fillStyle = 'rgba(30,36,70,'+(night*.35)+')'; g.fillRect(0,by,w,h); }
    const gy = GROUND + camY; if (gy < h+4) { g.fillStyle = '#7A5230'; g.fillRect(-8,gy,w+16,h); g.strokeStyle = '#A0703A'; g.lineWidth = 2; for (let i=0;i<8;i++) { g.beginPath(); g.moveTo(60+i*50,gy+8); g.quadraticCurveTo(70+i*50,gy+20,55+i*50,gy+32); g.stroke(); }
      g.fillStyle = '#5E9A4A'; g.fillRect(-8,gy-3,w+16,7); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-8,gy-3); g.lineTo(w+8,gy-3); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8,gy+4); g.lineTo(w+8,gy+4); g.stroke(); }
    if (mwOn && gy < h+30) MWX.forEach((x,i)=>flowerAt(g,x,gy-2,5+(i%3),MWC[i%4]));
    if (nbOn && gy-60 < h) nestAt(g,NBX,gy-3);
    const b = layers[0]; if (gy-LH < h) drawBase(g,b.x,gy-LH,b.w,skNow());
    layers.forEach((l,i)=>{ if (!i) return; let y = GROUND - (i+1)*LH + camY; if (y > h || y < -LH) return; const isTop = i==layers.length-1 && landT > 0 && !lo;
      if (isTop) { const k = landT/.16; g.save(); g.translate(l.x+l.w/2,y+LH); g.scale(1+.06*k,1-.16*k); g.translate(-(l.x+l.w/2),-(y+LH)); } drawBlock(l.x,y,l.w,l.sp,l.inf,true); if (isTop) g.restore();
      if (l.pt > 0 && !lo) { g.globalAlpha = Math.min(1,l.pt*2); g.lineWidth = 3; g.strokeStyle = '#d9a8ff'; rrect(g,l.x-4-(.6-l.pt)*10,y-4-(.6-l.pt)*6,l.w+8+(.6-l.pt)*20,LH+6+(.6-l.pt)*12,9); g.stroke(); g.globalAlpha = 1; } });
    flies();
    frags.forEach(f=>{ g.globalAlpha = Math.min(1,f.t*2.5); rrect(g,f.x,f.y,f.w,LH-2,4); g.fillStyle = f.col; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }); g.globalAlpha = 1;
    if (cur && state!='dead') { const y = cur.fall ? LANE + cur.fall.y : LANE; drawBlock(cur.x,y,cur.w,cur.sp,0,tagsVisible());
      if (!cur.fall) { g.lineWidth = 1.5; g.strokeStyle = night > .5 ? 'rgba(251,247,238,.5)' : 'rgba(18,19,19,.3)'; g.setLineDash([4,6]); g.beginPath(); g.moveTo(cur.x,y+LH); g.lineTo(cur.x,topY()); g.moveTo(cur.x+cur.w,y+LH); g.lineTo(cur.x+cur.w,topY()); g.stroke(); g.setLineDash([]); } }
    // a rooted-out plant is pulled up and away
    fx.forEach(f=>{ const k = 1-f.t/.5; g.save(); g.globalAlpha = Math.max(0,1-k); g.translate(f.x+f.w/2,f.y+LH/2-(lo?0:k*46)); if (!lo) g.rotate(k*.5); drawBlock(-f.w/2,-LH/2,f.w,f.sp,0,false); g.lineWidth = 5; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9,-9); g.lineTo(9,9); g.moveTo(9,-9); g.lineTo(-9,9); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#E0655A'; g.stroke(); g.restore(); }); g.globalAlpha = 1; g.lineCap = 'butt';
    parts.forEach(p=>{ g.globalAlpha = Math.min(1,p.life*3); g.fillStyle = p.col; g.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz); }); g.globalAlpha = 1;
    // top pill: height, level, score, health
    g.fillStyle = 'rgba(18,19,19,.74)'; rrect(g,8,8,w-16,30,15); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    const inf = layers.filter(l=>l.inf).length, hs = Math.max(0,health), hw = hs > 6 ? 54 : hs*17; txt(g,'HEIGHT '+H+'   LV '+level()+'   '+A.fmt(score), 20, 28, 13, '#fff', 'left', w-60-hw);
    if (hs > 6) { heart(g,w-58,22,7); txt(g,'x '+hs,w-46,28,13,'#fff','left'); } else for (let i=0;i<hs;i++) heart(g,w-24-i*17,22,7);
    // second row: corruption pips, super seeds, the Kudzu King
    if (inf) { const near = inf >= MAXINF-1 && !lo && Math.sin(t*10) > 0; g.fillStyle = near ? 'rgba(122,63,160,.95)' : 'rgba(58,26,74,.86)'; rrect(g,8,43,84+MAXINF*11,20,10); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); txt(g,'CORRUPTION',16,57,10,'#f0d8ff','left');
      for (let i=0;i<MAXINF;i++) { g.beginPath(); g.arc(88+i*11,53,4,0,TAU); g.fillStyle = i < inf ? '#d9a8ff' : 'rgba(255,255,255,.15)'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); } }
    if (seeds > 0) { const sx = inf ? 98+MAXINF*11 : 8; g.fillStyle = 'rgba(18,19,19,.74)'; rrect(g,sx,43,70,20,10); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); seedIc(g,sx+12,53); txt(g,'SEEDS '+seeds,sx+22,57,10,'#F0C94A','left'); }
    if (boss) { const bx = 252, bw = 206, jx = bossHit > 0 && !lo ? Math.sin(t*70)*3 : 0; g.fillStyle = 'rgba(18,19,19,.8)'; rrect(g,bx-26,41,bw+34,25,12); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); king(g,bx-10+jx,54,.95);
      txt(g,'KUDZU KING: strikes in '+Math.ceil(boss.t),bx+8,52,10,'#fff','left',bw-10); g.fillStyle = '#2a1030'; g.fillRect(bx+8,56,bw-12,6); g.fillStyle = '#a64be0'; g.fillRect(bx+8,56,(bw-12)*Math.max(0,boss.hp/boss.max),6); g.strokeStyle = '#FBF7EE'; g.lineWidth = 1; g.strokeRect(bx+8,56,bw-12,6); }
    // 19b: a small field list of every INVASIVE at the side, so you can check a name instead of guessing (L, or a tap on its top line, hides or shows it)
    { const INV = SPECIES.filter(q => q.inv), lx = w - 124, ly = 106; if (showList) { g.fillStyle = 'rgba(58,26,74,.86)'; rrect(g, lx, ly, 118, 24 + INV.length*15, 10); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); txt(g,'INVASIVES',lx+8,ly+15,10,'#f0d8ff','left');
        INV.forEach((q, i) => { const y = ly + 30 + i*15; drawIcon(g, q.k, lx + 13, y - 4, '#f0d8ff'); g.fillStyle = '#ffffff'; g.font = '600 10px '+A.font; g.textAlign = 'left'; A.FT(g, q.n, lx + 25, y, 88); }); txt(g,TOUCH ? 'tap hides' : 'L hides',lx+112,ly+15,9,'rgba(240,216,255,.75)','right',null,600); }
      else { g.fillStyle = 'rgba(58,26,74,.86)'; rrect(g, w - 96, ly, 90, 20, 10); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); txt(g,TOUCH ? 'Invasives list' : 'L: invasives list',w-51,ly+14,10,'#f0d8ff'); } }
    bird(gy-3);
    pops.forEach(p=>{ g.globalAlpha = Math.min(1,p.t*3); g.font = '700 17px '+A.font; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; const py = p.y-(lo?0:(.9-p.t)*26); g.strokeText(p.txt,p.x,py); g.fillStyle = p.col; g.fillText(p.txt,p.x,py); }); g.globalAlpha = 1;
    // banners sit between the lane and the top of the tower
    if (banner && banner.t>0 && state=='play') { g.globalAlpha = Math.min(1,banner.t*2); g.fillStyle = 'rgba(1,70,52,.93)'; rrect(g,52,102,376,banner.sub?46:30,13); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); txt(g,banner.txt,w/2,123,17,banner.col||C.lime,'center',356); if (banner.sub) txt(g,banner.sub,w/2,140,11,'#fff','center',356,500); g.globalAlpha = 1; }
    if (flash>0) { g.fillStyle = 'rgba(255,69,57,'+flash*.6+')'; g.fillRect(-8,-8,w+16,h+16); }
    if (state=='play' && !paused) { pauseAt(g,PB.x,PB.y,PB.r); const m = medT();   // 45u: the next medal (bottom left) and the perfect drops towards a weed puller (bottom right)
      if (m < 3) { g.fillStyle = 'rgba(18,19,19,.74)'; rrect(g,46,h-36,66,22,11); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); medalAt(g,60,h-21.5,6,m+1); txt(g,'AT '+TMED[m],72,h-21,10,'#fff','left'); }
      g.fillStyle = 'rgba(18,19,19,.74)'; rrect(g,w-122,h-36,114,22,11); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); txt(g,'PERFECT',w-113,h-21,10,'#F0C94A','left'); for (let i=0;i<5;i++) { g.beginPath(); g.arc(w-58+i*10.5,h-25,3.7,0,TAU); g.fillStyle = i < perfects%5 ? '#F0C94A' : 'rgba(255,255,255,.15)'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); } }
    const v = view(); if (v) overlay(v[0],v[1],state=='dead' && !paused ? 'rgba(40,24,52,.84)' : null,v[2]);
    g.restore(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(2.5,h); g.lineTo(2.5,13); g.quadraticCurveTo(2.5,2.5,13,2.5); g.lineTo(w-13,2.5); g.quadraticCurveTo(w-2.5,2.5,w-2.5,13); g.lineTo(w-2.5,h); g.stroke(); };
  // 42a: the Field Check board: a clipboard with one name on it, and two big answers
  const drawQ = () => { const lo = !!A.lowFx; g.save(); if (shT > 0 && !lo) g.translate((Math.random()-.5)*6*shT/.12,(Math.random()-.5)*6*shT/.12);
    const sky = g.createLinearGradient(0,0,0,h); sky.addColorStop(0,'#BFE6F7'); sky.addColorStop(1,'#EAF6E3'); g.fillStyle = sky; g.fillRect(-8,-8,w+16,h+16);
    g.lineWidth = 2.5; g.strokeStyle = INK; g.beginPath(); g.arc(64,150,17,0,TAU); g.fillStyle = '#F6D860'; g.fill(); g.stroke();
    if (!bgP) paint(); g.drawImage(bgP,0,GROUND-226,w,240); g.fillStyle = '#7A5230'; g.fillRect(-8,GROUND,w+16,h); g.fillStyle = '#5E9A4A'; g.fillRect(-8,GROUND-3,w+16,7); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-8,GROUND-3); g.lineTo(w+8,GROUND-3); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8,GROUND+4); g.lineTo(w+8,GROUND+4); g.stroke(); if (mwOn) { [MWX[0],MWX[5]].forEach((x,i)=>flowerAt(g,x,GROUND-2,6,MWC[i*2])); flies(); }
    g.fillStyle = 'rgba(18,19,19,.74)'; rrect(g,8,8,w-16,30,15); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); const X2 = qKind=='x'; txt(g,X2 ? 'SECOND LOOK' : 'FIELD CHECK',20,28,13,'#fff','left'); txt(g,'RIGHT '+qRight+' OF '+qLen,w-20,28,13,'#D5F367','right');
    for (let i=0;i<qLen;i++) { const px = w/2-(qLen-1)*8+i*16; g.beginPath(); g.arc(px,54,5.5,0,TAU); g.fillStyle = i < qMarks.length ? (qMarks[i] ? '#7FB86A' : '#E0655A') : (i==qi && qs=='ask' ? '#F6E3A1' : 'rgba(251,247,238,.75)'); g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); }
    if (qs=='ask' || qs=='shown') { const s = SPECIES[qList[qi]];
      g.fillStyle = 'rgba(0,0,0,.18)'; rrect(g,90,80,308,230,14); g.fill(); rrect(g,86,74,308,230,14); g.fillStyle = '#B98A54'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
      rrect(g,98,90,284,202,8); g.fillStyle = X2 ? '#EAF3F5' : '#FBF7EE'; g.fill(); g.stroke(); if (X2) lensAt(g,122,112,9); rrect(g,w/2-36,66,72,24,7); g.fillStyle = X2 ? '#8FB9C6' : '#9AA39A'; g.fill(); g.stroke(); g.beginPath(); g.arc(w/2,78,4,0,TAU); g.fillStyle = '#FBF7EE'; g.fill(); g.lineWidth = 1.8; g.stroke();
      if (nbOn) { const hop = hopT > 0 && !lo ? Math.sin((1-hopT/.4)*Math.PI)*6 : 0; birdAt(g,372,74-hop,1,-1,hop > 1 ? .8 : 0); }
      txt(g,'NAME '+(qi+1)+' OF '+qLen,w/2,112,11,'#6E6A5E','center');
      g.beginPath(); g.arc(w/2,156,30,0,TAU); g.fillStyle = '#EDE9D8'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.save(); g.translate(w/2,156); g.scale(2.6,2.6); drawIcon(g,s.k,0,0,INK); g.restore();
      txt(g,s.n,w/2,220,24,INK,'center',264);
      if (qs=='ask') { txt(g,'Native or invasive?',w/2,252,14,'#015640','center',null,600);
        [[QA,'#7FB86A','NATIVE',TOUCH ? 'belongs here' : 'Space'],[QB,'#9A6BB8','INVASIVE',TOUCH ? 'crowds others out' : 'R']].forEach(k=>{ const q = k[0]; g.fillStyle = 'rgba(0,0,0,.2)'; rrect(g,q.x+2,q.y+4,q.w,q.h,14); g.fill(); rrect(g,q.x,q.y,q.w,q.h,14); g.fillStyle = k[1]; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); txt(g,k[2],q.x+q.w/2,q.y+24,18,'#fff'); txt(g,k[3],q.x+q.w/2,q.y+41,11,'#fff','center',q.w-16,600); }); }
      else { const col = s.inv ? '#7a3fa0' : '#007a37'; g.save(); g.translate(w/2,256); if (!lo) g.rotate(-.05); rrect(g,-78,-17,156,32,7); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); txt(g,s.inv ? 'INVASIVE' : 'NATIVE',0,6,19,col); g.restore();
        markAt(g,354,118,15,qAns && qAns.ok); txt(g,qAns && qAns.ok ? 'You had it.' : 'You said '+(qAns && qAns.v ? 'invasive' : 'native')+'.',w/2,284,12,'#6E6A5E','center',null,600);
        g.fillStyle = 'rgba(18,19,19,.74)'; rrect(g,70,324,340,36,18); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); txt(g,'Read about it below.  '+(TOUCH ? 'Tap' : 'Space or click')+(qi+1 >= qLen ? ' to finish' : ' for the next name'),w/2,347,13,'#fff','center',320); } }
    parts.forEach(p=>{ g.globalAlpha = Math.min(1,p.life*3); g.fillStyle = p.col; g.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz); }); g.globalAlpha = 1;
    pops.forEach(p=>{ g.globalAlpha = Math.min(1,p.t*3); g.font = '700 15px '+A.font; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; const py = p.y-(lo?0:(.9-p.t)*14); g.strokeText(p.txt,p.x,py); g.fillStyle = p.col; g.fillText(p.txt,p.x,py); }); g.globalAlpha = 1;
    const v = view(); if (v) overlay(v[0],v[1],null,v[2]);
    g.restore(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(2.5,h); g.lineTo(2.5,13); g.quadraticCurveTo(2.5,2.5,13,2.5); g.lineTo(w-13,2.5); g.quadraticCurveTo(w-2.5,2.5,w-2.5,13); g.lineTo(w-2.5,h); g.stroke(); };
  // ---- How to play card (with the field guide) ----
  const canHelp = () => mode=='q' ? (qs=='ready' || qs=='done') : (state != 'play' || paused);
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const liv = b => { b.dataset.live = '1'; b.onfocus = () => { if (kbFoc) { b.style.outline = '3px solid #C8402F'; b.style.outlineOffset = '1px'; } }; b.onblur = () => { b.style.outline = 'none'; }; return b; };
  const refocus = sel => { kbFoc = true; const e = helpEl && helpEl.querySelector(sel); if (e) e.focus(); };
  const openHelp = (pg) => { if (helpOpen || !canHelp()) return; helpOpen = true; kbFoc = false; helpPage = pg==2 ? 2 : pg==1 ? 1 : pg==0 ? 0 : (mode=='q' ? 1 : 0); const mk = (tag,css,tx) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (tx != null) e.textContent = tx; return e; };
    helpEl = mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'ro-card';
    const card = mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:5px 12px;width:462px;max-height:'+(wrap.offsetHeight-10)+'px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e=>e.stopPropagation(); card.onpointerdown = e=>{ e.stopPropagation(); kbFoc = false; const a = document.activeElement; if (a && a.dataset && a.dataset.live && helpEl && helpEl.contains(a)) a.blur(); }; helpEl.onclick = closeHelp;
    const line = (hd,tx) => { const d = mk('div','font-size:11.5px;line-height:1.25;margin:0 0 3px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const tabs = mk('div','display:flex;gap:6px;margin:0 0 4px'); [['How to play',0],['Field Check',1],['Medals',2]].forEach(tb=>{ const on = helpPage==tb[1], bt = mk('button','flex:1;border:2px solid '+INK+';border-radius:999px;padding:2px 6px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:'+(on?'#015640':'#EDE9D8')+';color:'+(on?'#fff':'#015640'),tb[0]); bt.dataset.tab = String(tb[1]); bt.dataset.on = on ? '1' : '0'; bt.onclick = e=>{ e.stopPropagation(); if (on) return; const kb = kbFoc; closeHelp(); openHelp(tb[1]); if (kb) refocus('[data-tab="'+tb[1]+'"]'); }; tabs.appendChild(liv(bt)); }); card.appendChild(tabs);
    if (helpPage==2) { card.style.fontSize = '12px';   // 45u: the Medals page. 47p: six rows, the points, the Crown and the Meadow side by side.
      const big = (hd,tx,key) => { const d = mk('div','font-size:12px;line-height:1.3;margin:0 0 5px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); if (key) d.dataset.gp = key; card.appendChild(d); };
      big('Medals.','Six things you do here each earn a bronze, a silver and a gold medal. They are read from the records you already have, so a medal can be waiting for you.');
      const rows = mk('div','display:flex;flex-direction:column;gap:3px'); rows.dataset.gp = 'ro-meds'; card.appendChild(rows);
      MDS.forEach(e=>{ const m = mdOf(e), v = rn(e.k), rw = mk('div','display:flex;align-items:center;gap:6px'), lf = mk('div','flex:none;width:136px;line-height:1.15'); lf.append(mk('div','font-size:12.5px;font-weight:700',e.n),mk('div','font-size:10.5px;color:#4A4A40',e.d+': '+(e.k=='bs' ? A.fmt(v) : v)));
        const gr = mk('div','flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:4px'); gr.dataset.gp = e.k=='bh' ? 'ro-tmed' : e.k=='qb' ? 'ro-qmed' : 'ro-md-'+e.k; gr.dataset.md = e.k; gr.dataset.medal = String(m); gr.dataset.v = String(v);
        e.L.forEach((lim,i)=>{ const got = m >= i+1, d = mk('div','background:'+(got?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:1px 4px;display:flex;align-items:center;gap:4px;height:28px;box-sizing:border-box'); d.dataset.tier = String(i+1); d.dataset.got = got ? '1' : '0';
          const cv = document.createElement('canvas'), dp = window.devicePixelRatio||1; cv.width = 20*dp; cv.height = 25*dp; cv.style.cssText = 'width:20px;height:25px;flex:none'; const q = cv.getContext('2d'); q.scale(dp,dp); medalAt(q,10,16,7,got ? i+1 : 0);
          const tx = mk('div','line-height:1.1;min-width:0'); tx.append(mk('div','font-size:11px;font-weight:700;white-space:nowrap',e.k=='bh' ? 'Height '+lim : e.k=='qb' ? lim+' of '+QN : String(lim)),mk('div','font-size:9.5px;font-weight:600;color:'+(got?'#007a37':'#6E6A5E'),got?'Earned':MEDN[i+1])); d.append(cv,tx); gr.appendChild(d); }); rw.append(lf,gr); rows.appendChild(rw); });
      { const pt = mk('div','font-size:12px;font-weight:700;margin:6px 0 3px;text-align:center','Medal points: '+mPts()+' of '+MDS.length*3+' (bronze 1, silver 2, gold 3)'); pt.dataset.gp = 'ro-mpts'; pt.dataset.pts = String(mPts()); card.appendChild(pt); }
      const two = mk('div','display:grid;grid-template-columns:1fr 1fr;gap:6px'); card.appendChild(two);
      { const open = crownOpen(), on = skNow()=='crown', bt = mk('button','display:flex;flex-direction:column;align-items:center;gap:2px;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 6px;font-family:'+A.font+';font-weight:700;font-size:11.5px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)); bt.dataset.sk = 'crown'; bt.dataset.open = open ? '1' : '0';
        const cv = document.createElement('canvas'), dp = window.devicePixelRatio||1; cv.width = 150*dp; cv.height = 32*dp; cv.style.cssText = 'width:150px;height:32px;display:block'; const q = cv.getContext('2d'); q.scale(dp,dp); q.globalAlpha = open ? 1 : .55; drawBase(q,3,2,144,'crown');
        bt.append(cv,mk('div','',open ? (on ? 'Crown: on' : 'Crown: pick') : 'Needs both golds')); bt.onclick = e=>{ e.stopPropagation(); if (!open) return; const kb = kbFoc; REC.pk = 'crown'; saveRec(); closeHelp(); openHelp(2); if (kb) refocus('[data-sk="crown"]'); }; two.appendChild(open ? liv(bt) : bt); }
      { const open = mwOpen(), on = mwNow(), bt = mk(open ? 'button' : 'div','display:flex;flex-direction:column;align-items:center;gap:2px;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 6px;font-family:'+A.font+';font-weight:700;font-size:11.5px;color:#015640;box-sizing:border-box;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)); bt.dataset.gp = 'ro-mw'; bt.dataset.open = open ? '1' : '0'; bt.dataset.on = on ? '1' : '0';
        const cv = document.createElement('canvas'), dp = window.devicePixelRatio||1; cv.width = 150*dp; cv.height = 32*dp; cv.style.cssText = 'width:150px;height:32px;display:block'; cv.dataset.gp = 'ro-mwpic'; const q = cv.getContext('2d'); q.scale(dp,dp); q.globalAlpha = open ? 1 : .55; q.fillStyle = '#9CC67A'; rrect(q,3,18,144,12,5); q.fill(); q.lineWidth = 2; q.strokeStyle = INK; q.stroke(); [18,42,66,108,132].forEach((x,i)=>flowerAt(q,x,26,5,MWC[i%4])); flyAt(q,88,11,6,'#E0655A',1);
        bt.append(cv,mk('div','',open ? (on ? 'Wildflower Meadow: on' : 'Wildflower Meadow: off') : 'Meadow: needs '+MW_NEED+' medal points')); if (open) { bt.onclick = e=>{ e.stopPropagation(); const kb = kbFoc; REC.mw = on ? 0 : 1; saveRec(); mwOn = mwNow(); bgP = null; closeHelp(); openHelp(2); if (kb) refocus('[data-gp="ro-mw"]'); }; liv(bt); } two.appendChild(bt); }
      { const open = nbOpen(), on = nbNow(), bt = mk(open ? 'button' : 'div','display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:5px 0 0;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:1px 6px;font-family:'+A.font+';font-weight:700;font-size:11.5px;color:#015640;box-sizing:border-box;text-align:left;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)); bt.dataset.gp = 'ro-nb'; bt.dataset.open = open ? '1' : '0'; bt.dataset.on = on ? '1' : '0';
        const cv = document.createElement('canvas'), dp = window.devicePixelRatio||1; cv.width = 64*dp; cv.height = 34*dp; cv.style.cssText = 'width:64px;height:34px;display:block;flex:none'; cv.dataset.gp = 'ro-nbpic'; const q = cv.getContext('2d'); q.scale(dp,dp); q.globalAlpha = open ? 1 : .55; q.save(); q.translate(0,3.5); q.scale(.5,.5); nestAt(q,36,60); q.restore(); birdAt(q,46,29,.9,-1,0); q.lineWidth = 2; q.strokeStyle = INK; q.beginPath(); q.moveTo(8,31.5); q.lineTo(60,31.5); q.stroke();
        bt.append(cv,mk('div','line-height:1.2',open ? (on ? 'The Nest Box: on. A bluebird lives beside your tower.' : 'The Nest Box: off') : 'The Nest Box: needs '+NB_NEED+' medal points')); if (open) { bt.onclick = e=>{ e.stopPropagation(); const kb = kbFoc; REC.nb = on ? 0 : 1; saveRec(); nbOn = nbNow(); closeHelp(); openHelp(2); if (kb) refocus('[data-gp="ro-nb"]'); }; liv(bt); } card.appendChild(bt); }
      { const d2 = mk('div','font-size:12px;line-height:1.3;margin:6px 0 3px'); d2.append(mk('b','','In the tower. '),document.createTextNode('The small medal at the bottom left shows the height of your next Tall Tower medal. The dots at the bottom right count your perfect drops: five earn a weed puller. The other bases are on the How to play page.')); card.appendChild(d2); }
      big('Ending early.','A paused tower has an End this tower button'+(TOUCH ? '' : ' (or the G key)')+'. Press it twice: the tower ends with the score it has, like any other ending.','ro-give');
    } else if (helpPage==1) { card.style.fontSize = '12px';
      const big = (hd,tx) => { const d = mk('div','font-size:12.5px;line-height:1.35;margin:0 0 6px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
      big('Field Check.','Practice for the tower. '+QN+' names come up, one at a time. '+(TOUCH ? 'Tap Native or Invasive' : 'Press Space or click Native, press R or click Invasive')+', then read about the plant or animal.');
      big('No clock.','Nothing is timed and nothing can be lost. Field Check gives no score and no tickets, and it does not change your tower records.');
      big('Reward.','A round with all '+QN+' right earns the Field Notebook base for your tower. Every name you meet goes into your field guide.');
      big('Second Look.','A name you get wrong goes on a list. When the list has a name on it, a Second Look button'+(TOUCH ? '' : ' (or the L key)')+' asks those names again. A right answer takes the name off. It changes no Field Check record.');
      if (!TOUCH) big('Keys.','H opens and closes this card. Tab walks its buttons and Enter presses the one with the ring.');
      card.appendChild(mk('div','font-size:12px;font-weight:700;margin:6px 0 3px','Your Field Check records on this device'));
      const qg = mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:5px');
      [['Best round',rn('qb')+' of '+QN],['Rounds played',rn('qg')],['Rounds with all right',rn('qp')]].forEach(r=>{ const d = mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:5px 2px;text-align:center'); const v = mk('div','font-size:15px;font-weight:700',String(r[1])); v.dataset.qrec = '1'; d.append(v,mk('div','font-size:10.5px;line-height:1.1',r[0])); qg.appendChild(d); });
      [['On your list',missList().length],['Put right',rn('xr')]].forEach(r=>{ const d = mk('div','background:#DDEEF2;border:1.5px solid '+INK+';border-radius:8px;padding:5px 2px;text-align:center'); const v = mk('div','font-size:15px;font-weight:700',String(r[1])); v.dataset.xrec = '1'; d.append(v,mk('div','font-size:10.5px;line-height:1.1',r[0])); qg.appendChild(d); }); card.appendChild(qg);
      const can = qOpen() && (mode=='q' || (state!='play' && !resumed));
      const note = mk('div','font-size:12.5px;line-height:1.35;margin:9px 0 0;text-align:center;font-weight:600', !qOpen() ? 'Locked. Field Check opens after '+NEED_Q+' tower games: '+Math.min(rn('g'),NEED_Q)+' of '+NEED_Q+' played.' : !can ? 'Finish the tower you have going first.' : mode=='q' ? 'You are in Field Check now.' : 'Field Check is open.'); note.dataset.gp = 'ro-qlock'; card.appendChild(note);
      const go = mk('button','display:block;margin:8px auto 4px;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:'+(can?'pointer':'default')+';background:#F6E3A1;color:#015640;opacity:'+(can?1:.5), mode=='q' ? 'Back to the tower' : 'Play Field Check'); go.dataset.gp = 'ro-qgo'; go.dataset.open = can ? '1' : '0';
      go.onclick = e=>{ e.stopPropagation(); if (!can) return; closeHelp(); swap(mode=='q' ? 'c' : 'q'); }; card.appendChild(can ? liv(go) : go); } else {
    line('Plant.','If the plant or animal sliding by is NATIVE, '+(TOUCH ? 'tap Plant or the board' : 'press Space or click')+' to drop it. A perfect drop scores +25 and keeps the tower wide.');
    line('Root out.','If it is INVASIVE, '+(TOUCH ? 'tap Root out' : 'press R')+' before it lands. Rooting out a native, or missing the tower, costs 1 health.');
    line('Corruption.','A landed invasive turns purple and spreads down. '+(TOUCH ? 'Tap Weed puller' : 'Press W')+' to clear it. '+MAXINF+' purple layers end the game.');
    line('Later.','From level 3 the colours are hidden (not on Easy). Every 20 layers the Kudzu King comes: root out invasives and land perfect drops to beat him.');
    line('Super seeds.','Root out 20 invasives or beat a King for 3 sure perfect drops.');
    line('Pause.',(TOUCH ? 'Tap the round button' : 'Press Enter or the round button')+'. The block slides in again when you go on.'+(TOUCH ? '' : ' H opens this card, Tab walks it.'));
    card.appendChild(mk('div','font-size:12px;font-weight:700;margin:4px 0 2px','Your records on this device'));
    const grid = mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:4px');
    [['Tallest tower',rn('bh')],['Best score',A.fmt(rn('bs'))],['Rooted out',rn('r')],['Kings beaten',rn('k')],['Games',rn('g')],['Perfect run',rn('pr')]].forEach(r=>{ const d = mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px;text-align:center'); const v = mk('div','font-size:13px;font-weight:700',String(r[1])); v.dataset.rec = r[0]=='Perfect run' ? 'pr' : '1'; d.append(v,mk('div','font-size:9.5px;line-height:1.1',r[0])); grid.appendChild(d); });
    card.appendChild(grid);
    const met = SPECIES.filter(s=>REC.seen[s.n]).length, gh = mk('div','font-size:12px;font-weight:700;margin:4px 0 2px','Field guide: '+met+' of '+SPECIES.length+' met (tap one to read about it)'); gh.dataset.gp = 'ro-met'; card.appendChild(gh);
    const fg = mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:3px'), fbox = mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 7px;margin-top:3px;font-size:10.5px;line-height:1.22;height:46px;box-sizing:border-box;overflow:hidden;color:'+INK); fbox.dataset.gp = 'ro-read';
    const pict = s => { const cv = document.createElement('canvas'), d = window.devicePixelRatio||1; cv.width = 38*d; cv.height = 38*d; cv.style.cssText = 'width:38px;height:38px;float:left;margin:0 7px 0 -2px'; cv.dataset.gp = 'ro-pict'; const q = cv.getContext('2d'); q.scale(d,d); q.beginPath(); q.arc(19,19,16.5,0,TAU); q.fillStyle = s.inv ? '#E6D3F0' : '#D9EBC6'; q.fill(); q.lineWidth = 2.5; q.strokeStyle = INK; q.stroke(); q.save(); q.translate(19,19); q.scale(1.45,1.45); drawIcon(q,s.k,0,0,INK); q.restore(); return cv; };
    const read = s => { fbox.textContent = ''; if (s) fbox.appendChild(pict(s)); if (!s) { fbox.textContent = met ? 'Tap a name above to read about it. Plants and animals you have not met yet show as question marks.' : 'Every plant and animal you meet in the game is kept here. Play a game to start your field guide.'; return; } fbox.append(mk('b','',s.n+' ('+(s.inv ? 'invasive' : 'native')+'). '),document.createTextNode(s.f)); };
    SPECIES.forEach((s,i)=>{ const known = !!REC.seen[s.n], bt = mk('button','border:1.5px solid '+INK+';border-radius:7px;background:'+(known ? (s.inv ? '#E6D3F0' : '#D9EBC6') : '#E4E0D0')+';padding:1px 3px;font-family:'+A.font+';font-weight:700;font-size:9.5px;line-height:1.15;color:'+INK+';cursor:'+(known?'pointer':'default')+';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:'+(known?1:.6), known ? (s.inv ? '! ' : '')+s.n : '? ? ?'); bt.dataset.sp = String(i); bt.dataset.known = known ? '1' : '0';
      bt.onclick = e=>{ e.stopPropagation(); if (known) read(s); }; fg.appendChild(known ? liv(bt) : bt); });
    card.append(fg,fbox); read(null);
    { const bh = mk('div','font-size:12px;font-weight:700;margin:4px 0 2px',skNow()=='crown' ? 'Your base: the Crown (it is on the Medals page)' : 'Your base (a taller tallest tower earns more)'); bh.dataset.gp = 'ro-baseh'; card.appendChild(bh); }
    const row = mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:4px'), now = skNow();
    SK.filter(s=>!s.cr).forEach(s=>{ const open = has(s), bt = mk('button','border:'+(now==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(now==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 0;font-family:'+A.font+';font-weight:700;font-size:10px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk = s.k; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'), d = window.devicePixelRatio||1; cv.width = 80*d; cv.height = 31*d; cv.style.cssText = 'width:80px;height:31px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(d,d); q.globalAlpha = open ? 1 : .5; q.save(); q.translate(3,1.5); q.scale(.74,1); drawBase(q,0,0,100,s.k); q.restore();
      bt.append(cv,mk('div','',s.n),mk('div','font-weight:500;font-size:9.5px',open?(now==s.k?'On':'Pick'):s.m?'Field Check':'Height '+s.need)); bt.onclick = e=>{ e.stopPropagation(); if (!open) return; const kb = kbFoc; REC.pk = s.k; saveRec(); closeHelp(); openHelp(0); if (kb) refocus('[data-sk="'+s.k+'"]'); }; row.appendChild(open ? liv(bt) : bt); });
    card.appendChild(row); }
    const ok = mk('button','display:block;margin:3px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp = 'ro-ok'; ok.onclick = closeHelp; card.appendChild(liv(ok));
    helpEl.appendChild(card); wrap.appendChild(helpEl);
    // 50f: a tap on the board that opens the card must not also press the card button that comes up under the finger: the card takes no pointer until that press is over
    if (pressing) { const me = helpEl; me.style.pointerEvents = 'none'; const on = () => { me.style.pointerEvents = ''; window.removeEventListener('pointerup',up); window.removeEventListener('pointercancel',up); }, up = () => setTimeout(on,80); window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up); setTimeout(on,700); } };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key=='Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const Ls = helpEl ? [...helpEl.querySelectorAll('[data-live]')] : []; if (!Ls.length) return; const i = Ls.indexOf(document.activeElement); kbFoc = true; Ls[i < 0 ? (e.shiftKey ? Ls.length-1 : 0) : (i+(e.shiftKey ? -1 : 1)+Ls.length)%Ls.length].focus(); return; }
    if ((e.key=='Enter' || e.key==' ') && kbFoc) { const a = document.activeElement; if (a && helpEl && helpEl.contains(a) && a.dataset.live) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) a.click(); return; } }
    if (e.key=='Escape' || e.key=='Enter' || e.key==' ' || e.key=='h' || e.key=='H') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown',helpKey,true);
  mdFill(); reset();
  // a saved tower: checked before it is used; one that cannot be read is left in the save untouched
  { const R = api.resume; if (R && R.layers != null) { const num = v => typeof v=='number' && v===v && Math.abs(v) < 1e12, okL = Array.isArray(R.layers) && R.layers.length >= 1 && R.layers.length < 5000 && R.layers.every((l,i)=>l && num(l.x) && num(l.w) && l.w > 0 && (i==0 || (Number.isInteger(l.sp) && l.sp >= 0 && l.sp < SPECIES.length)));
      if (okL && num(R.score) && num(R.health) && R.health > 0 && num(R.pulls)) { layers = R.layers.map(l=>({x:l.x,w:l.w,sp:l.sp,inf:l.inf?1:0})); score = R.score; health = R.health; pulls = R.pulls; perfects = R.perfects||0; rooted = R.rooted||0; seen = (R.seen && typeof R.seen=='object') ? R.seen : {}; seeds = num(R.seeds) && R.seeds > 0 ? Math.floor(R.seeds) : 0;
        if (R.boss && num(R.boss.hp) && R.boss.hp > 0 && num(R.boss.max) && num(R.boss.t)) boss = {hp:R.boss.hp, max:Math.max(R.boss.hp,R.boss.max), t:Math.max(1,R.boss.t)};
        camY = Math.max(0,(layers.length-SHOWN)*LH); api.score(score); spawn(); resumed = true; paintBtns(); }
      else { badSnap = R; console.error('[save] rootout: saved tower not readable, left untouched'); } } }
  const pd = e => { if (e.isPrimary === false || (e.pointerType=='mouse' && e.button)) return; e.preventDefault(); const r = c.getBoundingClientRect(); pressing = true; try { press({x:(e.clientX-r.left)*w/r.width, y:(e.clientY-r.top)*h/r.height}); } finally { pressing = false; } };
  c.addEventListener('pointerdown',pd);
  const offK = A.keys(e=>{ if (helpOpen) return false; const k = e.key.length==1 ? e.key.toLowerCase() : e.key; if (e.repeat) return (k==' ' || k=='ArrowDown') ? undefined : false;
    if (k=='Enter' && mode=='c' && state=='play') { if (paused) resume(); else pause(); }
    else if (k==' ' || k=='ArrowDown' || k=='Enter') press(null);
    else if (k=='r' || k=='x') root(); else if (k=='p' || k=='w') pull(); else if (k=='l' && mode=='c') toggleList(); else if (k=='l' && mode=='q') xbPress(); else if (k=='g') { if (!givePress()) return false; } else if (k=='h') { if (canHelp()) openHelp(); else return false; } else return false; });
  const onBlur = () => { pause(); }, onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur',onBlur); document.addEventListener('visibilitychange',onVis);
  const offL = A.loop(dt=>{ A.mood(() => ({danger: false, boss: !!(boss && boss.hp>0)})); t += dt; if (overT > 0) { overT -= dt; if (overT <= 0) paintBtns(); } shT = Math.max(0,shT-dt); landT = Math.max(0,landT-dt); bossHit = Math.max(0,bossHit-dt);
    parts.forEach(p=>{ p.life -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 420*dt; }); parts = parts.filter(p=>p.life>0); pops.forEach(p=>p.t-=dt); pops = pops.filter(p=>p.t>0); frags.forEach(f=>{ f.t -= dt; f.vy += 900*dt; f.y += f.vy*dt; }); frags = frags.filter(f=>f.t>0); layers.forEach(l=>{ if (l.pt > 0) l.pt -= dt; });
    if (padT > 0) padT -= dt; if (qT > 0) qT -= dt; if (endArm > 0) endArm -= dt; if (hopT > 0) hopT -= dt;
    if (mode=='q') { drawQ(); return; } if (state=='play' && !paused) tick(dt); draw(); });
  const snapFn = ()=> (badSnap && !fresh) ? badSnap : (state=='play' || (state=='ready' && resumed)) ? {layers:layers.map(l=>({x:l.x,w:l.w,sp:l.sp,inf:l.inf})), score, health, pulls, perfects, rooted, seen, seeds, boss: boss ? {hp:boss.hp,max:boss.max,t:boss.t} : null} : null;
  api.snap && api.snap(snapFn);
  A._dbg = A._dbg || {}; A._dbg.rootout = { gp:()=>({state,H:layers.length-1,layers:layers.map(l=>({x:l.x,w:l.w,sp:l.sp,inf:l.inf})),score,health,pulls,seeds,perfects,rooted,boss:boss?{hp:boss.hp,max:boss.max,t:boss.t}:null,cur:cur?{sp:cur.sp,n:SPECIES[cur.sp].n,inv:SPECIES[cur.sp].inv,x:cur.x,w:cur.w,fall:!!cur.fall}:null,overT,shT,helpOpen,HB,LB:listBox(),touch:TOUCH,rec:REC,recBad,skin:skNow(),newSk,why,pops:pops.map(q=>q.txt),parts:parts.length,frags:frags.length,banner:banner&&banner.t>0?[banner.txt,banner.sub]:null,bad:!!badSnap,showList,camY,topY:topY(),view:view(),btns:[plantB.textContent,rootB.textContent,pullB.textContent],MAXINF,BASEW,level:level(),tags:tagsVisible(),mode,paused,padT,qs,qi,qRight,qMarks:qMarks.slice(),qAns,qT,qSk,qList:qList.map(i=>({i,n:SPECIES[i].n,inv:SPECIES[i].inv})),helpPage,qOpen:qOpen(),showMB:showMB(),MB,PB,QA,QB,QN,NEED_Q,factTxt:fact.textContent,XB,showXB:showXB(),qKind,qLen,qRun,kbFoc,miss:missList().map(i=>SPECIES[i].n),TMED,QMED,medT:medT(),medQ:medQ(),crown:crownOpen(),newMed,qMed,medLineT:medLine('t'),medLineQ:medLine('q'),MDS,md:MDS.map(e=>mdOf(e)),md0:Object.assign({},md0),pts0,mpts:mPts(),MW_NEED,mwOpen:mwOpen(),mwOn,mwNew,newMds:newMds.slice(),newsLine:newsLine(),gaveUp,canGive:canGive(),endArm,showGP:showGP(),bq:bq.map(b=>b.txt),NB_NEED,NBX,nbOpen:nbOpen(),nbOn,nbNew,hopT,run,pr0}),
    give:()=>givePress(), quiet:()=>{ mdFill(); newMds = []; mwNew = false; nbNew = false; }, art:{flowerAt,flyAt,nestAt,birdAt},
    help:pg=>openHelp(pg), pause:()=>pause(), resume:()=>resume(), blur:()=>onBlur(), swap:m=>swap(m), mb:()=>mbPress(), pick:v=>qPick(v), next:()=>qNext(), xb:()=>xbPress(), snapNow:()=>snapFn(), fact:i=>{ showFact(SPECIES[i],'It took root!',false); return [fact.scrollHeight,fact.clientHeight,wrap.offsetHeight]; }, press:()=>press(null), root:()=>root(), pull:()=>pull(), land:()=>{ if (cur && !cur.fall) { cur.fall = {y:9999}; } },
    set:o=>{ if (o.padT != null) padT = o.padT; if (o.camY != null) camY = o.camY; if (o.qT != null) qT = o.qT; if (o.rec) { Object.assign(REC,o.rec); saveRec(); } if (o.sp != null && cur) cur.sp = o.sp; if (o.x != null && cur) cur.x = o.x; if (o.speed != null && cur) cur.speed = o.speed; if (o.health != null) health = o.health; if (o.pulls != null) { pulls = o.pulls; paintBtns(); } if (o.seeds != null) seeds = o.seeds; if (o.perfects != null) perfects = o.perfects; if (o.overT != null) overT = o.overT; if (o.spreadT != null) spreadT = o.spreadT; if (o.boss !== undefined) boss = o.boss; if (o.layers) layers = o.layers; if (o.score != null) { score = o.score; api.score(score); } } };
  return () => { stat(api,'rootHeight',layers.length-1); offK(); offL(); window.removeEventListener('keydown',helpKey,true); c.removeEventListener('pointerdown',pd); window.removeEventListener('blur',onBlur); document.removeEventListener('visibilitychange',onVis); closeHelp(); saveRec(); if (A._dbg) delete A._dbg.rootout; };
}});
})();
