// Wilderland Arcade · COG HOLLOW · OVERVIEW MODE, stage B2 (cog-overview.js, 33t). Jonah's brief of Dec 14 (specs/cog-brief-dec14.md, Part B): "a button that
// shows the map as a heat map of money made, jams and power use." Spec: specs/cog-areas.md (Part B).
// The OVERVIEW button (top bar, no key) dims the map and colours every machine by one of three things, picked on a strip above the tool bar:
//   MONEY  what each machine makes is worth, in coins a minute at list price (a dock: the coins it really took in; a Factory Box: what its design puts out)
//   JAMS   stuck (red), working (green), waiting (grey), from the game's own jam finder (CX.jams)
//   POWER  how much each machine uses (dull to bright), what makes power (teal), hollow = not working right now
// Everything is MEASURED from the running factory, nothing is simulated again: every 2 seconds the count of things each machine has finished (b.made, which
// the game keeps anyway) is noted, and the rate is the change over the last 30 to 60 seconds. Nothing is saved: the overview adds no field to a save.
// The map keeps working while the overview is on (build, Look, Remove). Escape or "Close overview" leaves it; Escape never closes the game from it.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K; if (!CX.K) return;
  const INK = '#121313', VIEWS = [['money', 'Money'], ['jams', 'Jams'], ['power', 'Power']], FONT = '"Uncut Sans",system-ui,sans-serif';
  const fmt = n => n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? String(Math.round(n)) : String(Math.round(n*10)/10);
  const short = n => n >= 1e6 ? Math.round(n/1e5)/10 + 'M' : n >= 1e4 ? Math.round(n/1e3) + 'k' : n >= 1e3 ? Math.round(n/100)/10 + 'k' : n >= 10 ? String(Math.round(n)) : n > 0 ? String(Math.round(n*10)/10) : '';
  const hex = c => { const v = parseInt(c.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const ramp = stops => { const S = stops.map(hex); return f => { f = Math.max(0, Math.min(1, f))*(S.length - 1); const i = Math.min(S.length - 2, Math.floor(f)), t = f - i, a = S[i], b = S[i + 1]; return 'rgb(' + Math.round(a[0] + (b[0] - a[0])*t) + ',' + Math.round(a[1] + (b[1] - a[1])*t) + ',' + Math.round(a[2] + (b[2] - a[2])*t) + ')'; }; };
  const R_MONEY = ramp(['#5a4a3a', '#d9a441', '#fff1a8']), R_POWER = ramp(['#5a3f3a', '#c9694a', '#ffd08a']), C_STUCK = '#e0523f', C_WORK = '#8fb36a', C_WAIT = '#77717f', C_MAKE = '#5f9aa0', C_OFF = '#4a4650';
  let mode = null, lastMode = 'money', strip = null, legEl = null, btn = null, data = null, dataT = 0, sampT = 0;
  // ---------- measuring: counters noted every 2 s; a rate is the change since a note 30 to 60 s old ----------
  const ST = new WeakMap(), DOCK = new WeakMap(), LASTR = new WeakMap(), WK = new WeakMap(); let pend = null;
  const isDock = b => b.t == 'dock' || b.t == 'dock2', isMach = b => b.t == 'gath' || !!(K().BD[b.t] && K().BD[b.t].rec);
  const count = b => isDock(b) ? (DOCK.get(b) || 0) : (b.made || 0);
  const note = (b, t) => { const n = count(b); let s = ST.get(b); if (!s || n < s.b[1]) { ST.set(b, {a:[t, n], b:[t, n]}); return; } if (t - s.b[0] >= 30) { s.a = s.b; s.b = [t, n]; } };
  const rate = (b, t) => { const s = ST.get(b); if (!s) return null; const secs = t - s.a[0]; return secs < 4 ? null : Math.max(0, count(b) - s.a[1])/secs; };   /* a second; null = still measuring */
  // a dock's coins: the game sells in its own accept() after the add-ons have had their say. A sale is known by G.soldAll going up by exactly one before
  // anything else is offered anywhere; its coins are worked out the way the game does (list price x CX.sell). Things the dock keeps for its store pay nothing.
  const settle = () => { if (!pend) return; const k = K(), G = k.G, q = pend; pend = null; if ((G.soldAll || 0) !== q[2] + 1 || !k.IT[q[1]]) return; DOCK.set(q[0], (DOCK.get(q[0]) || 0) + k.IT[q[1]].v*(CX.sell ? CX.sell(q[1]) : 1)); };
  const ac0 = CX.accept; CX.accept = (b, k, from) => { if (pend) settle(); const r = ac0 ? ac0(b, k, from) : null; if (r == null && b && isDock(b)) pend = [b, k, K().G.soldAll || 0]; return r; };
  const recVal = (b, i) => { const k = K(), R = k.BD[b.t].rec[i]; return R ? Object.entries(R.out).reduce((a, [q, n]) => a + n*((k.IT[q] || {}).v || 0), 0) : 0; };
  const sample = t => { const k = K(); for (const b of Object.values(k.G.b)) { if (!b || !k.BD[b.t]) continue; seen(b, t); if (isDock(b)) note(b, t); else if (k.BD[b.t].rec) { if (b.cur != null) LASTR.set(b, b.cur); note(b, t); } } };
  const busy = b => b.t == 'boiler' ? !!b.on : b.t == 'gath' ? !!K().nodeAt(b.x, b.y) && b.out.length < 2 + (CX.buf ? CX.buf(b) : 0) : b.t == 'box' ? !b.why : b.cur != null;
  // a machine that stops for a moment between two things is still working: it counts as working for 3 seconds after it last was (so squares do not blink)
  const seen = (b, t) => { if (busy(b)) WK.set(b, t); }, working = b => busy(b) || K().now() - (WK.get(b) || -9) < 3;
  // coins a minute for one building (null = still measuring, undefined = not a thing that makes money)
  const money = (b, t, stuck) => { const k = K(); if (isDock(b)) { const r = rate(b, t); return r == null ? null : r*60; }
    if (b.t == 'gath') { const q = k.nodeAt(b.x, b.y); return q && busy(b) ? ((k.IT[q] || {}).v || 0)*60/k.GATH_T*(CX.spd ? CX.spd(b) : 1) : 0; }
    if (b.t == 'box') { const r = CX.box && CX.box.rateOf(b.cu); return r && !stuck ? CX.box.worth(r) : 0; }
    if (!k.BD[b.t].rec) return undefined; const r = rate(b, t); if (r == null) return null; const i = b.rc != null ? b.rc : b.cur != null ? b.cur : LASTR.has(b) ? LASTR.get(b) : 0; return r*60*recVal(b, i); };
  const power = b => { const k = K(); if (b.t == 'boiler') return {give:b.on ? (CX.pwC ? CX.pwC.BOIL : 30)*(CX.pwMk ? CX.pwMk(b) : 1)*(CX.rs && CX.rs('turbine') ? 1.5 : 1) : 0};
    if (b.t == 'wheel') return {give:CX.ground && CX.G_ && CX.ground(b.x, b.y) == CX.G_.WATER ? (CX.pwC ? CX.pwC.WHEEL : 10)*(CX.pwMk ? CX.pwMk(b) : 1) : 0};
    if (b.t == 'box') { const r = CX.box && CX.box.rateOf(b.cu); return r && r.pw > 0 ? {use:r.pw} : null; } if (!isMach(b)) return null; return {use:CX.pwUse ? CX.pwUse(b) : ((CX.PW || {})[b.t] || 3)*(1 + .2*((b.mk || 1) - 1))}; };
  // ---------- what the map shows: worked out twice a second while the overview is on ----------
  const compute = () => { const k = K(), G = k.G, t = k.now(), bs = Object.values(G.b).filter(b => b && k.BD[b.t]), tiles = []; let legend = [], line = ''; for (const b of bs) seen(b, t);
    const jl = CX.jams ? CX.jams() : [], stuckAt = new Set(jl.filter(j => j.x >= 0).map(j => k.key(j.x, j.y)));
    if (mode == 'money') { let max = 0, best = null, wait = 0, sum = 0; const L = [];
      for (const b of bs) { const v = money(b, t, stuckAt.has(k.key(b.x, b.y))); if (v === undefined) continue; if (v == null) { wait++; L.push([b, 0, true]); continue; } L.push([b, v]); if (isDock(b)) sum += v; else if (v > max) { max = v; best = b; } }
      const dmax = L.reduce((a, q) => isDock(q[0]) ? Math.max(a, q[1]) : a, 0);
      for (const [b, v, w] of L) { const top = isDock(b) ? dmax : max; tiles.push({x:b.x, y:b.y, c:v > 0 ? R_MONEY(top > 0 ? Math.sqrt(v/top) : 0) : C_OFF, txt:w ? '...' : short(v), hollow:!(v > 0), ring:isDock(b)}); }
      legend = [[R_MONEY(0), 'a little'], [R_MONEY(.5), 'more'], [R_MONEY(1), 'the most'], [C_OFF, 'nothing']];
      line = 'MONEY, in coins a minute. A machine: what it makes is worth at list price. A dock (ringed): the coins it took in' + (sum > 0 ? ', ' + fmt(sum) + ' in all' : '') + '.' + (best ? ' Brightest machine: ' + k.BD[best.t].n + ', ' + fmt(max) + '.' : '') + (wait ? ' Still measuring ' + wait + ' (a few seconds).' : ''); }
    else if (mode == 'jams') { let st = 0, wk = 0, wt = 0;
      for (const b of bs) { const s = stuckAt.has(k.key(b.x, b.y)); if (b.t == 'belt' || isDock(b)) { if (s) { st++; tiles.push({x:b.x, y:b.y, c:C_STUCK}); } continue; } if (!isMach(b) && b.t != 'box' && b.t != 'boiler' && !s) continue;
        const w = !s && working(b); if (s) st++; else if (w) wk++; else wt++; tiles.push({x:b.x, y:b.y, c:s ? C_STUCK : w ? C_WORK : C_WAIT}); }
      legend = [[C_STUCK, 'stuck'], [C_WORK, 'working'], [C_WAIT, 'waiting']]; const pw = jl.find(j => j.x < 0);
      line = 'JAMS: ' + st + ' stuck, ' + wk + ' working, ' + wt + ' waiting.' + (pw ? ' ' + pw.why : '') + (st ? ' The Jams button in the top bar lists why each one is stuck.' : st + wt == 0 && wk ? ' Everything is running.' : ''); }
    else { let max = 0, best = null; const L = [];
      for (const b of bs) { const p = power(b); if (!p) continue; L.push([b, p]); if (p.use > max) { max = p.use; best = b; } }
      for (const [b, p] of L) { if (p.give != null) tiles.push({x:b.x, y:b.y, c:C_MAKE, txt:short(p.give), hollow:!(p.give > 0)}); else tiles.push({x:b.x, y:b.y, c:R_POWER(max > 0 ? p.use/max : 0), txt:short(p.use), hollow:!working(b)}); }
      legend = [[R_POWER(0), 'uses a little'], [R_POWER(1), 'uses the most'], [C_MAKE, 'makes power']]; const p = G.pw || {s:0, d:0, f:1};
      line = 'POWER: using ' + fmt(p.d) + ' of ' + fmt(p.s) + (p.f < 1 ? ' (short: machines at ' + Math.round(p.f*100) + '%)' : '') + '. The number is what a machine uses while it works; a hollow square is not working right now.' + (best ? ' Biggest user: ' + k.BD[best.t].n + ', ' + fmt(max) + '.' : ''); }
    data = {tiles, legend, line, mode}; paintLegend(); };
  // ---------- drawing: the map dimmed, one rounded square for each machine ----------
  const ov0 = CX.over2; CX.over2 = () => { if (ov0) ov0(); if (!mode || !data) return; try { const k = K(), g = k.g, ts = k.ts, cv = k.cv; g.fillStyle = 'rgba(18,19,19,.66)'; g.fillRect(0, 0, cv.clientWidth, cv.clientHeight);
      const p = ts >= 16 ? 2 : 1, r = Math.min(7, ts*.22), lw = ts >= 22 ? 2.5 : ts >= 12 ? 1.5 : 0; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const q of data.tiles) { const x = k.ox + q.x*ts, y = k.oy + q.y*ts; if (x < -ts || y < -ts || x > cv.clientWidth || y > cv.clientHeight) continue; k.rr(x + p, y + p, ts - 2*p, ts - 2*p, r);
        if (q.hollow) { g.fillStyle = 'rgba(18,19,19,.5)'; g.fill(); g.strokeStyle = q.c; g.lineWidth = Math.max(1.5, lw); g.stroke(); } else { g.fillStyle = q.c; g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } }
        if (q.ring && ts >= 12) { k.rr(x - 1, y - 1, ts + 2, ts + 2, r + 2); g.strokeStyle = '#EDE9D8'; g.lineWidth = 2; g.stroke(); }
        if (q.txt && ts >= 30) { g.font = '900 ' + Math.round(Math.min(15, ts*.3)) + 'px ' + FONT; g.fillStyle = q.hollow ? '#EDE9D8' : INK; g.fillText(q.txt, x + ts/2, y + ts/2 + 1); } }
      g.textBaseline = 'alphabetic'; } catch (e) {} };
  // ---------- the strip above the tool bar: the three views, the key to the colours, Close ----------
  const place = () => { const k = K(); if (!strip || !k.ov) return; const h = k.ov.clientHeight - k.cv.offsetHeight; const v = Math.max(0, h) + 8 + 'px'; if (strip.style.bottom != v) strip.style.bottom = v; };
  const paintLegend = () => { if (!legEl || !data) return; const el = K().el; legEl.innerHTML = ''; const row = el('div', {display:'flex', flexWrap:'wrap', gap:'4px 12px', marginBottom:'3px'});
    for (const [c, txt] of data.legend) { const it = el('span', {display:'inline-flex', alignItems:'center', gap:'5px', font:'800 12px ' + FONT}); it.append(el('span', {display:'inline-block', width:'14px', height:'14px', borderRadius:'5px', border:'2px solid ' + INK, background:c, boxSizing:'border-box'}), el('span', null, txt)); row.append(it); }
    const ln = el('div', {fontSize:'12px', lineHeight:'1.35'}, data.line); ln.dataset.ovLine = data.mode; legEl.append(row, ln); };
  const build = () => { const k = K(), el = k.el; if (strip) strip.remove(); strip = el('div', {position:'absolute', left:'8px', right:'8px', maxWidth:'560px', margin:'0 auto', zIndex:'2', background:'#EDE9D8', color:INK, border:'3px solid ' + INK, borderRadius:'14px', padding:'8px 10px', boxSizing:'border-box', font:'500 13px ' + FONT, boxShadow:'0 4px 0 rgba(0,0,0,.35)'}); strip.dataset.ovStrip = '1';
    const row = el('div', {display:'flex', flexWrap:'wrap', gap:'6px', alignItems:'center', marginBottom:'6px'});
    for (const [id, nm] of VIEWS) { const on = mode == id, b = el('button', {font:'900 13px ' + FONT, padding:'7px 12px', borderRadius:'999px', border:'2px solid ' + INK, background:on ? '#F9BF01' : '#fff', color:INK, cursor:'pointer'}, nm); b.dataset.ovView = id; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = () => { show(id); b.blur(); }; row.append(b); }
    const x = el('button', {font:'800 13px ' + FONT, padding:'7px 12px', borderRadius:'10px', border:'2px solid ' + INK, background:INK, color:'#fff', cursor:'pointer', marginLeft:'auto'}, 'Close overview'); x.dataset.ovClose = '1'; x.onclick = () => hide(); row.append(x);
    legEl = el('div'); legEl.dataset.ovLegend = '1'; strip.append(row, legEl); k.ov.append(strip); place(); };
  const paintBtn = () => { if (!btn) return; btn.style.background = mode ? '#F9BF01' : '#EDE9D8'; btn.textContent = mode ? 'Overview: on' : 'Overview'; };
  const show = id => { const k = K(); if (!k.ov) return false; mode = VIEWS.some(v => v[0] == id) ? id : lastMode; lastMode = mode; sample(k.now()); build(); compute(); dataT = .5; paintBtn(); return true; };
  const hide = () => { mode = null; data = null; if (strip) strip.remove(); strip = null; legEl = null; paintBtn(); };
  const bz0 = CX.biz; CX.biz = dt => { settle(); if (bz0) bz0(dt); const k = K(); sampT -= dt; if (sampT <= 0) { sampT = 2; sample(k.now()); } if (!mode) return; place(); dataT -= dt; if (dataT <= 0) { dataT = .5; compute(); } };
  // Escape closes the overview before anything behind it (a card that is open closes first); it never closes the game. On window, so it runs before the other Escape rules.
  const kd = e => { const k = K(); if (!k || !k.ov || e.key != 'Escape' || !mode) return; if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (CX.cardOpen && CX.cardOpen()) return; hide(); e.stopImmediatePropagation(); e.preventDefault(); };
  let kdOn = false; const op0 = CX.opened; CX.opened = () => { if (op0) op0(); mode = null; data = null; strip = null; legEl = null; pend = null; sampT = 0; if (!kdOn) { kdOn = true; window.addEventListener('keydown', kd, true); }
    const k = K(), bar = CX.btnBar; if (!bar) return; btn = k.el('button', {font:'900 13px ' + FONT, height:'32px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#EDE9D8', color:INK, cursor:'pointer'}, 'Overview'); btn.dataset.v = 'overview'; btn.title = 'See the whole factory as a map of money, jams or power';
    btn.onclick = () => { if (mode) hide(); else show(lastMode); btn.blur(); }; const jam = bar.querySelector('[data-v=jam]'); if (jam && jam.after) jam.after(btn); else bar.append(btn); k.layout(); };
  CX.overview = {show, hide, get mode() { return mode; }, get data() { return data; }, money:b => money(b, K().now(), false), power, _sample:() => sample(K().now()), _settle:settle};
})();
