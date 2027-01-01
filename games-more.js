// Wilderland Arcade · MORE GAMES — Bounce Up, Gem Match, Maze Muncher, Comet Dash, Lumber Jump.
// Each is a full little cabinet: keyboard + touch, increasing difficulty, score → tickets through api.over().
(function(){
const A = window.Arcade, C = A.C, TAU = Math.PI*2;
const rr = (g,x,y,w,h,r) => { g.beginPath(); if (g.roundRect) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); };
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const pt = (c, e, w, h) => { const r = c.getBoundingClientRect(); return {x:(e.clientX-r.left)*w/r.width, y:(e.clientY-r.top)*h/r.height}; };
const low = () => !!A.lowFx;
// Learn mode: answer a question for a second chance (otherwise run `no`).
const learn2 = (host, api, title, yes, no) => { if (!A.learnOn || !A.learnOn()) { no(); return; } A.quiz(host, title, ok => { try { api.edu && api.edu(ok); } catch(e){} ok ? yes() : no(); }); };

// =====================================================================================================
// BOUNCE UP — hop from cloud to cloud, as high as you can. ← → / A D / tilt by dragging.
// =====================================================================================================
A.register('bounce', { mount(host, api){ if (A.bounceMode && !api._classic) { const off0 = A.bounceMode(host, api, this); if (off0) return off0; }   /* SKYWARD mode picker (bounce-mode.js): the only added line */
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 38s (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:480px;height:560px;margin:0 auto'; wrap.dataset.gp = 'bu-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 480, 560); c.style.touchAction = 'none';
  let chutes = 0, jumpN = -580, jumpS = -980; let st = 'ready', p, plats, camY, score, best = 0, coins, keys = {}, dragX = null, parts = [], t = 0;

  // ---- 38s (Games Polish, lap 1): drawn sky and platforms, landing feel, parachute icons, height marks, records, costumes, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2 - 82, y:h - 196, w:164, h:36};   /* 44z: the three mode buttons moved up one step, the Star Catch button is the lowest */
  // records live on this device only (like wl-2048-rec, wl-hockey-rec and wl-rhythm-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-bounce-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-bounce-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { REC[k] = rn(k) + 1; };
  const CO = [{k:'none', n:'Plain', need:0}, {k:'scarf', n:'Scarf', need:500}, {k:'cap', n:'Acorn Cap', need:1500}, {k:'cape', n:'Star Cape', need:3000}];   // costumes, earned by your best score
  const coCount = () => { let n = 0; for (const e of CO) if (rn('bs') >= e.need) n++; return n; };
  const coNow = () => { if (REC.cs == 'laurel') return laurelOpen() ? 'laurel' : 'none';   /* 46m */ const e = CO.find(q => q.k == REC.cs); return e && rn('bs') >= e.need ? e.k : 'none'; };
  let top = 0, springs = 0, saves = 0, overT = 0, banT = 0, banTxt = '', chuteT = 0, bestLine = 0, passed = false, newBest = false, newCo = '', band = 0, mark = 0, bs0 = 0, helpOpen = false, helpEl = null, costume = 'none', coN = coCount();   /* 46m: the costume is read a few lines down, once the medals are known */
  const pops = [];
  // ---- 41d (Games Polish, lap 2): kept save, pause and count-in, one finger steers, trails, SKY DASH (60 seconds, its own best, pays nothing) ----
  let paused = false, cntT = 0, pid = null, pend = null, badSnap = null, dash = false, dashT = 0, dashOver = false, newTr = '', newDash = false, d10 = false, helpPage = 0, trailT = 0; const trail = [];
  const DASH_NEED = 200, DASH_T = 60, PB = {x:w - 34, y:h - 34, r:21}, DB = {x:w/2 - 120, y:h - 150, w:240, h:36};
  const TR = [{k:'none', n:'No trail', need:0}, {k:'leaf', n:'Leaves', need:120}, {k:'spark', n:'Sparks', need:280}, {k:'star', n:'Star dust', need:450}];   // trails, earned by your best Sky Dash height
  const trCount = () => { let n = 0; for (const e of TR) if (rn('db') >= e.need) n++; return n; };
  const trNow = () => { const e = TR.find(q => q.k == REC.tr); return e && rn('db') >= e.need ? e.k : 'none'; };
  let trailK = trNow(), trN = trCount();
  const dashOpen = () => rn('bh') >= DASH_NEED;
  // ---- 42y (Games Polish, lap 3): DAILY SKY (the same sky for everyone each day, its own records, pays nothing, never saved), balloons, 100-height pops, a hidden page pauses ----
  let daily = false, dayOver = false, dSeed = 0, dayFake = '', dDate = '', newDay = false, hmark = 0, dflag = 0;
  const FLAGS = [[150, 'Bronze', '#C98A5A'], [350, 'Silver', '#D8D3C4'], [600, 'Gold', '#F2C230']], flagN = H1 => { let n = 0; for (const f of FLAGS) if (H1 >= f[0]) n++; return n; };   // three flags stand in every Daily Sky
  const DAY_NEED = 300, REACH = 112, YB = {x:w/2 - 120, y:h - 104, w:240, h:36};
  const today = () => { if (dayFake) return dayFake; const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  const seedOf = s0 => { let x = 2166136261; for (let i = 0; i < s0.length; i++) { x ^= s0.charCodeAt(i); x = Math.imul(x, 16777619); } return x | 0; };
  const drnd = () => { dSeed = (dSeed + 0x6D2B79F5) | 0; let x = Math.imul(dSeed ^ (dSeed >>> 15), 1 | dSeed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const rnd = () => daily ? drnd() : Math.random();   // the climb and the dash use Math.random exactly as before
  const dayOpen = () => rn('bh') >= DAY_NEED, dayBest = () => REC.yd === today() ? rn('yt') : 0;
  // ---- 44z (Games Polish, lap 4): STAR CATCH (20 stars against a stopwatch on a night sky, its own best time and medals, pays nothing, never saved), H opens the card, Tab walks its buttons ----
  let star = false, starOver = false, starN = 0, starT = 0, starMs = 0, newStar = false, starMed = 0, kbFoc = false;
  const STAR_GOAL = 20, STAR_GOLD = 40, STAR_SILVER = 60, STAR_NEED = 1, SB = {x:w/2 - 120, y:h - 58, w:240, h:36}, MED = ['None yet', 'Bronze', 'Silver', 'Gold'], MEDC = ['#EDE9D8', '#C98A5A', '#D8D3C4', '#F2C230'];
  const starOpen = () => rn('dn') >= STAR_NEED, medOf = ms => !ms ? 0 : ms <= STAR_GOLD*1000 ? 3 : ms <= STAR_SILVER*1000 ? 2 : 1, tfmt = ms => (Math.floor(ms/100)/10).toFixed(1) + ' s';
  // It never calls api.score, api.over, the stat or the Learning quiz, and it is never the saved game. A fall never ends it: it puts you back and adds 3 seconds.
  // ---- 46m (Games Polish, lap 5): MEDALS in five places (read from the records players already have: nothing new is stored), a Medals page and button, the Laurel costume for 6 medal points, Give up on the pause screen of a Star Catch or a Sky Dash ----
  const MDS = [{k:'s', n:'High Score', rec:'bs', u:'points', lim:[300, 1000, 2500]}, {k:'h', n:'High Climb', rec:'bh', u:'height', lim:[200, 500, 1000]}, {k:'d', n:'Sky Dash', rec:'db', u:'height in 60 seconds', lim:[100, 250, 400]}, {k:'y', n:'Daily Sky', rec:'yb', u:'height', lim:FLAGS.map(f => f[0])}, {k:'k', n:'Star Catch', rec:'kb', lo:1}];
  const LAUREL_NEED = 6, MB = {x:w/2 - 82, y:h - 242, w:164, h:36}, GB = {x:w/2 - 90, y:h/2 + 44, w:180, h:38};
  const mdOf = e => { const v = rn(e.rec); return e.lo ? medOf(v) : v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; }, mdT = () => MDS.map(mdOf), mPts = () => mdT().reduce((x, y) => x + y, 0);
  const laurelOpen = () => mPts() >= LAUREL_NEED;
  // ---- 48q (Games Polish, lap 6): SKY SIGHTS (eight drawn things far away in the sky of the climb, found by climbing past them: read from the best height, nothing new is stored, they pay nothing and touch nothing), a sixth card page, Give up asks twice ----
  const SG = [{k:'kite', n:'The Kite', at:60, x:372, bg:'#9FD8F5', s:.6, ox:0, oy:-13}, {k:'plane', n:'The Paper Plane', at:140, x:310, bg:'#9FD8F5', s:.72, ox:11, oy:0}, {k:'geese', n:'The Geese', at:250, x:120, bg:'#9FD8F5', s:.8, ox:0, oy:-2}, {k:'bow', n:'The Rainbow', at:380, x:240, bg:'#9FD8F5', s:.6, ox:0, oy:2},
    {k:'castle', n:'The Cloud Castle', at:560, x:336, bg:'#B9DDF2', s:.6, ox:0, oy:8}, {k:'lamps', n:'The Lanterns', at:850, x:130, bg:'#F4BA8C', s:.9, ox:0, oy:0}, {k:'lights', n:'The Northern Lights', at:1250, x:240, bg:'#3E4C8A', s:.4, ox:0, oy:0}, {k:'planet', n:'The Ringed Planet', at:1800, x:124, bg:'#27305E', s:.8, ox:0, oy:0}];
  const sgCount = H1 => { let n = 0; for (const e of SG) if (H1 >= e.at) n++; return n; };
  let sgN = sgCount(rn('bh')), newSg = 0, sgT = 0, sgI = -1, giveT = 0;   // sgN: the sights already found (an old best is never announced)
  const sgLine = () => !newSg ? '' : newSg > 1 ? newSg + ' new sky sights' : 'New sky sight: ' + SG[sgN - 1].n;
  const sgTrack = () => { const sn = sgCount(top); if (sn <= sgN) return; if (banT <= 0 && !banQ.length) banner('SKY SIGHT: ' + SG[sn - 1].n.toUpperCase(), true); else { if (p) pops.push({x:p.x < 150 ? w - 70 : 70, y:p.y - 56, t:1.2, s:'SKY SIGHT'}); A.tone(740, .09, 'triangle', .04); }   /* a busy banner line is left alone: the sight sparkles and is named on the end screen */ newSg += sn - sgN; sgN = sn; sgI = sn - 1; sgT = 1.6; saveRec(); };
  // Give up asks twice: the first press arms the button for 3 seconds, the second gives up
  const giveAsk = () => { if (st != 'play' || !paused || !(star || dash)) return false; if (giveT > 0) { giveT = 0; return giveUp(); } giveT = 3; A.tone(330, .07, 'triangle', .04); return false; };
  const puff = (G, x, y, s) => { G.fillStyle = '#FBF7EE'; G.beginPath(); G.moveTo(x - 22*s, y + 8*s); G.quadraticCurveTo(x - 31*s, y - 4*s, x - 14*s, y - 6*s); G.quadraticCurveTo(x - 8*s, y - 20*s, x + 6*s, y - 10*s); G.quadraticCurveTo(x + 24*s, y - 14*s, x + 22*s, y + 1*s); G.quadraticCurveTo(x + 29*s, y + 8*s, x + 18*s, y + 8*s); G.closePath(); G.fill(); outline(G, 2.5); };
  // one sight, drawn around 0,0 in the house style
  const sgAt = (G, k, tt) => { const wv = low() ? 0 : Math.sin(tt*3);
    if (k == 'kite') { G.strokeStyle = INK; G.lineWidth = 1.6; G.beginPath(); G.moveTo(0, 22); G.quadraticCurveTo(-10 + wv*3, 40, 4, 54); G.quadraticCurveTo(12, 62, 2 - wv*3, 72); G.stroke();
      for (const [bx, by] of [[-3, 40], [7, 58]]) { G.fillStyle = '#E8B33A'; G.beginPath(); G.moveTo(bx - 6, by - 3.5); G.lineTo(bx + 6, by + 3.5); G.lineTo(bx + 6, by - 3.5); G.lineTo(bx - 6, by + 3.5); G.closePath(); G.fill(); outline(G, 1.4); }
      G.fillStyle = '#E0563F'; G.beginPath(); G.moveTo(0, -26); G.lineTo(18, -4); G.lineTo(0, 22); G.lineTo(-18, -4); G.closePath(); G.fill();
      G.fillStyle = '#FBF7EE'; G.beginPath(); G.moveTo(0, -26); G.lineTo(18, -4); G.lineTo(0, -4); G.closePath(); G.fill(); G.beginPath(); G.moveTo(0, -4); G.lineTo(0, 22); G.lineTo(-18, -4); G.closePath(); G.fill();
      G.beginPath(); G.moveTo(0, -26); G.lineTo(18, -4); G.lineTo(0, 22); G.lineTo(-18, -4); G.closePath(); outline(G, 2.5); G.beginPath(); G.moveTo(0, -26); G.lineTo(0, 22); G.moveTo(-18, -4); G.lineTo(18, -4); outline(G, 1.5); }
    if (k == 'plane') { G.setLineDash([5, 6]); G.beginPath(); G.moveTo(-36, 1); G.quadraticCurveTo(-52, 11 + wv*2, -64, 2); outline(G, 1.6); G.setLineDash([]);
      G.fillStyle = '#FBF7EE'; G.beginPath(); G.moveTo(-30, -6); G.lineTo(30, -14); G.lineTo(-4, 16); G.lineTo(-8, 4); G.closePath(); G.fill(); outline(G, 2.5);
      G.fillStyle = '#C9D9E2'; G.beginPath(); G.moveTo(30, -14); G.lineTo(-8, 4); G.lineTo(-4, 16); G.closePath(); G.fill(); outline(G, 2); }
    if (k == 'geese') [[0, -10], [-20, 2], [20, 2], [-40, 14], [40, 14]].forEach(([bx, by], i) => { const fp = low() ? 0 : Math.sin(tt*6 + i)*3; G.beginPath(); G.moveTo(bx - 10, by - 2 + fp); G.quadraticCurveTo(bx - 5, by - 8, bx, by); G.quadraticCurveTo(bx + 5, by - 8, bx + 10, by - 2 + fp); G.strokeStyle = INK; G.lineWidth = 5.5; G.lineCap = 'round'; G.lineJoin = 'round'; G.stroke(); G.strokeStyle = '#FBF7EE'; G.lineWidth = 2.2; G.stroke(); G.lineCap = 'butt'; });
    if (k == 'bow') { ['#E0563F', '#E8B33A', '#7AAE68', '#8E79C2'].forEach((c0, i) => { G.strokeStyle = c0; G.lineWidth = 7.5; G.beginPath(); G.arc(0, 26, 60 - i*7, Math.PI, 0); G.stroke(); });
      G.beginPath(); G.arc(0, 26, 63.5, Math.PI, 0); outline(G, 2.5); G.beginPath(); G.arc(0, 26, 35.5, Math.PI, 0); outline(G, 2.5); for (const sd of [-1, 1]) puff(G, sd*50, 28, 1); }
    if (k == 'castle') { for (const [tx, tw, th] of [[-27, 16, 30], [11, 16, 30], [-10, 22, 44]]) { G.fillStyle = '#FBF7EE'; G.beginPath(); G.rect(tx, 14 - th, tw, th); G.fill(); outline(G, 2.5);
        G.fillStyle = '#8E79C2'; G.beginPath(); G.moveTo(tx - 3, 14 - th); G.lineTo(tx + tw/2, -2 - th); G.lineTo(tx + tw + 3, 14 - th); G.closePath(); G.fill(); outline(G, 2.5); }
      G.fillStyle = '#3E4C8A'; rr(G, -4, -4, 10, 22, 5); G.fill(); outline(G, 2);
      G.strokeStyle = INK; G.lineWidth = 2; G.beginPath(); G.moveTo(1, -46); G.lineTo(1, -60); G.stroke(); G.fillStyle = '#E0563F'; G.beginPath(); G.moveTo(1, -60); G.lineTo(14, -56 + wv); G.lineTo(1, -51); G.closePath(); G.fill(); outline(G, 1.6);
      puff(G, -24, 20, 1.1); puff(G, 24, 22, 1.2); puff(G, 0, 27, 1); }
    if (k == 'lamps') [[-26, 8, 1], [4, -14, 1.15], [30, 12, .85]].forEach(([lx, ly, s0], i) => { const bb = low() ? 0 : Math.sin(tt*1.6 + i*2)*3; G.save(); G.translate(lx, ly + bb); G.scale(s0, s0); G.fillStyle = '#E8823A'; G.beginPath(); G.moveTo(-9, -12); G.lineTo(9, -12); G.quadraticCurveTo(15, 0, 8, 13); G.lineTo(-8, 13); G.quadraticCurveTo(-15, 0, -9, -12); G.closePath(); G.fill(); outline(G, 2.5); G.fillStyle = '#F6E3A1'; G.beginPath(); G.ellipse(0, 3, 5, 7, 0, 0, TAU); G.fill(); G.fillStyle = INK; rr(G, -6, 12, 12, 4, 2); G.fill(); G.restore(); });
    if (k == 'lights') { const a0 = G.globalAlpha; ['#7FD6A8', '#A995D6', '#8FBF7A', '#7FD6A8', '#A995D6'].forEach((c0, i) => { const ox = -84 + i*42, hh = [34, 52, 44, 58, 36][i], sw = wv*3*(i % 2 ? -1 : 1); G.beginPath(); G.moveTo(ox - 17, -hh); G.quadraticCurveTo(ox, -hh - 12, ox + 17, -hh + 4); G.lineTo(ox + 13 + sw, 34); G.quadraticCurveTo(ox + sw, 46, ox - 13 + sw, 36); G.closePath(); G.globalAlpha = a0*.6; G.fillStyle = c0; G.fill(); G.globalAlpha = a0*.8; outline(G, 1.6); G.globalAlpha = a0*.5; G.strokeStyle = '#FBF7EE'; G.lineWidth = 2; G.beginPath(); G.moveTo(ox - 4, -hh + 8); G.lineTo(ox - 3 + sw, 26); G.stroke(); }); G.globalAlpha = a0; }
    if (k == 'planet') { G.fillStyle = '#E3B98A'; G.beginPath(); G.arc(0, 0, 24, 0, TAU); G.fill(); G.save(); G.beginPath(); G.arc(0, 0, 24, 0, TAU); G.clip(); G.fillStyle = '#C98A5A'; G.fillRect(-24, -9, 48, 6); G.fillRect(-24, 7, 48, 5); G.restore(); G.beginPath(); G.arc(0, 0, 24, 0, TAU); outline(G, 2.5);
      G.save(); G.rotate(-.35); G.beginPath(); G.ellipse(0, 0, 42, 9, 0, .1, Math.PI - .1); G.strokeStyle = INK; G.lineWidth = 7.5; G.lineCap = 'round'; G.stroke(); G.strokeStyle = '#F6E3A1'; G.lineWidth = 3.5; G.stroke(); G.restore(); G.lineCap = 'butt'; } };
  costume = coNow(); let md0 = mdT(), newMd = '', newMdN = 0, newMdT = 0, laurelNew = false;
  // the tiers are compared with the ones seen before (md0), so an old best is never announced; `say` puts a banner up during a climb
  const medCheck = say => { const T = mdT(); let got = 0; MDS.forEach((e, i) => { if (T[i] > md0[i]) { got++; newMd = MED[T[i]] + ' medal: ' + e.n; newMdT = Math.max(newMdT, T[i]); if (say) banner(MED[T[i]].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase(), true); } });
    if (!got) return 0; newMdN += got; const p0 = md0.reduce((x, y) => x + y, 0), p1 = T.reduce((x, y) => x + y, 0); md0 = T;
    if (p0 < LAUREL_NEED && p1 >= LAUREL_NEED) { REC.cs = 'laurel'; costume = 'laurel'; laurelNew = true; if (say) banner('NEW COSTUME: LAUREL', true); } saveRec(); return got; };
  const mdLine = () => !newMd ? '' : (newMdN > 1 ? newMdN + ' new medals' : 'New ' + newMd.charAt(0).toLowerCase() + newMd.slice(1)) + (laurelNew ? '  \u00b7  new costume: Laurel' : '');
  // Give up (only on the pause screen of a Star Catch or a Sky Dash): back to the start screen, nothing is counted
  const giveUp = () => { if (st != 'play' || !paused || !(star || dash)) return false; paused = false; cntT = 0; star = false; starOver = false; dash = false; dashOver = false; saveRec(); reset(); st = 'ready'; overT = .4; return true; };
  const beginStar = () => { if (helpOpen || overT > 0 || __skip || st == 'play' || st == 'quiz' || !starOpen()) return false; daily = false; dayOver = false; dash = false; dashOver = false; fresh(); plats.forEach((q, i) => { q.coin = i > 0 && Math.random() < .4; });
    chutes = 0; bestLine = 0; passed = true; star = true; starOver = false; starN = 0; starT = 0; starMs = 0; newStar = false; starMed = 0; paused = false; cntT = 0; trail.length = 0; st = 'play'; return true; };
  const endStar = () => { st = 'over'; starOver = true; overT = .7; paused = false; starMs = Math.max(1, Math.round(starT*1000)); const b0 = rn('kb'); newStar = b0 > 0 && starMs < b0; if (!b0 || starMs < b0) REC.kb = starMs;   /* a best time is only ever replaced by a lower one */ inc('kn'); starMed = medOf(starMs); medCheck(false); saveRec(); A.tone(520, .1, 'triangle', .05); A.tone(780, .16, 'triangle', .04); if (starMed == 3) A.tone(1040, .2, 'triangle', .04); };
  const starFall = () => { starT += 3; p.y = camY + h - 20; p.vy = jumpS*1.2; p.vx = 0; pops.push({x:Math.max(40, Math.min(w - 40, p.x)), y:p.y - 60, t:1, s:'+3 s'}); A.tone(200, .12, 'sawtooth', .04); };
  const hundred = () => { const m = Math.floor(top/100); if (m > hmark) { hmark = m; if (p) pops.push({x:p.x < 150 ? w - 64 : 64, y:p.y - 30, t:1, s:'HEIGHT ' + A.fmt(m*100)});   /* at the edge, out of the way of the coin pops */ A.tone(500 + Math.min(8, m)*40, .07, 'triangle', .035); } };
  const setPause = on => { if (st != 'play') return; on = !!on; if (on == paused) return; paused = on; giveT = 0; if (on) { dragX = null; pid = null; keys = {}; } else cntT = 1.5; };
  const hgt = () => p ? Math.max(0, Math.floor((h - 80 - p.y)/10)) : 0;
  const banQ = [], banner = (s, tone, now) => { if (banT > 0 && !now) { if (banQ.length < 3) banQ.push([s, tone]); return; } banTxt = s; banT = now ? 2.2 : 1.8; if (tone) { A.tone(660, .08, 'triangle', .05); A.tone(880, .12, 'triangle', .04); } };
  const BANDS = [[750, 'SUNSET SKY'], [1400, 'STARRY SKY']];   // names only: the sky changes colour, the game does not
  const runStart = () => { top = 0; springs = 0; saves = 0; chuteT = 0; banT = 0; banQ.length = 0; pops.length = 0; bestLine = rn('bh'); bs0 = rn('bs'); passed = false; newBest = false; newCo = ''; band = 0; mark = 0; hmark = 0; newMd = ''; newMdN = 0; newMdT = 0; laurelNew = false; newSg = 0; sgT = 0; };
  const onBounce = q => { if (q.kind == 's') { springs++; if (!dash && !daily && !star) inc('sp'); q.sq = .3; } else q.sq = .18; };
  const onBreak = q => { if (low()) return; for (let i = 0; i < 2; i++) parts.push({x:q.x + q.w*(i ? .72 : .22), y:q.y + 6, vx:(i ? 60 : -60), vy:-40, t:.7, plank:q.w*(i ? .5 : .4), rot:0, vr:(i ? 4 : -4)}); };
  const onCoin = q => { if (star) { starN++; inc('ks'); pops.push({x:q.x + q.w/2, y:q.y - 30, t:.9, s:starN + ' / ' + STAR_GOAL}); A.tone(520 + starN*22, .09, 'triangle', .04); if (!low()) for (let i = 0; i < 8; i++) { const a = i/8*TAU; parts.push({x:q.x + q.w/2, y:q.y - 22, vx:Math.cos(a)*110, vy:Math.sin(a)*110 - 40, t:.4, col:'#FBF7EE'}); } return; } if (dash) dashT += 1; else if (!daily) inc('c'); pops.push({x:q.x + q.w/2, y:q.y - 26, t:.8, s:dash ? '+1 s' : daily ? '+1' : '+25'}); if (!low()) for (let i = 0; i < 6; i++) { const a = i/6*TAU; parts.push({x:q.x + q.w/2, y:q.y - 22, vx:Math.cos(a)*90, vy:Math.sin(a)*90 - 40, t:.35, col:'#F6E3A1'}); } };
  const onChute = () => { saves++; inc('sv'); chuteT = 1.3; banner(chutes > 0 ? 'PARACHUTE!  ' + chutes + ' left' : 'PARACHUTE!  That was the last one', false, true); };
  // called every frame of play, after the score: maxima, height marks, the best line, sky names, costumes
  const track = () => { const H0 = hgt(); if (H0 > top) top = H0; up('bs', score); up('bh', top); up('bc', coins);
    if (!passed && bestLine >= 50 && top > bestLine) { passed = true; banner('NEW BEST HEIGHT', true); saveRec(); }
    if (band < BANDS.length && top >= BANDS[band][0]) { banner(BANDS[band][1], true); band++; }
    const m = Math.floor(top/500); if (m > mark) { mark = m; saveRec(); } hundred();
    const n = coCount(); if (n > coN) { coN = n; const e = CO[n - 1]; REC.cs = e.k; costume = e.k; newCo = e.n; banner('NEW COSTUME: ' + e.n.toUpperCase(), true); saveRec(); } medCheck(true);   /* 46m */ sgTrack();   /* 48q */ };
  const endRun = () => { st = 'over'; overT = .7; newBest = bs0 > 0 && score > bs0; best = Math.max(best, score); A.sfx('over'); stat(api,'bounceBest',score,'max'); inc('r'); saveRec(); api.over(score); };
  // 41d: a continued run counts 3, 2, 1 first; after a Sky Dash the same press dashes again
  const begin = () => { if (helpOpen || overT > 0) return; if (dashOver) { beginDash(); return; } if (dayOver) { beginDaily(); return; } if (starOver) { beginStar(); return; } const cont = __skip; dash = false; daily = false; star = false; reset(); st = 'play'; paused = false; cntT = cont ? 1.5 : 0; trail.length = 0; pend = null; badSnap = null; };

  // 48a: auto-jump on or off (one choice for Classic and Skyward, saved on this device)
  let jumpWant = 0, stand = null, autoBtn = null; const auto = () => A.bounceAuto(), setAuto = v => { A.bounceAuto(v); paintAuto(); A.sfx('blip'); }, paintAuto = () => { if (!autoBtn) { autoBtn = document.createElement('button'); autoBtn.type = 'button'; autoBtn.dataset.gp = 'autojump'; autoBtn.style.cssText = 'position:absolute;left:10px;top:10px;z-index:3;border:2.5px solid #121313;border-radius:999px;padding:7px 12px;font:800 12px ' + A.font + ';color:#121313;cursor:pointer'; autoBtn.onpointerdown = e => e.stopPropagation(); autoBtn.onclick = e => { e.stopPropagation(); setAuto(!auto()); autoBtn.blur(); }; wrap.appendChild(autoBtn); } autoBtn.textContent = 'Auto-jump: ' + (auto() ? 'on' : 'off') + (matchMedia('(pointer: coarse)').matches ? '' : ' (J)'); autoBtn.style.background = auto() ? '#D5F367' : '#F9BF01'; };
  const fresh = () => { stand = null; jumpWant = 0; p = {x:w/2, y:h-80, vx:0, vy:-560, face:1}; chutes = A.U('life'); const J = 1 + .05*A.U('spring'); jumpN = -580*J; jumpS = -980*J; plats = []; camY = 0; score = 0; coins = 0; parts = []; runStart();
    for (let i = 0; i < 12; i++) addPlat(h - 40 - i*50); plats[0].x = w/2 - 40; plats[0].kind = 'n'; };
  const reset = () => { if (__skip) { __skip = false; return; } fresh(); api.score(0); };
  // SKY DASH: the same sky and the same hopper, 60 seconds, no Parachutes and no question. It never calls api.score, api.over, the stat or the Learning quiz, and it is never the saved game.
  const beginDash = () => { if (helpOpen || overT > 0 || __skip || st == 'play' || st == 'quiz' || !dashOpen()) return false; daily = false; dayOver = false; star = false; starOver = false; fresh(); chutes = 0; bestLine = rn('db'); passed = false; dash = true; dashOver = false; dashT = DASH_T; d10 = false; newTr = ''; newDash = false; paused = false; cntT = 0; trail.length = 0; st = 'play'; return true; };
  const endDash = () => { st = 'over'; dashOver = true; overT = .7; paused = false; const b0 = rn('db'); newDash = b0 > 0 && top > b0; up('db', top); inc('dn'); const n = trCount(); if (n > trN) { trN = n; const e = TR[n - 1]; REC.tr = e.k; trailK = e.k; newTr = e.n; } medCheck(false); saveRec(); A.tone(520, .1, 'triangle', .05); A.tone(780, .16, 'triangle', .04); };
  const backToClimb = () => { if (helpOpen || overT > 0 || !(dashOver || dayOver || starOver)) return; dashOver = false; dash = false; dayOver = false; daily = false; starOver = false; star = false; reset(); st = 'ready'; };
  // DAILY SKY: one climb on today's sky. The platforms and coins come from the date, so they are the same for everyone; everyone jumps the plain height; a cracked plank is never the only way up.
  // It never calls api.score, api.over, the stat or the Learning quiz, and it is never the saved game.
  const beginDaily = () => { if (helpOpen || overT > 0 || __skip || st == 'play' || st == 'quiz' || !dayOpen()) return false; dash = false; dashOver = false; dayOver = false; star = false; starOver = false; daily = true; dDate = today(); dSeed = seedOf('bounce|' + dDate); fresh();
    for (let i = 1; i < plats.length; i++) if (plats[i].kind == 'b' && plats[i - 1].kind == 'b') plats[i].kind = 'n';
    chutes = 0; jumpN = -580; jumpS = -980; bestLine = dayBest(); passed = false; newDay = false; dflag = 0; paused = false; cntT = 0; trail.length = 0; st = 'play'; return true; };
  const dayRec = () => { if (REC.yd !== dDate) { REC.yd = dDate; REC.yt = 0; inc('yk'); } const b0 = rn('yt'); up('yt', top); up('yb', top); inc('yn'); saveRec(); return b0; };
  const endDaily = () => { st = 'over'; dayOver = true; overT = .7; paused = false; const b0 = dayRec(); newDay = b0 > 0 && top > b0; medCheck(false); A.tone(520, .1, 'triangle', .05); A.tone(780, .16, 'triangle', .04); };
  const trackDay = () => { const H0 = hgt(); if (H0 > top) top = H0; if (!passed && bestLine >= 50 && top > bestLine) { passed = true; banner('NEW BEST TODAY', true); } if (band < BANDS.length && top >= BANDS[band][0]) { banner(BANDS[band][1], true); band++; } hundred();
    const fn = flagN(top); if (fn > dflag) { dflag = fn; banner(FLAGS[fn - 1][1].toUpperCase() + ' FLAG', true); } };
  // the next platform of a Daily Sky: the gap comes from the platform's own height (not from the camera), and the next solid platform is never out of reach
  const addDay = () => { const my = Math.min(...plats.map(q => q.y)), sy = Math.min(...plats.filter(q => q.kind != 'b').map(q => q.y)); let y = my - (46 + drnd()*22 + Math.min(30, Math.max(0, -my)/500)); const far = y < sy - REACH; if (far) y = sy - REACH;
    addPlat(y); const q = plats[plats.length - 1]; if (far) { if (q.kind == 'b') q.kind = 'n'; for (const o of plats) if (o !== q && Math.abs(o.y - q.y) < 20 && q.x < o.x + o.w + 12 && q.x + q.w > o.x - 12) q.x = o.x + o.w + 40 + q.w > w - 20 ? Math.max(20, o.x - q.w - 40) : o.x + o.w + 40; } };
  const trackDash = () => { const H0 = hgt(); if (H0 > top) top = H0; if (!passed && bestLine >= 50 && top > bestLine) { passed = true; banner('NEW BEST DASH', true); } if (band < BANDS.length && top >= BANDS[band][0]) { banner(BANDS[band][1], true); band++; }
    if (!d10 && dashT <= 10) { d10 = true; banner('10 SECONDS LEFT', true, true); } };
  const dashFall = () => { dashT -= 3; p.y = camY + h - 20; p.vy = jumpS*1.2; p.vx = 0; pops.push({x:Math.max(40, Math.min(w - 40, p.x)), y:p.y - 60, t:1, s:'-3 s'}); A.tone(200, .12, 'sawtooth', .04); };
  const addPlat = y => { const lvl = Math.max(0, -y)/1500, r = rnd(); const kind = r < Math.min(.25, .05+lvl*.04) ? 'm' : r < Math.min(.4, .1+lvl*.05) ? 'b' : r < .5 ? 's' : 'n';
    plats.push({x: 20 + rnd()*(w-120), y, w: Math.max(52, 84 - lvl*6), kind, vx: kind=='m' ? (60+lvl*20)*(rnd()<.5?-1:1) : 0, broke:false, coin: rnd() < .18}); };
  const offK = A.keys(e => { if (e.type == 'keydown') { keys[e.key] = true; if (e.key.length == 1) keys[e.key.toLowerCase()] = true;   /* 41d: A and D work with Caps Lock on */
    if (e.repeat) return;   /* a held key never starts, pauses or goes on */ const sp = e.key == ' ' || e.key == 'Enter'; if ((e.key == 'j' || e.key == 'J') && (st != 'play' || paused) && st != 'quiz' && !helpOpen) { setAuto(!auto()); return; }
    if (st == 'play') { if ((e.key == 'p' || e.key == 'P') && !auto()) { setPause(!paused); return; } if (e.key == ' ' && !paused && !auto()) { jumpWant = .16; return; } if (e.key == ' ') setPause(!paused); else if (paused && e.key == 'Enter') setPause(false); else if (paused && (e.key == 'g' || e.key == 'G') && !e.ctrlKey && !e.metaKey && !e.altKey) giveAsk();   /* 48q: twice */   /* 46m: read inside this game only, on the pause screen of a side game */ return; }
    if (st != 'quiz') { if (sp) begin(); else if ((e.key == 'x' || e.key == 'X') && !helpOpen && !__skip) { if (dashOver) backToClimb(); else beginDash(); } else if ((e.key == 'c' || e.key == 'C') && !helpOpen && !__skip) { if (dayOver) backToClimb(); else beginDaily(); } else if ((e.key == 'v' || e.key == 'V') && !helpOpen && !__skip) { if (starOver) backToClimb(); else beginStar(); } else if ((e.key == 'h' || e.key == 'H') && !helpOpen) openHelp(0);   /* 44z: V is the Star Catch, H the card */ } } });
  const ku = e => { keys[e.key] = false; if (e.key.length == 1) keys[e.key.toLowerCase()] = keys[e.key.toUpperCase()] = false; }; window.addEventListener('keyup', ku);
  c.addEventListener('pointerdown', e => { if (st == 'quiz' || helpOpen) return; const q = pt(c, e, w, h), inB = R => q.x >= R.x && q.x <= R.x + R.w && q.y >= R.y && q.y <= R.y + R.h;
    if (st != 'play') { if (inB(HB)) { openHelp(0); return; } if (inB(MB)) { openHelp(4); return; } if (!__skip && inB(DB)) { if (dashOver) backToClimb(); else beginDash(); return; } if (!__skip && inB(YB)) { if (dayOver) backToClimb(); else beginDaily(); return; } if (!__skip && inB(SB)) { if (starOver) backToClimb(); else beginStar(); return; } begin(); return; }
    if (paused) { if ((star || dash) && inB(GB)) { giveAsk(); return; } setPause(false); return; } if (Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 6) { setPause(true); return; }
    if (!auto()) jumpWant = .16;   /* 48a: every tap is a jump when auto-jump is off */
    if (pid != null && e.pointerId != pid) return;   /* 41d: one finger steers; a second finger does not take over and lifting it changes nothing */
    pid = e.pointerId; try { c.setPointerCapture(pid); } catch(_) {} dragX = q.x; });
  c.addEventListener('pointermove', e => { if (dragX != null && e.pointerId == pid) dragX = pt(c, e, w, h).x; });
  const upP = e => { if (e && e.pointerId != pid) return; dragX = null; pid = null; }; c.addEventListener('pointerup', upP); c.addEventListener('pointercancel', upP);
  const onBlur = () => { keys = {}; dragX = null; pid = null; if (st == 'play') setPause(true); }; window.addEventListener('blur', onBlur);
  const onVis = () => { if (document.hidden) onBlur(); }; document.addEventListener('visibilitychange', onVis);   /* 42y: a phone that switches apps hides the page without a blur */

  // ---- drawing ----
  const mixC = (a, b, k) => 'rgb(' + Math.round(a[0] + (b[0]-a[0])*k) + ',' + Math.round(a[1] + (b[1]-a[1])*k) + ',' + Math.round(a[2] + (b[2]-a[2])*k) + ')';
  const SKY = [[0, [100,205,245], [191,230,255]], [450, [100,205,245], [191,230,255]], [950, [92,112,181], [244,186,140]], [1600, [20,32,74], [58,42,106]]];
  const outline = (G, lw) => { G.strokeStyle = INK; G.lineWidth = lw || 2.5; G.lineJoin = 'round'; G.stroke(); };
  // one platform, in the house style. The top edge (q.y) is where the hopper lands, exactly as before.
  const platAt = (G, q, tt) => { const dip = q.sq > 0 ? Math.sin(Math.min(1, q.sq/.18)*Math.PI)*2.5 : 0, x = q.x, y = q.y + dip, W = q.w;
    G.fillStyle = 'rgba(43,42,38,.16)'; rr(G, x + 3, y + 5, W, 12, 6); G.fill();
    if (q.kind == 'm') { const fl = low() ? 0 : Math.sin(tt*9 + q.y)*3; G.fillStyle = '#CFC3EC'; for (const s of [-1, 1]) { const ex = s < 0 ? x + 3 : x + W - 3; G.beginPath(); G.moveTo(ex, y + 3); G.lineTo(ex + s*13, y - 4 + fl); G.lineTo(ex + s*9, y + 9); G.closePath(); G.fill(); outline(G, 2); } }
    G.fillStyle = q.kind == 's' ? '#E8B33A' : q.kind == 'm' ? '#A995D6' : q.kind == 'b' ? '#C9A77A' : '#FBF7EE'; rr(G, x, y, W, 12, 6); G.fill();
    G.save(); rr(G, x, y, W, 12, 6); G.clip(); G.fillStyle = q.kind == 's' ? '#C9922A' : q.kind == 'm' ? '#8E79C2' : q.kind == 'b' ? '#AD8A5C' : '#D9E6EC'; G.fillRect(x, y + 8, W, 4); G.restore();
    rr(G, x, y, W, 12, 6); outline(G);
    if (q.kind == 'b') { G.beginPath(); G.moveTo(x + W*.42, y + 1); G.lineTo(x + W*.5, y + 5); G.lineTo(x + W*.44, y + 8); G.lineTo(x + W*.52, y + 11); outline(G, 2); G.beginPath(); G.moveTo(x + W*.78, y + 1); G.lineTo(x + W*.74, y + 6); outline(G, 1.5); }
    if (q.kind == 's') { const sq = q.sq > 0 ? 1 - Math.sin(Math.min(1, q.sq/.3)*Math.PI)*.55 : 1, cx = x + W/2, hh = 11*sq; G.beginPath(); for (let k = 0; k <= 4; k++) G.lineTo(cx + (k % 2 ? 6 : -6), y - k*hh/4); G.strokeStyle = INK; G.lineWidth = 4.5; G.lineJoin = 'round'; G.lineCap = 'round'; G.stroke(); G.strokeStyle = '#D8D3C4'; G.lineWidth = 2; G.stroke(); G.lineCap = 'butt';
      G.fillStyle = '#E0563F'; rr(G, cx - 10, y - hh - 5, 20, 6, 3); G.fill(); outline(G, 2); } };
  const coinAt = (G, x, y) => { G.fillStyle = '#F2C230'; G.beginPath(); G.arc(x, y, 7.5, 0, TAU); G.fill(); outline(G, 2); G.strokeStyle = '#FBE9A6'; G.lineWidth = 2; G.beginPath(); G.arc(x, y, 3.6, 0, TAU); G.stroke(); };
  const canopy = (G, x, y, s) => { G.fillStyle = '#E0563F'; G.beginPath(); G.arc(x, y, 12*s, Math.PI, 0); G.closePath(); G.fill(); outline(G, 2); G.fillStyle = '#FBF7EE'; G.beginPath(); G.moveTo(x - 4*s, y); G.quadraticCurveTo(x, y - 20*s, x + 4*s, y); G.closePath(); G.fill(); outline(G, 1.5);
    G.strokeStyle = INK; G.lineWidth = 1.5; G.beginPath(); G.moveTo(x - 12*s, y); G.lineTo(x - 3*s, y + 11*s); G.moveTo(x + 12*s, y); G.lineTo(x + 3*s, y + 11*s); G.moveTo(x, y); G.lineTo(x, y + 11*s); G.stroke(); };
  // 42y: a hot-air balloon far away in the day sky, and the little sun of the Daily Sky
  const balloonAt = (G, x, y, s, col, col2) => { G.save(); G.translate(x, y); G.scale(s, s); G.strokeStyle = INK; G.lineWidth = 1.6; G.beginPath(); G.moveTo(-13, 14); G.lineTo(-5, 31); G.moveTo(13, 14); G.lineTo(5, 31); G.stroke();
    G.fillStyle = col; G.beginPath(); G.moveTo(0, -24); G.bezierCurveTo(26, -24, 26, 6, 8, 22); G.lineTo(-8, 22); G.bezierCurveTo(-26, 6, -26, -24, 0, -24); G.closePath(); G.fill();
    G.fillStyle = col2; G.beginPath(); G.moveTo(0, -24); G.bezierCurveTo(9, -22, 9, 8, 4, 22); G.lineTo(-4, 22); G.bezierCurveTo(-9, 8, -9, -22, 0, -24); G.closePath(); G.fill();
    G.beginPath(); G.moveTo(0, -24); G.bezierCurveTo(26, -24, 26, 6, 8, 22); G.lineTo(-8, 22); G.bezierCurveTo(-26, 6, -26, -24, 0, -24); G.closePath(); outline(G, 2.5);
    G.fillStyle = '#C9A77A'; rr(G, -7, 31, 14, 10, 3); G.fill(); outline(G, 2); G.restore(); };
  const sunAt = (G, x, y, r) => { G.strokeStyle = INK; G.lineWidth = Math.max(1.5, r*.22); G.lineCap = 'round'; G.beginPath(); for (let i = 0; i < 8; i++) { const a = i*Math.PI/4; G.moveTo(x + Math.cos(a)*r*1.35, y + Math.sin(a)*r*1.35); G.lineTo(x + Math.cos(a)*r*1.8, y + Math.sin(a)*r*1.8); } G.stroke(); G.lineCap = 'butt'; G.fillStyle = '#F2C230'; G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); outline(G, Math.max(1.5, r*.22)); };
  const flagAt = (G, x, y, col, s, lit) => { G.save(); G.translate(x, y); G.scale(s, s); G.strokeStyle = INK; G.lineWidth = 3; G.lineCap = 'round'; G.beginPath(); G.moveTo(0, 0); G.lineTo(0, -34); G.stroke(); G.lineCap = 'butt';
    G.fillStyle = lit ? col : '#EDE9D8'; G.beginPath(); G.moveTo(0, -34); G.lineTo(-22, -27); G.lineTo(0, -19); G.closePath(); G.fill(); outline(G, 2); G.fillStyle = lit ? '#FBF7EE' : '#D8D3C4'; G.beginPath(); G.arc(0, -36, 3, 0, TAU); G.fill(); outline(G, 1.6); G.restore(); };
  // 44z: the star of the Star Catch, a medal, and a comet far away
  const starAt = (G, x, y, r) => { G.fillStyle = '#F2C230'; star5(G, x, y, r); G.fill(); outline(G, 2); G.fillStyle = '#FBE9A6'; star5(G, x, y, r*.42); G.fill(); };
  const medalAt = (G, x, y, r, col) => { G.fillStyle = '#E0563F'; for (const s of [-1, 1]) { G.beginPath(); G.moveTo(x + s*r*.15, y + r*.5); G.lineTo(x + s*r*.95, y + r*1.9); G.lineTo(x + s*r*.45, y + r*1.65); G.lineTo(x + s*r*.2, y + r*2.05); G.lineTo(x - s*r*.25, y + r*.7); G.closePath(); G.fill(); outline(G, Math.max(1.5, r*.1)); }
    G.fillStyle = col; G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); outline(G, Math.max(1.5, r*.12)); G.fillStyle = '#FBF7EE'; star5(G, x, y, r*.58); G.fill(); outline(G, Math.max(1, r*.07)); };
  const medalSlot = (G, x, y, r, m) => { if (m > 0) { medalAt(G, x, y, r, MEDC[m]); return; } G.save(); G.setLineDash([r*.45, r*.4]); G.strokeStyle = INK; G.globalAlpha *= .55; G.lineWidth = Math.max(1.5, r*.12); G.beginPath(); G.arc(x, y, r, 0, TAU); G.stroke(); G.restore(); };   /* 46m: m 0 is an empty place */
  const cometAt = (G, x, y, k) => { G.globalAlpha = .85*k; G.fillStyle = '#FBF7EE'; G.beginPath(); G.moveTo(x, y - 4); G.lineTo(x + 58, y - 30); G.lineTo(x + 3, y + 4); G.closePath(); G.fill(); outline(G, 1.5); G.fillStyle = '#F6E3A1'; star5(G, x, y, 7); G.fill(); outline(G, 1.8); G.globalAlpha = 1; };
  const BAL = [[108, 170, '#E0563F', '#FBF7EE', 1], [384, 420, '#E8B33A', '#E0563F', .8], [150, 690, '#8E79C2', '#F6E3A1', .9]];   // x, height, two colours, size
  const star5 = (G, x, y, r) => { G.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*.45 : r; G.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } G.closePath(); };
  // 41d: one dab of a trail (leaf, four-point spark, star), in the house style
  const trailAt = (G, k, x, y, a, s) => { G.save(); G.translate(x, y); G.rotate(a); G.scale(s, s);
    if (k == 'leaf') { G.fillStyle = '#7AAE68'; G.beginPath(); G.moveTo(-7, 0); G.quadraticCurveTo(0, -7, 7, 0); G.quadraticCurveTo(0, 7, -7, 0); G.closePath(); G.fill(); outline(G, 1.6); G.beginPath(); G.moveTo(-4, 0); G.lineTo(4, 0); outline(G, 1); }
    if (k == 'spark') { G.fillStyle = '#F2C230'; G.beginPath(); for (let i = 0; i < 8; i++) { const a2 = i*Math.PI/4, r2 = i % 2 ? 2.2 : 7; G.lineTo(Math.cos(a2)*r2, Math.sin(a2)*r2); } G.closePath(); G.fill(); outline(G, 1.6); }
    if (k == 'star') { G.fillStyle = '#FBF7EE'; star5(G, 0, 0, 6.5); G.fill(); outline(G, 1.6); }
    G.restore(); };
  // the costume is drawn over the hopper (facing right; the caller flips it)
  const costumeAt = (G, k, tt) => { const fl = low() ? 0 : Math.sin(tt*10)*2.5;
    if (k == 'scarf') { G.fillStyle = '#E0563F'; G.beginPath(); G.moveTo(-12, 1); G.lineTo(-27, 2 + fl); G.lineTo(-25, 9 + fl); G.lineTo(-12, 6); G.closePath(); G.fill(); outline(G, 2); rr(G, -14.5, 0, 29, 6, 3); G.fill(); outline(G, 2); }
    if (k == 'cap') { G.fillStyle = '#8D5B1D'; G.beginPath(); G.moveTo(-14, -11); G.quadraticCurveTo(0, -30, 14, -11); G.closePath(); G.fill(); outline(G, 2); G.strokeStyle = INK; G.lineWidth = 1.2; G.beginPath(); G.moveTo(-7, -14); G.lineTo(-3, -19); G.moveTo(1, -13.5); G.lineTo(4, -19); G.moveTo(8, -14); G.lineTo(9, -16.5); G.stroke(); G.lineWidth = 3; G.beginPath(); G.moveTo(0, -20); G.lineTo(2, -26); G.stroke(); }
    if (k == 'laurel') { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { G.save(); G.translate(s*(14 - i*4.6), -11 - i*3.6); G.rotate(s*(-.35 - i*.4)); G.fillStyle = i % 2 ? '#8FBF7A' : '#5E9A52'; G.beginPath(); G.moveTo(0, 3); G.quadraticCurveTo(-5.5, -3, 0, -10); G.quadraticCurveTo(5.5, -3, 0, 3); G.closePath(); G.fill(); outline(G, 1.6); G.restore(); } G.fillStyle = '#F2C230'; G.beginPath(); G.arc(0, -22, 3, 0, TAU); G.fill(); outline(G, 1.5); }   /* 46m */
    if (k == 'cape') { G.fillStyle = '#3E4C8A'; G.beginPath(); G.moveTo(-11, -4); G.lineTo(-30, 2 + fl); G.lineTo(-28, 16 + fl); G.lineTo(-12, 10); G.closePath(); G.fill(); outline(G, 2); G.fillStyle = '#F2C230'; star5(G, -21, 6 + fl*.7, 4.5); G.fill(); rr(G, -14.5, -4, 29, 5, 2.5); G.fill(); outline(G, 2); } };
  const hopperAt = (G) => { G.fillStyle = '#00B451'; rr(G, -14, -16, 28, 30, 12); G.fill(); G.fillStyle = '#D5F367'; rr(G, -9, -2, 18, 12, 6); G.fill();
      G.fillStyle = '#fff'; G.beginPath(); G.arc(-4, -7, 5, 0, TAU); G.arc(7, -7, 5, 0, TAU); G.fill(); G.fillStyle = '#121313'; G.beginPath(); G.arc(-2.5, -7, 2.4, 0, TAU); G.arc(8.5, -7, 2.4, 0, TAU); G.fill(); };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(1,62,48,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px '+A.font; const y0 = h/2 - 60 - lines.length*11; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*23));
    g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 18); g.fill(); outline(g, 2.5); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'How to play' + (TOUCH ? '' : ' (H)'), w/2, HB.y + 23);
    { const ms = 'Medals  ' + mPts() + ' / ' + MDS.length*3, bm = Math.max(...mdT()); g.fillStyle = newMd ? '#F6E3A1' : '#FBF7EE'; rr(g, MB.x, MB.y, MB.w, MB.h, 18); g.fill(); outline(g, 2.5); g.font = '700 15px '+A.font; const mw = g.measureText(ms).width; medalSlot(g, w/2 - mw/2 - 6, MB.y + 13, 7, newMd ? newMdT : bm); g.fillStyle = '#015640'; g.textAlign = 'center'; A.FT(g, ms, w/2 + 10, MB.y + 23); }   /* 46m */
    if (!__skip) { const op = dashOver || dashOpen(); g.globalAlpha = op ? 1 : .6; g.fillStyle = op ? '#F6E3A1' : '#EDE9D8'; rr(g, DB.x, DB.y, DB.w, DB.h, 18); g.fill(); outline(g, 2.5); g.fillStyle = INK; g.font = '700 14px '+A.font; A.FT(g, dashOver ? 'Back to the climb' + (TOUCH ? '' : ' (X)') : op ? 'Sky Dash: 60 seconds' + (TOUCH ? '' : ' (X)') : 'Sky Dash opens at height ' + DASH_NEED, w/2, DB.y + 23); g.globalAlpha = 1;
      const oy = dayOver || dayOpen(); g.globalAlpha = oy ? 1 : .6; g.fillStyle = oy ? '#CFE9F7' : '#EDE9D8'; rr(g, YB.x, YB.y, YB.w, YB.h, 18); g.fill(); outline(g, 2.5); g.fillStyle = INK; g.font = '700 14px '+A.font; const ys = dayOver ? 'Back to the climb' + (TOUCH ? '' : ' (C)') : oy ? 'Daily Sky' + (TOUCH ? '' : ' (C)') : 'Daily Sky opens at height ' + DAY_NEED; if (oy && !dayOver) sunAt(g, w/2 - g.measureText(ys).width/2 - 14, YB.y + 18, 5); g.fillStyle = INK; A.FT(g, ys, w/2 + (oy && !dayOver ? 8 : 0), YB.y + 23); g.globalAlpha = 1;
      const os = starOver || starOpen(); g.globalAlpha = os ? 1 : .6; g.fillStyle = os ? '#D9D2F0' : '#EDE9D8'; rr(g, SB.x, SB.y, SB.w, SB.h, 18); g.fill(); outline(g, 2.5); g.font = '700 14px '+A.font; const ss = starOver ? 'Back to the climb' + (TOUCH ? '' : ' (V)') : os ? 'Star Catch' + (TOUCH ? '' : ' (V)') : 'Star Catch opens after a Sky Dash'; if (os && !starOver) starAt(g, w/2 - g.measureText(ss).width/2 - 14, SB.y + 18, 8); g.fillStyle = INK; A.FT(g, ss, w/2 + (os && !starOver ? 8 : 0), SB.y + 23); g.globalAlpha = 1; } };
  const draw = () => { const H0 = Math.max(0, -camY/10) + (star ? 1600 : 0)   /* 44z: the Star Catch is always under the starry sky */, nightK = Math.max(0, Math.min(1, (H0 - 950)/650)); let si = 0; while (si < SKY.length - 2 && H0 > SKY[si + 1][0]) si++; const sa = SKY[si], sb = SKY[si + 1], sk = Math.max(0, Math.min(1, (H0 - sa[0])/(sb[0] - sa[0])));
    const sky = g.createLinearGradient(0,0,0,h); sky.addColorStop(0, mixC(sa[1], sb[1], sk)); sky.addColorStop(1, mixC(sa[2], sb[2], sk)); g.fillStyle = sky; g.fillRect(0,0,w,h);
    if (nightK > 0) { g.globalAlpha = nightK; g.fillStyle = '#F6E3A1'; g.beginPath(); g.arc(w - 70, 78, 24, 0, TAU); g.fill(); outline(g, 2.5); g.fillStyle = '#E4CC7E'; g.beginPath(); g.arc(w - 78, 72, 5, 0, TAU); g.arc(w - 62, 86, 3.5, 0, TAU); g.fill();
      for (let i = 0; i < 16; i++) { const yy = (((i*97 - camY*.12) % (h + 40)) + h + 40) % (h + 40) - 20, tw = low() ? .8 : .55 + .45*Math.sin(t*2.2 + i*1.7); g.globalAlpha = nightK*tw; g.fillStyle = '#FBF7EE'; g.fillRect((i*131 + 40) % w, yy, i % 3 ? 2 : 3, i % 3 ? 2 : 3); } g.globalAlpha = 1; }
    if (nightK < 1) { g.fillStyle = 'rgba(255,255,255,' + (.42*(1 - nightK)).toFixed(3) + ')'; for (let i = 0; i < 7; i++) { const yy = (((i*97 - camY*.2) % (h + 80)) + h + 80) % (h + 80) - 40, xx = (i*131) % w; g.beginPath(); g.ellipse(xx, yy, 40, 12, 0, 0, TAU); g.ellipse(xx - 20, yy - 8, 20, 11, 0, 0, TAU); g.ellipse(xx + 16, yy - 11, 24, 14, 0, 0, TAU); g.fill(); } }
    if (nightK < 1) { for (const [bx, bh, c1, c2, bs] of BAL) { const yy = h*.42 - (bh*10 + camY)*.4; if (yy < -70 || yy > h + 70) continue; g.globalAlpha = .8*(1 - nightK); balloonAt(g, bx + (low() ? 0 : Math.sin(t*.35 + bh)*10), yy, bs, c1, c2); } g.globalAlpha = 1; }
    if (!dash && !daily && !star) SG.forEach((e, i) => { const yy = h*.42 - (e.at*10 + camY)*.4; if (yy < -100 || yy > h + 100) return;   /* 48q: the sky sights of the climb, far away like the balloons */
      g.save(); g.translate(e.x + (low() || i == 3 || i == 4 || i > 5 ? 0 : Math.sin(t*.4 + i*2)*9), yy); g.globalAlpha = .92; sgAt(g, e.k, t);
      if (i == sgI && sgT > 0 && !low()) { const kk = 1 - sgT/1.6; g.globalAlpha = Math.min(1, sgT*1.6); g.fillStyle = '#F6E3A1'; for (let j = 0; j < 8; j++) { const a = j*Math.PI/4 + kk; star5(g, Math.cos(a)*(34 + kk*46), Math.sin(a)*(34 + kk*46), 6); g.fill(); outline(g, 1.5); } } g.restore(); g.globalAlpha = 1; });
    if (star && !low()) { const ck = Math.floor(t/3.5), ct = (t - ck*3.5)/1.1; if (ct < 1) cometAt(g, 150 + (ck*137 % 250) - ct*190, 70 + (ck*59 % 150) + ct*90, Math.sin(ct*Math.PI)); }
    g.save(); g.translate(0, -camY);
    if (camY > -260) {   // the meadow you start from
      g.fillStyle = '#8FBF7A'; g.beginPath(); g.ellipse(90, h + 24, 190, 62, 0, 0, TAU); g.fill(); outline(g); g.fillStyle = '#7AAE68'; g.beginPath(); g.ellipse(380, h + 30, 210, 58, 0, 0, TAU); g.fill(); outline(g);
      for (const [px, py, s] of [[52, h - 34, 1], [428, h - 24, .8]]) { g.fillStyle = '#8D5B1D'; g.fillRect(px - 2.5*s, py + 22*s, 5*s, 9*s); g.fillStyle = '#3F8F5B'; g.beginPath(); g.moveTo(px, py - 14*s); g.lineTo(px + 13*s, py + 24*s); g.lineTo(px - 13*s, py + 24*s); g.closePath(); g.fill(); outline(g, 2); } }
    // height marks every 100, and the line of your best height
    g.font = '700 11px '+A.font; g.textAlign = 'left';
    for (let k = Math.max(1, Math.ceil((h - 80 - (camY + h))/1000)); k <= (h - 80 - camY)/1000; k++) { const yy = h - 80 - k*1000; g.fillStyle = nightK > .5 ? 'rgba(251,247,238,.45)' : 'rgba(43,42,38,.3)'; g.fillRect(0, yy, 26, 2); A.FT(g, String(k*100), 6, yy - 4); }
    if (bestLine >= 50) { const yy = h - 80 - bestLine*10; if (yy > camY - 20 && yy < camY + h + 20) { g.fillStyle = '#F2C230'; for (let x = 0; x < w; x += 18) g.fillRect(x, yy, 10, 2.5); g.textAlign = 'right'; g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; const bl = daily ? "TODAY'S BEST" : 'YOUR BEST HEIGHT'; g.strokeText(bl, w - 10, yy - 5); A.FT(g, bl, w - 10, yy - 5); } }
    if (daily) FLAGS.forEach(([fh, fnm, fc], i) => { const yy = h - 80 - fh*10; if (yy < camY - 20 || yy > camY + h + 50) return; g.fillStyle = nightK > .5 ? 'rgba(251,247,238,.5)' : 'rgba(43,42,38,.35)'; for (let x = w - 96; x < w - 30; x += 12) g.fillRect(x, yy, 7, 2); flagAt(g, w - 22, yy, fc, 1, true); g.font = '700 10px '+A.font; g.textAlign = 'right'; g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(fnm.toUpperCase(), w - 30, yy + 13); g.fillStyle = '#FBF7EE'; A.FT(g, fnm.toUpperCase(), w - 30, yy + 13); });
    for (const q of plats) { if (q.broke) continue; platAt(g, q, t);
      if (q.coin) { if (star) starAt(g, q.x + q.w/2, q.y - 23 + Math.sin(t*4 + q.x)*3, 10.5); else coinAt(g, q.x + q.w/2, q.y - 22 + Math.sin(t*4 + q.x)*3); } }
    for (const q of parts) { g.globalAlpha = Math.min(1, q.t*2); if (q.plank) { g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.fillStyle = '#C9A77A'; rr(g, -q.plank/2, -6, q.plank, 12, 4); g.fill(); outline(g, 2); g.restore(); } else { g.fillStyle = q.col; g.fillRect(q.x, q.y, 3, 3); } } g.globalAlpha = 1;
    if (trail.length) { for (const q of trail) { g.globalAlpha = Math.min(1, q.t*2.5); trailAt(g, trailK, q.x, q.y, q.r, .55 + q.t*.8); } g.globalAlpha = 1; }
    if (p) { g.save(); g.translate(p.x, p.y); if (chuteT > 0) { g.globalAlpha = Math.min(1, chuteT*3); canopy(g, 0, -36, 1.5); g.globalAlpha = 1; } g.scale(p.face, 1); const sq = Math.max(.8, Math.min(1.2, 1 - p.vy/3000));
      g.scale(1/sq, sq); A.charAnim(g, 0, 0, {seed:14, box:[-20, -22, 40, 40], feet:14}, performance.now()/1000, hopperAt);   /* ART 5 */
      if (costume != 'none') costumeAt(g, costume, t); g.restore(); }
    g.font = '800 14px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round';
    for (const q of pops) { g.globalAlpha = Math.min(1, q.t*3); g.lineWidth = 3.5; g.strokeStyle = INK; g.strokeText(q.s, q.x, q.y); g.fillStyle = '#F6E3A1'; A.FT(g, q.s, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // HUD: score, coins, parachutes left
    if (star) { const s0 = 'STAR CATCH  \u00b7  ' + starN + ' / ' + STAR_GOAL + '  \u00b7  ' + tfmt((st == 'over' ? starMs/1000 : starT)*1000); g.font = '700 18px '+A.font; g.textAlign = 'left'; const tw = g.measureText(s0).width; g.fillStyle = 'rgba(251,247,238,.86)'; rr(g, 6, 6, tw + 44, 28, 14); g.fill(); outline(g, 2); starAt(g, 23, 20, 8); g.fillStyle = INK; A.FT(g, s0, 40, 26); }
    else if (dash) { const tl = Math.max(0, dashT), s0 = 'DASH  ' + Math.ceil(tl) + ' s  \u00b7  height ' + A.fmt(top); g.font = '700 18px '+A.font; g.textAlign = 'left'; const tw = g.measureText(s0).width; g.fillStyle = 'rgba(251,247,238,.86)'; rr(g, 6, 6, tw + 16, 28, 14); g.fill(); outline(g, 2); g.fillStyle = INK; A.FT(g, s0, 14, 26);
      const red = tl <= 10 && (low() || Math.sin(t*10) > 0); g.fillStyle = 'rgba(251,247,238,.86)'; rr(g, 6, 40, 150, 10, 5); g.fill(); g.fillStyle = red ? '#E0563F' : '#E8B33A'; rr(g, 6, 40, Math.max(10, 150*Math.min(1, tl/DASH_T)), 10, 5); g.fill(); rr(g, 6, 40, 150, 10, 5); outline(g, 2); }
    else if (daily) { const s0 = 'DAILY SKY  \u00b7  height ' + A.fmt(top); g.font = '700 18px '+A.font; g.textAlign = 'left'; const tw = g.measureText(s0).width; g.fillStyle = 'rgba(251,247,238,.86)'; rr(g, 6, 6, tw + 44, 28, 14); g.fill(); outline(g, 2); sunAt(g, 23, 20, 5.5); g.fillStyle = INK; A.FT(g, s0, 40, 26); }
    else { g.fillStyle = 'rgba(251,247,238,.86)'; g.font = '700 18px '+A.font; g.textAlign = 'left'; { const s0 = A.fmt(score)+'  ·  ', tw = g.measureText(s0 + '     ' + coins).width; rr(g, 6, 6, tw + 14, 28, 14); g.fill(); outline(g, 2); g.fillStyle = INK; A.FT(g, s0+'     '+coins, 13, 26); coinAt(g, 13 + g.measureText(s0).width + 9, 20); } }
    for (let i = 0; i < Math.min(chutes, 6); i++) canopy(g, w - 22 - i*26, 24, .8);
    if (st == 'play' && !paused) { g.fillStyle = 'rgba(251,247,238,.86)'; g.beginPath(); g.arc(PB.x, PB.y, PB.r, 0, TAU); g.fill(); outline(g, 2.5); g.fillStyle = INK; rr(g, PB.x - 8, PB.y - 9, 6, 18, 2); g.fill(); rr(g, PB.x + 2, PB.y - 9, 6, 18, 2); g.fill(); }   /* 41d: the pause button */
    if (banT > 0 && st == 'play') { g.globalAlpha = Math.min(1, banT*4); g.font = '800 14px '+A.font; const bw = g.measureText(banTxt).width + 28; g.fillStyle = '#F6E3A1'; rr(g, w/2 - bw/2, 74, bw, 28, 14); g.fill(); outline(g); g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, banTxt, w/2, 93);   /* below the arcade's own toasts */ g.globalAlpha = 1; }
    if (st == 'play' && paused) { g.fillStyle = 'rgba(1,62,48,.72)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '700 34px '+A.font; A.FT(g, 'PAUSED', w/2, h/2 - 20); g.fillStyle = '#fff'; g.font = '500 15px '+A.font; A.FT(g, TOUCH ? 'Tap to go on' : 'Tap or press Space to go on', w/2, h/2 + 14);
      if (star || dash) { g.fillStyle = '#FBF7EE'; rr(g, GB.x, GB.y, GB.w, GB.h, 19); g.fill(); outline(g, 2.5); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; if (giveT > 0) { g.fillStyle = '#F6E3A1'; rr(g, GB.x, GB.y, GB.w, GB.h, 19); g.fill(); outline(g, 2.5); g.fillStyle = '#015640'; g.font = '700 14px '+A.font; } A.FT(g, giveT > 0 ? (TOUCH ? 'Tap again to give up' : 'Press again to give up') : 'Give up' + (TOUCH ? '' : ' (G)'), w/2, GB.y + 25); g.fillStyle = '#fff'; g.font = '500 13px '+A.font; A.FT(g, 'Giving up counts nothing.', w/2, GB.y + GB.h + 20); }   /* 46m */ }
    else if (st == 'play' && cntT > 0) { g.textAlign = 'center'; g.font = '800 72px '+A.font; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = INK; const n = String(Math.max(1, Math.ceil(cntT/.5))); g.strokeText(n, w/2, h/2 - 40); g.fillStyle = '#F6E3A1'; A.FT(g, n, w/2, h/2 - 40); }
    rr(g, 1.5, 1.5, w - 3, h - 3, 11); outline(g, 3);
    if (st == 'over' && dashOver) { overlay('TIME IS UP', ['Height ' + A.fmt(top) + (newDash ? '  (your best dash yet)' : ''), 'Best dash ' + A.fmt(rn('db')) + '  \u00b7  ' + coins + (coins == 1 ? ' coin' : ' coins'), newTr ? 'New trail: ' + newTr + '!' : '', mdLine(), overT > 0 ? '' : (TOUCH ? 'Tap to dash again' : 'Tap or press Space to dash again')].filter(Boolean), newTr || newDash || newMd ? '#F6E3A1' : null); return; }
    if (st == 'over' && starOver) { overlay('ALL ' + STAR_GOAL + ' STARS!', [tfmt(starMs) + (newStar ? '  (your best time yet)' : '') + '  \u00b7  ' + MED[starMed] + ' medal', 'Best time ' + tfmt(rn('kb')) + '  \u00b7  ' + A.fmt(rn('kn')) + (rn('kn') == 1 ? ' catch finished' : ' catches finished'), mdLine(), overT > 0 ? '' : (TOUCH ? 'Tap to catch again' : 'Tap or press Space to catch again')].filter(Boolean), newStar || starMed == 3 ? '#F6E3A1' : null); medalAt(g, w/2, newMd ? 88 : 96, newMd ? 18 : 20, MEDC[starMed]); return; }
    if (st == 'over' && dayOver) { overlay('DAILY SKY', ['Height ' + A.fmt(top) + (newDay ? '  (your best today)' : '') + '  \u00b7  ' + dflag + ' of 3 flags', "Today's best " + A.fmt(dayBest()) + '  \u00b7  best ever ' + A.fmt(rn('yb')), mdLine(), overT > 0 ? '' : (TOUCH ? 'Tap to climb it again' : 'Tap or press Space to climb it again')].filter(Boolean), newDay || newMd ? '#F6E3A1' : null); return; }
    if (st == 'ready') overlay('BOUNCE UP', __skip ? ['Saved game', TOUCH ? 'Tap to continue' : 'Tap or press Space to continue'] : [auto() ? 'The hopper bounces by itself.' : TOUCH ? 'Tap to jump.' : 'Space jumps. P pauses.', TOUCH ? 'Hold a finger where you want it to go.' : 'Steer with the arrow keys or A and D,', TOUCH ? 'Climb as high as you can and grab the coins.' : 'or hold the mouse where you want it to go.', TOUCH ? 'Tap to start' : 'Tap or press Space to start']);
    if (st == 'over') overlay('YOU FELL!', [A.fmt(score)+' points' + (newBest ? '  (your best yet)' : ''), 'Height '+A.fmt(top)+'  ·  '+coins+(coins == 1 ? ' coin' : ' coins')+'  ·  '+springs+(springs == 1 ? ' spring' : ' springs'), newCo ? 'New costume: '+newCo+'!' : '', mdLine(), sgLine(), overT > 0 ? '' : (TOUCH ? 'Tap to bounce again' : 'Tap or press Space to bounce again')].filter(Boolean), newCo || newBest || newMd || newSg ? '#F6E3A1' : null); };

  // ---- How to play card (rules, platforms, records, costumes) ----
  const closeHelp = () => { helpOpen = false; kbFoc = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  // 44z: Tab walks the card's own buttons with a red ring; a redraw of the card keeps the ring (or the plain focus) on the button that was pressed by key
  const unring = () => { if (helpEl) helpEl.querySelectorAll('[data-kb]').forEach(x => { x.style.outline = ''; delete x.dataset.kb; }); };
  const ring = el => { unring(); kbFoc = true; el.focus(); el.style.outline = '3px solid #E0563F'; el.style.outlineOffset = '2px'; el.dataset.kb = '1'; };
  const reHelp = (pg, ev, sel) => { const kb = kbFoc; closeHelp(); openHelp(pg); if (ev && ev.detail === 0 && helpEl) { const f = helpEl.querySelector(sel); if (f) { if (kb) ring(f); else f.focus(); } } };
  const openHelp = pg => { if (helpOpen || st == 'play' || st == 'quiz') return; if (pg != null) helpPage = pg; helpOpen = true; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'bu-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:548px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { e.stopPropagation(); if (kbFoc) { kbFoc = false; unring(); } }; { let armed = false; helpEl.onpointerdown = () => { armed = true; }; helpEl.onclick = () => { if (armed) closeHelp(); }; }   /* 41d: the tap that opened the card cannot close it again (the first page is shorter now) */
    // 41d: the card has two pages (both are in the DOM, one is hidden)
    const pg0 = mk('div', helpPage == 0 ? '' : 'display:none'), pg1 = mk('div', helpPage == 1 ? '' : 'display:none'), pg2 = mk('div', helpPage == 2 ? '' : 'display:none'), pg3 = mk('div', helpPage == 3 ? '' : 'display:none'), pg4 = mk('div', helpPage == 4 ? '' : 'display:none'), pg5 = mk('div', helpPage == 5 ? '' : 'display:none'); pg5.dataset.gp = 'bu-pg5'; pg4.dataset.gp = 'bu-pg4'; pg3.dataset.gp = 'bu-pg3'; pg0.dataset.gp = 'bu-pg0'; pg1.dataset.gp = 'bu-pg1'; pg2.dataset.gp = 'bu-pg2'; let pgc = pg0;
    const line = (hd, tx) => { const d = mk('div', 'font-size:13px;line-height:1.28;margin:0 0 4px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); pgc.appendChild(d); };
    const head = s => pgc.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:7px 0 4px', s));
    card.appendChild(mk('div', 'font-size:18px;font-weight:700;margin:0 0 6px', 'How to play'));
    { const tabs = mk('div', 'display:grid;grid-template-columns:auto auto auto auto auto auto;gap:3px;margin:0 0 8px'); ['Rules', 'Records and looks', 'Daily Sky', 'Star Catch', 'Medals', 'Sights'].forEach((n, i) => { const tb = mk('button', 'border:'+(helpPage == i ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(helpPage == i ? '#F6E3A1' : '#EDE9D8')+';padding:5px 2px;font-family:'+A.font+';font-weight:700;font-size:11.5px;white-space:nowrap;color:#015640;cursor:pointer', n); tb.dataset.gp = 'bu-tab' + i; tb.dataset.live = '1'; tb.onclick = e => reHelp(i, e, '[data-gp=bu-tab' + i + ']'); tabs.appendChild(tb); }); card.append(tabs, pg0, pg1, pg2, pg3, pg4, pg5); }
    line('Steer.', 'The hopper bounces by itself. ' + (TOUCH ? 'Hold a finger on the screen and it drifts toward your finger.' : 'Steer with the arrow keys or A and D, or hold the mouse down and it drifts toward the pointer.') + ' Leave one side of the screen and you come back on the other.');
    line('Points.', 'Every step higher is a point, and every coin adds 25. Platforms get smaller and further apart the higher you go.');
    line('Falling.', 'Fall off the bottom and a Parachute lifts you back up, if you have one (they come from Upgrades and are shown at the top right). With none left, the run ends.');
    head('The four platforms');
    const prow = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center'); prow.dataset.gp = 'bu-plats';
    [['n', 'Cloud', 'A normal bounce'], ['s', 'Spring', 'A very high bounce'], ['m', 'Glider', 'Slides side to side'], ['b', 'Cracked plank', 'Breaks: no bounce']].forEach(([k, n, d]) => { const b = mk('div', 'background:#CFE9F7;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); b.dataset.pl = k;
      b.append(pic(96, 34, q => platAt(q, {x:22, y:17, w:52, kind:k}, 0)), mk('div', 'font-size:11.5px;font-weight:700;line-height:1.1', n), mk('div', 'font-size:10px;font-weight:600;line-height:1.15', d)); prow.appendChild(b); });
    pg0.appendChild(prow);
    pg0.appendChild(mk('div', 'height:6px'));
    line('Pause.', (TOUCH ? 'Tap the round button at the bottom right.' : 'Press ' + (auto() ? 'Space' : 'P') + ' or the round button at the bottom right.') + ' The run also pauses when you look at another window. It counts 3, 2, 1 before it goes on. In a Sky Dash or a Star Catch the pause screen has a Give up button: press it twice.');
    line('Sky Dash.', 'Opens when your best height is ' + DASH_NEED + '. You get 60 seconds to climb as high as you can. A coin adds 1 second. A fall takes 3 seconds and puts you back in the sky. It keeps its own best, pays no tickets and is never the saved game.');
    pgc = pg1;
    head('Your records on this device');
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'bu-rec';
    [['Best score', A.fmt(rn('bs')), 'bs'], ['Best height', A.fmt(rn('bh')), 'bh'], ['Most coins in a run', rn('bc'), 'bc'], ['Coins in all', A.fmt(rn('c')), 'c'], ['Springs hit', A.fmt(rn('sp')), 'sp'], ['Runs', A.fmt(rn('r')), 'r']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    pg1.appendChild(grid);
    { const g2 = mk('div', 'display:grid;grid-template-columns:repeat(2,1fr);gap:5px;text-align:center;margin-top:5px'); g2.dataset.gp = 'bu-drec';
      [['Best Sky Dash height', A.fmt(rn('db')), 'db'], ['Sky Dashes', A.fmt(rn('dn')), 'dn']].forEach(([n, v, k]) => { const d = mk('div', 'background:#F6E3A1;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.drec = k; g2.appendChild(d); }); pg1.appendChild(g2); }
    head('Costume (reach a bigger score to earn more)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); const cur = coNow();
    CO.forEach(e => { const open = rn('bs') >= e.need, bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.co = e.k; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = '1';
      bt.append(pic(64, 48, q => { q.translate(36, 28); q.fillStyle = INK; rr(q, -16, -18, 32, 34, 13); q.fill(); hopperAt(q); costumeAt(q, e.k, 0); }), mk('div', '', open ? e.n : 'Score ' + A.fmt(e.need))); if (open) bt.onclick = ev => { REC.cs = e.k; costume = e.k; saveRec(); reHelp(null, ev, '[data-co=' + e.k + ']'); }; row.appendChild(bt); });
    pg1.appendChild(row);
    head('Trail (climb higher in a Sky Dash to earn more; it shows with Animations on)');
    { const row2 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); const curT = trNow();
      TR.forEach(e => { const open = rn('db') >= e.need, bt = mk('button', 'border:'+(curT == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(curT == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.tr = e.k; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = '1';
        bt.append(pic(64, 34, q => { q.fillStyle = '#CFE9F7'; rr(q, 2, 2, 60, 30, 8); q.fill(); if (e.k == 'none') { q.strokeStyle = INK; q.lineWidth = 2; q.setLineDash([4, 4]); q.beginPath(); q.moveTo(14, 17); q.lineTo(50, 17); q.stroke(); q.setLineDash([]); } else [[14, 21, .7, -.5], [31, 14, 1, .3], [49, 20, 1.25, 1]].forEach(([x, y, sc, a]) => trailAt(q, e.k, x, y, a, sc)); }), mk('div', '', open ? e.n : 'Dash ' + A.fmt(e.need)));
        if (open) bt.onclick = ev => { REC.tr = e.k; trailK = e.k; saveRec(); reHelp(null, ev, '[data-tr=' + e.k + ']'); }; row2.appendChild(bt); });
      pg1.appendChild(row2); }
    pgc = pg2;   // 42y: the Daily Sky page
    { const pc = pic(424, 92, q => { const sk = q.createLinearGradient(0, 0, 0, 92); sk.addColorStop(0, '#64CDF5'); sk.addColorStop(1, '#BFE6FF'); q.fillStyle = sk; rr(q, 1.5, 1.5, 421, 89, 10); q.fill(); q.save(); rr(q, 1.5, 1.5, 421, 89, 10); q.clip();
        q.fillStyle = 'rgba(255,255,255,.55)'; for (const [cx, cy] of [[70, 30], [300, 22], [200, 74]]) { q.beginPath(); q.ellipse(cx, cy, 34, 10, 0, 0, TAU); q.ellipse(cx - 16, cy - 7, 17, 9, 0, 0, TAU); q.ellipse(cx + 14, cy - 9, 20, 11, 0, 0, TAU); q.fill(); }
        FLAGS.forEach((f, i) => flagAt(q, 372 + i*22, 84, f[2], .8, flagN(dayBest()) > i)); sunAt(q, 384, 26, 11); balloonAt(q, 42, 44, .8, '#E0563F', '#FBF7EE');
        [[96, 74, 'n'], [150, 52, 's'], [214, 34, 'n'], [276, 56, 'm'], [292, 80, 'b']].forEach(([x, y, k]) => platAt(q, {x, y, w:52, kind:k}, 0)); coinAt(q, 240, 16);
        q.save(); q.translate(122, 56); q.fillStyle = INK; rr(q, -16, -18, 32, 34, 13); q.fill(); hopperAt(q); costumeAt(q, costume, 0); q.restore(); q.restore(); rr(q, 1.5, 1.5, 421, 89, 10); outline(q, 2.5); }); pc.dataset.gp = 'bu-dpic'; pg2.appendChild(pc); pg2.appendChild(mk('div', 'height:7px')); }
    line('The same sky for everyone.', 'Every day has its own sky. The platforms and the coins are in the same places for everybody who climbs it today, so you can compare heights with a friend.');
    line('One climb.', 'No Parachutes and no question: the climb ends when you fall. Everyone jumps the same height here (Springy Shoes do not count), and a cracked plank is never the only way up.');
    line('Flags.', 'Three flags stand in every Daily Sky: Bronze at height 150, Silver at 350 and Gold at 600.');
    line('Again.', 'Climb it as often as you like today. It keeps its own records, pays no tickets and is never the saved game.');
    { const g3 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center;margin-top:7px'); g3.dataset.gp = 'bu-yrec'; g3.dataset.fl = flagN(dayBest());
      [["Today's best", A.fmt(dayBest()), 'yt'], ['Best ever', A.fmt(rn('yb')), 'yb'], ['Days climbed', A.fmt(rn('yk')), 'yk'], ['Daily climbs', A.fmt(rn('yn')), 'yn']].forEach(([n, v, k]) => { const d = mk('div', 'background:#CFE9F7;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.yrec = k; g3.appendChild(d); }); pg2.appendChild(g3);
      const can = dayOpen() && !__skip, why = !dayOpen() ? 'Opens when your best height is ' + DAY_NEED + '. Yours is ' + A.fmt(rn('bh')) + '.' : __skip ? 'Finish or continue your saved game first.' : '';
      if (can) { const go = mk('button', 'display:block;margin:9px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:'+INK, "Climb today's sky"); go.dataset.gp = 'bu-ygo'; go.dataset.live = '1'; go.onclick = () => { closeHelp(); if (dayOver || dashOver) overT = 0; beginDaily(); }; pg2.appendChild(go); }
      else { const lk = mk('div', 'margin:9px 0 0;text-align:center;font-size:12.5px;font-weight:700;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:6px', why); lk.dataset.gp = 'bu-ylock'; pg2.appendChild(lk); } }
    pgc = pg3;   // 44z: the Star Catch page
    { const pc = pic(424, 92, q => { const sk = q.createLinearGradient(0, 0, 0, 92); sk.addColorStop(0, '#14204A'); sk.addColorStop(1, '#3A2A6A'); q.fillStyle = sk; rr(q, 1.5, 1.5, 421, 89, 10); q.fill(); q.save(); rr(q, 1.5, 1.5, 421, 89, 10); q.clip();
        q.fillStyle = '#FBF7EE'; for (let i = 0; i < 22; i++) q.fillRect((i*131 + 30) % 420, (i*53 + 9) % 88, i % 3 ? 2 : 3, i % 3 ? 2 : 3); q.fillStyle = '#F6E3A1'; q.beginPath(); q.arc(44, 30, 15, 0, TAU); q.fill(); outline(q, 2.5); cometAt(q, 250, 30, 1);
        [[96, 76, 'n'], [158, 54, 'n'], [222, 74, 's'], [282, 50, 'n']].forEach(([x, y, k]) => platAt(q, {x, y, w:52, kind:k}, 0)); starAt(q, 184, 30, 10.5); starAt(q, 308, 26, 10.5); starAt(q, 248, 44, 10.5);
        q.save(); q.translate(122, 58); q.fillStyle = INK; rr(q, -16, -18, 32, 34, 13); q.fill(); hopperAt(q); costumeAt(q, costume, 0); q.restore(); const m0 = medOf(rn('kb')); [1, 2, 3].forEach(i => medalAt(q, 338 + i*22, 34 + (i % 2)*18, 8, m0 >= i ? MEDC[i] : '#6E6A8A')); q.restore(); rr(q, 1.5, 1.5, 421, 89, 10); outline(q, 2.5); }); pc.dataset.gp = 'bu-kpic'; pg3.appendChild(pc); pg3.appendChild(mk('div', 'height:7px')); }
    line('Catch ' + STAR_GOAL + ' stars.', 'A star sits over many of the platforms. Touch ' + STAR_GOAL + ' of them as fast as you can: the stopwatch runs until the last one.');
    line('Falling.', 'No Parachutes and no question. A fall never ends it: it puts you back in the sky and adds 3 seconds.');
    line('Medals.', 'Every finished catch is Bronze. ' + STAR_SILVER + ' seconds or less is Silver, ' + STAR_GOLD + ' or less is Gold.');
    line('Its own records.', 'It keeps its own best time, pays no tickets and is never the saved game.' + (TOUCH ? '' : ' V starts it from the start screen.'));
    { const g4 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center;margin-top:7px'); g4.dataset.gp = 'bu-krec'; g4.dataset.med = medOf(rn('kb'));
      [['Best time', rn('kb') ? tfmt(rn('kb')) : '-', 'kb'], ['Medal', MED[medOf(rn('kb'))], 'km'], ['Catches finished', A.fmt(rn('kn')), 'kn'], ['Stars in all', A.fmt(rn('ks')), 'ks']].forEach(([n, v, k]) => { const d = mk('div', 'background:#D9D2F0;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.krec = k; g4.appendChild(d); }); pg3.appendChild(g4);
      const can = starOpen() && !__skip, why = !starOpen() ? 'Opens after your first Sky Dash.' + (dashOpen() ? '' : ' The Sky Dash opens when your best height is ' + DASH_NEED + '.') : __skip ? 'Finish or continue your saved game first.' : '';
      if (can) { const go = mk('button', 'display:block;margin:9px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:'+INK, 'Start a Star Catch'); go.dataset.gp = 'bu-kgo'; go.dataset.live = '1'; go.onclick = () => { closeHelp(); if (dayOver || dashOver || starOver) overT = 0; beginStar(); }; pg3.appendChild(go); }
      else { const lk = mk('div', 'margin:9px 0 0;text-align:center;font-size:12.5px;font-weight:700;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:6px', why); lk.dataset.gp = 'bu-klock'; pg3.appendChild(lk); } }
    pgc = pg4;   // 46m: the Medals page
    { const T = mdT(), pts = T.reduce((x, y) => x + y, 0), all = MDS.length*3, fm = v => A.fmt(v);
      const hd = mk('div', 'display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 6px;font-size:15px;font-weight:700;background:#F6E3A1;border:1.5px solid '+INK+';border-radius:10px;padding:2px 8px'); hd.dataset.gp = 'bu-mpts'; hd.dataset.pts = pts;
      const hp = pic(22, 26, q => medalSlot(q, 11, 9, 7.5, Math.max(...T))); hp.style.margin = '0'; hd.append(hp, mk('span', '', 'Medal points: ' + pts + ' of ' + all)); pg4.appendChild(hd);
      MDS.forEach((e, i) => { const m = T[i], v = rn(e.rec), rowM = mk('div', 'display:grid;grid-template-columns:40px 1fr auto;gap:8px;align-items:center;background:' + (m ? '#EDE9D8' : '#F4F1E6') + ';border:1.5px solid '+INK+';border-radius:10px;padding:2px 9px 2px 5px;margin:0 0 4px'); rowM.dataset.md = e.k; rowM.dataset.m = m; rowM.dataset.v = v;
        const mp = pic(40, 34, q => medalSlot(q, 20, 11.5, 10, m)), mid = mk('div', ''), rt = mk('div', 'text-align:right');
        const lims = e.lo ? 'Bronze: any finished catch  \u00b7  Silver ' + STAR_SILVER + ' s  \u00b7  Gold ' + STAR_GOLD + ' s' : 'Bronze ' + fm(e.lim[0]) + '  \u00b7  Silver ' + fm(e.lim[1]) + '  \u00b7  Gold ' + fm(e.lim[2]);
        const tier = mk('div', 'font-size:11.5px;font-weight:600;line-height:1.25', lims); tier.dataset.tier = '1';
        mid.append(mk('div', 'font-size:13.5px;font-weight:700;line-height:1.2', e.n + (e.lo ? ' (best time)' : ' (best ' + e.u + ')')), tier);
        const got = mk('div', 'font-size:11px;font-weight:700;line-height:1.2', MED[m]); got.dataset.got = '1';
        rt.append(mk('div', 'font-size:16px;font-weight:700;line-height:1.1', e.lo ? (v ? tfmt(v) : '-') : fm(v)), got); rowM.append(mp, mid, rt); pg4.appendChild(rowM); });
      line('Your old bests count.', 'Medals are read from your records on this device. Bronze is 1 point, Silver 2 and Gold 3. Medals pay no tickets.');
      const open = pts >= LAUREL_NEED, on = coNow() == 'laurel', lr = mk('div', 'display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:center;margin-top:5px');
      const bt = mk('button', 'border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.gp = 'bu-laurel'; bt.dataset.open = open ? '1' : '0'; bt.dataset.on = on ? '1' : '0'; if (open) bt.dataset.live = '1';
      bt.append(pic(64, 48, q => { q.translate(32, 30); q.fillStyle = INK; rr(q, -16, -18, 32, 34, 13); q.fill(); hopperAt(q); costumeAt(q, 'laurel', 0); }), mk('div', '', open ? 'Laurel' : LAUREL_NEED + ' medal points')); if (open) bt.onclick = ev => { REC.cs = 'laurel'; costume = 'laurel'; saveRec(); reHelp(null, ev, '[data-gp=bu-laurel]'); };
      lr.append(bt, mk('div', 'font-size:12.5px;line-height:1.3;font-weight:600', open ? (on ? 'The Laurel costume is on.' : 'Press the Laurel to wear it.') + ' The other costumes are on the Records and looks page.' : 'The Laurel costume opens at ' + LAUREL_NEED + ' medal points. You have ' + pts + '.')); pg4.appendChild(lr); }
    pgc = pg5;   // 48q: the Sky sights page
    { const bh0 = rn('bh'), found = sgCount(bh0), nx = SG[found];
      const hd = mk('div', 'text-align:center;margin:0 0 6px;font-size:15px;font-weight:700;background:#F6E3A1;border:1.5px solid '+INK+';border-radius:10px;padding:4px 8px', 'Sky sights found: ' + found + ' of ' + SG.length); hd.dataset.gp = 'bu-sgn'; hd.dataset.n = found; pg5.appendChild(hd);
      line('Look around.', 'Eight things float far away in the sky of the climb. Climb past one and it is kept on this page. They are only to look at: they never touch the hopper and they pay no tickets.');
      const gr = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center;margin:6px 0'); gr.dataset.gp = 'bu-sgs';
      SG.forEach((e, i) => { const got = i < found, tl = mk('div', 'background:' + (got ? '#EDE9D8' : '#F4F1E6') + ';border:1.5px solid '+INK+';border-radius:10px;padding:4px 2px 3px'); tl.dataset.sg = e.k; tl.dataset.got = got ? '1' : '0';
        tl.append(pic(96, 66, q => { q.fillStyle = got ? e.bg : '#E4DFCF'; rr(q, 2, 2, 92, 62, 8); q.fill(); q.save(); rr(q, 2, 2, 92, 62, 8); q.clip(); if (got) { q.translate(48 + e.ox, 33 + e.oy); q.scale(e.s, e.s); sgAt(q, e.k, 0); } else { q.setLineDash([5, 5]); q.strokeStyle = INK; q.globalAlpha = .5; q.lineWidth = 2; q.beginPath(); q.arc(48, 33, 17, 0, TAU); q.stroke(); q.setLineDash([]); q.fillStyle = INK; q.font = '700 20px ' + A.font; q.textAlign = 'center'; q.fillText('?', 48, 40); } q.restore(); rr(q, 2, 2, 92, 62, 8); outline(q, 2); }),
          mk('div', 'font-size:11px;font-weight:700;line-height:1.15;margin-top:2px', got ? e.n : 'Not found yet'), mk('div', 'font-size:10.5px;font-weight:600;line-height:1.2', 'Height ' + A.fmt(e.at))); gr.appendChild(tl); });
      pg5.appendChild(gr);
      line('Your old best counts.', 'The sights are read from your best height in the climb, which is ' + A.fmt(bh0) + '. ' + (nx ? 'The next one waits at height ' + A.fmt(nx.at) + '.' : 'You have found them all.')); }
    const ok = mk('button', 'display:block;margin:9px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'bu-ok'; ok.dataset.live = '1'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a run under it
  const helpKey = e => { if (!helpOpen) return; const fe = document.activeElement;
    if (e.key == 'Tab' && helpEl) { e.preventDefault(); e.stopPropagation(); const Lb = [...helpEl.querySelectorAll('[data-live]')].filter(x => x.offsetParent !== null); if (!Lb.length) return; let i = Lb.indexOf(fe); i = i < 0 ? (e.shiftKey ? Lb.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + Lb.length) % Lb.length; ring(Lb[i]); return; }
    if (e.key == 'h' || e.key == 'H') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }
    if ((e.key == 'Enter' || e.key == ' ') && fe && fe.dataset && fe.dataset.live && helpEl && helpEl.contains(fe)) { e.stopPropagation(); return; }   /* 42y: Enter or Space presses the focused button of the card */ if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  const offL = A.loop(dt => { t += dt; banT = Math.max(0, banT - dt); if (banT <= 0 && banQ.length && st == 'play') { const q = banQ.shift(); banner(q[0], q[1]); } overT = Math.max(0, overT - dt); chuteT = Math.max(0, chuteT - dt); sgT = Math.max(0, sgT - dt); giveT = Math.max(0, giveT - dt);
    if (!autoBtn) paintAuto(); { const v = (st != 'play' || paused) && st != 'quiz' && !helpOpen ? 'block' : 'none'; if (autoBtn.style.display != v) autoBtn.style.display = v; }
    for (const q of pops) { q.t -= dt; q.y -= 40*dt; } for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t <= 0) pops.splice(i, 1);
    if (plats) for (const q of plats) if (q.sq > 0) q.sq = Math.max(0, q.sq - dt);
    if (cntT > 0 && !paused) cntT = Math.max(0, cntT - dt);
    for (const q of trail) q.t -= dt; while (trail.length && trail[0].t <= 0) trail.shift();
    if (st == 'play' && !paused && cntT <= 0) { const ax = (keys.ArrowLeft||keys.a ? -1 : 0) + (keys.ArrowRight||keys.d ? 1 : 0);
      if (dragX != null) p.vx += Math.max(-1, Math.min(1, (dragX - p.x)/60)) * 2600*dt; else p.vx += ax * 2200*dt;
      p.vx *= Math.pow(.02, dt); p.vx = Math.max(-420, Math.min(420, p.vx)); if (p.vx) p.face = Math.sign(p.vx);
      p.x += p.vx*dt; if (p.x < -14) p.x = w+14; if (p.x > w+14) p.x = -14;
      // 48a (Jonah: "make it so you can turn off autojump and use space as jump"): with auto-jump off the hopper stands on a platform until Space or a tap; springs still throw it up by themselves
      if (jumpWant > 0) jumpWant -= dt; if (stand && (stand.broke || !plats.includes(stand) || p.x <= stand.x - 8 || p.x >= stand.x + stand.w + 8 || auto())) { if (auto() && plats.includes(stand)) jumpWant = .1; else stand = null; }
      if (stand) { if (stand.kind == 'm') p.x += stand.vx*dt; p.y = stand.y - 16; p.vy = 0; if (jumpWant > 0 || keys[' ']) { const q = stand; stand = null; jumpWant = 0; p.vy = jumpN; A.tone(420,.06,'triangle',.04); onBounce(q); } } else p.vy += 1300*dt; const oy = p.y; p.y += p.vy*dt;
      for (const q of plats) { if (q.kind == 'm') { q.x += q.vx*dt; if (q.x < 8 || q.x + q.w > w-8) q.vx *= -1; }
        if (p.vy > 0 && !q.broke && oy+16 <= q.y && p.y+16 >= q.y && p.x > q.x-8 && p.x < q.x+q.w+8) {
          if (q.kind == 'b') { q.broke = true; A.tone(180,.08,'square',.03); onBreak(q); continue; }
          if (q.kind != 's' && !auto() && !(jumpWant > 0) && !keys[' ']) { stand = q; p.vy = 0; p.y = q.y - 16; q.sq = .22; continue; } jumpWant = 0;
          p.vy = q.kind == 's' ? jumpS : jumpN; A.tone(q.kind=='s'?700:420,.06,'triangle',.04); onBounce(q); if (!low()) for (let i=0;i<6;i++) parts.push({x:p.x, y:q.y, vx:(Math.random()-.5)*160, vy:-Math.random()*80, t:.4, col:'#fff'}); } }
      for (const q of plats) if (q.coin && Math.hypot(p.x-(q.x+q.w/2), p.y-(q.y-22)) < 22 + 14*A.U('magnet')) { q.coin = false; coins++; A.sfx('coin'); onCoin(q); }
      if (p.y < camY + h*.4) camY = p.y - h*.4;
      if (star) { const H1 = hgt(); if (H1 > top) top = H1; starT += dt; if (starN >= STAR_GOAL) endStar(); } else if (dash) trackDash(); else if (daily) trackDay(); else { score = Math.max(score, Math.floor((h-80 - p.y)/10) + coins*25); api.score(score); track(); }
      if (trailK != 'none' && !low()) { trailT -= dt; if (trailT <= 0) { trailT = .055; trail.push({x:p.x - p.face*4, y:p.y + 6, t:.6, r:(trail.length*1.7) % TAU}); } }
      plats = plats.filter(q => q.y < camY + h + 40); while (plats.length < 14) { if (daily) addDay(); else { addPlat(Math.min(...plats.map(q=>q.y)) - (46 + Math.random()*22 + Math.min(30, -camY/500))); if (star) plats[plats.length - 1].coin = Math.random() < .4; } }
      if (p.y > camY + h + 40 && chutes > 0) { chutes--; p.y = camY + h - 20; p.vy = jumpS*1.2; A.sfx('win'); onChute(); }
      if (star) { if (st == 'play' && p.y > camY + h + 40) starFall(); }
      else if (dash) { if (p.y > camY + h + 40) dashFall(); dashT -= dt; if (dashT <= 0) endDash(); }
      else if (daily) { if (p.y > camY + h + 40) endDaily(); }
      else if (p.y > camY + h + 40) { st = 'quiz'; learn2(host, api, 'YOU FELL! ANSWER TO BOUNCE BACK UP', () => { p.y = camY + h - 20; p.vy = jumpS*1.2; st = 'play'; }, endRun); } }
    for (const q of parts) { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += (q.plank ? 900 : 300)*dt; if (q.plank) q.rot += q.vr*dt; } parts = parts.filter(q => q.t > 0);
    draw(); });
  reset(); st = 'ready';
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 41d: a loaded run is handed back unchanged until it is continued (it used to be lost when the game was closed on the saved screen); a save that cannot be read is refused and handed back untouched until a new climb starts; a Sky Dash is never saved
  const snapFn = () => (dash || daily || star) ? (badSnap || null) : (st == 'play' || st == 'quiz') ? {v:1, p, plats, camY, score, coins, chutes, jumpN, jumpS, top, springs, saves} : (__skip && pend) ? pend : (badSnap || null);
  api.snap && api.snap(snapFn);
  { const R0 = api.resume; const Fn = v => typeof v == 'number' && v === v && Math.abs(v) < 1e9;
    const good = R0 && R0.v == 1 && R0.p && Fn(R0.p.x) && Fn(R0.p.y) && Fn(R0.p.vx) && Fn(R0.p.vy) && Array.isArray(R0.plats) && R0.plats.length > 0 && R0.plats.length < 200 && R0.plats.every(q => q && Fn(q.x) && Fn(q.y) && Fn(q.w) && typeof q.kind == 'string' && q.kind.length == 1 && 'nsmb'.includes(q.kind)) && Fn(R0.camY) && Fn(R0.score) && R0.score >= 0 && Fn(R0.coins) && R0.coins >= 0 && Fn(R0.chutes) && Fn(R0.jumpN) && R0.jumpN < 0 && Fn(R0.jumpS) && R0.jumpS < 0;
    if (R0 && R0.v == 1 && !good) { badSnap = R0; console.warn('[save] bounce: the saved run could not be read; it is kept untouched'); }
    if (good) { try { pend = R0; ({p, plats, camY, score, coins, chutes, jumpN, jumpS} = JSON.parse(JSON.stringify(R0))); if (p.face !== 1 && p.face !== -1) p.face = 1; plats.forEach(q => { if (!Fn(q.vx)) q.vx = 0; }); const n0 = k => Math.max(0, Math.floor(Number(R0[k])) || 0); runStart(); top = Math.max(n0('top'), hgt()); springs = n0('springs'); saves = n0('saves'); while (band < BANDS.length && top >= BANDS[band][0]) band++; mark = Math.floor(top/500); hmark = Math.floor(top/100); passed = bestLine < 50 || top >= bestLine; sgN = Math.max(sgN, sgCount(top));   /* 48q: a continued climb does not name its sights again */ api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] bounce resume failed', e); pend = null; badSnap = R0; __skip = false; fresh(); } } }
  A._dbg = A._dbg || {}; A._dbg.bounce = { gp: () => ({st, score, coins, chutes, top, springs, saves, hgt:hgt(), camY, p:p && {x:p.x, y:p.y, vy:p.vy}, overT, banT, banTxt, banQ:banQ.map(q => q[0]), chuteT, parts:parts.length, planks:parts.filter(q => q.plank).length, pops:pops.map(q => q.s), helpOpen, HB, DB, PB, paused, cntT, pid, dash, dashT, dashOver, newTr, newDash, trailK, trail:trail.length, helpPage, star, starOver, starN, starT, starMs, newStar, starMed, SB, STAR_GOAL, STAR_GOLD, STAR_SILVER, starOpen:starOpen(), MDS, LAUREL_NEED, MB, GB, md:mdT(), mpts:mPts(), newMd, newMdN, newMdT, laurelNew, mline:mdLine(), sgN, newSg, sgT, sgI, sline:sgLine(), SG:SG.map(e => [e.k, e.at, e.n]), giveT, kbFoc, foc:(() => { const f = document.activeElement, d = f && f.dataset || {}; return (helpEl && helpEl.contains(f)) ? (d.gp || (d.co ? 'co-' + d.co : d.tr ? 'tr-' + d.tr : '?')) + (d.kb ? '*' : '') : ''; })(), daily, dayOver, dSeed, dDate, newDay, DAY_NEED, REACH, YB, dflag, flags:FLAGS.map(f => f[0]), dayOpen:dayOpen(), dayBest:dayBest(), today:today(), hmark, jumpN, jumpS, lay:plats.map(q => [Math.round(q.x*100)/100, Math.round(q.y*100)/100, q.kind, q.coin ? 1 : 0, Math.round(q.w*100)/100]), pend:!!pend, bad:!!badSnap, dashOpen:dashOpen(), bestLine2:bestLine, rec:REC, recBad, costume, newCo, newBest, bestLine, skip:__skip, plats:plats.length, kinds:plats.map(q => q.kind).join('')}),
    // test hooks only: stand the hopper just above a platform of one kind / lift the whole run to a height / drop it off the bottom
    on: (kind, coin) => { const q = {x:p.x - 40, y:p.y + 30, w:80, kind, vx:0, broke:false, coin:false}; plats = plats.filter(o => o.y < p.y - 260); plats.push(q); if (coin) plats.push({x:p.x - 40, y:p.y + 6, w:80, kind:'n', vx:0, broke:true, coin:true}); p.vy = 200; p.vx = 0; return q; },
    warp: H1 => { p.y = h - 80 - H1*10; p.vy = 0; p.vx = 0; camY = Math.min(camY, p.y - h*.4); plats = []; for (let i = 0; i < 14; i++) addPlat(p.y + 40 - i*50); plats.forEach(q => { q.coin = false; }); plats.forEach((q, i) => { if (i && q.y > p.y - 220) q.broke = true; }); plats[0].x = p.x - 40; plats[0].kind = 'n'; plats[0].w = 84; },
    fall: () => { p.y = camY + h + 60; p.vy = 300; }, set: o => { if (o.chutes != null) chutes = o.chutes; if (o.overT != null) overT = o.overT; if (o.dashT != null) dashT = o.dashT; if (o.cntT != null) cntT = o.cntT; if (o.starT != null) starT = o.starT; if (o.starN != null) starN = o.starN; if (o.rec) { Object.assign(REC, o.rec); saveRec(); coN = coCount(); costume = coNow(); trN = trCount(); trailK = trNow(); md0 = mdT(); sgN = sgCount(rn('bh')); } }, quit: () => giveUp(), ask: () => giveAsk(), art: {medalSlot, costumeAt, hopperAt, sgAt}, help: pg => openHelp(pg == null ? 0 : pg),
    dash: () => beginDash(), star: () => beginStar(), day: () => beginDaily(), setDay: s0 => { dayFake = s0 || ''; }, gen: n => { for (let i = 0; i < n; i++) addDay(); }, vis: () => onVis(), blur: () => onBlur(), back: () => backToClimb(), pause: on => setPause(on), snapNow: () => snapFn() };
  return () => { offK(); offL(); window.removeEventListener('keyup', ku); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('keydown', helpKey, true); closeHelp(); if (daily && st == 'play' && top > 0) dayRec();   /* 42y: a Daily Sky that is closed in the middle still counts its height */ saveRec(); if (A._dbg && A._dbg.bounce) delete A._dbg.bounce; };
}});

// =====================================================================================================
// GEM MATCH — swap neighbouring gems to make 3+ in a row. 30 moves; specials for 4 and 5.
// =====================================================================================================
A.register('gems', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 39i (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:480px;height:520px;margin:0 auto'; wrap.dataset.gp = 'gm-wrap'; host.appendChild(wrap);
  const N = 8, S = 54, OX = 24, OY = 70, {c,g,w,h} = A.canvas(wrap, 480, 520); c.style.touchAction = 'none';
  const COL = ['#D9624F','#E8B83F','#6FA65A','#6FA8CF','#9C7FC4','#E08FB0'];
  let B, sel = null, score = 0, moves = 30, st = 'ready', anim = 0, fall = [], pops = [], combo = 0, level = 1, target = 2500, t = 0;

  // ---- 39i (Games Polish, lap 1): drawn gems and tray, keys, drag, swap feel, hint, records, looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2 - 72, y:h - 150, w:144, h:36};
  // records live on this device only (like wl-flappy-rec, wl-cross-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-gems-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-gems-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = (k, n) => { REC[k] = rn(k) + (n == null ? 1 : n); };
  const SK = [{k:'plain', n:'Polished', need:0}, {k:'frost', n:'Frosted', need:3000}, {k:'carved', n:'Carved', need:8000}, {k:'gold', n:'Gold Rim', need:20000}, {k:'facet', n:'Faceted', need:0, od:1}, {k:'crown', n:'Crown', need:0, crown:1}];   // looks, earned by your best score (45j: the Crown by a gold order medal or three rush stars)
  const skOpen = e => e.crown ? crownOpen() : e.od ? oDone() >= ORD.length : rn('bs') >= e.need;   // 41q: the Faceted look is earned by filling every Gem Order
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  const skCount = () => { let n = 0; for (const e of SK) if (skOpen(e)) n++; return n; };
  let skin = 'plain', helpOpen = false, helpEl = null, overT = 0, txts = [], parts = [], shT = 0, newSk = '', ban = null, banQ = [], cur = [3,3], kbd = false, drag = null, bad = null, hint = null, idle = 0, pb0 = rn('bs'), saidBest = false;
  let run = {sw:0, bc:0, sp:0, gm:0};   // this game: swaps, longest chain, special gems made, gems cleared
  const say = txt => { if (banQ.length < 5) banQ.push(txt); };   // 47f: five can wait (three dropped a medal behind a level and a new best)
  const txt = (x, y, s, col) => { txts.push({x:Math.max(60, Math.min(w-60, x)), y:Math.max(OY+14, y), s, c:col || '#FBF7EE', t:1}); if (txts.length > 10) txts.shift(); };
  const track = () => { if (mode != 'c') return;   /* 41q: an order never touches the Gem Match records */ const o0 = SK.map(skOpen); up('bs', score); up('bl', level); up('bc', run.bc);
    SK.forEach((e, j) => { if (!o0[j] && skOpen(e)) { REC.sk = e.k; skin = e.k; newSk = e.n; say('NEW LOOK: '+e.n.toUpperCase()); } });
    if (pb0 > 0 && score > pb0 && !saidBest) { saidBest = true; say('NEW BEST SCORE'); } medNews(); saveRec(); };
  const onClear = (cells, keep, gained) => { let sx = 0, sy = 0, n = 0, made = 0; cells.forEach(key => { const [x,y] = key.split(',').map(Number); sx += OX+x*S+S/2; sy += OY+y*S+S/2; n++; });
    for (const key in keep) { made++; const [x,y] = key.split(',').map(Number); txt(OX+x*S+S/2, OY+y*S-4, keep[key].sp == 3 ? 'RAINBOW RING' : 'STRIPED GEM', '#F6D45A'); }
    run.gm += n - made; if (mode == 'c') inc('gm', n - made); else oMade += made; if (made) { run.sp += made; if (mode == 'c') inc('sp', made); A.tone(990,.12,'sine',.05); }
    if (mode == 'r' && made && rT > 0) { rT = Math.min(R_MAX, rT + R_ADD*made); txt(w/2, OY + 34, '+'+(R_ADD*made)+' SECONDS', '#C2DFEF'); A.tone(1175,.1,'sine',.04); }
    run.bc = Math.max(run.bc, combo); txt(sx/n, sy/n + 6, '+'+A.fmt(gained) + (combo > 1 ? '  CHAIN x'+combo : ''), combo > 1 ? '#F6D45A' : '#FBF7EE');
    if (!low()) { for (const q of pops.slice(-n)) for (let i=0;i<3;i++) { const a = Math.random()*TAU, v = 60 + Math.random()*90; parts.push({x:q.x, y:q.y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 40, c:q.col, t:.45}); } if (parts.length > 160) parts.splice(0, parts.length - 160); if (combo >= 3 || n >= 9) shT = .2; }
    rStarCheck(); track(); };
  const onRainbow = n => { run.gm += n; if (mode == 'c') inc('gm', n); txt(w/2, OY + N*S/2, 'RAINBOW! +'+A.fmt(n*40), '#F6D45A'); if (!low()) shT = .25; rStarCheck(); track(); };
  const onLevel = () => { say('LEVEL '+level+': +20 MOVES'); track(); };
  const onFresh = () => { say('NO SWAPS LEFT: FRESH GEMS'); sel = null; hint = null; };
  const endRun = () => { up('bs', score); up('bl', level); up('bc', run.bc); inc('g'); medNews(); saveRec(); overT = .7; sel = null; hint = null; drag = null; };

  // ---- 41q (Games Polish, lap 2): GEM ORDERS (a second game with its own stars), the checked save, gems that squash when they land ----
  // an order: m = moves, a / b = moves used for three / two stars, six = the heart joins in, need = gems to collect by kind (sp = special gems to make)
  const O_NEED = 1000, GN = ['diamonds', 'round gems', 'triangles', 'squares', 'stars', 'hearts'];
  const ORD = [
    {n:'First Basket', m:14, a:7, b:10, need:{0:12}},
    {n:'Sun and Leaf', m:15, a:8, b:11, need:{1:10, 2:10}},
    {n:'Blue Squares', m:18, a:11, b:14, need:{3:18}},
    {n:'Striped Trio', m:14, a:5, b:9, need:{sp:3}},
    {n:'Star Sack', m:18, a:10, b:14, need:{4:14, 0:14}},
    {n:'Three Kinds', m:17, a:9, b:13, need:{1:12, 2:12, 3:12}},
    {n:'Hearts', m:24, a:15, b:19, six:1, need:{5:14}},
    {n:'Stripe Works', m:18, a:9, b:13, need:{sp:4, 2:16}},
    {n:'Big Mix', m:25, a:15, b:20, six:1, need:{0:12, 4:12, 5:12}},
    {n:'Grand Order', m:30, a:19, b:24, six:1, need:{1:16, 3:16, sp:4}}];
  let mode = 'c', oi = -1, og = {}, oMade = 0, oRes = null, endAsk = 0, badSave = null, helpAt = 0, helpTab = 0, backDown = false, BG2 = null;
  const EB = {x:14, y:11, w:126, h:34}, OB = {x:w/2 - 72, y:h - 106, w:144, h:36};
  // ---- 43r (Games Polish, lap 3): GEM RUSH, a third game on a clock (mode 'r'). Its score never reaches the arcade, it is never the saved game,
  // and its records are its own (rb best rush score, rc longest chain in a rush, rg rushes started, rf rushes finished). No upgrades count in a rush.
  const R_NEED = 2000, R_T = 75, R_MAX = 99, R_ADD = 3, R_STAR = [1500, 3000, 5000], RB = {x:w/2 - 72, y:h - 62, w:144, h:36}, PB = {x:w-140, y:11, w:126, h:34};
  let rT = 0, rRes = null, pauseAt = 0, BG3 = null, tabKey = false;
  // ---- 45j (Games Polish, lap 4): an ORDER MEDAL read from the order stars players already have (no new save field), the Crown look,
  // a banner when a rush reaches a star, Tab stays inside the card, H closes it ----
  const OMED = [10, 18, 25], MEDN = ['', 'Bronze', 'Silver', 'Gold'], MEDC = [null, ['#C98B5A', '#8F5A32'], ['#D5D8DC', '#878E96'], ['#F6D45A', '#B98A22']];
  let rSt = 0;   // stars reached so far in this rush (for the banner)
  // ---- 47f (Games Polish, lap 5): MEDALS read from the records players already have, a Medals page (the card's fourth tab),
  // the Slate Tray for 6 medal points (a switch on that page; `tr` 0 | 1 is the only new record field), five banners can wait ----
  const MDS = [{k:'bs', lim:[3000, 8000, 20000], n:'Top Scorer', lab:'Best score'}, {k:'bl', lim:[2, 3, 4], n:'Level Climber', lab:'Top level'}, {k:'bc', lim:[3, 5, 7], n:'Chain Maker', lab:'Longest chain'},
    {k:'gm', lim:[500, 2500, 10000], n:'Gem Collector', lab:'Gems cleared'}, {k:'od', lim:OMED, n:'Order Filler', lab:'Order stars', old:1}, {k:'rc', lim:[3, 4, 6], n:'Rush Chainer', lab:'Rush chain'}];
  const TRAY_NEED = 6, mdVal = e => e.k == 'od' ? oTot() : rn(e.k), mdOf = e => recBad ? 0 : e.lim.filter(v => mdVal(e) >= v).length, mPts = () => MDS.reduce((p, e) => p + mdOf(e), 0);
  const trayOpen = () => mPts() >= TRAY_NEED, trayNow = () => trayOpen() && REC.tr == 1;
  let md0 = [0, 0, 0, 0, 0, 0], pts0 = 0, newMd = '', newMdN = 0, trayNew = false, trayOn = false, BG4 = null;   // md0 / pts0 are filled when the game opens: old bests are never announced
  // ---- 49u (Games Polish, lap 6): the Garden Tray for 12 medal points (`tr` may be 2), a beam when a striped gem clears its line and a ring when a
  // rainbow ring goes (Animations on only), a rainbow ring counts as a swap you still have and a fresh tray keeps your special gems, 1 to 4 turn the card's pages ----
  const GARD_NEED = 12, gardOpen = () => mPts() >= GARD_NEED, gardNow = () => gardOpen() && REC.tr == 2;
  let gardOn = false, BG5 = null, trayNm = 'Slate', beams = [], bursts = [];
  const traySync = () => { trayOn = trayNow(); gardOn = gardNow(); if (trayOn && !BG4) BG4 = mkBg(3); if (gardOn && !BG5) BG5 = mkBg(4); };
  const onStripe = (x, y, sp, k) => { if (low()) return; beams.push({x, y, sp, k, t:.36}); if (beams.length > 12) beams.shift(); A.tone(330,.14,'sawtooth',.03); };
  const hasRing = () => !!B && B.some(r => r.some(q => q && q.sp == 3)), canGo = () => anyMove() || hasRing();   // a rainbow ring can always be swapped, so the tray is not out of swaps
  const ringMove = () => { for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x] && B[y][x].sp == 3) return x + 1 < N ? [[x,y],[x+1,y]] : [[x,y],[x-1,y]]; return null; };
  // a fresh tray keeps the special gems where they are (they were earned); only plain gems are dealt again
  const freshFill = () => { const ks = []; for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x] && B[y][x].sp) ks.push([x, y, B[y][x].k, B[y][x].sp]);
    fill(); if (!ks.length) return; ks.forEach(([x, y, k, sp]) => { B[y][x] = {k, sp, dy:0}; });
    for (let i=0;i<300;i++) { const hit = find().hit; if (!hit.size) break; hit.forEach(key => { const [x,y] = key.split(',').map(Number); if (!B[y][x].sp) B[y][x].k = rnd(); }); } };
  const leafTo = (q, x, y, len, ang, col) => { q.save(); q.translate(x, y); q.rotate(ang); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(len*.5, -len*.42, len, 0); q.quadraticCurveTo(len*.5, len*.42, 0, 0); q.closePath(); q.fillStyle = col || '#8FBF6A'; q.fill(); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.1, len*.13); q.stroke(); q.restore(); };
  const sprigTo = (q, x, y, sx, sy, k) => { leafTo(q, x, y, 13*k, sx > 0 ? 0 : Math.PI, '#8FBF6A'); leafTo(q, x, y, 13*k, sy > 0 ? Math.PI/2 : -Math.PI/2, '#6FA65A'); q.fillStyle = INK; q.beginPath(); q.arc(x, y, 4.4*k, 0, TAU); q.fill(); q.fillStyle = '#E08FB0'; q.beginPath(); q.arc(x, y, 3*k, 0, TAU); q.fill(); q.fillStyle = '#F6D45A'; q.beginPath(); q.arc(x, y, 1.2*k, 0, TAU); q.fill(); };
  // 49u: TODAY'S ORDER, one order a day made from the date (the same for everyone that day). It plays by Gem Orders' own rules (mode 'o' with `daily` set),
  // opens when DAY_NEED orders are filled, gives stars for the day only and never touches the order stars, the medals, the score or the saved game.
  // The move limits come from the same two test bots as the ten orders (limit = what 3 in 4 random games need + 2, three stars = what 3 in 4 careful games need - 1).
  const DAY_NEED = 3, DT = [{c:[14], m:16, a:10, b:13}, {c:[11,11], m:15, a:9, b:12}, {c:[14,14], m:18, a:10, b:14}, {c:[10,10,10], m:16, a:9, b:12}, {c:[13,13,13], m:19, a:11, b:15}, {c:[12], sp:2, m:19, a:7, b:13}, {c:[8,8], sp:2, m:18, a:6, b:12}, {c:[16], m:18, a:11, b:14}, {c:[12,12], six:1, m:22, a:15, b:18}];
  let daily = false, dCur = null, dCache = null, dayFix = 0;
  const dayNo = () => { if (dayFix) return dayFix; const d = new Date(); return d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate(); };
  const dailyOf = key => { let sd = (key*7 + 13) >>> 0; const r = () => { sd = (sd + 0x6D2B79F5) >>> 0; let v = Math.imul(sd ^ (sd >>> 15), 1 | sd); v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v; return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
    const ti = Math.floor(r()*DT.length), tp = DT[ti], pool = [0,1,2,3,4], need = {}; tp.c.forEach((n, i) => { if (tp.six && i == 0) { need[5] = n; return; } need[pool.splice(Math.floor(r()*pool.length), 1)[0]] = n; }); if (tp.sp) need.sp = tp.sp;
    return {n:'Today\'s order', m:tp.m, a:tp.a, b:tp.b, six:tp.six ? 1 : 0, need, key, ti}; };
  const dToday = () => { const k = dayNo(); if (!dCache || dCache.key != k) dCache = dailyOf(k); return dCache; };
  const dayOpen = () => ordersOpen() && oDone() >= DAY_NEED, dStars = () => rn('dd') == dayNo() ? Math.min(3, rn('ds')) : 0, OC = () => daily ? dCur : ORD[oi];
  const dStart = () => { if (st == 'play' || st == 'quiz' || st == 'pause' || overT > 0 || __skip || !dayOpen()) return false;
    closeHelp(); mode = 'o'; daily = true; dCur = dToday(); oi = -1; const o = dCur; score = 0; moves = o.m; level = o.six ? 3 : 1; target = Infinity; combo = 0; fill(); st = 'play'; anim = 0;
    og = {}; oMade = 0; oRes = null; rRes = null; endAsk = 0; run = {sw:0, bc:0, sp:0, gm:0}; newSk = ''; medClr(); txts = []; parts = []; ban = null; banQ = []; sel = null; hint = null; drag = null; idle = 0; cur = [3,3];
    inc('dg'); saveRec(); if (!BG2) BG2 = mkBg(1); return true; };
  const dEnd = won => { const o = dCur, used = o.m - moves, stars = won ? (used <= o.a ? 3 : used <= o.b ? 2 : 1) : 0, same = rn('dd') == o.key, was = same ? Math.min(3, rn('ds')) : 0;
    st = 'over'; overT = .7; sel = null; hint = null; drag = null; endAsk = 0;
    oRes = {won, stars, used, was, day:1, med:0, miss:oKeys(o).filter(k => oHave(k) < o.need[k]).map(k => (o.need[k] - oHave(k)) + ' ' + (k == 'sp' ? 'special' : GN[k])).join(', ')};
    if (won) { if (!same && o.key >= rn('dd')) { REC.dd = o.key; REC.ds = stars; inc('dn'); if (stars == 3) inc('d3'); } else if (same && stars > was) { REC.ds = stars; if (stars == 3) inc('d3'); }   /* a worse try never lowers the day's stars */ A.sfx('win'); } else A.sfx('over');
    saveRec(); };
  const medNews = () => { if (recBad) return; MDS.forEach((e, j) => { const m = mdOf(e); if (m > md0[j]) { md0[j] = m; newMdN++; newMd = MEDN[m]+' medal: '+e.n;
        if (!e.old) { say(MEDN[m].toUpperCase()+' MEDAL: '+e.n.toUpperCase()); A.tone(784,.09,'sine',.05); setTimeout(() => A.tone(1175,.14,'sine',.05), 100); } } });   /* the order medal has its own line on the ORDER FILLED screen (45j) */
    const p = mPts(); if (pts0 < TRAY_NEED && p >= TRAY_NEED && REC.tr == null) { REC.tr = 1; trayOn = true; trayNew = true; trayNm = 'Slate'; if (!BG4) BG4 = mkBg(3); say('NEW TRAY: SLATE'); saveRec(); }
    if (pts0 < GARD_NEED && p >= GARD_NEED) { REC.tr = 2; traySync(); trayNew = true; trayNm = 'Garden'; say('NEW TRAY: GARDEN'); saveRec(); }   /* 49u: earned in play it is put on; old records open it and leave the tray as it was */ pts0 = p; };
  const medLine = () => newMdN || trayNew ? [(newMdN > 1 ? newMdN+' new medals' : newMdN ? 'New: '+newMd : 'New') + (trayNew ? (newMdN ? ', and the '+trayNm+' Tray' : ': the '+trayNm+' Tray') : '')] : [];
  const medClr = () => { newMd = ''; newMdN = 0; trayNew = false; };
  const oTot = () => oStars().reduce((a, v) => a + v, 0), oMed = () => OMED.filter(v => oTot() >= v).length, crownOpen = () => oMed() >= 3 || rStars(rn('rb')) >= 3;
  const medalTo = (q, x, y, r, tier) => { q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; const lw = Math.max(1.3, r*.17), cy = y + r*.22;
    if (!tier) { q.setLineDash([r*.5, r*.42]); q.strokeStyle = '#8C8778'; q.lineWidth = lw; q.beginPath(); q.arc(x, cy, r*.78, 0, TAU); q.stroke(); q.restore(); return; }
    for (const s of [-1, 1]) { q.beginPath(); q.moveTo(x + s*r*.08, y - r*.1); q.lineTo(x + s*r*.78, y - r*1.22); q.lineTo(x + s*r*.2, y - r*1.22); q.lineTo(x - s*r*.36, y - r*.3); q.closePath(); q.fillStyle = s < 0 ? '#D9624F' : '#6FA8CF'; q.fill(); q.strokeStyle = INK; q.lineWidth = lw; q.stroke(); }
    q.fillStyle = MEDC[tier][0]; q.beginPath(); q.arc(x, cy, r*.8, 0, TAU); q.fill(); q.strokeStyle = INK; q.lineWidth = lw; q.stroke();
    q.beginPath(); for (let i=0;i<10;i++) { const a = -Math.PI/2 + i*Math.PI/5, R = i%2 ? r*.2 : r*.46; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*R, cy + Math.sin(a)*R); } q.closePath(); q.fillStyle = MEDC[tier][1]; q.fill(); q.restore(); };
  const rLine = () => (rSt < 3 ? 'Next star at '+A.fmt(R_STAR[rSt]) : 'Three stars!') + (rn('rb') ? ', best '+A.fmt(rn('rb')) : '');   // the line over the rush clock bar
  const rStarCheck = () => { if (mode != 'r') return; const n = rStars(score); if (n > rSt) { rSt = n; say(n == 3 ? 'THREE STARS!' : n == 2 ? 'TWO STARS!' : 'ONE STAR!'); A.tone(784,.09,'sine',.05); setTimeout(() => A.tone(1047,.14,'sine',.05), 90); } };
  const rushOpen = () => rn('bs') >= R_NEED, rStars = v => R_STAR.filter(q => v >= q).length, clock = v => { const n = Math.max(0, Math.ceil(v)); return Math.floor(n/60)+':'+String(n%60).padStart(2, '0'); };
  const rStart = () => { if (st == 'play' || st == 'quiz' || st == 'pause' || overT > 0 || __skip || !rushOpen()) return false;
    closeHelp(); mode = 'r'; daily = false; oi = -1; oRes = null; rRes = null; score = 0; moves = 9999; level = 1; target = Infinity; combo = 0; fill(); st = 'play'; anim = 0; rT = R_T; rSt = 0;
    og = {}; oMade = 0; endAsk = 0; run = {sw:0, bc:0, sp:0, gm:0}; newSk = ''; medClr(); txts = []; parts = []; ban = null; banQ = []; sel = null; hint = null; drag = null; idle = 0; cur = [3,3];
    inc('rg'); saveRec(); if (!BG3) BG3 = mkBg(2); return true; };
  const rEnd = () => { if (mode != 'r' || (st != 'play' && st != 'pause')) return; const was = rn('rb'), o0 = SK.map(skOpen); st = 'over'; overT = .7; sel = null; hint = null; drag = null;
    rRes = {score, was, best:score > was, stars:rStars(score), left:Math.ceil(rT)}; up('rb', score); up('rc', run.bc); inc('rf'); SK.forEach((e, j) => { if (!o0[j] && skOpen(e)) { REC.sk = e.k; skin = e.k; newSk = e.n; } }); medNews(); saveRec(); A.sfx(score > was && was > 0 ? 'win' : 'over'); };
  const rPause = () => { if (mode != 'r' || st != 'play' || rT <= 0) return; st = 'pause'; pauseAt = performance.now(); sel = null; drag = null; hint = null; };
  const rGo = () => { if (st != 'pause' || performance.now() - pauseAt < 350) return; st = 'play'; idle = 0; };
  const rAway = () => { if (document.hidden || !document.hasFocus()) rPause(); }, rBlur = () => rPause();   // the clock never runs for nobody
  window.addEventListener('blur', rBlur); document.addEventListener('visibilitychange', rAway);
  // a small stopwatch (the rush clock, its button, its page)
  const watchTo = (q, x, y, r) => { q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; q.fillStyle = INK; q.fillRect(x - r*.22, y - r*1.5, r*.44, r*.5); q.strokeStyle = INK; q.lineWidth = r*.3; q.beginPath(); q.moveTo(x + r*.72, y - r*.98); q.lineTo(x + r*1.0, y - r*1.26); q.stroke();
    q.fillStyle = INK; q.beginPath(); q.arc(x, y, r*1.14, 0, TAU); q.fill(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(x, y, r*.86, 0, TAU); q.fill(); q.fillStyle = '#F3B3A0'; q.beginPath(); q.moveTo(x, y); q.arc(x, y, r*.86, -Math.PI/2, .35); q.closePath(); q.fill();
    q.strokeStyle = INK; q.lineWidth = Math.max(1.3, r*.2); q.beginPath(); q.moveTo(x, y); q.lineTo(x, y - r*.6); q.moveTo(x, y); q.lineTo(x + r*.5, y + r*.2); q.stroke(); q.restore(); };
  const sc = v => { if (mode == 'c') api.score(v); };   // an order's points never reach the arcade
  const fresh = () => performance.now() - helpAt < 350;   // the tap that opened the card cannot also press something on it
  const oStars = () => { const a = Array.isArray(REC.od) ? REC.od : []; return ORD.map((_, i) => { const v = a[i] | 0; return v >= 1 && v <= 3 ? v : 0; }); };
  const oDone = () => oStars().filter(v => v > 0).length, ordersOpen = () => rn('bs') >= O_NEED, oOpen = i => i == 0 || oStars()[i-1] > 0;
  const oKeys = o => Object.keys(o.need), oHave = k => k == 'sp' ? oMade : (og[k] || 0);
  const oLeft = () => { let n = 0; const o = OC(); for (const k of oKeys(o)) n += Math.max(0, o.need[k] - oHave(k)); return n; };
  const oHit = k => { if (k >= 0) og[k] = (og[k] || 0) + 1; };
  const oStart = i => { if (st == 'play' || st == 'quiz' || st == 'pause' || overT > 0 || __skip || !ordersOpen() || !ORD[i] || !oOpen(i)) return false;
    closeHelp(); mode = 'o'; daily = false; oi = i; const o = ORD[i]; score = 0; moves = o.m; level = o.six ? 3 : 1; target = Infinity; combo = 0; fill(); st = 'play'; anim = 0;
    og = {}; oMade = 0; oRes = null; endAsk = 0; run = {sw:0, bc:0, sp:0, gm:0}; newSk = ''; medClr(); txts = []; parts = []; ban = null; banQ = []; sel = null; hint = null; drag = null; idle = 0; cur = [3,3];
    inc('og'); saveRec(); if (!BG2) BG2 = mkBg(1); return true; };
  const oEnd = won => { if (daily) { dEnd(won); return; } const d0 = dayOpen(), o = ORD[oi], used = o.m - moves, stars = won ? (used <= o.a ? 3 : used <= o.b ? 2 : 1) : 0, was = oStars()[oi], o0 = SK.map(skOpen), m0 = oMed();
    st = 'over'; overT = .7; sel = null; hint = null; drag = null; endAsk = 0;
    oRes = {won, stars, used, was, miss:oKeys(o).filter(k => oHave(k) < o.need[k]).map(k => (o.need[k] - oHave(k)) + ' ' + (k == 'sp' ? 'special' : GN[k])).join(', ')};
    if (won) { if (stars > was) { const a = oStars(); a[oi] = stars; REC.od = a; } inc('ow');
      SK.forEach((e, j) => { if (!o0[j] && skOpen(e)) { REC.sk = e.k; skin = e.k; newSk = e.n; } }); A.sfx('win'); oRes.med = oMed(); oRes.medUp = oRes.med > m0; oRes.tot = oTot(); medNews(); if (!d0 && dayOpen()) say('NEW: TODAY\'S ORDER'); } else A.sfx('over');
    saveRec(); };
  const oAfter = () => { if (oLeft() == 0) oEnd(true); else if (moves <= 0) oEnd(false); else if (!canGo()) { freshFill(); onFresh(); } };
  const oLeave = () => { if (mode == 'c' || st == 'quiz') return false; mode = 'c'; daily = false; oi = -1; oRes = null; rRes = null; rT = 0; st = 'ready'; score = 0; moves = 30 + 3*A.U('moves'); level = 1; target = 2500; combo = 0; anim = 0;
    sel = null; hint = null; drag = null; endAsk = 0; txts = []; parts = []; ban = null; banQ = []; newSk = ''; medClr(); overT = .35; return true; };
  const oQuitAsk = () => { if (mode != 'o' || st != 'play') return; if (moves == OC().m || endAsk > 0) { oLeave(); A.sfx('blip'); } else endAsk = 3; };
  const starTo = (q, x, y, r, on) => { q.beginPath(); for (let i=0;i<10;i++) { const a = -Math.PI/2 + i*Math.PI/5, R = i%2 ? r*.46 : r; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*R, y + Math.sin(a)*R); } q.closePath(); q.lineJoin = 'round'; q.fillStyle = on ? '#F6D45A' : '#CFC8B4'; q.fill(); q.strokeStyle = INK; q.lineWidth = Math.max(1.4, r*.17); q.stroke(); };
  const lockTo = (q, x, y, s) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = s*.36; q.beginPath(); q.arc(x, y - s*.3, s*.52, Math.PI, 0); q.stroke(); q.fillStyle = '#E8B83F'; q.beginPath(); if (q.roundRect) q.roundRect(x - s*.85, y - s*.3, s*1.7, s*1.3, s*.25); else q.rect(x - s*.85, y - s*.3, s*1.7, s*1.3); q.fill(); q.lineWidth = Math.max(1.4, s*.24); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(x, y + s*.32, s*.2, 0, TAU); q.fill(); };
  const tickTo = (q, x, y, s) => { q.lineJoin = 'round'; q.lineCap = 'round'; for (const [c0, lw] of [[INK, s*.9], ['#6FA65A', s*.45]]) { q.strokeStyle = c0; q.lineWidth = lw; q.beginPath(); q.moveTo(x - s*.8, y); q.lineTo(x - s*.2, y + s*.62); q.lineTo(x + s*.9, y - s*.7); q.stroke(); } };

  // ---- the rules (unchanged; the on... calls only tell the new drawing what happened) ----
  const rnd = () => Math.floor(Math.random()*(level >= 3 ? 6 : 5));
  const at = (x, y) => x>=0 && y>=0 && x<N && y<N ? B[y][x] : null;
  const fill = () => { B = Array.from({length:N}, () => Array.from({length:N}, () => ({k:rnd(), sp:0, dy:0})));
    let again = true; while (again) { again = false; for (let y=0;y<N;y++) for (let x=0;x<N;x++) if ((x>1 && B[y][x].k==B[y][x-1].k && B[y][x].k==B[y][x-2].k) || (y>1 && B[y][x].k==B[y-1][x].k && B[y][x].k==B[y-2][x].k)) { B[y][x].k = rnd(); again = true; } } };
  const find = () => { const hit = new Set(), runs = [];
    for (let y=0;y<N;y++) { let s=0; for (let x=1;x<=N;x++) { if (x<N && B[y][x] && B[y][s] && B[y][x].k==B[y][s].k) continue; if (x-s>=3) { runs.push({len:x-s, cells:[...Array(x-s)].map((_,i)=>[s+i,y])}); for (let i=s;i<x;i++) hit.add(i+','+y); } s = x; } }
    for (let x=0;x<N;x++) { let s=0; for (let y=1;y<=N;y++) { if (y<N && B[y][x] && B[s][x] && B[y][x].k==B[s][x].k) continue; if (y-s>=3) { runs.push({len:y-s, cells:[...Array(y-s)].map((_,i)=>[x,s+i])}); for (let i=s;i<y;i++) hit.add(x+','+i); } s = y; } }
    return {hit, runs}; };
  const clear = () => { const {hit, runs} = find(); if (!hit.size) return false; combo++;
    const extra = new Set(hit); hit.forEach(key => { const [x,y] = key.split(',').map(Number), cell = B[y][x]; if (cell.sp == 1) for (let i=0;i<N;i++) { extra.add(i+','+y); } if (cell.sp == 2) for (let i=0;i<N;i++) extra.add(x+','+i); if (cell.sp == 1 || cell.sp == 2) onStripe(x, y, cell.sp, cell.k); if (cell.sp == 3) for (let yy=0;yy<N;yy++) for (let xx=0;xx<N;xx++) if (B[yy][xx].k == cell.k) extra.add(xx+','+yy); });
    const keep = {}; runs.forEach(r => { if (r.len >= 4) { const [x,y] = r.cells[Math.floor(r.len/2)]; keep[x+','+y] = {k:B[y][x].k, sp: r.len >= 5 ? 3 : (r.cells[0][1]==r.cells[1][1] ? 1 : 2)}; } });
    extra.forEach(key => { const [x,y] = key.split(',').map(Number); if (mode == 'o' && !keep[key]) oHit(B[y][x].k); pops.push({x:OX+x*S+S/2, y:OY+y*S+S/2, col:COL[B[y][x].k], t:.4}); B[y][x] = keep[key] ? {...keep[key], dy:0} : null; });
    const s0 = score; score += Math.round(extra.size * 20 * combo * (combo > 1 ? 1 + .1*(mode == 'r' ? 0 : A.U('combo')) : 1)); sc(score); A.tone(500+combo*90,.08,'triangle',.05); onClear(extra, keep, score - s0);
    for (let x=0;x<N;x++) { let wy = N-1; for (let y=N-1;y>=0;y--) if (B[y][x]) { const cell = B[y][x]; B[y][x] = null; B[wy][x] = cell; cell.dy = (wy - y)*S; wy--; } for (let y=wy;y>=0;y--) B[y][x] = {k:rnd(), sp:0, dy:(wy+1)*S}; }
    anim = .22; return true; };
  const anyMove = () => { for (let y=0;y<N;y++) for (let x=0;x<N;x++) for (const [dx,dy] of [[1,0],[0,1]]) { const x2=x+dx, y2=y+dy; if (x2>=N||y2>=N) continue; [B[y][x],B[y2][x2]]=[B[y2][x2],B[y][x]]; const ok = find().hit.size>0; [B[y][x],B[y2][x2]]=[B[y2][x2],B[y][x]]; if (ok) return true; } return false; };
  const swap = (a, b) => { const A1 = B[a[1]][a[0]], B1 = B[b[1]][b[0]]; B[a[1]][a[0]] = B1; B[b[1]][b[0]] = A1;
    if (!find().hit.size && !(A1.sp==3 || B1.sp==3)) { B[a[1]][a[0]] = A1; B[b[1]][b[0]] = B1; A.sfx('bad'); return; }
    if (A1.sp == 3 || B1.sp == 3) { const k = A1.sp==3 ? B1.k : A1.k; let n = 0; for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x].k == k || B[y][x].sp==3) { if (mode == 'o') oHit(B[y][x].k); pops.push({x:OX+x*S+S/2, y:OY+y*S+S/2, col:COL[B[y][x].k], t:.4}); B[y][x] = {k:-1}; n++; }
      for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x].k == -1) B[y][x] = null; score += n*40; for (let x=0;x<N;x++) { let wy = N-1; for (let y=N-1;y>=0;y--) if (B[y][x]) { const cell = B[y][x]; B[y][x] = null; B[wy][x] = cell; cell.dy = (wy-y)*S; wy--; } for (let y=wy;y>=0;y--) B[y][x] = {k:rnd(), sp:0, dy:(wy+1)*S}; } anim = .22; A.sfx('win');
      sc(score); onRainbow(n);   /* 39i: the arcade's score line used to lag behind until the next match */ }
    combo = 0; moves--; anim = Math.max(anim, .01); };
  const start = () => { if (__skip) { __skip = false; return; } score = 0; moves = 30 + 3*A.U('moves'); level = 1; target = 2500; combo = 0; fill(); for (let k=0;k<A.U('special');k++) { const x = Math.floor(Math.random()*N), y = Math.floor(Math.random()*N); B[y][x].sp = 1 + (k%2); } st = 'play'; api.score(0); };

  // ---- 39i: input. One swap goes through doSwap, which calls the old swap() and only adds the slide or the shake-back ----
  const doSwap = (a, b) => { if (st != 'play' || anim > 0 || (mode == 'r' && rT <= 0) || !at(a[0],a[1]) || !at(b[0],b[1])) return false; idle = 0; hint = null;
    const m0 = moves, rb = B[a[1]][a[0]].sp == 3 || B[b[1]][b[0]].sp == 3; swap(a, b);
    if (moves < m0) { run.sw++; if (rb && !low()) { bursts.push({x:OX + (a[0]+b[0]+1)*S/2, y:OY + (a[1]+b[1]+1)*S/2, t:.5}); if (bursts.length > 4) bursts.shift(); } if (!rb && !low()) { const ca = B[a[1]][a[0]], cb = B[b[1]][b[0]]; ca.ox = (b[0]-a[0])*S; ca.oy = (b[1]-a[1])*S; cb.ox = -ca.ox; cb.oy = -ca.oy; anim = Math.max(anim, .13); } return true; }
    if (!low()) bad = {a:a.slice(), b:b.slice(), t:.24}; return false; };
  // a saved game continues where it was (39i: the first tap used to do nothing and the second one threw the saved game away)
  const begin = () => { if (helpOpen || overT > 0 || (st != 'ready' && st != 'over')) return;
    if (mode == 'r') { rStart(); return; }
    if (mode == 'o' && daily) { dStart(); return; }   // 49u: today's order again (or the new day's)
    if (mode == 'o') { if (oRes && oRes.won) { if (oi + 1 < ORD.length) oStart(oi + 1); else openHelp(1); } else oStart(oi); return; }   // 41q: the next order, the same one again, or the list after the last one
    if (__skip && st == 'ready') { __skip = false; st = 'play'; anim = Math.max(anim, .01); return; }
    __skip = false; start(); badSave = null; run = {sw:0, bc:0, sp:0, gm:0}; pb0 = rn('bs'); saidBest = false; newSk = ''; medClr(); txts = []; parts = []; ban = null; banQ = []; sel = null; hint = null; idle = 0; cur = [3,3]; };
  const inB = (q, r) => q.x >= r.x && q.x <= r.x+r.w && q.y >= r.y && q.y <= r.y+r.h;
  const inHB = q => q.x >= HB.x && q.x <= HB.x+HB.w && q.y >= HB.y && q.y <= HB.y+HB.h;
  const pd = e => { const q = pt(c, e, w, h); idle = 0; hint = null; kbd = false;
    if (st == 'pause') { if (performance.now() - pauseAt < 350) return; if (inB(q, OB)) rEnd(); else rGo(); return; }
    if (st != 'play') { if (st == 'quiz' || helpOpen) return; if (inHB(q)) { openHelp(0); return; } if (inB(q, OB)) { openHelp(1); return; } if (inB(q, RB)) { openHelp(2); return; } begin(); return; }
    if (mode == 'r' && inB(q, PB)) { rPause(); return; }
    if (mode == 'o' && inB(q, EB)) { oQuitAsk(); return; }
    if (anim > 0) return;
    const x = Math.floor((q.x-OX)/S), y = Math.floor((q.y-OY)/S); if (!at(x,y)) { sel = null; return; }
    if (sel && Math.abs(sel[0]-x) + Math.abs(sel[1]-y) == 1) { const from = sel; sel = null; doSwap(from, [x,y]); }
    else { sel = [x,y]; cur = [x,y]; A.sfx('blip'); drag = {x, y, px:q.x, py:q.y}; try { c.setPointerCapture(e.pointerId); } catch(_) {} } };
  // slide a gem toward the one beside it: the swap happens as soon as the finger or mouse has gone far enough
  const pm = e => { if (!drag) return; if (st != 'play' || anim > 0) { drag = null; return; } const q = pt(c, e, w, h), dx = q.x - drag.px, dy = q.y - drag.py; if (Math.max(Math.abs(dx), Math.abs(dy)) < S*.42) return;
    const from = [drag.x, drag.y], to = Math.abs(dx) > Math.abs(dy) ? [drag.x + Math.sign(dx), drag.y] : [drag.x, drag.y + Math.sign(dy)]; drag = null; if (at(to[0], to[1])) { sel = null; doSwap(from, to); } };
  const pu = () => { drag = null; };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu);
  // keys: arrows or W A S D move the frame, Space or Enter picks a gem up, an arrow then swaps it that way
  const offK = A.keys(e => { if (helpOpen || e.ctrlKey || e.metaKey || e.altKey) return false; const k = e.key.length == 1 ? e.key.toLowerCase() : e.key, go = k == ' ' || k == 'Enter';
    if (st == 'pause') { if (!e.repeat) { if (k == 'q') { if (performance.now() - pauseAt >= 350) rEnd(); } else if (go) rGo(); } return go || k == 'q' ? undefined : false; }
    if (st != 'play') { if (go && !e.repeat) begin(); else if (!e.repeat && st != 'quiz' && (k == 'o' || k == 'g' || k == 'h')) openHelp(k == 'o' ? 1 : k == 'g' ? 2 : 0); return go ? undefined : false; }
    if (mode == 'r' && k == 'q') { if (!e.repeat) rPause(); return; }
    if (mode == 'o' && k == 'q') { if (!e.repeat) oQuitAsk(); return; }
    const d = k == 'ArrowLeft' || k == 'a' ? [-1,0] : k == 'ArrowRight' || k == 'd' ? [1,0] : k == 'ArrowUp' || k == 'w' ? [0,-1] : k == 'ArrowDown' || k == 's' ? [0,1] : null;
    if (!d && !go) return false; kbd = true; idle = 0; hint = null; if (anim > 0) return;
    if (go) { if (e.repeat) return; if (sel && sel[0] == cur[0] && sel[1] == cur[1]) sel = null; else { sel = cur.slice(); A.sfx('blip'); } return; }
    if (sel) { const from = sel, to = [sel[0]+d[0], sel[1]+d[1]]; if (at(to[0], to[1])) { sel = null; if (doSwap(from, to)) cur = to; else cur = from; } return; }
    cur = [Math.max(0, Math.min(N-1, cur[0]+d[0])), Math.max(0, Math.min(N-1, cur[1]+d[1]))]; });
  // a swap that would work, for the hint (the same test anyMove uses)
  const findMove = () => { for (let y=0;y<N;y++) for (let x=0;x<N;x++) for (const [dx,dy] of [[1,0],[0,1]]) { const x2=x+dx, y2=y+dy; if (x2>=N||y2>=N) continue; [B[y][x],B[y2][x2]]=[B[y2][x2],B[y][x]]; const ok = find().hit.size>0; [B[y][x],B[y2][x2]]=[B[y2][x2],B[y][x]]; if (ok) return [[x,y],[x2,y2]]; } return null; };

  // ---- 39i: drawing ----
  const GC = [['#D9624F','#F3B3A0','#A8432F'], ['#E8B83F','#F9E7A8','#B98A22'], ['#6FA65A','#B5D99B','#4A7A3C'], ['#6FA8CF','#C2DFEF','#467A9E'], ['#9C7FC4','#D2C0EA','#6F5596'], ['#E08FB0','#F8CFDF','#B0607F']];
  const shape = (q, k, r) => { q.beginPath();
    if (k == 0) { q.moveTo(0,-r*1.1); q.lineTo(r*.95,0); q.lineTo(0,r*1.1); q.lineTo(-r*.95,0); q.closePath(); }
    else if (k == 1) q.arc(0, 0, r*.95, 0, TAU);
    else if (k == 2) { q.moveTo(0,-r*.98); q.lineTo(r*1.04,r*.8); q.lineTo(-r*1.04,r*.8); q.closePath(); }
    else if (k == 3) { if (q.roundRect) q.roundRect(-r*.84,-r*.84,r*1.68,r*1.68,r*.3); else q.rect(-r*.84,-r*.84,r*1.68,r*1.68); }
    else if (k == 4) { for (let i=0;i<10;i++) { const a = -Math.PI/2 + i*Math.PI/5, R = i%2 ? r*.55 : r*1.14; q[i ? 'lineTo' : 'moveTo'](Math.cos(a)*R, Math.sin(a)*R); } q.closePath(); }
    else { q.moveTo(0, r*1.0); q.bezierCurveTo(-r*1.55, -r*.05, -r*.8, -r*1.3, 0, -r*.5); q.bezierCurveTo(r*.8, -r*1.3, r*1.55, -r*.05, 0, r*1.0); q.closePath(); } };
  // one gem on any canvas: k = which gem (0 diamond, 1 round, 2 triangle, 3 square, 4 star, 5 heart), sp = 0 plain, 1 striped across, 2 striped up and down, 3 rainbow ring
  const gemTo = (q, k, x, y, r, look, sp, tt) => { const cc = GC[k] || GC[0]; q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineCap = 'round';
    if (sp == 3) { const R = r*1.26; q.strokeStyle = INK; q.lineWidth = 7; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.stroke(); q.lineWidth = 3.6; q.lineCap = 'butt'; for (let i=0;i<6;i++) { q.strokeStyle = GC[i][0]; q.beginPath(); q.arc(0, 0, R, (tt||0) + i*TAU/6, (tt||0) + (i+1)*TAU/6 + .02); q.stroke(); } q.lineCap = 'round'; }
    shape(q, k, r); q.fillStyle = cc[0]; q.fill();
    q.save(); shape(q, k, r); q.clip();
    q.fillStyle = cc[2]; q.globalAlpha = .6; q.fillRect(-r*1.6, r*.3, r*3.2, r*1.4); q.globalAlpha = 1;
    q.fillStyle = cc[1]; q.beginPath(); q.ellipse(-r*.3, -r*.36, r*.34, r*.17, -.6, 0, TAU); q.fill();
    if (look == 'frost') { q.fillStyle = '#FBF7EE'; q.globalAlpha = .88; q.beginPath(); q.moveTo(-r*1.6,-r*1.4); q.lineTo(r*1.6,-r*1.4); q.lineTo(r*1.6,-r*.5); q.quadraticCurveTo(r*.6,-r*.1, 0,-r*.5); q.quadraticCurveTo(-r*.7,-r*.9,-r*1.6,-r*.45); q.closePath(); q.fill(); q.globalAlpha = 1; }
    if (look == 'facet') { const fa = i => [Math.cos(.5 + i*TAU/6)*r*1.8, Math.sin(.5 + i*TAU/6)*r*1.8]; q.fillStyle = cc[1]; q.globalAlpha = .5; q.beginPath(); q.moveTo(0, -r*.06); q.lineTo(...fa(3)); q.lineTo(...fa(4)); q.closePath(); q.fill(); q.fillStyle = cc[2]; q.globalAlpha = .35; q.beginPath(); q.moveTo(0, -r*.06); q.lineTo(...fa(0)); q.lineTo(...fa(1)); q.closePath(); q.fill(); q.globalAlpha = 1; q.strokeStyle = cc[2]; q.lineWidth = 1.4; q.beginPath(); for (let i=0;i<6;i++) { q.moveTo(0, -r*.06); q.lineTo(...fa(i)); } q.stroke(); }
    if (sp == 1 || sp == 2) { if (sp == 2) q.rotate(Math.PI/2); q.fillStyle = INK; q.fillRect(-r*1.6, -r*.26, r*3.2, r*.52); q.fillStyle = '#FBF7EE'; q.fillRect(-r*1.6, -r*.26 + 1.6, r*3.2, r*.52 - 3.2); }
    q.restore();
    if (look == 'carved') { q.save(); q.scale(.5, .5); shape(q, k, r); q.strokeStyle = cc[2]; q.lineWidth = 4.4; q.stroke(); q.restore(); }
    shape(q, k, r); q.strokeStyle = INK; q.lineWidth = look == 'gold' ? 5.2 : 2.6; q.stroke();
    if (look == 'gold') { shape(q, k, r); q.strokeStyle = '#F6D45A'; q.lineWidth = 2; q.stroke(); }
    if (look == 'crown') { const cw = r*.56, ch = r*.4; q.beginPath(); q.moveTo(-cw, ch); q.lineTo(-cw, -ch*.55); q.lineTo(-cw*.46, ch*.1); q.lineTo(0, -ch); q.lineTo(cw*.46, ch*.1); q.lineTo(cw, -ch*.55); q.lineTo(cw, ch); q.closePath(); q.fillStyle = '#F6D45A'; q.fill(); q.strokeStyle = INK; q.lineWidth = Math.max(1.2, r*.13); q.stroke(); }
    if (sp == 1 || sp == 2) { if (sp == 2) q.rotate(Math.PI/2); for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*(r*1.06+6.5), 0); q.lineTo(s*(r*1.06), -4.6); q.lineTo(s*(r*1.06), 4.6); q.closePath(); q.fillStyle = '#FBF7EE'; q.fill(); q.strokeStyle = INK; q.lineWidth = 1.6; q.stroke(); } }
    q.restore(); };
  const rr2 = (q, x, y, W, H, r) => { q.beginPath(); if (q.roundRect) q.roundRect(x, y, W, H, r); else q.rect(x, y, W, H); };
  // the table and the wooden tray, drawn once
  const mkBg = alt => { const b = document.createElement('canvas'); b.width = w*2; b.height = h*2; const q = b.getContext('2d'); q.scale(2, 2);
    const PA = [['#3A2B3F','#8A5A33','#6E4622','#3F2F46','#35273B'], ['#2C4A40','#B08048','#8A5F2E','#34554A','#2B463D'], ['#27364F','#9C6B4A','#74492E','#31435F','#283852'], ['#2A2C30','#C9A871','#A68650','#454A51','#3A3E45'], ['#2B3527','#C99A4E','#A67A34','#4E6B45','#445E3D']][alt|0];   // 47f: the fourth is the Slate Tray
    q.fillStyle = PA[0]; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,255,255,.04)'; for (let i=0;i<7;i++) { q.beginPath(); q.moveTo(i*110-60, 0); q.lineTo(i*110-10, 0); q.lineTo(i*110-190, h); q.lineTo(i*110-240, h); q.closePath(); q.fill(); }
    const X = OX-12, Y = OY-12, W = N*S+24; q.fillStyle = INK; rr2(q, X-2.5, Y-2.5, W+5, W+5, 16); q.fill(); q.fillStyle = PA[1]; rr2(q, X, Y, W, W, 14); q.fill();
    q.strokeStyle = PA[2]; q.lineWidth = 1.6; q.lineCap = 'round'; q.beginPath(); for (let i=0;i<9;i++) { const yy = Y + 30 + i*50; q.moveTo(X+2.5, yy); q.lineTo(X+7, yy+9); q.moveTo(X+W-6, yy+16); q.lineTo(X+W-2.5, yy+24); const xx = X + 34 + i*50; q.moveTo(xx, Y+2.5); q.lineTo(xx+10, Y+6.5); q.moveTo(xx+18, Y+W-6); q.lineTo(xx+27, Y+W-2.5); } q.stroke();
    q.fillStyle = 'rgba(255,255,255,.16)'; rr2(q, X+10, Y+2.5, W-20, 2.6, 1.3); q.fill();
    q.fillStyle = INK; rr2(q, OX-2.5, OY-2.5, N*S+5, N*S+5, 7); q.fill();
    q.save(); rr2(q, OX, OY, N*S, N*S, 5); q.clip(); for (let y=0;y<N;y++) for (let x=0;x<N;x++) { q.fillStyle = (x+y)%2 ? PA[3] : PA[4]; q.fillRect(OX+x*S, OY+y*S, S, S); } q.restore();
    if (alt == 3) for (const [sx, sy] of [[0,0],[1,0],[0,1],[1,1]]) { const cx = OX - 6 + sx*(N*S + 12), cy = OY - 6 + sy*(N*S + 12); q.fillStyle = INK; q.beginPath(); q.arc(cx, cy, 4.6, 0, TAU); q.fill(); q.fillStyle = '#F6D45A'; q.beginPath(); q.arc(cx, cy, 2.9, 0, TAU); q.fill(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(cx - .9, cy - .9, .9, 0, TAU); q.fill(); }   // four brass studs
    if (alt == 4) for (const [sx, sy] of [[0,0],[1,0],[0,1],[1,1]]) sprigTo(q, OX - 6 + sx*(N*S + 12), OY - 6 + sy*(N*S + 12), sx ? -1 : 1, sy ? -1 : 1, 1);   // 49u: the Garden Tray has a flower and two leaves on every corner
    return b; };
  const BG = mkBg();
  // a small picture of a tray (the Medals page): alt as in mkBg
  const trayPic = (q, alt, x, y, sz) => { const P = alt == 4 ? ['#C99A4E','#4E6B45','#445E3D'] : alt == 3 ? ['#C9A871','#454A51','#3A3E45'] : ['#8A5A33','#3F2F46','#35273B'], c4 = (sz - 12)/4; q.fillStyle = INK; rr2(q, x - 2, y - 2, sz + 4, sz + 4, 7); q.fill(); q.fillStyle = P[0]; rr2(q, x, y, sz, sz, 5.5); q.fill(); q.fillStyle = INK; q.fillRect(x + 4.5, y + 4.5, sz - 9, sz - 9);
    for (let j=0;j<4;j++) for (let i=0;i<4;i++) { q.fillStyle = (i+j)%2 ? P[1] : P[2]; q.fillRect(x + 6 + i*c4, y + 6 + j*c4, c4, c4); } [[0,0,0],[3,2,1],[4,1,2],[1,3,3],[2,0,3],[3,3,0]].forEach(([k, i, j]) => gemTo(q, k, x + 6 + (i+.5)*c4, y + 6 + (j+.5)*c4, c4*.3, 'plain', 0, 0));
    if (alt == 3) for (const [sx, sy] of [[0,0],[1,0],[0,1],[1,1]]) { q.fillStyle = INK; q.beginPath(); q.arc(x + 3 + sx*(sz - 6), y + 3 + sy*(sz - 6), 2.4, 0, TAU); q.fill(); q.fillStyle = '#F6D45A'; q.beginPath(); q.arc(x + 3 + sx*(sz - 6), y + 3 + sy*(sz - 6), 1.4, 0, TAU); q.fill(); }
    if (alt == 4) for (const [sx, sy] of [[0,0],[1,0],[0,1],[1,1]]) sprigTo(q, x + 3 + sx*(sz - 6), y + 3 + sy*(sz - 6), sx ? -1 : 1, sy ? -1 : 1, .5); };
  const pill = (x, y, W, H, fillC, s, tc, fs) => { g.fillStyle = INK; rr2(g, x-2.5, y-2.5, W+5, H+5, H/2+2.5); g.fill(); g.fillStyle = fillC; rr2(g, x, y, W, H, H/2); g.fill(); g.fillStyle = tc || '#015640'; g.font = '700 '+(fs||15)+'px '+A.font; g.textAlign = 'center'; A.FT(g, s, x+W/2, y+H/2+(fs||15)*.36, W-14); };
  const overlay = (big, lines, col, stars, med) => { g.fillStyle = 'rgba(1,62,48,.82)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px '+A.font; const y0 = h/2 - 80 - lines.length*11; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0+34+i*23, w-24));
    g.fillStyle = INK; rr2(g, HB.x-2.5, HB.y-2.5, HB.w+5, HB.h+5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr2(g, HB.x, HB.y, HB.w, HB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'How to play', w/2, HB.y+23);
    if (stars != null) for (let i=0;i<3;i++) starTo(g, w/2 - 44 + i*44, y0 - 56, 17, i < stars);
    if (med) medalTo(g, 62, y0 - 14, 19, med);
    const oo = ordersOpen(); g.fillStyle = INK; rr2(g, OB.x-2.5, OB.y-2.5, OB.w+5, OB.h+5, 20); g.fill(); g.fillStyle = oo ? '#F6D45A' : '#CFC8B4'; rr2(g, OB.x, OB.y, OB.w, OB.h, 18); g.fill(); g.fillStyle = oo ? INK : '#5B564A'; g.font = '700 15px '+A.font; g.textAlign = 'center'; A.FT(g, 'Gem Orders', w/2 + (oo ? (oMed() ? -9 : 0) : 10), OB.y+23); if (!oo) lockTo(g, OB.x + 24, OB.y + 18, 7.5); else if (oMed()) medalTo(g, OB.x + OB.w - 18, OB.y + 17, 9.5, oMed());
    const ro = rushOpen(); g.fillStyle = INK; rr2(g, RB.x-2.5, RB.y-2.5, RB.w+5, RB.h+5, 20); g.fill(); g.fillStyle = ro ? '#C2DFEF' : '#CFC8B4'; rr2(g, RB.x, RB.y, RB.w, RB.h, 18); g.fill(); g.fillStyle = ro ? INK : '#5B564A'; g.font = '700 15px '+A.font; g.textAlign = 'center'; A.FT(g, 'Gem Rush', w/2 + 10, RB.y+23); if (ro) watchTo(g, RB.x + 25, RB.y + 19.5, 8); else lockTo(g, RB.x + 24, RB.y + 18, 7.5);
    if (!TOUCH) { g.fillStyle = '#D9EFE6'; g.font = '600 12px '+A.font; g.textAlign = 'center'; A.FT(g, 'Keys: H How to play (1 to 5 turn its pages), O Gem Orders, G Gem Rush', w/2, HB.y - 12, w-24); }
    if (!recBad) { g.fillStyle = '#D9EFE6'; g.font = '600 11.5px '+A.font; g.textAlign = 'center'; A.FT(g, 'Medal points: '+mPts()+' of '+(MDS.length*3)+' (the Medals page of How to play)', w/2, h - 9, w-24); } };   // 47f
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = (tb, keepT) => { if (helpOpen || st == 'play' || st == 'quiz' || st == 'pause') return; helpOpen = true; helpTab = tb == 1 ? 1 : tb == 2 ? 2 : tb == 3 ? 3 : tb == 4 ? 4 : 0; if (!keepT) { helpAt = performance.now(); tabKey = false; } backDown = false; const mk = (tag, css, s) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (s != null) e.textContent = s; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'gm-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:9px 13px;width:458px;max-height:512px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { backDown = false; tabKey = false; e.stopPropagation(); }; helpEl.onpointerdown = e => { backDown = e.target == helpEl; }; helpEl.onclick = e => { if (e.target == helpEl && backDown && !fresh()) closeHelp(); };   // 41q: only a press that began on the backdrop closes the card
    const line = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.26;margin:0 0 3px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:5px 0 3px', s));
    { const tabs = mk('div', 'display:flex;gap:6px;margin:0 0 5px'); [['How to play', 0], ['Gem Orders', 1], ['Gem Rush', 2], ['Medals', 3], ['Today', 4]].forEach(([s, i]) => { const bt = mk('button', 'flex:1 1 auto;border:'+(helpTab == i ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(helpTab == i ? '#F6E3A1' : '#EDE9D8')+';padding:'+(helpTab == i ? '2.5px' : '4px')+' 1px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:13px;color:#015640;cursor:pointer', s); bt.dataset.gp = 'gm-tab'+i; bt.dataset.go = '1'; bt.onclick = e => { if (fresh() || helpTab == i) return; const byKey = e && e.detail === 0; closeHelp(); openHelp(i, 1); if (byKey && helpEl) { const nb = helpEl.querySelector('[data-gp=gm-tab'+i+']'); if (nb) nb.focus(); } }; tabs.appendChild(bt); }); card.appendChild(tabs); }
    const finish = () => { helpEl.appendChild(card); const stl = mk('style'); stl.textContent = '[data-gp=gm-card] button:focus-visible{outline:3px solid #D9624F;outline-offset:1px}'; helpEl.appendChild(stl); wrap.appendChild(helpEl); };   // 45j: the ring sits AFTER the card, so helpEl.firstChild is still the card
    const okBtn = () => { const ok = mk('button', 'display:block;margin:7px auto 0;border:none;border-radius:999px;padding:6px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'gm-ok'; ok.onclick = () => { if (!fresh()) closeHelp(); }; return ok; };
    if (helpTab == 4) { const open = dayOpen(), can = open && !__skip, o = dToday(), ks = oKeys(o), ds = dStars();   // 49u: Today's order
      { const sl = pic(ks.length*62 + 8, 40, q => { q.fillStyle = INK; rr2(q, 1, 3, ks.length*62 + 6, 34, 10); q.fill(); q.fillStyle = '#FBF7EE'; rr2(q, 3.5, 5.5, ks.length*62 + 1, 29, 8); q.fill(); ks.forEach((k, j) => { if (k == 'sp') gemTo(q, 1, j*62 + 24, 20, 5.6, 'plain', 1, 0); else gemTo(q, +k, j*62 + 22, 20, 8, 'plain', 0, 0); q.fillStyle = '#015640'; q.font = '700 13px '+A.font; q.textAlign = 'left'; q.fillText(String(o.need[k]), j*62 + (k == 'sp' ? 41 : 36), 24.5); }); }); sl.dataset.gp = 'gm-dpic'; sl.dataset.key = o.key; sl.dataset.need = ks.map(k => k + ':' + o.need[k]).join(); sl.dataset.m = o.m; sl.style.margin = '2px auto 5px'; card.appendChild(sl); }
      line('Today\'s order.', 'One new order every day, made from the date. It plays like a Gem Order: collect the gems on the slip before the moves run out. Today you have '+o.m+' moves'+(o.six ? ', and the heart gem joins in.' : '.'));
      line('Stars.', 'Fewer moves earn more stars: 3 stars for '+o.a+' moves or fewer, 2 for '+o.b+' or fewer. Play it as often as you like. Your best stars of the day are kept and a worse try never lowers them.');
      line('Just for fun.', 'It gives no points and no tickets, and it does not count for the order stars or the medals. It is not saved if you leave in the middle.'+(TOUCH ? '' : ' With this card open, 5 turns to this page.'));
      const nt = mk('div', 'font-size:12px;font-weight:700;margin:4px 0 4px;color:#A8432F', !ordersOpen() ? 'Locked. Gem Orders open at a best score of '+O_NEED.toLocaleString('en-US')+' in Gem Match; then fill '+DAY_NEED+' of them.' : !open ? 'Locked. Fill '+DAY_NEED+' Gem Orders first (you have filled '+oDone()+').' : __skip ? 'Continue or finish your saved game first.' : ''); nt.dataset.gp = 'gm-dnote'; if (!nt.textContent) nt.style.display = 'none'; card.appendChild(nt);
      head('Your days on this device');
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'gm-drec';
      { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); const sr = pic(58, 18, q => { for (let j=0;j<3;j++) starTo(q, 11 + j*18, 9, 7, j < ds); }); sr.dataset.stars = ds; sr.dataset.gp = 'gm-dstars'; d.append(sr, mk('div', 'font-size:9.5px;font-weight:600', 'Stars today')); grid.appendChild(d); }
      [['Days filled', 'dn'], ['Three-star days', 'd3']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', A.fmt(rn(k))), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
      card.appendChild(grid);
      const foot = mk('div', 'display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap'); card.appendChild(foot);
      { const go = mk('button', 'display:block;margin:7px 0 0;border:1.5px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:'+(can ? 'pointer' : 'default')+';background:'+(can ? '#F6D45A' : '#EDE9D8')+';color:'+INK+';opacity:'+(can ? 1 : .55), ds ? 'Play it again' : 'Play today\'s order'); go.dataset.gp = 'gm-dgo'; go.dataset.open = can ? '1' : '0'; go.dataset.go = can ? '1' : '0'; go.onclick = () => { if (fresh()) return; dStart(); }; foot.appendChild(go); }
      if (mode != 'c') { const bk = mk('button', 'display:block;margin:7px 0 0;border:1.5px solid '+INK+';border-radius:999px;padding:5px 20px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#EDE9D8;color:#015640', 'Back to Gem Match'); bk.dataset.gp = 'gm-classic'; bk.dataset.go = '1'; bk.onclick = () => { if (fresh()) return; closeHelp(); oLeave(); }; foot.appendChild(bk); }
      { const ok = okBtn(); ok.style.margin = '7px 0 0'; foot.appendChild(ok); } finish(); return; }
    if (helpTab == 3) {   // 47f: the Medals page
      line('Medals.', 'Six medals, each with a bronze, a silver and a gold step. They are read from your records on this device, so a medal you have is never lost. Every step is one medal point.');
      if (recBad) { const nb = mk('div', 'font-size:12px;font-weight:700;margin:4px 0;color:#A8432F', 'Your records cannot be read on this device, so no medals are shown.'); nb.dataset.gp = 'gm-mbad'; card.appendChild(nb); }
      const grid = mk('div', 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px;margin:4px 0 0'); grid.dataset.gp = 'gm-meds';
      MDS.forEach(e => { const m = mdOf(e), v = mdVal(e), d = mk('div', 'border:1.5px solid '+INK+';border-radius:10px;background:'+(m ? '#F6E3A1' : '#EDE9D8')+';padding:3px 6px 2px 7px;overflow:hidden'); d.dataset.md = e.k; d.dataset.m = m; d.dataset.v = v;
        const tx = mk('div', 'display:flex;align-items:baseline;justify-content:space-between;gap:4px;white-space:nowrap'); tx.append(mk('span', 'font-size:12.5px;font-weight:700;line-height:1.25', e.n), mk('span', 'font-size:10.5px;font-weight:600;line-height:1.25', e.lab+': '+A.fmt(v)));
        const mr = mk('div', 'display:flex;justify-content:space-between;gap:2px'); e.lim.forEach((lv, j) => { const bx = mk('div', 'display:flex;align-items:center;gap:2px;font-size:10.5px;font-weight:700;white-space:nowrap'), pc = pic(22, 25, q => medalTo(q, 11, 13, 9, m > j ? j + 1 : 0)); pc.style.margin = '0'; pc.dataset.tier = j + 1; pc.dataset.got = m > j ? '1' : '0'; bx.append(pc, mk('span', '', lv.toLocaleString('en-US'))); mr.appendChild(bx); });
        d.append(tx, mr); grid.appendChild(d); });
      card.appendChild(grid);
      const pts = mPts(), open = trayOpen(), on = trayNow();
      const pl = mk('div', 'font-size:13px;font-weight:700;margin:7px 0 4px', 'Medal points: '+pts+' of '+(MDS.length*3)); pl.dataset.gp = 'gm-mpts'; pl.dataset.pts = pts; card.appendChild(pl);
      const tr = mk('div', 'display:flex;align-items:center;gap:9px;border:1.5px solid '+INK+';border-radius:10px;background:#EDE9D8;padding:5px 8px'); const tp = pic(128, 62, q => { trayPic(q, 0, 4, 4, 54); trayPic(q, 3, 70, 4, 54); }); tp.dataset.gp = 'gm-tpic'; tp.style.margin = '0';
      const tt = mk('div', 'flex:1;min-width:0;font-size:12px;line-height:1.25', ''); tt.append(mk('b', '', 'The Slate Tray. '), document.createTextNode(open ? 'A grey slate cloth in a birch tray with four brass studs, for Gem Match. Yours to switch on and off.' : 'A new tray for Gem Match. It opens at '+TRAY_NEED+' medal points (you have '+pts+').'));
      const sw = mk('button', 'flex:none;border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;padding:5px 12px;font-family:'+A.font+';font-weight:700;font-size:12.5px;white-space:nowrap;cursor:'+(open ? 'pointer' : 'default')+';background:'+(on ? '#F6E3A1' : '#FBF7EE')+';color:#015640;opacity:'+(open ? 1 : .55), !open ? 'Locked' : on ? 'Slate: on' : 'Slate: off');
      sw.dataset.gp = 'gm-tray'; sw.dataset.open = open ? '1' : '0'; sw.dataset.on = on ? '1' : '0'; sw.dataset.go = open ? '1' : '0';
      if (open) sw.onclick = ev => { if (fresh()) return; const byKey = ev && ev.detail === 0; REC.tr = on ? 0 : 1; traySync(); saveRec(); closeHelp(); openHelp(3, 1); if (byKey && helpEl) { const nb = helpEl.querySelector('[data-gp=gm-tray]'); if (nb) nb.focus(); } };
      tr.append(tp, tt, sw); card.appendChild(tr);
      { const gopen = gardOpen(), gon = gardNow(), gr = mk('div', 'display:flex;align-items:center;gap:9px;border:1.5px solid '+INK+';border-radius:10px;background:#EDE9D8;padding:3px 8px;margin:4px 0 0'); gr.dataset.gp = 'gm-grow';   // 49u: the Garden Tray
        const gpc = pic(56, 50, q => trayPic(q, 4, 7, 4, 42)); gpc.dataset.gp = 'gm-gpic'; gpc.style.margin = '0';
        const gt = mk('div', 'flex:1;min-width:0;font-size:12px;line-height:1.25', ''); gt.append(mk('b', '', 'The Garden Tray. '), document.createTextNode(gopen ? 'A moss cloth in a honey tray with a flower on every corner, for Gem Match.' : 'It opens at '+GARD_NEED+' medal points (you have '+pts+').'));
        const gs = mk('button', 'flex:none;border:'+(gon ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;padding:5px 12px;font-family:'+A.font+';font-weight:700;font-size:12.5px;white-space:nowrap;cursor:'+(gopen ? 'pointer' : 'default')+';background:'+(gon ? '#F6E3A1' : '#FBF7EE')+';color:#015640;opacity:'+(gopen ? 1 : .55), !gopen ? 'Locked' : gon ? 'Garden: on' : 'Garden: off');
        gs.dataset.gp = 'gm-gard'; gs.dataset.open = gopen ? '1' : '0'; gs.dataset.on = gon ? '1' : '0'; gs.dataset.go = gopen ? '1' : '0';
        if (gopen) gs.onclick = ev => { if (fresh()) return; const byKey = ev && ev.detail === 0; REC.tr = gon ? 0 : 2; traySync(); saveRec(); closeHelp(); openHelp(3, 1); if (byKey && helpEl) { const nb = helpEl.querySelector('[data-gp=gm-gard]'); if (nb) nb.focus(); } };
        gr.append(gpc, gt, gs); card.appendChild(gr); }
      card.appendChild(mk('div', 'font-size:11px;line-height:1.25;margin:5px 0 0', 'Medals and the trays are just for show: they give no points and no tickets. Gem Orders and Gem Rush keep their own trays.'));
      const foot = mk('div', 'display:flex;justify-content:center;align-items:center;gap:10px'); card.appendChild(foot);
      if (mode != 'c') { const bk = mk('button', 'display:block;margin:7px 0 0;border:1.5px solid '+INK+';border-radius:999px;padding:5px 20px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#EDE9D8;color:#015640', 'Back to Gem Match'); bk.dataset.gp = 'gm-classic'; bk.dataset.go = '1'; bk.onclick = () => { if (fresh()) return; closeHelp(); oLeave(); }; foot.appendChild(bk); }
      { const ok = okBtn(); ok.style.margin = '7px 0 0'; foot.appendChild(ok); } finish(); return; }
    if (helpTab == 2) { const open = rushOpen(), can = open && !__skip, rb = rn('rb');
      card.appendChild(pic(150, 46, q => { watchTo(q, 26, 26, 14); gemTo(q, 0, 66, 25, 12, skin, 0, 0); gemTo(q, 3, 97, 25, 12, skin, 1, 0); gemTo(q, 4, 128, 25, 12, skin, 0, 0); }));
      line('Beat the clock.', 'You have '+R_T+' seconds and as many swaps as you like. Line up 3 or more of a kind, as fast as you can. Five kinds of gem, no heart.');
      line('More time.', 'Every special gem you make (line up 4 or 5) adds '+R_ADD+' seconds. The clock never holds more than '+R_MAX+'.');
      line('Pause.', (TOUCH ? 'Tap the clock at the top right.' : 'Click the clock at the top right, or press Q.')+' The tray is covered while you wait, and the rush also pauses by itself when you leave the window.');
      line('Just for fun.', 'A rush gives no points for the arcade and no tickets, upgrades do not count in it, and a rush is not saved if you leave in the middle.'+(TOUCH ? '' : ' G opens this page.'));
      line('Stars.', R_STAR.map((v, i) => (i+1)+(i ? ' stars' : ' star')+' at '+v.toLocaleString('en-US')).join(', ')+' points. Three stars earn the Crown gem look.');
      const nt = mk('div', 'font-size:12px;font-weight:700;margin:4px 0 4px;color:#A8432F', !open ? 'Locked. Reach a best score of '+R_NEED.toLocaleString('en-US')+' in Gem Match (your best: '+A.fmt(rn('bs'))+').' : __skip ? 'Continue or finish your saved game first.' : ''); nt.dataset.gp = 'gm-rnote'; if (!nt.textContent) nt.style.display = 'none'; card.appendChild(nt);
      head('Your rush records on this device');
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'gm-rrec';
      [['Best rush', 'rb'], ['Longest chain', 'rc'], ['Rushes finished', 'rf']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', A.fmt(rn(k))), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
      { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); const sr = pic(58, 18, q => { for (let j=0;j<3;j++) starTo(q, 11 + j*18, 9, 7, j < rStars(rb)); }); sr.dataset.stars = rStars(rb); d.append(sr, mk('div', 'font-size:9.5px;font-weight:600', 'Stars')); grid.appendChild(d); }
      card.appendChild(grid);
      const foot = mk('div', 'display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap'); card.appendChild(foot);
      { const go = mk('button', 'display:block;margin:7px 0 0;border:1.5px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:'+(can ? 'pointer' : 'default')+';background:'+(can ? '#C2DFEF' : '#EDE9D8')+';color:'+INK+';opacity:'+(can ? 1 : .55), 'Start a rush'); go.dataset.gp = 'gm-rstart'; go.dataset.open = can ? '1' : '0'; go.dataset.go = can ? '1' : '0'; go.onclick = () => { if (fresh()) return; rStart(); }; foot.appendChild(go); }
      if (mode != 'c') { const bk = mk('button', 'display:block;margin:7px 0 0;border:1.5px solid '+INK+';border-radius:999px;padding:5px 20px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#EDE9D8;color:#015640', 'Back to Gem Match'); bk.dataset.gp = 'gm-classic'; bk.dataset.go = '1'; bk.onclick = () => { if (fresh()) return; closeHelp(); oLeave(); }; foot.appendChild(bk); }
      { const ok = okBtn(); ok.style.margin = '7px 0 0'; foot.appendChild(ok); } finish(); return; }
    if (helpTab == 1) { const open = ordersOpen(), stv = oStars(), can = open && !__skip;
      line('Fill the order.', 'The slip at the top shows the gems to collect. Get them all before the moves run out. A striped gem on the slip means: make special gems (line up 4 or 5).');
      line('Stars.', 'Fewer moves earn more stars (up to 3) and open the next order. All 10 filled earn the Faceted look, 25 stars a gold medal and the Crown look.');
      line('Just for fun.', 'Orders give no points and no tickets, and an order is not saved if you leave in the middle. '+(TOUCH ? 'Tap End order to stop one.' : 'End order (or Q) stops one. O opens this page.'));
      const nt = mk('div', 'font-size:12px;font-weight:700;margin:4px 0 4px;color:#A8432F', !open ? 'Locked. Reach a best score of '+O_NEED.toLocaleString('en-US')+' in Gem Match (your best: '+A.fmt(rn('bs'))+').' : __skip ? 'Continue or finish your saved game first.' : ''); nt.dataset.gp = 'gm-onote'; if (!nt.textContent) nt.style.display = 'none'; card.appendChild(nt);
      const tot = mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 3px', 'Your stars: '+stv.reduce((p, v) => p + v, 0)+' of '+(ORD.length*3)+', orders filled: '+oDone()+' of '+ORD.length); tot.dataset.gp = 'gm-otot'; tot.style.cssText += ';margin:2px 0 1px;display:flex;align-items:center;justify-content:space-between;gap:4px;white-space:nowrap';
      { const mr = mk('span', 'display:flex;align-items:center;gap:2px;font-size:11.5px'); mr.dataset.gp = 'gm-omed'; mr.dataset.medal = oMed(); OMED.forEach((v, j) => { const pc = pic(14, 15, q => medalTo(q, 7, 7.6, 5.8, oMed() > j ? j + 1 : 0)); pc.style.margin = '0'; pc.dataset.tier = j + 1; pc.dataset.got = oMed() > j ? '1' : '0'; mr.append(pc, mk('span', 'margin-right:4px', String(v))); }); tot.appendChild(mr); }
      card.appendChild(tot);
      const grid = mk('div', 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px'); grid.dataset.gp = 'gm-olist';
      ORD.forEach((o, i) => { const op = can && oOpen(i), ks = oKeys(o), bt = mk('button', 'display:flex;align-items:center;gap:3px;text-align:left;overflow:hidden;border:1.5px solid '+INK+';border-radius:10px;background:'+(stv[i] ? '#F6E3A1' : '#EDE9D8')+';padding:3px 4px 3px 6px;font-family:'+A.font+';color:#015640;cursor:'+(op ? 'pointer' : 'default')+';opacity:'+(op ? 1 : .6));
        bt.dataset.ord = i; bt.dataset.open = op ? '1' : '0'; bt.dataset.go = op ? '1' : '0'; bt.dataset.stars = stv[i];
        const tx = mk('div', 'flex:1;min-width:0'), nm = mk('div', 'font-size:12px;font-weight:700;line-height:1.25;white-space:nowrap', (i+1)+'. '+o.n); nm.appendChild(mk('span', 'font-size:10.5px;font-weight:600', ', '+o.m+' moves'));
        const gp = pic(ks.length*38, 22, q => { ks.forEach((k, j) => { if (k == 'sp') gemTo(q, 1, j*38 + 11, 11, 4.6, 'plain', 1, 0); else gemTo(q, +k, j*38 + 9, 11, 7, 'plain', 0, 0); q.fillStyle = '#015640'; q.font = '700 11.5px '+A.font; q.textAlign = 'left'; q.fillText(String(o.need[k]), j*38 + (k == 'sp' ? 24 : 19), 15); }); }); gp.style.margin = '1px 0 0'; tx.append(nm, gp);
        const sr = pic(50, 22, q => { if (oOpen(i) && open) for (let j=0;j<3;j++) starTo(q, 9 + j*16, 11, 7, j < stv[i]); else lockTo(q, 38, 12, 7); }); sr.style.margin = '0';
        bt.append(tx, sr); bt.onclick = () => { if (fresh()) return; oStart(i); }; grid.appendChild(bt); });
      card.appendChild(grid);
      const foot = mk('div', 'display:flex;justify-content:center;align-items:center;gap:10px'); card.appendChild(foot);
      if (mode != 'c') { const bk = mk('button', 'display:block;margin:7px 0 0;border:1.5px solid '+INK+';border-radius:999px;padding:5px 20px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:#EDE9D8;color:#015640', 'Back to Gem Match'); bk.dataset.gp = 'gm-classic'; bk.dataset.go = '1'; bk.onclick = () => { if (fresh()) return; closeHelp(); oLeave(); }; foot.appendChild(bk); }
      { const ok = okBtn(); ok.style.margin = '7px 0 0'; foot.appendChild(ok); } finish(); return; }
    line('Swap.', (TOUCH ? 'Tap a gem, then a gem beside it. Or slide a gem toward the one beside it.' : 'Click a gem, then a gem beside it, or drag it there. Keys: arrows or W A S D move the frame, Space picks a gem up, an arrow swaps it.')+' A swap only counts if it lines up 3 or more of a kind.');
    line('Chains.', 'When falling gems line up again, that is a chain. Every step of a chain scores more.');
    line('Moves.', 'Each swap costs a move. Reach the level score for 20 more moves. From level 3 a sixth gem, the heart, joins in. If no swap is possible, the tray is filled fresh.');
    line('More games.', 'Gem Orders opens at a best score of 1,000, Gem Rush at 2,000. Each has its own page.');
    const sp = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:4px 0 2px'); sp.dataset.gp = 'gm-sp';
    [[0, 1, 'Line up 4 across: a striped gem. It clears its whole row.'], [3, 2, 'Line up 4 up and down: it clears its whole column.'], [4, 3, 'Line up 5: a rainbow ring. Swap it with a gem and every gem of that kind goes.']].forEach(([k, s, tx]) => { const d = mk('div', 'display:flex;align-items:center;gap:4px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 4px;font-size:10.5px;line-height:1.2;font-weight:600'); d.append(pic(40, 40, q => gemTo(q, k, 20, 20, 11.5, 'plain', s, .3)), mk('div', '', tx)); sp.appendChild(d); });
    card.appendChild(sp);
    head('Your records on this device');
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'gm-rec';
    [['Best score', 'bs'], ['Top level', 'bl'], ['Longest chain', 'bc'], ['Gems cleared', 'gm'], ['Specials made', 'sp'], ['Games', 'g']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', A.fmt(rn(k))), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Gem look (a higher best score earns more)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px'); row.dataset.gp = 'gm-looks'; const now = skNow();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(now == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(now == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 0;overflow:hidden;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:9px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0'; bt.dataset.go = open ? '1' : '0';
      bt.append(pic(62, 36, q => { gemTo(q, 0, 11, 18, 8.6, e.k, 0, 0); gemTo(q, 3, 31, 18, 8.6, e.k, 0, 0); gemTo(q, 4, 51, 18, 8.6, e.k, 0, 0); }), mk('div', '', open ? e.n : e.crown ? 'Gold or 3 stars' : e.od ? 'All 10 orders' : e.need.toLocaleString('en-US')+' points')); if (open) bt.onclick = ev => { if (fresh()) return; const byKey = ev && ev.detail === 0; REC.sk = e.k; skin = e.k; saveRec(); closeHelp(); openHelp(0, 1); if (byKey && helpEl) { const nb = helpEl.querySelector('[data-sk='+e.k+']'); if (nb) nb.focus(); } }; row.appendChild(bt); });
    card.appendChild(row);
    card.appendChild(okBtn());
    finish(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the tray under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab' && helpEl) {   /* 45j: Tab and Shift+Tab go round the card's open buttons and never leave the card */ tabKey = true; const bs = [...helpEl.querySelectorAll('button')].filter(q => q.dataset.go == '1' || q.dataset.gp == 'gm-ok'), n = bs.length, i = bs.indexOf(document.activeElement); if (n) bs[i < 0 ? (e.shiftKey ? n - 1 : 0) : (i + (e.shiftKey ? n - 1 : 1)) % n].focus(); e.preventDefault(); e.stopPropagation(); return; }
    if (/^[1-5]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {   /* 49u: 1 to 5 turn the card's pages */ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const i = +e.key - 1; if (!e.repeat && !fresh() && i != helpTab) { closeHelp(); openHelp(i, 1); } return; }
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) {   /* 45j: H closes the card it opened */ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat && !fresh()) closeHelp(); return; }
    if (e.key == 'Tab') tabKey = true;   /* 43r: only a button reached with Tab keeps Enter and Space; after a mouse click they close the card as before */ const ae = document.activeElement; if (e.key != 'Escape' && ae && ae.tagName == 'BUTTON' && ae.dataset.go == '1' && helpEl && helpEl.contains(ae) && tabKey) {   /* 41q: a focused button that does something keeps Enter and Space */ e.stopPropagation(); return; } if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (/^(Arrow|[wasdWASD]$)/.test(e.key)) e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  const fx = dt => { overT = Math.max(0, overT-dt); shT = Math.max(0, shT-dt); txts.forEach(q => { q.t -= dt; q.y -= 26*dt; }); txts = txts.filter(q => q.t > 0);
    parts.forEach(q => { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += 300*dt; }); parts = parts.filter(q => q.t > 0); for (const q of beams) q.t -= dt; beams = beams.filter(q => q.t > 0); for (const q of bursts) q.t -= dt; bursts = bursts.filter(q => q.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) ban = {txt:banQ.shift(), t:1.8};
    if (bad) { bad.t -= dt; if (bad.t <= 0) bad = null; } endAsk = Math.max(0, endAsk - dt);
    if (B) for (let y=0;y<N;y++) for (let x=0;x<N;x++) { const cell = B[y][x]; if (!cell) continue; if (cell.sq > 0) cell.sq = Math.max(0, cell.sq - dt); if (cell.ox) cell.ox = Math.abs(cell.ox) <= 460*dt ? 0 : cell.ox - Math.sign(cell.ox)*460*dt; if (cell.oy) cell.oy = Math.abs(cell.oy) <= 460*dt ? 0 : cell.oy - Math.sign(cell.oy)*460*dt; }
    // nothing touched for 7 seconds: two gems that can be swapped start to nod
    if (st == 'play' && anim <= 0) { idle += dt; if (idle > 7 && !hint) { hint = findMove() || ringMove() || null; if (!hint) idle = 0; } } };

  const offL = A.loop(dt => { t += dt; fx(dt);
    if (st == 'play' && mode == 'r') { const r0 = rT; rT = Math.max(0, rT - dt); if (rT > 0 && rT <= 5 && Math.ceil(rT) != Math.ceil(r0)) A.tone(880,.05,'square',.03); if (rT <= 0 && anim <= 0) rEnd(); }
    if (st == 'play') { if (anim > 0) { anim -= dt; for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x]) { const q = B[y][x], d0 = q.dy; q.dy = Math.max(0, d0 - 900*dt); if (d0 > 0 && q.dy == 0 && !low()) q.sq = .16;   /* 41q: a gem squashes a little where it lands */ } if (anim <= 0) { if (!clear()) { combo = 0;
          if (mode == 'o') oAfter();
          else if (mode == 'r') { if (rT <= 0) rEnd(); else if (!canGo()) { freshFill(); onFresh(); } }
          else if (score >= target) { level++; target = Math.round(target*2.2); moves += 20; A.sfx('win'); onLevel(); }
          else if (moves <= 0) { st = 'quiz'; sel = null; learn2(host, api, 'OUT OF MOVES! ANSWER FOR 5 MORE', () => { moves += 5; st = 'play'; }, () => { st = 'over'; A.sfx('over'); stat(api,'gemsBest',score,'max'); endRun(); api.over(score); }); }
          else if (!canGo()) { freshFill(); onFresh(); } } } } }
    for (const q of pops) q.t -= dt; pops = pops.filter(q => q.t > 0);
    g.drawImage(mode == 'o' && BG2 ? BG2 : mode == 'r' && BG3 ? BG3 : mode == 'c' && gardOn && BG5 ? BG5 : mode == 'c' && trayOn && BG4 ? BG4 : BG, 0, 0, w, h);
    g.save(); if (shT > 0 && !low()) g.translate((Math.random()-.5)*5, (Math.random()-.5)*5);
    g.save(); g.beginPath(); g.rect(OX, OY, N*S, N*S); g.clip();
    if (B) { if (sel && st == 'play') { const px = OX+sel[0]*S, py = OY+sel[1]*S; g.fillStyle = 'rgba(246,212,90,.28)'; g.fillRect(px, py, S, S); }
      for (let y=0;y<N;y++) for (let x=0;x<N;x++) { const cell = B[y][x]; if (!cell || cell.k < 0) continue; let px = OX+x*S+S/2 + (cell.ox||0), py = OY+y*S+S/2 - (cell.dy||0) + (cell.oy||0); if (py < OY-S) continue;
        if (bad) { const m = Math.sin(Math.PI*(1 - bad.t/.24))*S*.3, ia = bad.a[0] == x && bad.a[1] == y, ib = bad.b[0] == x && bad.b[1] == y; if (ia || ib) { const sg = ia ? 1 : -1; px += sg*(bad.b[0]-bad.a[0])*m; py += sg*(bad.b[1]-bad.a[1])*m; } }
        const on = sel && sel[0] == x && sel[1] == y, hn = hint && ((hint[0][0] == x && hint[0][1] == y) || (hint[1][0] == x && hint[1][1] == y));
        const sq = cell.sq > 0 ? cell.sq/.16 : 0; if (sq) { g.save(); g.translate(px, py + S*.34); g.scale(1 + .15*sq, 1 - .15*sq); g.translate(-px, -(py + S*.34)); }
        gemTo(g, cell.k, px, py + (hn ? -3*Math.abs(Math.sin(t*5)) : 0), S*.33 * (on ? 1.08 + .05*Math.sin(t*10) : 1), skin, cell.sp, t*1.6); if (sq) g.restore(); } }
    for (const q of pops) { g.globalAlpha = Math.min(1, q.t*2.5); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(q.x, q.y, Math.max(1, 26 - q.t*40), 0, TAU); g.stroke(); g.strokeStyle = q.col; g.lineWidth = 3; g.stroke(); } g.globalAlpha = 1;
    for (const q of beams) { const pr = 1 - q.t/.36, cx = OX+q.x*S+S/2, cy = OY+q.y*S+S/2, L = Math.min(1, pr*1.9)*N*S, th = S*.44*(1 - pr*.7), cc = GC[q.k] || GC[0]; g.globalAlpha = Math.min(1, q.t*7);   // 49u: the beam of a striped gem, along the line it clears
      for (const [ex, col] of [[3, INK], [0, cc[0]], [-th*.32, '#FBF7EE']]) { const hh = Math.max(1.5, th/2 + ex); g.fillStyle = col; if (q.sp == 1) rr2(g, cx - L - ex, cy - hh, 2*L + 2*ex, 2*hh, hh); else rr2(g, cx - hh, cy - L - ex, 2*hh, 2*L + 2*ex, hh); g.fill(); } } g.globalAlpha = 1;
    for (const q of bursts) { const pr = 1 - q.t/.5, R = 18 + pr*N*S*.62; g.globalAlpha = Math.min(1, q.t*4); g.lineCap = 'butt'; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.arc(q.x, q.y, R, 0, TAU); g.stroke(); g.lineWidth = 6; for (let i=0;i<6;i++) { g.strokeStyle = GC[i][0]; g.beginPath(); g.arc(q.x, q.y, R, pr*2 + i*TAU/6, pr*2 + (i+1)*TAU/6 + .02); g.stroke(); } } g.globalAlpha = 1;
    g.restore();
    if (B && st == 'play') { const ring = (cx, cy, colr, dash) => { g.save(); g.strokeStyle = INK; g.lineWidth = 6; rr2(g, OX+cx*S+2, OY+cy*S+2, S-4, S-4, 9); g.stroke(); if (dash) { g.setLineDash([9, 6]); g.lineDashOffset = -t*18; } g.strokeStyle = colr; g.lineWidth = 3; rr2(g, OX+cx*S+2, OY+cy*S+2, S-4, S-4, 9); g.stroke(); g.restore(); };
      if (kbd && !(sel && sel[0] == cur[0] && sel[1] == cur[1])) ring(cur[0], cur[1], '#FBF7EE', true); if (sel) ring(sel[0], sel[1], '#F6D45A', false); }
    for (const q of parts) { g.globalAlpha = Math.max(0, Math.min(1, q.t*3)); g.fillStyle = INK; g.beginPath(); g.arc(q.x, q.y, 4.2, 0, TAU); g.fill(); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, 2.8, 0, TAU); g.fill(); } g.globalAlpha = 1;
    g.textAlign = 'center'; for (const q of txts) { g.globalAlpha = Math.min(1, q.t*2.5); g.font = '700 16px '+A.font; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.s, q.x, q.y); g.fillStyle = q.c; A.FT(g, q.s, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // top strip: score, the level bar (or a banner), moves
    if (mode == 'o') pill(EB.x, EB.y, EB.w, EB.h, st == 'play' && endAsk > 0 ? '#F3B3A0' : '#FBF7EE', st != 'play' ? (daily ? 'Today' : 'Order '+(oi+1)) : endAsk > 0 ? (TOUCH ? 'Tap again to end' : 'Again to end') : 'End order', st == 'play' && endAsk > 0 ? '#A8432F' : '#015640', 13);
    else pill(14, 11, 126, 34, '#FBF7EE', 'Score '+A.fmt(score), '#015640', score > 99999 ? 13 : 15);
    if (mode == 'r') { const lowT = rT <= 10 && st == 'play', run2 = st == 'play'; pill(PB.x, PB.y, PB.w, PB.h, lowT && Math.floor(t*3)%2 ? '#F3B3A0' : '#FBF7EE', '', '#015640'); watchTo(g, PB.x + 19, PB.y + 18.5, 8.5); g.fillStyle = lowT ? '#A8432F' : '#015640'; g.font = '700 16px '+A.font; g.textAlign = 'center'; A.FT(g, clock(rT), PB.x + 62, PB.y + 23);
      if (run2) { g.fillStyle = INK; rr2(g, PB.x + 95, PB.y + 9, 6, 16, 2); g.fill(); rr2(g, PB.x + 105, PB.y + 9, 6, 16, 2); g.fill(); } }
    else { const lowM = moves <= 3 && st == 'play'; pill(w-140, 11, 126, 34, lowM ? (Math.floor(t*3)%2 ? '#F3B3A0' : '#FBF7EE') : '#FBF7EE', moves == 1 && st == 'play' ? 'LAST MOVE' : 'Moves '+moves, lowM ? '#A8432F' : '#015640'); }
    if (ban) { const a = Math.max(0, Math.min(1, ban.t*3, (1.8-ban.t)*5)); g.globalAlpha = a; pill(151, 11, 178, 34, '#F6D45A', ban.txt, INK, 13); g.globalAlpha = 1; }
    else if (mode == 'o') { const o = OC(), ks = oKeys(o), sw = 178/ks.length; g.fillStyle = INK; rr2(g, 148.5, 8.5, 183, 39, 10); g.fill(); g.fillStyle = '#FBF7EE'; rr2(g, 151, 11, 178, 34, 8); g.fill();
      ks.forEach((k, i) => { const x0 = 151 + i*sw + (sw - 59)/2, have = Math.min(o.need[k], oHave(k)), tx0 = x0 + (k == 'sp' ? 31 : 27); if (k == 'sp') gemTo(g, 1, x0 + 15, 28, 5.6, 'plain', 1, 0); else gemTo(g, +k, x0 + 14, 28, 8, 'plain', 0, 0);
        if (have >= o.need[k]) tickTo(g, tx0 + 9, 28, 7); else { g.fillStyle = '#015640'; g.font = '700 12.5px '+A.font; g.textAlign = 'left'; A.FT(g, have+'/'+o.need[k], tx0, 32.5, 30); } }); }
    else if (mode == 'r') { g.fillStyle = '#DCE8F5'; g.font = '700 12px '+A.font; g.textAlign = 'center'; A.FT(g, rLine(), w/2, 23, 176); g.fillStyle = INK; rr2(g, 153.5, 28.5, 173, 15, 7.5); g.fill(); g.fillStyle = '#3F5273'; rr2(g, 156, 31, 168, 10, 5); g.fill(); const k = Math.max(0, Math.min(1, rT/R_T)); if (k > 0) { g.fillStyle = rT <= 10 ? '#F3B3A0' : '#C2DFEF'; rr2(g, 156, 31, Math.max(10, 168*k), 10, 5); g.fill(); } }
    else { g.fillStyle = '#EADFF0'; g.font = '700 12px '+A.font; g.textAlign = 'center'; A.FT(g, 'Level '+level+': reach '+A.fmt(target), w/2, 23, 176); g.fillStyle = INK; rr2(g, 153.5, 28.5, 173, 15, 7.5); g.fill(); g.fillStyle = '#5A4660'; rr2(g, 156, 31, 168, 10, 5); g.fill(); const k = Math.max(0, Math.min(1, score/target)); if (k > 0) { g.fillStyle = '#F6D45A'; rr2(g, 156, 31, Math.max(10, 168*k), 10, 5); g.fill(); } }
    if (st == 'ready') overlay(__skip ? 'SAVED GAME' : 'GEM MATCH', __skip ? [A.fmt(score)+' points, level '+level, moves+(moves == 1 ? ' move left' : ' moves left'), TOUCH ? 'Tap to continue' : 'Space or click to continue'] : ['Swap two gems to line up 3 or more of a kind.', TOUCH ? 'Tap a gem, then one beside it. Or slide it.' : 'Click or drag a gem. Keys: arrows, then Space.', '4 in a line makes a striped gem, 5 a rainbow ring.', TOUCH ? 'Tap to start' : 'Space or click to start']);
    if (st == 'over' && overT <= 0 && mode == 'o' && oRes && daily) { const o = dCur;   // 49u
      if (oRes.won) overlay('ORDER FILLED', ['Today\'s order', 'Filled in '+oRes.used+' of '+o.m+' moves', oRes.stars == 3 ? 'Three stars!' : 'Three stars: '+o.a+' moves or fewer', oRes.was >= oRes.stars && oRes.was ? 'Your best today: '+oRes.was+(oRes.was == 1 ? ' star' : ' stars') : 'A new order comes tomorrow', TOUCH ? 'Tap to play it again' : 'Space or click to play it again'], '#F6D45A', oRes.stars);
      else overlay('OUT OF MOVES', ['Today\'s order', 'Still needed: '+oRes.miss, TOUCH ? 'Tap to try again' : 'Space or click to try again'], '#F3B3A0', 0); }
    else if (st == 'over' && overT <= 0 && mode == 'o' && oRes) { const o = ORD[oi], last = oi + 1 >= ORD.length;
      if (oRes.won) overlay('ORDER FILLED', ['Order '+(oi+1)+': '+o.n, 'Filled in '+oRes.used+' of '+o.m+' moves', trayNew ? 'New tray: '+trayNm+' (on the Medals page)' : oRes.stars == 3 ? 'Three stars!' : 'Three stars: '+o.a+' moves or fewer'].concat(oRes.medUp ? ['New medal: '+MEDN[oRes.med]+(newSk ? '! New look: '+newSk : '!')] : newSk ? ['New look: '+newSk] : oRes.med < 3 ? [MEDN[oRes.med + 1]+' medal at '+OMED[oRes.med]+' stars (you have '+oRes.tot+')'] : [], [last ? (TOUCH ? 'Tap for the order list' : 'Space or click for the order list') : (TOUCH ? 'Tap for the next order' : 'Space or click for the next order')]), '#F6D45A', oRes.stars, oRes.med);
      else overlay('OUT OF MOVES', ['Order '+(oi+1)+': '+o.n, 'Still needed: '+oRes.miss, TOUCH ? 'Tap to try again' : 'Space or click to try again'], '#F3B3A0', 0); }
    else if (st == 'over' && overT <= 0 && mode == 'r' && rRes) { const nx = R_STAR.find(v => rRes.score < v);
      overlay(rRes.left > 0 ? 'RUSH ENDED' : 'TIME IS UP', [A.fmt(rRes.score)+' points', rRes.best && rRes.was > 0 ? 'A new best rush! It was '+A.fmt(rRes.was) : 'Best rush '+A.fmt(Math.max(rRes.was, rRes.score)), medLine()[0] || 'Longest chain '+run.bc+', special gems '+run.sp, nx ? 'Next star at '+A.fmt(nx)+' points' : newSk ? 'Three stars! New look: '+newSk : 'Three stars!', TOUCH ? 'Tap for another rush' : 'Space or click for another rush'], '#C2DFEF', rRes.stars); }
    else if (st == 'pause') { g.fillStyle = '#27364F'; g.fillRect(0, 54, w, h - 54); g.textAlign = 'center'; g.fillStyle = '#C2DFEF'; g.font = '700 34px '+A.font; A.FT(g, 'PAUSED', w/2, 190); watchTo(g, w/2, 112, 22);
      g.fillStyle = '#fff'; g.font = '500 15px '+A.font; [A.fmt(score)+' points, '+clock(rT)+' left', 'The tray is covered while you wait.', TOUCH ? 'Tap to go on' : 'Space, Enter or a click goes on'].forEach((s, i) => A.FT(g, s, w/2, 226 + i*23, w-24));
      g.fillStyle = INK; rr2(g, OB.x-2.5, OB.y-2.5, OB.w+5, OB.h+5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr2(g, OB.x, OB.y, OB.w, OB.h, 18); g.fill(); g.fillStyle = '#A8432F'; g.font = '700 15px '+A.font; A.FT(g, TOUCH ? 'End the rush' : 'End the rush (Q)', w/2, OB.y+23); }
    else if (st == 'over' && overT <= 0) overlay('OUT OF MOVES', [A.fmt(score)+' points, level '+level, 'Best '+A.fmt(rn('bs'))+', longest chain '+run.bc, 'Gems cleared '+A.fmt(run.gm)+', special gems '+run.sp].concat(newSk ? ['New look: '+newSk] : [], medLine(), [TOUCH ? 'Tap to play again' : 'Space or click to play again']), '#F6D45A');
    g.strokeStyle = INK; g.lineWidth = 4; rr2(g, 2, 2, w-4, h-4, 11); g.stroke(); });
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 39i: a saved game that was loaded but not yet continued is still saved; the slide offsets are not saved; four counters were added
  const snapNow = () => (mode == 'c' && B && (st == 'play' || st == 'quiz' || (st == 'ready' && __skip))) ? {v:1, B:B.map(r => r.map(q => q ? {k:q.k, sp:q.sp||0, dy:0} : null)), score, moves, level, target, sw:run.sw, bc:run.bc, spn:run.sp, gm:run.gm} : (badSave || null);   // 41q: an order is never the saved game; a save that failed the check is handed back untouched until a new Gem Match game starts
  api.snap && api.snap(snapNow);
  { const R0 = api.resume; if (R0 && R0.v != 1) badSave = R0; if (R0 && R0.v == 1) { try { const okB = Array.isArray(R0.B) && R0.B.length == N && R0.B.every(r => Array.isArray(r) && r.length == N && r.every(q => q && q.k >= 0 && q.k < 6)), num = v => typeof v == 'number' && v === v && v >= 0;
      if (!okB || !num(R0.score) || !num(R0.moves) || !num(R0.level) || !num(R0.target) || !(R0.score < 1e15 && R0.moves < 1e6 && R0.level >= 1 && R0.level < 1e5 && R0.target > 0)) throw new Error('not a Gem Match board');
      B = R0.B.map(r => r.map(q => ({k:q.k|0, sp:q.sp|0, dy:0}))); ({score, moves, level, target} = R0); run = {sw:Math.max(0, R0.sw|0), bc:Math.max(0, R0.bc|0), sp:Math.max(0, R0.spn|0), gm:Math.max(0, R0.gm|0)}; anim = 0; combo = 0; api.score(score); __skip = true; st = 'ready'; } catch(e) { badSave = R0; console.warn('[save] gems: the saved game cannot be read, it is left untouched', e); } } }
  skin = skNow(); md0 = MDS.map(mdOf); pts0 = mPts(); traySync();   // 47f, 49u
  A._dbg = A._dbg || {}; A._dbg.gems = { gp: () => ({daily, DAY_NEED, dayOpen:dayOpen(), dayNo:dayNo(), dToday:dToday(), dStars:dStars(), DT, GARD_NEED, gardOpen:gardOpen(), gardOn, tray5:!!BG5, trayNm, beams:beams.map(q => [q.x, q.y, q.sp]), bursts:bursts.length, canGo:B ? canGo() : null, ringMove:B ? ringMove() : null, MDS, md:MDS.map(mdOf), md0:md0.slice(), mpts:mPts(), TRAY_NEED, trayOpen:trayOpen(), trayOn, tray4:!!BG4, newMd, newMdN, trayNew, rLine:rLine(), OMED, oMed:oMed(), oTot:oTot(), crown:crownOpen(), rSt, foc:document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.gp || document.activeElement.dataset.sk || document.activeElement.dataset.ord || '') : '', rT, rRes, RB, PB, ro:rushOpen(), R:{R_NEED, R_T, R_MAX, R_ADD, R_STAR}, mode, oi, og:Object.assign({}, og), oMade, oRes, endAsk, OB, EB, oo:ordersOpen(), stars:oStars(), done:oDone(), left:mode == 'o' ? oLeft() : -1, helpTab, bad2:!!badSave, sq:B ? B.some(r => r.some(q => q && q.sq > 0)) : false, st, score, moves, level, target, sel, cur, kbd, anim, combo, skin, newSk, rec:REC, recBad, HB, touch:TOUCH, helpOpen, overT, skip:__skip, txts:txts.map(q => q.s), ban:ban ? ban.txt : '', banQ:banQ.slice(), parts:parts.length, shT, hint, bad:!!bad, idle, run, OX, OY, S,
      k:B ? B.map(r => r.map(q => q ? q.k : -1)) : null, sp:B ? B.map(r => r.map(q => q ? q.sp|0 : 0)) : null, off:B ? B.some(r => r.some(q => q && (q.ox || q.oy))) : false, hits:B ? find().hit.size : 0, move:B ? findMove() : null}),
    help: tb => openHelp(tb), rush: () => rStart(), rpause: () => rPause(), art2: {watchTo, medalTo, trayPic, sprigTo}, fresh: () => { freshFill(); onFresh(); }, day: () => dStart(), dailyOf: k => dailyOf(k), endRun: () => endRun(), order: i => oStart(i), leave: () => oLeave(), ORD, snap: () => snapNow(), swap: (a, b) => doSwap(a, b), art: {gemTo},
    set: o => { if (o.day != null) { dayFix = o.day; dCache = null; } if (o.rec) { Object.assign(REC, o.rec); saveRec(); skin = skNow(); traySync(); } if (o.quiet) { md0 = MDS.map(mdOf); pts0 = mPts(); } if (o.og) og = o.og; if (o.oMade != null) oMade = o.oMade; if (o.helpAt != null) helpAt = o.helpAt; if (o.k) { B = o.k.map((r, y) => r.map((k, x) => ({k, sp:o.sp ? o.sp[y][x] : 0, dy:0}))); anim = 0; combo = 0; sel = null; hint = null; } if (o.moves != null) moves = o.moves; if (o.score != null) { score = o.score; api.score(score); } if (o.level != null) level = o.level; if (o.target != null) target = o.target; if (o.overT != null) overT = o.overT; if (o.idle != null) idle = o.idle; if (o.anim != null) anim = o.anim; if (o.rT != null) rT = o.rT; if (o.pauseAt != null) pauseAt = o.pauseAt; } };
  return () => { offL(); offK(); c.removeEventListener('pointerdown', pd); c.removeEventListener('pointermove', pm); c.removeEventListener('pointerup', pu); c.removeEventListener('pointercancel', pu); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', rBlur); document.removeEventListener('visibilitychange', rAway); closeHelp(); saveRec(); if (A._dbg && A._dbg.gems) delete A._dbg.gems; };
}});

// =====================================================================================================
// MAZE MUNCHER — eat every dot, dodge the ghosts, grab a power berry to turn the tables.
// =====================================================================================================
A.register('maze', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const CLASSIC = ['###################','#........#........#','#o##.###.#.###.##o#','#.................#','#.##.#.#####.#.##.#','#....#...#...#....#','####.### # ###.####','   #.#   G   #.#   ','####.# ##-## #.####','#......#   #......#','####.# ##### #.####','   #.#       #.#   ','####.# ##### #.####','#........#........#','#.##.###.#.###.##.#','#o.#.....P.....#.o#','##.#.#.#####.#.#.##','#....#...#...#....#','#.######.#.######.#','#.................#','###################'];
  const MAP = CLASSIC, CW = 24, R = MAP.length, Cn = MAP[0].length;
  // 41s (Games Polish, lap 2): the Orchard Maze, a second maze of the same size with two real side paths. CUR is the maze being played.
  const MAP2 = ['###################','#o...#.......#...o#','#.##.#.#####.#.##.#','#.................#','#.#.###.#.#.###.#.#','#.#.....#.#.....#.#','#.#####.....#####.#','#......  G  ......#','###.##.##-##.##.###','.....#.#   #.#.....','###.##.#####.##.###','#.................#','#.##.###.#.###.##.#','#..#.....#.....#..#','##.#.#.#####.#.#.##','#....#...P...#....#','#.####.#####.####.#','#o.......#.......o#','#.###.##.#.##.###.#','#.................#','###################'];
  const O_NEED = 2, BL_NEED = 8, FR = [9, 11], OFULL = MAP2.join('').replace(/[^.o]/g, '').length; let CUR = MAP, orch = false;
  // 43v (Games Polish, lap 3): the Lantern Maze, a third maze played in the dark. `orch` is true in BOTH side mazes (no arcade score, no tickets, no quiz, never saved); `lan` says which one.
  const MAP3 = ['###################','#........#........#','#.###.##.#.##.###.#','#o#.............#o#','#.#.##.#####.##.#.#','#......#...#......#','###.##.#.#.#.##.###','....#.   G   .#....','###.#.###-###.#.###','#...#.#     #.#...#','#.#.#.#######.#.#.#','#.#.............#.#','#.#.##.##.##.##.#.#','#......#...#......#','###.##.#.#.#.##.###','#....#...P...#....#','#.##.#.#####.#.##.#','#o.#.....#.....#.o#','##.#.###.#.###.#.##','#.................#','###################'];
  const L_NEED = 2, LP_NEED = 5, L_R = 4.3, L_GLOW = 6, FR3 = [9, 11], LFULL = MAP3.join('').replace(/[^.o]/g, '').length; let lan = false, glowT = 0, lt = 0, darkCv = null, kbFoc = false;
  // 39l (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:' + (Cn*CW) + 'px;height:' + (R*CW + 34) + 'px;margin:0 auto'; wrap.dataset.gp = 'mz-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, Cn*CW, R*CW + 34); c.style.touchAction = 'none';
  let grid, dots, pac, ghosts, st = 'ready', score = 0, lives = 3, level = 1, power = 0, t = 0, want = null, swipe = null;

  // ---- 39l (Games Polish, lap 1): drawn hedge maze, muncher and ghosts, feel, drawn hearts, records, looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2 - 72, y:h - 150, w:144, h:36}, MH = R*CW;
  // records live on this device only (like wl-lumber-rec, wl-gems-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-maze-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-maze-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { REC[k] = rn(k) + 1; };
  // 45l (Games Polish, lap 4): medals for the two side mazes, read from the best scores players already have (`ob`, `lb`): no new record field. A gold one opens the Crown look.
  const OMED = [2000, 5000, 10000], LMED = [1500, 4000, 8000], MEDN = ['', 'Bronze', 'Silver', 'Gold'], MEDC = ['', '#C08552', '#C9CED3', '#E8B83F'], medOf = (v, L) => v >= L[2] ? 3 : v >= L[1] ? 2 : v >= L[0] ? 1 : 0, medO = () => medOf(rn('ob'), OMED), medL = () => medOf(rn('lb'), LMED), crownOpen = () => medO() >= 3 || medL() >= 3; let newMed = 0, chain = 0;
  const n3 = v => String(v).replace(/\B(?=(\d{3})+$)/g, ','), medLine = (m, L) => (newMed ? 'New medal: ' + MEDN[newMed] + '. ' : m ? MEDN[m] + ' medal. ' : '') + (m >= 3 ? 'The best there is.' : MEDN[m + 1] + (m || newMed ? '' : ' medal') + ' at ' + n3(L[m]) + ' points');
  const SK = [{k:'plain', n:'Muncher', need:0}, {k:'cap', n:'Acorn Cap', need:2000}, {k:'fox', n:'Fox Ears', need:6000}, {k:'gold', n:'Gold Star', need:15000}, {k:'blossom', n:'Blossom', fr:BL_NEED}, {k:'lamp', n:'Lantern', lf:LP_NEED}, {k:'crown', n:'Crown', crown:1}];   // looks, earned by best score
  const MC = {plain:'#E8B83F', cap:'#E8B83F', fox:'#D9824A', gold:'#F2CF5B', blossom:'#E8B83F', lamp:'#E8B83F', crown:'#B584B0'}, GC = ['#C9584A', '#D98FA8', '#6FA8CF', '#E0A84A'];
  const skOpen = e => e.crown ? crownOpen() : e.lf ? rn('lf') >= e.lf : e.fr ? rn('of') >= e.fr : rn('bs') >= e.need, oOpen = () => rn('bl') >= O_NEED, lOpen = () => oOpen() && rn('ol') >= L_NEED, rk = k => lan ? ({ob:'lb', ol:'ll', og:'lg'})[k] : k;
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  let skin = skNow(), helpOpen = false, helpEl = null, overT = 0, pops = [], parts = [], shT = 0, newSk = '', runDots = 0, runGh = 0, runLost = 0, pb0 = rn('bs'), saidBest = false, ban = null, banQ = [], dazed = 0, hurtT = 0, face = 0, waka = 0, dbgHold = false, paused = false, goT = 0, padT = 0, heldSave = null, fruit = null, lvDots = 0, runFr = 0, cardAt = 0, ob0 = rn('ob');
  const OB = {x:w/2 - 88, y:HB.y + 46, w:176, h:36}, LB = {x:w/2 - 88, y:HB.y + 92, w:176, h:36}, PB = {x:w - 15, y:14}, sc = () => { if (!orch) api.score(score); };
  const pop = (x, y, txt, col) => { pops.push({x:Math.max(40, Math.min(w - 40, x)), y:Math.max(34, y), txt, c:col || '#FBF7EE', t:.9}); if (pops.length > 10) pops.shift(); };
  const say = (txt, must) => { if (banQ.length < (must ? 9 : 5)) banQ.push(txt); };   // 47h: the queue holds five (a fourth banner was dropped); a medal banner may wait behind up to eight
  // 47h (Games Polish, lap 5): six medals read from the records players already have (no new record field for them), a Medals page, the Fountain for 6 medal points (`ft`), Give up on a paused side maze.
  const MDS = [{k:'bs', n:'Top Muncher', lab:'best score', lim:[2000, 6000, 15000]}, {k:'bl', n:'Level Climber', lab:'top level', lim:[3, 5, 7]}, {k:'dt', n:'Seed Eater', lab:'seeds in all', lim:[500, 2500, 10000]}, {k:'gh', n:'Ghost Chaser', lab:'blue ghosts eaten', lim:[10, 50, 200]}, {k:'ob', n:'Orchard Keeper', lab:'best orchard score', lim:OMED, old:1}, {k:'lb', n:'Lantern Keeper', lab:'best lantern score', lim:LMED, old:1}];
  const F_NEED = 6, mdOf = e => recBad ? 0 : medOf(rn(e.k), e.lim), mPts = () => MDS.reduce((a, e) => a + mdOf(e), 0), fountOpen = () => mPts() >= F_NEED, fountNow = () => fountOpen() && REC.ft == 1, GB = {x:w/2 - 62, y:h/2 + 40, w:124, h:34};
  // 49w (Games Polish, lap 6): the Robin for 12 medal points (`rb`, a small bird on the wooden gate, looks only), Give up asks twice (`arm`, 3 s), a best berry chain record (`bc`).
  const R_NEED = 12, robinOpen = () => mPts() >= R_NEED, robinNow = () => robinOpen() && REC.rb == 1, CHN = ['', '', 'DOUBLE', 'TRIPLE', 'ALL FOUR'], GB2 = {x:w/2 - 104, y:GB.y, w:208, h:GB.h}; let robinOn = robinNow(), robinNew = false, arm = 0, bc0 = rn('bc');
  let md0 = MDS.map(mdOf), pts0 = mPts(), newMds = [], fountNew = false, fountOn = fountNow(), gaveUp = false;   // md0 / pts0: what was there when the game opened, so old bests are never announced
  const medNews = () => { if (recBad) return; MDS.forEach((e, i) => { const m = mdOf(e); if (m <= md0[i]) return; md0[i] = m; if (e.old) return;   /* the two side-maze medals keep lap 4's banner */ newMds = newMds.filter(q => q.i != i); newMds.push({i, s:MEDN[m] + ' medal: ' + e.n}); say(MEDN[m].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase(), 1); A.tone(784, .1, 'triangle', .05); A.tone(1175, .16, 'triangle', .05, .1); });
    const p = mPts(); if (p >= F_NEED && pts0 < F_NEED && REC.ft == null) { REC.ft = 1; fountOn = true; fountNew = true; say('NEW: THE FOUNTAIN', 1); saveRec(); } if (p >= R_NEED && pts0 < R_NEED && REC.rb == null) { REC.rb = 1; robinOn = true; robinNew = true; say('NEW: THE ROBIN', 1); saveRec(); } pts0 = p; };
  const newLine = () => { const n = newMds.length; let s = n == 1 ? 'New: ' + newMds[0].s : n > 1 ? 'New: ' + n + ' medals' : ''; const ex = fountNew && robinNew ? 'the Fountain and the Robin' : fountNew ? 'the Fountain' : robinNew ? 'the Robin' : ''; if (ex) s = s ? s + ', and ' + ex : 'New: ' + ex; return s; };
  // Give up: only a paused Orchard or Lantern game (never Maze Muncher itself, which is the saved game). Not in the pause's first 0.35 s. The game is not counted; a best it already reached stays.
  const canGive = () => st == 'play' && paused && orch && !helpOpen;
  const giveUp = () => { if (!canGive() || performance.now() - padT < 350) return; if (arm <= 0) { arm = 3; return false; }   /* 49w: the first press only asks */ arm = 0; gaveUp = true; paused = false; goT = 0; swipe = null; st = 'over'; overT = .7; dazed = 0; saveRec(); };
  const cxy = o => [(o.x + o.dx*o.prog)*CW + CW/2, (o.y + o.dy*o.prog)*CW + CW/2];
  // the hooks the old rule lines call: they only count, draw and make sound
  const track = () => { if (A.immortal) return; if (orch) { const m0 = lan ? medL() : medO(), c0 = crownOpen(); up(rk('ob'), score); const m1 = lan ? medL() : medO();
      if (m1 > m0) { newMed = m1; say(MEDN[m1].toUpperCase() + ' MEDAL'); A.tone(784, .1, 'triangle', .05); A.tone(1175, .16, 'triangle', .05, .1); if (!c0 && crownOpen()) { REC.sk = 'crown'; skin = 'crown'; newSk = 'Crown'; say('NEW LOOK: CROWN'); } saveRec(); }
      if (ob0 > 0 && score > ob0 && !saidBest) { saidBest = true; say(lan ? 'NEW LANTERN BEST' : 'NEW ORCHARD BEST'); } medNews(); return; } const pb = rn('bs'); let got = null; up('bs', score); for (const e of SK) if (e.need && score >= e.need && pb < e.need) got = e;
    if (pb0 > 0 && score > pb0 && !saidBest) { saidBest = true; say('NEW BEST SCORE'); }
    if (got) { REC.sk = got.k; skin = got.k; newSk = got.n; say('NEW LOOK: ' + got.n.toUpperCase()); saveRec(); } medNews(); };
  const onDot = (o, big) => { if (!orch) inc('dt'); runDots++; lvDots++; if (orch && !fruit && (lan ? (lvDots == 30 || lvDots == 90) : (lvDots == 40 || lvDots == 100))) { fruit = lan ? {x:FR3[0], y:FR3[1], t:10, k:1} : {x:FR[0], y:FR[1], t:9}; say(lan ? 'A FIREFLY JAR' : 'A PEAR IS RIPE'); A.tone(880, .08, 'triangle', .04); } waka = 1 - waka; if (big) { chain = 0; pop(o.x*CW + CW/2, o.y*CW + 4, '+50', '#F6E3A1'); if (!low()) for (let i = 0; i < 6; i++) { const a = i*TAU/6; parts.push({x:o.x*CW + CW/2, y:o.y*CW + CW/2, vx:Math.cos(a)*70, vy:Math.sin(a)*70, t:.4, c:'#C9584A', r:2.5}); } } track(); };
  const onGhost = (gx, gy) => { if (!orch) inc('gh'); runGh++; pop(gx*CW + CW/2, gy*CW + 2, '+200', '#F6D45A'); chain++; if (chain >= 2 && chain <= 4) { pop(gx*CW + CW/2, gy*CW - 15, ['DOUBLE', 'TRIPLE', 'ALL FOUR'][chain - 2], '#FBF7EE'); A.tone(620 + chain*130, .1, 'triangle', .05, .07); if (!A.immortal && chain > rn('bc')) { up('bc', chain); if (chain >= 3 && chain > bc0) say('BEST CHAIN: ' + CHN[chain]); saveRec(); } }   /* 45l: for show only, 200 points each as before */ if (!low()) for (let i = 0; i < 8; i++) { const a = i*TAU/8; parts.push({x:gx*CW + CW/2, y:gy*CW + CW/2, vx:Math.cos(a)*110, vy:Math.sin(a)*110, t:.45, c:i % 2 ? '#FBF7EE' : '#8FA3D9', r:2.6}); } track(); };
  const onHurt = () => { hurtT = .8; dazed = 1; runLost++; const [px, py] = cxy(pac); pop(px, py - 16, lives == 1 ? 'LAST LIFE' : lives + ' LIVES LEFT', '#F2A48F'); if (!low()) shT = .3; };
  const onLevel = () => { fruit = null; lvDots = 0; if (orch) { const wl = lOpen(); if (!A.immortal) up(rk('ol'), level); say('LEVEL ' + level + ': +500'); if (!lan && thOf(level) != thOf(level - 1)) say(OTS[thOf(level)].n); if (!lan && !wl && lOpen()) say('THE LANTERN MAZE IS OPEN'); track(); saveRec(); return; }
    const was = rn('bl'); inc('lv'); up('bl', level); say('LEVEL ' + level + ': +500'); if (thOf(level) != thOf(level - 1)) say(TH[thOf(level)].n); if (was < O_NEED && rn('bl') >= O_NEED) say('THE ORCHARD MAZE IS OPEN'); track(); saveRec(); };
  const onFruit = () => { const jar = fruit.k == 1; score += jar ? 250 : 300; if (jar) glowT = L_GLOW; runFr++; const fx0 = fruit.x*CW + CW/2, fy0 = fruit.y*CW + CW/2; fruit = null; A.sfx('coin'); A.tone(1040, .09, 'triangle', .05); pop(fx0, fy0 - 8, jar ? '+250' : '+300', '#F6D45A'); if (!low()) for (let i = 0; i < 10; i++) { const a = i*TAU/10; parts.push({x:fx0, y:fy0, vx:Math.cos(a)*120, vy:Math.sin(a)*120, t:.5, c:i % 2 ? '#D8C24E' : '#FBF7EE', r:2.6}); }
    if (!A.immortal && jar) { inc('lf'); if (rn('lf') == LP_NEED) { REC.sk = 'lamp'; skin = 'lamp'; newSk = 'Lantern'; say('NEW LOOK: LANTERN'); } }
    else if (!A.immortal) { inc('of'); if (rn('of') == BL_NEED) { REC.sk = 'blossom'; skin = 'blossom'; newSk = 'Blossom'; say('NEW LOOK: BLOSSOM'); } } track(); saveRec(); };
  const endRun = () => { overT = .7; dazed = 1; inc(orch ? rk('og') : 'g'); track(); saveRec(); if (!low()) shT = .3; };

  // ---- the rules (unchanged) ----
  const wall = (x, y) => { if (x < 0 || x >= Cn) return false; const ch = (grid[y]||'')[x]; return ch == '#' || ch == '-'; };
  const setup = keepScore => { if (__skip && !keepScore) { __skip = false; return; } fruit = null; lvDots = 0; grid = CUR.map(r => r.split('')); dots = 0; ghosts = [];
    for (let y=0;y<R;y++) for (let x=0;x<Cn;x++) { const ch = grid[y][x]; if (ch == '.' || ch == 'o') dots++; if (ch == 'P') { pac = {x, y, px:x, py:y, dx:0, dy:0, prog:0}; grid[y][x] = ' '; } if (ch == 'G') { grid[y][x] = ' '; [0,1,2,3].forEach(i => ghosts.push({x:x-1+i%3, y, sx:x-1+i%3, sy:y, dx:0, dy:0, prog:0, col:['#FF4539','#ff8fd0','#64CDF5','#F9BF01'][i], wait:i*2.5, dead:0})); } }
    if (!keepScore) { score = 0; lives = A.lives(3 + A.U('life')); level = 1; } power = 0; sc(); };
  const resetPos = () => { pac.x = pac.px; pac.y = pac.py; pac.dx = pac.dy = 0; pac.prog = 0; ghosts.forEach((q,i) => { q.x = q.sx; q.y = q.sy; q.prog = 0; q.dx = q.dy = 0; q.wait = i*2; q.dead = 0; }); };
  // a new or continued game: never under the card, never in the 0.7 s after a game ended
  const begin = oMode => { if (helpOpen || overT > 0 || st == 'play' || st == 'quiz') return; if (oMode && (__skip || !oOpen() || (oMode == 'l' && !lOpen()))) return; const cont = __skip; orch = !!oMode; lan = oMode == 'l'; CUR = lan ? MAP3 : orch ? MAP2 : MAP; glowT = 0; lt = 0; setup(false); st = 'play'; dazed = 0; hurtT = 0; paused = false; goT = 0; ob0 = rn(rk('ob'));
    if (!cont) { if (!orch) heldSave = null; runFr = 0; runDots = 0; runGh = 0; runLost = 0; newSk = ''; newMed = 0; chain = 0; newMds = []; fountNew = false; robinNew = false; arm = 0; bc0 = rn('bc'); gaveUp = false; saidBest = false; ban = null; banQ = []; pops = []; parts = []; face = 0; want = null; } pb0 = rn('bs'); if (!A.immortal && !orch) up('bl', level); };
  const again = () => begin(orch && st == 'over' ? (lan ? 'l' : 'o') : false);
  // 41s: pause. Space, the round button at the top right, or leaving the window. The press that goes on does not steer for 0.6 s (GET READY).
  const pause = () => { if (st != 'play' || paused) return; arm = 0; paused = true; swipe = null; padT = performance.now(); };
  const resume = () => { if (!paused || performance.now() - padT < 350) return; arm = 0; paused = false; goT = .6; };
  const onBlur = () => pause(), onVis = () => { if (document.hidden) pause(); }; window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  // back from the Orchard Maze's end screen to the start screen of Maze Muncher
  const toStart = () => { if (st != 'over' || overT > 0) return; orch = false; lan = false; glowT = 0; CUR = MAP; __skip = false; gaveUp = false; newMds = []; fountNew = false; robinNew = false; arm = 0; setup(false); st = 'ready'; dazed = 0; ban = null; banQ = []; pops = []; parts = []; face = 0; want = null; };
  // keys: capital letters work (Caps Lock); a held Space or Enter never starts a game
  const KM = {ArrowLeft:[-1,0], a:[-1,0], A:[-1,0], ArrowRight:[1,0], d:[1,0], D:[1,0], ArrowUp:[0,-1], w:[0,-1], W:[0,-1], ArrowDown:[0,1], s:[0,1], S:[0,1]};
  const offK = A.keys(e => { const m = KM[e.key]; if (st == 'play' && paused) { if (!e.repeat && (e.key == 'g' || e.key == 'G') && !e.ctrlKey && !e.metaKey && !e.altKey) { giveUp(); return; }   /* 47h: G gives up a paused side maze (not an arcade-wide key) */ if (!e.repeat && (m || e.key == ' ' || e.key == 'Enter')) { if (m) want = m; resume(); } return; }
    // 43v: H opens How to play on the start and end screens (on the page of the maze just played); Enter pauses too. Neither is an arcade-wide key.
    if (!e.repeat && (e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && (st == 'ready' || st == 'over') && overT <= 0) { openHelp(st == 'over' && orch ? (lan ? 2 : 1) : 0, false, true); return; }
    if (m) want = m; if (!e.repeat && (e.key == ' ' || e.key == 'Enter') && st == 'play') { pause(); return; } if (!e.repeat && (e.key == ' ' || e.key == 'Enter')) again(); });
  const showLB = () => (st == 'ready' || st == 'over') && !(st == 'over' && orch) && oOpen();
  const inB = (q, b) => q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  // pointer: slide a finger (or drag the mouse) to turn at once, or tap a side of the muncher
  const dirOf = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx),0] : [0,Math.sign(dy)];
  const pd = e => { if (helpOpen || st == 'quiz') return; const q = pt(c, e, w, h); if (st != 'play') { if (inB(q, HB)) { if (overT <= 0) openHelp(0); return; }
      if (inB(q, OB)) { if (overT > 0) return; if (st == 'over' && orch) { toStart(); return; } if (oOpen() && !__skip) begin(true); else openHelp(1); return; }
      if (showLB() && inB(q, LB)) { if (overT > 0) return; if (lOpen() && !__skip) begin('l'); else openHelp(2); return; } again(); return; }
    if (paused) { if (orch && inB(q, arm > 0 ? GB2 : GB)) { giveUp(); return; } resume(); return; } if (goT > 0) return; if (Math.hypot(q.x - PB.x, q.y - PB.y) <= 18) { pause(); return; }
    swipe = {x:q.x, y:q.y, moved:false}; try { c.setPointerCapture(e.pointerId); } catch(_) {} };
  const pm = e => { if (!swipe || st != 'play') return; const q = pt(c, e, w, h), dx = q.x - swipe.x, dy = q.y - swipe.y; if (Math.hypot(dx, dy) >= 18) { want = dirOf(dx, dy); swipe = {x:q.x, y:q.y, moved:true}; } };
  const pu = e => { if (!swipe) return; const q = pt(c, e, w, h), dx = q.x - swipe.x, dy = q.y - swipe.y, s0 = swipe; swipe = null; if (st != 'play') return;
    if (Math.hypot(dx, dy) < 12) { if (s0.moved) return; const px = pac.x*CW+CW/2, py = pac.y*CW+CW/2, ax = q.x - px, ay = q.y - py; want = Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax),0] : [0,Math.sign(ay)]; }
    else want = dirOf(dx, dy); };
  const pc = () => { swipe = null; };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pc);
  const step = (o, sp, dt, choose) => { o.prog += sp*dt; while (o.prog >= 1) { o.prog -= 1; o.x += o.dx; o.y += o.dy; if (o.x < 0) o.x = Cn-1; if (o.x >= Cn) o.x = 0; choose(o); } if (!o.dx && !o.dy) { o.prog = 0; choose(o); } };

  // ---- drawing ----
  const starAt = (q, x, y, R0) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? R0*.45 : R0; q.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } q.closePath(); };
  const heartAt = (q, x, y, s) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2; q.fillStyle = '#D9624F'; q.beginPath(); q.moveTo(0, 8); q.bezierCurveTo(-12, -1, -8, -10, 0, -4); q.bezierCurveTo(8, -10, 12, -1, 0, 8); q.closePath(); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.45)'; q.beginPath(); q.arc(-4, -3, 1.8, 0, 7); q.fill(); q.restore(); };
  const berryAt = (q, x, y, r) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = '#C9584A'; q.beginPath(); q.arc(x, y + 1, r, 0, 7); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.4)'; q.beginPath(); q.arc(x - r*.35, y + 1 - r*.35, r*.28, 0, 7); q.fill();
    q.fillStyle = '#6FA65A'; q.lineWidth = 1.5; q.beginPath(); q.ellipse(x + 3, y - r, 4.2, 2.3, -.5, 0, 7); q.fill(); q.stroke(); };
  const pearAt = (q, x, y, s) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = '#D8C24E'; q.beginPath(); q.moveTo(0, -7); q.bezierCurveTo(4, -7, 3, -2, 6, 1); q.bezierCurveTo(9, 5, 5, 9, 0, 9); q.bezierCurveTo(-5, 9, -9, 5, -6, 1); q.bezierCurveTo(-3, -2, -4, -7, 0, -7); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = 'rgba(255,255,255,.4)'; q.beginPath(); q.arc(-2.5, 2, 1.8, 0, 7); q.fill(); q.lineWidth = 1.8; q.beginPath(); q.moveTo(0, -7); q.lineTo(1.5, -10.5); q.stroke(); q.fillStyle = '#6FA65A'; q.lineWidth = 1.3; q.beginPath(); q.ellipse(4.8, -9.2, 3.6, 1.9, -.5, 0, 7); q.fill(); q.stroke(); q.restore(); };
  // 45l: a medal on a red ribbon (tier 0 = a dashed empty place)
  const medalTo = (q, x, y, r, tier) => { q.save(); q.lineJoin = 'round'; q.strokeStyle = INK;
    if (!tier) { q.lineWidth = 1.5; q.setLineDash([3, 3]); q.beginPath(); q.arc(x, y, r, 0, 7); q.stroke(); q.setLineDash([]); q.restore(); return; }
    q.lineWidth = 1.6; q.fillStyle = '#C9584A'; [-1, 1].forEach(k => { q.beginPath(); q.moveTo(x + k*r*.1, y - r*.5); q.lineTo(x + k*r*.95, y - r*1.75); q.lineTo(x + k*r*.3, y - r*1.75); q.lineTo(x - k*r*.35, y - r*.7); q.closePath(); q.fill(); q.stroke(); });
    q.lineWidth = 2; q.fillStyle = MEDC[tier]; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = 1.2; q.beginPath(); q.arc(x, y, r*.66, 0, 7); q.stroke();
    q.fillStyle = 'rgba(43,42,38,.55)'; starAt(q, x, y + r*.03, r*.42); q.fill(); q.restore(); };
  const lockAt = (q, x, y) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.arc(x, y - 3, 4, Math.PI, 0); q.stroke(); q.fillStyle = '#E0A84A'; rr(q, x - 6, y - 3, 12, 9, 2); q.fill(); q.stroke(); };
  // 43v: a firefly jar (with a soft glow, it shows through the dark) and a pair of shining eyes
  const jarAt = (q, x, y, s) => { q.save(); q.translate(x, y); q.scale(s, s); const gl = q.createRadialGradient(0, 1, 2, 0, 1, 17); gl.addColorStop(0, 'rgba(246,212,90,.5)'); gl.addColorStop(1, 'rgba(246,212,90,0)'); q.fillStyle = gl; q.fillRect(-17, -16, 34, 34);
    q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = '#CFE3DC'; rr(q, -6.5, -5, 13, 14, 4); q.fill(); q.stroke(); q.fillStyle = '#B58350'; rr(q, -5, -9, 10, 4.5, 1.5); q.fill(); q.stroke();
    q.fillStyle = '#F6D45A'; [[-2.5, 0], [2.6, 3], [-.5, 5.5]].forEach(([a, b]) => { q.beginPath(); q.arc(a, b, 1.7, 0, 7); q.fill(); }); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(-4.6, -2.5, 1.6, 6); q.restore(); };
  // 47h: the Fountain, a small stone fountain between two flower pots, for the pen under the gate (three squares wide, nobody walks there)
  const fountTo = (q, x, y, s, tt, anim) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK;
    [-1, 1].forEach(k => { const px = k*25; q.lineWidth = 1.6; q.fillStyle = '#6FA65A'; q.beginPath(); q.arc(px, -2.5, 5.6, 0, 7); q.fill(); q.stroke(); q.fillStyle = k < 0 ? '#E8A9B5' : '#F6D45A'; q.beginPath(); q.arc(px - 1.8, -4, 1.5, 0, 7); q.arc(px + 2.4, -1.6, 1.3, 0, 7); q.fill();
      q.fillStyle = '#B5683F'; q.beginPath(); q.moveTo(px - 5, 2); q.lineTo(px + 5, 2); q.lineTo(px + 3.6, 9.5); q.lineTo(px - 3.6, 9.5); q.closePath(); q.fill(); q.stroke(); });
    q.fillStyle = 'rgba(0,0,0,.2)'; q.beginPath(); q.ellipse(0, 9.2, 15, 2.4, 0, 0, 7); q.fill();
    q.lineWidth = 2; q.fillStyle = '#CFC8B4'; q.beginPath(); q.ellipse(0, 4.5, 15, 6, 0, 0, 7); q.fill(); q.stroke(); q.lineWidth = 1.3; q.fillStyle = '#8FC1D9'; q.beginPath(); q.ellipse(0, 3.6, 11.5, 3.7, 0, 0, 7); q.fill(); q.stroke();
    q.lineWidth = 1.6; q.fillStyle = '#CFC8B4'; rr(q, -2.3, -5, 4.6, 9, 1.5); q.fill(); q.stroke(); q.beginPath(); q.ellipse(0, -6, 5.2, 2.1, 0, 0, 7); q.fill(); q.stroke();
    q.strokeStyle = '#E4F2F5'; q.lineWidth = 1.5; [-1, 1].forEach(k => { q.beginPath(); q.moveTo(k*1.5, -7.5); q.quadraticCurveTo(k*8, -10.5, k*8.5, 2.5); q.stroke(); });
    q.fillStyle = '#FBF7EE'; [-1, 1].forEach(k => { const u = anim ? (tt*1.3 + (k > 0 ? .5 : 0)) % 1 : .6, a = 1 - u, bx = a*a*k*1.5 + 2*a*u*k*8 + u*u*k*8.5, by = -a*a*7.5 - 2*a*u*10.5 + u*u*2.5; q.beginPath(); q.arc(bx, by, 1.4, 0, 7); q.fill(); });
    q.restore(); };
  // 49w: the Robin, a small bird for the wooden gate (nobody walks on the gate). It looks the other way now and then and gives a little hop; it stands still with Animations off or on a pause.
  const robinTo = (q, x, y, s, tt, anim) => { const ph = anim ? tt % 7 : 0, k = anim && ph > 4.2 ? -1 : 1, hop = anim && ((ph > 4.2 && ph < 4.45) || (ph > 2 && ph < 2.2)) ? -2.2 : 0; q.save(); q.translate(x, y + hop); q.scale(s*k, s); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK;
    q.lineWidth = 1.3; q.beginPath(); q.moveTo(-1.5, 5); q.lineTo(-1.5, 8); q.moveTo(1.8, 5); q.lineTo(1.8, 8); q.stroke();
    q.lineWidth = 1.6; q.fillStyle = '#7A5C43'; q.beginPath(); q.moveTo(-4, 1); q.lineTo(-10.5, -1.5); q.lineTo(-9.5, 3.5); q.closePath(); q.fill(); q.stroke();
    q.lineWidth = 1.8; q.fillStyle = '#8F7152'; q.beginPath(); q.ellipse(0, 0, 6.6, 5.8, 0, 0, 7); q.fill(); q.stroke();
    q.save(); q.beginPath(); q.ellipse(0, 0, 5.7, 4.9, 0, 0, 7); q.clip(); q.fillStyle = '#D9824A'; q.beginPath(); q.arc(4.2, 1.6, 4.6, 0, 7); q.fill(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(1, 6.4, 3.4, 0, 7); q.fill(); q.restore();
    q.lineWidth = 1.1; q.fillStyle = '#7A5C43'; q.beginPath(); q.ellipse(-2.2, .4, 3.1, 2, .35, 0, 7); q.fill(); q.stroke();
    q.fillStyle = '#E0A84A'; q.lineWidth = 1.1; q.beginPath(); q.moveTo(6, -2.2); q.lineTo(9.6, -1); q.lineTo(6, .2); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = INK; q.beginPath(); q.arc(3.1, -2.3, 1.15, 0, 7); q.fill(); q.restore(); };
  const eyesAt = (q, x, y) => { q.fillStyle = 'rgba(246,212,90,.13)'; q.beginPath(); q.arc(x, y - 3, 8.5, 0, 7); q.fill(); q.fillStyle = '#F6E3A1'; q.beginPath(); q.arc(x - 3.8, y - 3, 2, 0, 7); q.arc(x + 3.8, y - 3, 2, 0, 7); q.fill(); };
  // the muncher, drawn around 0,0 (the card uses it too). ang: where it looks, mo: how wide the mouth is, mood 1 = caught
  const muncherAt = (q, sk, ang, mo, mood) => { const body = MC[sk] || MC.plain, pol = (a, r) => [Math.cos(a)*r, Math.sin(a)*r]; q.save(); q.rotate(ang); if (Math.cos(ang) < -.01) q.scale(1, -1); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2;
    if (sk == 'fox') { q.fillStyle = body; [-1.45, -2.45].forEach(a => { q.beginPath(); q.moveTo(...pol(a, 15.5)); q.lineTo(...pol(a - .36, 8)); q.lineTo(...pol(a + .36, 8)); q.closePath(); q.fill(); q.stroke(); }); }
    q.fillStyle = body; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, 9.5, mo, TAU - mo); q.closePath(); q.fill(); q.stroke();
    if (sk == 'fox') { q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(-3.5, 4.5, 3, 0, 7); q.fill(); }
    if (sk == 'cap') { q.fillStyle = '#8A5A33'; q.beginPath(); q.arc(0, 0, 10.6, -2.95, -1.2); q.closePath(); q.fill(); q.stroke(); q.lineWidth = 2.6; q.beginPath(); q.moveTo(...pol(-2.1, 10.5)); q.lineTo(...pol(-2.1, 14)); q.stroke(); q.lineWidth = 2.2; }
    if (sk == 'gold') { q.fillStyle = '#FBF7EE'; q.lineWidth = 1.3; starAt(q, -4.5, -8.5, 5.2); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (sk == 'blossom') { const [bx, by] = pol(-2.05, 9.5); q.lineWidth = 1.2; q.fillStyle = '#E8A9B5'; for (let i = 0; i < 5; i++) { const a = i*TAU/5; q.beginPath(); q.arc(bx + Math.cos(a)*3, by + Math.sin(a)*3, 2.3, 0, 7); q.fill(); q.stroke(); } q.fillStyle = '#F6D45A'; q.beginPath(); q.arc(bx, by, 1.9, 0, 7); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (sk == 'lamp') { const [bx, by] = pol(-2.05, 12.5); q.lineWidth = 1.4; q.beginPath(); q.arc(bx, by - 2.6, 2.2, Math.PI, 0); q.stroke(); q.fillStyle = '#8A5A33'; q.fillRect(bx - 3.2, by - 3.2, 6.4, 1.8); q.fillStyle = '#F6D45A'; rr(q, bx - 3, by - 2.4, 6, 6.4, 1.5); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (sk == 'crown') { const [bx, by] = pol(-1.95, 8.8); q.save(); q.translate(bx, by); q.rotate(-1.95 + Math.PI/2); q.lineWidth = 1.4; q.fillStyle = '#F2CF5B'; q.beginPath(); q.moveTo(-5, 0); q.lineTo(-5, -6); q.lineTo(-2.4, -3); q.lineTo(0, -7.2); q.lineTo(2.4, -3); q.lineTo(5, -6); q.lineTo(5, 0); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#C9584A'; q.beginPath(); q.arc(0, -1.9, 1.2, 0, 7); q.fill(); q.restore(); q.lineWidth = 2.2; }
    const [ex, ey] = pol(-1.15, 5);
    if (mood) { q.lineWidth = 1.6; q.beginPath(); q.moveTo(ex - 2, ey - 2); q.lineTo(ex + 2, ey + 2); q.moveTo(ex + 2, ey - 2); q.lineTo(ex - 2, ey + 2); q.stroke(); } else { q.fillStyle = INK; q.beginPath(); q.arc(ex, ey, 1.8, 0, 7); q.fill(); }
    q.restore(); };
  // a ghost around 0,0. mode 0 awake, 1 scared, 2 scared and nearly over (pale), 3 only the eyes (on its way home)
  const ghostAt = (q, col, mode, dx, dy, wob) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2;
    if (mode != 3) { q.fillStyle = mode == 1 ? '#5B6FA8' : mode == 2 ? '#FBF7EE' : col; q.beginPath(); q.arc(0, -2, 9.5, Math.PI, 0); q.lineTo(9.5, 9); for (let k = 0; k < 4; k++) { q.lineTo(9.5 - (k + .5)*4.75, 9 - (wob ? 2 : 3.8)); q.lineTo(9.5 - (k + 1)*4.75, 9); } q.closePath(); q.fill(); q.stroke(); }
    if (mode == 1 || mode == 2) { q.fillStyle = INK; q.beginPath(); q.arc(-3.6, -3, 1.7, 0, 7); q.arc(3.6, -3, 1.7, 0, 7); q.fill(); q.lineWidth = 1.5; q.beginPath(); q.moveTo(-5.4, 4); q.lineTo(-2.7, 2); q.lineTo(0, 4); q.lineTo(2.7, 2); q.lineTo(5.4, 4); q.stroke(); return; }
    q.lineWidth = 1.3; q.fillStyle = '#FBF7EE'; [-4, 4].forEach(x => { q.beginPath(); q.arc(x, -3, 3.3, 0, 7); q.fill(); q.stroke(); }); q.fillStyle = INK; q.beginPath(); q.arc(-4 + dx*1.4, -3 + dy*1.4, 1.6, 0, 7); q.arc(4 + dx*1.4, -3 + dy*1.4, 1.6, 0, 7); q.fill(); };
  // the hedge maze is drawn once (the walls never change) and stamped every frame
  // the garden changes every two levels (looks only): garden, autumn from level 3, snow from 5, moonlight from 7
  const TH = [{n:'', bg:'#2E2838', leaf:'#4F8A6A', hi:'#6FA97F', lo:'#3F7458', fl:'#E8A9B5'}, {n:'AUTUMN GARDEN', bg:'#30262E', leaf:'#C0803F', hi:'#DDA25A', lo:'#9A5F30', fl:'#C9584A'}, {n:'SNOWY GARDEN', bg:'#26303F', leaf:'#B9CCD6', hi:'#E6EEF0', lo:'#93AAB8', fl:'#FBF7EE'}, {n:'MOONLIT GARDEN', bg:'#1F2238', leaf:'#6A5F96', hi:'#8C81B8', lo:'#4F4678', fl:'#F6D45A'}];
  const thOf = lv => Math.max(0, Math.min(TH.length - 1, Math.floor((lv - 1)/2))), hedges = [];
  const OT = {n:'', bg:'#2C2A22', leaf:'#7C9A4E', hi:'#A6BF6C', lo:'#5E7C3C', fl:'#F2B8C6', more:1}, LT = {n:'', bg:'#1B1F33', leaf:'#4A6187', hi:'#6C88B3', lo:'#34476A', fl:'#F6D45A'}; let hedgeL = null;
  // 45l: the Orchard Maze changes its look every two levels too (looks only)
  const OTS = [OT, {n:'AUTUMN ORCHARD', bg:'#30271F', leaf:'#B8863E', hi:'#D9A85C', lo:'#8F6230', fl:'#C9584A', more:1}, {n:'SNOWY ORCHARD', bg:'#27303A', leaf:'#AFC4C9', hi:'#E3ECEC', lo:'#8AA3AD', fl:'#E8A9B5', more:1}, {n:'MOONLIT ORCHARD', bg:'#20233A', leaf:'#5F6E9A', hi:'#8494BE', lo:'#46527A', fl:'#F6E3A1', more:1}], hedgeOs = [];
  const hedgeFor = ti => { const oi = typeof ti == 'string' && ti[0] == 'o' ? (+ti.slice(1) || 0) : -1; if (ti == 'l' && hedgeL) return hedgeL; if (oi >= 0 ? hedgeOs[oi] : hedges[ti]) return oi >= 0 ? hedgeOs[oi] : hedges[ti]; const T = ti == 'l' ? LT : oi >= 0 ? OTS[oi] : TH[ti], MAP = ti == 'l' ? MAP3 : oi >= 0 ? MAP2 : CLASSIC, hedge = document.createElement('canvas'); hedge.width = w*2; hedge.height = MH*2; if (ti == 'l') hedgeL = hedge; else if (oi >= 0) hedgeOs[oi] = hedge; else hedges[ti] = hedge;
    const q = hedge.getContext('2d'); q.scale(2, 2); q.fillStyle = T.bg; q.fillRect(0, 0, w, MH); const W = (x, y) => x >= 0 && x < Cn && y >= 0 && y < R && MAP[y][x] == '#';
    q.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < R; y++) for (let x = 0; x < Cn; x++) if (!W(x, y) && (x + y) % 2) q.fillRect(x*CW, y*CW, CW, CW);
    const pass = (ins, rad, col) => { q.fillStyle = col; for (let y = 0; y < R; y++) for (let x = 0; x < Cn; x++) { if (!W(x, y)) continue; rr(q, x*CW + ins, y*CW + ins, CW - ins*2, CW - ins*2, rad); q.fill();
      if (W(x + 1, y)) q.fillRect(x*CW + CW/2, y*CW + ins, CW, CW - ins*2); if (W(x, y + 1)) q.fillRect(x*CW + ins, y*CW + CW/2, CW - ins*2, CW); if (W(x + 1, y) && W(x, y + 1) && W(x + 1, y + 1)) q.fillRect(x*CW + CW/2, y*CW + CW/2, CW, CW); } };
    pass(1.5, 7, INK); pass(4.5, 5, T.leaf);
    for (let y = 0; y < R; y++) for (let x = 0; x < Cn; x++) { if (!W(x, y)) continue; const k = (x*7 + y*13) % 5; q.fillStyle = T.hi; q.beginPath(); q.arc(x*CW + 8 + k, y*CW + 9, 2.2, 0, 7); q.fill(); q.fillStyle = T.lo; q.beginPath(); q.arc(x*CW + 15 - k*.6, y*CW + 15, 2, 0, 7); q.fill(); if (k == 2 || (T.more && k == 4)) { q.fillStyle = T.fl; q.beginPath(); q.arc(x*CW + 16, y*CW + 8, 1.8, 0, 7); q.fill(); } }
    for (let y = 0; y < R; y++) for (let x = 0; x < Cn; x++) if (MAP[y][x] == '-') { q.fillStyle = INK; rr(q, x*CW - 3, y*CW + CW/2 - 5, CW + 6, 10, 4); q.fill(); q.fillStyle = '#B58350'; rr(q, x*CW - .5, y*CW + CW/2 - 2.5, CW + 1, 5, 2); q.fill(); } return hedge; };
  const pill = (x, y, W, H, col) => { g.fillStyle = INK; rr(g, x - 2.5, y - 2.5, W + 5, H + 5, H/2 + 2.5); g.fill(); g.fillStyle = col; rr(g, x, y, W, H, H/2); g.fill(); };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(1,62,48,.82)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px ' + A.font; const y0 = h/2 - 90 - lines.length*11; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*23, w - 24));
    g.fillStyle = INK; rr(g, HB.x - 2.5, HB.y - 2.5, HB.w + 5, HB.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, 'How to play', w/2, HB.y + 23);
    const lab = st == 'over' && orch ? 'Maze Muncher' : 'Orchard Maze', lock = !(st == 'over' && orch) && !oOpen(); g.fillStyle = INK; rr(g, OB.x - 2.5, OB.y - 2.5, OB.w + 5, OB.h + 5, 20); g.fill(); g.fillStyle = lock ? '#D9D4C0' : '#F6D45A'; rr(g, OB.x, OB.y, OB.w, OB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; const om = lock || lab != 'Orchard Maze' ? 0 : medO(); A.FT(g, lab, w/2 + (lock ? 10 : om ? -8 : 0), OB.y + 23); if (lock) lockAt(g, w/2 - g.measureText(lab).width/2 - 6, OB.y + 18); if (om) medalTo(g, OB.x + OB.w - 21, OB.y + 22, 8.5, om);
    if (showLB()) { const lk = !lOpen(), lb2 = 'Lantern Maze'; g.fillStyle = INK; rr(g, LB.x - 2.5, LB.y - 2.5, LB.w + 5, LB.h + 5, 20); g.fill(); g.fillStyle = lk ? '#D9D4C0' : '#AFC3E6'; rr(g, LB.x, LB.y, LB.w, LB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; const lm = lk ? 0 : medL(); A.FT(g, lb2, w/2 + (lk ? 10 : lm ? -8 : 0), LB.y + 23); if (lk) lockAt(g, w/2 - g.measureText(lb2).width/2 - 6, LB.y + 18); if (lm) medalTo(g, LB.x + LB.w - 21, LB.y + 22, 8.5, lm); }
    if (!TOUCH) { g.fillStyle = '#D5F367'; g.font = '600 12px ' + A.font; A.FT(g, 'H opens How to play', w/2, HB.y - 11); } };
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = (tab, keepT, foc) => { if (helpOpen || st == 'play' || st == 'quiz') return; helpOpen = true; tab = tab == 3 ? 3 : tab == 2 ? 2 : tab ? 1 : 0; if (!keepT) cardAt = performance.now(); if (!foc && !keepT) kbFoc = false; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'mz-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:10px 13px;width:432px;max-height:528px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { kbFoc = false; e.stopPropagation(); };
    // 41s: the card ignores presses for its first 0.35 s (the tap that opened it), and only a press that began on the backdrop closes it
    let backDown = false; helpEl.onpointerdown = e => { backDown = e.target == helpEl; }; helpEl.onclick = e => { if (e.target == helpEl && backDown && performance.now() - cardAt >= 350) closeHelp(); backDown = false; };
    helpEl.addEventListener('click', e => { if (performance.now() - cardAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
    const medRow = (L, have, key) => { const mr = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:5px 0 0'); mr.dataset.gp = key; mr.dataset.medal = have; L.forEach((v, i) => { const got = have > i, d = mk('div', 'display:flex;align-items:center;justify-content:center;gap:5px;background:' + (got ? '#F6E3A1' : '#EDE9D8') + ';border:1.5px solid ' + INK + ';border-radius:8px;padding:1px 2px;font-size:12px;font-weight:700;white-space:nowrap;min-width:0;opacity:' + (got ? 1 : .7)); d.dataset.tier = i + 1; d.dataset.got = got ? 1 : 0;
        const cv = pic(22, 26, q => medalTo(q, 11, 16.5, 7.5, got ? i + 1 : 0)); cv.style.margin = '0'; d.append(cv, mk('span', '', MEDN[i + 1] + ' ' + n3(v))); mr.appendChild(d); }); card.appendChild(mr); };
    const line = (hd, txt) => { const d = mk('div', 'font-size:13px;line-height:1.28;margin:0 0 4px'); d.append(mk('b', '', hd + ' '), document.createTextNode(txt)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:6px 0 3px', s));
    const tabs = mk('div', 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0 0 7px'); ['How to play', 'Orchard Maze', 'Lantern Maze', 'Medals'].forEach((n, i) => { const tb = mk('button', 'border:'+(tab == i ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(tab == i ? '#F6E3A1' : '#EDE9D8')+';padding:4px 1px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:12px;color:#015640;cursor:pointer', n); tb.dataset.tab = i; tb.dataset.live = 1; tb.onclick = e => { if (tab == i) return; const kb = e && e.detail === 0; closeHelp(); openHelp(i, true, kb); }; tabs.appendChild(tb); }); card.appendChild(tabs);
    const okBt = () => { const ok = mk('button', 'display:block;margin:8px auto 0;border:none;border-radius:999px;padding:6px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'mz-ok'; ok.dataset.live = 1; ok.onclick = closeHelp; card.appendChild(ok); helpEl.appendChild(card); const fs = document.createElement('style'); fs.textContent = '[data-gp=mz-card] button:focus-visible{outline:3px solid #015640;outline-offset:2px}'; helpEl.appendChild(fs); wrap.appendChild(helpEl);
      if (foc) { kbFoc = true; const el = typeof foc == 'string' ? card.querySelector(foc) : card.querySelector('[data-tab="' + tab + '"]'); if (el) try { el.focus(); } catch(_) {} } };
    if (tab == 1) { card.dataset.page = 'orchard';
      const top = mk('div', 'display:flex;gap:10px;align-items:center;margin:0 0 6px'); top.append(pic(152, 168, q => { q.drawImage(hedgeFor('o'), 0, 0, 152, 168); q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(1.5, 1.5, 149, 165); pearAt(q, 76, 96, 1.1); }), (() => { const d = mk('div', 'flex:1'); const l2 = (hd, txt) => { const e = mk('div', 'font-size:13px;line-height:1.28;margin:0 0 5px'); e.append(mk('b', '', hd + ' '), document.createTextNode(txt)); d.appendChild(e); };
        l2('A second maze.', 'It has two side paths: leave on the left and you come back on the right.'); l2('Pears.', 'A pear ripens under the middle after 40 and after 100 seeds of a level. It waits 9 seconds and is worth 300 points.'); l2('The orchard.', 'Autumn at level 3, snow at 5, moonlight at 7.'); return d; })()); top.firstChild.style.margin = '0'; card.appendChild(top);
      line('Ghosts.', 'Each one has its own habit here: one chases, one cuts you off, one wanders and one keeps its distance.');
      line('Just for fun.', 'The Orchard Maze has its own best score. It gives no arcade points or tickets, asks no questions and is not saved. Seeds, berries, ghosts and a cleared level score as in Maze Muncher.');
      head('Records and medals. A gold medal earns the Crown look.');
      const og = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); [['Best score', 'ob'], ['Top level', 'ol'], ['Pears', 'of'], ['Games', 'og']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.orec = k; og.appendChild(d); }); card.appendChild(og); medRow(OMED, medO(), 'mz-omed');
      const note = mk('div', 'font-size:13px;line-height:1.28;margin:7px 0 0;font-weight:600', rn('of') >= BL_NEED ? 'You earned the Blossom look. Pick it on the first page.' : 'Eat ' + BL_NEED + ' pears in all for the Blossom look (' + rn('of') + ' so far).'); note.dataset.gp = 'mz-onote'; card.appendChild(note);
      if (!oOpen()) { const d = mk('div', 'font-size:13.5px;font-weight:700;margin:8px 0 0;color:#8A4B2D', 'Locked. Clear level 1 of Maze Muncher to open it.'); d.dataset.gp = 'mz-olock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:13.5px;font-weight:700;margin:8px 0 0;color:#8A4B2D', 'Continue or finish your saved game first.'); d.dataset.gp = 'mz-olock'; card.appendChild(d); }
      else { const pl = mk('button', 'display:block;margin:8px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6D45A;color:#015640', 'Play the Orchard Maze'); pl.dataset.gp = 'mz-oplay'; pl.dataset.live = 1; pl.onclick = () => { closeHelp(); if (st == 'over') { overT = 0; } begin(true); }; card.appendChild(pl); }
      okBt(); return; }
    if (tab == 2) { card.dataset.page = 'lantern';
      const top = mk('div', 'display:flex;gap:10px;align-items:center;margin:0 0 6px'); top.append(pic(118, 130, q => { q.scale(118/152, 130/168); q.drawImage(hedgeFor('l'), 0, 0, 152, 168); q.fillStyle = 'rgba(10,12,26,.8)'; q.fillRect(0, 0, 152, 168); const gr = q.createRadialGradient(76, 120, 8, 76, 120, 42); gr.addColorStop(0, 'rgba(246,212,90,.5)'); gr.addColorStop(1, 'rgba(246,212,90,0)'); q.fillStyle = gr; q.fillRect(30, 76, 92, 92);
          q.save(); q.translate(76, 120); q.scale(1.3, 1.3); muncherAt(q, 'lamp', 0, .5, 0); q.restore(); jarAt(q, 76, 62, 1.25); eyesAt(q, 30, 30); eyesAt(q, 120, 40); q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(1.5, 1.5, 149, 165); }), (() => { const d = mk('div', 'flex:1'); const l2 = (hd, txt) => { const e = mk('div', 'font-size:13px;line-height:1.28;margin:0 0 5px'); e.append(mk('b', '', hd + ' '), document.createTextNode(txt)); d.appendChild(e); };
        l2('A third maze, by night.', 'Your lantern lights only the hedges near you. It has side paths too.'); l2('Eyes.', 'Ghost eyes shine in the dark, so you can see them coming.'); l2('Berries.', 'A red berry lights the whole garden while the ghosts are blue.'); return d; })()); top.firstChild.style.margin = '0'; card.appendChild(top);
      line('Firefly jars.', 'A jar appears under the middle after 30 and after 90 seeds of a level. It waits 10 seconds, is worth 250 points and lights the whole garden for 6 seconds.');
      line('Last seeds.', 'The last 12 seeds of a level twinkle in the dark, so you can find them.');
      line('Just for fun.', 'The Lantern Maze has its own best score. It gives no arcade points or tickets, asks no questions and is not saved.');
      head('Records and medals. A gold medal earns the Crown look.');
      const lg = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); [['Best score', 'lb'], ['Top level', 'll'], ['Jars', 'lf'], ['Games', 'lg']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.lrec = k; lg.appendChild(d); }); card.appendChild(lg); medRow(LMED, medL(), 'mz-lmed');
      const note = mk('div', 'font-size:13px;line-height:1.28;margin:7px 0 0;font-weight:600', rn('lf') >= LP_NEED ? 'You earned the Lantern look. Pick it on the first page.' : 'Catch ' + LP_NEED + ' jars in all for the Lantern look (' + rn('lf') + ' so far).'); note.dataset.gp = 'mz-lnote'; card.appendChild(note);
      if (!lOpen()) { const d = mk('div', 'font-size:13.5px;font-weight:700;margin:8px 0 0;color:#8A4B2D', oOpen() ? 'Locked. Clear level 1 of the Orchard Maze to open it.' : 'Locked. Open the Orchard Maze first, then clear its level 1.'); d.dataset.gp = 'mz-llock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:13.5px;font-weight:700;margin:8px 0 0;color:#8A4B2D', 'Continue or finish your saved game first.'); d.dataset.gp = 'mz-llock'; card.appendChild(d); }
      else { const pl = mk('button', 'display:block;margin:8px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#AFC3E6;color:#015640', 'Play the Lantern Maze'); pl.dataset.gp = 'mz-lplay'; pl.dataset.live = 1; pl.onclick = () => { closeHelp(); if (st == 'over') { overT = 0; } begin('l'); }; card.appendChild(pl); }
      okBt(); return; }
    if (tab == 3) { card.dataset.page = 'medals';   // 47h: the Medals page
      line('Medals.', 'Six medals with a bronze, a silver and a gold step, read from your records on this device.');
      const box = mk('div', 'display:grid;gap:3px;margin:5px 0 0'); box.dataset.gp = 'mz-meds';
      MDS.forEach(e => { const m = mdOf(e), v = recBad ? 0 : rn(e.k), rw = mk('div', 'display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px;background:' + (m ? '#F6E3A1' : '#EDE9D8') + ';border:1.5px solid ' + INK + ';border-radius:9px;padding:2px 5px 2px 8px'); rw.dataset.md = e.k; rw.dataset.m = m; rw.dataset.v = v;
        const nm = mk('div', 'min-width:0;line-height:1.2'); nm.append(mk('div', 'font-size:13px;font-weight:700', e.n), mk('div', 'font-size:11px;font-weight:600', e.lab + ': ' + n3(v)));
        const st3 = mk('div', 'display:flex;gap:3px'); e.lim.forEach((L1, i) => { const got = m > i, d = mk('div', 'display:flex;align-items:center;gap:2px;background:#FBF7EE;border:1.5px solid ' + INK + ';border-radius:7px;padding:0 4px 0 1px;font-size:11px;font-weight:700;white-space:nowrap;opacity:' + (got ? 1 : .65)); d.dataset.tier = i + 1; d.dataset.got = got ? 1 : 0; const cv = pic(20, 23, q => medalTo(q, 10, 15, 6.6, got ? i + 1 : 0)); cv.style.margin = '0'; d.append(cv, mk('span', '', n3(L1))); st3.appendChild(d); });
        rw.append(nm, st3); box.appendChild(rw); }); card.appendChild(box);
      const p = mPts(), fo = fountOpen(), on = fountNow();
      const pl = mk('div', 'font-size:13px;font-weight:700;margin:7px 0 5px', 'Medal points: ' + p + ' of ' + MDS.length*3 + '. Bronze is 1, silver 2, gold 3.'); pl.dataset.gp = 'mz-mpts'; pl.dataset.pts = p; card.appendChild(pl);
      if (recBad) { const d = mk('div', 'font-size:12.5px;font-weight:700;margin:0 0 5px;color:#8A4B2D', 'The records on this device cannot be read: no medals are shown.'); d.dataset.gp = 'mz-mbad'; card.appendChild(d); }
      const SWB = ';border-radius:14px;padding:2px 6px;min-height:34px;line-height:1.15;font-family:' + A.font + ';font-weight:700;font-size:12px;color:#015640;', sws = mk('div', 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px'), fr = mk('div', 'display:flex;align-items:center;gap:5px;min-width:0'), fp = pic(64, 34, q => { q.fillStyle = TH[0].bg; rr(q, 1.5, 1.5, 61, 31, 6); q.fill(); q.strokeStyle = INK; q.lineWidth = 2; q.stroke(); fountTo(q, 32, 18, .78, 0, false); });   /* 49w: the two switches share one row */ fp.style.margin = '0'; fp.style.flex = 'none'; fp.dataset.gp = 'mz-fpic';
      const fb = mk('button', 'flex:1;min-width:0;border:' + (on ? '3px' : '1.5px') + ' solid ' + INK + ';background:' + (on ? '#F6E3A1' : '#EDE9D8') + SWB + 'cursor:' + (fo ? 'pointer' : 'default') + ';opacity:' + (fo ? 1 : .6), fo ? (on ? 'The Fountain is on' : 'The Fountain is off') : F_NEED + ' medal points open the Fountain'); fb.dataset.gp = 'mz-fount'; fb.dataset.open = fo ? 1 : 0; fb.dataset.on = on ? 1 : 0;
      if (fo) { fb.dataset.live = 1; fb.onclick = ev => { const kb = ev && ev.detail === 0; REC.ft = on ? 0 : 1; fountOn = fountNow(); saveRec(); closeHelp(); openHelp(3, true, kb ? '[data-gp=mz-fount]' : null); }; }
      fr.append(fp, fb); sws.appendChild(fr); card.appendChild(sws);
      { const ro = robinOpen(), rOn = robinNow(), r2 = mk('div', 'display:flex;align-items:center;gap:5px;min-width:0'), rp = pic(64, 34, q => { q.fillStyle = TH[0].bg; rr(q, 1.5, 1.5, 61, 31, 6); q.fill(); q.strokeStyle = INK; q.lineWidth = 2; q.stroke(); q.fillStyle = INK; rr(q, 12, 21, 40, 9, 4); q.fill(); q.fillStyle = '#B58350'; rr(q, 14.5, 23.2, 35, 4.6, 2); q.fill(); robinTo(q, 32, 13.5, 1, 0, false); }); rp.style.margin = '0'; rp.style.flex = 'none'; rp.dataset.gp = 'mz-rpic';
        const rb = mk('button', 'flex:1;min-width:0;border:' + (rOn ? '3px' : '1.5px') + ' solid ' + INK + ';background:' + (rOn ? '#F6E3A1' : '#EDE9D8') + SWB + 'cursor:' + (ro ? 'pointer' : 'default') + ';opacity:' + (ro ? 1 : .6), ro ? (rOn ? 'The Robin is on' : 'The Robin is off') : R_NEED + ' medal points open the Robin'); rb.dataset.gp = 'mz-robin'; rb.dataset.open = ro ? 1 : 0; rb.dataset.on = rOn ? 1 : 0;
        if (ro) { rb.dataset.live = 1; rb.onclick = ev => { const kb = ev && ev.detail === 0; REC.rb = rOn ? 0 : 1; robinOn = robinNow(); saveRec(); closeHelp(); openHelp(3, true, kb ? '[data-gp=mz-robin]' : null); }; }
        r2.append(rp, rb); sws.appendChild(r2); }
      card.appendChild(mk('div', 'font-size:12px;line-height:1.25;margin:5px 0 4px', 'The Fountain is in the pen under the gate, the Robin sits on the gate. Only for looks.'));
      { const d = mk('div', 'font-size:12px;line-height:1.25;margin:0'); d.append(mk('b', '', 'Give up. '), document.createTextNode('A paused Orchard or Lantern game has a Give up button' + (TOUCH ? '' : ' (G on a computer)') + '. It asks once more first. That game is not counted, and a best it already reached stays.')); d.dataset.gp = 'mz-give'; card.appendChild(d); }
      okBt(); return; }
    line('Move.', TOUCH ? 'Slide a finger the way you want to go. You can also tap beside the muncher. It turns at the next opening and keeps going.' : 'Arrow keys or W A S D. You can also drag the mouse, or click beside the muncher. It turns at the next opening and keeps going.');
    line('Seeds.', 'Every seed is 10 points. Eat them all to clear the level: 500 points, and the next level is faster.');
    line('Ghosts.', 'A ghost that touches you costs a life. The hearts at the bottom right show your lives.');
    line('Power berries.', 'The four red berries are 50 points, and for a few seconds the ghosts turn blue and run away. Eat a blue ghost for 200 points. They turn pale just before the time is up: watch the bar at the bottom. Your best chain is the most blue ghosts you ate on one berry.');
    line('Pause.', (TOUCH ? 'Tap the round button at the top right.' : 'Space, or the round button at the top right. Enter works too.') + ' The game also pauses when you leave the window.');
    line('The garden.', 'It changes every two levels: autumn at level 3, snow at level 5, moonlight at level 7. Only the look changes.');
    head('Your records on this device');
    const grd = mk('div', 'display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center'); grd.dataset.gp = 'mz-rec';
    [['Best score', 'bs'], ['Top level', 'bl'], ['Seeds', 'dt'], ['Ghosts', 'gh'], ['Levels', 'lv'], ['Games', 'g'], ['Best chain', 'bc']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rec = k; grd.appendChild(d); });
    card.appendChild(grd);
    head('Muncher looks (best scores, pears, jars, a gold medal)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(' + SK.length + ',1fr);gap:3px'); const cur = skNow();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 0;min-width:0;line-height:1.1;font-family:'+A.font+';font-weight:700;font-size:9px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = 1;
      bt.append(pic(46, 42, q => { q.translate(23, 26); q.scale(1.3, 1.3); muncherAt(q, e.k, 0, .5, 0); }), mk('div', 'min-height:20px;display:flex;align-items:center;justify-content:center;text-align:center', open ? e.n : e.crown ? 'Gold medal' : e.lf ? e.lf + ' jars' : e.fr ? e.fr + ' pears' : A.fmt(e.need) + ' points')); if (open) bt.onclick = ev => { const kb = ev && ev.detail === 0; REC.sk = e.k; skin = e.k; saveRec(); closeHelp(); openHelp(0, true, kb ? '[data-sk=' + e.k + ']' : null); }; row.appendChild(bt); });
    card.appendChild(row);
    okBt(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key steers under it
  const helpKey = e => { if (!helpOpen) return;
    // 45l: Tab and Shift+Tab go round the card's own open buttons (they could walk out to the page behind it); H closes the card (not in its first 0.35 s)
    if (e.key == 'Tab') { e.preventDefault(); e.stopPropagation(); kbFoc = true; const L = helpEl ? [...helpEl.querySelectorAll('[data-live]')] : []; if (!L.length) return; const i = L.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? L.length - 1 : i - 1) : (i + 1) % L.length; try { L[n].focus(); } catch(_) {} return; }
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat && performance.now() - cardAt >= 350) closeHelp(); return; }
    // 43v: Enter or Space press the card button reached with Tab (or H); after a mouse click or with nothing in focus they close the card as before
    if ((e.key == 'Enter' || e.key == ' ') && kbFoc && helpEl && document.activeElement && helpEl.contains(document.activeElement) && document.activeElement.dataset.live) { e.stopPropagation(); e.stopImmediatePropagation(); return; }
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (KM[e.key]) e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  const fx = dt => { overT = Math.max(0, overT - dt); arm = Math.max(0, arm - dt); shT = Math.max(0, shT - dt); pops.forEach(q => { q.t -= dt; q.y -= 26*dt; }); pops = pops.filter(q => q.t > 0);
    parts.forEach(p => { p.t -= dt; p.x += p.vx*dt; p.y += p.vy*dt; }); parts = parts.filter(p => p.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) ban = {txt:banQ.shift(), t:1.7}; };

  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && lives==1, boss: false})); t += dt; fx(dt);
    // 39l: after a ghost catches you the maze holds still for 0.8 s, then everyone goes back to their places (it used to happen in the same instant)
    if (st == 'play' && (paused || goT > 0)) { if (!paused) goT = Math.max(0, goT - dt); }
    else if (st == 'play' && hurtT > 0) { hurtT -= dt; if (hurtT <= 0) { hurtT = 0; dazed = 0; resetPos(); } }
    else if (st == 'play') { const sp = 6.2 + level*.25;
      step(pac, sp, dt, o => { if (want && !wall(o.x+want[0], o.y+want[1])) { o.dx = want[0]; o.dy = want[1]; } if (wall(o.x+o.dx, o.y+o.dy)) { o.dx = 0; o.dy = 0; }
        const ch = grid[o.y][o.x]; if (ch == '.' || ch == 'o') { grid[o.y][o.x] = ' '; dots--; score += ch == 'o' ? 50 : 10; sc(); if (ch == 'o') { power = 7 - Math.min(4, level*.5) + A.U('power'); A.sfx('win'); } else A.tone(waka ? 620 : 700,.03,'square',.02); onDot(o, ch == 'o'); } });
      power = Math.max(0, power - dt); glowT = Math.max(0, glowT - dt);
      if (fruit) { fruit.t -= dt; if (Math.hypot(pac.x + pac.dx*pac.prog - fruit.x, pac.y + pac.dy*pac.prog - fruit.y) < .6) onFruit(); else if (fruit.t <= 0) fruit = null; }
      ghosts.forEach(q => { if (q.wait > 0) { q.wait -= dt; return; } const gs = dbgHold ? 0 : (q.dead ? 12 : power > 0 ? 3.6 : 4.6 + level*.3) * (q.dead ? 1 : 1 - .06*A.U('slow'));
        step(q, gs, dt, o => { const opts = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy]) => !wall(o.x+dx, o.y+dy) && !(dx == -o.dx && dy == -o.dy && (o.dx||o.dy)));
          let tx = o.dead ? o.sx : pac.x, ty = o.dead ? o.sy : pac.y; if (o.dead && o.x == o.sx && o.y == o.sy) o.dead = 0;
          const hab = orch && !o.dead ? ghosts.indexOf(o) : 0; if (hab == 1) { tx += pac.dx*3; ty += pac.dy*3; } else if (hab == 3 && Math.hypot(o.x - pac.x, o.y - pac.y) < 5) { tx = 1; ty = R - 2; }   // Orchard Maze only: each ghost has a habit
          if (!opts.length) { o.dx = -o.dx; o.dy = -o.dy; return; }
          opts.sort((a, b) => Math.hypot(o.x+a[0]-tx, o.y+a[1]-ty) - Math.hypot(o.x+b[0]-tx, o.y+b[1]-ty)); const pick = (power > 0 && !o.dead) ? opts[opts.length-1] : Math.random() < (hab == 2 ? .55 : .2) ? opts[Math.floor(Math.random()*opts.length)] : opts[0]; o.dx = pick[0]; o.dy = pick[1]; });
        const gx = q.x + q.dx*q.prog, gy = q.y + q.dy*q.prog, px = pac.x + pac.dx*pac.prog, py = pac.y + pac.dy*pac.prog;
        // 39l: `st == 'play' && hurtT <= 0`: two ghosts that reach you in the same frame are ONE catch (it could cost two lives, or end the game twice)
        if (!q.dead && st == 'play' && hurtT <= 0 && Math.hypot(gx-px, gy-py) < .7) { if (power > 0) { q.dead = 1; score += 200; A.sfx('coin'); sc(); onGhost(gx, gy); } else if (!A.immortal) { lives--; A.sfx('bad'); if (lives <= 0 && orch) { st = 'over'; A.sfx('over'); endRun(); } else if (lives <= 0) { st = 'quiz'; dazed = 1; learn2(host, api, 'CAUGHT! ANSWER TO KEEP A LIFE', () => { lives = 1; resetPos(); st = 'play'; dazed = 0; }, () => { st = 'over'; A.sfx('over'); stat(api,'mazeLevel',level,'max'); endRun(); api.over(score); }); } else onHurt(); } } });
      if (dots <= 0 && st == 'play') { level++; score += 500; A.sfx('win'); onLevel(); setup(true); } }
    // draw
    const now = performance.now()/1000;
    const ti = thOf(level); g.fillStyle = (lan ? LT : orch ? OTS[ti] : TH[ti]).bg; g.fillRect(0, 0, w, h);
    g.save(); if (shT > 0 && !low()) g.translate((Math.random() - .5)*6*shT/.3, (Math.random() - .5)*6*shT/.3);
    g.drawImage(hedgeFor(lan ? 'l' : orch ? 'o' + ti : ti), 0, 0, w, MH); if (fountOn) fountTo(g, 9*CW + CW/2, 9*CW + CW/2, 1, t, !low() && !(st == 'play' && paused)); if (robinOn) robinTo(g, 9*CW + CW/2, 8*CW + CW/2 - 9.5, .95, t, !low() && !(st == 'play' && paused));   // 47h: the pen is row 9, columns 8 to 10 in all three mazes
    if (grid) for (let y=0;y<R;y++) { const row = grid[y]; for (let x=0;x<Cn;x++) { const ch = row[x];
      if (ch == '.') { g.fillStyle = '#F6E3A1'; g.beginPath(); g.arc(x*CW+CW/2, y*CW+CW/2, 2.7, 0, TAU); g.fill(); }
      else if (ch == 'o') berryAt(g, x*CW+CW/2, y*CW+CW/2, 6 + Math.sin(t*6)*1.2); } }
    if (fruit && !fruit.k && (fruit.t > 2 || Math.floor(now*7) % 2)) pearAt(g, fruit.x*CW + CW/2, fruit.y*CW + CW/2 + 1, 1 + Math.sin(t*5)*.05);
    if (pac && grid) { if (pac.dx || pac.dy) face = Math.atan2(pac.dy, pac.dx); const [px, py] = cxy(pac), mo = dazed ? .06 : (pac.dx || pac.dy) ? .12 + .42*Math.abs(Math.sin(t*12)) : .38;
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(px, py + 10, 8, 2.6, 0, 0, 7); g.fill();
      A.charAnim(g, px, py, {seed:13, box:[-CW*.7, -CW*.7, CW*1.4, CW*1.4], feet:CW*.42}, now, q => muncherAt(q, skin, face, mo, dazed));   /* ART 5: muncher + ghosts */
      ghosts.forEach((q, qi) => { const [gx, gy] = cxy(q), scared = power > 0 && !q.dead, mode = q.dead ? 3 : scared ? (power < 2 && Math.sin(t*16) > 0 ? 2 : 1) : 0;
        A.charAnim(g, gx, gy, {seed:qi*1.7, box:[-CW*.6, -CW*.7, CW*1.2, CW*1.3], feet:CW*.38}, now, q2 => ghostAt(q2, GC[qi % 4], mode, q.dx, q.dy, Math.floor(t*6 + qi) % 2)); }); }
    parts.forEach(p => { g.globalAlpha = Math.max(0, Math.min(1, p.t*3)); g.fillStyle = INK; g.beginPath(); g.arc(p.x, p.y, p.r + 1.1, 0, 7); g.fill(); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    // 43v: the Lantern Maze is dark. One cover with a soft hole around the muncher; a berry or a firefly jar lights the whole garden. Eyes, berries, the jar and the last seeds show through.
    if (lan && grid && pac) { lt += ((power > 0 || glowT > 0 ? 1 : 0) - lt)*Math.min(1, dt*4); if (!darkCv) { darkCv = document.createElement('canvas'); darkCv.width = w; darkCv.height = MH; }
      const d = darkCv.getContext('2d'), [px, py] = cxy(pac), r = L_R*CW; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, MH); d.fillStyle = 'rgba(10,12,26,' + (.86*(1 - lt*.92)).toFixed(3) + ')'; d.fillRect(0, 0, w, MH);
      const gr = d.createRadialGradient(px, py, r*.4, px, py, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.globalCompositeOperation = 'destination-out'; d.fillStyle = gr; d.fillRect(px - r, py - r, r*2, r*2); g.drawImage(darkCv, 0, 0);
      const wm = g.createRadialGradient(px, py, 4, px, py, r*.8); wm.addColorStop(0, 'rgba(246,212,90,' + (.16*(1 - lt)).toFixed(3) + ')'); wm.addColorStop(1, 'rgba(246,212,90,0)'); g.fillStyle = wm; g.fillRect(px - r, py - r, r*2, r*2);
      if (lt < .6) { g.globalAlpha = 1 - lt/.6; for (let y = 0; y < R; y++) for (let x = 0; x < Cn; x++) { const ch = grid[y][x], fx0 = x*CW + CW/2, fy0 = y*CW + CW/2; if (ch != 'o' && !(ch == '.' && dots <= 12)) continue; if (Math.hypot(fx0 - px, fy0 - py) < r*.7) continue;
          if (ch == 'o') { g.fillStyle = 'rgba(201,88,74,.75)'; g.beginPath(); g.arc(fx0, fy0 + 1, 4.2, 0, 7); g.fill(); } else { g.fillStyle = 'rgba(246,227,161,' + (.55 + .35*Math.sin(t*5 + x + y)).toFixed(2) + ')'; g.beginPath(); g.arc(fx0, fy0, 2.4, 0, 7); g.fill(); } }
        ghosts.forEach(q => { const [gx, gy] = cxy(q); if (Math.hypot(gx - px, gy - py) > r*.62) eyesAt(g, gx, gy); }); g.globalAlpha = 1; }
      if (fruit && fruit.k && (fruit.t > 2 || Math.floor(now*7) % 2)) jarAt(g, fruit.x*CW + CW/2, fruit.y*CW + CW/2, 1 + Math.sin(t*5)*.05); }
    g.textAlign = 'center'; pops.forEach(q => { g.globalAlpha = Math.min(1, q.t*2.5); g.font = '700 14px ' + A.font; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.c; A.FT(g, q.txt, q.x, q.y); }); g.globalAlpha = 1;
    g.restore();
    // HUD strip: score, level, berry time, hearts; banners sit on the top hedge
    const hy = MH + 7; g.font = '700 13px ' + A.font; g.textAlign = 'center';
    pill(8, hy, 136, 20, '#FBF7EE'); g.fillStyle = '#015640'; A.FT(g, 'Score ' + A.fmt(score), 76, hy + 14.5, 126);
    pill(154, hy, 76, 20, '#F6E3A1'); g.fillStyle = '#015640'; A.FT(g, 'Level ' + level, 192, hy + 14.5, 68);
    if (power > 0 && st != 'ready') { const full = Math.max(.01, 7 - Math.min(4, level*.5) + A.U('power')), k = Math.max(0, Math.min(1, power/full)); pill(242, hy + 3, 78, 14, '#EDE9D8'); g.fillStyle = power < 2 ? (Math.floor(now*6) % 2 ? '#D9624F' : '#E88A6B') : '#7F93CF'; rr(g, 242, hy + 3, Math.max(14, 78*k), 14, 7); g.fill(); }
    const lv = Math.max(0, lives); if (lv <= 5) for (let i = 0; i < lv; i++) heartAt(g, w - 18 - i*22, hy + 10, .95); else { heartAt(g, w - 60, hy + 10, .95); g.font = '700 14px ' + A.font; g.textAlign = 'left'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText('x ' + lv, w - 46, hy + 15); g.fillStyle = '#FBF7EE'; g.fillText('x ' + lv, w - 46, hy + 15); g.textAlign = 'center'; }
    if (ban) { const a = Math.min(1, ban.t*3, (1.7 - ban.t)*5); g.globalAlpha = Math.max(0, a); g.font = '700 13px ' + A.font; const bw = Math.min(w - 40, g.measureText(ban.txt).width + 30); pill(w/2 - bw/2, 3, bw, 18, '#F6D45A'); g.fillStyle = INK; A.FT(g, ban.txt, w/2, 16.5, bw - 14); g.globalAlpha = 1; }
    if (st == 'play' && !paused) { g.fillStyle = INK; g.beginPath(); g.arc(PB.x, PB.y, 11, 0, 7); g.fill(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(PB.x, PB.y, 8.6, 0, 7); g.fill(); g.fillStyle = INK; rr(g, PB.x - 4.2, PB.y - 4.5, 3, 9, 1); g.fill(); rr(g, PB.x + 1.2, PB.y - 4.5, 3, 9, 1); g.fill(); }
    if (st == 'play' && paused) { g.fillStyle = 'rgba(1,62,48,.82)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '700 34px ' + A.font; A.FT(g, 'PAUSED', w/2, h/2 - 40); g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; A.FT(g, A.fmt(score) + ' points, level ' + level + (lan ? ', Lantern Maze' : orch ? ', Orchard Maze' : ''), w/2, h/2 - 6, w - 24); A.FT(g, TOUCH ? 'Tap to go on' : 'Space, Enter or a click to go on', w/2, h/2 + 17);
      if (orch) { const Gb = arm > 0 ? GB2 : GB; g.fillStyle = INK; rr(g, Gb.x - 2.5, Gb.y - 2.5, Gb.w + 5, Gb.h + 5, 20); g.fill(); g.fillStyle = arm > 0 ? '#C9584A' : '#FBF7EE'; rr(g, Gb.x, Gb.y, Gb.w, Gb.h, 17); g.fill(); g.fillStyle = arm > 0 ? '#FBF7EE' : '#8A4B2D'; g.font = '700 15px ' + A.font; A.FT(g, arm > 0 ? (TOUCH ? 'Sure? Tap again' : 'Sure? Press G again') : 'Give up', w/2, Gb.y + 22.5, Gb.w - 16); if (!TOUCH) { g.fillStyle = '#D5F367'; g.font = '600 12px ' + A.font; A.FT(g, 'G gives up this game', w/2, GB.y + 54); } } }
    else if (st == 'play' && goT > 0) { g.textAlign = 'center'; g.font = '700 13px ' + A.font; pill(w/2 - 58, MH/2 - 11, 116, 20, '#F6D45A'); g.fillStyle = INK; A.FT(g, 'GET READY', w/2, MH/2 + 3.5); }
    if (st == 'ready') overlay(__skip ? 'PAUSED' : 'MAZE MUNCHER', __skip ? [A.fmt(score) + ' points so far, level ' + level, lives + (lives == 1 ? ' life left' : ' lives left'), TOUCH ? 'Tap to continue' : 'Space or a click to continue'] : ['Eat every seed in the hedge maze.', 'A ghost that touches you costs a life.', 'A red berry turns the ghosts blue: eat them.'].concat(recBad ? [] : ['Medal points: ' + mPts() + ' of ' + MDS.length*3], [TOUCH ? 'Slide a finger to steer. Tap to start' : 'Arrow keys or W A S D. Space or a click to start']));
    if (st == 'over' && overT <= 0) overlay(gaveUp ? 'GAME STOPPED' : 'CAUGHT!', (gaveUp ? ['You stopped this game. It is not counted.'] : []).concat([(lan ? 'Lantern score ' : orch ? 'Orchard score ' : 'Score ') + A.fmt(score) + ', best ' + A.fmt(Math.max(rn(orch ? rk('ob') : 'bs'), 0)), 'Level ' + level + ', seeds ' + A.fmt(runDots) + ', ghosts ' + runGh + (lan ? ', jars ' + runFr : orch ? ', pears ' + runFr : '')].concat(orch ? [medLine(lan ? medL() : medO(), lan ? LMED : OMED)] : [], newLine() ? [newLine()] : [], newSk ? ['New look: ' + newSk] : [], [TOUCH ? 'Tap to play again' : 'Space or a click to play again'])), '#F6D45A');
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke(); });
  setup(false); st = 'ready';
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 39l: a loaded game that has not been continued yet is still saved (it was dropped before); the snapshot gained rd, rg, rl
  // 41s: the Orchard Maze is never the saved game; a save that cannot be read is handed back as it was until a new Maze Muncher game starts; the snapshot holds copies
  api.snap && api.snap(() => orch ? heldSave : (st == 'play' || st == 'quiz' || (st == 'ready' && __skip)) ? {v:1, grid:grid.map(r => r.slice()), dots, pac:{...pac}, ghosts:ghosts.map(q => ({...q})), score, lives, level, power, rd:runDots, rg:runGh, rl:runLost} : heldSave);
  { const R0 = api.resume; if (R0 != null) { try { if (typeof R0 != 'object' || R0.v !== 1) throw new Error('not a version 1 save'); const num = v => typeof v == 'number' && v === v, inMap = o => o && num(o.x) && num(o.y) && o.x >= 0 && o.x < Cn && o.y >= 0 && o.y < R && num(o.dx) && num(o.dy) && num(o.prog);
      if (!Array.isArray(R0.grid) || R0.grid.length != R || R0.grid.some((r, y) => !Array.isArray(r) || r.length != Cn || r.some((ch, x) => typeof ch != 'string' || ch.length != 1 || ' .o#-'.indexOf(ch) < 0 || (ch == '#') != (MAP[y][x] == '#')))) throw new Error('bad grid');
      if (!num(R0.score) || R0.score < 0 || R0.score > 1e9 || !num(R0.lives) || R0.lives < 0 || R0.lives > 999 || !num(R0.level) || R0.level < 1 || R0.level > 9999) throw new Error('bad numbers');
      if (!inMap(R0.pac) || !num(R0.pac.px) || !num(R0.pac.py) || !Array.isArray(R0.ghosts) || R0.ghosts.some(q => !inMap(q) || !num(q.sx) || !num(q.sy))) throw new Error('bad places');
      let n = 0; R0.grid.forEach(r => r.forEach(ch => { if (ch == '.' || ch == 'o') n++; }));
      ({score, lives, level, power} = R0); grid = R0.grid.map(r => r.slice()); pac = {...R0.pac}; ghosts = R0.ghosts.map(q => ({...q})); dots = n; score = Math.max(0, Math.floor(Number(score) || 0)); lives = Math.max(1, Math.floor(Number(lives) || 1)); level = Math.max(1, Math.floor(Number(level) || 1)); power = Math.max(0, Number(power) || 0);
      runDots = Math.max(0, R0.rd | 0); runGh = Math.max(0, R0.rg | 0); runLost = Math.max(0, R0.rl | 0);
      api.score(score); __skip = true; st = 'ready'; } catch(e) { heldSave = R0; console.warn('[save] maze: the saved game cannot be read, it is kept as it is', e && e.message); } } }
  A._dbg = A._dbg || {}; A._dbg.maze = { gp:() => ({st, score, lives, level, power, dots, want, pac:pac && {...pac}, ghosts:ghosts.map(q => ({...q})), skin, newSk, rec:REC, recBad, HB, touch:TOUCH, helpOpen, overT, hurtT, theme:thOf(level), hedges:hedges.map(x => !!x), dazed, resumed:__skip, pops:pops.map(q => q.txt), ban:ban ? ban.txt : '', banQ:banQ.slice(), parts:parts.length, shT, run:[runDots, runGh, runLost], orch, paused, goT, fruit:fruit && {...fruit}, lvDots, runFr, held:!!heldSave, OB, PB, oOpen:oOpen(), ofull:OFULL, map2:MAP2, lan, lOpen:lOpen(), lfull:LFULL, map3:MAP3, LB, showLB:showLB(), glowT, lt, kbFoc, OMED, LMED, medO:medO(), medL:medL(), crown:crownOpen(), newMed, chain, oth:orch && !lan ? thOf(level) : -1, hedgeOs:hedgeOs.map(x => !!x), endMed:orch ? medLine(lan ? medL() : medO(), lan ? LMED : OMED) : '', foc:document.activeElement && helpEl && helpEl.contains(document.activeElement) ? (document.activeElement.dataset.gp || document.activeElement.dataset.sk || 'tab' + document.activeElement.dataset.tab) : '', L:{L_NEED, LP_NEED, L_R, L_GLOW, FR3}, MDS, md:MDS.map(mdOf), md0:md0.slice(), mpts:mPts(), F_NEED, fountOpen:fountOpen(), fountOn, newMds:newMds.map(q => q.s), fountNew, gaveUp, GB, canGive:canGive(), endNew:newLine(), arm, GB2, R_NEED, robinOpen:robinOpen(), robinOn, robinNew, bc0}),
    lantern:() => begin('l'), helpK:pg => openHelp(pg, false, true), art:{jarAt, eyesAt, muncherAt, medalTo, fountTo, robinTo}, give:giveUp,
    orchard:() => begin(true), pause, resume, toStart, blur:onBlur,
    help:tab => openHelp(tab), hold:v => { dbgHold = !!v; }, cell:(x, y) => grid[y][x],
    set:o => { if (o.pac) Object.assign(pac, o.pac); if (o.ghosts) o.ghosts.forEach((q, i) => ghosts[i] && Object.assign(ghosts[i], q)); if (o.power != null) power = o.power; if (o.lives != null) lives = o.lives; if (o.level != null) level = o.level; if (o.score != null) { score = o.score; sc(); } if (o.overT != null) overT = o.overT; if (o.want !== undefined) want = o.want; if (o.fruit !== undefined) fruit = o.fruit; if (o.lvDots != null) lvDots = o.lvDots; if (o.goT != null) goT = o.goT; if (o.padT != null) padT = o.padT; if (o.cardAt != null) cardAt = o.cardAt; if (o.glowT != null) glowT = o.glowT; if (o.chain != null) chain = o.chain; if (o.arm != null) arm = o.arm; if (o.quiet) { md0 = MDS.map(mdOf); pts0 = mPts(); fountOn = fountNow(); robinOn = robinNow(); }
      if (o.only) { for (let y = 0; y < R; y++) for (let x = 0; x < Cn; x++) if (grid[y][x] == '.' || grid[y][x] == 'o') grid[y][x] = ' '; o.only.forEach(([x, y, ch]) => { grid[y][x] = ch || '.'; }); dots = o.only.length; } } };
  return () => { offK(); offL(); c.removeEventListener('pointerdown', pd); c.removeEventListener('pointermove', pm); c.removeEventListener('pointerup', pu); c.removeEventListener('pointercancel', pc); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); try { delete A._dbg.maze; } catch(e) {} };
}});

// =====================================================================================================
// COMET DASH — spin, thrust and blast the comets apart before they hit your ship.
// =====================================================================================================
A.register('comets', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 38z (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp = 'cd-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 480, 480); c.style.touchAction = 'none';
  let st = 'ready', ship, rocks, shots, parts = [], score = 0, lives = 3, wave = 0, keys = {}, cool = 0, inv = 0, t = 0, touch = null, stars = Array.from({length:60}, () => ({x:Math.random()*480, y:Math.random()*480, z:Math.random()}));
  const spawnWave = () => { wave++; rocks = []; for (let i = 0; i < 2 + wave; i++) { let x, y; do { x = Math.random()*w; y = Math.random()*h; } while (Math.hypot(x-w/2, y-h/2) < 140); addRock(x, y, 3); } };
  const addRock = (x, y, s) => { const a = Math.random()*TAU, v = (40 + Math.random()*40) * (1 + wave*.08) * (4-s)*.6; rocks.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, s, r:s*14, rot:0, vr:(Math.random()-.5)*2, pts:Array.from({length:10}, () => .75 + Math.random()*.35)}); };

  // ---- 38z (Games Polish, lap 1): drawn sky, comets and ship, safety ring, pops, wave banners, records, ship looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const RCOL = [null, '#DDBE8C', '#C29B6B', '#A9825C'];   /* small, middle, big comet */
  const HB = {x:w/2 - 78, y:h/2 + 74, w:156, h:40};       /* the How to play button on the start and end screens */
  // records live on this device only (like wl-2048-rec). Nothing in them ever goes down.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-comets-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-comets-rec', JSON.stringify(REC)); } catch(e) {} };
  const SK = [{k:'plain', n:'Dart', need:0}, {k:'pine', n:'Pine Dart', need:2000}, {k:'tail', n:'Fire Tail', need:6000}, {k:'star', n:'Gold Star', need:15000}, {k:'rider', n:'Sky Rider', cap:12}, {k:'ice', n:'Ice Breaker', med:2}];   /* ship looks, earned by your best score */
  const skNow = () => { const e = SK.find(x => x.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  let pops = [], brk = 0, lost = 0, shT = 0, overT = 0, banT = 0, banTxt = '', banQ = [], newSk = '', newBest = false, best0 = 0, helpOpen = false, helpEl = null, resumed = false, bgC = null, thrustOn = false;
  // ---- 41k (Games Polish, lap 2): Star Shower (a timed second game with its own best), pause, a checked save that is handed back ----
  const RUSH_NEED = 500, RUSH_T = 75, RB = {x:12, y:h/2 + 120, w:148, h:38}, PB = {x:w - 28, y:h - 28, r:15}, CK = ['spread', 'shield', 'clock'], CN = {spread:'Spread shot', shield:'Shield', clock:'Clock'};
  let mode = 'c', paused = false, cntT = 0, keep = null, badSnap = null, rs = 0, rT = 0, rEl = 0, rSp = 0, gT = 0, giftN = 0, rBrk = 0, rCap = 0, spT = 0, shdT = 0, caps = [], rNew = false, rNote = 0, ten = false, bgR = null, helpPage = 0;
  const skOpen = e => e.med ? rn('hm') >= e.med : e.cap ? rn('rc') >= e.cap : rn('bs') >= e.need;
  const rushOpen = () => rn('bs') >= RUSH_NEED;
  // ---- 43c (Games Polish, lap 3): Giant Hunt (a third game: 90 seconds, giant comets that take many hits, medals, its own records), the Ice Breaker ship,
  //      Enter pauses, a hidden page pauses, Enter / Space press a focused card button, break rings and ship pieces ----
  const HUNT_NEED = 3, HUNT_T = 90, HMED = [3, 6, 9], MEDN = ['', 'Bronze', 'Silver', 'Gold'], GB = {x:166, y:h/2 + 120, w:148, h:38}, BK = {x:w/2 - 96, y:h/2 + 120, w:192, h:38};
  let hT = 0, hN = 0, hHits = 0, hMed = 0, hNew = false, hSp = 0, giant = null, gNote = 0, rings = [], wreck = [], bgG = null;
  const huntOpen = () => rn('bw') >= HUNT_NEED || rn('hg') > 0;
  const medOf = n => n >= HMED[2] ? 3 : n >= HMED[1] ? 2 : n >= HMED[0] ? 1 : 0;
  const ringAt = (x, y, r0) => { if (A.lowFx) return; rings.push({x, y, r:r0, life:.35}); if (rings.length > 10) rings.shift(); };
  const wreckAt = (x, y) => { if (A.lowFx) return; wreck.length = 0; for (let i = 0; i < 4; i++) { const a = i*TAU/4 + Math.random()*.8, v = 50 + Math.random()*50; wreck.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, a:Math.random()*TAU, va:(Math.random() - .5)*9, life:.8}); } };
  // the giant comes in from the edge that is farthest from the ship and then stays on the sky (it turns back at the edges)
  const newGiant = () => { const R = 44, max = Math.min(32, 14 + hN*3); let bx = -R, by = h/2, bd = -1;
    for (let i = 0; i < 8; i++) { const sd = i % 4, k = 90 + Math.random()*(w - 180), x = sd == 0 ? -R : sd == 1 ? w + R : k, y = sd == 2 ? -R : sd == 3 ? h + R : k, d = ship ? Math.hypot(x - ship.x, y - ship.y) : 0; if (d > bd) { bd = d; bx = x; by = y; } }
    const a = Math.atan2(h/2 + (Math.random() - .5)*150 - by, w/2 + (Math.random() - .5)*150 - bx), v = 34 + Math.min(6, hN)*3;
    giant = {x:bx, y:by, vx:Math.cos(a)*v, vy:Math.sin(a)*v, r:R, hp:max, max, rot:0, vr:(Math.random() < .5 ? -1 : 1)*.25, ht:0, inn:false, pts:[1.02, .9, 1, .93, 1.04, .9, .98, .92, 1.03, .9, 1, .94, 1.02, .9]}; };
  const huntStart = () => { if (helpOpen || st == 'play' || st == 'quiz' || overT > 0 || __skip || !huntOpen()) return false; mode = 'g'; clr5(); paused = false; cntT = 0; newSk = ''; pops.length = 0; banT = 0; banQ.length = 0; shT = 0; hNew = false; ten = false; hMed = 0;
    ship = {x:w/2, y:h/2, vx:0, vy:0, a:-Math.PI/2}; shots = []; parts = []; caps = []; rocks = []; rings.length = 0; wreck.length = 0; hT = HUNT_T; hN = 0; hHits = 0; hSp = 0; giant = null; inv = 2; wave = 1; cool = 0; spT = 0; shdT = 0;
    newGiant(); st = 'play'; banner('GIANT HUNT: ' + HUNT_T + ' SECONDS'); return true; };
  // a small comet thrown off the giant, always away from the ship
  const chip = () => { if (!giant || rocks.length >= 7) return; const a = Math.atan2(giant.y - ship.y, giant.x - ship.x) + (Math.random() - .5)*1.6, v = 70 + Math.random()*40; rocks.push({x:giant.x + Math.cos(a)*giant.r, y:giant.y + Math.sin(a)*giant.r, vx:Math.cos(a)*v, vy:Math.sin(a)*v, s:1, r:14, rot:0, vr:(Math.random() - .5)*2, pts:Array.from({length:10}, () => .75 + Math.random()*.35)}); };
  const giantBreak = () => { const G = giant; hN++; REC.hn = rn('hn') + 1; boom(G.x, G.y, '#8FA9B8', 26); boom(G.x, G.y, '#FBF7EE', 10); ringAt(G.x, G.y, G.r); if (!A.lowFx) shT = .22; A.tone(200, .16, 'square', .05); A.tone(520, .14, 'triangle', .05);
    rushPop(G.x, G.y - 8, 'GIANT ' + hN, '#E2B84A', true, 1.3); const m = medOf(hN); if (m > medOf(hN - 1)) banner(MEDN[m].toUpperCase() + ' MEDAL');
    chip(); chip(); giant = null; hSp = 1.4; };
  const huntEnd = () => { st = 'over'; hT = 0; touch = null; giant = null; REC.hg = rn('hg') + 1; if (hN > rn('hb')) { hNew = rn('hb') > 0; REC.hb = hN; } hMed = medOf(hN); if (hMed > rn('hm')) { const was = rn('hm'); REC.hm = hMed; const ne = SK.find(e => e.med && e.med > was && e.med <= hMed); if (ne) { REC.sk = ne.k; newSk = ne.n; } } medCheck(false); saveRec(); overT = .7; A.sfx(hMed ? 'win' : 'over'); };
  const gbPress = () => { if (!huntOpen()) { gNote = 2.2; A.tone(180, .08, 'square', .03); return; } huntStart(); };
  const huntStep = dt => { let turn = (keys.ArrowLeft||keys.a||padHas('l') ? -1 : 0) + (keys.ArrowRight||keys.d||padHas('r') ? 1 : 0), thrust = keys.ArrowUp||keys.w||padHas('t'), fire = keys[' ']||padHas('f');
    if (touch) { const want = Math.atan2(touch.y - ship.y, touch.x - ship.x); let d = want - ship.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; turn = Math.max(-1, Math.min(1, d*3)); fire = true; thrust = Math.hypot(touch.x-ship.x, touch.y-ship.y) > 110; }
    thrustOn = !!thrust; ship.a += turn*4.2*dt; if (thrust) { ship.vx += Math.cos(ship.a)*260*dt; ship.vy += Math.sin(ship.a)*260*dt; if (!low() && Math.random() < .6) parts.push({x:ship.x - Math.cos(ship.a)*12, y:ship.y - Math.sin(ship.a)*12, vx:-Math.cos(ship.a)*80+(Math.random()-.5)*40, vy:-Math.sin(ship.a)*80+(Math.random()-.5)*40, t:.3, col:'#FF8A3C'}); }
    ship.vx *= Math.pow(.5, dt); ship.vy *= Math.pow(.5, dt); ship.x = (ship.x + ship.vx*dt + w) % w; ship.y = (ship.y + ship.vy*dt + h) % h;
    cool -= dt; inv = Math.max(0, inv - dt);
    if (fire && cool <= 0) { cool = .2 * (1 - .1*A.U('rapid')); shots.push({x:ship.x + Math.cos(ship.a)*14, y:ship.y + Math.sin(ship.a)*14, vx:Math.cos(ship.a)*460 + ship.vx, vy:Math.sin(ship.a)*460 + ship.vy, t:.95}); A.tone(880, .03, 'square', .02); }
    for (const s of shots) { s.x = (s.x + s.vx*dt + w) % w; s.y = (s.y + s.vy*dt + h) % h; s.t -= dt; }
    for (const r of rocks) { r.x = (r.x + r.vx*dt + w) % w; r.y = (r.y + r.vy*dt + h) % h; r.rot += r.vr*dt; }
    if (giant) { const G = giant; G.x += G.vx*dt; G.y += G.vy*dt; G.rot += G.vr*dt; if (G.ht > 0) G.ht -= dt; const m = G.r + 4;
      if (!G.inn && G.x > m && G.x < w - m && G.y > m && G.y < h - m) G.inn = true;
      if (G.inn) { if ((G.x < m && G.vx < 0) || (G.x > w - m && G.vx > 0)) G.vx = -G.vx; if ((G.y < m && G.vy < 0) || (G.y > h - m && G.vy > 0)) G.vy = -G.vy; } }
    for (const s of shots) { if (s.t <= 0) continue; if (giant && Math.hypot(s.x - giant.x, s.y - giant.y) < giant.r) { s.t = 0; giant.hp--; giant.ht = .12; hHits++; A.tone(150 + 14*(giant.max - giant.hp), .05, 'square', .035); if (!low()) for (let i = 0; i < 3; i++) parts.push({x:s.x, y:s.y, vx:-s.vx*.2 + (Math.random() - .5)*120, vy:-s.vy*.2 + (Math.random() - .5)*120, t:.35, col:'#DCEBEF'});
        if (giant.hp <= 0) giantBreak(); else if (hHits % 5 == 0) chip(); continue; }
      for (const r of rocks) if (!r.dead && Math.hypot(s.x-r.x, s.y-r.y) < r.r) { s.t = 0; r.dead = 1; boom(r.x, r.y, RCOL[r.s], 10); ringAt(r.x, r.y, r.r); A.tone(300, .08, 'square', .04); break; } }
    shots = shots.filter(s => s.t > 0); rocks = rocks.filter(r => !r.dead);
    // a crash never ends the hunt: it takes 5 seconds and puts the ship in the emptiest part of the sky
    if (!A.immortal && inv <= 0) { const hit = (giant && Math.hypot(ship.x - giant.x, ship.y - giant.y) < giant.r + 9) || rocks.some(r => Math.hypot(ship.x-r.x, ship.y-r.y) < r.r + 9);
      if (hit) { hT -= 5; rushPop(ship.x, ship.y - 22, '-5 SECONDS', '#F3C2B8', true, 1.4); if (!A.lowFx) shT = .3; boom(ship.x, ship.y, '#6FB6D9', 30); wreckAt(ship.x, ship.y); A.sfx('bad'); inv = 2.5;
        let bs2 = null, bd = -1; [[w/2, h/2], [100, 100], [w - 100, 100], [100, h - 100], [w - 100, h - 100]].forEach(p2 => { let d = giant ? Math.hypot(p2[0] - giant.x, p2[1] - giant.y) - giant.r : 999; for (const r of rocks) d = Math.min(d, Math.hypot(p2[0] - r.x, p2[1] - r.y)); if (d > bd) { bd = d; bs2 = p2; } });
        ship.x = bs2[0]; ship.y = bs2[1]; ship.vx = ship.vy = 0; } }
    hT -= dt; if (!giant) { hSp -= dt; if (hSp <= 0) newGiant(); }
    if (hT <= 10 && hT > 0 && !ten) { ten = true; banner('10 SECONDS LEFT'); A.tone(440, .1, 'square', .04); }
    if (hT <= 0) huntEnd(); };
  // the giant on any canvas (the sky and the card): cold slate, cracks that grow with the damage (dmg 0..1), a pale flash when it is hit
  const giantTo = (q, x, y, rad, rot, pts, dmg, fl) => { q.save(); q.translate(x, y); q.rotate(rot); q.lineJoin = 'round'; q.lineCap = 'round'; const path = k2 => { q.beginPath(); pts.forEach((k, i) => { const a = i/pts.length*TAU; q.lineTo(Math.cos(a)*rad*k*k2, Math.sin(a)*rad*k*k2); }); q.closePath(); };
    q.fillStyle = '#8FA9B8'; q.strokeStyle = INK; q.lineWidth = Math.max(2, rad*.08); path(1); q.fill(); q.stroke();
    q.save(); path(1); q.clip(); q.fillStyle = '#6F8A9B'; q.beginPath(); q.ellipse(rad*.2, rad*.55, rad*1.1, rad*.5, -.3, 0, TAU); q.fill(); q.fillStyle = '#B9CED8'; q.beginPath(); q.ellipse(-rad*.3, -rad*.62, rad*.7, rad*.28, -.3, 0, TAU); q.fill(); q.restore();
    q.fillStyle = 'rgba(43,42,38,.28)'; [[-.38, -.1, .17], [.3, .3, .13], [.1, -.42, .1], [-.2, .42, .09]].forEach(c2 => { q.beginPath(); q.arc(rad*c2[0], rad*c2[1], rad*c2[2], 0, TAU); q.fill(); });
    const CR = [[0, 0, .3, -.25, .62, -.2, .8, -.45], [0, 0, -.28, .2, -.5, .5, -.78, .5], [0, 0, .1, .35, .4, .55, .45, .82], [0, 0, -.3, -.3, -.4, -.62, -.7, -.7], [.3, -.25, .35, -.6, .15, -.85], [-.28, .2, -.6, .05, -.88, .15]], n = Math.min(CR.length, Math.ceil(dmg*CR.length - .001));
    q.strokeStyle = INK; q.lineWidth = Math.max(1.4, rad*.055); for (let i = 0; i < n; i++) { const c2 = CR[i]; q.beginPath(); q.moveTo(c2[0]*rad, c2[1]*rad); for (let j = 2; j < c2.length; j += 2) q.lineTo(c2[j]*rad, c2[j + 1]*rad); q.stroke(); }
    q.strokeStyle = INK; q.lineWidth = Math.max(2, rad*.08); path(1); q.stroke();
    if (fl > 0) { q.globalAlpha = Math.min(.6, fl*5); q.fillStyle = '#FBF7EE'; path(1); q.fill(); q.globalAlpha = 1; }
    q.restore(); };
  // a medal on any canvas: m 1..3 = bronze, silver, gold; on = earned
  const medalTo = (q, m, x, y, s, on) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.globalAlpha = on ? 1 : .45; q.strokeStyle = INK; q.lineWidth = 2;
    q.fillStyle = on ? '#B9785F' : '#D9D3C0'; q.beginPath(); q.moveTo(-7, -15); q.lineTo(-1, -15); q.lineTo(2, -4); q.lineTo(-4, -4); q.closePath(); q.fill(); q.stroke(); q.fillStyle = on ? '#6FA3B5' : '#D9D3C0'; q.beginPath(); q.moveTo(7, -15); q.lineTo(1, -15); q.lineTo(-2, -4); q.lineTo(4, -4); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = !on ? '#EDE9D8' : m == 1 ? '#C08A5A' : m == 2 ? '#C9CDD2' : '#E2B84A'; q.lineWidth = 2.4; q.beginPath(); q.arc(0, 5, 10, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = on ? '#FBF7EE' : '#D9D3C0'; q.lineWidth = 1.4; starPath(q, 0, 5, 5.4); q.fill(); q.stroke(); q.restore(); };
  // the hunt's own sky: cold green dusk with three bands of northern light
  const mkBgG = () => { const b2 = document.createElement('canvas'); b2.width = w*2; b2.height = h*2; const q = b2.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round';
    let sd = 4303; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#1D3A40'; q.fillRect(0, 0, w, h);
    [['rgba(127,166,107,.20)', 110, 30], ['rgba(111,163,181,.18)', 220, 24], ['rgba(213,243,103,.10)', 320, 20]].forEach(([col, y0, lw]) => { q.strokeStyle = col; q.lineWidth = lw; q.beginPath(); q.moveTo(-20, y0); q.bezierCurveTo(120, y0 - 70, 240, y0 + 70, 360, y0 - 20); q.bezierCurveTo(420, y0 - 50, 470, y0 + 10, 500, y0 - 10); q.stroke(); });
    for (let i = 0; i < 90; i++) { q.fillStyle = 'rgba(251,247,238,'+(.2 + rnd()*.45).toFixed(2)+')'; const s2 = rnd() < .2 ? 2 : 1.2; q.fillRect(rnd()*w, rnd()*h, s2, s2); }
    // three far ice rocks and a small pale moon, pushed into the background
    [[70, 400, 20], [396, 96, 15], [420, 410, 11]].forEach(([x, y, r2]) => { q.fillStyle = '#8FA9B8'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); for (let i = 0; i < 7; i++) { const a = i/7*TAU + .3; q.lineTo(x + Math.cos(a)*r2*(i % 2 ? .82 : 1), y + Math.sin(a)*r2*(i % 2 ? .82 : 1)); } q.closePath(); q.fill(); q.stroke(); });
    q.fillStyle = '#DCEBEF'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(86, 84, 15, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = 'rgba(29,58,64,.42)'; q.fillRect(0, 0, w, h); return b2; };
  const rbShown = () => st == 'over' || (st == 'ready' && !__skip);
  // one capsule on any canvas (the sky and the card)
  const capTo = (q, k, x, y, sc) => { q.save(); q.translate(x, y); q.scale(sc, sc); q.lineJoin = 'round'; q.lineCap = 'round';
    q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(0, 0, 12, 0, TAU); q.fill(); q.stroke();
    q.strokeStyle = k == 'spread' ? '#7FA66B' : k == 'shield' ? '#6FA3B5' : '#E08A4A'; q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 8.8, 0, TAU); q.stroke();
    q.strokeStyle = INK; q.lineWidth = 2.2;
    if (k == 'spread') { q.beginPath(); q.moveTo(0, 5); q.lineTo(0, -6); q.moveTo(-1.5, 5); q.lineTo(-5.5, -3.5); q.moveTo(1.5, 5); q.lineTo(5.5, -3.5); q.stroke(); }
    else if (k == 'shield') { q.fillStyle = '#6FA3B5'; q.lineWidth = 1.8; q.beginPath(); q.moveTo(-5, -5); q.lineTo(5, -5); q.lineTo(5, 0); q.quadraticCurveTo(4, 5, 0, 6.5); q.quadraticCurveTo(-4, 5, -5, 0); q.closePath(); q.fill(); q.stroke(); }
    else { q.lineWidth = 1.8; q.beginPath(); q.arc(0, 0, 5.6, 0, TAU); q.stroke(); q.beginPath(); q.moveTo(0, -3.4); q.lineTo(0, 0); q.lineTo(2.6, 1.4); q.stroke(); }
    q.restore(); };
  const rushPop = (x, y, txt, col, big, life) => { pops.push({x:clamp(x, 70, w - 70), y:clamp(y, 56, h - 16), txt, col, big, life:life || .9}); if (pops.length > 8) pops.shift(); };
  const edgeSpot = () => { let x, y, i = 0; do { if (Math.random() < .5) { x = Math.random()*w; y = Math.random() < .5 ? 2 : h - 2; } else { y = Math.random()*h; x = Math.random() < .5 ? 2 : w - 2; } } while (ship && Math.hypot(x - ship.x, y - ship.y) < 150 && ++i < 30); return [x, y]; };
  const rushRock = () => { const [x, y] = edgeSpot(); addRock(x, y, 3); };
  const giftRock = () => { const [x, y] = edgeSpot(), a = Math.atan2(h/2 - y, w/2 - x) + (Math.random() - .5)*.9, v = 55; rocks.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, s:2, r:20, rot:0, vr:1.2, gift:1, pts:[1, .86, 1, .86, 1, .86, 1, .86, 1, .86]}); };
  const rushStart = () => { if (helpOpen || st == 'play' || st == 'quiz' || overT > 0 || __skip || !rushOpen()) return false; mode = 'r'; clr5(); paused = false; cntT = 0; newSk = ''; pops.length = 0; banT = 0; banQ.length = 0; shT = 0; rNew = false; ten = false;
    ship = {x:w/2, y:h/2, vx:0, vy:0, a:-Math.PI/2}; shots = []; parts = []; caps = []; rocks = []; rs = 0; rT = RUSH_T; rEl = 0; rSp = 3.2; gT = 5; rBrk = 0; rCap = 0; spT = 0; shdT = 0; inv = 2; wave = 1; cool = 0;
    for (let i = 0; i < 4; i++) rushRock(); st = 'play'; banner('STAR SHOWER: ' + RUSH_T + ' SECONDS'); return true; };
  const rushBreak = r => { r.dead = 1; ringAt(r.x, r.y, r.r); const pts = r.gift ? 150 : [0, 100, 50, 20][r.s]; rs += pts; rBrk++; boom(r.x, r.y, r.gift ? '#E2B84A' : RCOL[r.s], 12); A.tone(r.gift ? 520 : [0, 300, 220, 160][r.s], .08, 'square', .04);
    rushPop(r.x, r.y - 6, '+' + pts, pts >= 100 ? '#E2B84A' : '#FBF7EE', pts >= 100);
    if (r.gift) { caps.push({x:r.x, y:r.y, vx:r.vx*.3, vy:r.vy*.3, k:CK[giftN++ % 3], life:9}); } else if (r.s > 1) { addRock(r.x, r.y, r.s - 1); addRock(r.x, r.y, r.s - 1); } };
  const capTake = cp => { cp.life = 0; rCap++; REC.rc = rn('rc') + 1; A.tone(660, .09, 'triangle', .05); A.tone(990, .12, 'triangle', .04);
    if (cp.k == 'spread') { spT = 8; rushPop(cp.x, cp.y - 14, 'SPREAD SHOT', '#D5F367', true, 1.3); } else if (cp.k == 'shield') { shdT = 6; rushPop(cp.x, cp.y - 14, 'SHIELD', '#BFE3EE', true, 1.3); } else { rT += 5; rushPop(cp.x, cp.y - 14, '+5 SECONDS', '#E2B84A', true, 1.3); }
    const rd = SK.find(e => e.cap); if (rd && rn('rc') == rd.cap) { REC.sk = rd.k; newSk = rd.n; banner('NEW SHIP: ' + rd.n.toUpperCase()); } saveRec(); };
  const rushEnd = () => { st = 'over'; rT = 0; touch = null; REC.rg = rn('rg') + 1; if (rs > rn('rb')) { rNew = rn('rb') > 0; REC.rb = rs; } medCheck(false); saveRec(); overT = .7; A.sfx('over'); };
  const backToClassic = () => { if (mode == 'c' || st != 'over' || overT > 0) return; mode = 'c'; clr5(); giant = null; rings.length = 0; wreck.length = 0; st = 'ready'; rocks = []; shots = []; caps = []; parts = []; pops.length = 0; newSk = ''; };
  const rbPress = () => { if (mode == 'r' && st == 'over') { backToClassic(); return; } if (!rushOpen()) { rNote = 2.2; A.tone(180, .08, 'square', .03); return; } rushStart(); };
  const setPause = on => { if (st != 'play' || paused == on) return; paused = on; touch = null; keys = {}; if (!on) cntT = .6; else pT = .4; };
  // ---- 45d (Games Polish, lap 4): Gate Run (a fourth game: fly through 12 numbered gates against a stopwatch, medals by time, its own records),
  //      H opens the card, Tab walks the card, three side-game buttons in one row ----
  const GATE_NEED = 1, GATE_MAX = 120, GMED = [90, 60, 40], TB = {x:320, y:h/2 + 120, w:148, h:38};
  const GATES = [[240, 110], [380, 150], [400, 300], [300, 400], [160, 390], [80, 280], [110, 140], [240, 200], [370, 100], [410, 380], [240, 330], [90, 400]];
  let gEl = 0, gI = 0, gDone = false, gNew = false, c2New = false, gMed = 0, gMs = 0, gSp = 0, gHit = 0, tNote = 0, bgT = null;
  const gateOpen = () => rn('hg') >= GATE_NEED || rn('gg') > 0;
  const gMedOf = sec => sec <= GMED[2] ? 3 : sec <= GMED[1] ? 2 : sec <= GMED[0] ? 1 : 0;
  const tfmt = ms => { const s2 = Math.floor(ms/1000); return Math.floor(s2/60) + ':' + String(s2 % 60).padStart(2, '0') + '.' + Math.floor(ms % 1000/100); };
  // 49l: a second course, the Moon Loop (open after one finished run). Its own best time, runs and medal (`g2b`, `g2g`, `g2m`); the pick is `gc`. The Gate Racer medals stay with the first course.
  const GATES2 = [[130, 130], [80, 260], [170, 350], [250, 250], [330, 150], [410, 230], [350, 350], [240, 390], [130, 250], [240, 100], [400, 100], [110, 360]], CRS = ['Dawn Ring', 'Moon Loop'];
  const c2Open = () => rn('gg') >= 1 || rn('g2g') > 0; let gC = REC.gc === 1 && c2Open() ? 1 : 0;
  const GS = () => gC ? GATES2 : GATES, gk = k => (gC ? 'g2' : 'g') + k, setCourse = n => { if (st == 'play' || st == 'quiz') return false; n = n ? 1 : 0; if (n && !c2Open()) return false; gC = n; REC.gc = n; saveRec(); return true; };
  // a slow middle comet: at the start anywhere away from the ship and the first gate, later from an edge
  const gateRock = first => { let x, y, i = 0; if (first) { do { x = 40 + Math.random()*(w - 80); y = 70 + Math.random()*(h - 110); } while ((Math.hypot(x - w/2, y - h/2) < 150 || Math.hypot(x - GS()[0][0], y - GS()[0][1]) < 90) && ++i < 60); } else [x, y] = edgeSpot();
    const a = Math.random()*TAU, v = 26 + Math.random()*22; rocks.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, s:2, r:24, rot:0, vr:(Math.random() - .5)*1.4, pts:Array.from({length:10}, () => .75 + Math.random()*.35)}); };
  const gateStart = () => { if (helpOpen || st == 'play' || st == 'quiz' || overT > 0 || __skip || !gateOpen()) return false; mode = 't'; clr5(); paused = false; cntT = 0; newSk = ''; pops.length = 0; banT = 0; banQ.length = 0; shT = 0; gNew = false; gDone = false; gMed = 0; gMs = 0; gHit = 0;
    ship = {x:w/2, y:h/2, vx:0, vy:0, a:-Math.PI/2}; shots = []; parts = []; caps = []; rocks = []; rings.length = 0; wreck.length = 0; giant = null; gEl = 0; gI = 0; gSp = 5; inv = 2; wave = 1; cool = 0; spT = 0; shdT = 0;
    for (let i = 0; i < 4; i++) gateRock(true); st = 'play'; banner((gC ? 'MOON LOOP' : 'GATE RUN') + ': ' + GS().length + ' GATES'); return true; };
  const gateEnd = fin => { st = 'over'; touch = null; gDone = fin; gMed = 0; gNew = false; c2New = false;
    if (fin) { gMs = Math.max(1, Math.round(gEl*1000)); c2New = !gC && !c2Open(); REC[gk('g')] = rn(gk('g')) + 1; const b4 = rn(gk('b')); if (!b4 || gMs < b4) { gNew = b4 > 0; REC[gk('b')] = gMs; } gMed = gMedOf(gMs/1000); if (gMed > rn(gk('m'))) REC[gk('m')] = gMed; }
    medCheck(false); saveRec(); overT = .7; A.sfx(fin && gMed ? 'win' : 'over'); };
  const tbPress = () => { if (!gateOpen()) { tNote = 2.2; A.tone(180, .08, 'square', .03); return; } gateStart(); };
  const gateStep = dt => { let turn = (keys.ArrowLeft||keys.a||padHas('l') ? -1 : 0) + (keys.ArrowRight||keys.d||padHas('r') ? 1 : 0), thrust = keys.ArrowUp||keys.w||padHas('t'), fire = keys[' ']||padHas('f');
    if (touch) { const want = Math.atan2(touch.y - ship.y, touch.x - ship.x); let d = want - ship.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; turn = Math.max(-1, Math.min(1, d*3)); fire = true; thrust = Math.hypot(touch.x-ship.x, touch.y-ship.y) > 16; }   /* in a run the ship flies all the way to the finger, so a finger held on a gate takes it through */
    thrustOn = !!thrust; ship.a += turn*4.2*dt; if (thrust) { ship.vx += Math.cos(ship.a)*260*dt; ship.vy += Math.sin(ship.a)*260*dt; if (!low() && Math.random() < .6) parts.push({x:ship.x - Math.cos(ship.a)*12, y:ship.y - Math.sin(ship.a)*12, vx:-Math.cos(ship.a)*80+(Math.random()-.5)*40, vy:-Math.sin(ship.a)*80+(Math.random()-.5)*40, t:.3, col:'#FF8A3C'}); }
    ship.vx *= Math.pow(.5, dt); ship.vy *= Math.pow(.5, dt); ship.x = (ship.x + ship.vx*dt + w) % w; ship.y = (ship.y + ship.vy*dt + h) % h;
    cool -= dt; inv = Math.max(0, inv - dt);
    if (fire && cool <= 0) { cool = .2 * (1 - .1*A.U('rapid')); shots.push({x:ship.x + Math.cos(ship.a)*14, y:ship.y + Math.sin(ship.a)*14, vx:Math.cos(ship.a)*460 + ship.vx, vy:Math.sin(ship.a)*460 + ship.vy, t:.95}); A.tone(880, .03, 'square', .02); }
    for (const s of shots) { s.x = (s.x + s.vx*dt + w) % w; s.y = (s.y + s.vy*dt + h) % h; s.t -= dt; }
    for (const r of rocks) { r.x = (r.x + r.vx*dt + w) % w; r.y = (r.y + r.vy*dt + h) % h; r.rot += r.vr*dt; }
    // a shot clears a comet out of the way (it gives nothing and does not split); another one drifts in later
    for (const s of shots) for (const r of rocks) if (!r.dead && s.t > 0 && Math.hypot(s.x-r.x, s.y-r.y) < r.r) { s.t = 0; r.dead = 1; boom(r.x, r.y, RCOL[2], 10); ringAt(r.x, r.y, r.r); A.tone(220, .08, 'square', .04); }
    shots = shots.filter(s => s.t > 0); rocks = rocks.filter(r => !r.dead);
    gSp -= dt; if (gSp <= 0) { if (rocks.length < 4) gateRock(false); gSp = 5; }
    // a crash never ends the run: it puts 3 seconds on the stopwatch and stops the ship where it is
    if (!A.immortal && inv <= 0 && rocks.some(r => Math.hypot(ship.x-r.x, ship.y-r.y) < r.r + 9)) { gEl += 3; gHit++; rushPop(ship.x, ship.y - 22, '+3 SECONDS', '#F3C2B8', true, 1.4); if (!A.lowFx) shT = .3; boom(ship.x, ship.y, '#6FB6D9', 20); A.sfx('bad'); inv = 2; ship.vx = ship.vy = 0; }
    gEl += dt;
    const G = GS()[gI]; if (G && Math.hypot(ship.x - G[0], ship.y - G[1]) < 24) { gI++; REC.gn = rn('gn') + 1; ringAt(G[0], G[1], 24); boom(G[0], G[1], '#E2B84A', 8); A.tone(440 + 40*gI, .09, 'triangle', .05); if (gI == GS().length - 1) banner('LAST GATE'); if (gI >= GS().length) { gateEnd(true); return; } }
    if (gEl >= GATE_MAX) gateEnd(false); };
  // one gate on any canvas (the sky and the card): a gold ring with its number for the next one, a pale one for the gate after it
  const gateTo = (q, x, y, r2, next, num, tt) => { q.save(); q.translate(x, y); const k = next && !A.lowFx ? 1 + .07*Math.sin(tt*6) : 1; q.scale(k, k); q.globalAlpha = next ? 1 : .5; q.lineJoin = 'round';
    q.strokeStyle = INK; q.lineWidth = 8; q.beginPath(); q.arc(0, 0, r2, 0, TAU); q.stroke(); q.strokeStyle = next ? '#E2B84A' : '#B48CC2'; q.lineWidth = 4; q.beginPath(); q.arc(0, 0, r2, 0, TAU); q.stroke();
    if (next) { q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const a = i*TAU/4 + TAU/8; starPath(q, Math.cos(a)*r2, Math.sin(a)*r2, 5); q.fill(); q.stroke(); } }
    q.font = '800 ' + Math.round(r2*.62) + 'px ' + A.font; q.textAlign = 'center'; q.textBaseline = 'middle'; q.strokeStyle = INK; q.lineWidth = 3.5; q.strokeText(String(num), 0, 1); q.fillStyle = next ? '#F6E3A1' : '#FBF7EE'; q.fillText(String(num), 0, 1); q.textBaseline = 'alphabetic';
    q.restore(); };
  // the run's own sky: plum dawn with a low sun and four dust bands
  const mkBgT = () => { const b2 = document.createElement('canvas'); b2.width = w*2; b2.height = h*2; const q = b2.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round';
    let sd = 7717; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#3B2B45'; q.fillRect(0, 0, w, h);
    [['rgba(224,138,74,.16)', 392, 34], ['rgba(226,184,74,.12)', 330, 24], ['rgba(180,140,194,.14)', 250, 22], ['rgba(111,163,181,.10)', 150, 20]].forEach(([col, y0, lw]) => { q.strokeStyle = col; q.lineWidth = lw; q.beginPath(); q.moveTo(-20, y0); q.bezierCurveTo(130, y0 - 34, 300, y0 + 34, 500, y0 - 12); q.stroke(); });
    for (let i = 0; i < 80; i++) { q.fillStyle = 'rgba(251,247,238,'+(.2 + rnd()*.45).toFixed(2)+')'; const s2 = rnd() < .2 ? 2 : 1.2; q.fillRect(rnd()*w, rnd()*h*.8, s2, s2); }
    q.strokeStyle = INK; q.lineWidth = 6; for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5)*Math.PI/7; q.beginPath(); q.moveTo(240 + Math.cos(a)*84, 486 + Math.sin(a)*84); q.lineTo(240 + Math.cos(a)*104, 486 + Math.sin(a)*104); q.stroke(); }
    q.strokeStyle = '#E2B84A'; q.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5)*Math.PI/7; q.beginPath(); q.moveTo(240 + Math.cos(a)*84, 486 + Math.sin(a)*84); q.lineTo(240 + Math.cos(a)*104, 486 + Math.sin(a)*104); q.stroke(); }
    q.fillStyle = '#E08A4A'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.arc(240, 486, 70, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#EBD58C'; q.beginPath(); q.arc(240, 486, 46, 0, TAU); q.fill();
    [[60, 90, 13], [430, 200, 10]].forEach(([x, y, r2]) => { q.fillStyle = '#B9785F'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(x, y, r2, 0, TAU); q.fill(); q.stroke(); });
    q.fillStyle = 'rgba(59,43,69,.45)'; q.fillRect(0, 0, w, h); return b2; };
  // ---- 46u (Games Polish, lap 5): bronze, silver and gold medals in five places (read from the records players already have), a Medals page in the card,
  //      Star Shots for 6 medal points, Give up on the pause screen of the three side games ----
  const STAR_NEED = 6, GV = {x:w/2 - 74, y:h/2 + 58, w:148, h:38};
  const MDS = [{k:'s', n:'High Scorer', rec:'bs', lim:[2000, 6000, 15000], lab:'Best score in Comet Dash'}, {k:'w', n:'Wave Rider', rec:'bw', lim:[3, 6, 9], lab:'Highest wave in Comet Dash'}, {k:'r', n:'Star Catcher', rec:'rb', lim:[1500, 3000, 5000], lab:'Best Star Shower'}, {k:'g', n:'Giant Hunter', rec:'hb', lim:HMED, lab:'Most giants in one hunt'}, {k:'t', n:'Gate Racer', rec:'gb', lim:GMED, lo:1, lab:'Best Gate Run time'}];
  // 0..3 for one place. The hunt and the run also honour the medal they wrote themselves (hm, gm). Nothing shows when the record file cannot be read.
  const mdOf = e => { if (recBad) return 0; const v = rn(e.rec); if (e.k == 'g') return Math.max(Math.min(3, rn('hm')), medOf(v)); if (e.k == 't') return Math.max(Math.min(3, rn('gm')), v ? gMedOf(v/1000) : 0); return v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; };
  const mdOn = e => e.k == 'r' ? rushOpen() : e.k == 'g' ? huntOpen() : e.k == 't' ? gateOpen() : true;
  const mPts = () => MDS.reduce((a2, e) => a2 + mdOf(e), 0), starOpen = () => mPts() >= STAR_NEED, starNow = () => starOpen() && REC.ss === 1;
  let gave = false, newMd = 0, newMdN = '', starNew = false, pT = 0; const md0 = {}; MDS.forEach(e => { md0[e.k] = mdOf(e); }); let starOn = starNow();
  const clr5 = () => { gave = false; newMd = 0; newMdN = ''; starNew = false; };
  // medals already there when the game was opened are never announced. say = with a banner (during play)
  const medCheck = say => { if (recBad) return; let ch = false; for (const e of MDS) { const m = mdOf(e); if (m > md0[e.k]) { md0[e.k] = m; newMd = m; newMdN = e.n; ch = true; if (say) { banner(MEDN[m].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase()); A.tone(660, .1, 'triangle', .05); A.tone(880, .14, 'triangle', .045); } } }
    if (REC.ss == null && starOpen()) { REC.ss = 1; starNew = true; ch = true; if (say) banner('NEW: STAR SHOTS'); } if (ch) { saveRec(); starOn = starNow(); } };
  // give up: only on the pause screen of a side game. It ends that game and counts nothing (no record, no medal, no game flown).
  const giveUp = () => { if (st != 'play' || !paused || mode == 'c' || pT > 0) return false; gave = true; paused = false; cntT = 0; st = 'over'; touch = null; keys = {}; giant = null; overT = .7; A.tone(200, .1, 'square', .03); return true; };
  const fit5 = a2 => { a2 = a2.filter(Boolean); while (a2.length > 5) a2.splice(1, 1); return a2; };   /* the start and end screens hold five lines above the buttons */
  const mdLine = () => newMd ? MEDN[newMd] + ' medal: ' + newMdN + '!' : '', stLine = () => starNew ? 'New: Star Shots (see Medals in the card)' : '';
  // ---- 49l (Games Polish, lap 6): buttons on the sky for touch (turn left, turn right, engine, fire) and a switch for them on the start, end and pause screens.
  //      They only press what the keys press: steering, thrust, shots and every rule are as before. The record file gained `cb` (0 | 1), written when the switch is pressed. ----
  const COARSE = (() => { try { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch(e) { return false; } })();
  const PADB = [{k:'l', x:44, y:h - 44, r:30}, {k:'r', x:116, y:h - 44, r:30}, {k:'t', x:w - 160, y:h - 44, r:30}, {k:'f', x:w - 90, y:h - 44, r:30}], CB = {x:w/2 - 88, y:38, w:176, h:28};
  let padP = {}, padOn = REC.cb === 1 || (REC.cb !== 0 && COARSE);   /* no choice made yet: on where the main pointer is a finger (phones, tablets), off elsewhere */
  const cbShown = () => TOUCH || padOn;
  const padHit = q => { let s2 = ''; for (const b of PADB) if (Math.hypot(q.x - b.x, q.y - b.y) < b.r + 12) s2 += b.k; return s2; };   /* between the engine and fire one thumb presses both */
  const padHas = k => { for (const id in padP) if (padP[id].indexOf(k) >= 0) return true; return false; };
  const padSet = on => { padOn = !!on; padP = {}; REC.cb = padOn ? 1 : 0; saveRec(); A.tone(padOn ? 660 : 440, .06, 'triangle', .04); };
  const inCB = q => cbShown() && q.x >= CB.x && q.x <= CB.x + CB.w && q.y >= CB.y && q.y <= CB.y + CB.h;
  // one button's picture on any canvas, drawn around (0, 0): a turn arrow, the ship with its flame, a shot with speed lines
  const padArt = (q, k, look) => { q.lineJoin = 'round'; q.lineCap = 'round';
    if (k == 'l' || k == 'r') { q.save(); if (k == 'r') q.scale(-1, 1); q.fillStyle = '#6FA3B5'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.moveTo(-15, 0); q.lineTo(1, -13); q.lineTo(1, -5.5); q.lineTo(14, -5.5); q.lineTo(14, 5.5); q.lineTo(1, 5.5); q.lineTo(1, 13); q.closePath(); q.fill(); q.stroke(); q.restore(); }
    else if (k == 't') { q.save(); q.translate(0, 3); q.rotate(-Math.PI/2); q.scale(.95, .95); shipTo(q, look, 1); q.restore(); }
    else { q.strokeStyle = INK; q.lineWidth = 2.5; [-8, 0, 8].forEach((x, i) => { q.beginPath(); q.moveTo(x, i == 1 ? 6 : 9); q.lineTo(x, i == 1 ? 15 : 14); q.stroke(); });
      if (starOn) { q.fillStyle = '#F6E3A1'; q.lineWidth = 2; starPath(q, 0, -5, 10); q.fill(); q.stroke(); } else { q.fillStyle = '#D5F367'; q.lineWidth = 2.5; q.beginPath(); q.arc(0, -5, 7.5, 0, TAU); q.fill(); q.stroke(); } } };
  const padDraw = look => { for (const b of PADB) { const on = padHas(b.k); g.save(); g.translate(b.x, b.y); g.globalAlpha = on ? .95 : .55; g.fillStyle = on ? '#E2B84A' : '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, b.r, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = on ? 1 : .8; padArt(g, b.k, look); g.restore(); } g.globalAlpha = 1; };
  const cbDraw = () => { if (!cbShown()) return; g.globalAlpha = 1; g.fillStyle = padOn ? '#F6E3A1' : '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, CB.x, CB.y, CB.w, CB.h, 14); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.textAlign = 'center'; g.font = '700 13px '+A.font; A.FT(g, 'Touch buttons: ' + (padOn ? 'on' : 'off'), w/2, CB.y + 19, CB.w - 16); };
  // the Star Shower: the same ship, shots and comets; the clock, the capsules and the points are its own
  const rushStep = dt => { let turn = (keys.ArrowLeft||keys.a||padHas('l') ? -1 : 0) + (keys.ArrowRight||keys.d||padHas('r') ? 1 : 0), thrust = keys.ArrowUp||keys.w||padHas('t'), fire = keys[' ']||padHas('f');
    if (touch) { const want = Math.atan2(touch.y - ship.y, touch.x - ship.x); let d = want - ship.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; turn = Math.max(-1, Math.min(1, d*3)); fire = true; thrust = Math.hypot(touch.x-ship.x, touch.y-ship.y) > 110; }
    thrustOn = !!thrust; ship.a += turn*4.2*dt; if (thrust) { ship.vx += Math.cos(ship.a)*260*dt; ship.vy += Math.sin(ship.a)*260*dt; if (!low() && Math.random() < .6) parts.push({x:ship.x - Math.cos(ship.a)*12, y:ship.y - Math.sin(ship.a)*12, vx:-Math.cos(ship.a)*80+(Math.random()-.5)*40, vy:-Math.sin(ship.a)*80+(Math.random()-.5)*40, t:.3, col:'#FF8A3C'}); }
    ship.vx *= Math.pow(.5, dt); ship.vy *= Math.pow(.5, dt); ship.x = (ship.x + ship.vx*dt + w) % w; ship.y = (ship.y + ship.vy*dt + h) % h;
    cool -= dt; inv = Math.max(0, inv - dt); if (spT > 0) spT -= dt; if (shdT > 0) shdT -= dt;
    if (fire && cool <= 0) { cool = .2 * (1 - .1*A.U('rapid')); const sh = a2 => shots.push({x:ship.x + Math.cos(a2)*14, y:ship.y + Math.sin(a2)*14, vx:Math.cos(a2)*460 + ship.vx, vy:Math.sin(a2)*460 + ship.vy, t:.95}); sh(ship.a); if (spT > 0) { sh(ship.a - .22); sh(ship.a + .22); } A.tone(spT > 0 ? 990 : 880, .03, 'square', .02); }
    for (const s of shots) { s.x = (s.x + s.vx*dt + w) % w; s.y = (s.y + s.vy*dt + h) % h; s.t -= dt; }
    for (const r of rocks) { r.x = (r.x + r.vx*dt + w) % w; r.y = (r.y + r.vy*dt + h) % h; r.rot += r.vr*dt; }
    for (const s of shots) for (const r of rocks) if (!r.dead && s.t > 0 && Math.hypot(s.x-r.x, s.y-r.y) < r.r) { s.t = 0; rushBreak(r); }
    shots = shots.filter(s => s.t > 0);
    for (const cp of caps) { cp.x = (cp.x + cp.vx*dt + w) % w; cp.y = (cp.y + cp.vy*dt + h) % h; cp.life -= dt; if (cp.life > 0 && Math.hypot(cp.x - ship.x, cp.y - ship.y) < 26) capTake(cp); } caps = caps.filter(cp => cp.life > 0);
    // a crash never ends the shower: it takes 5 seconds and puts the ship back. With a shield the comet breaks instead.
    if (!A.immortal) for (const r of rocks.slice()) if (!r.dead && Math.hypot(ship.x-r.x, ship.y-r.y) < r.r + 9) { if (shdT > 0) { rushBreak(r); } else if (inv <= 0) { rT -= 5; rushPop(ship.x, ship.y - 22, '-5 SECONDS', '#F3C2B8', true, 1.4); if (!A.lowFx) shT = .3; boom(ship.x, ship.y, '#6FB6D9', 30); A.sfx('bad'); inv = 2.5; ship.x = w/2; ship.y = h/2; ship.vx = ship.vy = 0; break; } }
    rocks = rocks.filter(r => !r.dead);
    rEl += dt; rT -= dt; wave = 1 + Math.min(4, Math.floor(rEl/18)); rSp -= dt; gT -= dt;
    if (!rocks.some(r => !r.gift) || (rSp <= 0 && rocks.length < 9)) { rushRock(); rSp = 3.2; }
    if (gT <= 0) { if (!rocks.some(r => r.gift)) giftRock(); gT = 10; }
    if (rT <= 10 && rT > 0 && !ten) { ten = true; banner('10 SECONDS LEFT'); A.tone(440, .1, 'square', .04); } if (rT > 12) ten = false;
    if (rT <= 0) rushEnd(); };
  const mkBgR = () => { const b2 = document.createElement('canvas'); b2.width = w*2; b2.height = h*2; const q = b2.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round';
    let sd = 911; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#2B2444'; q.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { q.fillStyle = i % 2 ? 'rgba(127,166,107,.10)' : 'rgba(111,163,181,.10)'; q.beginPath(); q.ellipse(60 + i*95, 150 + (i % 2)*70 + rnd()*30, 120, 22, -.5, 0, TAU); q.fill(); }
    for (let i = 0; i < 90; i++) { q.fillStyle = 'rgba(251,247,238,'+(.2 + rnd()*.45).toFixed(2)+')'; const s2 = rnd() < .2 ? 2 : 1.2; q.fillRect(rnd()*w, rnd()*h, s2, s2); }
    // shooting stars and a crescent moon, pushed into the background
    [[70, 70, 46], [330, 150, 60], [150, 330, 40], [400, 380, 52]].forEach(([x, y, l]) => { q.strokeStyle = 'rgba(246,227,161,.55)'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y); q.lineTo(x + l, y - l*.55); q.stroke(); q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = 2; starPath(q, x, y, 6); q.fill(); q.stroke(); });
    q.fillStyle = '#EBD58C'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(404, 78, 20, .35*Math.PI, 1.65*Math.PI); q.quadraticCurveTo(398, 78, 413.1, 60.2); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = 'rgba(43,36,68,.34)'; q.fillRect(0, 0, w, h); return b2; };
  const banner = s2 => { if (banT > 0) { if (banQ.length < 5) banQ.push(s2); } else { banTxt = s2; banT = 1.7; } };
  const starPath = (q, x, y, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); };
  // the ship on any canvas, nose to the right, drawn around (0, 0). fl = flame length 0..1
  const shipTo = (q, look, fl) => { q.lineJoin = 'round'; q.lineCap = 'round';
    if (fl > 0) { q.fillStyle = '#E08A4A'; q.strokeStyle = INK; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-6, -5.5); q.lineTo(-11 - 11*fl, 0); q.lineTo(-6, 5.5); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#F6E3A1'; q.beginPath(); q.moveTo(-6, -2.5); q.lineTo(-8 - 6*fl, 0); q.lineTo(-6, 2.5); q.closePath(); q.fill(); }
    q.fillStyle = look == 'ice' ? '#BFE3EE' : look == 'rider' ? '#B48CC2' : look == 'pine' ? '#7FA66B' : look == 'tail' ? '#E08A4A' : look == 'star' ? '#E2B84A' : '#6FB6D9'; q.strokeStyle = INK; q.lineWidth = 2.5;
    q.beginPath(); q.moveTo(17, 0); q.lineTo(-11, -11); q.lineTo(-5, 0); q.lineTo(-11, 11); q.closePath(); q.fill(); q.stroke();
    if (look == 'pine' || look == 'tail') { q.strokeStyle = look == 'pine' ? '#3F6B4A' : '#FBF7EE'; q.lineWidth = look == 'pine' ? 2 : 2.6; q.beginPath(); q.moveTo(-6.5, -6.4); q.lineTo(0, -3.6); q.moveTo(-6.5, 6.4); q.lineTo(0, 3.6); q.stroke(); }
    q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = 1.4;
    if (look == 'rider') { q.strokeStyle = '#F6E3A1'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(-7, -7.2); q.lineTo(9, -1.6); q.moveTo(-7, 7.2); q.lineTo(9, 1.6); q.stroke(); q.strokeStyle = INK; q.lineWidth = 1.4; }
    if (look == 'ice') { q.strokeStyle = '#4F7F93'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(-8.5, -7.6); q.lineTo(-3, 0); q.lineTo(-8.5, 7.6); q.stroke(); q.strokeStyle = INK; q.lineWidth = 1.4; }
    if (look == 'star') { starPath(q, 2, 0, 5.2); q.fill(); q.stroke(); } else { q.beginPath(); q.arc(4, 0, 3.3, 0, TAU); q.fill(); q.stroke(); } };
  // one comet on any canvas (the sky and the card)
  const rockTo = (q, x, y, rad, s, rot, pts, gift) => { q.save(); q.translate(x, y); q.rotate(rot); q.lineJoin = 'round'; q.fillStyle = gift ? '#E2B84A' : RCOL[s] || RCOL[3]; q.strokeStyle = INK; q.lineWidth = Math.max(1.6, Math.min(2.8, rad*.16));
    q.beginPath(); pts.forEach((k, i) => { const a = i/pts.length*TAU; q.lineTo(Math.cos(a)*rad*k, Math.sin(a)*rad*k); }); q.closePath(); q.fill(); q.stroke();
    if (gift) { q.fillStyle = '#FBF7EE'; q.lineWidth = 1.6; starPath(q, 0, 0, rad*.5); q.fill(); q.stroke(); q.restore(); return; }
    q.fillStyle = 'rgba(43,42,38,.3)'; q.beginPath(); q.arc(-rad*.25, -rad*.2, rad*.2, 0, TAU); q.fill(); q.beginPath(); q.arc(rad*.3, rad*.25, rad*.14, 0, TAU); q.fill();
    q.fillStyle = 'rgba(251,247,238,.35)'; q.beginPath(); q.arc(rad*.22, -rad*.36, rad*.1, 0, TAU); q.fill(); q.restore(); };
  // the sky is drawn once: dust bands, far stars, a ringed planet and a moon pushed well into the background
  const mkBg = () => { const b = document.createElement('canvas'); b.width = w*2; b.height = h*2; const q = b.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round';
    let sd = 4711; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#1F2747'; q.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { q.fillStyle = i % 2 ? 'rgba(224,138,74,.06)' : 'rgba(111,163,181,.09)'; q.beginPath(); q.ellipse(rnd()*w, rnd()*h, 90 + rnd()*90, 26 + rnd()*26, -.45, 0, TAU); q.fill(); }
    for (let i = 0; i < 80; i++) { q.fillStyle = 'rgba(251,247,238,'+(.2 + rnd()*.45).toFixed(2)+')'; const s2 = rnd() < .2 ? 2 : 1.2; q.fillRect(rnd()*w, rnd()*h, s2, s2); }
    const ring = (a0, a1) => { q.beginPath(); q.ellipse(84, 396, 74, 17, -.32, a0, a1); q.strokeStyle = INK; q.lineWidth = 8; q.stroke(); q.beginPath(); q.ellipse(84, 396, 74, 17, -.32, a0, a1); q.strokeStyle = '#EBD58C'; q.lineWidth = 4; q.stroke(); };
    ring(Math.PI, TAU);
    q.fillStyle = '#B9785F'; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.arc(84, 396, 44, 0, TAU); q.fill();
    q.save(); q.beginPath(); q.arc(84, 396, 44, 0, TAU); q.clip(); q.fillStyle = '#D29A78'; q.fillRect(30, 372, 110, 9); q.fillRect(30, 398, 110, 13); q.fillStyle = '#9C5F4C'; q.fillRect(30, 420, 110, 7); q.restore();
    q.beginPath(); q.arc(84, 396, 44, 0, TAU); q.stroke(); ring(0, Math.PI);
    q.fillStyle = '#D8D2BF'; q.lineWidth = 2.5; q.strokeStyle = INK; q.beginPath(); q.arc(412, 84, 17, 0, TAU); q.fill(); q.stroke(); q.fillStyle = 'rgba(43,42,38,.25)'; q.beginPath(); q.arc(406, 79, 4, 0, TAU); q.fill(); q.beginPath(); q.arc(417, 90, 3, 0, TAU); q.fill();
    q.fillStyle = 'rgba(31,39,71,.55)'; q.fillRect(0, 0, w, h);
    return b; };
  // the best score, a new ship look, the best wave and the most comets in one game: called whenever the score or the wave changes
  const track = () => { if (wave > rn('bw')) REC.bw = wave; if (brk > rn('bn')) REC.bn = brk;
    if (score > rn('bs')) { const b4 = rn('bs'); REC.bs = score; if (best0 > 0 && !newBest) { newBest = true; banner('NEW BEST SCORE'); } else if (!best0) newBest = true;
      const ne = SK.filter(e => e.need > b4 && e.need <= score).pop(); if (ne) { REC.sk = ne.k; newSk = ne.n; banner('NEW SHIP: ' + ne.n.toUpperCase()); saveRec(); } } medCheck(true); };
  // the hooks below are called from the old rule lines. They only count and draw.
  const onBreak = (r, pts) => { ringAt(r.x, r.y, r.r); brk++; REC.n = rn('n') + 1; pops.push({x:clamp(r.x, 26, w - 26), y:clamp(r.y - 6, 50, h - 12), txt:'+'+pts, col:pts >= 100 ? '#E2B84A' : '#FBF7EE', big:pts >= 100, life:.9}); if (pops.length > 8) pops.shift(); track(); };
  const onLost = () => { lost++; if (!A.lowFx) shT = .3; wreckAt(ship.x, ship.y); if (lives > 0) { pops.push({x:clamp(ship.x, 80, w - 80), y:clamp(ship.y - 22, 60, h - 20), txt:lives + (lives == 1 ? ' SHIP LEFT' : ' SHIPS LEFT'), col:'#F3C2B8', big:false, life:1.5}); if (pops.length > 8) pops.shift(); } saveRec(); };
  const onWave = (n, bonus) => { REC.wc = rn('wc') + 1; banner('WAVE ' + n + ' CLEARED  +' + A.fmt(bonus)); track(); saveRec(); };
  const endRun = () => { REC.g = rn('g') + 1; track(); saveRec(); overT = .7; };
  const fxStep = dt => { if (shT > 0) shT -= dt; if (overT > 0) overT -= dt;
    if (banT > 0) { banT -= dt; if (banT <= 0 && banQ.length) { banTxt = banQ.shift(); banT = 1.7; } }
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].life -= dt; if (rings[i].life <= 0) rings.splice(i, 1); } for (let i = wreck.length - 1; i >= 0; i--) { const k = wreck[i]; k.life -= dt; k.x += k.vx*dt; k.y += k.vy*dt; k.a += k.va*dt; if (k.life <= 0) wreck.splice(i, 1); }
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 20*dt; if (pops[i].life <= 0) pops.splice(i, 1); } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pill = (x, y, pw2, ph, fill) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y, pw2, ph, ph/2); g.fill(); g.stroke(); };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, w/2, h/2 - 84, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 48 + i*23, w - 28));
    g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, TOUCH ? 'How to play' : 'How to play (H)', w/2, HB.y + 25);
    if (rbShown()) { const btn = (b, txt, op) => { g.globalAlpha = op ? 1 : .6; g.fillStyle = op ? '#E2B84A' : '#EDE9D8'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, b.x, b.y, b.w, b.h, 19); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '700 '+(op ? 14 : 12.5)+'px '+A.font; A.FT(g, txt, b.x + b.w/2, b.y + 24, b.w - 16); g.globalAlpha = 1; };
      if (mode != 'c' && st == 'over') btn(BK, 'Back to Comet Dash', true);
      else { const o1 = rushOpen(), o2 = huntOpen(); btn(RB, o1 ? 'Star Shower' : 'Star Shower (locked)', o1); const o3 = gateOpen(); btn(GB, o2 ? 'Giant Hunt' : 'Giant Hunt (locked)', o2); btn(TB, o3 ? (gC ? 'Gate Run: Moon Loop' : 'Gate Run') : 'Gate Run (locked)', o3); let ny = RB.y + RB.h + 17; g.font = '600 12px '+A.font;
        if (!o1) { g.fillStyle = rNote > 0 ? '#F6E3A1' : '#fff'; A.FT(g, 'Star Shower opens at a best score of ' + RUSH_NEED + ' in Comet Dash', w/2, ny, w - 28); ny += 16; }
        if (!o2) { g.fillStyle = gNote > 0 ? '#F6E3A1' : '#fff'; A.FT(g, 'Giant Hunt opens when you reach wave ' + HUNT_NEED + ' in Comet Dash', w/2, ny, w - 28); ny += 16; }
        if (!o3) { g.fillStyle = tNote > 0 ? '#F6E3A1' : '#fff'; A.FT(g, 'Gate Run opens after your first Giant Hunt', w/2, ny, w - 28); } } } cbDraw(); };
  const draw = () => { const look = skNow(); if (!bgC) bgC = mkBg(); if (mode == 'r' && !bgR) bgR = mkBgR(); if (mode == 'g' && !bgG) bgG = mkBgG(); if (mode == 't' && !bgT) bgT = mkBgT();
    g.save(); if (shT > 0 && !A.lowFx) g.translate((Math.random() - .5)*8*shT/.3, (Math.random() - .5)*8*shT/.3);
    g.drawImage(mode == 't' ? bgT : mode == 'g' ? bgG : mode == 'r' ? bgR : bgC, 0, 0, w, h);
    if (mode == 't' && st == 'play') for (let i = Math.min(GS().length - 1, gI + 1); i >= gI; i--) gateTo(g, GS()[i][0], GS()[i][1], 24, i == gI, i + 1, t);
    for (const s of stars) { g.fillStyle = 'rgba(251,247,238,'+(A.lowFx ? .3 + s.z*.6 : (.3 + s.z*.6)*(.65 + .35*Math.sin(t*2.2 + s.z*40))).toFixed(2)+')'; g.fillRect(s.x, s.y, s.z > .7 ? 2 : 1, s.z > .7 ? 2 : 1); }
    if (rocks) { for (const r of rocks) { const sp = Math.hypot(r.vx, r.vy); if (sp > 1) { g.save(); g.translate(r.x, r.y); g.rotate(Math.atan2(r.vy, r.vx)); g.globalAlpha = .2; g.fillStyle = '#BFE3EE'; g.beginPath(); g.moveTo(0, -r.r*.8); g.lineTo(-r.r*(1.6 + sp/90), 0); g.lineTo(0, r.r*.8); g.closePath(); g.fill(); g.restore(); } }
      g.globalAlpha = 1; for (const r of rocks) rockTo(g, r.x, r.y, r.r, r.s, r.rot, r.pts, r.gift); }
    if (mode == 'g' && giant) { const G = giant; giantTo(g, G.x, G.y, G.r, G.rot, G.pts, 1 - G.hp/G.max, G.ht);
      const bx = clamp(G.x, 40, w - 40), by = clamp(G.y - G.r - 14, 40, h - 14); g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, bx - 30, by - 4, 60, 8, 4); g.fill(); g.stroke(); const k3 = Math.max(0, G.hp/G.max); if (k3 > 0) { g.fillStyle = k3 > .34 ? '#7FA66B' : '#E08A4A'; rr(g, bx - 28, by - 2, 56*k3, 4, 2); g.fill(); } }
    for (const k of rings) { const f = 1 - k.life/.35; g.globalAlpha = (1 - f)*.8; g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.beginPath(); g.arc(k.x, k.y, k.r*(1 + f*.9), 0, TAU); g.stroke(); } g.globalAlpha = 1;
    for (const k of wreck) { g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.globalAlpha = Math.min(1, k.life*2.5); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.stroke(); g.strokeStyle = '#6FB6D9'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.stroke(); g.restore(); } g.globalAlpha = 1;
    for (const cp of caps) { if (cp.life < 2 && Math.sin(t*22) < 0) continue; capTo(g, cp.k, cp.x, cp.y + (A.lowFx ? 0 : Math.sin(t*4 + cp.x)*2), 1.15); }
    if (shots) for (const s of shots) { if (!A.lowFx) { g.strokeStyle = starOn ? 'rgba(246,227,161,.45)' : 'rgba(213,243,103,.4)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx*.03, s.y - s.vy*.03); g.stroke(); } if (starOn) { g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 1.3; g.lineJoin = 'round'; starPath(g, s.x, s.y, 6.2); g.fill(); g.stroke(); continue; } g.fillStyle = '#D5F367'; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.arc(s.x, s.y, 3.2, 0, TAU); g.fill(); g.stroke(); }
    for (const q of parts) { g.globalAlpha = Math.min(1, q.t*2); g.fillStyle = q.col; g.fillRect(q.x - 1.5, q.y - 1.5, 3.5, 3.5); } g.globalAlpha = 1;
    if (ship && (st == 'play' || st == 'quiz')) {
      // the dotted ring means the ship cannot be hit yet; it blinks in its last 0.8 s
      if (inv > 0) { g.globalAlpha = inv < .8 ? (Math.sin(t*26) > 0 ? .9 : .25) : .85; g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.setLineDash([5, 6]); g.lineDashOffset = A.lowFx ? 0 : -t*18; g.beginPath(); g.arc(ship.x, ship.y, 23, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      if (mode == 'r' && shdT > 0) { g.globalAlpha = shdT < 1.2 ? (Math.sin(t*26) > 0 ? .9 : .3) : .9; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(ship.x, ship.y, 25, 0, TAU); g.stroke(); g.strokeStyle = '#BFE3EE'; g.lineWidth = 2.5; g.beginPath(); g.arc(ship.x, ship.y, 25, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      const fl = thrustOn && st == 'play' && !paused ? (A.lowFx ? .7 : .5 + .5*Math.abs(Math.sin(t*38))) : 0;
      g.save(); g.translate(ship.x, ship.y); g.rotate(ship.a); A.charAnim(g, 0, 0, {seed:15, box:[-16, -16, 36, 32], feet:10}, t, g2 => shipTo(g2, look, fl)); g.restore(); }
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.3); g.font = '800 '+(q.big ? 20 : 15)+'px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // score, wave and ships
    g.textAlign = 'center'; g.font = '700 15px '+A.font; pill(8, 6, 118, 26, '#FBF7EE'); g.fillStyle = INK; A.FT(g, mode == 't' ? gI+' of '+GS().length+' gates' : mode == 'g' ? hN+(hN == 1 ? ' giant' : ' giants') : A.fmt((mode == 'r' ? rs : score)||0)+' pts', 67, 24, 104);
    if (mode == 't') { pill(w/2 - 46, 6, 92, 26, '#FBF7EE'); g.fillStyle = INK; A.FT(g, tfmt((st == 'over' && gDone ? gMs/1000 : gEl)*1000), w/2, 24, 80); }
    else if (mode != 'c') { const cT = mode == 'g' ? hT : rT, sec = Math.max(0, Math.ceil(cT)), hot = st == 'play' && cT <= 10; pill(w/2 - 46, 6, 92, 26, hot && Math.sin(t*10) > 0 ? '#F3C2B8' : '#FBF7EE'); g.fillStyle = '#E2B84A'; const k2 = Math.max(0, Math.min(1, cT/(mode == 'g' ? HUNT_T : RUSH_T))); if (k2 > 0) { rr(g, w/2 - 40, 26, 80*k2, 3, 1.5); g.fill(); } g.fillStyle = INK; A.FT(g, Math.floor(sec/60)+':'+String(sec % 60).padStart(2, '0'), w/2, 23, 80); }
    else { pill(w/2 - 46, 6, 92, 26, '#FBF7EE'); g.fillStyle = INK; A.FT(g, 'Wave '+(wave||1), w/2, 24, 80); }
    if (mode == 't') { pill(w - 126, 6, 118, 26, '#FBF7EE'); g.fillStyle = INK; g.font = '700 12.5px '+A.font; const m = gMedOf(gEl); A.FT(g, m ? MEDN[m]+' until '+tfmt(GMED[m - 1]*1000).slice(0, 4) : rn(gk('b')) ? 'Best '+tfmt(rn(gk('b'))) : 'Reach every gate', w - 67, 24, 104); }
    else if (mode == 'g') { pill(w - 126, 6, 118, 26, '#FBF7EE'); g.fillStyle = INK; g.font = '700 12.5px '+A.font; const nx = HMED.find(v => v > hN); A.FT(g, nx ? MEDN[HMED.indexOf(nx) + 1]+' at '+nx : 'Gold medal', w - 67, 24, 104); }
    else if (mode == 'r') { const on = spT > 0 || shdT > 0; pill(w - 126, 6, 118, 26, on ? '#F6E3A1' : '#FBF7EE'); g.fillStyle = INK; g.font = '700 12.5px '+A.font; if (spT > 0 || shdT > 0) { let x0 = w - 67 - ((spT > 0 && shdT > 0) ? 26 : 0); if (spT > 0) { capTo(g, 'spread', x0 - 14, 19, .78); A.FT(g, Math.ceil(spT)+'s', x0 + 10, 24, 30); x0 += 52; } if (shdT > 0) { capTo(g, 'shield', x0 - 14, 19, .78); A.FT(g, Math.ceil(shdT)+'s', x0 + 10, 24, 30); } } else A.FT(g, 'Best '+A.fmt(rn('rb')), w - 67, 24, 104); }
    else { const n = Math.max(0, lives||0), lastS = st == 'play' && n == 1; pill(w - 126, 6, 118, 26, lastS ? '#E2B84A' : '#FBF7EE'); const mini = x => { g.save(); g.translate(x, 20); g.rotate(-Math.PI/2); g.scale(.58, .58); shipTo(g, look, 0); g.restore(); };
      if (lastS) { g.fillStyle = INK; g.font = '700 13px '+A.font; A.FT(g, 'LAST SHIP', w - 67, 24, 104); } else if (n <= 5) { for (let i = 0; i < n; i++) mini(w - 67 - (n - 1)*10 + i*20); } else { mini(w - 98); g.fillStyle = INK; g.font = '700 15px '+A.font; A.FT(g, 'x '+n, w - 56, 24, 60); } }
    if (banT > 0 && st == 'play') { const k = Math.min(1, (1.7 - banT)/.12), a2 = Math.min(1, banT/.25); g.globalAlpha = a2; pill(w/2 - 125*k, 44, 250*k, 28, '#E2B84A'); if (k >= 1) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 14px '+A.font; A.FT(g, banTxt, w/2, 63, 234); } g.globalAlpha = 1; }
    // 41k: the pause button, the paused screen and the short breath before play goes on
    if (st == 'play' && !paused) { g.globalAlpha = .9; g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(PB.x, PB.y, PB.r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; rr(g, PB.x - 6, PB.y - 6.5, 4.4, 13, 1.5); g.fill(); rr(g, PB.x + 1.6, PB.y - 6.5, 4.4, 13, 1.5); g.fill(); g.globalAlpha = 1; if (padOn) padDraw(look); }
    if (st == 'play' && paused) { g.fillStyle = 'rgba(1,86,64,.78)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, 'PAUSED', w/2, h/2 - 20, w - 24); g.fillStyle = '#fff'; g.font = '500 15px '+A.font; A.FT(g, (TOUCH ? 'Tap' : 'Click, or press Space or Enter,') + ' to go on', w/2, h/2 + 12, w - 28); A.FT(g, mode != 'c' ? 'The clock waits.' : 'Nothing moves while you are away.', w/2, h/2 + 35, w - 28); cbDraw();
      if (mode != 'c') { g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, GV.x, GV.y, GV.w, GV.h, 19); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 14px '+A.font; A.FT(g, TOUCH ? 'Give up' : 'Give up (G)', w/2, GV.y + 24, GV.w - 16); g.fillStyle = '#fff'; g.font = '600 12px '+A.font; A.FT(g, 'Giving up counts nothing.', w/2, GV.y + GV.h + 18, w - 28); } }
    if (st == 'play' && !paused && cntT > 0) { pill(w/2 - 62, h/2 - 70, 124, 30, '#E2B84A'); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 15px '+A.font; A.FT(g, 'GET READY', w/2, h/2 - 50, 110); }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    if (mode != 'c' && st == 'over' && gave) { overlay('STOPPED', ['You gave up this ' + (mode == 'r' ? 'Star Shower' : mode == 'g' ? 'Giant Hunt' : 'Gate Run') + '.', 'Nothing was counted: no record and no medal.', (TOUCH ? 'Tap or press Space' : 'Click or press Space') + ' to try again']); return; }
    if (mode == 'r' && st == 'over') { overlay(rNew ? 'NEW BEST!' : 'TIME IS UP', fit5([A.fmt(rs)+' points in the Star Shower', rBrk+(rBrk == 1 ? ' comet' : ' comets')+' broken  ·  '+rCap+(rCap == 1 ? ' capsule' : ' capsules'), 'Best shower: '+A.fmt(rn('rb')), newSk ? 'New ship: '+newSk+'!' : '', mdLine(), stLine(), (TOUCH ? 'Tap or press Space' : 'Click or press Space')+' for another shower']), rNew ? '#E2B84A' : null); return; }
    if (mode == 'g' && st == 'over') { const nx = HMED.find(v => v > hN), bm = rn('hm');
      overlay(hMed ? MEDN[hMed].toUpperCase() + ' MEDAL' : hNew ? 'NEW BEST!' : 'TIME IS UP', fit5([hN+(hN == 1 ? ' giant' : ' giants')+' broken in the Giant Hunt', nx ? MEDN[HMED.indexOf(nx) + 1]+' medal at '+nx+' giants' : 'That is the top medal!', 'Most giants: '+rn('hb')+(bm ? '  ·  best medal: '+MEDN[bm] : ''), newSk ? 'New ship: '+newSk+'!' : '', stLine(), (TOUCH ? 'Tap or press Space' : 'Click or press Space')+' for another hunt']), hMed ? '#E2B84A' : null);
      for (let m = 1; m <= 3; m++) medalTo(g, m, w/2 + (m - 2)*46, h/2 - 148, 1.25, hMed >= m); return; }
    if (mode == 't' && st == 'over') { const bm = rn(gk('m')), bt = rn(gk('b'));
      overlay(!gDone ? 'TIME IS UP' : gMed ? MEDN[gMed].toUpperCase() + ' MEDAL' : gNew ? 'NEW BEST!' : 'RUN FINISHED', fit5([gDone ? (gC ? 'Moon Loop: all ' : 'All ')+GS().length+' gates in '+tfmt(gMs)+(gNew && gMed ? '  ·  new best' : '') : gI+' of '+GS().length+' gates in two minutes', bm >= 3 ? 'That is the top medal!' : MEDN[bm + 1]+' medal: '+GMED[bm]+' seconds or less', 'Best time: '+(bt ? tfmt(bt) : 'none yet')+(bm ? '  ·  best medal: '+MEDN[bm] : ''), stLine(), c2New ? 'New course: Moon Loop (see the card)' : '', (TOUCH ? 'Tap or press Space' : 'Click or press Space')+' for another run']), gDone && gMed ? '#E2B84A' : null);
      for (let m = 1; m <= 3; m++) medalTo(g, m, w/2 + (m - 2)*46, h/2 - 148, 1.25, gDone && gMed >= m); return; }
    const go = TOUCH ? 'Tap or press Space' : 'Click or press Space';
    if (st == 'ready') overlay('COMET DASH', __skip ? ['Saved game', go+' to continue'] : ['Left and Right turn  ·  Up thrusts  ·  Space fires', 'or hold a finger where you want to fly', 'Break every comet. Big ones split in two!', go+' to start']);
    if (st == 'over') overlay(newBest && score > 0 ? 'NEW BEST!' : 'SHIP LOST', fit5([A.fmt(score)+' points  ·  wave '+wave, brk+(brk == 1 ? ' comet' : ' comets')+' broken', 'Best score: '+A.fmt(rn('bs')), newSk ? 'New ship: '+newSk+'!' : '', mdLine(), stLine(), go+' to fly again']), newBest && score > 0 ? '#E2B84A' : null); };
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = pg => { if (helpOpen || st == 'play' || st == 'quiz') return; helpOpen = true; if (pg === 0 || pg === 1 || pg === 2 || pg === 3 || pg === 4) helpPage = pg; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'cd-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:8px 12px;width:462px;max-height:470px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); { let dn = false; helpEl.onpointerdown = e => { dn = e.target === helpEl; }; helpEl.onclick = e => { if (dn && e.target === helpEl) closeHelp(); dn = false; }; }
    const line = (hd, tx) => { const d = mk('div', 'font-size:11.5px;line-height:1.24;margin:0 0 3px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    { const tabs = mk('div', 'display:flex;gap:4px;margin:0 0 3px'); ['How to play', 'Star Shower', 'Giant Hunt', 'Gate Run', 'Medals'].forEach((nm, i) => { const tb = mk('button', 'flex:1;border:'+(helpPage == i ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(helpPage == i ? '#F6E3A1' : '#EDE9D8')+';padding:1px 2px;font-family:'+A.font+';font-weight:700;font-size:11.5px;color:#015640;cursor:pointer;white-space:nowrap', nm); tb.dataset.gp = 'cd-tab'+i; tb.dataset.live = '1'; tb.onclick = () => { const kb = tb.matches(':focus-visible'); closeHelp(); openHelp(i); if (kb && helpEl) { const nb = helpEl.querySelector('[data-gp=cd-tab'+i+']'); if (nb) nb.focus(); } }; tabs.appendChild(tb); }); card.appendChild(tabs); }
    const okBtn = () => { const ok = mk('button', 'display:block;margin:6px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:13.5px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'cd-ok'; ok.dataset.live = '1'; ok.onclick = closeHelp; card.appendChild(ok); helpEl.appendChild(card); const fs = mk('style', '', '[data-gp=cd-card] button:focus-visible{outline:3px solid #C8553D;outline-offset:1px}'); helpEl.appendChild(fs); wrap.appendChild(helpEl); };
    if (helpPage == 1) { const big = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.3;margin:0 0 5px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
      big('A second game.', 'The Star Shower lasts ' + RUSH_T + ' seconds. Break as many comets as you can. New comets keep flying in from the edges, a little faster as the time goes.');
      big('No ships to lose.', 'A crash does not end the shower: it takes 5 seconds off the clock and puts you back in the middle.');
      big('Gold comets.', 'A gold comet with a star is worth 150 points and leaves a capsule behind. Fly over the capsule to pick it up before it blinks away.');
      const cg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin:2px 0 6px'); cg.dataset.gp = 'cd-caps';
      [['spread', 'Three shots at once for 8 seconds'], ['shield', 'For 6 seconds comets break on your ship'], ['clock', '5 more seconds']].forEach(([k, tx]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 3px;font-size:11px;font-weight:600;line-height:1.2'), cv = document.createElement('canvas'); cv.width = 68; cv.height = 68; cv.style.cssText = 'width:34px;height:34px;display:block;margin:0 auto'; capTo(cv.getContext('2d'), k, 34, 34, 2.3); d.dataset.cap = k; d.append(cv, mk('div', 'font-weight:700;font-size:12px', CN[k]), mk('div', '', tx)); cg.appendChild(d); });
      card.appendChild(cg);
      big('Its own game.', 'The shower has its own best score. It gives no arcade points and no tickets, it is never saved, and it does not change your Comet Dash records. The pause button works here too, and the clock waits.');
      card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Star Shower records on this device'));
      const g2 = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); g2.dataset.gp = 'cd-rrec';
      [['Best shower', rn('rb'), 'rb'], ['Showers flown', rn('rg'), 'rg'], ['Capsules caught', rn('rc'), 'rc']].forEach(([n2, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n2)); d.firstChild.dataset.rrec = k; g2.appendChild(d); });
      card.appendChild(g2);
      { const rd = SK.find(e => e.cap); big('', 'Catch ' + rd.cap + ' capsules in all and the ' + rd.n + ' ship is yours' + (skOpen(rd) ? ' (earned: pick it on the first page).' : ' (' + Math.min(rd.cap, rn('rc')) + ' of ' + rd.cap + ').')); card.lastChild.style.marginTop = '6px'; }
      if (!rushOpen()) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:6px 0 0', 'Opens at a best score of ' + RUSH_NEED + ' in Comet Dash. Your best: ' + A.fmt(rn('bs')) + '.'); d.dataset.gp = 'cd-rlock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:6px 0 0', 'A saved game is waiting. Finish it first.'); d.dataset.gp = 'cd-rwait'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:6px auto 0;border:3px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#E2B84A;color:'+INK, 'Play Star Shower'); go.dataset.gp = 'cd-rgo'; go.dataset.live = '1'; go.onclick = () => { closeHelp(); overT = 0; if (st == 'over' || st == 'ready') rushStart(); }; card.appendChild(go); }
      okBtn(); return; }
    if (helpPage == 2) { const big = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.3;margin:0 0 5px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
      const top = mk('div', 'display:flex;gap:10px;align-items:center;margin:2px 0 4px'), pc = document.createElement('canvas'); pc.width = 152; pc.height = 152; pc.style.cssText = 'width:76px;height:76px;flex:none;display:block'; pc.dataset.gp = 'cd-gpic'; { const q = pc.getContext('2d'); q.scale(2, 2); giantTo(q, 38, 38, 31, .3, [1.02, .9, 1, .93, 1.04, .9, .98, .92, 1.03, .9, 1, .94, 1.02, .9], .5, 0); }
      const tx0 = mk('div', 'font-size:12.5px;line-height:1.3'); tx0.append(mk('b', '', 'A third game. '), document.createTextNode('The Giant Hunt lasts ' + HUNT_T + ' seconds. A giant comet drifts in and takes many hits: the bar above it shows how much is left. Break it and a tougher one comes.')); top.append(pc, tx0); card.appendChild(top);
      big('Small comets.', 'A giant throws off small comets when you hit it, always away from your ship. Shoot them or dodge them. They give nothing.');
      big('No ships to lose.', 'A crash does not end the hunt: it takes 5 seconds off the clock and puts you in the emptiest part of the sky.');
      const mg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin:0 0 6px'); mg.dataset.gp = 'cd-meds'; mg.dataset.m = rn('hm');
      [1, 2, 3].forEach(m => { const got = rn('hm') >= m, d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 3px;font-size:11px;font-weight:600;line-height:1.2'), cv = document.createElement('canvas'); cv.width = 72; cv.height = 76; cv.style.cssText = 'width:36px;height:38px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); medalTo(q, m, 18, 20, 1.05, got); d.dataset.medal = m; d.dataset.got = got ? '1' : '0'; d.append(cv, mk('div', 'font-weight:700;font-size:12px', MEDN[m]), mk('div', '', HMED[m - 1] + ' giants' + (got ? ' (earned)' : ''))); mg.appendChild(d); });
      card.appendChild(mg);
      big('Its own game.', 'The hunt keeps its own records. It gives no arcade points and no tickets, it is never saved, and it does not change your Comet Dash records. Pause works here too, and the clock waits.');
      const g2 = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); g2.dataset.gp = 'cd-hrec';
      [['Most giants in a hunt', rn('hb'), 'hb'], ['Hunts flown', rn('hg'), 'hg'], ['Giants broken', rn('hn'), 'hn']].forEach(([n2, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n2)); d.firstChild.dataset.hrec = k; g2.appendChild(d); });
      card.appendChild(g2);
      { const ic = SK.find(e => e.med); big('', 'A ' + MEDN[ic.med] + ' medal earns the ' + ic.n + ' ship' + (skOpen(ic) ? ' (earned: pick it on the first page).' : '.')); card.lastChild.style.marginTop = '6px'; }
      if (!huntOpen()) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:6px 0 0', 'Opens when you reach wave ' + HUNT_NEED + ' in Comet Dash. Your highest wave: ' + rn('bw') + '.'); d.dataset.gp = 'cd-hlock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:6px 0 0', 'A saved game is waiting. Finish it first.'); d.dataset.gp = 'cd-hwait'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:6px auto 0;border:3px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#E2B84A;color:'+INK, 'Play Giant Hunt'); go.dataset.gp = 'cd-hgo'; go.dataset.live = '1'; go.onclick = () => { closeHelp(); overT = 0; if (st == 'over' || st == 'ready') huntStart(); }; card.appendChild(go); }
      okBtn(); return; }
    if (helpPage == 3) { const big = (hd, tx) => { const d = mk('div', 'font-size:12px;line-height:1.27;margin:0 0 4px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
      const top = mk('div', 'display:flex;gap:10px;align-items:center;margin:2px 0 4px'), pc = document.createElement('canvas'); pc.width = 152; pc.height = 152; pc.style.cssText = 'width:76px;height:76px;flex:none;display:block'; pc.dataset.gp = 'cd-tpic'; { const q = pc.getContext('2d'); q.scale(2, 2); gateTo(q, 38, 38, 27, true, 1, 0); }
      const tx0 = mk('div', 'font-size:12.5px;line-height:1.3'); tx0.append(mk('b', '', 'A fourth game. '), document.createTextNode('Fly through ' + GS().length + ' gates in number order, as fast as you can. The gold gate is next; the pale one comes after it. A course is the same every time.')); top.append(pc, tx0); card.appendChild(top);
      big('The stopwatch.', 'It stops at the last gate. A run longer than two minutes ends by itself.');
      big('Comets.', 'Touching a slow comet stops your ship and adds 3 seconds. It never ends the run. A shot clears a comet away.');
      const mg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin:0 0 6px'); mg.dataset.gp = 'cd-tmeds'; mg.dataset.m = rn(gk('m'));
      [1, 2, 3].forEach(m => { const got = rn(gk('m')) >= m, d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 3px;font-size:11px;font-weight:600;line-height:1.2'), cv = document.createElement('canvas'); cv.width = 72; cv.height = 76; cv.style.cssText = 'width:36px;height:38px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); medalTo(q, m, 18, 20, 1.05, got); d.dataset.medal = m; d.dataset.got = got ? '1' : '0'; d.append(cv, mk('div', 'font-weight:700;font-size:12px', MEDN[m]), mk('div', '', got ? GMED[m - 1] + ' s or less (earned)' : GMED[m - 1] + ' seconds or less')); mg.appendChild(d); });
      card.appendChild(mg);
      big('Its own game.', 'No arcade points, no tickets, never saved. Pause works here too.');
      const g2 = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); g2.dataset.gp = 'cd-trec';
      [['Best time', rn(gk('b')) ? tfmt(rn(gk('b'))) : 'none yet', 'gb'], ['Runs finished', A.fmt(rn(gk('g'))), 'gg'], ['Gates flown through', A.fmt(rn('gn')), 'gn']].forEach(([n2, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', v), mk('div', 'font-size:10.5px;font-weight:600', n2)); d.firstChild.dataset.trec = k; g2.appendChild(d); });
      card.appendChild(g2);
      { const o2 = c2Open(), cr = mk('div', 'display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:4px 0 0'); cr.dataset.gp = 'cd-crs'; cr.dataset.c = gC;
        [0, 1].forEach(n => { const op = n == 0 || o2, on = gC == n, bt2 = rn(n ? 'g2b' : 'gb'), cb2 = mk('button', 'border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:1px 4px;font-family:'+A.font+';font-weight:700;font-size:11px;line-height:1.2;color:#015640;cursor:'+(op ? 'pointer' : 'default')+';opacity:'+(op ? 1 : .6), 'Course ' + (n + 1) + ': ' + CRS[n] + (op ? ' (best ' + (bt2 ? tfmt(bt2) : 'none yet') + ')' : ' (finish one run)'));
          cb2.dataset.gp = 'cd-c' + n; cb2.dataset.open = op ? '1' : '0'; cb2.dataset.on = on ? '1' : '0'; if (op && !__skip) { cb2.dataset.live = '1'; cb2.onclick = () => { const kb = cb2.matches(':focus-visible'); if (!setCourse(n)) return; closeHelp(); openHelp(3); if (kb && helpEl) { const nb = helpEl.querySelector('[data-gp=cd-c'+n+']'); if (nb) nb.focus(); } }; } cr.appendChild(cb2); }); card.appendChild(cr); }
      big(TOUCH ? 'Finger.' : 'Keys.', TOUCH ? 'Hold a finger on the gold gate and the ship flies all the way there.' : 'On the start screen: V Gate Run, X Star Shower, G Giant Hunt, H this card. Tab walks through the card.'); card.lastChild.style.marginTop = '6px';
      if (!gateOpen()) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:6px 0 0', 'Opens after your first Giant Hunt. Hunts flown: ' + rn('hg') + '.'); d.dataset.gp = 'cd-tlock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:6px 0 0', 'A saved game is waiting. Finish it first.'); d.dataset.gp = 'cd-twait'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:6px auto 0;border:3px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#E2B84A;color:'+INK, gC ? 'Play Moon Loop' : 'Play Gate Run'); go.dataset.gp = 'cd-tgo'; go.dataset.live = '1'; go.onclick = () => { closeHelp(); overT = 0; if (st == 'over' || st == 'ready') gateStart(); }; card.appendChild(go); }
      okBtn(); return; }
    if (helpPage == 4) { const pts = mPts(), hd = mk('div', 'font-size:12px;line-height:1.28;margin:2px 0 4px'), pb = mk('b', '', pts + ' of ' + MDS.length*3 + ' medal points.'); pb.dataset.gp = 'cd-mpts'; pb.dataset.pts = pts;
      hd.append(mk('b', '', 'Medals. '), document.createTextNode('Five places each give a bronze, a silver and a gold medal. They are read from your records, so what you did before counts. Every medal is one point. You have '), pb); card.appendChild(hd);
      if (recBad) { const d = mk('div', 'font-size:12px;font-weight:700;margin:0 0 4px', 'Your records could not be read on this device, so no medals show here.'); d.dataset.gp = 'cd-mbad'; card.appendChild(d); }
      MDS.forEach(e => { const m = mdOf(e), v = rn(e.rec), op = mdOn(e), row = mk('div', 'display:flex;align-items:center;gap:4px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 6px;margin:0 0 3px'); row.dataset.md = e.k; row.dataset.m = m; row.dataset.v = v; row.dataset.on = op ? '1' : '0';
        const tx = mk('div', 'flex:1;min-width:0;font-size:11px;font-weight:600;line-height:1.25'); tx.append(mk('div', 'font-size:13px;font-weight:700', e.n), mk('div', '', e.lab + ': ' + (!op ? 'not open yet' : !v ? 'none yet' : e.lo ? tfmt(v) : A.fmt(v)))); row.appendChild(tx);
        [1, 2, 3].forEach(ti => { const got = m >= ti, cell = mk('div', 'width:76px;flex:none;text-align:center;font-size:10px;font-weight:700;line-height:1.1'), cv = document.createElement('canvas'); cv.width = 52; cv.height = 56; cv.style.cssText = 'width:26px;height:28px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); medalTo(q, ti, 13, 14.5, .78, got); cell.dataset.tier = ti; cell.dataset.got = got ? '1' : '0';
          cell.append(cv, mk('div', '', e.lo ? e.lim[ti - 1] + ' s or less' : e.k == 'w' ? 'wave ' + e.lim[ti - 1] : e.k == 'g' ? e.lim[ti - 1] + ' giants' : A.fmt(e.lim[ti - 1]))); row.appendChild(cell); });
        card.appendChild(row); });
      { const so = starOpen(), on = starNow(), sb = mk('button', 'display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:2px 8px;margin:1px 0 4px;font-family:'+A.font+';font-weight:700;font-size:11.5px;line-height:1.25;color:#015640;text-align:left;cursor:'+(so ? 'pointer' : 'default')+';opacity:'+(so ? 1 : .6));
        sb.dataset.gp = 'cd-star'; sb.dataset.open = so ? '1' : '0'; sb.dataset.on = on ? '1' : '0'; if (so) sb.dataset.live = '1';
        const cv = document.createElement('canvas'); cv.width = 112; cv.height = 52; cv.style.cssText = 'width:56px;height:26px;flex:none;display:block'; const q = cv.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round';
        [10, 26, 42].forEach(x => { q.strokeStyle = 'rgba(180,140,60,.5)'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, 13); q.lineTo(x - 8, 13); q.stroke(); q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = 1.4; starPath(q, x + 4, 13, 6); q.fill(); q.stroke(); });
        sb.append(cv, mk('span', '', !so ? 'Star Shots: at ' + STAR_NEED + ' medal points your shots turn into gold stars (you have ' + pts + ').' : on ? 'Star Shots are on: your shots are gold stars. Press to switch them off.' : 'Star Shots are off. Press to switch them on.'));
        if (so) sb.onclick = () => { const kb = sb.matches(':focus-visible'); REC.ss = starNow() ? 0 : 1; saveRec(); starOn = starNow(); closeHelp(); openHelp(4); if (kb && helpEl) { const nb = helpEl.querySelector('[data-gp=cd-star]'); if (nb) nb.focus(); } }; card.appendChild(sb); }
      line('Give up.', 'In the Star Shower, the Giant Hunt and the Gate Run you can pause and press Give up' + (TOUCH ? '' : ' (or G)') + '. That game then counts nothing.');
      okBtn(); return; }
    line('Keys.', 'Left and Right (or A and D) turn the ship. Up (or W) fires the engine. Space shoots; you can hold it down.');
    line('Pause.', 'The round button in the bottom corner, Enter, or leave the window.');
    if (cbShown()) { line('Finger.', 'Hold a finger on the sky: the ship turns to it and shoots; far away it flies there too. Or use Touch buttons (start and pause screens).'); card.lastChild.dataset.gp = 'cd-padline'; }   /* 49l: same height as the line it stands in for */
    else line('Finger or mouse.', 'Hold a finger on the sky: the ship turns to it and shoots by itself. Far away it also flies there; close by it only aims.');
    line('Drift.', 'The ship keeps gliding: turn round and fire the engine to slow down.');
    line('Comets.', 'Big and middle comets split in two. Small ones are the fastest.');
    line('Waves.', 'Break every comet to clear the wave: the bonus is 250 times the wave number. Each wave has one more big comet and is a little faster.');
    line('Edges.', 'Fly off an edge and you come back on the other side.');
    line('Ships.', 'You start with '+A.lives(3 + A.U('life'))+' ships. Touching a comet costs one and puts you back in the middle. A dotted ring means nothing can hit you yet. It blinks just before it ends.');
    const rg = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center;margin:3px 0 0'); rg.dataset.gp = 'cd-rocks';
    [[3, 'Big', 20], [2, 'Middle', 50], [1, 'Small', 100]].forEach(([s, n, p]) => { const d = mk('div', 'font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:5px'), cv = document.createElement('canvas'); cv.width = 60; cv.height = 60; cv.style.cssText = 'width:30px;height:30px;display:block'; const q = cv.getContext('2d'); q.scale(2, 2); rockTo(q, 15, 15, 5 + s*2.7, s, .4, [.95, .8, 1, .85, 1.05, .9, .8, 1, .9, 1.05]); d.dataset.rock = p; d.append(cv, document.createTextNode(n+': '+p+' points')); rg.appendChild(d); });
    card.appendChild(rg);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your records on this device'));
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'cd-rec';
    [['Best score', rn('bs'), 'bs'], ['Highest wave', rn('bw'), 'bw'], ['Most comets in a game', rn('bn'), 'bn'], ['Comets broken', rn('n'), 'n'], ['Waves cleared', rn('wc'), 'wc'], ['Games finished', rn('g'), 'g']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your ship (a better best score earns more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat('+SK.length+',1fr);gap:3px'); const cur = skNow();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:2px 1px;font-family:'+A.font+';font-weight:700;font-size:9.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = '1';
      const cv = document.createElement('canvas'); cv.width = 68; cv.height = 60; cv.style.cssText = 'width:34px;height:30px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(17, 16); q.rotate(-Math.PI/2); q.scale(.86, .86); shipTo(q, e.k, .6);
      bt.append(cv, mk('div', '', open ? e.n : e.med ? MEDN[e.med]+' medal' : e.cap ? e.cap+' capsules' : e.need.toLocaleString('en-US')+' points')); if (open) bt.onclick = () => { const kb = bt.matches(':focus-visible'); REC.sk = e.k; saveRec(); closeHelp(); openHelp(); if (kb && helpEl) { const nb = helpEl.querySelector('[data-sk='+e.k+']'); if (nb) nb.focus(); } }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); card.lastChild.style.marginTop = '4px'; };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab' && helpEl) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L = [...helpEl.querySelectorAll('[data-live]')]; if (L.length) { const i = L.indexOf(document.activeElement); L[i < 0 ? (e.shiftKey ? L.length - 1 : 0) : (i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); } return; }   /* 45d: Tab walks the card's buttons and stays in the card */
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }
    if ((e.key == 'Enter' || e.key == ' ') && helpEl) { const fe = document.activeElement; if (fe && helpEl.contains(fe) && fe.dataset && fe.dataset.live && fe.matches(':focus-visible')) { e.stopPropagation(); e.stopImmediatePropagation(); return; } }   /* 43c: a focused card button is pressed, the card stays */
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  const reset = () => { clr5(); newSk = ''; pops.length = 0; banT = 0; banQ.length = 0; shT = 0; newBest = false; best0 = rn('bs'); paused = false; cntT = 0; caps = []; if (__skip) { __skip = false; keep = null; return; } badSnap = null; ship = {x:w/2, y:h/2, vx:0, vy:0, a:-Math.PI/2}; shots = []; parts = []; score = 0; lives = A.lives(3 + A.U('life')); wave = 0; inv = 2 + 2*A.U('shield'); spawnWave(); api.score(0); brk = 0; lost = 0; };
  // a game starts (or a saved one goes on) unless the card is open, a question is up, or the end screen has only just appeared (0.7 s)
  const begin = () => { if (helpOpen || st == 'quiz' || overT > 0) return; if (mode == 'r') { st = 'over'; rushStart(); return; } if (mode == 'g') { st = 'over'; huntStart(); return; } if (mode == 't') { st = 'over'; gateStart(); return; } reset(); st = 'play'; track(); };
  const boom = (x, y, col, n) => { if (low()) n = Math.min(n, 4); for (let i=0;i<n;i++) { const a = Math.random()*TAU, s = 40 + Math.random()*140; parts.push({x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, t:.5+Math.random()*.4, col}); } };
  // 38z: a held Space (you were shooting when the last ship broke) no longer starts the next game at once; Caps Lock no longer stops A, D and W
  const offK = A.keys(e => { if (helpOpen) return; if (st == 'play' && paused) { if ((e.key == 'g' || e.key == 'G') && !e.repeat && mode != 'c') { giveUp(); return; } if ((e.key == ' ' || e.key == 'Enter') && !e.repeat) setPause(false); return; } if (st == 'play' && e.key == 'Enter' && !e.repeat) { setPause(true); return; } if (st != 'play' && st != 'quiz' && (e.key == 'x' || e.key == 'X') && !e.repeat && rbShown() && mode == 'c') { rbPress(); return; } if (st != 'play' && st != 'quiz' && (e.key == 'g' || e.key == 'G') && !e.repeat && rbShown() && mode == 'c') { gbPress(); return; } if (st != 'play' && st != 'quiz' && (e.key == 'v' || e.key == 'V') && !e.repeat && rbShown() && mode == 'c') { tbPress(); return; } if (st != 'play' && st != 'quiz' && (e.key == 'h' || e.key == 'H') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { openHelp(mode == 'r' ? 1 : mode == 'g' ? 2 : mode == 't' ? 3 : 0); return; } keys[e.key] = true; if (e.key.length == 1) keys[e.key.toLowerCase()] = true; if (st != 'play' && st != 'quiz' && (e.key == ' ' || e.key == 'Enter') && !e.repeat) begin(); });
  const ku = e => { keys[e.key] = false; if (e.key.length == 1) keys[e.key.toLowerCase()] = keys[e.key.toUpperCase()] = false; }; window.addEventListener('keyup', ku);
  const blur = () => { keys = {}; touch = null; setPause(true); }; window.addEventListener('blur', blur);
  const onVis = () => { if (document.hidden) blur(); }; document.addEventListener('visibilitychange', onVis);   /* 43c: a hidden page (another tab, a locked phone) pauses too */   /* no stuck keys after the window loses focus */
  c.addEventListener('pointerdown', e => { if (helpOpen || st == 'quiz') return; if (st != 'play') { const q = pt(c, e, w, h); if (inCB(q)) { if (!(overT > 0)) padSet(!padOn); return; } if (q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp(mode == 'r' ? 1 : mode == 'g' ? 2 : mode == 't' ? 3 : 0); return; } if (rbShown()) { const inb = b2 => q.x >= b2.x && q.x <= b2.x + b2.w && q.y >= b2.y && q.y <= b2.y + b2.h; if (mode != 'c' && st == 'over') { if (inb(BK)) { if (!(overT > 0)) backToClassic(); return; } } else { if (inb(RB)) { if (!(overT > 0)) rbPress(); return; } if (inb(GB)) { if (!(overT > 0)) gbPress(); return; } if (inb(TB)) { if (!(overT > 0)) tbPress(); return; } } } begin(); return; } if (paused) { { const q = pt(c, e, w, h); if (inCB(q)) { if (!(pT > 0)) padSet(!padOn); return; } } if (mode != 'c') { const q = pt(c, e, w, h); if (q.x >= GV.x && q.x <= GV.x + GV.w && q.y >= GV.y && q.y <= GV.y + GV.h) { giveUp(); return; } } setPause(false); return; } { const q = pt(c, e, w, h); if (padOn) { const k = padHit(q); if (k) { padP[e.pointerId] = k; try { c.setPointerCapture(e.pointerId); } catch(x) {} return; } } if (Math.hypot(q.x - PB.x, q.y - PB.y) < PB.r + 6) { setPause(true); return; } } touch = pt(c, e, w, h); try { c.setPointerCapture(e.pointerId); } catch(x) {} });
  c.addEventListener('pointermove', e => { if (e.pointerId in padP) { padP[e.pointerId] = padHit(pt(c, e, w, h)); return; } if (touch) touch = pt(c, e, w, h); });
  const tup = e => { if (e && e.pointerId in padP) { delete padP[e.pointerId]; return; } touch = null; }; c.addEventListener('pointerup', tup); c.addEventListener('pointercancel', tup);
  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && lives==1, boss: false})); t += dt; if (rNote > 0) rNote -= dt; if (gNote > 0) gNote -= dt; if (tNote > 0) tNote -= dt; if (pT > 0) pT -= dt; if (st != 'play' || paused) { for (const id in padP) delete padP[id]; }
    const hold = paused || cntT > 0; if (st == 'play' && !paused && cntT > 0) cntT -= dt;
    if (st == 'play' && mode == 'r' && !hold) rushStep(dt);
    if (st == 'play' && mode == 'g' && !hold) huntStep(dt);
    if (st == 'play' && mode == 't' && !hold) gateStep(dt);
    if (st == 'play' && mode == 'c' && !hold) { let turn = (keys.ArrowLeft||keys.a||padHas('l') ? -1 : 0) + (keys.ArrowRight||keys.d||padHas('r') ? 1 : 0), thrust = keys.ArrowUp||keys.w||padHas('t'), fire = keys[' ']||padHas('f');
      if (touch) { const want = Math.atan2(touch.y - ship.y, touch.x - ship.x); let d = want - ship.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; turn = Math.max(-1, Math.min(1, d*3)); fire = true; thrust = Math.hypot(touch.x-ship.x, touch.y-ship.y) > 110; }
      thrustOn = !!thrust;
      ship.a += turn*4.2*dt; if (thrust) { ship.vx += Math.cos(ship.a)*260*dt; ship.vy += Math.sin(ship.a)*260*dt; if (!low() && Math.random() < .6) parts.push({x:ship.x - Math.cos(ship.a)*12, y:ship.y - Math.sin(ship.a)*12, vx:-Math.cos(ship.a)*80+(Math.random()-.5)*40, vy:-Math.sin(ship.a)*80+(Math.random()-.5)*40, t:.3, col:'#FF8A3C'}); }
      ship.vx *= Math.pow(.5, dt); ship.vy *= Math.pow(.5, dt); ship.x = (ship.x + ship.vx*dt + w) % w; ship.y = (ship.y + ship.vy*dt + h) % h;
      cool -= dt; inv = Math.max(0, inv - dt); if (fire && cool <= 0) { cool = .2 * (1 - .1*A.U('rapid')); shots.push({x:ship.x + Math.cos(ship.a)*14, y:ship.y + Math.sin(ship.a)*14, vx:Math.cos(ship.a)*460 + ship.vx, vy:Math.sin(ship.a)*460 + ship.vy, t:.95}); A.tone(880,.03,'square',.02); }
      for (const s of shots) { s.x = (s.x + s.vx*dt + w) % w; s.y = (s.y + s.vy*dt + h) % h; s.t -= dt; }
      for (const r of rocks) { r.x = (r.x + r.vx*dt + w) % w; r.y = (r.y + r.vy*dt + h) % h; r.rot += r.vr*dt; }
      for (const s of shots) for (const r of rocks) if (!r.dead && s.t > 0 && Math.hypot(s.x-r.x, s.y-r.y) < r.r) { s.t = 0; r.dead = 1; score += [0,100,50,20][r.s]; api.score(score); boom(r.x, r.y, RCOL[r.s], 12); A.tone([0,300,220,160][r.s],.08,'square',.04); onBreak(r, [0,100,50,20][r.s]); if (r.s > 1) { addRock(r.x, r.y, r.s-1); addRock(r.x, r.y, r.s-1); } }
      rocks = rocks.filter(r => !r.dead); shots = shots.filter(s => s.t > 0);
      if (inv <= 0 && !A.immortal) for (const r of rocks) if (Math.hypot(ship.x-r.x, ship.y-r.y) < r.r + 9) { lives--; onLost(); boom(ship.x, ship.y, '#6FB6D9', 30); A.sfx('bad'); inv = 2.5; ship.x = w/2; ship.y = h/2; ship.vx = ship.vy = 0; if (lives <= 0) { st = 'quiz'; learn2(host, api, 'SHIP LOST! ANSWER FOR ONE MORE SHIP', () => { lives = 1; inv = 3; st = 'play'; }, () => { st = 'over'; A.sfx('over'); endRun(); stat(api,'cometWave',wave,'max'); api.over(score); }); } break; }
      if (!rocks.length) { score += 250*wave; api.score(score); A.sfx('win'); onWave(wave, 250*wave); spawnWave(); track(); inv = 1.5 + 2*A.U('shield'); } }
    for (const q of parts) { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; } parts = parts.filter(q => q.t > 0);
    fxStep(dt); draw(); });
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 38z: the snapshot gained this game's two counters (comets broken, ships lost); an old one without them loads with zeros
  // 41k: a waiting save is handed back as it was until it is continued; a save that fails the check is never used and never thrown away
  const okSnap = o => { const f = Number.isFinite; try { return !!o && o.v == 1 && !!o.ship && [o.ship.x, o.ship.y, o.ship.vx, o.ship.vy, o.ship.a].every(f) && Array.isArray(o.rocks) && o.rocks.every(r => r && [r.x, r.y, r.vx, r.vy, r.r, r.rot, r.vr].every(f) && (r.s == 1 || r.s == 2 || r.s == 3) && Array.isArray(r.pts) && r.pts.length > 2 && r.pts.every(f)) && Array.isArray(o.shots) && o.shots.every(s => s && [s.x, s.y, s.vx, s.vy, s.t].every(f)) && [o.score, o.lives, o.wave, o.inv].every(f) && o.score >= 0 && o.lives >= 0 && o.wave >= 1; } catch(e) { return false; } };
  const snapFn = () => { if (mode != 'c') return badSnap || null; if (st == 'play' || st == 'quiz') return {v:1, ship, rocks, shots, score, lives, wave, inv, brk, lost}; if (__skip && keep) return keep; return badSnap || null; };
  api.snap && api.snap(snapFn);
  { const R00 = api.resume; if (R00 != null && !okSnap(R00)) { badSnap = R00; console.warn('[save] comets: a saved game could not be read; it is kept as it is'); } const R0 = badSnap ? null : R00; if (R0 && R0.v == 1) { try { keep = R0; ({ship, rocks, shots, score, lives, wave, inv} = JSON.parse(JSON.stringify(R0))); parts = []; api.score(score); __skip = true; st = 'ready'; resumed = true; const n0 = k => Math.max(0, Math.floor(+R0[k] || 0)); brk = n0('brk'); lost = n0('lost'); } catch(e) { console.error('[save] comets resume failed', e); } } }
  A._dbg = A._dbg || {}; A._dbg.comets = { gp: () => ({st, score, lives, wave, inv, brk, lost, ship:ship && {x:ship.x, y:ship.y, a:ship.a, vx:ship.vx, vy:ship.vy}, rocks:rocks ? rocks.map(r => [Math.round(r.x), Math.round(r.y), r.s]) : [], shots:shots ? shots.length : 0, parts:parts.length, pops:pops.map(q => q.txt), helpOpen, HB, rec:REC, recBad, look:skNow(), newSk, newBest, overT, ban:banT > 0 ? banTxt : '', shT, resumed, finger:touch && {x:touch.x, y:touch.y}, thrust:thrustOn, isTouch:TOUCH, mode, paused, cntT, rs, rT, rEl, rBrk, rCap, spT, shdT, caps:caps.map(cp => [Math.round(cp.x), Math.round(cp.y), cp.k, cp.life]), gifts:rocks ? rocks.filter(r => r.gift).length : 0, RB, PB, GB, BK, rbShown:rbShown(), rushOpen:rushOpen(), huntOpen:huntOpen(), hT, hN, hHits, hMed, hNew, hSp, gNote, giant:giant && {x:giant.x, y:giant.y, vx:giant.vx, vy:giant.vy, hp:giant.hp, max:giant.max, r:giant.r, inn:giant.inn}, rings:rings.length, wreck:wreck.length, HUNT_T, HUNT_NEED, HMED, looks:SK.map(e => e.k + (skOpen(e) ? 1 : 0)).join(), rNew, rNote, skip:__skip, bad:!!badSnap, helpPage, wave2:wave, gEl, gI, gDone, gNew, gMed, gMs, gHit, tNote, TB, GATES, GMED, GATE_NEED, GATE_MAX, gateOpen:gateOpen(), MDS, md:MDS.map(e => mdOf(e)).join(''), mpts:mPts(), STAR_NEED, starOpen:starOpen(), starOn, newMd, newMdN, starNew, gave, GV, pT, banQ:banQ.slice(), gC, c2Open:c2Open(), c2New, GATES2, GS:GS(), padOn, pad:['l', 'r', 't', 'f'].filter(k => padHas(k)).join(''), PADB, CB, cbShown:cbShown(), coarse:COARSE, fire:cool, foc:(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.gp) || (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.sk) || ''}),
    giveUp: () => giveUp(), art: {medalTo, starPath, padArt}, pad: on => padSet(on), course: n => setCourse(n),
    gate: () => gateStart(), gMedOf: s2 => gMedOf(s2), tfmt: ms => tfmt(ms),
    hunt: () => huntStart(), medOf: n => medOf(n), blur: () => blur(), vis: () => onVis(), giantAt: (x, y, hp, vx, vy) => { if (!giant) newGiant(); giant.x = x; giant.y = y; giant.vx = vx || 0; giant.vy = vy || 0; giant.inn = true; if (hp != null) giant.hp = hp; },
    rush: () => rushStart(), back: () => backToClassic(), pause: on => setPause(on), snapNow: () => snapFn(), gift: (x, y) => { giftRock(); const r = rocks[rocks.length - 1]; r.x = x; r.y = y; r.vx = r.vy = 0; }, cap: (x, y, k) => { caps.push({x, y, vx:0, vy:0, k, life:9}); },
    help: pg => openHelp(pg), set: o => { if (o.rs != null) rs = o.rs; if (o.spT != null) spT = o.spT; if (o.shdT != null) shdT = o.shdT; if (o.rT != null) rT = o.rT; if (o.hT != null) hT = o.hT; if (o.gEl != null) gEl = o.gEl; if (o.gI != null) gI = o.gI; if (o.hN != null) hN = o.hN; if (o.hSp != null) hSp = o.hSp; if (o.gT != null) gT = o.gT; if (o.rSp != null) rSp = o.rSp; if (o.cntT != null) cntT = o.cntT; if (o.rec) { Object.assign(REC, o.rec); saveRec(); } if (o.lives != null) lives = o.lives; if (o.inv != null) inv = o.inv; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); } if (o.wave != null) wave = o.wave; if (o.quiet) MDS.forEach(e => { md0[e.k] = mdOf(e); }); if (o.pT != null) pT = o.pT; starOn = starNow(); },
    // put still comets on the sky ([x, y, size 1..3] each); an empty list clears the wave on the next frame
    rocks: list => { rocks = list.map(q => ({x:q[0], y:q[1], vx:0, vy:0, s:q[2], r:q[2]*14, rot:0, vr:0, pts:[.95, .8, 1, .85, 1.05, .9, .8, 1, .9, 1.05]})); },
    ship: (x, y, a) => { if (!ship) return; ship.x = x; ship.y = y; ship.a = a; ship.vx = ship.vy = 0; shots = []; } };
  return () => { offK(); offL(); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('keydown', helpKey, true); closeHelp(); saveRec(); try { delete A._dbg.comets; } catch(e) {} };
}});

// =====================================================================================================
// LUMBER JUMP — chop the tree from the left or right side; dodge the branches; don't run out of time.
// =====================================================================================================
A.register('lumber', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  // 39k (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:420px;height:540px;margin:0 auto'; wrap.dataset.gp = 'lj-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 420, 540); c.style.touchAction = 'none';
  let hats = 0; let st = 'ready', side = -1, logs = [], score = 0, time = 1, t = 0, chopT = 0, flying = [];
  // 41r (Games Polish, lap 2): Golden Grove (a second tree with its own score; it never reaches the arcade score, tickets or the save), a pause button, a checked save, the hop
  let mode = 'c', exs = [], gPts = 0, gNest = 0, gGold = 0, paused = false, badSnap = null, hopT = 0, hopFrom = 0, helpPage = 0, helpAt = 0, backDown = false, birds = [];
  const NEED_G = 40, NEED_F = 60;   // logs in one Lumber Jump game that open Golden Grove; grove points that earn the Autumn Plaid look
  // 43u (Games Polish, lap 3): Owl Hollow (mode 'h': a third tree, by night, with its own score; a knot log takes two chops, a dozing owl is best left asleep),
  // H and Enter keys, Tab on the card, falling leaves in the grove, fireflies in the hollow, thumb pads on touch. exs in the hollow: 4 knot, 5 cracked knot, 6 / 7 an owl on the left / right.
  let stunT = 0, kbFoc = false, cracks = 0;
  const NEED_H = 30, NEED_N = 50, STUN = .6;   // grove points in one game that open Owl Hollow; hollow points that earn the Night Watch look; seconds the lumberjack stands startled

  // ---- 39k (Games Polish, lap 1): drawn forest, tree and lumberjack, chop feel, helmet icons, records, looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2 - 72, y:h - 150, w:144, h:36}, GB = {x:w/2 - 96, y:h - 106, w:192, h:34}, GB2 = {x:w/2 - 150, y:h - 106, w:146, h:34}, OB = {x:w/2 + 4, y:h - 106, w:146, h:34}, PB = {x:w - 30, y:62, r:15};
  const GY = h - 60, TW = 70, tx = w/2 - TW/2, LH = 56;
  // records live on this device only (like wl-flappy-rec, wl-gems-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-lumber-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-lumber-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { REC[k] = rn(k) + 1; };
  // 45k (Games Polish, lap 4): medals for the two side trees (read from the best points players already have: no new record field), the Crown look (a gold medal on either side tree),
  // a rhythm count for quick chops (for show only: points stay as they were), Tab stays inside the card, H closes it.
  const GMED = [30, 60, 100], HMED = [25, 50, 90], MEDN = ['', 'Bronze', 'Silver', 'Gold'], MEDC = ['', '#C98A4A', '#C9CCD1', '#E0B84A'], RHY_MS = 400;
  const medOf = (v, L) => v >= L[2] ? 3 : v >= L[1] ? 2 : v >= L[0] ? 1 : 0, medG = () => medOf(rn('gb'), GMED), medH = () => medOf(rn('hb'), HMED), crownOpen = () => medG() >= 3 || medH() >= 3;
  let newMed = 0, rhy = 0, rhyBest = 0, lastChop = -1e9;
  const medUp = (m0, m1, c0) => { if (m1 <= m0) return; newMed = m1; say(MEDN[m1].toUpperCase() + ' MEDAL'); try { A.tone(784, .1, 'triangle', .05); A.tone(1047, .16, 'triangle', .05); } catch(e) {}
    if (!c0 && crownOpen()) { REC.sk = 'crown'; skin = 'crown'; newSk = 'Crown'; say('NEW LOOK: CROWN'); } saveRec(); };
  const medLine = (m, L) => (newMed ? 'New medal: ' + MEDN[newMed] + '. ' : m ? MEDN[m] + ' medal. ' : '') + (m >= 3 ? 'The best there is.' : MEDN[m + 1] + ' medal at ' + L[m] + ' points');
  const rhyNow = () => performance.now() - lastChop < RHY_MS ? rhy : 0;
  // 47g (Games Polish, lap 5): six medals read from the records players already have (no new record field for them), a Medals page (the card's fourth tab),
  // the Woodpile for 6 medal points (a switch: REC.wp 0 | 1), Give up on the pause screen of the two side trees (G), banners queue up to five.
  const MDS = [{k:'bs', n:'Top Chopper', d:'Most logs in one game', L:[30, 75, 150]}, {k:'lg', n:'Woodpile', d:'Logs chopped in all', L:[300, 1500, 6000]}, {k:'gb', n:'Grove Keeper', d:'Best Golden Grove points', L:GMED},
    {k:'hb', n:'Hollow Keeper', d:'Best Owl Hollow points', L:HMED}, {k:'gs', n:'Bird Friend', d:'Birds left safe', L:[10, 40, 150]}, {k:'ho', n:'Owl Friend', d:'Owls left dozing', L:[10, 40, 150]}], NEED_P = 6;
  const mdPts = () => MDS.reduce((a, m) => a + medOf(rn(m.k), m.L), 0), pileOpen = () => mdPts() >= NEED_P, pileOn = () => rn('wp') == 1 && pileOpen(), pileN = () => Math.min(15, 3 + Math.floor(score/6));
  // 49v (Games Polish, lap 6): the camp fire for 12 medal points (a switch: REC.cf 0 | 1), Give up asks twice (3 s), a best rhythm record (REC.rb), a note on the Medals page when the records cannot be read.
  const CAMP_NEED = 12, campOpen = () => mdPts() >= CAMP_NEED, campOn = () => rn('cf') == 1 && campOpen();
  let newCamp = false, arm = 0, rb0 = rn('rb');
  let mdT = MDS.map(m => medOf(rn(m.k), m.L)), newMds = [], newPile = false, gaveUp = false;   // old bests are never announced: only a step earned in play is
  const mdCheck = () => { const p0 = mdT.reduce((a, b) => a + b, 0); let any = false; MDS.forEach((m, i) => { const tr = medOf(rn(m.k), m.L); if (tr <= mdT[i]) return; mdT[i] = tr; any = true; const own = m.k == 'gb' || m.k == 'hb'; newMds.push({t:MEDN[tr] + ' medal: ' + m.n, own});
      if (!own) { say(MEDN[tr].toUpperCase() + ' MEDAL: ' + m.n.toUpperCase()); try { A.tone(784, .1, 'triangle', .05); A.tone(1047, .16, 'triangle', .05); } catch(e) {} } });
    if (!any) return; if (p0 < NEED_P && mdPts() >= NEED_P && rn('wp') != 1) { REC.wp = 1; newPile = true; say('NEW: THE WOODPILE'); } if (p0 < CAMP_NEED && mdPts() >= CAMP_NEED && rn('cf') != 1) { REC.cf = 1; newCamp = true; say('NEW: THE CAMP FIRE'); } saveRec(); };
  const newLine = sideTree => { const L = sideTree ? newMds.filter(x => !x.own) : newMds, a = L.length == 1 ? L[0].t : L.length ? L.length + ' new medals' : ''; const ex = (newPile ? ['the Woodpile'] : []).concat(newCamp ? ['the camp fire'] : []); return a || ex.length ? ['New: ' + a + (ex.length ? (a ? ', and ' : '') + ex.join(' and ') : '')] : []; };
  const rhyLine = () => rhyBest >= 5 ? ['Best rhythm: ' + rhyBest + (rhyBest > rb0 ? ' quick chops, a new best' : ' quick chops in a row')] : [];
  const canGive = () => mode != 'c' && st == 'ready' && __skip && paused;
  const giveUp = () => { if (!canGive() || overT > 0 || helpOpen) return false; if (arm <= 0) { arm = 3; return false; } arm = 0;   /* 49v: the first press only asks */ __skip = false; paused = false; st = 'over'; gaveUp = true; why = 'You stopped this game'; dazed = 0; stunT = 0; rhy = 0; overT = .7; saveRec(); return true; };   // the game is not counted; a best it already reached stays
  const SK = [{k:'plain', n:'Red Plaid', need:0}, {k:'green', n:'Forest Plaid', need:30}, {k:'hat', n:'Ranger Hat', need:75}, {k:'gold', n:'Gold Axe', need:150}, {k:'fall', n:'Autumn Plaid', grove:NEED_F}, {k:'night', n:'Night Watch', hollow:NEED_N}, {k:'crown', n:'Crown', crown:1}];   // looks, earned by the most logs chopped in one game
  const SKC = {plain:['#C9584A', '#7E2F2A', '#4F8A6A'], green:['#5E9A62', '#2F5B3C', '#C9584A'], hat:['#C98A4A', '#7C532B', '#8A6A3F'], gold:['#6FA8CF', '#3F6F96', '#E0B84A'], fall:['#D98A3F', '#8A4A22', '#B5532E'], night:['#3F5F8A', '#F6E3A1', '#2F3F5E'], crown:['#8A5A8A', '#F6D45A', '#E0B84A']};   // shirt, stripes, cap
  const skOpen = e => e.crown ? crownOpen() : e.hollow ? rn('hb') >= e.hollow : e.grove ? rn('gb') >= e.grove : rn('bs') >= e.need;
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  let skin = skNow(), helpOpen = false, helpEl = null, overT = 0, pops = [], parts = [], shT = 0, newSk = '', runSaves = 0, pb0 = rn('bs'), saidBest = false, ban = null, banQ = [], dazed = 0, dropT = 0, why = '', duskT = 0, nightT = 0, dbgHold = false;
  const pop = (x, y, txt, col) => { pops.push({x:Math.max(50, Math.min(w - 50, x)), y, txt, c:col || '#FBF7EE', t:.9}); if (pops.length > 10) pops.shift(); };
  const say = txt => { if (banQ.length < 5) banQ.push(txt); };
  const jx = () => side < 0 ? tx - 40 : tx + TW + 40;
  // the hooks the old rule lines call: they only count, draw and make sound
  const onChop = () => { inc('lg'); let got = null; if (!A.immortal) { const pb = rn('bs'); up('bs', score); for (const e of SK) if (e.need && score >= e.need && pb < e.need) got = e; mdCheck(); }
    if (!low()) { dropT = .07; const cx = side < 0 ? tx : tx + TW; for (let i = 0; i < 5; i++) parts.push({x:cx, y:GY - 18 - Math.random()*22, vx:side*(60 + Math.random()*150), vy:-60 - Math.random()*150, t:.45, c:i % 2 ? '#E8C98A' : '#B58350', r:2 + Math.random()*2.5}); }
    if (score % 25 == 0) { say(score + ' LOGS'); try { A.tone(660, .09, 'triangle', .05); } catch(e) {} saveRec(); }
    if (!A.immortal && pb0 > 0 && score > pb0 && !saidBest) { saidBest = true; say('NEW BEST'); }
    if (got) { REC.sk = got.k; skin = got.k; newSk = got.n; say('NEW LOOK: ' + got.n.toUpperCase()); saveRec(); } };
  const onHat = () => { runSaves++; inc('sv'); pop(jx(), GY - 104, 'HARD HAT! ' + hats + ' left', '#F6E3A1'); if (!low()) { shT = .2; parts.push({x:jx(), y:GY - 78, vx:side*150, vy:-260, t:.7, c:'#E8B83F', r:7}); } };
  const endRun = () => { overT = .7; dazed = 1; inc(mode == 'g' ? 'gg' : mode == 'h' ? 'hg' : 'g'); saveRec(); if (!low()) shT = .3; };
  // 41r: Golden Grove. sc() is the only way a score reaches the arcade, and only Lumber Jump uses it.
  const sc = v => { if (mode == 'c') api.score(v); };
  const groveOpen = () => rn('bs') >= NEED_G;
  const canSwitch = () => st != 'play' && st != 'quiz' && overT <= 0 && !__skip;
  const showGB = () => st != 'play' && st != 'quiz' && !__skip;
  const onChopG = x0 => { let add = 1; const cx = side < 0 ? tx : tx + TW;
    if (x0 == 1) { add = 3; time = 1; gGold++; inc('gd'); pop(w/2, GY - 118, 'GOLDEN LOG +3', '#F6D45A'); try { A.tone(988, .12, 'triangle', .05); } catch(e) {}
      if (!low()) for (let i = 0; i < 8; i++) parts.push({x:w/2 + (Math.random() - .5)*TW, y:GY - 30 - Math.random()*20, vx:(Math.random() - .5)*260, vy:-120 - Math.random()*180, t:.55, c:i % 2 ? '#F6D45A' : '#FBF7EE', r:2 + Math.random()*2}); }
    else if (x0 >= 2) { const ns = x0 == 2 ? -1 : 1, bx = (ns < 0 ? tx : tx + TW) + ns*18, safe = ns != side;
      if (safe) { add = 5; gNest++; inc('gs'); pop(bx, GY - 96, 'BIRD SAFE +5', '#CFE6F2'); try { A.tone(1175, .1, 'sine', .05); } catch(e) {} } else pop(bx, GY - 96, 'It flew off', '#FBF7EE');
      if (!low()) birds.push({x:bx, y:GY - LH*.45 - 9, vx:ns*(safe ? 30 : 170), vy:safe ? -210 : -150, d:ns, t:.9}); }
    gPts += add;
    if (!low()) { dropT = .07; for (let i = 0; i < 5; i++) parts.push({x:cx, y:GY - 18 - Math.random()*22, vx:side*(60 + Math.random()*150), vy:-60 - Math.random()*150, t:.45, c:i % 2 ? '#E8C98A' : '#B58350', r:2 + Math.random()*2.5}); }
    if (!A.immortal) { const pb = rn('gb'), m0 = medG(), c0 = crownOpen(); up('gb', gPts); medUp(m0, medG(), c0); mdCheck(); if (pb < NEED_F && gPts >= NEED_F) { REC.sk = 'fall'; skin = 'fall'; newSk = 'Autumn Plaid'; say('NEW LOOK: AUTUMN PLAID'); saveRec(); }
      if (pb0 > 0 && gPts > pb0 && !saidBest) { saidBest = true; say('NEW GROVE BEST'); } } };
  // 43u: Owl Hollow. A cut knot is 3 points, an owl left dozing 4; an owl chopped from its own side hoots and the lumberjack stands startled (it only costs time).
  const hollowOpen = () => rn('gb') >= NEED_H;
  const chips = cx => { if (!low()) { dropT = .07; for (let i = 0; i < 5; i++) parts.push({x:cx, y:GY - 18 - Math.random()*22, vx:side*(60 + Math.random()*150), vy:-60 - Math.random()*150, t:.45, c:i % 2 ? '#E8C98A' : '#B58350', r:2 + Math.random()*2.5}); } };
  const onCrack = () => { cracks++; pop(w/2, GY - 70, 'CRACK!', '#F6E3A1'); try { A.tone(150, .07, 'square', .05); } catch(e) {} if (!low()) { const cx = side < 0 ? tx : tx + TW; for (let i = 0; i < 4; i++) parts.push({x:cx, y:GY - 18 - Math.random()*22, vx:side*(60 + Math.random()*150), vy:-60 - Math.random()*150, t:.4, c:'#B58350', r:2 + Math.random()*2}); } };
  const onChopH = x0 => { let add = 1; const cx = side < 0 ? tx : tx + TW;
    if (x0 == 5) { add = 3; gGold++; inc('hk'); pop(w/2, GY - 118, 'KNOT CUT +3', '#F6E3A1'); try { A.tone(520, .1, 'triangle', .05); } catch(e) {} }
    else if (x0 >= 6) { const ns = x0 == 6 ? -1 : 1, bx = (ns < 0 ? tx : tx + TW) + ns*18, quiet = ns != side;
      if (quiet) { add = 4; gNest++; inc('ho'); pop(bx, GY - 96, 'SHH! +4', '#CFE0F6'); try { A.tone(784, .12, 'sine', .05); } catch(e) {} }
      else { stunT = STUN; pop(bx, GY - 96, 'HOO! It woke up', '#FBF7EE'); try { A.tone(330, .16, 'sine', .06); A.tone(262, .22, 'sine', .06); } catch(e) {} }
      if (!low()) birds.push({x:bx, y:GY - LH*.45 - 11, vx:ns*(quiet ? 40 : 150), vy:quiet ? -150 : -190, d:ns, t:.9, owl:1, wake:!quiet}); }
    gPts += add; chips(cx);
    if (!A.immortal) { const pb = rn('hb'), m0 = medH(), c0 = crownOpen(); up('hb', gPts); medUp(m0, medH(), c0); mdCheck(); if (pb < NEED_N && gPts >= NEED_N) { REC.sk = 'night'; skin = 'night'; newSk = 'Night Watch'; say('NEW LOOK: NIGHT WATCH'); saveRec(); }
      if (pb0 > 0 && gPts > pb0 && !saidBest) { saidBest = true; say('NEW HOLLOW BEST'); } } };
  const gen = () => mode == 'g' ? newLogG() : mode == 'h' ? newLogH() : newLog();
  const tree = () => { logs = [0,0,0]; exs = [0,0,0]; while (logs.length < 9) logs.push(gen()); };
  const swap = m => { arm = 0; newCamp = false; rb0 = rn('rb'); newMds = []; newPile = false; gaveUp = false; stunT = 0; newMed = 0; rhy = 0; rhyBest = 0; mode = m; st = 'ready'; paused = false; dazed = 0; why = ''; score = 0; gPts = 0; gNest = 0; gGold = 0; time = 1; side = -1; hats = 0; flying = []; pops = []; birds = []; ban = null; banQ = []; newSk = ''; runSaves = 0; tree(); };
  // both are refused in a game, during the quiz, in the 0.7 s of an end screen and while a paused or loaded game waits
  const groveStart = () => { if (!canSwitch() || !groveOpen() || mode == 'g') return false; closeHelp(); swap('g'); return true; };
  const groveBack = () => { if (!canSwitch() || mode == 'c') return false; closeHelp(); swap('c'); return true; };   // 43u: the way back from either side tree
  const hollowStart = () => { if (!canSwitch() || !hollowOpen() || mode == 'h') return false; closeHelp(); swap('h'); return true; };
  const gbPress = () => { if (mode != 'c') groveBack(); else if (groveOpen()) groveStart(); else openHelp(1); };
  const obPress = () => { if (mode != 'c') groveBack(); else if (hollowOpen()) hollowStart(); else openHelp(2); };
  const pause = () => { if (st != 'play') return false; arm = 0; rhy = 0; st = 'ready'; __skip = true; paused = true; overT = .35; return true; };
  const onBlur = () => { pause(); }, onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);

  // ---- the rules (unchanged) ----
  const newLog = () => { const prev = logs.length ? logs[logs.length-1] : 0; const r = Math.random(); return prev ? 0 : r < .35 ? -1 : r < .7 ? 1 : 0; };
  // Golden Grove's own tree: the same branch chances; a bare log may be golden (about 1 in 8) or carry a bird (about 1 in 9); the log above a bird is always bare
  const newLogG = () => { const pe = exs.length ? exs[exs.length-1] : 0, b = pe >= 2 ? 0 : newLog(); let x = 0; if (!b && pe < 2 && logs.length > 4) { const r = Math.random(); if (r < .12) x = 1; else if (r < .23) x = Math.random() < .5 ? 2 : 3; } exs.push(x); return b; };
  // 43u: Owl Hollow's own tree: the same branch chances; a bare log may be a knot (about 1 in 8) or have an owl beside it (about 1 in 9); the log above an owl is always bare
  const newLogH = () => { const pe = exs.length ? exs[exs.length-1] : 0, b = pe >= 6 ? 0 : newLog(); let x = 0; if (!b && pe < 6 && logs.length > 4) { const r = Math.random(); if (r < .12) x = 4; else if (r < .23) x = Math.random() < .5 ? 6 : 7; } exs.push(x); return b; };
  const reset = () => { arm = 0; if (__skip) { __skip = false; return; } newCamp = false; rb0 = rn('rb'); newMds = []; newPile = false; gaveUp = false; stunT = 0; newMed = 0; rhy = 0; rhyBest = 0; cracks = 0; tree(); score = 0; time = 1; side = -1; hats = A.U('helmet'); sc(0);
    runSaves = 0; newSk = ''; pb0 = rn(mode == 'g' ? 'gb' : mode == 'h' ? 'hb' : 'bs'); saidBest = false; ban = null; banQ = []; pops = []; flying = []; birds = []; gPts = 0; gNest = 0; gGold = 0; if (mode == 'c') badSnap = null; };
  const chop = s => { if (st == 'quiz' || helpOpen || overT > 0) return; if (st != 'play') { reset(); st = 'play'; paused = false; dazed = 0; why = ''; return; } if (stunT > 0) return;   // 43u: startled by an owl
    if (s != side && !low()) { hopFrom = jx(); hopT = .09; } side = s; if (logs[0] == side) return die();
    { const nw = performance.now(); rhy = nw - lastChop < RHY_MS ? rhy + 1 : 1; lastChop = nw; if (rhy > rhyBest) rhyBest = rhy; if (!A.immortal && rhy >= 5 && rhy > rn('rb')) REC.rb = rhy;   /* 49v: kept in the records (written when the game ends) */   // 45k: quick chops in a row (for show only)
      if (rhy >= 10 && rhy % 10 == 0) { pop(jx(), GY - 122, 'RHYTHM ' + rhy, '#CFE6F2'); try { A.tone(880, .06, 'sine', .04); } catch(e) {} } }
    if (mode == 'h' && exs[0] == 4) { exs[0] = 5; chopT = .1; time = Math.min(1, time + .06*(1 + .15*A.U('chop'))); onCrack(); return; }   // 43u: the first chop only cracks a knot log
    const x0 = mode != 'c' ? (exs.shift() || 0) : 0;
    flying.push({side, t:0, b:logs[0], x:x0}); logs.shift(); logs.push(gen()); chopT = .1; score++; sc(score); time = Math.min(1, time + .06*(1 + .15*A.U('chop'))); A.tone(240 + (score%5)*30, .05, 'square', .04); if (mode == 'g') onChopG(x0); else if (mode == 'h') onChopH(x0); else onChop();
    if (logs[0] == side) die(); };
  const die = () => { const late = time <= 0; rhy = 0; if (hats > 0) { hats--; A.sfx('bad'); logs[0] = 0; time = Math.max(time, .4); onHat(); return; }
    if (mode != 'c') { st = 'over'; dazed = 1; why = late ? 'The timer ran out' : 'Bonked by a branch'; A.sfx('over'); endRun(); return; }   // Golden Grove: no question, no arcade score, no tickets
    st = 'quiz'; dazed = 1; why = late ? 'The timer ran out' : 'Bonked by a branch';
    learn2(host, api, 'BONK! ANSWER TO KEEP CHOPPING', () => { logs[0] = 0; time = Math.max(time, .5); st = 'play'; dazed = 0; }, () => { st = 'over'; A.sfx('over'); stat(api,'lumberBest',score,'max'); endRun(); api.over(score); }); };
  // keys: a held key is one chop and never starts a game; capital letters work (Caps Lock)
  const offK = A.keys(e => { if (e.repeat) return;
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { if (st != 'play' && st != 'quiz' && overT <= 0 && !helpOpen) openHelp(mode == 'g' ? 1 : mode == 'h' ? 2 : 0, 0, true); return; }   // 43u: H opens the card (never in a game)
    if (e.key == 'Enter' && st == 'play') { pause(); return; }   // 43u: Enter pauses
    if ((e.key == 'g' || e.key == 'G') && !e.ctrlKey && !e.metaKey && !e.altKey) { giveUp(); return; }   // 47g: G gives up a paused side-tree game (never Lumber Jump itself)
    if (e.key == 'ArrowLeft' || e.key == 'a' || e.key == 'A') chop(-1); else if (e.key == 'ArrowRight' || e.key == 'd' || e.key == 'D') chop(1); else if ((e.key == ' ' || e.key == 'Enter') && st != 'play' && st != 'quiz') chop(side); });
  const inB = (q, b) => q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  const md = e => { if (helpOpen) return; const q = pt(c, e, w, h);
    if (st == 'play') { if (Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 7) { pause(); return; } }
    else if (st != 'quiz') { if (inB(q, HB)) { if (overT <= 0) openHelp(0); return; } if (canGive() && inB(q, GB)) { giveUp(); return; } if (showGB() && mode != 'c' && inB(q, GB)) { if (overT <= 0) gbPress(); return; } if (showGB() && mode == 'c' && inB(q, GB2)) { if (overT <= 0) gbPress(); return; } if (showGB() && mode == 'c' && inB(q, OB)) { if (overT <= 0) obPress(); return; } }
    chop(q.x < w/2 ? -1 : 1); };
  c.addEventListener('pointerdown', md);

  // ---- drawing ----
  const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), ch = s => Math.round(((pa>>s)&255) + (((pb>>s)&255) - ((pa>>s)&255))*k); return '#' + ((1<<24) | (ch(16)<<16) | (ch(8)<<8) | ch(0)).toString(16).slice(1); };
  const starAt = (q, x, y, R) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? R*.45 : R; q.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } q.closePath(); };
  const helmetAt = (q, x, y, s) => { q.save(); q.translate(x, y); q.scale(s, s); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2; q.fillStyle = '#E8B83F'; q.beginPath(); q.arc(0, 2, 9, Math.PI, 0); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#F6E3A1'; rr(q, -12, 1, 24, 5, 2.5); q.fill(); q.stroke(); q.lineWidth = 1.6; q.beginPath(); q.moveTo(0, -7); q.lineTo(0, 1); q.stroke(); q.restore(); };
  // the lumberjack, drawn with the feet at 0,0, facing right (the card uses it too). swing: 0 axe up, 1 axe in the wood. mood 1 = bonked
  const jackAt = (q, sk, swing, mood) => { const [shirt, stripe, cap] = SKC[sk] || SKC.plain; q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5;
    q.fillStyle = '#5A4630'; rr(q, -13, -7, 12, 7, 3); q.fill(); q.stroke(); rr(q, 1, -7, 13, 7, 3); q.fill(); q.stroke();
    q.fillStyle = '#4F6F9A'; q.beginPath(); q.rect(-11, -23, 9, 17); q.fill(); q.stroke(); q.beginPath(); q.rect(2, -23, 9, 17); q.fill(); q.stroke();
    q.fillStyle = shirt; rr(q, -13, -51, 26, 30, 6); q.fill(); q.save(); q.clip(); q.strokeStyle = stripe; q.lineWidth = 2.4; q.beginPath(); q.moveTo(-14, -42); q.lineTo(14, -42); q.moveTo(-14, -32); q.lineTo(14, -32); q.moveTo(-5, -52); q.lineTo(-5, -20); q.moveTo(5, -52); q.lineTo(5, -20); q.stroke(); q.restore();
    q.strokeStyle = INK; q.lineWidth = 2.5; rr(q, -13, -51, 26, 30, 6); q.stroke();
    q.fillStyle = '#F0C9A0'; q.beginPath(); q.arc(0, -62, 11, 0, 7); q.fill(); q.stroke();
    q.fillStyle = '#7A4E2C'; q.beginPath(); q.arc(0, -60, 11, .12, Math.PI - .12); q.closePath(); q.fill(); q.lineWidth = 2; q.stroke();
    if (mood) { q.lineWidth = 2; q.beginPath(); q.moveTo(1.5, -68); q.lineTo(6.5, -63); q.moveTo(6.5, -68); q.lineTo(1.5, -63); q.stroke(); }
    else { q.fillStyle = INK; q.beginPath(); q.arc(4.5, -65, 1.9, 0, 7); q.fill(); }
    q.lineWidth = 2.2;
    if (sk == 'crown') { q.fillStyle = cap; q.beginPath(); q.moveTo(-11, -70); q.lineTo(-12.5, -85); q.lineTo(-6, -78); q.lineTo(0, -88); q.lineTo(6, -78); q.lineTo(12.5, -85); q.lineTo(11, -70); q.closePath(); q.fill(); q.stroke();
      q.fillStyle = '#F6E3A1'; rr(q, -12, -73.5, 24, 5, 2.5); q.fill(); q.stroke(); q.fillStyle = '#C9584A'; q.lineWidth = 1.3; q.beginPath(); q.arc(0, -78.5, 2.3, 0, 7); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    else if (sk == 'hat') { q.fillStyle = cap; rr(q, -8, -86, 16, 15, 4); q.fill(); q.stroke(); q.beginPath(); q.ellipse(0, -71, 18, 4, 0, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#5A4630'; q.fillRect(-7, -76, 14, 3); }
    else { q.fillStyle = cap; q.beginPath(); q.arc(0, -66, 11.5, Math.PI, 0); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; rr(q, -12.5, -69, 25, 5, 2.5); q.fill(); q.stroke();
      if (sk == 'gold') { q.fillStyle = '#FBF7EE'; q.lineWidth = 1.2; starAt(q, 0, -79, 5.5); q.fill(); q.stroke(); } else { q.fillStyle = cap; q.beginPath(); q.arc(0, -79, 3.2, 0, 7); q.fill(); q.stroke(); }
      if (sk == 'night') { q.fillStyle = '#F6E3A1'; q.lineWidth = 1.8; q.beginPath(); q.arc(8.5, -72.5, 3.6, 0, 7); q.fill(); q.stroke(); q.lineWidth = 2.2; } }
    q.save(); q.translate(11, -42); q.rotate(swing > 0 ? .32 : -1.05); q.lineWidth = 2.2; q.fillStyle = '#9A6A3A'; rr(q, 0, -2.5, 34, 5, 2); q.fill(); q.stroke();
    q.fillStyle = (sk == 'gold' || sk == 'crown') ? '#E0B84A' : '#C9CCD1'; q.beginPath(); q.moveTo(27, -11); q.lineTo(41, -7); q.lineTo(41, 9); q.lineTo(27, 6); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#F0C9A0'; q.beginPath(); q.arc(3, 0, 4.2, 0, 7); q.fill(); q.stroke(); q.restore(); };
  const pine = (x, base, hh, col, ink) => { const wd = hh*.42; g.fillStyle = col; g.beginPath(); g.moveTo(x, base - hh); g.lineTo(x + wd*.55, base - hh*.55); g.lineTo(x + wd*.3, base - hh*.55); g.lineTo(x + wd*.8, base - hh*.2); g.lineTo(x + wd*.45, base - hh*.2); g.lineTo(x + wd, base + 4); g.lineTo(x - wd, base + 4); g.lineTo(x - wd*.45, base - hh*.2); g.lineTo(x - wd*.8, base - hh*.2); g.lineTo(x - wd*.3, base - hh*.55); g.lineTo(x - wd*.55, base - hh*.55); g.closePath(); g.fill(); if (ink) { g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); } };
  const branch = (b, y) => { const x0 = b < 0 ? tx - 84 : tx + TW - 4, lx = b < 0 ? x0 + 8 : x0 + 80, ly = y + LH*.3 + 7;
    g.fillStyle = INK; rr(g, x0 - 2.5, y + LH*.3 - 2.5, 93, 19, 8); g.fill(); g.fillStyle = '#7C532B'; rr(g, x0, y + LH*.3, 88, 14, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, x0 + 6, y + LH*.3 + 2, 76, 3, 1.5); g.fill();
    const blob = o => { [[0, 0, 15], [-b*13, -9, 11], [-b*14, 8, 10]].forEach(q => { g.beginPath(); g.arc(lx + q[0], ly + q[1], q[2] + o, 0, 7); g.fill(); }); };
    g.fillStyle = INK; blob(2.5); g.fillStyle = mode == 'g' ? '#D98A3F' : mode == 'h' ? '#3F7A78' : '#5E9A62'; blob(0); g.fillStyle = mode == 'g' ? '#EDB85C' : mode == 'h' ? '#6FA8A0' : '#7DB878'; g.beginPath(); g.arc(lx - 3, ly - 5, 5, 0, 7); g.fill(); };
  // 41r: a small bird (Golden Grove), drawn facing right; d flips it
  const birdAt = (q, x, y, d, flap) => { q.save(); q.translate(x, y); q.scale(d, 1); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2;
    q.fillStyle = '#E8A05A'; q.beginPath(); q.moveTo(7, -3); q.lineTo(14, 0); q.lineTo(7, 3); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#6FA8CF'; q.beginPath(); q.arc(0, 0, 8.5, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(1.5, 2.5, 4.6, .1, Math.PI - .1); q.fill();
    q.fillStyle = '#3F6F96'; q.lineWidth = 1.5; q.beginPath(); q.ellipse(-3.5, flap ? -6 : 1, 5.5, 3.2, flap ? -.9 : .35, 0, 7); q.fill(); q.stroke();
    q.fillStyle = INK; q.beginPath(); q.arc(4, -2.6, 1.4, 0, 7); q.fill(); q.restore(); };
  const goldTo = (q, x, y, W, H) => { q.fillStyle = '#E0B84A'; q.fillRect(x, y, W, H); q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(x + W*.09, y, W*.13, H); q.fillStyle = 'rgba(0,0,0,.13)'; q.fillRect(x + W*.77, y, W*.23, H);
    q.strokeStyle = INK; q.lineWidth = 2; q.lineCap = 'butt'; q.beginPath(); q.moveTo(x, y + 1); q.lineTo(x + W, y + 1); q.moveTo(x, y + H - 1); q.lineTo(x + W, y + H - 1); q.stroke();
    q.fillStyle = '#FBF7EE'; q.lineWidth = 1.5; q.lineJoin = 'round'; starAt(q, x + W/2, y + H/2, Math.min(W, H)*.2); q.fill(); q.stroke(); };
  // 43u: a small owl (Owl Hollow), eyes shut unless awake; flap spreads the wings
  const owlAt = (q, x, y, d, awake, flap) => { q.save(); q.translate(x, y); q.scale(d, 1); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2;
    if (flap) { q.fillStyle = '#6E5238'; [-1, 1].forEach(k => { q.beginPath(); q.ellipse(k*11, -4, 7, 3.6, k*-.7, 0, 7); q.fill(); q.stroke(); }); }
    q.fillStyle = '#8A6A4A'; [-1, 1].forEach(k => { q.beginPath(); q.moveTo(k*8.6, -5); q.lineTo(k*9, -12.5); q.lineTo(k*3.5, -10); q.closePath(); q.fill(); q.stroke(); });
    q.beginPath(); q.ellipse(0, 0, 9.5, 11, 0, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#EAD9B8'; q.beginPath(); q.ellipse(0, 4.5, 5.6, 5.6, 0, 0, 7); q.fill();
    q.strokeStyle = '#8A6A4A'; q.lineWidth = 1.3; q.beginPath(); q.moveTo(-2.5, 4); q.lineTo(0, 5.8); q.lineTo(2.5, 4); q.moveTo(-2.5, 7); q.lineTo(0, 8.8); q.lineTo(2.5, 7); q.stroke(); q.strokeStyle = INK;
    if (awake) { [-1, 1].forEach(k => { q.fillStyle = '#F6E3A1'; q.lineWidth = 1.5; q.beginPath(); q.arc(k*4, -3.5, 3.5, 0, 7); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(k*4, -3.5, 1.5, 0, 7); q.fill(); }); }
    else { q.lineWidth = 1.7; q.beginPath(); q.arc(-4, -4.5, 2.8, .25, Math.PI - .25); q.stroke(); q.beginPath(); q.arc(4, -4.5, 2.8, .25, Math.PI - .25); q.stroke(); }
    q.fillStyle = '#E8A05A'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-1.9, -1); q.lineTo(1.9, -1); q.lineTo(0, 2.2); q.closePath(); q.fill(); q.stroke(); q.restore(); };
  // 43u: a knot log: darker wood with two knots; cracked after the first chop
  const knotTo = (q, x, y, W, H, cr) => { q.fillStyle = '#7C532B'; q.fillRect(x, y, W, H); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(x + W*.09, y, W*.13, H); q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(x + W*.77, y, W*.23, H);
    q.strokeStyle = INK; q.lineWidth = 2; q.lineCap = 'butt'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(x, y + 1); q.lineTo(x + W, y + 1); q.moveTo(x, y + H - 1); q.lineTo(x + W, y + H - 1); q.stroke();
    [[.3, .34, .15], [.7, .68, .12]].forEach(k => { q.fillStyle = '#4E3118'; q.beginPath(); q.ellipse(x + W*k[0], y + H*k[1], W*k[2], H*k[2]*.9, 0, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#A5743F'; q.beginPath(); q.ellipse(x + W*k[0], y + H*k[1], W*k[2]*.42, H*k[2]*.38, 0, 0, 7); q.fill(); });
    if (cr) { const zz = [[.52, 0], [.43, .22], [.56, .42], [.45, .62], [.55, .82], [.48, 1]]; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 5; q.beginPath(); zz.forEach((k, i) => i ? q.lineTo(x + W*k[0], y + H*k[1]) : q.moveTo(x + W*k[0], y + H*k[1])); q.stroke(); q.strokeStyle = '#E8C98A'; q.lineWidth = 1.8; q.stroke(); } };
  const perch = (x, y) => { const ns = (x == 2 || x == 6) ? -1 : 1, e = ns < 0 ? tx : tx + TW, py = y + LH*.55; if (x >= 6) { g.fillStyle = INK; rr(g, ns < 0 ? e - 31 : e - 3, py - 2.5, 34, 10, 5); g.fill(); g.fillStyle = '#7C532B'; rr(g, ns < 0 ? e - 28.5 : e - 1, py, 29.5, 5, 2.5); g.fill(); owlAt(g, e + ns*18, py - 11, ns, 0, 0); return; } g.fillStyle = INK; rr(g, ns < 0 ? e - 31 : e - 3, py - 2.5, 34, 10, 5); g.fill(); g.fillStyle = '#7C532B'; rr(g, ns < 0 ? e - 28.5 : e - 1, py, 29.5, 5, 2.5); g.fill(); birdAt(g, e + ns*18, py - 9, ns, 0); };
  // 45k: a medal on a red ribbon (tier 1 bronze, 2 silver, 3 gold; 0 = a dashed empty place)
  const medalTo = (q, x, y, r, tier) => { q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK;
    if (!tier) { q.globalAlpha = .55; q.lineWidth = Math.max(1.2, r*.17); q.setLineDash([r*.5, r*.42]); q.beginPath(); q.arc(x, y, r, 0, 7); q.stroke(); q.restore(); return; }
    q.lineWidth = Math.max(1.3, r*.19); q.fillStyle = '#C9584A'; [-1, 1].forEach(k => { q.beginPath(); q.moveTo(x + k*r*.95, y - r*1.85); q.lineTo(x + k*r*.25, y - r*1.85); q.lineTo(x - k*r*.3, y - r*.55); q.lineTo(x + k*r*.4, y - r*.55); q.closePath(); q.fill(); q.stroke(); });
    q.fillStyle = MEDC[tier]; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.3)'; q.beginPath(); q.arc(x - r*.28, y - r*.3, r*.4, 0, 7); q.fill();
    q.fillStyle = '#FBF7EE'; q.lineWidth = Math.max(1, r*.12); starAt(q, x, y + r*.04, r*.56); q.fill(); q.stroke(); q.restore(); };
  // 47g: the Woodpile: log ends in a pyramid (5, 4, 3, 2, 1), filled from the bottom left
  const pileTo = (q, cx, by, n, r) => { q.save(); q.lineJoin = 'round'; let k = 0; for (let j = 0; j < 5 && k < n; j++) for (let i = 0; i < 5 - j && k < n; i++, k++) { const x = cx + (i - (4 - j)/2)*r*2, y = by - r - j*r*1.74;
      q.strokeStyle = INK; q.lineWidth = Math.max(1.4, r*.26); q.fillStyle = (i + j) % 2 ? '#D9B27A' : '#E8C98A'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.stroke();
      q.strokeStyle = '#B58350'; q.lineWidth = Math.max(1, r*.15); q.beginPath(); q.arc(x, y, r*.52, 0, 7); q.stroke(); q.fillStyle = '#8A5A30'; q.beginPath(); q.arc(x, y, r*.16, 0, 7); q.fill(); } q.restore(); };
  // 49v: the camp fire: crossed logs, a flame (k is its height), four stones in front; glow 0..1 puts a soft light around it
  const fireTo = (q, x, by, s, now, k, glow) => { q.save(); q.translate(x, by); q.scale(s, s); q.lineJoin = 'round'; q.lineCap = 'round'; const sw = now ? Math.sin(now*7)*2.2 : 0, hh = k*(now ? 1 + .07*Math.sin(now*11) : 1);
    if (glow > 0) { q.fillStyle = 'rgba(246,212,90,' + (.1*glow).toFixed(3) + ')'; q.beginPath(); q.arc(0, -14, 46, 0, 7); q.fill(); q.fillStyle = 'rgba(246,212,90,' + (.14*glow).toFixed(3) + ')'; q.beginPath(); q.arc(0, -14, 28, 0, 7); q.fill(); }
    q.strokeStyle = INK; q.lineWidth = 2.2; [-1, 1].forEach(d => { q.save(); q.translate(0, -6); q.rotate(d*.33); q.fillStyle = d < 0 ? '#7C532B' : '#8A5A30'; rr(q, -15, -3.5, 30, 7, 3); q.fill(); q.stroke(); q.restore(); });
    const fl = (W, H, col, ink) => { q.fillStyle = col; q.beginPath(); q.moveTo(sw*H/34, -6 - H); q.bezierCurveTo(W*.8, -6 - H*.62, W*1.05, -6 - H*.3, W*.62, -7); q.quadraticCurveTo(0, -3, -W*.62, -7); q.bezierCurveTo(-W*1.05, -6 - H*.3, -W*.5, -6 - H*.58, sw*H/34, -6 - H); q.closePath(); q.fill(); if (ink) q.stroke(); };
    fl(12, 32*hh, '#E0733A', 1); fl(6.5, 18*hh, '#F6D45A', 0);
    q.lineWidth = 2; [[-15, 5.5], [-5.5, 6], [5, 5.5], [14.5, 6]].forEach((o, i) => { q.fillStyle = i % 2 ? '#B9B6A8' : '#9F9C90'; q.beginPath(); q.ellipse(o[0], -2.5, o[1], 4.2, 0, 0, 7); q.fill(); q.stroke(); });
    q.restore(); };
  const lockTo = (q, x, y) => { q.strokeStyle = INK; q.lineWidth = 2; q.lineJoin = 'round'; q.beginPath(); q.arc(x, y - 3, 4, Math.PI, 0); q.stroke(); q.fillStyle = '#C9A24A'; rr(q, x - 6, y - 3, 12, 9, 2); q.fill(); q.stroke(); };
  const seg = (y, i, x) => { if (x == 1) { goldTo(g, tx, y, TW, LH + 1); return; } if (x == 4 || x == 5) { knotTo(g, tx, y, TW, LH + 1, x == 5); return; } g.fillStyle = i % 2 ? '#A5743F' : '#9A6A3A'; g.fillRect(tx, y, TW, LH + 1); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(tx + 6, y, 9, LH + 1); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(tx + TW - 16, y, 16, LH + 1);
    g.strokeStyle = '#6E4622'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx + 24, y + 14); g.lineTo(tx + 33, y + 21); g.moveTo(tx + 40, y + 36); g.lineTo(tx + 47, y + 42); g.moveTo(tx + 4, y + LH); g.lineTo(tx + TW - 4, y + LH); g.stroke(); };
  const pill = (x, y, W, H, col) => { g.fillStyle = INK; rr(g, x - 2.5, y - 2.5, W + 5, H + 5, H/2 + 2.5); g.fill(); g.fillStyle = col; rr(g, x, y, W, H, H/2); g.fill(); };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(1,62,48,.8)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px ' + A.font; const y0 = h/2 - 90 - lines.length*11; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*23, w - 24));
    g.fillStyle = INK; rr(g, HB.x - 2.5, HB.y - 2.5, HB.w + 5, HB.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, 'How to play', w/2, HB.y + 23);
    if (showGB()) { const bt = (R, lab, fill, op, med) => { const cx = R.x + R.w/2 - (med ? 8 : 0); g.fillStyle = INK; rr(g, R.x - 2.5, R.y - 2.5, R.w + 5, R.h + 5, 19.5); g.fill(); g.fillStyle = fill; rr(g, R.x, R.y, R.w, R.h, 17); g.fill();
        g.fillStyle = op ? '#015640' : '#5E5A4E'; g.font = '700 15px ' + A.font; g.textAlign = 'center'; A.FT(g, lab, cx + (op ? 0 : 9), R.y + 22); if (!op) lockTo(g, cx - g.measureText(lab).width/2 - 5, R.y + 17); if (med) medalTo(g, R.x + R.w - 16, R.y + R.h/2 + 4, 7.5, med); };
      if (mode != 'c') bt(GB, 'Back to Lumber Jump', '#EDE9D8', true);
      else { bt(GB2, 'Golden Grove', groveOpen() ? '#F6D45A' : '#D9D4C0', groveOpen(), groveOpen() ? medG() : 0); bt(OB, 'Owl Hollow', hollowOpen() ? '#B9CDEE' : '#D9D4C0', hollowOpen(), hollowOpen() ? medH() : 0); } }
    if (canGive()) { g.globalAlpha = overT > 0 ? .55 : 1; g.fillStyle = INK; rr(g, GB.x - 2.5, GB.y - 2.5, GB.w + 5, GB.h + 5, 19.5); g.fill(); g.fillStyle = arm > 0 ? '#C9584A' : '#F2C9B8'; rr(g, GB.x, GB.y, GB.w, GB.h, 17); g.fill(); g.fillStyle = arm > 0 ? '#FBF7EE' : '#7E2F2A'; g.font = '700 15px ' + A.font; g.textAlign = 'center'; A.FT(g, arm > 0 ? (TOUCH ? 'Sure? Tap again' : 'Sure? Press G again') : TOUCH ? 'Give up' : 'Give up (G)', w/2, GB.y + 22, GB.w - 12); g.globalAlpha = 1; } };
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  // 41r: the card has two pages (How to play, Golden Grove). It ignores presses for its first 0.35 s, so the tap that opened it cannot press what it puts under the finger.
  const fresh = () => performance.now() - helpAt < 350;
  const openHelp = (pg, keepT, foc) => { if (helpOpen || st == 'play' || st == 'quiz') return; helpOpen = true; helpPage = pg == 3 ? 3 : pg == 2 ? 2 : pg ? 1 : 0; kbFoc = !!foc; if (!keepT) helpAt = performance.now(); backDown = false; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'lj-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:10px 13px;width:400px;max-height:530px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { kbFoc = false; e.stopPropagation(); }; helpEl.onpointerdown = e => { backDown = e.target == helpEl; }; helpEl.onclick = e => { if (e.target != helpEl || !backDown || fresh()) return; closeHelp(); };
    const go = (pg2, kb) => { if (fresh()) return; closeHelp(); openHelp(pg2, 1, kb); };
    const line = (hd, txt) => { const d = mk('div', 'font-size:13px;line-height:1.28;margin:0 0 4px'); d.append(mk('b', '', hd + ' '), document.createTextNode(txt)); card.appendChild(d); };
    const line2 = (hd, txt) => { const d = mk('div', 'font-size:12.5px;line-height:1.28;margin:7px 0 0'); d.append(mk('b', '', hd + ' '), document.createTextNode(txt)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:6px 0 3px', s));
    const tabs = mk('div', 'display:grid;grid-template-columns:1.12fr 1.22fr 1.05fr .78fr;gap:4px;margin:0 0 5px');
    ['How to play', 'Golden Grove', 'Owl Hollow', 'Medals'].forEach((n, i) => { const bt = mk('button', 'border:'+(helpPage == i ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(helpPage == i ? '#F6E3A1' : '#EDE9D8')+';padding:2px 1px;font-family:'+A.font+';font-weight:700;font-size:12px;white-space:nowrap;color:#015640;cursor:pointer', n); bt.dataset.gp = 'lj-tab' + i; bt.dataset.live = '1'; bt.onclick = e => { if (helpPage != i) go(i, e.detail === 0); }; tabs.appendChild(bt); });
    card.appendChild(tabs);
    // 45k: the three medals of a side tree, the ones not earned yet as dashed places
    const medRow = (L, have, key) => { const r = mk('div', 'display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:4px;align-items:center;margin:3px 0 0;font-size:11.5px;font-weight:700'); r.dataset.gp = key; r.dataset.medal = String(have); r.appendChild(mk('div', 'padding:0 3px 0 0', 'Medals'));
      L.forEach((v, i) => { const d = mk('div', 'display:flex;align-items:center;justify-content:center;gap:4px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px;white-space:nowrap;opacity:'+(have > i ? 1 : .75)); d.dataset.tier = String(i + 1); d.dataset.got = have > i ? '1' : '0';
        const pc = pic(18, 20, q => medalTo(q, 9, 13, 5.8, have > i ? i + 1 : 0)); pc.style.margin = '0'; d.append(pc, mk('span', '', MEDN[i + 1] + ' ' + v)); r.appendChild(d); }); card.appendChild(r); };
    const okBt = () => { const ok = mk('button', 'display:block;margin:8px auto 0;border:none;border-radius:999px;padding:6px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'lj-ok'; ok.dataset.live = '1'; ok.onclick = () => { if (!fresh()) closeHelp(); }; card.appendChild(ok); helpEl.appendChild(card); { const stl = mk('style'); stl.textContent = '[data-gp=lj-card] button:focus-visible{outline:3px solid #E0733A;outline-offset:1px}'; helpEl.appendChild(stl); } wrap.appendChild(helpEl);
      if (foc) { const el = card.querySelector(typeof foc == 'string' ? foc : '[data-gp=lj-tab' + helpPage + ']'); if (el) { try { el.focus(); } catch(e) {} } } };
    if (helpPage == 3) {   // 47g: Medals
      line('Medals.', 'Six medals with bronze, silver and gold steps, worked out from your records on this device: games you already played count.');
      const pts = mdPts(), bx = mk('div', 'display:grid;gap:3px;margin:4px 0 5px'); bx.dataset.gp = 'lj-mds'; bx.dataset.pts = String(pts);
      MDS.forEach(m => { const v = rn(m.k), tr = medOf(v, m.L), r = mk('div', 'display:grid;grid-template-columns:28px 1fr auto;gap:6px;align-items:center;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:9px;padding:1px 7px 1px 4px'); r.dataset.md = m.k; r.dataset.tier = String(tr);
        const pc = pic(26, 28, q => medalTo(q, 13, 17, 8.5, tr)), tx3 = mk('div', 'font-size:12.5px;line-height:1.2'); tx3.append(mk('b', '', m.n), mk('div', 'font-size:11.5px', m.d + ': ' + A.fmt(v)));
        const stp = mk('div', 'display:flex;gap:4px;font-size:11.5px;font-weight:700;white-space:nowrap'); m.L.forEach((lv, i) => { const c2 = mk('span', 'border:1.5px solid '+INK+';border-radius:7px;padding:0 5px;background:'+(tr > i ? MEDC[i + 1] : '#FBF7EE')+';color:'+INK+';opacity:'+(tr > i ? 1 : .6), A.fmt(lv)); c2.dataset.got = tr > i ? '1' : '0'; stp.appendChild(c2); });
        r.append(pc, tx3, stp); bx.appendChild(r); });
      card.appendChild(bx);
      const pl = mk('div', 'font-size:13px;font-weight:700;margin:0 0 4px;text-align:center', 'Medal points: ' + pts + ' of ' + MDS.length*3 + ' (bronze 1, silver 2, gold 3)'); pl.dataset.gp = 'lj-mpts'; card.appendChild(pl);
      if (recBad) { const nb = mk('div', 'font-size:12px;font-weight:700;margin:0 0 4px;text-align:center;color:#7E2F2A', 'Your records could not be read on this device, so nothing here is counted or changed.'); nb.dataset.gp = 'lj-recbad'; card.appendChild(nb); }
      // 49v: the two rewards side by side, each a picture with its switch under it
      const two = mk('div', 'display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;align-items:end;margin:2px 0 3px;text-align:center'), po = pileOpen(), on = pileOn(), co = campOpen(), cn = campOn();
      const sw = (key, nm, need, op, isOn, fld) => { const lf = need - pts, b2 = mk('button', 'display:block;margin:2px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:3px 10px;font-family:'+A.font+';font-weight:700;font-size:12.5px;white-space:nowrap;background:'+(!op ? '#D9D4C0' : isOn ? '#F6D45A' : '#EDE9D8')+';color:'+(op ? '#015640' : '#5E5A4E')+';cursor:'+(op ? 'pointer' : 'default'), !op ? nm + ': ' + lf + (lf == 1 ? ' more point' : ' more points') : isOn ? nm + ': on' : nm + ': off');
        b2.dataset.gp = key; b2.dataset.open = op ? '1' : '0'; b2.dataset.on = isOn ? '1' : '0'; if (op) b2.dataset.live = '1'; b2.onclick = ev => { if (fresh() || !op) return; REC[fld] = isOn ? 0 : 1; saveRec(); closeHelp(); openHelp(3, 1, ev.detail === 0 ? '[data-gp=' + key + ']' : 0); }; return b2; };
      const c1 = mk('div'), c2 = mk('div'), pp = pic(84, 38, q => { pileTo(q, 42, 37, po ? 12 : 9, 5.6); }), fp = pic(84, 38, q => { fireTo(q, 42, 38, .88, 0, 1, co ? 1 : 0); }); fp.dataset.gp = 'lj-fpic'; if (!co) fp.style.opacity = '.6';
      c1.append(pp, sw('lj-pile', 'Woodpile', NEED_P, po, on, 'wp')); c2.append(fp, sw('lj-camp', 'Camp fire', CAMP_NEED, co, cn, 'cf')); two.append(c1, c2); card.appendChild(two);
      line2('For show only.', 'The Woodpile at ' + NEED_P + ' medal points, the camp fire at ' + CAMP_NEED + '. The fire glows brighter by night.');
      line2('Give up.', 'A paused Golden Grove or Owl Hollow game has a Give up button' + (TOUCH ? '' : ' (or G)') + '. It asks twice. Your best stays.');
      okBt(); return; }
    if (helpPage == 2) {   // 43u: Owl Hollow
      line('Owl Hollow.', 'A third tree, by night. Chopping, branches, the timer and Hard Hats work just as in Lumber Jump.');
      const two = mk('div', 'display:grid;grid-template-columns:84px 1fr;gap:6px 8px;align-items:center;margin:6px 0');
      const tx2 = (hd, txt) => { const d = mk('div', 'font-size:13px;line-height:1.28'); d.append(mk('b', '', hd + ' '), document.createTextNode(txt)); return d; };
      const p1 = pic(84, 50, q => { q.fillStyle = INK; q.fillRect(19.5, 5.5, 45, 39); knotTo(q, 22, 8, 40, 34, 0); }); p1.dataset.gp = 'lj-hpic';
      const p2 = pic(84, 50, q => { q.fillStyle = INK; q.fillRect(5.5, 5.5, 35, 39); q.fillStyle = '#9A6A3A'; q.fillRect(8, 8, 30, 34); q.fillStyle = INK; rr(q, 35, 31.5, 34, 10, 5); q.fill(); q.fillStyle = '#7C532B'; rr(q, 37, 34, 29.5, 5, 2.5); q.fill(); owlAt(q, 57, 23, 1, 0, 0); });
      two.append(p1, tx2('A knot log', 'is hard wood. The first chop only cracks it, the second cuts it: 3 points. Both chops fill the timer.'), p2, tx2('An owl', 'dozes beside some logs. Chop that log from the other side and it glides off quietly: 4 points. From the owl\'s side it hoots: 1 point, and you stand startled for a moment. The log above an owl never has a branch.'));
      card.appendChild(two);
      line('Score.', 'Owl Hollow has its own best score. It gives no tickets, does not count for your Lumber Jump records and is not saved when you leave.');
      line('Looks.', 'Night Watch at ' + NEED_N + ' points. The Crown for a gold medal.');
      head('Owl Hollow records on this device');
      const gg = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); gg.dataset.gp = 'lj-hrec';
      [['Best points', 'hb'], ['Games', 'hg'], ['Knots cut', 'hk'], ['Quiet owls', 'ho']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.hrec = k; gg.appendChild(d); });
      card.appendChild(gg); medRow(HMED, medH(), 'lj-hmed');
      const op = hollowOpen(), wait = __skip, inH = mode == 'h';
      const note = mk('div', 'font-size:12.5px;font-weight:600;margin:8px 0 0;text-align:center', inH ? 'You are in Owl Hollow.' : !groveOpen() ? 'Locked. Open Golden Grove first, then reach ' + NEED_H + ' points there.' : !op ? 'Locked. Reach ' + NEED_H + ' points in one game of Golden Grove to open it. Your grove best so far: ' + A.fmt(rn('gb')) + '.' : wait ? 'Finish or continue your waiting game first.' : 'Open. Have fun!'); note.dataset.gp = 'lj-hnote'; card.appendChild(note);
      const can = inH ? !wait : op && !wait, sb = mk('button', 'display:block;margin:6px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:'+(can ? 'pointer' : 'default')+';background:'+(can ? '#B9CDEE' : '#D9D4C0')+';color:'+(can ? '#015640' : '#5E5A4E')+';opacity:'+(can ? 1 : .7), inH ? 'Back to Lumber Jump' : 'Play Owl Hollow'); sb.dataset.gp = 'lj-hstart'; sb.dataset.open = can ? '1' : '0'; sb.dataset.live = '1';
      sb.onclick = () => { if (fresh() || !can) return; if (inH) groveBack(); else hollowStart(); }; card.appendChild(sb);
      okBt(); return; }
    if (helpPage == 1) {
      line('Golden Grove.', 'A second tree, in autumn colours. The chopping, the branches, the timer and your Hard Hats work just as in Lumber Jump.');
      const two = mk('div', 'display:grid;grid-template-columns:84px 1fr;gap:6px 8px;align-items:center;margin:6px 0');
      const tx2 = (hd, txt) => { const d = mk('div', 'font-size:13px;line-height:1.28'); d.append(mk('b', '', hd + ' '), document.createTextNode(txt)); return d; };
      const p1 = pic(84, 50, q => { q.fillStyle = INK; q.fillRect(19.5, 5.5, 45, 39); goldTo(q, 22, 8, 40, 34); }); p1.dataset.gp = 'lj-gpic';
      const p2 = pic(84, 50, q => { q.fillStyle = INK; q.fillRect(5.5, 5.5, 35, 39); q.fillStyle = '#9A6A3A'; q.fillRect(8, 8, 30, 34); q.fillStyle = INK; rr(q, 35, 27.5, 32, 10, 5); q.fill(); q.fillStyle = '#7C532B'; rr(q, 37, 30, 27.5, 5, 2.5); q.fill(); birdAt(q, 56, 21, 1, 0); });
      two.append(p1, tx2('A golden log', 'fills the timer to the top and is worth 3 points.'), p2, tx2('A bird', 'sits beside some logs. Chop that log from the other side: the bird flutters off safely and you get 5 points. Chop it from the bird\'s side and it is 1 point as usual. The log above a bird never has a branch.'));
      card.appendChild(two);
      line('Score.', 'Golden Grove has its own best score. It gives no tickets and is not saved when you leave.');
      line('Looks.', 'Autumn Plaid at ' + NEED_F + ' points. The Crown for a gold medal.');
      head('Golden Grove records on this device');
      const gg = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); gg.dataset.gp = 'lj-grec';
      [['Best points', 'gb'], ['Games', 'gg'], ['Golden logs', 'gd'], ['Birds safe', 'gs']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.grec = k; gg.appendChild(d); });
      card.appendChild(gg); medRow(GMED, medG(), 'lj-gmed');
      const op = groveOpen(), wait = __skip, inG = mode == 'g';
      const note = mk('div', 'font-size:12.5px;font-weight:600;margin:4px 0 0;text-align:center', inG ? 'You are in Golden Grove.' : !op ? 'Locked. Chop ' + NEED_G + ' logs in one game of Lumber Jump to open it. Your most so far: ' + A.fmt(rn('bs')) + '.' : wait ? 'Finish or continue your waiting game first.' : 'Open. Have fun!'); note.dataset.gp = 'lj-gnote'; card.appendChild(note);
      const can = inG ? !wait : op && !wait, sb = mk('button', 'display:block;margin:6px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:'+(can ? 'pointer' : 'default')+';background:'+(can ? '#F6D45A' : '#D9D4C0')+';color:'+(can ? '#015640' : '#5E5A4E')+';opacity:'+(can ? 1 : .7), inG ? 'Back to Lumber Jump' : 'Play Golden Grove'); sb.dataset.gp = 'lj-gstart'; sb.dataset.open = can ? '1' : '0'; sb.dataset.live = '1';
      sb.onclick = () => { if (fresh() || !can) return; if (inG) groveBack(); else groveStart(); }; card.appendChild(sb);
      okBt(); return; }
    line('Chop.', (TOUCH ? 'Tap the left half of the screen to chop from the left, the right half to chop from the right.' : 'The left arrow or A chops from the left, the right arrow or D from the right. A click on either half works too.') + ' Every chop is one log and one point.');
    line('Branches.', 'The tree drops one log with every chop. A branch that comes down on your side bonks you. Look one log up and switch sides in time.');
    line('The timer.', 'The bar at the top runs down all the time, and faster the more logs you have. Every chop fills it a little. When it is empty the game is over.');
    line('Hard Hat.', 'An upgrade: each hat at the top left saves one bonk.');
    line('The sky and pause.', 'It turns to sunset after 40 logs and to night after 90. The round button under BEST, or Enter, pauses the game.');
    line('Rhythm.', rn('rb') >= 5 ? 'Quick chops in a row, just for show. Best: ' + A.fmt(rn('rb')) + '.' : 'Quick chops in a row count up, just for show.');
    head('Your records on this device');
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'lj-rec';
    [['Most logs', 'bs'], ['Logs chopped', 'lg'], ['Games', 'g'], ['Hard hat saves', 'sv']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Lumberjack (chop more logs in one game to earn more)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(' + SK.length + ',1fr);gap:3px'); const cur = skNow();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 0;font-family:'+A.font+';font-weight:700;font-size:9px;letter-spacing:-.3px;line-height:1.05;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0'; if (open) bt.dataset.live = '1';
      bt.append(pic(48, 64, q => { q.translate(16, 62); q.scale(.69, .69); jackAt(q, e.k, 0, 0); }), mk('div', 'min-height:19px;display:flex;align-items:center;justify-content:center', open ? e.n : e.crown ? 'Gold medal' : e.hollow ? 'Hollow ' + e.hollow : e.grove ? 'Grove ' + e.grove : e.need + ' logs')); if (open) bt.onclick = ev => { if (fresh()) return; REC.sk = e.k; skin = e.k; saveRec(); closeHelp(); openHelp(0, 1, ev.detail === 0 ? '[data-sk=' + e.k + ']' : 0); }; row.appendChild(bt); });
    card.appendChild(row);
    okBt(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key chops under it
  const helpKey = e => { if (!helpOpen) return;
    // 45k: Tab and Shift+Tab go round the card's own buttons (shut ones are skipped) and never leave it; H closes the card
    if (e.key == 'Tab') { kbFoc = true; e.preventDefault(); e.stopPropagation(); const L = helpEl ? [...helpEl.querySelectorAll('[data-live]')].filter(q => q.dataset.open != '0') : []; if (!L.length) return;
      let i = L.indexOf(document.activeElement); i = i < 0 ? (e.shiftKey ? L.length - 1 : 0) : (i + (e.shiftKey ? L.length - 1 : 1)) % L.length; try { L[i].focus(); } catch(x) {} return; }
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); if (!e.repeat && !fresh()) closeHelp(); return; }
    // 43u: Enter or Space press the card button reached with Tab (only then: after a mouse click they close the card as before)
    if ((e.key == 'Enter' || e.key == ' ') && kbFoc && helpEl && document.activeElement && helpEl.contains(document.activeElement) && document.activeElement.dataset.live) { e.stopPropagation(); return; }
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (/^(ArrowLeft|ArrowRight|a|d|A|D|h|H)$/.test(e.key)) e.stopPropagation(); };
  window.addEventListener('keydown', helpKey, true);
  const clouds = [0, 1, 2].map(i => ({x:40 + i*150, y:70 + (i*53) % 90, s:.7 + (i % 2)*.3}));
  const stars = [...Array(24)].map((_, i) => ({x:(i*73 + 31) % 412 + 4, y:(i*47 + 13) % 230 + 8, r:1 + (i % 3)*.5, p:i*1.7}));
  const fx = dt => { arm = Math.max(0, arm - dt); overT = Math.max(0, overT - dt); shT = Math.max(0, shT - dt); dropT = Math.max(0, dropT - dt); pops.forEach(q => { q.t -= dt; q.y -= 30*dt; }); pops = pops.filter(q => q.t > 0);
    parts.forEach(p => { p.t -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 700*dt; }); parts = parts.filter(p => p.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) ban = {txt:banQ.shift(), t:1.7};
    hopT = Math.max(0, hopT - dt); if (st == 'play') stunT = Math.max(0, stunT - dt); birds.forEach(q => { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; }); birds = birds.filter(q => q.t > 0);
    const d1 = (mode != 'c' || score >= 40) ? 1 : 0, d2 = (mode == 'h' || score >= 90) ? 1 : 0; duskT += Math.max(-dt*.5, Math.min(dt*.5, d1 - duskT)); nightT += Math.max(-dt*.5, Math.min(dt*.5, d2 - nightT)); };

  const offL = A.loop(dt => { t += dt; chopT = Math.max(0, chopT - dt);
    if (st == 'play' && !dbgHold) { time -= dt * (.14 + Math.min(.5, score*.004)) * (1 - .08*A.U('slow')); if (time <= 0) die(); }
    for (const f of flying) f.t += dt; flying = flying.filter(f => f.t < .6); fx(dt);
    const now = performance.now()/1000;
    g.save(); if (shT > 0 && !low()) g.translate((Math.random() - .5)*7*shT/.3, (Math.random() - .5)*7*shT/.3);
    // sky: day, sunset after 40 logs, night after 90
    const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, mix(mix('#7FC4DE', '#D98A6B', duskT), '#27314F', nightT)); sky.addColorStop(1, mix(mix('#DCEFEA', '#F6D9A8', duskT), '#6A6488', nightT)); g.fillStyle = sky; g.fillRect(-8, -8, w + 16, h + 16);
    if (nightT > 0) { stars.forEach(s => { g.globalAlpha = nightT*(.55 + .45*Math.sin(now*2 + s.p)); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }); g.globalAlpha = nightT; g.fillStyle = INK; g.beginPath(); g.arc(78, 130, 26.5, 0, 7); g.fill(); g.fillStyle = '#F4EBCB'; g.beginPath(); g.arc(78, 130, 24, 0, 7); g.fill(); g.fillStyle = '#DCCFA4'; g.beginPath(); g.arc(71, 124, 5, 0, 7); g.arc(86, 139, 3.5, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (nightT < 1) { const sy = 130 + duskT*120; g.globalAlpha = 1 - nightT; g.fillStyle = INK; g.beginPath(); g.arc(78, sy, 30.5, 0, 7); g.fill(); g.fillStyle = mix('#F6E3A1', '#E8A05A', duskT); g.beginPath(); g.arc(78, sy, 28, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(70, sy - 9, 8, 0, 7); g.fill(); g.globalAlpha = 1; }
    const cc = mix(mix('#FBF7EE', '#F9E3CF', duskT), '#8D8CA8', nightT), co = mix(mix('#7FA9BA', '#B9785C', duskT), '#3A3F5E', nightT);
    clouds.forEach(cl => { const x = ((cl.x + now*6*cl.s) % (w + 120)) - 60; const blob = o => { g.beginPath(); g.arc(x, cl.y, 16*cl.s + o, 0, 7); g.arc(x + 19*cl.s, cl.y - 8*cl.s, 20*cl.s + o, 0, 7); g.arc(x + 40*cl.s, cl.y, 15*cl.s + o, 0, 7); g.fill(); }; g.fillStyle = co; blob(2); g.fillStyle = cc; blob(0); });
    // two rows of pines and the forest floor
    const far = mix(mix('#9CC7AE', '#C9A37E', duskT), '#3E4D66', nightT), near = mix(mix('#4F8A6A', '#7A6A54', duskT), '#28364A', nightT);
    for (let i = 0; i < 8; i++) pine(i*58 + 8, GY, 150 + (i*37) % 60, far, 0);
    [[28, 190], [108, 150], [322, 170], [396, 205]].forEach(q => pine(q[0], GY, q[1], near, 1));
    g.fillStyle = '#6FA65A'; g.fillRect(-8, GY, w + 16, h - GY + 8); g.fillStyle = '#5E9450'; g.fillRect(-8, GY + 26, w + 16, h - GY); g.fillStyle = INK; g.fillRect(-8, GY - 1.5, w + 16, 3);
    g.strokeStyle = '#4F8A4A'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let x = 14; x < w; x += 52) { const yy = GY + 14 + (x*7) % 30; g.moveTo(x, yy); g.lineTo(x - 3, yy - 7); g.moveTo(x, yy); g.lineTo(x + 1, yy - 9); g.moveTo(x, yy); g.lineTo(x + 5, yy - 6); } g.stroke();
    // 43u: leaves drift down in the grove, fireflies glow in the hollow (Animations on only; no state, drawn from the clock)
    if (!low() && mode == 'g') for (let i = 0; i < 7; i++) { const ly0 = ((now*26*(1 + (i % 3)*.3) + i*83) % (GY + 24)) - 12, lx0 = ((i*67 + 24) % (w - 20)) + 10 + Math.sin(now*1.3 + i)*16; g.save(); g.translate(lx0, ly0); g.rotate(Math.sin(now*1.7 + i*2)*.9); g.fillStyle = i % 2 ? '#D98A3F' : '#EDB85C'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 6, 3.2, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-6, 0); g.lineTo(4, 0); g.stroke(); g.restore(); }
    if (!low() && mode == 'h') for (let i = 0; i < 9; i++) { const fx0 = ((i*97 + 30) % (w - 30)) + 15 + Math.sin(now*.6 + i*1.9)*22, fy0 = 150 + ((i*71) % 290) + Math.cos(now*.8 + i*2.3)*13, al = .35 + .65*Math.max(0, Math.sin(now*1.6 + i*1.3)); g.globalAlpha = al*.25; g.fillStyle = '#F6E3A1'; g.beginPath(); g.arc(fx0, fy0, 6.5, 0, 7); g.fill(); g.globalAlpha = al; g.beginPath(); g.arc(fx0, fy0, 2.3, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (campOn()) { g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(56, GY + 8, 26, 4.5, 0, 0, 7); g.fill(); fireTo(g, 56, GY + 9, 1.05, low() ? 0 : now, 1 + (st == 'play' ? Math.min(.3, rhyNow()/60) : 0), .35 + .65*Math.max(duskT, nightT)); }   // 49v: the camp fire, left of the tree (quick chops fan it a little)
    if (pileOn()) { g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(366, GY + 6, 44, 5, 0, 0, 7); g.fill(); pileTo(g, 366, GY + 6, pileN(), 8); }   // 47g: the Woodpile, right of the tree
    // the tree: ink edge, nine segments that slide down after a chop, branches, roots
    const off = low() ? 0 : -LH*dropT/.07;
    g.fillStyle = INK; g.fillRect(tx - 2.5, -8, TW + 5, GY + 8); g.fillStyle = '#9A6A3A'; g.fillRect(tx, -8, TW, GY + 8);
    g.save(); g.beginPath(); g.rect(-8, -8, w + 16, GY + 8); g.clip();
    logs.forEach((b, i) => seg(GY - (i + 1)*LH + off, i + score, mode != 'c' ? exs[i] : 0)); logs.forEach((b, i) => { if (b) branch(b, GY - (i + 1)*LH + off); else if (mode != 'c' && (exs[i] == 2 || exs[i] == 3 || exs[i] >= 6)) perch(exs[i], GY - (i + 1)*LH + off); });
    g.restore();
    g.fillStyle = '#7C532B'; g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'; [-1, 1].forEach(d => { const x0 = d < 0 ? tx : tx + TW; g.beginPath(); g.moveTo(x0, GY - 15); g.lineTo(x0 + d*13, GY + 1); g.lineTo(x0, GY + 1); g.closePath(); g.fill(); g.stroke(); });
    for (const f of flying) { const y = GY - LH + f.t*60, x = tx + f.side*-1*f.t*500; g.save(); g.globalAlpha = Math.min(1, (.6 - f.t)*5); g.translate(x + TW/2, y + LH/2); g.rotate(f.side*-f.t*6); g.fillStyle = INK; g.fillRect(-TW/2 - 2.5, -LH/2 - 2.5, TW + 5, LH + 5); g.fillStyle = f.x == 1 ? '#E0B84A' : f.x == 5 ? '#7C532B' : '#A5743F'; g.fillRect(-TW/2, -LH/2, TW, LH); g.fillStyle = f.x == 1 ? '#F6E3A1' : '#E8C98A'; g.fillRect(-TW/2, -LH/2, TW, 6); g.fillRect(-TW/2, LH/2 - 6, TW, 6); g.restore(); }
    // the lumberjack
    let lx = jx(), ly = GY; if (hopT > 0 && !low()) { const k = 1 - hopT/.09; lx = hopFrom + (lx - hopFrom)*k; ly = GY - Math.sin(k*Math.PI)*18; }   // 41r: a short hop to the other side
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(lx, GY + 2, 20, 5, 0, 0, 7); g.fill();
    g.save(); g.translate(lx, ly); g.scale(side < 0 ? 1 : -1, 1);
    A.charAnim(g, 0, 0, {seed:12, box:[-26, -92, 86, 102], feet:0, flash:0}, now, q => jackAt(q, skin, chopT > 0 ? 1 : 0, dazed || stunT > 0 ? 1 : 0));   /* ART 5 */
    g.restore();
    if (dazed || stunT > 0) for (let i = 0; i < 3; i++) { const a = now*4 + i*2.1; g.fillStyle = '#F6D45A'; g.strokeStyle = INK; g.lineWidth = 1.4; starAt(g, lx + Math.cos(a)*17, GY - 86 + Math.sin(a)*5, 5); g.fill(); g.stroke(); }
    birds.forEach(q => { g.globalAlpha = Math.max(0, Math.min(1, q.t*3)); if (q.owl) owlAt(g, q.x, q.y, q.d, q.wake, 1 + Math.floor(now*12) % 2 == 1 ? 1 : 0); else birdAt(g, q.x, q.y, q.d, Math.floor(now*14) % 2); }); g.globalAlpha = 1;
    parts.forEach(p => { g.globalAlpha = Math.max(0, Math.min(1, p.t*3)); g.fillStyle = INK; g.beginPath(); g.arc(p.x, p.y, p.r + 1.2, 0, 7); g.fill(); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.textAlign = 'center'; pops.forEach(q => { g.globalAlpha = Math.min(1, q.t*2.5); g.font = '700 16px ' + A.font; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.c; A.FT(g, q.txt, q.x, q.y); }); g.globalAlpha = 1;
    g.restore();
    // HUD: timer bar, score pill, best, hard hats, banner, frame
    const tm = Math.max(0, Math.min(1, time)), lowT = st == 'play' && tm <= .3;
    pill(w/2 - 100, 13, 200, 16, '#EDE9D8'); if (tm > 0) { g.fillStyle = lowT ? (Math.floor(now*6) % 2 ? '#D9624F' : '#E88A6B') : '#8FBF5A'; rr(g, w/2 - 100, 13, Math.max(16, 200*tm), 16, 8); g.fill(); }
    const shown = mode != 'c' ? gPts : score, bk = mode == 'g' ? 'gb' : mode == 'h' ? 'hb' : 'bs', sw = shown > 99 ? 96 : 76; pill(w/2 - sw/2, 40, sw, 44, mode == 'g' ? '#F6E3A1' : mode == 'h' ? '#DCE6F6' : '#FBF7EE'); g.textAlign = 'center'; g.font = '700 30px ' + A.font; g.fillStyle = '#015640'; A.FT(g, String(shown), w/2, 73);
    if (rn(bk) > 0) { pill(w - 96, 11, 84, 20, '#F6E3A1'); g.font = '700 12px ' + A.font; g.fillStyle = '#015640'; A.FT(g, 'BEST ' + A.fmt(rn(bk)), w - 54, 25.5, 78); }
    if (mode == 'g') { pill(12, 44, 62, 18, '#F6D45A'); g.font = '700 11px ' + A.font; g.fillStyle = INK; A.FT(g, 'GROVE', 43, 57); }
    if (mode == 'h') { pill(12, 44, 70, 18, '#B9CDEE'); g.font = '700 11px ' + A.font; g.fillStyle = INK; A.FT(g, 'HOLLOW', 47, 57); }
    if (st == 'play' && rhyNow() >= 5) { pill(12, 68, 92, 18, '#CFE6F2'); g.font = '700 11px ' + A.font; g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, 'RHYTHM ' + rhy, 58, 81, 84); }
    if (st == 'play') { g.fillStyle = INK; g.beginPath(); g.arc(PB.x, PB.y, PB.r + 2.5, 0, 7); g.fill(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(PB.x, PB.y, PB.r, 0, 7); g.fill(); g.fillStyle = '#015640'; rr(g, PB.x - 6, PB.y - 7, 4.5, 14, 1.5); g.fill(); rr(g, PB.x + 1.5, PB.y - 7, 4.5, 14, 1.5); g.fill(); }
    if (hats > 0) { if (hats <= 4) for (let i = 0; i < hats; i++) helmetAt(g, 21 + i*23, 21, .9); else { helmetAt(g, 21, 21, .9); g.font = '700 14px ' + A.font; g.textAlign = 'left'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText('x ' + hats, 37, 27); g.fillStyle = '#FBF7EE'; g.fillText('x ' + hats, 37, 27); g.textAlign = 'center'; } }
    if (ban && !(st == 'over' && overT <= 0)) {   /* 45k: the end screen names the medal and the look itself */ const a = Math.min(1, ban.t*3, (1.7 - ban.t)*5); g.globalAlpha = Math.max(0, a); g.font = '700 17px ' + A.font; const bw = Math.min(w - 40, g.measureText(ban.txt).width + 36); pill(w/2 - bw/2, 98, bw, 32, '#F6D45A'); g.fillStyle = INK; A.FT(g, ban.txt, w/2, 120, bw - 16); g.globalAlpha = 1; }
    // 43u: thumb pads on touch screens (a picture of the two halves: the whole half still chops)
    if (TOUCH && st == 'play') [-1, 1].forEach(d => { const px = d < 0 ? 44 : w - 44, py = h - 30, on = chopT > 0 && side == d; g.globalAlpha = on ? .95 : .6; g.fillStyle = INK; g.beginPath(); g.arc(px, py, 23.5, 0, 7); g.fill(); g.fillStyle = on ? '#F6E3A1' : '#FBF7EE'; g.beginPath(); g.arc(px, py, 21, 0, 7); g.fill(); g.fillStyle = '#015640'; g.beginPath(); g.moveTo(px + d*10, py); g.lineTo(px - d*6, py - 10); g.lineTo(px - d*6, py + 10); g.closePath(); g.fill(); g.globalAlpha = 1; });
    if (st == 'ready' && mode == 'h') overlay(__skip ? 'PAUSED' : 'OWL HOLLOW', __skip ? [gPts + (gPts == 1 ? ' point' : ' points') + ' so far', TOUCH ? 'Tap to continue' : 'Space or a click to continue'].concat(canGive() ? ['Give up ends this game. Your best stays.'] : []) : ['A third tree, by night.', 'A knot log takes two chops: 3 points.', 'An owl: chop from the other side for 4.', 'Its own best score. No tickets here.', medLine(medH(), HMED), TOUCH ? 'Tap the left or right half to chop' : 'Arrow keys, A / D or a click to chop'], '#CFE0F6');
    else if (st == 'over' && overT <= 0 && mode == 'h') overlay(gaveUp ? 'GAME STOPPED' : 'TIMBER!', ['Points ' + A.fmt(gPts) + ', hollow best ' + A.fmt(rn('hb')), 'Knots cut ' + gGold + ', quiet owls ' + gNest, why + (runSaves ? ', hard hat saves ' + runSaves : ''), medLine(medH(), HMED)].concat(rhyLine(), newSk ? ['New look: ' + newSk] : [], newLine(1), [TOUCH ? 'Tap to chop again' : 'Space or a click to chop again']), '#CFE0F6');
    else if (st == 'ready' && mode == 'g') overlay(__skip ? 'PAUSED' : 'GOLDEN GROVE', __skip ? [gPts + (gPts == 1 ? ' point' : ' points') + ' so far', TOUCH ? 'Tap to continue' : 'Space or a click to continue'].concat(canGive() ? ['Give up ends this game. Your best stays.'] : []) : ['The same chopping, on an autumn tree.', 'A golden log fills the timer: 3 points.', 'A bird: chop from the other side for 5.', 'Its own best score. No tickets here.', medLine(medG(), GMED), TOUCH ? 'Tap the left or right half to chop' : 'Arrow keys, A / D or a click to chop'], '#F6D45A');
    else if (st == 'over' && overT <= 0 && mode == 'g') overlay(gaveUp ? 'GAME STOPPED' : 'TIMBER!', ['Points ' + A.fmt(gPts) + ', grove best ' + A.fmt(rn('gb')), 'Golden logs ' + gGold + ', birds safe ' + gNest, why + (runSaves ? ', hard hat saves ' + runSaves : ''), medLine(medG(), GMED)].concat(rhyLine(), newSk ? ['New look: ' + newSk] : [], newLine(1), [TOUCH ? 'Tap to chop again' : 'Space or a click to chop again']), '#F6D45A');
    else if (st == 'ready') overlay(__skip ? 'PAUSED' : 'LUMBER JUMP', __skip ? [score + (score == 1 ? ' log' : ' logs') + ' so far' + (hats ? ', ' + hats + (hats == 1 ? ' hard hat' : ' hard hats') : ''), TOUCH ? 'Tap to continue' : 'Space or a click to continue'] : ['Chop the tree from the left or the right.', 'A branch on your side bonks you: switch sides.', 'Every chop fills the timer. Do not stop.', 'Medal points: ' + mdPts() + ' of ' + MDS.length*3 + '. See How to play.', TOUCH ? 'Tap the left or right half to chop' : 'Arrow keys, A / D or a click to chop']);
    else if (st == 'over' && overT <= 0) overlay('TIMBER!', ['Logs ' + A.fmt(score) + ', most ever ' + A.fmt(rn('bs')), why + (runSaves ? ', hard hat saves ' + runSaves : '')].concat(rhyLine(), newSk ? ['New look: ' + newSk] : [], newLine(0), [TOUCH ? 'Tap to chop again' : 'Space or a click to chop again']), '#F6D45A');
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke(); });
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 39k: a loaded game that has not been continued yet is still saved (it was dropped before); the snapshot gained sv
  // 41r: a paused game is saved the same way; Golden Grove is never the saved game; the game plays from a copy of the saved tree.
  // A save that fails the check is never played and never written over: it is handed back as it was until a new Lumber Jump game starts.
  const okSnap = o => !!o && typeof o == 'object' && o.v == 1 && Array.isArray(o.logs) && o.logs.length >= 1 && o.logs.length <= 40 && !o.logs.some(b => b !== 0 && b !== 1 && b !== -1) && typeof o.score == 'number' && o.score === o.score && o.score >= 0 && o.score <= 1e7 && (o.hats == null || (Number(o.hats) >= 0 && Number(o.hats) <= 999));
  const snapFn = () => (mode == 'c' && (st == 'play' || st == 'quiz' || (st == 'ready' && __skip))) ? {v:1, logs:logs.slice(), score, time, side, hats, sv:runSaves} : badSnap;
  api.snap && api.snap(snapFn);
  { const R0 = api.resume; if (R0 != null && !(R0 && R0.v == 1)) badSnap = R0; if (R0 && R0.v == 1) { try { if (!okSnap(R0)) throw new Error('bad save');
      logs = R0.logs.slice(); while (logs.length < 9) logs.push(newLog()); score = Math.max(0, Math.floor(Number(R0.score) || 0)); time = Math.max(.05, Math.min(1, Number(R0.time) || 1)); side = R0.side > 0 ? 1 : -1; hats = Math.max(0, Math.floor(Number(R0.hats) || 0)); runSaves = Math.max(0, R0.sv | 0);
      exs = logs.map(() => 0); api.score(score); __skip = true; st = 'ready'; } catch(e) { badSnap = R0; console.error('[save] lumber resume failed', e); } } }
  A._dbg = A._dbg || {}; A._dbg.lumber = { gp:() => ({st, score, time, side, hats, logs:logs.slice(), skin, newSk, rec:REC, recBad, HB, touch:TOUCH, helpOpen, overT, resumed:__skip, pops:pops.map(q => q.txt), ban:ban ? ban.txt : '', banQ:banQ.slice(), parts:parts.length, shT, dropT, dazed, why, duskT, nightT, flying:flying.length, run:[runSaves], mode, gPts, gNest, gGold, exs:exs.slice(), paused, PB, GB:mode == 'c' ? GB2 : GB, OB, BK:GB, showGB:showGB(), open:groveOpen(), hOpen:hollowOpen(), stunT, cracks, kbFoc, NEED_H, NEED_N, STUN, looks:SK.map(e => e.k), amb:low() ? '' : mode == 'g' ? 'leaves' : mode == 'h' ? 'fireflies' : '', pads:TOUCH && st == 'play', helpPage, bad:badSnap != null, hopT, birds:birds.length, GMED, HMED, medG:medG(), medH:medH(), crown:crownOpen(), newMed, rhy, rhyBest, rhyNow:rhyNow(), RHY_MS, endMed:mode == 'g' ? medLine(medG(), GMED) : mode == 'h' ? medLine(medH(), HMED) : '', mds:MDS.map(m => m.k + medOf(rn(m.k), m.L)).join(), mdPts:mdPts(), pileOpen:pileOpen(), pileOn:pileOn(), pileN:pileN(), newMds:newMds.map(x => x.t), newPile, gaveUp, canGive:canGive(), NEED_P, arm, CAMP_NEED, campOpen:campOpen(), campOn:campOn(), newCamp, rb0, rhyLine:rhyLine().join(), endNew:newLine(mode != 'c').join(), foc:document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.gp || document.activeElement.dataset.sk || '') : ''}),
    grove:() => groveStart(), hollow:() => hollowStart(), back:() => groveBack(), helpK:pg => openHelp(pg, 0, true), art:{owlAt, knotTo, medalTo, jackAt, pileTo, fireTo}, give:() => giveUp(), pause:() => pause(), snapNow:() => snapFn(),
    help:pg => openHelp(pg), hold:v => { dbgHold = !!v; }, set:o => { if (o.logs) logs = o.logs; if (o.score != null) { score = o.score; api.score(score); } if (o.time != null) time = o.time; if (o.overT != null) overT = o.overT; if (o.hats != null) hats = o.hats; if (o.side != null) side = o.side; if (o.exs) exs = o.exs; if (o.gPts != null) gPts = o.gPts; if (o.helpAt != null) helpAt = o.helpAt; if (o.stunT != null) stunT = o.stunT; if (o.arm != null) arm = o.arm; if (o.lastChop != null) lastChop = o.lastChop; if (o.rhy != null) { rhy = o.rhy; lastChop = performance.now(); } if (o.rec) { Object.assign(REC, o.rec); saveRec(); skin = skNow(); } } };
  return () => { offK(); offL(); c.removeEventListener('pointerdown', md); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); try { delete A._dbg.lumber; } catch(e) {} };
}});
})();
