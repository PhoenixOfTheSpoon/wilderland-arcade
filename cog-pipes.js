// Wilderland Arcade · COG HOLLOW · PIPES FOR WATER AND OIL, stage B4 (cog-pipes.js, 33v). Jonah's brief of Dec 14 (specs/cog-brief-dec14.md, Part B):
// "liquids flow through pipes instead of taking belt space (pumps, junctions, a pipe tunnel). Existing water and oil belts keep working."
// Spec: specs/cog-areas.md (Part B). Four Move pieces, ready from the start (no research):
//   PUMP         takes Water and Oil from a Gatherer or a belt next to it (nothing else) and sends it into the pipes it touches. Holds 8.
//   PIPE         drag to draw. Pipes join on EVERY side, so wherever pipes meet is a junction by itself: all pieces that touch are one network.
//   PIPE TUNNEL  joins to the next Pipe Tunnel within 6 tiles the way it points, under whatever is between (belts, machines, other pipes).
//   PIPE TAP     puts the liquid back on the belts next to it (or into a dock, a chest, a Move piece): Any, Water only or Oil only on its card.
// A Pump, a Pipe or a Pipe Tunnel NEXT TO a machine that uses water or oil (Furnace bricks, vases, the oil recipe, a Boiler, a Factory Box that needs
// them) feeds it straight away. Liquid is never kept in the pipes: it goes in one go from a Pump to whatever in the same network has room; machines and Taps take turns.
// So nothing new is saved: a Pump keeps what it holds in `out` like a Gatherer, a Tap keeps its pick in `f` (the field Copy / Paste and designs carry)
// and its turn in `ni`. No top-level and no per-level save field. Water and oil made the old way (Gatherer > belts) are untouched.
// Everything is found from the step's own buildings, so each level, a design measured for a Factory Box and the inside of a box have their own pipes.
// The four prices, the Pump's room of 8 and the tunnel's reach of 6 are the builder's first guess (MORNING-REPORT).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0) return;
  const INK = '#121313', TAU = Math.PI*2, FONT = '"Uncut Sans",system-ui,sans-serif', LIQ = ['water', 'oil'], PBUF = 8, TUN = 6;
  const STEEL = '#8fa3a8', STEEL_HI = '#bccbcc', STEEL_LO = '#6b8087', BRASS = '#E8C25A', TANK = '#5f8f86', TANK_HI = '#8ab3a7', TANK_LO = '#44695f';
  const PT = {pipe:1, pump:1, ptun:1, ptap:1};
  k0.BD.pump = {n:'Pump', cost:60, grp:'move', col:TANK, d:'Takes Water and Oil from a Gatherer or a belt next to it and sends it down the pipes it touches. Next to a machine that uses water or oil, it feeds it directly.'};
  k0.BD.pipe = {n:'Pipe', cost:2, grp:'move', col:STEEL, d:'Drag to draw. Carries Water and Oil from Pumps with no belt. Pipes join on every side; a pipe next to a machine that uses water or oil feeds it.'};
  k0.BD.ptun = {n:'Pipe Tunnel', cost:30, grp:'move', col:STEEL, d:'Joins to the next Pipe Tunnel within ' + TUN + ' tiles the way it points, under belts, machines and other pipes.'};
  k0.BD.ptap = {n:'Pipe Tap', cost:40, grp:'move', col:STEEL, d:'Puts Water and Oil from its pipes onto the belts next to it (or into a dock or a chest). Pick which on its card.'};
  for (const t of ['pump', 'pipe', 'ptun', 'ptap']) if (!k0.TOOLS.includes(t)) { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, t); }
  const nbr = (b, d) => { const k = K(), x = b.x + k.DIRS[d][0], y = b.y + k.DIRS[d][1]; return x < 0 || y < 0 || x >= k.GW || y >= k.GH ? null : k.G.b[k.key(x, y)] || null; };
  // does this building use the liquid? (a later level can add its own machines by wrapping CX.pipeUses: return true / false, or null for "not mine")
  const uses = (n, q) => { if (!n || PT[n.t]) return false; if (CX.pipeUses) { const v = CX.pipeUses(n, q); if (v != null) return !!v; } const bd = K().BD[n.t], R = bd && bd.rec;
    if (R) return R.some((r, i) => r.in[q] && (n.rc == null || n.rc == i)); if (n.t == 'boiler') return q == 'water';
    if (n.t == 'box') { const r = CX.box && CX.box.rateOf && CX.box.rateOf(n.cu); return !!(r && r.i && r.i[q] > 0); } return false; };
  const picks = b => { const f = Array.isArray(b.f) ? b.f.filter(q => LIQ.includes(q)) : []; return f.length ? f : LIQ; };
  // the tunnel a Pipe Tunnel points at (the first one within TUN tiles)
  const ahead = b => { const k = K(), [dx, dy] = k.DIRS[(b.d | 0) % 4]; for (let i = 1; i <= TUN; i++) { const x = b.x + dx*i, y = b.y + dy*i; if (x < 0 || y < 0 || x >= k.GW || y >= k.GH) return null; const n = k.G.b[k.key(x, y)]; if (n && n.t == 'ptun') return n; } return null; };
  // ---------- networks: every group of pieces that touch (or are joined by a tunnel), with its Pumps, its Taps and the machines it feeds ----------
  const comps = pieces => { const seen = new Set(), out = []; let links = null;
    for (const p of pieces) if (p.t == 'ptun') { const m = ahead(p); if (m) { links = links || new Map(); if (!links.has(p)) links.set(p, []); if (!links.has(m)) links.set(m, []); links.get(p).push(m); links.get(m).push(p); } }
    for (const p0 of pieces) { if (seen.has(p0)) continue; const c = {ps:[], pumps:[], taps:[], cons:[]}, q = [p0], cs = new Set(); seen.add(p0);
      while (q.length) { const p = q.pop(); c.ps.push(p); if (p.t == 'pump') c.pumps.push(p); else if (p.t == 'ptap') c.taps.push(p);
        for (let d = 0; d < 4; d++) { const n = nbr(p, d); if (!n) continue; if (PT[n.t]) { if (!seen.has(n)) { seen.add(n); q.push(n); } } else if (p.t != 'ptap' && !cs.has(n) && (uses(n, 'water') || uses(n, 'oil'))) { cs.add(n); c.cons.push(n); } }
        if (links && links.has(p)) for (const m of links.get(p)) if (!seen.has(m)) { seen.add(m); q.push(m); } }
      out.push(c); } return out; };
  const all = () => Object.values(K().G.b).filter(b => b && PT[b.t]);
  const netOf = b => { const c = comps(all()).find(c => c.ps.includes(b)); if (!c) return null; const has = {}; for (const p of c.pumps) for (const q of (p.out || [])) has[q] = (has[q] || 0) + 1; return {pieces:c.ps.length, pumps:c.pumps.length, taps:c.taps.length, feeds:c.cons.length, cons:c.cons, has}; };
  // ---------- taking in: only a Pump, and only liquids ----------
  const ac0 = CX.accept; CX.accept = (b, k, from) => { if (!PT[b.t]) return ac0 ? ac0(b, k, from) : null; if (b.t != 'pump' || !LIQ.includes(k)) return false; b.out = b.out || []; if (b.out.length >= PBUF) return false; b.out.push(k); return true; };
  const il0 = CX.isLog; CX.isLog = n => n.t == 'pump' || (il0 ? il0(n) : false);   /* a Gatherer next to a Pump hands its water or oil straight in */
  // ---------- a Tap hands its liquid to a belt that leads away, a dock or a Move piece (never back into pipes) ----------
  const push = b => { const k = K(), q = b.out[0], r0 = (b.rr == null ? b.d : b.rr) | 0;
    for (let i = 0; i < 4; i++) { const d = (r0 + i) % 4, n = nbr(b, d); if (!n || PT[n.t]) continue;
      if (n.t == 'belt') { const [ex, ey] = k.DIRS[n.d]; if (n.x + ex == b.x && n.y + ey == b.y) continue; } else if (n.t != 'dock' && n.t != 'dock2' && !(CX.isLog && CX.isLog(n))) continue;
      if (k.accept(n, q, b)) { b.out.shift(); b.rr = (d + 1) % 4; return true; } } return false; };
  const SHOW = new WeakMap(); let turn = 0;   /* what a piece carried a moment ago (for the little window; never saved) */
  const st0 = CX.step; CX.step = (dt, list) => { if (st0) st0(dt, list); let ps = null; for (const b of list) if (PT[b.t]) (ps = ps || []).push(b); if (!ps) return; const k = K(), now = k.now();
    for (const c of comps(ps)) { if (!c.pumps.length || !c.pumps.some(p => p.out && p.out.length)) continue; turn = (turn + 1) % 1e6; let moved = null;
      const has = q => c.pumps.some(p => p.out.includes(q));
      const takeQ = q => { for (let i = 0; i < c.pumps.length; i++) { const p = c.pumps[(turn + i) % c.pumps.length], j = p.out.indexOf(q); if (j >= 0) { p.out.splice(j, 1); return true; } } return false; };
      const feed = () => { for (let pass = 0; pass < 2 && c.cons.length; pass++) for (let i = 0; i < c.cons.length; i++) { const n = c.cons[(turn + i) % c.cons.length]; for (const q of LIQ) if (uses(n, q) && has(q) && k.accept(n, q, null)) { takeQ(q); moved = q; } } };
      if (turn % 2) feed();   /* machines and Taps take turns at being first, so neither starves the other */
      for (let ti = 0; ti < c.taps.length; ti++) { const tp = c.taps[(turn + ti) % c.taps.length]; tp.out = tp.out || [];
        for (let n = 0; n < 2; n++) { if (!tp.out.length) { const f = picks(tp), i0 = (tp.ni | 0) % f.length; let got = null; for (let i = 0; i < f.length; i++) { const q = f[(i0 + i) % f.length]; if (takeQ(q)) { got = q; tp.ni = (i0 + i + 1) % f.length; break; } } if (!got) break; tp.out.push(got); moved = got; } if (!push(tp)) break; } }
      if (!(turn % 2)) feed();
      if (moved) for (const p of c.ps) SHOW.set(p, [moved, now + 3]); } };
  // Remove: what a Tap still holds goes back into a Pump of its network when one has room (a Pump's own few are lost with it, like a Gatherer's)
  const rf0 = CX.refund; CX.refund = b => { try { if (b && b.t == 'ptap' && b.out && b.out.length) { const c = comps(all()).find(c => c.ps.includes(b)); for (const p of (c ? c.pumps : [])) while (b.out.length && p.out.length < PBUF) p.out.push(b.out.shift()); } } catch (e) {} return rf0 ? rf0(b) : 0; };
  // ---------- drag to draw pipes (the Pipe tool only; a tap on something that is already there still opens its card) ----------
  let pd = null;
  const lay = (x, y) => { const k = K(); if (k.G.b[k.key(x, y)] || k.canPlace('pipe', x, y)) return false; return k.place('pipe', x, y, k.rot); };
  const td0 = CX.toolDown; CX.toolDown = (tool, c, e) => { if (tool != 'pipe' || !c) return td0 ? td0(tool, c, e) : false; const k = K(); if (k.G.b[k.key(c[0], c[1])]) return td0 ? td0(tool, c, e) : false; const why = k.canPlace('pipe', c[0], c[1]); if (why) { k.say(why); return true; } if (k.place('pipe', c[0], c[1], k.rot)) pd = {last:c}; return true; };
  const tm0 = CX.toolMove; CX.toolMove = (tool, c) => { if (!pd || tool != 'pipe') return tm0 ? tm0(tool, c) : false; if (!c) return true; let [x, y] = pd.last, n = 0;
    while ((x != c[0] || y != c[1]) && n++ < 80) { if (Math.abs(c[0] - x) >= Math.abs(c[1] - y)) x += Math.sign(c[0] - x); else y += Math.sign(c[1] - y); lay(x, y); } pd.last = [x, y]; return true; };
  const tu0 = CX.toolUp; CX.toolUp = (tool, h) => { pd = null; if (tu0) tu0(tool, h); };
  // ---------- drawn art: steel tubes with brass collars, lit from the top left; each shape is drawn once for a size and reused ----------
  const maskOf = b => { let m = 0; for (let d = 0; d < 4; d++) { const n = nbr(b, d); if (!n) continue; if (PT[n.t] || (b.t != 'ptap' && (uses(n, 'water') || uses(n, 'oil')))) m |= 1 << d; else if (b.t == 'pump' && n.t == 'gath') { if (LIQ.includes(K().nodeAt(n.x, n.y))) m |= 1 << d; } else if (b.t == 'pump' && n.t == 'belt') { const e = K().DIRS[n.d]; if (n.x + e[0] == b.x && n.y + e[1] == b.y) m |= 1 << d; }
      else if (b.t == 'ptap' && (n.t == 'belt' || n.t == 'dock' || n.t == 'dock2')) m |= 1 << d; } return m; };
  const SPR = new Map();
  const sprite = (type, mask, dir, s) => { const dpr = window.devicePixelRatio || 1, key = type + '|' + mask + '|' + (type == 'ptun' ? dir : 0) + '|' + s + '|' + dpr; let c = SPR.get(key); if (c) return c; if (SPR.size > 160) SPR.clear();
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s*dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = 'round'; const lw = Math.max(1.2, s*.03), W = s*.22, D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const line = (x0, y0, x1, y1, w, col, cap) => { g.beginPath(); g.moveTo(x0*s, y0*s); g.lineTo(x1*s, y1*s); g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap || 'butt'; g.stroke(); };
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); };
    const disc = (x, y, r, fill) => { g.beginPath(); g.arc(x*s, y*s, r*s, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const ell = (x, y, rx, ry, fill) => { g.beginPath(); g.ellipse(x*s, y*s, rx*s, ry*s, 0, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const sides = []; for (let d = 0; d < 4; d++) if (mask & (1 << d)) sides.push(d); const stub = !sides.length && type == 'pipe';
    const ends = stub ? [[.26, .5], [.74, .5]] : sides.map(d => [.5 + D[d][0]*.5, .5 + D[d][1]*.5]);
    for (const [x, y] of ends) line(.5, .5, x, y, W + 2*lw, INK, stub ? 'round' : 'butt');                          // the outline of every arm first, so they join cleanly
    for (const [x, y] of ends) line(.5, .5, x, y, W, STEEL, stub ? 'round' : 'butt');
    for (const [x, y] of ends) { const hz = y == .5, o = W*.26/s; line(.5 - (hz ? 0 : o), .5 - (hz ? o : 0), x - (hz ? 0 : o), y - (hz ? o : 0), W*.2, STEEL_HI); line(.5 + (hz ? 0 : o), .5 + (hz ? o : 0), x + (hz ? 0 : o), y + (hz ? o : 0), W*.24, STEEL_LO); }
    if (!stub) for (const d of sides) { const cx = .5 + D[d][0]*.43, cy = .5 + D[d][1]*.43, a = .045, bw = W*.68/s; poly(D[d][0] ? [[cx - a, cy - bw], [cx + a, cy - bw], [cx + a, cy + bw], [cx - a, cy + bw]] : [[cx - bw, cy - a], [cx + bw, cy - a], [cx + bw, cy + a], [cx - bw, cy + a]], BRASS); }   // a brass collar at each end
    if (type == 'pipe') { disc(.5, .5, .17, STEEL); g.beginPath(); g.arc(.5*s, .5*s, .17*s - lw, Math.PI*1.05, Math.PI*1.6); g.strokeStyle = STEEL_HI; g.lineWidth = lw*1.4; g.lineCap = 'round'; g.stroke(); disc(.5, .5, .085, '#2f3a40'); }   // the joint, with a little glass
    else if (type == 'pump') { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s*.5, s*.87, s*.36, s*.07, 0, 0, TAU); g.fill();
      poly([[.2, .44], [.3, .32], [.82, .32], [.72, .44]], TANK_HI); poly([[.72, .44], [.82, .32], [.82, .72], [.72, .84]], TANK_LO); poly([[.2, .44], [.72, .44], [.72, .84], [.2, .84]], TANK);   // the tank: lit top, shaded side, front
      poly([[.2, .52], [.72, .52], [.72, .58], [.2, .58]], BRASS); poly([[.27, .65], [.65, .65], [.65, .77], [.27, .77]], '#2f3a40');                                                         // a brass band and the gauge glass
      line(.52, .38, .52, .22, lw*1.6, INK, 'round'); ell(.52, .2, .13, .07, BRASS); line(.41, .2, .63, .2, lw, INK, 'round'); line(.52, .145, .52, .255, lw, INK, 'round'); }                // the hand wheel on top
    else if (type == 'ptun') { ell(.5, .56, .32, .24, '#6f6a78'); ell(.5, .53, .32, .24, '#9a94a2'); ell(.5, .53, .2, .14, '#22262b');                                                      // a stone ring round a dark shaft
      const [dx, dy] = D[dir % 4], ax = .5 + dx*.27, ay = .53 + dy*.2, px = -dy, py = dx; poly([[ax + dx*.07, ay + dy*.07], [ax - dx*.04 + px*.07, ay - dy*.04 + py*.07], [ax - dx*.04 - px*.07, ay - dy*.04 - py*.07]], BRASS); }   // a brass arrow: the way it runs underground
    else { disc(.5, .5, .2, STEEL); poly([[.56, .56], [.74, .56], [.74, .78], [.64, .78], [.64, .66], [.56, .66]], STEEL_LO);                                                              // the valve and its spout
      g.beginPath(); g.moveTo(.69*s, .82*s); g.quadraticCurveTo(.74*s, .9*s, .69*s, .93*s); g.quadraticCurveTo(.64*s, .9*s, .69*s, .82*s); g.fillStyle = '#5aa8d8'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw*.8; g.stroke();   // one drop
      disc(.47, .46, .125, BRASS); line(.385, .46, .555, .46, lw, INK, 'round'); line(.47, .375, .47, .545, lw, INK, 'round'); }                                                           // a brass wheel
    SPR.set(key, c); return c; };
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (!PT[b.t]) return dr0 ? dr0(b, x, y, t) : false; const k = K(), g = k.g, s = Math.round(k.ts); { const A = window.WLArt, art = b.t != 'pipe' && A && A.COG[b.t] && A.ready('cog'); g.drawImage(sprite(art ? 'pipe' : b.t, maskOf(b), b.d | 0, s), x, y, s, s);   /* 39r: the painted pump, tap and tunnel sit on the pipe joint, so the connections still show */
      if (art) { A.draw(g, 'cog', A.COG[b.t], x + s/2, y + s/2, s*.96); if (b.t == 'ptun') { g.save(); g.translate(x + s/2, y + s/2); g.rotate((b.d % 4)*Math.PI/2); g.fillStyle = '#E8C25A'; g.strokeStyle = '#121313'; g.lineWidth = 1; g.beginPath(); g.moveTo(s*.5, 0); g.lineTo(s*.37, -s*.1); g.lineTo(s*.37, s*.1); g.closePath(); g.fill(); g.stroke(); g.restore(); } } } if (s < 12) return true;
    if (b.t == 'pipe') { const sh = SHOW.get(b); if (sh && sh[1] > k.now() && k.IT[sh[0]]) k.circ(x + s*.5, y + s*.5, s*.06, k.IT[sh[0]].c == '#2a2026' ? '#b8863a' : k.IT[sh[0]].c); }
    else if (b.t == 'pump') { const n = (b.out || []).length; if (n) { const w = (b.out || []).filter(q => q == 'water').length; g.fillStyle = '#5aa8d8'; g.fillRect(x + s*.29, y + s*.67, s*.34*(w/PBUF), s*.08); g.fillStyle = '#b8863a'; g.fillRect(x + s*.29 + s*.34*(w/PBUF), y + s*.67, s*.34*((n - w)/PBUF), s*.08); } }
    return true; };
  // ---------- the cards ----------
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (!PT[b.t]) return; const k = K(), el = k.el, N = netOf(b) || {pieces:1, pumps:0, taps:0, feeds:0, cons:[], has:{}};
    const sec = el('div', {borderTop:'2px solid ' + INK, marginTop:'8px', paddingTop:'8px'}); sec.dataset.pipeCard = b.t; const H = txt => el('div', {font:'800 14px ' + FONT, marginTop:'4px'}, txt), small = txt => el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'4px'}, txt), warn = txt => el('div', {font:'700 13px ' + FONT, color:'#8a2a1a', marginTop:'4px'}, txt);
    const pl = (n, w) => n + ' ' + w + (n == 1 ? '' : 's');
    if (b.t == 'pump') { const n = (b.out || []).length, w = (b.out || []).filter(q => q == 'water').length; const h = H('Holds ' + n + ' of ' + PBUF + (n ? ' (' + [w ? w + ' water' : '', n - w ? (n - w) + ' oil' : ''].filter(Boolean).join(', ') + ')' : '')); h.dataset.pipeHolds = n; sec.append(h);
      sec.append(small('Put it next to a Gatherer that stands on water or oil, or point a belt of water or oil into it. It takes nothing else.')); if (n >= PBUF && !N.feeds && !N.taps) sec.append(warn('It is full: nothing in its pipes takes the liquid yet.')); }
    if (b.t == 'ptun') { const m = ahead(b), back = !m && all().some(o => o.t == 'ptun' && ahead(o) === b); sec.append(m ? H('Joined to the Pipe Tunnel ' + (Math.abs(m.x - b.x) + Math.abs(m.y - b.y)) + ' tiles away') : back ? H('Joined: another Pipe Tunnel points at this one') : warn('Not joined: there is no other Pipe Tunnel within ' + TUN + ' tiles the way it points. Turn it or build one.')); }
    if (b.t == 'ptap') { const cur = Array.isArray(b.f) ? b.f.filter(q => LIQ.includes(q)) : [], mode = cur.length == 1 ? cur[0] : 'any'; sec.append(H('Gives out: ' + (mode == 'any' ? 'Water and Oil, in turn' : k.IT[mode].n + ' only')));
      const row = el('div', {display:'flex', flexWrap:'wrap', gap:'6px', margin:'6px 0'}); for (const [id, nm] of [['any', 'Any'], ['water', 'Water'], ['oil', 'Oil']]) { const lit = mode == id, bt = el('button', {font:'700 13px ' + FONT, color:INK, padding:'5px 12px', borderRadius:'10px', border:'2px solid ' + INK, background:lit ? '#D5F367' : '#fff', cursor:'pointer', minHeight:'36px', minWidth:'64px'}, nm); bt.dataset.pipePick = id; bt.setAttribute('aria-pressed', lit ? 'true' : 'false');
        bt.onclick = () => { if (id == 'any') delete b.f; else b.f = [id]; b.ni = 0; k.save(); CX.card(b); }; row.append(bt); } sec.append(row);
      sec.append(small('It puts the liquid on belts that lead away from it, and into docks, Storage Chests and Move pieces next to it.')); }
    const net = H('Its pipes: ' + pl(N.pieces, 'piece') + ', ' + pl(N.pumps, 'Pump') + ', ' + pl(N.taps, 'Tap') + ', feeding ' + pl(N.feeds, 'machine')); net.dataset.pipeNet = [N.pieces, N.pumps, N.taps, N.feeds].join(); sec.append(net);
    if (N.feeds) sec.append(small('Fed by these pipes: ' + [...new Set(N.cons.map(c => (k.BD[c.t] || {}).n || c.t))].join(', ') + '.'));
    if (!N.pumps) sec.append(warn('No Pump is joined to these pipes yet, so nothing flows.')); else if (!N.feeds && !N.taps && b.t != 'pump') sec.append(small('Nothing takes the liquid yet: run a pipe next to a machine that uses water or oil, or add a Pipe Tap.'));
    card.append(sec); };
  CX.pipes = {LIQ, PBUF, TUN, PT, uses, net:netOf, ahead, mask:maskOf, picture:(type, mask, dir, s) => sprite(type, mask, dir | 0, s)};
})();
