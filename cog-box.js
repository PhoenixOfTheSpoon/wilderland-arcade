// Wilderland Arcade · COG HOLLOW · THE FACTORY BOX, stage A2 of Factory in a Box (cog-box.js, 33p). Brief: specs/cog-brief-dec14.md, spec: specs/cog-custom.md.
// MEASURING: a saved design (cog-custom.js) is run ALONE, in the background, for 10 simulated minutes (4 to fill up, 6 counted), a few milliseconds a
//   frame. For each slice the design's own little map is swapped in for the level's (G.b, the patches, the ground), stepped with the game's real step(),
//   and swapped back out in a `finally`, so the level you are in never sees it. While it is in, docks do not pay: they only count what reached them.
//   The result is saved on the design: d.rate = {o:{kind: a minute}, i:{kind: a minute}, pw, j, jw, u, at}.
//   A design that is a PART of a factory (Save to Custom) has no dock: belts that leave its edge are its outputs, and belts that come in from its edge
//   are fed whatever the first machine down that belt needs; how much they took is the design's input.
// THE BOX: {t:'box', cu:<design id>, spent} is ONE square. It hands out the design's measured outputs onto belts (sides like any machine: b.os), takes
//   the measured inputs from belts, and draws the measured power from the level it stands in. It is never simulated inside.
//   Price: everything inside (list prices, the coins of every Mk upgrade, the deposit price of every patch a Gatherer works, boxes inside). Half back on Remove.
// Saved: only added fields. On a design: rate. On a box: cu, spent, fu (and the usual p / inb / out; p is its working time).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(), CU = CX.cust, TAU = Math.PI*2; if (!k0 || !CU || !window.WLCog) return;
  const WARM = 240, SPAN = 360, DT = .1, DEPTH = 3, SLICE_MS = 5, CH = 2, CAPO = 6, INK = '#121313';
  const fmt = n => Math.floor(n).toLocaleString('en-US'), r2 = v => Math.round(v*100)/100, nm = q => (K().IT[q] ? K().IT[q].n.toLowerCase() : q);
  k0.BD.box = {n:'Factory Box', cost:0, col:'#b5793c', d:'One square that does the work of a whole saved design. Things come out onto belts next to it.'};
  k0.BD.boxio = {n:'Factory Box port', cost:0, d:''};   /* only ever exists inside a measuring run */
  const des = id => { const G = K().G, C = G && G.cust; return C && typeof C == 'object' && !Array.isArray(C) && C[id] && typeof C[id].c == 'string' && C[id].w > 0 ? C[id] : null; };
  const rateOf = id => { const d = des(id); return d && d.rate && typeof d.rate == 'object' && d.rate.o ? d.rate : null; };
  const inner = id => { const d = des(id); return d && d.c.includes('box.') ? CU.cells(id).filter(c => c.t == 'box' && c.cu).map(c => c.cu) : []; };
  const depth = (id, seen) => { seen = seen || []; if (seen.includes(id) || seen.length > 8) return 99; if (!des(id)) return 0; let m = 0; for (const q of inner(id)) m = Math.max(m, depth(q, seen.concat(id))); return 1 + m; };
  // ---------- the price: everything inside ----------
  const price = (id, seen) => { seen = seen || []; const d = des(id), k = K(); if (!d || seen.includes(id) || seen.length > DEPTH) return 0; let sum = 0; const gk = {};
    for (const c of CU.cells(id)) { const B = k.BD[c.t]; if (!B) continue; if (c.t == 'box') { sum += c.cu ? price(c.cu, seen.concat(id)) : 0; continue; } sum += B.cost || 0;
      for (let m = 1; m < (c.mk || 1) && m < 6; m++) { try { sum += (CX.cost({t:c.t}, m).c) || 0; } catch (e) {} } if (c.t == 'gath') gk[c.dx + ',' + c.dy] = 1; }
    for (const n of d.nodes || []) if (gk[n[0] + ',' + n[1]]) sum += ((CX.DEP || []).find(q => q[0] == n[2]) || [0, 0])[1];   /* a patch a Gatherer works is a deposit the box brings along */
    return Math.round(sum); };
  const worth = r => Object.keys((r && r.o) || {}).reduce((a, q) => a + r.o[q]*((K().IT[q] || {}).v || 0), 0);
  const tier = id => { const v = worth(rateOf(id)); return v >= 10000 ? 3 : v >= 1000 ? 2 : 1; };
  // ---------- measuring ----------
  let live = null;   // the run whose map is swapped in right now (only inside slice())
  const blank = (t, x, y, d) => ({t, x, y, d:d | 0, items:[], inb:{}, out:[], p:0});
  const feedOf = (c, at) => { const k = K(); let x = c.dx, y = c.dy, cur = at[x + ',' + y]; for (let i = 0; i < 400 && cur && cur.t == 'belt'; i++) { const [dx, dy] = k.DIRS[cur.d | 0]; x += dx; y += dy; cur = at[x + ',' + y]; }
    if (!cur || cur.t == 'belt') return null; if (cur.t == 'boiler') return ['coal', 'water']; if (cur.t == 'heater') return ['coal'];
    if (cur.t == 'box') { const r = rateOf(cur.cu), ks = r ? Object.keys(r.i || {}) : []; return ks.length ? ks : null; }
    const R = k.BD[cur.t] && k.BD[cur.t].rec; if (!R || !R.length) return null; const r = R[cur.rc == null ? 0 : cur.rc] || R[0], seq = []; for (const q in r.in) for (let i = 0; i < r.in[q]; i++) seq.push(q); return seq.length ? seq : null; };
  const sandbox = id => { const k = K(), d = des(id), cells = CU.cells(id), GW = k.GW, GH = k.GH, ax = d.w <= GW - 2 ? 1 : 0, ay = d.h <= GH - 2 ? 1 : 0, b = {}, at = {}, ent = []; let u = 0;
    const inR = (x, y) => x >= 0 && y >= 0 && x < d.w && y < d.h;
    for (const c of cells) { if (!k.BD[c.t] || c.t == 'boxio' || c.dx + ax >= GW || c.dy + ay >= GH) continue; const o = blank(c.t, c.dx + ax, c.dy + ay, c.d); for (const q in c) if (!(q in o) && q != 'dx' && q != 'dy') o[q] = JSON.parse(JSON.stringify(c[q])); b[k.key(o.x, o.y)] = o; at[c.dx + ',' + c.dy] = o; }
    if (!d.all) for (const c of cells) { const o = at[c.dx + ',' + c.dy]; if (!o || o.t != 'belt') continue; const [dx, dy] = k.DIRS[o.d];
      if (!inR(c.dx + dx, c.dy + dy)) { const x = o.x + dx, y = o.y + dy; if (x >= 0 && y >= 0 && x < GW && y < GH) b[k.key(x, y)] = blank('boxio', x, y, 0); }   // a belt that leaves the design: what it carries out is an output
      if (!inR(c.dx - dx, c.dy - dy)) { let fed = false; for (const [ex, ey] of k.DIRS) { const n = at[(c.dx + ex) + ',' + (c.dy + ey)]; if (!n || (ex == dx && ey == dy)) continue; if (n.t == 'belt') { const [fx, fy] = k.DIRS[n.d]; if (n.x + fx == o.x && n.y + fy == o.y) fed = true; } else if (n.t != 'dock' && n.t != 'dock2') fed = true; }
        if (fed) continue; const seq = feedOf(c, at); if (seq) ent.push({b:o, from:{t:'boxio', x:o.x - dx, y:o.y - dy}, seq, i:0}); else u++; } }   // a belt that comes in from outside
    return {b, ent, ax, ay, u}; };
  const begin = id => ({id, sb:sandbox(id), t:0, out:{}, inp:{}, pwS:0, n:0});
  const UNDEF = ['made', 'pw', 'pwBase', 'dug', 'store', 'keep'];
  const slice = (run, ms) => { const k = K(), G = k.G, N = k.NODES, d = des(run.id); if (!d) return true; const step = window.WLCog._dbg.step, sb = run.sb;
    const was = {b:G.b, nodes:N.slice(), ground:CX.ground, cur:G.lv ? G.lv.cur : undefined}; for (const f of UNDEF) was[f] = G[f];
    const t0 = performance.now(), base = 1e9; let done = false, res = null;
    try { live = run; G.b = sb.b; G.made = {}; G.pwBase = base; G.dug = {}; G.store = {}; G.keep = {}; delete G.pw; if (G.lv) G.lv.cur = 'home';   /* measured by Home's rules, wherever you stand */
      N.length = 0; for (const n of d.nodes || []) N.push([n[0] + sb.ax, n[1] + sb.ay, n[2]]);
      CX.ground = (x, y) => { const i = x - sb.ax, j = y - sb.ay; return d.ground && i >= 0 && j >= 0 && i < d.w && j < d.h ? (+d.ground[j*d.w + i] || 0) : 0; };
      while (!done && performance.now() - t0 < ms) for (let n = 0; n < 20 && !done; n++) {
        for (const e of sb.ent) { const q = e.seq[e.i % e.seq.length]; if (k.accept(e.b, q, e.from)) { e.i++; if (run.t >= WARM) run.inp[q] = (run.inp[q] || 0) + 1; } }
        step(DT); run.t += DT; if (run.t >= WARM && G.pw) { run.pwS += Math.max(0, G.pw.d - (G.pw.s - base - (CX.pwAdd ? CX.pwAdd() : 0))); run.n++; } if (run.t >= WARM + SPAN) done = true; }
      if (done) { const J = (CX.jams ? CX.jams() : []).filter(j => j.x >= 0); res = {o:{}, i:{}, pw:r2(run.n ? run.pwS/run.n : 0), at:Date.now()};
        for (const q in run.out) res.o[q] = r2(run.out[q]/SPAN*60); for (const q in run.inp) res.i[q] = r2(run.inp[q]/SPAN*60); if (J.length) { res.j = J.length; res.jw = String(J[0].why || '').slice(0, 80); } if (sb.u) res.u = sb.u; } }
    catch (e) { done = true; res = {o:{}, i:{}, pw:0, err:1, at:Date.now()}; try { console.warn('Cog Hollow: measuring a design failed', e); } catch (e2) {} }
    finally { live = null; G.b = was.b; for (const f of UNDEF) { if (was[f] === undefined) delete G[f]; else G[f] = was[f]; } if (G.lv) G.lv.cur = was.cur; N.length = 0; for (const n of was.nodes) N.push(n); CX.ground = was.ground;
      try { if (CX.pre) CX.pre(0, Object.values(G.b)); } catch (e) {} }   /* what the add-ons work out before each step (power, warmth) is worked out again for the real level */
    if (res) { d.rate = res; k.save(); } return done; };
  const Q = []; let run = null, scanT = 0;
  const measure = id => { if (!des(id)) return false; for (const q of inner(id)) if (!rateOf(q) && q != id && !Q.includes(q) && !(run && run.id == q)) Q.push(q); if (!Q.includes(id) && !(run && run.id == id)) Q.push(id); return true; };
  const measureNow = id => { if (!des(id)) return null; for (const q of inner(id)) if (!rateOf(q) && q != id && depth(q) < 9) measureNow(q); const r = begin(id); for (let i = 0; i < 100000 && !slice(r, 50); i++); return rateOf(id); };
  const progress = id => run && run.id == id ? Math.min(.99, run.t/(WARM + SPAN)) : Q.includes(id) ? 0 : -1;
  const tick = dt => { const G = K().G; if (!G) return; scanT -= dt; if (scanT <= 0) { scanT = 1; for (const d of CU.list()) if (!d.rate) measure(d.id); }   /* a new design is measured by itself */
    if (!run && Q.length) { const id = Q.shift(); if (des(id)) run = begin(id); } if (run && slice(run, SLICE_MS)) { run = null; if (document.querySelector('[data-card=custom]') && !document.querySelector('[data-cu-name]')) CU.open(); } };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); tick(dt); };
  // ---------- the box at work ----------
  const ON = new WeakMap();
  const push = b => { const k = K(), G = k.G; for (let n = 0; n < 8 && b.out.length; n++) { let sent = false; const tried = new Set();
      for (let j = 0; j < b.out.length && !sent; j++) { const q = b.out[j]; if (tried.has(q)) continue; tried.add(q); const v = b.os && b.os[q], only = v == null ? null : Array.isArray(v) ? (v.length ? v : null) : [v], r0 = (b.rr == null ? b.d : b.rr) | 0;
        for (let i = 0; i < 4; i++) { const dd = (r0 + i) % 4; if (only && !only.includes(dd)) continue; const [dx, dy] = k.DIRS[dd], x = b.x + dx, y = b.y + dy; if (x < 0 || y < 0 || x >= k.GW || y >= k.GH) continue; const nb = G.b[k.key(x, y)]; if (!nb) continue;
          if (nb.t == 'belt') { const [ex, ey] = k.DIRS[nb.d]; if (nb.x + ex == b.x && nb.y + ey == b.y) continue; } else if (nb.t != 'dock' && nb.t != 'dock2' && nb.t != 'boxio' && !(CX.isLog && CX.isLog(nb))) continue;
          if (k.accept(nb, q, b)) { b.out.splice(j, 1); b.rr = (dd + 1) % 4; sent = true; break; } } }
      if (!sent) break; } };
  // 33r: a box keeps almost nothing: `p` is its working time in seconds (it wraps every 100 minutes), and what has come out or gone in by time T is worked
  // out from the rate, floor(rate x T / 60), so no leftovers are stored for each kind of thing. The jam note is not saved with the game at all.
  const P = 6000, cnt = (r, T) => Math.floor(r*T/60 + 1e-9), hid = (b, f, v) => Object.defineProperty(b, f, {value:v, writable:true, configurable:true, enumerable:false});
  const stall = (b, why) => { hid(b, 'why', why); hid(b, 'whyT', K().now()); ON.set(b, 0); };
  const work = (b, dt) => { const k = K(), G = k.G, r = rateOf(b.cu); b.out = b.out || []; b.inb = b.inb || {};
    if (!r) { stall(b, des(b.cu) ? 'Factory Box: still measuring its design' : 'Factory Box: its design is missing'); return; }
    if (b.out.length >= CAPO) { push(b); if (b.out.length >= CAPO) { stall(b, 'Factory Box full: nothing takes its ' + nm(b.out[0])); return; } }
    const ins = Object.keys(r.i || {}).filter(q => r.i[q] > 0);
    if (b.acc) delete b.acc; if (b.fr) delete b.fr;   /* leftovers the first two builds (33p, 33q) kept for each kind */
    if (ins.length && !(b.fu > 0)) { const T = b.p || 0, need = {}; let miss = null; for (const q of ins) { need[q] = cnt(r.i[q], T + CH) - cnt(r.i[q], T); if ((b.inb[q] || 0) < need[q]) miss = miss || q; }
      if (miss) { push(b); stall(b, 'Factory Box waiting for ' + nm(miss)); return; } for (const q of ins) b.inb[q] = (b.inb[q] || 0) - need[q]; b.fu = CH; }
    const f = (G.pw && G.pw.f) || 1, w = ins.length ? Math.min(dt*f, b.fu) : dt*f; if (ins.length) b.fu = Math.round((b.fu - w)*1e4)/1e4; const T0 = b.p || 0, T1 = T0 + w;
    for (const q in r.o) { let n = cnt(r.o[q], T1) - cnt(r.o[q], T0); while (n-- > 0) b.out.push(q); } b.p = Math.round((T1 >= P ? T1 - P : T1)*1e5)/1e5; push(b); ON.set(b, 1); if (b.why != null) { delete b.why; delete b.whyT; } };
  const take = (b, q) => { const r = rateOf(b.cu); if (!r || !r.i || !(r.i[q] > 0)) return false; b.inb = b.inb || {}; if ((b.inb[q] || 0) >= Math.max(4, Math.ceil(r.i[q]/60*CH*3))) return false; b.inb[q] = (b.inb[q] || 0) + 1; return true; };
  const ac0 = CX.accept; CX.accept = (b, q, from) => {
    if (live && (b.t == 'dock' || b.t == 'dock2' || b.t == 'boxio' || b.t == 'depot')) { if (live.t >= WARM) live.out[q] = (live.out[q] || 0) + 1; return true; }   /* inside a measuring run nothing is sold or sent: it is counted */
    if (b.t == 'boxio') return false; if (b.t == 'box') return take(b, q); return ac0 ? ac0(b, q, from) : null; };
  const st0 = CX.step; CX.step = (dt, list) => { if (st0) st0(dt, list); for (const b of list) if (b.t == 'box') work(b, dt); };
  const pre0 = CX.pre; CX.pre = (dt, list) => { if (pre0) pre0(dt, list); const G = K().G, pw = G.pw; if (!pw) return; let add = 0; for (const b of list) if (b.t == 'box' && ON.get(b)) { const r = rateOf(b.cu); if (r) add += r.pw || 0; }
    if (add > 0) { const d = pw.d + add; G.pw = {s:pw.s, d, f:d <= pw.s ? 1 : Math.max(.25, pw.s/d)}; } };
  // ---------- placing ----------
  let placing = null, ctx = null;   // ctx = the design a box is being built from right now: only then does a box have a price
  const stop = () => { const k = K(); placing = null; if (k.tool == 'box') { k.tool = 'belt'; k.toolBar(); } };
  const startPlace = id => { const k = K(), d = des(id); if (!d) return 'That design is gone'; if (CX.sub && CX.sub.inside()) { const why = CX.sub.canPlace(id); if (why) return why; }   /* 33r: a box inside a box, 3 deep at most, never inside itself */ if (depth(id) > DEPTH) return 'Boxes inside boxes go ' + DEPTH + ' deep at most';
    if (!rateOf(id)) { measure(id); return 'Still measuring "' + d.n + '". Try again in a moment.'; } placing = id; if (CX.cardClose) CX.cardClose(); k.tool = 'box'; k.toolBar();
    k.say('Tap where the Factory Box goes (' + fmt(price(id)) + ' coins each). "Stop placing" when you are done.', 4); return ''; };
  const placeAt = (x, y) => { const k = K(), G = k.G, d = placing && des(placing); if (!d) { stop(); return false; } const p = price(placing); let done = false; ctx = placing; try { done = k.place('box', x, y, k.rot); } finally { ctx = null; } if (!done) return false;
    const b = G.b[k.key(x, y)]; b.cu = placing; b.spent = p; k.save(); k.say('Factory Box "' + d.n + '" placed (-' + fmt(p) + ' coins). Put belts next to it.', 3); return true; };
  const ca0 = CX.costAt; CX.costAt = (t, x, y) => t == 'box' ? (ctx && des(ctx) ? price(ctx) : Infinity) : ca0 ? ca0(t, x, y) : K().BD[t].cost;
  const td0 = CX.toolDown; CX.toolDown = (tool, c, e) => { if (tool != 'box') return td0 ? td0(tool, c, e) : false; placeAt(c[0], c[1]); return true; };
  // 33r: a box can be copied and pasted. A Copy remembers each box's design; Paste builds it at the design's full price (it is skipped without the coins,
  // when its design is gone, or where it would be too deep), after the ordinary parts.
  const bc0 = CX.bpCopy; if (bc0) CX.bpCopy = (x0, y0, x1, y1) => { const n = bc0(x0, y0, x1, y1); try { const k = K(), G = k.G, bp = G.bp, ax = Math.min(x0, x1), ay = Math.min(y0, y1); if (bp && Array.isArray(bp.cells)) for (const c of bp.cells) if (c.t == 'box') { const b = G.b[k.key(ax + c.dx, ay + c.dy)]; if (b && b.cu) c.cu = b.cu; } } catch (e) {} return n; };
  const canStand = id => !des(id) ? 'gone' : CX.sub && CX.sub.inside() ? CX.sub.canPlace(id) : depth(id) > DEPTH ? 'deep' : '';
  const bco0 = CX.bpCost; if (bco0) CX.bpCost = () => { const bp = K().G.bp; let v = bco0(); try { for (const c of (bp && bp.cells) || []) if (c.t == 'box' && c.cu) v += price(c.cu); } catch (e) {} return v; };
  const bs0 = CX.bpStamp; if (bs0) CX.bpStamp = (x0, y0) => { const k = K(), G = k.G, bp = G.bp; if (!bp || !Array.isArray(bp.cells) || !bp.cells.some(c => c.t == 'box')) return bs0(x0, y0);
    const all = bp.cells, mine = all.filter(c => c.t == 'box'); let r; try { bp.cells = all.filter(c => c.t != 'box'); r = bs0(x0, y0); } finally { bp.cells = all; } let made = 0, skip = 0;
    for (const c of mine) { const x = x0 + c.dx, y = y0 + c.dy; if (!c.cu || canStand(c.cu) || G.b[k.key(x, y)] || k.canPlace('box', x, y)) { skip++; continue; } const p = price(c.cu); let cost = p; ctx = c.cu; try { cost = CX.costAt('box', x, y); if (G.coins < cost || !k.place('box', x, y, c.d)) { skip++; continue; } } finally { ctx = null; }
      const b = G.b[k.key(x, y)]; b.cu = c.cu; b.spent = p; if (c.os != null) b.os = JSON.parse(JSON.stringify(c.os)); made++; }
    if (made) { if (!r.made) G.bpStamps = (G.bpStamps || 0) + 1; k.save(); } return {made:r.made + made, skip:r.skip + skip}; };
  CX.custOk = d => { let m = 0; for (const c of d.cells || []) if (c && c.t == 'box' && c.cu) m = Math.max(m, depth(c.cu)); return 1 + m > DEPTH ? 'Boxes inside boxes go ' + DEPTH + ' deep at most, and this would be ' + (1 + m) + ' deep.' : ''; };
  const be0 = CX.barExtra; CX.barExtra = (bar, tool) => { if (be0) be0(bar, tool); if (tool != 'box') { placing = null; return; } const k = K(), d = des(placing);
    const b = k.el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', borderRadius:'10px', border:'2px solid #D5F367', background:'#3a4a2a', color:'#fff', cursor:'pointer'}, 'Stop placing' + (d ? ' "' + d.n + '"' : '')); b.dataset.boxStop = '1'; b.title = 'Leave the Factory Box tool'; b.onclick = () => stop(); bar.append(b); };
  const kd = e => { const k = K(); if (!k || !k.ov || e.key != 'Escape' || k.tool != 'box') return; stop(); e.stopImmediatePropagation(); e.preventDefault(); };   /* Escape leaves the tool before it closes the game */
  let kdOn = false; const op0 = CX.opened; CX.opened = () => { if (op0) op0(); if (!kdOn) { kdOn = true; document.addEventListener('keydown', kd, true); } };
  // ---------- the drawn box: a small crate-like factory with a chimney and a turning gear (the body is drawn once for each size and look, then reused) ----------
  const SPR = new Map();
  const sprite = (s, tr) => { const dpr = window.devicePixelRatio || 1, key = s + '|' + tr + '|' + dpr; let c = SPR.get(key); if (c) return c; if (SPR.size > 40) SPR.clear();
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s*dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = 'round'; g.lineCap = 'round'; const lw = Math.max(1.2, s*.036);
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const seg = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0*s, y0*s); g.lineTo(x1*s, y1*s); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s*.5, s*.9, s*.42, s*.08, 0, 0, TAU); g.fill();
    const chim = (x, top) => { poly([[x, top], [x + .13, top], [x + .13, .4], [x, .4]], '#a8503a'); g.fillStyle = '#84392a'; g.fillRect((x + .075)*s, (top + .03)*s, .04*s, (.36 - top)*s); poly([[x - .02, top - .05], [x + .15, top - .05], [x + .15, top + .02], [x - .02, top + .02]], '#5a4a4a'); };
    chim(.64, .12); if (tr >= 2) chim(.46, .2);
    poly([[.1, .4], [.22, .28], [.9, .28], [.78, .4]], '#dcae6c');                    // the lid, lit from the top left
    poly([[.78, .4], [.9, .28], [.9, .76], [.78, .9]], '#8f6234');                    // the side in shade
    poly([[.1, .4], [.78, .4], [.78, .9], [.1, .9]], '#bf8848');                      // the front
    seg(.1, .57, .78, .57); seg(.1, .74, .78, .74);                                   // planks
    poly([[.1, .4], [.19, .4], [.19, .9], [.1, .9]], tr >= 3 ? '#E8C25A' : '#a8743a'); poly([[.69, .4], [.78, .4], [.78, .9], [.69, .9]], tr >= 3 ? '#E8C25A' : '#a8743a');   // corner posts (brass on the strongest)
    poly([[.54, .68], [.66, .68], [.66, .9], [.54, .9]], '#3a3038'); if (tr >= 2) { poly([[.52, .46], [.66, .46], [.66, .55], [.52, .55]], '#F9BF01'); }   // the hatch; a lit window
    SPR.set(key, c); return c; };
  const drawBox = (g, x, y, s, tr, turn) => { g.drawImage(sprite(Math.round(s), tr), x, y, Math.round(s), Math.round(s)); const cx = x + s*.36, cy = y + s*.68, r = s*.105;
    g.save(); g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = turn + i*TAU/16, q = i % 2 ? r : r*1.32; g.lineTo(cx + Math.cos(a)*q, cy + Math.sin(a)*q); } g.closePath(); g.fillStyle = '#E8C25A'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1.2, s*.034); g.stroke();
    g.beginPath(); g.arc(cx, cy, r*.36, 0, TAU); g.fillStyle = INK; g.fill(); g.restore(); };
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (b.t != 'box') return dr0 ? dr0(b, x, y, t) : false; const k = K(), g = k.g, s = k.ts, on = !!ON.get(b); drawBox(g, x, y, s, tier(b.cu), on ? t*2.2 : .2);
    if (on && s >= 18) { const a = (t*.7 + b.x*.37) % 1; g.fillStyle = 'rgba(235,230,220,' + (.5*(1 - a)) + ')'; g.beginPath(); g.arc(x + s*.71 + a*s*.08, y + s*.06 - a*s*.22, s*(.05 + a*.06), 0, TAU); g.fill(); }
    const [dx, dy] = k.DIRS[b.d | 0]; g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x + s/2 + dx*s*.42, y + s/2 + dy*s*.42, Math.max(1.5, s*.05), 0, TAU); g.fill(); return true; };
  const picture = (size, id) => { const c = document.createElement('canvas'), dpr = window.devicePixelRatio || 1; c.width = c.height = size*dpr; c.style.width = c.style.height = size + 'px'; const g = c.getContext('2d'); g.scale(dpr, dpr); drawBox(g, 0, 0, size, tier(id), .2); return c; };
  // ---------- words: what a design puts out, needs and uses ----------
  const listTxt = o => Object.keys(o || {}).filter(q => o[q] > 0).sort((a, b) => o[b] - o[a]).map(q => (o[q] >= 10 ? fmt(Math.round(o[q])) : r2(o[q])) + ' ' + nm(q)).join(', ');
  const lines = (id, el, c) => { const r = rateOf(id), d = des(id); if (!d) return; const row = (t, st) => c.append(el('div', Object.assign({fontSize:'13px', margin:'2px 0'}, st || {}), t));
    if (!r) { const p = progress(id); row(p >= 0 ? 'Measuring what it makes: ' + Math.round(p*100) + '%' : 'Not measured yet.', {color:'#5a4a2a'}); return; }
    if (r.err) { row('This design could not be measured.', {color:'#8a2a1a'}); return; } const o = listTxt(r.o), i = listTxt(r.i);
    row(o ? 'Puts out each minute: ' + o + ' (worth ' + fmt(worth(r)) + ' coins)' : 'Puts out nothing: nothing in it reaches a dock' + (d.all ? '' : ' or leaves on a belt') + '.', {fontWeight:'700'});
    if (i) row('Needs each minute: ' + i); row('Power: ' + (r.pw >= 10 ? Math.round(r.pw) : r2(r.pw)));
    if (r.j) row('Jam inside (' + r.j + '): ' + (r.jw || ''), {color:'#8a2a1a'}); if (r.u) row(r.u + ' belt' + (r.u == 1 ? '' : 's') + ' coming in from outside lead' + (r.u == 1 ? 's' : '') + ' to no machine, so nothing is fed there.', {color:'#5a4a2a'}); };
  // the Custom tab: what each design makes, its price as a box, Place and Measure again (hooks in cog-custom.js)
  CX.custRow = (d, col, el) => { const k = K(), box = el('div', {margin:'2px 0 4px'}); box.dataset.cuRate = d.id; lines(d.id, el, box); col.append(box); const p = price(d.id);
    const pb = CX.btn('Place as a Factory Box (' + fmt(p) + ' coins)', () => { const why = startPlace(d.id); if (why) { k.say(why, 3.5); } }, {background:'#D5F367', padding:'5px 10px'}); pb.dataset.cuPlace = d.id; col.append(pb);
    const mb = CX.btn('Measure again', () => { delete des(d.id).rate; measure(d.id); CU.open(); }, {background:'#fff', padding:'5px 10px'}); mb.dataset.cuMeas = d.id; col.append(mb, el('div', {height:'2px'})); };
  CX.custFoot = (c, el) => c.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'10px', borderTop:'2px solid #121313', paddingTop:'8px'}, 'A Factory Box is one square that does the work of the whole design. It costs what everything inside cost (machines, upgrades and the patches its Gatherers work); Remove gives half back. To change what is inside, Look at a box and tap Edit.'));
  // the Look card of a box: its design, what comes out and goes in, power, and which side each thing comes out
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (b.t != 'box') return; const k = K(), el = k.el, d = des(b.cu), r = rateOf(b.cu), sec = el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}); sec.dataset.boxCard = b.cu || '';
    const head = el('div', {display:'flex', gap:'8px', alignItems:'center'}); head.append(picture(44, b.cu), el('div', {font:'800 15px "Uncut Sans",system-ui,sans-serif', overflowWrap:'anywhere'}, d ? d.n : 'Its design is missing')); sec.append(head);
    if (d) lines(b.cu, el, sec); if (b.why && k.now() - (b.whyT || 0) < 1.5) sec.append(el('div', {fontSize:'13px', color:'#8a2a1a', fontWeight:'700'}, b.why.replace(/^Factory Box:? ?/, 'Now: ')));
    if (r && Object.keys(r.o).length) { sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif', marginTop:'6px'}, 'Which side it comes out (tap one or more; Any takes turns)')); const AR = ['→', '↓', '←', '↑'];
      for (const o of Object.keys(r.o)) { if (!k.IT[o]) continue; const row = el('div', {display:'flex', alignItems:'center', gap:'2px', flexWrap:'wrap'}); row.append(CX.icon(o), el('span', {margin:'0 6px', minWidth:'78px'}, k.IT[o].n)); const v0 = b.os && b.os[o], cur = v0 == null ? [] : Array.isArray(v0) ? v0 : [v0];
        [-1, 0, 1, 2, 3].forEach(dd => { const on = dd < 0 ? !cur.length : cur.includes(dd), sb = CX.btn(dd < 0 ? 'Any' : AR[dd], () => { b.os = b.os || {}; if (dd < 0) delete b.os[o]; else { const L2 = cur.includes(dd) ? cur.filter(x => x != dd) : [...cur, dd].sort(); if (L2.length && L2.length < 4) b.os[o] = L2; else delete b.os[o]; } k.save(); CX.card(b); }, {background:on ? INK : '#fff', color:on ? '#fff' : INK, padding:'5px 9px'}); sb.dataset.os = o + ':' + dd; row.append(sb); }); sec.append(row); } }
    sec.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'6px'}, 'Paid ' + fmt(b.spent || 0) + ' coins. Remove gives ' + fmt(Math.floor((b.spent || 0)/2)) + ' back.')); card.append(sec); };
  CX.box = {WARM, SPAN, DEPTH, price, depth, inner, measure, measureNow, progress, rateOf, worth, tier, startPlace, placeAt, stop, picture, _sandbox:id => sandbox(id), get placing() { return placing; }, _busy:() => !!live};
})();
