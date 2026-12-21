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
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2 - 72, y:h - 150, w:144, h:36};
  // records live on this device only (like wl-2048-rec, wl-hockey-rec and wl-rhythm-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-bounce-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-bounce-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = k => { REC[k] = rn(k) + 1; };
  const CO = [{k:'none', n:'Plain', need:0}, {k:'scarf', n:'Scarf', need:500}, {k:'cap', n:'Acorn Cap', need:1500}, {k:'cape', n:'Star Cape', need:3000}];   // costumes, earned by your best score
  const coCount = () => { let n = 0; for (const e of CO) if (rn('bs') >= e.need) n++; return n; };
  const coNow = () => { const e = CO.find(q => q.k == REC.cs); return e && rn('bs') >= e.need ? e.k : 'none'; };
  let top = 0, springs = 0, saves = 0, overT = 0, banT = 0, banTxt = '', chuteT = 0, bestLine = 0, passed = false, newBest = false, newCo = '', band = 0, mark = 0, bs0 = 0, helpOpen = false, helpEl = null, costume = coNow(), coN = coCount();
  const pops = [];
  const hgt = () => p ? Math.max(0, Math.floor((h - 80 - p.y)/10)) : 0;
  const banQ = [], banner = (s, tone, now) => { if (banT > 0 && !now) { if (banQ.length < 3) banQ.push([s, tone]); return; } banTxt = s; banT = now ? 2.2 : 1.8; if (tone) { A.tone(660, .08, 'triangle', .05); A.tone(880, .12, 'triangle', .04); } };
  const BANDS = [[750, 'SUNSET SKY'], [1400, 'STARRY SKY']];   // names only: the sky changes colour, the game does not
  const runStart = () => { top = 0; springs = 0; saves = 0; chuteT = 0; banT = 0; banQ.length = 0; pops.length = 0; bestLine = rn('bh'); bs0 = rn('bs'); passed = false; newBest = false; newCo = ''; band = 0; mark = 0; };
  const onBounce = q => { if (q.kind == 's') { springs++; inc('sp'); q.sq = .3; } else q.sq = .18; };
  const onBreak = q => { if (low()) return; for (let i = 0; i < 2; i++) parts.push({x:q.x + q.w*(i ? .72 : .22), y:q.y + 6, vx:(i ? 60 : -60), vy:-40, t:.7, plank:q.w*(i ? .5 : .4), rot:0, vr:(i ? 4 : -4)}); };
  const onCoin = q => { inc('c'); pops.push({x:q.x + q.w/2, y:q.y - 26, t:.8, s:'+25'}); if (!low()) for (let i = 0; i < 6; i++) { const a = i/6*TAU; parts.push({x:q.x + q.w/2, y:q.y - 22, vx:Math.cos(a)*90, vy:Math.sin(a)*90 - 40, t:.35, col:'#F6E3A1'}); } };
  const onChute = () => { saves++; inc('sv'); chuteT = 1.3; banner(chutes > 0 ? 'PARACHUTE!  ' + chutes + ' left' : 'PARACHUTE!  That was the last one', false, true); };
  // called every frame of play, after the score: maxima, height marks, the best line, sky names, costumes
  const track = () => { const H0 = hgt(); if (H0 > top) top = H0; up('bs', score); up('bh', top); up('bc', coins);
    if (!passed && bestLine >= 50 && top > bestLine) { passed = true; banner('NEW BEST HEIGHT', true); saveRec(); }
    if (band < BANDS.length && top >= BANDS[band][0]) { banner(BANDS[band][1], true); band++; }
    const m = Math.floor(top/500); if (m > mark) { mark = m; saveRec(); }
    const n = coCount(); if (n > coN) { coN = n; const e = CO[n - 1]; REC.cs = e.k; costume = e.k; newCo = e.n; banner('NEW COSTUME: ' + e.n.toUpperCase(), true); saveRec(); } };
  const endRun = () => { st = 'over'; overT = .7; newBest = bs0 > 0 && score > bs0; best = Math.max(best, score); A.sfx('over'); stat(api,'bounceBest',score,'max'); inc('r'); saveRec(); api.over(score); };
  const begin = () => { if (helpOpen || overT > 0) return; reset(); st = 'play'; };

  const reset = () => { if (__skip) { __skip = false; return; } p = {x:w/2, y:h-80, vx:0, vy:-560, face:1}; chutes = A.U('life'); const J = 1 + .05*A.U('spring'); jumpN = -580*J; jumpS = -980*J; plats = []; camY = 0; score = 0; coins = 0; parts = []; runStart();
    for (let i = 0; i < 12; i++) addPlat(h - 40 - i*50); plats[0].x = w/2 - 40; plats[0].kind = 'n'; api.score(0); };
  const addPlat = y => { const lvl = Math.max(0, -y)/1500, r = Math.random(); const kind = r < Math.min(.25, .05+lvl*.04) ? 'm' : r < Math.min(.4, .1+lvl*.05) ? 'b' : r < .5 ? 's' : 'n';
    plats.push({x: 20 + Math.random()*(w-120), y, w: Math.max(52, 84 - lvl*6), kind, vx: kind=='m' ? (60+lvl*20)*(Math.random()<.5?-1:1) : 0, broke:false, coin: Math.random() < .18}); };
  const offK = A.keys(e => { if (e.type == 'keydown') { keys[e.key] = true; if (st != 'play' && st != 'quiz' && (e.key==' '||e.key=='Enter')) begin(); } });
  const ku = e => { keys[e.key] = false; if (e.key.length == 1) keys[e.key.toLowerCase()] = keys[e.key.toUpperCase()] = false; }; window.addEventListener('keyup', ku);
  c.addEventListener('pointerdown', e => { if (st == 'quiz' || helpOpen) return; const q = pt(c, e, w, h); if (st != 'play') { if (q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp(); return; } begin(); return; } dragX = q.x; });
  c.addEventListener('pointermove', e => { if (dragX != null) dragX = pt(c, e, w, h).x; });
  const upP = () => { dragX = null; }; c.addEventListener('pointerup', upP); c.addEventListener('pointercancel', upP);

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
  const star5 = (G, x, y, r) => { G.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*.45 : r; G.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } G.closePath(); };
  // the costume is drawn over the hopper (facing right; the caller flips it)
  const costumeAt = (G, k, tt) => { const fl = low() ? 0 : Math.sin(tt*10)*2.5;
    if (k == 'scarf') { G.fillStyle = '#E0563F'; G.beginPath(); G.moveTo(-12, 1); G.lineTo(-27, 2 + fl); G.lineTo(-25, 9 + fl); G.lineTo(-12, 6); G.closePath(); G.fill(); outline(G, 2); rr(G, -14.5, 0, 29, 6, 3); G.fill(); outline(G, 2); }
    if (k == 'cap') { G.fillStyle = '#8D5B1D'; G.beginPath(); G.moveTo(-14, -11); G.quadraticCurveTo(0, -30, 14, -11); G.closePath(); G.fill(); outline(G, 2); G.strokeStyle = INK; G.lineWidth = 1.2; G.beginPath(); G.moveTo(-7, -14); G.lineTo(-3, -19); G.moveTo(1, -13.5); G.lineTo(4, -19); G.moveTo(8, -14); G.lineTo(9, -16.5); G.stroke(); G.lineWidth = 3; G.beginPath(); G.moveTo(0, -20); G.lineTo(2, -26); G.stroke(); }
    if (k == 'cape') { G.fillStyle = '#3E4C8A'; G.beginPath(); G.moveTo(-11, -4); G.lineTo(-30, 2 + fl); G.lineTo(-28, 16 + fl); G.lineTo(-12, 10); G.closePath(); G.fill(); outline(G, 2); G.fillStyle = '#F2C230'; star5(G, -21, 6 + fl*.7, 4.5); G.fill(); rr(G, -14.5, -4, 29, 5, 2.5); G.fill(); outline(G, 2); } };
  const hopperAt = (G) => { G.fillStyle = '#00B451'; rr(G, -14, -16, 28, 30, 12); G.fill(); G.fillStyle = '#D5F367'; rr(G, -9, -2, 18, 12, 6); G.fill();
      G.fillStyle = '#fff'; G.beginPath(); G.arc(-4, -7, 5, 0, TAU); G.arc(7, -7, 5, 0, TAU); G.fill(); G.fillStyle = '#121313'; G.beginPath(); G.arc(-2.5, -7, 2.4, 0, TAU); G.arc(8.5, -7, 2.4, 0, TAU); G.fill(); };
  const overlay = (big, lines, col) => { g.fillStyle = 'rgba(1,62,48,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px '+A.font; const y0 = h/2 - 60 - lines.length*11; A.FT(g, big, w/2, y0);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*23));
    g.fillStyle = '#FBF7EE'; rr(g, HB.x, HB.y, HB.w, HB.h, 18); g.fill(); outline(g, 2.5); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'How to play', w/2, HB.y + 23); };
  const draw = () => { const H0 = Math.max(0, -camY/10), nightK = Math.max(0, Math.min(1, (H0 - 950)/650)); let si = 0; while (si < SKY.length - 2 && H0 > SKY[si + 1][0]) si++; const sa = SKY[si], sb = SKY[si + 1], sk = Math.max(0, Math.min(1, (H0 - sa[0])/(sb[0] - sa[0])));
    const sky = g.createLinearGradient(0,0,0,h); sky.addColorStop(0, mixC(sa[1], sb[1], sk)); sky.addColorStop(1, mixC(sa[2], sb[2], sk)); g.fillStyle = sky; g.fillRect(0,0,w,h);
    if (nightK > 0) { g.globalAlpha = nightK; g.fillStyle = '#F6E3A1'; g.beginPath(); g.arc(w - 70, 78, 24, 0, TAU); g.fill(); outline(g, 2.5); g.fillStyle = '#E4CC7E'; g.beginPath(); g.arc(w - 78, 72, 5, 0, TAU); g.arc(w - 62, 86, 3.5, 0, TAU); g.fill();
      for (let i = 0; i < 16; i++) { const yy = (((i*97 - camY*.12) % (h + 40)) + h + 40) % (h + 40) - 20, tw = low() ? .8 : .55 + .45*Math.sin(t*2.2 + i*1.7); g.globalAlpha = nightK*tw; g.fillStyle = '#FBF7EE'; g.fillRect((i*131 + 40) % w, yy, i % 3 ? 2 : 3, i % 3 ? 2 : 3); } g.globalAlpha = 1; }
    if (nightK < 1) { g.fillStyle = 'rgba(255,255,255,' + (.42*(1 - nightK)).toFixed(3) + ')'; for (let i = 0; i < 7; i++) { const yy = (((i*97 - camY*.2) % (h + 80)) + h + 80) % (h + 80) - 40, xx = (i*131) % w; g.beginPath(); g.ellipse(xx, yy, 40, 12, 0, 0, TAU); g.ellipse(xx - 20, yy - 8, 20, 11, 0, 0, TAU); g.ellipse(xx + 16, yy - 11, 24, 14, 0, 0, TAU); g.fill(); } }
    g.save(); g.translate(0, -camY);
    if (camY > -260) {   // the meadow you start from
      g.fillStyle = '#8FBF7A'; g.beginPath(); g.ellipse(90, h + 24, 190, 62, 0, 0, TAU); g.fill(); outline(g); g.fillStyle = '#7AAE68'; g.beginPath(); g.ellipse(380, h + 30, 210, 58, 0, 0, TAU); g.fill(); outline(g);
      for (const [px, py, s] of [[52, h - 34, 1], [428, h - 24, .8]]) { g.fillStyle = '#8D5B1D'; g.fillRect(px - 2.5*s, py + 22*s, 5*s, 9*s); g.fillStyle = '#3F8F5B'; g.beginPath(); g.moveTo(px, py - 14*s); g.lineTo(px + 13*s, py + 24*s); g.lineTo(px - 13*s, py + 24*s); g.closePath(); g.fill(); outline(g, 2); } }
    // height marks every 100, and the line of your best height
    g.font = '700 11px '+A.font; g.textAlign = 'left';
    for (let k = Math.max(1, Math.ceil((h - 80 - (camY + h))/1000)); k <= (h - 80 - camY)/1000; k++) { const yy = h - 80 - k*1000; g.fillStyle = nightK > .5 ? 'rgba(251,247,238,.45)' : 'rgba(43,42,38,.3)'; g.fillRect(0, yy, 26, 2); A.FT(g, String(k*100), 6, yy - 4); }
    if (bestLine >= 50) { const yy = h - 80 - bestLine*10; if (yy > camY - 20 && yy < camY + h + 20) { g.fillStyle = '#F2C230'; for (let x = 0; x < w; x += 18) g.fillRect(x, yy, 10, 2.5); g.textAlign = 'right'; g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText('YOUR BEST HEIGHT', w - 10, yy - 5); A.FT(g, 'YOUR BEST HEIGHT', w - 10, yy - 5); } }
    for (const q of plats) { if (q.broke) continue; platAt(g, q, t);
      if (q.coin) coinAt(g, q.x + q.w/2, q.y - 22 + Math.sin(t*4 + q.x)*3); }
    for (const q of parts) { g.globalAlpha = Math.min(1, q.t*2); if (q.plank) { g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.fillStyle = '#C9A77A'; rr(g, -q.plank/2, -6, q.plank, 12, 4); g.fill(); outline(g, 2); g.restore(); } else { g.fillStyle = q.col; g.fillRect(q.x, q.y, 3, 3); } } g.globalAlpha = 1;
    if (p) { g.save(); g.translate(p.x, p.y); if (chuteT > 0) { g.globalAlpha = Math.min(1, chuteT*3); canopy(g, 0, -36, 1.5); g.globalAlpha = 1; } g.scale(p.face, 1); const sq = Math.max(.8, Math.min(1.2, 1 - p.vy/3000));
      g.scale(1/sq, sq); A.charAnim(g, 0, 0, {seed:14, box:[-20, -22, 40, 40], feet:14}, performance.now()/1000, hopperAt);   /* ART 5 */
      if (costume != 'none') costumeAt(g, costume, t); g.restore(); }
    g.font = '800 14px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round';
    for (const q of pops) { g.globalAlpha = Math.min(1, q.t*3); g.lineWidth = 3.5; g.strokeStyle = INK; g.strokeText(q.s, q.x, q.y); g.fillStyle = '#F6E3A1'; A.FT(g, q.s, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // HUD: score, coins, parachutes left
    g.fillStyle = 'rgba(251,247,238,.86)'; g.font = '700 18px '+A.font; g.textAlign = 'left'; { const s0 = A.fmt(score)+'  ·  ', tw = g.measureText(s0 + '     ' + coins).width; rr(g, 6, 6, tw + 14, 28, 14); g.fill(); outline(g, 2); g.fillStyle = INK; A.FT(g, s0+'     '+coins, 13, 26); coinAt(g, 13 + g.measureText(s0).width + 9, 20); }
    for (let i = 0; i < Math.min(chutes, 6); i++) canopy(g, w - 22 - i*26, 24, .8);
    if (banT > 0 && st == 'play') { g.globalAlpha = Math.min(1, banT*4); g.font = '800 14px '+A.font; const bw = g.measureText(banTxt).width + 28; g.fillStyle = '#F6E3A1'; rr(g, w/2 - bw/2, 74, bw, 28, 14); g.fill(); outline(g); g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, banTxt, w/2, 93);   /* below the arcade's own toasts */ g.globalAlpha = 1; }
    rr(g, 1.5, 1.5, w - 3, h - 3, 11); outline(g, 3);
    if (st == 'ready') overlay('BOUNCE UP', __skip ? ['Saved game', TOUCH ? 'Tap to continue' : 'Tap or press Space to continue'] : ['The hopper bounces by itself.', TOUCH ? 'Hold a finger where you want it to go.' : 'Steer with the arrow keys or A and D,', TOUCH ? 'Climb as high as you can and grab the coins.' : 'or hold the mouse where you want it to go.', TOUCH ? 'Tap to start' : 'Tap or press Space to start']);
    if (st == 'over') overlay('YOU FELL!', [A.fmt(score)+' points' + (newBest ? '  (your best yet)' : ''), 'Height '+A.fmt(top)+'  ·  '+coins+(coins == 1 ? ' coin' : ' coins')+'  ·  '+springs+(springs == 1 ? ' spring' : ' springs'), newCo ? 'New costume: '+newCo+'!' : '', overT > 0 ? '' : (TOUCH ? 'Tap to bounce again' : 'Tap or press Space to bounce again')].filter(Boolean), newCo || newBest ? '#F6E3A1' : null); };

  // ---- How to play card (rules, platforms, records, costumes) ----
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = () => { if (helpOpen || st == 'play' || st == 'quiz') return; helpOpen = true; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'bu-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:548px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    const line = (hd, tx) => { const d = mk('div', 'font-size:13px;line-height:1.28;margin:0 0 4px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:7px 0 4px', s));
    card.appendChild(mk('div', 'font-size:18px;font-weight:700;margin:0 0 6px', 'How to play'));
    line('Steer.', 'The hopper bounces by itself. ' + (TOUCH ? 'Hold a finger on the screen and it drifts toward your finger.' : 'Steer with the arrow keys or A and D, or hold the mouse down and it drifts toward the pointer.') + ' Leave one side of the screen and you come back on the other.');
    line('Points.', 'Every step higher is a point, and every coin adds 25. Platforms get smaller and further apart the higher you go.');
    line('Falling.', 'Fall off the bottom and a Parachute lifts you back up, if you have one (they come from Upgrades and are shown at the top right). With none left, the run ends.');
    head('The four platforms');
    const prow = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center'); prow.dataset.gp = 'bu-plats';
    [['n', 'Cloud', 'A normal bounce'], ['s', 'Spring', 'A very high bounce'], ['m', 'Glider', 'Slides side to side'], ['b', 'Cracked plank', 'Breaks: no bounce']].forEach(([k, n, d]) => { const b = mk('div', 'background:#CFE9F7;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); b.dataset.pl = k;
      b.append(pic(96, 34, q => platAt(q, {x:22, y:17, w:52, kind:k}, 0)), mk('div', 'font-size:11.5px;font-weight:700;line-height:1.1', n), mk('div', 'font-size:10px;font-weight:600;line-height:1.15', d)); prow.appendChild(b); });
    card.appendChild(prow);
    head('Your records on this device');
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'bu-rec';
    [['Best score', A.fmt(rn('bs')), 'bs'], ['Best height', A.fmt(rn('bh')), 'bh'], ['Most coins in a run', rn('bc'), 'bc'], ['Coins in all', A.fmt(rn('c')), 'c'], ['Springs hit', A.fmt(rn('sp')), 'sp'], ['Runs', A.fmt(rn('r')), 'r']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Costume (reach a bigger score to earn more)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); const cur = coNow();
    CO.forEach(e => { const open = rn('bs') >= e.need, bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.co = e.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(64, 48, q => { q.translate(36, 28); q.fillStyle = INK; rr(q, -16, -18, 32, 34, 13); q.fill(); hopperAt(q); costumeAt(q, e.k, 0); }), mk('div', '', open ? e.n : 'Score ' + A.fmt(e.need))); if (open) bt.onclick = () => { REC.cs = e.k; costume = e.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok = mk('button', 'display:block;margin:9px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'bu-ok'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a run under it
  const helpKey = e => { if (!helpOpen) return; if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  const offL = A.loop(dt => { t += dt; banT = Math.max(0, banT - dt); if (banT <= 0 && banQ.length && st == 'play') { const q = banQ.shift(); banner(q[0], q[1]); } overT = Math.max(0, overT - dt); chuteT = Math.max(0, chuteT - dt);
    for (const q of pops) { q.t -= dt; q.y -= 40*dt; } for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t <= 0) pops.splice(i, 1);
    if (plats) for (const q of plats) if (q.sq > 0) q.sq = Math.max(0, q.sq - dt);
    if (st == 'play') { const ax = (keys.ArrowLeft||keys.a ? -1 : 0) + (keys.ArrowRight||keys.d ? 1 : 0);
      if (dragX != null) p.vx += Math.max(-1, Math.min(1, (dragX - p.x)/60)) * 2600*dt; else p.vx += ax * 2200*dt;
      p.vx *= Math.pow(.02, dt); p.vx = Math.max(-420, Math.min(420, p.vx)); if (p.vx) p.face = Math.sign(p.vx);
      p.x += p.vx*dt; if (p.x < -14) p.x = w+14; if (p.x > w+14) p.x = -14;
      p.vy += 1300*dt; const oy = p.y; p.y += p.vy*dt;
      for (const q of plats) { if (q.kind == 'm') { q.x += q.vx*dt; if (q.x < 8 || q.x + q.w > w-8) q.vx *= -1; }
        if (p.vy > 0 && !q.broke && oy+16 <= q.y && p.y+16 >= q.y && p.x > q.x-8 && p.x < q.x+q.w+8) {
          if (q.kind == 'b') { q.broke = true; A.tone(180,.08,'square',.03); onBreak(q); continue; }
          p.vy = q.kind == 's' ? jumpS : jumpN; A.tone(q.kind=='s'?700:420,.06,'triangle',.04); onBounce(q); if (!low()) for (let i=0;i<6;i++) parts.push({x:p.x, y:q.y, vx:(Math.random()-.5)*160, vy:-Math.random()*80, t:.4, col:'#fff'}); } }
      for (const q of plats) if (q.coin && Math.hypot(p.x-(q.x+q.w/2), p.y-(q.y-22)) < 22 + 14*A.U('magnet')) { q.coin = false; coins++; A.sfx('coin'); onCoin(q); }
      if (p.y < camY + h*.4) camY = p.y - h*.4;
      score = Math.max(score, Math.floor((h-80 - p.y)/10) + coins*25); api.score(score); track();
      plats = plats.filter(q => q.y < camY + h + 40); while (plats.length < 14) addPlat(Math.min(...plats.map(q=>q.y)) - (46 + Math.random()*22 + Math.min(30, -camY/500)));
      if (p.y > camY + h + 40 && chutes > 0) { chutes--; p.y = camY + h - 20; p.vy = jumpS*1.2; A.sfx('win'); onChute(); }
      if (p.y > camY + h + 40) { st = 'quiz'; learn2(host, api, 'YOU FELL! ANSWER TO BOUNCE BACK UP', () => { p.y = camY + h - 20; p.vy = jumpS*1.2; st = 'play'; }, endRun); } }
    for (const q of parts) { q.t -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += (q.plank ? 900 : 300)*dt; if (q.plank) q.rot += q.vr*dt; } parts = parts.filter(q => q.t > 0);
    draw(); });
  reset(); st = 'ready';
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  api.snap && api.snap(() => (st == 'play' || st == 'quiz') ? {v:1, p, plats, camY, score, coins, chutes, jumpN, jumpS, top, springs, saves} : null);
  { const R0 = api.resume; if (R0 && R0.v == 1) { try { ({p, plats, camY, score, coins, chutes, jumpN, jumpS} = R0); const n0 = k => Math.max(0, Math.floor(Number(R0[k])) || 0); runStart(); top = Math.max(n0('top'), hgt()); springs = n0('springs'); saves = n0('saves'); while (band < BANDS.length && top >= BANDS[band][0]) band++; mark = Math.floor(top/500); passed = bestLine < 50 || top >= bestLine; api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] bounce resume failed', e); } } }
  A._dbg = A._dbg || {}; A._dbg.bounce = { gp: () => ({st, score, coins, chutes, top, springs, saves, hgt:hgt(), camY, p:p && {x:p.x, y:p.y, vy:p.vy}, overT, banT, banTxt, banQ:banQ.map(q => q[0]), chuteT, parts:parts.length, planks:parts.filter(q => q.plank).length, pops:pops.map(q => q.s), helpOpen, HB, rec:REC, recBad, costume, newCo, newBest, bestLine, skip:__skip, plats:plats.length, kinds:plats.map(q => q.kind).join('')}),
    // test hooks only: stand the hopper just above a platform of one kind / lift the whole run to a height / drop it off the bottom
    on: (kind, coin) => { const q = {x:p.x - 40, y:p.y + 30, w:80, kind, vx:0, broke:false, coin:false}; plats = plats.filter(o => o.y < p.y - 260); plats.push(q); if (coin) plats.push({x:p.x - 40, y:p.y + 6, w:80, kind:'n', vx:0, broke:true, coin:true}); p.vy = 200; p.vx = 0; return q; },
    warp: H1 => { p.y = h - 80 - H1*10; p.vy = 0; p.vx = 0; camY = Math.min(camY, p.y - h*.4); plats = []; for (let i = 0; i < 14; i++) addPlat(p.y + 40 - i*50); plats.forEach(q => { q.coin = false; }); plats.forEach((q, i) => { if (i && q.y > p.y - 220) q.broke = true; }); plats[0].x = p.x - 40; plats[0].kind = 'n'; plats[0].w = 84; },
    fall: () => { p.y = camY + h + 60; p.vy = 300; }, set: o => { if (o.chutes != null) chutes = o.chutes; if (o.overT != null) overT = o.overT; }, help: () => openHelp() };
  return () => { offK(); offL(); window.removeEventListener('keyup', ku); window.removeEventListener('keydown', helpKey, true); closeHelp(); saveRec(); if (A._dbg && A._dbg.bounce) delete A._dbg.bounce; };
}});

// =====================================================================================================
// GEM MATCH — swap neighbouring gems to make 3+ in a row. 30 moves; specials for 4 and 5.
// =====================================================================================================
A.register('gems', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const N = 8, S = 54, OX = 24, OY = 70, {c,g,w,h} = A.canvas(host, 480, 520); c.style.touchAction = 'none';
  const COL = ['#FF4539','#F9BF01','#00B451','#64CDF5','#b48cff','#ff8fd0'], SH = ['◆','●','▲','■','★','♥'];
  let B, sel = null, score = 0, moves = 30, st = 'ready', anim = 0, fall = [], pops = [], combo = 0, level = 1, target = 2500, t = 0;
  const rnd = () => Math.floor(Math.random()*(level >= 3 ? 6 : 5));
  const at = (x, y) => x>=0 && y>=0 && x<N && y<N ? B[y][x] : null;
  const fill = () => { B = Array.from({length:N}, () => Array.from({length:N}, () => ({k:rnd(), sp:0, dy:0})));
    let again = true; while (again) { again = false; for (let y=0;y<N;y++) for (let x=0;x<N;x++) if ((x>1 && B[y][x].k==B[y][x-1].k && B[y][x].k==B[y][x-2].k) || (y>1 && B[y][x].k==B[y-1][x].k && B[y][x].k==B[y-2][x].k)) { B[y][x].k = rnd(); again = true; } } };
  const find = () => { const hit = new Set(), runs = [];
    for (let y=0;y<N;y++) { let s=0; for (let x=1;x<=N;x++) { if (x<N && B[y][x] && B[y][s] && B[y][x].k==B[y][s].k) continue; if (x-s>=3) { runs.push({len:x-s, cells:[...Array(x-s)].map((_,i)=>[s+i,y])}); for (let i=s;i<x;i++) hit.add(i+','+y); } s = x; } }
    for (let x=0;x<N;x++) { let s=0; for (let y=1;y<=N;y++) { if (y<N && B[y][x] && B[s][x] && B[y][x].k==B[s][x].k) continue; if (y-s>=3) { runs.push({len:y-s, cells:[...Array(y-s)].map((_,i)=>[x,s+i])}); for (let i=s;i<y;i++) hit.add(x+','+i); } s = y; } }
    return {hit, runs}; };
  const clear = () => { const {hit, runs} = find(); if (!hit.size) return false; combo++;
    const extra = new Set(hit); hit.forEach(key => { const [x,y] = key.split(',').map(Number), cell = B[y][x]; if (cell.sp == 1) for (let i=0;i<N;i++) { extra.add(i+','+y); } if (cell.sp == 2) for (let i=0;i<N;i++) extra.add(x+','+i); if (cell.sp == 3) for (let yy=0;yy<N;yy++) for (let xx=0;xx<N;xx++) if (B[yy][xx].k == cell.k) extra.add(xx+','+yy); });
    const keep = {}; runs.forEach(r => { if (r.len >= 4) { const [x,y] = r.cells[Math.floor(r.len/2)]; keep[x+','+y] = {k:B[y][x].k, sp: r.len >= 5 ? 3 : (r.cells[0][1]==r.cells[1][1] ? 1 : 2)}; } });
    extra.forEach(key => { const [x,y] = key.split(',').map(Number); pops.push({x:OX+x*S+S/2, y:OY+y*S+S/2, col:COL[B[y][x].k], t:.4}); B[y][x] = keep[key] ? {...keep[key], dy:0} : null; });
    score += Math.round(extra.size * 20 * combo * (combo > 1 ? 1 + .1*A.U('combo') : 1)); api.score(score); A.tone(500+combo*90,.08,'triangle',.05);
    for (let x=0;x<N;x++) { let wy = N-1; for (let y=N-1;y>=0;y--) if (B[y][x]) { const cell = B[y][x]; B[y][x] = null; B[wy][x] = cell; cell.dy = (wy - y)*S; wy--; } for (let y=wy;y>=0;y--) B[y][x] = {k:rnd(), sp:0, dy:(wy+1)*S}; }
    anim = .22; return true; };
  const anyMove = () => { for (let y=0;y<N;y++) for (let x=0;x<N;x++) for (const [dx,dy] of [[1,0],[0,1]]) { const x2=x+dx, y2=y+dy; if (x2>=N||y2>=N) continue; [B[y][x],B[y2][x2]]=[B[y2][x2],B[y][x]]; const ok = find().hit.size>0; [B[y][x],B[y2][x2]]=[B[y2][x2],B[y][x]]; if (ok) return true; } return false; };
  const swap = (a, b) => { const A1 = B[a[1]][a[0]], B1 = B[b[1]][b[0]]; B[a[1]][a[0]] = B1; B[b[1]][b[0]] = A1;
    if (!find().hit.size && !(A1.sp==3 || B1.sp==3)) { B[a[1]][a[0]] = A1; B[b[1]][b[0]] = B1; A.sfx('bad'); return; }
    if (A1.sp == 3 || B1.sp == 3) { const k = A1.sp==3 ? B1.k : A1.k; let n = 0; for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x].k == k || B[y][x].sp==3) { pops.push({x:OX+x*S+S/2, y:OY+y*S+S/2, col:COL[B[y][x].k], t:.4}); B[y][x] = {k:-1}; n++; }
      for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x].k == -1) B[y][x] = null; score += n*40; for (let x=0;x<N;x++) { let wy = N-1; for (let y=N-1;y>=0;y--) if (B[y][x]) { const cell = B[y][x]; B[y][x] = null; B[wy][x] = cell; cell.dy = (wy-y)*S; wy--; } for (let y=wy;y>=0;y--) B[y][x] = {k:rnd(), sp:0, dy:(wy+1)*S}; } anim = .22; A.sfx('win'); }
    combo = 0; moves--; anim = Math.max(anim, .01); };
  c.addEventListener('pointerdown', e => { const q = pt(c, e, w, h); if (st != 'play') { if (st != 'anim' && st != 'quiz') start(); return; } if (anim > 0) return;
    const x = Math.floor((q.x-OX)/S), y = Math.floor((q.y-OY)/S); if (!at(x,y)) { sel = null; return; }
    if (sel && Math.abs(sel[0]-x) + Math.abs(sel[1]-y) == 1) { swap(sel, [x,y]); sel = null; } else { sel = [x,y]; A.sfx('blip'); } });
  const start = () => { if (__skip) { __skip = false; return; } score = 0; moves = 30 + 3*A.U('moves'); level = 1; target = 2500; combo = 0; fill(); for (let k=0;k<A.U('special');k++) { const x = Math.floor(Math.random()*N), y = Math.floor(Math.random()*N); B[y][x].sp = 1 + (k%2); } st = 'play'; api.score(0); };
  const offL = A.loop(dt => { t += dt;
    if (st == 'play') { if (anim > 0) { anim -= dt; for (let y=0;y<N;y++) for (let x=0;x<N;x++) if (B[y][x]) B[y][x].dy = Math.max(0, B[y][x].dy - 900*dt); if (anim <= 0) { if (!clear()) { combo = 0;
          if (score >= target) { level++; target = Math.round(target*2.2); moves += 20; A.sfx('win'); }
          else if (moves <= 0) { st = 'quiz'; learn2(host, api, 'OUT OF MOVES! ANSWER FOR 5 MORE', () => { moves += 5; st = 'play'; }, () => { st = 'over'; A.sfx('over'); stat(api,'gemsBest',score,'max'); api.over(score); }); }
          else if (!anyMove()) fill(); } } } }
    for (const q of pops) q.t -= dt; pops = pops.filter(q => q.t > 0);
    g.fillStyle = '#1a1030'; g.fillRect(0,0,w,h); g.fillStyle = '#2a1a4a'; rr(g, OX-6, OY-6, N*S+12, N*S+12, 12); g.fill();
    g.fillStyle = '#fff'; g.font = '700 18px '+A.font; g.textAlign = 'left'; A.FT(g, 'Score '+A.fmt(score), 24, 30); g.textAlign = 'right'; A.FT(g, 'Moves '+moves, w-24, 30);
    g.font = '600 12px '+A.font; g.fillStyle = '#d8c8ff'; g.textAlign = 'center'; A.FT(g, 'Level '+level+' · reach '+A.fmt(target)+' for +20 moves', w/2, 54);
    if (B) for (let y=0;y<N;y++) for (let x=0;x<N;x++) { const cell = B[y][x]; if (!cell) continue; const px = OX+x*S, py = OY+y*S - (cell.dy||0); if (py < OY-S) continue;
      const on = sel && sel[0]==x && sel[1]==y; g.fillStyle = on ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.05)'; rr(g, px+2, py+2, S-4, S-4, 10); g.fill();
      const col = COL[cell.k] || '#fff', gr = g.createRadialGradient(px+S*.4, py+S*.35, 2, px+S/2, py+S/2, S*.45); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, col); gr.addColorStop(1, col);
      g.fillStyle = gr; g.beginPath(); g.arc(px+S/2, py+S/2, S*.36 * (on ? 1 + .06*Math.sin(t*10) : 1), 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 16px '+A.font; g.textAlign = 'center'; A.FT(g, SH[cell.k]||'', px+S/2, py+S/2+6);
      if (cell.sp) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); if (cell.sp==1) { g.moveTo(px+8, py+S/2); g.lineTo(px+S-8, py+S/2); } else if (cell.sp==2) { g.moveTo(px+S/2, py+8); g.lineTo(px+S/2, py+S-8); } else g.arc(px+S/2, py+S/2, S*.42, 0, TAU); g.stroke(); } }
    for (const q of pops) { g.globalAlpha = q.t*2.5; g.strokeStyle = q.col; g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y, 26 - q.t*40, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    if (st == 'ready') A.overlayText(g, w, h, 'GEM MATCH', __skip ? 'Saved game · tap or press Space to continue' : 'Tap a gem, then a neighbour to swap · tap to start');
    if (st == 'over') A.overlayText(g, w, h, 'OUT OF MOVES', A.fmt(score)+' points · level '+level+' · tap to play again'); });
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  api.snap && api.snap(() => (st == 'play' || st == 'quiz') ? {v:1, B, score, moves, level, target} : null);
  { const R0 = api.resume; if (R0 && R0.v == 1) { try { ({B, score, moves, level, target} = R0); anim = 0; combo = 0; api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] gems resume failed', e); } } }
  return () => { offL(); };
}});

