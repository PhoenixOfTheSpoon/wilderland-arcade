// Wilderland Arcade · GAMES PACK 2 — Trail Runner, Pine Pinball, Fishing Hole, Beat Hopper, Mossy Leap, Pinecone Rally, Bubble Pop.
// All original. Keyboard + touch, Easy/Normal/Hard via A.D, Workshop upgrades via A.U, Learn mode "answer for a second chance" via A.quiz.
(function(){
const A = window.Arcade, C = A.C, TAU = Math.PI*2;
const rr = (g,x,y,w,h,r) => { g.beginPath(); if (g.roundRect) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); };
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const pt = (c, e, w, h) => { const r = c.getBoundingClientRect(); return {x:(e.clientX-r.left)*w/r.width, y:(e.clientY-r.top)*h/r.height}; };
const low = () => !!A.lowFx;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
// Learn mode: answer a question for a second chance (otherwise run `no`). Returns true while the quiz is open.
const learn2 = (host, api, title, yes, no) => { if (!A.learnOn || !A.learnOn()) { no(); return false; } A.quiz(host, title, ok => { try { api.edu && api.edu(ok); } catch(e){} ok ? yes() : no(); }); return true; };
const keysDown = () => { const k = {}; const d = e => { k[e.key] = true; }, u = e => { k[e.key] = false; if (e.key.length == 1) k[e.key.toLowerCase()] = k[e.key.toUpperCase()] = false; }; const bl = () => { for (const q in k) k[q] = false; }; window.addEventListener('keydown', d); window.addEventListener('keyup', u); window.addEventListener('blur', bl); return {k, off:() => { window.removeEventListener('keydown', d); window.removeEventListener('keyup', u); window.removeEventListener('blur', bl); }}; };
const sky = (g, w, h, a, b) => { const gr = g.createLinearGradient(0,0,0,h); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle = gr; g.fillRect(0,0,w,h); };

// =====================================================================================================
// TRAIL RUNNER — endless forest run. Jump (and double jump) over logs and rocks, duck under branches.
// =====================================================================================================
A.register('runner', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 40h (Games Polish, lap 1): the canvas sits in a centred wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:560px;height:320px;margin:0 auto'; wrap.dataset.gp = 'tr-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 560, 320); c.style.touchAction = 'none';
  const GROUND = h - 50, GRAV = 1500; let st = 'ready', p, obs, items, speed, dist, score, acorns, lives, t = 0, spawnT = 0, quiz = false, duck = false, hills = [], nextAt = 0, jumpBuf = 0;
  // Fairness: the top speed is capped, and obstacles are spaced by distance so there is always time to land and react.
  const MAXS = () => A.D(380, 430, 480), START = () => A.D(230, 270, 310), JV = () => 560 * (1 + .04*A.U('spring')), AIR = () => 2*JV()/GRAV;
  const REACT = () => A.D(.6, .48, .4);   // seconds of reaction time guaranteed between patterns
  const intensity = () => Math.max(0, Math.floor((dist - 6000) / 4000));   // grows after you've run a while (mostly once top speed is reached)
  for (let i = 0; i < 6; i++) hills.push({x:i*120, h:40 + Math.random()*50});
  // ---- 40h: feel, drawn art, records, coats, the card. Nothing below changes a rule, a hitbox or the score. ----
  const INK = (A.HS && A.HS.INK) || '#2B2118', HB = {x:w/2 - 62, y:262, w:124, h:32}, PX = 90;
  let overT = 0, shT = 0, flashT = 0, pops = [], parts = [], ban = null, banQ = [], helpOpen = false, helpEl = null, sawTouch = false, air = false, kDuck = false, kJump = false, dbgDuck = false;
  let pend = null, badSnap = null, nextMark = 500, stage = 0, duskT = 0, nightT = 0, topSaid = false, newBest = false, newCoat = '', runHits = 0;
  // ---- 42r (Games Polish, lap 2): a pause, and ACORN HUNT, a second game with its own records. Trail Runner's own rules are untouched. ----
  const HN = {x:w/2 + 6, y:262, w:124, h:32}, PB = {x:180, y:22, r:14}, HUNT_T = 60, HUNT_S = 330, HUNT_NEED = 3, FROST_NEED = 150;
  let mode = 'run', paused = false, pauseT = 0, readyT = 0, hT = 0, slowT = 0, hGold = 0, hNew = false, hCoat = false, helpTab = 'help';
  // ---- 44r (Games Polish, lap 3): CREEK DASH, a third game with its own records (a stopwatch over 1,500 m; it pays nothing and is never saved),
  // a jump pressed during READY is kept, Tab walks the card. Trail Runner's and Acorn Hunt's own rules are untouched. ----
  const HD = {x:354, y:262, w:124, h:32}, DASH_M = 1500, DASH_NEED = 2, RIVER_NEED = 3, D0 = 300, DMAX = 470;
  let dT = 0, dSp = D0, dFe = 0, dNew = false, dCoat = false, dHits = 0, dCs = 0, readyJ = false;
  const tf = cs => (cs/100).toFixed(2) + ' s';
  const fingers = new Map();   // every finger is its own press: 'd' ducks, 'j' jumped
  try { sawTouch = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches); } catch (e) {}
  const DAWN_NEED = 3, DAY2 = 20270103;   /* 50t: the Dawn coat's three-star days; the first date whose daily trail uses the three new layouts */
  const SK = [{k:'rust', n:'Rust', need:0, a:'#C8742C', b:'#8D5B1D'}, {k:'moss', n:'Moss', need:5000, a:'#7C9A4E', b:'#4F6B33'}, {k:'dusk', n:'Dusk blue', need:25000, a:'#6F86A8', b:'#465C7C'}, {k:'gold', n:'Gold star', need:80000, a:'#E3B23C', b:'#A87A1E'}, {k:'frost', n:'Frost', hn:FROST_NEED, a:'#DCE6EA', b:'#8FA6B5'}, {k:'river', n:'River', dn:RIVER_NEED, a:'#5E9C9A', b:'#3C6E6C'}, {k:'dawn', n:'Dawn', y3:DAWN_NEED, a:'#F2B8A0', b:'#B9785E'}, {k:'ember', n:'Ember', mp:5, a:'#B5482E', b:'#7A2A1C'}];   /* 46f: Ember is earned with medal points and stays LAST */
  const has = e => e.mp ? mPts() >= e.mp : e.y3 ? rn('y3') >= e.y3 : e.dn ? rn('dg') >= e.dn : e.hn ? rn('ha') >= e.hn : rn('td') >= e.need;   // the Frost coat is earned in Acorn Hunt, the others by metres run
  // records on this device: they only ever go up; a file that cannot be read is never written over
  let REC = {}, recBad = false;
  try { const raw = localStorage.getItem('wl-runner-rec'); if (raw != null) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch (e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return isFinite(v) && v > 0 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-runner-rec', JSON.stringify(REC)); } catch (e) {} };
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && has(e) ? e : SK[0]; };
  const metres = () => Math.floor((dist || 0)/10);
  // ---- 46f (Games Polish, lap 4): bronze, silver and gold MEDALS in the three games, worked out each time from records that already exist
  // (so old bests count and no medal is stored), a Medals page, the Ember coat for 5 medal points, and a pale runner in Creek Dash that
  // shows your fastest dash (new record field `ds`: its time at every 100 m). Medals pay nothing. No rule, speed, hitbox or score changed. ----
  const MED = [{k:'r', n:'Trail Runner', rec:'bs', lim:[1500, 5000, 12000], u:' points'}, {k:'h', n:'Acorn Hunt', rec:'hb', lim:[80, 140, 200], u:' acorns'}, {k:'d', n:'Creek Dash', rec:'db', lim:[5200, 4400, 3800], lo:1}];   /* the dash is in hundredths of a second: lower is better */
  const MN = ['', 'bronze', 'silver', 'gold'], MC = [['#DAD5C2', '#9A9484'], ['#C98A4E', '#8A5626'], ['#C9CED2', '#858C92'], ['#F0C544', '#A87A1E']], EMBER_NEED = 5;
  const tierOf = (e, v) => { let m = 0; if (v > 0) e.lim.forEach((L, i) => { if (e.lo ? v <= L : v >= L) m = i + 1; }); return m; };
  const medalOf = e => recBad ? 0 : tierOf(e, rn(e.rec)), mPts = () => MED.reduce((n, e) => n + medalOf(e), 0);
  const fmtN = n => Math.floor(n).toLocaleString('en-US'), limTxt = (e, i) => e.lo ? tf(e.lim[i]) + ' or less' : fmtN(e.lim[i]) + e.u;   /* written in full: 12,000, not 12.0K */
  const medNow = () => MED[mode == 'hunt' ? 1 : mode == 'dash' ? 2 : 0];
  const medLine = e => { if (recBad) return ''; const m = medalOf(e); return m >= 3 ? 'You hold the gold medal in ' + e.n + '.' : 'Next: the ' + MN[m + 1] + ' medal, ' + limTxt(e, m) + '.'; };
  let newMd = 0, emberNew = false, medSaid = 0, dSpl = [], dGh = null;
  const medTone = () => { A.tone(784, .1, 'triangle', .05, .35); A.tone(1047, .16, 'triangle', .05, .47); };
  // called after a record moved; m0 and p0 are the medal and the medal points from before. Returns the new medal or 0.
  const gotMedal = (e, m0, p0) => { const m = medalOf(e); if (m <= m0) return 0; newMd = m; medTone(); if (p0 < EMBER_NEED && mPts() >= EMBER_NEED) { emberNew = true; REC.sk = 'ember'; } return m; };
  const ghOk = a => Array.isArray(a) && a.length == 15 && a.every((v, i) => typeof v == 'number' && isFinite(v) && v > 0 && (i == 0 || v >= a[i - 1]));
  // how far the pale runner is (in trail pixels) after T hundredths of a second
  const ghAt = T => { if (!dGh) return 0; let i = 0; while (i < 15 && dGh[i] <= T) i++; if (i >= 15) return DASH_M*10; const a = i ? dGh[i - 1] : 0, b = dGh[i]; return (i + (b > a ? (T - a)/(b - a) : 0))*1000; };
  // ---- 48j (Games Polish, lap 5): THE DAILY TRAIL, a fourth game (1,000 m laid out new every day from the date, three stars, its own records;
  // it pays nothing and is never saved), Q pauses, L or a button leaves a paused hunt, dash or daily trail (asked twice, nothing counted),
  // I opens the card, a small next-medal pill under the score, banners wait in a longer line without repeats. No old rule, speed or score changed. ----
  const HY = {x:416, y:262, w:124, h:32}, LB = {x:w/2 - 95, y:204, w:190, h:32}, DAY_M = 1000, DAY_S = 340, DAY_NEED = 1;
  let yN = 0, yHits = 0, yStars = 0, yNewS = false, yDay = 0, dayFix = 0, sureT = 0;
  const dayNo = () => { if (dayFix) return dayFix; const d = new Date(); return d.getFullYear()*10000 + (d.getMonth() + 1)*100 + d.getDate(); };   /* the player's own date: 20261228 */
  const rng = s0 => { let s = s0 | 0; return () => { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0)/4294967296; }; };
  const dayOpen = () => rn('dg') >= DAY_NEED, yToday = () => rn('yd') == dayNo() ? Math.min(3, rn('ys')) : 0;
  const modeLen = () => mode == 'day' ? DAY_M : DASH_M;
  // ---- 50t (Games Polish, lap 6): the medal line of every start and end screen is a button (it opens the Medals page, or the Daily Trail page),
  // the Daily Trail counts days in a row (new record fields `yk`, and the longest in `yx`), has three more layouts from 3 January 2027 on
  // (a hedgehog, a mud puddle, a hedgehog and then a hanging log) and earns the Dawn coat with 3 three-star days. No old rule, speed or score changed. ----
  let ML = null, yCoat = false, yHalf = false;
  const dayBefore = n => { const d = new Date(Math.floor(n/10000), Math.floor(n/100) % 100 - 1, n % 100 - 1); return d.getFullYear()*10000 + (d.getMonth() + 1)*100 + d.getDate(); };
  // the days in a row that still count today: the last finished day is today or yesterday
  const yRow = () => { const yd = rn('yd'), t0 = dayNo(); return yd && (yd == t0 || yd == dayBefore(t0)) ? Math.max(1, rn('yk')) : 0; };
  const yBest = () => Math.max(rn('yx'), yRow());
  const inML = q => !!ML && q.x >= ML.x - 5 && q.x <= ML.x + ML.w + 5 && q.y >= ML.y - 5 && q.y <= ML.y + ML.h + 5;
  // the whole trail is laid out at the start from the date, so it is the same every time you run it today
  const dayStart = () => { p = {y:GROUND, vy:0, jumps:0, inv:0}; obs = []; items = []; speed = DAY_S; dist = 0; score = 0; acorns = 0; lives = 1; nextAt = 1e12; jumpBuf = 0; slowT = 0; yHits = 0; yStars = 0; yNewS = false; yCoat = false; yHalf = false; newMd = 0; emberNew = false; yDay = dayNo();
    const R = rng(yDay), G = GROUND, T = AIR(), J = DAY_S*T; let X = PX + 700;
    const ac = (x, y) => items.push({x, y}), arc = cx => [.2, .35, .5, .65, .8].forEach(f => { const tt = f*T; ac(cx - J/2 + DAY_S*tt, G - 22 - (JV()*tt - GRAV/2*tt*tt)); }), row = (x0, n) => { for (let i = 0; i < n; i++) ac(x0 + i*30, G - 20); };
    const hog = cx => obs.push({x:Math.round(cx - 13 + 40*(cx - PX)/DAY_S), y:G, w:26, h:20, k:'hog', vx:40});   /* it starts further off, so that it is at cx when the runner is */
    while (X < PX + DAY_M*10 - 620) { const r = Math.floor(R()*(yDay >= DAY2 ? 11 : 8)); let len = 60;   /* 50t: older dates keep their eight layouts */
      if (r == 0) { obs.push({x:X, y:G, w:34, h:26, k:'log'}); arc(X + 17); len = 34; }
      else if (r == 1) { obs.push({x:X, y:G, w:30, h:38, k:'rock'}); arc(X + 15); len = 30; }
      else if (r == 2) { obs.push({x:X, y:G - 28, w:60, h:18, k:'branch'}); row(X - 15, 4); }                                    // duck for a row under a hanging log
      else if (r == 3) { obs.push({x:X, y:G - 28, w:30, h:18, k:'bird'}); row(X - 30, 4); len = 30; }
      else if (r == 4) { obs.push({x:X, y:G, w:84, h:8, k:'creek'}); arc(X + 42); len = 84; }
      else if (r == 5) { obs.push({x:X, y:G, w:32, h:58, k:'rock'}); arc(X + 16); len = 32; }
      else if (r == 6) { row(X, 6); len = 150; }                                                                               // a breather
      else if (r == 7) { obs.push({x:X, y:G, w:34, h:26, k:'log'}); arc(X + 17); const bx = Math.round(X + 17 + J/2 + DAY_S*.5); obs.push({x:bx, y:G - 28, w:60, h:18, k:'branch'}); row(bx - 15, 4); len = bx + 60 - X; }   // jump, then duck
      else if (r == 8) { hog(X + 13); arc(X + 13); len = 26; }                                                                 // 50t: a hedgehog walks your way; it is under the arc when you get there
      else if (r == 9) { obs.push({x:X, y:G, w:110, h:8, k:'mud'}); arc(X + 55); len = 110; }                                   // 50t: a mud puddle
      else { hog(X + 13); arc(X + 13); const bx = Math.round(X + 13 + J/2 + DAY_S*.5); obs.push({x:bx, y:G - 28, w:60, h:18, k:'branch'}); row(bx - 15, 4); len = bx + 60 - X; }   // 50t: a hedgehog, then duck
      X += len + J + 170 + Math.floor(R()*120); }
    yN = items.length; mode = 'day'; st = 'play'; paused = false; readyT = .8; readyJ = false; sureT = 0; pops = []; parts = []; banQ = []; ban = null; air = false; stage = 0; newBest = false; newCoat = ''; say('TODAY: ' + yN + ' ACORNS'); };
  const yBump = (txt, col) => { slowT = 1; yHits++; A.sfx('bad'); if (!low()) shT = .2; pop(PX + 4, p.y - 58, txt, col); burst(PX, p.y - 12, col, 7, 60); };
  const dayStep = dt => { const G = GROUND, ph = duck && p.y >= G ? 22 : 42;
    for (const o of obs) { o.x -= (speed + (o.vx || 0))*dt; if (o.x > PX + 40) continue;
      if (o.k == 'creek' || o.k == 'mud') { if (!o.said && p.y >= G && o.x + 8 < PX + 4 && o.x + o.w - 8 > PX - 4) { o.said = 1; if (o.k == 'mud') yBump('MUD!', '#D9B27A'); else yBump('SPLASH!', '#BFE0E6'); } }
      else if (p.inv <= 0 && o.x + 4 < PX + 10 && o.x + o.w - 4 > PX - 10 && p.y - ph < o.y - 3 && p.y > o.y - o.h + 4) { p.inv = 1; yBump('OOPS!', '#F3B6A6'); } }
    for (const it of items) { it.x -= speed*dt; if (Math.abs(it.x - PX) < 18 && Math.abs(it.y - (p.y - 22)) < 26 + 6*A.U('magnet')) { pop(PX + 14, it.y - 8, '+1', '#F6D45A'); burst(PX + 6, it.y, '#F6D45A', 4, 50); it.x = -999; acorns++; A.sfx('coin'); } }
    obs = obs.filter(o => o.x > -130); items = items.filter(it => it.x > -20); score = acorns;
    if (!yHalf && dist >= DAY_M*5) { yHalf = true; const left = items.filter(it => it.x > PX - 18).length, clean = yHits == 0 && acorns >= yN - left; say(clean ? 'HALF WAY: PERFECT SO FAR' : 'HALF WAY'); A.tone(660, .07, 'triangle', .04); if (clean) A.tone(990, .09, 'triangle', .04, .08); }   /* 50t: said once at 500 m; perfect = no stumble and no acorn left behind */
    if (dist >= DAY_M*10) dayEnd(); };
  // stars: 1 for the gate, 2 with one stumble at most, 3 with every acorn and no stumble. `ys` and `ya` belong to the day in `yd`; `yn`, `y3`, `yg` only go up.
  const dayEnd = () => { st = 'over'; overT = .7; kJump = false; fingers.clear(); yStars = yHits == 0 && acorns >= yN ? 3 : yHits <= 1 ? 2 : 1; for (let i = 0; i < yStars; i++) A.tone(660 + i*220, .1, 'triangle', .05, i*.11); if (yStars == 3) burst(PX, GROUND - 30, '#F6D45A', 12, 80); if (A.immortal || recBad) return;
    const same = rn('yd') == yDay, s0 = same ? Math.min(3, rn('ys')) : 0, a0 = same ? rn('ya') : 0, hadD = rn('y3') >= DAWN_NEED, before = skNow().k;
    if (!same) { REC.yk = rn('yd') == dayBefore(yDay) ? Math.max(1, rn('yk')) + 1 : 1; REC.yx = Math.max(rn('yx'), REC.yk); REC.yn = rn('yn') + 1; REC.yd = yDay; }   /* 50t: `yk` days in a row (it starts again after a missed day, by design), `yx` the longest (only up) */
    yNewS = yStars > s0; if (yStars == 3 && s0 < 3) REC.y3 = rn('y3') + 1; if (!hadD && rn('y3') >= DAWN_NEED) { yCoat = true; if (REC.sk == null || REC.sk == before) REC.sk = 'dawn'; } REC.ys = Math.max(s0, yStars); REC.ya = Math.max(a0, acorns); REC.yg = rn('yg') + 1; saveRec(); };
  const hyPress = () => { if (__skip || helpOpen || st == 'play' || st == 'quiz' || (st == 'over' && overT > 0)) return; if (mode == 'day') { leave(); return; } if (!dayOpen()) { openHelp('day'); return; } dayStart(); };
  // leave a paused hunt, dash or daily trail: asked twice, and nothing is counted
  const quit = () => { if (st != 'play' || !paused || pauseT > 0 || mode == 'run') return; if (sureT <= 0) { sureT = 3; A.tone(330, .06, 'triangle', .03); return; } sureT = 0; paused = false; leave(); };
  const say = s => { if ((ban && ban.txt == s) || banQ.includes(s)) return; banQ.push(s); if (banQ.length > 8) banQ.shift(); };   /* 48j: eight wait in line (the oldest fell out after three), none twice */
  const pop = (x, y, txt, col) => { pops.push({x, y, txt, col:col || '#FBF7EE', t:.8}); if (pops.length > 8) pops.shift(); };
  const burst = (x, y, col, n, up) => { if (low()) return; for (let i = 0; i < n; i++) parts.push({x, y, vx:(Math.random() - .7)*120, vy:-(up || 40) - Math.random()*60, t:.3 + Math.random()*.2, c:col}); if (parts.length > 60) parts.splice(0, parts.length - 60); };
  const syncRun = () => { nextMark = (Math.floor(metres()/500) + 1)*500; stage = Math.floor(metres()/1500) % 3; topSaid = speed >= MAXS() - .5; medSaid = Math.max(tierOf(MED[0], score), medalOf(MED[0])); };
  const reset = () => { if (__skip) { __skip = false; return; } p = {y:GROUND, vy:0, jumps:0, inv:0}; obs = []; items = []; speed = START(); dist = 0; score = 0; acorns = 0; lives = A.lives(1 + A.U('life')); nextAt = 500; jumpBuf = 0; api.score(0); };
  const jump = () => { if (st != 'play') { if (st != 'quiz') { if (mode == 'hunt') { huntStart(); return; } if (mode == 'dash') { dashStart(); return; } if (mode == 'day') { dayStart(); return; } reset(); st = 'play'; paused = false; readyT = 0; pend = null; badSnap = null; newBest = false; newCoat = ''; newMd = 0; emberNew = false; runHits = 0; pops = []; parts = []; banQ = []; ban = null; air = p.y < GROUND - .5; syncRun(); } return; } const maxJ = 2 + (A.U('double') ? 1 : 0); if (p.jumps < maxJ) { p.vy = -JV(); p.jumps++; A.tone(520 + p.jumps*120,.06,'triangle',.04); burst(PX - 4, p.y, 'rgba(251,247,238,.85)', p.jumps == 1 ? 3 : 5, 10); } else jumpBuf = .15; };   // a press just before landing still counts
  // a fresh key press or finger: it never starts a run under the card, during a question or in the first 0.7 s of the end screen
  const press = () => { if (helpOpen || st == 'quiz') return; if (st == 'over' && overT > 0) return; if (paused) { unpause(); return; } if (st == 'play' && readyT > 0) { readyJ = true; return; } jump(); };   /* 44r: a jump pressed during READY is kept */
  // the pause: the round button, leaving the window or a hidden tab. A paused run of Trail Runner is still the saved run.
  const pause = () => { if (st != 'play' || paused) return; paused = true; sureT = 0; pauseT = .35; readyT = 0; readyJ = false; kJump = false; kDuck = false; fingers.clear(); };
  const unpause = () => { if (!paused || pauseT > 0) return; paused = false; sureT = 0; readyT = .6; A.tone(520, .05, 'triangle', .03); };
  // ACORN HUNT: 60 seconds at one fixed speed, nothing costs a heart (a bump or mud only slows the trail), the count of acorns is the result.
  // It pays no points, tickets or stats, has no Learning question and is never saved.
  const huntStart = () => { p = {y:GROUND, vy:0, jumps:0, inv:0}; obs = []; items = []; speed = HUNT_S; dist = 0; score = 0; acorns = 0; lives = 1; nextAt = 700; jumpBuf = 0; hT = HUNT_T; slowT = 0; hGold = 0; hNew = false; hCoat = false; newMd = 0; emberNew = false;
    mode = 'hunt'; st = 'play'; paused = false; readyT = 0; pops = []; parts = []; banQ = []; ban = null; air = false; stage = 0; newBest = false; newCoat = ''; say('60 SECONDS: GET ACORNS'); };
  const huntEnd = () => { hT = 0; st = 'over'; overT = .7; kJump = false; fingers.clear(); A.tone(660, .09, 'triangle', .05); A.tone(880, .09, 'triangle', .05, .1); A.tone(1100, .14, 'triangle', .05, .2); if (A.immortal) return;
    const hadF = rn('ha') >= FROST_NEED, before = skNow().k, m0 = medalOf(MED[1]), p0 = mPts(); hNew = acorns > rn('hb') && rn('hg') > 0; REC.hg = rn('hg') + 1; REC.hb = Math.max(rn('hb'), acorns); REC.ha = rn('ha') + acorns;
    if (!hadF && rn('ha') >= FROST_NEED) { hCoat = true; if (REC.sk == null || REC.sk == before) REC.sk = 'frost'; } gotMedal(MED[1], m0, p0); saveRec(); };
  const huntOpen = () => rn('g') >= HUNT_NEED;
  // the second button of the start and end screens (and H): into Acorn Hunt, or back to Trail Runner. Never over a waiting saved run.
  const hnPress = () => { if (__skip || helpOpen || st == 'play' || st == 'quiz' || (st == 'over' && overT > 0)) return; if (mode == 'hunt') { leave(); return; } if (!huntOpen()) { openHelp('hunt'); return; } huntStart(); };
  const leave = () => { newMd = 0; emberNew = false; mode = 'run'; st = 'ready'; score = 0; acorns = 0; dist = 0; obs = []; items = []; p = {y:GROUND, vy:0, jumps:0, inv:0}; stage = 0; };
  // CREEK DASH (44r): 1,500 m against a stopwatch. The trail speeds up by itself and with every feather; a bump or a splash only costs speed.
  // Like the hunt it pays no points, tickets or stats, has no Learning question and is never saved.
  const dashOpen = () => rn('hg') >= DASH_NEED;
  const dashStart = () => { p = {y:GROUND, vy:0, jumps:0, inv:0}; obs = []; items = []; dSp = D0; speed = D0; dist = 0; score = 0; acorns = 0; lives = 1; nextAt = 900; jumpBuf = 0; dT = 0; dCs = 0; slowT = 0; dFe = 0; dNew = false; dCoat = false; dHits = 0; newMd = 0; emberNew = false; dSpl = []; dGh = !recBad && ghOk(REC.ds) ? REC.ds.slice() : null;
    mode = 'dash'; st = 'play'; paused = false; readyT = .8; readyJ = false; pops = []; parts = []; banQ = []; ban = null; air = false; stage = 0; newBest = false; newCoat = ''; say(A.fmt(DASH_M) + ' m: AS FAST AS YOU CAN'); };
  const dashEnd = () => { dCs = Math.max(1, Math.round(dT*100)); st = 'over'; overT = .7; kJump = false; fingers.clear(); A.tone(660, .09, 'triangle', .05); A.tone(990, .09, 'triangle', .05, .1); A.tone(1320, .16, 'triangle', .05, .2); burst(PX, GROUND - 30, '#F6D45A', 10, 80); if (A.immortal) return;
    const hadR = rn('dg') >= RIVER_NEED, before = skNow().k, m0 = medalOf(MED[2]), p0 = mPts(); if (ghOk(dSpl) && (!ghOk(REC.ds) || dSpl[14] < REC.ds[14])) REC.ds = dSpl.slice(); dNew = rn('db') > 0 && dCs < rn('db'); REC.dg = rn('dg') + 1; REC.db = rn('db') > 0 ? Math.min(rn('db'), dCs) : dCs; REC.df = rn('df') + dFe;
    if (!hadR && rn('dg') >= RIVER_NEED) { dCoat = true; if (REC.sk == null || REC.sk == before) REC.sk = 'river'; } gotMedal(MED[2], m0, p0); saveRec(); };
  const hdPress = () => { if (__skip || helpOpen || st == 'play' || st == 'quiz' || (st == 'over' && overT > 0)) return; if (mode == 'dash') { leave(); return; } if (!dashOpen()) { openHelp('dash'); return; } dashStart(); };
  const dBump = (txt, col) => { slowT = .9; dSp = Math.max(D0, dSp - 90); dHits++; A.sfx('bad'); if (!low()) shT = .2; pop(PX + 4, p.y - 58, txt, col); burst(PX, p.y - 12, col, 7, 60); };
  const dashStep = dt => { dT += dt; const G = GROUND;
    while (dSpl.length < 15 && dist >= (dSpl.length + 1)*1000) { dSpl.push(Math.max(1, Math.round(dT*100))); const i = dSpl.length - 1; if (dGh && (i == 4 || i == 9)) { const df = (dSpl[i] - dGh[i])/100; pop(PX + 4, p.y - 74, (df <= 0 ? '' : '+') + df.toFixed(2) + ' s', df <= 0 ? '#D5F367' : '#F3B6A6'); } }   /* 46f: the time at every 100 m; at 500 and 1,000 m it is set against the pale runner's */ dSp = Math.min(DMAX, dSp + 5*dt);
    if (dist + w + 20 >= nextAt && dist + w + 20 < DASH_M*10 - 420) { const X = w + 20, r = Math.floor(Math.random()*7), J = DMAX*AIR(); let len = 40;
      const fe = (dx, y) => items.push({x:X + dx, y, f:1});
      if (r == 0) { obs.push({x:X, y:G, w:84, h:8, k:'creek'}); fe(42, G - 100); len = 84; }                                   // a creek with a feather over it
      else if (r == 1) obs.push({x:X, y:G, w:26, h:20, k:'hog', vx:40});                                                       // a hedgehog walking your way
      else if (r == 2) { obs.push({x:X, y:G - 28, w:60, h:18, k:'branch'}); fe(110, G - 22); len = 110; }                      // a hanging log, a feather behind it
      else if (r == 3) { obs.push({x:X, y:G, w:34, h:26, k:'log'}); len = 34; }
      else if (r == 4) { obs.push({x:X, y:G - 28, w:30, h:18, k:'bird'}); fe(15, G - 78); }                                    // a bird: duck, or jump high for its feather
      else if (r == 5) { obs.push({x:X, y:G, w:84, h:8, k:'creek'}); obs.push({x:X + 84 + J + 90, y:G, w:26, h:20, k:'hog', vx:40}); len = 200 + J; }   // a creek, then a hedgehog
      else { obs.push({x:X, y:G, w:30, h:38, k:'rock'}); fe(15, G - 118); }                                                    // a feather over a rock
      nextAt = dist + w + 20 + len + J + DMAX*.45 + Math.random()*140; }
    const ph = duck && p.y >= G ? 22 : 42;
    for (const o of obs) { o.x -= (speed + (o.vx || 0))*dt;
      if (o.k == 'creek') { if (!o.said && p.y >= G && o.x + 8 < PX + 4 && o.x + o.w - 8 > PX - 4) { o.said = 1; dBump('SPLASH!', '#BFE0E6'); } }
      else if (p.inv <= 0 && o.x + 4 < PX + 10 && o.x + o.w - 4 > PX - 10 && p.y - ph < o.y - 3 && p.y > o.y - o.h + 4) { p.inv = 1; dBump('OOPS!', '#F3B6A6'); } }
    for (const it of items) { it.x -= speed*dt; if (Math.abs(it.x - PX) < 18 && Math.abs(it.y - (p.y - 22)) < 26 + 6*A.U('magnet')) { it.x = -999; dFe++; dSp = Math.min(DMAX, dSp + 25); pop(PX + 14, it.y - 8, 'FASTER!', '#BFE0E6'); burst(PX + 6, it.y, '#FBF7EE', 5, 50); A.tone(784, .06, 'triangle', .05); A.tone(1175, .09, 'triangle', .05, .06); } }
    obs = obs.filter(o => o.x > -130); items = items.filter(it => it.x > -20);
    if (dist >= DASH_M*10) dashEnd(); };
  const huntStep = dt => { hT -= dt; const G = GROUND;
    if (dist + w + 20 >= nextAt) { const X = w + 20, r = Math.floor(Math.random()*7); let len = 180;
      const ac = (dx, y, gold) => items.push({x:X + dx, y, g:gold ? 1 : 0});
      const arc = x0 => [30, 80, 123, 166, 216].forEach(d => { const tt = d/HUNT_S; ac(x0 + d, G - 22 - (JV()*tt - GRAV/2*tt*tt)); });
      if (r == 0) { for (let i = 0; i < 6; i++) ac(i*30, G - 22); }                                                          // a row on the ground
      else if (r == 1) { obs.push({x:X + 106, y:G, w:34, h:26, k:'log'}); arc(0); len = 250; }                                // a jump over a log
      else if (r == 2) { obs.push({x:X + 60, y:G - 28, w:60, h:18, k:'branch'}); for (let i = 0; i < 5; i++) ac(10 + i*35, G - 20); }   // a row under a hanging log
      else if (r == 3) { obs.push({x:X + 85, y:G - 28, w:30, h:18, k:'bird'}); for (let i = 0; i < 5; i++) ac(20 + i*40, G - 20); }      // a row under a bird
      else if (r == 4) { obs.push({x:X + 45, y:G, w:110, h:8, k:'mud'}); arc(0); len = 250; }                                 // a jump over mud
      else if (r == 5) { obs.push({x:X + 110, y:G, w:32, h:58, k:'rock'}); ac(0, G - 22); ac(35, G - 22); ac(126, G - 132, 1); len = 220; }   // a golden acorn over a tall rock
      else { ac(60, G - 150); ac(92, G - 162, 1); ac(124, G - 150); len = 200; }                                             // a high row: jump twice
      nextAt = dist + w + 20 + len + 130 + Math.random()*110; }
    const ph = duck && p.y >= G ? 22 : 42;
    for (const o of obs) { o.x -= speed*dt;
      if (o.k == 'mud') { if (p.y >= G && o.x < PX + 6 && o.x + o.w > PX - 6) { slowT = Math.max(slowT, .12); if (!o.said) { o.said = 1; pop(PX + 4, p.y - 58, 'MUD!', '#D9B27A'); A.tone(120, .09, 'triangle', .04); burst(PX, G, '#7A5226', 5, 30); } } }
      else if (p.inv <= 0 && o.x + 4 < PX + 10 && o.x + o.w - 4 > PX - 10 && p.y - ph < o.y - 3 && p.y > o.y - o.h + 4) { slowT = 1.2; p.inv = 1.2; A.sfx('bad'); if (!low()) shT = .2; pop(PX + 4, p.y - 58, 'OOPS!', '#F3B6A6'); burst(PX, p.y - 20, '#F3B6A6', 6, 60); } }
    for (const it of items) { it.x -= speed*dt; if (Math.abs(it.x - PX) < 18 && Math.abs(it.y - (p.y - 22)) < 26 + 6*A.U('magnet')) { const n = it.g ? 5 : 1; pop(PX + 14, it.y - 8, '+' + n, '#F6D45A'); burst(PX + 6, it.y, '#F6D45A', it.g ? 8 : 4, 50); it.x = -999; acorns += n; if (it.g) { hGold++; A.tone(990, .08, 'triangle', .05); A.tone(1320, .1, 'triangle', .05, .07); } else A.sfx('coin'); } }
    obs = obs.filter(o => o.x > -130); items = items.filter(it => it.x > -20); score = acorns;
    if (hT <= 0) huntEnd(); };
  const onDuck = () => { if (st == 'play') A.tone(240, .05, 'triangle', .03); };
  const offK = A.keys(e => { if (e.type != 'keydown' || helpOpen) return; const k = e.key.length == 1 ? e.key.toLowerCase() : e.key;
    if (k == ' ' || k == 'ArrowUp' || k == 'w' || k == 'Enter') { if (!e.repeat) { kJump = true; press(); } }
    else if (k == 'ArrowDown' || k == 's') { if (paused) return; if (!kDuck) onDuck(); kDuck = true; }
    else if ((k == 'h' || k == 'c' || k == 'd' || k == 'q' || k == 'l' || k == 'i') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { if (k == 'h') hnPress(); else if (k == 'c') hdPress(); else if (k == 'd') hyPress(); else if (k == 'q') pause(); else if (k == 'l') quit(); else if (!(st == 'over' && overT > 0)) openHelp(); } });   /* 48j: D the daily trail, Q pause, L leave a paused side game, I the card (game keys, not arcade-wide ones) */
  const ku = e => { const k = e.key.length == 1 ? e.key.toLowerCase() : e.key; if (k == 'ArrowDown' || k == 's') kDuck = false; if (k == ' ' || k == 'ArrowUp' || k == 'w' || k == 'Enter') kJump = false; }; window.addEventListener('keyup', ku);
  const bl = () => { kDuck = false; kJump = false; fingers.clear(); pause(); }; window.addEventListener('blur', bl);
  const vis = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', vis);
  const inHN = q => q.x >= HN.x - 6 && q.x <= HN.x + HN.w + 6 && q.y >= HN.y - 6 && q.y <= HN.y + HN.h + 6, inPB = q => Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 8;
  const inHD = q => q.x >= HD.x - 6 && q.x <= HD.x + HD.w + 6 && q.y >= HD.y - 6 && q.y <= HD.y + HD.h + 6;
  const inHY = q => q.x >= HY.x - 6 && q.x <= HY.x + HY.w + 6 && q.y >= HY.y - 6 && q.y <= HY.y + HY.h + 6, inLB = q => q.x >= LB.x - 4 && q.x <= LB.x + LB.w + 4 && q.y >= LB.y - 4 && q.y <= LB.y + LB.h + 4;
  const inHB = q => q.x >= HB.x - 6 && q.x <= HB.x + HB.w + 6 && q.y >= HB.y - 6 && q.y <= HB.y + HB.h + 6;
  c.addEventListener('pointerdown', e => { if (e.pointerType == 'touch') sawTouch = true; if (e.button > 0 || helpOpen) return; const q = pt(c, e, w, h);
    if (st != 'play') { if (st != 'quiz' && inHB(q)) { openHelp(); return; } if (st != 'quiz' && !(st == 'over' && overT > 0) && inML(q)) { openHelp(mode == 'day' ? 'day' : 'med'); return; }   /* 50t */ if (st != 'quiz' && !__skip && inHN(q)) { hnPress(); return; } if (st != 'quiz' && !__skip && inHD(q)) { hdPress(); return; } if (st != 'quiz' && !__skip && inHY(q)) { hyPress(); return; } press(); return; }
    if (paused) { if (mode != 'run' && inLB(q)) { quit(); return; } press(); return; } if (inPB(q)) { pause(); return; } if (readyT > 0) { if (q.y <= h*.7) readyJ = true; return; }
    try { c.setPointerCapture(e.pointerId); } catch (_) {}
    if (q.y > h*.7) { fingers.set(e.pointerId, 'd'); onDuck(); } else { fingers.set(e.pointerId, 'j'); jump(); } });
  const pu = e => { fingers.delete(e.pointerId); }; c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu);
  const fDuck = () => { for (const v of fingers.values()) if (v == 'd') return true; return false; };
  const endRun = () => { overT = .7; kJump = false; fingers.clear(); if (A.immortal) return; const m = metres(), before = skNow().k, had = SK.filter(e => rn('td') >= e.need).length, m0 = medalOf(MED[0]), p0 = mPts();
    newBest = score > rn('bs') && rn('g') > 0; REC.g = rn('g') + 1; REC.bs = Math.max(rn('bs'), score); REC.bd = Math.max(rn('bd'), m); REC.ba = Math.max(rn('ba'), acorns); REC.ac = rn('ac') + acorns; REC.td = rn('td') + m;
    const open = SK.filter(e => rn('td') >= e.need); if (open.length > had) { const e = open[open.length - 1]; newCoat = e.n; if (REC.sk == null || REC.sk == before) REC.sk = e.k; }
    gotMedal(MED[0], m0, p0); saveRec(); };
  const hit = () => { if (p.inv > 0 || A.immortal) return; lives--; p.inv = 1.5; A.sfx('bad'); runHits++; flashT = .18; if (!low()) shT = .25; pop(PX + 4, p.y - 58, 'OUCH!', '#F3B6A6'); burst(PX, p.y - 20, '#F3B6A6', 8, 60);
    if (lives <= 0) { st = 'quiz'; quiz = learn2(host, api, 'OOF! ANSWER TO KEEP RUNNING', () => { lives = 1; p.inv = 2; st = 'play'; }, () => { st = 'over'; A.sfx('over'); stat(api,'runnerBest',score,'max'); endRun(); api.over(score); }); } };
  // ---- drawing: everything takes a context so the card can show the same pictures ----
  const ol = (q, lw) => { q.lineWidth = lw || 2.5; q.strokeStyle = INK; q.lineJoin = 'round'; q.lineCap = 'round'; q.stroke(); };
  const acornAt = (q, x, y, s) => { s = s || 1; q.fillStyle = '#C8853A'; q.beginPath(); q.ellipse(x, y + 3*s, 6.5*s, 8*s, 0, 0, TAU); q.fill(); ol(q, 2); q.fillStyle = '#7A4A1A'; q.beginPath(); q.moveTo(x - 8*s, y - 1*s); q.quadraticCurveTo(x, y - 12*s, x + 8*s, y - 1*s); q.closePath(); q.fill(); ol(q, 2); q.beginPath(); q.moveTo(x, y - 7*s); q.lineTo(x + 2*s, y - 11*s); ol(q, 2); };
  const goldAt = (q, x, y, s) => { s = s || 1; q.fillStyle = '#F6D45A'; q.beginPath(); q.ellipse(x, y + 3*s, 7.5*s, 9*s, 0, 0, TAU); q.fill(); ol(q, 2); q.fillStyle = '#C99A2E'; q.beginPath(); q.moveTo(x - 9*s, y - 1*s); q.quadraticCurveTo(x, y - 13*s, x + 9*s, y - 1*s); q.closePath(); q.fill(); ol(q, 2); q.beginPath(); q.moveTo(x, y - 8*s); q.lineTo(x + 2*s, y - 12*s); ol(q, 2); q.fillStyle = '#FBF7EE'; q.beginPath(); q.ellipse(x - 2.5*s, y + 3*s, 1.6*s, 3.2*s, .3, 0, TAU); q.fill(); };
  const mudAt = (q, x, y, ww) => { q.fillStyle = '#5C3A1C'; q.beginPath(); q.ellipse(x + ww/2, y + 5, ww/2, 7, 0, 0, TAU); q.fill(); ol(q); q.fillStyle = '#7A5226'; q.beginPath(); q.ellipse(x + ww*.3, y + 3, ww*.16, 2.2, 0, 0, TAU); q.ellipse(x + ww*.68, y + 6, ww*.12, 1.8, 0, 0, TAU); q.fill(); q.fillStyle = '#5C3A1C'; q.beginPath(); q.arc(x + ww*.5, y - 1, 3.2, 0, TAU); q.fill(); ol(q, 2); };
  const clockAt = (q, x, y, s, f) => { q.fillStyle = '#8A5A2B'; q.fillRect(x - 2.5*s, y - 13*s, 5*s, 4*s); q.strokeStyle = INK; q.lineWidth = 2; q.strokeRect(x - 2.5*s, y - 13*s, 5*s, 4*s); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(x, y, 9*s, 0, TAU); q.fill(); ol(q, 2); if (f < 1) { q.fillStyle = '#E3B23C'; q.beginPath(); q.moveTo(x, y); q.arc(x, y, 6.5*s, -TAU/4, -TAU/4 + TAU*(1 - f)); q.closePath(); q.fill(); } q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.sin(TAU*(1 - f))*6*s, y - Math.cos(TAU*(1 - f))*6*s); ol(q, 2); };
  const creekAt = (q, x, y, ww) => { q.fillStyle = '#5F9FB8'; rr(q, x, y - 2, ww, 16, 7); q.fill(); ol(q); q.strokeStyle = '#CFE8EC'; q.lineWidth = 2; q.beginPath(); q.moveTo(x + ww*.2, y + 4); q.lineTo(x + ww*.42, y + 4); q.moveTo(x + ww*.55, y + 9); q.lineTo(x + ww*.8, y + 9); q.stroke(); [x + 3, x + ww - 3].forEach(sx => { q.fillStyle = '#9A9C9E'; q.beginPath(); q.ellipse(sx, y + 1, 7, 5, 0, 0, TAU); q.fill(); ol(q, 2); }); };
  const hogAt = (q, x, y, f) => { const cx = x + 15; q.fillStyle = '#6B4A2B'; q.beginPath(); q.moveTo(x + 3, y - 1); for (let i = 0; i <= 6; i++) { const a = Math.PI*(1 - i/6), a2 = Math.PI*(1 - (i + .5)/6); q.lineTo(cx + Math.cos(a)*12, y - 2 - Math.sin(a)*12); if (i < 6) q.lineTo(cx + Math.cos(a2)*16, y - 2 - Math.sin(a2)*18); } q.lineTo(x + 27, y - 1); q.closePath(); q.fill(); ol(q, 2);
    q.fillStyle = '#EBD9A8'; q.beginPath(); q.ellipse(x + 4, y - 6, 7, 5.5, 0, 0, TAU); q.fill(); ol(q, 2); q.fillStyle = INK; q.beginPath(); q.arc(x - 2.5, y - 6, 1.8, 0, TAU); q.arc(x + 4, y - 8, 1.4, 0, TAU); q.fill(); q.beginPath(); q.arc(x + 10 + f, y - 1, 2.2, 0, TAU); q.arc(x + 21 - f, y - 1, 2.2, 0, TAU); q.fill(); };
  const featherAt = (q, x, y, s) => { s = s || 1; q.save(); q.translate(x, y); q.rotate(.6); q.fillStyle = '#FBF7EE'; q.beginPath(); q.moveTo(0, -11*s); q.quadraticCurveTo(8*s, -3*s, 0, 7*s); q.quadraticCurveTo(-8*s, -3*s, 0, -11*s); q.closePath(); q.fill(); ol(q, 2); q.fillStyle = '#7FB6C8'; q.beginPath(); q.moveTo(0, -11*s); q.quadraticCurveTo(5.5*s, -7*s, 0, -3*s); q.quadraticCurveTo(-5.5*s, -7*s, 0, -11*s); q.fill(); q.beginPath(); q.moveTo(0, -5*s); q.lineTo(0, 12*s); ol(q, 1.5); q.restore(); };
  const finishAt = (q, x) => { [x - 24, x + 24].forEach(fx => { q.fillStyle = '#8A5A2B'; q.fillRect(fx - 3, GROUND - 84, 6, 84); q.strokeStyle = INK; q.lineWidth = 2; q.strokeRect(fx - 3, GROUND - 84, 6, 84); }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { q.fillStyle = (i + j) % 2 ? '#C8553D' : '#FBF7EE'; q.fillRect(x - 22 + i*11, GROUND - 82 + j*9, 11, 9); } q.strokeStyle = INK; q.lineWidth = 2.5; q.strokeRect(x - 22, GROUND - 82, 44, 18); };
  // 46f: a medal, centre of the disc at (x, y), radius R; m 0 is the empty dashed place
  const medalAt = (q, x, y, R, m) => { if (!m) { q.save(); q.setLineDash([R*.45, R*.4]); q.beginPath(); q.arc(x, y, R, 0, TAU); q.lineWidth = 2; q.strokeStyle = 'rgba(251,247,238,.75)'; q.stroke(); q.restore(); return; }
    [[-1, '#C8553D'], [1, '#EBD9A8']].forEach(([d, col]) => { q.fillStyle = col; q.beginPath(); q.moveTo(x + d*R*.15, y - R*.5); q.lineTo(x + d*R*.95, y - R*1.75); q.lineTo(x + d*R*.3, y - R*1.75); q.lineTo(x - d*R*.35, y - R*.6); q.closePath(); q.fill(); ol(q, 2); });
    q.fillStyle = MC[m][0]; q.beginPath(); q.arc(x, y, R, 0, TAU); q.fill(); ol(q, 2.5); q.beginPath(); q.arc(x, y, R*.66, 0, TAU); q.lineWidth = 1.5; q.strokeStyle = MC[m][1]; q.stroke();
    q.fillStyle = MC[m][1]; q.beginPath(); q.moveTo(x, y - R*.46); q.lineTo(x + R*.36, y + R*.2); q.lineTo(x - R*.36, y + R*.2); q.closePath(); q.fill(); q.fillRect(x - R*.08, y + R*.2, R*.16, R*.22); };
  // 48j: a star, centre (x, y), outer radius R; off is the pale empty one
  const starAt = (q, x, y, R, on) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, rr2 = i % 2 ? R*.46 : R; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*rr2, y + Math.sin(a)*rr2); } q.closePath(); q.fillStyle = on ? '#F0C544' : '#CFC8B2'; q.fill(); ol(q, 2); if (on) { q.fillStyle = '#FBF1DC'; q.beginPath(); q.arc(x - R*.22, y - R*.2, R*.13, 0, TAU); q.fill(); } };
  const lockAt = (q, x, y) => { q.beginPath(); q.arc(x, y - 3, 4, Math.PI, 0); q.lineWidth = 4.5; q.strokeStyle = INK; q.stroke(); q.lineWidth = 1.5; q.strokeStyle = '#C3C5C4'; q.stroke(); q.fillStyle = '#E3B23C'; rr(q, x - 6, y - 3, 12, 10, 2); q.fill(); ol(q, 2); };
  const heartAt = (q, x, y, s) => { q.fillStyle = '#C8553D'; q.beginPath(); q.moveTo(x, y + 6*s); q.bezierCurveTo(x - 10*s, y - 1*s, x - 6*s, y - 9*s, x, y - 3*s); q.bezierCurveTo(x + 6*s, y - 9*s, x + 10*s, y - 1*s, x, y + 6*s); q.closePath(); q.fill(); ol(q, 2); };
  const logAt = (q, x, y, ww, hh) => { q.fillStyle = '#8A5A2B'; rr(q, x, y - hh, ww, hh, 8); q.fill(); ol(q); q.strokeStyle = '#6B4420'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(x + 7, y - hh*.66); q.lineTo(x + ww - 14, y - hh*.66); q.moveTo(x + 5, y - hh*.3); q.lineTo(x + ww - 16, y - hh*.3); q.stroke();
    q.fillStyle = '#D9B27A'; q.beginPath(); q.ellipse(x + ww - 5, y - hh/2, 5, hh/2 - 2, 0, 0, TAU); q.fill(); ol(q, 2); q.strokeStyle = '#A87A45'; q.lineWidth = 1.2; q.beginPath(); q.ellipse(x + ww - 5, y - hh/2, 2, hh/4, 0, 0, TAU); q.stroke(); };
  const rockAt = (q, x, y, ww, hh) => { q.fillStyle = '#9A9C9E'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 6, y - hh); q.lineTo(x + ww - 4, y - hh + 8); q.lineTo(x + ww, y); q.closePath(); q.fill(); ol(q);
    q.fillStyle = '#C3C5C4'; q.beginPath(); q.moveTo(x + 8, y - hh + 5); q.lineTo(x + ww - 8, y - hh + 11); q.lineTo(x + ww*.45, y - hh*.45); q.closePath(); q.fill(); q.strokeStyle = '#6F7173'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(x + ww*.45, y - hh*.45); q.lineTo(x + ww*.4, y - 3); q.stroke(); };
  const branchAt = (q, x, y, ww, hh, top) => { [x + 10, x + ww - 12].forEach(rx => { q.beginPath(); q.moveTo(rx, top); q.lineTo(rx, y - hh + 2); q.lineWidth = 5; q.strokeStyle = INK; q.stroke(); q.lineWidth = 2; q.strokeStyle = '#C9A46A'; q.stroke(); });
    q.fillStyle = '#7A4F28'; rr(q, x, y - hh, ww, hh, 7); q.fill(); ol(q); q.strokeStyle = '#5C3A1C'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(x + 8, y - hh/2); q.lineTo(x + ww - 22, y - hh/2); q.stroke();
    q.fillStyle = '#6FA24A'; q.beginPath(); q.ellipse(x + ww - 6, y - hh/2 - 2, 10, 8, -.3, 0, TAU); q.fill(); ol(q, 2); };
  const birdAt = (q, x, y, f) => { const cx = x + 15, cy = y - 9; q.fillStyle = '#E3B23C'; q.beginPath(); q.moveTo(cx - 11, cy - 3); q.lineTo(cx - 19, cy); q.lineTo(cx - 11, cy + 3); q.closePath(); q.fill(); ol(q, 2);
    q.fillStyle = '#5B6478'; q.beginPath(); q.moveTo(cx + 9, cy - 2); q.lineTo(cx + 19, cy - 5); q.lineTo(cx + 17, cy + 3); q.closePath(); q.fill(); ol(q, 2); q.beginPath(); q.ellipse(cx, cy, 12, 7.5, 0, 0, TAU); q.fill(); ol(q);
    q.fillStyle = '#8590A6'; q.beginPath(); q.moveTo(cx - 5, cy - 2); q.lineTo(cx + 3, cy - 4 - f*1.9); q.lineTo(cx + 8, cy - 1); q.closePath(); q.fill(); ol(q, 2); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(cx - 6, cy - 2, 2.6, 0, TAU); q.fill(); q.fillStyle = INK; q.beginPath(); q.arc(cx - 6.6, cy - 2, 1.3, 0, TAU); q.fill(); };
  // the runner, feet at (x, y); ph is the old body height (44 up, 24 ducking); run swings the legs
  const foxAt = (q, x, y, ph, run, coat) => { const lowp = ph < 30, top = y - ph;
    q.fillStyle = coat.a; q.beginPath(); q.ellipse(x - 19, top + (lowp ? 8 : 17), 9, lowp ? 12 : 16, lowp ? -1.2 : -.6, 0, TAU); q.fill(); ol(q); q.fillStyle = '#FBF1DC'; q.beginPath(); q.arc(x - (lowp ? 29 : 25), top + (lowp ? 4 : 6), 4, 0, TAU); q.fill(); ol(q, 1.5);
    [[x - 6, -run], [x + 6, run]].forEach(([lx, s]) => { q.beginPath(); q.moveTo(lx, y - 9); q.lineTo(lx + s*6, y - 1); q.lineWidth = 8; q.strokeStyle = INK; q.lineCap = 'round'; q.stroke(); q.lineWidth = 4; q.strokeStyle = coat.b; q.stroke(); });
    q.fillStyle = coat.a; q.beginPath(); q.moveTo(x + 1, top + 3); q.lineTo(x + 4, top - (lowp ? 5 : 9)); q.lineTo(x + 10, top + 2); q.closePath(); q.fill(); ol(q, 2);
    rr(q, x - 14, top, lowp ? 32 : 28, ph - 8, lowp ? 8 : 10); q.fill(); ol(q);
    q.fillStyle = '#FBF1DC'; q.beginPath(); q.arc(x + (lowp ? 9 : 6), top + (lowp ? 8 : 11), lowp ? 5.5 : 7, 0, TAU); q.fill(); q.fillStyle = INK; q.beginPath(); q.arc(x + (lowp ? 11 : 8), top + (lowp ? 7 : 10), 2.2, 0, TAU); q.fill();
    q.beginPath(); q.arc(x + (lowp ? 18 : 14), top + (lowp ? 10 : 15), 2, 0, TAU); q.fill();
    if (coat.k == 'frost') { q.fillStyle = '#C8553D'; rr(q, x - 14, top + (lowp ? 13 : 20), lowp ? 32 : 28, 6, 2); q.fill(); ol(q, 2); rr(q, x - 13, top + (lowp ? 15 : 22), 6, lowp ? 7 : 12, 2); q.fill(); ol(q, 2); }
    if (coat.k == 'ember') { q.fillStyle = '#F0C544'; q.beginPath(); q.arc(x - (lowp ? 4 : 5), top + (lowp ? 10 : 22), 3.6, 0, TAU); q.fill(); ol(q, 1.5); q.fillStyle = '#FBF1DC'; q.beginPath(); q.moveTo(x - 15, top + (lowp ? 3 : 12)); q.lineTo(x + 5, top + (lowp ? 3 : 12)); q.lineTo(x - 5, top + (lowp ? 8 : 19)); q.closePath(); q.fill(); ol(q, 1.5); }
    if (coat.k == 'dawn') starAt(q, x - (lowp ? 4 : 5), top + (lowp ? 10 : 21), 6, 1); };   /* 50t: the Dawn coat wears a gold star */   /* 46f: the Ember coat wears a cream bib and a small medal */   /* the Frost coat wears a scarf */
  const signAt = (q, x, m) => { q.fillStyle = '#8A5A2B'; q.fillRect(x - 3, GROUND - 44, 6, 44); q.strokeStyle = INK; q.lineWidth = 2; q.strokeRect(x - 3, GROUND - 44, 6, 44); q.fillStyle = '#EBD9A8'; rr(q, x - 27, GROUND - 62, 54, 22, 5); q.fill(); ol(q, 2); q.fillStyle = '#4A3520'; q.font = '700 11px ' + A.font; q.textAlign = 'center'; q.fillText(A.fmt(m) + ' m', x, GROUND - 47); };
  const scene = () => { const au = mode == 'hunt', cr = mode == 'dash', dy = mode == 'day'; sky(g, w, h, au ? '#BFDDE6' : cr ? '#9CCFD2' : dy ? '#F0C3A4' : '#A9DDF2', au ? '#F6EBCB' : cr ? '#F3F1DC' : dy ? '#FBEEDA' : '#EAF6F4');   /* 48j: the daily trail runs at dawn */
    if (duskT > .01) { g.globalAlpha = duskT; sky(g, w, GROUND, '#E59A5C', '#F6DDA8'); g.globalAlpha = 1; }
    if (nightT > .01) { g.globalAlpha = nightT; sky(g, w, GROUND, '#1F2A4A', '#55648C'); g.fillStyle = '#FBF7EE'; for (let i = 0; i < 22; i++) { const sx = (i*97 + 31) % w, sy = (i*53 + 11) % 150; g.fillRect(sx, sy, i % 3 ? 2 : 3, i % 3 ? 2 : 3); } g.globalAlpha = 1; }
    const sy = dy ? 206 : 54 + duskT*90 + nightT*230; if (sy < GROUND - 30) { g.fillStyle = dy ? '#F8DDA6' : '#F6D45A'; g.beginPath(); g.arc(au ? 392 : dy ? 430 : 470, sy, dy ? 34 : 22, 0, TAU); g.fill(); ol(g); }
    if (nightT > .01) { g.globalAlpha = nightT; g.fillStyle = '#F3EBD2'; g.beginPath(); g.arc(120, 58, 17, 0, TAU); g.fill(); ol(g); g.fillStyle = '#D9D0B4'; g.beginPath(); g.arc(114, 53, 4, 0, TAU); g.arc(125, 63, 3, 0, TAU); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(251,247,238,' + (.9 - nightT*.55) + ')'; for (let i = 0; i < 3; i++) { const cx = (((i*230 + 60 - t*6 - (dist || 0)*.08) % 700) + 700) % 700 - 70, cy = 46 + i*26; g.beginPath(); g.ellipse(cx, cy, 30, 10, 0, 0, TAU); g.ellipse(cx - 14, cy - 7, 14, 9, 0, 0, TAU); g.ellipse(cx + 12, cy - 8, 17, 11, 0, 0, TAU); g.fill(); }
    g.fillStyle = au ? '#D2B866' : cr ? '#86B8A2' : dy ? '#B4BE86' : '#8FC27A'; for (const hh of hills) { g.beginPath(); g.moveTo(hh.x - 80, GROUND); g.quadraticCurveTo(hh.x, GROUND - hh.h*2, hh.x + 80, GROUND); g.fill(); ol(g, 2); }
    if (cr) { g.fillStyle = '#6FAFC4'; g.fillRect(0, GROUND - 20, w, 20); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, GROUND - 20); g.lineTo(w, GROUND - 20); g.stroke(); g.strokeStyle = '#CFE8EC'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 9; i++) { const rx = ((i*71 - (dist || 0)*.45 - (low() ? 0 : t*14)) % 640 + 640) % 640 - 30, ry = GROUND - 15 + (i*5 % 11); g.moveTo(rx, ry); g.lineTo(rx + 14, ry); } g.stroke(); }   /* 44r: the river behind the trees */
    for (let i = 0; i < 8; i++) { if (cr && i % 2) continue; const tx = ((i*90 - (dist || 0)*.6) % 720 + 720) % 720 - 60; g.fillStyle = '#6B4A2B'; g.fillRect(tx + 16, GROUND - 14, 8, 14); g.fillStyle = au ? (i % 3 == 0 ? '#C8742C' : i % 3 == 1 ? '#D99A3C' : '#B5562E') : i % 2 ? '#3E8A5C' : '#357A50';
      g.beginPath(); g.moveTo(tx - 2, GROUND - 12); g.lineTo(tx + 20, GROUND - 50); g.lineTo(tx + 42, GROUND - 12); g.closePath(); g.fill(); ol(g, 2); g.beginPath(); g.moveTo(tx + 4, GROUND - 40); g.lineTo(tx + 20, GROUND - 74); g.lineTo(tx + 36, GROUND - 40); g.closePath(); g.fill(); ol(g, 2); }
    if (duskT > .01) { g.fillStyle = 'rgba(214,120,60,' + (.16*duskT) + ')'; g.fillRect(0, 0, w, GROUND); } if (nightT > .01) { g.fillStyle = 'rgba(20,28,70,' + (.34*nightT) + ')'; g.fillRect(0, 0, w, GROUND); }
    if (au && !low()) for (let i = 0; i < 7; i++) { const lx = (((i*83 - t*34 - (dist || 0)*.5) % 640) + 640) % 640 - 30, ly = (i*47 + t*(26 + i*3)) % (GROUND - 6); g.save(); g.translate(lx, ly); g.rotate(t*1.5 + i); g.fillStyle = i % 2 ? '#C8742C' : '#E3B23C'; g.beginPath(); g.ellipse(0, 0, 5, 2.6, 0, 0, TAU); g.fill(); ol(g, 1.5); g.restore(); }   /* falling leaves */
    if (!au) for (let m = Math.max(500, Math.ceil((metres() - 20)/500)*500); m*10 - (dist || 0) + PX < w + 40; m += 500) { if ((cr || dy) && m >= modeLen()) break; signAt(g, PX + m*10 - (dist || 0), m); }
    if (cr || dy) { const fxx = PX + modeLen()*10 - (dist || 0); if (fxx < w + 40 && fxx > -40) finishAt(g, fxx); }
    g.fillStyle = '#9A6A32'; g.fillRect(0, GROUND, w, h - GROUND); g.fillStyle = '#7A5226'; for (let i = 0; i < 12; i++) { const x = ((i*53 - (dist || 0)) % 636 + 636) % 636 - 20; g.beginPath(); g.ellipse(x, GROUND + 18 + (i*37 % 26), 5, 2, 0, 0, TAU); g.fill(); }
    g.fillStyle = au ? '#B9A44C' : cr ? '#7FB07A' : '#6FA24A'; g.fillRect(0, GROUND, w, 9); g.fillStyle = au ? '#94813A' : cr ? '#5F9060' : '#5A8A3A'; for (let i = 0; i < 9; i++) { const x = ((i*67 - (dist || 0)) % 603 + 603) % 603 - 20; g.beginPath(); g.moveTo(x, GROUND + 9); g.lineTo(x + 4, GROUND + 15); g.lineTo(x + 8, GROUND + 9); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, GROUND + 9); g.lineTo(w, GROUND + 9); g.stroke(); };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(1,62,48,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 32px ' + A.font; const y0 = 152 - lines.length*11; g.fillText(big, w/2, y0);
    // 50t: the line is a button: it opens the Daily Trail page or the Medals page
    const mlPill = s => { g.font = '600 12.5px ' + A.font; const tw = Math.min(w - 40, g.measureText(s).width); ML = {x:w/2 - tw/2 - 12, y:298, w:tw + 24, h:19}; g.fillStyle = 'rgba(251,247,238,.13)'; rr(g, ML.x, ML.y, ML.w, ML.h, 9.5); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(251,247,238,.6)'; g.stroke(); return s; };
    if (!recBad && mode == 'day') { const s = mlPill('Today: ' + yToday() + ' of 3 stars. Days in a row: ' + fmtN(yRow()) + '. Three-star days: ' + fmtN(rn('y3')) + '.'); g.fillStyle = yNewS ? '#F6D45A' : '#EDE9D8'; g.fillText(s, w/2, 311, w - 40); }
    else if (!recBad) { const e = medNow(), tw = g.measureText(big).width; medalAt(g, w/2 - tw/2 - 22, y0 - 8, 11, medalOf(e)); const s = mlPill(newMd && st == 'over' ? 'New: the ' + MN[newMd] + ' medal!' + (emberNew ? ' And the Ember coat.' : '') : medLine(e)); g.fillStyle = newMd ? '#F6D45A' : '#EDE9D8'; g.fillText(s, w/2, 311, w - 40); }   /* 46f: the medal held in this game, and the next one */
      /* low enough to stay clear of the arcade's own notes at the top */
    g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; lines.forEach((s, i) => g.fillText(s, w/2, y0 + 32 + i*22, w - 24));
    HB.x = __skip ? w/2 - 62 : 20; HN.x = __skip ? w/2 + 6 : 152; HD.x = 284;   /* 48j: four buttons in the row */
      /* 42r: two buttons; over a waiting saved run only How to play */
    g.fillStyle = INK; rr(g, HB.x - 2.5, HB.y - 2.5, HB.w + 5, HB.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 17); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; g.fillText('How to play', HB.x + HB.w/2, HB.y + 22);
    if (!__skip) { const lk = mode != 'hunt' && !huntOpen(); g.fillStyle = INK; rr(g, HN.x - 2.5, HN.y - 2.5, HN.w + 5, HN.h + 5, 20); g.fill(); g.fillStyle = lk ? '#DAD5C2' : '#F6D45A'; rr(g, HN.x, HN.y, HN.w, HN.h, 17); g.fill(); g.fillStyle = '#4A3520'; g.font = '700 15px ' + A.font; g.fillText(mode == 'hunt' ? 'Trail Runner' : 'Acorn Hunt', HN.x + HN.w/2 + (lk ? 9 : 0), HN.y + 22); if (lk) lockAt(g, HN.x + 19, HN.y + 15);
      const lk2 = mode != 'dash' && !dashOpen(); g.fillStyle = INK; rr(g, HD.x - 2.5, HD.y - 2.5, HD.w + 5, HD.h + 5, 20); g.fill(); g.fillStyle = lk2 ? '#DAD5C2' : '#BFE0E6'; rr(g, HD.x, HD.y, HD.w, HD.h, 17); g.fill(); g.fillStyle = '#4A3520'; g.font = '700 15px ' + A.font; g.fillText(mode == 'dash' ? 'Trail Runner' : 'Creek Dash', HD.x + HD.w/2 + (lk2 ? 9 : 0), HD.y + 22); if (lk2) lockAt(g, HD.x + 19, HD.y + 15);
      const lk3 = mode != 'day' && !dayOpen(); g.fillStyle = INK; rr(g, HY.x - 2.5, HY.y - 2.5, HY.w + 5, HY.h + 5, 20); g.fill(); g.fillStyle = lk3 ? '#DAD5C2' : '#F3C9A8'; rr(g, HY.x, HY.y, HY.w, HY.h, 17); g.fill(); g.fillStyle = '#4A3520'; g.font = '700 15px ' + A.font; g.fillText(mode == 'day' ? 'Trail Runner' : 'Daily Trail', HY.x + HY.w/2 + (lk3 ? 9 : 0), HY.y + 22); if (lk3) lockAt(g, HY.x + 19, HY.y + 15); } };
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = tab => { if (helpOpen || st == 'play' || st == 'quiz') return; helpOpen = true; helpTab = tab == 'hunt' ? 'hunt' : tab == 'dash' ? 'dash' : tab == 'med' ? 'med' : tab == 'day' ? 'day' : 'help'; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'tr-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:5px 12px;width:552px;max-height:316px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); const born = performance.now(), old = () => performance.now() - born > 400; helpEl.onclick = () => { if (old()) closeHelp(); };   /* the tap that opened the card must not close it or press a button on it */
    const line = (hd, tx) => { const d = mk('div', 'font-size:11.5px;line-height:1.22;margin:0 0 2px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:11.5px;font-weight:700;margin:3px 0 2px', s));
    { const top = mk('div', 'display:flex;align-items:center;gap:6px;margin:0 0 1px'); top.appendChild(mk('div', 'font-size:15px;font-weight:700;flex:1', helpTab == 'hunt' ? 'Acorn Hunt' : helpTab == 'dash' ? 'Creek Dash' : helpTab == 'med' ? 'Medals' : helpTab == 'day' ? 'Daily Trail' : 'How to play'));
      [['help', 'How to play'], ['hunt', 'Acorn Hunt'], ['dash', 'Creek Dash'], ['med', 'Medals'], ['day', 'Daily Trail']].forEach(([k, n]) => { const on = helpTab == k, tb = mk('button', 'border:1.5px solid '+INK+';border-radius:999px;padding:1px 7px;font-family:'+A.font+';font-weight:700;font-size:11px;white-space:nowrap;cursor:pointer;background:'+(on ? '#015640' : '#EDE9D8')+';color:'+(on ? '#fff' : '#015640'), n); tb.dataset.tab = k; tb.dataset.on = on ? '1' : '0'; tb.onclick = ev => { if (!old() || on) return; const kb = ev && ev.detail === 0; closeHelp(); openHelp(k); if (kb && helpEl) { const nb = helpEl.querySelector('[data-tab=' + k + ']'); if (nb) nb.focus(); } }; top.appendChild(tb); }); card.appendChild(top); }
    const okBtn = () => { const ok = mk('button', 'display:block;margin:4px auto 0;border:none;border-radius:999px;padding:4px 26px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'tr-ok'; ok.onclick = () => { if (old()) closeHelp(); }; card.appendChild(ok); helpEl.appendChild(card); const fs = mk('style'); fs.textContent = '[data-gp=tr-card] button:focus-visible{outline:3px solid #C8553D;outline-offset:1px}'; helpEl.appendChild(fs); wrap.appendChild(helpEl); };   /* 44r: the ring for the keyboard; the style sits after the card */
    const big = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.3;margin:0 0 4px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
    if (helpTab == 'day') {   /* 48j */
      big('A new trail every day.', fmtN(DAY_M) + ' metres at dawn, laid out from the date, so it is the same each time you run it today. It always runs at the same speed.');
      big('Stars.', 'One star for reaching the gate. Two with one stumble at most. Three with every acorn and not one stumble. Your best of the day is kept.');
      big('No hearts.', 'Jump over logs, rocks, creeks, mud and hedgehogs. Duck under hanging logs and birds. A bump or a splash only slows the trail for a moment.');
      big('Just for fun.', 'It pays no points or tickets and is not saved. Run it as often as you like. ' + (sawTouch ? 'The fourth button' : 'D or the fourth button') + ' on the start and end screens goes in and out.');
      const ty = yToday(), st5 = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center;margin:3px 0 0'); st5.dataset.gp = 'tr-ypics'; st5.dataset.today = ty;
      [['Reach the gate', 1], ['One stumble at most', 2], ['All acorns, no stumble', 3]].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 1px 2px'); d.dataset.star = k; d.dataset.on = ty >= k ? '1' : '0'; d.append(pic(60, 30, q => { for (let i = 0; i < k; i++) starAt(q, 30 - (k - 1)*9 + i*18, 16, 9, ty >= k); }), mk('div', 'font-size:9.5px;font-weight:600;line-height:1.1', n)); st5.appendChild(d); });
      [["Today's acorns", 'ya'], ['Days run', 'yn'], ['Three-star days', 'y3']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.3', k == 'ya' ? (rn('yd') == dayNo() ? A.fmt(rn('ya')) : 'none yet') : A.fmt(rn(k))), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.yrec = k; st5.appendChild(d); });
      card.appendChild(st5);
      { const dw = SK.find(q => q.y3), open = has(dw), cur = skNow(), er = mk('div', 'display:flex;align-items:center;gap:8px;margin:3px 0 0'), row = yRow();   /* 50t: the days in a row, the Dawn coat, and the start button (or why there is none) in one row */
        const bt = mk('button', 'border:'+(cur.k == dw.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur.k == dw.k ? '#F6E3A1' : '#EDE9D8')+';padding:1px 8px;font-family:'+A.font+';font-weight:700;font-size:9.5px;white-space:nowrap;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = dw.k; bt.dataset.open = open ? '1' : '0';
        bt.append(pic(56, 27, q => { q.scale(.49, .49); foxAt(q, 62, 53, 44, .5, dw); }), mk('div', '', open ? dw.n : dw.y3 + ' three-star days')); if (open) bt.onclick = ev => { if (!old()) return; const kb = ev && ev.detail === 0; REC.sk = dw.k; saveRec(); closeHelp(); openHelp('day'); if (kb && helpEl) { const nb = helpEl.querySelector('[data-sk=dawn]'); if (nb) nb.focus(); } };
        const tx = mk('div', 'font-size:12px;font-weight:600;line-height:1.3;flex:1', 'Days in a row: ' + fmtN(row) + '. Longest: ' + fmtN(yBest()) + '. ' + (open ? 'You have the Dawn coat' + (cur.k == dw.k ? ' on.' : ': press it to put it on.') : 'The Dawn coat: ' + dw.y3 + ' three-star days. You have ' + fmtN(rn('y3')) + '.')); tx.dataset.gp = 'tr-yrow'; tx.dataset.row = row; tx.dataset.best = yBest(); er.append(bt, tx);
        if (__skip) { const d = mk('div', 'font-size:11.5px;font-weight:700;line-height:1.25;width:150px', 'Go on with your saved run first.'); d.dataset.gp = 'tr-ybusy'; er.appendChild(d); }
        else if (!dayOpen()) { const d = mk('div', 'font-size:11.5px;font-weight:700;line-height:1.25;width:170px;display:flex;align-items:center;gap:6px'); d.dataset.gp = 'tr-ylock'; d.append(pic(16, 18, q => lockAt(q, 8, 8)), document.createTextNode('Opens after ' + DAY_NEED + ' finished Creek Dash. You have finished ' + rn('dg') + '.')); d.firstChild.style.margin = '0'; d.firstChild.style.flex = 'none'; er.appendChild(d); }
        else { const go = mk('button', 'border:2.5px solid '+INK+';border-radius:999px;padding:4px 14px;font-family:'+A.font+';font-weight:700;font-size:13px;white-space:nowrap;cursor:pointer;background:#F3C9A8;color:#4A3520', "Run today's trail"); go.dataset.gp = 'tr-ygo'; go.onclick = () => { if (!old()) return; closeHelp(); dayStart(); }; er.appendChild(go); }
        card.appendChild(er); }
      okBtn(); return; }
    if (helpTab == 'med') {   /* 46f */
      big('Three games, three medals each.', 'Bronze, silver and gold. They are worked out from your best results on this device, so the bests you already have count. Medals pay no points or tickets.');
      MED.forEach(e => { const m = medalOf(e), v = rn(e.rec), rw = mk('div', 'display:flex;align-items:center;gap:6px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 8px;margin:0 0 3px'); rw.dataset.md = e.k; rw.dataset.m = m; rw.dataset.v = v;
        const lf = mk('div', 'flex:1;min-width:0'); lf.append(mk('div', 'font-size:12.5px;font-weight:700;line-height:1.2', e.n), mk('div', 'font-size:11px;font-weight:600;line-height:1.2', recBad ? 'Your records cannot be read.' : v ? 'Best: ' + (e.lo ? tf(v) : fmtN(v) + e.u) + (m ? '. You hold ' + MN[m] + '.' : '. No medal yet.') : 'Not played yet.')); rw.appendChild(lf);
        [1, 2, 3].forEach(i => { const got = m >= i, cl = mk('div', 'display:flex;align-items:center;gap:3px;width:112px;opacity:' + (got ? 1 : .5)); cl.dataset.tier = i; cl.dataset.got = got ? '1' : '0'; const pc = pic(30, 38, q => medalAt(q, 15, 24, 10, i)); pc.style.margin = '0'; cl.append(pc, mk('div', 'font-size:10px;font-weight:700;line-height:1.15', MN[i][0].toUpperCase() + MN[i].slice(1) + ': ' + limTxt(e, i - 1))); rw.appendChild(cl); });
        card.appendChild(rw); });
      const pts = mPts(), eb = SK.find(q => q.mp), open = has(eb), cur = skNow(), er = mk('div', 'display:flex;align-items:center;gap:10px;margin:4px 0 0');
      const bt = mk('button', 'border:'+(cur.k == eb.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur.k == eb.k ? '#F6E3A1' : '#EDE9D8')+';padding:1px 8px;font-family:'+A.font+';font-weight:700;font-size:9.5px;white-space:nowrap;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = eb.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(64, 31, q => { q.scale(.56, .56); foxAt(q, 62, 53, 44, .5, eb); }), mk('div', '', open ? eb.n : eb.mp + ' medal points')); if (open) bt.onclick = ev => { if (!old()) return; const kb = ev && ev.detail === 0; REC.sk = eb.k; saveRec(); closeHelp(); openHelp('med'); if (kb && helpEl) { const nb = helpEl.querySelector('[data-sk=ember]'); if (nb) nb.focus(); } };
      const pt2 = mk('div', 'font-size:12px;font-weight:600;line-height:1.3;flex:1', 'Medal points: ' + pts + ' of 9. Bronze is 1, silver 2, gold 3. ' + (open ? 'You have the Ember coat' + (cur.k == eb.k ? ' on.' : ': press it to put it on.') + ' The other coats are in How to play.' : eb.mp + ' points earn the Ember coat.')); pt2.dataset.gp = 'tr-mpts'; pt2.dataset.pts = pts; er.append(bt, pt2); card.appendChild(er);
      okBtn(); return; }
    if (helpTab == 'dash') {
      big(A.fmt(DASH_M) + ' metres.', 'A trail beside the river. Run to the finish gate as fast as you can. The stopwatch is your result: a lower time is better. A pale runner shows your fastest dash.');
      big('Speed.', 'The trail gets faster by itself, and a feather makes it faster at once. A bump or a splash makes you stumble and takes some speed away.');
      big('No hearts.', 'Jump over creeks, hedgehogs, logs and rocks. Duck under hanging logs and birds. Only the finish gate ends a dash.');
      big('Just for fun.', 'A dash pays no points or tickets and is not saved. It keeps its own records. ' + (sawTouch ? 'The third button' : 'C or the third button') + ' on the start and end screens goes in and out.');
      const st4 = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center;margin:3px 0 0'); st4.dataset.gp = 'tr-dpics';
      [['Creek: jump', q => creekAt(q, 6, 11, 48)], ['Hedgehog: jump', q => hogAt(q, 17, 27, 0)], ['Feather: speed', q => featherAt(q, 30, 15, 1)]].forEach(([n, fn]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 1px 2px'); d.dataset.pic = n; d.append(pic(60, 30, fn), mk('div', 'font-size:9.5px;font-weight:600;line-height:1.1', n)); st4.appendChild(d); });
      [['Best dash', 'db'], ['Dashes', 'dg'], ['Feathers', 'df']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.3', k == 'db' ? (rn('db') ? tf(rn('db')) : 'none yet') : A.fmt(rn(k))), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.drec = k; st4.appendChild(d); });
      card.appendChild(st4);
      const rv = mk('div', 'font-size:12px;font-weight:600;margin:5px 0 0', rn('dg') >= RIVER_NEED ? 'You have the River coat. Put it on in How to play.' : 'The River coat: ' + RIVER_NEED + ' finished dashes. You have ' + A.fmt(rn('dg')) + '.'); rv.dataset.gp = 'tr-river'; card.appendChild(rv);
      if (__skip) { const d = mk('div', 'font-size:12px;font-weight:700;margin:5px 0 0', 'Go on with your saved run first.'); d.dataset.gp = 'tr-dbusy'; card.appendChild(d); }
      else if (!dashOpen()) { const d = mk('div', 'font-size:12px;font-weight:700;margin:5px 0 0;display:flex;align-items:center;gap:6px'); d.dataset.gp = 'tr-dlock'; d.append(pic(16, 18, q => lockAt(q, 8, 8)), document.createTextNode('Opens after ' + DASH_NEED + ' Acorn Hunts. You have finished ' + rn('hg') + '.')); d.firstChild.style.margin = '0'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:6px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:4px 22px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#BFE0E6;color:#4A3520', 'Start a dash'); go.dataset.gp = 'tr-dgo'; go.onclick = () => { if (!old()) return; closeHelp(); dashStart(); }; card.appendChild(go); }
      okBtn(); return; }
    if (helpTab == 'hunt') {
      big('60 seconds.', 'An autumn trail that always runs at the same speed. Get as many acorns as you can before the clock runs out.');
      big('No hearts.', 'A log, a rock, a hanging log or a bird only makes you stumble: the trail slows for a moment. Mud slows you while you run through it, so jump over it.');
      big('Golden acorns.', 'Worth 5. They hang high: jump twice to reach one.');
      big('Just for fun.', 'A hunt pays no points or tickets and is not saved. It keeps its own records. ' + (sawTouch ? 'The second button' : 'H or the second button') + ' on the start and end screens goes in and out.');
      const st3 = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center;margin:3px 0 0'); st3.dataset.gp = 'tr-hpics';
      [['Golden acorn: 5', q => goldAt(q, 30, 15, 1)], ['Mud: jump over', q => mudAt(q, 8, 15, 44)], ['The clock', q => clockAt(q, 30, 17, 1.05, .35)]].forEach(([n, fn]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 1px 2px'); d.dataset.pic = n; d.append(pic(60, 30, fn), mk('div', 'font-size:9.5px;font-weight:600;line-height:1.1', n)); st3.appendChild(d); });
      [['Best hunt', 'hb'], ['Hunts', 'hg'], ['Hunt acorns', 'ha']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.3', A.fmt(rn(k))), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.hrec = k; st3.appendChild(d); });
      card.appendChild(st3);
      const fr = mk('div', 'font-size:12px;font-weight:600;margin:5px 0 0', rn('ha') >= FROST_NEED ? 'You have the Frost coat. Put it on in How to play.' : 'The Frost coat: ' + FROST_NEED + ' hunt acorns in all. You have ' + A.fmt(rn('ha')) + '.'); fr.dataset.gp = 'tr-frost'; card.appendChild(fr);
      if (__skip) { const d = mk('div', 'font-size:12px;font-weight:700;margin:5px 0 0', 'Go on with your saved run first.'); d.dataset.gp = 'tr-hbusy'; card.appendChild(d); }
      else if (!huntOpen()) { const d = mk('div', 'font-size:12px;font-weight:700;margin:5px 0 0;display:flex;align-items:center;gap:6px'); d.dataset.gp = 'tr-hlock'; d.append(pic(16, 18, q => lockAt(q, 8, 8)), document.createTextNode('Opens after ' + HUNT_NEED + ' runs of Trail Runner. You have run ' + rn('g') + '.')); d.firstChild.style.margin = '0'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:6px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:4px 22px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#F6D45A;color:#4A3520', 'Start a hunt'); go.dataset.gp = 'tr-hgo'; go.onclick = () => { if (!old()) return; closeHelp(); huntStart(); }; card.appendChild(go); }
      okBtn(); return; }
    line('Jump.', sawTouch ? 'Tap the sky to jump. Tap again in the air for a double jump.' : 'Space, W or the up arrow. Press again in the air for a double jump. Hold it to hop again as you land.'); card.lastChild.append(mk('b', '', ' Pause. '), document.createTextNode(sawTouch ? 'The round button.' : 'The round button next to the score, or Q.'));
    line('Duck.', sawTouch ? 'Hold the bottom of the screen. In the air it drops you fast.' : 'Hold the down arrow or S. In the air it drops you fast.');
    line('Points.', '1 for every metre and 20 for an acorn. A hit costs a heart, and the run ends with none left. The trail speeds up to a top speed, and the sky goes from day to sunset to night.');
    const strip = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center;margin:3px 0 0'); strip.dataset.gp = 'tr-pics';
    [['Log: jump', q => logAt(q, 13, 28, 34, 24)], ['Rock: jump', q => rockAt(q, 15, 28, 30, 25)], ['Tall rock: jump twice', q => { q.scale(.48, .48); rockAt(q, 46, 60, 32, 58); }], ['Hanging log: duck', q => branchAt(q, 2, 27, 56, 15, 0)], ['Bird: duck', q => birdAt(q, 15, 25, 3)], ['Acorn: 20 points', q => acornAt(q, 30, 15, 1.05)]].forEach(([n, fn]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 1px 2px'); d.dataset.pic = n; d.append(pic(60, 30, fn), mk('div', 'font-size:9.5px;font-weight:600;line-height:1.1', n)); strip.appendChild(d); });
    card.appendChild(strip);
    head('Your records on this device');
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'tr-rec';
    [['Best score', 'bs'], ['Longest run', 'bd', ' m'], ['Most acorns', 'ba'], ['Acorns', 'ac'], ['Metres run', 'td'], ['Runs', 'g']].forEach(([n, k, u]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 1px'); d.append(mk('div', 'font-size:13px;font-weight:700;line-height:1.15', A.fmt(rn(k)) + (u || '')), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Coat (the metres you have run in all earn more)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px'); const cur = skNow();
    SK.filter(e => !e.mp && !e.y3).forEach(e => { const open = has(e), bt = mk('button', 'border:'+(cur.k == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur.k == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:1px 0;font-family:'+A.font+';font-weight:700;font-size:9.5px;white-space:nowrap;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(64, 31, q => { q.scale(.56, .56); foxAt(q, 62, 53, 44, .5, e); }), mk('div', '', open ? e.n : e.dn ? e.dn + ' dashes' : e.hn ? e.hn + ' hunt acorns' : e.need.toLocaleString('en-US') + ' m')); if (open) bt.onclick = ev => { if (!old()) return; const kb = ev && ev.detail === 0; REC.sk = e.k; saveRec(); closeHelp(); openHelp(); if (kb && helpEl) { const nb = helpEl.querySelector('[data-sk=' + e.k + ']'); if (nb) nb.focus(); } }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab' && helpEl) { e.preventDefault(); e.stopPropagation(); const bs = [...helpEl.querySelectorAll('button')].filter(q => q.dataset.open != '0'); if (bs.length) { const i = bs.indexOf(document.activeElement); bs[i < 0 ? (e.shiftKey ? bs.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); } return; }   /* 44r: Tab and Shift+Tab stay in the card; locked coats are skipped */
    if (e.key != 'Escape' && (e.key == 'Enter' || e.key == ' ') && e.target && e.target.tagName == 'BUTTON' && helpEl && helpEl.contains(e.target)) { e.stopPropagation(); return; }   /* a focused tab or button is pressed, the card stays */
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (e.key.length == 1 || e.key.indexOf('Arrow') == 0) e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  const fx = dt => { overT = Math.max(0, overT - dt); pauseT = Math.max(0, pauseT - dt); shT = Math.max(0, shT - dt); flashT = Math.max(0, flashT - dt); pops.forEach(q => { q.t -= dt; q.y -= 34*dt; }); pops = pops.filter(q => q.t > 0);
    parts.forEach(q => { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += 300*dt; }); parts = parts.filter(q => q.t > 0);
    sureT = Math.max(0, sureT - dt); if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) { ban = {txt:banQ.shift(), t:1.6}; if (banQ.length) ban.t = 1.2; }
    const d1 = stage == 1 ? 1 : 0, d2 = stage == 2 ? 1 : 0; duskT += clamp(d1 - duskT, -dt*.5, dt*.5); nightT += clamp(d2 - nightT, -dt*.5, dt*.5); };
  const offL = A.loop(dt => { ML = null; A.mood(() => ({danger: st=="play" && lives==1 && mode == 'run', boss: false})); t += dt; dt = Math.min(dt, .033); duck = kDuck || dbgDuck || fDuck(); fx(dt);
    if (st == 'play' && !paused && readyT > 0) { readyT = Math.max(0, readyT - dt); if (readyT == 0 && readyJ) { readyJ = false; jump(); } }   /* READY after a pause: nothing moves */
    else if (st == 'play' && !paused) { if (mode == 'hunt') { slowT = Math.max(0, slowT - dt); speed = HUNT_S*(slowT > 0 ? .45 : 1); } else if (mode == 'dash') { slowT = Math.max(0, slowT - dt); speed = dSp*(slowT > 0 ? .45 : 1); } else if (mode == 'day') { slowT = Math.max(0, slowT - dt); speed = DAY_S*(slowT > 0 ? .45 : 1); } else speed = Math.min(MAXS(), speed + dt * A.D(4,6,8)); dist += speed*dt;
      if (duck && p.y < GROUND) p.vy += 2600*dt;   // ducking in the air drops you fast
      p.vy += GRAV*dt; p.y += p.vy*dt; if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.jumps = 0; const landed = air; if (air) { air = false; A.tone(150, .04, 'triangle', .03); burst(PX - 2, GROUND, 'rgba(251,247,238,.85)', 4, 10); } if (jumpBuf > 0) { jumpBuf = 0; jump(); } else if (landed && kJump) jump(); } if (p.y < GROUND - .5) air = true; p.inv = Math.max(0, p.inv - dt); jumpBuf = Math.max(0, jumpBuf - dt);
      if (mode == 'hunt') huntStep(dt); else if (mode == 'dash') dashStep(dt); else if (mode == 'day') dayStep(dt); else {
      // patterns appear at the right edge; the next one is at least (air time + reaction time) of running away
      if (dist + w + 20 >= nextAt) { const lvl = intensity(), r = Math.random(), X = w + 20, J = speed*AIR();
        const pats = [['log'], ['rock'], ['branch'], ['bird']];
        if (lvl >= 1 || speed >= MAXS()) pats.push(['log','log2'], ['tall']);
        if (lvl >= 2) pats.push(['log','branchAfter'], ['rock','birdAfter']);
        if (lvl >= 3) pats.push(['branch','branch2'], ['tall','logAfter']);
        const pat = pats[Math.floor(r * pats.length)]; let x = X, extra = 0;
        pat.forEach(k => { const after = k.endsWith('After'), base = k.replace('After','').replace('2',''); if (after) x += J + speed*.3; else if (k.endsWith('2')) x += base == 'log' ? 70 : 90;
          if (base == 'log') obs.push({x, y:GROUND, w:34, h:26, k:'log'});
          else if (base == 'rock') obs.push({x, y:GROUND, w:30, h:38, k:'rock'});
          else if (base == 'tall') obs.push({x, y:GROUND, w:32, h:58, k:'rock'});
          else if (base == 'branch') obs.push({x, y:GROUND-28, w:60, h:18, k:'branch'});
          else if (base == 'bird') obs.push({x, y:GROUND-28, w:30, h:18, k:'bird'});
          extra = x - X; });
        if (Math.random() < .7) for (let i = 0; i < 3; i++) items.push({x:X + 80 + extra + i*28, y:GROUND - 30 - Math.random()*80});
        nextAt = dist + w + 20 + extra + J + speed*REACT() + Math.random()*A.D(320, 260, 200); }
      // forgiving hitboxes: a slimmer runner and obstacles trimmed by 4 px
      const ph = duck && p.y >= GROUND ? 22 : 42, px = 90;
      for (const o of obs) { o.x -= speed*dt; if (o.x + 4 < px + 10 && o.x + o.w - 4 > px - 10 && p.y - ph < o.y - 3 && p.y > o.y - o.h + 4) { o.x = -999; hit(); } }
      for (const it of items) { it.x -= speed*dt; if (Math.abs(it.x - px) < 18 && Math.abs(it.y - (p.y - 22)) < 26 + 6*A.U('magnet')) { pop(px + 14, it.y - 8, '+20', '#F6D45A'); burst(px + 6, it.y, '#F6D45A', 4, 50); it.x = -999; acorns++; A.sfx('coin'); } }
      obs = obs.filter(o => o.x > -80); items = items.filter(it => it.x > -20);
      if (st != 'over') { score = Math.floor(dist/10) + acorns*20; api.score(score); }   /* 40h: the end screen shows the score that was handed in */
      if (st == 'play') { const m = metres(); if (m >= nextMark) { A.tone(660, .07, 'triangle', .04); A.tone(880, .09, 'triangle', .04, .07); if (nextMark % 1000 == 0) say(A.fmt(nextMark) + ' m'); nextMark += 500; }
        const sg = Math.floor(m/1500) % 3; if (sg != stage) { stage = sg; say(['MORNING', 'SUNSET', 'NIGHT RUN'][sg]); }
        if (!topSaid && speed >= MAXS() - .5) { topSaid = true; say('TOP SPEED'); }
        if (!A.immortal && !recBad) while (medSaid < 3 && score >= MED[0].lim[medSaid]) { medSaid++; say(MN[medSaid].toUpperCase() + ' MEDAL SCORE'); A.tone(784, .08, 'triangle', .04); A.tone(1047, .12, 'triangle', .04, .09); } }   /* 46f: said once when the score of this run passes a medal you do not hold; the medal itself is handed out with the record, at the end */ } }
    for (const hh of hills) { hh.x -= (st == 'play' ? (paused || readyT > 0 ? 0 : speed*.3) : 20)*dt; if (hh.x < -120) hh.x += 720; }
    g.save(); if (shT > 0 && !low()) g.translate((Math.random() - .5)*7*shT/.25, (Math.random() - .5)*5*shT/.25);
    scene();
    if (obs) for (const o of obs) { if (o.x > w + 150) continue; if (o.k == 'log') logAt(g, o.x, o.y, o.w, o.h); else if (o.k == 'rock') rockAt(g, o.x, o.y, o.w, o.h); else if (o.k == 'branch') branchAt(g, o.x, o.y, o.w, o.h, -4); else if (o.k == 'mud') mudAt(g, o.x, o.y, o.w); else if (o.k == 'creek') creekAt(g, o.x, o.y, o.w); else if (o.k == 'hog') hogAt(g, o.x, o.y, low() ? 0 : Math.sin(t*14)*2); else birdAt(g, o.x, o.y, low() ? 2 : Math.sin(t*16)*4); }
    if (items) for (const it of items) if (it.x < w + 30) (it.f ? featherAt : it.g ? goldAt : acornAt)(g, it.x, it.y + (low() ? 0 : Math.sin(t*5 + it.x*.02)*1.5), 1);
    for (const q of parts) { g.globalAlpha = Math.min(1, q.t*4); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, 3, 0, TAU); g.fill(); } g.globalAlpha = 1;
    if (mode == 'dash' && dGh && st == 'play') { const gx = PX + ghAt(dT*100) - (dist || 0); if (gx > -50 && gx < w + 50) { g.save(); g.globalAlpha = .42; foxAt(g, gx, GROUND, 44, paused || readyT > 0 ? 0 : Math.sin(t*18 + 1), {k:'ghost', a:'#FBF7EE', b:'#C9CED2'}); g.restore(); } }   /* 46f: the pale runner of your fastest dash */
    if (p && !(p.inv > 0 && Math.sin(t*25) > 0)) { const px = 90, ph = duck && p.y >= GROUND ? 24 : 44, run = st == 'play' && !paused && readyT <= 0 ? Math.sin(t*(slowT > 0 && mode != 'run' ? 9 : 18)) : 0, coat = skNow();
      if (p.y < GROUND - 2) { g.fillStyle = 'rgba(43,33,24,.18)'; g.beginPath(); g.ellipse(px, GROUND + 3, clamp(16 - (GROUND - p.y)*.06, 6, 16), 3.5, 0, 0, TAU); g.fill(); }
      A.charAnim(g, px, p.y, {seed:6, walk:run ? t : 0, box:[-36, -62, 66, 68], feet:0}, t, g => { g.translate(-px, -p.y);   /* ART 5 */
      foxAt(g, px, p.y, ph, p.y < GROUND - 2 ? .7 : run, coat); }); }
    g.textAlign = 'center'; g.font = '700 15px ' + A.font; for (const q of pops) { g.globalAlpha = Math.min(1, q.t*3); g.lineWidth = 4; g.strokeStyle = INK; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    if (flashT > 0) { g.fillStyle = 'rgba(200,85,61,' + (flashT*1.6) + ')'; g.fillRect(0, 0, w, h); }
    // the score, acorns and metres on the left, the hearts on the right
    g.fillStyle = 'rgba(251,247,238,.88)'; rr(g, 8, 6, 150, 44, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#121313'; g.font = '700 17px ' + A.font; g.textAlign = 'left'; g.fillText(mode == 'dash' ? (st == 'over' ? tf(dCs) : dT.toFixed(1) + ' s') : mode == 'day' ? (acorns || 0) + ' of ' + yN : A.fmt(score || 0), 17, 26);
    if (mode == 'hunt') { acornAt(g, 23, 37, .72); g.font = '600 13px ' + A.font; g.fillText('ACORN HUNT', 34, 44); g.textAlign = 'right'; g.fillText(hGold ? hGold + ' gold' : '', 150, 26); }
    else if (mode == 'dash') { featherAt(g, 22, 38, .62); g.font = '600 13px ' + A.font; g.fillText('CREEK DASH', 34, 44); }
    else if (mode == 'day') { acornAt(g, 23, 37, .72); g.font = '600 13px ' + A.font; g.fillText('DAILY TRAIL', 34, 44); g.textAlign = 'right'; g.fillStyle = yHits ? '#A8402A' : '#121313'; g.fillText(yHits ? yHits + (yHits == 1 ? ' slip' : ' slips') : '', 150, 26); }
    else { acornAt(g, 23, 37, .72); g.font = '600 13px ' + A.font; g.fillText(String(acorns || 0), 34, 44); g.textAlign = 'right'; g.fillText(A.fmt(metres()) + ' m', 150, 44); }
    if (mode == 'run' || mode == 'hunt') { const e = medNow(), v = mode == 'hunt' ? (acorns || 0) : (score || 0), ti = tierOf(e, v); if (!recBad && st == 'play') { const L0 = ti ? e.lim[ti - 1] : 0, L1 = ti < 3 ? e.lim[ti] : 0, f = ti >= 3 ? 1 : clamp((v - L0)/(L1 - L0), 0, 1); g.fillStyle = 'rgba(251,247,238,.88)'; rr(g, 8, 54, 150, 17, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); medalAt(g, 19, 63.5, 5, Math.min(3, ti + 1)); g.fillStyle = '#DAD5C2'; rr(g, 30, 60, 62, 6, 3); g.fill(); g.fillStyle = MC[Math.min(3, ti + 1)][0]; rr(g, 30, 60, Math.max(6, 62*f), 6, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; rr(g, 30, 60, 62, 6, 3); g.stroke(); g.fillStyle = '#121313'; g.font = '700 10.5px ' + A.font; g.textAlign = 'right'; g.fillText(ti >= 3 ? 'GOLD' : fmtN(L1), 152, 67); } }   /* 48j: the next medal of this run or hunt */
    if (mode == 'dash' || mode == 'day') { const f = clamp((dist || 0)/(modeLen()*10), 0, 1); g.fillStyle = 'rgba(251,247,238,.88)'; rr(g, w - 124, 6, 116, 40, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#121313'; g.font = '700 15px ' + A.font; g.textAlign = 'right'; g.fillText(A.fmt(Math.max(0, modeLen() - metres())) + ' m to go', w - 17, 25); g.fillStyle = '#DAD5C2'; rr(g, w - 116, 33, 100, 6, 3); g.fill(); g.fillStyle = mode == 'day' ? '#E08A4E' : '#5F9FB8'; rr(g, w - 116, 33, Math.max(6, 100*f), 6, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; rr(g, w - 116, 33, 100, 6, 3); g.stroke(); if (dGh && st == 'play') { const gf = clamp(ghAt(dT*100)/(DASH_M*10), 0, 1); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(w - 116 + 100*gf, 36, 4, 0, TAU); g.fill(); ol(g, 1.5); } }
    else if (mode == 'hunt') { const f = clamp(hT/HUNT_T, 0, 1), lowT = hT <= 10 && st == 'play'; g.fillStyle = lowT ? 'rgba(243,182,166,.95)' : 'rgba(251,247,238,.88)'; rr(g, w - 100, 6, 92, 40, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); clockAt(g, w - 82, 24, 1, f); g.fillStyle = '#121313'; g.font = '700 17px ' + A.font; g.textAlign = 'right'; g.fillText(Math.ceil(Math.max(0, hT)) + ' s', w - 17, 26); g.fillStyle = '#DAD5C2'; rr(g, w - 66, 33, 50, 6, 3); g.fill(); g.fillStyle = lowT ? '#C8553D' : '#E3B23C'; rr(g, w - 66, 33, 50*f, 6, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; rr(g, w - 66, 33, 50, 6, 3); g.stroke(); }
    else { const n = clamp(lives || 0, 0, 50), many = n > 6, hw = many ? 62 : Math.max(1, n)*20 + 10; g.fillStyle = 'rgba(251,247,238,.88)'; rr(g, w - 8 - hw, 6, hw, 26, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      if (many) { heartAt(g, w - 8 - hw + 16, 19, 1); g.fillStyle = '#121313'; g.font = '700 14px ' + A.font; g.textAlign = 'left'; g.fillText('x ' + n, w - 8 - hw + 29, 24); } else for (let i = 0; i < n; i++) heartAt(g, w - 23 - i*20, 19, 1); }
    if (ban && st == 'play') { g.font = '700 16px ' + A.font; g.textAlign = 'center'; const bw = g.measureText(ban.txt).width + 30, a = Math.min(1, ban.t*4, (1.6 - ban.t)*6); g.globalAlpha = Math.max(0, a); g.fillStyle = '#F6D45A'; rr(g, w/2 - bw/2, 58, bw, 28, 14); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#4A3520'; g.fillText(ban.txt, w/2, 78); g.globalAlpha = 1; }
    if (sawTouch && st == 'play' && dist < 1800) { g.globalAlpha = .8; g.fillStyle = '#FBF1DC'; g.font = '600 13px ' + A.font; g.textAlign = 'center'; g.fillText('hold down here to duck', w/2, GROUND + 34); g.globalAlpha = 1; }
    if (st == 'play' && !paused) { g.fillStyle = INK; g.beginPath(); g.arc(PB.x, PB.y, PB.r + 2.5, 0, TAU); g.fill(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(PB.x, PB.y, PB.r, 0, TAU); g.fill(); g.fillStyle = '#015640'; rr(g, PB.x - 6, PB.y - 6, 4.5, 12, 1.5); g.fill(); rr(g, PB.x + 1.5, PB.y - 6, 4.5, 12, 1.5); g.fill(); }   /* the pause button */
    if (st == 'play' && !paused && readyT > 0) { g.font = '700 18px ' + A.font; g.textAlign = 'center'; g.fillStyle = INK; rr(g, w/2 - 58.5, 127.5, 117, 39, 20); g.fill(); g.fillStyle = '#F6D45A'; rr(g, w/2 - 56, 130, 112, 34, 17); g.fill(); g.fillStyle = '#4A3520'; g.fillText('READY', w/2, 153); }
    if (st == 'play' && paused) { g.fillStyle = mode != 'run' ? 'rgba(1,62,48,.97)' : 'rgba(1,62,48,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '700 32px ' + A.font; g.fillText('PAUSED', w/2, 128); g.fillStyle = '#fff'; g.font = '500 15px ' + A.font;
      if (mode != 'run') { const sure = sureT > 0; g.fillStyle = INK; rr(g, LB.x - 2.5, LB.y - 2.5, LB.w + 5, LB.h + 5, 20); g.fill(); g.fillStyle = sure ? '#F3B6A6' : '#EDE9D8'; rr(g, LB.x, LB.y, LB.w, LB.h, 17); g.fill(); g.fillStyle = '#4A3520'; g.font = '700 14px ' + A.font; g.fillText(sure ? 'Sure? Press it again' : (sawTouch ? '' : 'L: ') + 'Leave this ' + (mode == 'hunt' ? 'hunt' : mode == 'dash' ? 'dash' : 'trail'), w/2, LB.y + 21); g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; }   /* 48j */
      g.fillText(mode == 'day' ? (acorns || 0) + ' of ' + yN + ' acorns, ' + A.fmt(Math.max(0, DAY_M - metres())) + ' m to go' : mode == 'dash' ? dT.toFixed(1) + ' seconds, ' + A.fmt(Math.max(0, DASH_M - metres())) + ' m to go' : mode == 'hunt' ? acorns + (acorns == 1 ? ' acorn, ' : ' acorns, ') + Math.ceil(hT) + ' seconds left' : A.fmt(score) + ' points, ' + A.fmt(metres()) + ' m', w/2, 160); g.fillText(sawTouch ? 'Tap to go on.' : 'Press Space or click to go on.', w/2, 184); }
    if (st == 'over' && mode == 'hunt') overlay(hNew ? 'NEW BEST!' : 'TIME!', [acorns + (acorns == 1 ? ' acorn' : ' acorns') + (hGold ? ', ' + hGold + ' of them golden' : ''), hCoat ? 'New coat: Frost' : 'Best hunt: ' + A.fmt(Math.max(rn('hb'), A.immortal ? 0 : acorns)), overT > 0 ? '' : sawTouch ? 'Tap to hunt again.' : 'Press Space or click to hunt again.'], hNew ? '#F6D45A' : null);
    if (st == 'over' && mode == 'dash') overlay(dNew ? 'NEW BEST!' : 'FINISH!', [tf(dCs) + ' for ' + A.fmt(DASH_M) + ' m', (dHits ? dHits + (dHits == 1 ? ' stumble' : ' stumbles') : 'No stumbles') + ', ' + dFe + (dFe == 1 ? ' feather' : ' feathers'), dCoat ? 'New coat: River' : 'Best dash: ' + tf(A.immortal || !rn('db') ? dCs : rn('db')), overT > 0 ? '' : sawTouch ? 'Tap to dash again.' : 'Press Space or click to dash again.'], dNew ? '#F6D45A' : null);
    if (st == 'over' && mode == 'day') { const ls = [acorns + ' of ' + yN + ' acorns, ' + (yHits ? yHits + (yHits == 1 ? ' stumble' : ' stumbles') : 'no stumbles'), '', '', yCoat ? 'New coat: Dawn' : yStars >= 3 ? 'Every acorn and not one stumble.' : yStars == 2 ? 'Three stars: every acorn and no stumble.' : 'Two stars: one stumble at most.', overT > 0 ? '' : sawTouch ? 'Tap to run it again.' : 'Press Space or click to run it again.'];
      overlay(yStars >= 3 ? 'PERFECT!' : 'FINISH!', ls, yStars >= 3 ? '#F6D45A' : null); const yy = 152 - ls.length*11 + 32 + 28; for (let i = 0; i < 3; i++) starAt(g, w/2 - 34 + i*34, yy, 14, i < yStars); }   /* 48j: the stars sit in the two empty lines */
    if (st == 'ready') overlay('TRAIL RUNNER', __skip ? ['Saved run: ' + A.fmt(score) + ' points, ' + A.fmt(metres()) + ' m.', sawTouch ? 'Tap to go on.' : 'Press Space or click to go on.'] : sawTouch ? ['Tap to jump. Tap again in the air for a double jump.', 'Hold the bottom of the screen to duck', 'under hanging logs and birds.', 'Tap to start.'] : ['Space or the up arrow jumps.', 'Press again in the air for a double jump.', 'The down arrow or S ducks under hanging logs and birds.', 'Press Space or click to start.']);
    if (st == 'over' && mode == 'run') overlay(newBest ? 'NEW BEST!' : 'TRIPPED!', [A.fmt(score) + ' points', A.fmt(metres()) + ' m and ' + acorns + (acorns == 1 ? ' acorn' : ' acorns'), newCoat ? 'New coat: ' + newCoat : 'Best: ' + A.fmt(Math.max(rn('bs'), A.immortal ? 0 : score)), overT > 0 ? '' : sawTouch ? 'Tap to run again.' : 'Press Space or click to run again.'], newBest ? '#F6D45A' : null); });
  const copy = o => JSON.parse(JSON.stringify(o));
  A._dbg = A._dbg || {}; A._dbg.runner = () => ({p, obs, items, speed, lives, st, dist, max:MAXS(), jump,
    gp:() => copy({st, skip:__skip, score, acorns, lives, dist, m:metres(), speed, p, duck, overT, help:helpOpen, rec:REC, recBad, coat:skNow().k, touch:sawTouch, stage, nextMark, ban:ban && ban.txt, banQ, pops:pops.map(q => q.txt), parts:parts.length, shT, newBest, newCoat, HB, nobs:obs.length, nitems:items.length, pend:!!pend, bad:!!badSnap, kJump, kDuck, fingers:[...fingers.values()].join(''), mode, paused, pauseT, readyT, hT, slowT, hGold, hNew, hCoat, HN, PB, hOpen:huntOpen(), HUNT_T, HUNT_S, HUNT_NEED, FROST_NEED, obs, items, tab:helpTab, HD, dT, dSp, dFe, dNew, dCoat, dHits, dCs, readyJ, dOpen:dashOpen(), DASH_M, DASH_NEED, RIVER_NEED, D0, DMAX, slow:slowT, MED, EMBER_NEED, med:MED.map(medalOf), mpts:mPts(), newMd, emberNew, medSaid, mline:medLine(medNow()), dSpl, dGh, gh:ghAt(dT*100), HY, LB, sureT, yN, yHits, yStars, yNewS, yDay, yToday:yToday(), yOpen:dayOpen(), DAY_M, DAY_S, DAY_NEED, day:dayNo(), ML, yCoat, yHalf, yRow:yRow(), yBest:yBest(), DAWN_NEED, DAY2}),
    art:{medalAt, foxAt, starAt}, dayBefore, day:dayStart, hy:hyPress, quit, say, fx,
    hunt:huntStart, pause, blur:bl, vis, hn:hnPress, dash:dashStart, hd:hdPress,
    help:openHelp,
    set:o => { if (o.speed) speed = o.speed; if (o.dist) { dist = o.dist; syncRun(); } if (o.duck !== undefined) dbgDuck = o.duck; if (o.clear) { obs = []; items = []; nextAt = dist + 1e7; } if (o.ob) obs.push(Object.assign({y:GROUND, w:34, h:26, k:'log'}, o.ob)); if (o.item) items.push(o.item); if (o.lives !== undefined) lives = o.lives; if (o.overT !== undefined) overT = o.overT; if (o.inv !== undefined) p.inv = o.inv; if (o.td !== undefined) REC.td = o.td; if (o.nextAt) nextAt = o.nextAt; if (o.touch !== undefined) sawTouch = o.touch; if (o.hT !== undefined) hT = o.hT; if (o.g !== undefined) REC.g = o.g; if (o.ha !== undefined) REC.ha = o.ha; if (o.pauseT !== undefined) pauseT = o.pauseT; if (o.readyT !== undefined) readyT = o.readyT; if (o.y !== undefined) { p.y = o.y; p.vy = 0; } if (o.hg !== undefined) REC.hg = o.hg; if (o.dg !== undefined) REC.dg = o.dg; if (o.dSp) dSp = o.dSp; if (o.dT !== undefined) dT = o.dT; if (o.dDist !== undefined) dist = o.dDist; if (o.acorns !== undefined) acorns = o.acorns; if (o.rec) Object.assign(REC, o.rec); if (o.day !== undefined) dayFix = o.day; if (o.sureT !== undefined) sureT = o.sureT; if (o.slowT !== undefined) slowT = o.slowT; }});
  reset(); st = 'ready';
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 40h: a loaded run that is not continued yet stays saved, and a save that cannot be read is handed back untouched until a new run is under way
  const fin = v => typeof v == 'number' && isFinite(v);
  const okSnap = R => !!R && R.v == 1 && !!R.p && fin(R.p.y) && fin(R.p.vy) && fin(R.p.jumps) && fin(R.p.inv) && Array.isArray(R.obs) && R.obs.every(o => o && fin(o.x) && fin(o.y) && fin(o.w) && fin(o.h)) && Array.isArray(R.items) && R.items.every(o => o && fin(o.x) && fin(o.y)) && fin(R.speed) && R.speed > 0 && fin(R.dist) && R.dist >= 0 && fin(R.score) && fin(R.acorns) && fin(R.lives);
  api.snap && api.snap(() => (mode == 'run' && (st == 'play' || st == 'quiz')) ? {v:1, p, obs, items, speed, dist, score, acorns, lives, nextAt} : (pend || badSnap || null));
  { const R0 = api.resume; if (R0) { if (okSnap(R0)) { try { const S = copy(R0); ({p, obs, items, speed, dist, score, acorns, lives} = S); nextAt = S.nextAt || dist + 600; api.score(score); __skip = true; st = 'ready'; pend = R0; syncRun(); duskT = stage == 1 ? 1 : 0; nightT = stage == 2 ? 1 : 0; } catch(e) { console.error('[save] runner resume failed', e); } } else { badSnap = R0; console.warn('[save] runner: the saved run could not be read and was left as it is'); } } }
  return () => { offK(); offL(); window.removeEventListener('keyup', ku); window.removeEventListener('blur', bl); document.removeEventListener('visibilitychange', vis); window.removeEventListener('keydown', helpKey, true); closeHelp(); try { delete A._dbg.runner; } catch (e) {} };
}});

// =====================================================================================================
// PINE PINBALL — flippers, bumpers, drop targets and multiball. (39p: Games Polish lap 1)
// =====================================================================================================
A.register('pinball', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 39p (Games Polish, lap 1): the canvas sits in a centred wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:420px;height:620px;margin:0 auto'; wrap.dataset.gp = 'pb-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 420, 620); c.style.touchAction = 'none';
  const K = keysDown(); let st = 'ready', balls, score, ballsLeft, t = 0, quiz = false, lFlip = 0, rFlip = 0, lAng = .5, rAng = .5, lUp = false, rUp = false, targets, mult = 1, multT = 0, plunge = 0, charging = false, lights = 0;
  const BUMP_C = [{x:140, y:180, r:24, c:'#D9624F'}, {x:280, y:180, r:24, c:'#6FA8CF'}, {x:210, y:260, r:24, c:'#E0B84A'}, {x:110, y:330, r:16, c:'#9C86C2'}, {x:310, y:330, r:16, c:'#6FA65A'}];
  const BUMP_M = [{x:210, y:185, r:26, c:'#E6D9A8'}, {x:128, y:262, r:20, c:'#9C86C2'}, {x:292, y:262, r:20, c:'#6FA8CF'}, {x:210, y:335, r:15, c:'#D9624F'}]; let BUMP = BUMP_C;   /* 41w: the Moonlight Table has its own bumpers */
  // wall segments (x1,y1,x2,y2)
  const WALLS = [[20,620,20,90],[20,90,90,30],[90,30,330,30],[330,30,392,90],[392,90,392,620],[370,620,370,140],[20,470,120,545],[370,470,280,545],[60,400,60,470],[350,400,350,470],[60,470,120,505],[350,470,290,505]];
  const FL = {l:{x:128, y:552, len:62, side:1}, r:{x:282, y:552, len:62, side:-1}};
  // ---- 39p (Games Polish, lap 1): drawn table, two-thumb touch, hit feel, records, ball looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2-72, y:430, w:144, h:34};
  // records live on this device only (like wl-plat-rec, wl-maze-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-pinball-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-pinball-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { REC[k] = rn(k) + 1; };
  /* 45p (Games Polish, lap 4): medals for the two side modes, read from the best scores players already have (nothing new is stored); a gold medal opens the Crown ball */
  const MMED = [5000, 20000, 40000], QMED = [2500, 7500, 15000], MEDN = ['', 'Bronze', 'Silver', 'Gold'], MEDC = ['', '#C98A5A', '#C9CED6', '#E0B84A'], n3 = v => Number(v).toLocaleString('en-US');
  const medOf = (v, L) => v >= L[2] ? 3 : v >= L[1] ? 2 : v >= L[0] ? 1 : 0, medM = () => medOf(rn('nb'), MMED), medQ = () => medOf(rn('qb'), QMED), crownOpen = () => medM() == 3 || medQ() == 3;
  const medLine = md => { const L = md == 'm' ? MMED : QMED, m = md == 'm' ? medM() : medQ(); return m == 3 ? 'Gold medal.' : (m ? MEDN[m] + ' medal. ' + MEDN[m + 1] + ' at ' : MEDN[1] + ' medal at ') + n3(L[m]) + ' points.'; };
  let newMed = 0;
  const medBar = () => { if (mode == 'c') return null; const L = mode == 'm' ? MMED : QMED, v = score || 0, m = medOf(v, L), lo = m ? L[m - 1] : 0; return {tier:m, frac:m == 3 ? 1 : Math.max(0, Math.min(1, (v - lo)/(L[m] - lo)))}; };   /* this game's own score on the way to the next medal */
  const SK = [{k:'steel',n:'Steel',need:0},{k:'marble',n:'Blue Marble',need:10000},{k:'acorn',n:'Acorn',need:30000},{k:'gold',n:'Gold Star',need:80000},{k:'moon',n:'Moon',need:20000,m:1},{k:'ember',n:'Ember',need:10000,q:1},{k:'crown',n:'Crown',need:0,crown:1}]; const skOpen = e => e.crown ? crownOpen() : rn(skKey(e)) >= e.need; const skKey = e => e.m ? 'nb' : e.q ? 'qb' : 'bs', skMode = e => e.m ? 'm' : e.q ? 'r' : 'c';   // ball looks, earned by best score
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && skOpen(e) ? e.k : 'steel'; };
  let skin = skNow(), helpOpen = false, helpEl = null, overT = 0, pops = [], parts = [], shT = 0, newSk = '', runBump = 0, runTg = 0, runMb = 0, pb0 = 0, saidBest = false, ban = null, banQ = [], sawTouch = TOUCH, startKey = false, lampT = 0, launchT = 0, lastPow = 0;
  const trails = new Map();
  // ---- 41w (Games Polish, lap 2): pause, the Moonlight Table (own records, never saved, pays nothing), a save that cannot be read is handed back ----
  const NEED_M = 5000, PB = {x:24, y:50, r:13}, MB = {x:w/2-72, y:472, w:144, h:34};
  const SPIN = {x:61, y:205, a:0, v:0}, SLING = [{x1:60, y1:400, x2:120, y2:505, t:0}, {x1:350, y1:400, x2:290, y2:505, t:0}];
  let mode = 'c', paused = false, getT = 0, padT = 0, held = null, tgT = 0, runSpin = 0, runKick = 0, helpPage = 0, helpAt = 0, lightsC = 0;
  const sc = v => { if (mode == 'c') api.score(v); };   // the Moonlight Table never touches the arcade's score
  const moonOpen = () => rn('bs') >= NEED_M, bk = () => mode == 'm' ? 'nb' : mode == 'r' ? 'qb' : 'bs';
  const canSwap = () => st != 'play' && !__skip && overT <= 0 && !quiz;
  const swap = m => { if (!canSwap() || m == mode || (m == 'm' && !moonOpen()) || (m == 'r' && !rushOpen())) return false; if (mode == 'c') lightsC = lights; mode = m; BUMP = m == 'm' ? BUMP_M : BUMP_C; BUMP.forEach(B => B.hit = 0); st = 'ready'; lights = m == 'c' ? lightsC : 0; multT = 0; reset(); ban = null; banQ = []; pops = []; parts = []; newSk = ''; newMed = 0; newMds = []; ffNew = false; lnNew = false; arm = 0; gaveUp = false; return true; };
  const mbPress = () => { if (!canSwap() || helpOpen) return; if (mode != 'c') swap('c'); else if (moonOpen()) swap('m'); else openHelp(1); };
  const pause = () => { if (st != 'play' || paused || quiz) return; paused = true; padT = .35; getT = 0; arm = 0; fingers.clear(); lUp = rUp = false; charging = false; plunge = 0; };
  const resume = byKey => { if (!paused || padT > 0 || helpOpen) return; paused = false; getT = .6; arm = 0; startKey = !!byKey; };
  const onBlur = () => pause(), onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  // ---- 43z (Games Polish, lap 3): Sunset Rush (90 seconds on the clock, own records, never saved, pays nothing), a nudge in a rush, H and Tab on the card, drawn thumb pads ----
  const Q_NEED = 3, Q_S = 90, Q_BALL = 10000, NUDGE_S = 4, RB = {x:w/2-72, y:514, w:144, h:34}, NB = {x:396, y:50, r:13};
  let rushT = 0, rushGo = false, runSet = 0, nudT = 0, kbFoc = false;
  const rushOpen = () => rn('ts') >= Q_NEED, hPage = () => mode == 'm' ? 1 : mode == 'r' ? 2 : 0;
  const rbPress = () => { if (!canSwap() || helpOpen) return; if (mode == 'r') { if (moonOpen()) swap('m'); else openHelp(1); } else if (rushOpen()) swap('r'); else openHelp(2); };
  // a nudge bumps every ball on the table up and a little towards the middle, then rests. Only in a rush: Pine Pinball and the Moonlight Table play as before.
  const nudge = () => { if (mode != 'r' || st != 'play' || paused || quiz || getT > 0 || nudT > 0) return false; let any = false; balls.forEach(b => { if (!b.inLane) { b.vy -= 230; b.vx += (b.x < 205 ? 1 : -1)*40; any = true; } }); if (!any) return false; nudT = NUDGE_S; if (!A.lowFx) shT = .22; try { A.tone(150, .07, 'square', .05); } catch(e) {} return true; };
  const clockAt = (q, x, y, r, col) => { q.fillStyle = INK; q.beginPath(); q.arc(x, y, r + 1.8, 0, 7); q.fill(); q.fillRect(x - 1.6, y - r - 4.2, 3.2, 3.4); q.fillStyle = col || '#FBF7EE'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.strokeStyle = INK; q.lineWidth = Math.max(1.4, r*.22); q.lineCap = 'round'; q.beginPath(); q.moveTo(x, y - r*.62); q.lineTo(x, y); q.lineTo(x + r*.45, y + r*.2); q.stroke(); };
  const nudgeAt = (q, x, y, r, rest) => { q.fillStyle = INK; q.beginPath(); q.arc(x, y, r + 2.5, 0, 7); q.fill(); q.fillStyle = rest > 0 ? '#CFCBBB' : '#F0B27A'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); if (rest > 0) { q.fillStyle = '#F0B27A'; q.beginPath(); q.moveTo(x, y); q.arc(x, y, r, -Math.PI/2, -Math.PI/2 + 6.2832*(1 - rest)); q.closePath(); q.fill(); }
    q.strokeStyle = INK; q.lineWidth = r*.24; q.lineCap = 'round'; q.lineJoin = 'round'; for (const d of [-.3, .22]) { q.beginPath(); q.moveTo(x - r*.45, y + r*(d + .2)); q.lineTo(x, y + r*(d - .25)); q.lineTo(x + r*.45, y + r*(d + .2)); q.stroke(); } };
  const leafAt = (q, x, y, s, a, col) => { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = col; q.beginPath(); q.moveTo(0, -s); q.quadraticCurveTo(s*.75, -s*.2, 0, s); q.quadraticCurveTo(-s*.75, -s*.2, 0, -s); q.fill(); q.restore(); };
  const padAt = (q, x, y, on, side) => { q.globalAlpha = on ? 1 : .8; q.fillStyle = INK; q.beginPath(); q.arc(x, y, 18.5, 0, 7); q.fill(); q.fillStyle = on ? '#F6D45A' : '#FBF7EE'; q.beginPath(); q.arc(x, y, 16, 0, 7); q.fill(); q.strokeStyle = INK; q.lineWidth = 6.5; q.lineCap = 'round'; q.beginPath(); q.moveTo(x - side*8, y - (on ? -4 : 4)); q.lineTo(x + side*8, y + (on ? -4 : 4)); q.stroke(); q.strokeStyle = '#D9824A'; q.lineWidth = 3; q.stroke(); q.globalAlpha = 1; };
  const onSpin = () => { runSpin++; inc('ns'); pop(SPIN.x + 8, SPIN.y - 16, '+' + A.fmt(20*mult), '#E6D9A8'); try { A.tone(820 + (runSpin % 3)*60, .03, 'triangle', .03); } catch(e) {} };
  const onKick = S => { runKick++; inc('nk'); const mx = (S.x1 + S.x2)/2, my = (S.y1 + S.y2)/2; pop(mx + (S.x2 > S.x1 ? 22 : -22), my - 8, '+' + A.fmt(10*mult), '#E6D9A8'); burst(mx, my, '#E6D9A8', 4); try { A.tone(330, .05, 'square', .04); } catch(e) {} };
  const pop = (x, y, txt, col) => { pops.push({x, y, txt, c:col || '#FBF7EE', t:.9}); if (pops.length > 12) pops.shift(); };
  const say = txt => { if (banQ.filter(q => !/MEDAL: |FIREFLIES|LANTERNS/.test(q)).length < 5) banQ.push(txt); };   /* 41w: room for five lines, so a new ball's line is not dropped; 47l: the new medal lines wait in the same line but do not take that room */
  /* ---- 47l (Games Polish, lap 5): six medals read from the records players already have (nothing new is stored for them), a Medals page in the card, the Fireflies for 6 medal points, End this game on the pause screen of a side mode ---- */
  const MDS = [{k:'bs', n:'Top Score', lab:'Best score in Pine Pinball', lim:[10000, 30000, 80000]}, {k:'bm', n:'Bumper Bouncer', lab:'Bumper bounces in Pine Pinball', lim:[100, 500, 2000]}, {k:'tg', n:'Target Tapper', lab:'Targets down in Pine Pinball', lim:[40, 200, 800]}, {k:'mb', n:'Multiball Maker', lab:'Multiballs in Pine Pinball', lim:[1, 5, 20]}, {k:'nb', n:'Moonlight', lab:'Best score on the Moonlight Table', lim:MMED, old:1}, {k:'qb', n:'Sunset Rush', lab:'Best score in a Sunset Rush', lim:QMED, old:1}];
  const mdOf = e => recBad ? 0 : medOf(rn(e.k), e.lim), mPts = () => MDS.reduce((a, e) => a + mdOf(e), 0), FF_NEED = 6, ffOpen = () => mPts() >= FF_NEED, ffNow = () => REC.ff == 1 && ffOpen();
  let md0 = {}, pts0 = 0, ffOn = false, ffNew = false, newMds = [], gaveUp = false, ffT = 0;
  /* ---- 50a (Games Polish, lap 6): End this game asks twice, the Lanterns for 12 medal points (a look only), the best multiplier as a record ---- */
  const LN_NEED = 12, lnOpen = () => mPts() >= LN_NEED, lnNow = () => REC.ln == 1 && lnOpen(), GB2 = {x:w/2 - 104, y:472, w:208, h:34}, LNS = [{x:42, y:120}, {x:350, y:120}, {x:40, y:368}, {x:350, y:368}];
  let arm = 0, lnOn = false, lnNew = false, bx0 = 0, saidBx = false;
  // a lantern on a short post, seen from the side like the pines: glow 0 = not lit
  const lanternAt = (q, x, y, s, glow) => { q.lineJoin = 'round'; q.lineCap = 'round';
    if (glow > 0) { q.fillStyle = 'rgba(246,212,90,' + Math.min(.4, .15*glow).toFixed(3) + ')'; q.beginPath(); q.arc(x, y - 21*s, 19*s, 0, 7); q.fill(); q.beginPath(); q.ellipse(x, y + 1.5*s, 15*s, 5*s, 0, 0, 7); q.fill(); }
    q.fillStyle = INK; q.fillRect(x - 2.7*s, y - 14*s, 5.4*s, 15*s); rr(q, x - 6*s, y - 2*s, 12*s, 5*s, 2*s); q.fill(); q.fillStyle = '#7C532B'; q.fillRect(x - 1.2*s, y - 13*s, 2.4*s, 12*s); rr(q, x - 4.4*s, y - .6*s, 8.8*s, 2.2*s, 1*s); q.fill();
    q.fillStyle = INK; rr(q, x - 7.4*s, y - 29*s, 14.8*s, 16.4*s, 2.5*s); q.fill(); q.fillStyle = glow > 0 ? (glow > .6 ? '#F6D45A' : '#E0B84A') : '#55665C'; rr(q, x - 5.8*s, y - 27.2*s, 11.6*s, 13*s, 1.5*s); q.fill();
    if (glow > 0) { q.fillStyle = '#FBF1C8'; q.beginPath(); q.moveTo(x, y - 25*s); q.quadraticCurveTo(x + 3.4*s, y - 19.5*s, x, y - 16.2*s); q.quadraticCurveTo(x - 3.4*s, y - 19.5*s, x, y - 25*s); q.fill(); }
    q.fillStyle = INK; q.beginPath(); q.moveTo(x - 9.8*s, y - 27.4*s); q.lineTo(x - 4.6*s, y - 34.2*s); q.lineTo(x + 4.6*s, y - 34.2*s); q.lineTo(x + 9.8*s, y - 27.4*s); q.closePath(); q.fill();
    q.fillStyle = '#8A3B2E'; q.beginPath(); q.moveTo(x - 6.9*s, y - 29*s); q.lineTo(x - 3.6*s, y - 32.6*s); q.lineTo(x + 3.6*s, y - 32.6*s); q.lineTo(x + 6.9*s, y - 29*s); q.closePath(); q.fill(); q.fillStyle = INK; q.beginPath(); q.arc(x, y - 35.4*s, 2*s, 0, 7); q.fill(); };
  const mdFill = () => { MDS.forEach(e => { md0[e.k] = mdOf(e); }); pts0 = mPts(); ffOn = ffNow(); lnOn = lnNow(); }; mdFill();   // the steps that were there when the game opened: old bests are never announced
  const medNews = () => { if (A.immortal || recBad) return; let any = false;
    for (const e of MDS) { const m = mdOf(e); if (m > md0[e.k]) { md0[e.k] = m; any = true; newMds.push(MEDN[m] + ' medal: ' + e.n); if (!e.old) { if (banQ.length < 8) banQ.push(MEDN[m].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase()); burst(210, 60, MEDC[m], 14); try { A.tone(660, .12, 'triangle', .05); setTimeout(() => { try { A.tone(880, .18, 'triangle', .05); } catch(e2) {} }, 130); } catch(e2) {} } } }   /* lap 4's two medals keep their own banner in checkBest */
    if (!any) return; const p1 = mPts(); if (pts0 < FF_NEED && p1 >= FF_NEED && REC.ff == null) { REC.ff = 1; ffOn = true; ffNew = true; if (banQ.length < 9) banQ.push('NEW: THE FIREFLIES'); } if (pts0 < LN_NEED && p1 >= LN_NEED && REC.ln == null) { REC.ln = 1; lnOn = true; lnNew = true; if (banQ.length < 10) banQ.push('NEW: THE LANTERNS'); } pts0 = p1; saveRec(); };
  const newsLine = () => { const lk = ffNew && lnNew ? 'the Fireflies and the Lanterns' : ffNew ? 'the Fireflies' : lnNew ? 'the Lanterns' : ''; if (mode != 'c') return lk ? 'New: ' + lk : ''; if (!newMds.length) return ''; return 'New: ' + (newMds.length == 1 ? newMds[0] : newMds.length + ' medals') + (lk ? ', and ' + lk : ''); };
  // a firefly seen from above: a glow, two pale wings, a brown body and a yellow tail light, head towards +x
  const fflyAt = (q, x, y, s, glow, a) => { q.save(); q.translate(x, y); q.rotate(a || 0); q.fillStyle = 'rgba(246,212,90,' + (.3*glow).toFixed(3) + ')'; q.beginPath(); q.arc(-s*.5, 0, s*2.2, 0, 7); q.fill();
    q.strokeStyle = INK; q.lineWidth = Math.max(1, s*.24); q.fillStyle = '#FBF7EE'; for (const d of [-1, 1]) { q.beginPath(); q.ellipse(s*.1, d*s*.85, s*.66, s*.38, d*.5, 0, 7); q.fill(); q.stroke(); }
    q.fillStyle = INK; q.beginPath(); q.ellipse(0, 0, s*1.3, s*.82, 0, 0, 7); q.fill(); q.fillStyle = '#7C532B'; q.beginPath(); q.ellipse(s*.38, 0, s*.68, s*.52, 0, 0, 7); q.fill(); q.fillStyle = glow > .5 ? '#F6D45A' : '#E0B84A'; q.beginPath(); q.ellipse(-s*.5, 0, s*.52, s*.52, 0, 0, 7); q.fill(); q.restore(); };
  const FF = [{cx:92, cy:238, ax:26, ay:34, sp:.5, ph:0}, {cx:318, cy:300, ax:24, ay:40, sp:.42, ph:2.1}, {cx:210, cy:340, ax:44, ay:22, sp:.36, ph:4.2}, {cx:250, cy:92, ax:38, ay:16, sp:.46, ph:1.2}, {cx:150, cy:478, ax:30, ay:20, sp:.4, ph:3.3}, {cx:296, cy:452, ax:22, ay:26, sp:.52, ph:5.4}];
  const ffPos = i => { const f = FF[i], u = ffT*f.sp + f.ph, v = u*1.3 + i; return {x:f.cx + f.ax*Math.sin(u), y:f.cy + f.ay*Math.sin(v), a:Math.atan2(f.ay*1.3*Math.cos(v), f.ax*Math.cos(u))}; };
  // a paused side game can be ended: it is not counted as a game, a best it already reached stays. Never in Pine Pinball itself, where a pause is the saved game.
  const GB = MB, canGive = () => st == 'play' && paused && mode != 'c' && !helpOpen && !quiz;
  const giveUp = () => { if (!canGive() || padT > 0) return false; if (arm <= 0) { arm = 3; try { A.tone(300, .09, 'triangle', .04); } catch(e) {} return false; } arm = 0; gaveUp = true; paused = false; st = 'over'; overT = .7; fingers.clear(); lUp = rUp = false; charging = false; plunge = 0; saveRec(); return true; };
  const burst = (x, y, col, n) => { if (A.lowFx) return; for (let i = 0; i < n; i++) { const a = Math.random()*7, sp = 60 + Math.random()*130; parts.push({x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, t:.45, c:col, r:2 + Math.random()*2.5}); } if (parts.length > 90) parts.splice(0, parts.length - 90); };
  const checkBest = () => { if (A.immortal) return; const pb = rn(bk()), md = () => mode == 'm' ? medM() : mode == 'r' ? medQ() : 0, m0 = md(), c0 = crownOpen(); up(bk(), score); let got = null; for (const e of SK) if (e.need && skMode(e) == mode && score >= e.need && pb < e.need) got = e;
    if (pb0 > 0 && score > pb0 && !saidBest) { saidBest = true; say('NEW BEST SCORE'); }
    if (got) { REC.sk = got.k; skin = got.k; newSk = got.n; say('NEW BALL: ' + got.n.toUpperCase()); saveRec(); }
    { const m1 = md(); if (m1 > m0) { newMed = m1; say(MEDN[m1].toUpperCase() + ' MEDAL'); burst(210, 60, MEDC[m1], 14); try { A.tone(660, .12, 'triangle', .05); setTimeout(() => { try { A.tone(880, .18, 'triangle', .05); } catch(e) {} }, 130); } catch(e) {}
      if (m1 == 3 && !c0) { REC.sk = 'crown'; skin = 'crown'; newSk = 'Crown'; say('NEW BALL: CROWN'); } saveRec(); } }   /* 45p: a medal is named the moment the best score passes its line */
    if (mode == 'c' && pb < NEED_M && score >= NEED_M) { say('NEW TABLE: MOONLIGHT'); saveRec(); } medNews(); };
  // the hooks the old rule lines call: they only count, draw and make sound
  const onBump = B => { runBump++; if (mode == 'c') inc('bm'); pop(B.x, B.y - B.r - 6, '+' + A.fmt(100*mult), '#F6D45A'); burst(B.x, B.y, B.c, 5); medNews(); };
  const onTarget = T => { runTg++; if (mode == 'c') inc('tg'); else if (mode == 'r') inc('qt'); pop(T.x, T.y + 26, '+' + A.fmt(250*mult), '#F4C3D2'); burst(T.x, T.y, '#D98FA8', 5); medNews(); };
  const onSet = mb => { if (mode == 'c') { inc('ts'); if (rn('ts') == Q_NEED) say('NEW MODE: SUNSET RUSH'); } else tgT = .5; if (mode == 'r') { runSet++; up('qs', runSet); } if (mode == 'c' && !A.immortal && mult > rn('bx')) { REC.bx = mult; if (bx0 > 0 && mult > bx0 && !saidBx) { saidBx = true; say('YOUR HIGHEST MULTIPLIER: x' + mult); } } lampT = 1.2; pop(210, 142, '+' + A.fmt(1000*mult), '#F6D45A'); say('ALL 4 TARGETS: x' + mult + ' FOR 20 SECONDS');
    if (mb) { runMb++; if (mode == 'c') inc('mb'); say('MULTIBALL'); if (!A.lowFx) shT = .3; burst(200, 120, '#F6D45A', 18); } saveRec(); medNews(); };
  const onLose = () => { if (!A.lowFx) shT = .3; if (ballsLeft > 0) say(ballsLeft == 1 ? 'LAST BALL' : ballsLeft + ' BALLS LEFT'); };
  const onLaunch = pw => { if (mode == 'r') rushGo = true; lastPow = pw; launchT = .25; try { A.tone(240 + pw*260, .08, 'triangle', .04); } catch(e) {} };
  const endRun = () => { overT = .7; inc(mode == 'm' ? 'ng' : mode == 'r' ? 'qg' : 'g'); checkBest(); saveRec(); };
  const resetTargets = () => { targets = [0,1,2,3].map(i => ({x:150 + i*40, y:100, up:true})); };
  const newBall = () => { balls.push({x:381, y:560, vx:0, vy:0, r:8, inLane:true}); };
  const reset = () => { if (__skip) { __skip = false; return; } balls = []; score = 0; ballsLeft = A.lives(A.D(5,3,3) + A.U('balls')); mult = 1; resetTargets(); newBall(); sc(0); runBump = 0; runTg = 0; runMb = 0; runSpin = 0; runKick = 0; tgT = 0; SPIN.v = 0; if (mode != 'c') lights = 0; rushT = Q_S; rushGo = false; runSet = 0; nudT = 0; };
  const add = n => { score += n * mult; sc(score); checkBest(); };
  const segHit = (b, x1, y1, x2, y2, bounce=0.8, kick=0) => { const dx = x2-x1, dy = y2-y1, L2 = dx*dx+dy*dy; let tt = ((b.x-x1)*dx + (b.y-y1)*dy) / L2; tt = clamp(tt, 0, 1);
    const cx = x1 + tt*dx, cy = y1 + tt*dy, ox = b.x - cx, oy = b.y - cy, d = Math.hypot(ox, oy); if (d < b.r && d > 0) { const nx = ox/d, ny = oy/d, vn = b.vx*nx + b.vy*ny;
      b.x = cx + nx*b.r; b.y = cy + ny*b.r; if (vn < 0) { b.vx -= (1+bounce)*vn*nx; b.vy -= (1+bounce)*vn*ny; } if (kick) { b.vx += nx*kick; b.vy += ny*kick; } return true; } return false; };
  const flipEnd = (f, ang) => { const a = f.side > 0 ? ang : Math.PI - ang; return {x:f.x + Math.cos(a)*f.len*f.side*f.side, y:f.y + Math.sin(a)*f.len}; };
  const flipAng = up2 => up2 ? -0.45 : 0.5;   // flipper target angles; the real angle swings there smoothly (no teleporting through the ball)
  const drain = () => { if (balls.length) return; if (A.immortal) { newBall(); return; }
    const out = () => { ballsLeft--; onLose(); if (ballsLeft <= 0) { st = 'over'; paused = false; A.sfx('over'); if (mode == 'c') stat(api,'pinballBest',score,'max'); endRun(); if (mode == 'c') api.over(score); } else { newBall(); A.sfx('bad'); } };
    if (mode == 'r') { if (mult > 1) say('BALL LOST: THE MULTIPLIER IS GONE'); mult = 1; multT = 0; if (!A.lowFx) shT = .3; newBall(); A.sfx('bad'); return; }   /* 43z: a rush has no ball count */
    if (mode == 'm') { out(); return; }   /* 41w: no question, no stat, no tickets on the Moonlight Table */
    quiz = learn2(host, api, 'DRAIN! ANSWER FOR A BALL SAVE', () => { quiz = false; newBall(); }, () => { quiz = false; out(); }); };
  const launch = () => { let any = false; balls.forEach(b => { if (b.inLane) { b.vy = -(500 + plunge*600); b.inLane = false; any = true; } }); if (any) onLaunch(plunge); plunge = 0; };
  // a press that starts a game: never under the card, never in the 0.7 s after the game ended, never from a held key
  const start = byKey => { if (helpOpen || overT > 0 || st == 'play') return; const cont = __skip; reset(); st = 'play'; paused = false; getT = 0; if (!cont && mode == 'c') held = null; startKey = !!byKey; fingers.clear(); lUp = rUp = false; charging = false; plunge = 0;
    gaveUp = false; arm = 0; if (!cont) { pb0 = rn(bk()); bx0 = rn('bx'); saidBx = false; lnNew = false; saidBest = false; newSk = ''; newMed = 0; newMds = []; ffNew = false; ban = null; banQ = []; pops = []; parts = []; } else if (!pb0) pb0 = rn('bs'); };
  const offK = A.keys(e => { const k = e.key;
    if (st == 'play') { if (e.repeat || quiz) return; if (paused) { if (k == ' ' || k == 'Enter') resume(k == ' '); else if ((k == 'h' || k == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) openHelp(hPage(), false, true); else if ((k == 'g' || k == 'G') && !e.ctrlKey && !e.metaKey && !e.altKey) giveUp(); } else if (k == 'Enter') pause(); else if (k == 'ArrowUp' || k == 'w' || k == 'W') nudge(); return; }   /* 41w: Enter pauses, Enter or Space goes on */
    if (k == ' ' || k == 'Enter') { if (e.repeat) return; start(k == ' '); } else if ((k == 'n' || k == 'N') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) mbPress(); else if ((k == 'h' || k == 'H') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) openHelp(hPage(), false, true); });
  // touch: every finger is its own press, so both thumbs can flip at once. With a ball on the plunger a press pulls it instead.
  const fingers = new Map();
  const tzAll = () => { lUp = rUp = false; let pl = false; fingers.forEach(z => { if (z == 'l') lUp = true; else if (z == 'r') rUp = true; else pl = true; }); return pl; };
  const pd = e => { if (helpOpen) return; if (e.pointerType == 'touch') sawTouch = true; const q = pt(c, e, w, h);
    const inB = R => q.x >= R.x && q.x <= R.x + R.w && q.y >= R.y && q.y <= R.y + R.h;
    if (st != 'play') { if (inB(HB)) { openHelp(0); return; } if (showMB() && inB(MB)) { mbPress(); return; } if (showMB() && inB(RB)) { rbPress(); return; } start(false); return; }
    if (paused) { if (inB(HB)) openHelp(0); else if (canGive() && inB(arm > 0 ? GB2 : GB)) giveUp(); else resume(false); return; }
    if (!quiz && Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 9) { pause(); return; }
    if (mode == 'r' && Math.hypot(q.x - NB.x, q.y - NB.y) <= NB.r + 9) { nudge(); return; }
    try { c.setPointerCapture(e.pointerId); } catch(err) {}
    fingers.set(e.pointerId, balls.some(b => b.inLane) ? 'p' : q.x < w/2 ? 'l' : 'r'); charging = tzAll(); };
  const pu = e => { if (!fingers.has(e.pointerId)) return; fingers.delete(e.pointerId); const pl = tzAll(); if (charging && !pl) { charging = false; launch(); } };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu);
  // ---- drawing helpers (the card uses them too) ----
  const medalAt = (q, x, y, r, tier) => { q.lineJoin = 'round'; q.lineCap = 'round'; const lw = Math.max(1.2, r*.16), cy = y + r*.25; if (!tier) { q.strokeStyle = 'rgba(43,42,38,.45)'; q.lineWidth = lw; q.setLineDash([r*.32, r*.34]); q.beginPath(); q.arc(x, cy, r*.72, 0, 7); q.stroke(); q.setLineDash([]); return; }
    for (const s of [-1, 1]) { q.beginPath(); q.moveTo(x + s*r*.1, y - r*.15); q.lineTo(x + s*r*.78, y - r*1.05); q.lineTo(x + s*r*.22, y - r*1.05); q.lineTo(x - s*r*.3, y - r*.3); q.closePath(); q.fillStyle = s < 0 ? '#D9624F' : '#6FA8CF'; q.fill(); q.strokeStyle = INK; q.lineWidth = lw; q.stroke(); }
    q.fillStyle = INK; q.beginPath(); q.arc(x, cy, r*.72 + lw, 0, 7); q.fill(); q.fillStyle = MEDC[tier]; q.beginPath(); q.arc(x, cy, r*.72, 0, 7); q.fill(); q.fillStyle = 'rgba(251,247,238,.7)'; starAt(q, x, cy + r*.03, r*.42); q.fill(); };
  const starAt = (q, x, y, R) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? R*.45 : R; q.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } q.closePath(); };
  const ballAt = (q, x, y, r, look) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.fillStyle = INK; q.beginPath(); q.arc(x, y, r + 1.6, 0, 7); q.fill();
    q.fillStyle = look == 'marble' ? '#6FA8CF' : look == 'acorn' ? '#C9A26B' : look == 'gold' ? '#E0B84A' : look == 'moon' ? '#EDE3B8' : look == 'ember' ? '#D9624F' : look == 'crown' ? '#8A3B2E' : '#C9CCC6'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill();
    if (look == 'acorn') { q.fillStyle = '#7C532B'; q.beginPath(); q.arc(x, y, r, Math.PI, 0); q.closePath(); q.fill(); q.fillStyle = INK; q.fillRect(x - r, y - .6, r*2, 1.2); q.fillRect(x - .8, y - r - 3.2, 1.6, 3); }
    else if (look == 'marble') { q.strokeStyle = '#DCEBF2'; q.lineWidth = r*.28; q.beginPath(); q.arc(x - r*.1, y + r*.2, r*.55, 3.6, 5.9); q.stroke(); q.beginPath(); q.arc(x + r*.15, y - r*.1, r*.5, .4, 2.4); q.stroke(); }
    else if (look == 'gold') { q.fillStyle = '#FBF1C8'; starAt(q, x, y + r*.05, r*.62); q.fill(); }
    else if (look == 'ember') { q.fillStyle = '#F0B27A'; q.beginPath(); q.moveTo(x, y - r*.72); q.quadraticCurveTo(x + r*.78, y + r*.05, x, y + r*.68); q.quadraticCurveTo(x - r*.78, y + r*.05, x, y - r*.72); q.fill(); q.fillStyle = '#FBF1C8'; q.beginPath(); q.arc(x, y + r*.2, r*.24, 0, 7); q.fill(); }
    else if (look == 'crown') { q.fillStyle = '#E0B84A'; q.beginPath(); [[-.62, .42], [-.62, -.3], [-.3, .04], [0, -.5], [.3, .04], [.62, -.3], [.62, .42]].forEach(([dx, dy]) => q.lineTo(x + dx*r, y + dy*r)); q.closePath(); q.fill(); q.fillStyle = '#FBF1C8'; q.fillRect(x - r*.62, y + r*.2, r*1.24, r*.12); }
    else if (look == 'moon') { q.fillStyle = '#CDBF86'; [[-.34, -.26, .26], [.3, .2, .3], [-.12, .46, .17], [.42, -.42, .14]].forEach(([dx, dy, k]) => { q.beginPath(); q.arc(x + dx*r, y + dy*r, k*r, 0, 7); q.fill(); }); }
    else { q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.arc(x - r*.32, y - r*.32, r*.34, 0, 7); q.fill(); } };
  // a bumper is a mushroom cap seen from above
  const bumpAt = (q, x, y, r, col, hit) => { const R = r + (hit ? 3 : 0); q.fillStyle = INK; q.beginPath(); q.arc(x, y, R + 2.5, 0, 7); q.fill(); q.fillStyle = hit ? '#FBF7EE' : col; q.beginPath(); q.arc(x, y, R, 0, 7); q.fill();
    q.fillStyle = hit ? col : '#FBF7EE'; q.beginPath(); q.arc(x - R*.38, y - R*.3, R*.22, 0, 7); q.fill(); q.beginPath(); q.arc(x + R*.36, y - R*.12, R*.17, 0, 7); q.fill(); q.beginPath(); q.arc(x - R*.02, y + R*.42, R*.2, 0, 7); q.fill();
    q.strokeStyle = 'rgba(43,42,38,.35)'; q.lineWidth = 1.5; q.beginPath(); q.arc(x, y, R*.72, 0, 7); q.stroke(); };
  const targetAt = (q, x, y, isUp) => { q.fillStyle = INK; rr(q, x - 16, y - 7, 32, 14, 5); q.fill(); q.fillStyle = isUp ? '#D98FA8' : '#3D4A43'; rr(q, x - 14, y - 5, 28, 10, 3.5); q.fill(); if (isUp) { q.fillStyle = '#F4C3D2'; rr(q, x - 11, y - 3.5, 22, 3, 1.5); q.fill(); } };
  const lampAt = (q, x, y, on, glow) => { if (on && glow > 0) { q.fillStyle = 'rgba(246,212,90,' + (.35*glow) + ')'; q.beginPath(); q.arc(x, y, 12, 0, 7); q.fill(); } q.fillStyle = INK; q.beginPath(); q.arc(x, y, 7.8, 0, 7); q.fill(); q.fillStyle = on ? '#F6D45A' : '#55665C'; q.beginPath(); q.arc(x, y, 6, 0, 7); q.fill(); if (on) { q.fillStyle = '#FBF1C8'; q.beginPath(); q.arc(x - 1.8, y - 1.8, 2, 0, 7); q.fill(); } };
  const pineAt = (x, y, s, col) => { g.fillStyle = col; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - s*(1.5 - k*.42)); g.lineTo(x + s*(.38 + k*.16), y - s*(.78 - k*.42)); g.lineTo(x - s*(.38 + k*.16), y - s*(.78 - k*.42)); g.closePath(); g.fill(); } g.fillRect(x - s*.08, y + s*.02, s*.16, s*.22); };
  const spinAt = (q, x, y, a, hw) => { const c2 = Math.cos(a), hh = Math.max(1.5, 9*Math.abs(c2)); q.fillStyle = INK; q.fillRect(x - hw, y - 1.2, hw*2, 2.4); q.fillRect(x - hw + 5, y - hh - 2.2, hw*2 - 10, hh*2 + 4.4); q.fillStyle = c2 >= 0 ? '#E6D9A8' : '#9C86C2'; q.fillRect(x - hw + 7.2, y - hh, hw*2 - 14.4, hh*2);
    for (const s of [-1, 1]) { q.fillStyle = INK; q.beginPath(); q.arc(x + s*hw, y, 5.2, 0, 7); q.fill(); q.fillStyle = '#D5B37A'; q.beginPath(); q.arc(x + s*hw, y, 3.2, 0, 7); q.fill(); } };
  const slingAt = (q, x1, y1, x2, y2, hot) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.beginPath(); q.moveTo(x1, y1); q.lineTo(x1, y1 + (y2 - y1)*.667); q.lineTo(x2, y2); q.closePath(); q.fillStyle = hot ? '#FBF7EE' : '#9C86C2'; q.fill(); q.strokeStyle = INK; q.lineWidth = 3; q.stroke();
    q.strokeStyle = hot ? '#F6D45A' : '#E6D9A8'; q.lineWidth = 3.5; q.beginPath(); q.moveTo(x1 + (x2 - x1)*.14, y1 + (y2 - y1)*.14); q.lineTo(x1 + (x2 - x1)*.86, y1 + (y2 - y1)*.86); q.stroke(); };
  const pauseAt = (q, x, y, r) => { q.fillStyle = INK; q.beginPath(); q.arc(x, y, r + 2.5, 0, 7); q.fill(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.fillStyle = INK; q.fillRect(x - r*.42, y - r*.45, r*.28, r*.9); q.fillRect(x + r*.14, y - r*.45, r*.28, r*.9); };
  const lockAt = (q, x, y) => { q.strokeStyle = INK; q.lineWidth = 2.4; q.beginPath(); q.arc(x, y - 3, 4.2, Math.PI, 0); q.stroke(); q.fillStyle = INK; q.fillRect(x - 6.5, y - 3, 13, 10.5); q.fillStyle = '#E0B84A'; q.fillRect(x - 4.5, y - 1, 9, 6.5); };
  const showMB = () => !__skip && !paused && (st == 'ready' || st == 'over');
  const overlay = (big, lines, col, med) => { g.fillStyle = 'rgba(1,62,48,.86)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 32px ' + A.font; const y0 = 250 - lines.length*11; A.FT(g, big, w/2, y0); if (med) medalAt(g, w/2, y0 - 50, 15, med);
    g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*22, w - 24));
    g.fillStyle = INK; rr(g, HB.x - 2.5, HB.y - 2.5, HB.w + 5, HB.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 17); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, 'How to play', w/2, HB.y + 22);
    if (canGive()) { const B2 = arm > 0 ? GB2 : GB; g.fillStyle = INK; rr(g, B2.x - 2.5, B2.y - 2.5, B2.w + 5, B2.h + 5, 20); g.fill(); g.fillStyle = arm > 0 ? '#D9624F' : '#F4C3D2'; rr(g, B2.x, B2.y, B2.w, B2.h, 17); g.fill(); g.fillStyle = arm > 0 ? '#FBF7EE' : INK; g.font = '700 14px ' + A.font; A.FT(g, arm > 0 ? (sawTouch ? 'Sure? Tap again' : 'Sure? Press G again') : sawTouch ? 'End this game' : 'End this game (G)', w/2, B2.y + 22); }   /* 47l */
    if (showMB()) { const open = mode != 'c' || moonOpen(); g.fillStyle = INK; rr(g, MB.x - 2.5, MB.y - 2.5, MB.w + 5, MB.h + 5, 20); g.fill(); g.fillStyle = open ? '#E6D9A8' : '#CFCBBB'; rr(g, MB.x, MB.y, MB.w, MB.h, 17); g.fill(); g.fillStyle = open ? '#2B3350' : '#55554E'; g.font = '700 14px ' + A.font; A.FT(g, mode != 'c' ? 'Pine Pinball' : 'Moonlight Table', w/2 + (!open ? 9 : mode == 'c' && medM() ? -10 : 0), MB.y + 22); if (!open) lockAt(g, MB.x + 18, MB.y + 16); else if (mode == 'c' && medM()) medalAt(g, MB.x + MB.w - 16, MB.y + 15.5, 10, medM());
      const op2 = mode == 'r' ? moonOpen() : rushOpen(), toM = mode == 'r'; g.fillStyle = INK; rr(g, RB.x - 2.5, RB.y - 2.5, RB.w + 5, RB.h + 5, 20); g.fill(); g.fillStyle = !op2 ? '#CFCBBB' : toM ? '#E6D9A8' : '#F0B27A'; rr(g, RB.x, RB.y, RB.w, RB.h, 17); g.fill(); g.fillStyle = !op2 ? '#55554E' : toM ? '#2B3350' : INK; g.font = '700 14px ' + A.font; A.FT(g, toM ? 'Moonlight Table' : 'Sunset Rush', w/2 + (!op2 ? 9 : (toM ? medM() : medQ()) ? -10 : 0), RB.y + 22); if (!op2) lockAt(g, RB.x + 18, RB.y + 16); else if (toM ? medM() : medQ()) medalAt(g, RB.x + RB.w - 16, RB.y + 15.5, 10, toM ? medM() : medQ()); } };
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; kbFoc = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const liv = el => { el.dataset.live = '1'; el.addEventListener('focus', () => { if (kbFoc) { el.style.outline = '3px solid #D9624F'; el.style.outlineOffset = '1px'; } }); el.addEventListener('blur', () => { el.style.outline = 'none'; }); return el; };
  const reopen = (pg, sel) => { const kf = kbFoc; closeHelp(); openHelp(pg, true); if (kf && helpEl) { const e = helpEl.querySelector(sel); if (e) { kbFoc = true; e.focus(); } } };   /* a redraw keeps the keyboard's place */
  const openHelp = (pg, keepT, byKey) => { if (helpOpen || (st == 'play' && !paused)) return; helpOpen = true; helpPage = pg == 1 ? 1 : pg == 2 ? 2 : pg == 3 ? 3 : 0; if (!keepT) helpAt = performance.now(); const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'pb-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:9px 12px;width:408px;max-height:610px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { kbFoc = false; e.stopPropagation(); }; card.tabIndex = -1; card.style.outline = 'none'; helpEl.onclick = closeHelp;
    helpEl.addEventListener('click', e => { if (performance.now() - helpAt < 350) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);   /* 41w: the tap that opened the card cannot press what the card put under the finger */
    const line = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.3;margin:0 0 4px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:6px 0 3px', s));
    const tabs = mk('div', 'display:flex;gap:6px;margin:0 0 5px'); ['How to play', 'Moonlight Table', 'Sunset Rush', 'Medals'].forEach((n, i) => { const tb = mk('button', 'flex:1 1 auto;white-space:nowrap;border:' + (helpPage == i ? '3px' : '1.5px') + ' solid ' + INK + ';border-radius:10px;background:' + (helpPage == i ? '#F6E3A1' : '#EDE9D8') + ';padding:4px 2px;font-family:' + A.font + ';font-weight:700;font-size:12.5px;color:#015640;cursor:pointer', n); tb.dataset.gp = 'pb-tab' + i; liv(tb); tb.onclick = () => { if (helpPage != i) reopen(i, '[data-gp=pb-tab' + i + ']'); }; tabs.appendChild(tb); }); card.appendChild(tabs);
    const legend = (id, list) => { const leg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:5px 0 4px'); leg.dataset.gp = id; list.forEach(([fn, n, tx]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 4px;text-align:center'); d.append(pic(60, 40, fn), mk('div', 'font-size:11.5px;font-weight:700', n), mk('div', 'font-size:10.5px;line-height:1.2', tx)); leg.appendChild(d); }); card.appendChild(leg); };
    if (helpPage == 1) { const open = moonOpen(), can = canSwap();
      line('A second table.', 'Four bumpers in a diamond under the moon. Targets, lamps, multiplier and multiball work as in Pine Pinball. A new set of targets waits half a second before it can be hit.');
      legend('pb-mleg', [[q => spinAt(q, 30, 20, .5, 20), 'Spinner', '20 points for every spin. A fast ball spins it longer.'], [q => slingAt(q, 14, 4, 46, 36, false), 'Kicker', '10 points, and it knocks the ball back up.'], [q => ballAt(q, 30, 20, 13, 'moon'), 'Moon ball', 'Earned at 20,000 points on this table.']]);
      line('Just for fun.', 'This table keeps its own best score. It pays no tickets, does not change your Pine Pinball score or records, and is never the saved game. A lost ball is lost: no question can save it here.');
      line('How to get there.', 'The Moonlight Table button on the start and end screens, or the N key. It opens at a best score of ' + NEED_M.toLocaleString('en-US') + ' in Pine Pinball.');
      head('Your Moonlight records on this device');
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'pb-mrec';
      [['Best score', 'nb'], ['Spins', 'ns'], ['Kicks', 'nk'], ['Games', 'ng']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', rn(k).toLocaleString('en-US')), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.mrec = k; grid.appendChild(d); });
      card.appendChild(grid);
      { const L = MMED, m = medM(); head('Medals (your best score earns them; gold earns the Crown ball)'); const mr = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); mr.dataset.gp = 'pb-mmed'; mr.dataset.medal = m;
        [1, 2, 3].forEach(i => { const d = mk('div', 'display:flex;align-items:center;justify-content:center;gap:5px;background:' + (m >= i ? '#F6E3A1' : '#EDE9D8') + ';border:1.5px solid '+INK+';border-radius:8px;padding:2px 3px'); d.dataset.tier = i; d.dataset.got = m >= i ? '1' : '0'; const pc = pic(26, 30, q => medalAt(q, 13, 15, 11, m >= i ? i : 0)); pc.style.margin = '0'; const tx = mk('div', 'font-size:11px;font-weight:700;line-height:1.15;text-align:left'); tx.append(mk('div', '', MEDN[i]), mk('div', 'font-weight:600', n3(L[i - 1]) + ' points')); d.append(pc, tx); mr.appendChild(d); }); card.appendChild(mr); }
      const note = mk('div', 'font-size:12.5px;font-weight:700;line-height:1.3;margin:7px 0 0;text-align:center;color:#8A3B2E', mode == 'm' ? '' : !open ? 'Locked. Your best Pine Pinball score is ' + rn('bs').toLocaleString('en-US') + '. ' + (NEED_M - rn('bs')).toLocaleString('en-US') + ' more points open this table.' : !can ? 'Finish or continue your Pine Pinball game first.' : ''); note.dataset.gp = 'pb-mnote'; card.appendChild(note);
      const go = (open || mode == 'm') && can, gb = mk('button', 'display:block;margin:7px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:13px;background:' + (go ? '#E6D9A8' : '#CFCBBB') + ';color:#2B3350;cursor:' + (go ? 'pointer' : 'default') + ';opacity:' + (go ? 1 : .6), mode == 'm' ? 'Back to Pine Pinball' : 'Play the Moonlight Table'); gb.dataset.gp = 'pb-mgo'; gb.dataset.open = go ? '1' : '0';
      if (go) { liv(gb); gb.onclick = () => { closeHelp(); swap(mode == 'm' ? 'c' : 'm'); }; } else gb.tabIndex = -1; card.appendChild(gb);
    } else if (helpPage == 2) { const open = rushOpen(), can = canSwap();
      line('Ninety seconds.', 'The Pine Pinball table at sunset. The clock starts with your first launch. Score as much as you can before it runs out. There is no ball count: a lost ball comes back on the plunger, but it takes your multiplier with it.');
      legend('pb-qleg', [[q => clockAt(q, 30, 21, 12), 'Clock', Q_S + ' seconds. It turns red for the last 15.'], [q => nudgeAt(q, 30, 20, 13, 0), 'Nudge', (sawTouch ? 'The round button at the top right' : 'The up arrow, W or the round button') + ' bumps the ball up. Then it rests ' + NUDGE_S + ' seconds.'], [q => ballAt(q, 30, 20, 13, 'ember'), 'Ember ball', 'Earned at ' + Q_BALL.toLocaleString('en-US') + ' points in one rush.']]);
      line('Just for fun.', 'A rush keeps its own best score. It pays no tickets, does not change your Pine Pinball score or records, and is never the saved game. No question can save a ball here. A new set of targets waits half a second.');
      line('How to get there.', 'The Sunset Rush button on the start and end screens. It opens after ' + Q_NEED + ' full sets of 4 targets in Pine Pinball.');
      head('Your Sunset Rush records on this device');
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'pb-qrec';
      [['Best score', 'qb'], ['Most sets in a rush', 'qs'], ['Targets down', 'qt'], ['Rushes', 'qg']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', rn(k).toLocaleString('en-US')), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.qrec = k; grid.appendChild(d); });
      card.appendChild(grid);
      { const L = QMED, m = medQ(); head('Medals (your best score earns them; gold earns the Crown ball)'); const mr = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); mr.dataset.gp = 'pb-qmed'; mr.dataset.medal = m;
        [1, 2, 3].forEach(i => { const d = mk('div', 'display:flex;align-items:center;justify-content:center;gap:5px;background:' + (m >= i ? '#F6E3A1' : '#EDE9D8') + ';border:1.5px solid '+INK+';border-radius:8px;padding:2px 3px'); d.dataset.tier = i; d.dataset.got = m >= i ? '1' : '0'; const pc = pic(26, 30, q => medalAt(q, 13, 15, 11, m >= i ? i : 0)); pc.style.margin = '0'; const tx = mk('div', 'font-size:11px;font-weight:700;line-height:1.15;text-align:left'); tx.append(mk('div', '', MEDN[i]), mk('div', 'font-weight:600', n3(L[i - 1]) + ' points')); d.append(pc, tx); mr.appendChild(d); }); card.appendChild(mr); }
      const left = Q_NEED - rn('ts'), note = mk('div', 'font-size:12.5px;font-weight:700;line-height:1.3;margin:7px 0 0;text-align:center;color:#8A3B2E', mode == 'r' ? '' : !open ? 'Locked. You have ' + rn('ts') + ' of ' + Q_NEED + ' full sets of targets in Pine Pinball. ' + left + ' more ' + (left == 1 ? 'opens' : 'open') + ' this mode.' : !can ? 'Finish or continue your Pine Pinball game first.' : ''); note.dataset.gp = 'pb-qnote'; card.appendChild(note);
      const go = (open || mode == 'r') && can, gb = mk('button', 'display:block;margin:7px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:13px;background:' + (go ? '#F0B27A' : '#CFCBBB') + ';color:'+INK+';cursor:' + (go ? 'pointer' : 'default') + ';opacity:' + (go ? 1 : .6), mode == 'r' ? 'Back to Pine Pinball' : 'Play Sunset Rush'); gb.dataset.gp = 'pb-qgo'; gb.dataset.open = go ? '1' : '0';
      if (go) { liv(gb); gb.onclick = () => { closeHelp(); swap(mode == 'r' ? 'c' : 'r'); }; } else gb.tabIndex = -1; card.appendChild(gb);
    } else if (helpPage == 3) { const pts = mPts(), open = ffOpen(), on = ffNow();   /* 47l: the Medals page */
      line('Medals.', 'Six medals, each with a bronze, a silver and a gold step. They are read from your records on this device, so everything you did before counts.');
      const box = mk('div', 'display:grid;gap:3px;margin:5px 0'); box.dataset.gp = 'pb-meds';
      MDS.forEach(e => { const m = mdOf(e), v = rn(e.k), d = mk('div', 'display:flex;align-items:center;gap:6px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 5px'); d.dataset.md = e.k; d.dataset.m = m; d.dataset.v = v;
        const pc = pic(26, 30, q => medalAt(q, 13, 15, 11, m)); pc.style.margin = '0'; pc.style.flex = 'none';
        const tx = mk('div', 'flex:1;min-width:0;line-height:1.15'); tx.append(mk('div', 'font-size:12px;font-weight:700', e.n), mk('div', 'font-size:10.5px;font-weight:600', e.lab + ': ' + n3(v)));
        const ch = mk('div', 'display:flex;gap:3px;flex:none'); [1, 2, 3].forEach(i => { const c2 = mk('div', 'width:46px;text-align:center;font-size:10.5px;font-weight:700;line-height:1.55;border:1.5px solid '+INK+';border-radius:7px;background:' + (m >= i ? MEDC[i] : '#FBF7EE') + ';color:'+INK+';opacity:' + (m >= i ? 1 : .6), n3(e.lim[i - 1])); c2.dataset.tier = i; c2.dataset.got = m >= i ? '1' : '0'; ch.appendChild(c2); });
        d.append(pc, tx, ch); box.appendChild(d); }); card.appendChild(box);
      const pl = mk('div', 'font-size:12.5px;font-weight:700;margin:5px 0 4px;text-align:center', 'Medal points: ' + pts + ' of 18 (bronze 1, silver 2, gold 3)'); pl.dataset.gp = 'pb-mpts'; pl.dataset.pts = pts; card.appendChild(pl);
      if (recBad) { const bd = mk('div', 'font-size:12px;font-weight:700;line-height:1.3;margin:0 0 4px;text-align:center;color:#8A3B2E', 'Your records could not be read on this device, so no medals can be shown. Nothing was changed.'); bd.dataset.gp = 'pb-mbad'; card.appendChild(bd); }
      const sw = mk('button', 'display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;border:' + (on ? '3px' : '1.5px') + ' solid '+INK+';border-radius:10px;background:' + (on ? '#F6E3A1' : '#EDE9D8') + ';padding:3px 8px;font-family:'+A.font+';color:#015640;text-align:left;cursor:' + (open ? 'pointer' : 'default') + ';opacity:' + (open ? 1 : .65)); sw.dataset.gp = 'pb-ffly'; sw.dataset.open = open ? '1' : '0'; sw.dataset.on = on ? '1' : '0';
      const fp = pic(60, 36, q => { q.fillStyle = INK; rr(q, 0, 0, 60, 36, 9); q.fill(); q.fillStyle = '#2F5D4A'; rr(q, 2, 2, 56, 32, 7); q.fill(); fflyAt(q, 21, 14, 5, open ? 1 : .15, -.4); fflyAt(q, 42, 24, 4, open ? .7 : .15, .5); }); fp.style.margin = '0'; fp.style.flex = 'none'; fp.dataset.gp = 'pb-fpic';
      const left = FF_NEED - pts, s2 = mk('div', 'flex:1;min-width:0;line-height:1.2'); s2.append(mk('div', 'font-size:12.5px;font-weight:700', 'The Fireflies: ' + (!open ? 'locked' : on ? 'on' : 'off')), mk('div', 'font-size:11px;font-weight:600', open ? 'Six fireflies drift over the felt of all three tables. They change nothing in the game. Press to turn them ' + (on ? 'off.' : 'on.') : left + ' more medal ' + (left == 1 ? 'point brings' : 'points bring') + ' six fireflies to the tables.'));
      sw.append(fp, s2); if (open) { liv(sw); sw.onclick = () => { REC.ff = on ? 0 : 1; ffOn = ffNow(); saveRec(); reopen(3, '[data-gp=pb-ffly]'); }; } else sw.tabIndex = -1; card.appendChild(sw);
      { const lo = lnOpen(), ln = lnNow(), l2 = mk('button', 'display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:3px 0 0;border:' + (ln ? '3px' : '1.5px') + ' solid '+INK+';border-radius:10px;background:' + (ln ? '#F6E3A1' : '#EDE9D8') + ';padding:3px 8px;font-family:'+A.font+';color:#015640;text-align:left;cursor:' + (lo ? 'pointer' : 'default') + ';opacity:' + (lo ? 1 : .65)); l2.dataset.gp = 'pb-lant'; l2.dataset.open = lo ? '1' : '0'; l2.dataset.on = ln ? '1' : '0';   /* 50a: the Lanterns */
        const lp = pic(60, 36, q => { q.fillStyle = INK; rr(q, 0, 0, 60, 36, 9); q.fill(); q.fillStyle = '#2F5D4A'; rr(q, 2, 2, 56, 32, 7); q.fill(); q.save(); rr(q, 2, 2, 56, 32, 7); q.clip(); lanternAt(q, 19, 32, .8, lo ? 1 : 0); lanternAt(q, 41, 32, .8, lo ? 1 : 0); q.restore(); }); lp.style.margin = '0'; lp.style.flex = 'none'; lp.dataset.gp = 'pb-lpic';
        const lf = LN_NEED - pts, l3 = mk('div', 'flex:1;min-width:0;line-height:1.2'); l3.append(mk('div', 'font-size:12.5px;font-weight:700', 'The Lanterns: ' + (!lo ? 'locked' : ln ? 'on' : 'off')), mk('div', 'font-size:11px;font-weight:600', lo ? 'Four lanterns stand on the felt of all three tables. They change nothing in the game. Press to turn them ' + (ln ? 'off.' : 'on.') : lf + ' more medal ' + (lf == 1 ? 'point lights' : 'points light') + ' four lanterns on the tables.'));
        l2.append(lp, l3); if (lo) { liv(l2); l2.onclick = () => { REC.ln = ln ? 0 : 1; lnOn = lnNow(); saveRec(); reopen(3, '[data-gp=pb-lant]'); }; } else l2.tabIndex = -1; card.appendChild(l2); }
      { const gv = mk('div', 'font-size:12.5px;line-height:1.3;margin:6px 0 0'); gv.dataset.gp = 'pb-give'; gv.append(mk('b', '', 'Ending a side game. '), document.createTextNode('On the pause screen of the Moonlight Table or a Sunset Rush, End this game' + (sawTouch ? '' : ' (or the G key)') + ' stops it. It asks twice. It is not counted as a game. A best score it already reached stays.')); card.appendChild(gv); }
    } else {
    line('Launch.', sawTouch ? 'Hold a finger on the table to pull the plunger and let go. A longer hold is a harder shot.' : 'Hold Space or the down arrow (or hold the mouse button) to pull the plunger and let go. A longer hold is a harder shot.');
    line('Flip.', sawTouch ? 'Press the left half of the table for the left flipper and the right half for the right one. Two thumbs work together.' : 'The left and right arrows work the flippers. A and D, or Z and the slash key, work too. So does a click on the left or right half.');
    line('Losing a ball.', 'A ball that falls between the flippers is gone. A weak launch that rolls back is not lost. No balls left ends the game.');
    line('Pause.', sawTouch ? 'The round button at the top left. A tap goes on.' : 'Enter or the round button at the top left. H opens this card, Tab walks its buttons.');
    const leg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:5px 0 4px'); leg.dataset.gp = 'pb-leg';
    [[q => bumpAt(q, 30, 20, 14, '#D9624F', false), 'Mushroom bumper', '100 points for every bounce.'], [q => { targetAt(q, 14, 20, true); targetAt(q, 46, 20, false); }, 'Pink target', '250 points. Knock down all 4 for 1,000 more.'], [q => { lampAt(q, 18, 20, true, 0); lampAt(q, 42, 20, false, 0); }, 'Lamp', 'One lights for every set of 4 targets.']].forEach(([fn, n, tx]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 4px;text-align:center'); d.append(pic(60, 40, fn), mk('div', 'font-size:11.5px;font-weight:700', n), mk('div', 'font-size:10.5px;line-height:1.2', tx)); leg.appendChild(d); });
    card.appendChild(leg);
    line('Multiplier.', 'Every set of 4 targets raises it by one (up to x5) for 20 seconds. All points are worth that many times more. The bar at the top shows the time left.');
    line('Multiball.', 'Every second set of targets drops one more ball on the table, up to 3 at once. The words under the lamps glow when the next set brings one.');
    head('Your records on this device');
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center'); grid.dataset.gp = 'pb-rec';
    [['Best score', 'bs'], ['Bumper bounces', 'bm'], ['Targets down', 'tg'], ['Sets of 4', 'ts'], ['Multiballs', 'mb'], ['Top multiplier', 'bx'], ['Games', 'g']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px;min-width:0'); d.append(mk('div', 'font-size:13px;font-weight:700;line-height:1.15', k == 'bx' ? (rn(k) ? 'x' + rn(k) : '-') : rn(k).toLocaleString('en-US')), mk('div', 'font-size:10px;font-weight:600;line-height:1.15', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Ball (a better best score earns more, a gold medal the Crown)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(7,1fr);gap:3px'); row.dataset.gp = 'pb-sks'; const cur = skNow();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 1px;font-family:'+A.font+';font-weight:700;font-size:9.5px;color:#015640;min-width:0;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(44, 38, q => ballAt(q, 22, 20, 13, e.k)), mk('div', '', open ? e.n : e.crown ? 'Gold medal' : e.m ? 'Night ' + e.need.toLocaleString('en-US') : e.q ? 'Rush ' + e.need.toLocaleString('en-US') : e.need.toLocaleString('en-US') + ' points')); if (open) { liv(bt); bt.onclick = () => { REC.sk = e.k; skin = e.k; saveRec(); reopen(0, '[data-sk=' + e.k + ']'); }; } else bt.tabIndex = -1; row.appendChild(bt); });
    card.appendChild(row);
    }
    const ok = mk('button', 'display:block;margin:8px auto 0;border:none;border-radius:999px;padding:6px 28px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'pb-ok'; liv(ok); ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); if (byKey) { try { card.focus({preventScroll:true}); } catch(e) {} } };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  const helpKey = e => { if (!helpOpen) return; const k = e.key, ae = document.activeElement;
    if (k == 'Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L = helpEl ? [...helpEl.querySelectorAll('[data-live]')] : []; if (!L.length) return; let i = L.indexOf(ae); i = i < 0 ? (e.shiftKey ? L.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + L.length) % L.length; kbFoc = true; L[i].focus(); return; }   /* 43z: Tab walks the card's buttons */
    if (kbFoc && (k == 'Enter' || k == ' ') && ae && helpEl && helpEl.contains(ae) && ae.dataset.live) { e.stopPropagation(); e.stopImmediatePropagation(); return; }   /* Enter or Space presses the button the keyboard is on, the card stays */
    if (k == 'Escape' || k == 'Enter' || k == ' ' || ((k == 'h' || k == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (k.length == 1 || k.indexOf('Arrow') == 0) e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  const fx = dt => { arm = Math.max(0, arm - dt); getT = Math.max(0, getT - dt); padT = Math.max(0, padT - dt); overT = Math.max(0, overT - dt); shT = Math.max(0, shT - dt); lampT = Math.max(0, lampT - dt); launchT = Math.max(0, launchT - dt); pops.forEach(q => { q.t -= dt; q.y -= 26*dt; }); pops = pops.filter(q => q.t > 0);
    parts.forEach(q => { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= .96; q.vy *= .96; }); parts = parts.filter(q => q.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) { const tx = banQ.shift(), d = banQ.length ? 1.15 : 1.7; ban = {txt:tx, t:d, d}; }   /* 50a: a line is shorter while others wait behind it */
    if (A.lowFx || st != 'play') trails.clear(); else if (balls) { for (const b of balls) { if (b.inLane) { trails.delete(b); continue; } let tr = trails.get(b); if (!tr) { tr = []; trails.set(b, tr); } tr.push(b.x, b.y); if (tr.length > 12) tr.splice(0, 2); } trails.forEach((v, b) => { if (!balls.includes(b)) trails.delete(b); }); } };
  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && (mode == 'r' ? rushT < 15 : ballsLeft==1), boss: false})); t += dt;
    if (st == 'play' && !quiz && !paused && getT <= 0) { const L = K.k.ArrowLeft || K.k.a || K.k.A || K.k.z || K.k.Z || lUp, R = K.k.ArrowRight || K.k.d || K.k.D || K.k['/'] || rUp;
      if (startKey && !K.k[' ']) startKey = false;   /* 39p: the Space that started the game is not a pull on the plunger */
      const down = (K.k[' '] && !startKey) || K.k.ArrowDown || charging;
      if (down && balls.some(b => b.inLane)) plunge = Math.min(1, plunge + dt*1.2); else if (plunge > 0 && !charging) launch();
      if (L && !lFlip) A.tone(200,.03,'square',.03); if (R && !rFlip) A.tone(200,.03,'square',.03); lFlip = L ? 1 : 0; rFlip = R ? 1 : 0;
      multT = Math.max(0, multT - dt); if (multT <= 0) mult = 1;
      // small physics steps: the ball never moves more than ~3 px per step, so it can't skip through walls or flippers
      const fdt = Math.min(dt, .033), vmax = Math.max(1, ...balls.map(b => Math.hypot(b.vx, b.vy))), steps = Math.min(40, Math.max(6, Math.ceil(vmax*fdt/3))), sdt = fdt / steps;
      for (let s = 0; s < steps; s++) { const FS = 16; lAng += clamp(flipAng(lFlip) - lAng, -FS*sdt, FS*sdt); rAng += clamp(flipAng(rFlip) - rAng, -FS*sdt, FS*sdt);
      for (const b of balls) { if (b.inLane) { b.x = 381; b.y = 560 + plunge*20; continue; }
        const y0 = b.y; b.vy += 700*sdt; b.x += b.vx*sdt; b.y += b.vy*sdt; const sp = Math.hypot(b.vx, b.vy); if (sp > 1300) { b.vx *= 1300/sp; b.vy *= 1300/sp; }
        { const r0 = b.r; b.r = r0 + 2; WALLS.forEach(W => segHit(b, ...W)); b.r = r0; }   // walls are 4 px thick
        for (const B of BUMP) { const dx = b.x - B.x, dy = b.y - B.y, d = Math.hypot(dx, dy); if (d < B.r + b.r) { const nx = dx/d, ny = dy/d; b.x = B.x + nx*(B.r+b.r); b.y = B.y + ny*(B.r+b.r); b.vx = nx*620; b.vy = ny*620; B.hit = .15; add(100); A.tone(700 + Math.random()*300,.05,'square',.04); onBump(B); } }
        for (const T of targets) if (T.up && tgT <= 0 && Math.abs(b.x - T.x) < 16 && Math.abs(b.y - T.y) < 10 + b.r) { T.up = false; b.vy = Math.abs(b.vy) + 50; add(250); A.sfx('coin'); onTarget(T);
          if (targets.every(q => !q.up)) { resetTargets(); lights++; mult = Math.min(5, mult + 1); multT = 20; add(1000); let mb = false; if (lights % 2 == 0 && balls.length < 3) { balls.push({x:200, y:120, vx:-150, vy:0, r:8, played:true}); A.sfx('win'); mb = true; } onSet(mb); } }
        for (const [f, up2, ang] of [[FL.l, lFlip, lAng], [FL.r, rFlip, rAng]]) { const e2 = flipEnd(f, ang), swinging = up2 && Math.abs(ang - flipAng(1)) > .02, r0 = b.r; b.r = r0 + 5; const hit = segHit(b, f.x, f.y, e2.x, e2.y, .5, swinging ? 420 : 0); b.r = r0; if (hit && swinging) b.vy -= 150; }   // flippers are 12 px thick
        if (mode == 'm') {   /* 41w: the spinner (a ball that crosses its line sets it turning) and the two kickers */
          if (Math.abs(b.x - SPIN.x) < 30 && (y0 - SPIN.y)*(b.y - SPIN.y) < 0) { SPIN.v = clamp(Math.abs(b.vy)/22, 6, 40) * (b.vy < 0 ? -1 : 1); b.vy *= .94; }
          for (const S of SLING) { const r0 = b.r, live = S.t <= 0; b.r = r0 + 2; const hit = segHit(b, S.x1, S.y1, S.x2, S.y2, .8, live ? 240 : 0); b.r = r0; if (hit && live) { S.t = .18; add(10); onKick(S); } } }
        if (b.x < 362) b.played = true;   // it has left the launch lane and is in play
        if (!b.played && b.x > 362 && b.y > 548 && b.vy > 0) { b.inLane = true; b.vx = 0; b.vy = 0; continue; }   // a weak launch rolls back onto the plunger: not a lost ball
        if (b.y > h + 20) b.dead = 1; } }
      if (mode == 'm') { tgT = Math.max(0, tgT - fdt); SLING.forEach(S => S.t = Math.max(0, S.t - fdt)); if (SPIN.v) { const a0 = SPIN.a; SPIN.a += SPIN.v*fdt; SPIN.v *= Math.pow(.25, fdt); if (Math.abs(SPIN.v) < 2.5) SPIN.v = 0; const n = Math.abs(Math.floor(SPIN.a/Math.PI) - Math.floor(a0/Math.PI)); for (let i = 0; i < n; i++) { add(20); onSpin(); } } }
      if (mode == 'r') { nudT = Math.max(0, nudT - fdt); if (rushGo) { const s0 = Math.ceil(rushT); rushT = Math.max(0, rushT - fdt); if (rushT > 0 && rushT <= 5 && Math.ceil(rushT) < s0) { try { A.tone(520, .05, 'triangle', .04); } catch(e) {} } } }
      balls = balls.filter(b => !b.dead); if (!balls.length) drain();
      if (mode == 'r' && rushT <= 0 && st == 'play') { st = 'over'; paused = false; fingers.clear(); lUp = rUp = false; charging = false; plunge = 0; A.sfx('win'); endRun(); } }   /* 43z: time is up. No stat, no api.over, no tickets */
    BUMP.forEach(B => B.hit = Math.max(0, (B.hit||0) - dt));
    fx(Math.min(dt, .05));
    // ---- drawing ----
    g.save(); if (shT > 0 && !A.lowFx) g.translate((Math.random() - .5)*7*shT/.3, (Math.random() - .5)*7*shT/.3);
    // the wooden cabinet
    g.fillStyle = '#7A5636'; g.fillRect(-8, -8, w + 16, h + 16); g.fillStyle = 'rgba(43,42,38,.16)'; for (let y = 34; y < h; y += 62) g.fillRect(-8, y, w + 16, 2); g.fillStyle = 'rgba(251,247,238,.07)'; for (let y = 34; y < h; y += 62) g.fillRect(-8, y + 2, w + 16, 2);
    // the felt: a forest floor with a pale trail, pines and rings under the bumpers
    const table = () => { g.beginPath(); g.moveTo(20,628); g.lineTo(20,90); g.lineTo(90,30); g.lineTo(330,30); g.lineTo(392,90); g.lineTo(392,628); g.closePath(); };
    const NT = mode == 'm', SR = mode == 'r', PC = NT ? '#252D49' : SR ? '#733A30' : '#274F3F', PC2 = NT ? '#27304E' : SR ? '#793E33' : '#2A5443'; g.save(); table(); g.fillStyle = NT ? '#2B3350' : SR ? '#8C4A3F' : '#2F5D4A'; g.fill(); g.clip();
    g.fillStyle = NT ? '#323C5E' : SR ? '#A35C45' : '#356852'; g.beginPath(); g.ellipse(205, 250, 150, 190, 0, 0, 7); g.fill();
    g.fillStyle = NT ? '#222943' : SR ? '#6E382F' : '#254A3B'; g.fillRect(370, 90, 24, 540);
    pineAt(52, 300, 34, PC); pineAt(340, 258, 30, PC); pineAt(78, 150, 26, PC); pineAt(318, 122, 22, PC); pineAt(210, 390, 30, PC2);
    if (NT) { for (let i = 0; i < 18; i++) { const sx = 36 + (i*97) % 330, sy = 52 + (i*61) % 340; g.globalAlpha = A.lowFx ? .5 : .4 + .3*Math.sin(t*1.5 + i*1.7); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(sx, sy, i % 4 ? 1.2 : 1.9, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = INK; g.beginPath(); g.arc(322, 146, 24.5, 0, 7); g.fill(); g.fillStyle = '#EDE3B8'; g.beginPath(); g.arc(322, 146, 22, 0, 7); g.fill(); g.fillStyle = '#CDBF86'; [[-8, -6, 5], [6, 5, 6.5], [-4, 11, 3.5], [10, -10, 3]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(322 + dx, 146 + dy, r, 0, 7); g.fill(); }); }
    if (SR) { /* 43z: the setting sun with three bands, and fallen leaves */ g.fillStyle = INK; g.beginPath(); g.arc(322, 146, 24.5, 0, 7); g.fill(); g.fillStyle = '#F0B27A'; g.beginPath(); g.arc(322, 146, 22, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(322, 146, 22, 0, 7); g.clip(); g.fillStyle = '#E08E5C'; g.fillRect(298, 148, 48, 5); g.fillRect(298, 157, 48, 4); g.fillRect(298, 164, 48, 3); g.restore();
      [[62, 372, 7, .6, '#E0B84A'], [96, 232, 6, -.9, '#D9824A'], [330, 352, 7, 2.2, '#E0B84A'], [252, 318, 6, 1.2, '#D9824A'], [150, 462, 6, -.4, '#E0B84A'], [176, 62, 5, .9, '#D9824A'], [300, 446, 6, -1.4, '#D9824A']].forEach(([x, y, s, a, col]) => leafAt(g, x, y, s, a, 'rgba(43,42,38,.35)') || leafAt(g, x - 1, y - 1.5, s, a, col)); }
    g.strokeStyle = 'rgba(251,247,238,.13)'; g.lineWidth = 3; g.lineCap = 'round'; g.setLineDash([2, 12]); g.beginPath(); g.moveTo(205, 540); g.bezierCurveTo(120, 430, 300, 380, 210, 300); g.stroke(); g.beginPath(); g.moveTo(381, 520); g.lineTo(381, 150); g.stroke(); g.setLineDash([]);
    BUMP.forEach(B => { g.strokeStyle = 'rgba(251,247,238,.14)'; g.lineWidth = 3; g.beginPath(); g.arc(B.x, B.y, B.r + 9, 0, 7); g.stroke(); });
    g.fillStyle = 'rgba(43,42,38,.3)'; g.beginPath(); g.moveTo(190, 628); g.lineTo(175, 596); g.lineTo(235, 596); g.lineTo(220, 628); g.closePath(); g.fill();   // the drain
    if (lnOn) { const nk = NT ? 1.5 : SR ? 1.2 : 1; LNS.forEach((L, i) => lanternAt(g, L.x, L.y, .9, nk*(lampT > 0 && !A.lowFx ? .75 + .5*Math.abs(Math.sin(t*14)) : A.lowFx ? .85 : .8 + .2*Math.sin(t*1.8 + i*1.7)))); }   /* 50a: the Lanterns stand on the felt, under the rails and the ball; they flare with the lamps on a full set */
    if (ffOn) { if (!paused && !A.lowFx) ffT += Math.min(dt, .05); for (let i = 0; i < FF.length; i++) { const f = ffPos(i); fflyAt(g, f.x, f.y, 4.4, A.lowFx ? .7 : .55 + .45*Math.sin(ffT*2.2 + i*1.9), f.a); } }   /* 47l: the Fireflies drift over the felt, under the rails and the ball; they stand still on a pause and with Animations off */
    g.restore();
    // the lamps and the multiball words
    { const n = lights % 6; for (let i = 0; i < 5; i++) lampAt(g, 150 + i*30, 420, i < n, lampT > 0 ? Math.abs(Math.sin(t*14)) : .5 + .5*Math.sin(t*3 + i)); const nx = lights % 2 == 1; g.font = '700 10px ' + A.font; g.textAlign = 'center'; g.fillStyle = nx ? '#F6D45A' : 'rgba(251,247,238,.3)'; A.FT(g, nx ? 'MULTIBALL NEXT' : 'MULTIBALL', 210, 442); }
    // rails: an ink line with a wooden one on top
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; WALLS.forEach(([a,b2,c2,d]) => { g.beginPath(); g.moveTo(a,b2); g.lineTo(c2,d); g.stroke(); }); g.strokeStyle = '#D5B37A'; g.lineWidth = 3.5; WALLS.forEach(([a,b2,c2,d]) => { g.beginPath(); g.moveTo(a,b2); g.lineTo(c2,d); g.stroke(); });
    if (targets) for (const T of targets) targetAt(g, T.x, T.y, T.up);
    for (const B of BUMP) bumpAt(g, B.x, B.y, B.r, B.c, B.hit > 0);
    if (NT) { SLING.forEach(S => slingAt(g, S.x1, S.y1, S.x2, S.y2, S.t > 0)); spinAt(g, SPIN.x, SPIN.y, SPIN.a, 32); }
    if (sawTouch && st == 'play' && !paused && !quiz) { padAt(g, 50, 594, lUp, 1); padAt(g, 340, 594, rUp, -1); }   /* 43z: drawn thumb pads show where a press flips */
    for (const [f, ang] of [[FL.l, lAng], [FL.r, rAng]]) { const e2 = flipEnd(f, ang); g.strokeStyle = INK; g.lineWidth = 16.5; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(e2.x, e2.y); g.stroke(); g.strokeStyle = '#D9824A'; g.lineWidth = 11.5; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(e2.x, e2.y); g.stroke(); g.strokeStyle = 'rgba(251,247,238,.35)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(f.x + (e2.x - f.x)*.2, f.y + (e2.y - f.y)*.2 - 2.5); g.lineTo(f.x + (e2.x - f.x)*.8, f.y + (e2.y - f.y)*.8 - 2.5); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(f.x, f.y, 3.2, 0, 7); g.fill(); }
    // the plunger: a spring that squeezes, a wooden knob, and a power bar beside the lane
    { const py = 570 + plunge*20 - (launchT > 0 ? launchT*40 : 0); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k <= 6; k++) { const yy = py + 12 + (624 - py - 12)*k/6; g.lineTo(k % 2 ? 386 : 376, yy); } g.stroke();
      g.fillStyle = INK; rr(g, 372, py - 1.5, 18, 13, 4); g.fill(); g.fillStyle = '#B58350'; rr(g, 374, py + .5, 14, 9, 2.5); g.fill();
      const inL = st == 'play' && balls && balls.some(b => b.inLane); g.fillStyle = INK; rr(g, 399, 437.5, 13, 125, 6); g.fill(); g.fillStyle = '#EDE9D8'; rr(g, 401.5, 440, 8, 120, 4); g.fill();
      if (inL && plunge > 0) { g.fillStyle = plunge > .8 ? '#D9624F' : '#E0B84A'; rr(g, 401.5, 560 - 120*plunge, 8, 120*plunge, 4); g.fill(); } else if (lastPow > 0) { g.fillStyle = INK; g.fillRect(399, 559 - 120*lastPow, 13, 2.5); } }
    // balls with a short trail
    if (!A.lowFx) trails.forEach(tr => { for (let i = 0; i + 1 < tr.length; i += 2) { g.globalAlpha = .05 + .05*i; g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(tr[i], tr[i + 1], 3 + i*.35, 0, 7); g.fill(); } }); g.globalAlpha = 1;
    if (balls) for (const b of balls) ballAt(g, b.x, b.y, b.r, skin);
    parts.forEach(q => { g.globalAlpha = Math.max(0, Math.min(1, q.t*2.6)); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.textAlign = 'center'; pops.forEach(q => { g.globalAlpha = Math.min(1, q.t*2.5); g.font = '700 15px ' + A.font; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.c; A.FT(g, q.txt, q.x, q.y); }); g.globalAlpha = 1;
    g.restore();
    // HUD: score pill, the multiplier with its time bar, the balls left, banner, frame
    { const txt = A.fmt(score || 0); g.font = '700 14px ' + A.font; const pw2 = Math.max(74, g.measureText(txt).width + 24); g.fillStyle = INK; rr(g, 5.5, 3.5, pw2 + 5, 25, 12); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, 8, 6, pw2, 20, 10); g.fill(); g.fillStyle = '#015640'; g.textAlign = 'center'; A.FT(g, txt, 8 + pw2/2, 21, pw2 - 10);
      { const mb = st == 'play' ? medBar() : null; if (mb) { medalAt(g, 8 + pw2 + 15, 14, 10, mb.tier); g.fillStyle = INK; rr(g, 9.5, 31, pw2 - 3, 7, 3.5); g.fill(); g.fillStyle = '#55665C'; rr(g, 11, 32.5, pw2 - 6, 4, 2); g.fill(); if (mb.frac > 0) { g.fillStyle = MEDC[Math.min(3, mb.tier + 1)]; rr(g, 11, 32.5, Math.max(4, (pw2 - 6)*mb.frac), 4, 2); g.fill(); } } }   /* 45p: in a side mode a small bar under the score fills towards the next medal */
      if (mult > 1 && st == 'play') { g.fillStyle = INK; rr(g, 163.5, 3.5, 93, 25, 12); g.fill(); g.fillStyle = '#F6D45A'; rr(g, 166, 6, 88, 20, 10); g.fill(); g.fillStyle = INK; g.font = '700 14px ' + A.font; g.textAlign = 'left'; A.FT(g, 'x' + mult, 174, 21); g.fillStyle = 'rgba(43,42,38,.3)'; rr(g, 198, 13, 48, 6, 3); g.fill(); g.fillStyle = multT < 5 && Math.sin(t*12) > 0 ? '#D9624F' : INK; rr(g, 198, 13, Math.max(3, 48*clamp(multT/20, 0, 1)), 6, 3); g.fill(); }
      if (mode == 'r') { const low = rushT < 15 && rushGo && st == 'play', s = Math.ceil(rushT), tx = Math.floor(s/60) + ':' + ('0' + s % 60).slice(-2); g.fillStyle = INK; rr(g, w - 85.5, 3.5, 80, 25, 12); g.fill(); g.fillStyle = low ? '#D9624F' : '#F0B27A'; rr(g, w - 83, 6, 75, 20, 10); g.fill(); clockAt(g, w - 69, 16.5, 6.5); g.fillStyle = low ? '#FBF7EE' : INK; g.font = '700 14px ' + A.font; g.textAlign = 'center'; A.FT(g, tx, w - 34, 21); }
      else { const n = clamp(ballsLeft || 0, 0, 99); if (n <= 5) for (let i = 0; i < n; i++) ballAt(g, w - 16 - i*19, 16, 6.5, skin); else { ballAt(g, w - 16, 16, 6.5, skin); g.font = '700 14px ' + A.font; g.textAlign = 'right'; g.lineWidth = 3.5; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText('x ' + n, w - 29, 21); g.fillStyle = '#FBF7EE'; A.FT(g, 'x ' + n, w - 29, 21); } } }
    if (st == 'play' && balls && balls.some(b => b.inLane) && plunge <= 0 && !quiz) { const s = sawTouch ? 'Hold and let go to launch' : 'Hold Space and let go to launch'; g.font = '700 13px ' + A.font; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.globalAlpha = .65 + .35*Math.sin(t*4); g.strokeText(s, 195, 609); g.fillStyle = '#FBF7EE'; A.FT(g, s, 195, 609); g.globalAlpha = 1; }
    if (st == 'play' && !paused && !quiz) { pauseAt(g, PB.x, PB.y, PB.r); if (mode == 'r') nudgeAt(g, NB.x, NB.y, NB.r, nudT/NUDGE_S); }
    if (st == 'play' && !paused && getT > 0) { g.font = '700 16px ' + A.font; g.fillStyle = INK; rr(g, w/2 - 72.5, 282.5, 135, 37, 18); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, w/2 - 70, 285, 130, 32, 16); g.fill(); g.fillStyle = '#015640'; g.textAlign = 'center'; A.FT(g, 'GET READY', w/2 - 5, 306.5); }
    if (ban && st != 'ready') { const a = Math.min(1, ban.t*3, ((ban.d || 1.7) - ban.t)*5), by = 40; g.globalAlpha = Math.max(0, a); g.font = '700 14px ' + A.font; const bw = Math.min(w - 110, g.measureText(ban.txt).width + 30); g.fillStyle = INK; rr(g, w/2 - 5 - bw/2 - 2.5, by - 2.5, bw + 5, 31, 15); g.fill(); g.fillStyle = '#F6D45A'; rr(g, w/2 - 5 - bw/2, by, bw, 26, 13); g.fill(); g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, ban.txt, w/2 - 5, by + 18.5, bw - 14); g.globalAlpha = 1; }
    if (st == 'play' && paused) overlay('PAUSED', [(mode == 'm' ? 'Moonlight Table: ' : mode == 'r' ? 'Sunset Rush: ' : '') + A.fmt(score || 0) + ' points', mode == 'r' ? Math.ceil(rushT) + ' seconds left' : ballsLeft == 1 ? 'Last ball' : ballsLeft + ' balls left', sawTouch ? 'Tap to go on' : 'Enter, Space or a click goes on']);
    if (st == 'ready') { if (__skip) overlay('SAVED GAME', [A.fmt(score || 0) + ' points, ' + (ballsLeft == 1 ? '1 ball left' : ballsLeft + ' balls left'), sawTouch ? 'Tap to continue' : 'Space or click to continue']);
      else if (mode == 'm') overlay('MOONLIGHT TABLE', ['A second table with its own best score.', 'The spinner on the left pays for every spin.', 'The two kickers knock the ball back up.', 'Just for fun: no tickets here.', medLine('m'), sawTouch ? 'Tap to start' : 'Space or click to start'], '#E6D9A8', medM());
      else if (mode == 'r') overlay('SUNSET RUSH', [Q_S + ' seconds on the clock.', 'It starts with your first launch.', 'A lost ball comes back. Your multiplier does not.', sawTouch ? 'The round button at the top right nudges.' : 'The up arrow or W nudges the table.', 'Just for fun: no tickets here.', medLine('r'), sawTouch ? 'Tap to start' : 'Space or click to start'], '#F0B27A', medQ());
      else overlay('PINE PINBALL', ['Keep the ball on the table.', sawTouch ? 'Hold a finger and let go to launch.' : 'Hold Space and let go to launch.', sawTouch ? 'Press the left or right half to flip.' : 'Left and right arrows flip (or A and D).', 'Knock down all 4 pink targets for a multiplier.'].concat(recBad ? [] : ['Medal points: ' + mPts() + ' of 18 (Medals in How to play)'], [sawTouch ? 'Tap to start' : 'Space or click to start'])); }
    if (st == 'over' && overT <= 0 && mode == 'm') overlay(gaveUp ? 'GAME ENDED' : 'GAME OVER', [A.fmt(score || 0) + ' points by moonlight', gaveUp ? 'You ended this game. It is not counted.' : 'Spins ' + A.fmt(runSpin) + ', kicks ' + A.fmt(runKick) + ', targets ' + A.fmt(runTg), 'Best on this table ' + A.fmt(rn('nb')), (newMed ? 'New: ' : medM() == 3 ? '' : 'Next: ') + medLine('m')].concat(newSk ? ['New ball: ' + newSk] : [], newsLine() ? [newsLine()] : [], [sawTouch ? 'Tap to play again' : 'Space or click to play again']), '#E6D9A8', medM());
    else if (st == 'over' && overT <= 0 && mode == 'r') overlay(gaveUp ? 'RUSH ENDED' : 'TIME IS UP', gaveUp ? [A.fmt(score || 0) + ' points', 'You ended this rush. It is not counted.', 'Best rush ' + A.fmt(rn('qb')), (newMed ? 'New: ' : medQ() == 3 ? '' : 'Next: ') + medLine('r')].concat(newSk ? ['New ball: ' + newSk] : [], newsLine() ? [newsLine()] : [], [sawTouch ? 'Tap to play again' : 'Space or click to play again']) : [A.fmt(score || 0) + ' points in ' + Q_S + ' seconds', 'Sets of 4: ' + A.fmt(runSet) + ', targets ' + A.fmt(runTg) + ', bumper bounces ' + A.fmt(runBump), 'Best rush ' + A.fmt(rn('qb')), (newMed ? 'New: ' : medQ() == 3 ? '' : 'Next: ') + medLine('r')].concat(newSk ? ['New ball: ' + newSk] : [], newsLine() ? [newsLine()] : [], [sawTouch ? 'Tap to play again' : 'Space or click to play again']), '#F0B27A', medQ());
    else if (st == 'over' && overT <= 0) overlay('GAME OVER', [A.fmt(score || 0) + ' points', 'Bumper bounces ' + A.fmt(runBump) + ', targets ' + A.fmt(runTg) + (runMb ? ', multiballs ' + runMb : ''), 'Best score ' + A.fmt(rn('bs'))].concat(newSk ? ['New ball: ' + newSk] : [], newsLine() ? [newsLine()] : [], [sawTouch ? 'Tap to play again' : 'Space or click to play again']), '#F6D45A');
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke(); });
  reset(); st = 'ready';
  A._dbg = A._dbg || {}; A._dbg.pinball = () => ({balls, ballsLeft, st, score});
  A._dbg.pinball.gp = () => ({st, score, ballsLeft, mult, multT, lights, plunge, charging, quiz:!!quiz, skip:__skip, balls:(balls || []).map(b => ({x:b.x, y:b.y, vx:b.vx, vy:b.vy, inLane:!!b.inLane, played:!!b.played})), targets:(targets || []).map(q => q.up ? 1 : 0).join(''), lUp, rUp, lFlip, rFlip, lAng, rAng, fingers:fingers.size, sawTouch, skin, newSk, rec:REC, recBad, HB, helpOpen, overT, shT, pops:pops.map(q => q.txt), banD:ban ? ban.d : 0, ban:ban ? ban.txt : '', banQ:banQ.slice(), parts:parts.length, trails:trails.size, run:[runBump, runTg, runMb], lastPow, startKey, mode, paused, getT, padT, held:!!held, moonOpen:moonOpen(), canSwap:canSwap(), MB, PB, showMB:showMB(), helpPage, spin:{a:SPIN.a, v:SPIN.v}, sl:SLING.map(S => S.t), tgT, run2:[runSpin, runKick], bumps:BUMP.length, rushT, rushGo, runSet, nudT, kbFoc, rushOpen:rushOpen(), RB, NB, Q:[Q_NEED, Q_S, Q_BALL, NUDGE_S], foc:(a => a && helpEl && helpEl.contains(a) ? (a.dataset.gp || a.dataset.sk || 'card') : '')(document.activeElement), looks:SK.map(e => e.k + (skOpen(e) ? 1 : 0)).join(','), MMED, QMED, medM:medM(), medQ:medQ(), crown:crownOpen(), newMed, medBar:medBar(), medLineM:medLine('m'), medLineQ:medLine('r'), MDS:MDS.map(e => e.k + ':' + e.lim.join('/')).join(' '), md:MDS.map(e => mdOf(e)).join(''), md0:MDS.map(e => md0[e.k]).join(''), mpts:mPts(), FF_NEED, ffOpen:ffOpen(), ffOn, ffNew, ffT, ffAt:FF.map((f, i) => ffPos(i)), newMds:newMds.slice(), newsLine:newsLine(), gaveUp, canGive:canGive(), GB, arm, GB2, LN_NEED, lnOpen:lnOpen(), lnOn, lnNew, LNS, bx0, saidBx});
  A._dbg.pinball.art = {medalAt, ballAt, fflyAt, lanternAt}; A._dbg.pinball.give = () => giveUp(); A._dbg.pinball.endRun = () => { st = 'over'; paused = false; endRun(); };
  A._dbg.pinball.rush = () => swap('r'); A._dbg.pinball.nudge = () => nudge(); A._dbg.pinball.helpK = pg => openHelp(pg, false, true);
  A._dbg.pinball.help = pg => openHelp(pg); A._dbg.pinball.moon = () => swap('m'); A._dbg.pinball.back = () => swap('c'); A._dbg.pinball.pause = () => pause(); A._dbg.pinball.resume = () => resume(false); A._dbg.pinball.blur = () => onBlur(); A._dbg.pinball.snapNow = () => snapFn();
  A._dbg.pinball.set = o => { if (o.score != null) { score = o.score; sc(score); } if (o.ballsLeft != null) ballsLeft = o.ballsLeft; if (o.overT != null) overT = o.overT; if (o.multT != null) multT = o.multT; if (o.padT != null) padT = o.padT; if (o.getT != null) getT = o.getT; if (o.helpAt != null) helpAt = o.helpAt; if (o.rushT != null) rushT = o.rushT; if (o.nudT != null) nudT = o.nudT; if (o.arm != null) arm = o.arm; if (o.mult != null) { mult = o.mult; multT = 20; } if (o.touch != null) sawTouch = !!o.touch; if (o.rec) { Object.assign(REC, o.rec); saveRec(); } if (o.quiet) mdFill(); if (o.lights != null) lights = o.lights; if (o.ball && balls && balls[0]) Object.assign(balls[0], o.ball); if (o.kill && balls) balls.forEach(b => { b.inLane = false; b.played = true; b.x = 205; b.y = 660; b.vx = 0; b.vy = 100; }); };
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  const snapFn = () => mode != 'c' ? held : (st == 'play' || st == 'quiz' || (st == 'ready' && __skip)) ? {v:1, balls, score, ballsLeft, mult, multT, targets, lights, rb:runBump, rt:runTg, rm:runMb} : held;   /* 41w: `held` is a save that could not be read (normally null): it is handed back as it was until a new Pine Pinball game starts */
  api.snap && api.snap(snapFn);   /* 39p: a loaded game that is not continued yet stays saved */
  { const R0 = api.resume; if (R0 && R0.v != 1) { held = R0; console.warn('[save] pinball: a saved game of another version was left as it is'); } if (R0 && R0.v == 1) { try { const num = v => typeof v == 'number' && v === v && Math.abs(v) < 1e15;
      const ok = num(R0.score) && R0.score >= 0 && num(R0.ballsLeft) && R0.ballsLeft >= 1 && Array.isArray(R0.balls) && R0.balls.length <= 3 && R0.balls.every(b => b && num(b.x) && num(b.y) && num(b.vx) && num(b.vy) && num(b.r) && b.r > 0) && Array.isArray(R0.targets) && R0.targets.length == 4 && R0.targets.every(q => q && num(q.x) && num(q.y));
      if (!ok) { held = R0; console.error('[save] pinball: the saved game is not readable, it is left alone'); }
      else { ({balls, score, ballsLeft, targets} = R0); mult = num(R0.mult) ? clamp(Math.floor(R0.mult), 1, 5) : 1; multT = num(R0.multT) ? Math.max(0, R0.multT) : 0; lights = num(R0.lights) ? Math.max(0, Math.floor(R0.lights)) : 0;
        runBump = Math.max(0, Math.floor(Number(R0.rb)) || 0); runTg = Math.max(0, Math.floor(Number(R0.rt)) || 0); runMb = Math.max(0, Math.floor(Number(R0.rm)) || 0); api.score(score); __skip = true; st = 'ready'; } } catch(e) { console.error('[save] pinball resume failed', e); } } }
  return () => { offK(); offL(); K.off(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); };
}});

// FISHING HOLE — endless dive fishing. Drop your hook, steer AROUND fish on the way down (touching one starts the reel-up early),
// then steer INTO fish on the way up. Sell the catch for coins, buy upgrades, dive deeper. No end: past 2,000 m the
// Unknown keeps going layer after layer, each worth double. Five fishing spots, 162 fish for the Fish Book, Pearl Dives.
A.register('fishing', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const W = 960, H = 600, PXM = 4, SURF = 190, el = A.el;
  const fmt = n => { n = Math.max(0, Number(n)||0); if (!isFinite(n)) return '∞'; if (n < 10 && n % 1) return n.toFixed(1); if (n < 1000) return String(Math.floor(n));
    const u = ['K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc']; if (n >= 1e36) return n.toExponential(2).replace('e+','e');
    let i = -1; while (n >= 1000 && i < u.length-1) { n /= 1000; i++; } return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i]; };
  const fin = v => (v = Number(v), v !== v ? 0 : v > Number.MAX_VALUE ? Number.MAX_VALUE : v < -Number.MAX_VALUE ? -Number.MAX_VALUE : v);   // never Infinity   // never lose coins to Infinity
  const wrap = el('div', {position:'relative', width:W+'px', fontFamily:A.font, userSelect:'none'}); host.appendChild(wrap);
  const CV = A.canvas(wrap, W, H), c = CV.c; let g = CV.g; c.style.touchAction = 'none';

  // ---------- the water ----------
  const ZONES = [{d:0,n:'Sunny Shallows'},{d:25,n:'Reed Beds'},{d:60,n:'Deep Water'},{d:120,n:'Twilight Zone'},{d:250,n:'Midnight Zone'},{d:500,n:'The Abyss'},{d:1000,n:'The Trench'},{d:2000,n:'The Unknown'}];
  const zoneOf = d => { let z = 0; for (let i = 0; i < ZONES.length; i++) if (d >= ZONES[i].d) z = i; return z; };
  // 45 deep layers below 2,000 m, each with its own water, scenery and a guardian fish (all spots share them)
  const LAYERS = [
    {d:2e3, n:'The Unknown', c:'#14223e', dec:'none', fish:'The Unknown Thing'}, {d:5e3, n:'Glowing Gardens', c:'#0b3a2c', dec:'glow', fish:'Gardener Glowfish'},
    {d:1e4, n:'Crystal Depths', c:'#16305a', dec:'crystal', fish:'Prism Pike'}, {d:2.5e4, n:'The Bone Yard', c:'#2a2822', dec:'bone', fish:'Bone King Fish'},
    {d:5e4, n:'Lava Cracks', c:'#3a1206', dec:'lava', fish:'Magma Manta Ray'}, {d:1e5, n:'Void Waters', c:'#120a24', dec:'void', fish:'Void Eel'},
    {d:2.5e5, n:'The Dreamsea', c:'#2a1446', dec:'dream', fish:'Dream Whale'}, {d:5e5, n:'Time Rift', c:'#0a2630', dec:'clock', fish:'Clockwork Carp'},
    {d:1e6, n:'Star Sea', c:'#05061c', dec:'stars', fish:'Star Swallower'}, {d:1e7, n:'Cosmic Trench', c:'#160328', dec:'nebula', fish:'Nebula Narwhal'},
    {d:1e8, n:'Rainbow Abyss', c:'#1a0d30', dec:'rainbow', fish:'Rainbow Serpent'}, {d:1e9, n:'The Ancient Deep', c:'#0e1c12', dec:'ruins', fish:'Ancient Coelacanth'},
    {d:1e10, n:'Infinite Ocean', c:'#000a18', dec:'stars', fish:'Infinity Koi'}, {d:1e11, n:'The Bottom of Everything', c:'#1c1a18', dec:'bone', fish:'Bottom Feeder Titan'},
    {d:1e12, n:'The Edge of the World', c:'#20123a', dec:'rainbow', fish:'Edge of the World Leviathan'},
    ...[['The Moon Pool','#101a3a','stars','Moonlight Manta'], ['Candy Current','#3a1030','dream','Gummy Grouper'], ['Thunder Trench','#0c1430','void','Thunder Eel'],
      ['Mirror Lagoon','#1a2e40','crystal','Mirror Marlin'], ['Kelp Kingdom','#0b3020','glow','Kelp King Crab'], ['Dragon Hoard','#3a2008','lava','Treasure Dragon'],
      ['Frozen Time','#14304a','clock','Frostclock Cod'], ['Bubble Galaxy','#120a38','nebula','Bubble Whale'], ['Robot Reef','#1a2228','ruins','Robo Shark'],
      ['The Jungle Below','#0e2a12','glow','Jungle Jaguarfish'], ['The Upside-Down Sea','#2a1030','void','Flipped Flounder'], ['Cloud Ocean','#2a3a5a','dream','Cloud Carp'],
      ['Pirate Graveyard','#1e1a14','bone','Ghost Pirate Pike'], ['Gem Mines','#1a1440','crystal','Diamond Dorado'], ['Sunken Castle','#202838','ruins','Knight Fish'],
      ['Volcano Heart','#400c04','lava','Phoenix Fish'], ['Rainbow Falls','#241040','rainbow','Prism Dolphin'], ['Clockwork City','#1a2a2a','clock','Gearfin Tuna'],
      ['Dino Deep','#1e2a10','bone','Sea Rex'], ['Aurora Waters','#0a2a30','nebula','Aurora Angelfish'], ['The Echo Chamber','#14142a','void','Echo Orca'],
      ['Starfish Galaxy','#06061e','stars','Galaxy Starfish'], ['Glass Ocean','#18384a','crystal','Glass Gar'], ['Garden of Giants','#0a3018','glow','Giant Lily Ray'],
      ['Shadow Realm','#0a0610','void','Shadow Leviathan'], ['Golden Kingdom','#3a2e08','rainbow','Golden Emperor Fish'], ['Dreamer’s Deep','#2a0a3a','dream','Sleepy Sunfish'],
      ['The Big Bang','#1a0420','nebula','Big Bang Barracuda'], ['Ocean of Everything','#101010','stars','Everything Eel'], ['The True Bottom','#2a1a10','rainbow','The Final Fish']]
      .map(([n, c, dec, fish], i) => ({d:Math.pow(10, 15 + 10*i), n, c, dec, fish}))];
  const layerIdx = d => { let k = -1; for (let i = 0; i < LAYERS.length; i++) if (d >= LAYERS[i].d) k = i; return k; };
  // where you are in the deep layers as a smooth number: 0 above 2,000 m, then 1, 2, 3 … (45.3 at the very bottom)
  const layerLg = j => j < LAYERS.length ? Math.log10(LAYERS[j].d) : Math.log10(LAYERS[LAYERS.length - 1].d) + 10*(j - LAYERS.length + 1);   // log10 of each layer's top (past the last one: every ×1e10)
  const layerPos = d => { if (!(d >= 2000)) return 0; const i = layerIdx(d), a = layerLg(i), b = layerLg(i + 1); return 1 + i + Math.max(0, Math.min(1, (Math.log10(Math.min(d, Number.MAX_VALUE)) - a) / (b - a))); };
  const layerOf = d => Math.floor(layerPos(d));
  const zoneName = d => d >= 2000 ? LAYERS[layerIdx(d)].n : ZONES[zoneOf(d)].n;
  const LOCS = [
    {k:'lake', n:'Wilder Lake', cost:0, mult:1, sky:['#ffd9a0','#ffb380'], sea:'#3aa0c8', land:'#5a8a3a', fish:[
      'minnow:Minnow|perch:Yellow Perch|sunfish:Sunfish|trout:Rainbow Trout', 'bluegill:Bluegill|bass:Bass|catfish:Catfish|pike:Northern Pike',
      'walleye:Walleye|salmon:Salmon|muskie:Muskie|sturgeon:Sturgeon', 'lmin:Lantern Minnow|gcarp:Ghost Carp|gleel:Glow Eel|koi:Golden Koi',
      'gulper:Gulper Eel|moonp:Moon Perch|shpike:Shadow Pike|serpent:Lake Serpent', 'bonef:Bone Fish|ccarp:Crystal Carp|acat:Abyss Catfish|gar:Ancient Gar',
      'fossil:Fossil Fish|drift:Deep Drifter|ssturg:Stone Sturgeon|legend:The Lake Legend', 'echo:Echo Fish|dtrout:Dream Trout|skoi:Starry Koi|lspirit:Lake Spirit']},
    {k:'isle', n:'Frosty Isle', cost:2e4, mult:6, sky:['#e9f6ff','#a9d8f5'], sea:'#5fb8d8', land:'#f4fbff', snow:true, fish:[
      'Ice Minnow|Snow Smelt|Frost Perch|Arctic Char', 'Polar Cod|Icicle Eel|Snowflake Ray|Glacier Trout', 'Blue Halibut|Frozen Pike|Aurora Salmon|Mammoth Sturgeon',
      'Shiver Squid|Ice Lanternfish|Frostfang Barracuda|Snow Queen Koi', 'Yeti Grouper|Blizzard Eel|Ice Dragonet|Narwhal', 'Frozen Coelacanth|Permafrost Pike|Hailstone Puffer|Ice Wyrm',
      'Glacier Ghost|Crystal Kraken|Northern Lights Ray|Frost Titan', 'Snowdream Fish|Comet Char|Aurora Whale|Spirit of Winter']},
    {k:'coast', n:'Coral Coast', cost:2e6, mult:40, sky:['#bff0ff','#7fd6f0'], sea:'#1fb5c8', land:'#f2d9a0', fish:[
      'Clownfish|Sergeant Major|Blue Tang|Parrotfish', 'Butterflyfish|Angelfish|Seahorse|Lionfish', 'Grouper|Moray Eel|Sea Turtle|Swordfish',
      'Hatchetfish|Lanternfish|Vampire Squid|Oarfish', 'Anglerfish|Viperfish|Gulper Shark|Giant Squid', 'Abyss Octopus|Glass Squid|Goblin Shark|Coral Dragon',
      'Trench Snailfish|Barreleye|Megamouth|Sea King', 'Pearl Ray|Rainbow Leviathan|Star Turtle|Heart of the Reef']},
    {k:'vent', n:'Lava Vents', cost:4e8, mult:300, sky:['#ffb38a','#d0603a'], sea:'#c8643a', land:'#3a2a2a', ember:true, fish:[
      'Ember Minnow|Ash Guppy|Cinder Perch|Magma Trout', 'Smoke Eel|Pumice Puffer|Flame Ray|Lava Bass', 'Sulfur Shrimp|Obsidian Pike|Scorch Salmon|Basalt Sturgeon',
      'Vent Crab|Glowcoal Fish|Furnace Eel|Phoenix Koi', 'Smoker Squid|Iron Gulper|Molten Grouper|Fire Serpent', 'Volcano Shark|Lava Glass Eel|Thunder Ray|Magma Dragon',
      'Core Crawler|Plasma Snapper|Blaze Ray|Lava Leviathan', 'Sunstone Fish|Inferno Koi|Star Forge Whale|Heart of the Volcano']},
    {k:'star', n:'Starlight Sea', cost:1.5e11, mult:2500, sky:['#2a2060','#120a30'], sea:'#4a3ab8', land:'#2a2a50', stars:true, fish:[
      'Star Minnow|Moon Guppy|Comet Perch|Nebula Trout', 'Meteor Eel|Galaxy Ray|Orbit Fish|Saturn Bass', 'Quasar Pike|Cosmic Salmon|Rocket Swordfish|Planet Sturgeon',
      'Void Lantern|Wormhole Eel|Pulsar Squid|Supernova Koi', 'Black Hole Gulper|Eclipse Shark|Starlight Serpent|Celestial Narwhal', 'Dark Matter Fish|Time Trout|Gravity Ray|Cosmic Dragon',
      'Quantum Kraken|Infinity Eel|Big Bang Bass|Galaxy Whale', 'Dream Fish|The Starfish King|Universe Koi|The First Fish']},
    {k:'fwish', n:'Fwish Zone', cost:0, needAll:true, mult:2e4, sky:['#ffd1f7','#b8e8ff'], sea:'#7a5cff', land:'#ff9ad5', stars:true, fish:[
      'Fwish Minnow|Blub Guppy|Wobble Perch|Fwishy Trout', 'Bloop Eel|Squish Ray|Gloop Bass|Wiggle Pike', 'Fwump Salmon|Blorp Sturgeon|Splish Swordfish|Splosh Grouper',
      'Glimmer Fwish|Twinkle Squid|Dazzle Eel|Fwish Koi', 'Mega Bloop|Fwish Shark|Ultra Wiggle|Fwish Serpent', 'Hyper Fwish|Fwish Octopus|Fwish Turtle|Fwish Dragon',
      'Giga Fwish|Fwish Whale|Fwish Kraken|Fwish Leviathan', 'Omega Fwish|Fwish King|Fwish Narwhal|The Almost-Biggest Fish']}];
  const RN = ['Common','Uncommon','Rare','Epic','Legendary','Mythic','Godly','DANG','OH DANG!!!!','FISH!!','Ancient','Celestial','Cosmic','Eternal','BIRD!!','Secret'], RC = ['#c9ccd1','#7fe08a','#64CDF5','#E9B9F7','#F9BF01','#ff6ad5','#7df9ff','#ff3b3b','#ff7bff','#ffffff','#d89a5a','#9fe8ff','#b48cff','#ffd1f7','#ffffff','#ff9a3c'];
  const mixR = f => f.r >= 10 ? 5 : f.r;   // the newer rarities count as Mythic for the bait mix
  const hue = s => { let h = 7; for (const ch of s) h = (h*31 + ch.charCodeAt(0)) % 360; return h; };
  // ---------- fish art: every species gets a body shape from what it is (eel, ray, shark, squid, puffer, whale, anglerfish,
  // crab, seahorse, turtle, dragon …), its own colors and a pattern. Real fish use their real colors. ----------
  const rnd = (n, k) => (hue(n + '#' + k) % 1000) / 1000;
  const REAL = { // h, s, l, pattern, h2 (accent)
    'Minnow':[200,12,72,'lines',210], 'Yellow Perch':[50,85,55,'stripes',120], 'Sunfish':[28,85,56,'spots',200], 'Rainbow Trout':[95,28,58,'trout',330],
    'Bluegill':[215,50,48,'stripes',30], 'Bass':[95,45,40,'lines',100], 'Catfish':[30,20,42,'belly',30], 'Northern Pike':[100,40,40,'spots',60],
    'Walleye':[45,50,52,'stripes',45], 'Salmon':[8,58,62,'spots',200], 'Muskie':[80,30,46,'stripes',80], 'Sturgeon':[210,10,46,'plates',210], 'Golden Koi':[40,95,55,'koi',0],
    'Clownfish':[25,100,55,'bands',0], 'Sergeant Major':[55,85,62,'stripes',0], 'Blue Tang':[215,85,50,'tang',52], 'Parrotfish':[170,70,50,'lines',330],
    'Butterflyfish':[55,92,60,'eyeband',0], 'Angelfish':[45,30,80,'stripes',45], 'Lionfish':[10,70,55,'stripes',0], 'Grouper':[30,35,40,'spots',30],
    'Moray Eel':[90,50,34,'spots',60], 'Swordfish':[220,40,45,'belly',220], 'Arctic Char':[15,70,55,'spots',40], 'Polar Cod':[200,15,60,'spots',200],
    'Blue Halibut':[205,45,45,'spots',200], 'Narwhal':[200,10,62,'spots',200], 'Sea Turtle':[95,45,38,'plain',35], 'Seahorse':[35,85,58,'plain',20],
    'Giant Squid':[5,60,52,'spots',5], 'Anglerfish':[260,25,25,'plain',55], 'Goblin Shark':[350,40,72,'belly',350], 'Lanternfish':[210,40,30,'dots',190] };
  const mkLook = (n, z, i) => { const N = n.toLowerCase(), has = (...w) => w.some(x => N.includes(x)), R = REAL[n];
    let shape = 'fish';
    if (has('dragon', 'serpent', 'wyrm', 'leviathan')) shape = 'dragon'; else if (has('eel')) shape = 'eel';
    else if (/(^| )ray$/.test(N) || has(' ray ')) shape = 'ray'; else if (has('shark', 'megamouth', 'megalodon')) shape = 'shark';
    else if (has('squid', 'kraken')) shape = 'squid'; else if (has('octopus')) shape = 'octo'; else if (has('puffer')) shape = 'puffer';
    else if (has('seahorse')) shape = 'seahorse'; else if (has('turtle')) shape = 'turtle'; else if (has('whale', 'narwhal')) shape = 'whale';
    else if (has('angler', 'viperfish', 'gulper', 'hatchet', 'snailfish', 'barreleye', 'lantern')) shape = 'angler';
    else if (has('crab', 'crawler')) shape = 'crab'; else if (has('shrimp')) shape = 'shrimp'; else if (has('starfish')) shape = 'star';
    else if (has('sword', 'barracuda', 'gar', 'pike', 'muskie', 'oarfish', 'snapper', 'rocket')) shape = 'sword';
    else if (has('halibut', 'flounder')) shape = 'flat'; else if (has('koi', 'carp')) shape = 'koi';
    else if (has('catfish', 'cod', 'grouper', 'sturgeon', 'bass', 'coelacanth', 'titan', 'king')) shape = 'big';
    else if (has('bone', 'fossil')) shape = 'bone'; else if (has('ghost', 'spirit', 'dream', 'echo', 'heart of')) shape = 'ghost';
    else if (has('crystal', 'glass', 'ice ', 'icicle', 'quantum', 'void', 'dark matter')) shape = 'crystal';
    else if (has('clown', 'tang', 'angel', 'butterfly', 'sunfish', 'bluegill', 'perch', 'sergeant', 'parrot', 'lion', 'moon')) shape = 'tall';
    const h = R ? R[0] : hue(n), sat = R ? R[1] : 55 + Math.round(rnd(n, 's')*35), li = R ? R[2] : 45 + Math.round(rnd(n, 'l')*20) + (z >= 5 ? 6 : 0);
    const h2 = R ? R[4] : (h + [180, 40, 320, 150, 90][Math.floor(rnd(n, 'h2')*5)]) % 360;
    const pat = R ? R[3] : ['plain', 'stripes', 'spots', 'lines', 'belly', 'dots', 'bands'][Math.floor(rnd(n, 'p')*7)];
    return {shape, pat, col:'hsl(' + h + ',' + sat + '%,' + li + '%)', dark:'hsl(' + h + ',' + sat + '%,' + Math.max(12, li - 22) + '%)', belly:'hsl(' + h + ',' + Math.max(10, sat - 25) + '%,' + Math.min(92, li + 25) + '%)',
      acc:'hsl(' + h2 + ',' + Math.min(100, sat + 15) + '%,' + (R ? 50 : 58) + '%)', tail:['fork', 'round', 'moon', 'fan'][shape == 'koi' ? 3 : Math.floor(rnd(n, 't')*3)],
      asp:.42 + rnd(n, 'a')*.2, glow:z >= 3, tusk:has('narwhal', 'sword', 'unicorn'), whisk:has('catfish', 'sturgeon', 'dragon', 'coelacanth'), crown:has('king', 'queen', 'crown', 'god', 'guardian'), spikes:has('lion', 'puffer', 'hailstone', 'dragon', 'wyrm') }; };
  const golden = {col:'#FFD700', dark:'#b8860b', belly:'#fff3a0', acc:'#fff8d0'};
  // body path for fish-like shapes (nose at +s, tail base at -0.8s)
  const bodyPath = (s, H) => { g.beginPath(); g.moveTo(s, 0); g.bezierCurveTo(s*.6, -H*1.3, -s*.45, -H*1.1, -s*.82, -H*.2); g.lineTo(-s*.82, H*.2); g.bezierCurveTo(-s*.45, H*1.1, s*.6, H*1.3, s, 0); g.closePath(); };
  const tailPath = (s, H, kind, wag) => { g.save(); g.translate(-s*.78, 0); g.rotate(wag); g.beginPath();
    if (kind == 'fork') { g.moveTo(0, 0); g.lineTo(-s*.55, -H*1.05); g.lineTo(-s*.32, 0); g.lineTo(-s*.55, H*1.05); }
    else if (kind == 'round') { g.moveTo(0, -H*.2); g.quadraticCurveTo(-s*.7, -H*1.1, -s*.55, 0); g.quadraticCurveTo(-s*.7, H*1.1, 0, H*.2); }
    else if (kind == 'moon') { g.moveTo(0, 0); g.quadraticCurveTo(-s*.2, -H*.6, -s*.5, -H*1.25); g.quadraticCurveTo(-s*.3, 0, -s*.5, H*1.25); g.quadraticCurveTo(-s*.2, H*.6, 0, 0); }
    else { g.moveTo(0, 0); g.bezierCurveTo(-s*.5, -H*1.6, -s*1.1, -H*.8, -s*.9, -H*.1); g.bezierCurveTo(-s*1.1, H*.8, -s*.5, H*1.6, 0, 0); }
    g.closePath(); g.fill(); g.restore(); };
  const eye = (x, y, r, big) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#121313'; g.beginPath(); g.arc(x + r*.25, y, r*(big ? .62 : .5), 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x + r*.4, y - r*.3, r*.2, 0, TAU); g.fill(); };
  const pattern = (L, C, s, H, nm) => { const p = L.pat; g.save(); g.clip();
    if (p == 'stripes') { g.fillStyle = C.dark; g.globalAlpha = .55; for (let k = -2; k <= 2; k++) g.fillRect(k*s*.32 - s*.06, -H*1.4, s*.12, H*2.8); }
    else if (p == 'bands') { for (const bx of [s*.45, -s*.05, -s*.6]) { g.fillStyle = '#121313'; g.fillRect(bx - s*.11, -H*1.4, s*.22, H*2.8); g.fillStyle = '#fff'; g.fillRect(bx - s*.07, -H*1.4, s*.14, H*2.8); } }
    else if (p == 'spots' || p == 'koi' || p == 'trout') { g.fillStyle = p == 'koi' ? '#fff' : C.dark; g.globalAlpha = p == 'koi' ? .9 : .6; for (let k = 0; k < (p == 'koi' ? 4 : 9); k++) { const a = rnd(nm, 'x' + k), b = rnd(nm, 'y' + k); g.beginPath(); g.arc((a - .45)*s*1.6, (b - .5)*H*1.6, p == 'koi' ? s*.22 : Math.max(1, s*.07), 0, TAU); g.fill(); }
      if (p == 'koi') { g.fillStyle = '#ff5a1f'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc((rnd(nm, 'k' + k) - .4)*s*1.4, (rnd(nm, 'j' + k) - .6)*H, s*.2, 0, TAU); g.fill(); } }
      if (p == 'trout') { g.globalAlpha = .7; g.fillStyle = 'hsl(330,70%,62%)'; g.fillRect(-s, -H*.12, s*2, H*.3); } }
    else if (p == 'lines') { g.fillStyle = C.acc; g.globalAlpha = .75; g.fillRect(-s, -H*.1, s*2, H*.22); g.globalAlpha = .4; g.fillRect(-s, -H*.55, s*2, H*.12); }
    else if (p == 'dots') { g.fillStyle = C.acc; for (let k = 0; k < 6; k++) { g.globalAlpha = .6 + .4*Math.sin(t*4 + k); g.beginPath(); g.arc(s*.5 - k*s*.26, H*.55, Math.max(1, s*.06), 0, TAU); g.fill(); } }
    else if (p == 'eyeband') { g.fillStyle = '#121313'; g.fillRect(s*.38, -H*1.4, s*.16, H*2.8); g.fillStyle = C.dark; g.beginPath(); g.arc(-s*.45, -H*.2, s*.14, 0, TAU); g.fill(); }
    else if (p == 'plates') { g.fillStyle = C.belly; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(s*.5 - k*s*.25, -H*.75); g.lineTo(s*.4 - k*s*.25, -H*.5); g.lineTo(s*.6 - k*s*.25, -H*.5); g.fill(); } }
    if (p != 'bands' && p != 'koi') { g.globalAlpha = .55; g.fillStyle = C.belly; g.beginPath(); g.ellipse(s*.05, H*.75, s*.85, H*.55, 0, 0, TAU); g.fill(); }
    g.globalAlpha = .25; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(s*.15, -H*.45, s*.5, H*.18, -.1, 0, TAU); g.fill(); g.restore(); };
  // draw one creature facing right at (0,0); s = half its length
  const FA = window.WLFish || {draw:() => false, has:() => false, ready:() => false, boat:() => false, thing:() => false, scene:() => null, pic:() => null, place:() => false};   /* 39t fish-art.js: Jonah's painted fish; false = no picture (yet), draw by code */ setTimeout(() => { try { FA.sheets && FA.sheets.forEach(FA.ask); } catch(e) {} }, 1200);   /* all nine sheets are 570 KB together, so the fish book has its pictures too */
  const drawLook = (f, s, ph, gold, simple) => { if (FA.draw(g, f, s, ph, gold, simple, t)) return; const L = f.look, C = gold ? golden : L, wag = Math.sin(t*8 + ph)*.22, sw = Math.sin(t*5 + ph);
    g.lineJoin = 'round'; g.lineCap = 'round';
    switch (L.shape) {
      case 'eel': case 'dragon': { const segs = 12, len = s*2.6, wd = s*.32; const pts = []; for (let k = 0; k <= segs; k++) { const x = s - k*len/segs; pts.push([x, Math.sin(k*.7 - t*6 + ph)*s*.18*(k/segs + .2)]); }
        g.strokeStyle = C.col; for (let k = 0; k < segs; k++) { g.lineWidth = wd*2*(1 - k/segs*.75); g.beginPath(); g.moveTo(...pts[k]); g.lineTo(...pts[k+1]); g.stroke(); }
        g.strokeStyle = C.acc; g.lineWidth = Math.max(1, wd*.35); g.beginPath(); pts.slice(1).forEach((p2, k) => { const yy = p2[1] - wd*(1 - k/segs*.75); k ? g.lineTo(p2[0], yy) : g.moveTo(p2[0], yy); }); g.stroke();
        if (L.shape == 'dragon') { g.fillStyle = C.acc; for (let k = 2; k < segs - 1; k += 2) { const [x, y] = pts[k], w2 = wd*(1 - k/segs*.75); g.beginPath(); g.moveTo(x - 3, y - w2); g.lineTo(x, y - w2 - s*.22); g.lineTo(x + 3, y - w2); g.fill(); }
          g.strokeStyle = C.acc; g.lineWidth = 2; g.beginPath(); g.moveTo(s*.7, -wd*.8); g.lineTo(s*.45, -wd*2); g.moveTo(s*.55, -wd*.8); g.lineTo(s*.25, -wd*1.8); g.stroke(); }
        g.fillStyle = C.col; g.beginPath(); g.ellipse(s*.95, pts[0][1], wd*1.3, wd*1.05, 0, 0, TAU); g.fill(); eye(s*1.05, pts[0][1] - wd*.3, Math.max(2, wd*.42), L.shape == 'dragon');
        if (L.whisk) { g.strokeStyle = C.belly; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s*1.2, pts[0][1] + wd*.3); g.quadraticCurveTo(s*1.5, pts[0][1] + wd + sw*3, s*1.35, pts[0][1] + wd*2); g.stroke(); }
        break; }
      case 'ray': { const fl = .75 + .25*Math.sin(t*4 + ph); g.fillStyle = C.col; g.beginPath(); g.moveTo(s*.75, 0); g.quadraticCurveTo(s*.2, -s*1.15*fl, -s*.55, 0); g.quadraticCurveTo(s*.2, s*1.15*fl, s*.75, 0); g.fill();
        g.save(); g.beginPath(); g.moveTo(s*.75, 0); g.quadraticCurveTo(s*.2, -s*1.15*fl, -s*.55, 0); g.quadraticCurveTo(s*.2, s*1.15*fl, s*.75, 0); g.clip(); g.fillStyle = C.acc; g.globalAlpha = .6;
        for (let k = 0; k < 7; k++) { g.beginPath(); g.arc((rnd(f.n, 'r' + k) - .4)*s, (rnd(f.n, 'q' + k) - .5)*s*1.4*fl, Math.max(1.2, s*.08), 0, TAU); g.fill(); } g.restore();
        g.strokeStyle = C.dark; g.lineWidth = Math.max(1, s*.07); g.beginPath(); g.moveTo(-s*.5, 0); g.quadraticCurveTo(-s*1.2, sw*s*.25, -s*1.9, sw*s*.1); g.stroke(); eye(s*.4, -s*.12, Math.max(1.6, s*.1)); eye(s*.4, s*.12, Math.max(1.6, s*.1)); break; }
      case 'squid': { g.strokeStyle = C.col; g.lineWidth = Math.max(1.5, s*.1); for (let k = 0; k < 6; k++) { const yy = (k - 2.5)*s*.11; g.beginPath(); g.moveTo(-s*.3, yy); g.quadraticCurveTo(-s*.9, yy + Math.sin(t*6 + k + ph)*s*.25, -s*1.5 - (k % 2)*s*.2, yy*1.6 + Math.sin(t*5 + k)*s*.15); g.stroke(); }
        g.fillStyle = C.col; g.beginPath(); g.moveTo(s*1.05, 0); g.quadraticCurveTo(s*.6, -s*.42, -s*.35, -s*.3); g.lineTo(-s*.35, s*.3); g.quadraticCurveTo(s*.6, s*.42, s*1.05, 0); g.fill();
        g.fillStyle = C.dark; g.beginPath(); g.moveTo(s*1.05, 0); g.lineTo(s*.6, -s*.5); g.lineTo(s*.55, 0); g.lineTo(s*.6, s*.5); g.fill(); g.fillStyle = C.acc; g.globalAlpha = .6; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(s*.6 - k*s*.2, (k % 2 ? 1 : -1)*s*.1, s*.05, 0, TAU); g.fill(); } g.globalAlpha = 1;
        eye(-s*.15, -s*.05, Math.max(2.5, s*.2), true); break; }
      case 'octo': { g.strokeStyle = C.col; g.lineWidth = Math.max(2, s*.14); for (let k = 0; k < 8; k++) { const a = Math.PI*.55 + k*.28; g.beginPath(); g.moveTo(Math.cos(a)*s*.3, s*.15); g.quadraticCurveTo(Math.cos(a)*s*.9 + sw*4, s*.7, Math.cos(a + .3 + Math.sin(t*4 + k)*.4)*s*1.1, s*1.1); g.stroke(); }
        g.fillStyle = C.col; g.beginPath(); g.ellipse(0, -s*.2, s*.62, s*.55, 0, 0, TAU); g.fill(); g.fillStyle = C.acc; g.globalAlpha = .5; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc((rnd(f.n, 'o' + k) - .5)*s, -s*.45 + rnd(f.n, 'p' + k)*s*.3, s*.07, 0, TAU); g.fill(); } g.globalAlpha = 1;
        eye(s*.25, -s*.15, Math.max(2, s*.15), true); eye(-s*.1, -s*.15, Math.max(2, s*.13), true); break; }
      case 'puffer': { const R = s*.72*(1 + .06*Math.sin(t*3 + ph)); g.strokeStyle = C.dark; g.lineWidth = Math.max(1, s*.06); for (let k = 0; k < 14; k++) { const a = k/14*TAU; g.beginPath(); g.moveTo(Math.cos(a)*R, Math.sin(a)*R); g.lineTo(Math.cos(a)*(R + s*.22), Math.sin(a)*(R + s*.22)); g.stroke(); }
        g.fillStyle = C.col; tailPath(s*.55, s*.4, 'round', wag); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.fillStyle = C.belly; g.beginPath(); g.ellipse(0, R*.35, R*.75, R*.5, 0, 0, TAU); g.fill();
        g.fillStyle = C.dark; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc((rnd(f.n, 'u' + k) - .5)*R*1.2, (rnd(f.n, 'v' + k) - .8)*R*.8, s*.06, 0, TAU); g.fill(); } eye(R*.45, -R*.2, Math.max(2.5, s*.2), true); break; }
      case 'seahorse': { g.strokeStyle = C.col; g.lineWidth = Math.max(3, s*.38); g.beginPath(); g.moveTo(s*.15, -s*.85); g.bezierCurveTo(-s*.45, -s*.4, s*.35, s*.15, -s*.05, s*.6); g.quadraticCurveTo(-s*.4, s*1.05, -s*.1, s*1.05 + sw*2); g.stroke();
        g.fillStyle = C.col; g.beginPath(); g.ellipse(s*.2, -s*.95, s*.28, s*.22, 0, 0, TAU); g.fill(); g.fillRect(s*.3, -s*1.02, s*.45, s*.13); g.fillStyle = C.acc; g.beginPath(); g.moveTo(-s*.15, -s*.4); g.lineTo(-s*.5, -s*.25 + sw*2); g.lineTo(-s*.15, -s*.1); g.fill();
        eye(s*.22, -s*1, Math.max(1.6, s*.12)); break; }
      case 'turtle': { g.fillStyle = C.belly; const fl = Math.sin(t*4 + ph)*.5; for (const [x, y, sg] of [[s*.5, -s*.45, -1], [s*.5, s*.45, 1], [-s*.55, s*.4, 1], [-s*.55, -s*.4, -1]]) { g.save(); g.translate(x, y); g.rotate(sg*(.5 + fl*.6)); g.beginPath(); g.ellipse(s*.15, 0, s*.38, s*.12, 0, 0, TAU); g.fill(); g.restore(); }
        g.beginPath(); g.ellipse(s*.95, 0, s*.28, s*.2, 0, 0, TAU); g.fill(); eye(s*1.05, -s*.06, Math.max(1.6, s*.09));
        g.fillStyle = C.col; g.beginPath(); g.ellipse(0, 0, s*.8, s*.6, 0, 0, TAU); g.fill(); g.strokeStyle = C.dark; g.lineWidth = Math.max(1, s*.06);
        for (const [x, y] of [[0, 0], [s*.42, -s*.2], [s*.42, s*.2], [-s*.42, -s*.2], [-s*.42, s*.2]]) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k/6*TAU; g.lineTo(x + Math.cos(a)*s*.2, y + Math.sin(a)*s*.2); } g.closePath(); g.stroke(); } break; }
      case 'whale': { const H = s*.5, fw = Math.sin(t*3 + ph)*.25; g.fillStyle = C.col;
        // tail stock + horizontal flukes (a whale's tail goes up and down, not side to side)
        g.save(); g.translate(-s*.8, -H*.1); g.rotate(fw); g.beginPath(); g.moveTo(s*.1, -H*.3); g.quadraticCurveTo(-s*.25, -H*.25, -s*.4, -H*.05); g.lineTo(-s*.4, H*.05); g.quadraticCurveTo(-s*.25, H*.2, s*.1, H*.3); g.fill();
        g.beginPath(); g.ellipse(-s*.48, 0, s*.18, H*.55, 0, 0, TAU); g.fill(); g.restore();
        g.beginPath(); g.moveTo(s*1.05, H*.1); g.bezierCurveTo(s*1.05, -H*1.25, s*.1, -H*1.15, -s*.8, -H*.3); g.lineTo(-s*.8, H*.2); g.bezierCurveTo(-s*.2, H*1.05, s*.95, H*1.1, s*1.05, H*.1); g.fill();
        g.save(); g.clip(); g.fillStyle = C.belly; g.beginPath(); g.ellipse(s*.2, H*1.05, s*.95, H*.62, 0, 0, TAU); g.fill(); g.strokeStyle = C.dark; g.globalAlpha = .35; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(s*.95, H*.5 + k*H*.1); g.lineTo(s*.1, H*.55 + k*H*.1); g.stroke(); }
        g.globalAlpha = .5; g.fillStyle = C.acc; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc((rnd(f.n, 'w' + k) - .3)*s*1.2, (rnd(f.n, 'z' + k) - .9)*H*.7, s*.05, 0, TAU); g.fill(); } g.restore();
        g.strokeStyle = C.dark; g.lineWidth = Math.max(1, s*.04); g.beginPath(); g.moveTo(s*1.03, H*.25); g.quadraticCurveTo(s*.7, H*.45, s*.45, H*.3); g.stroke();
        g.fillStyle = C.dark; g.save(); g.translate(s*.3, H*.55); g.rotate(.6 + fw*.6); g.beginPath(); g.ellipse(-s*.15, 0, s*.28, H*.13, 0, 0, TAU); g.fill(); g.restore();
        g.beginPath(); g.moveTo(-s*.15, -H*.95); g.lineTo(-s*.3, -H*1.25); g.lineTo(-s*.4, -H*.85); g.fill();
        eye(s*.55, H*.1, Math.max(1.6, s*.07));
        if (L.tusk) { g.strokeStyle = '#f3efe0'; g.lineWidth = Math.max(1.5, s*.06); g.beginPath(); g.moveTo(s*1.0, -H*.1); g.lineTo(s*1.95, -H*.45); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let k = 1; k < 6; k++) { const x = s*1.0 + k*s*.16, y = -H*.1 - k*H*.06; g.beginPath(); g.moveTo(x - 2, y - 2); g.lineTo(x + 2, y + 2); g.stroke(); } }
        if (!simple) { g.fillStyle = 'rgba(255,255,255,.5)'; const bt = (t*1.2 + ph) % 2; g.beginPath(); g.arc(s*.55, -H*1.15 - bt*s*.3, 1.5 + bt, 0, TAU); g.fill(); } break; }
      case 'angler': { const R = s*.68; g.fillStyle = C.col; tailPath(s*.7, R*.6, 'round', wag); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
        g.fillStyle = '#1a0a10'; g.beginPath(); g.moveTo(R*1.02, -R*.05); g.quadraticCurveTo(R*.3, R*.35, R*.95, R*.6); g.closePath(); g.fill(); g.fillStyle = '#fff';
        for (let k = 0; k < 4; k++) { const x = R*.98 - k*R*.18; g.beginPath(); g.moveTo(x, -R*.02 + k*R*.08); g.lineTo(x - R*.06, R*.14 + k*R*.08); g.lineTo(x - R*.12, -R*.0 + k*R*.08); g.fill(); }
        g.strokeStyle = C.dark; g.lineWidth = Math.max(1, s*.05); g.beginPath(); g.moveTo(R*.1, -R*.95); g.quadraticCurveTo(R*.8, -R*1.8, R*1.3, -R*1.1 + sw*2); g.stroke();
        if (!simple) { g.shadowColor = C.acc; g.shadowBlur = 14; } g.fillStyle = C.acc; g.globalAlpha = .7 + .3*Math.sin(t*5 + ph); g.beginPath(); g.arc(R*1.3, -R*1.1 + sw*2, Math.max(2, s*.13), 0, TAU); g.fill(); g.globalAlpha = 1; g.shadowBlur = 0;
        eye(R*.4, -R*.35, Math.max(2, s*.13), true); break; }
      case 'crab': { g.strokeStyle = C.dark; g.lineWidth = Math.max(1.5, s*.08); for (let k = 0; k < 3; k++) for (const sg of [-1, 1]) { const x = (k - 1)*s*.35; g.beginPath(); g.moveTo(x, s*.15); g.lineTo(x + sg*s*.15 + Math.sin(t*10 + k)*2, s*.5); g.lineTo(x + sg*s*.3, s*.75); g.stroke(); }
        g.fillStyle = C.col; g.beginPath(); g.ellipse(0, 0, s*.7, s*.42, 0, Math.PI, TAU); g.quadraticCurveTo(0, s*.4, -s*.7, 0); g.fill();
        for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg*s*.85, -s*.35 + sw*2, s*.22, s*.16, sg*.4, 0, TAU); g.fill(); }
        g.strokeStyle = C.col; g.beginPath(); g.moveTo(-s*.15, -s*.35); g.lineTo(-s*.2, -s*.6); g.moveTo(s*.15, -s*.35); g.lineTo(s*.2, -s*.6); g.stroke(); eye(-s*.2, -s*.65, Math.max(1.6, s*.1)); eye(s*.2, -s*.65, Math.max(1.6, s*.1)); break; }
      case 'shrimp': { g.fillStyle = C.col; for (let k = 0; k < 6; k++) { const a = -.6 + k*.32, x = Math.cos(a)*s*.6 - s*.1, y = Math.sin(a)*s*.6 - s*.2; g.beginPath(); g.arc(x, y, s*(.24 - k*.025), 0, TAU); g.fill(); }
        g.beginPath(); g.moveTo(-s*.45, s*.4); g.lineTo(-s*.85, s*.65 + sw*2); g.lineTo(-s*.4, s*.7); g.fill(); g.strokeStyle = C.acc; g.lineWidth = 1; g.beginPath(); g.moveTo(s*.5, -s*.5); g.quadraticCurveTo(s*1.2, -s*1, s*1.5, -s*.3 + sw*3); g.moveTo(s*.5, -s*.4); g.quadraticCurveTo(s*1.1, -s*.6, s*1.4, s*.1 + sw*2); g.stroke();
        eye(s*.45, -s*.55, Math.max(1.5, s*.09)); break; }
      case 'star': { g.save(); g.rotate(t*.6 + ph); g.fillStyle = C.col; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k/10*TAU - Math.PI/2, r2 = k % 2 ? s*.42 : s; g.lineTo(Math.cos(a)*r2, Math.sin(a)*r2); } g.closePath(); g.fill();
        g.fillStyle = C.belly; for (let k = 0; k < 5; k++) { const a = k/5*TAU - Math.PI/2; g.beginPath(); g.arc(Math.cos(a)*s*.55, Math.sin(a)*s*.55, s*.07, 0, TAU); g.fill(); } g.restore(); eye(-s*.15, -s*.05, Math.max(1.6, s*.1)); eye(s*.15, -s*.05, Math.max(1.6, s*.1)); break; }
      case 'bone': { g.strokeStyle = gold ? '#FFD700' : '#efe8d6'; g.lineWidth = Math.max(1.5, s*.08); g.beginPath(); g.moveTo(s*.45, 0); g.lineTo(-s*.9, Math.sin(t*6 + ph)*2); g.stroke();
        for (let k = 0; k < 6; k++) { const x = s*.25 - k*s*.2, hh = s*.45*(1 - k*.1); g.beginPath(); g.moveTo(x, -hh); g.quadraticCurveTo(x - s*.12, 0, x, hh); g.stroke(); }
        g.beginPath(); g.moveTo(-s*.9, 0); g.lineTo(-s*1.25, -s*.35); g.moveTo(-s*.9, 0); g.lineTo(-s*1.25, s*.35); g.stroke(); g.beginPath(); g.ellipse(s*.65, 0, s*.32, s*.3, 0, 0, TAU); g.stroke();
        g.fillStyle = L.glow ? C.acc : '#121313'; g.beginPath(); g.arc(s*.72, -s*.06, Math.max(1.6, s*.1), 0, TAU); g.fill(); break; }
      default: { // fish-like: fish, tall, big, sword, koi, flat, ghost, crystal, shark
        const sh = L.shape, H = s*(sh == 'tall' ? .85 : sh == 'sword' ? .26 : sh == 'shark' ? .3 : sh == 'big' ? .55 : sh == 'flat' ? .5 : L.asp);
        const ghosty2 = sh == 'ghost', crys = sh == 'crystal';
        if (ghosty2) g.globalAlpha *= .55 + .25*Math.sin(t*3 + ph);
        // fins behind the body
        g.fillStyle = sh == 'shark' ? C.col : C.acc; if (L.pat == 'tang') g.fillStyle = 'hsl(52,95%,55%)';
        if (sh == 'flat') { g.globalAlpha *= .8; g.beginPath(); g.ellipse(-s*.05, 0, s*.95, H*1.35, 0, 0, TAU); g.fill(); g.globalAlpha = ghosty2 ? .6 : 1; }
        else if (sh == 'shark') { g.beginPath(); g.moveTo(s*.1, -H*.8); g.lineTo(-s*.25, -H*2.3); g.lineTo(-s*.4, -H*.8); g.fill(); g.beginPath(); g.moveTo(s*.2, H*.6); g.lineTo(-s*.15, H*1.9); g.lineTo(-s*.05, H*.6); g.fill(); }
        else { const tall = sh == 'tall' || L.spikes ? 1.7 : sh == 'koi' ? 1.3 : 1; g.beginPath(); g.moveTo(s*.35, -H*.85); g.quadraticCurveTo(-s*.05, -H*(1 + .9*tall) + sw, -s*.6, -H*.5); g.fill();
          if (sh == 'tall') { g.beginPath(); g.moveTo(s*.1, H*.85); g.quadraticCurveTo(-s*.25, H*1.9 - sw, -s*.6, H*.5); g.fill(); }
          if (L.spikes && !simple) { g.strokeStyle = C.dark; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const x = s*.3 - k*s*.15; g.beginPath(); g.moveTo(x, -H*.8); g.lineTo(x - s*.05, -H*2.1); g.stroke(); } } }
        g.fillStyle = C.col; if (L.pat == 'tang') g.fillStyle = 'hsl(52,95%,55%)'; tailPath(s, H, sh == 'shark' ? 'moon' : sh == 'sword' ? 'moon' : L.tail, wag); if (L.pat == 'tang') g.fillStyle = C.col;
        if (crys) { g.globalAlpha *= .6; }
        g.fillStyle = C.col; bodyPath(s, H); g.fill(); if (!simple) pattern(L, C, s, H, f.n); else { g.save(); g.clip(); g.globalAlpha = .5; g.fillStyle = C.belly; g.beginPath(); g.ellipse(0, H*.8, s, H*.6, 0, 0, TAU); g.fill(); g.restore(); }
        if (crys) { g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(s*.6, -H*.6); g.lineTo(0, H*.2); g.lineTo(-s*.5, -H*.5); g.moveTo(s*.2, H*.8); g.lineTo(0, H*.2); g.stroke(); }
        if (sh == 'shark') { g.strokeStyle = C.dark; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(s*.42 - k*s*.07, -H*.35); g.lineTo(s*.38 - k*s*.07, H*.3); g.stroke(); } }
        else { g.strokeStyle = C.dark; g.globalAlpha *= .6; g.lineWidth = Math.max(1, s*.05); g.beginPath(); g.arc(s*.5, 0, H*.75, Math.PI*.65, Math.PI*1.35); g.stroke(); g.globalAlpha = ghosty2 ? .6 : 1; }
        // side fin
        g.fillStyle = C.acc; g.globalAlpha *= .85; g.save(); g.translate(s*.2, H*.25); g.rotate(.5 + sw*.25); g.beginPath(); g.ellipse(-s*.12, 0, s*.2, H*.2, 0, 0, TAU); g.fill(); g.restore(); g.globalAlpha = ghosty2 ? .6 : 1;
        if (sh == 'sword' && L.tusk) { g.strokeStyle = C.dark; g.lineWidth = Math.max(1.5, H*.25); g.beginPath(); g.moveTo(s*.95, -H*.1); g.lineTo(s*1.75, -H*.2); g.stroke(); }
        else if (sh == 'sword') { g.fillStyle = C.col; g.beginPath(); g.moveTo(s*.9, -H*.3); g.lineTo(s*1.35, -H*.05); g.lineTo(s*.9, H*.25); g.fill(); }
        if (L.whisk) { g.strokeStyle = C.dark; g.lineWidth = 1; g.beginPath(); g.moveTo(s*.92, H*.15); g.quadraticCurveTo(s*1.25, H*.6 + sw*2, s*1.1, H*1.1); g.moveTo(s*.9, H*.25); g.quadraticCurveTo(s*1.05, H*.9, s*.85, H*1.3 + sw); g.stroke(); }
        if (sh == 'flat') { eye(s*.55, -H*.45, Math.max(1.6, s*.1)); eye(s*.3, -H*.62, Math.max(1.6, s*.1)); }
        else eye(s*(sh == 'shark' ? .62 : .55), -H*(sh == 'tall' ? .3 : .2), Math.max(1.8, s*(sh == 'sword' || sh == 'shark' ? .08 : .13) + (f.z >= 4 ? s*.04 : 0)), f.z >= 4);
        g.strokeStyle = C.dark; g.lineWidth = 1; g.beginPath(); g.moveTo(s*.98, H*.08); g.lineTo(s*.82, H*.14); g.stroke();
        if (ghosty2 && !simple) { g.strokeStyle = C.belly; g.globalAlpha = .35; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-s*.9, (k - 1)*H*.4); g.quadraticCurveTo(-s*1.5, (k - 1)*H*.6 + sw*4, -s*2, (k - 1)*H*.8); g.stroke(); } }
        g.globalAlpha = 1; } }
    if (L.crown) { g.fillStyle = '#FFD700'; const cx = L.shape == 'star' ? 0 : s*.45, cy = L.shape == 'star' ? -s*1.05 : -s*.62; g.beginPath(); g.moveTo(cx - s*.22, cy); g.lineTo(cx - s*.22, cy - s*.22); g.lineTo(cx - s*.1, cy - s*.1); g.lineTo(cx, cy - s*.28); g.lineTo(cx + s*.1, cy - s*.1); g.lineTo(cx + s*.22, cy - s*.22); g.lineTo(cx + s*.22, cy); g.fill(); } };
  // small pictures for the Fish Book
  // ---------- birds: 14 body types (songbird, raptor, owl, parrot, toucan, gull, pelican, swan, crane, goose, phoenix, griffin, moth, every-bird) plus traits from the name ----------
  const toRGB = c => { if (c[0] == '#') return [1, 3, 5].map(i => parseInt(c.slice(i, i+2), 16)); const m = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
    if (/^hsl/.test(c)) { const [h, s0, l0] = m, S = s0/100, L = l0/100, kk = n => (n + h/30) % 12, a = S*Math.min(L, 1 - L), f2 = n => L - a*Math.max(-1, Math.min(kk(n) - 3, 9 - kk(n), 1)); return [f2(0), f2(8), f2(4)].map(v => Math.round(v*255)); } return m.slice(0, 3); };
  const mixC = (a, b, k) => { const A1 = toRGB(a), B1 = toRGB(b); return 'rgb(' + A1.map((v, i) => Math.round(v + (B1[i] - v)*k)).join(',') + ')'; };   // works with hsl() colors too
  const BT = {}, RBW = ['#FF4539', '#ff8a3c', '#F9BF01', '#00B451', '#64CDF5', '#8a4be0'];
  const birdKind = n => { if (BT[n]) return BT[n]; const N = n.toLowerCase(), has = (...w) => w.some(x => N.includes(x));
    const type = has('owl') ? 'owl' : has('phoenix', 'thunderbird', 'bird!!') ? 'phoenix' : has('moth') ? 'moth' : has('griffin') ? 'griffin' : has('eagle', 'hawk', 'condor', 'falcon') ? 'raptor' : has('toucan') ? 'toucan'
      : has('parrot', 'lorikeet', 'macaw') ? 'parrot' : has('pelican') ? 'pelican' : has('gull', 'petrel', 'albatross') ? 'sea' : has('swan') ? 'swan' : has('crane', 'heron') ? 'crane' : has('goose') ? 'goose' : has('every') ? 'every' : 'song';
    return (BT[n] = {type, crest:has('jay', 'cardinal', 'every', 'thunder', 'bwird', 'warp'), fork:has('swallow', 'petrel'), gear:has('gear', 'tick-tock', 'clock'), crystal:has('crystal', 'glass', 'prism'),
      rainbow:has('rainbow', 'prism', 'every', 'bird!!', 'aurora'), stars:has('star', 'galaxy', 'cosmic', 'nebula', 'moon', 'lunar'), sleepy:has('sleepy', 'dream'), trail:has('meteor') ? 'fire' : has('comet') ? 'ice' : '',
      warp:has('warp', 'portal', 'wormhole'), storm:has('storm', 'thunder'), snowy:has('snowy'), jay:has('jay'), robin:has('robin'), bwird:has('bwird'), gold:has('golden')}); };
  const eyeB = (x, y, r, sleepy, glow) => { if (sleepy) { g.strokeStyle = '#121313'; g.lineWidth = Math.max(1.2, r*.45); g.beginPath(); g.arc(x, y - r*.2, r*.8, .15*Math.PI, .85*Math.PI); g.stroke(); return; }
    g.fillStyle = glow ? '#fff6b0' : '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = glow ? '#FF4539' : '#121313'; g.beginPath(); g.arc(x + r*.25, y, r*.58, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + r*.42, y - r*.32, r*.22, 0, TAU); g.fill(); };
  // a wing from the shoulder (x, y): span, width, flap -1..1; style: round, broad (finger feathers), long (gull), flame
  const wingB = (x, y, span, w, fl, col, style, tipCol) => { const tipX = x - span*.55, tipY = y - span*(.25 + .7*fl); g.fillStyle = col; g.beginPath(); g.moveTo(x + w*.45, y);
    g.quadraticCurveTo(x + w*.1, tipY*.35 + y*.65 - w*.4, tipX, tipY);
    if (style == 'broad') { for (let k = 1; k <= 3; k++) { const q = k/4; g.lineTo(tipX + span*.12*q + w*.15, tipY + (y - tipY)*q*.7 + w*.15); g.lineTo(tipX + span*.14*q, tipY + (y - tipY)*q*.75 + w*.32); } }
    g.quadraticCurveTo(x - w*.5, y + w*.25, x - w*.6, y + w*.1); g.closePath(); g.fill();
    if (tipCol) { g.fillStyle = tipCol; g.beginPath(); g.moveTo(tipX, tipY); g.lineTo(tipX + span*.18, tipY + (y - tipY)*.25 + w*.2); g.lineTo(tipX + span*.05, tipY + (y - tipY)*.35 + w*.35); g.closePath(); g.fill(); }
    if (style == 'flame') { for (let k = 0; k < 3; k++) { const fx = tipX + span*.1*k, fy = tipY + (y - tipY)*.2*k; g.fillStyle = [ '#F9BF01', '#ff8a3c', '#FF4539'][k]; g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx - w*.6, fy - w*(.6 + .3*Math.sin(t*12 + k)), fx - w*.9, fy + w*.1); g.quadraticCurveTo(fx - w*.2, fy + w*.2, fx + w*.3, fy + w*.3); g.fill(); } } };
  const drawBird = (f, s, ph) => { const C = f.look, K = birdKind(f.n), fl = Math.sin(t*10 + ph), col = C.col, dk = C.dark || mixC(col, '#000000', .35), bel = C.belly || mixC(col, '#ffffff', .45), acc = C.acc || '#F9BF01', T = K.type;
    const glow = K.storm || T == 'phoenix' || K.bwird, rb = k => C.rainbow || K.rainbow ? RBW[(k + Math.floor(t*6)) % 6] : null;
    // trail behind fast cosmic birds
    if (K.trail) { const gr = g.createLinearGradient(-s*3, 0, -s*.5, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, K.trail == 'fire' ? 'rgba(255,138,60,.85)' : 'rgba(160,230,255,.85)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-s*.5, -s*.35); g.lineTo(-s*3, -s*.1 + Math.sin(t*9)*s*.1); g.lineTo(-s*3, s*.1); g.lineTo(-s*.5, s*.35); g.fill(); }
    if (K.warp) { g.strokeStyle = 'rgba(180,120,255,.6)'; g.lineWidth = Math.max(1.5, s*.08); for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-s*.1, 0, s*(.9 + k*.25), t*3 + k*2, t*3 + k*2 + 1.6); g.stroke(); } }
    if (K.crystal) g.globalAlpha *= .85;
    // ---- MOTH ----
    if (T == 'moth') { const wf = .6 + .4*Math.abs(fl); for (const sg of [-1, 1]) { g.save(); g.scale(1, sg); g.fillStyle = sg < 0 ? col : dk; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s*.2, -s*1.3*wf, -s*1.2, -s*1.2*wf, -s*.9, -s*.15); g.closePath(); g.fill();
        g.fillStyle = acc; g.beginPath(); g.arc(-s*.55, -s*.6*wf, s*.18, 0, TAU); g.fill(); g.fillStyle = '#121313'; g.beginPath(); g.arc(-s*.55, -s*.6*wf, s*.08, 0, TAU); g.fill();
        g.fillStyle = bel; g.beginPath(); g.moveTo(-s*.2, s*.05); g.bezierCurveTo(-s*.6, s*.5*wf, -s*1.2, s*.45*wf, -s*1.1, s*.12); g.closePath(); g.fill(); g.restore(); }
      g.fillStyle = '#e8e0f0'; g.beginPath(); g.ellipse(-s*.1, 0, s*.5, s*.16, 0, 0, TAU); g.fill(); g.strokeStyle = '#e8e0f0'; g.lineWidth = Math.max(1, s*.05); g.beginPath(); g.moveTo(s*.35, -s*.05); g.quadraticCurveTo(s*.6, -s*.4, s*.75, -s*.35); g.moveTo(s*.35, s*.02); g.quadraticCurveTo(s*.65, -s*.2, s*.8, -s*.1); g.stroke();
      eyeB(s*.38, -s*.02, s*.07, false, false); g.globalAlpha = 1; return; }
    // ---- OWL (round, upright, face disc, big eyes, ear tufts) ----
    if (T == 'owl') { wingB(-s*.1, -s*.05, s*.9, s*.45, fl*.6, dk, 'round');
      g.fillStyle = K.snowy ? '#f4f8ff' : col; g.beginPath(); g.ellipse(0, s*.05, s*.6, s*.72, 0, 0, TAU); g.fill(); g.fillStyle = bel; g.beginPath(); g.ellipse(s*.05, s*.25, s*.4, s*.45, 0, 0, TAU); g.fill();
      if (K.snowy) { g.fillStyle = '#8a8e94'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(-s*.3 + (k % 4)*s*.2, s*.05 + Math.floor(k/4)*s*.3, s*.04, 0, TAU); g.fill(); } }
      g.fillStyle = K.snowy ? '#f4f8ff' : dk; g.beginPath(); g.moveTo(-s*.4, -s*.48); g.lineTo(-s*.5, -s*.9); g.lineTo(-s*.12, -s*.58); g.fill(); g.beginPath(); g.moveTo(s*.4, -s*.48); g.lineTo(s*.5, -s*.9); g.lineTo(s*.12, -s*.58); g.fill();
      g.fillStyle = mixC(bel, '#ffffff', .4); g.beginPath(); g.arc(-s*.2, -s*.35, s*.25, 0, TAU); g.arc(s*.2, -s*.35, s*.25, 0, TAU); g.fill();
      g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(-s*.2, -s*.35, s*.16, 0, TAU); g.arc(s*.2, -s*.35, s*.16, 0, TAU); g.fill(); if (!K.sleepy) { g.fillStyle = '#121313'; g.beginPath(); g.arc(-s*.18, -s*.35, s*.09, 0, TAU); g.arc(s*.22, -s*.35, s*.09, 0, TAU); g.fill(); } else { eyeB(-s*.2, -s*.35, s*.16, true); eyeB(s*.2, -s*.35, s*.16, true); }
      g.fillStyle = '#c87a1a'; g.beginPath(); g.moveTo(-s*.06, -s*.22); g.lineTo(s*.06, -s*.22); g.lineTo(0, -s*.08); g.fill();
      if (K.bwird) { g.fillStyle = '#F9BF01'; g.font = '900 ' + Math.round(s*.4) + 'px ' + A.font; g.textAlign = 'center'; A.FT(g, '★', 0, s*.4); }
      g.globalAlpha = 1; return; }
    // ---- body plan for everyone else ----
    const P = {song:{bw:.62, bh:.48, hr:.32, hx:.55, hy:-.24, beak:'cone', tail:K.fork ? 'fork' : 'short', wing:'round'}, raptor:{bw:.8, bh:.38, hr:.27, hx:.72, hy:-.16, beak:'hook', tail:'wedge', wing:'broad'},
      griffin:{bw:.85, bh:.42, hr:.28, hx:.78, hy:-.22, beak:'hook', tail:'lion', wing:'broad', legs:'lion'}, parrot:{bw:.6, bh:.42, hr:.32, hx:.55, hy:-.26, beak:'big', tail:'long2', wing:'round'}, toucan:{bw:.6, bh:.45, hr:.3, hx:.5, hy:-.25, beak:'banana', tail:'short', wing:'round'},
      sea:{bw:.7, bh:.3, hr:.24, hx:.68, hy:-.12, beak:'thin', tail:K.fork ? 'fork' : 'short', wing:'long'}, pelican:{bw:.75, bh:.38, hr:.25, hx:.68, hy:-.2, beak:'pouch', tail:'short', wing:'long'},
      swan:{bw:.75, bh:.4, hr:.18, hx:1.0, hy:-.78, beak:'cone', tail:'short', wing:'round', neck:'s'}, crane:{bw:.55, bh:.28, hr:.16, hx:1.05, hy:-.5, beak:'long', tail:'short', wing:'long', neck:'long', legs:'long'},
      goose:{bw:.72, bh:.4, hr:.2, hx:.88, hy:-.45, beak:'cone', tail:'short', wing:'long', neck:'mid'}, phoenix:{bw:.62, bh:.42, hr:.3, hx:.6, hy:-.26, beak:'hook', tail:'flame', wing:'flame'},
      every:{bw:.65, bh:.45, hr:.3, hx:.58, hy:-.25, beak:'big', tail:'flame', wing:'broad'}}[T] || {bw:.62, bh:.48, hr:.32, hx:.55, hy:-.24, beak:'cone', tail:'short', wing:'round'};
    const body = K.gold ? '#d8a010' : K.snowy ? '#f4f8ff' : (T == 'sea' && !K.storm) ? '#f4f8ff' : (T == 'swan' && !rb(0)) ? (K.sleepy ? '#e8e0ff' : '#ffffff') : T == 'pelican' ? '#f4f0e8' : col;
    const wingCol = T == 'sea' ? (K.storm ? dk : '#9aa4b0') : T == 'swan' || T == 'pelican' ? mixC(body, '#9ec4e8', .25) : dk;
    // back wing (far side)
    if (P.wing != 'round') wingB(-s*.05, -s*.05, s*(P.wing == 'long' ? 1.45 : 1.25), s*.42, -fl*.5, mixC(wingCol, '#000000', .25), P.wing == 'flame' ? 'broad' : P.wing);
    // legs and tails
    if (P.legs == 'long') { g.strokeStyle = '#3a2a2a'; g.lineWidth = Math.max(1.2, s*.05); g.beginPath(); g.moveTo(-s*.2, s*.18); g.lineTo(-s*1.5, s*.32); g.moveTo(-s*.1, s*.2); g.lineTo(-s*1.45, s*.42); g.stroke(); }
    if (P.legs == 'lion') { g.fillStyle = mixC(col, '#c8964a', .6); g.beginPath(); g.ellipse(-s*.65, s*.05, s*.45, s*.3, 0, 0, TAU); g.fill(); g.fillRect(-s*.9, s*.15, s*.12, s*.35); g.fillRect(-s*.55, s*.15, s*.12, s*.35); }
    const tl = P.tail; g.fillStyle = dk;
    if (tl == 'short') { g.beginPath(); g.moveTo(-s*P.bw*.85, -s*.06); g.lineTo(-s*(P.bw + .45), -s*.28); g.lineTo(-s*(P.bw + .4), s*.2); g.fill(); }
    else if (tl == 'wedge') { g.beginPath(); g.moveTo(-s*P.bw*.8, -s*.12); g.lineTo(-s*(P.bw + .55), -s*.3); g.lineTo(-s*(P.bw + .55), s*.3); g.lineTo(-s*P.bw*.8, s*.12); g.fill(); }
    else if (tl == 'fork') { g.beginPath(); g.moveTo(-s*P.bw*.8, -s*.08); g.lineTo(-s*(P.bw + .9), -s*.42); g.lineTo(-s*(P.bw + .35), 0); g.lineTo(-s*(P.bw + .9), s*.42); g.lineTo(-s*P.bw*.8, s*.08); g.fill(); }
    else if (tl == 'long2') { for (const [dy, cc] of [[-.12, acc], [.1, dk]]) { g.fillStyle = cc; g.beginPath(); g.moveTo(-s*P.bw*.8, s*dy*.4); g.quadraticCurveTo(-s*1.3, s*(dy + Math.sin(t*5 + ph)*.05), -s*1.75, s*dy*1.6); g.lineTo(-s*1.6, s*(dy*1.6 + .1)); g.quadraticCurveTo(-s*1.2, s*(dy + .12), -s*P.bw*.8, s*(dy*.4 + .12)); g.fill(); } }
    else if (tl == 'lion') { g.strokeStyle = mixC(col, '#c8964a', .6); g.lineWidth = Math.max(1.5, s*.07); g.beginPath(); g.moveTo(-s*1.05, s*.05); g.quadraticCurveTo(-s*1.5, -s*.3 + Math.sin(t*4)*s*.15, -s*1.65, -s*.05); g.stroke(); g.fillStyle = dk; g.beginPath(); g.arc(-s*1.68, -s*.05, s*.12, 0, TAU); g.fill(); }
    else if (tl == 'flame') { for (let k = 0; k < 5; k++) { const a = (k - 2)*.22, L2 = s*(1.4 + .25*Math.sin(t*7 + k)); g.fillStyle = rb(k) || [acc, '#F9BF01', '#ff8a3c', '#FF4539', '#F9BF01'][k]; g.beginPath(); g.moveTo(-s*P.bw*.75, 0); g.quadraticCurveTo(-s*P.bw - L2*.5, -s*.35 + a*s, -s*P.bw - L2, a*s*1.6 + Math.sin(t*9 + k)*s*.1); g.quadraticCurveTo(-s*P.bw - L2*.4, s*.2 + a*s, -s*P.bw*.75, s*.1); g.fill(); } }
    // neck
    if (P.neck) { g.strokeStyle = P.neck == 'mid' ? '#2a2a2a' : body; g.lineWidth = s*(P.neck == 's' ? .2 : P.neck == 'mid' ? .22 : .14); g.lineCap = 'round'; g.beginPath(); g.moveTo(s*.45, -s*.05);
      if (P.neck == 's') g.bezierCurveTo(s*1.1, s*.05, s*.55, -s*.7, s*P.hx, s*P.hy); else g.quadraticCurveTo(s*(P.hx*.8), s*(-.05), s*P.hx, s*P.hy); g.stroke(); g.lineCap = 'butt'; }
    // body + belly + patterns
    g.fillStyle = rb(0) ? (C.rainbow ? col : body) : body; g.beginPath(); g.ellipse(0, 0, s*P.bw, s*P.bh, 0, 0, TAU); g.fill();
    if (rb(0)) { for (let k = 0; k < 6; k++) { g.fillStyle = rb(k); g.globalAlpha *= .85; g.beginPath(); g.ellipse(-s*.1 + k*s*.04, -s*P.bh*.6 + k*s*P.bh*.22, s*P.bw*.7, s*P.bh*.14, 0, 0, TAU); g.fill(); g.globalAlpha /= .85; } }
    g.fillStyle = K.robin ? '#FF6a3c' : K.jay ? '#ffffff' : bel; g.beginPath(); g.ellipse(s*.12, s*P.bh*.35, s*P.bw*.62, s*P.bh*.5, 0, 0, TAU); g.fill();
    if (K.stars) { g.fillStyle = '#ffffff'; for (let k = 0; k < 7; k++) { const sx = -s*P.bw*.7 + (k*0.37 % 1)*s*P.bw*1.3, sy = -s*P.bh*.5 + ((k*0.61) % 1)*s*P.bh; g.globalAlpha = .5 + .5*Math.sin(t*5 + k); g.fillRect(sx, sy, Math.max(1, s*.05), Math.max(1, s*.05)); } g.globalAlpha = K.crystal ? .85 : 1; }
    if (K.crystal) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, s*.04); g.beginPath(); g.moveTo(-s*P.bw*.6, -s*P.bh*.2); g.lineTo(-s*.1, -s*P.bh*.8); g.lineTo(s*P.bw*.5, -s*P.bh*.1); g.lineTo(-s*.1, s*P.bh*.6); g.closePath(); g.stroke(); }
    if (K.gear) { g.fillStyle = '#c9a04a'; g.save(); g.translate(-s*.15, s*.02); g.rotate(t*2); for (let k = 0; k < 8; k++) { g.rotate(TAU/8); g.fillRect(-s*.04, -s*.24, s*.08, s*.08); } g.beginPath(); g.arc(0, 0, s*.18, 0, TAU); g.fill(); g.fillStyle = '#6a4a1a'; g.beginPath(); g.arc(0, 0, s*.07, 0, TAU); g.fill(); g.restore(); }
    if (K.storm) { g.strokeStyle = '#F9BF01'; g.lineWidth = Math.max(1.2, s*.06); g.beginPath(); g.moveTo(-s*.35, -s*.2); g.lineTo(-s*.15, 0); g.lineTo(-s*.3, s*.02); g.lineTo(-s*.05, s*.22); g.stroke(); }
    // head
    g.fillStyle = P.neck == 'mid' ? '#2a2a2a' : (T == 'sea' || T == 'swan' || T == 'pelican' || K.snowy) ? body : (K.jay ? '#3f6fd8' : col); g.beginPath(); g.arc(s*P.hx, s*P.hy, s*P.hr, 0, TAU); g.fill();
    if (P.neck == 'mid') { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(s*(P.hx - .02), s*(P.hy + .1), s*.12, s*.07, .3, 0, TAU); g.fill(); }
    if (T == 'crane') { g.fillStyle = '#FF4539'; g.beginPath(); g.arc(s*P.hx, s*(P.hy - P.hr*.6), s*P.hr*.5, 0, TAU); g.fill(); }
    if (T == 'raptor' || T == 'griffin') { g.fillStyle = K.gold ? '#f4d070' : (K.bwird ? '#ffffff' : bel); g.beginPath(); g.arc(s*(P.hx + .02), s*(P.hy - .02), s*P.hr*.9, Math.PI*1.05, Math.PI*.15); g.fill(); }
    if (K.crest || T == 'phoenix' || T == 'every') { for (let k = 0; k < 3; k++) { g.fillStyle = rb(k + 2) || (T == 'phoenix' ? ['#F9BF01', '#ff8a3c', '#FF4539'][k] : K.jay ? '#3f6fd8' : acc); g.beginPath(); g.moveTo(s*(P.hx - P.hr*.5 + k*P.hr*.25), s*(P.hy - P.hr*.6)); g.lineTo(s*(P.hx - P.hr*1.4 + k*P.hr*.2), s*(P.hy - P.hr*(2 - k*.25) + Math.sin(t*8 + k)*.05)); g.lineTo(s*(P.hx - P.hr*.1 + k*P.hr*.25), s*(P.hy - P.hr*.7)); g.fill(); } }
    // beaks
    const bx = s*(P.hx + P.hr*.85), by = s*(P.hy + P.hr*.05), B = P.beak, bk = T == 'swan' ? '#ff8a3c' : T == 'goose' || T == 'crane' ? '#3a3a3a' : '#F9A01B';
    g.fillStyle = bk; g.beginPath();
    if (B == 'cone') { g.moveTo(bx - s*.04, by - s*.08); g.lineTo(bx + s*.3, by); g.lineTo(bx - s*.04, by + s*.08); }
    else if (B == 'hook') { g.fillStyle = '#F9BF01'; g.moveTo(bx - s*.05, by - s*.1); g.quadraticCurveTo(bx + s*.32, by - s*.12, bx + s*.3, by + s*.12); g.quadraticCurveTo(bx + s*.18, by + s*.02, bx - s*.05, by + s*.08); }
    else if (B == 'big') { g.fillStyle = T == 'every' ? '#F9BF01' : '#2a2a2a'; g.moveTo(bx - s*.08, by - s*.16); g.quadraticCurveTo(bx + s*.42, by - s*.2, bx + s*.3, by + s*.2); g.quadraticCurveTo(bx + s*.12, by + s*.12, bx - s*.08, by + s*.12); }
    else if (B == 'banana') { const gb = g.createLinearGradient(bx, 0, bx + s*.95, 0); gb.addColorStop(0, '#9fe07a'); gb.addColorStop(.45, '#F9BF01'); gb.addColorStop(.85, '#ff8a3c'); gb.addColorStop(1, '#121313'); g.fillStyle = gb; g.moveTo(bx - s*.1, by - s*.2); g.quadraticCurveTo(bx + s*.6, by - s*.28, bx + s*.98, by + s*.05); g.quadraticCurveTo(bx + s*.55, by + s*.1, bx - s*.1, by + s*.14); }
    else if (B == 'thin') { g.fillStyle = T == 'sea' && !K.storm ? '#F9BF01' : '#2a2a2a'; g.moveTo(bx - s*.04, by - s*.05); g.lineTo(bx + s*.4, by + s*.02); g.lineTo(bx - s*.04, by + s*.06); }
    else if (B == 'long') { g.moveTo(bx - s*.04, by - s*.04); g.lineTo(bx + s*.55, by + s*.02); g.lineTo(bx - s*.04, by + s*.05); }
    else if (B == 'pouch') { g.fillStyle = '#F9BF01'; g.moveTo(bx - s*.05, by - s*.06); g.lineTo(bx + s*.75, by); g.lineTo(bx + s*.7, by + s*.05); g.quadraticCurveTo(bx + s*.3, by + s*.45, bx - s*.05, by + s*.12); }
    g.closePath(); g.fill(); if (T == 'swan') { g.fillStyle = '#121313'; g.beginPath(); g.arc(bx - s*.02, by - s*.02, s*.06, 0, TAU); g.fill(); }
    eyeB(s*(P.hx + P.hr*.3), s*(P.hy - P.hr*.2), s*Math.max(.07, P.hr*.3), K.sleepy, glow);
    if (T == 'raptor' || T == 'griffin') { g.strokeStyle = '#121313'; g.lineWidth = Math.max(1, s*.04); g.beginPath(); g.moveTo(s*(P.hx + P.hr*.05), s*(P.hy - P.hr*.6)); g.lineTo(s*(P.hx + P.hr*.6), s*(P.hy - P.hr*.4)); g.stroke(); }
    if (K.sleepy) { g.fillStyle = '#ffffff'; g.font = '800 ' + Math.max(8, Math.round(s*.35)) + 'px ' + A.font; g.textAlign = 'left'; A.FT(g, 'z', s*(P.hx + .25), s*(P.hy - .45) - Math.abs(Math.sin(t*2))*s*.15); }
    if (K.bwird) { g.fillStyle = '#F9BF01'; g.font = '900 ' + Math.round(s*.36) + 'px ' + A.font; g.textAlign = 'center'; A.FT(g, '★', -s*.1, s*.12); }
    // near wing
    wingB(-s*.05, -s*.1, s*(P.wing == 'long' ? 1.45 : P.wing == 'round' ? .95 : 1.25), s*(P.wing == 'round' ? .5 : .45), fl, rb(4) || wingCol, P.wing, T == 'sea' && !K.storm ? '#121313' : T == 'parrot' ? acc : null);
    g.globalAlpha = 1; };
  const iconCache = {}; const fishIcon = f => { if (iconCache[f.k]) return iconCache[f.k]; const cv = document.createElement('canvas'); cv.width = 112; cv.height = 72; const g0 = g, pic = FA.has(f), done = !pic || FA.ready(f); try { g = cv.getContext('2d'); g.translate(56, 36);
      if (pic && FA.draw(g, f, 24, 0, false, true, 0)) {} else
      if (f.junk) { g.fillStyle = f.col; rr(g, -14, -18, 16, 26, 4); g.fill(); rr(g, -14, 2, 32, 12, 4); g.fill(); } else if (f.chest) { g.fillStyle = '#8D5B1D'; rr(g, -22, -14, 44, 28, 4); g.fill(); g.fillStyle = '#F9BF01'; g.fillRect(-22, -3, 44, 5); }
      else if (f.bird) { g.save(); g.translate(8, 6); drawBird(f, 22, .7 - t*10); g.restore(); }   // wings up in the picture, tails fit
      else { const sz = ['eel', 'dragon'].includes(f.look.shape) ? 16 : ['whale', 'sword', 'shark'].includes(f.look.shape) ? 22 : ['seahorse', 'octo', 'crab', 'star', 'angler', 'puffer'].includes(f.look.shape) ? 24 : 27; drawLook(f, sz, 0, false, false); } } catch(e) {} g = g0; const url = cv.toDataURL(); if (done) iconCache[f.k] = url; return url; };   /* 39t: an old drawing made while the picture was still loading is not kept */
  const FISH = {}; LOCS.forEach(L => { FISH[L.k] = L.fish.map((row, z) => row.split('|').map((it, i) => { const p = it.split(':'), n = p[1] || p[0], k = p[1] ? p[0] : L.k+'-'+z+'-'+i;
    return {k, n, z, i, loc:L.k, r:Math.min(5, i + (z >= 4 ? 1 : 0) + (z >= 7 ? 1 : 0)), look:mkLook(n, z, i), get col(){ return this.look.col; }, s:0}; })); });
  Object.values(FISH).forEach(rows => rows.forEach(row => row.forEach(f => { f.s = (9 + f.i*2 + f.z*.7) * ({whale:1.3, shark:1.2, dragon:1.05, squid:1.1, sword:1.1, ray:1.1, crab:.85, shrimp:.75, seahorse:.9, puffer:.9, star:.85, eel:.95}[f.look.shape] || 1); })));
  const BOOT = {k:'boot', n:'Old Boot', z:0, i:-1, r:0, col:'#5a3a1a', s:11, junk:true}, CHEST = {k:'chest', n:'Treasure Chest', z:2, i:-2, r:4, col:'#c8964a', s:13, chest:true};
  // Godly (from 60 m) and DANG (from 250 m) fish: one of each per spot, worth a fortune, very rare unless you aim your bait mix at them
  const SPECIAL = {lake:['Crown Sturgeon', 'DANG Catfish', 'OH DANG!!!! Lake Titan'], isle:['Glacier God Narwhal', 'DANG Yeti Fish', 'OH DANG!!!! Frost Colossus Whale'], coast:['Poseidon Ray', 'DANG Megalodon', 'OH DANG!!!! Abyss Behemoth Shark'], vent:['Volcano God Koi', 'DANG Lava Kraken', 'OH DANG!!!! Magma Titan Dragon'], star:['Galaxy Guardian', 'DANG Cosmic Whale', 'OH DANG!!!! Galaxy Devourer'], fwish:['Fwish God Koi', 'DANG Fwishosaurus Dragon', 'OH DANG!!!! Fwish Titan Whale', 'FISH!!']};
  const SPEC = {}; Object.entries(SPECIAL).forEach(([lk, names]) => { SPEC[lk] = names.map((n, j) => { const lo = mkLook(n, 6, 3);
      if (j == 3) { lo.rainbow = true; lo.shape = 'fish'; lo.pat = 'spots'; lo.tail = 'fan'; lo.crown = true; lo.glow = true; lo.col = 'hsl(300,95%,60%)'; lo.dark = 'hsl(260,80%,30%)'; lo.belly = '#ffffff'; lo.acc = '#ffff00';
        return {k:'fwish-FISH', n, z:7, i:7, r:9, loc:lk, look:lo, get col(){ return this.look.col; }, s:230, special:'fishmax', minD:Infinity}; }
      if (j == 2) { lo.rainbow = true; lo.col = 'hsl(300,90%,60%)'; lo.dark = 'hsl(260,80%,30%)'; lo.belly = '#ffffff'; lo.acc = '#ffff00'; lo.crown = true; lo.glow = true;
        return {k:lk + '-ohdang', n, z:7, i:6, r:8, loc:lk, look:lo, get col(){ return this.look.col; }, s:58 * (lo.shape == 'whale' ? 1.15 : 1), special:'ohdang', minD:Infinity}; }
      if (j) { lo.col = 'hsl(0,85%,48%)'; lo.dark = 'hsl(0,80%,22%)'; lo.belly = 'hsl(20,90%,70%)'; lo.acc = '#121313'; } else { lo.col = 'hsl(48,100%,62%)'; lo.dark = 'hsl(40,90%,36%)'; lo.belly = '#fffbe6'; lo.acc = '#7df9ff'; }
      lo.glow = true; return {k:lk + '-' + (j ? 'dang' : 'godly'), n, z:6, i:4 + j, r:6 + j, loc:lk, look:lo, get col(){ return this.look.col; }, s:(j ? 25 : 22) * (lo.shape == 'whale' ? 1.1 : 1), special:j ? 'dang' : 'godly', minD:j ? 10000 : 5000}; }); });
  const GUARD = LAYERS.map((Ly, j) => { const lo = mkLook(Ly.fish, 7, 3); lo.glow = true; return {k:'deep-' + j, n:Ly.fish, z:7, i:3, r:j < 15 ? 5 : j < 25 ? 10 : j < 35 ? 11 : j < 42 ? 12 : 13, loc:'deep', look:lo, get col(){ return this.look.col; }, s:18 + j*.4, guard:j, minD:Ly.d}; });
  // ⛵ Boats: buy them in order; each one looks different and adds hook space and coins (and sky bonuses for the flying ones)
  const BOATS = [
    {n:'Little Fishing Boat', cost:0, hook:0, coin:1, sky:1, hull:'#7a4a1e', trim:'#a0632a', rim:'#f3efe0', cabin:'#e8dcc0', roof:'#8D5B1D', flag:'#FF4539'},
    {n:'Speedy Skiff', cost:5e3, hook:2, coin:1.1, sky:1, hull:'#2a6fb8', trim:'#3f8fd8', rim:'#ffffff', cabin:'#f4f8ff', roof:'#1d4f86', flag:'#F9BF01'},
    {n:'Sturdy Trawler', cost:2e5, hook:4, coin:1.25, sky:1, hull:'#b8332a', trim:'#d8534a', rim:'#f3efe0', cabin:'#ffffff', roof:'#5a2a1a', flag:'#00B451', sail:'#f3efe0'},
    {n:'Hot-Air Balloon Boat', cost:1e7, hook:6, coin:1.5, sky:1.5, hull:'#6a4ab8', trim:'#8a6ad8', rim:'#ffe9a0', cabin:'#fff4d6', roof:'#4a2a8a', flag:'#ff7aa8', balloon:['#FF4539', '#F9BF01']},
    {n:'Royal Yacht', cost:1e10, hook:8, coin:2, sky:1.5, hull:'#f4f4f4', trim:'#d8e4ee', rim:'#1d4f86', cabin:'#ffffff', roof:'#1d4f86', flag:'#64CDF5', yacht:true},
    {n:'Submarine Boat', cost:1e14, hook:10, coin:3, sky:1.5, hull:'#e8b81a', trim:'#f9d04a', rim:'#4a4a4a', cabin:'#e8b81a', roof:'#8a6a10', flag:'#FF4539', sub:true},
    {n:'Sky Pirate Ship', cost:1e20, hook:12, coin:4, sky:2.5, hull:'#3a2a1e', trim:'#5a4030', rim:'#F9BF01', cabin:'#6a4a30', roof:'#2a1a10', flag:'#121313', sail:'#2a2a3a', balloon:['#3a2a6a', '#6a4ab8']},
    {n:'Golden Galleon', cost:1e28, hook:15, coin:6, sky:3, hull:'#e8b81a', trim:'#ffd84a', rim:'#fff6c8', cabin:'#fff2b0', roof:'#c8961a', flag:'#D5F367', sail:'#fff6c8', gold:true}];
  const boatT = () => BOATS[Math.max(0, Math.min(BOATS.length - 1, G.boat || 0))];
  // ☁️ Sky fishing: 16 skies, 4 flying creatures each (a * marks a bird). The last one, the Bwird Zone, is home of BIRD!!
  const SKYZ = [{a:0, n:'Treetops', c:['#7fc8f8', '#d8f3ff']}, {a:40, n:'Low Clouds', c:['#8ab8e8', '#eef6ff']}, {a:120, n:'Rainbow Skies', c:['#a898f0', '#ffd6ef']}, {a:300, n:'Storm Clouds', c:['#3a4660', '#6a7690']},
    {a:800, n:'Aurora Heights', c:['#06243a', '#1a5a5a']}, {a:2500, n:'Edge of Space', c:['#05071e', '#1a2a5a']}, {a:1e4, n:'Moon Orbit', c:['#03030f', '#16163a']}, {a:1e5, n:'Star Nebula', c:['#10031f', '#3a0a4a']},
    {a:1e8, n:'Galaxy Rim', c:['#0a0626', '#2a1a6a']}, {a:1e15, n:'Wormhole Winds', c:['#12002a', '#4a0a6a']}, {a:1e30, n:'Rainbow Cosmos', c:['#2a0a4a', '#ff9ad5']}, {a:1e50, n:'Dream Sky', c:['#3a1a5a', '#ffd1f7']},
    {a:1e80, n:'Clockwork Heavens', c:['#1a1408', '#8a6a2a']}, {a:1e120, n:'Crystal Firmament', c:['#0a2a4a', '#bfe9ff']}, {a:1e170, n:'Sky of Everything', c:['#000000', '#3a3a6a']}, {a:1e230, n:'Bwird Zone', c:['#ff9ad5', '#b8e8ff']}];
  const skyZ = a => { let z = 0; for (let i = 0; i < SKYZ.length; i++) if (a >= SKYZ[i].a) z = i; return z; };
  const SKY = ['Sparrow*|Robin*|Blue Jay*|Golden Eagle*', 'Puffy Cloud Puffer|Kite Ray|Seagull*|Sky Seahorse', 'Rainbow Lorikeet*|Flying Fish|Parrot*|Rainbow Dragon', 'Storm Petrel*|Lightning Eel|Thunderbird*|Thunder Whale',
    'Snowy Owl*|Aurora Ray|Glow Squid|Aurora Phoenix*', 'Satellite Squid|Meteor Hawk*|Space Shark|Sky Whale', 'Moon Puffer|Crater Crab|Lunar Moth*|Moon Dragon', 'Star Swallow*|Comet Koi|Nebula Ray|Galaxy Griffin*',
    'Comet Gull*|Orbit Ray|Asteroid Puffer|Galaxy Goose*', 'Warp Wren*|Wormhole Eel|Portal Parrot*|Twist Dragon', 'Prism Pelican*|Spectrum Ray|Rainbow Robin*|Color Whale', 'Sleepy Swan*|Dream Squid|Pillow Puffer|Dream Dragon',
    'Gear Hawk*|Cog Crab|Tick-Tock Toucan*|Clockwork Whale', 'Crystal Crane*|Diamond Ray|Glass Swan*|Prism Serpent', 'Every-Bird*|Infinity Eel|Cosmic Condor*|Sky Leviathan', 'Bwird Sparrow*|Bwird Owl*|Bwird Eagle*|Bwird Phoenix*']
    .map((row, z) => row.split('|').map((it, i) => { const bird = it.endsWith('*'), n = it.replace('*', ''), lo = mkLook(n, Math.min(7, z), i);
      return {k:'sky-' + z + '-' + i, n, z, i, loc:'sky', r:z >= 15 ? [11, 12, 13, 13][i] : z >= 12 ? [5, 10, 11, 12][i] : z >= 8 ? [4, 5, 10, 11][i] : Math.min(5, i + (z >= 4 ? 1 : 0) + (z >= 7 ? 1 : 0)), look:lo, get col(){ return this.look.col; }, s:(10 + i*2 + Math.min(z, 10)*.7) * (lo.shape == 'whale' ? 1.3 : 1), bird, sky:true}; }));
  const BIRDMAX = (() => { const lo = mkLook('BIRD!! Rainbow Phoenix', 7, 3); lo.rainbow = true; return {k:'sky-BIRD', n:'BIRD!!', z:15, i:3, r:14, loc:'sky', look:lo, get col(){ return this.look.col; }, s:120, bird:true, sky:true, special:'birdmax'}; })();
  const SKYALL = [].concat(...SKY).concat([BIRDMAX]);
  const SECRET = {}; [['lake', 'Secret Golden Minnow'], ['isle', 'Secret Snow Spirit'], ['coast', 'Secret Mermaid Fish'], ['vent', 'Secret Lava Pearl'], ['star', 'Secret Wishing Starfish'], ['fwish', 'Secret Fwish Fish']].forEach(([lk, n]) => {
    const lo = mkLook(n, 7, 3); lo.glow = true; SECRET[lk] = {k:'secret-' + lk, n, z:7, i:3, r:15, loc:lk, look:lo, get col(){ return this.look.col; }, s:16, secret:true}; });
  const ALL = [].concat(...LOCS.map(L => [].concat(...FISH[L.k]).concat(SPEC[L.k]))).concat(GUARD).concat(Object.values(SECRET)).concat([BOOT, CHEST]);

  // ---------- upgrades (bought with coins; levels never reset except by a Pearl Dive) ----------
  const UP = [
    {k:'line', n:'Longer Line', d:L => 'Line reaches '+fmt(lineM(L))+' m → '+fmt(lineM(L+1))+' m', b:10, gr:1.34},
    {k:'hook', n:'Bigger Hook', d:L => 'Hold '+(5+L)+' → '+(6+L)+' fish per dive', b:25, gr:1.45},
    {k:'value', n:'Fish Market', d:L => 'Fish sell for ×'+fmt(marketM(L))+' → ×'+fmt(marketM(L+1)), b:40, gr:1.45},
    {k:'sink', n:'Heavy Sinker', d:L => 'Sink '+fmt(sinkV(L))+' → '+fmt(sinkV(L+1))+' m/s', b:20, gr:1.32},
    {k:'reel', n:'Fast Reel', d:L => 'Reel '+fmt(reelV(L))+' → '+fmt(reelV(L+1))+' m/s', b:20, gr:1.32},
    {k:'steer', n:'Quick Steer', d:L => 'Hook moves '+(100+10*L)+'% → '+(110+10*L)+'% as fast', b:25, gr:1.32, max:20},
    {k:'luck', n:'Lucky Lure', d:L => 'Rare & Epic fish +'+(12*L)+'% → +'+(12*L+12)+'%', b:50, gr:1.42},
    {k:'magnet', n:'Magnet Hook', d:L => 'Grab fish from '+(3*L)+' → '+(3*L+3)+' px farther away', b:80, gr:1.5, max:15},
    {k:'ghost', n:'Ghost Lure', d:L => 'On the way down your hook can ignore ' + GHOST[Math.min(3, L)] + (L < 3 ? ' → ' + GHOST[L+1] : '') + ' (pick with 👻 Ignore)', b:150, gr:9, max:3},
    {k:'shield', n:'Jelly Guard', d:L => 'Block '+L+' → '+(L+1)+' jellyfish stings per dive', b:120, gr:1.55},
    {k:'gold', n:'Golden Bait', d:L => 'Golden fish (×5): '+goldP(L).toFixed(1)+'% → '+goldP(L+1).toFixed(1)+'%', b:150, gr:1.45, max:40},
    {k:'combo', n:'Combo Charm', d:L => 'Each fish in a row adds +'+(10+4*L)+'% → +'+(14+4*L)+'%', b:90, gr:1.45},
    {k:'drop', n:'Express Drop', d:L => 'Skip up to '+Math.min(80, 8*L)+'% → '+Math.min(80, 8*L+8)+'% of the line (choose how much with the ⏬ slider)', b:300, gr:1.9, max:10},
    {k:'chest', n:'Treasure Map', d:L => 'Chests '+Math.min(233, 25*L)+'% → '+Math.min(233, 25*L+25)+'% more common (max) and '+(20*L)+'% → '+(20*L+20)+'% richer', b:300, gr:1.5},
    {k:'haggle', n:'Haggler', d:L => 'Every other upgrade costs ' + Math.round(100 - 100*Math.pow(.95, L)) + '% → ' + Math.round(100 - 100*Math.pow(.95, L+1)) + '% less', b:500, gr:1.8, max:30},
    {k:'spool', n:'Mega Spool', d:L => 'Line ×' + fmt(spoolMult(L)) + ' → ×' + fmt(spoolMult(L+1)) + ' as long (about 1 new deep layer every 4 levels)', b:2e4, gr:1.4, max:180},
    {k:'drill', n:'Anchor Drill', d:L => 'Sink ×' + fmt(Math.pow(2, L)) + ' → ×' + fmt(Math.pow(2, L+1)) + ' faster', b:1e4, gr:4, max:40},
    {k:'winch', n:'Turbo Winch', d:L => 'Reel ×' + fmt(Math.pow(2, L)) + ' → ×' + fmt(Math.pow(2, L+1)) + ' faster', b:1e4, gr:4, max:40},
    {k:'deepmap', n:'Deep Map', d:L => UL('drop') < 10 ? 'Needs Express Drop maxed first' : 'Express Drop can skip up to ' + (80 + 5*L) + '% → ' + (80 + 5*L + 5) + '%', b:5e5, gr:30, max:3},
    {k:'buddy', n:'Fishing Buddy', d:L => 'Earns '+fmt(buddyRate(L))+' → '+fmt(buddyRate(L+1))+' coins/s for you', b:250, gr:1.42},
    {k:'lines', n:'Extra Lines', d:L => L >= 4 ? 'Fishing with 5 hooks side by side (max)' : 'Fish with ' + (1+L) + ' → ' + (2+L) + ' hooks side by side (every hook catches fish; they share your hook space)', b:5000, gr:12, max:4},
    {k:'newbait', n:'Fresh Bait', d:L => 'Fish missing from your Fish Book show up ×' + (1 + .4*L).toFixed(1) + ' → ×' + (1 + .4*(L+1)).toFixed(1) + ' as often', b:120, gr:1.5, max:20},
    {k:'lamp', n:'Deep Lamp', d:L => 'Your light reaches ' + (70 + 45*L) + ' → ' + (115 + 45*L) + ' px in dark water', b:150, gr:1.6, max:10},
    {k:'clear', n:'Clear Water', d:L => 'Deep water is ' + (7*L) + '% → ' + (7*L + 7) + '% brighter', b:200, gr:1.65, max:10},
    {k:'radar', n:'Fish Radar', d:L => ['Arrows at the screen edge point to Rare+ fish you still need, just out of view', 'Radar shows every new fish', 'Radar shows every fish, farther away', 'Maxed!'][Math.min(3, L)], b:600, gr:8, max:3},
    {k:'sonar', n:'Sonar', d:L => ['Rare fish get a colored ring','Shows each fish’s price','Rares +15% more often','Fish missing from your Fish Book flash','Maxed!'][Math.min(4, L)], b:400, gr:6, max:4}];
  const GHOST = ['nothing', 'Old Boots & Common fish', 'Boots, Common & Uncommon fish', 'everything below Epic'];
  const ghostTier = () => { const mx = Math.min(3, UL('ghost')); return G.ghostSel == null ? mx : Math.max(0, Math.min(mx, G.ghostSel)); };
  const ghosty = o => { const tier = ghostTier(); return tier > 0 && !o.jelly && !o.pred && (o.f.junk || (!o.f.chest && !o.gold && o.f.i < tier)); };
  // the bottom is 1.7976931348623157e308 m down, the biggest number a computer can hold (deep dives use a moving origin, so the hook never freezes)
  const FLOOR = Number.MAX_VALUE; const lineM = L => Math.min(FLOOR, Math.round((30 + 12*L + .6*L*L) * spoolMult(UL('spool')) * pearlM() * flvM()));
  // 29z FISHER LEVEL (kid suggestion, Jonah approved: "In the fish game you level up so you can go deeper then the boundary"). Landing fish earns
  // experience (1 + the fish's rarity each); every level your line reaches 6% further, on top of every upgrade. Levels get a little harder each time. Old saves start at 0.
  const FLV_STEP = 1.06, flvM = () => Math.pow(FLV_STEP, (G.flv | 0)), flNeed = l => Math.round(20 * Math.pow(1.2, l));
  // 🧵 Mega Spool: every 4 levels reaches about one more deep layer (so each new layer takes about the same effort)
  const spoolMult = k => { if (!(k > 0)) return 1; const x = Math.min(k / 4, 46), i = Math.floor(x), f = x - i, a = layerLg(i), b = layerLg(i + 1); return Math.pow(10, Math.min(308, a + f*(b - a))) / 2000; };
  // pearls: +10% each up to 100, then they keep helping more gently
  const pearlM = () => { const p = G.pearls || 0; return p <= 100 ? 1 + .1*p : 11 + 5*Math.log10(p / 100); };
  const marketM = L => Math.pow(1.12, Math.min(L, 100)) * (1 + .03*Math.max(0, L - 100));
  const sinkV = L => 20 * (1 + .15*L) * Math.pow(2, Math.min(40, UL('drill'))), reelV = L => 24 * (1 + .15*L) * (1 + .1*A.U('reel')) * Math.pow(2, Math.min(40, UL('winch')));
  // fish are worth ×3 more for every deep layer (smoothly, as you go down) — about ×3e21 at the very bottom, never Infinity
  const depthMult = d => Math.pow(3, layerPos(d));
  const goldP = L => 1 + .6*L;
  const cost = (u, L) => Math.ceil(Math.min(1e300, u.b * Math.pow(u.gr, L) * (u.k == 'haggle' ? 1 : Math.pow(.95, UL('haggle')))));

  // ---------- saved progress (with your profile + the cloud) ----------
  let bookC = null; const book = () => { if (bookC) return bookC; let loc = {}; try { loc = JSON.parse(localStorage.getItem('wl-fishbook') || '{}'); } catch(e){} const sv = (api.gdata && api.gdata().book) || {}; bookC = {...loc}; for (const k in sv) bookC[k] = Math.max(bookC[k]||0, sv[k]); return bookC; };
  const G = Object.assign({coins:0, upg:{}, loc:'lake', locs:{lake:1}, best:0, deepest:0, pearls:0, run:0, tot:0, dives:0, caught:0}, (api.gdata && api.gdata().fg) || {});
  const UL = k => G.upg[k] || 0;
  // ☁️ sky fishing has its own wallet (🪶 feathers), upgrades and Sky Book
  G.sky = Object.assign({feathers:0, upg:{}, best:0, run:0, tot:0, cap:null, upMS:null, downMS:null}, G.sky || {}); const SG = G.sky;
  const SUL = k => SG.upg[k] || 0;
  if (!G.fmode) G.fmode = G.skyMode ? 'sky' : 'sea';
  const inSky = () => G.fmode == 'sky', inPlanet = () => G.fmode == 'planet';
  // 🎣 Extra Lines: more hooks beside your main one, 90 px apart
  const hooksX = () => { const n = Math.min(4, inSky() ? SUL('sballoons') : UL('lines')), xs = [hx]; for (let i = 0; i < n; i++) xs.push(Math.max(14, Math.min(W - 14, hx + (i % 2 ? 1 : -1) * 90 * (1 + (i >> 1))))); return xs; };
  let hitHook = 0; const nearHook = (x, r) => { const xs = hooksX(); for (let k = 0; k < xs.length; k++) if (Math.abs(x - xs[k]) < r) { hitHook = k; return true; } return false; };
  // what you caught hangs under the hook that caught it
  const hangCatch = (hy, skyLook) => { const xs = hooksX(); xs.forEach((x0, k) => { caught.filter(c2 => (c2.h || 0) == k || (k == 0 && (c2.h || 0) >= xs.length)).slice(-8).forEach((x, i) => { g.save(); g.translate(x0 + Math.sin(t*3 + i)*6, hy + (skyLook ? 20 : 16) + i*9);
      if (x.f.bird) { if (!FA.draw(g, x.f, 8, i, x.gold, true, t)) drawBird(x.f, 8, i); } else if (x.f.junk || x.f.chest) { g.fillStyle = x.f.col; g.fillRect(-6, -5, 12, 10); } else { g.rotate(Math.PI/2 + Math.sin(t*4 + i)*.3); drawLook(x.f, 8, i, x.gold, true); } g.restore(); }); }); };
  const spd = k => Math.max(10, Math.min(100, G[k] == null ? 100 : G[k])) / 100;   // speed sliders: 10–100% of your upgraded speed
  // 📏 Depth slider: let out only part of your line (from 25 m up to the whole line) so shallow fish are reachable again
  // a short line never moves so fast you can't fish it: each way takes at least ~3 s
  // short lines are never too fast to fish, and long lines never take more than ~40 s each way
  const capV = v => Math.max(Math.min(v, Math.max(14, maxD / 8)), maxD / 40);   // automatic speed: at least ~8 s each way so there's time to aim
  // what the hook actually does: your typed/slid speed is used exactly (1 m/s up to your max); otherwise the automatic speed
  const sinkMax = () => sinkV(UL('sink')), reelMax = () => reelV(UL('reel'));
  const speedNow = (key, mx) => G[key] != null ? Math.max(1, Math.min(mx, G[key])) : null;
  // DEEP-SPEED (27l, bug: "when I clicked come up my depth didn't change"): a speed typed in the Sink / Reel box tops out at the upgraded speed (about 1e15 m/s), which is nothing on a 7e54 m line: the depth number could not even change. On lines over 1e8 m a chosen speed is never slower than the automatic floor (the whole line in 40 s). Shorter lines are unchanged.
  const deepV = v => maxD > 1e8 ? Math.max(v, maxD / 40) : v;
  const sinkEff = () => { const v = speedNow('sinkMS', sinkMax()); return v != null ? deepV(v) : capV(sinkMax() * spd('sinkPct')); };
  const reelEff = () => { const v = speedNow('reelMS', reelMax()); return v != null ? deepV(v) : capV(reelMax() * spd('reelPct')); };
  const lineUse = () => { const full = lineM(UL('line')); return G.lineCap == null ? full : Math.max(1, Math.min(full, G.lineCap)); };
  const skipMax = () => Math.min(80, 8*UL('drop')) + (UL('drop') >= 10 ? 5*UL('deepmap') : 0), skipPct = () => G.skip == null ? skipMax() : Math.max(0, Math.min(skipMax(), G.skip));
  const save = () => { try { api.setGdata && api.setGdata({book:book(), fg:G}); } catch(e){} try { localStorage.setItem('wl-fishbook', JSON.stringify(book())); } catch(e){} };
  const LOC = () => LOCS.find(L => L.k == G.loc) || LOCS[0];
  const bookBonus = () => { const b = book(); let m = 1; LOCS.forEach(L => { let all = true; FISH[L.k].forEach(z => { const done = z.every(f => b[f.k]); if (done) m += .03; else all = false; }); if (all) m += .25; }); return m; };
  const coinMult = () => marketM(UL('value')) * pearlM() * bookBonus() * boatT().coin;
  const capN = () => 5 + UL('hook') + A.U('bait') + boatT().hook;
  const luck = () => 1 + .12*UL('luck') + .15*A.U('lure') + (UL('sonar') >= 3 ? .15 : 0) + (isNight() ? .3 : 0);
  function buddyRate(L) { const z = zoneOf(G.best||0); return L ? fin(L * .35 * 4 * Math.pow(2.3, z) * Math.sqrt(depthMult(Math.min(G.best||0, lineUse()))) * LOC().mult * coinMult()) : 0; }
  const fishVal = (f, d) => fin(fishVal0(f, d)), fishPts = (f, d) => fin(fishPts0(f, d));   // never ∞, however deep
  const fishVal0 = (f, d) => f.secret ? 4 * Math.pow(2.3, zoneOf(d)) * 300 * LOC().mult * depthMult(d) : f.guard != null ? 4 * Math.pow(2.3, 7) * 30 * LOC().mult * depthMult(d) : f.special ? 4 * Math.pow(2.3, zoneOf(d)) * ({dang:500, godly:60, ohdang:1e6, fishmax:1e9})[f.special] * LOC().mult * depthMult(d) : f.chest ? 60 * Math.pow(2.3, zoneOf(d)) * LOC().mult * depthMult(d) * (1 + .2*UL('chest')) : f.junk ? 1 : 4 * Math.pow(2.3, f.z) * [1, 2, 4, 9][f.i] * LOC().mult * depthMult(d);
  const fishPts0 = (f, d) => f.secret ? 3000 + 25*layerOf(d) : f.guard != null ? 900 + 60*f.guard + 25*layerOf(d) : f.special ? (f.special == 'fishmax' ? 9e15 : f.special == 'ohdang' ? 100000 + 1000*zoneOf(d) : f.special == 'dang' ? 1500 + 80*zoneOf(d) : 400 + 30*zoneOf(d)) + 25*layerOf(d) : f.junk ? 2 : f.chest ? 150 + 20*zoneOf(d) : Math.round((10 + 14*f.z) * [1, 1.6, 2.6, 4.5][f.i] + 25*layerOf(d));

  // ---------- time of day (a 5-minute day) & weather ----------
  const DAYLEN = 300; const dayT = () => ((Date.now()/1000) % DAYLEN) / DAYLEN;
  const daylight = () => Math.max(0, Math.min(1, .5 + .6*Math.sin(dayT()*TAU)));
  const isNight = () => daylight() < .25;
  let weather = 'clear'; const rollWeather = () => { const r = Math.random(); weather = r < .12 ? 'storm' : r < .35 ? 'rain' : 'clear'; };
  const wMult = () => weather == 'storm' ? 1.4 : weather == 'rain' ? 1.2 : 1;
  // a snappy barracuda patrols the deep: on the way up it can snatch a fish off your hook (never a new one), Jelly Guard blocks it
  const PRED = {k:'pred', n:'Snappy Barracuda', z:3, i:0, r:0, look:(() => { const lo = mkLook('Snappy Barracuda Shark', 3, 0); lo.col = 'hsl(210,18%,34%)'; lo.dark = 'hsl(210,25%,16%)'; lo.belly = 'hsl(210,15%,62%)'; lo.acc = 'hsl(210,20%,26%)'; return lo; })(), s:30};
  // ---------- bounties: catch the fish on the board for a big coin bonus ----------
  const mkBounty = () => { const zMax = Math.max(0, Math.min(7, zoneOf(lineUse()))), zz = Math.floor(Math.random()*(zMax + 1)), i = Math.random() < .55 ? 0 : Math.random() < .6 ? 1 : Math.random() < .7 ? 2 : 3, f = FISH[G.loc][zz][i], need = [4, 3, 2, 1][i];
    return {loc:G.loc, k:f.k, n:f.n, need, have:0, reward:Math.ceil(fishVal(f, ZONES[zz].d + 1) * need * 8 * coinMult())}; };
  const fillBounties = () => { G.bounties = (G.bounties || []).filter(b => b && b.have < b.need); let tries = 0; while (G.bounties.filter(b => b.loc == G.loc).length < 3 && tries++ < 20) { const nb = mkBounty(); if (!G.bounties.some(b => b.k == nb.k)) G.bounties.push(nb); } };
  // ---------- one dive ----------
  let st = 'ready', phase = 'surface', score = 0, t = 0, hx = W/2, tx = null, hd = 0, camD = 0, maxD = 0, skipD = 0, caught = [], fish = [], genTo = 0, ghostN = 0, shieldN = 0,
    combo = 0, lastCatch = -9, msg = '', msgT = 0, quiz = false, tally = null, zoneShow = '', zoneT = 0, lastZone = -1, ptrDown = false, panel = null, panelTab = 'up', armPearl = false, flash = 0, buddyAcc = 0;
  const K = {}; const kd = e => { K[e.key] = true; }, ku = e => { K[e.key] = false; if (e.key.length == 1) K[e.key.toLowerCase()] = K[e.key.toUpperCase()] = false; }; window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  const say = (s, d) => { msg = s; msgT = d || 1.6; };
  let slowHeld = false; const slowF = () => (K[' '] || slowHeld) ? .3 : 1;   // hold Space (or the 🐢 button) to go slow
  // ---- bait mix: the player picks how much of each rarity they want; aiming at rarer fish means fewer fish ----
  const MIXN = 8, COST = [1, 1.6, 2.6, 4.5, 7, 11, 22, 120];   // "how hard to attract" per rarity: rarer mix = emptier water
  const mixOn = () => Array.isArray(G.mix) && G.mix.length == MIXN && G.mix.some(v => v > 0);
  const poolAt = d => { const z = zoneOf(d), L = LOC(), lk = luck(), w8 = [10, 5, 2.2*lk, .7*lk], out = [];
    FISH[L.k][z].forEach((f, i) => out.push({f, w:w8[i]*(z ? .8 : 1)})); if (z > 0) FISH[L.k][z-1].forEach((f, i) => out.push({f, w:w8[i]*.2}));
    const li = layerIdx(d); if (li >= 0) out.push({f:GUARD[li], w:.25*lk});
    const gd = SPEC[L.k][0], dg = SPEC[L.k][1]; if (d >= gd.minD) out.push({f:gd, w:.05*lk}); if (d >= dg.minD) out.push({f:dg, w:.008*lk}); if (SECRET[L.k]) out.push({f:SECRET[L.k], w:.0035*lk}); return out; };
  const mixed = pool => { if (!mixOn()) return pool; const nat = new Array(MIXN).fill(0); let T = 0; pool.forEach(p2 => { nat[mixR(p2.f)] += p2.w; T += p2.w; });
    const want = G.mix.map((v, r) => nat[r] > 0 ? Math.max(0, v) : 0), W8 = want.reduce((a, b) => a + b, 0); if (!(W8 > 0)) return pool;
    return pool.map(p2 => ({f:p2.f, w:p2.w / nat[mixR(p2.f)] * want[mixR(p2.f)] / W8 * T})); };
  const densCache = {}; const density = d => { const key = zoneOf(d) + '|' + (d >= 10000 ? 2 : d >= 5000 ? 1 : 0) + '|' + G.loc + '|' + (mixOn() ? G.mix.join(',') : 'n'); if (densCache[key] != null) return densCache[key];
    const nat = poolAt(d), mx = mixed(nat), ec = p2 => { let a = 0, b = 0; p2.forEach(q => { a += q.w*COST[mixR(q.f)]; b += q.w; }); return a / b; };
    return (densCache[key] = Math.max(.008, Math.min(1.35, ec(nat) / ec(mx)))); };
  const pick = d => { const z = zoneOf(d), u = Math.random();
    if (z <= 2 && u < .07*(mixOn() ? (G.mix[0]||0) / Math.max(1, G.mix.reduce((a, b) => a + b, 0)) * 3 : 1)) return BOOT;
    if (z >= 2 && u < Math.min(.04, .012 * (1 + .25*UL('chest')))) return CHEST;
    const nb = 1 + .4*UL('newbait'), bk = book(), wt = p2 => bk[p2.f.k] ? p2.w : p2.w * nb;   // 🪱 Fresh Bait: new-to-you fish bite more often
    const pool = mixed(poolAt(d)); let S = pool.reduce((a, b) => a + wt(b), 0), x = Math.random()*S; for (const p2 of pool) { x -= wt(p2); if (x <= 0) return p2.f; } return pool[0].f; };
  const spawnBand = (b0L, band) => { const df = A.D(.8, 1, 1.25), b0 = base + b0L, z = zoneOf(b0);
      const dn = density(b0) * wMult(), n = (Math.random() < .9*dn ? 1 : 0) + (Math.random() < .35*dn ? 1 : 0) + (z >= 4 && Math.random() < .25*dn ? 1 : 0);
      for (let i = 0; i < n; i++) { const f = pick(b0), dir = Math.random() < .5 ? 1 : -1;
        fish.push({f, x:20 + Math.random()*(W-40), d:b0L + Math.random()*band, vx:f.chest ? 0 : dir * (25 + Math.random()*45 + z*6) * df, ph:Math.random()*TAU, gold:!f.junk && !f.chest && Math.random()*100 < goldP(UL('gold'))}); }
      if (z >= 2 && Math.random() < .035 * df) { const dir = Math.random() < .5 ? 1 : -1; fish.push({pred:true, f:PRED, x:dir > 0 ? -60 : W + 60, d:b0L + Math.random()*band, vx:dir*(150 + z*12) * df, ph:Math.random()*TAU}); }
      if (z >= 1 && Math.random() < Math.min(.4, (.09 + .03*z) * df)) fish.push({jelly:true, x:20 + Math.random()*(W-40), d:b0L + Math.random()*band, vx:(Math.random()-.5)*30, ph:Math.random()*TAU}); };
  const gen = upTo => { if (upTo - genTo > 12*400) genTo = upTo - 12*400; let n = 0; while (genTo < upTo && n++ < 500) { const b0 = genTo; genTo += 12; if (genTo == b0) { genTo = upTo; break; } spawnBand(b0, 12); } };
  // Very fast hooks: the water near you "rides along" so fish still pass at a speed you can see (max 150 m/s on screen),
  // and fresh fish are made ahead of you on the way up too.
  // how fast fish go past the hook on screen, however fast the line really moves (slow enough to aim at a fish); holding Space slows it even more
  const FASTV = 42; let visBoost = 1; const visV = () => FASTV * slowF() * visBoost; let genUp = -1;
  const genAbove = to => { let n = 0; while (genUp > to && genUp > 0 && n++ < 500) { const b1 = Math.max(0, genUp - 12); if (b1 == genUp) { genUp = to; break; } spawnBand(b1, genUp - b1); genUp = b1; } };
  const ride = (prevD, dir, dt) => { const ex = Math.max(0, Math.abs(hd - prevD) - visV()*dt); if (!(ex > 0)) return prevD; const sh = ex*dir;
    for (const o of fish) if (!o.dead && (dir > 0 ? (o.d > prevD - 60 && o.d < prevD + 420) : (o.d < prevD + 60 && o.d > prevD - 420))) { o.d += sh; if (o.d < 1 && base == 0) o.dead = true; }
    if (dir > 0) genTo += sh; else { if (genUp < 0) genUp = prevD - 60; genUp += sh; } return prevD + sh; };
  let layerT = -9;
  let fT = 0; const spawnFISH = () => { const f = SPEC.fwish[3]; if (fish.some(o => !o.dead && o.f === f)) return; fish.push({f, x:W/2, d:Math.max(1, hd + (phase == 'reel' ? -40 : 40)), vx:8, ph:0, gold:false});
    say('🌍 FISH!! — THE BIGGEST FISH IN THE WORLD IS HERE!!!', 6); flash = 1; A.sfx('win'); };
  const catchFISH = o => { catchIt(o); flash = 1; say('🌍🌍 YOU CAUGHT FISH!! 🌍🌍', 8);
    // every coin a computer can count, every upgrade maxed, plus the arcade jackpot (1.80e308 tickets, +10 Rebirths, +2 Diamond Stars)
    G.coins = Number.MAX_VALUE; G.run = Number.MAX_VALUE; G.tot = Number.MAX_VALUE; UP.forEach(u => { G.upg[u.k] = u.max != null ? u.max : 200; }); Object.keys(LOCS).forEach(i => { G.locs[LOCS[i].k] = 1; });
    save(); try { api.jackpot && api.jackpot('🌍 FISH!!'); } catch(e){} stat(api, 'fishFISH', 1, 'add'); refreshBar(); };
  const ohChance = d => Math.min(1, Math.max(0, d) * 1e-12); let ohT = 0;
  const ohTxt = d => { const p = ohChance(d) * 100; return p >= 1 ? p.toFixed(p >= 10 ? 0 : 1) + '%' : p >= .001 ? p.toPrecision(2) + '%' : p.toExponential(1).replace('e-', '×10⁻').replace(/⁻(\d+)/, (m, n) => '⁻' + n.split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')) + '%'; };
  // Very deep dives: everything near the hook is stored relative to a moving origin ("base"), so positions stay precise
  // even trillions of trillions of meters down. Absolute depth = base + local depth.
  let base = 0; const AB = d => base + d;
  const rebase = () => { const sh = hd - 1000; base += sh; hd -= sh; camD -= sh; genTo -= sh; if (genUp >= 0) genUp -= sh; for (const o of fish) o.d -= sh; fish = fish.filter(o => !o.dead && Math.abs(o.d - hd) < 2500); };
  const unbase = () => { if (!base) return; hd += base; camD += base; genTo += base; if (genUp >= 0) genUp += base; for (const o of fish) o.d += base; base = 0; };
  const startDive = () => { ohT = 0; genUp = -1; base = 0; if (panel) closePanel(); maxD = lineUse(); skipD = Math.floor(maxD / 100 * skipPct()); fish = fish.filter(o => !o.dead && !o.pred); genTo = Math.max(1, skipD, genTo || 0);   // the fish under the boat stay caught = []; ghostN = UL('ghost'); shieldN = UL('shield');
    combo = 0; hd = skipD; if (hd > 1e8) rebase(); hx = tx != null ? tx : W/2; phase = 'drop'; lastZone = -1; A.tone(300, .15, 'sine', .05); if (skipD) say('Express drop to '+fmt(skipD)+' m', 1.2); refreshBar(); };
  // ======================= ☁️ SKY FISHING: your balloon lure floats UP; catch flying creatures, dodge lightning, come back down =======================
  let alt = 0, skyMax = 0, skyCr = [], skyHi = 0, skyLo = 0, skyScroll = 0, lastSkyZ = -1, skyHY = 340, bT = 0;
  const skyPh = () => phase == 'skyup' || phase == 'skydown';
  // every 4 Rocket Balloon levels reach about one more sky (past the Storm Clouds)
  const skyLg = j => j < SKYZ.length ? Math.log10(Math.max(10, SKYZ[j].a)) : Math.log10(SKYZ[SKYZ.length - 1].a) + 30*(j - SKYZ.length + 1);
  const skySpoolM = k => { if (!(k > 0)) return 1; const x = Math.min(k / 4 + 3, SKYZ.length + 1), i = Math.floor(x), f = x - i, a = skyLg(i), b = skyLg(i + 1); return Math.pow(10, Math.min(308, a + f*(b - a))) / SKYZ[3].a; };
  const skyLineM = L => Math.min(FLOOR, Math.round((30 + 12*L + .6*L*L) * skySpoolM(SUL('srocket'))));
  const skyUse = () => { const full = skyLineM(SUL('sline')); return SG.cap == null ? full : Math.max(1, Math.min(full, SG.cap)); };
  const riseV = L => 20 * (1 + .15*L) * Math.pow(2, Math.min(40, SUL('sjet'))), fallV = L => 24 * (1 + .15*L) * Math.pow(2, Math.min(40, SUL('sjet')));
  const capVs = v => Math.max(Math.min(v, Math.max(14, skyMax / 8)), skyMax / 40);
  const riseEff = () => SG.upMS != null ? Math.max(1, Math.min(riseV(SUL('sbig')), SG.upMS)) : capVs(riseV(SUL('sbig')));
  const fallEff = () => SG.downMS != null ? Math.max(1, Math.min(fallV(SUL('schute')), SG.downMS)) : capVs(fallV(SUL('schute')));
  const skyCap = () => 5 + SUL('snet') + boatT().hook;
  const skyPos = a => { if (!(a >= SKYZ[7].a)) return 7; const z = skyZ(a), lo = skyLg(z), hi = skyLg(z + 1); return z + Math.max(0, Math.min(1, (Math.log10(Math.min(a, Number.MAX_VALUE)) - lo) / (hi - lo))); };
  const skyMult = a => Math.pow(3, Math.max(0, skyPos(a) - 7));   // ×3 for every sky past the Star Nebula
  const skyBookBonus = () => { const b = book(); let m = 1, all = true; SKY.forEach(z => { if (z.every(f => b[f.k])) m += .03; else all = false; }); return m + (all ? .25 : 0); };
  const featherMult = () => marketM(SUL('sval')) * skyBookBonus() * boatT().sky;
  const skyVal = (f, a) => f.special == 'birdmax' ? Number.MAX_VALUE : fin(4 * Math.pow(2.3, Math.min(7, f.z)) * [1, 2, 4, 9][f.i] * skyMult(a));
  const skyPts = (f, a) => f.special == 'birdmax' ? 9e15 : Math.round((10 + 14*Math.min(10, f.z)) * [1, 1.6, 2.6, 4.5][f.i] + 25*Math.max(0, Math.floor(skyPos(a)) - 7));
  const sbuddyRate = L => L ? fin(L * .35 * 4 * Math.pow(2.3, Math.min(7, skyZ(Math.min(SG.best || 0, skyUse())))) * Math.sqrt(skyMult(Math.min(SG.best || 0, skyUse()))) * featherMult()) : 0;
  const skyLuck = () => 1 + .12*SUL('sluck') + (isNight() ? .3 : 0);
  const allSkyCaught = () => { const b = book(); return [].concat(...SKY).every(f => b[f.k]); };
  const skyPick = a => { const z = skyZ(a), lk = skyLuck(), w8 = [10, 5, 2.2*lk, .7*lk], nb = 1 + .4*SUL('snew'), bk = book(), pool = [];
    for (const zz of [z, z - 1]) if (zz >= 0) SKY[zz].forEach((f, i) => pool.push({f, w:w8[i] * (zz == z ? 1 : .35) * (bk[f.k] ? 1 : nb)}));
    let S = pool.reduce((a2, p2) => a2 + p2.w, 0), x = Math.random()*S; for (const p2 of pool) { x -= p2.w; if (x <= 0) return p2.f; } return pool[0].f; };
  const skyBand = (r0, band) => { const a = alt + r0; if (a < 4) return; const z = skyZ(a), dn = weather == 'storm' ? 1.3 : weather == 'rain' ? 1.15 : 1;
    const n = (Math.random() < .85*dn ? 1 : 0) + (Math.random() < .35*dn ? 1 : 0);
    for (let i = 0; i < n; i++) { const f = skyPick(a), dir = Math.random() < .5 ? 1 : -1; skyCr.push({f, x:20 + Math.random()*(W - 40), r:r0 + Math.random()*band, vx:dir*(30 + Math.random()*50 + Math.min(z, 10)*6), ph:Math.random()*TAU, gold:Math.random()*100 < goldP(SUL('sgold'))}); }
    if (z >= 3 && z < 15 && Math.random() < .14) skyCr.push({zap:true, x:Math.random()*W, r:r0 + Math.random()*band, vx:(Math.random() < .5 ? -1 : 1)*(18 + Math.random()*20), ph:Math.random()*TAU}); };
  const startSky = () => { if (panel) closePanel(); skyMax = skyUse(); alt = 0; skyCr = []; caught = []; combo = 0; lastCatch = -9; shieldN = SUL('srod'); skyHi = 6; skyLo = 0; lastSkyZ = -1; skyHY = 340; bT = 0; hx = tx != null ? tx : W/2;
    phase = 'skyup'; A.tone(420, .15, 'sine', .05); say('☁️ Up, up and away! Touch flying creatures to catch them', 2); refreshBar(); };
  const skyCatch = o => { const v = fin(skyVal(o.f, alt + o.r) * (o.gold ? 5 : 1)), p = fin(skyPts(o.f, alt + o.r) * (o.gold ? 2 : 1));
    if (t - lastCatch < 1.6) combo++; else combo = 0; lastCatch = t; caught.push({f:o.f, v:fin(v * (1 + combo*(.1 + .04*SUL('scombo')))), p, gold:o.gold, h:hitHook}); o.dead = true; hitHook = 0;
    A.tone(620 + Math.min(10, combo)*60, .05, 'triangle', .04); if (o.f.r >= 3 || o.gold) A.sfx('coin'); };
  // 🐦 BIRD!!: only in the Bwird Zone, only once every other sky creature is in your Sky Book, 10 times a second at 0.00000000000000000000001%
  const spawnBIRD = () => { if (skyCr.some(o => !o.dead && o.f === BIRDMAX)) return; skyCr.push({f:BIRDMAX, x:W/2, r:phase == 'skyup' ? 40 : -40, vx:8, ph:0, gold:false}); say('🐦 BIRD!! — THE BIGGEST BIRD IN THE WORLD IS HERE!!!', 6); flash = 1; A.sfx('win'); };
  const catchBIRD = o => { skyCatch(o); flash = 1; say('🐦🐦 YOU CAUGHT BIRD!! 🐦🐦', 8);
    SG.feathers = Number.MAX_VALUE; SG.run = Number.MAX_VALUE; SG.tot = Number.MAX_VALUE; SUP.forEach(u => { SG.upg[u.k] = u.max != null ? u.max : 200; });
    save(); try { api.jackpot && api.jackpot('🐦 BIRD!!'); } catch(e){} stat(api, 'skyBIRD', 1, 'add'); refreshBar(); };
  const skyStep = dt => { const up = phase == 'skyup', full = caught.length >= skyCap();
    const v = (up ? riseEff() : fallEff() * (full ? 4 : 1)) * slowF(), room = up ? Math.max(0, skyMax - alt) : Math.max(0, alt), step = Math.min(v*dt, room);
    visBoost = !up && full ? 4 : 1; const vis = Math.min(step, visV()*dt); alt = up ? alt + step : alt - step; skyScroll = (skyScroll + (up ? vis : -vis)) % 1e6;
    skyHY += ((up ? 340 : 240) - skyHY) * Math.min(1, dt*3);
    for (const o of skyCr) { o.r += up ? -vis : vis; o.x += o.vx*dt; if (o.x < -40) o.x = W + 40; if (o.x > W + 40) o.x = -40; }
    skyCr = skyCr.filter(o => !o.dead && Math.abs(o.r) < 260 && alt + o.r > 2);
    if (up) { skyHi -= vis; while (skyHi < 170) { skyBand(skyHi, 12); skyHi += 12; } } else { skyLo += vis; while (skyLo > -170) { skyBand(skyLo - 12, 12); skyLo -= 12; } }
    const z = skyZ(alt); if (z != lastSkyZ) { if (lastSkyZ >= 0) { zoneShow = (up ? '⬆ ' : '⬇ ') + SKYZ[z].n + ' · ' + fmt(SKYZ[z].a) + ' m'; zoneT = 2; A.sfx('blip'); } lastSkyZ = z; }
    if (z == SKYZ.length - 1 && allSkyCaught()) { bT += dt; while (bT >= .1) { bT -= .1; if (Math.random() < 1e-12 && Math.random() < 1e-13) spawnBIRD(); } }
    const mag = up ? 0 : 3*SUL('sgrab');
    for (const o of skyCr) { if (o.dead) continue; const sz = o.zap ? 26 : o.f.s; if (Math.abs(o.r*PXM) > sz*.6 + 10 + mag) continue;
      if (o.f && o.f.special == 'birdmax') { if (nearHook(o.x, sz*.9 + 12)) catchBIRD(o); continue; }
      if (o.zap) { if (Math.abs(o.x - hx) > 34 || t - (o.hitT || -9) < 1.2) continue; o.hitT = t; flash = .5;
        if (shieldN > 0) { shieldN--; A.tone(900, .06, 'sine', .04); say('⚡ Your Lightning Rod caught the zap!', 1.4); continue; }
        let li = -1; for (let q = caught.length - 1; q >= 0; q--) { const kk = caught[q].f.k; if (book()[kk] || caught.findIndex(c2 => c2.f.k == kk) < q) { li = q; break; } }
        if (li < 0) { A.sfx('bad'); say('⚡ Zap! Your new creatures held on', 1.4); continue; } const lost = caught.splice(li, 1)[0]; A.sfx('bad'); say('⚡ Lightning! Your ' + lost.f.n + ' flew away', 1.8); continue; }
      if (full || !nearHook(o.x, sz + 12 + mag)) continue; skyCatch(o);
      if (caught.length >= skyCap()) { say(up ? 'Basket full! Floating back down' : 'Basket full! Zooming down', 1.2); if (up) { phase = 'skydown'; refreshBar(); } break; } }
    if (phase == 'skyup' && alt >= skyMax * (1 - 1e-12)) { phase = 'skydown'; say('Top of the string! Coming down: grab more on the way', 1.6); A.sfx('blip'); refreshBar(); }
    if (alt > (SG.best || 0)) SG.best = alt;
    if (phase == 'skydown' && alt <= 0) { alt = 0; skyCr = []; finishSky(); } };
  const finishSky = () => { phase = 'tally'; let fe = 0, pts = 0; const b = book(), news = [];
    caught.forEach(x => { fe += x.v; pts += x.p; if (!b[x.f.k]) news.push(x.f.n); b[x.f.k] = (b[x.f.k]||0) + 1; stat(api,'skyCaught',1,'add'); });
    fe = fin(fe * featherMult()); SG.feathers = fin(SG.feathers + fe); SG.run = fin(SG.run + fe); SG.tot = fin(SG.tot + fe);
    score = fin(score + pts); api.score(score); tally = {coins:fe, cur:'🪶', pts, n:caught.length, news, list:caught.slice(0, 40), bounty:0, at:t, sky:true}; save(); refreshBar();
    A.sfx(caught.length ? 'win' : 'blip'); if (news.length) setTimeout(() => A.sfx('coin'), 300); };
  // 🎈 the sky's own upgrade shop (paid with 🪶 feathers)
  const SUP = [
    {k:'sline', n:'Longer String', d:L => 'String reaches ' + fmt(skyLineM(L)) + ' → ' + fmt(skyLineM(L+1)) + ' m up', b:10, gr:1.34},
    {k:'snet', n:'Bigger Basket', d:L => 'Hold ' + (5+L) + ' → ' + (6+L) + ' creatures per trip', b:25, gr:1.45},
    {k:'sval', n:'Feather Market', d:L => 'Creatures sell for ×' + fmt(marketM(L)) + ' → ×' + fmt(marketM(L+1)), b:40, gr:1.45},
    {k:'sbig', n:'Bigger Balloon', d:L => 'Rise ' + fmt(riseV(L)) + ' → ' + fmt(riseV(L+1)) + ' m/s', b:20, gr:1.32},
    {k:'schute', n:'Parachute', d:L => 'Come down ' + fmt(fallV(L)) + ' → ' + fmt(fallV(L+1)) + ' m/s', b:20, gr:1.32},
    {k:'swing', n:'Kite Steering', d:L => 'Lure moves ' + (100+10*L) + '% → ' + (110+10*L) + '% as fast', b:25, gr:1.32, max:20},
    {k:'sluck', n:'Lucky Seeds', d:L => 'Rare & Epic creatures +' + (12*L) + '% → +' + (12*L+12) + '%', b:50, gr:1.42},
    {k:'sgrab', n:'Sticky Lure', d:L => 'Grab creatures from ' + (3*L) + ' → ' + (3*L+3) + ' px farther away (coming down)', b:80, gr:1.5, max:15},
    {k:'srod', n:'Lightning Rod', d:L => 'Block ' + L + ' → ' + (L+1) + ' lightning zaps per trip', b:120, gr:1.55},
    {k:'sgold', n:'Golden Seeds', d:L => 'Golden creatures (×5): ' + goldP(L).toFixed(1) + '% → ' + goldP(L+1).toFixed(1) + '%', b:150, gr:1.45, max:40},
    {k:'scombo', n:'Flock Charm', d:L => 'Each creature in a row adds +' + (10+4*L) + '% → +' + (14+4*L) + '%', b:90, gr:1.45},
    {k:'snew', n:'Fresh Birdseed', d:L => 'Creatures missing from your Sky Book show up ×' + (1+.4*L).toFixed(1) + ' → ×' + (1+.4*(L+1)).toFixed(1) + ' as often', b:120, gr:1.5, max:20},
    {k:'sballoons', n:'Extra Balloons', d:L => L >= 4 ? 'Flying 5 lures side by side (max)' : 'Fly ' + (1+L) + ' → ' + (2+L) + ' lures side by side (they share your basket)', b:5000, gr:12, max:4},
    {k:'srocket', n:'Rocket Balloon', d:L => 'String ×' + fmt(skySpoolM(L)) + ' → ×' + fmt(skySpoolM(L+1)) + ' as long (about 1 new sky every 4 levels)', b:2e4, gr:1.4, max:60},
    {k:'sjet', n:'Jet Burner', d:L => 'Rise & fall ×' + fmt(Math.pow(2, L)) + ' → ×' + fmt(Math.pow(2, L+1)) + ' faster', b:1e4, gr:4, max:40},
    {k:'sbuddy', n:'Bird Buddy', d:L => 'Earns ' + fmt(sbuddyRate(L)) + ' → ' + fmt(sbuddyRate(L+1)) + ' feathers/s for you', b:250, gr:1.42},
    {k:'ssonar', n:'Bird Radar', d:L => ['Shows what each creature is worth', 'Creatures missing from your Sky Book sparkle', 'Maxed!'][Math.min(2, L)], b:400, gr:6, max:2}];
  const scost = (u, L) => Math.ceil(Math.min(1e300, u.b * Math.pow(u.gr, L)));
  const sbuy = (u, n) => { let k = 0; while (k < n && (u.max == null || SUL(u.k) < u.max) && SG.feathers >= scost(u, SUL(u.k))) { SG.feathers -= scost(u, SUL(u.k)); SG.upg[u.k] = SUL(u.k) + 1; k++; }
    if (k) { A.sfx('coin'); save(); refreshBar(); } else A.sfx('bad'); drawPanel(); };
  // ======================= 🎣 FISHING PLANET: cast from the shore, watch the bobber, strike, then fight the fish (don't snap the line!) =======================
  G.planet = Object.assign({bucks:0, upg:{}, bait:'worm', baits:{worm:1}, lake:'pond', lakes:{pond:1}, rec:{}, tot:0}, G.planet || {}); const PG = G.planet;
  const PUL = k => PG.upg[k] || 0;
  const PLAKES = [{k:'pond', n:'Sunny Pond', cost:0, mult:1, sky:'#9fd8ff', hill:'#5a8a3a', water:['#4a9ab8', '#1a5a70']}, {k:'creek', n:'Pine Creek', cost:300, mult:1.6, sky:'#bfe4ff', hill:'#2f6a3a', water:['#5aa8b0', '#1a4a50']},
    {k:'river', n:'Muddy River', cost:3000, mult:2.6, sky:'#d8e8f0', hill:'#6a7a3a', water:['#8a8a5a', '#4a4a2a']}, {k:'mountain', n:'Mountain Lake', cost:2e4, mult:4.2, sky:'#a8d8ff', hill:'#7a8aa0', peaks:true, water:['#3a8ac8', '#103a60']},
    {k:'bigblue', n:'Big Blue Lake', cost:1.5e5, mult:7, sky:'#8fd0ff', hill:'#3a6a4a', water:['#2a7ad8', '#0a2a60']}];
  const PBAITS = [{k:'worm', n:'🪱 Worm', cost:0}, {k:'corn', n:'🌽 Corn', cost:50}, {k:'spinner', n:'🥄 Spinner', cost:200}, {k:'minnow', n:'🐟 Live Minnow', cost:1000}, {k:'liver', n:'🍗 Chicken Liver', cost:3000}];
  // name, waters, baits, min kg, max kg, trophy kg, bucks per kg, fight power, how common
  const PFISH = [['Bluegill', 'pond creek river', 'worm corn', .05, .6, .45, 4, .5, 10], ['Yellow Perch', 'pond mountain bigblue', 'worm minnow', .1, .9, .7, 5, .55, 9], ['Crappie', 'pond river', 'minnow worm', .2, 1.5, 1.1, 6, .6, 7],
    ['Rainbow Trout', 'creek mountain', 'worm spinner', .5, 5, 3.5, 10, 1, 7], ['Brown Trout', 'creek mountain', 'spinner minnow', .5, 8, 6, 12, 1.1, 5], ['Largemouth Bass', 'pond bigblue', 'spinner worm minnow', .5, 8, 5, 12, 1.2, 6],
    ['Smallmouth Bass', 'creek river', 'spinner worm', .4, 4, 3, 12, 1.2, 6], ['Walleye', 'bigblue river', 'minnow spinner', .6, 8, 6, 14, 1.1, 5], ['Channel Catfish', 'river pond', 'liver worm', 1, 20, 12, 8, 1.3, 5],
    ['Common Carp', 'river bigblue pond', 'corn', 1, 30, 18, 7, 1.4, 6], ['Northern Pike', 'bigblue mountain', 'spinner minnow', 1, 20, 12, 14, 1.5, 4], ['Muskellunge', 'bigblue', 'spinner', 3, 30, 22, 20, 1.7, 1.2],
    ['Lake Sturgeon', 'river bigblue', 'liver minnow', 5, 90, 60, 18, 1.8, .8], ['Longnose Gar', 'river', 'minnow', 1, 15, 10, 12, 1.4, 2], ['Arctic Char', 'mountain', 'spinner minnow', .5, 9, 7, 16, 1.2, 3], ['Golden Trout', 'mountain creek', 'spinner worm', .3, 3, 2.4, 45, 1, .5]]
    .map(([n, lk, bt, min, max, troph, val, pow, w]) => { const lo = mkLook(n, 3, 1); return {k:'planet-' + n.toLowerCase().replace(/[^a-z]+/g, '-'), n, lakes:lk.split(' '), baits:bt.split(' '), min, max, troph, val, pow, w, look:lo, get col(){ return this.look.col; }, s:30, r:w >= 5 ? 1 : w >= 2 ? 2 : w >= 1 ? 3 : 4, planet:true}; });
  const PUP = [
    {k:'prod', n:'Stronger Rod & Line', d:L => 'Line holds ' + fmt(lineKg(L)) + ' → ' + fmt(lineKg(L+1)) + ' kg (big fish need a strong line)', b:30, gr:1.6},
    {k:'preel', n:'Faster Reel', d:L => 'Reel ' + reelSpd(L).toFixed(1) + ' → ' + reelSpd(L+1).toFixed(1) + ' m/s', b:25, gr:1.5, max:30},
    {k:'pcast', n:'Long-Cast Rod', d:L => 'Cast up to ' + (26 + 5*L) + ' → ' + (31 + 5*L) + ' m (far casts find bigger fish)', b:40, gr:1.55, max:12},
    {k:'pbobber', n:'Sensitive Bobber', d:L => 'Time to strike ' + (.9 + .15*L).toFixed(2) + ' → ' + (.9 + .15*(L+1)).toFixed(2) + ' s', b:30, gr:1.6, max:6},
    {k:'pdrag', n:'Smooth Drag', d:L => 'Line tension ' + Math.round(100 - 100*Math.pow(.93, L)) + '% → ' + Math.round(100 - 100*Math.pow(.93, L+1)) + '% lower', b:60, gr:1.6, max:10},
    {k:'plure', n:'Fish Attractor', d:L => 'Bites come ' + (5*L) + '% → ' + (5*L+5) + '% sooner and bigger fish bite more', b:50, gr:1.55, max:15},
    {k:'pmarket', n:'Fish Market', d:L => 'Fish sell for ×' + fmt(Math.pow(1.15, L)) + ' → ×' + fmt(Math.pow(1.15, L+1)), b:80, gr:1.5}];
  const lineKg = L => 2 * Math.pow(1.25, L), reelSpd = L => 3 * (1 + .15*L), maxCast = () => 26 + 5*PUL('pcast');
  const pLake = () => PLAKES.find(L => L.k == PG.lake) || PLAKES[0];
  let pPow = 0, pDir = 1, pCast = 0, pT = 0, pBite = 0, pNibs = [], pFish = null, pKg = 0, pDist = 0, pTen = 0, pStam = 1, pSurge = false, pSurgeT = 0, pJump = 0;
  const pCands = () => PFISH.filter(f => f.lakes.includes(PG.lake) && f.baits.includes(PG.bait));
  const pStartCharge = () => { if (panel) closePanel(); phase = 'pCharge'; pPow = 0; pDir = 1; refreshBar(); };
  const pDoCast = () => { pCast = 5 + pPow * (maxCast() - 5); phase = 'pCast'; pT = 0; A.tone(300, .2, 'triangle', .05); refreshBar(); };
  const pSetBite = () => { const c = pCands(); if (!c.length) { pBite = Infinity; pNibs = []; say('Nothing here bites on ' + (PBAITS.find(b => b.k == PG.bait) || {}).n + ' · try another bait or water', 3); return; }
    let S = c.reduce((a, f) => a + f.w * (PG.rec[f.k] ? 1 : 1.5), 0), x = Math.random()*S; pFish = c[c.length - 1]; for (const f of c) { x -= f.w * (PG.rec[f.k] ? 1 : 1.5); if (x <= 0) { pFish = f; break; } }
    const wait = (2.5 + Math.random()*6) * (1 - .05*Math.min(15, PUL('plure'))) * (isNight() ? .8 : 1); pBite = pT + wait; pNibs = []; const nn = Math.floor(Math.random()*3); for (let i = 0; i < nn; i++) pNibs.push(pT + wait * (.35 + .5*Math.random())); };
  const pWin = () => .9 + .15*PUL('pbobber');
  const pStrike = () => { if (pT >= pBite && pT <= pBite + pWin()) { pStartFight(); return; }
    if (pNibs.some(n => pT >= n - .1 && pT <= n + .5)) { say('Too early! That was just a nibble… it swam off', 2); A.sfx('bad'); pSetBite(); return; } say('Wait for the bobber to go UNDER, then strike!', 1.6); };
  const pStartFight = () => { const far = Math.min(1, pCast / maxCast()), e = Math.max(.6, 2.2 - .9*far - .04*PUL('plure'));
    pKg = +(pFish.min + (pFish.max - pFish.min) * Math.pow(Math.random(), e)).toFixed(pFish.max < 2 ? 2 : 1); pDist = pCast; pTen = .25; pStam = 1; pSurge = true; pSurgeT = .8; phase = 'pFight'; A.sfx('hit'); say('🎣 Fish on! Hold to reel · let go when the line gets tight!', 2.4); refreshBar(); };
  const pLose = why => { say(why, 3); A.sfx('bad'); phase = 'surface'; tally = null; pFish = null; refreshBar(); };
  const pLand = () => { const f = pFish, kg = pKg, cm = Math.round(10 + 42*Math.cbrt(kg)), trophy = kg >= f.troph, r0 = PG.rec[f.k], first = !r0, best = !r0 || kg > r0.best;
    const val = fin((f.val*kg + 3) * pLake().mult * Math.pow(1.15, PUL('pmarket')) * (trophy ? 3 : 1)), pts = Math.round((kg*20 + 50) * (trophy ? 3 : 1));
    PG.rec[f.k] = {n:(r0 ? r0.n : 0) + 1, best:Math.max(r0 ? r0.best : 0, kg), trophy:(r0 && r0.trophy) || trophy}; PG.bucks = fin(PG.bucks + val); PG.tot = fin((PG.tot || 0) + val);
    score = fin(score + pts); api.score(score); stat(api, 'planetCaught', 1, 'add'); if (trophy) stat(api, 'planetTrophy', 1, 'add');
    tally = {planet:true, f, kg, cm, coins:val, cur:'💵', pts, trophy, first, best, n:1, news:[], list:[], at:t}; phase = 'tally'; save(); refreshBar(); A.sfx('win'); };
  const planetStep = dt => { const hold = K[' '] || ptrDown || slowHeld;
    if (phase == 'pCharge') { pPow += pDir*dt*1.1; if (pPow > 1) { pPow = 1; pDir = -1; } if (pPow < 0) { pPow = 0; pDir = 1; } if (!hold) pDoCast(); return; }
    if (phase == 'pCast') { pT += dt; if (pT >= .7) { phase = 'pWait'; pT = 0; pSetBite(); refreshBar(); } return; }
    if (phase == 'pWait') { pT += dt; if (pT > pBite + pWin()) { say('It stole your bait! Wait for the next bite…', 1.8); pSetBite(); } return; }
    if (phase != 'pFight') return;
    const power = pKg / lineKg(PUL('prod')) * pFish.pow;
    pSurgeT -= dt; if (pSurgeT <= 0) { pSurge = !pSurge; pSurgeT = pSurge ? .6 + Math.random()*1.2*(.4 + pStam) : .8 + Math.random()*1.6; if (pSurge && Math.random() < .35) pJump = .6; }
    pJump = Math.max(0, pJump - dt);
    const pull = Math.min(2.5, power) * (pSurge ? 1 : .35) * (.4 + .6*pStam);
    const target = (pull*(hold ? 1 : .45) + (hold ? .18 : 0)) * Math.pow(.93, PUL('pdrag'));
    pTen += (target - pTen) * Math.min(1, dt*3);
    if (hold) pDist -= reelSpd(PUL('preel')) * dt * (1 - Math.min(.85, pull*.5)); else if (pSurge) pDist += pull*1.5*dt;
    pStam = Math.max(0, pStam - dt*(.03 + .1*pTen));
    if (pTen >= 1) { pLose('💥 SNAP! The line broke and the fish got away. Let go of reeling when the tension bar turns red.'); return; }
    if (pDist > pCast + 25) { pLose('The fish ran off with all your line! Reel in between its runs.'); return; }
    if (pDist <= 0) pLand(); };
  const startReel = why => { if (phase == 'skyup') { phase = 'skydown'; if (why) say(why, 1.4); A.sfx('blip'); refreshBar(); return; } if (phase != 'drop') return; phase = 'reel'; combo = 0; lastCatch = -9; if (why) say(why, 1.6); A.sfx('blip'); refreshBar(); };
  const catchIt = o => { const v = fin(fishVal(o.f, AB(o.d)) * (o.gold ? 5 : 1)), p = fin(fishPts(o.f, AB(o.d)) * (o.gold ? 2 : 1));
    if (t - lastCatch < 1.6) combo++; else combo = 0; lastCatch = t; caught.push({f:o.f, v:v * (1 + combo*(.1 + .04*UL('combo'))), p, gold:o.gold, h:hitHook}); o.dead = true; hitHook = 0;
    A.tone(500 + Math.min(10, combo)*60, .05, 'square', .04); if (o.f.r >= 3 || o.gold) A.sfx('coin'); };
  const finishDive = () => { fish = fish.filter(o => !o.dead && o.d >= 1); phase = 'tally'; let coins = 0, pts = 0; const b = book(), news = [];
    caught.forEach(x => { coins += x.v; pts += x.p; if (!b[x.f.k]) news.push(x.f.n); b[x.f.k] = (b[x.f.k]||0) + 1; stat(api,'fishCaught',1,'add'); if (x.f.r >= 3) stat(api,'fishRare',1,'add'); });
    coins = fin(coins * coinMult()); let bonus = 0; fillBounties();
    caught.forEach(x => { const bq = G.bounties.find(b => b.k == x.f.k && b.have < b.need); if (bq) { bq.have++; if (bq.have >= bq.need) { bonus += bq.reward; A.sfx('win'); } } }); if (bonus) { coins = fin(coins + bonus); setTimeout(() => say('📜 Bounty complete! +🪙' + fmt(bonus), 2.5), 300); } fillBounties();
    G.coins = fin(G.coins + coins); G.run = fin(G.run + coins); G.tot = fin(G.tot + coins); G.dives++; G.caught += caught.length;
    let xp = 0, ups = 0; caught.forEach(x => { xp += 1 + Math.min(13, x.f.r | 0); }); G.fxp = (G.fxp || 0) + xp; while (G.fxp >= flNeed(G.flv | 0)) { G.fxp -= flNeed(G.flv | 0); G.flv = (G.flv | 0) + 1; ups++; }   /* 29z Fisher Level */
    if (ups) setTimeout(() => { say('⭐ Fisher Level ' + G.flv + '! Your line reaches ' + Math.round((flvM() - 1)*100) + '% further than it would', 3); A.sfx('win'); }, 600);
    score = fin(score + pts); api.score(score); tally = {coins, pts, n:caught.length, news, list:caught.slice(0, 40), bounty:bonus, at:t, xp, ups}; save(); refreshBar();
    A.sfx(caught.length ? 'win' : 'blip'); if (news.length) setTimeout(() => A.sfx('coin'), 300); };
  const preview = () => { caught = []; genUp = -1; base = 0; fish = fish.filter(o => !o.dead && !o.pred && o.d >= 0 && o.d < 150);
    // keep the fish that are still swimming under the boat, fill in any empty stretches, and make fresh fish everywhere below 150 m on the next dive
    for (let b0 = 1; b0 < 150; b0 += 12) if (!fish.some(o => o.d >= b0 - 3 && o.d < b0 + 15)) spawnBand(b0, 12); genTo = 150; };   // fish swimming under the boat while you get ready
  const toSurface = () => { fish = fish.filter(o => !o.dead && o.d >= 1); phase = 'surface'; tally = null; rollWeather(); preview(); refreshBar(); };
  const press = () => { if (quiz) return; if (st != 'play') { reset(); st = 'play'; refreshBar(); return; }
    if (phase == 'surface') { if (inPlanet()) pStartCharge(); else if (inSky()) startSky(); else startDive(); } else if (phase == 'pWait') pStrike(); else if (phase == 'tally') toSurface(); };
  const reset = () => { if (__skip) { __skip = false; phase = 'surface'; preview(); return; } score = 0; api.score(0); phase = 'surface'; tally = null; caught = []; preview(); };
  const offK = A.keys(e => { if (panel && e.key == 'Escape') { closePanel(); return; } if (e.key == ' ' || e.key == 'Enter') { if (!panel) press(); }
    if ((e.key == 'q' || e.key == 'Q') && st == 'play' && phase == 'pWait') { say('Reeled in', 1); toSurface(); }
    if ((e.key == 'q' || e.key == 'Q') && st == 'play' && (phase == 'drop' || phase == 'skyup') && !quiz) startReel(phase == 'skyup' ? 'Coming down!' : 'Coming up!');
    if ((e.key == 'u' || e.key == 'U') && phase == 'surface' && st == 'play') openPanel(inPlanet() ? 'pshop' : inSky() ? 'sup' : 'up'); if ((e.key == 'b' || e.key == 'B') && st == 'play') openPanel(inPlanet() ? 'pbook' : inSky() ? 'sbook' : 'book'); });
  const toX = e => { const r = c.getBoundingClientRect(); return (e.clientX - r.left) * W / r.width; };
  c.addEventListener('pointerdown', e => { ptrDown = true; tx = toX(e); try { c.setPointerCapture(e.pointerId); } catch(_){} if (st != 'play' || phase == 'surface' || phase == 'tally' || phase == 'pWait') press(); });
  c.addEventListener('pointermove', e => { if (e.pointerType == 'mouse' || ptrDown) tx = toX(e); });
  ['pointerup','pointercancel'].forEach(k => c.addEventListener(k, () => { ptrDown = false; }));

  // ---------- buttons + panels (shop, spots, book, pearls) ----------
  const bar = el('div', {display:'flex', gap:'6px', padding:'6px 0 0', flexWrap:'wrap', justifyContent:'center'}); wrap.appendChild(bar);
  const mk = (txt, fn, bg, fg) => { const b = el('button', {background:bg||'#015640', color:fg||'#fff', border:'none', borderRadius:'999px', padding:'8px 12px', font:'700 13px '+A.font, cursor:'pointer'}, txt); b.tabIndex = -1; b.onclick = e => { e.stopPropagation(); b.blur(); fn(); }; return b; };
  const bUp = mk('🛒 Upgrades', () => openPanel(inPlanet() ? 'pshop' : inSky() ? 'sup' : 'up')), bSpot = mk('🗺 Spots', () => openPanel(inPlanet() ? 'plakes' : 'spot')), bBook = mk('📖 Fish Book', () => openPanel(inPlanet() ? 'pbook' : inSky() ? 'sbook' : 'book')), bPearl = mk('🦪 Pearls', () => openPanel('pearl')), bMix = mk('🎯 Bait mix', () => openPanel('mix')), bReel = mk('⏫ Come up now · Q', () => { if (phase == 'pWait') { say('Reeled in', 1); toSurface(); return; } startReel(phase == 'skyup' ? 'Coming down!' : 'Coming up!'); }, '#FF4539'), bSlow = mk('🐢 Hold to slow · Space', () => {}, '#015640');
  bSlow.style.touchAction = 'none'; bSlow.addEventListener('pointerdown', e => { e.preventDefault(); slowHeld = true; try { bSlow.setPointerCapture(e.pointerId); } catch(_){} }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => bSlow.addEventListener(k, () => { slowHeld = false; }));
  const bBoat = mk('⛵ Boat', () => openPanel('boat')), bSky = mk('☁️ Sky fishing', () => { G.fmode = G.fmode == 'sea' ? 'sky' : G.fmode == 'sky' ? 'planet' : 'sea'; G.skyMode = G.fmode == 'sky'; save(); if (panel) closePanel(); refreshBar(); say(G.fmode == 'sky' ? '☁️ Sky fishing! Your balloon lure floats UP into the sky' : G.fmode == 'planet' ? '🎣 Fishing Planet! Cast from the shore, strike, and fight the fish' : '🌊 Back to fishing in the sea', 2.4); }, '#3f8fd8');
  [bUp, bSpot, bMix, bBook, bPearl, bBoat, bSky, bSlow, bReel].forEach(b => bar.appendChild(b));
  // Express Drop: choose how much of the line to skip (0% up to what your upgrade allows)
  const skipBox = el('label', {display:'none', alignItems:'center', gap:'6px', background:'rgba(0,0,0,.35)', borderRadius:'999px', padding:'4px 12px', font:'700 13px '+A.font, color:'#e8f4ec'});
  const skipIn = el('input', {width:'120px', accentColor:'#00B451'}); skipIn.type = 'range'; skipIn.min = 0; skipIn.step = 1; skipIn.tabIndex = -1;
  const skipTx = el('span', {minWidth:'92px'}); skipBox.appendChild(el('span', {}, '⏬ Skip')); skipBox.appendChild(skipIn); skipBox.appendChild(skipTx); bar.appendChild(skipBox);
  skipIn.addEventListener('pointerdown', e => e.stopPropagation()); skipIn.addEventListener('keydown', e => e.stopPropagation());
  skipIn.addEventListener('input', () => { G.skip = +skipIn.value; skipTx.textContent = skipIn.value + '% · ' + fmt(Math.floor(lineUse() / 100 * skipPct())) + ' m'; });
  skipIn.addEventListener('change', () => { save(); skipIn.blur(); });
  // 📏 Depth, ⬇ Sink and ⬆ Reel: a slider for quick changes plus a box to type an exact number (1 up to your maximum)
  const numBox = () => { const n = el('input', {width:'92px', font:'700 13px '+A.font, border:'1.5px solid rgba(232,244,236,.4)', borderRadius:'8px', padding:'3px 6px', background:'rgba(255,255,255,.1)', color:'#ffffff'}); n.type = 'number'; n.min = 1; n.tabIndex = -1; n.inputMode = 'decimal';
    ['pointerdown', 'keydown', 'keyup'].forEach(k => n.addEventListener(k, e => e.stopPropagation())); n.addEventListener('keydown', e => { if (e.key == 'Enter') n.blur(); }); return n; };
  const logTo = (v, mx) => Math.round(1000 * Math.log(Math.max(1, v)) / Math.log(Math.max(2, mx))), logFrom = (p2, mx) => Math.max(1, Math.round(Math.exp(Math.log(Math.max(2, mx)) * p2 / 1000)));
  const control = (label, unit, get, set, mx) => { const box = el('label', {display:'flex', alignItems:'center', gap:'6px', background:'rgba(0,0,0,.35)', borderRadius:'999px', padding:'4px 12px', font:'700 13px '+A.font, color:'#e8f4ec'});
    const sl = el('input', {width:'110px', accentColor:'#00B451'}); sl.type = 'range'; sl.min = 0; sl.max = 1000; sl.step = 1; sl.tabIndex = -1; ['pointerdown', 'keydown'].forEach(k => sl.addEventListener(k, e => e.stopPropagation()));
    const nb = numBox(), tx = el('span', {font:'600 12px '+A.font, color:'#9fc4b5', minWidth:'70px'});
    box.appendChild(el('span', {}, label)); box.appendChild(sl); box.appendChild(nb); box.appendChild(el('span', {}, unit)); box.appendChild(tx); bar.appendChild(box);
    const show = (fromBox) => { const m = mx(), v = get(); sl.value = logTo(v, m); if (!fromBox) nb.value = Math.round(v); nb.max = Math.round(m); tx.textContent = '/ ' + fmt(m) + (v >= m ? ' (max)' : ''); };
    sl.addEventListener('input', () => { const m = mx(), p2 = +sl.value; set(p2 >= 1000 ? null : logFrom(p2, m)); show(); refreshMore(); }); sl.addEventListener('change', () => { save(); sl.blur(); });
    nb.addEventListener('input', () => { const v = parseFloat(nb.value); if (!(v > 0)) return; const m = mx(); set(v >= m ? null : Math.max(1, v)); show(true); refreshMore(); });
    nb.addEventListener('change', () => { show(); save(); }); return {box, show}; };
  const depCtl = control('📏 Depth', 'm', () => lineUse(), v => { G.lineCap = v; }, () => lineM(UL('line')));
  const sinkCtl = control('⬇ Sink', 'm/s', () => { const v = speedNow('sinkMS', sinkMax()); return v != null ? v : Math.min(sinkMax(), Math.max(20, lineUse() / 3)); }, v => { G.sinkMS = v; G.sinkPct = null; }, () => sinkMax());
  const reelCtl = control('⬆ Reel', 'm/s', () => { const v = speedNow('reelMS', reelMax()); return v != null ? v : Math.min(reelMax(), Math.max(20, lineUse() / 3)); }, v => { G.reelMS = v; G.reelPct = null; }, () => reelMax());
  const sDepCtl = control('🎈 String', 'm', () => skyUse(), v => { SG.cap = v; }, () => skyLineM(SUL('sline')));
  const sUpCtl = control('⬆ Rise', 'm/s', () => SG.upMS != null ? Math.min(riseV(SUL('sbig')), SG.upMS) : Math.min(riseV(SUL('sbig')), Math.max(14, skyUse() / 8)), v => { SG.upMS = v; }, () => riseV(SUL('sbig')));
  const sDownCtl = control('⬇ Fall', 'm/s', () => SG.downMS != null ? Math.min(fallV(SUL('schute')), SG.downMS) : Math.min(fallV(SUL('schute')), Math.max(14, skyUse() / 8)), v => { SG.downMS = v; }, () => fallV(SUL('schute')));
  const sinkSl = sinkCtl, reelSl = reelCtl, depBox = depCtl.box;
  const refreshMore = () => { try { [depCtl, sinkCtl, reelCtl, sDepCtl, sUpCtl, sDownCtl].forEach(c2 => c2.show()); if (typeof skipTx != 'undefined') skipTx.textContent = skipPct() + '% · ' + fmt(Math.floor(lineUse() / 100 * skipPct())) + ' m'; } catch(e){} };
  // Ghost Lure: choose which fish your hook ignores on the way down (up to what your upgrade allows)
  const ghostBox = el('div', {display:'none', alignItems:'center', gap:'4px', background:'rgba(0,0,0,.35)', borderRadius:'999px', padding:'4px 8px', font:'700 13px '+A.font, color:'#e8f4ec', flexWrap:'wrap'});
  bar.appendChild(ghostBox);
  const drawGhost = () => { ghostBox.innerHTML = ''; ghostBox.appendChild(el('span', {padding:'0 4px'}, '👻 Ignore')); const mx = Math.min(3, UL('ghost')), cur = ghostTier();
    ['Off', 'Common', '≤ Uncommon', '≤ Rare'].slice(0, mx + 1).forEach((n, k) => { const b = mk(n, () => { G.ghostSel = k; save(); drawGhost(); }, cur == k ? '#D5F367' : 'transparent', cur == k ? '#015640' : '#e8f4ec'); b.style.padding = '4px 9px'; b.style.fontSize = '12px'; if (cur != k) b.style.border = '1.5px solid rgba(232,244,236,.35)'; ghostBox.appendChild(b); }); };
  function refreshBar(){ const dive = st == 'play' && (phase == 'drop' || phase == 'reel' || skyPh() || (phase[0] == 'p' && phase.length > 1 && phase[1] == phase[1].toUpperCase())); [bUp, bSpot, bPearl, bMix, bBoat, bSky].forEach(b => b.style.display = dive ? 'none' : ''); [bSpot, bPearl, bMix].forEach(b => { if (inSky()) b.style.display = 'none'; }); if (inPlanet()) [bPearl, bMix, bBoat].forEach(b => b.style.display = 'none');
    bSky.textContent = G.fmode == 'sea' ? '☁️ Sky fishing' : G.fmode == 'sky' ? '🎣 Fishing Planet' : '🌊 Fish the sea'; bUp.textContent = inPlanet() ? '🛒 Tackle Shop' : inSky() ? '🎈 Sky Upgrades' : '🛒 Upgrades'; bBook.textContent = inPlanet() ? '🏆 Trophies' : inSky() ? '🐦 Sky Book' : '📖 Fish Book'; bSpot.textContent = inPlanet() ? '🗺 Waters' : '🗺 Spots';
    bReel.style.display = st == 'play' && (phase == 'drop' || phase == 'skyup' || phase == 'pWait') ? '' : 'none'; bReel.textContent = phase == 'pWait' ? '⏫ Reel in · Q' : phase == 'skyup' ? '⏬ Come down now · Q' : '⏫ Come up now · Q'; bSlow.style.display = dive && !inPlanet() ? '' : 'none'; if (!dive) slowHeld = false;
    [sinkSl, reelSl, depCtl].forEach(o => { o.box.style.display = dive || inSky() || inPlanet() ? 'none' : 'flex'; o.show(); }); [sDepCtl, sUpCtl, sDownCtl].forEach(o => { o.box.style.display = dive || !inSky() ? 'none' : 'flex'; o.show(); });
    ghostBox.style.display = UL('ghost') > 0 && !dive && !inSky() && !inPlanet() ? 'flex' : 'none'; if (UL('ghost') > 0) drawGhost();
    const sm = skipMax(); skipBox.style.display = sm > 0 && !dive && !inSky() && !inPlanet() ? 'flex' : 'none'; if (sm > 0) { skipIn.max = sm; skipIn.value = skipPct(); skipTx.textContent = skipPct() + '% · ' + fmt(Math.floor(lineUse() / 100 * skipPct())) + ' m'; } }
  function closePanel(){ if (panel) { panel.remove(); panel = null; } armPearl = false; try { refreshBar(); } catch(e){} }
  let bookJump = false;
  function openPanel(tab){ bookJump = tab == 'book'; if (st == 'play' && (phase == 'drop' || phase == 'reel' || skyPh())) return; panelTab = tab; closePanel();
    panel = el('div', {position:'absolute', left:((W - 660)/2)+'px', top:0, width:'660px', height:H+'px', background:'rgba(6,30,44,.97)', borderRadius:'12px', zIndex:5, color:'#fff', display:'flex', flexDirection:'column', boxSizing:'border-box', padding:'12px'});
    panel.addEventListener('pointerdown', e => e.stopPropagation()); wrap.appendChild(panel); drawPanel(); }
  function drawPanel(){ if (!panel) return; const keep = panel.querySelector('.fl-body'), sc = keep ? keep.scrollTop : 0; panel.innerHTML = '';
    const top = el('div', {display:'flex', gap:'6px', alignItems:'center', marginBottom:'8px', flexWrap:'wrap'}); panel.appendChild(top);
    (inPlanet() ? [['pshop','🛒 Tackle Shop'],['plakes','🗺 Waters'],['pbook','🏆 Trophies']] : inSky() ? [['sup','🎈 Sky Upgrades'],['sbook','🐦 Sky Book'],['boat','⛵ Boat']] : [['up','🛒 Upgrades'],['spot','🗺 Spots'],['boat','⛵ Boat'],['mix','🎯 Mix'],['book','📖 Book'],['pearl','🦪 Pearls']]).forEach(([k, n]) => { const b = mk(n, () => { panelTab = k; armPearl = false; bookJump = k == 'book'; drawPanel(); }, panelTab == k ? '#D5F367' : 'rgba(255,255,255,.12)', panelTab == k ? '#015640' : '#fff'); b.style.padding = '6px 10px'; top.appendChild(b); });
    const x = mk('✕', closePanel, 'rgba(255,255,255,.15)'); x.style.marginLeft = 'auto'; top.appendChild(x);
    panel.appendChild(el('div', {font:'800 18px '+A.font, color:['sup', 'sbook'].includes(panelTab) ? '#bfe9ff' : ['pshop', 'plakes', 'pbook'].includes(panelTab) ? '#7fe08a' : '#F9BF01', margin:'2px 0 8px'}, ['sup', 'sbook'].includes(panelTab) ? '🪶 ' + fmt(SG.feathers) + ' feathers' : ['pshop', 'plakes', 'pbook'].includes(panelTab) ? '💵 ' + fmt(PG.bucks) + ' bucks' : '🪙 ' + fmt(G.coins) + ' coins'));
    const body = el('div', {overflowY:'auto', flex:'1', display:'flex', flexDirection:'column', gap:'6px'}); body.className = 'fl-body'; panel.appendChild(body);
    const row = () => { const r = el('div', {display:'flex', alignItems:'center', gap:'8px', background:'rgba(255,255,255,.07)', borderRadius:'10px', padding:'8px 10px'}); body.appendChild(r); return r; };
    const pic = (r, id, px) => { const e = FA.pic(id, px || 40); if (e) r.appendChild(e); }, headPic = (hd, id) => { const e = FA.pic(id, 26); if (e) { e.style.marginRight = '7px'; hd.insertBefore(e, hd.firstChild); } return hd; };
    if (panelTab == 'up') { const nd = flNeed(G.flv | 0), r = row(), info = el('div', {flex:'1', minWidth:0}); info.appendChild(el('div', {font:'700 14px '+A.font, color:'#F9BF01'}, '⭐ Fisher Level ' + (G.flv | 0))); info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, 'Land fish to level up (rarer fish give more). Every level your line reaches 6% further, on top of the upgrades: now ×' + flvM().toFixed(2) + '. Next level: ' + fmt(G.fxp || 0) + ' / ' + fmt(nd) + ' xp')); r.appendChild(info); }   /* 29z */
    if (panelTab == 'up') UP.forEach(u => { const L = UL(u.k), maxed = u.max != null && L >= u.max, cst = cost(u, L), r = row(); pic(r, u.k);
      const info = el('div', {flex:'1', minWidth:0}); info.appendChild(el('div', {font:'700 14px '+A.font}, u.n + ' · Lv ' + L)); info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, u.d(L))); r.appendChild(info);
      if (maxed) { r.appendChild(el('div', {font:'700 12px '+A.font, color:'#D5F367'}, 'MAX')); return; }
      const can = G.coins >= cst, b1 = mk('🪙 ' + fmt(cst), () => buy(u, 1), can ? '#00B451' : 'rgba(255,255,255,.12)'); b1.style.opacity = can ? 1 : .55; r.appendChild(b1);
      const bm = mk('Max', () => buy(u, 999), can ? '#007a37' : 'rgba(255,255,255,.08)'); bm.style.opacity = can ? 1 : .45; bm.style.padding = '8px 9px'; r.appendChild(bm); });
    if (panelTab == 'sup') SUP.forEach(u => { const L = SUL(u.k), maxed = u.max != null && L >= u.max, cst = scost(u, L), r = row(); pic(r, u.k);
      const info = el('div', {flex:'1', minWidth:0}); info.appendChild(el('div', {font:'700 14px '+A.font}, u.n + ' · Lv ' + L)); info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, u.d(L))); r.appendChild(info);
      if (maxed) { r.appendChild(el('div', {font:'700 12px '+A.font, color:'#D5F367'}, 'MAX')); return; }
      const can = SG.feathers >= cst, b1 = mk('🪶 ' + fmt(cst), () => sbuy(u, 1), can ? '#3f8fd8' : 'rgba(255,255,255,.12)'); b1.style.opacity = can ? 1 : .55; r.appendChild(b1);
      const bm = mk('Max', () => sbuy(u, 999), can ? '#1d6fb8' : 'rgba(255,255,255,.08)'); bm.style.opacity = can ? 1 : .45; bm.style.padding = '8px 9px'; r.appendChild(bm); });
    if (panelTab == 'sbook') { const b = book(), found = SKYALL.filter(f => b[f.k]).length;
      body.appendChild(el('div', {font:'600 13px '+A.font, color:'#bfe9ff'}, found + ' of ' + SKYALL.length + ' found · Sky Book bonus ×' + skyBookBonus().toFixed(2) + ' feathers (+3% per full sky, +25% for all of them)'));
      SKY.forEach((zr, z) => { const r = row(); r.style.flexWrap = 'wrap'; r.style.gap = '4px'; r.appendChild(headPic(el('div', {width:'100%', font:'600 11px '+A.font, color:z == SKYZ.length - 1 ? '#ff9ad5' : '#8fb9c9'}, SKYZ[z].n + ' · ' + fmt(SKYZ[z].a) + ' m up'), 's' + z));
        zr.forEach(f => { const n = b[f.k] || 0, cell = el('div', {flex:'1 1 45%', display:'flex', alignItems:'center', gap:'6px', font:'600 12px '+A.font, color:n ? RC[f.r] : '#5d7d8a'});
          if (n) { const im = el('img', {width:'46px', height:'30px', flexShrink:0}); im.src = fishIcon(f); cell.appendChild(im); } else cell.appendChild(el('div', {width:'46px', height:'30px', flexShrink:0, borderRadius:'8px', background:'rgba(255,255,255,.06)', textAlign:'center', lineHeight:'30px'}, '?'));
          cell.appendChild(el('span', {}, n ? f.n + ' ×' + n : '??? (' + RN[f.r] + ')')); r.appendChild(cell); }); });
      const rb = row(), nB = b[BIRDMAX.k] || 0, okB = allSkyCaught(); rb.appendChild(el('div', {font:'800 14px '+A.font, color:nB ? RC[9] : '#ff9ad5'}, nB ? '🐦 BIRD!! ×' + nB + ' · the biggest bird in the world' : '🐦 ??? · BIRD!! lives in the Bwird Zone (' + fmt(SKYZ[SKYZ.length - 1].a) + ' m up). ' + (okB ? 'You have every other sky creature, so it can appear now (10 times a second, 0.00000000000000000000001%).' : 'It only appears once every other sky creature is in your Sky Book.'))); }
    if (panelTab == 'pshop') { body.appendChild(el('div', {font:'800 15px '+A.font, color:'#7fe08a'}, '🎣 Gear'));
      PUP.forEach(u => { const L = PUL(u.k), maxed = u.max != null && L >= u.max, cst = scost(u, L), r = row(); pic(r, u.k); const info = el('div', {flex:'1', minWidth:0}); info.appendChild(el('div', {font:'700 14px '+A.font}, u.n + ' · Lv ' + L)); info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, u.d(L))); r.appendChild(info);
        if (maxed) { r.appendChild(el('div', {font:'700 12px '+A.font, color:'#D5F367'}, 'MAX')); return; } const can = PG.bucks >= cst, b1 = mk('💵 ' + fmt(cst), () => { if (PG.bucks < cst) { A.sfx('bad'); return; } PG.bucks -= cst; PG.upg[u.k] = L + 1; A.sfx('coin'); save(); drawPanel(); }, can ? '#00B451' : 'rgba(255,255,255,.12)'); b1.style.opacity = can ? 1 : .55; r.appendChild(b1); });
      body.appendChild(el('div', {font:'800 15px '+A.font, color:'#7fe08a', marginTop:'6px'}, '🪱 Bait (different fish like different bait)'));
      PBAITS.forEach(bt => { const r = row(), have = PG.baits[bt.k], on = PG.bait == bt.k, who = PFISH.filter(f => f.baits.includes(bt.k)).map(f => f.n); pic(r, 'b-' + bt.k);
        const info = el('div', {flex:'1', minWidth:0}); info.appendChild(el('div', {font:'700 14px '+A.font, color:on ? '#D5F367' : '#fff'}, bt.n + (on ? ' · on your hook' : ''))); info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, 'Good for: ' + who.slice(0, 6).join(', ') + (who.length > 6 ? '…' : ''))); r.appendChild(info);
        if (on) return; if (have) { r.appendChild(mk('Use', () => { PG.bait = bt.k; save(); drawPanel(); })); return; }
        const can = PG.bucks >= bt.cost, b = mk('💵 ' + fmt(bt.cost), () => { if (PG.bucks < bt.cost) { A.sfx('bad'); return; } PG.bucks -= bt.cost; PG.baits[bt.k] = 1; PG.bait = bt.k; A.sfx('coin'); save(); drawPanel(); }, can ? '#00B451' : 'rgba(255,255,255,.12)'); b.style.opacity = can ? 1 : .55; r.appendChild(b); }); }
    if (panelTab == 'plakes') PLAKES.forEach(Lk => { const r = row(), have = PG.lakes[Lk.k], here = PG.lake == Lk.k, who = PFISH.filter(f => f.lakes.includes(Lk.k)).map(f => f.n); pic(r, Lk.k, 54); const info = el('div', {flex:'1', minWidth:0});
      info.appendChild(el('div', {font:'700 14px '+A.font, color:here ? '#D5F367' : '#fff'}, Lk.n + (here ? ' · you are here' : ''))); info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, 'Fish worth ×' + Lk.mult + ' · ' + who.join(', '))); r.appendChild(info);
      if (here) return; if (have) { r.appendChild(mk('Fish here', () => { PG.lake = Lk.k; save(); closePanel(); say('Welcome to ' + Lk.n + '!', 2); })); return; }
      const can = PG.bucks >= Lk.cost, b = mk('💵 ' + fmt(Lk.cost), () => { if (PG.bucks < Lk.cost) { A.sfx('bad'); return; } PG.bucks -= Lk.cost; PG.lakes[Lk.k] = 1; PG.lake = Lk.k; A.sfx('win'); save(); closePanel(); say('New water: ' + Lk.n + '!', 2.5); }, can ? '#00B451' : 'rgba(255,255,255,.12)'); b.style.opacity = can ? 1 : .55; r.appendChild(b); });
    if (panelTab == 'pbook') { body.appendChild(el('div', {font:'600 13px '+A.font, color:'#7fe08a'}, Object.keys(PG.rec).length + ' of ' + PFISH.length + ' species caught · ' + PFISH.filter(f => PG.rec[f.k] && PG.rec[f.k].trophy).length + ' trophies'));
      PFISH.forEach(f => { const rc = PG.rec[f.k], r = row(); if (rc) { const im = el('img', {width:'64px', height:'42px', flexShrink:0}); im.src = fishIcon(f); r.appendChild(im); } else r.appendChild(el('div', {width:'64px', height:'42px', flexShrink:0, borderRadius:'8px', background:'rgba(255,255,255,.06)', textAlign:'center', lineHeight:'42px'}, '?'));
        const info = el('div', {flex:'1', minWidth:0}); info.appendChild(el('div', {font:'700 14px '+A.font, color:rc ? (rc.trophy ? '#F9BF01' : '#fff') : '#5d7d8a'}, (rc ? f.n : '???') + (rc && rc.trophy ? ' 🏆' : '')));
        info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, rc ? 'Caught ' + rc.n + ' · best ' + rc.best + ' kg · trophy at ' + f.troph + ' kg' : 'Lives in: ' + f.lakes.map(k => (PLAKES.find(L => L.k == k) || {}).n).join(', ') + ' · bites: ' + f.baits.map(k => (PBAITS.find(b => b.k == k) || {}).n).join(' '))); r.appendChild(info); }); }
    if (panelTab == 'boat') { const cur = G.boat || 0;
      body.appendChild(el('div', {font:'600 13px '+A.font, lineHeight:1.4, color:'#cfe3ec'}, 'Upgrade your boat one step at a time. Every boat keeps the bonuses shown, works for sea AND sky fishing, and looks different on the water.'));
      BOATS.forEach((T, i) => { const r = row(), im = el('img', {width:'96px', height:'84px', flexShrink:0}); im.src = boatIcon(i); r.appendChild(im); const info = el('div', {flex:'1', minWidth:0});
        info.appendChild(el('div', {font:'700 14px '+A.font, color:i == cur ? '#D5F367' : '#fff'}, T.n + (i == cur ? ' · your boat' : '')));
        info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, (i ? '+' + T.hook + ' hook space · coins ×' + T.coin + (T.sky > 1 ? ' · sky creatures worth ×' + T.sky : '') : 'Where every angler starts.'))); r.appendChild(info);
        if (i <= cur) { r.appendChild(el('div', {font:'700 12px '+A.font, color:'#D5F367'}, i == cur ? 'SAILING' : 'OWNED')); return; }
        if (i > cur + 1) { r.appendChild(el('div', {font:'700 12px '+A.font, color:'#8fb9c9'}, '🔒 buy the one above first')); return; }
        const can = G.coins >= T.cost, b = mk('🪙 ' + fmt(T.cost), () => { if (G.coins < T.cost) return; G.coins -= T.cost; G.boat = i; save(); A.sfx('win'); say('⛵ New boat: ' + T.n + '!', 2.5); drawPanel(); refreshBar(); }, can ? '#00B451' : 'rgba(255,255,255,.12)'); b.style.opacity = can ? 1 : .55; r.appendChild(b); }); }
    if (panelTab == 'spot') LOCS.forEach(L => { const r = row(), have = G.locs[L.k], here = G.loc == L.k; pic(r, L.k, 54); const info = el('div', {flex:'1'});
      info.appendChild(el('div', {font:'700 14px '+A.font}, L.n + (here ? ' · you are here' : ''))); info.appendChild(el('div', {font:'500 12px '+A.font, color:'#b9d9e6'}, 'Fish worth ×' + fmt(L.mult) + ' · ' + ([].concat(...FISH[L.k]).length + SPEC[L.k].length) + ' new fish for your book' + (L.k == 'fwish' ? ' · 🌍 home of FISH!!' : ''))); r.appendChild(info);
      if (here) return; if (have) { r.appendChild(mk('Go fish here', () => { G.loc = L.k; save(); closePanel(); say('Welcome to ' + L.n + '!', 2); })); return; }
      // Fwish Zone: free, but only once every fish from every other spot is in your Fish Book (Godly, DANG and OH DANG!!!! included)
      if (L.needAll) { const need = LOCS.filter(o => o.k != L.k).map(o => [].concat(...FISH[o.k]).concat(SPEC[o.k])).flat(), got = need.filter(f => book()[f.k]).length, ok = got >= need.length;
        info.appendChild(el('div', {font:'700 12px '+A.font, color:ok ? '#D5F367' : '#ffb3ab', marginTop:'2px'}, ok ? 'Every other fish caught · the Fwish Zone is open to you!' : '🔒 Catch every fish in every other spot first: ' + got + ' / ' + need.length));
        const b = mk(ok ? '🌍 Unlock · free' : '🔒 ' + got + '/' + need.length, () => { if (!ok) { A.sfx('bad'); return; } G.locs[L.k] = 1; G.loc = L.k; save(); A.sfx('win'); closePanel(); say('Welcome to the Fwish Zone! FISH!! lives here…', 3); }, ok ? '#00B451' : 'rgba(255,255,255,.12)'); b.style.opacity = ok ? 1 : .55; r.appendChild(b); return; }
      const can = G.coins >= L.cost, b = mk('🪙 ' + fmt(L.cost), () => { if (G.coins < L.cost) return; G.coins -= L.cost; G.locs[L.k] = 1; G.loc = L.k; save(); A.sfx('win'); closePanel(); say('New spot: ' + L.n + '!', 2.5); }, can ? '#00B451' : 'rgba(255,255,255,.12)'); b.style.opacity = can ? 1 : .55; r.appendChild(b); });
    if (panelTab == 'book') { const b = book(), found = ALL.filter(f => b[f.k]).length;
      body.appendChild(el('div', {font:'600 13px '+A.font, color:'#D5F367'}, found + ' of ' + ALL.length + ' found · Book bonus ×' + bookBonus().toFixed(2) + ' coins (+3% per full zone, +25% per full spot)'));
      LOCS.forEach(L => { const hd2 = el('div', {font:'800 15px '+A.font, marginTop:'6px', color:L.k == G.loc ? '#D5F367' : '#ffffff'}, L.n + (G.locs[L.k] ? '' : ' 🔒') + (L.k == G.loc ? ' · you are here' : '')); hd2.dataset.loc = L.k; body.appendChild(hd2);
        FISH[L.k].concat([SPEC[L.k]]).forEach((zr, z) => { const r = row(); r.style.flexWrap = 'wrap'; r.style.gap = '4px'; r.appendChild(headPic(el('div', {width:'100%', font:'600 11px '+A.font, color:z < 8 ? '#8fb9c9' : '#ff9b9b'}, z < 8 ? ZONES[z].n + ' · ' + ZONES[z].d + ' m+' : (L.k == 'fwish' ? '✨ Godly · 🔥 DANG · 🌈 OH DANG!!!! · 🌍 FISH!!' : '✨ Godly (5,000 m+) · 🔥 DANG (10,000 m+) · 🌈 OH DANG!!!! (deeper = likelier)')), z < 8 ? 'z' + z : L.k));
          zr.forEach(f => { const n = b[f.k] || 0, cell = el('div', {flex:'1 1 45%', display:'flex', alignItems:'center', gap:'6px', font:'600 12px '+A.font, color:n ? RC[f.r] : '#5d7d8a'}); if (n) { const im = el('img', {width:'46px', height:'30px', flexShrink:0}); im.src = fishIcon(f); cell.appendChild(im); } else cell.appendChild(el('div', {width:'46px', height:'30px', flexShrink:0, borderRadius:'8px', background:'rgba(255,255,255,.06)', textAlign:'center', lineHeight:'30px'}, '?')); cell.appendChild(el('span', {}, n ? f.n + ' ×' + n : '??? (' + RN[f.r] + ')')); r.appendChild(cell); }); }); });
      body.appendChild(el('div', {font:'800 15px '+A.font, marginTop:'6px'}, '🌌 Deep layer guardians (every spot)'));
      for (let q = 0; q < GUARD.length; q += 2) { const r = row(); r.style.flexWrap = 'wrap'; r.style.gap = '4px'; GUARD.slice(q, q + 2).forEach(f => { const n = b[f.k] || 0, cell = el('div', {flex:'1 1 45%', display:'flex', alignItems:'center', gap:'6px', font:'600 12px '+A.font, color:n ? RC[f.r] : '#5d7d8a'}); pic(cell, 'l' + f.guard, 30);
          if (n) { const im = el('img', {width:'46px', height:'30px', flexShrink:0}); im.src = fishIcon(f); cell.appendChild(im); } else cell.appendChild(el('div', {width:'46px', height:'30px', flexShrink:0, borderRadius:'8px', background:'rgba(255,255,255,.06)', textAlign:'center', lineHeight:'30px'}, '?'));
          cell.appendChild(el('span', {}, n ? f.n + ' ×' + n + ' · ' + RN[f.r] : '??? (' + RN[f.r] + ') · ' + LAYERS[f.guard].n + ' (' + fmt(LAYERS[f.guard].d) + ' m+)')); r.appendChild(cell); }); }
      body.appendChild(el('div', {font:'800 15px '+A.font, marginTop:'6px', color:RC[15]}, '🤫 Secret fish (1 hiding in every spot · about 1 in 5,000 fish)'));
      { const r = row(); r.style.flexWrap = 'wrap'; r.style.gap = '4px'; Object.values(SECRET).forEach(f => { const n = b[f.k] || 0, cell = el('div', {flex:'1 1 30%', display:'flex', alignItems:'center', gap:'6px', font:'600 12px '+A.font, color:n ? RC[15] : '#5d7d8a'});
          if (n) { const im = el('img', {width:'46px', height:'30px', flexShrink:0}); im.src = fishIcon(f); cell.appendChild(im); } cell.appendChild(el('span', {}, n ? f.n + ' ×' + n : '??? · ' + (LOCS.find(L => L.k == f.loc) || {}).n)); r.appendChild(cell); }); }
      const r = row(); [BOOT, CHEST].forEach(f => { const cell = el('div', {flex:'1', display:'flex', alignItems:'center', gap:'6px', font:'600 12px '+A.font, color:b[f.k] ? RC[f.r] : '#5d7d8a'}); if (b[f.k]) { const im = el('img', {width:'46px', height:'30px'}); im.src = fishIcon(f); cell.appendChild(im); } cell.appendChild(el('span', {}, b[f.k] ? f.n + ' ×' + b[f.k] : '??? (' + RN[f.r] + ')')); r.appendChild(cell); }); }
    if (panelTab == 'mix') { const deep = Math.max(30, lineM(UL('line'))), WH = ['up to 250 m', 'up to 2,000 m', 'everywhere', 'everywhere', '250 m+', '2,000 m+', '5,000 m+', '10,000 m+'];
      const cur = mixOn() ? G.mix.slice() : null, vals = cur || [60, 30, 12, 5, 2, 1, 0, 0];
      body.appendChild(el('div', {font:'600 13px '+A.font, lineHeight:1.4, color:'#cfe3ec'}, 'Choose what your bait attracts. Higher numbers = more of that rarity. Aiming for rarer fish means fewer fish in the water, so pick your mix to fit your hook.'));
      const info = el('div', {font:'800 14px '+A.font, color:'#D5F367'}); body.appendChild(info);
      const shareTx = [];
      const upd = () => { const v = mixOn() ? G.mix : null, tot = v ? v.reduce((a, b) => a + b, 0) : 0; shareTx.forEach((tx, r) => { tx.textContent = v ? Math.round(100 * v[r] / Math.max(1, tot)) + '%' : 'natural'; });
        info.textContent = (mixOn() ? '🎯 Your mix' : '🌊 Natural mix') + ' · fish in the water at ' + fmt(deep) + ' m: ' + Math.round(density(deep) * 100) + '% of normal'; };
      for (let r = 0; r < MIXN; r++) { const rw = row(); rw.style.gap = '10px';
        const lab = el('div', {width:'92px', font:'800 13px '+A.font, color:RC[r]}, RN[r]); lab.appendChild(el('div', {font:'500 10px '+A.font, color:'#8fb9c9'}, WH[r]));
        const sl = el('input', {flex:'1', accentColor:RC[r]}); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.step = 1; sl.value = vals[r];
        const tx = el('div', {width:'52px', textAlign:'right', font:'800 13px '+A.font}); shareTx[r] = tx;
        sl.addEventListener('input', () => { if (!mixOn()) G.mix = vals.slice(); G.mix[r] = +sl.value; upd(); }); sl.addEventListener('change', () => save());
        rw.appendChild(lab); rw.appendChild(sl); rw.appendChild(tx); }
      const pr = el('div', {display:'flex', gap:'6px', flexWrap:'wrap', marginTop:'4px'}); body.appendChild(pr);
      [['🌊 Natural', null], ['🐟 Lots of fish', [100, 50, 10, 2, 0, 0, 0, 0]], ['💎 Rare hunter', [0, 5, 30, 40, 30, 20, 10, 5]], ['✨ Godly hunt', [0, 0, 0, 10, 20, 20, 100, 20]], ['🔥 DANG or bust', [0, 0, 0, 0, 0, 0, 0, 100]]].forEach(([n, v]) => pr.appendChild(mk(n, () => { G.mix = v ? v.slice() : null; save(); drawPanel(); }, 'rgba(255,255,255,.12)')));
      body.appendChild(el('div', {font:'500 11px '+A.font, color:'#8fb9c9', marginTop:'6px'}, 'Only rarities that live at your depth can show up — if none of your picks live there, you get the natural mix. Treasure chests and golden fish are not affected.'));
      upd(); }
    if (panelTab == 'pearl') { const n = pearlsFor(), ok = n >= 1 && (G.best||0) >= 250;
      body.appendChild(el('div', {font:'600 14px '+A.font, lineHeight:1.4}, '🦪 You have ' + G.pearls + ' pearl' + (G.pearls == 1 ? '' : 's') + '. Each pearl makes every fish worth +10% and your line 10% longer, forever (now ×' + pearlM().toFixed(1) + ').'));
      body.appendChild(el('div', {font:'500 13px '+A.font, color:'#b9d9e6', lineHeight:1.4}, 'A Pearl Dive starts your fishing over: coins, upgrades and spots go back to the start. You keep your pearls, your Fish Book, your tickets and Workshop upgrades. Pearls come from coins earned since your last Pearl Dive, and you must have reached 250 m.'));
      body.appendChild(el('div', {font:'700 14px '+A.font, color:'#D5F367'}, 'Coins this run: ' + fmt(G.run) + ' · deepest this run: ' + fmt(G.best||0) + ' m → ' + n + ' pearl' + (n == 1 ? '' : 's')));
      if (ok) body.appendChild(mk(armPearl ? 'YES · Pearl Dive for ' + n + ' 🦪' : 'Pearl Dive for ' + n + ' 🦪', () => { if (!armPearl) { armPearl = true; drawPanel(); return; } pearlDive(); }, armPearl ? '#FF4539' : '#E9B9F7', '#121313'));
      else body.appendChild(el('div', {font:'600 13px '+A.font, color:'#ffb3ab'}, (G.best||0) < 250 ? 'Reach 250 m first.' : 'Earn more coins first (100K coins = 1 pearl).'));
      body.appendChild(el('div', {font:'500 12px '+A.font, color:'#8fb9c9', marginTop:'8px'}, 'All-time: ' + fmt(G.tot) + ' coins · ' + fmt(G.caught) + ' fish · ' + fmt(G.dives) + ' dives · deepest ever ' + fmt(G.deepest||0) + ' m')); }
    const nb = panel.querySelector('.fl-body'); if (nb) nb.scrollTop = sc;
    // the Fish Book opens at the spot you're fishing in
    if (nb && panelTab == 'book' && bookJump) { bookJump = false; const hdr = nb.querySelector('[data-loc="' + G.loc + '"]'); if (hdr) nb.scrollTop = hdr.offsetTop - nb.offsetTop - 8; } }
  const buy = (u, n) => { let k = 0; while (k < n && (u.max == null || UL(u.k) < u.max) && G.coins >= cost(u, UL(u.k))) { G.coins -= cost(u, UL(u.k)); G.upg[u.k] = UL(u.k) + 1; k++; }
    if (k) { A.sfx('coin'); save(); refreshBar(); } else A.sfx('bad'); drawPanel(); };
  const pearlsFor = () => G.run < 1e5 ? 0 : Math.floor(Math.min(1e300, Math.sqrt(G.run / 1e5)));   /* 30u (Q176, Jonah): no billion-coin limit, the square root all the way */
  const pearlDive = () => { const n = pearlsFor(); if (n < 1) return; G.pearls += n; G.coins = 0; G.upg = {}; G.locs = {lake:1}; G.loc = 'lake'; G.run = 0; G.best = 0; save(); A.sfx('win'); closePanel(); say('+' + n + ' pearl' + (n == 1 ? '' : 's') + '! Fish are worth ×' + pearlM().toFixed(1) + ' now', 3); stat(api,'fishPearls',G.pearls,'max'); };

  // ---------- drawing ----------
  const mixHex = (a, b, k) => { const p = s => s[0] == '#' ? [1,3,5].map(i => parseInt(s.slice(i, i+2), 16)) : (s.match(/\d+/g) || [0,0,0]).slice(0, 3).map(Number); const A1 = p(a), B1 = p(b); return 'rgb(' + A1.map((v, i) => Math.round(v + (B1[i]-v)*k)).join(',') + ')'; };
  const dark = d => Math.min(.94, Math.log(1 + d/25) / Math.log(1 + 2500/25)) * (1 - .07*UL('clear'));
  const sy = d => SURF + (d - camD) * PXM;
  /* ART 5: house style for fish, birds and predators — original drawLook/drawBird drawn through A.charAnim (breathing + soft outline);
     only the first 12 creatures each frame get the outline buffer (rest + low effects: plain); glowing rare fish keep their glow and skip the outline */
  let artT = -1, artN = 0;
  const styl = (s, glow, fn) => { if (artT !== t) { artT = t; artN = 0; } const g1 = g;
    A.charAnim(g1, 0, 0, {seed:s*.37, box:[-s*2, -s*1.5, s*3.6, s*3], feet:s*.6, fast:1, plain:low() || artN++ >= 12, noOutline:glow}, t, g2 => { if (glow) { g2.shadowColor = g1.shadowColor; g2.shadowBlur = g1.shadowBlur; } g = g2; try { fn(); } finally { g = g1; } }); };
  const drawFish = (o, x, y) => { const f = o.f, s = f.s, dir = o.vx < 0 ? -1 : 1; g.save(); g.translate(x, y); g.scale(dir, 1);
    if ((f.junk || f.chest) && FA.ready(f)) { FA.draw(g, f, f.chest ? 14 : 12, 0, false, true, t); g.restore(); return; }
    if (f.junk) { g.fillStyle = f.col; rr(g, -9, -10, 10, 16, 3); g.fill(); rr(g, -9, 2, 20, 8, 3); g.fill(); g.restore(); return; }
    if (f.bird) { if (f.special == 'birdmax') { const hh = (t*140) % 360; f.look.col = 'hsl(' + hh + ',95%,60%)'; f.look.dark = 'hsl(' + ((hh + 180) % 360) + ',95%,45%)';
        for (let k = 0; k < 5; k++) { g.strokeStyle = 'hsla(' + ((t*200 + k*72) % 360) + ',95%,60%,.8)'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, s*1.25 + k*14 + Math.sin(t*3 + k)*8, s*.8 + k*10, 0, 0, TAU); g.stroke(); }
        g.save(); g.scale(o.vx < 0 ? -1 : 1, 1); g.font = '900 48px ' + A.font; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#121313'; g.strokeText('BIRD!!', 0, -s*.8); g.fillStyle = 'hsl(' + ((t*300) % 360) + ',95%,70%)'; A.FT(g, 'BIRD!!', 0, -s*.8); g.restore(); }
      else if (inSky() && SUL('ssonar') >= 2 && !book()[f.k] && !low()) { g.shadowColor = '#ffffff'; g.shadowBlur = 14 + 8*Math.sin(t*8); }
      if (!FA.draw(g, f, s, o.ph, o.gold, false, t)) styl(s, g.shadowBlur > 0, () => drawBird(f, s, o.ph)); g.shadowBlur = 0; g.restore(); return; }
    if (f.chest) { g.fillStyle = '#8D5B1D'; rr(g, -14, -9, 28, 18, 3); g.fill(); g.fillStyle = '#F9BF01'; g.fillRect(-14, -2, 28, 3); g.fillRect(-2, -4, 4, 7); if (!low()) { g.fillStyle = 'rgba(255,233,120,' + (.4 + .3*Math.sin(t*4 + o.ph)) + ')'; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill(); } g.restore(); return; }
    if ((f.r >= 3 || o.gold) && !low()) { g.shadowColor = o.gold ? '#FFD700' : f.look.acc; g.shadowBlur = f.r >= 4 ? 16 : 10; }
    if (FA.ready(f)) drawLook(f, s, o.ph, o.gold, low()); else styl(s, g.shadowBlur > 0, () => drawLook(f, s, o.ph, o.gold, low())); g.shadowBlur = 0;
    if (f.look && f.look.rainbow) { const hh = (t*140) % 360; f.look.col = 'hsl(' + hh + ',95%,60%)'; f.look.acc = 'hsl(' + ((hh + 180) % 360) + ',95%,60%)'; }
    if (f.special == 'fishmax') { for (let k = 0; k < 5; k++) { g.strokeStyle = 'hsla(' + ((t*200 + k*72) % 360) + ',95%,60%,.8)'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, s*1.25 + k*14 + Math.sin(t*3 + k)*8, s*.8 + k*10, 0, 0, TAU); g.stroke(); }
      g.save(); g.scale(o.vx < 0 ? -1 : 1, 1); g.font = '900 48px ' + A.font; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#121313'; g.strokeText('FISH!!', 0, -s*.75); g.fillStyle = 'hsl(' + ((t*300) % 360) + ',95%,70%)'; A.FT(g, 'FISH!!', 0, -s*.75); g.restore(); }
    if (f.special == 'ohdang' && !low()) { for (let k = 0; k < 3; k++) { g.strokeStyle = 'hsla(' + ((t*200 + k*120) % 360) + ',95%,60%,.75)'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, s*1.4 + k*10 + Math.sin(t*4 + k)*5, s*.9 + k*8, 0, 0, TAU); g.stroke(); }
      g.save(); g.scale(o.vx < 0 ? -1 : 1, 1); g.font = '900 22px ' + A.font; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#121313'; g.strokeText('OH DANG!!!!', 0, -s*1.3); g.fillStyle = 'hsl(' + ((t*240) % 360) + ',95%,65%)'; A.FT(g, 'OH DANG!!!!', 0, -s*1.3); g.restore(); }
    if (f.special && f.special != 'ohdang' && f.special != 'fishmax' && !low()) { const pu = .5 + .5*Math.sin(t*5 + o.ph); g.strokeStyle = f.special == 'dang' ? 'rgba(255,40,40,' + (.4 + .5*pu) + ')' : 'rgba(125,249,255,' + (.35 + .4*pu) + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, s*1.5 + pu*4, s*.95 + pu*3, 0, 0, TAU); g.stroke();
      if (f.special == 'dang') { g.fillStyle = '#fff'; g.font = '900 ' + Math.round(s*.5) + 'px ' + A.font; g.textAlign = 'center'; g.save(); g.scale(o.vx < 0 ? -1 : 1, 1); A.FT(g, 'DANG!', 0, -s*1.05); g.restore(); } }
    if (f.r >= 4 && !low()) { g.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { const a = t*2 + k*2.1 + o.ph; g.globalAlpha = .5 + .5*Math.sin(t*6 + k); g.fillRect(Math.cos(a)*s*1.2, Math.sin(a)*s*.8, 2, 2); } g.globalAlpha = 1; }
    g.restore();
    // Sonar Lv 4: fish you haven't caught yet flash (3 times a second at most, so it's safe for eyes)
    if (UL('sonar') >= 4 && !f.junk && !book()[f.k] && !caught.some(c2 => c2.f.k == f.k)) { const on = Math.floor(t*6) % 2 == 0, R2 = s*1.6 + 6;
      g.save(); g.lineWidth = 4; g.strokeStyle = on ? '#ffff00' : '#ff2bd6'; g.shadowColor = g.strokeStyle; g.shadowBlur = low() ? 0 : 14; g.beginPath(); g.arc(x, y, R2, 0, TAU); g.stroke();
      g.fillStyle = on ? 'rgba(255,255,0,.22)' : 'rgba(255,43,214,.18)'; g.fill(); g.shadowBlur = 0;
      g.font = '900 12px ' + A.font; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#121313'; g.strokeText('NEW!', x, y - R2 - 4); g.fillStyle = on ? '#ffff00' : '#ff2bd6'; A.FT(g, 'NEW!', x, y - R2 - 4); g.restore(); }
    if (UL('sonar') >= 1 && f.i >= 2) { g.strokeStyle = RC[f.r]; g.lineWidth = 2; g.globalAlpha = .7; g.beginPath(); g.arc(x, y, s + 7, 0, TAU); g.stroke(); g.globalAlpha = 1; } };
  const drawJelly = (o, x, y) => { const p = Math.sin(t*3 + o.ph); { g.save(); g.translate(x, y + 4); g.scale(1 - p*.06, 1 + p*.08); const pd = FA.draw(g, JEL, 17, o.ph, false, true, t); g.restore(); if (pd) return; } g.fillStyle = 'rgba(255,120,200,.55)'; g.beginPath(); g.ellipse(x, y, 13 + p*2, 10 - p*1.5, 0, Math.PI, TAU); g.fill();
    g.strokeStyle = 'rgba(255,150,210,.6)'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i*5, y); g.quadraticCurveTo(x + i*5 + Math.sin(t*4 + i)*4, y + 10, x + i*5, y + 20 + p*3); g.stroke(); } };
  // ---------- scenery helpers ----------
  const nz = d => (Math.sin(d*.013) + Math.sin(d*.031 + 1.7) + Math.sin(d*.0071 + 4)) / 3;   // smooth noise by depth
  const wave = x => (Math.sin(x*.018 + t*1.6) * 3 + Math.sin(x*.047 - t*2.3) * 1.6) * (weather == 'storm' ? 3 : weather == 'rain' ? 1.6 : 1);
  const drawSky = (L, yS) => { const nk = 1 - daylight(), st = weather == 'storm' ? .55 : weather == 'rain' ? .3 : 0;
    const top = mixHex(mixHex(L.sky[0], '#0b1033', nk*.85), '#3a3f4a', st), bot = mixHex(mixHex(L.sky[1], '#2a2f5a', nk*.75), '#5a606a', st);
    const gr = g.createLinearGradient(0, yS - 260, 0, yS); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, Math.max(0, yS));
    if (nk > .45 || L.stars) { g.fillStyle = 'rgba(255,255,255,' + (L.stars ? .9 : (nk - .45)*1.6) + ')'; for (let i = 0; i < 60; i++) { const tw = .5 + .5*Math.sin(t*2 + i); g.globalAlpha = Math.min(1, tw + .2); g.fillRect((i*157) % W, yS - 40 - ((i*53) % 220), 2, 2); } g.globalAlpha = 1; }
    // sun by day, moon by night, travelling across the sky
    const a = dayT(), dayArc = a < .5, f2 = dayArc ? a / .5 : (a - .5) / .5, cx = W*(.08 + .84*f2), cy = yS - 60 - Math.sin(f2*Math.PI) * 150;
    if (dayArc) { if (!low()) { const sg = g.createRadialGradient(cx, cy, 10, cx, cy, 70); sg.addColorStop(0, 'rgba(255,240,180,.6)'); sg.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = sg; g.beginPath(); g.arc(cx, cy, 70, 0, TAU); g.fill(); }
      g.fillStyle = L.k == 'vent' ? '#ffb347' : '#fff3b0'; g.beginPath(); g.arc(cx, cy, 26, 0, TAU); g.fill(); }
    else { g.fillStyle = '#f4f1e0'; g.beginPath(); g.arc(cx, cy, 20, 0, TAU); g.fill(); g.fillStyle = top; g.beginPath(); g.arc(cx + 8, cy - 5, 17, 0, TAU); g.fill(); }
    // clouds
    for (let i = 0; i < 6; i++) { const x = ((i*230 + t*(6 + (i%3)*4)) % (W + 320)) - 160, y = yS - 170 + (i%3)*34 - (i%2)*20, k = .8 + (i%3)*.25;
      g.fillStyle = weather == 'storm' ? 'rgba(80,86,98,.92)' : weather == 'rain' ? 'rgba(170,176,186,.9)' : 'rgba(255,255,255,' + (.85 - nk*.5) + ')';
      g.beginPath(); g.ellipse(x, y, 46*k, 16*k, 0, 0, TAU); g.ellipse(x + 26*k, y - 10*k, 30*k, 18*k, 0, 0, TAU); g.ellipse(x - 24*k, y - 6*k, 26*k, 14*k, 0, 0, TAU); g.fill(); }
    // far hills, then a near island with trees
    g.fillStyle = mixHex(L.land, bot, .55); g.beginPath(); g.moveTo(0, yS); for (let x = 0; x <= W; x += 24) g.lineTo(x, yS - 34 - Math.sin(x*.009 + 1)*18 - Math.sin(x*.023)*8); g.lineTo(W, yS); g.fill();
    const near = mixHex(L.land, '#000000', nk*.5); g.fillStyle = near; g.beginPath(); g.moveTo(0, yS + 2); for (let x = 0; x <= 230; x += 10) g.lineTo(x, yS - 26 - Math.sin(x*.03)*8 - (230 - x)*.08); g.lineTo(260, yS + 2); g.fill();
    g.beginPath(); g.moveTo(W, yS + 2); for (let x = W; x >= W - 170; x -= 10) g.lineTo(x, yS - 18 - Math.sin(x*.05)*6 - (x - (W - 170))*.06); g.lineTo(W - 200, yS + 2); g.fill();
    if (!L.stars && L.k != 'vent') { for (let i = 0; i < 7; i++) { const tx2 = 30 + i*28, ty = yS - 30 - Math.sin(tx2*.03)*8 - (230 - tx2)*.08; g.fillStyle = L.snow ? '#e8f4ff' : mixHex('#2f6b3a', '#000000', nk*.5);
        g.beginPath(); g.moveTo(tx2, ty - 30 - (i%2)*8); g.lineTo(tx2 - 11, ty + 2); g.lineTo(tx2 + 11, ty + 2); g.fill(); g.fillStyle = '#5a3a1a'; g.fillRect(tx2 - 2, ty, 4, 6); } }
    if (L.k == 'vent') { g.fillStyle = '#3a2a2a'; g.beginPath(); g.moveTo(W - 160, yS); g.lineTo(W - 90, yS - 90); g.lineTo(W - 70, yS - 90); g.lineTo(W - 10, yS); g.fill(); g.fillStyle = 'rgba(255,120,40,' + (.6 + .3*Math.sin(t*3)) + ')'; g.beginPath(); g.ellipse(W - 80, yS - 92, 14, 6, 0, 0, TAU); g.fill(); }
    if (L.snow) { g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 60; i++) g.fillRect((i*61 + t*20*(1 + i%3)) % W, ((i*37 + t*30*(1 + i%2)) % 260) + yS - 260, 2, 2); }
    if (L.ember) { g.fillStyle = 'rgba(255,140,60,.8)'; for (let i = 0; i < 30; i++) g.fillRect((i*61 + Math.sin(t + i)*20 + W) % W, yS - ((i*37 + t*40) % 260), 2, 3); } };
  const drawBoat = (yS, To) => { const T = To || boatT(), bx = W/2, by = yS + (To ? 0 : wave(bx) - 4), tilt = To ? 0 : (wave(bx + 30) - wave(bx - 30)) / 60, sc = 1 + .08*Math.max(0, BOATS.indexOf(T)); g.save(); g.translate(bx, by); g.rotate(tilt); g.scale(sc, sc);   // better boats are bigger
    /* ART 5: the boat's still parts are an animated prop (HS.live, outline cached once per boat type); sails, flag, radar and sparkles move, so they're drawn live on their own; the fisher is a character (A.charAnim) */
    const tier = BOATS.indexOf(T); let poleTop = T.yacht ? -60 : -56;
    const pb = FA.boat(g, tier, 168, To ? 0 : t);   /* the pack's moving boat; the code boat is the fallback */
    // a sail behind the fisher
    if (!pb) { if (T.sail) { g.fillStyle = T.sail; g.beginPath(); g.moveTo(-63, -118); g.quadraticCurveTo(-104 - Math.sin(t*2)*3, -72, -63, -24); g.fill(); }
    const still = (q) => { const g0 = g; g = q; try {
    // a hot-air balloon floats above the flying boats
    if (T.balloon) { g.strokeStyle = '#5a3412'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, -50); g.lineTo(-6, -114); g.moveTo(56, -50); g.lineTo(74, -114); g.stroke();
      for (let k = 0; k < 6; k++) { g.fillStyle = T.balloon[k % 2]; g.beginPath(); g.ellipse(34, -160, 48 - k*8, 54, 0, 0, TAU); g.fill(); } }
    if (T.sail) { g.strokeStyle = '#5a3412'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, -16); g.lineTo(-60, -124); g.stroke();
      if (T.flag == '#121313') { g.fillStyle = '#ffffff'; g.font = '700 16px '+A.font; g.textAlign = 'center'; A.FT(g, '★', -78, -66); } }
    // hull
    g.fillStyle = T.hull; g.beginPath(); g.moveTo(-74, -16); g.lineTo(74, -16); g.quadraticCurveTo(66, 10, 48, 14); g.lineTo(-48, 14); g.quadraticCurveTo(-66, 10, -74, -16); g.fill();
    g.fillStyle = T.trim; g.fillRect(-70, -16, 140, 7); g.fillStyle = mixHex(T.hull, '#000000', .3); if (!T.sub) for (let k = -60; k <= 60; k += 20) g.fillRect(k, -9, 2, 20);
    g.fillStyle = T.rim; g.fillRect(-74, -19, 148, 4);
    if (tier == 1 || tier == 4) { g.fillStyle = tier == 1 ? '#F9BF01' : '#64CDF5'; g.beginPath(); g.moveTo(-60, -2); g.lineTo(40, -2); g.lineTo(30, 4); g.lineTo(-60, 4); g.fill(); }
    if (tier == 2) { g.strokeStyle = 'rgba(240,230,200,.8)'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-74 + k*4, -18); g.lineTo(-90 + k*3, 6); g.stroke(); } g.beginPath(); g.moveTo(-90, -6); g.lineTo(-72, -6); g.stroke(); }
    if (tier == 6) for (const px of [-40, -16, 8]) { g.fillStyle = '#121313'; g.beginPath(); g.arc(px, -2, 5, 0, TAU); g.fill(); g.fillStyle = '#4a4a4a'; g.fillRect(px - 2, -4, 10, 4); }
    if (tier == 7) [[-48, -150], [-66, -168]].forEach(([mx, top]) => { g.strokeStyle = '#8a6a10'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx, -16); g.lineTo(mx, top); g.stroke(); g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(mx - 8, top); g.lineTo(mx - 4, top - 10); g.lineTo(mx, top - 2); g.lineTo(mx + 4, top - 10); g.lineTo(mx + 8, top); g.fill(); });
    if (T.sub) for (const px of [-48, -24, 0, 24, 48]) { g.fillStyle = '#4a4a4a'; g.beginPath(); g.arc(px, 0, 6, 0, TAU); g.fill(); g.fillStyle = '#8fd3ff'; g.beginPath(); g.arc(px, 0, 4, 0, TAU); g.fill(); }
    // cabin (the yacht has two decks)
    if (T.yacht) { g.fillStyle = T.cabin; rr(g, -6, -40, 76, 24, 6); g.fill(); g.fillStyle = daylight() < .3 ? '#ffd76a' : '#8fd3ff'; g.fillRect(0, -34, 64, 7); g.fillStyle = T.cabin; rr(g, 12, -58, 44, 18, 5); g.fill(); g.fillStyle = T.roof; g.fillRect(8, -60, 52, 4); g.fillRect(-6, -42, 76, 3); }
    else { g.fillStyle = T.cabin; g.fillRect(14, -46, 40, 30); g.fillStyle = T.roof; g.beginPath(); g.moveTo(10, -46); g.lineTo(58, -46); g.lineTo(52, -56); g.lineTo(16, -56); g.fill();
      g.fillStyle = daylight() < .3 ? '#ffd76a' : '#8fd3ff'; g.fillRect(22, -40, 11, 10); g.fillRect(37, -40, 11, 10); }
    if (T.sub) { g.fillStyle = '#4a4a4a'; g.fillRect(36, poleTop - 26, 5, 26); g.fillRect(36, poleTop - 26, 14, 5); g.fillStyle = '#c8961a'; g.beginPath(); g.moveTo(-74, -10); g.lineTo(-92, -24); g.lineTo(-92, 6); g.fill(); }
    if (T.yacht) { g.strokeStyle = '#1d4f86'; g.lineWidth = 2; g.beginPath(); g.moveTo(34, -62); g.lineTo(34, -72); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(34, -74, 5, 0, TAU); g.fill(); }
    g.strokeStyle = '#5a3412'; g.lineWidth = 2; g.beginPath(); g.moveTo(54, poleTop); g.lineTo(54, poleTop - 30); g.stroke();
    } finally { g = g0; } };
    if (A.HS && A.HS.live) A.HS.live(g, 'fboat:' + tier, [-112, -232, 214, 252], 0, 0, (q, x, y) => { q.save(); q.translate(x, y); still(q); q.restore(); }); else still(g);
    if (tier == 7) [[-48, -150], [-66, -168]].forEach(([mx, top]) => { g.fillStyle = T.sail; g.globalAlpha = .9; g.beginPath(); g.moveTo(mx - 3, top + 6); g.quadraticCurveTo(mx - 40 - Math.sin(t*2 + mx)*3, (top - 16)/2, mx - 3, -26); g.fill(); g.globalAlpha = 1; });
    if (T.yacht) { g.save(); g.translate(34, -80); g.rotate(t*3); g.fillStyle = '#1d4f86'; g.fillRect(-9, -1.5, 18, 3); g.restore(); }
    g.fillStyle = T.flag; g.beginPath(); g.moveTo(54, poleTop - 30); g.lineTo(76 + Math.sin(t*6)*3, poleTop - 24); g.lineTo(54, poleTop - 18); g.fill();
    if (T.gold && !low()) for (let k = 0; k < 6; k++) { const a2 = .5 + .5*Math.sin(t*3 + k*1.7); g.fillStyle = 'rgba(255,250,200,' + a2 + ')'; g.beginPath(); g.arc(-60 + k*24, -24 + (k % 2)*30 - 8, 2 + a2*1.5, 0, TAU); g.fill(); }
    }
    // the fisher
    if (pb) g.translate(-28, T.sub ? -8 : 6);
    A.charAnim(g, -30, -16, {seed:9, box:[-22, -60, 44, 62], feet:0}, t, g2 => { g2.translate(30, 16);
      g2.fillStyle = '#00B451'; rr(g2, -40, -46, 20, 30, 8); g2.fill(); g2.fillStyle = '#f2c9a0'; g2.beginPath(); g2.arc(-30, -54, 10, 0, TAU); g2.fill();
      g2.fillStyle = '#121313'; g2.beginPath(); g2.arc(-26, -55, 1.6, 0, TAU); g2.fill(); g2.fillStyle = '#F9BF01'; g2.beginPath(); g2.ellipse(-30, -62, 15, 4, 0, 0, TAU); g2.fill(); rr(g2, -38, -72, 16, 10, 4); g2.fill(); });
    g.strokeStyle = '#6b4a2b'; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, -38); if (pb) g.lineTo(-40, -110); else g.lineTo(28, -96); g.stroke(); g.restore();
    return pb ? {x: bx + (-68 + tilt*-104)*sc, y: by - (T.sub ? 118 : 104)*sc} : {x: bx + (28 + tilt*-96)*sc, y: by - 96*sc}; };
  const puff = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.arc(x + r*.9, y + r*.2, r*.75, 0, TAU); g.arc(x - r*.9, y + r*.25, r*.7, 0, TAU); g.arc(x + r*.3, y - r*.45, r*.7, 0, TAU); g.fill(); };
  const drawZap = (o, x, y) => { puff(x, y, 22, '#4a5068'); puff(x - 4, y - 4, 16, '#5a6280'); if (Math.sin(t*9 + o.ph) > .2) { g.strokeStyle = '#ffe94a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x - 8, y + 28); g.lineTo(x + 2, y + 30); g.lineTo(x - 6, y + 46); g.stroke(); } };
  const drawSkyScene = () => { const z = skyZ(alt), Z = SKYZ[z], Z2 = SKYZ[Math.min(SKYZ.length - 1, z + 1)], fz = z < SKYZ.length - 1 ? Math.max(0, Math.min(1, (alt - Z.a) / (Z2.a - Z.a))) : 0;
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, mixHex(Z.c[0], Z2.c[0], fz)); gr.addColorStop(1, mixHex(Z.c[1], Z2.c[1], fz)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const hy = skyHY, gy = hy + alt*PXM, sc = skyScroll*PXM;
    if (alt > 500 && !low()) { const k2 = Math.min(1, (alt - 500) / 1500); for (let i = 0; i < 80; i++) { const x = (i*137.5) % W, y = (((i*91 + sc*.3) % (H + 40)) + H + 40) % (H + 40) - 20; g.fillStyle = 'rgba(255,255,255,' + (k2*(.35 + .5*Math.abs(Math.sin(t*1.3 + i)))) + ')'; g.fillRect(x, y, 2, 2); } }
    if (z == 4 && !low()) ['120,255,170', '120,200,255', '220,140,255'].forEach((c2, k) => { g.strokeStyle = 'rgba(' + c2 + ',.28)'; g.lineWidth = 22; g.beginPath(); for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, 120 + k*60 + Math.sin(x*.01 + t*.6 + k)*30); g.stroke(); });
    if (z == 2 && !low()) ['#ff6a6a', '#ffb347', '#fff36a', '#7fe08a', '#64CDF5', '#b48cff'].forEach((c2, k) => { g.strokeStyle = c2; g.globalAlpha = .28; g.lineWidth = 12; g.beginPath(); g.arc(W/2, H + 160, 520 - k*12, Math.PI, TAU); g.stroke(); g.globalAlpha = 1; });
    if (z >= 6) { g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(W - 170, 150, 62, 0, TAU); g.fill(); g.fillStyle = '#d8d2b8'; [[-20, -14, 12], [18, 10, 9], [-6, 26, 7]].forEach(([a, b2, r2]) => { g.beginPath(); g.arc(W - 170 + a, 150 + b2, r2, 0, TAU); g.fill(); }); }
    if (alt < 4000) for (let i = 0; i < 9; i++) { const y = (((i*83 + sc*.8) % (H + 160)) + H + 160) % (H + 160) - 80, x = ((i*211 + t*(8 + (i % 3)*5)) % (W + 240)) - 120; g.globalAlpha = .55; puff(x, y, 34 + (i % 3)*14, z >= 3 ? '#6a7488' : '#ffffff'); g.globalAlpha = 1; }
    let tip = {x: W/2 + 30, y: H + 20};
    if (gy < H + 160) { g.fillStyle = LOC().sea; g.fillRect(0, gy, W, Math.max(0, H - gy + 10)); tip = drawBoat(gy); }
    for (const o of skyCr) { const y = hy - o.r*PXM; if (y < -60 || y > H + 60) continue; if (o.zap) drawZap(o, o.x, y); else drawFish(o, o.x, y);
      if (SUL('ssonar') >= 1 && !o.zap && Math.abs(y - hy) < 140) { g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '700 11px '+A.font; g.textAlign = 'center'; A.FT(g, '🪶' + fmt(skyVal(o.f, alt + o.r) * (o.gold ? 5 : 1) * featherMult()), o.x, y - o.f.s - 6); } }
    hooksX().forEach((x2, k) => { g.strokeStyle = 'rgba(255,255,255,' + (k ? .5 : .8) + ')'; g.lineWidth = k ? 1 : 1.4; g.beginPath(); g.moveTo(tip.x, Math.min(H + 20, tip.y)); g.quadraticCurveTo((tip.x + x2)/2, Math.min(H + 20, tip.y) - 20, x2, hy + 8); g.stroke();
      g.strokeStyle = '#d8dde3'; g.lineWidth = k ? 2.2 : 3; g.beginPath(); g.moveTo(x2, hy - 6); g.lineTo(x2, hy + 6); g.arc(x2 - 5, hy + 6, 5, 0, Math.PI); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x2, hy - 6); g.lineTo(x2, hy - 18); g.stroke();
      g.fillStyle = k ? '#FFB000' : '#FF4539'; g.beginPath(); g.ellipse(x2, hy - 30 + Math.sin(t*3 + k)*2, k ? 9 : 12, k ? 11 : 14, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x2 - 4, hy - 35, 3, 4, 0, 0, TAU); g.fill(); });
    hangCatch(hy, true);
    if (SUL('sgrab') && phase == 'skydown') { g.strokeStyle = 'rgba(213,243,103,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(hx, hy, 20 + 3*SUL('sgrab'), 0, TAU); g.stroke(); } };
  const pY = d => 268 + 300 / (1 + d/8), pX = d => Math.min(W - 30, 250 + d*9);
  const drawPlanet = () => { const Lk = pLake(), dl = daylight(), sk = g.createLinearGradient(0, 0, 0, 268); sk.addColorStop(0, mixHex('#0a1030', Lk.sky, dl)); sk.addColorStop(1, mixHex('#2a2050', '#ffffff', dl*.8)); g.fillStyle = sk; g.fillRect(0, 0, W, 270);
    g.fillStyle = dl > .3 ? '#fff4b0' : '#f4f0d8'; g.beginPath(); g.arc(780, 90, 30, 0, TAU); g.fill();
    if (Lk.peaks) { g.fillStyle = mixHex(Lk.hill, '#000000', .2); for (let k = 0; k < 6; k++) { const x0 = k*190 - 60; g.beginPath(); g.moveTo(x0, 268); g.lineTo(x0 + 110, 120 + (k % 3)*30); g.lineTo(x0 + 220, 268); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x0 + 86, 152 + (k % 3)*24); g.lineTo(x0 + 110, 120 + (k % 3)*30); g.lineTo(x0 + 134, 152 + (k % 3)*24); g.fill(); g.fillStyle = mixHex(Lk.hill, '#000000', .2); } }
    g.fillStyle = mixHex(Lk.hill, '#000000', 1 - dl*.7); g.beginPath(); g.moveTo(0, 268); for (let x = 0; x <= W; x += 40) g.lineTo(x, 236 + Math.sin(x*.013)*12 + Math.sin(x*.037)*6); g.lineTo(W, 268); g.fill();
    g.fillStyle = mixHex(mixHex(Lk.hill, '#000000', .35), '#000000', 1 - dl*.7); for (let x = 10; x < W; x += 26) { const h0 = 18 + (x*7 % 13); g.beginPath(); g.moveTo(x, 262 - h0); g.lineTo(x - 8, 266); g.lineTo(x + 8, 266); g.fill(); }
    const wg = g.createLinearGradient(0, 266, 0, H); wg.addColorStop(0, mixHex(Lk.water[0], '#000020', (1 - dl)*.6)); wg.addColorStop(1, mixHex(Lk.water[1], '#000010', (1 - dl)*.6)); g.fillStyle = wg; g.fillRect(0, 266, W, H - 266);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const y = 276 + (i*i*.9) % (H - 280), x = (i*173 + t*14*(1 + (i % 3))) % (W + 80) - 40, w2 = 14 + (y - 266)*.12; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w2/2, y - 2, x + w2, y); g.stroke(); }
    if (!low()) { FA.thing(g, 'reeds', 262, 500, 120); FA.thing(g, 'rowboat', 330, 470 + Math.sin(t*1.4)*3, 150); }
    // the dock and you
    g.fillStyle = '#7a4a1e'; g.fillRect(0, 520, 230, 80); g.fillStyle = '#a0632a'; for (let k = 0; k < 230; k += 23) g.fillRect(k, 520, 20, 10); g.fillStyle = '#5a3412'; [30, 120, 210].forEach(x => g.fillRect(x, 528, 10, 80));
    g.fillStyle = '#1d4f86'; rr(g, 98, 470, 20, 52, 6); g.fill(); rr(g, 122, 470, 20, 52, 6); g.fill(); g.fillStyle = '#00B451'; rr(g, 94, 404, 52, 74, 14); g.fill();
    g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(120, 386, 18, 0, TAU); g.fill(); g.fillStyle = '#F9BF01'; g.beginPath(); g.ellipse(120, 372, 26, 6, 0, 0, TAU); g.fill(); rr(g, 106, 352, 28, 18, 6); g.fill();
    const bend = phase == 'pFight' ? pTen : phase == 'pCharge' ? -.3*pPow : 0, tip = {x: 300 - bend*50, y: 300 + bend*70};
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(140, 440); g.quadraticCurveTo(220, 330 + bend*30, tip.x, tip.y); g.stroke(); g.fillStyle = '#121313'; g.beginPath(); g.arc(165, 425, 7, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2;
    if (phase == 'pCast') { const k = Math.min(1, pT / .7), x = tip.x + (pX(pCast) - tip.x)*k, y = tip.y + (pY(pCast) - tip.y)*k - Math.sin(k*Math.PI)*140; g.beginPath(); g.moveTo(tip.x, tip.y); g.quadraticCurveTo((tip.x + x)/2, Math.min(tip.y, y) - 30, x, y); g.stroke(); g.fillStyle = '#FF4539'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    if (phase == 'pWait') { const bx = pX(pCast), by0 = pY(pCast), nib = pNibs.some(n => pT >= n && pT <= n + .35), bite = pT >= pBite && pT <= pBite + pWin(), sc2 = Math.max(.5, 1.4 - pCast/60);
      const by = by0 + Math.sin(t*2)*1.5 + (nib ? 4*Math.abs(Math.sin(t*30)) : 0) + (bite ? 10*sc2 : 0); g.beginPath(); g.moveTo(tip.x, tip.y); g.quadraticCurveTo((tip.x + bx)/2, (tip.y + by)/2 + 40, bx, by); g.stroke();
      if (bite) { for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(255,255,255,' + (.6 - k*.18) + ')'; g.beginPath(); g.ellipse(bx, by0 + 4, (14 + k*10 + (pT - pBite)*30)*sc2, (4 + k*3)*sc2, 0, 0, TAU); g.stroke(); } }
      g.save(); g.translate(bx, by); g.scale(sc2, sc2); if (FA.thing(g, 'bobber', 0, bite ? 6 : -4, 36)) {} else { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI); g.fill(); if (!bite) { g.fillStyle = '#FF4539'; g.beginPath(); g.arc(0, 0, 8, Math.PI, TAU); g.fill(); g.fillStyle = '#121313'; g.fillRect(-1, -14, 2, 7); } } g.restore(); }
    if (phase == 'pFight') { const fx = pX(Math.max(0, pDist)) + Math.sin(t*3)*12, fy = pY(Math.max(0, pDist)); g.strokeStyle = pTen > .8 ? '#FF4539' : 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(tip.x, tip.y); g.lineTo(fx, fy); g.stroke();
      const sc2 = Math.max(.6, 1.6 - pDist/40); for (let k = 0; k < 2; k++) { g.strokeStyle = 'rgba(255,255,255,' + (.5 - k*.2) + ')'; g.beginPath(); g.ellipse(fx, fy + 3, (16 + k*12 + Math.sin(t*9)*4)*sc2, (5 + k*3)*sc2, 0, 0, TAU); g.stroke(); }
      if (pJump > 0) { g.save(); g.translate(fx, fy - Math.sin((1 - pJump/.6)*Math.PI)*50*sc2); g.rotate(-.6 + (1 - pJump/.6)*1.2); g.scale(sc2*.9, sc2*.9); drawLook(pFish, 26, 0, false, false); g.restore(); } }
    if (phase == 'pCharge') { g.fillStyle = 'rgba(0,0,0,.5)'; rr(g, 40, 300, 22, 160, 8); g.fill(); g.fillStyle = 'hsl(' + (120 - pPow*120) + ',85%,55%)'; rr(g, 43, 457 - 154*pPow, 16, 154*pPow, 6); g.fill(); g.fillStyle = '#fff'; g.font = '700 12px '+A.font; g.textAlign = 'center'; A.FT(g, Math.round(5 + pPow*(maxCast() - 5)) + ' m', 51, 292); }
    if (phase == 'pFight') { const bx2 = W/2 - 220, by2 = H - 128; g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, bx2 - 10, by2 - 30, 460, 66, 14); g.fill(); const tg = g.createLinearGradient(bx2, 0, bx2 + 440, 0); tg.addColorStop(0, '#00B451'); tg.addColorStop(.6, '#F9BF01'); tg.addColorStop(.85, '#FF4539'); tg.addColorStop(1, '#8a0000');
      g.fillStyle = 'rgba(255,255,255,.15)'; rr(g, bx2, by2, 440, 16, 8); g.fill(); g.fillStyle = tg; rr(g, bx2, by2, 440*Math.min(1, pTen), 16, 8); g.fill(); g.fillStyle = '#fff'; g.font = '700 13px '+A.font; g.textAlign = 'left'; A.FT(g, 'Line tension', bx2, by2 - 10); g.textAlign = 'right';
      A.FT(g, Math.max(0, pDist).toFixed(1) + ' m away · ' + (pKg > pFish.troph ? 'HUGE!' : pKg > (pFish.min + pFish.max)/3 ? 'big fish' : 'fish') + (pStam < .3 ? ' · tiring!' : ''), bx2 + 440, by2 - 10); }
    if (st == 'play' && phase == 'surface') { const c = pCands(); g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, W/2 - 230, 120, 460, 76, 16); g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 21px '+A.font; A.FT(g, 'Hold to swing back, let go to cast 🎣', W/2, 152);
      g.font = '500 13px '+A.font; g.fillStyle = '#cfe3d9'; A.FT(g, pLake().n + ' · bait: ' + (PBAITS.find(b => b.k == PG.bait) || {}).n + ' · ' + (c.length ? c.length + ' kinds of fish bite here' : 'nothing bites this bait here!'), W/2, 178); }
    if (phase == 'pWait') { g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, W/2 - 220, 120, 440, 34, 12); g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 14px '+A.font; A.FT(g, 'Watch the bobber… tap / Space when it goes UNDER', W/2, 142); } };
  const boatIc = {}; const boatIcon = i => { if (boatIc[i]) return boatIc[i]; const cv = document.createElement('canvas'); cv.width = 192; cv.height = 168; const g0 = g; try { g = cv.getContext('2d'); g.translate(96, 130); g.scale(.62, .62); g.translate(-W/2, 0); drawBoat(0, BOATS[i]); } catch(e) {} g = g0; const url = cv.toDataURL(); if (!FA.sheet || FA.sheet('boats').ok || FA.sheet('boats').bad) boatIc[i] = url; return url; };
  const drawWalls = (L, y0, dTop) => { if (low()) return; const nk = dark(Math.max(0, dTop) + 60), wc = base + dTop >= 2000 ? mixHex(LAYERS[layerIdx(base + dTop)].c, '#000000', .55) : mixHex(mixHex(L.sea, '#02040a', .55), '#02040a', nk*.8);
    for (const side of [0, 1]) { g.fillStyle = wc; g.beginPath(); const X = y => { const d = camD + (y - SURF)/PXM + side*977; return 26 + (nz(d) + 1) * 34 + Math.sin(d*.11)*6; };
      g.moveTo(side ? W : 0, y0); for (let y = y0; y <= H + 20; y += 16) g.lineTo(side ? W - X(y) : X(y), y); g.lineTo(side ? W : 0, H + 20); g.fill();
      // plants on the walls: kelp in shallow water, coral on the coast, crystals in the ice, glowing vents, stars in space
      for (let y = Math.ceil((y0 + 80 - SURF)/48)*48 + SURF; y < H; y += 48) { const d = camD + (y - SURF)/PXM, sd = Math.floor(d / 12) + side*31, r0 = Math.abs(Math.sin(sd*12.9898)*43758.5) % 1; if (r0 > .45) continue;
        const bx = side ? W - X(y) + 2 : X(y) - 2, dir = side ? -1 : 1, dA = base + d, z = zoneOf(Math.max(0, dA));
        if (dA > 60) { const wd = dA >= 2000 ? LAYERS[layerIdx(dA)].dec : ''; if ((r0 < .05 || ((wd == 'ruins' || wd == 'bone') && r0 < .15)) && FA.thing(g, 'shipwreck', bx + dir*34, y - 20, 110)) continue; if ((wd == 'crystal' || (L.snow && wd == '')) && r0 < .25 && FA.thing(g, 'crystal', bx + dir*20, y - 12, 60)) continue; }
        if (dA >= 2000) { const dec = LAYERS[layerIdx(dA)].dec, pu = .5 + .5*Math.sin(t*2 + sd);
          if (dec == 'glow') { g.fillStyle = 'rgba(120,255,170,' + (.4 + .4*pu) + ')'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(bx + dir*(6 + k*8), y - k*9, 3 + k, 0, TAU); g.fill(); } }
          else if (dec == 'crystal') { g.fillStyle = 'rgba(140,230,255,' + (.5 + .3*pu) + ')'; g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + dir*26, y - 10); g.lineTo(bx + dir*8, y - 22); g.fill(); g.beginPath(); g.moveTo(bx, y - 4); g.lineTo(bx + dir*14, y + 12); g.lineTo(bx + dir*4, y + 8); g.fill(); }
          else if (dec == 'bone') { g.strokeStyle = 'rgba(235,228,210,.75)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(bx + dir*12, y - k*6, 8 - k, Math.PI*.2, Math.PI*.8); g.stroke(); } g.fillStyle = 'rgba(235,228,210,.8)'; g.beginPath(); g.arc(bx + dir*24, y - 22, 6, 0, TAU); g.fill(); }
          else if (dec == 'lava') { g.strokeStyle = 'rgba(255,' + Math.round(90 + 80*pu) + ',30,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + dir*10, y - 8); g.lineTo(bx + dir*6, y - 16); g.lineTo(bx + dir*18, y - 26); g.stroke(); }
          else if (dec == 'void') { g.strokeStyle = 'rgba(170,90,255,' + (.35 + .35*pu) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(bx + dir*14, y - 8, 8 + 4*pu, t + sd, t + sd + 4.5); g.stroke(); }
          else if (dec == 'dream') { g.fillStyle = 'rgba(255,170,230,' + (.3 + .3*pu) + ')'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(bx + dir*(8 + k*9), y - k*10 - pu*6, 4 + k*1.5, 0, TAU); g.fill(); } }
          else if (dec == 'clock') { g.strokeStyle = 'rgba(240,210,120,.8)'; g.lineWidth = 2; g.save(); g.translate(bx + dir*16, y - 10); g.rotate(t*(sd % 2 ? 1 : -1)); g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.stroke(); for (let k = 0; k < 8; k++) { g.rotate(TAU/8); g.beginPath(); g.moveTo(9, 0); g.lineTo(13, 0); g.stroke(); } g.restore(); }
          else if (dec == 'stars') { g.fillStyle = 'rgba(255,255,255,' + pu + ')'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k/10*TAU, r2 = k % 2 ? 2 : 6; g.lineTo(bx + dir*14 + Math.cos(a)*r2, y - 10 + Math.sin(a)*r2); } g.fill(); }
          else if (dec == 'nebula') { g.fillStyle = 'hsla(' + ((sd*47) % 360) + ',90%,65%,.18)'; g.beginPath(); g.arc(bx + dir*30, y - 10, 26, 0, TAU); g.fill(); }
          else if (dec == 'rainbow') { for (let k = 0; k < 4; k++) { g.strokeStyle = 'hsla(' + ((t*60 + k*60 + sd*20) % 360) + ',95%,60%,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(bx + dir*22, y, 20 - k*4, Math.PI, TAU); g.stroke(); } }
          else if (dec == 'ruins') { g.fillStyle = 'rgba(170,160,130,.65)'; g.fillRect(dir > 0 ? bx : bx - 12, y - 34, 12, 34); g.fillRect(dir > 0 ? bx - 3 : bx - 15, y - 38, 18, 5); }
          continue; }
        if (L.k == 'coast' && z <= 3) { g.fillStyle = ['#ff7aa8', '#ffb347', '#a77bff'][sd % 3]; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(bx + dir*(6 + k*7), y - k*6, 5, 9, dir*.4, 0, TAU); g.fill(); } }
        else if (L.snow) { g.fillStyle = 'rgba(200,240,255,.7)'; g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + dir*22, y - 6); g.lineTo(bx + dir*4, y - 14); g.fill(); }
        else if (L.k == 'vent' || z >= 5) { g.fillStyle = L.k == 'vent' ? 'rgba(255,110,40,.7)' : 'rgba(120,220,255,.5)'; g.beginPath(); g.arc(bx + dir*6, y, 3 + 2*Math.sin(t*3 + sd), 0, TAU); g.fill(); }
        else if (z <= 2) { g.strokeStyle = mixHex('#2f8a4a', '#02040a', nk*.7); g.lineWidth = 3; g.beginPath(); g.moveTo(bx, y); for (let k = 1; k <= 5; k++) g.lineTo(bx + dir*(k*5 + Math.sin(t*1.5 + k + sd)*5), y - k*14); g.stroke(); } } } };
  const waterAt = (L, d) => d >= 2000 && UL('clear') ? mixHex(LAYERS[layerIdx(d)].c, '#6a8aa8', .05*UL('clear')) : d < 2000 ? mixHex(mixHex(L.sea, '#02040a', dark(d)), '#030818', (1 - daylight()) * .5) : mixHex(LAYERS[layerIdx(d)].c, mixHex(L.sea, '#02040a', .85), .15);
  // ---------- background sea life: schools, turtles, mantas, whales, giant squid, glowing plankton (just for looks) ----------
  const BG = { turtle: mkLook('Sea Turtle', 1, 1), manta: mkLook('Manta Ray', 2, 2), whale: mkLook('Blue Whale', 4, 2), squid: mkLook('Giant Squid', 4, 3), shark: mkLook('Reef Shark', 2, 2), angler: mkLook('Anglerfish', 4, 1), eel: mkLook('Ribbon Eel', 3, 1) };
  const BGP = {tuna:{k:'deep-32'}, whale:{k:'coast-6-2'}, manta:{k:'coast-7-0'}, squid:{k:'coast-4-3'}, shark:{k:'coast-5-2'}, angler:{k:'coast-4-0'}, eel:{k:'coast-2-1'}, turtle:{k:'coast-2-2'}};   /* the painted picture of each kind of background animal */
  const hash1 = (a, b) => { const x = Math.sin(a*127.1 + b*311.7) * 43758.5453; return x - Math.floor(x); };
  const drawBackLife = (L, dTop, dBot) => { if (low()) return; const CH = 150, c0 = Math.floor(Math.max(0, dTop) / CH) - 1, c1 = Math.floor(dBot / CH) + 1, li = LOCS.indexOf(L);
    for (let c = Math.max(0, c0); c <= c1; c++) { const r1 = hash1(c, li + 1), r2 = hash1(c + 7, li + 3), d = c*CH + 40 + r1*70, y = sy(d), dA = base + d, z = zoneOf(dA);
      if (y < -200 || y > H + 200 || r2 < .15 || y < sy(-base) + 46) continue;   /* never above the water */
      const pool = dA >= 2000 ? ['squid', 'whale', 'plankton', 'angler', 'plankton'] : z <= 1 ? ['school', 'turtle', 'school', 'shark'] : z <= 3 ? ['manta', 'school', 'jellies', 'eel', 'turtle'] : ['whale', 'squid', 'angler', 'plankton', 'jellies'];
      const kind = pool[Math.floor(hash1(c, 99) * pool.length)], dir = hash1(c, 5) < .5 ? 1 : -1, spd = kind == 'whale' ? 12 : kind == 'school' ? 45 : kind == 'plankton' ? 0 : 22;
      const span = W + 600, x = ((r2 * span + t * spd * dir) % span + span) % span - 300, dk = dark(Math.max(0, dA));
      g.save(); g.globalAlpha = kind == 'whale' ? .22 : .34; g.translate(x, y);
      if (kind == 'school' && FA.ready(BGP.tuna)) { g.globalAlpha = .5; for (let k = 0; k < 8; k++) { g.save(); g.translate(((k*37) % 110) - 55 + Math.sin(t*2 + k)*6, ((k*53) % 50) - 25 + Math.cos(t*1.6 + k)*4); g.scale(dir, 1); FA.draw(g, BGP.tuna, 7, k, false, true, t); g.restore(); } }
      else if (kind == 'jellies' && FA.ready(JEL)) { g.globalAlpha = .55; for (let k = 0; k < 4; k++) { g.save(); g.translate(k*40 - 60, Math.sin(t*1.2 + k)*14 + (k%2)*18); FA.draw(g, JEL, 9 + k*2, k, false, true, t); g.restore(); } }
      else if (kind == 'school') { g.fillStyle = mixHex(L.sea, '#ffffff', .55); for (let k = 0; k < 16; k++) { const ox = ((k*37) % 90) - 45 + Math.sin(t*2 + k)*6, oy = ((k*53) % 40) - 20 + Math.cos(t*1.6 + k)*4; g.save(); g.translate(ox, oy); g.scale(dir, 1); g.beginPath(); g.ellipse(0, 0, 6, 2.6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-5, 0); g.lineTo(-9, -3); g.lineTo(-9, 3); g.fill(); g.restore(); } }
      else if (kind == 'jellies') { for (let k = 0; k < 5; k++) { const ox = k*34 - 68, oy = Math.sin(t*1.2 + k)*14 + (k%2)*18; g.fillStyle = 'rgba(255,170,230,.8)'; g.beginPath(); g.ellipse(ox, oy, 10, 7, 0, Math.PI, TAU); g.fill(); g.strokeStyle = 'rgba(255,170,230,.6)'; g.lineWidth = 1.5; for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(ox + q*4, oy); g.quadraticCurveTo(ox + q*4 + Math.sin(t*3 + q)*3, oy + 9, ox + q*4, oy + 16); g.stroke(); } } }
      else if (kind == 'plankton') { g.globalAlpha = 1; for (let k = 0; k < 26; k++) { const ox = ((k*71) % 300) - 150, oy = ((k*43) % 120) - 60, tw = .4 + .6*Math.abs(Math.sin(t*1.5 + k)); g.fillStyle = 'hsla(' + (170 + (k*13) % 80) + ',90%,70%,' + (tw*.7) + ')'; g.beginPath(); g.arc(ox, oy, 1.6 + (k%3)*.6, 0, TAU); g.fill(); } }
      else { const look = BG[kind], sz = {turtle:22, manta:42, whale:120, squid:62, shark:46, angler:26, eel:30}[kind], fake = {look, n:kind, k:(BGP[kind] || {}).k}; g.scale(dir, 1);
        if (dk > .6) { g.globalAlpha *= .9; } drawLook(fake, sz, c, false, true);
        if ((kind == 'squid' || kind == 'angler') && !FA.ready(fake)) { g.globalAlpha = .9; g.fillStyle = kind == 'angler' ? '#fff6a0' : '#ff7a3c'; g.beginPath(); g.arc(kind == 'angler' ? sz*.9 : -sz*.15, kind == 'angler' ? -sz*.75 : -sz*.05, kind == 'angler' ? 4 : 5, 0, TAU); g.fill(); } }
      g.restore(); } };
  // shallow-water reef: coral, anemones and starfish growing on the walls near the surface
  const drawReef = (L, y0, dTop) => { if (low() || base > 0 || dTop > 140) return; const coral = L.k == 'vent' ? ['#ff7a3c', '#ffb347', '#c84a2a'] : L.snow ? ['#bfe9ff', '#e8f6ff', '#8fd3ff'] : L.k == 'star' ? ['#b79cff', '#7df9ff', '#ff9ad5'] : ['#ff7aa8', '#ffb347', '#a77bff', '#5fd3c8', '#ff6a5a'];
    for (const side of [0, 1]) for (let k = 0; k < 9; k++) { const d = 8 + k*14 + hash1(k, side + 2)*6, y = sy(d); if (y < y0 + 10 || y > H + 20) continue; const X = 26 + (nz(d + side*977) + 1) * 34 + Math.sin((d + side*977)*.11)*6, bx = side ? W - X + 4 : X - 4, dir = side ? -1 : 1, col = coral[(k + side) % coral.length], kind = Math.floor(hash1(k, side + 9) * 4);
      { const nm = (L.k == 'lake' ? ['weed', 'reeds', 'weed', 'pearl-shell'] : L.k == 'isle' || L.k == 'star' ? ['crystal', 'weed', 'crystal', 'pearl-shell'] : ['coral', 'pearl-shell', 'weed', 'coral'])[kind], sz = nm == 'pearl-shell' ? 40 : 56; g.save(); g.translate(bx + dir*sz*.28, y - 6); g.rotate(dir*.5); const pd = FA.thing(g, nm, 0, 0, sz); g.restore(); if (pd) continue; }
      g.save(); g.translate(bx, y);
      if (kind == 0) { g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round'; const br = (x, yy, a, len, depth) => { if (depth > 3) return; const x2 = x + Math.cos(a)*len*dir, y2 = yy + Math.sin(a)*len; g.beginPath(); g.moveTo(x, yy); g.lineTo(x2, y2); g.stroke(); br(x2, y2, a - .5, len*.7, depth + 1); br(x2, y2, a + .5, len*.7, depth + 1); }; br(0, 0, -.6, 14, 0); }
      else if (kind == 1) { g.fillStyle = col; g.beginPath(); g.ellipse(dir*10, -6, 12, 9, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(dir*10, -6, 3 + q*3, Math.PI*.1, Math.PI*.9); g.stroke(); } }
      else if (kind == 2) { for (let q = 0; q < 7; q++) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(dir*4, 0); g.quadraticCurveTo(dir*(8 + q*2) + Math.sin(t*2 + q)*4, -10, dir*(6 + q*3) + Math.sin(t*2.4 + q)*6, -18 - (q%3)*3); g.stroke(); } g.fillStyle = mixHex(col, '#ffffff', .3); g.beginPath(); g.arc(dir*6, 0, 5, 0, TAU); g.fill(); }
      else { g.fillStyle = col; g.rotate(Math.sin(t*.3 + k)*.1); g.beginPath(); for (let q = 0; q < 10; q++) { const a = q/10*TAU - Math.PI/2, r2 = q % 2 ? 4 : 10; g.lineTo(dir*12 + Math.cos(a)*r2, -4 + Math.sin(a)*r2); } g.closePath(); g.fill(); }
      g.restore(); } };
  // Fish Radar: arrows on the screen edge pointing to good fish just out of view
  const drawRadar = () => { const lv = UL('radar'); if (!lv || (phase != 'drop' && phase != 'reel')) return; const top = camD - SURF/PXM, bot = camD + (H - SURF)/PXM, range = 80 + 40*lv;
    for (const o of fish) { if (o.dead || o.jelly || o.pred || !o.f) continue; if (lv < 2 && o.f.r < 2 && !o.gold && !o.f.special && o.f.guard == null) continue; if (book()[o.f.k] && lv < 3 && !o.gold && !o.f.special) continue;
      const above = o.d < top, below = o.d > bot; if (!above && !below) continue; const dist = above ? top - o.d : o.d - bot; if (dist > range) continue;
      const y = above ? 92 : H - 22, x = Math.max(24, Math.min(W - 24, o.x)), a = 1 - dist / range; g.globalAlpha = .4 + .6*a; g.fillStyle = RC[Math.min(RC.length - 1, o.f.r)];
      g.beginPath(); if (above) { g.moveTo(x, y - 10); g.lineTo(x - 8, y + 4); g.lineTo(x + 8, y + 4); } else { g.moveTo(x, y + 10); g.lineTo(x - 8, y - 4); g.lineTo(x + 8, y - 4); } g.fill(); g.globalAlpha = 1; } };
  // the pack's painted underwater scenes: the spot's own scene near the surface, the crystal abyss below it, washed with the colour of the water you are in. The picture slides slowly while you sink.
  const SCENE = {lake:['wilder-lake'], isle:['frosty-isle'], coast:['coral-coast'], vent:['abyss', '#c8501e'], star:['abyss', '#5a3ad0'], fwish:['coral-coast', '#d060d8']};
  const drawScene = (L, y0, dTop) => { if (low()) return; const dA = Math.max(0, base + dTop), near = Math.max(0, Math.min(1, (170 - dA)/110)), far = Math.max(0, Math.min(1, (dA - 90)/160)), nk = 1 - daylight(), S0 = SCENE[L.k] || SCENE.lake, hh = H*1.3;
    const put = (im, al, y) => { if (!im || al <= .02) return; const w = im.width, h = im.height; g.globalAlpha = al; const top = Math.max(y0, y), k = h/hh, cut = (top - y)*k; if (cut < h) g.drawImage(im, 0, cut, w, h - cut, 0, top, W, (h - cut)/k); g.globalAlpha = 1; };
    if (near) put(FA.scene(S0[0], S0[1]), near*(.92 - nk*.45), y0 > 0 ? y0 : Math.max(H - hh, -dA*PXM*.16));
    if (far) { const deep = dA >= 2000, off = dA < 2000 ? Math.max(H - hh, -(dA - 90)*.12) : -(hh - H)*(.5 + .5*Math.sin(t*.05)); put(FA.scene('abyss', deep ? LAYERS[layerIdx(dA)].c : S0[1] && S0[0] == 'abyss' ? S0[1] : ''), far*(deep ? .6 : .5), off); } };
  const drawWater = (L, y0, dTop, dBot) => {
    const gr = g.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, waterAt(L, Math.max(0, base + dTop))); gr.addColorStop(1, waterAt(L, base + dBot)); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, Math.max(0, sy(-base)) + (sy(-base) > -20 ? wave(x) : 0)); g.lineTo(W, H); g.fill();
    if (sy(-base) > -20) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 16) { const yy = sy(-base) + wave(x); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    if (base + dTop < 80 && !low()) { // light rays + caustic shimmer near the surface
      g.fillStyle = 'rgba(255,255,255,' + (.05 + .04*daylight()) + ')'; for (let i = 0; i < 9; i++) { const x = 40 + i*115 + Math.sin(t*.5 + i)*24; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 46, y0); g.lineTo(x - 40, Math.min(H, sy(80))); g.lineTo(x - 90, Math.min(H, sy(80))); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const yy = y0 + 18 + k*22; if (yy > H) break; g.beginPath(); for (let x = 0; x <= W; x += 20) { const v = yy + Math.sin(x*.05 + t*2 + k)*4; x ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke(); } }
    if (!low()) { g.fillStyle = base + dTop > 120 ? 'rgba(220,235,255,.25)' : 'rgba(255,255,255,.2)'; for (let i = 0; i < 40; i++) { const by = ((i*71 - t*(base + dTop > 120 ? -12 : 40)*(1 + i%3)) % H + H) % H; if (by > y0) g.fillRect((i*83 + Math.sin(t + i)*6) % W, by, base + dTop > 120 ? 1.5 : 2, base + dTop > 120 ? 1.5 : 2); } }
    drawScene(L, y0, dTop); if (!low()) { g.globalAlpha = .5; for (let i = 0; i < 5; i++) { const by = H + 60 - ((i*173 + t*(26 + i*5)) % (H + 120)); if (by > y0 + 30) FA.thing(g, 'bubbles', 110 + i*185 + Math.sin(t*.8 + i*2)*14, by, 34 + i % 3*12); } g.globalAlpha = 1; } drawBackLife(L, dTop, dBot); drawWalls(L, y0, dTop); drawReef(L, y0, dTop); };
  const JEL = {k:'jelly'};
  const drawPred = (o, x, y) => { const dir = o.vx < 0 ? -1 : 1; g.save(); g.translate(x, y); g.scale(dir, 1); if (!FA.draw(g, PRED, PRED.s, o.ph, false, low(), t)) styl(PRED.s, false, () => drawLook(PRED, PRED.s, o.ph, false, low()));
    g.fillStyle = 'rgba(255,40,40,' + (.6 + .4*Math.sin(t*10)) + ')'; g.beginPath(); g.arc(PRED.s*.62, -PRED.s*.08, 3.2, 0, TAU); g.fill(); g.restore();
    if (phase == 'reel' && !low()) { g.strokeStyle = 'rgba(255,60,60,.55)'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.ellipse(x, y, PRED.s*1.5, PRED.s*.8, 0, 0, TAU); g.stroke(); g.setLineDash([]); } };
  const pill = (x, y, w, h, txt, col, align) => { g.fillStyle = 'rgba(0,0,0,.5)'; rr(g, x, y, w, h, h/2); g.fill(); g.fillStyle = col || '#fff'; g.textBaseline = 'middle'; g.textAlign = align || 'center'; A.FT(g, txt, align == 'left' ? x + 12 : align == 'right' ? x + w - 12 : x + w/2, y + h/2 + 1); g.textBaseline = 'alphabetic'; };
  const draw = () => { const L = LOC(), dTop = camD - SURF/PXM, dBot = camD + (H - SURF)/PXM, yS = sy(-base); let tip = {x: W/2 + 30, y: yS - 64};
    if (inPlanet()) drawPlanet(); else if (skyPh()) drawSkyScene(); else {
    if (yS > -40) { drawSky(L, yS); }
    const y0 = Math.max(0, yS);
    drawWater(L, y0, dTop, dBot);
    if (yS > -140) tip = drawBoat(yS);
    for (const o of fish) { if (o.dead) continue; const y = sy(o.d), mg = o.f && o.f.s > 60 ? o.f.s*1.5 : 40; if (y < -mg || y > H + mg) continue; const fade = phase == 'drop' && ghosty(o); if (fade) g.globalAlpha = .35;
      if (o.jelly) drawJelly(o, o.x, y); else if (o.pred) drawPred(o, o.x, y); else drawFish(o, o.x, y); g.globalAlpha = 1;
      if (UL('sonar') >= 2 && !o.jelly && !o.pred && Math.abs(y - sy(hd)) < 140) { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 11px '+A.font; g.textAlign = 'center'; A.FT(g, '🪙' + fmt(fishVal(o.f, AB(o.d)) * (o.gold ? 5 : 1) * coinMult()), o.x, y - o.f.s - 6); } }
    if (base + dBot > maxD && phase != 'surface') { const yb = sy(maxD - base + 3); g.strokeStyle = 'rgba(255,69,57,.6)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(0, yb); g.lineTo(W, yb); g.stroke(); g.setLineDash([]); }
    const hy = sy(hd); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(tip.x, Math.max(-10, tip.y)); g.quadraticCurveTo((tip.x + hx)/2, Math.max(-10, tip.y) + 20, hx, hy - 10); g.stroke();
    hooksX().slice(1).forEach(x2 => { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tip.x, Math.max(-10, tip.y)); g.quadraticCurveTo((tip.x + x2)/2, Math.max(-10, tip.y) + 20, x2, hy - 8); g.stroke();
      g.strokeStyle = '#c3c9d0'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x2, hy - 8); g.lineTo(x2, hy + 3); g.arc(x2 - 5, hy + 3, 5, 0, Math.PI); g.stroke(); g.fillStyle = '#FFB000'; g.beginPath(); g.arc(x2, hy - 12, 3, 0, TAU); g.fill(); });
    hangCatch(hy, false);
    // lantern bobber glow in the dark
    const dk = dark(Math.max(0, AB(hd))); if (dk > .35 && !low()) { g.fillStyle = 'rgba(255,240,170,' + (.18 + .1*Math.sin(t*4)) + ')'; g.beginPath(); g.arc(hx, hy - 16, 16, 0, TAU); g.fill(); }
    g.strokeStyle = '#d8dde3'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy - 10); g.lineTo(hx, hy + 4); g.arc(hx - 6, hy + 4, 6, 0, Math.PI); g.stroke(); g.fillStyle = '#FF4539'; g.beginPath(); g.arc(hx, hy - 16, 4, 0, TAU); g.fill();
    // deep water is dark: your lantern lights a circle around the hook
    if (dk > .35 && phase != 'surface' && !low()) { const vg = g.createRadialGradient(hx, hy, 70 + 45*UL('lamp'), hx, hy, 520 + 60*UL('lamp')); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + Math.min(.7, (dk - .35)*1.2) + ')'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
    drawRadar();
    if (UL('magnet') && phase == 'reel') { g.strokeStyle = 'rgba(213,243,103,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(hx, hy, 20 + 3*UL('magnet'), 0, TAU); g.stroke(); }
    // weather on top
    if (weather != 'clear' && !low() && yS > -40) { g.strokeStyle = 'rgba(200,220,255,.45)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < (weather == 'storm' ? 90 : 50); i++) { const x = (i*97 + t*60) % W, y = (i*53 + t*700) % Math.max(1, yS); g.moveTo(x, y); g.lineTo(x - 4, y + 12); } g.stroke(); }
    if (weather == 'storm' && (Math.sin(t*.9)*Math.sin(t*2.3) > .97)) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, H); }
    }
    if (flash > 0) { g.fillStyle = 'rgba(233,185,247,' + flash + ')'; g.fillRect(0, 0, W, H); }
    // HUD
    g.font = '800 15px '+A.font; pill(10, 10, 190, 32, inPlanet() ? '💵 ' + fmt(PG.bucks) : inSky() ? '🪶 ' + fmt(SG.feathers) : '🪙 ' + fmt(G.coins), inPlanet() ? '#7fe08a' : inSky() ? '#bfe9ff' : '#F9BF01', 'left');
    const dTxt = inPlanet() ? '🎣 ' + pLake().n + (phase == 'pWait' || phase == 'pFight' ? ' · cast ' + pCast.toFixed(0) + ' m' : ' · cast up to ' + maxCast() + ' m') : skyPh() ? '⬆ ' + fmt(alt) + ' / ' + fmt(skyMax) + ' m up' : (phase == 'surface' || phase == 'tally') && inSky() ? '🎈 ' + fmt(skyUse()) + ' m string' : (phase == 'surface' || phase == 'tally' ? '📏 ' + fmt(lineUse()) + ' m line' + (lineUse() >= FLOOR ? ' (the very bottom!)' : '') : '⬇ ' + fmt(AB(hd)) + ' / ' + fmt(maxD) + ' m');
    g.font = '800 15px '+A.font; pill(W/2 - 150, 10, 300, 32, dTxt, '#fff');
    g.font = '800 15px '+A.font; pill(W - 250, 10, 240, 32, (inPlanet() ? '🏆 ' + Object.keys(PG.rec).length + '/' + PFISH.length : inSky() ? '🐦 ' + caught.length + '/' + skyCap() : '🐟 ' + caught.length + '/' + capN()) + ' · ' + fmt(score) + ' pts', '#fff', 'right');
    g.font = '700 12px '+A.font; const dn = daylight(), clock = dn > .7 ? '☀️ Day' : dn > .25 ? (dayT() < .5 ? '🌤 Morning' : '🌇 Evening') : '🌙 Night · rare fish +30%';
    const wx = weather == 'storm' ? '⛈ Storm · +40% fish' : weather == 'rain' ? '🌧 Rain · +20% fish' : '';
    pill(10, 48, Math.max(120, g.measureText(clock + (wx ? '   ' + wx : '')).width + 26), 24, clock + (wx ? '   ' + wx : ''), '#cfe3ec', 'left');
    if (phase == 'drop' || phase == 'reel' || skyPh()) { g.font = '700 12px '+A.font; const extra = (ghostTier() && phase == 'drop' ? '👻 ignoring ' + ['', 'Common', 'Common & Uncommon', 'below Epic'][ghostTier()] + '   ' : '') + (shieldN ? '🛡 ' + shieldN + '   ' : '') + (combo ? 'COMBO ×' + (combo + 1) + '   ' : '') + (slowF() < 1 ? '🐢 SLOW   ' : '') + (skyPh() ? '☁️ ' + SKYZ[skyZ(alt)].n : '🌈 ' + ohTxt(AB(hd)) + ' / 10 s');
      pill(W - 20 - g.measureText(extra).width - 26, 48, g.measureText(extra).width + 26, 24, extra, '#e8f4ff', 'right');
      const bh = H - 140; g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, W - 18, 84, 8, bh, 4); g.fill(); g.fillStyle = '#D5F367'; g.beginPath(); g.arc(W - 14, 84 + bh * (skyPh() ? 1 - Math.min(1, alt / Math.max(1, skyMax)) : Math.min(1, AB(hd) / Math.max(1, maxD))), 7, 0, TAU); g.fill(); }
    if (zoneT > 0) { g.globalAlpha = Math.min(1, zoneT); g.font = '800 19px '+A.font; pill(W/2 - 190, 86, 380, 40, zoneShow, '#D5F367'); if (/^\S* ?.* m$/.test(zoneShow)) FA.place(g, skyPh() ? 's' + skyZ(alt) : base + hd >= 2000 ? 'l' + layerIdx(base + hd) : 'z' + zoneOf(Math.max(0, base + hd)), W/2 - 238, 84, 44); g.globalAlpha = 1; }
    if (msgT > 0) { g.font = '700 16px '+A.font; const mw = Math.min(W - 40, g.measureText(msg).width + 40); pill(W/2 - mw/2, H - 70, mw, 38, msg, '#fff'); }
    if (st == 'play' && phase == 'surface' && !inPlanet()) { const bt = G.bounties && G.bounties.filter(b => b.loc == G.loc);
      g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, W/2 - 210, SURF + 70, 420, 70, 16); g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 21px '+A.font; A.FT(g, G.skyMode ? 'Tap to float your lure up ☁️' : 'Tap to drop your hook ⬇', W/2, SURF + 100);
      g.font = '500 13px '+A.font; g.fillStyle = '#cfe3d9'; A.FT(g, G.skyMode ? 'Sky fishing · touch flying creatures · dodge ⚡ storm clouds · Q to come down' : 'Touch fish to hook them · hold Space to slow · Q to come up · ' + LOC().n, W/2, SURF + 124);
      if (bt && bt.length) { g.font = '700 13px '+A.font; const lines = bt.slice(0, 3).map(b => '📜 ' + b.n + ' ' + Math.min(b.have, b.need) + '/' + b.need + ' → 🪙' + fmt(b.reward)); const bw2 = Math.max(...lines.map(l => g.measureText(l).width)) + 30;
        g.fillStyle = 'rgba(0,0,0,.5)'; rr(g, 10, H - 30 - lines.length*20, bw2, lines.length*20 + 16, 12); g.fill(); g.fillStyle = '#F9BF01'; g.textAlign = 'left'; lines.forEach((l, i) => A.FT(g, l, 24, H - 16 - (lines.length - 1 - i)*20 - 4)); } }
    if (phase == 'tally' && tally && tally.planet) { const tw = 460, tx2 = W/2 - tw/2; g.fillStyle = 'rgba(1,40,30,.92)'; rr(g, tx2, 110, tw, 340, 18); g.fill(); g.strokeStyle = tally.trophy ? '#F9BF01' : '#D5F367'; g.lineWidth = tally.trophy ? 4 : 2; g.stroke(); g.textAlign = 'center';
      g.fillStyle = tally.trophy ? '#F9BF01' : '#D5F367'; g.font = '800 24px '+A.font; A.FT(g, tally.trophy ? '🏆 TROPHY ' + tally.f.n + '!' : tally.f.n + '!', W/2, 148);
      g.save(); g.translate(W/2, 214); drawLook(tally.f, 44, 0, false, false); g.restore();
      g.fillStyle = '#fff'; g.font = '800 22px '+A.font; A.FT(g, tally.kg + ' kg · ' + tally.cm + ' cm', W/2, 300); g.fillStyle = '#7fe08a'; g.font = '800 24px '+A.font; A.FT(g, '+💵 ' + fmt(tally.coins) + '   +' + fmt(tally.pts) + ' pts', W/2, 336);
      g.fillStyle = '#E9B9F7'; g.font = '700 14px '+A.font; A.FT(g, tally.first ? '🏆 New in your Trophy Book!' : tally.best ? '⭐ New personal best!' : 'Trophy size: ' + tally.f.troph + ' kg+', W/2, 372);
      g.fillStyle = '#cfe3d9'; g.font = '600 12px '+A.font; A.FT(g, 'Tap to cast again (closes by itself)', W/2, 430); }
    else if (phase == 'tally' && tally) { const tw = 460, tx2 = W/2 - tw/2; g.fillStyle = 'rgba(1,40,30,.92)'; rr(g, tx2, 110, tw, 372, 18); g.fill(); g.strokeStyle = '#D5F367'; g.lineWidth = 2; g.stroke(); g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '800 24px '+A.font; A.FT(g, tally.n ? (tally.sky ? 'Catch of the sky!' : 'Catch of the dive!') : 'Nothing this time', W/2, 148);
      g.fillStyle = '#F9BF01'; g.font = '800 28px '+A.font; A.FT(g, '+' + (tally.cur || '🪙') + ' ' + fmt(tally.coins), W/2, 188); g.fillStyle = '#fff'; g.font = '700 14px '+A.font; A.FT(g, '+' + fmt(tally.pts) + ' points · ' + tally.n + ' fish' + (tally.bounty ? ' · 📜 +' + fmt(tally.bounty) : ''), W/2, 214);
      const cnt = {}; tally.list.forEach(x => { const k = x.f.n + (x.gold ? ' ✨' : ''); cnt[k] = (cnt[k]||0) + 1; }); g.font = '600 13px '+A.font; Object.entries(cnt).slice(0, 8).forEach(([n, k], i) => { g.fillStyle = '#e8f4ff'; A.FT(g, n + (k > 1 ? ' ×' + k : ''), W/2, 242 + i*20); });
      if (tally.news.length) { g.fillStyle = '#E9B9F7'; g.font = '700 13px '+A.font; A.FT(g, (tally.sky ? '🐦 New in your Sky Book: ' : '📖 New in your Fish Book: ') + tally.news.slice(0, 2).join(', ') + (tally.news.length > 2 ? ' +' + (tally.news.length - 2) : ''), W/2, 410); }
      if (tally.xp != null) { const nd = flNeed(G.flv | 0), bw = 260, bx = W/2 - bw/2; g.fillStyle = tally.ups ? '#F9BF01' : '#9fe8ff'; g.font = '700 13px '+A.font; A.FT(g, (tally.ups ? '⭐ LEVEL UP! ' : '') + 'Fisher Level ' + (G.flv | 0) + ' · +' + tally.xp + ' xp', W/2, 432); g.fillStyle = 'rgba(255,255,255,.15)'; rr(g, bx, 440, bw, 7, 3); g.fill(); g.fillStyle = '#9fe8ff'; rr(g, bx, 440, bw*Math.min(1, (G.fxp || 0)/nd), 7, 3); g.fill(); }   /* 29z */
      g.fillStyle = '#cfe3d9'; g.font = '600 12px '+A.font; A.FT(g, 'Tap to keep fishing (closes by itself)', W/2, 466); }
    if (st == 'ready') A.overlayText(g, W, H, 'FISHING HOLE', __skip ? 'Saved trip · tap or press Space to continue' : 'Endless dive fishing · tap to start');
    if (st == 'over') A.overlayText(g, W, H, 'TICKETS CASHED IN!', fmt(score) + ' points · your coins & upgrades are saved · tap to fish on'); };

  // ---------- the loop ----------
  const offL = A.loop(dt => { t += dt; msgT = Math.max(0, msgT - dt); zoneT = Math.max(0, zoneT - dt); flash = Math.max(0, flash - dt*2); dt = Math.min(dt, .05);
    if (st == 'play' && !quiz) {
      if (SUL('sbuddy') && !document.hidden) { const add = sbuddyRate(SUL('sbuddy')) * dt; SG.feathers = fin(SG.feathers + add); SG.run = fin(SG.run + add); SG.tot = fin(SG.tot + add); }
      if (UL('buddy') && !document.hidden) { const add = buddyRate(UL('buddy')) * dt; G.coins = fin(G.coins + add); G.run = fin(G.run + add); G.tot = fin(G.tot + add); buddyAcc += dt; if (buddyAcc > 20) { buddyAcc = 0; save(); } if (panel && panelTab != 'book' && Math.floor(t*2) != Math.floor((t - dt)*2)) { const p = panel.querySelector('div:nth-child(2)'); if (p) p.textContent = '🪙 ' + fmt(G.coins) + ' coins'; } }
      const kx = (K.ArrowRight || K.d ? 1 : 0) - (K.ArrowLeft || K.a ? 1 : 0), sp = 640 * (1 + .1*(inSky() ? SUL('swing') : UL('steer')));
      if (kx) { tx = null; hx += kx * sp * dt; } else if (tx != null) { const dx = tx - hx; hx += Math.sign(dx) * Math.min(Math.abs(dx), sp*dt); } hx = clamp(hx, 14, W - 14);
      for (const o of fish) { if (o.dead) continue; const y = sy(o.d); if (y < -200 || y > H + 200) continue; o.x += o.vx * dt; if (o.x < -30) o.x = W + 30; if (o.x > W + 30) o.x = -30; }
      if ((phase == 'drop' || phase == 'reel') && !(isFinite(hd) && isFinite(base) && isFinite(camD))) { base = 0; hd = 0; camD = 0; caught = []; toSurface(); say('Oops! Your line got tangled. Try again', 2.5); }   // never freeze on a broken number
      if (skyPh()) skyStep(dt);
      if (inPlanet()) planetStep(dt);
      const prevD = hd;
      const move = (v, dir) => { const room = dir > 0 ? Math.max(0, maxD - AB(hd)) : Math.max(0, AB(hd)), step = Math.min(v*dt, room);
        if (base !== 0 || hd > 1e8 || hd + step > 1e7) { if (!base) rebase(); const rel = Math.min(step, visV()*dt); base += dir*(step - rel); hd += dir*rel; return prevD; } hd += dir*step; return ride(prevD, dir, dt); };
      const prevA = AB(prevD);
      if (phase == 'drop') { visBoost = 1; const pD = move(sinkEff() * slowF(), 1); gen(hd + 160); const hA = AB(hd);
        const z = zoneOf(hA); if (z != lastZone) { if (lastZone >= 0 || z > 0) { zoneShow = zoneName(hA) + ' · ' + fmt(hA >= 2000 ? LAYERS[layerIdx(hA)].d : ZONES[z].d) + ' m'; zoneT = 2; } lastZone = z; }
        if (hA >= 2000 && layerIdx(hA) != layerIdx(prevA) && t - layerT > 1.5) { layerT = t; zoneShow = '⬇ ' + zoneName(hA) + ' · ' + fmt(LAYERS[layerIdx(hA)].d) + ' m'; zoneT = 2.5; A.sfx('blip'); }
        for (const o of fish) { if (o.dead || o.jelly || o.pred || o.passed || o.f.special == 'ohdang' || o.f.special == 'fishmax') continue; if (o.d < pD - 3 || o.d > hd + 3) continue; if (nearHook(o.x, o.f.s + 11)) {
            if (ghosty(o)) { o.passed = true; continue; }
            o.passed = true; if (caught.length < capN()) { catchIt(o); say('Hooked ' + (/^[AEIOU]/i.test(o.f.n) ? 'an ' : 'a ') + o.f.n + ' on the way down' + (caught.length >= capN() ? ' · hook full!' : ''), 1.2); } } }
        if (phase == 'drop' && AB(hd) >= maxD * (1 - 1e-12)) { hd = maxD - base; startReel('End of the line! Reel up and grab fish'); } }
      else if (phase == 'reel') { const full = caught.length >= capN(), turbo = full || AB(hd) < skipD ? 4 : 1; visBoost = full ? 4 : 1; const pD = move(reelEff() * turbo * slowF(), -1); if (base !== 0 && genUp < 0) genUp = hd - 60; if (genUp >= 0) genAbove(hd - 160);
        if (!full) for (const o of fish) { if (o.dead) continue; if (o.d > pD + 4 || o.d < hd - 4) continue; const rad = o.jelly ? 20 : o.pred ? 26 : o.f.s + 14 + 3*UL('magnet');
          if ((o.jelly || o.pred ? Math.abs(o.x - hx) < rad : nearHook(o.x, rad)) && Math.abs(o.d*PXM - hd*PXM) < rad + Math.abs(pD - hd)*PXM) {
            if (o.jelly || o.pred) { const who = o.pred ? 'barracuda' : 'jellyfish'; if (o.pred) o.vx *= -1.4; else o.dead = true; if (o.pred && t - (o.hitT || -9) < 1.2) continue; o.hitT = t; if (shieldN > 0) { shieldN--; A.tone(900, .06, 'sine', .04); say(o.pred ? 'Jelly Guard scared off the barracuda!' : 'Jelly Guard blocked a sting!', 1.2); continue; } if (!caught.length) { A.sfx('bad'); continue; }
              // jellyfish never take a fish that's new for your Fish Book — only one you already have (or a second copy)
              let li = -1; for (let q = caught.length - 1; q >= 0; q--) { const kk = caught[q].f.k; if (book()[kk] || caught.findIndex(c2 => c2.f.k == kk) < q) { li = q; break; } }
              if (li < 0) { A.tone(900, .06, 'sine', .04); say('The ' + who + ' couldn’t grab your new fish!', 1.4); continue; }
              const lost = caught[li]; A.sfx('bad'); quiz = learn2(host, api, (o.pred ? 'A BARRACUDA BIT YOUR LINE' : 'A JELLYFISH STUNG YOUR LINE') + '! ANSWER TO KEEP YOUR ' + lost.f.n.toUpperCase(), () => { quiz = false; say('You held on to the ' + lost.f.n + '!', 1.6); }, () => { quiz = false; const j2 = caught.indexOf(lost); if (j2 >= 0) caught.splice(j2, 1); say('Ouch! A ' + who + ' knocked off your ' + lost.f.n, 1.8); }); if (quiz) break; continue; }
            catchIt(o); if (caught.length >= capN()) { say('Hook full! Zooming up', 1.2); break; } } }
        if (base !== 0 && AB(hd) < 1e8) unbase(); if (AB(hd) <= 0) { unbase(); hd = 0; finishDive(); } }
      if (phase == 'drop' || phase == 'reel') {
        // 🌈 OH DANG!!!!: every 10 s of diving, a chance of depth × 0.00001% per 100,000 m (1 million m = 0.0001% … 1 trillion m = 100%)
        if (G.loc == 'fwish') { fT += dt; while (fT >= .1) { fT -= .1; if (Math.random() < 1e-12 && Math.random() < 1e-13) spawnFISH(); } }
        ohT += dt; if (ohT >= 10) { ohT -= 10; if (Math.random() < ohChance(AB(hd))) { const f = SPEC[G.loc][2]; fish.push({f, x:80 + Math.random()*(W-160), d:Math.max(1, hd + (phase == 'drop' ? 22 : -22)), vx:(Math.random() < .5 ? -1 : 1)*14, ph:0, gold:false});
          say('🌈 OH DANG!!!! Something ENORMOUS is right next to you!', 4); flash = .7; A.sfx('win'); stat(api,'ohDangSeen',1,'add'); } }
        // it can always be hooked, even with a full hook
        for (const o of fish) { if (o.dead || o.jelly || o.pred || !o.f || (o.f.special != 'ohdang' && o.f.special != 'fishmax')) continue; if (nearHook(o.x, o.f.s*(o.f.special == 'fishmax' ? .9 : 1) + 12) && Math.abs(o.d - hd)*PXM < o.f.s*.6 + 12) { if (o.f.special == 'fishmax') { catchFISH(o); continue; } catchIt(o); say('🌈🌈 YOU CAUGHT ' + o.f.n.toUpperCase() + '!!! 🌈🌈', 5); flash = 1; } }
        const hA2 = AB(hd); if (hA2 > G.best) G.best = hA2; if (hA2 > (G.deepest||0)) { G.deepest = hA2; stat(api,'fishDepth',Math.floor(hA2),'max'); }
        if (base !== 0 && (hd > 1e7 || hd < 500)) rebase(); }
      if (combo && t - lastCatch > 1.6) combo = 0; }
    const want = phase == 'drop' ? hd - (230 - SURF)/PXM : phase == 'reel' ? hd - (440 - SURF)/PXM : 0;
    // the catch card closes by itself after 5 s (or tap to close it sooner)
    if (phase == 'tally' && tally && !panel && t - (tally.at || 0) > 5) toSurface();
    camD += (Math.max(0, want) - camD) * Math.min(1, dt * (phase == 'surface' || phase == 'tally' ? 3 : 8)); if (phase == 'drop' && hd - camD > (H - SURF - 60)/PXM) camD = hd - (H - SURF - 60)/PXM; camD = Math.max(Math.max(0, want) - 60, Math.min(Math.max(0, want) + 60, camD));
    draw(); });
  // one-time rebalance for saves from before the Nov 2026 update: your line still reaches just as deep (Mega Spool levels are converted),
  // and giant coin piles shrink to the new scale (about 20 full dives' worth of fish at your depth). Fish Book, spots and other upgrades stay.
  if ((G.bal || 0) < 2) { try { const L = UL('line'), oldLine = Math.min(FLOOR, (30 + 12*L + .6*L*L) * Math.pow(2, UL('spool')) * (1 + .1*(G.pearls || 0)));
      if (UL('spool') > 0) { let k = 0; G.upg.spool = 0; while (k < 180 && lineM(L) < oldLine * .999) G.upg.spool = ++k; }
      const mult = Math.max(...LOCS.filter(o => G.locs[o.k]).map(o => o.mult), 1), fair = fin(20 * capN() * 4 * Math.pow(2.3, 7) * 4 * mult * depthMult(lineM(L)) * coinMult());
      if (G.coins > fair) G.coins = fair; if (G.run > fair) G.run = fair; if (G.tot > fair * 10) G.tot = fair * 10;
    } catch(e) { console.error('[fishing] rebalance failed', e); } G.bal = 2; save(); }
  refreshBar();
  A._dbg = A._dbg || {}; A._dbg.fishDeep = {pearls:() => pearlsFor(), setRun:v => { G.run = v; }, fishOf:rr => ALL.find(x => (x.r | 0) == rr && x.look && !x.bird && !x.junk && !x.chest) || ALL[0], lv:() => ({flv:G.flv | 0, fxp:G.fxp || 0, need:flNeed(G.flv | 0), mult:flvM(), line:lineM(UL('line')), use:lineUse()}), finish:() => finishDive(), caughtSet:list => { caught = list; }, st:() => ({phase, st, depth:AB(hd), maxD, reel:reelEff(), sink:sinkEff()}), deep:(mx, at) => { maxD = mx; skipD = at; base = 0; hd = at; rebase(); phase = 'drop'; }, G:o => Object.assign(G, o), up:() => startReel('Coming up!')};   /* 27l: test hooks only */
  A._dbg = A._dbg || {}; A._dbg.fish = { birdPic: (s0) => SKYALL.filter(f => f.bird).map(f => { const cv = document.createElement('canvas'); cv.width = s0*5; cv.height = s0*3.2; const g0 = g; try { g = cv.getContext('2d'); g.translate(s0*2.6, s0*1.7); drawBird(f, s0, .7 - t*10); } catch(e) { console.error(e); } g = g0; return {n:f.n, src:cv.toDataURL()}; }), encyclo: () => { const it = f => ({n:f.n, r:RN[f.r], c:RC[f.r], src:fishIcon(f)});
      const big = f => { const cv = document.createElement('canvas'); cv.width = 760; cv.height = 520; const g0 = g; try { g = cv.getContext('2d'); g.translate(380, 300); drawFish({f, vx:1, ph:0, gold:false}, 0, 0); } catch(e) {} g = g0; return cv.toDataURL(); };
      const fishG = LOCS.map(L => ({g:L.n, items:[].concat(...FISH[L.k]).concat(SPEC[L.k].filter(f => f.special != 'fishmax')).map(it)}));
      fishG.push({g:'Deep layer guardians', items:GUARD.map(it)}, {g:'Secret fish', items:Object.values(SECRET).map(it)}, {g:'Fishing Planet', items:PFISH.map(it)}, {g:'Junk & treasure', items:[BOOT, CHEST].map(it)});
      const skyG = SKY.map((z, i) => ({g:SKYZ[i].n, items:z.map(it)}));
      return {fish:fishG, sky:skyG, FISH:big(SPEC.fwish[3]), BIRD:big(BIRDMAX)}; }, G, SG, PG, planet: () => ({phase, pPow, pCast, pT, pBite, pWin: pWin(), pTen, pDist, pKg, fish: pFish && pFish.n, nibs: pNibs.slice()}), skyAll: () => SKYALL.length, spawnBIRD: () => spawnBIRD(), sky: () => ({alt, skyMax, cr: skyCr.filter(o => !o.dead && !o.zap).map(o => ({x:o.x, r:o.r})), zaps: skyCr.filter(o => o.zap).length}), s: () => ({st, phase, hd: base + hd, maxD, base, caught:caught.length, score, fish:fish.length, camD}), press, setX: x => { tx = x; }, fishes: () => fish.filter(o => !o.dead).map(o => ({x:o.x, d:o.d, j:!!(o.jelly || o.pred)})), hx: () => hx, ohTest: d => ({chance: ohChance(d), txt: ohTxt(d)}), caughtNames: () => caught.map(c2 => c2.f.n), autoBuy: keys => { let n = 0, go = true; while (go && n < 50) { go = false; let best = null, bc = Infinity; for (const u of UP) { if (!keys.includes(u.k) || (u.max != null && UL(u.k) >= u.max)) continue; const c = cost(u, UL(u.k)); if (c < bc) { bc = c; best = u; } } if (best && G.coins >= bc) { G.coins -= bc; G.upg[best.k] = UL(best.k) + 1; n++; go = true; } } return n; }, bookCount: () => ALL.filter(f => book()[f.k]).length, fillBook: (skip, leave) => { let n = 0; LOCS.filter(o => o.k != skip).forEach(o => [].concat(...FISH[o.k]).concat(SPEC[o.k]).forEach(f => { if (n++ >= (leave == null ? 1e9 : leave)) return; book()[f.k] = 1; })); return n; }, spawnFISH: () => spawnFISH(), spawnOh: () => { const f = SPEC[G.loc][2]; fish.push({f, x:W/2, d:hd + 22, vx:14, ph:0, gold:false}); }, econ: () => { const keep = JSON.stringify(G.upg), out = []; const sp = UP.find(u => u.k == 'spool'); for (let k = 0; k <= 192; k += 12) { G.upg = {line:60, spool:k}; const d = lineM(60); out.push({k, line: d.toExponential(2), layer: zoneName(d), pos: +layerPos(d).toFixed(2), cost: cost(sp, k).toExponential(2), fish: fishVal(FISH.coast[7][3], d).toExponential(2)}); } G.upg = JSON.parse(keep); return out; }, newTest: (d, n) => { let k = 0; for (let i = 0; i < n; i++) { const f = pick(d); if (!f.junk && !f.chest && !book()[f.k]) k++; } return k / n; }, rarTest: (d, n) => { const c = {}; for (let k = 0; k < n; k++) { const f = pick(d); const nm = f.junk ? 'boot' : f.chest ? 'chest' : RN[f.r]; c[nm] = (c[nm]||0) + 1; } return {c, dens: +density(d).toFixed(2)}; }, gallery: () => ALL.map(f => ({n:f.n, sh:f.look ? f.look.shape : '', src:fishIcon(f)})) };
  // ---- save & resume (Save & leave, reloads, closing the browser): coins & upgrades live in the game data; the trip's points here ----
  api.snap && api.snap(() => (st == 'play' && score > 0) ? {v:2, score} : null);
  { const R0 = api.resume; if (R0 && (R0.v == 1 || R0.v == 2)) { try { score = Math.max(0, fin(R0.score)); api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] fishing resume failed', e); } } }
  A.admins = A.admins || {}; A.admins.fishing = [
    {label:'Add coins', num:1e6, min:1, run:n => { G.coins = fin(G.coins + n); save(); refreshBar(); }},
    {label:'Add feathers', num:1e6, min:1, run:n => { SG.feathers = fin(SG.feathers + n); save(); }},
    {label:'Add bucks', num:1e4, min:1, run:n => { PG.bucks = fin(PG.bucks + n); save(); }},
    {label:'Fill Fish Book', run:() => { ALL.forEach(f => { book()[f.k] = Math.max(1, book()[f.k] || 0); }); save(); }}];
  return () => { offK(); offL(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); save(); if (A.admins) delete A.admins.fishing; };
}});

// =====================================================================================================
// BEAT HOPPER — notes fly at the box from all four sides; hit each with its arrow as it reaches its square, in time with the music.
// =====================================================================================================
A.register('rhythm', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const {c,g,w,h} = A.canvas(host, 480, 480); c.style.touchAction = 'none';
  // 38r (Games Polish, lap 1): the stage sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp = 'bh-wrap'; host.appendChild(wrap); wrap.appendChild(c);
  /* 29d (Jonah: "more like a square and beats come at you from all four sides"): a box in the middle, notes fly in from the left, below, above and right; the arrow for that side hits them */
  const CX = w/2, CY = h/2 + 14, BOX = 30, HD = 78, FAR = 228, DIRS = [[-1,0],[0,1],[0,-1],[1,0]], SIDE = (x, y) => { const dx = x - CX, dy = y - CY; return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 3) : (dy > 0 ? 1 : 2); }, COLS = ['#E0563F','#E8B33A','#4FA862','#5DB3D6'], ALT = ['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'], ARW = [Math.PI, Math.PI/2, -Math.PI/2, 0],   /* 29c (Jonah: arrows only): the lanes are the arrow keys, D F J K are gone */ NOTE_F = [262,330,392,523];
  let st = 'ready', notes, score, combo, best, miss, songT, bpm, beat, nextBeat, t = 0, flash = [0,0,0,0], judge = '', judgeT = 0, quiz = false, song = 0;

  // ---- 38r (Games Polish, lap 1): drawn stage and Hopper, hit feel, stamina bar, song summary, records, note shapes, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:CX - 150, y:h - 84, w:144, h:36};
  // records live on this device only (like wl-2048-rec and wl-hockey-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-rhythm-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-rhythm-rec', JSON.stringify(REC)); } catch(e) {} };
  const SH = [{k:'tile', n:'Tile', need:0}, {k:'leaf', n:'Leaf', need:15}, {k:'acorn', n:'Acorn', need:40}, {k:'star', n:'Star', need:80}];   // note shapes, earned by your best combo
  const shNow = () => { const e = SH.find(q => q.k == REC.sh); return e && rn('bc') >= e.need ? e.k : 'tile'; };
  let perf = 0, good = 0, missAll = 0, judgeLane = 0, judgePts = 0, hopT = 0, hopLane = 0, sadT = 0, banT = 0, banTxt = '', overT = 0, newSh = '', newBest = false, helpOpen = false, helpEl = null, shape = shNow();
  const parts = [], rings = [];
  // ---- 41b (Games Polish, lap 2): a pause button and a count-in, the saved song kept until it is continued, the Song Book (three written songs with stars) and hats for the Hopper ----
  let paused = false, cntT = 0, pend = null, badSnap = null, book = 0, bkTotal = 0, bkEnd = 0, bkStars = 0, bkNew = false, bkHat = '';
  // ---- 42x (Games Polish, lap 3): long notes (hold the side until the ribbon ends) in a fourth written song, a tune under the written songs, Enter pauses, a hidden page pauses ----
  const held = [null, null, null, null], ptrL = {}, GRACE = .12, TUNE = [null, [131,98,110,87], [110,131,87,98], [131,110,147,98], [87,110,98,131]]; let holds = 0, bkHolds = 0;
  // a long note ends: ok true = held to the end (a bonus), false = let go early (the combo ends), null = dropped by a pause (nothing lost, no bonus)
  const holdEnd = (lane, ok) => { const n = held[lane]; if (!n) return; held[lane] = null;
    if (ok) { n.hold = 2; holds++; if (!bkSlow) REC.hd = rn('hd') + 1; const pts = 50*multNow(); score += pts; judge = 'HELD'; judgeT = .4; judgeLane = lane; judgePts = pts; hopT = .2; hopLane = lane; A.tone(NOTE_F[lane]*2, .16, 'triangle', .05);
      if (!A.lowFx) { const [dx, dy] = DIRS[lane]; rings.push({lane, l:.28, m:.28, big:true}); burst(CX + dx*HD, CY + dy*HD, 7, 170, '#F6E3A1'); } }
    else { n.hold = 3; if (ok === false) { brk(); judge = 'LET GO'; judgeT = .4; judgeLane = lane; judgePts = 0; A.tone(180, .05, 'triangle', .03); } } };
  const release = lane => { const n = held[lane]; if (!n || st != 'play' || paused) return; holdEnd(lane, songT >= n.at + n.len - GRACE); };
  // ---- 44y (Games Polish, lap 4): H and B open the cards and Tab walks them, Song 5 (long notes and double notes, a string of drawn lanterns), FULL COMBO, a fifth hat ----
  let bkFull = false, kbFoc = false;
  const PB = {x:w - 30, y:h - 56, r:15}, SBB = {x:CX + 6, y:h - 84, w:144, h:36};
  // a written song: one character is half a beat. L D U R = one note from that side, 1 = left and right together, 2 = up and down together, a dot = a rest
  const SONGS = [null,
    {n:'Pond Hop', bpm:92, s:'L...R...L...R...U...D...U...D...L.R.L.R.U.D.U.D.L...U...R...D...L.L.R.R.U.U.D.D.L.U.R.D.L.U.R.D.L.R.U.D.R.L.D.U.L.L.U.U.R.R.D.D.L.U.R.D.1...2...'},
    {n:'Reed Shuffle', bpm:108, s:'L.R.L.R.U.DDU.D.L.RRL.R.U.D.U.D.LURD....RDLU....L.U.R.D.LLRRUUDDL.RRL.R.U.DDU.D.LURD....RDLU....L.L.R.R.UDUD....R.LLR.L.D.UUD.U.LURDRDLUL.U.R.D.LLRRUUDD1...2...1.......'},
    {n:'Firefly Reel', bpm:124, s:'L.R.U.D.LRLRU.D.UDUDL.R.1...2...LURDLURDU.U.DD..L.L.RR..1.LR2.UDLRLRU.D.UDUDL.R.RDLURDLU1.2.1.2.L.RRL.RRU.DDU.DDLURDRDLU1.LR2.UDLRLRUDUDLURDLURD1.2.1.2.LLRRUUDD1.2.1.......'},
    // 42x: a small letter is a long note from that side, two beats long (four characters); the characters after it play on as usual
    {n:'Moonlit Glide', bpm:100, s:'l.......r.......' + 'u.......d.......' + 'l...R...r...L...' + 'u...D...d...U...' + 'L.R.U.D.l.R.R...' + 'R.L.D.U.r.L.L...' + 'u.D.D...d.U.U...' + 'L.U.R.D.L.U.R.D.' + 'l.U.D...r.D.U...' + 'u.L.R...d.R.L...' + 'LLRRl.R.UUDDu.D.' + 'l.R.U.D.r.L.D.U.' + 'L.R.L.R.U.D.U.D.' + 'l.R.r.L.u.D.d.U.' + '1...2...l...r...' + 'u...d...1.......'},
    // 44y: long notes and double notes in one song. A long note never has a double note or a note of its own side inside it, so two fingers (or two arrow keys) are always enough.
    {n:'Lantern Leap', bpm:116, s:'L.R.U.D.1...2...' + 'l...R.R.r...L.L.' + 'u...D.D.d...U.U.' + 'LURDl...RDLUr...' + '1.2.1.2.u.L.R...' + 'd.R.L...1...2...' + 'l.U.D.U.r.D.U.D.' + 'u.L.R.L.d.R.L.R.' + 'LLRRUUDD1.2.1.2.' + 'l.UDr.DUu.LRd.RL' + 'L.R.1...U.D.2...' + 'l.U.D...r.D.U...' + 'LURDRDLU1.2.1...' + 'u.L.d.R.l.U.r.D.' + 'L.L.R.R.U.U.D.D.' + '1.LR2.UD1.LR2.UD' + 'l...r...u...d...' + '1...2...1.......'}];
  const HATS = [{k:'none', n:'No hat', need:0}, {k:'straw', n:'Straw hat', need:2}, {k:'flower', n:'Flower crown', need:5}, {k:'crown', n:'Gold crown', need:8}, {k:'feather', n:'Feather cap', need:12}];
  const bkRec = i => { const o = REC.sb && typeof REC.sb == 'object' ? REC.sb[i] : null, s0 = o ? Math.floor(Number(o.s)) : 0, p0 = o ? Math.floor(Number(o.p)) : 0; return {s: s0 > 0 ? Math.min(3, s0) : 0, p: p0 > 0 && p0 < 1e12 ? p0 : 0, f: o && o.f ? 1 : 0}; };
  const starsAll = () => { let k = 0; for (let i = 1; i < SONGS.length; i++) k += bkRec(i).s; return k; }, STARMAX = (SONGS.length - 1)*3, bkOpen = i => i == 1 ? rn('sg') >= 1 : i > 1 && i < SONGS.length && bkRec(i - 1).s >= 1;
  const hatNow = () => { const e = HATS.find(q => q.k == REC.ht); return e && starsAll() >= e.need ? e.k : 'none'; };
  const bkLen = S => 4*60/S.bpm + S.s.length*30/S.bpm;
  // ---- 46l (Games Polish, lap 5): medals read from the records players already have, a Medals card, the Lily pad for 6 medal points, a full combo mark on a song, a late note is no longer counted twice ----
  const MED = [{k:'c', n:'Big Combo', lim:[25,60,120], v:() => rn('bc'), u:'notes in a row', one:'note in a row'}, {k:'p', n:'Perfect Ear', lim:[20,50,100], v:() => rn('bp'), u:'Perfects in one endless song', one:'Perfect in one endless song'}, {k:'t', n:'Long Dance', lim:[60,120,180], v:() => rn('bt'), tm:1, u:'in one endless song'}, {k:'s', n:'Star Dancer', lim:[5,10,14], v:() => starsAll(), u:'Song Book stars', one:'Song Book star'}, {k:'f', n:'Full Combo', lim:[1,3,6], v:() => rn('fc'), u:'full combos in the Song Book', one:'full combo in the Song Book'}];
  const MN = ['', 'Bronze', 'Silver', 'Gold'], MC = ['', '#C08A54', '#C9CCD1', '#E8B33A'], LILY_NEED = 6;
  let newMd = null, lilyNew = false, padOn = false;
  const medalOf = e => { if (recBad) return 0; const v = e.v(); return v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; }, mPts = () => MED.reduce((k, e) => k + medalOf(e), 0), padNow = () => REC.pd === 1 && mPts() >= LILY_NEED, fmtM = (e, v) => e.tm ? mmss(v) : String(v);
  // a record has just moved: m0 and p0 are the medal and the medal points from before. Returns the new medal (1..3) or 0.
  const gotMedal = (e, m0, p0) => { const m = medalOf(e); if (m <= m0) return 0; if (!newMd || m >= newMd.m) newMd = {k:e.k, n:e.n, m}; A.tone(660, .1, 'triangle', .05); setTimeout(() => A.tone(880, .16, 'triangle', .05), 110);
    if (p0 < LILY_NEED && mPts() >= LILY_NEED && REC.pd == null) { REC.pd = 1; lilyNew = true; } if (p0 < TOAD_NEED && mPts() >= TOAD_NEED && REC.pd !== 2) { REC.pd = 2; toadNew = true; }   /* 50z: the Toadstool is put on the first time it opens */ padOn = padNow(); return m; };
  const mdLine = () => newMd ? 'New: the ' + MN[newMd.m] + ' medal: ' + newMd.n + (toadNew ? '. It brings the Toadstool!' : lilyNew ? '. It brings the Lily pad!' : '') : '';
  // a drawn medal: two ribbon tails, a bronze, silver or gold disc with a ring and a star; m 0 = a dashed empty place
  const medalAt = (q, x, y, R, m) => { q.save(); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, R*.13);
    if (!m) { q.setLineDash([R*.3, R*.26]); q.globalAlpha = .5; q.beginPath(); q.arc(x, y + R*.25, R*.7, 0, TAU); q.stroke(); q.restore(); return; }
    for (const d of [-1, 1]) { q.fillStyle = d < 0 ? '#B5533C' : '#5DB3D6'; q.beginPath(); q.moveTo(x + d*R*.1, y - R*.2); q.lineTo(x + d*R*.56, y - R*.92); q.lineTo(x + d*R*.92, y - R*.72); q.lineTo(x + d*R*.5, y + R*.05); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = MC[m]; q.beginPath(); q.arc(x, y + R*.25, R*.7, 0, TAU); q.fill(); q.stroke(); q.globalAlpha = .4; q.lineWidth = Math.max(1, R*.07); q.beginPath(); q.arc(x, y + R*.25, R*.5, 0, TAU); q.stroke(); q.globalAlpha = 1;
    q.fillStyle = 'rgba(43,42,38,.72)'; q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = (i % 2 ? .16 : .36)*R; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r, y + R*.25 + Math.sin(a)*r); } q.closePath(); q.fill(); q.restore(); };
  // the pad in the middle: the old square, or the Lily pad (a round leaf with a notch, pale veins and a small pink flower)
  const padAt = (q, x, y, sz, lily) => { q.lineJoin = 'round';
    if (lily === 2) { const R = sz + 4; q.fillStyle = '#B5533C'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.arc(x, y, R, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = 'rgba(43,42,38,.28)'; q.lineWidth = 2; q.beginPath(); q.arc(x, y, R - 5.5, 0, TAU); q.stroke();   /* 50z: the Toadstool, a red-brown cap seen from above with cream spots */
      q.strokeStyle = INK; q.lineWidth = 1.8; q.fillStyle = '#F6E3A1'; for (const [a, d, r] of [[-2.45, .7, 5.2], [-.7, .72, 4.3], [.5, .7, 5], [1.62, .74, 3.8], [2.9, .71, 4.6]]) { q.beginPath(); q.arc(x + Math.cos(a)*R*d, y + Math.sin(a)*R*d, r*R/34, 0, TAU); q.fill(); q.stroke(); } return; }
    if (!lily) { q.fillStyle = '#2F6B4F'; rr(q, x - sz, y - sz, sz*2, sz*2, 14); q.fill(); q.strokeStyle = INK; q.lineWidth = 3; q.stroke(); q.strokeStyle = 'rgba(207,227,160,.35)'; q.lineWidth = 2; rr(q, x - sz + 6, y - sz + 6, sz*2 - 12, sz*2 - 12, 9); q.stroke(); return; }
    const R = sz + 3, a0 = .3, a1 = .9; q.fillStyle = '#3F8F5F'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.moveTo(x + 6, y + 5); q.lineTo(x + Math.cos(a1)*R, y + Math.sin(a1)*R); q.arc(x, y, R, a1, a0 + TAU, false); q.closePath(); q.fill(); q.stroke();
    q.strokeStyle = 'rgba(207,227,160,.42)'; q.lineWidth = 2; q.lineCap = 'round'; for (const a of [1.75, 2.6, 3.45, 4.3, 5.15, 6]) { q.beginPath(); q.moveTo(x + Math.cos(a)*R*.5, y + Math.sin(a)*R*.5); q.lineTo(x + Math.cos(a)*R*.84, y + Math.sin(a)*R*.84); q.stroke(); }
    const fx = x - R*.68, fy = y + R*.64; q.strokeStyle = INK; q.lineWidth = 1.8; q.fillStyle = '#E88FA6'; for (let i = 0; i < 5; i++) { const a = -Math.PI/2 + i*TAU/5; q.beginPath(); q.ellipse(fx + Math.cos(a)*4.6, fy + Math.sin(a)*4.6, 4.4, 2.9, a, 0, TAU); q.fill(); q.stroke(); } q.fillStyle = '#F6E3A1'; q.beginPath(); q.arc(fx, fy, 2.6, 0, TAU); q.fill(); q.stroke(); q.lineCap = 'butt'; };
  // ---- 48p (Games Polish, lap 6): a paused written song can be left, a practice speed for the written songs (no stars, nothing recorded), a tick at every number of the count-in, the medal points on the start screen ----
  let slow = false, bkSlow = false, sureT = 0, cntN = 0, left = false; const SLOWK = .75, LB = {x:CX - 100, y:CY + 46, w:200, h:36};
  // leave a paused written song: asked twice within 3 s. Nothing is written for a song that was left; what was earned while it played stays.
  const leave = () => { if (st != 'play' || !paused || !book || quiz) return false; if (sureT <= 0) { sureT = 3; A.tone(300, .05, 'triangle', .03); return false; } sureT = 0; for (let i = 0; i < 4; i++) holdEnd(i, null); paused = false; cntT = 0; book = 0; bkSlow = false; notes = []; score = 0; combo = 0; judgeT = 0; banT = 0; parts.length = 0; rings.length = 0; st = 'ready'; left = true; A.tone(180, .06, 'triangle', .03); return true; };
  // a drawn snail for the practice speed: a tan body, a red-brown shell with a pale spiral, two eye stalks that nod (k -1..1)
  const snailAt = (q, x, y, s, k) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK;
    q.lineWidth = 2; for (const [bx, ex, ey] of [[17, 15, -22 + k], [21, 25, -20 - k]]) { q.beginPath(); q.moveTo(bx, -10); q.lineTo(ex, ey); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(ex, ey, 2.2, 0, TAU); q.fill(); }
    q.lineWidth = 2.5; q.fillStyle = '#E3C16F'; q.beginPath(); q.moveTo(-27, 12); q.quadraticCurveTo(-27, 5, -17, 5); q.lineTo(9, 5); q.quadraticCurveTo(13, -2, 13, -9); q.quadraticCurveTo(19, -16, 25, -9); q.quadraticCurveTo(28, 2, 25, 8); q.quadraticCurveTo(23, 12, 17, 12); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#B5533C'; q.beginPath(); q.arc(-6, -5, 14.5, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = '#F6E3A1'; q.lineWidth = 2; q.beginPath(); for (let a = 0; a <= 9.6; a += .3) { const r = 1 + a*1.08; q[a ? 'lineTo' : 'moveTo'](-6 + Math.cos(a + 1)*r, -5 + Math.sin(a + 1)*r); } q.stroke();
    q.strokeStyle = INK; q.lineWidth = 1.6; q.beginPath(); q.arc(20.5, -1, 3, Math.PI*.15, Math.PI*.8); q.stroke(); q.restore(); };
  // ---- 50z (Games Polish, lap 7): a Medals pill on the start and end screens (a press opens the Medals card), a card opened by a finger takes no press until that finger has lifted,
  //      a word when a combo of 10 or more ends, a low stamina warning, the Toadstool pad for 12 medal points ----
  const TOAD_NEED = 12, MLB = {x:CX - 92, y:h - 42, w:184, h:32}; let ML = null, toadNew = false, lostT = 0, lostN = 0, lowSaid = false, ptrOpen = false, guardN = 0;
  const padK = () => { const p = mPts(); return REC.pd === 2 && p >= TOAD_NEED ? 2 : REC.pd === 1 && p >= LILY_NEED ? 1 : 0; };
  // a combo ends: from 10 up it is said (a banner when the line is free, a low tone) and the counter turns red for a moment
  const brk = () => { if (combo >= 10) { lostN = combo; lostT = .9; if (banT < .4) { banT = 1.3; banTxt = 'COMBO OF ' + combo + ' ENDED'; } A.tone(150, .08, 'triangle', .035); } combo = 0; };
  const setPause = on => { sureT = 0; if (on) { if (st != 'play' || quiz || paused) return; paused = true; for (let i = 0; i < 4; i++) holdEnd(i, null); } else { if (!paused) return; paused = false; cntT = 1.5; } };
  const beginBook = i => { const S = SONGS[i]; if (!S || quiz || st == 'play' || overT > 0 || __skip || !bkOpen(i)) return false; closeHelp();
    newMd = null; lilyNew = false; toadNew = false; newSh = ''; newBest = false; parts.length = 0; rings.length = 0; judgeT = 0; paused = false; cntT = 0; book = i; bkSlow = slow; left = false; bpm = S.bpm*(bkSlow ? SLOWK : 1);   /* 48p: practice speed */ beat = 60/bpm; notes = []; const t0 = 4*beat;
    for (let j = 0; j < S.s.length; j++) { const ch = S.s[j], at = t0 + j*beat/2, L = 'LDUR'.indexOf(ch); if (L >= 0) notes.push({lane:L, at, hit:false}); else if (ch == '1') notes.push({lane:0, at, hit:false}, {lane:3, at, hit:false}); else if (ch == '2') notes.push({lane:2, at, hit:false}, {lane:1, at, hit:false}); else if ('ldur'.indexOf(ch) >= 0) notes.push({lane:'ldur'.indexOf(ch), at, hit:false, len:2*beat}); }
    bkTotal = notes.length; bkHolds = notes.filter(n => n.len).length; holds = 0; held.fill(null); bkEnd = t0 + S.s.length*beat/2 + .8; score = 0; combo = 0; best = 0; miss = 0; songT = 0; nextBeat = 1e9; perf = 0; good = 0; missAll = 0; tick.b = -1; bkStars = 0; bkNew = false; bkHat = ''; bkFull = false; banT = 2.2; banTxt = (bkSlow ? 'PRACTICE' : 'SONG ' + i) + '  \u00b7  ' + S.n.toUpperCase(); st = 'play'; return true; };
  // a Song Book song is over: stars by the share of its notes you hit. Nothing here reaches the arcade score, the tickets or the achievement stat.
  const endBook = () => { for (let i = 0; i < 4; i++) holdEnd(i, null); st = 'over'; overT = .9; paused = false; if (bkSlow) { const h0 = perf + good, k0 = bkTotal ? h0/bkTotal : 0; bkStars = k0 >= .95 ? 3 : k0 >= .8 ? 2 : k0 >= .6 ? 1 : 0; bkFull = false; bkNew = false; bkHat = ''; A.sfx('point'); return; }   /* 48p: a practice song writes nothing */ const mS = medalOf(MED[3]), mF = medalOf(MED[4]), mP = mPts(); const hits = perf + good, pct = bkTotal ? hits/bkTotal : 0; bkStars = pct >= .95 ? 3 : pct >= .8 ? 2 : pct >= .6 ? 1 : 0; bkFull = bkTotal > 0 && hits >= bkTotal; if (bkFull) REC.fc = rn('fc') + 1;   /* 44y: every note of the song hit */
    const was = bkRec(book), all0 = starsAll(), sc = Math.round(score); bkNew = sc > was.p; if (!REC.sb || typeof REC.sb != 'object' || Array.isArray(REC.sb)) REC.sb = {}; REC.sb[book] = {s:Math.max(was.s, bkStars), p:Math.max(was.p, sc)}; if (was.f || bkFull) REC.sb[book].f = 1;   /* 46l: this song was once danced with every note hit */ REC.bd = rn('bd') + 1;
    const nh = HATS.filter(e => e.need > all0 && e.need <= starsAll()).pop(); if (nh) { REC.ht = nh.k; bkHat = nh.n; } gotMedal(MED[3], mS, mP); gotMedal(MED[4], mF, mP); saveRec(); A.sfx(bkStars ? 'win' : 'over'); if (bkFull) A.sfx('coin'); };
  const maxMissNow = () => A.D(14, 10, 7) + 2*A.U('life'), multNow = () => 1 + Math.floor((combo||0)/10)*.5;
  const burst = (x, y, n, sp, col) => { for (let i = 0; i < n; i++) { const a = Math.random()*TAU, v = sp*(.4 + Math.random()*.6); parts.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, l:.45, m:.45, c:col, r:2 + Math.random()*2}); } };
  const fxStep = dt => { hopT = Math.max(0, hopT - dt); lostT = Math.max(0, lostT - dt); sadT = Math.max(0, sadT - dt); banT = Math.max(0, banT - dt); overT = Math.max(0, overT - dt);
    for (const p of parts) { p.x += p.vx*dt; p.y += p.vy*dt; p.vx *= .92; p.vy *= .92; p.l -= dt; } for (let i = parts.length - 1; i >= 0; i--) if (parts[i].l <= 0) parts.splice(i, 1);
    for (const r of rings) r.l -= dt; for (let i = rings.length - 1; i >= 0; i--) if (rings[i].l <= 0) rings.splice(i, 1); };
  const onHit = (lane, perfect, pts) => { perf += perfect ? 1 : 0; good += perfect ? 0 : 1; if (!bkSlow) { REC.n = rn('n') + 1; if (perfect) REC.pn = rn('pn') + 1; } judgeLane = lane; judgePts = pts; hopT = .2; hopLane = lane; sadT = 0;
    if (!bkSlow && combo > rn('bc')) { const m0 = medalOf(MED[0]), p0 = mPts(); REC.bc = combo; newBest = true; const gm = gotMedal(MED[0], m0, p0); if (gm) { banT = 1.8; banTxt = MN[gm].toUpperCase() + ' MEDAL: BIG COMBO'; saveRec(); }   /* 46l */ const ne = SH.find(e => e.need == combo); if (ne && ne.need) { REC.sh = ne.k; shape = ne.k; newSh = ne.n; banT = 1.6; banTxt = 'NEW NOTE SHAPE: ' + ne.n.toUpperCase(); A.sfx('coin'); } }
    if (combo % 10 == 0) { if (banT < 1.2) { banT = 1.2; banTxt = 'COMBO ' + combo + '  ·  x' + multNow() + ' POINTS'; } A.sfx('point'); saveRec(); }
    if (!A.lowFx) { const [dx, dy] = DIRS[lane], x = CX + dx*HD, y = CY + dy*HD; rings.push({lane, l:.28, m:.28, big:perfect}); if (perfect) burst(x, y, 9, 190, '#F6E3A1'); else burst(x, y, 4, 120, COLS[lane]); } };
  const onMiss = (lane, tapOnly) => { judgeLane = lane; judgePts = 0; if (!tapOnly) { missAll++; sadT = .5; A.tone(120, .09, 'sawtooth', .035); } else A.tone(180, .04, 'triangle', .03); };
  const endSong = () => { quiz = false; st = 'over'; overT = .9; A.sfx('over'); stat(api,'rhythmCombo',best,'max');
    const m1 = medalOf(MED[1]), m2 = medalOf(MED[2]), p0 = mPts(); REC.sg = rn('sg') + 1; if (perf > rn('bp')) REC.bp = perf; if (Math.floor(songT) > rn('bt')) REC.bt = Math.floor(songT); gotMedal(MED[1], m1, p0); gotMedal(MED[2], m2, p0); saveRec(); api.over(Math.round(score)); };

  const reset = () => { lowSaid = false; lostT = 0; bkSlow = false; left = false; newMd = null; lilyNew = false; toadNew = false; newSh = ''; newBest = false; parts.length = 0; rings.length = 0; banT = 0; judgeT = 0; book = 0; held.fill(null); holds = 0; bkHolds = 0; if (__skip) { __skip = false; return; } notes = []; score = 0; combo = 0; best = 0; miss = 0; songT = 0; bpm = A.D(96,116,136); beat = 60/bpm; nextBeat = 1.5; song++; perf = 0; good = 0; missAll = 0; api.score(0); };
  const fallT = () => A.D(2.2, 1.8, 1.45) / (1 + .06*A.U('slow') * -1 + 0);
  const spawn = () => { const pat = ((song*31) + Math.floor(nextBeat/beat)) % 7, lane = (Math.floor(nextBeat/beat*3 + song) % 4 + (pat > 4 ? 2 : 0)) % 4;
    notes.push({lane, at:nextBeat, hit:false}); if (pat == 2 && nextBeat > 8) notes.push({lane:(lane+2)%4, at:nextBeat, hit:false}); if (pat == 5 && nextBeat > 16) notes.push({lane:(lane+1)%4, at:nextBeat + beat/2, hit:false}); };
  const begin = () => { if (quiz || helpOpen || overT > 0) return; if (book && st == 'over') { beginBook(book); return; } const ws = __skip; reset(); st = 'play'; paused = false; cntT = ws ? 1.5 : 0; if (ws) pend = null; else badSnap = null; };   /* 41b: a continued song counts in first; a Song Book song plays again */   /* 38r: the end screen stays for a moment, so the last arrow of a song cannot skip it */
  const tap = lane => { if (st != 'play') { begin(); return; } if (paused) { setPause(false); return; } if (cntT > 0) return; flash[lane] = .15; const win = .18 + .02*A.U('timing');
    let bestN = null, bd = 9; for (const n of notes) { if (n.hit || n.missed || n.lane != lane) continue; const d = Math.abs(n.at - songT); if (d < bd) { bd = d; bestN = n; } }
    if (bestN && bd < win) { bestN.hit = true; combo++; best = Math.max(best, combo); const perfect = bd < win*.4, pts = (perfect ? 100 : 50) * (1 + Math.floor(combo/10)*.5); score += pts; if (!book) api.score(Math.round(score)); judge = perfect ? 'PERFECT' : 'GOOD'; judgeT = .4; A.tone(NOTE_F[lane] * (perfect ? 2 : 1), .12, 'triangle', .06); onHit(lane, perfect, pts); if (bestN.len) { bestN.hold = 1; held[lane] = bestN; } }
    else { brk(); judge = 'MISS'; judgeT = .4; onMiss(lane, true); } };
  const offK = A.keys(e => { if (e.type != 'keydown' || e.repeat) return; const j = ALT.indexOf(e.key); if (j >= 0) { e.preventDefault && e.preventDefault(); tap(j); } else if (e.key == ' ' || e.key == 'Enter') { if (st != 'play') begin(); else if (paused) { e.preventDefault && e.preventDefault(); setPause(false); } else if (e.key == 'Enter' && cntT <= 0) setPause(true); } else if ((e.key == 'l' || e.key == 'L') && st == 'play' && paused && book && !e.ctrlKey && !e.metaKey && !e.altKey) leave();   /* 48p */ else if (st != 'play' && !quiz && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key == 'h' || e.key == 'H')) openHelp(); else if (st != 'play' && !quiz && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key == 'b' || e.key == 'B')) openBook(); });   /* 44y: H and B open the two cards from the start and end screens */   /* 42x: Enter pauses */
  const onKU = e => { const j = ALT.indexOf(e.key); if (j >= 0) release(j); }; window.addEventListener('keyup', onKU);
  c.addEventListener('pointerdown', e => { if (helpOpen) return; const q = pt(c, e, w, h); ptrOpen = true; try { if (st != 'play' && ML && q.x >= ML.x && q.x <= ML.x + ML.w && q.y >= ML.y && q.y <= ML.y + ML.h) { if (overT <= 0) openMed(); return; }   /* 50z */ if (st != 'play' && q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp(); return; } if (st != 'play' && q.x >= SBB.x && q.x <= SBB.x + SBB.w && q.y >= SBB.y && q.y <= SBB.y + SBB.h) { openBook(); return; } } finally { ptrOpen = false; }
    if (st == 'play' && !paused && !quiz && Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 7) { setPause(true); return; } if (st == 'play' && paused && book && !quiz && q.x >= LB.x && q.x <= LB.x + LB.w && q.y >= LB.y && q.y <= LB.y + LB.h) { leave(); return; }   /* 48p */ const ln = SIDE(q.x, q.y); ptrL[e.pointerId] = ln; tap(ln); });
  const onPU = e => { const ln = ptrL[e.pointerId]; if (ln != null) { delete ptrL[e.pointerId]; release(ln); } }; window.addEventListener('pointerup', onPU); window.addEventListener('pointercancel', onPU);
  const onBlur = () => setPause(true); window.addEventListener('blur', onBlur);
  const onVis = () => { if (document.hidden) setPause(true); }; document.addEventListener('visibilitychange', onVis);   /* 42x: a phone that switches apps */

  // ---- drawing ----
  const arrow = (q, x, y, a, sz, col, lw) => { q.save(); q.translate(x, y); q.rotate(a); q.strokeStyle = col; q.lineWidth = lw; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(-sz, 0); q.lineTo(sz, 0); q.moveTo(sz*.2, -sz*.75); q.lineTo(sz, 0); q.lineTo(sz*.2, sz*.75); q.stroke(); q.restore(); };
  // one note: the chosen shape in its side's colour with an even ink outline, the arrow on top
  const noteAt = (q, kind, x, y, lane, s) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 3; q.fillStyle = COLS[lane];
    if (kind == 'leaf') { q.save(); q.rotate(ARW[lane] + Math.PI/2); q.beginPath(); q.moveTo(0, -21); q.bezierCurveTo(21, -12, 20, 12, 0, 20); q.bezierCurveTo(-20, 12, -21, -12, 0, -21); q.closePath(); q.fill(); q.stroke(); q.lineWidth = 1.6; q.globalAlpha = .45; q.beginPath(); q.moveTo(0, 20); q.lineTo(0, 25); q.stroke(); q.restore(); }
    else if (kind == 'acorn') { q.beginPath(); q.moveTo(-15, -5); q.quadraticCurveTo(-14, 14, 0, 21); q.quadraticCurveTo(14, 14, 15, -5); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#8A5A2B'; rr(q, -18, -16, 36, 13, 6); q.fill(); q.stroke(); q.lineWidth = 3; q.lineCap = 'round'; q.beginPath(); q.moveTo(0, -16); q.lineTo(2, -21); q.stroke(); }
    else if (kind == 'star') { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 12.5 : 23; q[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r, Math.sin(a)*r + 1); } q.closePath(); q.fill(); q.stroke(); }
    else { rr(q, -17, -17, 34, 34, 9); q.fill(); q.stroke(); }
    arrow(q, 0, kind == 'acorn' ? 4 : kind == 'star' ? 1 : 0, ARW[lane], kind == 'star' ? 6.5 : 8, 'rgba(43,42,38,.85)', 3.5); q.restore(); };
  // the Hopper: a small drawn frog on the pad. It leans to the side you hit, bobs with the beat and frowns at a missed note.
  const frog = (q, x, y, lean, sq, sad, hat) => { const [lx, ly] = lean; q.save(); q.translate(x + lx*5, y + ly*5 + 1); q.scale(1 + sq*.14, 1 - sq*.14); q.strokeStyle = INK; q.lineJoin = 'round'; q.lineCap = 'round';
    q.lineWidth = 2; q.fillStyle = '#4F8F3F'; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(s*12, 13, 6.5, 3.6, 0, 0, TAU); q.fill(); q.stroke(); }
    q.lineWidth = 2.5; q.fillStyle = '#6FAE4E'; q.beginPath(); q.ellipse(0, 3, 15.5, 12, 0, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = '#CFE3A0'; q.beginPath(); q.ellipse(0, 8.5, 8, 5, 0, 0, TAU); q.fill();
    for (const s of [-1, 1]) { q.fillStyle = '#6FAE4E'; q.lineWidth = 2.5; q.beginPath(); q.arc(s*8, -9, 6.2, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(s*8, -9, 3.7, 0, TAU); q.fill(); q.fillStyle = INK; q.beginPath(); q.arc(s*8 + lx*1.4, -9 + ly*1.4, 1.9, 0, TAU); q.fill(); }
    q.lineWidth = 2; q.beginPath(); if (sad) q.arc(0, 5.5, 4.5, Math.PI*1.2, Math.PI*1.8); else q.arc(0, -1, 5, Math.PI*.2, Math.PI*.8); q.stroke(); 
    if (hat == 'straw') { q.lineWidth = 2; q.fillStyle = '#E3C16F'; q.beginPath(); q.ellipse(0, -14.5, 14, 3.6, 0, 0, TAU); q.fill(); q.stroke(); q.beginPath(); q.moveTo(-7.5, -15); q.quadraticCurveTo(-7, -25, 0, -25); q.quadraticCurveTo(7, -25, 7.5, -15); q.closePath(); q.fill(); q.stroke(); q.strokeStyle = '#B5533C'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(-6.6, -17.2); q.lineTo(6.6, -17.2); q.stroke(); }
    else if (hat == 'flower') { q.lineWidth = 1.6; [[-9, -15, '#E88FA6'], [9, -15, '#8FB7E8'], [0, -18, '#F6E3A1']].forEach(([fx, fy, fc]) => { q.fillStyle = fc; q.beginPath(); q.arc(fx, fy, 4.4, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#B5533C'; q.beginPath(); q.arc(fx, fy, 1.5, 0, TAU); q.fill(); }); }
    else if (hat == 'crown') { q.lineWidth = 2; q.fillStyle = '#E8B33A'; q.beginPath(); q.moveTo(-9.5, -13.5); q.lineTo(-11, -24); q.lineTo(-5, -19); q.lineTo(0, -26.5); q.lineTo(5, -19); q.lineTo(11, -24); q.lineTo(9.5, -13.5); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#B5533C'; q.beginPath(); q.arc(0, -17.5, 1.7, 0, TAU); q.fill(); }
    else if (hat == 'feather') { q.lineWidth = 2; q.fillStyle = '#F6E3A1'; q.save(); q.translate(5, -21); q.rotate(.6); q.beginPath(); q.moveTo(0, 2); q.bezierCurveTo(6, -3, 5, -11, 0, -15); q.bezierCurveTo(-5, -11, -6, -3, 0, 2); q.closePath(); q.fill(); q.stroke(); q.lineWidth = 1.2; q.beginPath(); q.moveTo(0, 1); q.lineTo(0, -11); q.stroke(); q.restore();
      q.lineWidth = 2; q.fillStyle = '#B5533C'; q.beginPath(); q.moveTo(-9, -14); q.quadraticCurveTo(-9, -25, 0, -25); q.quadraticCurveTo(9, -25, 9, -14); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(-9, -14); q.lineTo(15, -14); q.quadraticCurveTo(16, -11, 12, -11); q.lineTo(-9, -11.5); q.closePath(); q.fill(); q.stroke(); }   /* 44y */
    q.restore(); };
  const starAt = (q, x, y, r, on) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, rr2 = i % 2 ? r*.5 : r; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*rr2, y + Math.sin(a)*rr2); } q.closePath(); q.lineJoin = 'round'; q.fillStyle = on ? '#E8B33A' : 'rgba(120,112,100,.35)'; q.fill(); q.strokeStyle = INK; q.lineWidth = Math.max(1.5, r*.14); q.stroke(); };

  // 42x: a long note: a ribbon in its side's colour with an ink edge and a gold knot at its end; the note sits on the square while you hold
  const holdDraw = (n, ft) => { if (n.hold == 2) return; const [dx, dy] = DIRS[n.lane], on = n.hold == 1, k = (FAR - HD)/ft, raw = HD + (n.at - songT)*k, d1 = HD + (n.at + n.len - songT)*k, d0 = on ? HD : Math.max(BOX + 4, raw), e1 = Math.min(FAR + 40, d1), dim = n.missed || n.hold == 3;
    if (d1 < BOX + 4 || d0 > FAR + 40) return; g.globalAlpha = dim ? .35 : 1; g.lineCap = 'round';
    if (e1 > d0) { g.beginPath(); g.moveTo(CX + dx*d0, CY + dy*d0); g.lineTo(CX + dx*e1, CY + dy*e1); g.strokeStyle = INK; g.lineWidth = 24; g.stroke(); g.strokeStyle = COLS[n.lane]; g.lineWidth = 18; g.stroke(); g.strokeStyle = on ? 'rgba(255,255,255,.8)' : 'rgba(251,247,238,.4)'; g.lineWidth = on && !A.lowFx ? 5 + 2*Math.sin(t*18) : 5; g.stroke(); }
    if (d1 <= FAR + 40) { g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(CX + dx*d1, CY + dy*d1, 8.5, 0, TAU); g.fill(); g.stroke(); }
    if (on || (!n.hit && raw >= BOX)) noteAt(g, shape, CX + dx*d0, CY + dy*d0, n.lane, on ? 1.08 : 1); g.globalAlpha = 1; g.lineCap = 'butt'; };
  // 42x: a crescent moon over the written songs
  const moon = (x, y) => { const R = 24, r2 = 20, d = 11, f = -.5, a = .9734, b = 1.6961; g.beginPath(); g.arc(x, y, R, f + a, f - a + TAU, false); g.arc(x + Math.cos(f)*d, y + Math.sin(f)*d, r2, f - b, f + b - TAU, true); g.closePath(); g.fillStyle = '#F6E3A1'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); };
  // 44y: two strings of drawn paper lanterns over Song 5; they glow a little with the beat when Animations are on
  const lanterns = pulse => { const LC = ['#E0563F', '#E8B33A', '#E88FA6']; for (const [xa, xb, o] of [[14, 196, 0], [284, 466, 1]]) { const ym = 88, cy = 118, xm = (xa + xb)/2; g.strokeStyle = '#8A5A2B'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(xa, ym); g.quadraticCurveTo(xm, cy, xb, ym); g.stroke();
      [.2, .5, .8].forEach((k, i) => { const x = (1-k)*(1-k)*xa + 2*k*(1-k)*xm + k*k*xb, y = (1-k)*(1-k)*ym + 2*k*(1-k)*cy + k*k*ym, sw = A.lowFx ? 0 : Math.sin(t*1.6 + i*1.3 + o)*1.6; g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(sw*.4, 6); g.stroke(); g.translate(sw, 0);
        if (!A.lowFx) { g.fillStyle = 'rgba(246,227,161,'+(.10 + pulse*.14)+')'; g.beginPath(); g.arc(0, 18, 19, 0, TAU); g.fill(); }
        g.fillStyle = LC[(i + o) % 3]; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); g.ellipse(0, 18, 10, 11.5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(251,247,238,.55)'; g.beginPath(); g.ellipse(0, 18, 3.6, 8, 0, 0, TAU); g.fill();
        g.fillStyle = '#8A5A2B'; g.lineWidth = 2; rr(g, -5.5, 4.5, 11, 4.5, 1.5); g.fill(); g.stroke(); rr(g, -5.5, 27.5, 11, 4.5, 1.5); g.fill(); g.stroke(); g.restore(); }); } g.lineCap = 'butt'; };
  const STARS = [[58,70],[128,150],[92,398],[40,300],[410,64],[352,140],[438,330],[380,420],[150,440],[330,404],[150,60],[436,180]];
  const stage = pulse => { g.fillStyle = '#2E2440'; g.fillRect(0, 0, w, h);
    g.lineWidth = 2; for (let i = 0; i < 3; i++) { const r = 118 + i*52 + (A.lowFx ? 0 : pulse*(3 + i)); g.strokeStyle = 'rgba(246,227,161,'+(.07 - i*.015 + (A.lowFx ? 0 : pulse*.04))+')'; rr(g, CX - r, CY - r, r*2, r*2, 26 + i*8); g.stroke(); }   // rings that thump out from the pad
    STARS.forEach(([x, y], i) => { const k = A.lowFx ? .5 : .5 + .5*Math.sin(t*1.7 + i*1.9), s = 2.2 + k*1.6; g.fillStyle = 'rgba(246,227,161,'+(.18 + k*.22)+')'; g.beginPath(); g.moveTo(x, y - s*1.8); g.quadraticCurveTo(x, y, x + s*1.8, y); g.quadraticCurveTo(x, y, x, y + s*1.8); g.quadraticCurveTo(x, y, x - s*1.8, y); g.quadraticCurveTo(x, y, x, y - s*1.8); g.fill(); });
    if (book && st == 'play') { if (book == 5) lanterns(pulse); else moon(84, 112); if (bkSlow) { g.strokeStyle = 'rgba(246,227,161,.35)'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, 409); g.lineTo(116, 409); g.stroke(); g.lineCap = 'butt'; snailAt(g, 80 + (A.lowFx ? 0 : Math.sin(t*.7)*5), 396, 1, A.lowFx ? 0 : Math.sin(t*2.2)*1.4); } }
    for (let i = 0; i < 4; i++) { const [dx, dy] = DIRS[i], x0 = CX + dx*BOX, y0 = CY + dy*BOX, x1 = CX + dx*(FAR + 40), y1 = CY + dy*(FAR + 40), nx = dy*23, ny = dx*23;   // the four tracks
      g.lineCap = 'butt'; g.strokeStyle = '#3D3157'; g.lineWidth = 46; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (flash[i]) { g.strokeStyle = COLS[i]; g.globalAlpha = Math.min(.5, .12 + flash[i]*2.4); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.globalAlpha = 1; }
      g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.moveTo(x0 - nx, y0 - ny); g.lineTo(x1 - nx, y1 - ny); g.stroke(); } };
  const btn = (b, label) => { g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, b.x, b.y, b.w, b.h, 18); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; g.textAlign = 'center'; A.FT(g, label, b.x + b.w/2, b.y + b.h/2 + 5); };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(28,20,44,.86)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px '+A.font; const y0 = CY - 44 - lines.length*11; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*23, w - 36)); btn(HB, TOUCH ? 'How to play' : 'How to play (H)'); btn(SBB, TOUCH ? 'Song Book' : 'Song Book (B)');
    if (!recBad) { ML = MLB; g.fillStyle = 'rgba(28,20,44,.6)'; g.strokeStyle = '#F6E3A1'; g.lineWidth = 2; rr(g, MLB.x, MLB.y, MLB.w, MLB.h, 16); g.fill(); g.stroke(); medalAt(g, MLB.x + 26, MLB.y + 13, 11, Math.max(...MED.map(medalOf))); g.fillStyle = '#F6E3A1'; g.font = '700 14px '+A.font; g.textAlign = 'center'; A.FT(g, 'Medals: ' + mPts() + ' of ' + MED.length*3, MLB.x + MLB.w/2 + 14, MLB.y + 21); }   /* 50z: the Medals pill; a press opens the Medals card */
    return y0; };
  const mmss = s => Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2, '0');
  const draw = () => { ML = null; const ph = songT && beat ? (songT % beat) / beat : 0, pulse = st == 'play' ? Math.max(0, 1 - ph*4) : 0; stage(pulse);
    if (notes) { const ft = fallT(); for (const n of notes) { if (n.len) { holdDraw(n, ft); continue; } if (n.hit) continue; const d = HD + (n.at - songT) / ft * (FAR - HD); if (d < BOX || d > FAR + 40) continue; const [dx, dy] = DIRS[n.lane]; g.globalAlpha = n.missed ? .4 : 1; noteAt(g, shape, CX + dx*d, CY + dy*d, n.lane, 1); g.globalAlpha = 1; } }
    for (let i = 0; i < 4; i++) { const [dx, dy] = DIRS[i], x = CX + dx*HD, y = CY + dy*HD;   // where each side's notes must be hit
      g.fillStyle = 'rgba(20,14,32,.35)'; rr(g, x - 21, y - 21, 42, 42, 11); g.fill(); g.strokeStyle = COLS[i]; g.lineWidth = flash[i] ? 4.5 : 3; g.stroke(); arrow(g, x, y, ARW[i], 9, flash[i] ? '#fff' : 'rgba(255,255,255,.6)', 3.5); }
    for (const r of rings) { const k = 1 - r.l/r.m, [dx, dy] = DIRS[r.lane], x = CX + dx*HD, y = CY + dy*HD, s = 21 + k*(r.big ? 20 : 12); g.globalAlpha = 1 - k; g.strokeStyle = r.big ? '#F6E3A1' : COLS[r.lane]; g.lineWidth = r.big ? 4 : 3; rr(g, x - s, y - s, s*2, s*2, 11 + k*6); g.stroke(); g.globalAlpha = 1; }
    for (const p of parts) { g.globalAlpha = Math.max(0, p.l/p.m); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
    { const sz = BOX + (A.lowFx ? 0 : pulse*3); padAt(g, CX, CY, sz, padK());   // the pad in the middle, thumping with the beat
      const hk = hopT > 0 ? Math.sin((1 - hopT/.2)*Math.PI) : 0; frog(g, CX, CY, hopT > 0 ? [DIRS[hopLane][0]*hk, DIRS[hopLane][1]*hk] : [0, 0], A.lowFx ? 0 : (hk ? -hk*.6 : pulse*.5), sadT > 0, hatNow()); }
    // score, combo and the bonus it pays, stamina
    g.fillStyle = '#fff'; g.font = '700 18px '+A.font; g.textAlign = 'left'; A.FT(g, A.fmt(Math.round(score||0)), 12, 26); g.textAlign = 'right'; if (lostT > 0 && st == 'play') g.fillStyle = '#FF8A7A'; A.FT(g, 'Combo '+(combo||0), w-12, 26);
    if (st == 'play') { const m = multNow(); g.font = '600 12px '+A.font; g.fillStyle = m > 1 ? '#F6E3A1' : 'rgba(255,255,255,.55)'; A.FT(g, m > 1 ? 'x'+m+' points' : (10 - (combo||0) % 10)+' more for a bonus', w-12, 43);
      if (book) { const S = SONGS[book], k2 = Math.min(1, songT/bkEnd), bx = 12, by = h - 24, bw = 132; g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.75)'; A.FT(g, (bkSlow ? 'PRACTICE' : 'SONG '+book)+'  '+mmss(Math.min(songT, bkEnd))+' / '+mmss(bkEnd), bx, by - 6); g.fillStyle = '#1C142C'; rr(g, bx, by, bw, 12, 6); g.fill(); g.fillStyle = '#E8B33A'; rr(g, bx, by, Math.max(12, bw*k2), 12, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; rr(g, bx, by, bw, 12, 6); g.stroke(); } else {
      const mm = maxMissNow(), left = Math.max(0, mm - (miss||0)), k = left/mm, bx = 12, by = h - 24, bw = 132; g.textAlign = 'left'; g.fillStyle = left <= 2 ? '#FF8A7A' : 'rgba(255,255,255,.75)'; A.FT(g, 'STAMINA  '+left+' / '+mm, bx, by - 6);
      g.fillStyle = '#1C142C'; rr(g, bx, by, bw, 12, 6); g.fill(); if (k > 0) { g.fillStyle = k > .5 ? '#4FA862' : k > .25 ? '#E8B33A' : '#E0563F'; if (left <= 2 && !A.lowFx) g.globalAlpha = .5 + .5*Math.abs(Math.sin(t*6)); rr(g, bx, by, Math.max(12, bw*k), 12, 6); g.fill(); g.globalAlpha = 1; } g.strokeStyle = INK; g.lineWidth = 2; rr(g, bx, by, bw, 12, 6); g.stroke(); }
      if (!paused) { g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(PB.x, PB.y, PB.r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#015640'; rr(g, PB.x - 6, PB.y - 6.5, 4.2, 13, 1.5); g.fill(); rr(g, PB.x + 1.8, PB.y - 6.5, 4.2, 13, 1.5); g.fill(); }   // 41b: the pause button
      if (rn('bc')) { g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.55)'; A.FT(g, 'Best combo '+rn('bc'), w - 12, h - 14); } }
    if (judgeT > 0 && st == 'play') { const [dx, dy] = DIRS[judgeLane], jx = CX + (dx ? dx*142 : 96), jy = CY + (dy ? dy*128 : -44), pop = A.lowFx ? 1 : 1 + Math.max(0, judgeT - .3)*2; g.save(); g.translate(jx, jy); g.scale(pop, pop); g.globalAlpha = Math.min(1, judgeT*5); g.textAlign = 'center';
      g.fillStyle = judge == 'MISS' || judge == 'LET GO' ? '#FF8A7A' : judge == 'PERFECT' ? '#F6E3A1' : '#D5F367'; g.font = '800 20px '+A.font; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(judge, 0, 0); A.FT(g, judge, 0, 0); if (judgePts && judge != 'MISS') { g.font = '700 13px '+A.font; g.strokeText('+'+judgePts, 0, 17); A.FT(g, '+'+judgePts, 0, 17); } g.restore(); }
    if (banT > 0 && st == 'play') { const k = Math.min(1, banT*4, (banT > 1 ? 1 : 1)); g.globalAlpha = k; g.font = '800 14px '+A.font; const bw = g.measureText(banTxt).width + 28; g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, CX - bw/2, 50, bw, 28, 14); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, banTxt, CX, 69); g.globalAlpha = 1; }
    if (st == 'play' && paused) { g.fillStyle = 'rgba(28,20,44,.8)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '700 34px '+A.font; A.FT(g, 'PAUSED', w/2, CY - 96); g.fillStyle = '#fff'; g.font = '500 15px '+A.font; A.FT(g, TOUCH ? 'Tap to go on' : 'Tap or press Space to go on', w/2, CY - 66); if (book) { g.fillStyle = sureT > 0 ? '#F6E3A1' : '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, LB.x, LB.y, LB.w, LB.h, 18); g.fill(); g.stroke(); g.fillStyle = sureT > 0 ? INK : '#015640'; g.font = '700 15px '+A.font; A.FT(g, sureT > 0 ? (TOUCH ? 'Tap again to leave' : 'Again to leave (L)') : (TOUCH ? 'Leave this song' : 'Leave this song (L)'), LB.x + LB.w/2, LB.y + LB.h/2 + 5); } }
    else if (st == 'play' && cntT > 0) { const nn = Math.min(3, Math.ceil(cntT/.5)), kk = A.lowFx ? 1 : 1 + ((cntT/.5) % 1)*.25; g.save(); g.translate(CX, CY - 132); g.scale(kk, kk); g.textAlign = 'center'; g.font = '800 44px '+A.font; g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(String(nn), 0, 14); g.fillStyle = '#F6E3A1'; A.FT(g, String(nn), 0, 14); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 3; rr(g, 1.5, 1.5, w - 3, h - 3, 11); g.stroke();
    if (st == 'ready') overlay('BEAT HOPPER', __skip ? ['Saved game', TOUCH ? 'Tap to continue' : 'Tap or press Space to continue'] : ['Notes fly at the pad from all four sides.', TOUCH ? 'Tap a side as its note reaches the outlined square.' : 'Press the arrow for a side as its note', TOUCH ? 'Hit them in time and keep the combo going.' : 'reaches the outlined square (or tap that side).', TOUCH ? 'Tap to start' : 'Press an arrow or Space to start']);
    if (st == 'over' && book && bkSlow) { const hits = perf + good, S = SONGS[book], y0 = overlay('PRACTICE DONE', ['Song '+book+'  \u00b7  '+S.n+'  \u00b7  practice speed', 'Perfect '+perf+'  \u00b7  Good '+good+'  \u00b7  hit '+hits+' of '+bkTotal+' notes', bkHolds ? 'Long notes held to the end: '+holds+' of '+bkHolds : '', bkStars ? 'That many notes is worth '+bkStars+(bkStars == 1 ? ' star' : ' stars')+' at full speed.' : 'Hit 6 of every 10 notes and it is worth a star.', 'Practice earns no stars: turn it off in the Song Book.', overT > 0 ? '' : (TOUCH ? 'Tap to practise it again' : 'Tap or press Space to practise it again')].filter(Boolean), '#CFE3A0'); snailAt(g, CX - 4, y0 - 52, 1.25, 0); }   /* 48p */
    else if (st == 'over' && book) { const hits = perf + good, S = SONGS[book], y0 = overlay(bkFull ? 'FULL COMBO' : bkStars ? 'SONG DONE' : 'SO CLOSE', ['Song '+book+'  \u00b7  '+S.n, A.fmt(Math.round(score))+' points' + (bkNew ? '  (your best here)' : '') + '  \u00b7  best combo '+best, 'Perfect '+perf+'  \u00b7  Good '+good+'  \u00b7  hit '+hits+' of '+bkTotal+' notes', bkHolds ? 'Long notes held to the end: '+holds+' of '+bkHolds : '', bkHat ? 'New hat for the Hopper: '+bkHat+'!' : bkFull ? 'Every note of the song hit!' : bkStars < 3 ? (bkStars == 2 ? '95' : bkStars == 1 ? '80' : '60')+'% of the notes earns '+(bkStars ? 'the next star' : 'a star') : 'Every star earned!', mdLine(), overT > 0 ? '' : (TOUCH ? 'Tap to dance it again' : 'Tap or press Space to dance it again')].filter(Boolean), bkStars ? '#F6E3A1' : null);
      for (let i = 0; i < 3; i++) starAt(g, CX - 46 + i*46, y0 - 58 - (i == 1 ? 6 : 0), 19, i < bkStars); if (newMd) medalAt(g, CX - 150, y0 - 14, 17, newMd.m); }
    else if (st == 'over') { const hits = perf + good, all = hits + missAll, y0 = overlay('SONG OVER', [A.fmt(Math.round(score))+' points  ·  best combo '+best + (newBest ? '  (your best yet)' : ''), 'Perfect '+perf+'  ·  Good '+good+'  ·  Missed '+missAll, all ? 'On the beat: '+Math.round(hits/all*100)+'%  ·  song length '+mmss(songT) : '', newSh ? 'New note shape: '+newSh+'!' : '', mdLine(), overT > 0 ? '' : (TOUCH ? 'Tap to dance again' : 'Tap or press Space to dance again')].filter(Boolean), newSh || newBest || newMd ? '#F6E3A1' : null); if (newMd) medalAt(g, CX - 128, y0 - 14, 17, newMd.m); } };

  // ---- How to play card (rules, records, note shapes) ----
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  // 44y: the keyboard ring of a card (Tab and Shift+Tab). It is real focus plus a red outline; a mouse or finger press takes it away, and it keeps its place when the card is drawn again.
  const ring = el => { if (!helpEl) return; helpEl.querySelectorAll('[data-kb]').forEach(q => delete q.dataset.kb); if (el) { el.dataset.kb = '1'; kbFoc = true; try { el.focus({preventScroll:true}); } catch(e) {} } else kbFoc = false; };
  const cardFx = card => { const stl = document.createElement('style'); stl.textContent = '[data-gp^="bh-"] button{outline:none}[data-gp^="bh-"] button[data-kb="1"]{outline:3px solid #B5533C;outline-offset:1px}'; helpEl.appendChild(stl); card.addEventListener('pointerdown', () => ring(null), true);
    // 50z: on a phone the tap that opened a card from the board also pressed the card button that came up under the finger (a note shape was picked by the tap on How to play). A card opened by a press on the board takes no pointer until that press is over: 80 ms after it lifts, 0.7 s at most.
    if (ptrOpen) { const el = helpEl, my = ++guardN; el.style.pointerEvents = 'none'; el.dataset.guard = '1'; const free = () => { if (my != guardN) return; guardN++; window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); el.style.pointerEvents = ''; delete el.dataset.guard; }, up = () => setTimeout(free, 80); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); setTimeout(free, 700); } };
  const reCard = (fn, fid) => { const kb = kbFoc; closeHelp(); fn(); if (kb && helpEl) ring(helpEl.querySelector('[data-fid="'+fid+'"]')); };
  const openHelp = () => { if (helpOpen || st == 'play') return; helpOpen = true; kbFoc = false; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(28,20,44,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'bh-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:476px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    const line = (hd, tx) => { const d = mk('div', 'font-size:13px;line-height:1.28;margin:0 0 4px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    card.appendChild(mk('div', 'font-size:18px;font-weight:700;margin:0 0 6px', 'How to play'));
    line('Hit the notes.', 'Notes fly at the pad from all four sides. ' + (TOUCH ? 'Tap that side of the screen' : 'Press the arrow key for that side (or tap that side)') + ' just as the note sits inside its outlined square.');
    line('Points.', 'A hit is 50 points; right on the beat is PERFECT and pays 100. Every 10 hits in a row adds half again: x1.5, x2, x2.5 and up.');
    line('Stamina.', 'A note that slips past costs 1 stamina and ends your combo. A tap with no note there only ends the combo. The song speeds up as you last and ends when stamina runs out.');
    line('Also.', TOUCH ? 'The round button pauses. Try the Song Book too, and see Medals below.' : 'Enter or the round button pauses. H opens this card, B the Song Book, and Tab walks the buttons of a card. Medals are below.');
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:5px 0 3px', 'Your records on this device'));
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'bh-rec';
    [['Best combo', rn('bc'), 'bc'], ['Most Perfects in a song', rn('bp'), 'bp'], ['Longest song', mmss(rn('bt')), 'bt'], ['Notes hit in all', A.fmt(rn('n')), 'n'], ['Perfects in all', A.fmt(rn('pn')), 'pn'], ['Songs danced', rn('sg'), 'sg']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:5px 0 3px', 'Note shape (reach a bigger combo to earn more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); const cur = shNow();
    SH.forEach((e, i) => { const open = rn('bc') >= e.need, bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sh = e.k; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = '1';
      const cv = document.createElement('canvas'); cv.width = 88; cv.height = 88; cv.style.cssText = 'width:44px;height:44px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); noteAt(q, e.k, 22, 23, i, .8);
      bt.append(cv, mk('div', '', open ? e.n : 'Combo ' + e.need)); bt.dataset.fid = 'sh-' + e.k; if (open) bt.onclick = () => { REC.sh = e.k; shape = e.k; saveRec(); reCard(openHelp, 'sh-' + e.k); }; row.appendChild(bt); });
    card.appendChild(row);
    foot(card, 'Medals', 'tomed', () => reCard(openMed, 'tohelp'));
    helpEl.appendChild(card); cardFx(card); wrap.appendChild(helpEl); };
  // 46l: the foot of a card: a button to the other card and Got it
  const foot = (card, lab, fid, fn) => { const mk = (css, txt) => { const e = document.createElement('button'); e.style.cssText = 'border:none;border-radius:999px;padding:7px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;' + css; e.textContent = txt; e.dataset.live = '1'; return e; }, f = document.createElement('div'); f.style.cssText = 'display:flex;justify-content:center;gap:8px;margin:6px 0 0';
    const o = mk('background:#EDE9D8;color:#015640;box-shadow:inset 0 0 0 2px #015640', lab); o.dataset.gp = 'bh-' + fid; o.dataset.fid = fid; o.onclick = fn; const ok = mk('background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'bh-ok'; ok.onclick = closeHelp; f.append(o, ok); card.appendChild(f); };
  // 46l: the Medals card (five medals with their three limits, the medal points, the Lily pad). It opens from the How to play card and uses the same open flag.
  const openMed = () => { if (helpOpen || st == 'play') return; helpOpen = true; kbFoc = false; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(28,20,44,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'bh-med';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:476px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    card.appendChild(mk('div', 'font-size:18px;font-weight:700;margin:0 0 4px', 'Medals'));
    const intro = mk('div', 'font-size:12.5px;line-height:1.28;margin:0 0 6px', recBad ? 'Your records could not be read on this device, so no medals can be shown.' : 'Bronze, silver and gold in five places. They are read from your records on this device, so everything you did before counts.'); if (recBad) intro.dataset.gp = 'bh-mbad'; card.appendChild(intro);
    MED.forEach(e => { const m = medalOf(e), v = recBad ? 0 : e.v(), rowE = mk('div', 'display:flex;align-items:center;gap:8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:3px 8px;margin:0 0 4px'); rowE.dataset.md = e.k; rowE.dataset.m = m; rowE.dataset.v = v;
      const cv = document.createElement('canvas'); cv.width = 68; cv.height = 68; cv.style.cssText = 'width:34px;height:34px;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); medalAt(q, 17, 17, 15, m);
      const tx = mk('div', 'flex:1;min-width:0'); tx.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', e.n + (m ? '  \u00b7  ' + MN[m] : '')), mk('div', 'font-size:11px;font-weight:600;line-height:1.2', 'Your best: ' + fmtM(e, v) + ' ' + (v == 1 && e.one ? e.one : e.u)));
      const lims = mk('div', 'display:flex;gap:4px;flex:none'); e.lim.forEach((L, i) => { const d = mk('div', 'min-width:30px;text-align:center;border:1.5px solid '+INK+';border-radius:8px;padding:2px 3px;font-size:11.5px;font-weight:700;color:'+INK+';background:'+(m > i ? MC[i + 1] : '#FBF7EE')+';opacity:'+(m > i ? 1 : .6), fmtM(e, L)); d.dataset.tier = i + 1; d.dataset.got = m > i ? '1' : '0'; lims.appendChild(d); });
      rowE.append(cv, tx, lims); card.appendChild(rowE); });
    const pts = mPts(), open = pts >= LILY_NEED, on = padNow(), pl = mk('div', 'font-size:13px;font-weight:700;margin:5px 0 3px', 'Medal points: ' + pts + ' of ' + MED.length*3 + '  (bronze 1, silver 2, gold 3)'); pl.dataset.gp = 'bh-mpts'; pl.dataset.pts = pts; card.appendChild(pl);
    const prow = mk('div', 'display:flex;align-items:center;gap:8px'), bt = mk('button', 'flex:none;width:96px;border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.pd = '1'; bt.dataset.open = open ? '1' : '0'; bt.dataset.on = on ? '1' : '0'; bt.dataset.fid = 'pd'; if (open) bt.dataset.live = '1';
    const cv = document.createElement('canvas'); cv.width = 112; cv.height = 112; cv.style.cssText = 'width:56px;height:56px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(1.4, 1.4); padAt(q, 40, 40, 30, true); frog(q, 40, 40, [0, 0], 0, false, 'none');
    bt.append(cv, mk('div', '', open ? (on ? 'Lily pad: on' : 'Lily pad: off') : LILY_NEED + ' medal points')); if (open) bt.onclick = () => { REC.pd = on ? 0 : 1; padOn = padNow(); saveRec(); reCard(openMed, 'pd'); };
    const open2 = pts >= TOAD_NEED, on2 = padK() == 2, bt2 = mk('button', 'flex:none;width:96px;border:'+(on2 ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on2 ? '#F6E3A1' : '#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open2 ? 'pointer' : 'default')+';opacity:'+(open2 ? 1 : .55)); bt2.dataset.pd = '2'; bt2.dataset.open = open2 ? '1' : '0'; bt2.dataset.on = on2 ? '1' : '0'; bt2.dataset.fid = 'pd2'; if (open2) bt2.dataset.live = '1';   /* 50z: the Toadstool */
    { const cv2 = document.createElement('canvas'); cv2.width = 112; cv2.height = 112; cv2.style.cssText = 'width:56px;height:56px;display:block;margin:0 auto'; const q2 = cv2.getContext('2d'); q2.scale(1.4, 1.4); padAt(q2, 40, 40, 30, 2); frog(q2, 40, 40, [0, 0], 0, false, 'none'); bt2.append(cv2, mk('div', '', open2 ? (on2 ? 'Toadstool: on' : 'Toadstool: off') : TOAD_NEED + ' medal points')); if (open2) bt2.onclick = () => { REC.pd = on2 ? 0 : 2; padOn = padNow(); saveRec(); reCard(openMed, 'pd2'); }; }
    const ptx = mk('div', 'flex:1;font-size:12px;font-weight:600;line-height:1.3', open2 ? 'Two more looks for the pad in the middle. Press a picture to put it on or to take it off.' : open ? 'The Lily pad is another look for the pad in the middle. Press the picture to put it on or to take it off. The Toadstool opens at ' + TOAD_NEED + ' medal points.' : 'Reach ' + LILY_NEED + ' medal points to open the Lily pad and ' + TOAD_NEED + ' for the Toadstool: two more looks for the pad in the middle.'); ptx.dataset.gp = 'bh-ptx';
    prow.append(bt, bt2, ptx); card.appendChild(prow);
    foot(card, 'How to play', 'tohelp', () => reCard(openHelp, 'tomed'));
    helpEl.appendChild(card); cardFx(card); wrap.appendChild(helpEl); };
  // 41b: the Song Book card (the three written songs, their stars and best points, the Hopper's hats). It uses the same open flag as the How to play card.
  const openBook = () => { if (helpOpen || st == 'play') return; helpOpen = true; kbFoc = false; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(28,20,44,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'bh-book';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:476px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    card.appendChild(mk('div', 'font-size:18px;font-weight:700;margin:0 0 4px', 'Song Book'));
    card.appendChild(mk('div', 'font-size:12.5px;line-height:1.28;margin:0 0 6px', 'Five written songs with an end and no stamina. Hit 6 of every 10 notes for one star, 8 for two, nearly all for three; every note is a FULL COMBO (a green band). Songs 4 and 5 have long notes: hit one, then hold until its ribbon ends. Points here do not count for the arcade score.'));
    const btnCss = on => 'border:none;border-radius:999px;padding:6px 14px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:'+(on ? 'pointer' : 'default')+';background:'+(on ? '#015640' : '#B9B4A2')+';color:#fff;white-space:nowrap';
    for (let i = 1; i < SONGS.length; i++) { const S = SONGS[i], R = bkRec(i), open = bkOpen(i) && !__skip, rowE = mk('div', 'display:flex;align-items:center;gap:8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:2px 8px;margin:0 0 3px;opacity:'+(bkOpen(i) ? 1 : .6));
      const tx = mk('div', 'flex:1;min-width:0'); tx.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', 'Song '+i+'  \u00b7  '+S.n), mk('div', 'font-size:11px;font-weight:600;line-height:1.2', bkOpen(i) ? S.bpm+' beats a minute  \u00b7  '+mmss(bkLen(S))+(R.p ? '  \u00b7  best '+A.fmt(R.p) : '') : (i == 1 ? 'Dance one endless song to open it' : 'Earn a star in Song '+(i - 1)+' to open it')));
      const cv = document.createElement('canvas'); cv.width = 132; cv.height = 44; cv.style.cssText = 'width:66px;height:22px;flex:none'; cv.dataset.stars = R.s; const q = cv.getContext('2d'); q.scale(2, 2); cv.dataset.fc = R.f; if (R.f) { q.fillStyle = '#CFE3A0'; q.strokeStyle = INK; q.lineWidth = 1.5; rr(q, 1, 1.5, 64, 20, 10); q.fill(); q.stroke(); }   /* 46l: a green band behind the stars of a song with a full combo */ for (let j = 0; j < 3; j++) starAt(q, 11 + j*22, 11.5, R.f ? 7.5 : 9, j < R.s);
      const bt = mk('button', btnCss(open), slow ? 'Practise' : 'Play'); bt.dataset.bk = i; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = '1'; if (open) bt.onclick = () => { helpOpen = false; if (!beginBook(i)) helpOpen = true; };
      rowE.append(tx, cv, bt); card.appendChild(rowE); }
    { const rowE = mk('div', 'display:flex;align-items:center;gap:8px;padding:1px 8px 0;margin:0 0 2px'); rowE.append(__skip ? mk('div', 'flex:1;font-size:12px;font-weight:700;color:#B5533C', 'Continue your saved song first. The Song Book opens after it.') : mk('div', 'flex:1;font-size:12px;font-weight:600;line-height:1.2', slow ? 'Practice is on: slower songs, no stars.' : 'Practice plays a song slower, for no stars.')); if (!__skip) { const pb = mk('button', 'border:none;border-radius:999px;padding:6px 11px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap;background:'+(slow ? '#E8B33A' : '#EDE9D8')+';color:'+(slow ? INK : '#015640')+';box-shadow:inset 0 0 0 2px '+(slow ? INK : '#015640'), slow ? 'Practice: on' : 'Practice: off'); pb.dataset.gp = 'bh-prac'; pb.dataset.fid = 'prac'; pb.dataset.on = slow ? '1' : '0'; pb.dataset.live = '1'; pb.onclick = () => { slow = !slow; reCard(openBook, 'prac'); }; rowE.appendChild(pb); }   /* 48p: the practice speed */   /* 42x: the reminder sits next to its button, so the card with four songs still fits */ const bt = mk('button', btnCss(true), __skip ? 'Continue it' : 'Endless song'); bt.dataset.bk = 0; bt.dataset.live = '1'; bt.onclick = () => { closeHelp(); if (st == 'over') book = 0; begin(); }; rowE.appendChild(bt); card.appendChild(rowE); }
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 3px', 'Hats for the Hopper (you have ' + starsAll() + ' of ' + STARMAX + ' stars)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px'), cur = hatNow();
    HATS.forEach(e => { const open = starsAll() >= e.need, bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.ht = e.k; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = '1';
      const cv = document.createElement('canvas'); cv.width = 104; cv.height = 96; cv.style.cssText = 'width:45.5px;height:42px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); frog(q, 26, 30, [0, 0], 0, false, e.k);
      bt.append(cv, mk('div', '', open ? e.n : e.need + ' stars')); bt.dataset.fid = 'ht-' + e.k; if (open) bt.onclick = () => { REC.ht = e.k; saveRec(); reCard(openBook, 'ht-' + e.k); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'bh-ok'; ok.dataset.live = '1'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); cardFx(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a song under it
  const helpKey = e => { if (!helpOpen) return; const ae = document.activeElement;
    if (e.key == 'Tab' && helpEl) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L = [...helpEl.querySelectorAll('[data-live]')]; if (!L.length) return; let i = L.indexOf(ae); i = i < 0 ? (e.shiftKey ? L.length - 1 : 0) : (i + (e.shiftKey ? L.length - 1 : 1)) % L.length; ring(L[i]); return; }   /* 44y: Tab stays in the card */
    if (helpEl && !e.ctrlKey && !e.metaKey && !e.altKey && (((e.key == 'h' || e.key == 'H') && (helpEl.dataset.gp == 'bh-card' || helpEl.dataset.gp == 'bh-med')) || ((e.key == 'b' || e.key == 'B') && helpEl.dataset.gp == 'bh-book'))) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); return; }   /* 44y: the key that opened a card closes it again */
    if (/^[hHbB]$/.test(e.key)) { e.stopPropagation(); e.stopImmediatePropagation(); return; } if ((e.key == 'Enter' || e.key == ' ') && ae && helpEl && helpEl.contains(ae) && ae.dataset.live) { e.stopPropagation(); e.stopImmediatePropagation(); return; }   /* 42x: Enter or Space presses the focused button of the card */
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (/^Arrow/.test(e.key)) { e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown', helpKey, true);

  const offL = A.loop(dt => { t += dt; for (let i = 0; i < 4; i++) flash[i] = Math.max(0, flash[i] - dt); judgeT = Math.max(0, judgeT - dt); sureT = Math.max(0, sureT - dt); fxStep(dt); if (st == 'play' && !paused && !quiz && cntT > 0) cntT = Math.max(0, cntT - dt); else if (st != 'play') { cntT = 0; paused = false; }
    { const nn = st == 'play' && cntT > 0 ? Math.min(3, Math.ceil(cntT/.5)) : 0; if (nn != cntN) { if (st == 'play' && !paused && !quiz) A.tone(nn ? 520 : 780, nn ? .05 : .09, 'triangle', .04); cntN = nn; } }   /* 48p: a tick at 3, 2, 1 and a higher one when the song goes on */
    if (st == 'play' && !quiz && !paused && cntT <= 0) { songT += dt; while (nextBeat < songT + 3) { spawn(); nextBeat += beat; if (Math.floor(nextBeat/beat) % 32 == 0) { bpm += A.D(4,6,8); beat = 60/bpm; } }
      // backing beat
      const bi = Math.floor(songT / beat); if (bi !== tick.b) { tick.b = bi; if (!A.muted) { A.tone(bi % 4 == 0 ? 90 : 140, .06, 'sine', .07); if (bi % 2) A.tone(1800, .02, 'square', .01); if (book && TUNE[book] && bi >= 0) { const f = TUNE[book][Math.floor(bi/4) % 4]; A.tone(bi % 4 == 2 ? f*1.5 : f, .14, 'triangle', .04); } } }   /* 42x: a bass line under a written song */
      for (const n of notes) if (!n.hit && !n.missed && songT - n.at > Math.max(.25, .18 + .02*A.U('timing'))) {   /* 46l: with the Timing Window at level 4 or 5 a note was counted as missed while it could still be hit */ n.missed = true; brk(); miss++; judge = 'MISS'; judgeT = .4; onMiss(n.lane, false); if (!book) { const lf = maxMissNow() - miss; if (lf > 0 && lf <= 2 && !lowSaid) { lowSaid = true; banT = 1.5; banTxt = lf == 1 ? 'LAST STAMINA' : 'LOW STAMINA: 2 LEFT'; } }   /* 50z */ }
      for (let i = 0; i < 4; i++) { const n = held[i]; if (n && songT >= n.at + n.len) holdEnd(i, true); }
      notes = notes.filter(n => songT - n.at - (n.len || 0) < 1);
      const maxMiss = maxMissNow();
      if (book) { if (songT >= bkEnd) endBook(); }
      else if (miss >= maxMiss) { miss = 0; lowSaid = false; quiz = learn2(host, api, 'TOO MANY MISSES! ANSWER TO KEEP DANCING', () => { quiz = false; }, endSong); } }
    draw(); });
  const tick = {b:-1};
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  /* 41b: a loaded song is handed back unchanged until it is continued; a save that cannot be read is handed back untouched until a new endless song is being played; a Song Book song is never saved */
  api.snap && api.snap(() => (st == 'play' && !book) ? {v:1, notes, score, combo, best, miss, songT, bpm, beat, nextBeat, song, perf, good, missAll} : (__skip && pend) ? pend : badSnap);
  { const R0 = api.resume; if (R0) { const F = v => typeof v == 'number' && v === v && v >= 0 && v < 1e12, okN = R0.v == 1 && Array.isArray(R0.notes) && R0.notes.length < 600 && R0.notes.every(n => n && typeof n == 'object' && (n.lane === 0 || n.lane === 1 || n.lane === 2 || n.lane === 3) && typeof n.at == 'number' && n.at === n.at);
      if (okN && F(R0.score) && F(R0.combo) && F(R0.best) && F(R0.miss) && F(R0.songT) && F(R0.bpm) && R0.bpm >= 30 && R0.bpm < 2000 && F(R0.beat) && R0.beat > .01 && F(R0.nextBeat) && F(R0.song)) { pend = R0; ({score, combo, best, miss, songT, bpm, beat, nextBeat, song} = R0); notes = R0.notes.map(n => Object.assign({}, n)); perf = Math.max(0, Math.floor(Number(R0.perf)) || 0); good = Math.max(0, Math.floor(Number(R0.good)) || 0); missAll = Math.max(0, Math.floor(Number(R0.missAll)) || 0); tick.b = -1; api.score(Math.round(score)); __skip = true; st = 'ready'; }
      else { badSnap = R0; console.warn('[save] rhythm: a saved song could not be read; it is kept as it is'); } } }
  padOn = padNow();
  A._dbg = A._dbg || {}; A._dbg.rhythm = { leave: () => leave(), setSlow: v => { slow = !!v; }, snail: snailAt, gp: () => ({ML, TOAD_NEED, padK:padK(), toadNew, lostT, lostN, lowSaid, slow, bkSlow, sureT, LB, SLOWK, bpm, left, cntN, MED, LILY_NEED, med:MED.map(medalOf), mpts:mPts(), newMd, lilyNew, padOn, mline:mdLine(), st, score:Math.round(score||0), combo, best, miss, maxMiss:maxMissNow(), songT, perf, good, missAll, judge, judgeT, banT, banTxt, overT, paused, cntT, book, bkTotal, bkEnd, bkStars, bkNew, bkHat, bkFull, kbFoc, foc:(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.fid) || (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.bk != null ? 'bk-' + document.activeElement.dataset.bk : ''), hats:HATS.map(e => e.k), hat:hatNow(), stars:starsAll(), PB, SBB, pend:!!pend, bad:!!badSnap, parts:parts.length, rings:rings.length, helpOpen, HB, rec:REC, recBad, shape, newSh, notes:notes ? notes.length : 0, hopT, sadT, holds, bkHolds, held:held.map(n => n ? 1 : 0), STARMAX, songs:SONGS.length - 1, long:notes ? notes.filter(n => n.len).map(n => ({lane:n.lane, at:n.at, len:n.len, hold:n.hold || 0, hit:n.hit})) : []}),
    put: (lane, d) => { notes.push({lane, at:songT + (d||0), hit:false}); }, clear: () => { if (notes) notes.length = 0; nextBeat = songT + 60; }, set: o => { if (o.miss != null) miss = o.miss; if (o.combo != null) combo = o.combo; if (o.overT != null) overT = o.overT; if (o.songT != null) songT = o.songT; if (o.cntT != null) cntT = o.cntT; if (o.sureT != null) sureT = o.sureT; if (o.rec) { REC = o.rec; saveRec(); shape = shNow(); padOn = padNow(); } if (o.perf != null) perf = o.perf; }, help: () => openHelp(), medCard: () => openMed(), tap: l => tap(l), art: {medalAt, padAt},
    pause: on => setPause(on), bookCard: () => openBook(), book: i => beginBook(i), hitNext: keep => { const n = notes && notes.find(x => !x.hit && !x.missed); if (!n) return false; songT = n.at; tap(n.lane); if (n.len && !keep) { songT = n.at + n.len; holdEnd(n.lane, true); } return true; }, rel: lane => release(lane), vis: () => onVis(), songStr: i => SONGS[i] ? SONGS[i].s : '', snapNow: () => (st == 'play' && !book) ? 'live' : (__skip && pend) ? 'pend' : badSnap ? 'bad' : null };
  return () => { offK(); offL(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); window.removeEventListener('keyup', onKU); window.removeEventListener('pointerup', onPU); window.removeEventListener('pointercancel', onPU); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); };
}});

// =====================================================================================================
// MOSSY LEAP — short platformer levels (coins, spikes, moving platforms) with a boss every 5th level.
// 47k (Games Polish, lap 5): six medals read from the records, a Medals page, the Butterfly for 6 medal points, Give up on a paused High Trail game, five banners can wait.
// =====================================================================================================
A.register('platformer', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 39o (Games Polish, lap 1): the canvas sits in a centred wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:560px;height:360px;margin:0 auto'; wrap.dataset.gp = 'pl-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 560, 360); c.style.touchAction = 'none';
  const T = 28, K = keysDown();
  const LEVELS = [
    ['                                        ','                                        ','                                        ','                     o o                ','                    ====          o o   ','          o o                    ====   ','         ====       ^^    ===           ','   P                                  F ','==========  ======  ====  =====  =======','==========  ======  ====  =====  ======='],
    ['                                        ','                        o o o           ','                       =======          ','            o o                    o    ','           ====    ^              ===   ','   P              ===     M             ','=======    ^^           ====      ^   F ','=======  =====  ==            ======== ','=======  =====  ==   ====   ===========','=======  =====  ==   ====   ==========='],
    ['                                        ','              o o o                     ','             =======         o o o      ','      o                     =======     ','     ===          M               ^  F  ','  P        ^             ^^      ====== ','=====    ====  ==      =====          =','=====    ====  ==  ^^  =====  ==  ^^  =','=====    ====  ======  =====  ========','=====    ====  ======  =====  ========'],
    ['                                        ','     o o           o o o                ','    =====         =======       o o     ','               M               =====    ','  P      ^^         ^     ^^         F  ','======  ====      ====   ====   ======= ','======        ==                =======','======  ^^    ==  ^^  ==  ^^  ==  =====','======================================','======================================'],
    ['                                        ','                                        ','                                        ','                                        ','                                        ','  P                                     ','                                        ','                                        ','========================================','========================================'],
  ];
  // 41v (Games Polish, lap 2): the High Trail, five more hand-made levels. B = a bramble bug, S = a spring cap.
  const LEVELS2 = [['                                        ','                                        ','                                        ','                                        ','       oo           oo                  ','      ====  oo     ====   oo            ','                                   o    ','  P               B             ^    F  ','============  ============  ============','============  ============  ============'],['                                        ','                              oo        ','                        o    ====       ','                          ==            ','                        o ==            ','         ooo       oo     ==            ','                          ==        o   ','  P    B       ^        S ==      B   F ','=========   =======   ==================','=========   =======   =================='],['                                        ','                                 o F    ','                                ====    ','                             o          ','                            ===       o ','         o o o           o              ','     o                  ===             ','  P       M        B  ^               S ','=======         =======         ========','=======         =======         ========'],['                                        ','                        o o             ','                         B              ','                       =====  o o o     ','        o  o         o                  ','          B   o                M        ','       ======                           ','  P               ^  S             B  F ','======          ======        ==========','======          ======        =========='],['                                        ','                                     oF ','        ooo                         ====','       ====                             ','                                ===     ','           o      oo    oo   o          ','                            ===         ','  P  S          B    B         ^    B   ','==========   ===========   =============','==========   ===========   =============']];
  let st = 'ready', lvl = 0, map, p, coins, score, lives, cam, movers, boss, t = 0, quiz = false, total = 0, keepHp = null;
  // ---- 39o (Games Polish, lap 1): drawn world, hero and king, touch buttons, hit feel, records, looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2-72, y:h-74, w:144, h:34}, WY = 280;
  // records live on this device only (like wl-flappy-rec, wl-maze-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-plat-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-plat-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { REC[k] = rn(k) + 1; };
  // 43y (Games Polish, lap 3): trail stars (`tst`: the best 1 to 3 stars of each of the five trails; they only go up) and a fifth look earned with them
  const HAT_NEED = 8, stArr = () => { const a = Array.isArray(REC.tst) ? REC.tst : []; return [0, 1, 2, 3, 4].map(i => { const v = Math.floor(Number(a[i])); return v >= 1 && v <= 3 ? v : 0; }); }, starSum = () => stArr().reduce((a, b) => a + b, 0);
  // 45o (Games Polish, lap 4): High Trail medals, read from the trail stars players already have (no new record field), and a sixth look for the gold one
  const TMED = [5, 9, 12], MEDN = ['', 'Bronze', 'Silver', 'Gold'], MEDC = ['#D8D2C2', '#C98A54', '#C9CED6', '#F0C440'], medT = () => { const n = starSum(); return n >= TMED[2] ? 3 : n >= TMED[1] ? 2 : n >= TMED[0] ? 1 : 0; }, crownOpen = () => medT() >= 3;
  const medLine = () => { const m = medT(); return (m ? MEDN[m] + ' medal. ' : '') + (m < 3 ? MEDN[m + 1] + (m ? ' at ' : ' medal at ') + TMED[m] + ' stars.' : 'That is every medal.'); };
  const SK = [{k:'plain',n:'Mossy',need:0},{k:'scarf',n:'Red Scarf',need:2000},{k:'cap',n:'Mushroom Cap',need:6000},{k:'gold',n:'Gold Star',need:15000},{k:'hat',n:'Snow Hat',stars:HAT_NEED},{k:'crown',n:'Crown',crown:1}];   // looks, earned by best score (the Snow Hat by trail stars)
  const earned = e => e.crown ? crownOpen() : e.stars ? starSum() >= e.stars : rn('bs') >= e.need;
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && earned(e) ? e.k : 'plain'; };
  let skin = skNow(), helpOpen = false, helpEl = null, overT = 0, pops = [], parts = [], shT = 0, newSk = '', runCoins = 0, runKings = 0, runLv = 0, pb0 = 0, saidBest = false, ban = null, banQ = [], coy = 0, landT = 0, wasOn = true, stepT = 0, duskT = 0, nightT = 0, sawTouch = TOUCH, why = '';
  // 41v (Games Polish, lap 2): pause, a dazed moment after a hit, and the High Trail (its own records; it never reaches api.score / api.over, pays nothing and is never the saved game)
  let trail = false, paused = false, getT = 0, dazeT = 0, bugs = [], sprAt = null, runBugs = 0, helpPg = 0, cardT = 0, tHit = false, lvCoins = 0, starShow = null, kbFoc = false, newMed = 0;
  const NEED_T = 3, PB = {x:w/2, y:21}, TB = {x:w/2-72, y:h-116, w:144, h:34}, trailOpen = () => rn('lc') >= NEED_T, altTrail = () => !(st == 'over' && trail), sc = () => { if (!trail) api.score(score); };
  const clouds = [...Array(7)].map((_, i) => ({x:i*130 + (i*53)%60, y:26 + (i*37)%70, s:.6 + ((i*29)%10)/20}));
  const stars = [...Array(24)].map((_, i) => ({x:(i*73+31)%552+4, y:(i*47+13)%150+8, r:1+(i%3)*.5, p:i*1.7}));
  const pop = (x, y, txt, col) => { pops.push({x, y, txt, c:col || '#FBF7EE', t:.9}); if (pops.length > 12) pops.shift(); };
  const say = txt => { if (banQ.length < 5) banQ.push(txt); };
  // 47k (Games Polish, lap 5): six medals read from the records players already have (no medal is stored), a Medals page in the card, the Butterfly for 6 medal points, Give up on a paused High Trail game
  const MDS = [{k:'bs', n:'Top Leaper', lab:'Best score', lim:[2000, 6000, 15000]}, {k:'lv', n:'Level Climber', lab:'Top level', lim:[3, 6, 11]}, {k:'cn', n:'Coin Collector', lab:'Coins in all', lim:[100, 500, 2000]}, {k:'kg', n:'King Tamer', lab:'Kings beaten', lim:[1, 3, 6]}, {k:'ts', n:'Bug Stomper', lab:'Bugs stomped', lim:[10, 50, 200]}, {k:'tst', n:'Trail Star', lab:'Trail stars', lim:TMED, old:1}];
  const mdVal = e => e.k == 'tst' ? starSum() : rn(e.k), mdOf = e => { if (recBad) return 0; const v = mdVal(e); return v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; }, mPts = () => MDS.reduce((a, e) => a + mdOf(e), 0), B_NEED = 6, bfOpen = () => mPts() >= B_NEED, bfNow = () => REC.bf == 1 && bfOpen();
  // 49z (Games Polish, lap 6): the Fireflies for 12 medal points (`ff`: 0 | 1, a look only), and Give up asks twice (`arm` = seconds left to press again)
  const F_NEED = 12, ffOpen = () => mPts() >= F_NEED, ffNow = () => REC.ff == 1 && ffOpen(), GB2 = {x:w/2-104, y:h-116, w:208, h:34}, FF = [...Array(7)].map((_, i) => ({x:i*97 + 40, y:(i*53) % 150, p:i*1.9}));
  let ffOn = ffNow(), ffNew = false, arm = 0, ft = 0, mc0 = rn('mc'), saidMc = false;   /* `mc`: the most coins in one Mossy Leap game */
  let md0 = MDS.map(mdOf), pts0 = mPts(), newMds = [], bfNew = false, bfOn = bfNow(), gaveUp = false, pauseAt0 = 0, bf = null;
  // old bests are never announced: md0 holds the steps that were there when the game opened. The Trail Star medal keeps lap 4's own banner.
  const medNews = () => { if (A.immortal || recBad) return; MDS.forEach((e, i) => { const m = mdOf(e); if (m > md0[i]) { md0[i] = m; if (!e.old) { newMds.push(MEDN[m] + ' medal: ' + e.n); if (banQ.length < 8) banQ.push(MEDN[m].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase()); try { A.tone(740, .09, 'triangle', .04); setTimeout(() => { try { A.tone(990, .13, 'triangle', .04); } catch(e2) {} }, 110); } catch(e2) {} } } });
    const pt = mPts(); if (pts0 < B_NEED && pt >= B_NEED && REC.bf == null) { REC.bf = 1; bfOn = true; bfNew = true; if (banQ.length < 8) banQ.push('NEW: THE BUTTERFLY'); saveRec(); }
    if (pts0 < F_NEED && pt >= F_NEED && REC.ff == null) { REC.ff = 1; ffOn = true; ffNew = true; if (banQ.length < 8) banQ.push('NEW: THE FIREFLIES'); saveRec(); } pts0 = Math.max(pts0, pt); };
  const newLine = () => { const a = (newMds.length ? [newMds.length == 1 ? newMds[0] : newMds.length + ' medals'] : []).concat(bfNew ? ['the Butterfly'] : [], ffNew ? ['the Fireflies'] : []); return !a.length ? '' : 'New: ' + (a.length == 1 ? a[0] : a.length == 2 ? a[0] + (newMds.length ? ', and ' : ' and ') + a[1] : a[0] + ', ' + a[1] + ' and ' + a[2]); };
  const burst = (x, y, col, n, up2) => { if (A.lowFx) return; for (let i = 0; i < n; i++) { const a = Math.random()*7, sp = 50 + Math.random()*120; parts.push({x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - (up2 || 0), t:.5, c:col, r:2 + Math.random()*2.5}); } if (parts.length > 90) parts.splice(0, parts.length - 90); };
  const checkBest = () => { checkBest0(); medNews(); }, checkBest0 = () => { if (A.immortal) return; if (trail) { up('tb', score); if (pb0 > 0 && score > pb0 && !saidBest) { saidBest = true; say('NEW TRAIL BEST'); } return; } const pb = rn('bs'); up('bs', score); let got = null; for (const e of SK) if (e.need && score >= e.need && pb < e.need) got = e;
    if (pb0 > 0 && score > pb0 && !saidBest) { saidBest = true; say('NEW BEST SCORE'); }
    if (got) { REC.sk = got.k; skin = got.k; newSk = got.n; say('NEW LOOK: ' + got.n.toUpperCase()); saveRec(); } };
  // the hooks the old rule lines call: they only count, draw and make sound
  const onCoin = (cx, cy) => { runCoins++; if (!trail) inc('cn'); if (!trail && !A.immortal) { up('mc', runCoins); if (mc0 > 0 && runCoins > mc0 && !saidMc) { saidMc = true; say('MOST COINS IN ONE GAME'); } } pop(cx*T + T/2, cy*T, '+10', '#F6D45A'); burst(cx*T + T/2, cy*T + T/2, '#F6D45A', 6, 40); try { A.tone(620 + Math.min(coins, 10)*40, .06, 'triangle', .035); } catch(e) {}
    if (trail && lvCoins > 0 && coins == lvCoins) { pop(cx*T + T/2, cy*T - 18, 'EVERY COIN', '#FBF7EE'); burst(cx*T + T/2, cy*T + T/2, '#F6D45A', 10, 70); setTimeout(() => { try { A.tone(1040, .12, 'triangle', .04); } catch(e) {} }, 90); }   /* 45o: the last coin of a trail says so */
    checkBest(); };
  const onJump = () => { landT = 0; burst(p.x + 10, p.y + 26, 'rgba(251,247,238,.8)', 3, 0); };
  const onWin = () => { runLv++; if (trail) { up('tl', lvl + 2); say('TRAIL ' + (lvl + 1) + ' DONE  +' + A.fmt(500 + coins*10)); let medSay = '';
      if (!A.immortal) { const cAll = coins >= lvCoins, n = 1 + (cAll ? 1 : 0) + (tHit ? 0 : 1), a = stArr(), i = lvl % 5, had = starSum(), m0 = medT(); starShow = {n, t0:t, s:0, up:n > a[i], got:[1, cAll ? 1 : 0, tHit ? 0 : 1]}; if (n > a[i]) { a[i] = n; REC.tst = a; }   /* 43y: one star for the flag, one for every coin, one for no lost life */
        if (had < HAT_NEED && starSum() >= HAT_NEED) { REC.sk = 'hat'; skin = 'hat'; newSk = 'Snow Hat'; banQ.length = Math.min(banQ.length, 2); say('NEW LOOK: SNOW HAT'); }
        { const m1 = medT(); if (m1 > m0) { newMed = m1; medSay = m1 == 3 ? 'GOLD MEDAL AND THE CROWN' : MEDN[m1].toUpperCase() + ' MEDAL'; if (m1 == 3) { REC.sk = 'crown'; skin = 'crown'; newSk = 'Crown'; } } } } tHit = false; if (lvl % 5 == 4) say('ROUND ' + (Math.floor(lvl/5) + 2) + ': FASTER BUGS'); if (medSay && banQ.length < 5) banQ.push(medSay); }
    else { const had = trailOpen(); inc('lc'); up('lv', lvl + 2); say('LEVEL ' + (lvl + 1) + ' DONE  +' + A.fmt(500 + coins*10)); if (!had && trailOpen()) { banQ.length = Math.min(banQ.length, 2); say('THE HIGH TRAIL IS OPEN'); } } checkBest(); saveRec(); };
  const onBug = b => { runBugs++; inc('ts'); pop(b.x + b.w/2, b.y - 6, '+50', '#F6D45A'); burst(b.x + b.w/2, b.y + 8, '#C9B4E3', 8, 50); if (!A.lowFx) shT = .1; try { A.tone(360, .07, 'square', .04); } catch(e) {} checkBest(); };
  const onSpring = (cx, cy) => { sprAt = {x:cx, y:cy, t:.3}; burst(cx*T + T/2, cy*T + T - 4, 'rgba(251,247,238,.8)', 5, 0); try { A.tone(330, .05, 'triangle', .04); setTimeout(() => { try { A.tone(660, .09, 'triangle', .04); } catch(e) {} }, 50); } catch(e) {} };
  const onStomp = (B, dead) => { pop(B.x + B.w/2, B.y - 8, '+200', '#F6D45A'); burst(B.x + B.w/2, B.y + 6, '#C9B4E3', 10, 60); if (!A.lowFx) shT = dead ? .35 : .15;
    if (dead) { runKings++; inc('kg'); say('THE KING IS BEATEN  +1,500'); burst(B.x + B.w/2, B.y + B.h/2, '#F6D45A', 22, 80); } checkBest(); };
  const onLose = () => { if (!A.lowFx) shT = .3; if (lives > 0) say(lives == 1 ? 'LAST LIFE' : lives + ' LIVES LEFT'); };
  const endRun = () => { overT = .7; if (trail) { inc('tg'); up('tl', lvl + 1); } else { inc('g'); up('lv', lvl + 1); } checkBest(); saveRec(); };
  const load = () => { const L = (trail ? LEVELS2 : LEVELS)[lvl % 5]; lvCoins = L.join('').split('o').length - 1; map = L.map(r => r.split('')); movers = []; boss = null; coins = 0; bugs = []; sprAt = null;
    map.forEach((row, y) => row.forEach((ch, x) => { if (ch == 'P') { p = {x:x*T, y:y*T, vx:0, vy:0, on:false, face:1, inv:1}; row[x] = ' '; } if (ch == 'M') { movers.push({x:x*T, y:y*T, w:T*3, ox:x*T, dir:1}); row[x] = ' '; } if (ch == 'B') { bugs.push({x:x*T + 3, y:y*T + T - 18, w:22, h:18, dir:1}); row[x] = ' '; } }));
    if (!trail && lvl % 5 == 4) { const mx = A.D(2, 3, 4) + Math.floor(lvl/10); boss = {x:28*T, y:8*T - 56, w:56, h:56, vx:-70, hp:mx, max:mx, inv:0, vy:0, jt:2.5, warn:0, stun:0}; if (keepHp && keepHp.lvl == lvl) boss.hp = Math.max(1, keepHp.hp); } keepHp = null; cam = 0; coy = 0; wasOn = true; };
  const reset = () => { if (__skip) { __skip = false; return; } lvl = 0; score = 0; lives = A.lives(A.D(5,3,2) + A.U('life')); total = 0; load(); api.score(0); runCoins = 0; runKings = 0; runLv = 0; };
  const solid = (x, y) => { const cx = Math.floor(x / T), cy = Math.floor(y / T); if (cy < 0) return false; if (cy >= map.length) return false; return (map[cy][cx] || ' ') == '='; };
  const die = why2 => { if (st != 'play' || quiz || dazeT > 0) return;   /* 39o: two hits in one frame are one hit */
    if (A.immortal) { p.inv = 1; return; } why = why2 || (p.y > map.length*T ? 'Fell into the stream' : boss ? 'Bumped by the Bramble King' : 'Poked by spikes');
    const lose = () => { lives--; tHit = true; A.sfx('bad'); onLose(); if (lives <= 0) { st = 'over'; A.sfx('over'); if (!trail) stat(api,'platLevel',lvl+1,'max'); endRun(); if (!trail) api.over(score); } else { if (boss) keepHp = {lvl, hp:boss.hp}; dazeT = .5; } };   /* 41v: a short dazed moment, then the level starts again */
    if (trail) { lose(); return; }
    quiz = learn2(host, api, 'OUCH! ANSWER TO TRY AGAIN FROM HERE', () => { quiz = false; p.inv = 2; p.vy = -500; }, () => { quiz = false; lose(); }); };
  const win = () => { onWin(); score += 500 + coins*10; total++; sc(); A.sfx('win'); lvl++; load(); checkBest(); };
  // a press that starts a game: never under the card, never in the 0.7 s after the game ended, never from a held key
  const begin = tr => { if (helpOpen || overT > 0 || st == 'play') return; if (__skip) tr = false; if (tr && !trailOpen()) { openHelp(1); return; } const cont = __skip;
    if (tr) { trail = true; lvl = 0; score = 0; lives = A.lives(A.D(5,3,2) + A.U('life')); total = 0; runCoins = 0; runKings = 0; runLv = 0; load(); } else { trail = false; reset(); }
    st = 'play'; paused = false; getT = 0; dazeT = 0; runBugs = 0; tHit = false; starShow = null; newMed = 0; newMds = []; bfNew = false; ffNew = false; arm = 0; gaveUp = false; if (!cont) { mc0 = rn('mc'); saidMc = false; pb0 = rn(tr ? 'tb' : 'bs'); saidBest = false; newSk = ''; ban = null; banQ = []; pops = []; parts = []; why = ''; } else if (!pb0) pb0 = rn('bs'); };
  const start = () => begin(st == 'over' && trail);   // a plain press plays the trail again only right after a trail game
  const setPause = on => { if (on) { if (st != 'play' || quiz || paused) return; paused = true; arm = 0; pauseAt0 = performance.now(); fingers.clear(); tzAll(); } else { if (!paused || helpOpen) return; paused = false; arm = 0; getT = .6; } };
  // 47k: a paused High Trail game can be given up. It is not counted as a trail game; stars and bests already reached stay. Never in Mossy Leap, where a pause is the saved game.
  const canGive = () => st == 'play' && paused && trail && !helpOpen, giveUp = () => { if (!canGive() || performance.now() - pauseAt0 < 350) return; if (arm <= 0) { arm = 3; try { A.tone(300, .07, 'triangle', .035); } catch(e) {} return false; }   /* 49z: the first press only asks; the second within 3 s gives up */
    arm = 0; gaveUp = true; paused = false; st = 'over'; overT = .7; fingers.clear(); tzAll(); saveRec(); };
  const onBlur = () => setPause(true), onVis = () => { if (document.hidden) setPause(true); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  const offK = A.keys(e => { if (helpOpen) return; const k = e.key;
    if (st != 'play') { if (k == ' ' || k == 'Enter') { if (e.repeat) return; start(); } else if ((k == 'h' || k == 'H') && !e.repeat && !__skip && !e.ctrlKey && !e.metaKey && !e.altKey) begin(altTrail()); else if ((k == 'k' || k == 'K') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) openHelp(st == 'over' && trail ? 1 : 0); return; }
    if (e.repeat || quiz) return; if (paused && (k == 'g' || k == 'G') && !e.ctrlKey && !e.metaKey && !e.altKey) { giveUp(); return; } if (paused && (k == 'k' || k == 'K') && !e.ctrlKey && !e.metaKey && !e.altKey) { openHelp(trail ? 1 : 0); return; } if (paused) { if (k == 'Enter' || k == ' ' || k.indexOf('Arrow') == 0 || /^[adwADW]$/.test(k)) setPause(false); } else if (k == 'Enter') setPause(true); });
  // touch: every finger is its own press, so one thumb can run while the other jumps (left quarter, next quarter, right half, as before)
  const touch = {l:false, r:false, j:false}, fingers = new Map();
  const tzAll = () => { touch.l = touch.r = touch.j = false; fingers.forEach(z => { touch[z] = true; }); };
  const zone = e => { const q = pt(c, e, w, h); return q.x < w*.25 ? 'l' : q.x < w*.5 ? 'r' : 'j'; };
  const pd = e => { if (helpOpen) return; if (e.pointerType == 'touch') sawTouch = true;
    const q0 = pt(c, e, w, h), hit = R => q0.x >= R.x && q0.x <= R.x + R.w && q0.y >= R.y && q0.y <= R.y + R.h;
    if (st != 'play') { if (hit(HB)) { openHelp(st == 'over' && trail ? 1 : 0); return; } if (!(st == 'ready' && __skip) && hit(TB)) { begin(altTrail()); return; } start(); return; }
    if (paused) { if (hit(HB)) openHelp(trail ? 1 : 0); else if (trail && hit(arm > 0 ? GB2 : TB)) giveUp(); else setPause(false); return; }
    if (!quiz && Math.hypot(q0.x - PB.x, q0.y - PB.y) <= 20) { setPause(true); return; }
    try { c.setPointerCapture(e.pointerId); } catch(err) {} fingers.set(e.pointerId, zone(e)); tzAll(); };
  const pm = e => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, zone(e)); tzAll(); } };
  const pu = e => { fingers.delete(e.pointerId); tzAll(); };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu);
  const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), ch = s => Math.round(((pa>>s)&255) + (((pb>>s)&255) - ((pa>>s)&255))*k); return '#' + ((1<<24) | (ch(16)<<16) | (ch(8)<<8) | ch(0)).toString(16).slice(1); };
  const starAt = (q, x, y, R) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? R*.45 : R; q.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } q.closePath(); };
  const medalTo = (q, x, y, r, tier) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.3, r*.2);   /* 45o: tier 0 is an empty dashed place */
    if (!tier) { q.setLineDash([r*.5, r*.42]); q.beginPath(); q.arc(x, y, r, 0, 7); q.stroke(); q.setLineDash([]); return; }
    q.fillStyle = '#D9624F'; q.beginPath(); q.moveTo(x - r*.8, y - r*.3); q.lineTo(x - r*.95, y - r*1.55); q.lineTo(x - r*.1, y - r*1.55); q.lineTo(x, y - r*.9); q.lineTo(x + r*.1, y - r*1.55); q.lineTo(x + r*.95, y - r*1.55); q.lineTo(x + r*.8, y - r*.3); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = MEDC[tier]; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.5)'; starAt(q, x, y + r*.04, r*.55); q.fill(); };
  const heartAt = (q, x, y, s, col) => { q.beginPath(); q.moveTo(x, y + s*.9); q.bezierCurveTo(x - s*1.5, y - s*.1, x - s*.8, y - s*1.1, x, y - s*.35); q.bezierCurveTo(x + s*.8, y - s*1.1, x + s*1.5, y - s*.1, x, y + s*.9); q.closePath(); q.fillStyle = col; q.fill(); q.strokeStyle = INK; q.lineWidth = 2; q.lineJoin = 'round'; q.stroke(); };
  // the hero, drawn centred on its 20 x 26 body (the card uses it too)
  const critAt = (q, look, face, step, air, daze) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2;
    const gold = look == 'gold', body = gold ? '#E0B84A' : '#5E9E55', belly = gold ? '#FBF1C8' : '#CFE0A0', f = air ? 0 : Math.sin(step*14)*2.5;
    q.fillStyle = gold ? '#B8862E' : '#3F6B3C'; q.beginPath(); q.ellipse(-5, 12 - Math.max(0, f) + (air ? 1.5 : 0), 4.5, 3, 0, 0, 7); q.fill(); q.stroke(); q.beginPath(); q.ellipse(5, 12 - Math.max(0, -f) + (air ? 1.5 : 0), 4.5, 3, 0, 0, 7); q.fill(); q.stroke();
    if (look == 'scarf') { q.fillStyle = '#D9624F'; q.beginPath(); q.moveTo(-face*8, 0); q.lineTo(-face*17, 3 + (air ? -4 : 0)); q.lineTo(-face*15, 8 + (air ? -4 : 0)); q.lineTo(-face*8, 5); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = body; rr(q, -10, -13, 20, 23, 8); q.fill(); q.stroke();
    q.fillStyle = belly; rr(q, -6, 1, 12, 6, 3); q.fill();
    if (look == 'scarf') { q.fillStyle = '#D9624F'; rr(q, -10.5, -2.5, 21, 5, 2.5); q.fill(); q.lineWidth = 1.8; q.stroke(); q.lineWidth = 2.2; }
    if (daze) { q.lineWidth = 2; q.beginPath(); q.moveTo(face*4 - 3, -10); q.lineTo(face*4 + 3, -4); q.moveTo(face*4 + 3, -10); q.lineTo(face*4 - 3, -4); q.stroke(); }
    else { q.fillStyle = '#fff'; q.beginPath(); q.arc(face*4, -7, 4.2, 0, 7); q.fill(); q.lineWidth = 1.6; q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(face*5.4, -7, 2, 0, 7); q.fill(); }
    q.lineWidth = 2;
    if (look == 'cap') { q.fillStyle = '#D9624F'; q.beginPath(); q.ellipse(0, -11, 13.5, 9.5, 0, Math.PI, 0); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(-6, -15, 2, 0, 7); q.arc(2, -17.5, 2.3, 0, 7); q.arc(8, -14, 1.6, 0, 7); q.fill(); }
    else if (look == 'hat') { q.fillStyle = '#6E93B5'; q.beginPath(); q.ellipse(0, -13.5, 10.5, 8.5, 0, Math.PI, 0); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; rr(q, -11.5, -15.5, 23, 5, 2.5); q.fill(); q.lineWidth = 1.8; q.stroke(); q.beginPath(); q.arc(0, -23, 3.3, 0, 7); q.fill(); q.stroke(); q.lineWidth = 2; }   /* 43y: the Snow Hat */
    else if (look == 'crown') { q.fillStyle = '#F0C440'; q.beginPath(); q.moveTo(-8, -11.5); q.lineTo(-10, -22); q.lineTo(-4.5, -17); q.lineTo(0, -24.5); q.lineTo(4.5, -17); q.lineTo(10, -22); q.lineTo(8, -11.5); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#D9624F'; q.beginPath(); q.arc(0, -15, 1.7, 0, 7); q.fill(); }   /* 45o: the Crown */
    else if (gold) { q.fillStyle = '#FBF7EE'; q.lineWidth = 1.5; starAt(q, 0, -18, 6.5); q.fill(); q.stroke(); }
    else { q.beginPath(); q.moveTo(0, -13); q.lineTo(0, -17); q.stroke(); q.fillStyle = '#8CC06A'; q.beginPath(); q.ellipse(-face*4, -19, 5, 2.8, face*.5, 0, 7); q.fill(); q.lineWidth = 1.6; q.stroke(); } };
  // the Bramble King, drawn from his top left corner (56 x 56)
  const kingAt = (q, dir, mood) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5;
    q.fillStyle = '#5A7A4A'; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(2, 12 + k*15); q.lineTo(-8, 18 + k*15); q.lineTo(2, 24 + k*15); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(54, 12 + k*15); q.lineTo(64, 18 + k*15); q.lineTo(54, 24 + k*15); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = '#7A5A94'; rr(q, 0, 0, 56, 56, 16); q.fill(); q.lineWidth = 3; q.stroke(); q.fillStyle = '#9478AE'; rr(q, 10, 34, 36, 14, 7); q.fill();
    q.lineWidth = 2; q.fillStyle = '#fff'; q.beginPath(); q.arc(17, 21, 7, 0, 7); q.fill(); q.stroke(); q.beginPath(); q.arc(39, 21, 7, 0, 7); q.fill(); q.stroke();
    if (mood == 'stun') { q.beginPath(); q.moveTo(13, 17); q.lineTo(21, 25); q.moveTo(21, 17); q.lineTo(13, 25); q.moveTo(35, 17); q.lineTo(43, 25); q.moveTo(43, 17); q.lineTo(35, 25); q.stroke(); }
    else { q.fillStyle = INK; q.beginPath(); q.arc(17 + dir*2.5, 21, 3.2, 0, 7); q.arc(39 + dir*2.5, 21, 3.2, 0, 7); q.fill(); }
    q.lineWidth = 3; q.beginPath(); q.moveTo(8, 10); q.lineTo(23, 14); q.moveTo(48, 10); q.lineTo(33, 14); q.stroke();
    q.lineWidth = 2.2; q.beginPath(); q.moveTo(18, 42); q.lineTo(23, 39); q.lineTo(28, 42); q.lineTo(33, 39); q.lineTo(38, 42); q.stroke();
    q.fillStyle = '#E0B84A'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(8, 1); q.lineTo(8, -13); q.lineTo(18, -5); q.lineTo(28, -16); q.lineTo(38, -5); q.lineTo(48, -13); q.lineTo(48, 1); q.closePath(); q.fill(); q.stroke(); };
  const coinAt = (q, x, y, k) => { q.fillStyle = '#E0B84A'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.ellipse(x, y, 7*k + 1.5, 8.5, 0, 0, 7); q.fill(); q.stroke(); if (k > .45) { q.fillStyle = '#F6E3A1'; q.beginPath(); q.ellipse(x - 1.5*k, y - 1.5, 3*k, 4, 0, 0, 7); q.fill(); } };
  const spikesAt = (q, X, Y) => { q.fillStyle = '#D8D2C2'; q.strokeStyle = INK; q.lineWidth = 2; q.lineJoin = 'round'; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(X + k*T/3 + .5, Y + T); q.lineTo(X + k*T/3 + T/6, Y + 8); q.lineTo(X + (k+1)*T/3 - .5, Y + T); q.closePath(); q.fill(); q.stroke(); } };
  const flagAt = (q, X, Y, grey, wave) => { q.fillStyle = INK; q.fillRect(X + 10.5, Y - 32, 7, 60); q.fillStyle = '#B58350'; q.fillRect(X + 12.5, Y - 30, 3, 58); q.fillStyle = grey ? '#A9A49A' : '#D9624F'; q.strokeStyle = INK; q.lineWidth = 2; q.lineJoin = 'round';
    q.beginPath(); q.moveTo(X + 17, Y - 30); q.quadraticCurveTo(X + 27, Y - 30 + wave, X + 38, Y - 22 + wave); q.quadraticCurveTo(X + 27, Y - 16 + wave, X + 17, Y - 13); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#E0B84A'; q.beginPath(); q.arc(X + 14, Y - 33, 4, 0, 7); q.fill(); q.stroke(); };
  const btnAt = (x, y, kind, on) => { g.globalAlpha = on ? .95 : .6; g.fillStyle = INK; g.beginPath(); g.arc(x, y, 27, 0, 7); g.fill(); g.fillStyle = on ? '#F6D45A' : '#FBF7EE'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.fillStyle = '#015640'; g.beginPath();
    if (kind == 'l') { g.moveTo(x - 11, y); g.lineTo(x + 7, y - 11); g.lineTo(x + 7, y + 11); } else if (kind == 'r') { g.moveTo(x + 11, y); g.lineTo(x - 7, y - 11); g.lineTo(x - 7, y + 11); } else { g.moveTo(x, y - 12); g.lineTo(x + 12, y + 7); g.lineTo(x - 12, y + 7); }
    g.closePath(); g.fill(); g.globalAlpha = 1; };
  const overlay = (big, lines, col, alt) => { g.fillStyle = 'rgba(1,62,48,.82)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 32px ' + A.font; const y0 = 150 - lines.length*11 - 18; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 32 + i*22, w - 24));
    g.fillStyle = INK; rr(g, HB.x - 2.5, HB.y - 2.5, HB.w + 5, HB.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 17); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, 'How to play', w/2, HB.y + 22);
    if (alt && alt.indexOf('Sure?') == 0) { g.fillStyle = INK; rr(g, GB2.x - 2.5, GB2.y - 2.5, GB2.w + 5, GB2.h + 5, 20); g.fill(); g.fillStyle = '#D9624F'; rr(g, GB2.x, GB2.y, GB2.w, GB2.h, 17); g.fill(); g.fillStyle = '#fff'; g.font = '700 15px ' + A.font; A.FT(g, alt, w/2, GB2.y + 22); }
    else if (alt) { const lock = alt == 'High Trail' && !trailOpen(); g.fillStyle = INK; rr(g, TB.x - 2.5, TB.y - 2.5, TB.w + 5, TB.h + 5, 20); g.fill(); g.fillStyle = lock ? '#D8D2C2' : '#F6D45A'; rr(g, TB.x, TB.y, TB.w, TB.h, 17); g.fill(); g.fillStyle = INK; g.font = '700 15px ' + A.font; A.FT(g, alt, w/2 + (lock ? 9 : 0), TB.y + 22);
      if (lock) { const lx = w/2 - 50, ly = TB.y + 17; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(lx, ly - 3, 5, Math.PI, 0); g.stroke(); g.fillStyle = INK; rr(g, lx - 8, ly - 3, 16, 12, 3); g.fill(); g.fillStyle = '#E0B84A'; rr(g, lx - 6, ly - 1, 12, 8, 2); g.fill(); } else if (alt == 'High Trail' && medT()) medalTo(g, TB.x + TB.w - 17, TB.y + 20, 8, medT()); } };
  // 41v art: a bramble bug (22 x 18, from its top left corner), a spring cap (in its square, k = how far it is pressed), the round pause button
  const bugAt = (q, dir, step) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2; const f = Math.sin(step*10)*2;
    q.beginPath(); q.moveTo(6, 15); q.lineTo(5 + f, 18); q.moveTo(11, 15); q.lineTo(11 - f, 18); q.moveTo(16, 15); q.lineTo(17 + f, 18); q.stroke();
    q.fillStyle = '#5A7A4A'; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(4 + k*5, 4); q.lineTo(7.5 + k*5, -3); q.lineTo(11 + k*5, 4); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = '#7A5A94'; q.beginPath(); q.ellipse(11, 9, 10.5, 7.5, 0, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#9478AE'; q.beginPath(); q.ellipse(11, 12, 6, 2.5, 0, 0, 7); q.fill();
    const ex = 11 + dir*5; q.fillStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(ex, 7.5, 3.6, 0, 7); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(ex + dir*1.2, 7.5, 1.7, 0, 7); q.fill(); q.lineWidth = 2; q.beginPath(); q.moveTo(ex - 4, 2.5); q.lineTo(ex + 3, 4); q.stroke(); };
  const springAt = (q, X, Y, k) => { const d = k*7; q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = '#F4EBCB'; rr(q, X + 9, Y + 14 + d, 10, 14 - d, 3); q.fill(); q.stroke();
    q.fillStyle = '#D9624F'; q.beginPath(); q.ellipse(X + 14, Y + 16 + d, 12.5, 10 - k*3, 0, Math.PI, 0); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(X + 8, Y + 12 + d, 2, 0, 7); q.arc(X + 15, Y + 9.5 + d, 2.3, 0, 7); q.arc(X + 21, Y + 12.5 + d, 1.6, 0, 7); q.fill(); };
  // 47k art: the Butterfly (fl = -1..1 is how far the wings are open)
  const bflyTo = (q, x, y, s, fl) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; const k = .3 + .7*Math.abs(fl);
    for (const sd of [-1, 1]) { q.save(); q.scale(sd*k, 1); q.lineWidth = 1.7; q.fillStyle = '#E8A05A'; q.beginPath(); q.moveTo(1, -1); q.bezierCurveTo(4, -12, 14, -11, 12, -2); q.bezierCurveTo(10, 1, 4, 1, 1, 0); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#F6D45A'; q.beginPath(); q.moveTo(1, 1); q.bezierCurveTo(5, 1, 11, 4, 8, 8.5); q.bezierCurveTo(4, 11, 1, 6, 1, 2); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(8, -5.5, 1.7, 0, 7); q.fill(); q.restore(); }
    q.fillStyle = INK; q.beginPath(); q.ellipse(0, 1, 1.7, 6, 0, 0, 7); q.fill(); q.lineWidth = 1.3; q.beginPath(); q.moveTo(0, -4); q.quadraticCurveTo(-2, -9, -4.5, -10); q.moveTo(0, -4); q.quadraticCurveTo(2, -9, 4.5, -10); q.stroke(); q.restore(); };
  // 49z art: a firefly (glow = 0..1 is how bright its light is)
  const fflyTo = (q, x, y, s, glow, dark) => { dark = dark || 0; q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.fillStyle = 'rgba(246,227,120,' + Math.min(.8, (.12 + .3*glow)*(1 + dark)).toFixed(3) + ')'; q.beginPath(); q.arc(-2.5, 1, 8 + 3*dark, 0, 7); q.fill();
    q.strokeStyle = INK; q.lineWidth = 1.4; q.fillStyle = mix('#C9B45A', '#FBF08A', glow); q.beginPath(); q.arc(-2.5, 1, 3.2, 0, 7); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.ellipse(2, 0, 3.4, 2.4, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(251,247,238,.85)'; q.lineWidth = 1; q.beginPath(); q.ellipse(.5, -3.4, 3, 1.6, -.5, 0, 7); q.fill(); q.stroke(); q.restore(); };
  const pauseAt = () => { g.fillStyle = INK; g.beginPath(); g.arc(PB.x, PB.y, 14.5, 0, 7); g.fill(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(PB.x, PB.y, 12, 0, 7); g.fill(); g.fillStyle = '#015640'; rr(g, PB.x - 5.5, PB.y - 6, 4, 12, 1.5); g.fill(); rr(g, PB.x + 1.5, PB.y - 6, 4, 12, 1.5); g.fill(); };
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; kbFoc = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  // 43y: Tab walks the card's buttons (`data-live`), Enter or Space presses the one in focus and the focus stays on it; `foc` is the selector that gets the focus when the card is drawn again
  const reopen = (pg, sel) => { const kb = kbFoc; closeHelp(); kbFoc = kb; openHelp(pg, kb ? sel : null); };
  const liv = e => { e.dataset.live = '1'; e.onfocus = () => { e.style.boxShadow = '0 0 0 3px #D9624F'; }; e.onblur = () => { e.style.boxShadow = 'none'; }; return e; };
  const openHelp = (pg, foc) => { if (helpOpen || (st == 'play' && !paused)) return; helpOpen = true; helpPg = pg == 2 ? 2 : pg ? 1 : 0; cardT = performance.now(); const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'pl-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:7px 12px;width:548px;max-height:354px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { e.stopPropagation(); kbFoc = false; }; helpEl.onclick = closeHelp; helpEl.addEventListener('click', e => { if (performance.now() - cardT < 250) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);   /* 41v: the tap that opened the card cannot also press what the card put under the finger */
    const line = (hd, tx) => { const d = mk('div', 'font-size:12px;line-height:1.25;margin:0 0 3px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:12px;font-weight:700;margin:4px 0 2px', s));
    { const hd = mk('div', 'display:flex;align-items:center;justify-content:space-between;margin:0 0 2px;height:20px'); hd.appendChild(mk('div', 'font-size:16px;font-weight:700', 'How to play')); const tabs = mk('div', 'display:flex;gap:4px');
      ['Mossy Leap', 'High Trail', 'Medals'].forEach((n, i) => { const tb = mk('button', 'border:1.5px solid '+INK+';border-radius:999px;padding:0 10px;height:20px;font-family:'+A.font+';font-weight:700;font-size:11px;cursor:pointer;color:'+(helpPg == i ? '#fff' : '#015640')+';background:'+(helpPg == i ? '#015640' : '#EDE9D8'), n); tb.dataset.tab = i; liv(tb); tb.onclick = () => { if (helpPg == i) return; reopen(i, '[data-tab="' + i + '"]'); }; tabs.appendChild(tb); }); hd.appendChild(tabs); card.appendChild(hd); }
    const okBtn = () => { const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 26px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'pl-ok'; liv(ok); ok.onclick = closeHelp; card.appendChild(ok); helpEl.appendChild(card); wrap.appendChild(helpEl); if (foc) { const e = card.querySelector(foc); if (e) e.focus(); } };
    if (helpPg == 2) { const pt = mPts(), open = bfOpen(), on = bfNow();   /* 47k: the Medals page */
      line('Medals.', 'Six medals, each with a bronze, a silver and a gold step. They are read from your records on this device, so what you did before counts. Bronze is 1 point, silver 2, gold 3.');
      if (recBad) { const bd = mk('div', 'font-size:12px;font-weight:700;color:#8A3B2E;margin:0 0 3px', 'Your records could not be read on this device, so no medals show. Nothing was changed.'); bd.dataset.gp = 'pl-mbad'; card.appendChild(bd); }
      const gm = mk('div', 'display:grid;grid-template-columns:1fr 1fr;gap:4px'); gm.dataset.gp = 'pl-meds';
      MDS.forEach(e => { const m = mdOf(e), d = mk('div', 'display:flex;align-items:center;gap:6px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 6px'); d.dataset.md = e.k; d.dataset.m = m; d.dataset.v = mdVal(e);
        const cv = pic(30, 38, q => medalTo(q, 15, 24, 10, m)); cv.style.margin = '0'; cv.style.flex = '0 0 30px';
        const tx = mk('div', 'flex:1;min-width:0'); tx.append(mk('div', 'font-size:12px;font-weight:700;line-height:1.2', e.n), mk('div', 'font-size:11px;line-height:1.2', e.lab + ': ' + mdVal(e).toLocaleString('en-US')));
        const ch = mk('div', 'display:flex;gap:3px;margin-top:2px'); e.lim.forEach((L2, i) => { const got = m > i, sp = mk('span', 'font-size:10px;font-weight:700;line-height:1.35;padding:0 6px;border-radius:999px;color:'+INK+';border:1.5px '+(got ? 'solid' : 'dashed')+' '+INK+';background:'+(got ? MEDC[i + 1] : 'transparent'), L2.toLocaleString('en-US')); sp.dataset.tier = i + 1; sp.dataset.got = got ? '1' : '0'; ch.appendChild(sp); }); tx.appendChild(ch); d.append(cv, tx); gm.appendChild(d); });
      card.appendChild(gm);
      const bot = mk('div', 'display:flex;align-items:center;gap:6px;margin-top:5px'), pl = mk('div', 'flex:1;font-size:12px;line-height:1.25'); pl.dataset.gp = 'pl-mpts'; pl.dataset.pts = pt;
      pl.append(mk('b', '', 'Medal points: ' + pt + ' of 18. '), document.createTextNode(B_NEED + ' points bring the Butterfly, ' + F_NEED + ' the Fireflies. They come along in both games (looks only).'));
      const swMk = (id, pid, name, need, open2, on2, draw, flip) => { const sw = mk('button', 'flex:0 0 124px;display:flex;align-items:center;gap:3px;border:'+(on2 ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on2 ? '#F6E3A1' : '#EDE9D8')+';padding:2px 5px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open2 ? 'pointer' : 'default')+';opacity:'+(open2 ? 1 : .55)); sw.dataset.gp = id; sw.dataset.open = open2 ? '1' : '0'; sw.dataset.on = on2 ? '1' : '0';
        const cv = pic(34, 28, draw); cv.style.margin = '0'; cv.style.flex = '0 0 34px'; cv.dataset.gp = pid; sw.append(cv, mk('div', 'flex:1;text-align:center', open2 ? name + (on2 ? ': on' : ': off') : need + ' medal points')); if (open2) { liv(sw); sw.onclick = flip; } else sw.tabIndex = -1; return sw; };
      const fOpen = ffOpen(), fOn = ffNow();
      bot.append(pl, swMk('pl-bfly', 'pl-bpic', 'Butterfly', B_NEED, open, on, q => bflyTo(q, 17, 16, 1.15, 1), () => { REC.bf = on ? 0 : 1; bfOn = bfNow(); bf = null; saveRec(); reopen(2, '[data-gp=pl-bfly]'); }),
        swMk('pl-ffly', 'pl-fpic', 'Fireflies', F_NEED, fOpen, fOn, q => { fflyTo(q, 13, 10, 1.15, 1); fflyTo(q, 25, 20, 1, .5); }, () => { REC.ff = fOn ? 0 : 1; ffOn = ffNow(); saveRec(); reopen(2, '[data-gp=pl-ffly]'); })); card.appendChild(bot);
      if (!recBad) { const d = mk('div', 'font-size:12px;line-height:1.25;margin:4px 0 0'); d.dataset.gp = 'pl-give'; d.append(mk('b', '', 'Give up. '), document.createTextNode('On the High Trail the pause screen has a Give up button' + (sawTouch ? '' : ' (or G)') + '. It asks twice. A game you give up is not counted; stars and bests you already reached stay.')); card.appendChild(d); }
      okBtn(); return; }
    if (helpPg == 1) { const n = Math.min(NEED_T, rn('lc'));
      line('The High Trail.', 'Five more trails with their own best score. ' + (trailOpen() ? 'It is open: press the High Trail button, or H, on the start screen.' : 'It opens when you have finished ' + NEED_T + ' levels of Mossy Leap (' + n + ' of ' + NEED_T + ' so far).'));
      const two = mk('div', 'display:grid;grid-template-columns:64px 1fr;gap:2px 8px;align-items:center;margin:3px 0');
      const cell = (cv, hd2, tx) => { const d = mk('div', 'font-size:12px;line-height:1.25'); d.append(mk('b', '', hd2 + ' '), document.createTextNode(tx)); two.append(cv, d); };
      cell(pic(64, 34, q => { q.fillStyle = '#6FA65A'; q.fillRect(4, 28, 56, 5); q.fillStyle = INK; q.fillRect(4, 27, 56, 2); q.translate(21, 10); bugAt(q, 1, 0); }), 'Bramble bugs.', 'They walk back and forth. Land on one for 50 points. Bumping into its side costs a life.');
      cell(pic(64, 34, q => { q.fillStyle = '#6FA65A'; q.fillRect(4, 28, 56, 5); q.fillStyle = INK; q.fillRect(4, 27, 56, 2); springAt(q, 18, 0, 0); }), 'Spring caps.', 'Step on a red mushroom and it throws you high. Steer in the air.');
      card.appendChild(two);
      line('Jump and rounds.', 'A short press is a small hop, a held press a full jump. After trail 5 the trails start again and the bugs walk faster.');
      line('Stars.', 'Up to 3 per trail: the flag, every coin, no lost life. ' + HAT_NEED + ' stars earn the Snow Hat look. ' + TMED[0] + ', ' + TMED[1] + ' and ' + TMED[2] + ' stars are the bronze, silver and gold medal; gold earns the Crown look.');
      line('Just for fun.', 'It gives no points or tickets, asks no questions and is not saved.');
      head('Your trail records on this device');
      const grid2 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); grid2.dataset.gp = 'pl-rec2';
      [['Best score', 'tb'], ['Top trail', 'tl'], ['Bugs stomped', 'ts'], ['Games', 'tg']].forEach(([nm, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', A.fmt(rn(k))), mk('div', 'font-size:10px;font-weight:600', nm)); d.firstChild.dataset.rec = k; grid2.appendChild(d); });
      card.appendChild(grid2);
      { const sa = stArr(), rowS = mk('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;margin-top:4px'); rowS.dataset.gp = 'pl-stars'; rowS.dataset.sum = starSum();
        sa.forEach((n, i) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px 1px'); d.dataset.st = n; d.append(pic(54, 17, q => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 1.5; for (let k = 0; k < 3; k++) { q.fillStyle = k < n ? '#F6D45A' : '#D8D2C2'; starAt(q, 10 + k*17, 9.5, 7.5); q.fill(); q.stroke(); } }), mk('div', 'font-size:10px;font-weight:600;line-height:1.15', 'Trail ' + (i + 1))); rowS.appendChild(d); });
        const m = medT(), mc = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px 1px;text-align:center;flex:0 0 82px;box-sizing:border-box'), out = mk('div', 'display:flex;gap:4px;margin-top:4px'); mc.dataset.gp = 'pl-tmed'; mc.dataset.medal = m; rowS.style.marginTop = '0'; rowS.style.flex = '1';   /* 45o: the three medals, the earned ones in colour */
        mc.append(pic(66, 17, q => { for (let k = 1; k <= 3; k++) medalTo(q, 12 + (k - 1)*21, 10.5, 5.6, m >= k ? k : 0); }), mk('div', 'font-size:10px;font-weight:600;line-height:1.15', m ? MEDN[m] + ' medal' : 'Medals')); out.append(rowS, mc); card.appendChild(out); }
      okBtn(); return; }
    line('Move.', sawTouch ? 'Hold the left or right button to run and press the jump button to jump. Two thumbs work together.' : 'The arrow keys or A and D run. Space, W or the up arrow jumps. Hold jump to keep hopping.');
    line('Levels.', 'Reach the red flag. Coins are 10 points each and a finished level is 500 more. Purple platforms carry you.');
    line('Lives.', 'Spikes and the stream cost a life and the level starts again. No lives left ends the game.');
    line('The Bramble King.', 'He waits on every 5th level. He shakes before he jumps. Land on his head to hurt him (200 points); the last stomp is 1,500. His sides hurt you.');
    line('Pause.', 'Enter or the round button. K opens this card; Tab and Enter work in it.');
    head('Your records on this device');
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'pl-rec';
    [['Best score', 'bs'], ['Top level', 'lv'], ['Coins', 'cn'], ['Most coins', 'mc'], ['Kings beaten', 'kg'], ['Levels done', 'lc'], ['Games', 'g']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', A.fmt(rn(k))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Look (a better best score earns more, High Trail stars the Snow Hat and the Crown)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(' + SK.length + ',1fr);gap:4px'); const cur = skNow();
    SK.forEach(e => { const open = earned(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(56, 44, q => { q.translate(28, 27); critAt(q, e.k, 1, 0, false, false); }), mk('div', open && e.n.length > 10 ? 'white-space:nowrap;font-size:10px;line-height:1.5' : '', open ? e.n : e.crown ? 'Gold medal' : e.stars ? e.stars + ' trail stars' : e.need.toLocaleString('en-US') + ' points'));   /* 49z: the earned Mushroom Cap's name no longer wraps (the page grew past the card) */ if (open) { liv(bt); bt.onclick = () => { REC.sk = e.k; skin = e.k; saveRec(); reopen(0, '[data-sk=' + e.k + ']'); }; } else bt.tabIndex = -1; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  const helpKey = e => { if (!helpOpen) return; const ae = document.activeElement;
    if (e.key == 'Tab' && helpEl) { e.preventDefault(); e.stopPropagation(); const a = [...helpEl.querySelectorAll('[data-live]')], i = a.indexOf(ae); kbFoc = true; if (a.length) a[i < 0 ? (e.shiftKey ? a.length - 1 : 0) : (i + (e.shiftKey ? a.length - 1 : 1)) % a.length].focus(); return; }
    if ((e.key == 'Enter' || e.key == ' ') && kbFoc && helpEl && ae && ae.dataset && ae.dataset.live && helpEl.contains(ae)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) ae.click(); return; }
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ' || ((e.key == 'k' || e.key == 'K') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (e.key.length == 1 || e.key.indexOf('Arrow') == 0) e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  const fx = dt => { overT = Math.max(0, overT - dt); arm = Math.max(0, arm - dt); if (!paused && !A.lowFx) ft += dt; shT = Math.max(0, shT - dt); landT = Math.max(0, landT - dt); pops.forEach(q => { q.t -= dt; q.y -= 30*dt; }); pops = pops.filter(q => q.t > 0);
    parts.forEach(q => { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += 320*dt; }); parts = parts.filter(q => q.t > 0);
    if (starShow) { const el = t - starShow.t0, k = Math.min(starShow.n, Math.floor(el/.28) + 1); while (starShow.s < k) { starShow.s++; try { A.tone(640 + starShow.s*130, .09, 'triangle', .04); } catch(e) {} } if (el > 2.6) starShow = null; }
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) ban = {txt:banQ.shift(), t:1.7};
    const cyc = Math.floor((lvl || 0)/5) % 3, d1 = cyc == 1 ? 1 : 0, d2 = cyc == 2 ? 1 : 0; duskT += clamp(d1 - duskT, -dt*.6, dt*.6); nightT += clamp(d2 - nightT, -dt*.6, dt*.6); };
  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && lives==1, boss: !!boss})); t += dt; dt = Math.min(dt, .033);
    if (sprAt) { sprAt.t -= dt; if (sprAt.t <= 0) sprAt = null; } if (getT > 0 && !paused) getT = Math.max(0, getT - dt);
    if (dazeT > 0 && st == 'play' && !paused) { dazeT -= dt; if (dazeT <= 0) { dazeT = 0; load(); } }
    if (st == 'play' && !quiz && !paused && getT <= 0 && dazeT <= 0) { const L = K.k.ArrowLeft || K.k.a || K.k.A || touch.l, R = K.k.ArrowRight || K.k.d || K.k.D || touch.r, J = K.k[' '] || K.k.ArrowUp || K.k.w || K.k.W || touch.j;
      const acc = 1600, maxv = 220 * (1 + .05*A.U('speed')); p.vx += ((R?1:0) - (L?1:0)) * acc * dt; if (!L && !R) p.vx *= Math.pow(.001, dt); p.vx = clamp(p.vx, -maxv, maxv); if (L) p.face = -1; if (R) p.face = 1;
      coy = p.on ? .07 : Math.max(0, coy - dt);   /* 39o: a jump still counts a blink after running off an edge */
      if (J && (p.on || coy > 0)) { p.vy = -560 * (1 + .04*A.U('jump')); p.on = false; coy = 0; p.spr = false; A.tone(500,.05,'triangle',.04); onJump(); }
      if (trail && !J && !p.spr && p.vy < -230) p.vy = -230;   /* on the trail a short press is a small hop */
      p.vy += 1500*dt; p.inv = Math.max(0, p.inv - dt);
      for (const m of movers) { m.x += m.dir*70*dt; if (Math.abs(m.x - m.ox) > T*3) m.dir *= -1; }
      // move x
      p.x += p.vx*dt; const pw = 20, ph = 26; if (solid(p.x, p.y+2) || solid(p.x, p.y+ph-2)) { p.x = (Math.floor(p.x/T)+1)*T; p.vx = 0; } if (solid(p.x+pw, p.y+2) || solid(p.x+pw, p.y+ph-2)) { p.x = Math.floor((p.x+pw)/T)*T - pw - .01; p.vx = 0; }
      const py0 = p.y; p.y += p.vy*dt; p.on = false; if (p.vy > 0 && (solid(p.x+2, p.y+ph) || solid(p.x+pw-2, p.y+ph))) { p.y = Math.floor((p.y+ph)/T)*T - ph; p.vy = 0; p.on = true; } if (p.vy < 0 && (solid(p.x+2, p.y) || solid(p.x+pw-2, p.y))) { p.y = (Math.floor(p.y/T)+1)*T; p.vy = 0; }
      for (const m of movers) if (p.vy >= 0 && p.x+pw > m.x && p.x < m.x+m.w && p.y+ph >= m.y && p.y+ph <= m.y+14) { p.y = m.y - ph; p.vy = 0; p.on = true; p.x += m.dir*70*dt; }
      p.x = clamp(p.x, 0, map[0].length*T - pw);
      if (p.on && !wasOn) { landT = .12; burst(p.x + 10, p.y + 26, 'rgba(251,247,238,.8)', 4, 0); } wasOn = p.on; if (p.on && Math.abs(p.vx) > 5) stepT += dt;
      const cx = Math.floor((p.x+pw/2)/T), cy = Math.floor((p.y+ph/2)/T), ch = (map[cy]||[])[cx];
      if (ch == 'o') { map[cy][cx] = ' '; coins++; score += 10; sc(); A.sfx('coin'); onCoin(cx, cy); }
      if (ch == 'S' && p.vy >= 0) { p.vy = -800; p.on = false; p.spr = true; coy = 0; onSpring(cx, cy); }
      if (ch == '^' && p.inv <= 0) die(); if (ch == 'F' && !boss && st == 'play' && !quiz) win();
      if (p.y > map.length*T + 40) die();
      if (boss && st == 'play' && !quiz) { const B = boss; B.inv = Math.max(0, B.inv - dt); B.stun = Math.max(0, B.stun - dt);
        // walks back and forth (a little faster each time you stomp him), and shakes for half a second before every jump so you can see it coming
        const sp = 70 + 18*(B.max - B.hp); if (B.stun <= 0 && B.warn <= 0) { B.x += Math.sign(B.vx || -1)*sp*dt; }
        if (B.x < 3*T) { B.x = 3*T; B.vx = 1; } if (B.x > 36*T) { B.x = 36*T; B.vx = -1; }
        B.vy += 1500*dt; B.y += B.vy*dt; const onG = B.y >= 8*T - B.h; if (onG) { B.y = 8*T - B.h; B.vy = 0; }
        if (onG && B.stun <= 0) { if (B.warn > 0) { B.warn -= dt; if (B.warn <= 0) { B.vy = -480; B.vx = p.x > B.x ? 1 : -1; } } else { B.jt -= dt; if (B.jt <= 0) { B.warn = .5; B.jt = 2.6 + Math.random()*1.4; } } }
        const over = p.x+pw > B.x && p.x < B.x+B.w && p.y+ph > B.y && p.y < B.y+B.h;
        if (over) { const fromAbove = p.vy >= 0 && py0 + ph <= B.y + 12;
          if (fromAbove) { p.y = B.y - ph; p.vy = -540; p.inv = Math.max(p.inv, .35);
            if (B.inv <= 0) { B.hp--; B.inv = .9; B.stun = .7; B.warn = 0; A.sfx('hit'); score += 200; api.score(score); if (B.hp <= 0) { boss = null; score += 1500; A.sfx('win'); stat(api,'platBoss',1,'add'); } onStomp(B, B.hp <= 0); } }
          // bumping his side only hurts if you're really inside him (a few pixels of forgiveness), and never while he's dazed
          else if (p.inv <= 0 && B.stun <= 0 && p.x+pw > B.x+6 && p.x < B.x+B.w-6 && p.y+ph > B.y+8) die(); } }
      if (bugs.length && st == 'play') { const bsp = 45*Math.min(1.75, 1 + .25*Math.floor(lvl/5));
        for (let i = bugs.length - 1; i >= 0; i--) { const b = bugs[i], nx = b.x + b.dir*bsp*dt, fx2 = b.dir > 0 ? nx + b.w : nx, ahead = (map[Math.floor((b.y + b.h - 2)/T)] || [])[Math.floor(fx2/T)];
          if (fx2 < 0 || fx2 > map[0].length*T || (ahead && ahead != ' ' && ahead != 'o') || !solid(fx2, b.y + b.h + 4)) b.dir *= -1; else b.x = nx;
          if (st == 'play' && dazeT <= 0 && p.x+pw > b.x && p.x < b.x+b.w && p.y+ph > b.y && p.y < b.y+b.h) {
            if (p.vy > 0 && py0 + ph <= b.y + 10) { bugs.splice(i, 1); p.y = b.y - ph; p.vy = -430; p.spr = true; p.inv = Math.max(p.inv, .25); score += 50; A.sfx('hit'); onBug(b); }
            else if (p.inv <= 0 && p.x+pw > b.x+4 && p.x < b.x+b.w-4) die('Bumped by a bramble bug'); } } }
      if (!trail && !boss && lvl % 5 == 4 && st == 'play' && !quiz) win();
      cam = clamp(p.x - w/2, 0, map[0].length*T - w); }
    fx(dt);
    // ---- drawing ----
    const CAM = Math.round(cam || 0);
    g.save(); if (shT > 0 && !A.lowFx) g.translate((Math.random() - .5)*7*shT/.3, (Math.random() - .5)*7*shT/.3);
    const sk = g.createLinearGradient(0, 0, 0, WY + 30); sk.addColorStop(0, mix(mix('#8FCBE0', '#D98A6B', duskT), '#27314F', nightT)); sk.addColorStop(1, mix(mix('#E3F2E6', '#F6D9A8', duskT), '#6A6488', nightT)); g.fillStyle = sk; g.fillRect(-8, -8, w + 16, h + 16);
    if (nightT > 0) { stars.forEach(s => { g.globalAlpha = nightT*(.55 + .45*Math.sin(t*2 + s.p)); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }); g.globalAlpha = nightT; g.fillStyle = INK; g.beginPath(); g.arc(w - 80, 84, 24.5, 0, 7); g.fill(); g.fillStyle = '#F4EBCB'; g.beginPath(); g.arc(w - 80, 84, 22, 0, 7); g.fill(); g.fillStyle = '#DCCFA4'; g.beginPath(); g.arc(w - 87, 79, 4.5, 0, 7); g.arc(w - 73, 92, 3, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (nightT < 1) { const sy = 84 + duskT*90; g.globalAlpha = 1 - nightT; g.fillStyle = INK; g.beginPath(); g.arc(w - 80, sy, 26.5, 0, 7); g.fill(); g.fillStyle = mix('#F6E3A1', '#E8A05A', duskT); g.beginPath(); g.arc(w - 80, sy, 24, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(w - 87, sy - 7, 7, 0, 7); g.fill(); g.globalAlpha = 1; }
    const cc = mix(mix('#FBF7EE', '#F9E3CF', duskT), '#8D8CA8', nightT), co = mix(mix('#7FA9BA', '#B9785C', duskT), '#3A3F5E', nightT);
    clouds.forEach(cl => { const x = ((cl.x - CAM*.15*cl.s - t*4*cl.s) % (w + 140) + w + 140) % (w + 140) - 70; const blob = o => { g.beginPath(); g.arc(x, cl.y, 14*cl.s + o, 0, 7); g.arc(x + 17*cl.s, cl.y - 7*cl.s, 18*cl.s + o, 0, 7); g.arc(x + 36*cl.s, cl.y, 13*cl.s + o, 0, 7); g.fill(); }; g.fillStyle = co; blob(2); g.fillStyle = cc; blob(0); });
    if (trail) { const pk = mix(mix('#B9C6D6', '#C9A6A0', duskT), '#4A5672', nightT), off = (CAM*.1) % 150; g.strokeStyle = INK; g.lineWidth = 2; g.lineJoin = 'round';   /* the High Trail: snowy peaks far behind */
      for (let i = -1; i < 6; i++) { const n = i + Math.floor(CAM*.1/150), hh = 150 + ((n*53 % 4) + 4) % 4*18, x = i*150 - off + 60, by = WY + 40; g.fillStyle = pk; g.beginPath(); g.moveTo(x - 95, by); g.lineTo(x, by - hh); g.lineTo(x + 95, by); g.closePath(); g.fill(); g.stroke();
        const ky = by - hh, sx = 95*38/hh; g.fillStyle = mix('#FBF7EE', '#A9B0C8', nightT); g.beginPath(); g.moveTo(x, ky); g.lineTo(x - sx, ky + 38); g.lineTo(x - sx*.45, ky + 30); g.lineTo(x, ky + 42); g.lineTo(x + sx*.5, ky + 30); g.lineTo(x + sx, ky + 38); g.closePath(); g.fill(); g.stroke(); } }
    // two ridges behind the level: a far hill line and a row of pines
    g.fillStyle = mix(mix('#A9CDB4', '#CFA883', duskT), '#3E4D66', nightT); g.beginPath(); g.moveTo(-8, WY + 40); for (let x = -12; x <= w + 12; x += 12) { const X = x + CAM*.2; g.lineTo(x, 236 - 70*(.5 + .5*Math.sin(X*.011))*(.6 + .4*Math.sin(X*.0043))); } g.lineTo(w + 8, WY + 40); g.closePath(); g.fill();
    { const pc = mix(mix('#5C9272', '#7E6E55', duskT), '#28364A', nightT), off = (CAM*.4) % 52; g.strokeStyle = INK; g.lineWidth = 2; g.lineJoin = 'round';
      for (let i = -1; i < 13; i++) { const n = i + Math.floor(CAM*.4/52), hh = 112 + ((n*37 % 5) + 5) % 5*11, x = i*52 - off + 20, by = WY + 33; g.fillStyle = pc; g.beginPath(); g.moveTo(x - 21, by); g.lineTo(x, by - hh); g.lineTo(x + 21, by); g.closePath(); g.fill(); g.stroke(); } }
    // the stream under the level
    g.fillStyle = INK; g.fillRect(-8, WY + 31.5, w + 16, 3); g.fillStyle = mix('#6FA8CF', '#3E5F8A', nightT); g.fillRect(-8, WY + 34, w + 16, h - WY); g.strokeStyle = 'rgba(251,247,238,.55)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 9; i++) { const x = ((i*71 + t*18 - CAM) % (w + 40) + w + 40) % (w + 40) - 20, y = WY + 44 + (i % 3)*11; g.moveTo(x, y); g.lineTo(x + 14, y); } g.stroke();
    g.save(); g.translate(-CAM, 0);
    if (map) { const rows = map.length, cols = map[0].length, x0 = Math.max(0, Math.floor(CAM/T) - 1), x1 = Math.min(cols - 1, Math.floor((CAM + w)/T) + 1), tl = (x, y) => (map[y] || [])[x] == '=';
      for (let x = x0; x <= x1; x++) { const X = x*T;
        if (tl(x, rows - 1)) { g.fillStyle = '#8A5C30'; g.fillRect(X, rows*T, T, h - rows*T + 8); g.fillStyle = INK; if (x > 0 && !tl(x - 1, rows - 1)) g.fillRect(X - 1.25, rows*T, 2.5, 90); if (x < cols - 1 && !tl(x + 1, rows - 1)) g.fillRect(X + T - 1.25, rows*T, 2.5, 90); }
        for (let y = 0; y < rows; y++) { const ch = map[y][x], Y = y*T; if (ch == ' ') continue;
          if (ch == '=') { const top = !tl(x, y - 1); g.fillStyle = '#9A6A3A'; g.fillRect(X, Y, T, T); if (!top && (x*7 + y*13) % 5 == 0) { g.fillStyle = '#7C532B'; rr(g, X + 8, Y + 10, 9, 4, 2); g.fill(); }
            if (top) { g.fillStyle = '#6FA65A'; g.fillRect(X, Y, T, 9); g.fillStyle = '#4F8A4A'; g.fillRect(X + 4 + (x*5) % 9, Y + 5, 6, 4); g.fillStyle = 'rgba(43,42,38,.45)'; g.fillRect(X, Y + 9, T, 1.5); }
            g.fillStyle = INK; if (top) g.fillRect(X, Y - 1.25, T, 2.5); if (x > 0 && !tl(x - 1, y)) g.fillRect(X - 1.25, Y - 1.25, 2.5, T + 2.5); if (x < cols - 1 && !tl(x + 1, y)) g.fillRect(X + T - 1.25, Y - 1.25, 2.5, T + 2.5); if (y < rows - 1 && !tl(x, y + 1)) g.fillRect(X - 1.25, Y + T - 1.25, T + 2.5, 2.5); }
          else if (ch == 'o') coinAt(g, X + T/2, Y + T/2 + Math.sin(t*3 + x)*1.5, Math.abs(Math.cos(t*3 + x*.4)));
          else if (ch == '^') spikesAt(g, X, Y);
          else if (ch == 'S') springAt(g, X, Y, sprAt && sprAt.x == x && sprAt.y == y ? Math.sin(Math.PI*(1 - sprAt.t/.3)) : 0);
          else if (ch == 'F') flagAt(g, X, Y, !!boss, Math.sin(t*5)*3); } } }
    if (movers) for (const m of movers) { g.fillStyle = INK; rr(g, m.x - 2, m.y - 2, m.w + 4, 17, 8); g.fill(); g.fillStyle = '#9C86C2'; rr(g, m.x, m.y, m.w, 13, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, m.x + 6, m.y + 2.5, m.w - 12, 3, 1.5); g.fill(); }
    for (const b of bugs) { g.save(); g.translate(b.x, b.y); bugAt(g, b.dir, t + b.x*.05); g.restore(); }
    if (boss) { const B = boss; g.save(); g.translate(B.x + (B.warn > 0 ? Math.sin(t*60)*3 : 0), B.y); g.globalAlpha = B.inv > 0 && Math.sin(t*30) > 0 ? .45 : 1; kingAt(g, Math.sign(B.vx) || -1, B.stun > 0 ? 'stun' : ''); g.globalAlpha = 1;
      if (B.stun > 0) { g.fillStyle = '#F6D45A'; g.strokeStyle = INK; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { starAt(g, B.w/2 + Math.cos(t*6 + k*2.1)*24, -26 + Math.sin(t*6 + k*2.1)*6, 6); g.fill(); g.stroke(); } }
      if (B.warn > 0) { g.fillStyle = INK; g.beginPath(); g.arc(B.w/2, -34, 12.5, 0, 7); g.fill(); g.fillStyle = '#D9624F'; g.beginPath(); g.arc(B.w/2, -34, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 16px ' + A.font; g.textAlign = 'center'; A.FT(g, '!', B.w/2, -28); } g.restore(); }
    if (bfOn && p) { const tx = p.x + 10 - p.face*26, ty = p.y - 12 + Math.sin(t*3)*4; if (!bf || Math.abs(bf.x - tx) > 260) bf = {x:tx, y:ty}; else if (!paused) { const kf = 1 - Math.pow(.03, dt); bf.x += (tx - bf.x)*kf; bf.y += (ty - bf.y)*kf; } bflyTo(g, bf.x, bf.y, 1, A.lowFx ? 1 : Math.sin(t*13)); }
    if (p && !(st == 'play' && p.inv > 0 && Math.sin(t*25) > 0)) { const sq = landT > 0 && !A.lowFx ? landT/.12 : 0; g.save(); g.translate(p.x + 10, p.y + 13 + sq*2.5); g.scale(1 + sq*.14, 1 - sq*.18); critAt(g, skin, p.face, stepT, !p.on && st == 'play' && dazeT <= 0, (st == 'over' && !gaveUp) || dazeT > 0); g.restore(); }
    parts.forEach(q => { g.globalAlpha = Math.max(0, Math.min(1, q.t*2.4)); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.textAlign = 'center'; pops.forEach(q => { g.globalAlpha = Math.min(1, q.t*2.5); g.font = '700 15px ' + A.font; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.c; A.FT(g, q.txt, q.x, q.y); }); g.globalAlpha = 1;
    g.restore();
    if (ffOn && map) FF.forEach(f => { const W2 = w + 60, x = (((f.x - CAM*.7 + Math.sin(ft*.5 + f.p)*26) % W2) + W2) % W2 - 30, y = 72 + f.y + Math.sin(ft*.8 + f.p*1.3)*12; fflyTo(g, x, y, 1, A.lowFx ? .8 : .55 + .45*Math.sin(ft*3 + f.p*2), Math.min(1, nightT + .5*duskT)); });   /* 49z: the Fireflies drift over the level (a look only); they stand still on a pause and with Animations off */
    g.restore();
    // HUD: level and score pill, coins, hearts, the King's bar, banner, touch buttons, frame
    { const txt = (trail ? 'TRAIL ' : 'LEVEL ') + (lvl + 1) + '   ' + A.fmt(score || 0); g.font = '700 14px ' + A.font; const pw2 = Math.max(120, g.measureText(txt).width + 26); g.fillStyle = INK; rr(g, 7.5, 7.5, pw2 + 5, 29, 14); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, 10, 10, pw2, 24, 12); g.fill(); g.fillStyle = '#015640'; g.textAlign = 'center'; A.FT(g, txt, 10 + pw2/2, 27, pw2 - 12);
      const n = clamp(lives || 0, 0, 99); if (n <= 6) for (let i = 0; i < n; i++) heartAt(g, w - 22 - i*22, 21, 7.5, '#D9624F'); else { heartAt(g, w - 22, 21, 7.5, '#D9624F'); g.font = '700 14px ' + A.font; g.textAlign = 'right'; g.lineWidth = 3.5; g.strokeStyle = '#FBF7EE'; g.lineJoin = 'round'; g.strokeText('x ' + n, w - 36, 26); g.fillStyle = INK; A.FT(g, 'x ' + n, w - 36, 26); } }
    if (trail && st == 'play' && map) { const tx = coins + ' / ' + lvCoins; g.fillStyle = INK; rr(g, 7.5, 39.5, 81, 27, 13.5); g.fill(); g.fillStyle = coins >= lvCoins ? '#F6D45A' : '#FBF7EE'; rr(g, 10, 42, 76, 22, 11); g.fill(); coinAt(g, 24, 53, .75); g.fillStyle = INK; g.font = '700 13px ' + A.font; g.textAlign = 'center'; A.FT(g, tx, 58, 57.5, 48);
      g.fillStyle = INK; rr(g, 91.5, 39.5, 33, 27, 13.5); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, 94, 42, 28, 22, 11); g.fill(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 1.6; g.fillStyle = tHit ? '#D8D2C2' : '#F6D45A'; starAt(g, 108, 53.5, 8); g.fill(); g.stroke(); }   /* 45o: the 'no lost life' star of this trail: gold until a life is lost */   /* 43y: the coins of this trail (every coin is a star); the pill turns gold when none is left */
    if (boss) { g.fillStyle = INK; rr(g, w/2 - 102.5, 41.5, 205, 15, 7.5); g.fill(); g.fillStyle = '#EDE9D8'; rr(g, w/2 - 100, 44, 200, 10, 5); g.fill(); g.fillStyle = '#9C86C2'; rr(g, w/2 - 100, 44, 200*boss.hp/boss.max, 10, 5); g.fill(); g.font = '700 12px ' + A.font; g.textAlign = 'center'; g.lineWidth = 3.5; g.strokeStyle = '#FBF7EE'; g.lineJoin = 'round'; g.strokeText('THE BRAMBLE KING: stomp on his head!', w/2, 72); g.fillStyle = INK; A.FT(g, 'THE BRAMBLE KING: stomp on his head!', w/2, 72); }
    if (ban && st != 'ready') { const a = Math.min(1, ban.t*3, (1.7 - ban.t)*5), by = boss ? 80 : 46; g.globalAlpha = Math.max(0, a); g.font = '700 15px ' + A.font; const bw = Math.min(w - 40, g.measureText(ban.txt).width + 34); g.fillStyle = INK; rr(g, w/2 - bw/2 - 2.5, by - 2.5, bw + 5, 33, 16); g.fill(); g.fillStyle = '#F6D45A'; rr(g, w/2 - bw/2, by, bw, 28, 14); g.fill(); g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, ban.txt, w/2, by + 19.5, bw - 16); g.globalAlpha = 1; }
    if (starShow && trail && st != 'ready') { const el = t - starShow.t0; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5;   /* 43y: the three stars of the trail just finished */
      for (let i = 0; i < 3; i++) { const e2 = el - i*.28; if (e2 < 0) continue; const k = A.lowFx ? 1 : 1 + Math.max(0, .3 - e2)*1.6; g.globalAlpha = Math.max(0, Math.min(1, (2.6 - el)*4)); const on = starShow.got ? starShow.got[i] : i < starShow.n, sx = w/2 + (i - 1)*(starShow.got ? 84 : 38); g.fillStyle = on ? '#F6D45A' : '#D8D2C2'; g.lineWidth = 2.5; starAt(g, sx, 100, 14*k); g.fill(); g.stroke();
        if (starShow.got) { const lb = ['FLAG', 'EVERY COIN', 'NO LIFE LOST'][i]; g.font = '700 10px ' + A.font; g.textAlign = 'center'; g.lineWidth = 3.5; g.strokeStyle = INK; g.strokeText(lb, sx, 127); g.fillStyle = on ? '#F6D45A' : '#D8D2C2'; A.FT(g, lb, sx, 127); } } g.globalAlpha = 1; }   /* 45o: each star stands in its own place and says what it is for */
    if (st == 'play' && !paused && !quiz) pauseAt();
    if (getT > 0 && st == 'play' && !paused) { g.font = '700 15px ' + A.font; g.fillStyle = INK; rr(g, w/2 - 72.5, 147.5, 145, 33, 16); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, w/2 - 70, 150, 140, 28, 14); g.fill(); g.fillStyle = '#015640'; g.textAlign = 'center'; A.FT(g, 'GET READY', w/2, 169.5); }
    if (sawTouch && st == 'play' && !paused) { btnAt(w*.125, h - 34, 'l', touch.l); btnAt(w*.375, h - 34, 'r', touch.r); btnAt(w*.8, h - 34, 'j', touch.j); }
    if (st == 'ready') { if (__skip) overlay('SAVED GAME', ['Level ' + (lvl + 1) + ', ' + A.fmt(score || 0) + ' points, ' + (lives == 1 ? '1 life' : lives + ' lives'), sawTouch ? 'Tap to continue' : 'Space or click to continue']);
      else overlay('MOSSY LEAP', ['Run, jump and reach the red flag.', sawTouch ? 'Buttons: left, right and jump.' : 'Arrows or A and D run. Space, W or up jumps.', 'Every 5th level the Bramble King waits.', sawTouch ? 'Tap to start' : 'Space or click to start'], null, 'High Trail'); if (!recBad && !__skip) { g.font = '600 12px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#F6E3A1'; A.FT(g, 'Medal points: ' + mPts() + ' of 18 (the Medals page of How to play)', w/2, HB.y + HB.h + 21, w - 30); } }
    if (st == 'play' && paused) overlay('PAUSED', [(trail ? 'Trail ' : 'Level ') + (lvl + 1) + ', ' + A.fmt(score || 0) + ' points, ' + (lives == 1 ? '1 life' : lives + ' lives'), sawTouch ? 'Tap to go on' : 'Enter, Space or a click goes on'].concat(trail ? ['Give up ends this trail game. It is not counted.'] : []), null, trail ? (arm > 0 ? (sawTouch ? 'Sure? Tap again' : 'Sure? Press G again') : sawTouch ? 'Give up' : 'Give up (G)') : null);
    if (st == 'over' && overT <= 0 && trail && gaveUp) overlay('TRAIL LEFT', ['You gave up this trail game. It is not counted.', A.fmt(score || 0) + ' points, trail ' + (lvl + 1) + '. Stars and bests you reached stay.'].concat(newLine() ? [newLine()] : [], [sawTouch ? 'Tap for the trail again' : 'Space or click for the trail again']), '#F6D45A', 'Mossy Leap');
    else if (st == 'over' && overT <= 0 && trail) overlay('GAME OVER', [(why ? why + '. ' : '') + A.fmt(score || 0) + ' points, trail ' + (lvl + 1), 'Coins ' + A.fmt(runCoins) + ', bugs stomped ' + runBugs + ', trails done ' + runLv, 'Best on the High Trail ' + A.fmt(rn('tb')) + ', stars ' + starSum() + ' of 15', (newMed ? 'New: ' : '') + medLine()].concat(newLine() ? [newLine()] : [], [sawTouch ? 'Tap for the trail again' : 'Space or click for the trail again']), '#F6D45A', 'Mossy Leap');
    else if (st == 'over' && overT <= 0) overlay('GAME OVER', [(why ? why + '. ' : '') + A.fmt(score || 0) + ' points, level ' + (lvl + 1), 'Coins ' + A.fmt(runCoins) + (saidMc ? ' (your most in one game)' : '') + ', levels done ' + runLv + (runKings ? ', Kings beaten ' + runKings : ''), 'Best score ' + A.fmt(Math.max(rn('bs'), 0))].concat(newSk ? ['New look: ' + newSk] : [], newLine() ? [newLine()] : [], [sawTouch ? 'Tap to try again' : 'Space or click to try again']), '#F6D45A', 'High Trail');
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke(); });
  reset(); st = 'ready';
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  A._dbg = A._dbg || {}; A._dbg.plat = { s: () => ({st, lvl, lives, quiz:!!quiz, p:p && {x:p.x, y:p.y, vy:p.vy, on:p.on}, boss:boss && {x:boss.x, y:boss.y, hp:boss.hp, warn:boss.warn, stun:boss.stun}}), go: n => { lvl = n; dazeT = 0; load(); }, trailGo: () => begin(true), pause: on => setPause(on), card: pg => openHelp(pg), lv2: () => LEVELS2,
    gp: () => ({st, lvl, lives, score, coins, total, quiz:!!quiz, skip:__skip, p:p && {x:p.x, y:p.y, vx:p.vx, vy:p.vy, on:p.on, inv:p.inv, face:p.face}, boss:boss && {x:boss.x, y:boss.y, hp:boss.hp, max:boss.max}, touch:{...touch}, fingers:fingers.size, sawTouch, skin, newSk, rec:REC, recBad, HB, helpOpen, overT, shT, coy, pops:pops.map(q => q.txt), ban:ban ? ban.txt : '', banQ:banQ.slice(), parts:parts.length, duskT, nightT, run:[runCoins, runLv, runKings], why, T, cam, trail, paused, getT, dazeT, bugs:bugs.map(b => ({x:b.x, y:b.y, dir:b.dir})), runBugs, TB, PB, helpPg, open:trailOpen(), alt:altTrail(), stars:stArr(), starSum:starSum(), tHit, lvCoins, kbFoc, starShow:starShow && {n:starShow.n, up:starShow.up}, HAT_NEED, TMED, medT:medT(), crown:crownOpen(), newMed, medLine:medLine(), got:starShow && starShow.got, MDS:MDS.map(e => ({k:e.k, n:e.n, lim:e.lim.slice()})), md:MDS.map(mdOf), md0:md0.slice(), mpts:mPts(), B_NEED, bfOpen:bfOpen(), bfOn, bfAt:bf && {x:bf.x, y:bf.y}, newMds:newMds.slice(), bfNew, gaveUp, mc0, saidMc, arm, GB2, F_NEED, ffOpen:ffOpen(), ffOn, ffNew, ft, canGive:canGive(), endNew:newLine(), looks:SK.map(e => e.k + (earned(e) ? 1 : 0)).join()}),
    help: () => openHelp(), set: o => { if (o.score != null) { score = o.score; api.score(score); } if (o.lives != null) lives = o.lives; if (o.overT != null) overT = o.overT; if (o.x != null) p.x = o.x; if (o.y != null) p.y = o.y; if (o.vx != null) p.vx = o.vx; if (o.vy != null) p.vy = o.vy; if (o.inv != null) p.inv = o.inv; if (o.bx != null && boss) boss.x = o.bx; if (o.bjt != null && boss) boss.jt = o.bjt; if (o.coins != null) coins = o.coins; if (o.tHit != null) tHit = !!o.tHit; if (o.rec) Object.assign(REC, o.rec); if (o.arm != null) arm = o.arm; if (o.quiet) { md0 = MDS.map(mdOf); pts0 = mPts(); bfOn = bfNow(); ffOn = ffNow(); } }, give: () => giveUp(), check: () => checkBest(), art:{medalTo, critAt, bflyTo, fflyTo} };
  api.snap && api.snap(() => trail ? null : (st == 'play' || st == 'quiz' || (st == 'ready' && __skip)) ? {v:1, lvl, score, lives, total, rc:runCoins, rl:runLv, rk:runKings} : null);   /* 39o: a loaded game that is not continued yet stays saved */
  { const R0 = api.resume; if (R0 && R0.v == 1) { try { const ok = [R0.lvl, R0.score, R0.lives].every(v => typeof v == 'number' && v === v && v >= 0 && v < 1e15) && R0.lvl == Math.floor(R0.lvl) && R0.lives >= 1;
      if (!ok) console.error('[save] platformer: the saved game is not readable, it is left alone');
      else { ({lvl, score, lives} = R0); total = Math.max(0, Math.floor(Number(R0.total)) || 0); runCoins = Math.max(0, Math.floor(Number(R0.rc)) || 0); runLv = Math.max(0, Math.floor(Number(R0.rl)) || 0); runKings = Math.max(0, Math.floor(Number(R0.rk)) || 0); load(); api.score(score); __skip = true; st = 'ready'; } } catch(e) { console.error('[save] platformer resume failed', e); } } }
  return () => { offK(); offL(); K.off(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); };
}});

// =====================================================================================================
// PINECONE RALLY - top-down racing on a looping forest track against 3 rivals. 4 laps. (39q: Games Polish lap 1)
// 41x (Games Polish, lap 2): the Time Trial (alone, 3 laps, boost arrows, puddles, the ghost of your best run, the Pond Blue car), pause, a save with another version is kept, card tabs.
// 44a (Games Polish, lap 3): Time Trial medals (bronze, silver, gold), the Checkered car for a gold medal, rival names and the finishing order on the end screen, H key, Tab and Enter on the card.
// 45q (Games Polish, lap 4): lap medals for the Time Trial (read from the best trial lap), the Crown car for both golds, ghost splits at every gate, the rivals' own car looks.
// 47m (Games Polish, lap 5): six medals read from the records players already have, a Medals page, the Race Day Flags for 6 medal points, End this trial on the pause screen of a Time Trial, five banners can wait.
// 50b (Games Polish, lap 6): the Hay Bales for 12 medal points (drawn bales beside the road, a look only, they wobble when brushed), End this trial asks twice.
// =====================================================================================================
A.register('racing', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 39q (Games Polish, lap 1): the canvas sits in a centred wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:520px;height:520px;margin:0 auto'; wrap.dataset.gp = 'rc-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 520, 520); c.style.touchAction = 'none';
  const K = keysDown(), CX = w/2, CY = h/2 + 6, TW = 66, N = 240, CPN = 8, LAPS = 4;
  // Track centerline: a wobbly loop (not a plain oval) sampled into N points
  const TR = []; for (let i = 0; i < N; i++) { const a = i / N * TAU; const r = 1 + .16*Math.sin(2*a + .6) + .07*Math.cos(3*a); TR.push({x: CX + Math.cos(a)*190*r, y: CY + Math.sin(a)*160*r}); }
  // 39q: the same loop, moved sideways so it sits in the middle of the board (the road used to run off the right edge, where a car was sent back to its gate)
  let OX = 0; { let lo = 1e9, hi = -1e9; TR.forEach(p => { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); }); OX = Math.round((lo + hi - w)/2); TR.forEach(p => { p.x -= OX; }); }
  TR.forEach((p, i) => { const q = TR[(i+1) % N], o = TR[(i-1+N) % N], dx = q.x - o.x, dy = q.y - o.y, L = Math.hypot(dx, dy) || 1; p.tx = dx/L; p.ty = dy/L; p.nx = -dy/L; p.ny = dx/L; });
  const START = Math.round(N/4);   // bottom of the loop
  const CP = Array.from({length:CPN}, (_, k) => (START + Math.round(k*N/CPN)) % N);   // checkpoint 0 = start/finish line
  const nearest = (x, y, hint) => { let best = 0, bd = 1e9; const from = hint == null ? 0 : hint - 20, to = hint == null ? N : hint + 20; for (let k = from; k < to; k++) { const i = (k + N) % N, p = TR[i], d = (p.x-x)*(p.x-x) + (p.y-y)*(p.y-y); if (d < bd) { bd = d; best = i; } } return {i:best, d:Math.sqrt(bd)}; };
  let st = 'ready', cars, t = 0, raceT = 0, countdown = 0, finish = [], steerX = null, endT = 0, overText = '';
  // ---- 39q (Games Polish, lap 1): drawn track and cars, race feel, records, car looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2-72, y:400, w:144, h:34}, CARC = ['#D9624F', '#6FA8CF', '#E39A4E', '#9C86C2'];
  // records live on this device only (like wl-pinball-rec). Counts only go up; the two times only get shorter.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-rally-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-rally-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { REC[k] = rn(k) + 1; };
  const lower = (k, sec) => { const v = Math.max(1, Math.round(sec*100)); if (!rn(k) || v < rn(k)) { REC[k] = v; return true; } return false; };   // times are kept in hundredths of a second
  const tm = s => (Math.round(s*10)/10).toFixed(1) + ' s', recT = k => rn(k) ? tm(rn(k)/100) : '-', ord = n => n + (['st','nd','rd','th'][n-1] || 'th');
  // 44a: medal times for the Time Trial in seconds (bronze, silver, gold). The best medal is kept in `tm`, and an older best time counts too.
  const MED = [25, 20, 17], MN = ['', 'Bronze', 'Silver', 'Gold'], MC = ['#D9D3BF', '#C98B5A', '#C9CFD2', '#E8C24A'], RN = ['You', 'Bluebell', 'Marigold', 'Thistle'];
  const medOf = hs => !hs ? 0 : hs <= MED[2]*100 ? 3 : hs <= MED[1]*100 ? 2 : hs <= MED[0]*100 ? 1 : 0, medal = () => Math.max(Math.min(3, rn('tm')), medOf(rn('tt')));
  // 45q: lap medals are read from the best Time Trial lap that is already kept (`tl`, hundredths): no new field. Both golds open the Crown car.
  const LMED = [7.5, 6.3, 5.4], lapMedOf = hs => !hs ? 0 : hs <= LMED[2]*100 ? 3 : hs <= LMED[1]*100 ? 2 : hs <= LMED[0]*100 ? 1 : 0, lapMed = () => lapMedOf(rn('tl')), crownOpen = () => medal() >= 3 && lapMed() >= 3, RL = ['', 'bell', 'mari', 'this'];
  const lapLine = () => { const m = lapMed(); return !rn('tl') ? 'Lap medals: one lap in ' + tm(LMED[0]) + ' or less is bronze.' : 'Best lap ' + recT('tl') + ': ' + (m ? MN[m].toLowerCase() + ' lap medal' : 'no lap medal yet') + (m < 3 ? '. ' + MN[m + 1] + ' at ' + tm(LMED[m]) + '.' : '.'); };
  let medRun = 0, medNew = false, endOrd = [], kbFoc = false, GHT = null, gk = 0, gap = null, lapMedNew = 0;
  const SK = [{k:'red',n:'Red Racer',need:0},{k:'stripe',n:'Striped',need:1},{k:'buggy',n:'Pine Buggy',need:3},{k:'gold',n:'Gold Star',need:8},{k:'pond',n:'Pond Blue',need:3,t:1},{k:'check',n:'Checkered',need:3,m:1},{k:'crown',n:'Crown',need:3,c:1}];   // car looks, earned by races won (41x: the fifth by finished Time Trials)
  const has = e => e.c ? crownOpen() : e.m ? medal() >= e.need : rn(e.t ? 'tg' : 'w') >= e.need;
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && has(e) ? e.k : 'red'; };
  // ---- 41x (Games Polish, lap 2): Time Trial, pause ----
  // The Time Trial is its own mode: one car, 3 laps, no rivals. It never calls api.score / api.over / a stat / a Learning question, pays nothing and is never the saved race.
  const NEED_T = 2, TL = 3, MB = {x:w/2-72, y:442, w:144, h:34}, PB = {x:w - 24, y:52, r:13};
  let paused = false, padT = 0, trial = false, LP = LAPS, helpTab = 0, run = [], tNew = false, tJust = false, padCd = 0, pudT = 0, nPad = 0, nPud = 0;
  const spot = (i, off) => { const p = TR[((START + i) % N + N) % N]; return {x:p.x + p.nx*off, y:p.y + p.ny*off, a:Math.atan2(p.ty, p.tx)}; };
  const PADS = [spot(45, 0), spot(165, 0)], PUDS = [spot(75, 14), spot(135, -14), spot(200, 13)];
  const tOpen = () => rn('r') >= NEED_T;
  // the ghost: the car's place ten times a second in your best Time Trial (this device only). A file that cannot be read is left alone.
  let GH = null, ghBad = false; try { const raw = localStorage.getItem('wl-rally-ghost'); if (raw) { const o = JSON.parse(raw); if (o && Array.isArray(o.p) && o.p.length >= 6 && o.p.length <= 9300 && o.p.length % 3 == 0 && o.p.every(v => typeof v == 'number' && v === v)) GH = o; else ghBad = true; } } catch(e) { ghBad = true; }
  let skin = skNow(), helpOpen = false, helpEl = null, overT = 0, pops = [], parts = [], marks = [], shT = 0, newSk = '', ban = null, banQ = [], sawTouch = TOUCH, finT = 0, place0 = 0, placeT = 0, lapT0 = 0, lapOK = true, runBL = 0, lapTs = [], wrongT = 0, goT = 0, bumpT = 0, dustT = 0, endPlace = 0, endSc = 0, endFin = false, endWhy = '', newRec = [], keepRaw = null, steerId = null, prevDir = 0, bg = null, nowPlace = 0;
  const pop = (x, y, txt, col) => { pops.push({x:clamp(x, 40, w - 40), y:Math.max(60, y), txt, c:col || '#FBF7EE', t:1.1}); if (pops.length > 10) pops.shift(); };
  const say = txt => { if (banQ.length < 5) banQ.push(txt); };   /* 47m: five lines can wait (was three) */
  // ---- 47m (Games Polish, lap 5): medals read from the records players already have, the Race Day Flags, End this trial ----
  // `k` is the record a medal reads, `L` its three limits (bronze, silver, gold). `lo:1` = a time in seconds, lower is better. `old:1` = lap 3's and lap 4's Time Trial medals, which keep their own limits and banners.
  const MDS = [{k:'w', n:'Race Winner', d:'Races won', L:[1, 5, 15]}, {k:'sb', n:'Winning Row', d:'Most wins in a row', L:[2, 3, 5]}, {k:'bt', n:'Quick Race', d:'Fastest race', L:[30, 23, 19], lo:1}, {k:'lp', n:'Lap Counter', d:'Laps driven in races', L:[20, 100, 400]}, {k:'tt', n:'Time Trial', d:'Best Time Trial', L:MED, lo:1, old:1}, {k:'tl', n:'Trial Lap', d:'Best trial lap', L:LMED, lo:1, old:1}];
  const mdOf = e => { if (recBad) return 0; if (e.k == 'tt') return medal(); if (e.k == 'tl') return lapMed(); const v = rn(e.k); if (!v) return 0; return e.lo ? (v <= e.L[2]*100 ? 3 : v <= e.L[1]*100 ? 2 : v <= e.L[0]*100 ? 1 : 0) : (v >= e.L[2] ? 3 : v >= e.L[1] ? 2 : v >= e.L[0] ? 1 : 0); };
  const mPts = () => MDS.reduce((a, e) => a + mdOf(e), 0), FL_NEED = 6, flOpen = () => mPts() >= FL_NEED, flNow = () => flOpen() && REC.fl == 1;
  const mdLim = (e, i) => e.lo ? tm(e.L[i]) : e.L[i].toLocaleString('en-US'), mdVal = e => !rn(e.k) ? '-' : e.lo ? recT(e.k) : rn(e.k).toLocaleString('en-US');
  let md0 = {}, pts0 = 0, flOn = false, flNew = false, newMds = [], gaveUp = false;
  const mdFill = () => { MDS.forEach(e => { md0[e.k] = mdOf(e); }); pts0 = mPts(); flOn = flNow(); blOn = blNow(); };   /* medals that old records already hold are never announced */
  const medNews = () => { if (recBad) return; let got = false; MDS.forEach(e => { const m = mdOf(e); if (m > (md0[e.k] || 0)) { md0[e.k] = m; got = true; if (!e.old) { const nm = MN[m] + ' medal: ' + e.n; newMds.push(nm); if (banQ.length < 8) banQ.push(nm.toUpperCase()); try { A.tone(880, .09, 'triangle', .05); A.tone(1175, .14, 'triangle', .05); } catch(err) {} } } });
    if (got && REC.fl == null && pts0 < FL_NEED && flOpen()) { REC.fl = 1; flOn = true; flNew = true; if (banQ.length < 8) banQ.push('NEW: THE RACE DAY FLAGS'); saveRec(); }
    if (got && REC.hb == null && pts0 < BL_NEED && blOpen()) { REC.hb = 1; blOn = true; blNew = true; if (banQ.length < 8) banQ.push('NEW: THE HAY BALES'); saveRec(); } if (got) pts0 = mPts(); };
  const newsLine = () => { const lk = lookNews(), f = lk ? (newMds.length ? ', and ' + lk : 'New: ' + lk) : ''; return newMds.length == 1 ? 'New: ' + newMds[0] + f : newMds.length > 1 ? 'New: ' + newMds.length + ' medals' + f : f; };
  // End this trial: only on the pause screen of a Time Trial. Nothing is counted (no finished trial, no time); a best lap already driven stays.
  const canGive = () => st == 'play' && paused && trial && !helpOpen;
  const giveUp = () => { if (!canGive() || padT > 0) return false; if (arm <= 0) { arm = 3; try { A.tone(330, .08, 'triangle', .04); } catch(e) {} return false; }   /* 50b: the first press only asks */
    arm = 0; gaveUp = true; paused = false; st = 'over'; overT = .7; endFin = false; endWhy = 'You ended this trial. It is not counted.'; steerX = null; steerId = null; tNew = false; medRun = 0; medNew = false; saveRec(); return true; };
  // a string of flags between two points, and a small flag on a post
  const FLC = ['#D9624F', '#F6D45A', '#6FA8CF', '#FBF7EE'];
  const buntAt = (q, x1, y1, x2, y2, n, wob) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L, px = -uy, py = ux; q.lineJoin = 'round'; q.lineCap = 'round';
    q.strokeStyle = INK; q.lineWidth = 2.2; q.beginPath(); q.moveTo(x1, y1); q.lineTo(x2, y2); q.stroke();
    for (let i = 0; i < n; i++) { const a = (i + .14)/n, b2 = (i + .86)/n, m = (i + .5)/n, tip = 13 + (wob ? Math.sin(wob*5 + i*1.3)*1.8 : 0), sx = wob ? Math.sin(wob*4 + i)*1.2 : 0; q.beginPath(); q.moveTo(x1 + dx*a, y1 + dy*a); q.lineTo(x1 + dx*b2, y1 + dy*b2); q.lineTo(x1 + dx*m + px*tip + ux*sx, y1 + dy*m + py*tip + uy*sx); q.closePath(); q.fillStyle = FLC[i % 4]; q.fill(); q.strokeStyle = INK; q.lineWidth = 1.6; q.stroke(); }
    q.lineCap = 'butt'; [[x1, y1], [x2, y2]].forEach(([x, y]) => { q.fillStyle = INK; q.beginPath(); q.arc(x, y, 5.2, 0, 7); q.fill(); q.fillStyle = '#B58350'; q.beginPath(); q.arc(x, y, 3.3, 0, 7); q.fill(); }); };
  const penAt = (q, x, y, col, wob) => { const tip = 11 + (wob ? Math.sin(wob*5 + x*.05)*1.5 : 0); q.lineJoin = 'round'; q.beginPath(); q.moveTo(x, y - 4.5); q.lineTo(x + tip, y - 1); q.lineTo(x, y + 2.5); q.closePath(); q.fillStyle = col; q.fill(); q.strokeStyle = INK; q.lineWidth = 1.6; q.stroke(); };
  let flT = 0;
  const flagsDraw = q => { const wob = A.lowFx ? 0 : flT, p = TR[CP[0]], o = TW/2 + 12, fx0 = p.x + p.tx*15, fy0 = p.y + p.ty*15; buntAt(q, fx0 + p.nx*o, fy0 + p.ny*o, fx0 - p.nx*o, fy0 - p.ny*o, 6, wob);   /* a little past the line, so the checkered line stays in view */
    for (let k = 1; k < CPN; k++) { const c2 = TR[CP[k]]; penAt(q, c2.x + c2.nx*(TW/2 + 3), c2.y + c2.ny*(TW/2 + 3), FLC[k % 3], wob); penAt(q, c2.x - c2.nx*(TW/2 + 3), c2.y - c2.ny*(TW/2 + 3), FLC[(k + 1) % 3], wob); } };
  // ---- 50b (Games Polish, lap 6): the Hay Bales for 12 medal points (a look only: they never touch the car), End this trial asks twice ----
  const BL_NEED = 12, blOpen = () => mPts() >= BL_NEED, blNow = () => blOpen() && REC.hb == 1, GB2 = {x:w/2 - 104, y:442, w:208, h:34};
  let blOn = false, blNew = false, arm = 0, nKick = 0;
  // two bales side by side on the outside of the road, halfway between every two gates (only where they fit on the board)
  const PINES = []; for (let i = 0; i < 46; i++) { const x = (i*97) % w, y = (i*61) % h; if (y >= 60 && y <= h - 12 && x >= 12 && x <= w - 12 && nearest(x, y - 6).d > TW/2 + 32) PINES.push({x, y}); }   /* where buildBg may draw a pine (the same rule, without the pond) */
  const BALES = []; { const mx = TR.reduce((a, p) => a + p.x/N, 0), my = TR.reduce((a, p) => a + p.y/N, 0);
    for (let k = 0; k < CPN; k++) { const p = TR[(CP[k] + Math.round(N/CPN/2)) % N], sd = (p.x - mx)*p.nx + (p.y - my)*p.ny > 0 ? 1 : -1, o = (TW/2 + 27)*sd, a = Math.atan2(p.ty, p.tx);
      for (const d of [-13.5, 13.5]) { const x = p.x + p.nx*o + p.tx*d, y = p.y + p.ny*o + p.ty*d; const tree = PINES.some(t => Math.abs(t.x - x) < 21 && y > t.y - 38 && y < t.y + 16);   /* never on top of a pine of the drawn track */
        if (!tree && x > 18 && x < w - 18 && y > 64 && y < h - 18) BALES.push({x, y, a, k:0}); } } }
  const baleAt = (q, x, y, a) => { q.save(); q.translate(x, y); q.rotate(a); q.lineJoin = 'round'; q.fillStyle = 'rgba(43,42,38,.22)'; rr(q, -10, -5, 24.5, 15.5, 4); q.fill();
    q.fillStyle = INK; rr(q, -12.5, -8.5, 25, 17, 4.5); q.fill(); q.fillStyle = '#E0B85A'; rr(q, -10.6, -6.6, 21.2, 13.2, 3); q.fill();
    q.fillStyle = 'rgba(251,241,200,.6)'; rr(q, -9.4, -5.7, 18.8, 2.6, 1.3); q.fill();
    q.strokeStyle = '#B98A35'; q.lineWidth = 1.2; q.lineCap = 'round'; q.beginPath(); [[-8.2, -.8], [-1.6, 1.6], [6, -.6], [-1.8, 4.4], [6.2, 3.8], [-8.4, 3.4]].forEach(([x1, y1]) => { q.moveTo(x1, y1); q.lineTo(x1 + 2.6, y1); }); q.stroke(); q.lineCap = 'butt';
    q.fillStyle = INK; q.fillRect(-5.9, -6.6, 2.6, 13.2); q.fillRect(3.3, -6.6, 2.6, 13.2); q.fillStyle = '#9A5B2A'; q.fillRect(-5.3, -6.6, 1.4, 13.2); q.fillRect(3.9, -6.6, 1.4, 13.2); q.restore(); };
  const balesDraw = q => { for (const e of BALES) baleAt(q, e.x, e.y, e.a + (e.k > 0 && !A.lowFx ? Math.sin(e.k*26)*.24*e.k/.45 : 0)); };
  const lookNews = () => [flNew ? 'the Race Day Flags' : '', blNew ? 'the Hay Bales' : ''].filter(Boolean).join(' and ');
  const burst = (x, y, col, n) => { if (A.lowFx) return; for (let i = 0; i < n; i++) { const a = Math.random()*7, sp = 40 + Math.random()*110; parts.push({x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, t:.5, c:col, r:2 + Math.random()*2.5}); } if (parts.length > 110) parts.splice(0, parts.length - 110); };
  // the hooks the old rule lines call: they only count, draw and make sound
  // 45q: the ghost's time at every gate (from its kept places), and how far ahead or behind you are there. For show only.
  const ghSplits = () => { if (!GH) return null; const P = GH.p, out = []; let cp = 1; for (let i = 0; i*3 + 2 < P.length && out.length < TL*CPN; i++) { const q = TR[CP[cp]]; if (Math.hypot(q.x - P[i*3], q.y - P[i*3 + 1]) < TW*.75) { out.push(i/10); cp = (cp + 1) % CPN; } } if (out.length == TL*CPN - 1 && Number(GH.t) > 0) out.push(GH.t/100); return out; };
  const split = car => { const k = gk++; if (!trial || !GHT || GHT[k] == null) return; gap = raceT - GHT[k]; pop(car.x, car.y - 48, (gap <= 0 ? 'AHEAD ' : 'BEHIND ') + Math.abs(gap).toFixed(1) + ' s', gap <= 0 ? '#D5F367' : '#F4C3D2'); };
  const onGate = car => { pop(car.x, car.y - 30, car.cp == 0 ? 'FINISH LINE' : 'GATE ' + car.cp, '#F6D45A'); if (trial) split(car); };
  const onLap = car => { const lt = raceT - lapT0; lapT0 = raceT;
    if (trial) { split(car); lapTs.push(lt); if (!runBL || lt < runBL) runBL = lt; const had = rn('tl'), lm0 = lapMed(), c0 = crownOpen(); if (lower('tl', lt) && had > 0) say('BEST TRIAL LAP: ' + tm(lt));
      if (lapMed() > lm0) { lapMedNew = lapMed(); say(MN[lapMedNew].toUpperCase() + ' LAP MEDAL'); try { A.tone(880, .09, 'triangle', .05); A.tone(1175, .14, 'triangle', .05); } catch(e) {} } if (!c0 && crownOpen()) { REC.sk = 'crown'; skin = 'crown'; newSk = 'Crown'; }   /* 45q */
      if (car.lap < LP) say(car.lap == LP - 1 ? 'FINAL LAP' : 'LAP ' + (car.lap + 1) + ' OF ' + LP); else { burst(car.x, car.y, '#F6D45A', 16); try { A.tone(784, .12, 'triangle', .05); } catch(e) {} } medNews(); saveRec(); return; }
    inc('lp'); let rec = false;
    if (lapOK) { lapTs.push(lt); if (!runBL || lt < runBL) runBL = lt; const had = rn('bl'); rec = lower('bl', lt) && had > 0; } lapOK = true;
    if (car.lap < LAPS) say(car.lap == LAPS - 1 ? 'FINAL LAP' : 'LAP ' + (car.lap + 1) + ' OF ' + LAPS); else { burst(car.x, car.y, '#F6D45A', 16); try { A.tone(784, .12, 'triangle', .05); } catch(e) {} }
    if (rec) { say('BEST LAP: ' + tm(lt)); if (newRec.indexOf('Best lap') < 0) newRec.push('Best lap'); } medNews(); saveRec(); };
  const onRespawn = car => { pop(car.x, car.y - 20, car.last == 0 ? 'Back at the start line' : 'Back at gate ' + car.last, '#FBF7EE'); wrongT = 0; };
  const onBump = (x, y) => { if (bumpT > 0) return; bumpT = .35; try { A.tone(150, .05, 'square', .04); } catch(e) {} if (!A.lowFx) shT = .12; burst(x, y, '#FBF7EE', 4); };
  const onEnd = (place, sc) => { overT = .7; endPlace = place; endSc = sc; endFin = !!cars[0].done; endWhy = endFin ? '' : raceT > 300 ? 'The 5 minutes ran out.' : finish.length >= 3 ? 'All 3 rivals finished before you.' : 'A rival finished and the 25 seconds ran out.'; steerX = null; steerId = null;
    { const riv = [1, 2, 3].sort((p1, p2) => progress(cars[p2]) - progress(cars[p1])); riv.splice(clamp(place - 1, 0, 3), 0, 0); endOrd = riv; }   /* 44a: the finishing order for the end screen */
    const w0 = rn('w'), r0 = rn('r'); inc('r'); up('bs', sc); tJust = r0 < NEED_T && rn('r') >= NEED_T;
    if (place == 1 && endFin) { inc('w'); REC.sn = rn('sn') + 1; up('sb', rn('sn')); burst(w/2, 150, '#F6D45A', 26); burst(w/2 - 90, 190, '#D9624F', 14); burst(w/2 + 90, 190, '#6FA8CF', 14); } else REC.sn = 0;
    if (endFin) { const had = rn('bt'); if (lower('bt', raceT) && had > 0) newRec.push('Fastest race'); }
    let got = null; for (const e of SK) if (!e.t && !e.m && !e.c && e.need && rn('w') >= e.need && w0 < e.need) got = e; if (got) { REC.sk = got.k; skin = got.k; newSk = got.n; }
    medNews(); saveRec(); };
  const mk = (i, me) => { const idx = (START - 6 - Math.floor(i/2)*7 + N) % N, p = TR[idx], off = i % 2 ? 15 : -15; return {x:p.x + p.nx*off, y:p.y + p.ny*off, dir:Math.atan2(p.ty, p.tx), sp:0, me:!!me, lap:0, cp:1, last:0, near:idx, off:0, inv:0, col:['#FF4539','#64CDF5','#F9BF01','#b48cff'][i], aiSkill:A.D(.8,.88,.97) - i*.025, done:false, lane:off*.8, boost:0}; };
  const reset = () => { if (__skip) { __skip = false; return; } cars = [mk(0, true), mk(1), mk(2), mk(3)]; raceT = 0; countdown = 3; finish = []; endT = 0; api.score(0); lapT0 = 0; lapOK = true; runBL = 0; lapTs = []; };
  const resetT = () => { cars = [mk(0, true)]; raceT = 0; countdown = 3; finish = []; endT = 0; lapT0 = 0; lapOK = true; runBL = 0; lapTs = []; run = []; nPad = 0; nPud = 0; GHT = ghSplits(); gk = 0; gap = null; lapMedNew = 0; };
  const pause = () => { if (st != 'play' || paused || countdown > 3) return; paused = true; padT = .35; steerX = null; steerId = null; arm = 0; };
  const resume = () => { if (!paused || padT > 0 || helpOpen) return; paused = false; arm = 0; countdown = Math.max(countdown, 1); };   /* a short count before the cars move again */
  const showMB = () => st != 'play' && !__skip;
  const swap = m => { if (st == 'play' || __skip || overT > 0 || helpOpen) return false; trial = !!m; if (trial) resetT(); else reset(); LP = trial ? TL : LAPS; st = 'ready'; pops = []; parts = []; marks = []; ban = null; banQ = []; newRec = []; newSk = ''; tJust = false; newMds = []; flNew = false; blNew = false; arm = 0; gaveUp = false; return true; };
  const mbPress = () => { if (!trial && !tOpen()) { openHelp(1); return; } swap(!trial); };
  const onPad = car => { nPad++; pop(car.x, car.y - 26, 'BOOST', '#F6D45A'); try { A.tone(880, .07, 'triangle', .04); } catch(e) {} burst(car.x, car.y, '#F6D45A', 6); };
  const onPud = (car, dt) => { pudT -= dt; if (pudT > 0) return; pudT = .09; nPud++; if (nPud % 6 == 1) { try { A.tone(240, .05, 'sine', .03); } catch(e) {} } if (!A.lowFx) for (let i = 0; i < 2; i++) parts.push({x:car.x, y:car.y, vx:(Math.random() - .5)*90, vy:(Math.random() - .5)*90, t:.4, c:'#DCEBF2', r:2 + Math.random()*2}); };
  // boost arrows give a push, a puddle only slows (it never spins or stops the car); Time Trial only
  const strip = (car, dt) => { padCd = Math.max(0, padCd - dt); if (padCd <= 0) for (const q of PADS) if (Math.hypot(q.x - car.x, q.y - car.y) < 17) { padCd = .8; car.boost = Math.max(car.boost, 1.1); car.sp += 70; onPad(car); break; }
    for (const q of PUDS) if (Math.hypot(q.x - car.x, q.y - car.y) < 14) { car.sp *= Math.pow(.2, dt); onPud(car, dt); return .55; } return 1; };
  const endTrial = () => { if (st != 'play') return; const me = cars[0]; st = 'over'; overT = .7; paused = false; endFin = !!me.done; endWhy = endFin ? '' : 'The 5 minutes ran out.'; steerX = null; steerId = null; tNew = false; medRun = 0; medNew = false; try { A.sfx(endFin ? 'win' : 'coin'); } catch(e) {}
    if (endFin) { const g0 = rn('tg'), had = rn('tt'), m0 = medal(), c0 = crownOpen(); inc('tg'); medRun = medOf(Math.max(1, Math.round(raceT*100))); up('tm', medRun);
      if (lower('tt', raceT)) { tNew = had > 0; if (!ghBad) { GH = {v:1, t:rn('tt'), p:run.slice()}; try { localStorage.setItem('wl-rally-ghost', JSON.stringify(GH)); } catch(e) {} } }
      burst(w/2, 150, '#F6D45A', 22); burst(w/2 - 90, 190, '#6FA8CF', 12); burst(w/2 + 90, 190, '#6FA8CF', 12);
      let got = null; for (const e of SK) if (e.t && rn('tg') >= e.need && g0 < e.need) got = e; medNew = medal() > m0; for (const e of SK) if (e.m && medal() >= e.need && m0 < e.need) got = e;
      if (medNew) { say(MN[medal()].toUpperCase() + ' MEDAL'); try { A.tone(988, .1, 'triangle', .05); A.tone(1319, .16, 'triangle', .05); } catch(e) {} }
      if (got) { REC.sk = got.k; skin = got.k; newSk = got.n; }
      if (!c0 && crownOpen()) { REC.sk = 'crown'; skin = 'crown'; newSk = got ? got.n + ' and Crown' : 'Crown'; } medNews(); }   /* 45q: both golds */
    saveRec(); };
  // a press that starts a race: never under the card, never in the 0.7 s after the race ended, never from a held key
  const startRace = () => { if (helpOpen || overT > 0 || st == 'play') return; const cont = __skip; if (trial) resetT(); else { reset(); keepRaw = null; } LP = trial ? TL : LAPS; st = 'play'; paused = false; tNew = false; tJust = false; padCd = 0; steerX = null; steerId = null; finT = 0; wrongT = 0; place0 = 0; placeT = 0; goT = 0; pops = []; parts = []; marks = []; ban = null; banQ = []; newSk = ''; newRec = []; newMds = []; flNew = false; blNew = false; arm = 0; gaveUp = false; prevDir = cars[0].dir;
    if (cont && countdown < 2) countdown = 2;   /* a continued race counts down again, so the cars do not leap off under the tap */
    if (!trial && A.learnOn && A.learnOn()) { countdown = 99; A.quiz(host, 'ANSWER FOR A HEAD START', ok => { try { api.edu && api.edu(ok); } catch(e){} countdown = 3; if (ok) cars[0].boost = 3; }); } };
  const offK = A.keys(e => { if ((e.key == 'h' || e.key == 'H') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { if (st != 'play' || paused) openHelp(trial ? 1 : 0); return; }   /* 44a: H opens the card */
    if ((e.key == 'g' || e.key == 'G') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { giveUp(); return; }   /* 47m: G ends a paused Time Trial */
    if ((e.key != ' ' && e.key != 'Enter') || e.repeat) return; if (st != 'play') { startRace(); return; } if (paused) { resume(); return; } if (e.key == 'Enter') pause(); });   /* 41x: Enter pauses; Enter or Space goes on */
  // steering by finger or mouse: the pointer is captured, so a finger that slides off the board still steers and lifting it always lets go
  const pd = e => { if (helpOpen) return; if (e.pointerType == 'touch') sawTouch = true; const q = pt(c, e, w, h);
    if (st != 'play' || paused) { if (q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp(); return; }
      if (showMB() && q.x >= MB.x && q.x <= MB.x + MB.w && q.y >= MB.y && q.y <= MB.y + MB.h) { mbPress(); return; }
      { const G = arm > 0 ? GB2 : MB; if (canGive() && q.x >= G.x && q.x <= G.x + G.w && q.y >= G.y && q.y <= G.y + G.h) { giveUp(); return; } }   /* 47m: a press on End this trial never goes on with the trial */
      if (paused) resume(); else startRace(); return; }
    if (countdown <= 3 && Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 7) { pause(); return; }
    try { c.setPointerCapture(e.pointerId); } catch(err) {} steerId = e.pointerId; steerX = q; };
  const pm = e => { if (steerX && (steerId == null || e.pointerId === steerId)) steerX = pt(c, e, w, h); };
  const pu = e => { if (steerId == null || e.pointerId === steerId) { steerX = null; steerId = null; } };
  const blur = () => { steerX = null; steerId = null; pause(); }, onVis = () => { if (document.hidden) pause(); };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu); window.addEventListener('blur', blur); document.addEventListener('visibilitychange', onVis);
  const top = () => 270 * (1 + .04*A.U('engine'));
  const progress = car => car.done ? 1e6 - finish.indexOf(car) : car.lap*CPN + ((car.cp - 1 + CPN) % CPN) + (1 - Math.min(1, Math.hypot(TR[CP[car.cp]].x - car.x, TR[CP[car.cp]].y - car.y)/200))*.9;
  const respawn = car => { const p = TR[CP[car.last]]; car.x = p.x; car.y = p.y; car.dir = Math.atan2(p.ty, p.tx); car.sp = 0; car.off = 0; car.inv = 1.2; car.near = CP[car.last]; if (car.me) { A.tone(220,.2,'triangle',.05); onRespawn(car); } };
  const endRace = place => { if (st != 'play') return; const sc = Math.max(100, Math.round((4 - place) * 800 + Math.max(0, 150 - raceT) * 20 + A.D(0, 200, 500))); A.sfx(place == 1 ? 'win' : 'coin'); stat(api,'raceWins',place == 1 ? 1 : 0,'add'); api.score(sc);
    overText = place+(['st','nd','rd','th'][place-1])+' place! '+A.fmt(sc)+' points'; st = 'over'; onEnd(place, sc); api.over(sc); };
  const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
  // ---- drawing helpers (the card uses them too) ----
  const starAt = (q, x, y, R) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? R*.45 : R; q.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } q.closePath(); };
  // a car seen from above, nose to the right, drawn around 0,0
  const carAt = (q, col, look) => { q.lineJoin = 'round'; q.fillStyle = INK; [[-10, -9.5], [4, -9.5], [-10, 6], [4, 6]].forEach(([x, y]) => { rr(q, x, y, 6.5, 3.5, 1.2); q.fill(); });
    rr(q, -13.6, -8.1, 27.2, 16.2, 5.2); q.fill(); q.fillStyle = look == 'buggy' ? '#6FA65A' : look == 'gold' ? '#E8C24A' : look == 'pond' ? '#5B9BB8' : look == 'ghost' || look == 'check' ? '#FBF7EE' : look == 'crown' ? '#8E3B46' : col; rr(q, -11.8, -6.3, 23.6, 12.6, 3.8); q.fill();
    q.fillStyle = 'rgba(251,247,238,.28)'; rr(q, -10.5, -5.3, 21, 2.6, 1.3); q.fill();
    if (look == 'check') { q.fillStyle = INK; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) q.fillRect(-11 + i*2.9, -5.8 + j*2.9, 2.9, 2.9); }
    if (look == 'bell') { q.fillStyle = '#FBF7EE'; q.fillRect(-11.8, -1.7, 23.6, 3.4); }   /* 45q: Bluebell's wide stripe */
    if (look == 'crown') { q.fillStyle = '#E8C24A'; q.fillRect(-10.6, -5.1, 21.2, 1.3); q.fillRect(-10.6, 3.8, 21.2, 1.3); }
    if (look == 'stripe') { q.fillStyle = '#FBF7EE'; q.fillRect(-11.8, -2.6, 23.6, 1.9); q.fillRect(-11.8, .7, 23.6, 1.9); }
    q.fillStyle = INK; rr(q, 1.2, -5.3, 6, 10.6, 1.8); q.fill(); q.fillStyle = '#DCEBF2'; rr(q, 2.2, -4.3, 4, 8.6, 1.2); q.fill();
    q.fillStyle = 'rgba(43,42,38,.45)'; rr(q, -9.2, -4.2, 2.8, 8.4, 1); q.fill();
    if (look == 'pond') { q.strokeStyle = '#DCEBF2'; q.lineWidth = 1.7; q.lineCap = 'round'; q.beginPath(); q.moveTo(-9.5, 1.2); q.quadraticCurveTo(-7.3, -2.2, -5, 1.2); q.quadraticCurveTo(-2.7, 4.6, -.4, 1.2); q.stroke(); q.lineCap = 'butt'; }
    if (look == 'mari') { q.fillStyle = INK; q.beginPath(); q.arc(-3.2, 0, 4.1, 0, 7); q.fill(); q.fillStyle = '#FBF7EE'; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(-3.2 + Math.cos(i*1.047)*2.2, Math.sin(i*1.047)*2.2, 1.25, 0, 7); q.fill(); } q.fillStyle = '#9A5B2A'; q.beginPath(); q.arc(-3.2, 0, 1.3, 0, 7); q.fill(); }   /* 45q: Marigold's flower */
    if (look == 'this') { q.strokeStyle = '#FBF7EE'; q.lineWidth = 1.8; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(-6.2, -4.3); q.lineTo(-1.6, -2.15); q.lineTo(-6.2, 0); q.lineTo(-1.6, 2.15); q.lineTo(-6.2, 4.3); q.stroke(); q.lineCap = 'butt'; }   /* 45q: Thistle's spikes */
    if (look == 'crown') { const cp = () => { q.beginPath(); q.moveTo(-6.8, -4.1); q.lineTo(-.6, -4.1); q.lineTo(-3.4, -2.05); q.lineTo(0, 0); q.lineTo(-3.4, 2.05); q.lineTo(-.6, 4.1); q.lineTo(-6.8, 4.1); q.closePath(); }; q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.4; cp(); q.stroke(); q.fillStyle = '#E8C24A'; cp(); q.fill(); q.fillStyle = '#FBF1C8'; q.fillRect(-6.2, -3.3, 1.3, 6.6); }
    if (look == 'buggy') { q.fillStyle = INK; rr(q, -6, -4.6, 6.6, 9.2, 1.6); q.fill(); q.fillStyle = '#B58350'; rr(q, -5, -3.6, 4.6, 7.2, 1); q.fill(); q.fillStyle = INK; q.fillRect(-3.1, -3.6, .9, 7.2); }
    else if (look == 'gold') { q.fillStyle = INK; starAt(q, -2.8, 0, 4.9); q.fill(); q.fillStyle = '#FBF1C8'; starAt(q, -2.8, 0, 3.3); q.fill(); }
    q.fillStyle = '#FBF1C8'; q.fillRect(10.4, -5.2, 1.6, 2.4); q.fillRect(10.4, 2.8, 1.6, 2.4); };
  const pineAt = (q, x, y, s) => { q.lineJoin = 'round'; q.fillStyle = 'rgba(43,42,38,.2)'; q.beginPath(); q.ellipse(x + s*.12, y + s*.3, s*.52, s*.15, 0, 0, 7); q.fill();
    q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = '#7C532B'; q.beginPath(); q.rect(x - s*.09, y, s*.18, s*.28); q.fill(); q.stroke();
    for (let k = 2; k >= 0; k--) { const yy = y - s*.9 + k*s*.36, hw = s*(.3 + k*.13); q.beginPath(); q.moveTo(x, yy - s*.42); q.lineTo(x + hw, yy + s*.2); q.lineTo(x - hw, yy + s*.2); q.closePath(); q.fillStyle = k % 2 ? '#3F6B45' : '#4A7A4E'; q.fill(); q.stroke(); } };
  const postAt = (q, x, y) => { q.fillStyle = INK; q.beginPath(); q.arc(x, y, 4.6, 0, 7); q.fill(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(x, y, 2.8, 0, 7); q.fill(); };
  const padAt = (q, o) => { q.save(); q.translate(o.x, o.y); q.rotate(o.a); q.fillStyle = INK; rr(q, -15, -13, 30, 26, 6); q.fill(); q.fillStyle = '#55504A'; rr(q, -13, -11, 26, 22, 4.5); q.fill(); q.strokeStyle = '#F6D45A'; q.lineWidth = 3.4; q.lineCap = 'round'; q.lineJoin = 'round'; for (const x of [-7.5, .5]) { q.beginPath(); q.moveTo(x, -6.5); q.lineTo(x + 6.5, 0); q.lineTo(x, 6.5); q.stroke(); } q.lineCap = 'butt'; q.restore(); };
  const pudAt = (q, o) => { q.save(); q.translate(o.x, o.y); q.rotate(o.a); q.fillStyle = INK; q.beginPath(); q.ellipse(0, 0, 17.5, 13, 0, 0, 7); q.fill(); q.fillStyle = '#6FA8CF'; q.beginPath(); q.ellipse(0, 0, 15.3, 10.8, 0, 0, 7); q.fill(); q.strokeStyle = '#DCEBF2'; q.lineWidth = 2; q.lineCap = 'round'; q.beginPath(); q.moveTo(-8, -3.5); q.lineTo(-1, -3.5); q.moveTo(2, 3.5); q.lineTo(9, 3.5); q.stroke(); q.lineCap = 'butt'; q.restore(); };
  const pauseAt = (q, x, y, r) => { q.fillStyle = INK; q.beginPath(); q.arc(x, y, r + 2.5, 0, 7); q.fill(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.fillStyle = INK; rr(q, x - 5.5, y - 6, 4, 12, 1.3); q.fill(); rr(q, x + 1.5, y - 6, 4, 12, 1.3); q.fill(); };
  const lockAt = (q, x, y) => { q.strokeStyle = INK; q.lineWidth = 2.6; q.beginPath(); q.arc(x, y - 3, 4.6, Math.PI, 0); q.stroke(); q.fillStyle = INK; rr(q, x - 7, y - 3, 14, 11, 2.5); q.fill(); q.fillStyle = '#E8C24A'; rr(q, x - 5, y - 1, 10, 7, 1.5); q.fill(); };
  const medalAt = (q, x, y, r, tier, on) => { q.save(); if (!on) q.globalAlpha *= .5; q.lineJoin = 'round';
    q.fillStyle = INK; q.beginPath(); q.moveTo(x - r*.78, y - r*1.8); q.lineTo(x + r*.78, y - r*1.8); q.lineTo(x + r*.46, y - r*.4); q.lineTo(x - r*.46, y - r*.4); q.closePath(); q.fill();
    q.fillStyle = on ? '#D9624F' : '#B9B3A0'; q.beginPath(); q.moveTo(x - r*.58, y - r*1.64); q.lineTo(x - r*.07, y - r*1.64); q.lineTo(x - r*.07, y - r*.5); q.lineTo(x - r*.32, y - r*.5); q.closePath(); q.fill();
    q.fillStyle = '#FBF7EE'; q.beginPath(); q.moveTo(x + r*.58, y - r*1.64); q.lineTo(x + r*.07, y - r*1.64); q.lineTo(x + r*.07, y - r*.5); q.lineTo(x + r*.32, y - r*.5); q.closePath(); q.fill();
    q.fillStyle = INK; q.beginPath(); q.arc(x, y, r + 2.2, 0, 7); q.fill(); q.fillStyle = on ? MC[tier] : MC[0]; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill();
    q.fillStyle = 'rgba(251,247,238,.38)'; q.beginPath(); q.arc(x, y, r*.74, 0, 7); q.fill();
    q.fillStyle = INK; starAt(q, x, y + r*.04, r*.6); q.fill(); q.fillStyle = on ? '#FBF1C8' : '#EDE9D8'; starAt(q, x, y + r*.04, r*.36); q.fill(); q.restore(); };
  const loopPath = q => { q.beginPath(); TR.forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); q.closePath(); };
  // the whole track is drawn once into a picture; every frame only stamps it
  const buildBg = () => { const cv = document.createElement('canvas'); cv.width = w*2; cv.height = h*2; const q = cv.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round';
    q.fillStyle = '#5E8C4A'; q.fillRect(0, 0, w, h);
    const far = (x, y, m) => nearest(x, y).d > TW/2 + 17 + m, mid = TR.reduce((a, p) => ({x:a.x + p.x/N, y:a.y + p.y/N}), {x:0, y:0}), PD = {x:mid.x - 6, y:mid.y + 4, rx:42, ry:24};
    for (let i = 0; i < 26; i++) { const x = (i*139 + 40) % w, y = (i*83 + 20) % h; if (!far(x, y, 26)) continue; q.fillStyle = i % 2 ? '#578444' : '#669552'; q.beginPath(); q.ellipse(x, y, 26 + (i % 4)*5, 11 + (i % 3)*3, (i % 5)*.3, 0, 7); q.fill(); }
    q.strokeStyle = '#4C7A3D'; q.lineWidth = 1.6; q.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = (i*71 + 13) % w, y = (i*113 + 29) % h; if (!far(x, y, 4)) continue; q.beginPath(); q.moveTo(x - 3, y - 4); q.lineTo(x, y); q.lineTo(x + 3, y - 4); q.stroke(); }
    for (let i = 0; i < 40; i++) { const x = (i*157 + 61) % w, y = (i*89 + 47) % h; if (!far(x, y, 6)) continue; q.fillStyle = INK; q.beginPath(); q.arc(x, y, 2.6, 0, 7); q.fill(); q.fillStyle = i % 3 ? '#FBF7EE' : '#F4C3D2'; q.beginPath(); q.arc(x, y, 1.6, 0, 7); q.fill(); }
    // the pond in the middle
    q.fillStyle = INK; q.beginPath(); q.ellipse(PD.x, PD.y, PD.rx + 2.5, PD.ry + 2.5, 0, 0, 7); q.fill(); q.fillStyle = '#D8C08A'; q.beginPath(); q.ellipse(PD.x, PD.y, PD.rx, PD.ry, 0, 0, 7); q.fill(); q.fillStyle = '#6FA8CF'; q.beginPath(); q.ellipse(PD.x, PD.y, PD.rx - 4, PD.ry - 4, 0, 0, 7); q.fill();
    q.strokeStyle = '#DCEBF2'; q.lineWidth = 2; q.beginPath(); q.moveTo(PD.x - 22, PD.y - 6); q.lineTo(PD.x - 6, PD.y - 6); q.moveTo(PD.x + 2, PD.y + 7); q.lineTo(PD.x + 20, PD.y + 7); q.stroke();
    [[14, -8], [-14, 8]].forEach(([dx, dy]) => { q.fillStyle = INK; q.beginPath(); q.arc(PD.x + dx, PD.y + dy, 5.4, 0, 7); q.fill(); q.fillStyle = '#6FA65A'; q.beginPath(); q.arc(PD.x + dx, PD.y + dy, 3.8, .5, 6.1); q.lineTo(PD.x + dx, PD.y + dy); q.fill(); });
    // verge, kerbs, road
    q.lineCap = 'butt'; q.strokeStyle = INK; q.lineWidth = TW + 39; loopPath(q); q.stroke(); q.strokeStyle = '#D8C08A'; q.lineWidth = TW + 34; loopPath(q); q.stroke();
    q.strokeStyle = INK; q.lineWidth = TW + 15; loopPath(q); q.stroke(); q.strokeStyle = '#FBF7EE'; q.lineWidth = TW + 11; loopPath(q); q.stroke(); q.strokeStyle = '#D9624F'; q.setLineDash([13, 13]); loopPath(q); q.stroke(); q.setLineDash([]);
    q.strokeStyle = INK; q.lineWidth = TW + 2; loopPath(q); q.stroke(); q.strokeStyle = '#6F6A66'; q.lineWidth = TW - 2; loopPath(q); q.stroke();
    q.strokeStyle = 'rgba(251,247,238,.75)'; q.lineWidth = 3; q.setLineDash([16, 14]); loopPath(q); q.stroke(); q.setLineDash([]);
    // the start and finish line, and a pair of posts at every gate
    { const p = TR[CP[0]], a = Math.atan2(p.ty, p.tx); q.save(); q.translate(p.x, p.y); q.rotate(a); q.fillStyle = INK; q.fillRect(-7, -TW/2 + 1, 14, TW - 2); for (let k = 0; k < 8; k++) for (let j = 0; j < 2; j++) { q.fillStyle = (k + j) % 2 ? '#FBF7EE' : INK; q.fillRect(-6 + j*6, -TW/2 + 1 + k*(TW - 2)/8, 6, (TW - 2)/8); } q.restore(); }
    CP.forEach(i => { const p = TR[i]; postAt(q, p.x + p.nx*(TW/2 + 3), p.y + p.ny*(TW/2 + 3)); postAt(q, p.x - p.nx*(TW/2 + 3), p.y - p.ny*(TW/2 + 3)); });
    // pines, back to front
    const trees = []; for (let i = 0; i < 46; i++) { const x = (i*97) % w, y = (i*61) % h; if (y < 60 || y > h - 12 || x < 12 || x > w - 12 || !far(x, y - 6, 15)) continue; if (Math.pow((x - PD.x)/(PD.rx + 16), 2) + Math.pow((y - 8 - PD.y)/(PD.ry + 18), 2) < 1) continue; trees.push({x, y, s:17 + (i % 3)*3}); }
    trees.sort((a, b) => a.y - b.y).forEach(q2 => pineAt(q, q2.x, q2.y, q2.s));
    return cv; };
  const pill = (x, y, txt, align, bgc, fg) => { g.font = '700 13px ' + A.font; const pw = g.measureText(txt).width + 20, x0 = align == 'right' ? x - pw : align == 'center' ? x - pw/2 : x; g.fillStyle = INK; rr(g, x0 - 2.5, y - 2.5, pw + 5, 27, 13); g.fill(); g.fillStyle = bgc || '#FBF7EE'; rr(g, x0, y, pw, 22, 11); g.fill(); g.fillStyle = fg || '#015640'; g.textAlign = 'center'; A.FT(g, txt, x0 + pw/2, y + 16); return pw + 8; };
  const inkText = (txt, x, y, col, size) => { g.font = '700 ' + (size || 15) + 'px ' + A.font; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(txt, x, y); g.fillStyle = col || '#FBF7EE'; A.FT(g, txt, x, y); };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(1,62,48,.86)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 32px ' + A.font; const y0 = 222 - lines.length*11; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*22, w - 24));
    g.fillStyle = INK; rr(g, HB.x - 2.5, HB.y - 2.5, HB.w + 5, HB.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 17); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, 'How to play', w/2, HB.y + 22);
    if (showMB()) { const lk = !trial && !tOpen(); g.fillStyle = INK; rr(g, MB.x - 2.5, MB.y - 2.5, MB.w + 5, MB.h + 5, 20); g.fill(); g.fillStyle = lk ? '#D9D3BF' : '#F6E3A1'; rr(g, MB.x, MB.y, MB.w, MB.h, 17); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; g.textAlign = 'center'; A.FT(g, trial ? 'Race the rivals' : 'Time Trial', w/2 + (lk ? 9 : 0), MB.y + 22); if (lk) lockAt(g, w/2 - 42, MB.y + 16); }
    else if (canGive()) { const G = arm > 0 ? GB2 : MB; g.fillStyle = INK; rr(g, G.x - 2.5, G.y - 2.5, G.w + 5, G.h + 5, 20); g.fill(); g.fillStyle = arm > 0 ? '#D9624F' : '#F4C3D2'; rr(g, G.x, G.y, G.w, G.h, 17); g.fill(); g.fillStyle = arm > 0 ? '#FBF7EE' : INK; g.font = '700 14px ' + A.font; g.textAlign = 'center'; A.FT(g, arm > 0 ? (sawTouch ? 'Sure? Tap again' : 'Sure? Press G again') : sawTouch ? 'End this trial' : 'End this trial (G)', w/2, G.y + 22); } };
  // 44a: the three medals under the Time Trial screens, and the finishing order under the race's end screen
  const medalsAt = () => { const m = medal(); [1, 2, 3].forEach(k => { const x = w/2 + (k - 2)*104, y = 344; medalAt(g, x, y, 13, k, m >= k); g.font = '700 12px ' + A.font; g.textAlign = 'center'; g.fillStyle = m >= k ? '#F6E3A1' : 'rgba(255,255,255,.62)'; A.FT(g, MN[k] + ' ' + tm(MED[k - 1]), x, y + 32); });
    g.font = '700 12px ' + A.font; g.textAlign = 'center'; g.fillStyle = lapMed() ? '#F6E3A1' : 'rgba(255,255,255,.78)'; A.FT(g, lapLine(), w/2, 392, w - 30); };   /* 45q: the lap medal line */
  const orderAt = () => { if (endOrd.length != 4 || !cars || cars.length != 4) return; const cw = 116, x0 = (w - 4*cw - 18)/2, y = 334;
    endOrd.forEach((ci, k) => { const x = x0 + k*(cw + 6); g.fillStyle = INK; rr(g, x - 2.5, y - 2.5, cw + 5, 57, 11); g.fill(); g.fillStyle = ci == 0 ? '#F6E3A1' : '#FBF7EE'; rr(g, x, y, cw, 52, 9); g.fill();
      g.fillStyle = '#015640'; g.font = '700 14px ' + A.font; g.textAlign = 'left'; A.FT(g, ord(k + 1), x + 10, y + 22); g.save(); g.translate(x + 78, y + 17); g.scale(1.15, 1.15); carAt(g, CARC[ci], ci == 0 ? skin : RL[ci]); g.restore();
      g.fillStyle = '#015640'; g.font = '700 12px ' + A.font; g.textAlign = 'center'; A.FT(g, RN[ci], x + cw/2, y + 44, cw - 8); }); };
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; kbFoc = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const liv = el => { el.dataset.live = '1'; el.addEventListener('focus', () => { if (kbFoc) { el.style.outline = '3px solid #D9624F'; el.style.outlineOffset = '1px'; } }); el.addEventListener('blur', () => { el.style.outline = 'none'; }); return el; };
  const reopen = (pg, sel) => { const kf = kbFoc; closeHelp(); openHelp(pg); if (kf && helpEl) { const e = helpEl.querySelector(sel); if (e) { kbFoc = true; e.focus(); } } };   /* a redraw keeps the keyboard's place */
  const openHelp = tab => { if (helpOpen || (st == 'play' && !paused)) return; helpOpen = true; helpTab = tab == 2 ? 2 : tab ? 1 : 0; const mk2 = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk2('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'rc-card';
    const card = mk2('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:6px 12px;width:504px;max-height:512px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { kbFoc = false; e.stopPropagation(); }; helpEl.onclick = closeHelp;
    const line = (hd, tx) => { const d = mk2('div', 'font-size:12.5px;line-height:1.3;margin:0 0 4px'); d.append(mk2('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = s => card.appendChild(mk2('div', 'font-size:12.5px;font-weight:700;margin:6px 0 3px', s));
    { const hr = mk2('div', 'display:flex;align-items:center;gap:6px;margin:0 0 3px'); hr.appendChild(mk2('div', 'font-size:17px;font-weight:700;flex:1', 'How to play'));
      ['Pinecone Rally', 'Time Trial', 'Medals'].forEach((n, i) => { const tb = mk2('button', 'border:1.5px solid '+INK+';border-radius:999px;padding:1px 10px;font-family:'+A.font+';font-weight:700;font-size:11.5px;cursor:pointer;color:'+(helpTab == i ? '#fff' : '#015640')+';background:'+(helpTab == i ? '#015640' : '#EDE9D8'), n); tb.dataset.tab = i; liv(tb); tb.onclick = () => reopen(i, '[data-tab="' + i + '"]'); hr.appendChild(tb); }); card.appendChild(hr); }
    if (helpTab == 2) {   /* 47m: the Medals page */
      const pts = mPts(), pl = mk2('div', 'font-size:13px;font-weight:700;margin:2px 0 4px', 'Medal points: ' + pts + ' of 18'); pl.dataset.gp = 'rc-mpts'; pl.dataset.pts = pts; card.appendChild(pl);
      if (!recBad) line('Medals.', 'They are read from your records, so old races count. Bronze is 1 point, silver 2, gold 3.');
      if (recBad) { const d = mk2('div', 'font-size:12.5px;font-weight:700;margin:4px 0;padding:5px 8px;border:1.5px solid '+INK+';border-radius:8px;background:#F4C3D2', 'Your records on this device cannot be read, so no medals show. Nothing was changed.'); d.dataset.gp = 'rc-mbad'; card.appendChild(d); }
      const box = mk2('div', 'display:grid;gap:3px;margin:3px 0 5px'); box.dataset.gp = 'rc-meds';
      MDS.forEach(e => { const m = mdOf(e), rw = mk2('div', 'display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:6px;background:' + (m ? '#F6E3A1' : '#EDE9D8') + ';border:1.5px solid '+INK+';border-radius:8px;padding:1px 6px'); rw.dataset.md = e.k; rw.dataset.m = m; rw.dataset.v = recBad ? 0 : rn(e.k);
        const pc = pic(30, 32, q => { if (m) medalAt(q, 15, 19.5, 8.5, m, true); else { q.strokeStyle = INK; q.lineWidth = 1.6; q.setLineDash([3, 3]); q.beginPath(); q.arc(15, 19.5, 9, 0, 7); q.stroke(); q.setLineDash([]); } }); pc.style.margin = '0';
        const tx = mk2('div', 'line-height:1.2;min-width:0'); tx.append(mk2('div', 'font-size:12.5px;font-weight:700', e.n + (m ? ': ' + MN[m].toLowerCase() : '')), mk2('div', 'font-size:10.5px;font-weight:600', e.d + ': ' + (recBad ? '-' : mdVal(e))));
        const ch = mk2('div', 'display:flex;gap:3px'); [0, 1, 2].forEach(i => { const got = m > i, c2 = mk2('div', 'font-size:10px;font-weight:700;border-radius:999px;padding:1px 6px;white-space:nowrap;border:1.5px ' + (got ? 'solid ' : 'dashed ') + INK + ';background:' + (got ? MC[i + 1] : '#FBF7EE'), MN[i + 1][0] + ' ' + mdLim(e, i)); c2.dataset.tier = i + 1; c2.dataset.got = got ? '1' : '0'; ch.appendChild(c2); });
        rw.append(pc, tx, ch); box.appendChild(rw); });
      card.appendChild(box);
      { const open = flOpen(), on = flNow(), sw = mk2('button', 'display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;border:' + (on ? '3px' : '1.5px') + ' solid '+INK+';border-radius:10px;background:' + (on ? '#F6E3A1' : '#EDE9D8') + ';padding:2px 8px;font-family:'+A.font+';color:#015640;cursor:' + (open ? 'pointer' : 'default') + ';opacity:' + (open ? 1 : .6)); sw.dataset.gp = 'rc-flag'; sw.dataset.open = open ? '1' : '0'; sw.dataset.on = on ? '1' : '0';
        const pc = pic(92, 34, q => { q.fillStyle = '#6F6A66'; q.fillRect(0, 10, 92, 24); q.fillStyle = '#5E8C4A'; q.fillRect(0, 0, 92, 10); buntAt(q, 8, 6, 84, 6, 6, 0); penAt(q, 20, 27, FLC[0], 0); penAt(q, 58, 27, FLC[2], 0); }); pc.style.margin = '0'; pc.dataset.gp = 'rc-fpic';
        const tx = mk2('div', 'line-height:1.25'); tx.append(mk2('div', 'font-size:12.5px;font-weight:700', 'Race Day Flags: ' + (!open ? 'at ' + FL_NEED + ' medal points' : on ? 'on' : 'off')), mk2('div', 'font-size:10.5px;font-weight:600', open ? 'A string of flags over the line and a flag on every gate. Press to turn them ' + (on ? 'off.' : 'on.') : 'A string of flags over the line and a flag on every gate. You have ' + pts + ' of ' + FL_NEED + ' points.'));
        sw.append(pc, tx); if (open) { liv(sw); sw.onclick = () => { REC.fl = on ? 0 : 1; flOn = flNow(); saveRec(); reopen(2, '[data-gp=rc-flag]'); }; } else sw.tabIndex = -1; card.appendChild(sw); }
      { const open = blOpen(), on = blNow(), sw = mk2('button', 'display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;margin-top:3px;border:' + (on ? '3px' : '1.5px') + ' solid '+INK+';border-radius:10px;background:' + (on ? '#F6E3A1' : '#EDE9D8') + ';padding:2px 8px;font-family:'+A.font+';color:#015640;cursor:' + (open ? 'pointer' : 'default') + ';opacity:' + (open ? 1 : .6)); sw.dataset.gp = 'rc-bale'; sw.dataset.open = open ? '1' : '0'; sw.dataset.on = on ? '1' : '0';   /* 50b: the Hay Bales */
        const pc = pic(92, 34, q => { q.fillStyle = '#5E8C4A'; q.fillRect(0, 0, 92, 34); q.fillStyle = '#D8C08A'; q.fillRect(0, 24, 92, 10); baleAt(q, 22, 14, 0); baleAt(q, 49, 14, 0); baleAt(q, 74, 15, .5); }); pc.style.margin = '0'; pc.dataset.gp = 'rc-bpic';
        const tx = mk2('div', 'line-height:1.25'); tx.append(mk2('div', 'font-size:12.5px;font-weight:700', 'Hay Bales: ' + (!open ? 'at ' + BL_NEED + ' medal points' : on ? 'on' : 'off')), mk2('div', 'font-size:10.5px;font-weight:600', open ? 'Bales of hay beside the road. They only wobble. Press to turn them ' + (on ? 'off.' : 'on.') : 'Bales of hay beside the road. They only wobble. You have ' + pts + ' of ' + BL_NEED + ' points.'));
        sw.append(pc, tx); if (open) { liv(sw); sw.onclick = () => { REC.hb = on ? 0 : 1; blOn = blNow(); saveRec(); reopen(2, '[data-gp=rc-bale]'); }; } else sw.tabIndex = -1; card.appendChild(sw); }
      { const d = mk2('div', 'font-size:12px;line-height:1.3;margin:5px 0 0'); d.dataset.gp = 'rc-give'; d.append(mk2('b', '', 'End this trial. '), document.createTextNode('On the pause screen of a Time Trial' + (sawTouch ? '' : ' (or G there)') + '. It asks twice. That trial is not counted.')); card.appendChild(d); }
      const ok = mk2('button', 'display:block;margin:6px auto 0;border:none;border-radius:999px;padding:6px 28px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'rc-ok'; liv(ok); ok.onclick = closeHelp; card.appendChild(ok);
      helpEl.appendChild(card); wrap.appendChild(helpEl); return; }
    if (helpTab == 1) {
      line('Time Trial.', 'Three laps alone against the clock. No rivals. Every gate still counts.');
      const leg = mk2('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:5px 0 4px'); leg.dataset.gp = 'rc-tleg';
      [[q => { q.fillStyle = '#6F6A66'; q.fillRect(0, 0, 60, 40); padAt(q, {x:30, y:20, a:0}); }, 'Boost arrows', 'Drive over them for a push.'],
       [q => { q.fillStyle = '#6F6A66'; q.fillRect(0, 0, 60, 40); pudAt(q, {x:30, y:20, a:0}); }, 'Puddle', 'It slows you while you are in it. Nothing else.'],
       [q => { q.fillStyle = '#6F6A66'; q.fillRect(0, 0, 60, 40); q.translate(30, 20); q.scale(1.3, 1.3); q.globalAlpha = .55; carAt(q, '#FBF7EE', 'ghost'); }, 'Ghost', 'Your best run drives along with you.']].forEach(([fn, n, tx]) => { const d = mk2('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 4px;text-align:center'); d.append(pic(60, 40, fn), mk2('div', 'font-size:11.5px;font-weight:700', n), mk2('div', 'font-size:10.5px;line-height:1.2', tx)); leg.appendChild(d); });
      card.appendChild(leg);
      line('No points.', 'A Time Trial gives no points and no tickets, and it is never the saved race. Your race records stay as they are.');
      { const mr = mk2('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:4px 0 2px'), m = medal(); mr.dataset.gp = 'rc-med'; mr.dataset.m = m;
        [1, 2, 3].forEach(k => { const d = mk2('div', 'display:flex;align-items:center;justify-content:center;gap:6px;background:' + (m >= k ? '#F6E3A1' : '#EDE9D8') + ';border:1.5px solid '+INK+';border-radius:8px;padding:1px 4px'); d.dataset.med = k + (m >= k ? '1' : '0'); const pc = pic(34, 40, q => medalAt(q, 17, 25, 9.5, k, m >= k)); pc.style.margin = '0'; const tx = mk2('div', 'font-size:11.5px;font-weight:700;line-height:1.2;text-align:left'); tx.append(mk2('div', '', MN[k] + ' medal'), mk2('div', 'font-weight:600;font-size:10.5px', tm(MED[k - 1]) + ' or less')); d.append(pc, tx); mr.appendChild(d); }); card.appendChild(mr); }
      { const mr = mk2('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:4px 0 2px'), m = lapMed(); mr.dataset.gp = 'rc-lmed'; mr.dataset.m = m;   /* 45q: lap medals */
        [1, 2, 3].forEach(k => { const d = mk2('div', 'display:flex;align-items:center;justify-content:center;gap:6px;background:' + (m >= k ? '#F6E3A1' : '#EDE9D8') + ';border:1.5px solid '+INK+';border-radius:8px;padding:1px 4px'); d.dataset.lmed = k + (m >= k ? '1' : '0'); const pc = pic(34, 40, q => medalAt(q, 17, 25, 9.5, k, m >= k)); pc.style.margin = '0'; const tx = mk2('div', 'font-size:11.5px;font-weight:700;line-height:1.2;text-align:left'); tx.append(mk2('div', '', MN[k] + ' lap'), mk2('div', 'font-weight:600;font-size:10.5px', 'one lap in ' + tm(LMED[k - 1]))); d.append(pc, tx); mr.appendChild(d); }); card.appendChild(mr); }
      head('Your Time Trial records on this device');
      const grid = mk2('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'rc-trec';
      [['Best Time Trial', 'tt', 1], ['Best trial lap', 'tl', 1], ['Time Trials finished', 'tg', 0]].forEach(([n, k, isT]) => { const d = mk2('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk2('div', 'font-size:15px;font-weight:700;line-height:1.15', isT ? recT(k) : rn(k).toLocaleString('en-US')), mk2('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.trec = k; grid.appendChild(d); });
      card.appendChild(grid);
      line('', (rn('tg') >= 3 ? 'You earned the Pond Blue car. Pick it on the first page.' : 'Finish 3 Time Trials for the Pond Blue car (' + rn('tg') + ' of 3).') + (medal() >= 3 ? ' Your gold medal earned the Checkered car.' : ' A gold medal earns the Checkered car.') + (crownOpen() ? ' Both golds earned the Crown car.' : ' A gold medal and a gold lap earn the Crown car.')); card.lastChild.style.marginTop = '6px';
      if (!tOpen()) { const d = mk2('div', 'font-size:12.5px;font-weight:700;margin:6px 0 0;padding:5px 8px;border:1.5px solid '+INK+';border-radius:8px;background:#F6E3A1', 'The Time Trial opens after ' + NEED_T + ' races. You have driven ' + rn('r') + '.'); d.dataset.gp = 'rc-tlock'; card.appendChild(d); }
      else if (st != 'play' && !__skip && overT <= 0) { const go = mk2('button', 'display:block;margin:8px auto 0;border:2px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#F6E3A1;color:#015640', trial ? 'Back to the race against the rivals' : 'Drive a Time Trial'); go.dataset.gp = 'rc-tgo'; liv(go); go.onclick = () => { closeHelp(); swap(!trial); }; card.appendChild(go); }
      const ok = mk2('button', 'display:block;margin:6px auto 0;border:none;border-radius:999px;padding:6px 28px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'rc-ok'; liv(ok); ok.onclick = closeHelp; card.appendChild(ok);
      helpEl.appendChild(card); wrap.appendChild(helpEl); return; }
    line('Drive.', sawTouch ? 'Hold a finger on the board. Your car drives toward your finger. Lift it to roll to a stop.' : 'The up arrow or Space goes, left and right steer, the down arrow brakes. W A S D work too. Or hold the mouse button where you want to drive.');
    line('The race.', 'You race 3 rivals for ' + LAPS + ' laps. Pass every gate in order: ' + (CPN - 1) + ' gates, then the line.');
    const leg = mk2('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:5px 0 4px'); leg.dataset.gp = 'rc-leg';
    [[q => { q.fillStyle = '#6F6A66'; q.fillRect(8, 0, 44, 40); q.strokeStyle = '#F6D45A'; q.lineWidth = 5; q.beginPath(); q.moveTo(8, 20); q.lineTo(52, 20); q.stroke(); postAt(q, 8, 20); postAt(q, 52, 20); }, 'Gate', 'The gold gate is the next one.'],
     [q => { q.fillStyle = INK; q.beginPath(); q.moveTo(44, 20); q.lineTo(20, 5); q.lineTo(20, 35); q.closePath(); q.fill(); q.fillStyle = '#F6D45A'; q.beginPath(); q.moveTo(39, 20); q.lineTo(23, 10); q.lineTo(23, 30); q.closePath(); q.fill(); }, 'Gold arrow', 'It points from your car to the next gate.'],
     [q => { q.fillStyle = '#5E8C4A'; q.fillRect(0, 0, 60, 40); q.fillStyle = '#D8C08A'; q.fillRect(0, 22, 60, 8); q.fillStyle = '#FBF7EE'; q.fillRect(0, 30, 60, 4); q.fillStyle = '#D9624F'; for (let x = 0; x < 60; x += 20) q.fillRect(x, 30, 10, 4); q.fillStyle = '#6F6A66'; q.fillRect(0, 34, 60, 6); q.save(); q.translate(30, 13); carAt(q, CARC[0], 'red'); q.restore(); }, 'Grass and sand', 'Much slower than the road.']].forEach(([fn, n, tx]) => { const d = mk2('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 4px;text-align:center'); d.append(pic(60, 40, fn), mk2('div', 'font-size:11.5px;font-weight:700', n), mk2('div', 'font-size:10.5px;line-height:1.2', tx)); leg.appendChild(d); });
    card.appendChild(leg);
    line('Off the road.', 'After 3 seconds on the grass, or too far from the road, your car is put back at the last gate. Nothing else is lost.');
    line('The end.', 'When a rival finishes first you have 25 seconds left, and less if all 3 get home. A better place and a faster race give more points.');
    line('Pause.', sawTouch ? 'The round button at the top right. A tap goes on.' : 'Enter or the round button pauses. H opens this card. Tab walks it.');
    head('Your records on this device');
    const grid = mk2('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'rc-rec';
    [['Races won', 'w', 0], ['Races', 'r', 0], ['Most wins in a row', 'sb', 0], ['Fastest race', 'bt', 1], ['Best lap', 'bl', 1], ['Laps driven', 'lp', 0]].forEach(([n, k, isT]) => { const d = mk2('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk2('div', 'font-size:15px;font-weight:700;line-height:1.15', isT ? recT(k) : rn(k).toLocaleString('en-US')), mk2('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Car (winning races earns more)');
    const row = mk2('div', 'display:grid;grid-template-columns:repeat(7,1fr);gap:4px'); row.dataset.gp = 'rc-sks'; const cur = skNow();
    SK.forEach(e => { const open = has(e), bt = mk2('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 0;font-family:'+A.font+';font-weight:700;font-size:9.5px;white-space:nowrap;overflow:hidden;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0'; if (open) liv(bt); else bt.tabIndex = -1;
      bt.append(pic(52, 34, q => { q.translate(26, 17); q.scale(1.45, 1.45); carAt(q, CARC[0], e.k); }), mk2('div', '', open ? e.n : e.c ? 'Both golds' : e.m ? 'Gold medal' : e.t ? e.need + ' trials' : e.need == 1 ? '1 win' : e.need + ' wins')); if (open) bt.onclick = () => { REC.sk = e.k; skin = e.k; saveRec(); reopen(0, '[data-sk="' + e.k + '"]'); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok = mk2('button', 'display:block;margin:6px auto 0;border:none;border-radius:999px;padding:6px 28px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'rc-ok'; liv(ok); ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  const helpKey = e => { if (!helpOpen) return; const ae = document.activeElement;
    if (e.key == 'Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L = helpEl ? [...helpEl.querySelectorAll('[data-live]')] : []; if (!L.length) return; let i = L.indexOf(ae); i = i < 0 ? (e.shiftKey ? L.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + L.length) % L.length; kbFoc = true; L[i].focus(); return; }   /* 44a: Tab walks the card's buttons */
    if (kbFoc && (e.key == 'Enter' || e.key == ' ') && ae && helpEl && helpEl.contains(ae) && ae.dataset.live) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) ae.click(); return; }   /* Enter or Space presses the button the keyboard is on */
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ' || ((e.key == 'h' || e.key == 'H') && !e.repeat)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (e.key.length == 1 || e.key.indexOf('Arrow') == 0) e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  const placeOf = me => 1 + cars.filter(cc => cc !== me && progress(cc) > progress(me)).length;
  const fx = dt => { overT = Math.max(0, overT - dt); arm = Math.max(0, arm - dt); for (const e of BALES) if (e.k > 0) e.k = Math.max(0, e.k - dt); padT = Math.max(0, padT - dt); shT = Math.max(0, shT - dt); goT = Math.max(0, goT - dt); bumpT = Math.max(0, bumpT - dt); placeT = Math.max(0, placeT - dt);
    pops.forEach(q => { q.t -= dt; q.y -= 22*dt; }); pops = pops.filter(q => q.t > 0);
    parts.forEach(q => { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= .93; q.vy *= .93; }); parts = parts.filter(q => q.t > 0);
    marks.forEach(q => { q.t -= dt; }); if (marks.length && marks[0].t <= 0) marks = marks.filter(q => q.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) ban = {txt:banQ.shift(), t:1.7};
    const me = cars && cars[0]; if (!me || st != 'play' || paused || countdown > 0) return;
    nowPlace = placeOf(me);
    if (blOn && !me.done && Math.abs(me.sp) > 40) for (const e of BALES) if (e.k <= 0 && Math.hypot(e.x - me.x, e.y - me.y) < 19) { e.k = .45; nKick++; burst(e.x, e.y, '#E0B85A', 4); try { A.tone(170, .05, 'sine', .03); } catch(err) {} }   /* 50b: a bale only wobbles when the car brushes it */
    if (!me.done) { if (place0 && nowPlace != place0 && placeT <= 0) { placeT = 1; if (nowPlace < place0) { pop(me.x, me.y - 34, ord(nowPlace) + ' PLACE', '#F6D45A'); try { A.tone(nowPlace == 1 ? 988 : 784, .08, 'triangle', .04); } catch(e) {} } else { try { A.tone(196, .08, 'triangle', .03); } catch(e) {} } place0 = nowPlace; } else if (!place0) place0 = nowPlace;
      const p = TR[me.near]; wrongT = (me.sp > 40 && Math.cos(me.dir)*p.tx + Math.sin(me.dir)*p.ty < -.35) ? wrongT + dt : 0;
      if (!A.lowFx) { const turn = Math.abs(angDiff(me.dir, prevDir))/Math.max(dt, .001), bx = me.x - Math.cos(me.dir)*9, by = me.y - Math.sin(me.dir)*9; dustT -= dt;
        if (me.off > 0 && Math.abs(me.sp) > 30 && dustT <= 0) { dustT = .05; parts.push({x:bx, y:by, vx:(Math.random() - .5)*40 - Math.cos(me.dir)*30, vy:(Math.random() - .5)*40 - Math.sin(me.dir)*30, t:.45, c:'#C9B27C', r:2.5 + Math.random()*2.5}); }
        else if (me.off <= 0 && turn > 1.9 && me.sp > 150) { marks.push({x:bx, y:by, a:me.dir, t:3}); if (marks.length > 150) marks.shift(); }
        if (me.boost > 0 && dustT <= 0) { dustT = .04; parts.push({x:bx, y:by, vx:-Math.cos(me.dir)*60, vy:-Math.sin(me.dir)*60, t:.3, c:'#F6D45A', r:2.5}); } } }
    prevDir = me.dir; };
  const offL = A.loop(dt => { t += dt; const rdt = Math.min(dt, .05); dt = Math.min(dt, .033);
    if (st == 'play' && !paused) { if (countdown > 0) { const before = Math.ceil(countdown); countdown -= dt; if (Math.ceil(countdown) != before) A.tone(countdown <= 0 ? 880 : 440, .15, 'square', .05); if (countdown <= 0) goT = .8; }
      else { raceT += dt;
        for (const car of cars) { const nr = nearest(car.x, car.y, car.near); car.near = nr.i; const onRoad = nr.d < TW/2; car.inv = Math.max(0, car.inv - dt);
          if (car.done) car.sp *= Math.pow(.2, dt);
          else if (car.me) { let turn = (K.k.ArrowLeft||K.k.a||K.k.A ? -1 : 0) + (K.k.ArrowRight||K.k.d||K.k.D ? 1 : 0), gas = K.k.ArrowUp || K.k.w || K.k.W || K.k[' '] ? 1 : (K.k.ArrowDown || K.k.s || K.k.S ? -0.6 : 0);
            if (steerX) { const want = Math.atan2(steerX.y - car.y, steerX.x - car.x); turn = clamp(angDiff(want, car.dir)*2.2, -1, 1); gas = Math.hypot(steerX.x - car.x, steerX.y - car.y) > 30 ? 1 : 0; }
            car.dir += turn * 2.6 * dt * clamp(Math.abs(car.sp)/110, .25, 1) * Math.sign(car.sp || 1); car.sp += gas * 250 * dt; }
          else { const tg = TR[(car.near + 9) % N], tx = tg.x + tg.nx*car.lane, ty = tg.y + tg.ny*car.lane; car.dir += clamp(angDiff(Math.atan2(ty - car.y, tx - car.x), car.dir)*3, -1, 1) * 2.6 * dt; car.sp += 250 * dt * (car.sp < top()*car.aiSkill ? 1 : 0); }
          if (car.boost > 0) car.boost -= dt;
          const slow = trial && !car.done ? strip(car, dt) : 1;   /* 41x: boost arrows and puddles, Time Trial only */
          const cap = top() * (car.me ? (car.boost > 0 ? 1.35 : 1) : car.aiSkill) * (onRoad ? 1 : .4) * slow;   // grass and dirt slow you down a lot
          car.sp = clamp(car.sp * Math.pow(onRoad ? .72 : .3, dt), -70, cap);
          car.x += Math.cos(car.dir) * car.sp * dt; car.y += Math.sin(car.dir) * car.sp * dt;
          // too far off the track (or off the screen) -> back to the last checkpoint
          car.off = onRoad ? 0 : car.off + dt; if (!car.done && (nr.d > TW/2 + 55 || car.off > 3 || car.x < 4 || car.y < 4 || car.x > w-4 || car.y > h-4)) respawn(car);
          // checkpoints must be passed in order; crossing the start line (checkpoint 0) after all the others counts a lap
          if (!car.done) { const p = TR[CP[car.cp]]; if (Math.hypot(p.x - car.x, p.y - car.y) < TW*.75) { car.last = car.cp;
              if (car.cp == 0) { car.lap++; if (car.me && car.lap < LP) A.sfx('coin'); if (car.me) onLap(car);
                if (car.lap >= LP) { car.done = true; finish.push(car); if (car.me) finT = .7; else if (finish.length == 1) endT = 25; } }   /* 39q: the 0.7 s before the end screen is counted by the game loop (it was a timer that also ran after the game was closed) */
              else if (car.me) { A.tone(660,.05,'triangle',.04); onGate(car); }
              car.cp = (car.cp + 1) % CPN; } } }
        // cars push apart instead of sticking
        for (let i = 0; i < cars.length; i++) for (let j = i+1; j < cars.length; j++) { const A1 = cars[i], B1 = cars[j], dx = B1.x - A1.x, dy = B1.y - A1.y, d = Math.hypot(dx, dy); if (d < 20 && d > 0) { const nx = dx/d, ny = dy/d, push = (20 - d)/2; A1.x -= nx*push; A1.y -= ny*push; B1.x += nx*push; B1.y += ny*push; A1.sp *= .95; B1.sp *= .95; if (A1.me || B1.me) onBump((A1.x + B1.x)/2, (A1.y + B1.y)/2); } }
        if (trial && !cars[0].done) { const n = Math.floor(raceT*10); while (run.length/3 <= n && run.length < 9300) run.push(Math.round(cars[0].x*10)/10, Math.round(cars[0].y*10)/10, Math.round(cars[0].dir*100)/100); }
        if (finT > 0) { finT -= dt; if (finT <= 0) { if (trial) endTrial(); else endRace(finish.indexOf(cars[0]) + 1); } }
        // once a rival finishes, the race ends within 25 s (you come in behind everyone who finished)
        if (endT > 0 && !cars[0].done) { endT -= dt; if (endT <= 0 || finish.length >= 3) endRace(finish.length + 1); }
        if (raceT > 300 && !cars[0].done) { if (trial) endTrial(); else endRace(4); } } }
    fx(rdt);
    // ---- draw ----
    if (!bg) bg = buildBg();
    g.save(); if (shT > 0 && !A.lowFx) g.translate((Math.random() - .5)*6*shT/.12, (Math.random() - .5)*6*shT/.12);
    g.drawImage(bg, 0, 0, w, h);
    if (blOn) balesDraw(g);   /* 50b: on the ground, under the cars */
    if (trial) { PADS.forEach(q => padAt(g, q)); PUDS.forEach(q => pudAt(g, q)); }
    const me = cars && cars[0];
    // skid marks
    if (marks.length) { g.fillStyle = INK; for (const q of marks) { g.globalAlpha = Math.min(.3, q.t*.15); const sx = -Math.sin(q.a)*6, sy = Math.cos(q.a)*6; g.beginPath(); g.arc(q.x + sx, q.y + sy, 1.9, 0, 7); g.arc(q.x - sx, q.y - sy, 1.9, 0, 7); g.fill(); } g.globalAlpha = 1; }
    // the next gate: a gold line between its posts, its name, and an arrow from the car
    if (me && !me.done && st == 'play') { const p = TR[CP[me.cp]], pulse = .6 + .4*Math.sin(t*6); g.lineCap = 'round'; g.strokeStyle = 'rgba(43,42,38,' + pulse + ')'; g.lineWidth = 9; g.beginPath(); g.moveTo(p.x + p.nx*TW/2, p.y + p.ny*TW/2); g.lineTo(p.x - p.nx*TW/2, p.y - p.ny*TW/2); g.stroke(); g.strokeStyle = 'rgba(246,212,90,' + pulse + ')'; g.lineWidth = 5; g.stroke(); g.lineCap = 'butt';
      postAt(g, p.x + p.nx*(TW/2 + 3), p.y + p.ny*(TW/2 + 3)); postAt(g, p.x - p.nx*(TW/2 + 3), p.y - p.ny*(TW/2 + 3));
      inkText(me.cp == 0 ? (me.lap == LP - 1 ? 'FINISH' : 'LAP LINE') : 'GATE ' + me.cp, clamp(p.x + p.nx*(TW/2 + 24), 36, w - 36), clamp(p.y + p.ny*(TW/2 + 24) + 4, 50, h - 10), '#F6D45A', 12);
      const a = Math.atan2(p.y - me.y, p.x - me.x); g.save(); g.translate(me.x + Math.cos(a)*27, me.y + Math.sin(a)*27); g.rotate(a); g.fillStyle = INK; g.beginPath(); g.moveTo(11, 0); g.lineTo(-6, -8.5); g.lineTo(-6, 8.5); g.closePath(); g.fill(); g.fillStyle = '#F6D45A'; g.beginPath(); g.moveTo(7.5, 0); g.lineTo(-3.8, -5.4); g.lineTo(-3.8, 5.4); g.closePath(); g.fill(); g.restore(); }
    if (steerX && st == 'play') { g.strokeStyle = 'rgba(251,247,238,.8)'; g.lineWidth = 2.5; g.setLineDash([5, 5]); g.beginPath(); g.arc(steerX.x, steerX.y, 15, 0, 7); g.stroke(); g.setLineDash([]); }
    parts.forEach(q => { g.globalAlpha = Math.max(0, Math.min(1, q.t*2.6)); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    if (trial && st == 'play' && GH && me && !me.done) { const fi = raceT*10, i0 = Math.floor(fi), P = GH.p; if (i0*3 + 5 < P.length) { const k = fi - i0, gx = P[i0*3] + (P[i0*3 + 3] - P[i0*3])*k, gy = P[i0*3 + 1] + (P[i0*3 + 4] - P[i0*3 + 1])*k; g.save(); g.globalAlpha = .45; g.translate(gx, gy); g.rotate(P[i0*3 + 2]); carAt(g, '#FBF7EE', 'ghost'); g.restore(); g.globalAlpha = 1; } }
    if (cars) for (let i = cars.length - 1; i >= 0; i--) { const car = cars[i]; if (car.inv > 0 && Math.sin(t*30) > 0) continue; g.save(); g.translate(car.x, car.y); g.rotate(car.dir); g.fillStyle = 'rgba(43,42,38,.25)'; rr(g, -11, -5, 27, 16, 5); g.fill();
       carAt(g, CARC[i] || CARC[1], car.me ? skin : RL[i] || 'red'); g.restore(); if (car.me) inkText('YOU', car.x, car.y - 15, '#FBF7EE', 10); else if (!trial && st == 'play' && countdown > 0 && countdown <= 3 && raceT == 0) inkText(RN[i] || '', car.x + (i == 3 ? 38 : 0), car.y + (i == 2 ? 22 : i == 3 ? 4 : -15), '#FBF7EE', 10); }
    if (flOn) { if (!A.lowFx && !(st == 'play' && paused)) flT += rdt; flagsDraw(g); }   /* 47m: the Race Day Flags hang over the cars */
    g.textAlign = 'center'; pops.forEach(q => { g.globalAlpha = Math.min(1, q.t*2.5); inkText(q.txt, q.x, q.y, q.c, 14); }); g.globalAlpha = 1;
    g.restore();
    // HUD: lap, place, next gate and the clock as pills; warnings at the bottom
    if (me) { const place = st == 'over' ? endPlace : placeOf(me); let x = 8; x += pill(x, 7, 'LAP ' + Math.min(LP, me.lap + 1) + '/' + LP, 'left'); x += trial ? pill(x, 7, 'TIME TRIAL', 'left', '#F6E3A1', INK) : pill(x, 7, ord(place) + ' of 4', 'left', place == 1 ? '#F6D45A' : null, place == 1 ? INK : null); pill(x, 7, me.done ? 'DONE' : me.cp == 0 ? 'TO THE LINE' : 'GATE ' + me.cp + '/' + (CPN - 1), 'left'); pill(w - 8, 7, tm(raceT), 'right'); if (trial && st == 'play' && !me.done && countdown <= 0) pill(8, h - 31, 'THIS LAP ' + tm(Math.max(0, raceT - lapT0)), 'left');   /* 45q: the running lap, for the lap medals */
      if (trial && st == 'play' && gap != null) pill(8, 34, 'GHOST ' + (gap <= 0 ? '-' : '+') + Math.abs(gap).toFixed(1) + ' s', 'left', gap <= 0 ? '#D5F367' : '#F4C3D2', INK);
      const low = []; if (st == 'play') { if (endT > 0 && !me.done) low.push(['A rival finished! ' + Math.ceil(endT) + ' s left', '#F6D45A']); if (wrongT > .8 && !me.done) low.push(['WRONG WAY: turn around', '#F4C3D2']); if (me.off > .6 && !me.done) low.push(['Back to the road! (' + Math.max(0, 3 - me.off).toFixed(1) + ' s)', '#FBF7EE']); }
      low.forEach(([s, col], i) => inkText(s, w/2, h - 16 - i*22, col, 15)); }
    // the start lamps
    if (st == 'play' && (countdown > 0 || goT > 0)) { const go = countdown <= 0, lit = go ? 3 : countdown > 10 ? 0 : 4 - Math.ceil(countdown), lx = w/2 - 56, ly = 150; g.fillStyle = INK; rr(g, lx - 2.5, ly - 2.5, 117, 45, 14); g.fill(); g.fillStyle = '#55504A'; rr(g, lx, ly, 112, 40, 11); g.fill();
      for (let i = 0; i < 3; i++) { g.fillStyle = INK; g.beginPath(); g.arc(lx + 22 + i*34, ly + 20, 13.5, 0, 7); g.fill(); g.fillStyle = go ? '#6FA65A' : i < lit ? '#D9624F' : '#3D3A36'; g.beginPath(); g.arc(lx + 22 + i*34, ly + 20, 11, 0, 7); g.fill(); if (go || i < lit) { g.fillStyle = 'rgba(251,247,238,.6)'; g.beginPath(); g.arc(lx + 18 + i*34, ly + 16, 3.4, 0, 7); g.fill(); } }
      inkText(go ? 'GO!' : countdown > 10 ? 'Answer for a head start' : String(Math.ceil(countdown)), w/2, ly + 96, go ? '#D5F367' : '#FBF7EE', go || countdown <= 10 ? 46 : 18); }
    if (ban && st != 'ready') { const a = Math.min(1, ban.t*3, (1.7 - ban.t)*5), by = 40; g.globalAlpha = Math.max(0, a); g.font = '700 14px ' + A.font; const bw = Math.min(w - 110, g.measureText(ban.txt).width + 30); g.fillStyle = INK; rr(g, w/2 - bw/2 - 2.5, by - 2.5, bw + 5, 31, 15); g.fill(); g.fillStyle = '#F6D45A'; rr(g, w/2 - bw/2, by, bw, 26, 13); g.fill(); g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, ban.txt, w/2, by + 18.5, bw - 14); g.globalAlpha = 1; }
    if (st == 'play' && !paused && countdown <= 3) pauseAt(g, PB.x, PB.y, PB.r);
    if (st == 'play' && paused) overlay('PAUSED', [(trial ? 'Time Trial, lap ' : 'Lap ') + Math.min(LP, me.lap + 1) + ' of ' + LP + ', ' + tm(raceT) + ' on the clock', sawTouch ? 'Tap to go on' : 'Enter, Space or a click goes on']);
    if (st == 'ready' && trial) { overlay('TIME TRIAL', [TL + ' laps alone against the clock.', 'Gold arrows on the road give a push.', 'Puddles slow you down.', rn('tt') ? 'Your best: ' + recT('tt') + (GH ? '. Its ghost drives with you.' : '') : 'Your best run comes back as a ghost.', 'No points and no tickets here.', sawTouch ? 'Tap to start' : 'Space or click to start'], '#F6E3A1'); medalsAt(); }
    else if (st == 'ready') { if (__skip) overlay('SAVED RACE', ['Lap ' + Math.min(LAPS, me.lap + 1) + ' of ' + LAPS + ', ' + tm(raceT) + ' on the clock', sawTouch ? 'Tap to continue' : 'Space or click to continue']);
      else overlay('PINECONE RALLY', ['Race 3 rivals for ' + LAPS + ' laps.', sawTouch ? 'Hold a finger where you want to drive.' : 'Up arrow goes, left and right steer (or W A D).', 'Pass every gate in order. The gold one is next.', 'Grass is slow. Stay on the road.', 'Medal points: ' + mPts() + ' of 18 (Medals in How to play)', sawTouch ? 'Tap to start' : 'Space or click to start']); }
    if (st == 'over' && overT <= 0 && trial) { overlay(gaveUp ? 'TRIAL ENDED' : !endFin ? 'TIME IS UP' : tNew ? 'NEW BEST!' : 'TRIAL DONE', [endFin ? 'Time ' + tm(raceT) + (runBL ? ', best lap ' + tm(runBL) : '') : endWhy, 'Your best ' + recT('tt') + ', best trial lap ' + recT('tl'), 'Time Trials finished ' + A.fmt(rn('tg'))].concat(endFin ? [(medRun ? MN[medRun] + ' medal' + (medNew ? ', a new one for you' : '') : 'No medal this time') + (medRun < 3 ? ': ' + MN[medRun + 1].toLowerCase() + ' needs ' + tm(MED[medRun]) : '')] : [], newSk ? ['New car: ' + newSk] : [], lookNews() ? ['New: ' + lookNews()] : [], [sawTouch ? 'Tap to drive again' : 'Space or click to drive again']), tNew ? '#F6D45A' : '#F6E3A1'); medalsAt(); }
    else if (st == 'over' && overT <= 0) { const nl = newsLine(), LN = [endFin ? 'Time ' + tm(raceT) + (runBL ? ', best lap ' + tm(runBL) : '') : endWhy, A.fmt(endSc) + ' points', 'Races won ' + A.fmt(rn('w')) + (rn('bt') ? ', fastest race ' + recT('bt') : '')].concat(nl ? [nl] : [], newRec.length ? ['New record: ' + newRec.join(' and ')] : [], newSk ? ['New car: ' + newSk] : [], tJust ? ['The Time Trial is open: the button below'] : [], [sawTouch ? 'Tap to race again' : 'Space or click to race again']); if (LN.length > 7) LN.splice(2, 1);   /* 47m: never more than seven lines over the finishing order */
      overlay(endPlace == 1 ? 'YOU WON!' : ord(endPlace).toUpperCase() + ' PLACE', LN, endPlace == 1 ? '#F6D45A' : '#D5F367'); orderAt(); }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke(); });
  A._dbg = A._dbg || {}; A._dbg.racing = () => ({cars, TR, CP, st, raceT, steer:q => { steerX = q; }});
  A._dbg.racing.gp = () => ({st, skip:__skip, raceT, countdown, endT, finT, overT, goT, place:cars ? placeOf(cars[0]) : 0, me:cars ? {x:cars[0].x, y:cars[0].y, dir:cars[0].dir, sp:cars[0].sp, lap:cars[0].lap, cp:cars[0].cp, last:cars[0].last, near:cars[0].near, off:cars[0].off, done:!!cars[0].done, boost:cars[0].boost, inv:cars[0].inv} : null, rivals:cars ? cars.slice(1).map(q => ({x:q.x, y:q.y, lap:q.lap, cp:q.cp, done:!!q.done, sp:q.sp})) : [], fin:finish.length, rec:REC, recBad, skin, newSk, newRec:newRec.slice(), HB, helpOpen, pops:pops.map(q => q.txt), ban:ban ? ban.txt : '', banQ:banQ.slice(), parts:parts.length, marks:marks.length, sawTouch, steer:steerX ? {x:steerX.x, y:steerX.y} : null, wrongT, lapTs:lapTs.slice(), runBL, lapT0, OX, shT, end:{place:endPlace, sc:endSc, fin:endFin, why:endWhy}, keepRaw:!!keepRaw, gate:TR[CP[cars ? cars[0].cp : 0]], w, h, TW});
  A._dbg.racing.help = tab => openHelp(tab);
  Object.assign(A._dbg.racing, {pause, resume, blur, swap, mb:mbPress, snapNow:() => snapFn(), g2:() => ({paused, padT, trial, LP, helpTab, tOpen:tOpen(), showMB:showMB(), MB, PB, PADS, PUDS, run:run.length, gh:GH ? GH.p.length : 0, ghBad, tNew, tJust, nPad, nPud, n:cars ? cars.length : 0, keep:keepRaw, kbFoc, LMED, lapMed:lapMed(), crown:crownOpen(), GHT:GHT ? GHT.slice() : null, gk, gap, lapMedNew, lapLine:lapLine(), medal:medal(), medRun, medNew, MED, RN, endOrd:endOrd.slice(), foc:(a2 => a2 && helpEl && helpEl.contains(a2) ? (a2.dataset.gp || (a2.dataset.sk ? 'sk-' + a2.dataset.sk : a2.dataset.tab != null ? 'tab-' + a2.dataset.tab : 'card')) : '')(document.activeElement), looks:SK.map(e => e.k + (has(e) ? 1 : 0)).join(','), MDS:MDS.map(e => ({k:e.k, n:e.n, L:e.L.slice()})), md:MDS.map(e => mdOf(e)).join(''), md0:Object.assign({}, md0), pts0, mpts:mPts(), FL_NEED, flOpen:flOpen(), flOn, flNew, flT, newMds:newMds.slice(), newsLine:newsLine(), gaveUp, canGive:canGive(), GB:MB, arm, GB2, BL_NEED, blOpen:blOpen(), blOn, blNew, nKick, BALES:BALES.map(e => ({x:e.x, y:e.y, a:e.a, k:e.k})), lookNews:lookNews()}), give:giveUp, quiet:() => mdFill(), art:{baleAt}});
  A._dbg.racing.set = o => { if (o.me && cars) Object.assign(cars[0], o.me); if (o.car && cars && cars[o.car[0]]) Object.assign(cars[o.car[0]], o.car[1]); if (o.raceT != null) raceT = o.raceT; if (o.overT != null) overT = o.overT; if (o.endT != null) endT = o.endT; if (o.countdown != null) countdown = o.countdown; if (o.lapT0 != null) lapT0 = o.lapT0; if (o.padT != null) padT = o.padT; if (o.arm != null) arm = o.arm; if (o.rec) { Object.assign(REC, o.rec); saveRec(); }
    if (o.gate && cars) { const p = TR[CP[cars[0].cp]]; Object.assign(cars[0], {x:p.x, y:p.y, dir:Math.atan2(p.ty, p.tx), near:CP[cars[0].cp], off:0}); }
    if (o.park && cars) cars.slice(1).forEach(q => { q.aiSkill = o.park === 2 ? q.aiSkill : 0; q.sp = 0; }); };
  reset(); st = 'ready'; mdFill();
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  const snapFn = () => ((st == 'play' && !trial && cars && !cars[0].done) || (st == 'ready' && __skip)) ? {v:2, cars, raceT, countdown, endT, finishIdx: finish.map(c2 => cars.indexOf(c2)), ox:OX, lt0:lapT0, rbl:runBL} : (keepRaw && (trial || st == 'ready')) ? keepRaw : null;   /* 41x: a Time Trial is never the saved race, and a kept save is handed back through it */
  api.snap && api.snap(snapFn);   /* 39q: a loaded race that is not continued yet stays saved; a save that could not be read is handed back as it was */
  { const R0 = api.resume; if (R0 && typeof R0 == 'object' && R0.v != 2) { keepRaw = R0; console.error('[save] racing: the saved race has another version, it is left alone'); }   /* 41x: it used to be dropped at the next auto-save */
    if (R0 && R0.v == 2) { try { const num = v => typeof v == 'number' && v === v && Math.abs(v) < 1e9, idx = v => Number.isInteger(v) && v >= 0 && v < CPN;
      const ok = Array.isArray(R0.cars) && R0.cars.length == 4 && R0.cars.every(q => q && num(q.x) && num(q.y) && num(q.dir) && num(q.sp) && num(q.lap) && q.lap >= 0 && idx(q.cp) && idx(q.last) && num(q.near)) && !R0.cars[0].done && num(R0.raceT) && R0.raceT >= 0 && num(R0.countdown);
      if (!ok) { keepRaw = R0; console.error('[save] racing: the saved race is not readable, it is left alone'); }
      else { ({cars, raceT, countdown} = R0); endT = num(R0.endT) ? Math.max(0, R0.endT) : 0; const shift = OX - (num(R0.ox) ? R0.ox : 0);   // a race saved before the track moved sideways moves with it
        cars.forEach((q, i) => { q.x -= shift; q.me = i == 0; q.near = ((Math.round(q.near) % N) + N) % N; q.lap = Math.floor(q.lap); q.done = !!q.done; for (const k of ['off', 'inv', 'boost']) if (!num(q[k])) q[k] = 0; if (!num(q.aiSkill)) q.aiSkill = A.D(.8,.88,.97) - i*.025; if (!num(q.lane)) q.lane = (i % 2 ? 15 : -15)*.8; });
        if (countdown > 3) countdown = 3;   /* a race saved while the head start question was up */
        finish = (R0.finishIdx||[]).map(i => cars[i]).filter(Boolean); if (num(R0.lt0) && R0.lt0 >= 0 && R0.lt0 <= raceT) { lapT0 = R0.lt0; lapOK = true; } else { lapT0 = raceT; lapOK = false; } runBL = num(R0.rbl) && R0.rbl > 0 ? R0.rbl : 0;
        api.score(0); __skip = true; st = 'ready'; } } catch(e) { console.error('[save] racing resume failed', e); } } }
  return () => { offK(); offL(); K.off(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', blur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); };
}});

// =====================================================================================================
// BUBBLE POP — aim and shoot bubbles; 3+ of one color pop, and anything left hanging drops.
// 38u (Games Polish, lap 1): drawn pond and bubbles, a press no longer starts AND shoots, How to play card, records, bubble looks.
// 41i (Games Polish, lap 2): Pond Puzzles (ten hand-made boards with a shot limit, stones, stars, the Dewdrops look), a checked save that is handed back until it is continued, Caps Lock keys, launcher kick.
// 43a (Games Polish, lap 3): Pond Rush (75 seconds, no ceiling, no misses, medals, own records, pays nothing, opens at a best score of 500), the Floats look, a third card page, a pause for the rush, a landing ripple, Enter presses a focused card button.
// =====================================================================================================
// 45b (Games Polish, lap 4): the Deep Pond (a second set of eight puzzles, own stars), a launcher choice (five drawn launchers, looks only), H opens the card, Tab walks it, LAST SHOT.
// 46p (Games Polish, lap 5): medals in five places (read from the records players already have), a Medals page, the Ribbon Cannon for 6 medal points, a pause for the puzzles, B pauses a puzzle or a rush, Give up on the pause screen.
// 48u (Games Polish, lap 6): the Still Pool (a third set of eight puzzles: the colours come in a fixed order you can see, a landing mark, shots can be taken back), a misty pond with a heron, the Shells look, Give up asks twice, medals on the start screen.
A.register('bubble', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 38u (Games Polish, lap 1): the canvas sits in a centred wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:420px;height:600px;margin:0 auto'; wrap.dataset.gp = 'bp-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 420, 600); c.style.touchAction = 'none';
  const R = 15, D = R*2, COLSN = 13, COL = ['#D9574A','#E0B84A','#5FA86A','#6FB3CF','#A98BD0','#E596B8'];
  let st = 'ready', grid, shot, next, cur, aim = -Math.PI/2, score, shotsToDrop, drop, t = 0, pops = [], quiz = false;
  // ---- 38u: drawn pond, bubbles with a mark each, launcher, hit feel, records, bubble looks, How to play card ----
  const INK = '#2B2A26', DK = ['#8E2F28','#8F6E1E','#2F6B3A','#2F6F8C','#6A4C96','#A2527A'], MARK = ['Ring','Star','Leaf','Drop','Gem','Flower'];
  const TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2 - 72, y:h/2 + 44, w:144, h:36}, LX = w/2, LY = h - 50;
  // records live on this device only (like wl-2048-rec, wl-hockey-rec, wl-rhythm-rec, wl-bounce-rec, wl-breakout-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-bubble-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-bubble-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = (k, n = 1) => { REC[k] = rn(k) + n; };
  const SK = [{k:'plain',n:'Plain',need:0},{k:'berry',n:'Berries',need:800},{k:'marble',n:'Marbles',need:2000},{k:'lantern',n:'Lanterns',need:4500},{k:'dew',n:'Dewdrops',need:0,pz:1},{k:'buoy',n:'Floats',need:0,tm:2},{k:'shell',n:'Shells',need:0,sp:1}];   // bubble looks, earned by your best score (Dewdrops: by solving every Pond Puzzle)
  // ---- 41i (lap 2): POND PUZZLES. Hand-made boards ('.' empty, 0 to 5 a colour, s a stone), s = shots you get, a / b = shots used for three / two stars.
  // A puzzle run has its own little world: no api.score, no api.over, no tickets, no stat, no change to the classic records, and it is never saved.
  const STONE = 9, PB = {x:w/2 - 72, y:h/2 + 88, w:144, h:36}, PZ_NEED = 300;
  const PZ = [
    {n:'Two Bunches', s:6, a:2, b:4, rows:['..000...111..','..22....33..','...2....3....']},
    {n:'Stone Hooks', s:6, a:2, b:4, rows:['..s.......s..','..11.....22..','..313...020..','..33.....00..']},
    {n:'Zigzag', s:4, a:1, b:2, rows:['......s......','......0.....','......1......','......0.....','......1......','......0.....','......1......']},
    {n:'The Long Rope', s:10, a:4, b:7, rows:['......0......','......1.....','......2......','......0.....','....22322....','....3333....']},
    {n:'Stone Arch', s:10, a:5, b:7, rows:['....s...s....','....s..s....','....s1.1s....','....0220....','....03.30....']},
    {n:'Pairs', s:12, a:8, b:10, rows:['..010101010..','..10101010..']},
    {n:'Curtain', s:11, a:8, b:9, rows:['0011223300112','0.1.2.3.0.1.','0.1.2.3.0.1..']},
    {n:'Three Lanterns', s:15, a:8, b:11, rows:['.1....2....3.','.00...11..22','.020..131.202','.00...11..22','..0....1....2']},
    {n:'Stone Comb', s:16, a:8, b:12, rows:['s.s.s.s.s.s.s','0.1.2.3.0.1.','0.1.2.3.0.1..','3.0.1.2.3.0.','3.0.1.2.3.0..']},
    {n:'The Big Net', s:26, a:16, b:21, rows:['3300112233001','301203120312','2211003322110','.2.1.0.3.2.1','..s...s...s..']},
    // 45b (lap 4): the DEEP POND, a second set. Same rules, its own stars (they sit behind the first ten in REC.pz). It opens once PZ2_NEED of the first ten are solved.
{n:'Stepping Stones', s:10, a:5, b:7, rows:['.s..s..s..s..','00.11.22.33.']},
    {n:'Gem Crown', s:9, a:4, b:6, rows:['s.s.s.s.s.s.s','44.44.44.44.','.0..1..2..3..']},
    {n:'Two Baskets', s:14, a:5, b:8, rows:['..00.....11..','.2332...3223','..232....323.']},
    {n:'Diamond', s:14, a:6, b:10, rows:['......s......','.....01.....','.....232.....','.....10.....','......3......']},
    {n:'Stone Gate', s:17, a:9, b:13, rows:['sss.01.10.sss','ss..2332..ss','s....44.....s']},
    {n:'Ribbons', s:18, a:9, b:13, rows:['0000111122223','333300001111','..22......33.']},
    {n:'The Great Lily', s:20, a:10, b:14, rows:['..0011223344.','..001122334.','...4433221100','...443322110']},
    {n:'Waterfall', s:30, a:16, b:22, rows:['0123012301230','012301230123','0123012301230','012301230123']},
    // 48u (lap 6): the STILL POOL, a third set (places 18 to 25 in REC.pz). q = the colours in the order they come, the same on every try; s is always the length of q. A search found every a (the fewest shots it needed).
    {n:'Two Moons', q:'0132', s:4, a:2, b:3, rows:['..000...111..','..0.0...1.1.','..222...333..']},
    {n:'The Bridge', q:'010033', s:6, a:3, b:4, rows:['ss.........ss','s0112233110s','..0.2.3.1....']},
    {n:'Hidden Gem', q:'323034', s:6, a:4, b:5, rows:['..3300033....','..2s442s....','...22422.....','....00......']},
    {n:'Mirror', q:'1423410', s:7, a:5, b:6, rows:['..4433.3344..','..40122104..','...0.111.0...','....2..2....']},
    {n:'Stone Hat', q:'3201023', s:7, a:5, b:6, rows:['.....sss.....','....0110....','.....232.....','....3..2....']},
    {n:'The Heron', q:'0122332211', s:10, a:7, b:8, rows:['....2.s.2....','....3003....','.....101.....','.....11.....','......3......']},
    {n:'Reed Wall', q:'1230120001', s:10, a:8, b:9, rows:['0.1.2.3.2.1.0','0.1.2.3.2.1.','......s......']},
    {n:'Seesaw', q:'2112200003', s:10, a:9, b:10, rows:['.s....s....s.','01....2...10','.10...3..01..','22........33']}];
  const N1 = 10, N2 = 8, S3 = N1 + N2, N3 = PZ.length - S3, PZ2_NEED = 5, PZ3_NEED = 3, SETN = ['Pond Puzzles', 'Deep Pond', 'Still Pool'], setOf = i => i < N1 ? 0 : i < S3 ? 1 : 2;
  const pzRows = i => PZ[i].rows.map((s, r) => { const o = []; for (let q = 0; q < COLSN - (r%2); q++) { const ch = s[q] || '.'; o.push(ch == '.' ? null : ch == 's' ? STONE : +ch); } return o; });
  const pzArr = () => Array.isArray(REC.pz) ? REC.pz : [];
  const pzStar = i => { const v = Number(pzArr()[i]); return v >= 1 && v <= 3 ? Math.floor(v) : 0; };   // best stars for a puzzle: they only ever go up
  const pzSolved = () => PZ.reduce((m, _, i) => m + (i < N1 && pzStar(i) ? 1 : 0), 0), pzTotal = () => PZ.reduce((m, _, i) => m + (i < N1 ? pzStar(i) : 0), 0);   // the first ten only, as before
  const pzSolved2 = () => PZ.reduce((m, _, i) => m + (setOf(i) == 1 && pzStar(i) ? 1 : 0), 0), pzTotal2 = () => PZ.reduce((m, _, i) => m + (setOf(i) == 1 ? pzStar(i) : 0), 0), deepOn = () => pzSolved() >= PZ2_NEED || pzSolved2() > 0, lastOf = i => i == N1 - 1 || i == S3 - 1 || i == PZ.length - 1, pzNo = i => i - [0, N1, S3][setOf(i)] + 1;
  const pzSolved3 = () => PZ.reduce((m, _, i) => m + (i >= S3 && pzStar(i) ? 1 : 0), 0), pzTotal3 = () => PZ.reduce((m, _, i) => m + (i >= S3 ? pzStar(i) : 0), 0), stillOn = () => pzSolved2() >= PZ3_NEED || pzSolved3() > 0;
  let hist = [], arm = 0, stillBg = null; const still = () => pz >= S3, BK = {x:w/2 - 60, y:h - 37};   // hist: the board before each shot of a Still Pool puzzle (for taking shots back); arm: Give up waits for its second press
  const pzOpenAt = i => i == 0 || (i == N1 ? deepOn() : i == S3 ? stillOn() : pzStar(i - 1) > 0), pzOn = () => rn('bs') >= PZ_NEED || pzSolved() > 0;
  let hSet = 0, keepSet = false, newLn = '', deepBg = null;
  let pz = -1, pzLeft = 0, pzUsed = 0, pzStars = 0, pzWon = false, pzNote = 0, pzBg = null, tab = 'help', keepSave = null, badSave = null, kick = 0;
  // ---- 43a (lap 3): POND RUSH. RUSH_T seconds (the clock starts with the first shot), four colours, no ceiling, no misses, no question. A cleared board gives 8 seconds, 5 or more cut loose with one shot give 2,
  // bubbles under the rope cost 5 seconds and bring a fresh board. Like a puzzle it has its own world: no api.score, no api.over, no tickets, no stat, no change to the classic records, and it is never saved.
  const RB = {x:w/2 - 72, y:h/2 + 132, w:144, h:36}, RUSH_T = 75, RUSH_CAP = 99, RUSH_NEED = 500, RMED = [35, 70, 110], RC = 4, MEDN = ['', 'Bronze', 'Silver', 'Gold'], PAUSE_AT = {x:w/2, y:17};
  let rush = false, rT = 0, rGo = false, rScore = 0, rBub = 0, rClr = 0, rMed = 0, rNewB = false, rNote = 0, rushBg = null, paused = false, padT = 0, rips = [];
  const rushOn = () => rn('bs') >= RUSH_NEED || rn('tg') > 0, side = () => pz >= 0 || rush, medOf = n => n >= RMED[2] ? 3 : n >= RMED[1] ? 2 : n >= RMED[0] ? 1 : 0;
  const skOpen = e => e.sp ? pzSolved3() >= N3 : e.tm ? rn('tm') >= e.tm : e.pz ? pzSolved() >= N1 : rn('bs') >= e.need;
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  const skTop = () => { let i = 0; SK.forEach((e, j) => { if (!e.pz && !e.tm && !e.sp && rn('bs') >= e.need) i = j; }); return i; };
  // ---- 46p (lap 5): MEDALS. Worked out each time from records that are already kept, so old bests count and no medal is stored. They pay nothing.
  const full = n => Math.floor(n).toLocaleString('en-US');
  const MED = [{k:'cl', n:'Normal game', what:'Best score', v:() => rn('bs'), at:[1000, 3000, 6000], on:() => true},
    {k:'dr', n:'Big drop', what:'Most cut loose with one shot', v:() => rn('bf'), at:[6, 12, 20], on:() => true},
    {k:'pz', n:'Pond Puzzles', what:'Stars', v:() => pzTotal(), at:[10, 20, 27], on:() => pzOn(), lock:'Opens at ' + PZ_NEED + ' points in one game'},
    {k:'dp', n:'Deep Pond', what:'Stars', v:() => pzTotal2(), at:[8, 16, 21], on:() => deepOn(), lock:'Opens when ' + PZ2_NEED + ' Pond Puzzles are solved'},
    {k:'ru', n:'Pond Rush', what:'Most bubbles in one rush', v:() => rn('tb'), at:RMED, on:() => rushOn(), lock:'Opens at a best score of ' + RUSH_NEED}];
  const MED_NEED = 6, medLv = e => { const v = e.v(); let l = v >= e.at[2] ? 3 : v >= e.at[1] ? 2 : v >= e.at[0] ? 1 : 0; if (e.k == 'ru') l = Math.max(l, Math.min(3, rn('tm'))); return l; }, medPts = () => MED.reduce((m, e) => m + medLv(e), 0);
  const medHad = MED.map(medLv); let newMed = '', gave = false;
  const medNews = () => { MED.forEach((e, i) => { const l = medLv(e); if (l > medHad[i]) { medHad[i] = l; newMed = MEDN[l] + ' medal: ' + e.n; banner(MEDN[l].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase(), '#F6E3A1'); A.tone(660, .08, 'triangle', .04); setTimeout(() => { try { A.tone(880, .1, 'triangle', .04); } catch(_) {} }, 110); } }); };
  // a puzzle or a rush can be paused by its round button or B, and given up on the pause screen (nothing is counted)
  const PZ_PAUSE = {x:126, y:17}, pAt = () => rush ? PAUSE_AT : PZ_PAUSE, GB = {x:w/2 - 66, y:h/2 + 44, w:132, h:34};
  // ---- 45b: launchers. Looks only: every one shoots the same, in all three games. Earned by records that are already kept; never put on by itself.
  const LN_POP = 1000, LN_CL = 3, LN = [{k:'barrel', n:'Barrel', how:'Yours from the start', ok:() => true}, {k:'log', n:'Mossy Log', how:'Pop ' + A.fmt(LN_POP) + ' bubbles in all', ok:() => rn('n') >= LN_POP}, {k:'reed', n:'Reed Pipe', how:'Clear ' + LN_CL + ' boards in all', ok:() => rn('cl') >= LN_CL}, {k:'horn', n:'Brass Horn', how:'Win a rush medal', ok:() => rn('tm') >= 1}, {k:'lily', n:'Lily Cannon', how:'Solve all of the Deep Pond', ok:() => pzSolved2() >= N2}, {k:'ribbon', n:'Ribbon Cannon', how:'Earn ' + MED_NEED + ' medal points', ok:() => medPts() >= MED_NEED}];
  const lnNow = () => { const e = LN.find(q => q.k == REC.ln); return e && e.ok() ? e.k : 'barrel'; };
  let lnch = lnNow(); const lnHad = LN.map(e => e.ok());
  const lnNews = () => { LN.forEach((e, i) => { if (!lnHad[i] && e.ok()) { lnHad[i] = true; newLn = e.n; banner('NEW LAUNCHER: ' + e.n.toUpperCase(), '#D5F367'); } }); };
  const LNC = {barrel:['#6B4F33','#8A6A45','#F6E3A1','#8A6A45'], log:['#4F3E2B','#7A5A3C','#9CB86A','#6A4E34'], reed:['#3E6B4F','#8FB070','#F4EEDC','#5E8A55'], horn:['#4A4036','#D2A546','#F6E3A1','#B98A2E'], lily:['#3E6B4F','#E3A0B5','#F6E3A1','#5FA86A'], ribbon:['#6B4F33','#F4EEDC','#E9B93F','#B5524A']};
  // a launcher drawn around 0,0 on any canvas: the stand, the barrel (turned to the aim, pushed back by `off` when it has just shot), the hub
  const launcherTo = (q, k, a, off) => { const S = LNC[k] || LNC.barrel; q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = S[0]; rr(q, -28, 10, 56, 16, 6); q.fill(); q.stroke();
    q.save(); q.rotate(a + Math.PI/2); if (off) q.translate(0, off); q.fillStyle = S[1];
    if (k == 'horn') { q.beginPath(); q.moveTo(-7, 4); q.lineTo(-7, -22); q.lineTo(-15, -40); q.lineTo(15, -40); q.lineTo(7, -22); q.lineTo(7, 4); q.closePath(); q.fill(); q.stroke(); q.fillStyle = S[3]; rr(q, -9, -24, 18, 6, 2); q.fill(); q.stroke(); q.fillStyle = S[2]; rr(q, -17, -46, 34, 8, 4); q.fill(); q.stroke(); }
    else if (k == 'reed') { rr(q, -7, -40, 14, 44, 4); q.fill(); q.stroke(); q.lineWidth = 2; q.beginPath(); q.moveTo(-7, -12); q.lineTo(7, -12); q.moveTo(-7, -27); q.lineTo(7, -27); q.stroke(); q.lineWidth = 2.5; q.fillStyle = S[3]; q.beginPath(); q.moveTo(7, -20); q.quadraticCurveTo(22, -26, 20, -38); q.quadraticCurveTo(9, -34, 7, -20); q.closePath(); q.fill(); q.stroke(); q.fillStyle = S[2]; q.beginPath(); q.moveTo(0, -51); q.lineTo(7, -41); q.lineTo(-7, -41); q.closePath(); q.fill(); q.stroke(); }
    else if (k == 'lily') { rr(q, -9, -30, 18, 34, 6); q.fill(); q.stroke(); q.fillStyle = '#F4C6D3'; for (const dx of [-11, 11, 0]) { q.beginPath(); q.moveTo(dx - 7, -28); q.quadraticCurveTo(dx - 9, -42, dx, -50); q.quadraticCurveTo(dx + 9, -42, dx + 7, -28); q.closePath(); q.fill(); q.stroke(); } q.fillStyle = S[2]; q.beginPath(); q.arc(0, -29, 4, 0, TAU); q.fill(); q.stroke(); }
    else { rr(q, -10, -36, 20, 40, 5); q.fill(); q.stroke(); if (k == 'log') { q.lineWidth = 1.6; q.beginPath(); q.moveTo(-4, -30); q.lineTo(-4, -18); q.moveTo(4, -12); q.lineTo(4, -2); q.stroke(); q.lineWidth = 2; q.fillStyle = '#5E8A55'; q.beginPath(); q.ellipse(5, -25, 7, 4.5, .3, 0, TAU); q.fill(); q.stroke(); q.beginPath(); q.ellipse(-6, -8, 6, 4, -.3, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2.5; }
      if (k == 'ribbon') { q.lineWidth = 2; q.fillStyle = '#B5524A'; q.beginPath(); q.rect(-10, -31, 20, 7); q.fill(); q.stroke(); q.fillStyle = '#4F7FA3'; q.beginPath(); q.rect(-10, -17, 20, 7); q.fill(); q.stroke(); q.fillStyle = '#E9B93F'; q.beginPath(); q.arc(0, -6, 3.2, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2.5; }
      q.fillStyle = S[2]; q.beginPath(); q.moveTo(0, -48); q.lineTo(7, -38); q.lineTo(-7, -38); q.closePath(); q.fill(); q.stroke(); }
    q.restore(); q.fillStyle = S[3]; q.beginPath(); q.arc(0, 0, 19, 0, TAU); q.fill(); q.stroke(); q.restore(); };
  let skin = skNow(), earned = skTop(), helpOpen = false, helpEl = null, overT = 0, txts = [], sparks = [], ban = null, banQ = [], shT = 0, newSk = '', newBest = false, runPop = 0, runFall = 0, runClr = 0, resumed = false, eat = false, down = false, heldL = 0, heldR = 0, startBest = rn('bs');
  const banner = (txt, col) => { if (banQ.length < 5) banQ.push({txt, col:col || '#F6E3A1', t:1.7}); };   // 46p: up to five wait (was three), so a medal and a launcher earned by one shot are both said
  const say = (x, y, txt, col) => { txts.push({x:clamp(x, 40, w - 40), y, txt, col:col || '#fff', t:.9}); if (txts.length > 8) txts.shift(); };
  // one bubble, drawn on any canvas: flat colour, a soft shade, the look, the colour's own mark, a highlight, an even dark outline
  // a stone (Pond Puzzles): never pops, only falls
  const stoneTo = (q, x, y, r) => { const r0 = r - 1; q.save(); q.beginPath(); q.arc(x, y, r0, 0, TAU); q.fillStyle = '#8E8B80'; q.fill(); q.clip(); q.fillStyle = 'rgba(43,42,38,.22)'; q.fillRect(x - r, y - r, r*2, r*2); q.fillStyle = '#A29F92'; q.beginPath(); q.arc(x - r*.16, y - r*.2, r0*.95, 0, TAU); q.fill();
    q.fillStyle = '#B8B5A7'; q.beginPath(); q.ellipse(x - r*.3, y - r*.36, r*.36, r*.2, -.5, 0, TAU); q.fill(); q.strokeStyle = '#5E5C54'; q.lineWidth = Math.max(1, r*.11); q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(x + r*.5, y - r*.55); q.lineTo(x + r*.12, y - r*.05); q.lineTo(x + r*.4, y + r*.3); q.lineTo(x + r*.1, y + r*.7); q.moveTo(x + r*.12, y - r*.05); q.lineTo(x - r*.4, y + r*.22); q.stroke();
    q.restore(); q.strokeStyle = INK; q.lineWidth = r > 12 ? 2 : r > 5 ? 1.6 : .8; q.beginPath(); q.arc(x, y, r0, 0, TAU); q.stroke(); };
  const ballTo = (q, x, y, ci, r, sty) => { if (ci == STONE) return stoneTo(q, x, y, r); const r0 = r - 1, col = COL[ci], dk = DK[ci], s = r*.42;
    q.save(); q.beginPath(); q.arc(x, y, r0, 0, TAU); q.fillStyle = col; q.fill(); q.clip();
    q.fillStyle = 'rgba(43,42,38,.2)'; q.fillRect(x - r, y - r, r*2, r*2); q.fillStyle = col; q.beginPath(); q.arc(x - r*.14, y - r*.18, r0*.97, 0, TAU); q.fill();
    if (sty == 'marble') { q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineCap = 'round'; q.lineWidth = r*.26; q.beginPath(); q.arc(x - r*.95, y + r*.25, r*1.15, -1.15, .45); q.stroke(); q.lineWidth = r*.14; q.beginPath(); q.arc(x + r*1.05, y - r*.3, r*1.25, 2.25, 3.55); q.stroke(); }
    if (sty == 'lantern') { const gr = q.createRadialGradient(x, y, 1, x, y, r*.8); gr.addColorStop(0, 'rgba(255,246,210,.75)'); gr.addColorStop(1, 'rgba(255,246,210,0)'); q.fillStyle = gr; q.fillRect(x - r, y - r, r*2, r*2); q.fillStyle = INK; q.fillRect(x - r*.5, y - r, r, r*.34); q.fillRect(x - r*.5, y + r*.66, r, r*.34); }
    if (sty == 'dew') { q.fillStyle = 'rgba(255,255,255,.26)'; q.fillRect(x - r, y - r, r*2, r*2); q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineCap = 'round'; q.lineWidth = r*.17; q.beginPath(); q.arc(x, y, r*.66, .35, 1.75); q.stroke(); q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.arc(x + r*.5, y - r*.42, r*.12, 0, TAU); q.arc(x - r*.56, y + r*.3, r*.09, 0, TAU); q.fill(); }
    if (sty == 'shell') { q.strokeStyle = 'rgba(43,42,38,.34)'; q.lineCap = 'round'; q.lineWidth = r*.1; for (const a of [-1.02, -.62, -.21, .21, .62, 1.02]) { q.beginPath(); q.moveTo(x, y + r*1.05); q.lineTo(x + Math.sin(a)*r*1.7, y + r*1.05 - Math.cos(a)*r*1.95); q.stroke(); } q.fillStyle = 'rgba(255,248,228,.6)'; for (let i = 0; i < 7; i++) { const a = -Math.PI/2 + (i - 3)*.44; q.beginPath(); q.arc(x + Math.cos(a)*r*.98, y + Math.sin(a)*r*.98, r*.24, 0, TAU); q.fill(); } q.fillStyle = 'rgba(255,248,228,.42)'; q.beginPath(); q.arc(x, y, r*.52, 0, TAU); q.fill(); }
    if (sty == 'buoy') { q.fillStyle = '#F4EEDC'; q.fillRect(x - r, y - r*.36, r*2, r*.72); q.fillStyle = INK; q.fillRect(x - r, y - r*.42, r*2, r*.12); q.fillRect(x - r, y + r*.3, r*2, r*.12); }
    if (sty == 'berry') { q.fillStyle = '#4E8A4A'; q.strokeStyle = INK; q.lineWidth = 1.2; for (const a of [-.75, 0, .75]) { q.beginPath(); q.moveTo(x, y - r*.98); q.lineTo(x + Math.sin(a - .3)*r*.62, y - r + Math.cos(a - .3)*r*.5); q.lineTo(x + Math.sin(a + .3)*r*.62, y - r + Math.cos(a + .3)*r*.5); q.closePath(); q.fill(); q.stroke(); } }
    q.fillStyle = dk; q.strokeStyle = dk; q.beginPath(); const my = y + (sty == 'berry' ? r*.12 : 0);
    if (ci == 0) { q.lineWidth = r*.17; q.arc(x, my, s*.78, 0, TAU); q.stroke(); }
    else if (ci == 1) { for (let i = 0; i < 8; i++) { const a = i*TAU/8 - Math.PI/2, rad = i % 2 ? s*.42 : s*1.1; q.lineTo(x + Math.cos(a)*rad, my + Math.sin(a)*rad); } q.closePath(); q.fill(); }
    else if (ci == 2) { q.ellipse(x, my, s*1.1, s*.55, -.7, 0, TAU); q.fill(); }
    else if (ci == 3) { q.moveTo(x, my - s*1.1); q.bezierCurveTo(x + s*1.2, my + s*.2, x + s*.7, my + s, x, my + s); q.bezierCurveTo(x - s*.7, my + s, x - s*1.2, my + s*.2, x, my - s*1.1); q.fill(); }
    else if (ci == 4) { q.moveTo(x, my - s*1.1); q.lineTo(x + s*.85, my); q.lineTo(x, my + s*1.1); q.lineTo(x - s*.85, my); q.closePath(); q.fill(); }
    else { for (let i = 0; i < 4; i++) { const a = i*TAU/4 + .78; q.moveTo(x + Math.cos(a)*s*.55 + s*.46, my + Math.sin(a)*s*.55); q.arc(x + Math.cos(a)*s*.55, my + Math.sin(a)*s*.55, s*.46, 0, TAU); } q.fill(); }
    q.restore();
    q.save(); q.translate(x - r*.4, y - r*.44); q.rotate(-.6); q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.ellipse(0, 0, r*.24, r*.13, 0, 0, TAU); q.fill(); q.restore();
    q.strokeStyle = INK; q.lineWidth = r > 12 ? 2 : 1.6; q.beginPath(); q.arc(x, y, r0, 0, TAU); q.stroke(); };
  const SPR = {};   // each bubble is drawn once per look, colour and size, then stamped
  const ball = (x, y, ci, r = R) => { if (ci == null || (!COL[ci] && ci != STONE)) return; const k = skin + ci + '@' + r; let s = SPR[k]; if (!s) { const sz = (r + 2)*2; s = document.createElement('canvas'); s.width = s.height = sz*3; const q = s.getContext('2d'); q.scale(3, 3); ballTo(q, r + 2, r + 2, ci, r, skin); s._sz = sz; SPR[k] = s; } g.drawImage(s, x - r - 2, y - r - 2, s._sz, s._sz); };
  // the pond at dusk, drawn once: water, faint rings, a mossy bank for the launcher, cattails, an ink frame
  const mkBg = (dawn, sun, deep, mist) => { const b = document.createElement('canvas'); b.width = w*2; b.height = h*2; const q = b.getContext('2d'); q.scale(2, 2); const gr = q.createLinearGradient(0, 0, 0, h); if (sun) { gr.addColorStop(0, '#B06A56'); gr.addColorStop(.42, '#6E4C66'); gr.addColorStop(1, '#27304C'); } else { gr.addColorStop(0, dawn ? '#4B6F78' : '#1B4A58'); gr.addColorStop(dawn ? .55 : 1, dawn ? '#2C5361' : '#0F2D3D'); if (dawn) gr.addColorStop(1, '#1D3D4A'); } q.fillStyle = gr; q.fillRect(0, 0, w, h);
    if (sun) { q.fillStyle = '#EFC26A'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.arc(w/2, 38, 62, 0, Math.PI); q.closePath(); q.fill(); q.stroke(); q.fillStyle = 'rgba(239,194,106,.2)'; for (let i = 0; i < 7; i++) { q.beginPath(); q.ellipse(w/2 + (i % 2 ? 7 : -7), 132 + i*46, 78 - i*8, 5, 0, 0, TAU); q.fill(); } }
    if (deep) { const dg = q.createLinearGradient(0, 0, 0, h); dg.addColorStop(0, '#23415A'); dg.addColorStop(.6, '#152C40'); dg.addColorStop(1, '#0C1C2B'); q.fillStyle = dg; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(244,238,220,.14)'; for (let i = 0; i < 5; i++) { q.beginPath(); q.ellipse(318 + (i % 2 ? 6 : -6), 372 + i*24, 40 - i*6, 4, 0, 0, TAU); q.fill(); }
      q.fillStyle = '#F4EEDC'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.arc(318, 300, 30, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#D9D3BE'; q.beginPath(); q.arc(308, 292, 6, 0, TAU); q.arc(328, 310, 4, 0, TAU); q.arc(326, 288, 3, 0, TAU); q.fill(); q.fillStyle = 'rgba(246,227,161,.8)'; for (const [x, y] of [[60, 250], [120, 330], [200, 280], [250, 380], [90, 400], [380, 230]]) { q.beginPath(); q.arc(x, y, 2, 0, TAU); q.fill(); } }
    if (dawn && !deep && !mist) { q.fillStyle = 'rgba(246,227,161,.1)'; for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(w*.5 + (i - 1.5)*30, 34); q.lineTo(w*.5 + (i - 1.5)*150 - 40, h - 110); q.lineTo(w*.5 + (i - 1.5)*150 + 40, h - 110); q.closePath(); q.fill(); } }
    if (mist) { const mg = q.createLinearGradient(0, 0, 0, h); mg.addColorStop(0, '#557A70'); mg.addColorStop(.5, '#35594F'); mg.addColorStop(1, '#1C3A38'); q.fillStyle = mg; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(244,238,220,.09)'; for (const [x, y, rx, ry] of [[90, 210, 150, 13], [330, 262, 170, 15], [150, 322, 190, 12], [350, 392, 140, 14], [120, 442, 170, 11]]) { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, TAU); q.fill(); }
      // the heron: it stands in the shallows and waits
      q.save(); q.translate(54, 392); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = 'rgba(244,238,220,.22)'; q.lineWidth = 2; for (const k of [1, 1.6]) { q.beginPath(); q.ellipse(3, 82, 24*k, 5*k, 0, 0, TAU); q.stroke(); }
      for (const [a, b] of [[INK, 6], ['#C99A4B', 2.6]]) { q.strokeStyle = a; q.lineWidth = b; q.beginPath(); q.moveTo(-3, 24); q.lineTo(-4, 82); q.moveTo(9, 24); q.lineTo(12, 52); q.lineTo(9, 82); q.stroke(); }
      q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#6F8796'; q.beginPath(); q.moveTo(-34, 30); q.quadraticCurveTo(-20, -6, 10, -8); q.quadraticCurveTo(28, -4, 22, 14); q.quadraticCurveTo(8, 32, -34, 30); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#4C6272'; q.beginPath(); q.moveTo(-34, 30); q.quadraticCurveTo(-16, 6, 8, 5); q.quadraticCurveTo(6, 24, -34, 30); q.closePath(); q.fill(); q.stroke();
      for (const [a, b] of [[INK, 13], ['#D9D6C8', 8]]) { q.strokeStyle = a; q.lineWidth = b; q.beginPath(); q.moveTo(17, 2); q.bezierCurveTo(40, -18, 2, -30, 16, -54); q.stroke(); }
      q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#E0B84A'; q.beginPath(); q.moveTo(24, -64); q.lineTo(54, -56); q.lineTo(23, -54); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#D9D6C8'; q.beginPath(); q.ellipse(17, -59, 10, 8, .1, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = INK; q.lineWidth = 4; q.beginPath(); q.moveTo(17, -65); q.quadraticCurveTo(4, -66, -8, -58); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(20, -60, 1.9, 0, TAU); q.fill(); q.restore(); }
    let sd = 7; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647; q.strokeStyle = 'rgba(255,255,255,.07)'; q.lineWidth = 2; for (let i = 0; i < 16; i++) { q.beginPath(); q.arc(rnd()*w, 60 + rnd()*(h - 200), 6 + rnd()*20, 0, TAU); q.stroke(); }
    q.strokeStyle = 'rgba(255,255,255,.05)'; q.lineWidth = 3; q.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = rnd()*w, y = 80 + rnd()*(h - 240), l = 18 + rnd()*30; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + l/2, y - 5, x + l, y); q.stroke(); }
    const tail = (x, top, lean) => { q.strokeStyle = INK; q.lineWidth = 6; q.beginPath(); q.moveTo(x, h); q.quadraticCurveTo(x + lean*.4, h - 40, x + lean, top + 20); q.stroke(); q.strokeStyle = '#5E8A55'; q.lineWidth = 3; q.stroke(); q.fillStyle = '#7A5A3C'; q.strokeStyle = INK; q.lineWidth = 2.2; q.beginPath(); if (q.roundRect) q.roundRect(x + lean - 5, top, 10, 24, 5); else q.rect(x + lean - 5, top, 10, 24); q.fill(); q.stroke(); };
    if (dawn && !mist) { const pad = (x, y, rx, a) => { q.save(); q.translate(x, y); q.rotate(a); q.globalAlpha = .55; q.fillStyle = '#4F7F58'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.ellipse(0, 0, rx, rx*.42, 0, .35, TAU - .1); q.lineTo(0, 0); q.closePath(); q.fill(); q.stroke(); q.restore(); }; pad(70, 420, 24, .1); pad(128, 452, 16, -.3); pad(330, 410, 26, -.15); pad(372, 448, 15, .4); pad(232, 446, 13, 0); }
    tail(22, h - 96, 4); tail(44, h - 74, -5); tail(w - 24, h - 90, -4); tail(w - 48, h - 70, 6);
    q.fillStyle = '#3E6B4F'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.ellipse(w/2, h + 34, 170, 74, 0, 0, TAU); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.08)'; q.beginPath(); q.ellipse(w/2 - 40, h - 22, 60, 8, -.05, 0, TAU); q.fill();
    return b; }, bg = mkBg(false);
  const frame = () => { g.strokeStyle = INK; g.lineWidth = 3; rr(g, 1.5, 1.5, w - 3, h - 3, 11); g.stroke(); };
  const ncol = () => Math.min(COL.length, A.D(4,5,6));
  const cell = (r, q) => ({x: R + q*D + (r % 2 ? R : 0) + 3, y: R + r*(D-4) + drop*(D-4) + 40});
  const reset = () => { if (__skip) { __skip = false; return; } grid = []; drop = 0; for (let r = 0; r < 6; r++) { grid.push([]); for (let q = 0; q < COLSN - (r%2); q++) grid[r][q] = Math.floor(Math.random()*ncol()); } score = 0; shotsToDrop = A.D(9,7,5) + A.U('patience'); cur = Math.floor(Math.random()*ncol()); next = Math.floor(Math.random()*ncol()); shot = null; api.score(0); };
  const nbrs = (r, q) => { const odd = r % 2, d = odd ? [[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]] : [[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]]; return d.map(([dr,dq]) => [r+dr, q+dq]).filter(([a,b]) => a >= 0 && b >= 0 && b < COLSN - (a%2)); };
  const get = (r, q) => grid[r] ? grid[r][q] : undefined;
  const flood = (r0, q0, match) => { const seen = new Set([r0+','+q0]), st2 = [[r0,q0]], out = []; while (st2.length) { const [r,q] = st2.pop(); out.push([r,q]); for (const [a,b] of nbrs(r,q)) { const k = a+','+b; if (seen.has(k)) continue; const v = get(a,b); if (v === undefined || v === null) continue; if (match !== null && v !== match) continue; seen.add(k); st2.push([a,b]); } } return out; };
  // ---- 38u: these only count, draw and make sounds; the rules above and in land() are what they were ----
  const track = () => { up('bs', score); if (score > startBest && startBest > 0 && !newBest) { newBest = true; banner('NEW BEST SCORE'); } const i = skTop(); if (i > earned) { earned = i; REC.sk = SK[i].k; skin = SK[i].k; newSk = SK[i].n; banner('NEW BUBBLES: ' + SK[i].n.toUpperCase(), '#D5F367'); saveRec(); } medNews(); lnNews(); };
  const onPop = (n, p, ci) => { if (!side()) { runPop += n; inc('n', n); up('bp', n); } if (rush) { rBub += n; rScore += n*10; } say(p.x, p.y - 6, pz < 0 ? '+' + n*10 : 'POP ' + n); A.tone(480 + Math.min(12, n)*45, .07, 'triangle', .04); if (!A.lowFx) for (let i = 0; i < Math.min(14, 4 + n*2); i++) { const a = Math.random()*TAU, v = 60 + Math.random()*120; sparks.push({x:p.x, y:p.y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 40, c:COL[ci], t:.45}); } };
  const onFall = (n, x, y) => { if (!side()) { runFall += n; inc('n', n); up('bf', n); } if (rush) { rBub += n; rScore += n*25; if (n >= 5) { rT = Math.min(RUSH_CAP, rT + 2); say(x, y + 34, '+2 SECONDS', '#D5F367'); } } say(x, y + 14, pz < 0 ? 'DROP +' + n*25 : 'DROP ' + n, '#F6E3A1'); };
  const onMiss = p => { A.tone(210, .05, 'sine', .03); if (p && !A.lowFx) { rips.push({x:p.x, y:p.y, t:.28}); if (rips.length > 6) rips.shift(); } };   // 43a: a bubble that only sticks leaves a small ripple
  const onDrop = () => { say(w/2, 62 + drop*(D-4), 'THE CEILING DROPS', '#F2A08F'); if (!A.lowFx) shT = .28; saveRec(); };
  const onClear = () => { runClr++; inc('cl'); banner('BOARD CLEARED  +1,000', '#D5F367'); saveRec(); };
  const endRun = () => { overT = .7; inc('g'); up('bs', score); saveRec(); };
  // ---- Pond Puzzles: start, the next colour (only colours still on the board), the end ----
  const pzCols = () => { const s = []; if (grid) grid.forEach(r => r.forEach(v => { if (v != null && v != STONE && !s.includes(v)) s.push(v); })); return s; };
  const pzCount = () => grid ? grid.reduce((m, r) => m + r.filter(v => v != null && v != STONE).length, 0) : 0;
  const pzPick = () => { const s = pzCols(); return s.length ? s[Math.floor(Math.random()*s.length)] : 0; };
  const pzStart = i => { if (__skip || quiz || !PZ[i] || !pzOn() || !pzOpenAt(i)) return false; closeHelp(); rush = false; paused = false; pz = i; grid = pzRows(i); drop = 0; shot = null; pzLeft = PZ[i].s; pzUsed = 0; pzStars = 0; pzWon = false; pzNote = 0; newSk = ''; newLn = ''; newMed = ''; gave = false; hist = []; if (still()) { cur = +PZ[i].q[0]; next = +PZ[i].q[1]; if (!stillBg) stillBg = mkBg(true, false, false, true); } else { cur = pzPick(); next = pzPick(); } pops = []; txts = []; sparks = []; ban = null; banQ = []; if (!pzBg) pzBg = mkBg(true); if (setOf(i) == 1 && !deepBg) deepBg = mkBg(true, false, true); inc('pg'); saveRec(); st = 'play'; banner(['PUZZLE ', 'DEEP POND ', 'STILL POOL '][setOf(i)] + pzNo(i) + ': ' + PZ[i].n.toUpperCase()); return true; };
  const pzEnd = won => { if (pz < 0 || st != 'play') return; pzWon = won; st = 'over'; overT = .7; shot = null;
    if (won) { const P = PZ[pz]; pzStars = pzUsed <= P.a ? 3 : pzUsed <= P.b ? 2 : 1; const all0 = pzSolved() >= N1, deep0 = deepOn(), still0 = stillOn(), sh0 = pzSolved3() >= N3; if (pzStars > pzStar(pz)) { const a = pzArr().slice(); while (a.length < PZ.length) a.push(0); a[pz] = pzStars; REC.pz = a; }
      if (!all0 && pzSolved() >= N1) { REC.sk = 'dew'; skin = 'dew'; newSk = 'Dewdrops'; } if (!deep0 && deepOn()) banner('NEW: THE DEEP POND', '#D5F367'); if (!still0 && stillOn()) banner('NEW: THE STILL POOL', '#D5F367'); if (!sh0 && pzSolved3() >= N3) { REC.sk = 'shell'; skin = 'shell'; newSk = 'Shells'; } medNews(); lnNews(); A.sfx('win'); } else A.sfx('over'); saveRec(); };
  const pzAfter = () => { const s = pzCols(); if (!s.length) { pzEnd(true); return; } if (!still()) { if (!s.includes(cur)) cur = pzPick(); if (!s.includes(next)) next = pzPick(); } let lowest = -1; grid.forEach((row, a) => { if (row.some(v => v != null)) lowest = a; }); if (pzLeft <= 0 || (lowest >= 0 && cell(lowest, 0).y > h - 110)) pzEnd(false); else if (pzLeft == 1) { say(LX, LY - 62, 'LAST SHOT', '#F2A08F'); A.tone(300, .06, 'square', .03); } };
  const pzLeave = () => { if (!side()) return; closeHelp(); hist = []; arm = 0; pz = -1; rush = false; paused = false; shot = null; pops = []; txts = []; sparks = []; ban = null; banQ = []; overT = 0; runPop = runFall = runClr = 0; newSk = ''; newLn = ''; newMed = ''; gave = false; newBest = false; resumed = false; reset(); st = 'ready'; };
  // ---- 43a Pond Rush: a board, the start, the end (records only ever go up), what happens after a shot has landed, the pause ----
  const rushBoard = () => { grid = []; drop = 0; for (let r = 0; r < 6; r++) { grid.push([]); for (let q = 0; q < COLSN - (r%2); q++) grid[r][q] = Math.floor(Math.random()*RC); } };
  const rushStart = () => { if (__skip || quiz || !rushOn() || st == 'play') return false; closeHelp(); hist = []; pz = -1; rush = true; paused = false; rushBoard(); shot = null; rT = RUSH_T; rGo = false; rScore = 0; rBub = 0; rClr = 0; rMed = 0; rNewB = false; newSk = ''; newLn = ''; newMed = ''; gave = false; pzNote = 0; rNote = 0; cur = Math.floor(Math.random()*RC); next = Math.floor(Math.random()*RC); pops = []; txts = []; sparks = []; rips = []; ban = null; banQ = []; if (!rushBg) rushBg = mkBg(false, true); inc('tg'); saveRec(); st = 'play'; banner('POND RUSH: ' + RUSH_T + ' SECONDS'); return true; };
  const rushEnd = () => { if (!rush || st != 'play') return; st = 'over'; overT = .7; shot = null; paused = false; rMed = medOf(rBub); rNewB = rn('tb') > 0 && rBub > rn('tb'); const had = rn('tm'); up('tb', rBub); up('ts', rScore); up('tm', rMed); if (had < 2 && rMed >= 2) { REC.sk = 'buoy'; skin = 'buoy'; newSk = 'Floats'; } medNews(); lnNews(); A.sfx(rMed ? 'win' : 'over'); saveRec(); };
  const rushAfter = () => { if (grid.every(row => row.every(v => v == null))) { rClr++; rushBoard(); rT = Math.min(RUSH_CAP, rT + 8); A.sfx('win'); banner('BOARD CLEARED  +8 SECONDS', '#D5F367'); return; }
    let lowest = -1; grid.forEach((row, a) => { if (row.some(v => v != null)) lowest = a; }); if (lowest >= 0 && cell(lowest, 0).y > h - 110) { rushBoard(); rT = Math.max(0, rT - 5); A.tone(160, .15, 'sawtooth', .05); banner('TOO LOW: FRESH BOARD  -5 SECONDS', '#F2A08F'); } };
  const pause = () => { if (!side() || st != 'play' || paused) return false; paused = true; arm = 0; padT = .35; heldL = heldR = 0; return true; };
  const resume = () => { if (!paused || padT > 0) return false; paused = false; arm = 0; return true; };
  const giveUp = () => { if (!paused || padT > 0 || st != 'play' || !side()) return false; if (arm <= 0) { arm = 3; A.tone(330, .06, 'sine', .03); return false; } arm = 0; paused = false; gave = true; pzWon = false; shot = null; st = 'over'; overT = .5; A.tone(260, .08, 'sine', .03); return true; };   // 46p: back to the end screen of that game, nothing counted
  // 48u: where a shot would stick (the same walk, hit and landing rules as the real shot); pts = the dots on the way
  const landAt = a => { let x = LX, y = LY, vx = Math.cos(a)*3, vy = Math.sin(a)*3; const top = 40 + drop*(D-4) + R, pts = []; for (let k = 1; k < 900; k++) { x += vx; y += vy; if (x < R + 3) { x = R + 3; vx *= -1; } if (x > w - R - 3) { x = w - R - 3; vx *= -1; } let hit = y < top;
      for (let r = 0; r < grid.length && !hit; r++) { if (Math.abs(cell(r, 0).y - y) >= D - 4) continue; for (let q = 0; q < grid[r].length; q++) if (grid[r][q] != null) { const p = cell(r, q); if (Math.hypot(p.x - x, p.y - y) < D - 4) { hit = true; break; } } }
      if (hit) { let bd = 1e9, at = null; for (let r = 0; r < grid.length + 1; r++) for (let q = 0; q < COLSN - (r%2); q++) { if (get(r, q) != null) continue; const p = cell(r, q), d = Math.hypot(p.x - x, p.y - y); if (d < bd && (r == 0 || nbrs(r, q).some(([i, j]) => get(i, j) != null))) { bd = d; at = [r, q]; } } return {at, pts}; }
      if (k % 5 == 0 && k > 11) pts.push([x, y]); } return {at:null, pts}; };
  // take back the last shot of a Still Pool puzzle, as often as you like
  const back = () => { if (st != 'play' || !still() || shot || paused || !hist.length) return false; const o = hist.pop(); grid = o.grid; cur = o.cur; next = o.next; pzLeft++; pzUsed--; pops = []; sparks = []; txts = []; say(LX, LY - 62, 'TAKEN BACK', '#F6E3A1'); A.tone(420, .05, 'sine', .03); setTimeout(() => { try { A.tone(300, .06, 'sine', .03); } catch(_) {} }, 60); return true; };
  const fire = () => { if (shot || st != 'play' || quiz || paused) return; if (rush) { if (rT <= 0) return; rGo = true; } if (pz >= 0) { if (pzLeft <= 0) return; if (still()) hist.push({grid:grid.map(r => r.slice()), cur, next}); pzLeft--; pzUsed++; } shot = {x:w/2, y:h-50, vx:Math.cos(aim)*700, vy:Math.sin(aim)*700, c:cur}; if (still()) shot.to = landAt(aim).at; cur = next; next = still() ? (pzUsed + 1 < PZ[pz].q.length ? +PZ[pz].q[pzUsed + 1] : null) : pz >= 0 ? pzPick() : Math.floor(Math.random()*(rush ? RC : ncol())); kick = .12; A.tone(500,.04,'square',.03); };
  const land = () => { let best = null, bd = 1e9; for (let r = 0; r < grid.length + 1; r++) for (let q = 0; q < COLSN - (r%2); q++) { if (get(r,q) != null) continue; const p = cell(r,q), d = Math.hypot(p.x - shot.x, p.y - shot.y); if (d < bd && (r == 0 || nbrs(r,q).some(([a,b]) => get(a,b) != null))) { bd = d; best = [r,q]; } }
    if (shot.to) best = shot.to;   // 48u: in the Still Pool it sticks just where the mark was
    if (!best) { shot = null; return; } const [r,q] = best; while (grid.length <= r) grid.push([]); grid[r][q] = shot.c; shot = null;
    const grp = flood(r, q, grid[r][q]); if (grp.length >= 3) { const ci0 = grid[r][q]; grp.forEach(([a,b]) => { const p = cell(a,b); pops.push({x:p.x, y:p.y, c:COL[grid[a][b]], t:.4}); grid[a][b] = null; }); if (!side()) score += grp.length*10; A.sfx('point'); onPop(grp.length, cell(r,q), ci0);
      // drop floaters
      const anchored = new Set(); for (let q2 = 0; q2 < COLSN; q2++) if (get(0,q2) != null) flood(0, q2, null).forEach(([a,b]) => anchored.add(a+','+b));
      let fell = 0, fx0 = 0, fy0 = 0; grid.forEach((row, a) => row.forEach((v, b) => { if (v != null && !anchored.has(a+','+b)) { const p = cell(a,b); pops.push({x:p.x, y:p.y, c:COL[v], ci:v, t:.6, fall:1, vy:0}); fx0 += p.x; fy0 += p.y; grid[a][b] = null; fell++; } }));
      if (fell) { if (!side()) score += fell*25; A.sfx('coin'); onFall(fell, fx0/fell, fy0/fell); } if (!side()) api.score(score); }
    else if (side()) onMiss(cell(r, q));
    else { shotsToDrop--; onMiss(cell(r, q)); if (shotsToDrop <= 0) { drop++; shotsToDrop = A.D(9,7,5) + A.U('patience'); A.tone(160,.15,'sawtooth',.05); onDrop(); } }
    if (rush) { rushAfter(); return; }   // 43a: a rush ends here too
    if (pz >= 0) { pzAfter(); return; }   // a puzzle ends here: nothing below (board bonus, records, the question, the stat, api.over) runs for it
    if (grid.every(row => row.every(v => v == null))) { score += 1000; api.score(score); A.sfx('win'); const keep = score; reset(); score = keep; api.score(score); onClear(); }
    track();
    // lose check
    let lowest = -1; grid.forEach((row, a) => { if (row.some(v => v != null)) lowest = a; });
    if (lowest >= 0 && cell(lowest, 0).y > h - 110) { quiz = learn2(host, api, 'THE BUBBLES REACHED THE BOTTOM! ANSWER TO PUSH THEM BACK', () => { quiz = false; drop = Math.max(-2, drop - 3); }, () => { quiz = false; st = 'over'; A.sfx('over'); endRun(); stat(api,'bubbleBest',score,'max'); api.over(score); }); } };
  // a new game (or the saved one) starts unless the card is open, a question is up or the end screen has only just appeared
  const begin = () => { if (helpOpen || quiz || overT > 0) return false; if (rush) return rushStart(); if (pz >= 0) { if (pzWon && lastOf(pz)) { openHelp('pz'); return false; } return pzStart(pzWon ? pz + 1 : pz); }
    const res = __skip; keepSave = null; badSave = null; pzNote = 0; rNote = 0; reset(); if (!res) { runPop = runFall = runClr = 0; newSk = ''; newLn = ''; newMed = ''; gave = false; newBest = false; startBest = rn('bs'); pops = []; txts = []; sparks = []; } st = 'play'; return true; };
  const swap = () => { if (next == null || cur == null) return; const tmp = cur; cur = next; next = tmp; if (st == 'play') A.tone(640, .03, 'sine', .03); };
  // ---- How to play card (start and end screens only) ----
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const reHelp = (tb, ev, sel) => { const kb = !!(ev && ev.detail === 0); closeHelp(); openHelp(tb); if (kb && helpEl) { const e = helpEl.querySelector(sel); if (e) try { e.focus(); } catch(_) {} } };   // 45b: a redraw after a key press keeps the ring where it was
  const openHelp = tb => { if (helpOpen || st == 'play' || quiz) return; if (tb == 'help' || tb == 'pz' || tb == 'rush' || tb == 'ln' || tb == 'med') tab = tb; if ((tab == 'pz' || tab == 'rush') && !pzOn()) tab = 'help'; if (!keepSet) hSet = pz >= 0 ? setOf(pz) : Math.min(2, rn('ps')); keepSet = false; if (hSet == 2 && !stillOn()) hSet = 1; if (!deepOn()) hSet = 0; helpOpen = true; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'bp-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:9px 12px;width:408px;max-height:592px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    const line = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.25;margin:0 0 3px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:6px 0 3px', s));
    const okBtn = () => { const ok = mk('button', 'display:block;margin:8px auto 0;border:none;border-radius:999px;padding:6px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'bp-ok'; ok.onclick = closeHelp; return ok; };
    const done = () => { helpEl.appendChild(card); const ss = mk('style'); ss.textContent = '[data-gp=bp-card] button:focus-visible{outline:3px solid #B5524A;outline-offset:1px}'; helpEl.appendChild(ss); wrap.appendChild(helpEl); };   // 45b: the ring of a button reached with Tab (the style sits after the card)
    { const TB = pzOn() ? [['help', 'How to play'], ['pz', 'Puzzles'], ['rush', 'Pond Rush'], ['ln', 'Launchers'], ['med', 'Medals']] : [['help', 'How to play'], ['ln', 'Launchers'], ['med', 'Medals']]; const tabs = mk('div', 'display:grid;grid-template-columns:repeat(' + TB.length + ',1fr);gap:4px;margin:0 0 5px'); TB.forEach(([k, n]) => { const bt = mk('button', 'border:'+(tab == k ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(tab == k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 1px;font-family:'+A.font+';font-weight:700;font-size:'+(TB.length > 4 ? 11 : 12)+'px;color:#015640;cursor:pointer;white-space:nowrap', n); bt.dataset.tab = k; bt.onclick = ev => reHelp(k, ev, '[data-tab=' + k + ']'); tabs.appendChild(bt); }); card.appendChild(tabs); }
    const classicBtn = () => { const cb = mk('button', 'display:block;margin:8px 0 0;border:2px solid #015640;border-radius:999px;padding:4px 18px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#FBF7EE;color:#015640', 'Classic game'); cb.dataset.gp = 'bp-classic'; cb.onclick = pzLeave; return cb; };
    if (tab == 'med') {   // 46p: the Medals page
      line('Medals', 'come from your records on this device. What you did before counts, and a medal is never lost.');
      line('Just for show.', 'Medals give no points and no tickets. Bronze is 1 medal point, silver 2 and gold 3.');
      const mg = mk('div', 'display:grid;gap:4px;margin-top:6px'); mg.dataset.gp = 'bp-medrows';
      MED.forEach(e => { const on = e.on(), l = medLv(e), d = mk('div', 'display:grid;grid-template-columns:48px 1fr;gap:6px;align-items:center;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:3px 6px;opacity:'+(on ? 1 : .6)); d.dataset.med = e.k; d.dataset.lv = l; d.dataset.on = on ? '1' : '0';
        d.appendChild(pic(46, 46, q => { if (l) medalTo(q, 23, 21, 16, l - 1, true); else { q.strokeStyle = 'rgba(43,42,38,.55)'; q.lineWidth = 2; q.setLineDash([4, 3]); q.beginPath(); q.arc(23, 25, 12, 0, TAU); q.stroke(); q.setLineDash([]); } }));
        const tx = mk('div', 'font-size:11.5px;line-height:1.25'); tx.append(mk('div', 'font-weight:700;font-size:13px', e.n + ': ' + (l ? MEDN[l] : 'no medal yet')), mk('div', 'font-weight:600', on ? e.what + ': ' + full(e.v()) + (l < 3 ? '  ·  ' + MEDN[l + 1] + ' at ' + full(e.at[l]) : '  ·  as good as it gets') : e.lock), mk('div', '', 'Bronze ' + full(e.at[0]) + '  ·  Silver ' + full(e.at[1]) + '  ·  Gold ' + full(e.at[2]))); d.appendChild(tx); mg.appendChild(d); });
      card.appendChild(mg); const pts = medPts(), pt = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:7px 0 0', 'Medal points: ' + pts + ' of ' + MED.length*3); pt.dataset.gp = 'bp-medpts'; card.appendChild(pt);
      card.appendChild(mk('div', 'font-size:11.5px;font-weight:600;text-align:center;margin:2px 0 0', pts >= MED_NEED ? 'The Ribbon Cannon is yours (pick it under Launchers).' : MED_NEED + ' medal points earn the Ribbon Cannon launcher.'));
      const rowM = mk('div', 'display:flex;justify-content:center;gap:8px'); if (side()) rowM.appendChild(classicBtn()); const ok5 = okBtn(); ok5.style.margin = '8px 0 0'; rowM.appendChild(ok5); card.appendChild(rowM);
      done(); return; }
    if (tab == 'ln') {   // 45b: the Launchers page
      line('Pick a launcher.', 'Launchers are looks only. Every one shoots just the same, in the normal game, the puzzles and the rush.');
      line('Earn them by playing.', 'Each one below says what it takes. What you have already done counts.');
      const lg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:6px'); lg.dataset.gp = 'bp-lns'; const nowL = lnNow();
      LN.forEach(e => { const open = e.ok(), bt = mk('button', 'border:'+(nowL == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(nowL == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:12px;line-height:1.15;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.ln = e.k; bt.dataset.open = open ? '1' : '0';
        bt.append(pic(96, 84, q => { q.fillStyle = '#2C5361'; rr(q, 1, 1, 94, 82, 8); q.fill(); q.strokeStyle = INK; q.lineWidth = 1.5; q.stroke(); q.translate(48, 56); launcherTo(q, e.k, -Math.PI/2 + .3, 0); ballTo(q, 0, 0, 3, R, skin); }), mk('div', 'margin-top:2px', e.n), mk('div', 'font-size:10px;font-weight:600', open ? (nowL == e.k ? 'In use' : 'Yours') : e.how));
        if (open) bt.onclick = ev => { REC.ln = e.k; lnch = e.k; saveRec(); reHelp('ln', ev, '[data-ln=' + e.k + ']'); }; lg.appendChild(bt); });
      card.appendChild(lg); const rowL = mk('div', 'display:flex;justify-content:center;gap:8px'); if (side()) rowL.appendChild(classicBtn()); const ok4 = okBtn(); ok4.style.margin = '8px 0 0'; rowL.appendChild(ok4); card.appendChild(rowL);
      done(); return; }
    if (tab == 'rush') {   // 43a: the Pond Rush page
      line('Pop as many bubbles as you can', 'before the time runs out. You get ' + RUSH_T + ' seconds, and the clock starts with your first shot.');
      line('No ceiling, no misses.', 'A shot that pops nothing only costs the time it took. There are four colours, and bubbles you cut loose count too.');
      line('More time.', 'Clear the whole board: 8 more seconds and a fresh board. Cut 5 or more bubbles loose with one shot: 2 more seconds.');
      line('Too low?', 'If the bubbles go under the rope you get a fresh board and lose 5 seconds. Nothing else is lost.');
      line('Pause.', TOUCH ? 'The round button at the top pauses the rush, and so does leaving the window. Give up there counts nothing.' : 'The round button at the top, or B, pauses the rush, and so does leaving the window. Give up there (G) counts nothing.');
      line('Just for fun.', 'A rush gives no tickets, does not change your Bubble Pop best score, and is not saved when you leave.');
      head('Medals: bubbles in one rush');
      const mr = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); mr.dataset.gp = 'bp-meds'; const got = rn('tm');
      RMED.forEach((need, i) => { const d = mk('div', 'background:#EDE9D8;border:'+(got == i + 1 ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;padding:3px 2px;font-size:11px;font-weight:700;line-height:1.15'); d.dataset.med = i + 1; d.dataset.got = got > i ? '1' : '0'; d.append(pic(60, 50, q => medalTo(q, 30, 25, 18, i, got > i)), mk('div', '', MEDN[i + 1]), mk('div', 'font-weight:600', need + ' bubbles')); mr.appendChild(d); });
      card.appendChild(mr);
      head('Your rush records on this device');
      const rg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); rg.dataset.gp = 'bp-rrec';
      [['Most bubbles', 'tb'], ['Best rush points', 'ts'], ['Rushes', 'tg']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', A.fmt(rn(k))), mk('div', 'font-size:10px;font-weight:600;line-height:1.1', n)); d.firstChild.dataset.rrec = k; rg.appendChild(d); });
      card.appendChild(rg);
      card.appendChild(mk('div', 'font-size:11.5px;font-weight:600;text-align:center;margin:5px 0 0', rn('tm') >= 2 ? 'Silver earned: the Floats look is yours (pick it under How to play).' : 'A Silver medal earns the Floats bubble look.'));
      if (__skip || !rushOn()) { const lk = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:6px 0 0', __skip ? 'Finish your saved game first.' : 'Pond Rush opens at a best score of ' + RUSH_NEED + ' in the normal game.'); lk.dataset.gp = 'bp-rlock'; card.appendChild(lk); }
      const rowR = mk('div', 'display:flex;justify-content:center;gap:8px;flex-wrap:wrap'); if (side()) rowR.appendChild(classicBtn());
      if (!__skip && rushOn()) { const go = mk('button', 'display:block;margin:8px 0 0;border:2px solid '+INK+';border-radius:999px;padding:4px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640', rush ? 'Rush again' : 'Play'); go.dataset.gp = 'bp-rgo'; go.onclick = () => { rushStart(); }; rowR.appendChild(go); }
      const ok3 = okBtn(); ok3.style.margin = '8px 0 0'; rowR.appendChild(ok3); card.appendChild(rowR);
      done(); return; }
    if (tab == 'pz') { const starTo = (q, x, y, r, on) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = i*TAU/10 - Math.PI/2, rad = i % 2 ? r*.46 : r; q.lineTo(x + Math.cos(a)*rad, y + Math.sin(a)*rad); } q.closePath(); q.fillStyle = on ? '#E9B93F' : '#D9D3BE'; q.fill(); q.strokeStyle = INK; q.lineWidth = 1.3; q.lineJoin = 'round'; q.stroke(); };
      if (hSet == 2) { line('Clear every coloured bubble', 'before your shots run out. Stones never pop: they only fall.');
        line('No luck in it.', 'The colours come in the same order on every try. The row by the launcher shows them all, so you can plan ahead.');
        line('Landing mark.', 'The dots show the whole way, and the ring shows just where the bubble will stick.');
        line('Take back.', (TOUCH ? 'Tap the round arrow button' : 'Press Z, or the round arrow button,') + ' to take back a shot, as often as you like. Stars count the shots you end up using.'); }
      else { line('Clear every coloured bubble', 'before your shots run out. There is no ceiling and there are no misses here: only the shots count.');
      line('Stones', 'never pop. Cut them loose and they fall, or leave them hanging: only the coloured bubbles have to go.');
      line('Stars.', 'The fewer shots you use, the more stars you get. Solving a puzzle opens the next one. You only get colours that are still on the board.'); }
      line('Just for fun.', 'Puzzles give no points and no tickets and are not saved. ' + (TOUCH ? 'The round button at the top pauses one, and Give up there leaves it.' : 'The round button at the top, or B, pauses one, and Give up there (G) leaves it.'));
      { const sr = mk('div', 'display:grid;grid-template-columns:repeat('+(deepOn() ? 3 : 2)+',1fr);gap:5px;margin:5px 0 0'); sr.dataset.gp = 'bp-sets'; SETN.forEach((n, j) => { if (j == 2 && !deepOn()) return; const open = j == 0 || (j == 1 ? deepOn() : stillOn()), bt = mk('button', 'border:'+(hSet == j ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(hSet == j ? '#F6E3A1' : '#EDE9D8')+';padding:3px 4px;font-family:'+A.font+';font-weight:700;font-size:12px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55), open ? n + ': ' + [pzTotal, pzTotal2, pzTotal3][j]() + ' of ' + [N1, N2, N3][j]*3 + ' stars' : j == 2 ? 'Still Pool: solve ' + PZ3_NEED + ' Deep Pond puzzles' : 'Deep Pond: solve ' + PZ2_NEED + ' puzzles first'); bt.dataset.set = j; bt.dataset.open = open ? '1' : '0'; if (open) bt.onclick = ev => { hSet = j; keepSet = true; REC.ps = j; saveRec(); reHelp('pz', ev, '[data-set="' + j + '"]'); }; sr.appendChild(bt); }); card.appendChild(sr); }
      const pg = mk('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:5px'); pg.dataset.gp = 'bp-pz';
      PZ.forEach((P, i) => { if (setOf(i) != hSet) return; const open = pzOpenAt(i), stars = pzStar(i), bt = mk('button', 'border:'+(pz == i ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(pz == i ? '#F6E3A1' : '#EDE9D8')+';padding:3px 1px 2px;font-family:'+A.font+';font-weight:700;font-size:10px;line-height:1.1;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .5)); bt.dataset.pz = i; bt.dataset.open = open ? '1' : '0'; bt.dataset.stars = stars;
        bt.append(pic(70, 50, q => { q.fillStyle = '#2C5361'; rr(q, 1, 1, 68, 48, 6); q.fill(); const k = 66/420, G0 = pzRows(i); G0.forEach((row, a) => row.forEach((v, b) => { if (v == null) return; const x = 2 + (R + b*D + (a % 2 ? R : 0) + 3)*k, y = 5 + a*(D - 4)*k; if (v == STONE) stoneTo(q, x, y, 3.2); else { q.beginPath(); q.arc(x, y, 2.3, 0, TAU); q.fillStyle = COL[v]; q.fill(); q.strokeStyle = INK; q.lineWidth = .7; q.stroke(); } })); for (let j = 0; j < 3; j++) starTo(q, 21 + j*14, 41, 5.6, j < stars); q.strokeStyle = INK; q.lineWidth = 1.5; rr(q, 1, 1, 68, 48, 6); q.stroke(); }), mk('div', 'margin-top:2px', open ? pzNo(i) + '. ' + P.n : 'Solve ' + (pzNo(i) - 1) + ' first'));
        if (open) bt.onclick = () => { pzStart(i); }; pg.appendChild(bt); });
      card.appendChild(pg);
      const tot = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:7px 0 0', hSet == 2 ? 'Stars: ' + pzTotal3() + ' of ' + N3*3 + '   ·   Solved: ' + pzSolved3() + ' of ' + N3 : hSet ? 'Stars: ' + pzTotal2() + ' of ' + N2*3 + '   ·   Solved: ' + pzSolved2() + ' of ' + N2 : 'Stars: ' + pzTotal() + ' of ' + N1*3 + '   ·   Solved: ' + pzSolved() + ' of ' + N1); tot.dataset.gp = 'bp-pztot'; card.appendChild(tot);
      card.appendChild(mk('div', 'font-size:11.5px;font-weight:600;text-align:center;margin:2px 0 0', hSet == 2 ? (pzSolved3() >= N3 ? 'You solved the Still Pool: the Shells look is yours (pick it under How to play).' : 'Solve all eight to earn the Shells bubble look.') : hSet ? (pzSolved2() >= N2 ? 'You solved the Deep Pond: the Lily Cannon is yours (pick it under Launchers).' : 'Solve all eight to earn the Lily Cannon launcher.') : pzSolved() >= N1 ? 'You solved them all: the Dewdrops look is yours (pick it under How to play).' : 'Solve all ten to earn the Dewdrops bubble look.'));
      const rowB = mk('div', 'display:flex;justify-content:center;gap:8px'); if (side()) rowB.appendChild(classicBtn()); const ok2 = okBtn(); ok2.style.margin = '8px 0 0'; rowB.appendChild(ok2); card.appendChild(rowB);
      done(); return; }
    line('Aim.', TOUCH ? 'Drag a finger to aim and let go to shoot. Bubbles bounce off the side walls.' : 'Aim with the mouse or hold the left and right arrow keys. A click or Space shoots. Bubbles bounce off the side walls.');
    line('Pop.', 'Three or more bubbles of one kind that touch will pop: 10 points each.');
    line('Drop.', 'Bubbles left hanging with nothing above them fall: 25 points each. Aim high and cut a whole bunch loose.');
    line('Swap.', TOUCH ? 'Tap the small bubble on the lily pad to swap it with the one you are about to shoot.' : 'Click the small bubble on the lily pad, or press X or Shift, to swap it with the one you are about to shoot.');
    line('Ceiling.', 'A shot that pops nothing is a miss. When the misses at the top right run out, the ceiling drops one row. If the bubbles go under the red rope, the game is over.');
    line('Clear the board', 'for 1,000 points and a fresh board. Your score carries on.');
    head('Every colour has its own mark');
    const mrow = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center'); mrow.dataset.gp = 'bp-marks';
    COL.forEach((_, i) => { const b = mk('div', 'font-size:10.5px;font-weight:700;opacity:' + (i < ncol() ? 1 : .45)); b.dataset.mark = MARK[i]; b.append(pic(34, 34, q => ballTo(q, 17, 17, i, R, skin)), mk('div', '', MARK[i])); mrow.appendChild(b); });
    card.appendChild(mrow); if (ncol() < COL.length) card.appendChild(mk('div', 'font-size:10.5px;font-weight:600;text-align:center;margin-top:2px', 'The faded ones only show up on a harder difficulty.'));
    head('Your records on this device');
    const gridE = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); gridE.dataset.gp = 'bp-rec';
    [['Best score', 'bs'], ['Biggest pop', 'bp'], ['Biggest drop', 'bf'], ['Bubbles popped', 'n'], ['Boards cleared', 'cl'], ['Games', 'g']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', A.fmt(rn(k))), mk('div', 'font-size:10px;font-weight:600;line-height:1.1', n)); d.firstChild.dataset.rec = k; gridE.appendChild(d); });
    card.appendChild(gridE);
    head('Bubble look (beat a higher score to earn more)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(7,1fr);gap:3px'); const now = skNow();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(now == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(now == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 0;font-family:'+A.font+';font-weight:700;font-size:10px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(44, 26, q => { ballTo(q, 11, 13, 0, 11, e.k); ballTo(q, 33, 13, 3, 11, e.k); }), mk('div', '', open ? e.n : e.sp ? 'Still Pool' : e.tm ? 'Silver rush' : e.pz ? 'All puzzles' : A.fmt(e.need) + ' points')); if (open) bt.onclick = ev => { REC.sk = e.k; skin = e.k; saveRec(); reHelp(undefined, ev, '[data-sk=' + e.k + ']'); }; row.appendChild(bt); });
    card.appendChild(row);
    card.appendChild(okBtn());
    done(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const bs = helpEl ? [...helpEl.querySelectorAll('button')].filter(q => q.dataset.open != '0') : []; if (!bs.length) return; let i = bs.indexOf(document.activeElement); i = i < 0 ? (e.shiftKey ? bs.length - 1 : 0) : (i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length; try { bs[i].focus(); } catch(_) {} return; }   // 45b: Tab and Shift+Tab walk the card's own open buttons in a ring and never leave it
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }   // 45b: H closes it again
    if (e.key == 'Enter' || e.key == ' ') { const ae = document.activeElement; let kb = false; try { kb = !!(ae && helpEl && helpEl.contains(ae) && ae.tagName == 'BUTTON' && typeof ae.onclick == 'function' && ae.matches(':focus-visible')); } catch(_) {} if (kb) { e.stopPropagation(); e.stopImmediatePropagation(); return; } }   // 43a: Enter / Space press a card button reached with Tab (they used to close the card)
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (e.key == 'ArrowLeft' || e.key == 'ArrowRight' || e.key == 'ArrowUp') e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  // a tap on an arrow key nudges the aim as before; holding it now turns smoothly (it used to wait for the keyboard's own repeat)
  const offK = A.keys(e => { if (e.type != 'keydown') return; const kk = e.key && e.key.length == 1 ? e.key.toLowerCase() : e.key, plain = !e.ctrlKey && !e.metaKey && !e.altKey; if (paused) { if (!e.repeat) { if (e.key == ' ' || e.key == 'Enter' || (kk == 'b' && plain)) resume(); else if (kk == 'g' && plain) giveUp(); } return; }
    if (kk == 'b' && plain && !e.repeat && side() && st == 'play' && !helpOpen) { pause(); return; }   // 46p: B pauses a puzzle or a rush (a game key, read here only)
    const L = kk == 'ArrowLeft' || kk == 'a', Rt = kk == 'ArrowRight' || kk == 'd';   // 41i: capital letters work too (Caps Lock)
    const nd = still() ? .02 : .06; if (kk == 'z' && plain && !e.repeat) { back(); return; }   // 48u: Z takes a shot back (Still Pool only); a finer nudge there
    if (L && !e.repeat) { aim = Math.max(-Math.PI + .2, aim - nd); heldL = .001; } if (Rt && !e.repeat) { aim = Math.min(-.2, aim + nd); heldR = .001; }
    if (e.key == ' ' || e.key == 'Enter' || e.key == 'ArrowUp') { if (st != 'play') { if (!e.repeat) begin(); } else fire(); } if ((kk == 'Shift' || kk == 'x') && !e.repeat) swap();
    if (kk == 'h' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && st != 'play' && !quiz && !helpOpen) openHelp(rush ? 'rush' : pz >= 0 ? 'pz' : 'help'); });   // 45b: H opens the card on the page of the game you are in (never during play or over a question)
  const keyUp = e => { if (e.key == 'ArrowLeft' || e.key == 'a' || e.key == 'A') heldL = 0; if (e.key == 'ArrowRight' || e.key == 'd' || e.key == 'D') heldR = 0; }, keyBlur = () => { heldL = heldR = 0; if (rush) pause(); }, onVis = () => { if (document.hidden && rush) pause(); };   // 43a: a rush pauses when the window or the page is left
  window.addEventListener('keyup', keyUp); window.addEventListener('blur', keyBlur); document.addEventListener('visibilitychange', onVis);
  const aimAt = e => { const q = pt(c, e, w, h); aim = clamp(Math.atan2(q.y - (h-50), q.x - w/2), -Math.PI + .2, -.2); };
  c.addEventListener('pointermove', aimAt);
  // 38u: the press that starts a game, opens the card or swaps no longer also shoots when it is let go
  c.addEventListener('pointerdown', e => { const q = pt(c, e, w, h); down = true; eat = false;
    if (st != 'play') { eat = true; if (q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp('help'); return; }
      if (q.x >= PB.x && q.x <= PB.x + PB.w && q.y >= PB.y && q.y <= PB.y + PB.h) { if (quiz) return; rNote = 0; if (__skip) pzNote = 1; else if (!pzOn()) pzNote = 2; else openHelp('pz'); return; }
      if (q.x >= RB.x && q.x <= RB.x + RB.w && q.y >= RB.y && q.y <= RB.y + RB.h) { if (quiz) return; pzNote = 0; if (__skip) rNote = 1; else if (!rushOn()) rNote = 2; else openHelp('rush'); return; } begin(); return; }
    if (paused) { eat = true; if (q.x >= GB.x && q.x <= GB.x + GB.w && q.y >= GB.y && q.y <= GB.y + GB.h) giveUp(); else resume(); return; } if (side() && Math.hypot(q.x - pAt().x, q.y - pAt().y) < 19) { eat = true; pause(); return; }
    if (q.y > h - 66 && Math.abs(q.x - (w/2 + 60)) < 30) { eat = true; swap(); return; } if (still() && Math.hypot(q.x - BK.x, q.y - BK.y) < 24) { eat = true; back(); return; } aimAt(e); });
  c.addEventListener('pointerup', e => { const was = down && !eat; down = false; eat = false; if (was && st == 'play') fire(); });
  c.addEventListener('pointercancel', () => { down = false; eat = false; });
  const fxStep = dt => { if (rush && st == 'play' && rGo) { const b4 = rT; rT = Math.max(0, rT - dt); if (rT > 0 && rT <= 5 && Math.ceil(rT) != Math.ceil(b4)) A.tone(880, .03, 'square', .03); if (rT <= 0 && !shot) rushEnd(); }
    for (const q of rips) q.t -= dt; rips = rips.filter(q => q.t > 0);
    overT = Math.max(0, overT - dt); shT = Math.max(0, shT - dt); kick = Math.max(0, kick - dt); if (pz >= 0 && st == 'play' && !shot && pzLeft <= 0) pzEnd(pzCols().length == 0);
    if (heldL) { heldL += dt; if (heldL > .16) aim = Math.max(-Math.PI + .2, aim - 1.7*dt); } if (heldR) { heldR += dt; if (heldR > .16) aim = Math.min(-.2, aim + 1.7*dt); }
    for (const q of txts) { q.t -= dt; q.y -= 30*dt; } txts = txts.filter(q => q.t > 0);
    for (const q of sparks) { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += 420*dt; } sparks = sparks.filter(q => q.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) ban = banQ.shift(); };
  // the dotted aim line: the same length as before, but it now bounces where the bubble really bounces and stops at the first bubble it would touch
  const guideS = () => { if (shot || cur == null) return; const o = landAt(aim); g.fillStyle = 'rgba(255,255,255,.6)'; for (const [x, y] of o.pts) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); }
    if (o.at) { const p = cell(o.at[0], o.at[1]); g.globalAlpha = .4; ball(p.x, p.y, cur); g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.arc(p.x, p.y, R - .5, 0, TAU); g.stroke(); g.strokeStyle = '#F6E3A1'; g.lineWidth = 2.2; g.stroke(); } };
  // the Still Pool's own bits: the colours still to come (after the one on the lily pad) in a row, and the take-back button
  const stillHud = () => { const L = PZ[pz].q.slice(pzUsed + 2); if (L.length) { const W = L.length*17 + 25, x0 = w - 8 - W, y0 = h - 95; g.fillStyle = INK; rr(g, x0, y0 - 12, W, 24, 12); g.fill(); g.fillStyle = 'rgba(244,238,220,.16)'; rr(g, x0 + 2, y0 - 10, W - 4, 20, 10); g.fill(); g.fillStyle = '#F4EEDC'; g.beginPath(); g.moveTo(x0 + 8, y0 - 5); g.lineTo(x0 + 14, y0); g.lineTo(x0 + 8, y0 + 5); g.closePath(); g.fill(); [...L].forEach((v, i) => ball(x0 + 26 + i*17, y0, +v, 8)); }
    const on = hist.length > 0 && !shot; g.globalAlpha = on ? 1 : .45; g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(BK.x, BK.y, 14, 0, TAU); g.fill(); g.stroke(); g.lineCap = 'round'; g.beginPath(); g.arc(BK.x, BK.y + .5, 6, -2.2, 2.2); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(BK.x - 9, BK.y - 5); g.lineTo(BK.x - 1, BK.y - 9.5); g.lineTo(BK.x - 1.5, BK.y - .5); g.closePath(); g.fill(); g.lineCap = 'butt'; g.font = '600 11px '+A.font; g.textAlign = 'center'; g.fillStyle = '#fff'; A.FT(g, TOUCH ? 'take back' : 'take back (Z)', BK.x, h - 10); g.globalAlpha = 1; };
  const guide = () => { if (still()) return guideS(); let ax = LX, ay = LY, vx = Math.cos(aim), vy = Math.sin(aim); const top = 40 + drop*(D-4) + R; g.fillStyle = 'rgba(255,255,255,.55)';
    for (let k = 1; k <= 80; k++) { ax += vx*5; ay += vy*5; if (ax < R + 3) { ax = R + 3; vx *= -1; } if (ax > w - R - 3) { ax = w - R - 3; vx *= -1; } if (ay < top) break;
      let hit = false; for (let a = 0; a < grid.length && !hit; a++) { const row = grid[a]; for (let b = 0; b < row.length; b++) if (row[b] != null) { const p = cell(a, b); if (Math.abs(p.y - ay) < D && Math.hypot(p.x - ax, p.y - ay) < D - 4) { hit = true; break; } } } if (hit) break;
      if (k % 3 == 0 && k > 6) { g.beginPath(); g.arc(ax, ay, 2, 0, TAU); g.fill(); } } };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(1,62,48,.86)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px '+A.font; const y0 = h/2 - 60 - lines.length*23; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 36 + i*23, w - 24));
    g.fillStyle = INK; rr(g, HB.x - 2.5, HB.y - 2.5, HB.w + 5, HB.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, TOUCH ? 'How to play' : 'How to play (H)', w/2, HB.y + 23);
    { const on = pzOn() && !__skip; g.globalAlpha = on ? 1 : .6; g.fillStyle = INK; rr(g, PB.x - 2.5, PB.y - 2.5, PB.w + 5, PB.h + 5, 20); g.fill(); g.fillStyle = on ? '#F6E3A1' : '#D9D3BE'; rr(g, PB.x, PB.y, PB.w, PB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'Pond Puzzles', w/2, PB.y + 23); g.globalAlpha = 1;
      const on2 = rushOn() && !__skip; g.globalAlpha = on2 ? 1 : .6; g.fillStyle = INK; rr(g, RB.x - 2.5, RB.y - 2.5, RB.w + 5, RB.h + 5, 20); g.fill(); g.fillStyle = on2 ? '#F6E3A1' : '#D9D3BE'; rr(g, RB.x, RB.y, RB.w, RB.h, 18); g.fill(); watchTo(g, RB.x + 24, RB.y + 19, 9); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'Pond Rush', w/2 + 8, RB.y + 23); g.globalAlpha = 1;
      const nt = pzNote == 1 || rNote == 1 ? 'Finish your saved game first' : rNote == 2 ? 'Pond Rush opens at a best score of ' + RUSH_NEED : pzNote == 2 || !pzOn() ? 'Puzzles open at ' + PZ_NEED + ' points in one game' : !rushOn() ? 'Pond Rush opens at a best score of ' + RUSH_NEED : ''; if (nt) { g.fillStyle = pzNote || rNote ? '#F6E3A1' : 'rgba(255,255,255,.8)'; g.font = '600 12.5px '+A.font; A.FT(g, nt, w/2, RB.y + RB.h + 20, w - 24); } }
    frame(); };
  // 43a drawn bits: a stopwatch and a medal (ribbon, disc, star), on any canvas
  const watchTo = (q, x, y, r) => { q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.4, r*.24); q.fillStyle = '#B5524A'; q.beginPath(); q.rect(x - r*.28, y - r*1.5, r*.56, r*.5); q.fill(); q.stroke(); q.fillStyle = '#F4EEDC'; q.beginPath(); q.arc(x, y + r*.1, r, 0, TAU); q.fill(); q.stroke(); q.beginPath(); q.moveTo(x, y + r*.1); q.lineTo(x + r*.45, y - r*.4); q.stroke(); q.restore(); };
  const medalTo = (q, x, y, r, k, on) => { const C = ['#B87A4B', '#C4C8CE', '#E9B93F'][k], Dk = ['#7C4E2C', '#868B94', '#A87B1E'][k]; q.save(); q.globalAlpha *= on ? 1 : .32; q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.3, r*.11);
    q.fillStyle = '#B5524A'; q.beginPath(); q.moveTo(x - r*.78, y - r*1.25); q.lineTo(x - r*.22, y - r*1.25); q.lineTo(x + r*.18, y - r*.3); q.lineTo(x - r*.38, y - r*.3); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#4F7FA3'; q.beginPath(); q.moveTo(x + r*.78, y - r*1.25); q.lineTo(x + r*.22, y - r*1.25); q.lineTo(x - r*.18, y - r*.3); q.lineTo(x + r*.38, y - r*.3); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = C; q.beginPath(); q.arc(x, y + r*.3, r*.74, 0, TAU); q.fill(); q.stroke(); q.fillStyle = Dk; q.beginPath(); for (let i = 0; i < 10; i++) { const a = i*TAU/10 - Math.PI/2, rad = i % 2 ? r*.19 : r*.43; q.lineTo(x + Math.cos(a)*rad, y + r*.3 + Math.sin(a)*rad); } q.closePath(); q.fill(); q.restore(); };
  const pauseBtn = P => { g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(P.x, P.y, 12.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(P.x - 5, P.y - 5.5, 3.6, 11); g.fillRect(P.x + 1.4, P.y - 5.5, 3.6, 11); };
  const pauseScr = () => { g.fillStyle = '#013E30'; g.fillRect(0, 36, w, h - 36); g.textAlign = 'center'; g.fillStyle = '#F6E3A1'; g.font = '700 34px '+A.font; A.FT(g, 'PAUSED', w/2, h/2 - 40); g.fillStyle = '#fff'; g.font = '500 15px '+A.font; A.FT(g, rush ? Math.ceil(rT) + ' seconds left  ·  ' + A.fmt(rBub) + ' bubbles' : PZ[pz].n + '  ·  ' + pzLeft + (pzLeft == 1 ? ' shot left' : ' shots left'), w/2, h/2 - 4, w - 24); A.FT(g, TOUCH ? 'Tap to go on' : 'Click, or press Space or B, to go on', w/2, h/2 + 19, w - 24);
    g.fillStyle = INK; rr(g, GB.x - 2.5, GB.y - 2.5, GB.w + 5, GB.h + 5, 20); g.fill(); g.fillStyle = arm > 0 ? '#E9B93F' : '#FBF7EE'; rr(g, GB.x, GB.y, GB.w, GB.h, 17); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, arm > 0 ? (TOUCH ? 'Tap again' : 'Again to give up') : TOUCH ? 'Give up' : 'Give up (G)', w/2, GB.y + 22, GB.w - 12); g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '600 12.5px '+A.font; A.FT(g, 'Giving up counts nothing', w/2, GB.y + GB.h + 20, w - 24); frame(); };
  const starAt = (x, y, r, on) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i*TAU/10 - Math.PI/2, rad = i % 2 ? r*.46 : r; g.lineTo(x + Math.cos(a)*rad, y + Math.sin(a)*rad); } g.closePath(); g.fillStyle = on ? '#E9B93F' : 'rgba(255,255,255,.16)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); };
  const offL = A.loop(dt => { if (paused) { padT = Math.max(0, padT - dt); arm = Math.max(0, arm - dt); dt = 0; } t += dt; fxStep(dt);
    if (shot) { const steps = 4; for (let s = 0; s < steps && shot; s++) { shot.x += shot.vx*dt/steps; shot.y += shot.vy*dt/steps; if (shot.x < R+3) { shot.x = R+3; shot.vx *= -1; A.tone(330,.02,'sine',.02); } if (shot.x > w-R-3) { shot.x = w-R-3; shot.vx *= -1; A.tone(330,.02,'sine',.02); }
      if (shot.y < 40 + drop*(D-4) + R) { land(); break; } let hit = false; grid.forEach((row, a) => row.forEach((v, b) => { if (v != null && !hit) { const p = cell(a,b); if (Math.hypot(p.x - shot.x, p.y - shot.y) < D - 4) hit = true; } })); if (hit) land(); } }
    for (const p of pops) { p.t -= dt; if (p.fall) { p.vy = (p.vy || 0) + 900*dt; p.y += (140 + p.vy)*dt; } } pops = pops.filter(p => p.t > 0);
    g.drawImage(rush && rushBg ? rushBg : still() && stillBg ? stillBg : pz >= N1 && deepBg ? deepBg : pz >= 0 && pzBg ? pzBg : bg, 0, 0, w, h); g.save(); if (shT > 0) g.translate((Math.random() - .5)*5, (Math.random() - .5)*5);
    const cy = 40 + drop*(D-4);
    if (!A.lowFx) { g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const ph = (t*.045 + i*.17) % 1, x = (i*71 + 40) % w + Math.sin(t*.8 + i)*6; g.beginPath(); g.arc(x, h - 100 - ph*(h - 160), 3 + (i % 3)*2, 0, TAU); g.stroke(); } }
    // the ceiling: a wooden beam that comes down a row at a time
    if (cy > 36) { g.fillStyle = '#6B4F33'; g.fillRect(0, 34, w, cy - 34); g.strokeStyle = 'rgba(43,42,38,.35)'; g.lineWidth = 1.5; for (let x = 35; x < w; x += 70) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x, cy - 2); g.stroke(); } g.fillStyle = '#8A6A45'; g.fillRect(0, cy - 5, w, 3); g.fillStyle = INK; g.fillRect(0, cy - 2, w, 3); }
    // the rope: bubbles under it end the game. It glows when they are close.
    { let lowest = -1; if (grid) grid.forEach((row, a) => { if (row.some(v => v != null)) lowest = a; }); const near = lowest >= 0 && cell(lowest, 0).y > h - 110 - 2*(D-4), pulse = near ? .55 + .45*Math.sin(t*7) : 0;
      g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h - 110); g.lineTo(w, h - 110); g.stroke(); g.strokeStyle = near ? 'rgb(' + Math.round(200 + 55*pulse) + ',' + Math.round(96 + 40*pulse) + ',84)' : '#C8605A'; g.lineWidth = 2.5; g.setLineDash([9, 5]); g.beginPath(); g.moveTo(0, h - 110); g.lineTo(w, h - 110); g.stroke(); g.setLineDash([]); }
    if (grid) grid.forEach((row, a) => row.forEach((v, b) => { if (v != null) { const p = cell(a,b); ball(p.x, p.y, v); } }));
    for (const p of pops) { if (p.fall && p.ci != null) { g.globalAlpha = Math.min(1, p.t*2.5); ball(p.x, p.y, p.ci); } else { g.globalAlpha = Math.min(1, p.t*2.5); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, R + (1 - p.t/.4)*10, 0, TAU); g.stroke(); g.strokeStyle = p.c; g.lineWidth = 2.5; g.stroke(); } } g.globalAlpha = 1;
    for (const q of sparks) { g.globalAlpha = Math.min(1, q.t*3); g.fillStyle = INK; g.beginPath(); g.arc(q.x, q.y, 3.6, 0, TAU); g.fill(); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, 2.3, 0, TAU); g.fill(); } g.globalAlpha = 1;
    for (const q of rips) { const k = 1 - q.t/.28; g.globalAlpha = Math.max(0, .6*(1 - k)); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, R + 1 + k*9, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    if (st == 'play' && grid && !quiz && !paused) guide();
    if (still() && st == 'play' && !paused) stillHud();
    // the launcher: a wooden barrel that turns with the aim, and the next bubble waiting on a lily pad
    g.save(); g.translate(LX, LY); launcherTo(g, lnch, aim, kick > 0 && !A.lowFx ? kick*45 : 0); g.restore(); g.strokeStyle = INK; g.lineWidth = 2.5;   // 45b: the launcher you picked (the Barrel is the old one)
    g.fillStyle = '#5FA86A'; g.beginPath(); g.ellipse(w/2 + 60, h - 29, 22, 7, 0, 0, TAU); g.fill(); g.stroke();
    if (cur != null) ball(w/2, h-50, cur); if (next != null) ball(w/2 + 60, h-40, next, 11);
    if (shot) ball(shot.x, shot.y, shot.c);
    g.textAlign = 'center'; g.font = '700 15px '+A.font; for (const q of txts) { g.globalAlpha = Math.min(1, q.t*2.5); g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // top strip: the score and the misses left before the ceiling drops
    g.fillStyle = '#1D2A2E'; g.fillRect(0, 0, w, 34); g.fillStyle = INK; g.fillRect(0, 33, w, 3);
    g.fillStyle = '#fff'; g.font = '700 16px '+A.font; g.textAlign = 'left'; A.FT(g, rush ? 'POPPED ' + A.fmt(rBub) : pz >= 0 ? ['PUZZLE ', 'DEEP ', 'STILL '][setOf(pz)] + pzNo(pz) : A.fmt(score||0), 12, 23);
    if (rush) { const sec = Math.ceil(rT), warn = sec <= 5 && rGo; g.textAlign = 'right'; g.font = '700 16px '+A.font; g.fillStyle = warn ? '#F2A08F' : '#D5F367'; A.FT(g, String(sec), w - 12, 23); watchTo(g, w - 50, 17, 8); if (!rGo && st == 'play') { g.font = '600 11px '+A.font; g.fillStyle = 'rgba(255,255,255,.85)'; A.FT(g, 'CLOCK WAITS', w - 66, 21); }
      if (st == 'play') pauseBtn(PAUSE_AT); }
    else if (pz >= 0) { const warn = pzLeft <= 2; g.textAlign = 'right'; g.font = '700 16px '+A.font; g.fillStyle = warn ? '#F2A08F' : '#D5F367'; A.FT(g, String(pzLeft), w - 12, 23); g.font = '600 11px '+A.font; g.fillStyle = 'rgba(255,255,255,.85)'; A.FT(g, pzLeft == 1 ? 'SHOT LEFT' : 'SHOTS LEFT', w - 36, 21); g.textAlign = 'center'; A.FT(g, PZ[pz].n, w/2 + 16, 21, 140); if (st == 'play') pauseBtn(PZ_PAUSE); }
    else { const mx = A.D(9,7,5) + A.U('patience'), n = Math.max(0, Math.min(mx, shotsToDrop || 0)), warn = n <= 1 && st == 'play'; let x = w - 14; for (let i = 0; i < mx; i++) { const on = i < n; g.beginPath(); g.arc(x - i*11, 17, 4, 0, TAU); g.fillStyle = on ? (warn ? '#F2A08F' : n <= 2 ? '#F6E3A1' : '#D5F367') : 'rgba(255,255,255,.14)'; g.fill(); } g.font = '600 11px '+A.font; g.textAlign = 'right'; g.fillStyle = warn && Math.sin(t*8) > 0 ? '#F2A08F' : 'rgba(255,255,255,.85)'; A.FT(g, warn ? 'LAST MISS' : 'MISSES LEFT', x - mx*11 - 2, 21); }
    g.font = '600 11px '+A.font; g.textAlign = 'center'; g.fillStyle = '#fff'; A.FT(g, TOUCH ? 'swap' : 'swap (X)', w/2 + 60, h-10);
    if (ban) { const a = Math.min(1, ban.t*3, (1.7 - ban.t)*6); g.globalAlpha = Math.max(0, a); g.font = '700 17px '+A.font; const tw = Math.min(w - 30, g.measureText(ban.txt).width + 30); g.fillStyle = INK; rr(g, w/2 - tw/2, 296, tw, 34, 17); g.fill(); g.fillStyle = ban.col; g.textAlign = 'center'; A.FT(g, ban.txt, w/2, 319, tw - 16); g.globalAlpha = 1; }
    frame();
    if (st == 'ready') overlay('BUBBLE POP', resumed ? ['Saved game: ' + A.fmt(score||0) + ' points', TOUCH ? 'Tap to continue' : 'Click or press Space to continue'] : TOUCH ? ['Drag a finger to aim', 'Let go to shoot', 'Match 3 of a kind to pop them', 'Tap to start'] : ['Aim with the mouse or the arrow keys', 'A click or Space shoots', 'Match 3 of a kind to pop them', 'Click or press Space to start']);
    if (st == 'ready' && !paused && medPts() > 0) { MED.forEach((e, i) => { const l = medLv(e), x = w/2 + (i - 2)*34; if (l) medalTo(g, x, 519, 12, l - 1, true); else { g.strokeStyle = 'rgba(244,238,220,.4)'; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.arc(x, 522, 9, 0, TAU); g.stroke(); g.setLineDash([]); } }); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '600 12.5px '+A.font; g.textAlign = 'center'; A.FT(g, 'Medal points: ' + medPts() + ' of ' + MED.length*3, w/2, 552); }
    if (st == 'over' && gave && side()) { const go = TOUCH ? 'Tap' : 'Click or press Space'; overlay(rush ? 'RUSH LEFT' : 'PUZZLE LEFT', rush ? ['You gave up this rush', 'Nothing was counted', go + ' to rush again'] : [PZ[pz].n, 'Nothing was counted', go + ' to try again'], '#F6E3A1'); }
    else if (st == 'over' && rush) { const go = TOUCH ? 'Tap' : 'Click or press Space', L2 = [A.fmt(rBub) + (rBub == 1 ? ' bubble' : ' bubbles') + (rNewB ? '  ·  NEW BEST' : ''), '', '', rMed ? MEDN[rMed] + ' medal' + (rMed < 3 ? '  ·  ' + MEDN[rMed + 1] + ' at ' + RMED[rMed] : ': as good as it gets') : 'Bronze at ' + RMED[0] + ' bubbles', A.fmt(rScore) + ' rush points  ·  Boards ' + rClr].concat(newSk ? ['New bubble look: ' + newSk] : [], newLn ? ['New launcher: ' + newLn] : [], [go + ' to rush again']);
      overlay('TIME IS UP', L2, '#F6E3A1'); const y0 = h/2 - 60 - L2.length*23 + 36 + 23 + 2; for (let j = 0; j < 3; j++) medalTo(g, w/2 + (j - 1)*50, y0, 19, j, j < rMed); }
    else if (st == 'over' && pz >= 0) { const P = PZ[pz], go = TOUCH ? 'Tap' : 'Click or press Space';
      if (pzWon) { const L2 = [P.n + ' in ' + pzUsed + (pzUsed == 1 ? ' shot' : ' shots'), '', '', pzStars == 3 ? 'Three stars: as good as it gets' : 'Three stars: ' + P.a + (P.a == 1 ? ' shot' : ' shots') + ' or fewer'].concat(newSk ? ['New bubble look: ' + newSk] : [], newLn ? ['New launcher: ' + newLn] : [], newMed ? ['New: ' + newMed] : [], [!lastOf(pz) ? go + ' for the next puzzle' : 'That was the last one. ' + go + ' to pick a puzzle']); overlay('PUZZLE SOLVED', L2); const y0 = h/2 - 60 - L2.length*23 + 36 + 23 + 6; for (let j = 0; j < 3; j++) starAt(w/2 + (j - 1)*46, y0, 18, j < pzStars); }
      else { const left = pzCount(); overlay(pzLeft > 0 ? 'UNDER THE ROPE' : 'OUT OF SHOTS', [P.n, left + (left == 1 ? ' bubble was left' : ' bubbles were left'), go + ' to try again'], '#F2A08F'); } }
    else if (st == 'over') overlay('GAME OVER', [A.fmt(score||0) + ' points' + (newBest ? '  ·  NEW BEST' : ''), 'Popped ' + A.fmt(runPop) + '  ·  Dropped ' + A.fmt(runFall) + '  ·  Boards ' + A.fmt(runClr)].concat(newSk ? ['New bubble look: ' + newSk] : [], newLn ? ['New launcher: ' + newLn] : [], newMed ? ['New: ' + newMed] : [], [TOUCH ? 'Tap to play again' : 'Click or press Space to play again']), '#F2A08F');
    if (paused) pauseScr(); });
  reset(); st = 'ready';
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 41i: a saved game that was loaded but not continued yet is handed back exactly as it came (it used to be lost if the game was closed again);
  // a save that cannot be read is refused whole, logged, and handed back untouched until a new classic game is being played. A puzzle is never saved.
  const okSave = o => { try { const int = (v, a, b) => typeof v == 'number' && Number.isInteger(v) && v >= a && v <= b; if (!o || typeof o != 'object' || o.v != 1 || !Array.isArray(o.grid) || !o.grid.length || o.grid.length > 40) return false;
    for (const row of o.grid) { if (!Array.isArray(row) || row.length > COLSN) return false; for (const v of row) if (v != null && !int(v, 0, COL.length - 1)) return false; }
    return int(o.drop, -2, 40) && typeof o.score == 'number' && o.score >= 0 && o.score < 1e15 && int(o.shotsToDrop, 1, 99) && int(o.cur, 0, COL.length - 1) && int(o.next, 0, COL.length - 1); } catch(e) { return false; } };
  api.snap && api.snap(() => __skip && keepSave ? keepSave : side() ? (badSave || null) : st == 'play' ? {v:1, grid, drop, score, shotsToDrop, cur, next, rp:runPop, rf:runFall, rc:runClr} : (badSave || null));
  { const R0 = api.resume; if (R0 && R0.v == 1 && okSave(R0)) { grid = R0.grid.map(r => Array.from(r, v => v == null ? null : v)); drop = R0.drop; score = R0.score; shotsToDrop = R0.shotsToDrop; cur = R0.cur; next = R0.next; shot = null; api.score(score); keepSave = R0; __skip = true; st = 'ready'; resumed = true; runPop = Math.max(0, Number(R0.rp) || 0); runFall = Math.max(0, Number(R0.rf) || 0); runClr = Math.max(0, Number(R0.rc) || 0); }
    else if (R0) { badSave = R0; console.warn('[save] bubble: the saved game could not be read. It was left as it is and a new game is offered.'); } }
  // test hook (removed when the game closes)
  A._dbg = A._dbg || {}; A._dbg.bubble = { pz:i => pzStart(i), pzLeave:() => pzLeave(), pzInfo:() => PZ.slice(0, N1).map((P, i) => ({n:P.n, s:P.s, a:P.a, b:P.b, open:pzOpenAt(i), stars:pzStar(i), rows:pzRows(i)})), pzInfo3:() => PZ.slice(S3).map((P, j) => ({n:P.n, q:P.q, s:P.s, a:P.a, b:P.b, open:pzOpenAt(S3 + j), stars:pzStar(S3 + j), lens:P.rows.map(x => x.length).join()})), landAt:a => landAt(a), back:() => back(), pzInfo2:() => PZ.slice(N1, S3).map((P, j) => ({n:P.n, s:P.s, a:P.a, b:P.b, open:pzOpenAt(N1 + j), stars:pzStar(N1 + j), rows:pzRows(N1 + j)})), win:() => pzEnd(true), snapNow:() => (__skip && keepSave ? 'keep' : badSave ? 'bad' : 'own'),
    rush:() => rushStart(), pause:() => pause(), resume:() => resume(), blur:() => keyBlur(), vis:() => onVis(), medOf:n => medOf(n),
    best:() => { let bA = aim, bN = -1; const top = 40 + drop*(D-4) + R; for (let a = -Math.PI + .25; a <= -.25; a += .025) { let x = LX, y = LY, vx = Math.cos(a)*5, vy = Math.sin(a)*5, at = null; for (let k = 0; k < 500 && !at; k++) { x += vx; y += vy; if (x < R + 3) { x = R + 3; vx *= -1; } if (x > w - R - 3) { x = w - R - 3; vx *= -1; } let hit = y < top; for (let r = 0; r < grid.length && !hit; r++) for (let q = 0; q < grid[r].length; q++) if (grid[r][q] != null) { const p = cell(r, q); if (Math.hypot(p.x - x, p.y - y) < D - 4) { hit = true; break; } }
        if (hit) { let bd = 1e9; for (let r = 0; r < grid.length + 1; r++) for (let q = 0; q < COLSN - (r%2); q++) { if (get(r, q) != null) continue; const p = cell(r, q), d = Math.hypot(p.x - x, p.y - y); if (d < bd && (r == 0 || nbrs(r, q).some(([i, j]) => get(i, j) != null))) { bd = d; at = [r, q]; } } if (!at) break; } }
      if (!at) continue; const [r, q] = at, grew = grid.length <= r; if (grew) grid.push([]); grid[r][q] = cur; const n = flood(r, q, cur).length; grid[r][q] = null; if (grew) grid.pop(); const v = (n >= 3 ? n*10 : n) - r*.01; if (v > bN) { bN = v; bA = a; } } return {a:bA, n:bN}; },
    giveUp:() => giveUp(), medNews:() => medNews(),
    gp:() => ({arm, BK, S3, N3, PZ3_NEED, stillOn:stillOn(), hist:hist.length, gave, newMed, medPts:medPts(), med:MED.map(e => e.k + medLv(e)).join(), MED_NEED, GB, PZ_PAUSE, lnch, newLn, ln:LN.map(e => e.k + (e.ok() ? 1 : 0)).join(), deepOn:deepOn(), hSet, N1, N2, PZ2_NEED, LN_POP, LN_CL, foc:(() => { const e = document.activeElement, d = e && e.dataset ? e.dataset : {}; let fv = false; try { fv = !!(e && e.matches && e.matches(':focus-visible')); } catch(_) {} return {tab:d.tab || '', sk:d.sk || '', ln:d.ln || '', set:d.set || '', pz:d.pz || '', gp:d.gp || '', fv, inCard:!!(helpEl && e && helpEl.contains(e))}; })(), rush, rT, rGo, rScore, rBub, rClr, rMed, rNewB, rNote, rushOn:rushOn(), paused, padT, RB, PAUSE_AT, RUSH_T, RUSH_NEED, RMED, RC, rips:rips.length, pz, pzLeft, pzUsed, pzStars, pzWon, pzNote, pzOn:pzOn(), PB, tab, kick, hasBad:!!badSave, hasKeep:!!keepSave, skipW:__skip, st, score, drop, shotsToDrop, cur, next, aim, skin, newSk, newBest, rec:REC, recBad, HB, touch:TOUCH, helpOpen, overT, quiz:!!quiz, resumed, shot:shot ? {x:shot.x, y:shot.y, c:shot.c} : null, txts:txts.map(q => q.txt), sparks:sparks.length, pops:pops.length, shT, ban:ban ? ban.txt : '', banQ:banQ.map(q => q.txt), run:[runPop, runFall, runClr], rows:grid ? grid.map(r => r.map(v => v == null ? '.' : v).join('')) : [], left:grid ? grid.reduce((n, r) => n + r.filter(v => v != null).length, 0) : 0, max:A.D(9,7,5) + A.U('patience'), ncol:ncol()}),
    help:() => openHelp(), board:rows => { grid = rows.map(r => r.slice()); }, cell:(r, q) => cell(r, q), aimAt:(x, y) => { aim = clamp(Math.atan2(y - (h-50), x - w/2), -Math.PI + .2, -.2); }, fire:() => fire(), set:o => { if (o.cur != null) cur = o.cur; if (o.next != null) next = o.next; if (o.drop != null) drop = o.drop; if (o.shots != null) shotsToDrop = o.shots; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); } if (o.aim != null) aim = o.aim; if (o.pzLeft != null) pzLeft = o.pzLeft; if (o.pzUsed != null) pzUsed = o.pzUsed; if (o.rT != null) rT = o.rT; if (o.rBub != null) rBub = o.rBub; if (o.padT != null) padT = o.padT; if (o.rGo != null) rGo = !!o.rGo; } };
  return () => { offK(); offL(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('keyup', keyUp); window.removeEventListener('blur', keyBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); if (A._dbg) delete A._dbg.bubble; };
}});
})();