// =====================================================================================================
// MAZE MUNCHER — eat every dot, dodge the ghosts, grab a power berry to turn the tables.
// =====================================================================================================
A.register('maze', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const MAP = ['###################','#........#........#','#o##.###.#.###.##o#','#.................#','#.##.#.#####.#.##.#','#....#...#...#....#','####.### # ###.####','   #.#   G   #.#   ','####.# ##-## #.####','#......#   #......#','####.# ##### #.####','   #.#       #.#   ','####.# ##### #.####','#........#........#','#.##.###.#.###.##.#','#o.#.....P.....#.o#','##.#.#.#####.#.#.##','#....#...#...#....#','#.######.#.######.#','#.................#','###################'];
  const CW = 24, R = MAP.length, Cn = MAP[0].length, {c,g,w,h} = A.canvas(host, Cn*CW, R*CW + 34); c.style.touchAction = 'none';
  let grid, dots, pac, ghosts, st = 'ready', score = 0, lives = 3, level = 1, power = 0, t = 0, want = null, swipe = null;
  const wall = (x, y) => { if (x < 0 || x >= Cn) return false; const ch = (grid[y]||'')[x]; return ch == '#' || ch == '-'; };
  const setup = keepScore => { if (__skip && !keepScore) { __skip = false; return; } grid = MAP.map(r => r.split('')); dots = 0; ghosts = [];
    for (let y=0;y<R;y++) for (let x=0;x<Cn;x++) { const ch = grid[y][x]; if (ch == '.' || ch == 'o') dots++; if (ch == 'P') { pac = {x, y, px:x, py:y, dx:0, dy:0, prog:0}; grid[y][x] = ' '; } if (ch == 'G') { grid[y][x] = ' '; [0,1,2,3].forEach(i => ghosts.push({x:x-1+i%3, y, sx:x-1+i%3, sy:y, dx:0, dy:0, prog:0, col:['#FF4539','#ff8fd0','#64CDF5','#F9BF01'][i], wait:i*2.5, dead:0})); } }
    if (!keepScore) { score = 0; lives = A.lives(3 + A.U('life')); level = 1; } power = 0; api.score(score); };
  const resetPos = () => { pac.x = pac.px; pac.y = pac.py; pac.dx = pac.dy = 0; pac.prog = 0; ghosts.forEach((q,i) => { q.x = q.sx; q.y = q.sy; q.prog = 0; q.dx = q.dy = 0; q.wait = i*2; q.dead = 0; }); };
  const offK = A.keys(e => { const m = {ArrowLeft:[-1,0], a:[-1,0], ArrowRight:[1,0], d:[1,0], ArrowUp:[0,-1], w:[0,-1], ArrowDown:[0,1], s:[0,1]}[e.key]; if (m) want = m; if (st != 'play' && st != 'quiz' && (e.key==' '||e.key=='Enter')) { setup(false); st = 'play'; } });
  c.addEventListener('pointerdown', e => { if (st == 'quiz') return; if (st != 'play') { setup(false); st = 'play'; return; } swipe = pt(c, e, w, h); });
  c.addEventListener('pointerup', e => { if (!swipe) return; const q = pt(c, e, w, h), dx = q.x - swipe.x, dy = q.y - swipe.y; swipe = null;
    if (Math.hypot(dx, dy) < 12) { const px = pac.x*CW+CW/2, py = pac.y*CW+CW/2, ax = q.x - px, ay = q.y - py; want = Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax),0] : [0,Math.sign(ay)]; }
    else want = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx),0] : [0,Math.sign(dy)]; });
  const step = (o, sp, dt, choose) => { o.prog += sp*dt; while (o.prog >= 1) { o.prog -= 1; o.x += o.dx; o.y += o.dy; if (o.x < 0) o.x = Cn-1; if (o.x >= Cn) o.x = 0; choose(o); } if (!o.dx && !o.dy) { o.prog = 0; choose(o); } };
  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && lives==1, boss: false})); t += dt;
    if (st == 'play') { const sp = 6.2 + level*.25;
      step(pac, sp, dt, o => { if (want && !wall(o.x+want[0], o.y+want[1])) { o.dx = want[0]; o.dy = want[1]; } if (wall(o.x+o.dx, o.y+o.dy)) { o.dx = 0; o.dy = 0; }
        const ch = grid[o.y][o.x]; if (ch == '.' || ch == 'o') { grid[o.y][o.x] = ' '; dots--; score += ch == 'o' ? 50 : 10; api.score(score); if (ch == 'o') { power = 7 - Math.min(4, level*.5) + A.U('power'); A.sfx('win'); } else A.tone(660,.03,'square',.02); } });
      power = Math.max(0, power - dt);
      ghosts.forEach(q => { if (q.wait > 0) { q.wait -= dt; return; } const gs = (q.dead ? 12 : power > 0 ? 3.6 : 4.6 + level*.3) * (q.dead ? 1 : 1 - .06*A.U('slow'));
        step(q, gs, dt, o => { const opts = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy]) => !wall(o.x+dx, o.y+dy) && !(dx == -o.dx && dy == -o.dy && (o.dx||o.dy)));
          const tx = o.dead ? o.sx : pac.x, ty = o.dead ? o.sy : pac.y; if (o.dead && o.x == o.sx && o.y == o.sy) o.dead = 0;
          if (!opts.length) { o.dx = -o.dx; o.dy = -o.dy; return; }
          opts.sort((a, b) => Math.hypot(o.x+a[0]-tx, o.y+a[1]-ty) - Math.hypot(o.x+b[0]-tx, o.y+b[1]-ty)); const pick = (power > 0 && !o.dead) ? opts[opts.length-1] : Math.random() < .2 ? opts[Math.floor(Math.random()*opts.length)] : opts[0]; o.dx = pick[0]; o.dy = pick[1]; });
        const gx = q.x + q.dx*q.prog, gy = q.y + q.dy*q.prog, px = pac.x + pac.dx*pac.prog, py = pac.y + pac.dy*pac.prog;
        if (!q.dead && Math.hypot(gx-px, gy-py) < .7) { if (power > 0) { q.dead = 1; score += 200; A.sfx('coin'); api.score(score); } else if (!A.immortal) { lives--; A.sfx('bad'); if (lives <= 0) { st = 'quiz'; learn2(host, api, 'CAUGHT! ANSWER TO KEEP A LIFE', () => { lives = 1; resetPos(); st = 'play'; }, () => { st = 'over'; A.sfx('over'); stat(api,'mazeLevel',level,'max'); api.over(score); }); } else resetPos(); } } });
      if (dots <= 0) { level++; score += 500; A.sfx('win'); setup(true); } }
    // draw
    g.fillStyle = '#05050f'; g.fillRect(0,0,w,h);
    for (let y=0;y<R;y++) for (let x=0;x<Cn;x++) { const ch = grid ? grid[y][x] : MAP[y][x];
      if (ch == '#') { g.fillStyle = '#1a2a8a'; rr(g, x*CW+2, y*CW+2, CW-4, CW-4, 6); g.fill(); g.strokeStyle = '#4a6aff'; g.lineWidth = 1.5; g.stroke(); }
      if (ch == '-') { g.fillStyle = '#ff8fd0'; g.fillRect(x*CW, y*CW+CW/2-2, CW, 4); }
      if (ch == '.') { g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(x*CW+CW/2, y*CW+CW/2, 2.6, 0, TAU); g.fill(); }
      if (ch == 'o') { g.fillStyle = '#D5F367'; g.beginPath(); g.arc(x*CW+CW/2, y*CW+CW/2, 6 + Math.sin(t*6)*1.5, 0, TAU); g.fill(); } }
    if (pac && grid) { const px = (pac.x + pac.dx*pac.prog)*CW+CW/2, py = (pac.y + pac.dy*pac.prog)*CW+CW/2, ang = Math.atan2(pac.dy, pac.dx||(pac.dy?0:1)), mo = .25 + .22*Math.abs(Math.sin(t*12));
      A.charAnim(g, px, py, {seed:13, box:[-CW*.6, -CW*.6, CW*1.2, CW*1.2], feet:CW*.42}, performance.now()/1000, g => { g.translate(-px, -py);   /* ART 5: muncher + ghosts */
      g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(px, py); g.arc(px, py, CW*.42, ang+mo, ang+TAU-mo); g.fill(); g.fillStyle = '#121313'; g.beginPath(); g.arc(px + Math.cos(ang-1.2)*4, py + Math.sin(ang-1.2)*4, 1.8, 0, TAU); g.fill(); });
      ghosts.forEach((q, qi) => { const gx = (q.x + q.dx*q.prog)*CW+CW/2, gy = (q.y + q.dy*q.prog)*CW+CW/2, scared = power > 0 && !q.dead;
        A.charAnim(g, gx, gy, {seed:qi*1.7, box:[-CW*.6, -CW*.7, CW*1.2, CW*1.3], feet:CW*.38}, performance.now()/1000, g => { g.translate(-gx, -gy);
        if (!q.dead) { g.fillStyle = scared ? (power < 2 && Math.sin(t*16) > 0 ? '#fff' : '#2f4aff') : q.col; g.beginPath(); g.arc(gx, gy-2, CW*.4, Math.PI, 0); g.lineTo(gx+CW*.4, gy+CW*.38); for (let k=0;k<4;k++) g.lineTo(gx+CW*.4 - (k+.5)*CW*.2, gy+CW*.38 - (k%2?0:4)); g.lineTo(gx-CW*.4, gy+CW*.38); g.fill(); }
        g.fillStyle = '#fff'; g.beginPath(); g.arc(gx-4, gy-3, 3.2, 0, TAU); g.arc(gx+4, gy-3, 3.2, 0, TAU); g.fill(); g.fillStyle = '#121313'; g.beginPath(); g.arc(gx-4+q.dx*1.4, gy-3+q.dy*1.4, 1.5, 0, TAU); g.arc(gx+4+q.dx*1.4, gy-3+q.dy*1.4, 1.5, 0, TAU); g.fill(); }); }); }
    g.fillStyle = '#fff'; g.font = '700 16px '+A.font; g.textAlign = 'left'; A.FT(g, 'Score '+A.fmt(score)+'   Level '+level, 10, R*CW+22); g.textAlign = 'right'; A.FT(g, '❤'.repeat(Math.max(0, Math.min(lives, 6))), w-10, R*CW+22);
    if (st == 'ready') A.overlayText(g, w, h, 'MAZE MUNCHER', __skip ? 'Saved game · tap or press Space to continue' : 'Arrows / WASD or swipe · eat the dots · tap to start');
    if (st == 'over') A.overlayText(g, w, h, 'CAUGHT!', A.fmt(score)+' points · level '+level+' · tap to play again'); });
  setup(false); st = 'ready';
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  api.snap && api.snap(() => (st == 'play' || st == 'quiz') ? {v:1, grid, dots, pac, ghosts, score, lives, level, power} : null);
  { const R0 = api.resume; if (R0 && R0.v == 1) { try { ({grid, dots, pac, ghosts, score, lives, level, power} = R0); api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] maze resume failed', e); } } }
  return () => { offK(); offL(); };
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
  const SK = [{k:'plain', n:'Dart', need:0}, {k:'pine', n:'Pine Dart', need:2000}, {k:'tail', n:'Fire Tail', need:6000}, {k:'star', n:'Gold Star', need:15000}];   /* ship looks, earned by your best score */
  const skNow = () => { const e = SK.find(x => x.k == REC.sk); return e && rn('bs') >= e.need ? e.k : 'plain'; };
  let pops = [], brk = 0, lost = 0, shT = 0, overT = 0, banT = 0, banTxt = '', banQ = [], newSk = '', newBest = false, best0 = 0, helpOpen = false, helpEl = null, resumed = false, bgC = null, thrustOn = false;
  const banner = s2 => { if (banT > 0) { if (banQ.length < 3) banQ.push(s2); } else { banTxt = s2; banT = 1.7; } };
  const starPath = (q, x, y, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); };
  // the ship on any canvas, nose to the right, drawn around (0, 0). fl = flame length 0..1
  const shipTo = (q, look, fl) => { q.lineJoin = 'round'; q.lineCap = 'round';
    if (fl > 0) { q.fillStyle = '#E08A4A'; q.strokeStyle = INK; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-6, -5.5); q.lineTo(-11 - 11*fl, 0); q.lineTo(-6, 5.5); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#F6E3A1'; q.beginPath(); q.moveTo(-6, -2.5); q.lineTo(-8 - 6*fl, 0); q.lineTo(-6, 2.5); q.closePath(); q.fill(); }
    q.fillStyle = look == 'pine' ? '#7FA66B' : look == 'tail' ? '#E08A4A' : look == 'star' ? '#E2B84A' : '#6FB6D9'; q.strokeStyle = INK; q.lineWidth = 2.5;
    q.beginPath(); q.moveTo(17, 0); q.lineTo(-11, -11); q.lineTo(-5, 0); q.lineTo(-11, 11); q.closePath(); q.fill(); q.stroke();
    if (look == 'pine' || look == 'tail') { q.strokeStyle = look == 'pine' ? '#3F6B4A' : '#FBF7EE'; q.lineWidth = look == 'pine' ? 2 : 2.6; q.beginPath(); q.moveTo(-6.5, -6.4); q.lineTo(0, -3.6); q.moveTo(-6.5, 6.4); q.lineTo(0, 3.6); q.stroke(); }
    q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = 1.4;
    if (look == 'star') { starPath(q, 2, 0, 5.2); q.fill(); q.stroke(); } else { q.beginPath(); q.arc(4, 0, 3.3, 0, TAU); q.fill(); q.stroke(); } };
  // one comet on any canvas (the sky and the card)
  const rockTo = (q, x, y, rad, s, rot, pts) => { q.save(); q.translate(x, y); q.rotate(rot); q.lineJoin = 'round'; q.fillStyle = RCOL[s] || RCOL[3]; q.strokeStyle = INK; q.lineWidth = Math.max(1.6, Math.min(2.8, rad*.16));
    q.beginPath(); pts.forEach((k, i) => { const a = i/pts.length*TAU; q.lineTo(Math.cos(a)*rad*k, Math.sin(a)*rad*k); }); q.closePath(); q.fill(); q.stroke();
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
      const ne = SK.filter(e => e.need > b4 && e.need <= score).pop(); if (ne) { REC.sk = ne.k; newSk = ne.n; banner('NEW SHIP: ' + ne.n.toUpperCase()); saveRec(); } } };
  // the hooks below are called from the old rule lines. They only count and draw.
  const onBreak = (r, pts) => { brk++; REC.n = rn('n') + 1; pops.push({x:clamp(r.x, 26, w - 26), y:clamp(r.y - 6, 50, h - 12), txt:'+'+pts, col:pts >= 100 ? '#E2B84A' : '#FBF7EE', big:pts >= 100, life:.9}); if (pops.length > 8) pops.shift(); track(); };
  const onLost = () => { lost++; if (!A.lowFx) shT = .3; if (lives > 0) { pops.push({x:clamp(ship.x, 80, w - 80), y:clamp(ship.y - 22, 60, h - 20), txt:lives + (lives == 1 ? ' SHIP LEFT' : ' SHIPS LEFT'), col:'#F3C2B8', big:false, life:1.5}); if (pops.length > 8) pops.shift(); } saveRec(); };
  const onWave = (n, bonus) => { REC.wc = rn('wc') + 1; banner('WAVE ' + n + ' CLEARED  +' + A.fmt(bonus)); track(); saveRec(); };
  const endRun = () => { REC.g = rn('g') + 1; track(); saveRec(); overT = .7; };
  const fxStep = dt => { if (shT > 0) shT -= dt; if (overT > 0) overT -= dt;
    if (banT > 0) { banT -= dt; if (banT <= 0 && banQ.length) { banTxt = banQ.shift(); banT = 1.7; } }
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 20*dt; if (pops[i].life <= 0) pops.splice(i, 1); } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pill = (x, y, pw2, ph, fill) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y, pw2, ph, ph/2); g.fill(); g.stroke(); };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, w/2, h/2 - 84, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 48 + i*23, w - 28));
    g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'How to play', w/2, HB.y + 25); };
  const draw = () => { const look = skNow(); if (!bgC) bgC = mkBg();
    g.save(); if (shT > 0 && !A.lowFx) g.translate((Math.random() - .5)*8*shT/.3, (Math.random() - .5)*8*shT/.3);
    g.drawImage(bgC, 0, 0, w, h);
    for (const s of stars) { g.fillStyle = 'rgba(251,247,238,'+(A.lowFx ? .3 + s.z*.6 : (.3 + s.z*.6)*(.65 + .35*Math.sin(t*2.2 + s.z*40))).toFixed(2)+')'; g.fillRect(s.x, s.y, s.z > .7 ? 2 : 1, s.z > .7 ? 2 : 1); }
    if (rocks) { for (const r of rocks) { const sp = Math.hypot(r.vx, r.vy); if (sp > 1) { g.save(); g.translate(r.x, r.y); g.rotate(Math.atan2(r.vy, r.vx)); g.globalAlpha = .2; g.fillStyle = '#BFE3EE'; g.beginPath(); g.moveTo(0, -r.r*.8); g.lineTo(-r.r*(1.6 + sp/90), 0); g.lineTo(0, r.r*.8); g.closePath(); g.fill(); g.restore(); } }
      g.globalAlpha = 1; for (const r of rocks) rockTo(g, r.x, r.y, r.r, r.s, r.rot, r.pts); }
    if (shots) for (const s of shots) { if (!A.lowFx) { g.strokeStyle = 'rgba(213,243,103,.4)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx*.03, s.y - s.vy*.03); g.stroke(); } g.fillStyle = '#D5F367'; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.arc(s.x, s.y, 3.2, 0, TAU); g.fill(); g.stroke(); }
    for (const q of parts) { g.globalAlpha = Math.min(1, q.t*2); g.fillStyle = q.col; g.fillRect(q.x - 1.5, q.y - 1.5, 3.5, 3.5); } g.globalAlpha = 1;
    if (ship && (st == 'play' || st == 'quiz')) {
      // the dotted ring means the ship cannot be hit yet; it blinks in its last 0.8 s
      if (inv > 0) { g.globalAlpha = inv < .8 ? (Math.sin(t*26) > 0 ? .9 : .25) : .85; g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.setLineDash([5, 6]); g.lineDashOffset = A.lowFx ? 0 : -t*18; g.beginPath(); g.arc(ship.x, ship.y, 23, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      const fl = thrustOn && st == 'play' ? (A.lowFx ? .7 : .5 + .5*Math.abs(Math.sin(t*38))) : 0;
      g.save(); g.translate(ship.x, ship.y); g.rotate(ship.a); A.charAnim(g, 0, 0, {seed:15, box:[-16, -16, 36, 32], feet:10}, t, g2 => shipTo(g2, look, fl)); g.restore(); }
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.3); g.font = '800 '+(q.big ? 20 : 15)+'px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // score, wave and ships
    g.textAlign = 'center'; g.font = '700 15px '+A.font; pill(8, 6, 118, 26, '#FBF7EE'); g.fillStyle = INK; A.FT(g, A.fmt(score||0)+' pts', 67, 24, 104);
    pill(w/2 - 46, 6, 92, 26, '#FBF7EE'); g.fillStyle = INK; A.FT(g, 'Wave '+(wave||1), w/2, 24, 80);
    { const n = Math.max(0, lives||0), lastS = st == 'play' && n == 1; pill(w - 126, 6, 118, 26, lastS ? '#E2B84A' : '#FBF7EE'); const mini = x => { g.save(); g.translate(x, 20); g.rotate(-Math.PI/2); g.scale(.58, .58); shipTo(g, look, 0); g.restore(); };
      if (lastS) { g.fillStyle = INK; g.font = '700 13px '+A.font; A.FT(g, 'LAST SHIP', w - 67, 24, 104); } else if (n <= 5) { for (let i = 0; i < n; i++) mini(w - 67 - (n - 1)*10 + i*20); } else { mini(w - 98); g.fillStyle = INK; g.font = '700 15px '+A.font; A.FT(g, 'x '+n, w - 56, 24, 60); } }
    if (banT > 0 && st == 'play') { const k = Math.min(1, (1.7 - banT)/.12), a2 = Math.min(1, banT/.25); g.globalAlpha = a2; pill(w/2 - 125*k, 44, 250*k, 28, '#E2B84A'); if (k >= 1) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 14px '+A.font; A.FT(g, banTxt, w/2, 63, 234); } g.globalAlpha = 1; }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    const go = TOUCH ? 'Tap or press Space' : 'Click or press Space';
    if (st == 'ready') overlay('COMET DASH', __skip ? ['Saved game', go+' to continue'] : ['Left and Right turn  ·  Up thrusts  ·  Space fires', 'or hold a finger where you want to fly', 'Break every comet. Big ones split in two!', go+' to start']);
    if (st == 'over') overlay(newBest && score > 0 ? 'NEW BEST!' : 'SHIP LOST', [A.fmt(score)+' points  ·  wave '+wave, brk+(brk == 1 ? ' comet' : ' comets')+' broken', 'Best score: '+A.fmt(rn('bs')), newSk ? 'New ship: '+newSk+'!' : '', go+' to fly again'].filter(Boolean), newBest && score > 0 ? '#E2B84A' : null); };
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = () => { if (helpOpen || st == 'play' || st == 'quiz') return; helpOpen = true; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'cd-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:8px 12px;width:462px;max-height:470px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    const line = (hd, tx) => { const d = mk('div', 'font-size:11.5px;line-height:1.24;margin:0 0 3px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    card.appendChild(mk('div', 'font-size:16px;font-weight:700;margin:0 0 3px', 'How to play'));
    line('Keys.', 'Left and Right (or A and D) turn the ship. Up (or W) fires the engine. Space shoots; you can hold it down.');
    line('Finger or mouse.', 'Hold a finger on the sky. The ship turns toward it and shoots by itself. Far from the ship it also flies there; close to the ship it stays put and aims.');
    line('Drift.', 'The ship keeps gliding: turn round and fire the engine to slow down.');
    line('Comets.', 'A big comet breaks into two middle ones, and each of those into two small ones. Small ones are the fastest.');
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
    const row = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px'); const cur = skNow();
    SK.forEach(e => { const open = rn('bs') >= e.need, bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'); cv.width = 68; cv.height = 60; cv.style.cssText = 'width:34px;height:30px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(17, 16); q.rotate(-Math.PI/2); q.scale(.86, .86); shipTo(q, e.k, .6);
      bt.append(cv, mk('div', '', open ? e.n : e.need.toLocaleString('en-US')+' points')); if (open) bt.onclick = () => { REC.sk = e.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:13.5px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'cd-ok'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey = e => { if (!helpOpen) return; if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  const reset = () => { newSk = ''; pops.length = 0; banT = 0; banQ.length = 0; shT = 0; newBest = false; best0 = rn('bs'); if (__skip) { __skip = false; return; } ship = {x:w/2, y:h/2, vx:0, vy:0, a:-Math.PI/2}; shots = []; parts = []; score = 0; lives = A.lives(3 + A.U('life')); wave = 0; inv = 2 + 2*A.U('shield'); spawnWave(); api.score(0); brk = 0; lost = 0; };
  // a game starts (or a saved one goes on) unless the card is open, a question is up, or the end screen has only just appeared (0.7 s)
  const begin = () => { if (helpOpen || st == 'quiz' || overT > 0) return; reset(); st = 'play'; track(); };
  const boom = (x, y, col, n) => { if (low()) n = Math.min(n, 4); for (let i=0;i<n;i++) { const a = Math.random()*TAU, s = 40 + Math.random()*140; parts.push({x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, t:.5+Math.random()*.4, col}); } };
  // 38z: a held Space (you were shooting when the last ship broke) no longer starts the next game at once; Caps Lock no longer stops A, D and W
  const offK = A.keys(e => { if (helpOpen) return; keys[e.key] = true; if (e.key.length == 1) keys[e.key.toLowerCase()] = true; if (st != 'play' && st != 'quiz' && (e.key == ' ' || e.key == 'Enter') && !e.repeat) begin(); });
  const ku = e => { keys[e.key] = false; if (e.key.length == 1) keys[e.key.toLowerCase()] = keys[e.key.toUpperCase()] = false; }; window.addEventListener('keyup', ku);
  const blur = () => { keys = {}; touch = null; }; window.addEventListener('blur', blur);   /* no stuck keys after the window loses focus */
  c.addEventListener('pointerdown', e => { if (helpOpen || st == 'quiz') return; if (st != 'play') { const q = pt(c, e, w, h); if (q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp(); return; } begin(); return; } touch = pt(c, e, w, h); try { c.setPointerCapture(e.pointerId); } catch(x) {} });
  c.addEventListener('pointermove', e => { if (touch) touch = pt(c, e, w, h); });
  const tup = () => { touch = null; }; c.addEventListener('pointerup', tup); c.addEventListener('pointercancel', tup);
  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && lives==1, boss: false})); t += dt;
    if (st == 'play') { let turn = (keys.ArrowLeft||keys.a ? -1 : 0) + (keys.ArrowRight||keys.d ? 1 : 0), thrust = keys.ArrowUp||keys.w, fire = keys[' '];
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
  api.snap && api.snap(() => (st == 'play' || st == 'quiz') ? {v:1, ship, rocks, shots, score, lives, wave, inv, brk, lost} : null);
  { const R0 = api.resume; if (R0 && R0.v == 1) { try { ({ship, rocks, shots, score, lives, wave, inv} = R0); parts = []; api.score(score); __skip = true; st = 'ready'; resumed = true; const n0 = k => Math.max(0, Math.floor(+R0[k] || 0)); brk = n0('brk'); lost = n0('lost'); } catch(e) { console.error('[save] comets resume failed', e); } } }
  A._dbg = A._dbg || {}; A._dbg.comets = { gp: () => ({st, score, lives, wave, inv, brk, lost, ship:ship && {x:ship.x, y:ship.y, a:ship.a, vx:ship.vx, vy:ship.vy}, rocks:rocks ? rocks.map(r => [Math.round(r.x), Math.round(r.y), r.s]) : [], shots:shots ? shots.length : 0, parts:parts.length, pops:pops.map(q => q.txt), helpOpen, HB, rec:REC, recBad, look:skNow(), newSk, newBest, overT, ban:banT > 0 ? banTxt : '', shT, resumed, finger:touch && {x:touch.x, y:touch.y}, thrust:thrustOn, isTouch:TOUCH}),
    help: () => openHelp(), set: o => { if (o.lives != null) lives = o.lives; if (o.inv != null) inv = o.inv; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); } if (o.wave != null) wave = o.wave; },
    // put still comets on the sky ([x, y, size 1..3] each); an empty list clears the wave on the next frame
    rocks: list => { rocks = list.map(q => ({x:q[0], y:q[1], vx:0, vy:0, s:q[2], r:q[2]*14, rot:0, vr:0, pts:[.95, .8, 1, .85, 1.05, .9, .8, 1, .9, 1.05]})); },
    ship: (x, y, a) => { if (!ship) return; ship.x = x; ship.y = y; ship.a = a; ship.vx = ship.vy = 0; shots = []; } };
  return () => { offK(); offL(); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); window.removeEventListener('keydown', helpKey, true); closeHelp(); saveRec(); try { delete A._dbg.comets; } catch(e) {} };
}});

// =====================================================================================================
// LUMBER JUMP — chop the tree from the left or right side; dodge the branches; don't run out of time.
// =====================================================================================================
A.register('lumber', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const {c,g,w,h} = A.canvas(host, 420, 540); c.style.touchAction = 'none';
  let hats = 0; let st = 'ready', side = -1, logs = [], score = 0, time = 1, t = 0, chopT = 0, flying = [];
  const newLog = () => { const prev = logs.length ? logs[logs.length-1] : 0; const r = Math.random(); return prev ? 0 : r < .35 ? -1 : r < .7 ? 1 : 0; };
  const reset = () => { if (__skip) { __skip = false; return; } logs = [0,0,0]; while (logs.length < 9) logs.push(newLog()); score = 0; time = 1; side = -1; hats = A.U('helmet'); api.score(0); };
  const chop = s => { if (st == 'quiz') return; if (st != 'play') { reset(); st = 'play'; return; } side = s; if (logs[0] == side) return die();
    flying.push({side, t:0, b:logs[0]}); logs.shift(); logs.push(newLog()); chopT = .1; score++; api.score(score); time = Math.min(1, time + .06*(1 + .15*A.U('chop'))); A.tone(240 + (score%5)*30, .05, 'square', .04);
    if (logs[0] == side) die(); };
  const die = () => { if (hats > 0) { hats--; A.sfx('bad'); logs[0] = 0; time = Math.max(time, .4); return; } st = 'quiz'; learn2(host, api, 'BONK! ANSWER TO KEEP CHOPPING', () => { logs[0] = 0; time = Math.max(time, .5); st = 'play'; }, () => { st = 'over'; A.sfx('over'); stat(api,'lumberBest',score,'max'); api.over(score); }); };
  const offK = A.keys(e => { if (e.key == 'ArrowLeft' || e.key == 'a') chop(-1); else if (e.key == 'ArrowRight' || e.key == 'd') chop(1); else if ((e.key == ' ' || e.key == 'Enter') && st != 'play' && st != 'quiz') { reset(); st = 'play'; } });
  c.addEventListener('pointerdown', e => { const q = pt(c, e, w, h); chop(q.x < w/2 ? -1 : 1); });
  const offL = A.loop(dt => { t += dt; chopT = Math.max(0, chopT - dt);
    if (st == 'play') { time -= dt * (.14 + Math.min(.5, score*.004)) * (1 - .08*A.U('slow')); if (time <= 0) die(); }
    for (const f of flying) f.t += dt; flying = flying.filter(f => f.t < .6);
    const sky = g.createLinearGradient(0,0,0,h); sky.addColorStop(0, '#9fd8ff'); sky.addColorStop(1, '#e8f8ff'); g.fillStyle = sky; g.fillRect(0,0,w,h);
    g.fillStyle = '#3fae5a'; for (let i=0;i<6;i++) { g.beginPath(); g.moveTo(i*80-20, h-60); g.lineTo(i*80+20, h-200-(i%2)*40); g.lineTo(i*80+60, h-60); g.fill(); }
    g.fillStyle = '#5a8a3a'; g.fillRect(0, h-60, w, 60);
    const TW = 70, tx = w/2 - TW/2, LH = 56; g.fillStyle = '#8D5B1D'; g.fillRect(tx, 0, TW, h-60);
    logs.forEach((b, i) => { const y = h - 60 - (i+1)*LH; g.fillStyle = i%2 ? '#9a6a2a' : '#8D5B1D'; g.fillRect(tx, y, TW, LH); g.strokeStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.moveTo(tx+10, y+LH*.5); g.lineTo(tx+TW-10, y+LH*.5); g.stroke();
      if (b) { const bx = b < 0 ? tx - 90 : tx + TW; g.fillStyle = '#6b4a2b'; rr(g, bx, y + LH*.3, 90, 16, 6); g.fill(); g.fillStyle = '#3fae5a'; g.beginPath(); g.arc(b < 0 ? bx + 6 : bx + 84, y + LH*.3 + 8, 16, 0, TAU); g.fill(); } });
    for (const f of flying) { const y = h - 60 - LH + f.t*60, x = tx + f.side*-1*f.t*500; g.save(); g.translate(x + TW/2, y + LH/2); g.rotate(f.side*-f.t*6); g.fillStyle = '#9a6a2a'; g.fillRect(-TW/2, -LH/2, TW, LH); g.restore(); }
    // the lumberjack
    const lx = side < 0 ? tx - 40 : tx + TW + 40, ly = h - 60; g.save(); g.translate(lx, ly); g.scale(side < 0 ? 1 : -1, 1);
    A.charAnim(g, 0, 0, {seed:12, box:[-24, -88, 84, 98], feet:0, flash:0}, performance.now()/1000, g => {   /* ART 5 */
    g.fillStyle = '#FF4539'; rr(g, -12, -46, 24, 30, 6); g.fill(); g.fillStyle = '#121313'; g.fillRect(-12, -36, 24, 3); g.fillRect(-12, -26, 24, 3);
    g.fillStyle = '#2f5d99'; g.fillRect(-11, -18, 9, 18); g.fillRect(2, -18, 9, 18); g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(0, -56, 10, 0, TAU); g.fill(); g.fillStyle = '#6b4226'; g.beginPath(); g.arc(0, -52, 9, 0, Math.PI); g.fill();
    g.save(); g.translate(12, -36); g.rotate(chopT > 0 ? .3 : -1.1); g.fillStyle = '#8D5B1D'; g.fillRect(0, -3, 34, 5); g.fillStyle = '#c9ccd1'; g.beginPath(); g.moveTo(30, -10); g.lineTo(42, -6); g.lineTo(42, 8); g.lineTo(30, 6); g.fill(); g.restore(); }); g.restore();
    g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, w/2-100, 16, 200, 14, 7); g.fill(); g.fillStyle = time > .3 ? C.lime : C.red; rr(g, w/2-100, 16, 200*Math.max(0, time), 14, 7); g.fill();
    g.fillStyle = '#121313'; g.font = '700 30px '+A.font; g.textAlign = 'center'; A.FT(g, String(score), w/2, 70);
    if (st == 'ready') A.overlayText(g, w, h, 'LUMBER JUMP', __skip ? 'Saved game · tap or press Space to continue' : 'Tap left / right (or ← →) to chop · dodge branches');
    if (st == 'over') A.overlayText(g, w, h, 'TIMBER!', score+' logs · tap to chop again'); });
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  api.snap && api.snap(() => (st == 'play' || st == 'quiz') ? {v:1, logs, score, time, side, hats} : null);
  { const R0 = api.resume; if (R0 && R0.v == 1) { try { ({logs, score, time, side, hats} = R0); api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] lumber resume failed', e); } } }
  return () => { offK(); offL(); };
}});
})();
