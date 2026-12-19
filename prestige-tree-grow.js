// PRESTIGE-TREE-GROW (28e, "make it way bigger", stage A): the SHAPE of the giant tree and how its still parts are painted.
// Loaded before prestige-tree-art.js (which owns the camera, the medallions, the card and the keys).
//   WLTreeGrow.model(nodes)   -> {slots, pos, kids, bounds, names}   every planned place on the tree + where each real node sits
//   WLTreeGrow.paint(c, x0, y0, x1, y1, model, owns)   paints sky, hills, soil, limbs, trunk, leaves and buds for that part of the world
//   WLTreeGrow.BG             per bough: a = direction (degrees: 0 right, 90 up, 270 down), y = where it leaves the trunk, n = planned places, leaf colour
// THE WHOLE PLANNED TREE IS DRAWN NOW: about 610 places ("slots"). A slot with a real node gets a medallion (drawn by the art file); an empty
// slot is a closed BUD on a bare twig: a drawing only, no card, cannot be bought. When a node is added to the data it takes the next slot.
// HOW IT GROWS (same every time: a fixed seed): each bough starts a main limb at the trunk and steps outward; every second slot starts a
// fork to one side, forks fork again (3 levels). Boughs take turns, one slot at a time, so they share the space. A slot is refused when it
// would be closer than 119 units to another (before the stretch below: at least 92 after it), inside the trunk, or outside the canopy / the
// soil. Everything is grown in a round space and then stretched (x 1.3, y 0.78) so the canopy is wide like a real old tree.
// REAL NODES ON SLOTS: a bough's first node takes the first slot of the main limb; a node's first child takes the next slot along the same
// limb, further children take the forks that start there. When the planned shape has no slot left there, a new twig is grown on the spot.
(function () { const D = window.WLTreeData; if (!D) return;
  const SX = 1.3, SY = .78, STEP = 126, MIN = 119, TAU = Math.PI*2, rad = d => d*Math.PI/180, INK = '#221E1F', BARK = '#a07a55', BARKS = '#7d5c40', ROOT = '#b08a5a', ROOTS = '#8a6946';
  const BG = {auto:{a:12, y:-520, n:66, leaf:'#8fa08a'}, luck:{a:34, y:-860, n:66, leaf:'#a9b57a'}, learn:{a:55, y:-1150, n:66, leaf:'#86a7a0'}, prize:{a:73, y:-1370, n:66, leaf:'#c59aa6'}, crown:{a:90, y:-1500, n:16, leaf:'#d9c4a2'},
    pets:{a:107, y:-1370, n:66, leaf:'#8fa9b8'}, combo:{a:125, y:-1150, n:66, leaf:'#b79a86'}, stars:{a:146, y:-860, n:66, leaf:'#c9b46a'}, mach:{a:168, y:-520, n:66, leaf:'#9cad88'}, roots:{a:270, y:70, n:66, leaf:'#b08a5a'}};
  const CEN = {x:0, y:-1250}, RMAX = 2620, TOP = -1500*SY;
  // the trunk, in final (stretched) units: its centre line and half width at a height
  const TX = y => 40*Math.sin(y/340), THW = y => { const u = Math.max(0, Math.min(1, (y - TOP)/(60 - TOP))); return 62 + 95*Math.pow(u, 1.4) + (y > -130 ? (y + 130)*.5 : 0); };
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
  const adiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  let BASE = null;
  const grow = () => { const R = rng(20261209), slots = [], grid = new Map(), key = (x, y) => Math.floor(x/MIN) + ':' + Math.floor(y/MIN);
    const near = (x, y) => { const cx = Math.floor(x/MIN), cy = Math.floor(y/MIN); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = grid.get((cx + i) + ':' + (cy + j)); if (L) for (const s of L) if ((s.x - x)*(s.x - x) + (s.y - y)*(s.y - y) < MIN*MIN) return true; } return false; };
    const ok = (x, y, b) => { const fx = x*SX, fy = y*SY; if (fy > TOP - 60 && fy < 90 && Math.abs(fx - TX(fy)) < THW(fy) + 78) return false;
      if (b == 'roots') { if (y < 215 || y > 1330 || Math.abs(x) > 2350) return false; } else { if (y > -250) return false; const dx = x - CEN.x, dy = y - CEN.y; if (dx*dx + dy*dy > RMAX*RMAX) return false; }
      return !near(x, y); };
    const put = (b, x, y, p, lvl, dir) => { const s = {i:slots.length, b, x, y, fx:x*SX, fy:y*SY, p, lvl, dir, next:-1, forks:[], node:null}; slots.push(s); const k = key(x, y); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); return s; };
    const ST = {}; D.BOUGHS.forEach(b => { const q = BG[b.k], yf = q.y*SY, ax = TX(yf)/SX, mk = (dir, ox, len) => ({b:b.k, last:-1, ox, oy:q.y, dir:rad(dir), left:len, len, lvl:0, side:R() < .5 ? 1 : -1, cnt:0, d0:(THW(Math.min(yf, 40)) + 175)/SX});
      ST[b.k] = {n:0, t:q.n, turn:0, limbs:b.k == 'roots' ? [mk(270, ax, 10), mk(214, ax - 150, 10), mk(326, ax + 150, 10)] : b.k == 'crown' ? [Object.assign(mk(90, ax, 7), {d0:190})] : [mk(q.a, ax, 12)]}; });
    const step = L => { const p = L.last >= 0 ? slots[L.last] : {x:L.ox, y:L.oy}, d = L.last >= 0 ? STEP : L.d0, q = BG[L.b]; let base = L.dir + (R() - .5)*.26; if (L.lvl == 0 && L.b != 'roots') base += adiff(rad(q.a), base)*.2;
      for (const da of [0, .28, -.28, .52, -.52, .8, -.8]) { const a = base + da, x = p.x + Math.cos(a)*d, y = p.y - Math.sin(a)*d; if (!ok(x, y, L.b)) continue;
        const s = put(L.b, x, y, L.last, L.lvl, a); if (L.last >= 0) { if (L.cnt > 0) slots[L.last].next = s.i; else slots[L.last].forks.push(s.i); } else { s.ax = L.ox*SX; s.ay = L.oy*SY; }
        L.last = s.i; L.dir = a; L.cnt++; L.left--; ST[L.b].n++;
        if (L.lvl < 3 && L.left > 0 && L.cnt % 2 == 1) { L.side = -L.side; ST[L.b].limbs.push({b:L.b, last:s.i, dir:a + L.side*(.62 + R()*.3), left:Math.max(2, Math.round(L.len*.6)), len:Math.max(2, Math.round(L.len*.6)), lvl:L.lvl + 1, side:L.side, cnt:0}); }
        return true; } L.left = 0; return false; };
    for (let round = 0, live = true; live && round < 4000; round++) { live = false; D.BOUGHS.forEach(b => { const S = ST[b.k]; if (S.n >= S.t) return; let tries = S.limbs.length;
        // the lowest fork level grows first (long limbs before twigs); limbs of the same level take turns
        while (tries-- > 0) { const A = S.limbs.filter(L => L.left > 0); if (!A.length) break; const lv = Math.min(...A.map(L => L.lvl)), C2 = A.filter(L => L.lvl == lv), L = C2[S.turn++ % C2.length]; if (step(L)) { live = true; return; } }
        // every limb is done but the bough is short: start a new twig from one of its own slots
        const mine = slots.filter(s => s.b == b.k); for (let k = 0; k < 60 && mine.length; k++) { const s = mine[Math.floor(R()*mine.length)]; S.limbs.push({b:b.k, last:s.i, dir:s.dir + (R() < .5 ? 1 : -1)*(.7 + R()*.5), left:3, len:3, lvl:3, side:1, cnt:0}); if (step(S.limbs[S.limbs.length - 1])) { live = true; return; } } }); }
    return {slots, grid, near, put, ok}; };
  // subtree size -> how thick a limb is where it ends at this slot
  const widths = slots => { slots.forEach(s => { s.desc = 1; }); for (let i = slots.length - 1; i >= 0; i--) { const s = slots[i]; if (s.p >= 0) slots[s.p].desc += s.desc; } slots.forEach(s => { s.w = Math.min(98, 9 + 8.5*Math.sqrt(s.desc)); }); };
  const model = nodes => { if (!BASE) BASE = grow(); const G0 = BASE, slots = G0.slots.map(s => ({...s, forks:[...s.forks], node:null})), n0 = slots.length, added = [];
    const byId = {}; nodes.forEach(n => { byId[n.id] = n; }); const kids = {}; nodes.forEach(n => { const k = n.req && byId[n.req] && byId[n.req].b == n.b ? n.req : '~' + n.b; (kids[k] = kids[k] || []).push(n.id); });
    const near2 = (x, y) => G0.near(x, y) || added.some(s => (s.x - x)*(s.x - x) + (s.y - y)*(s.y - y) < MIN*MIN);
    const dyn = (par, b) => { for (const da of [0, .3, -.3, .6, -.6, .9, -.9, 1.3, -1.3, 1.7, -1.7]) for (const d of [STEP, STEP*1.25]) { const a = par.dir + da, x = par.x + Math.cos(a)*d, y = par.y - Math.sin(a)*d; if (near2(x, y)) continue;
        const s = {i:slots.length, b, x, y, fx:x*SX, fy:y*SY, p:par.i, lvl:3, dir:a, next:-1, forks:[], node:null, dyn:1}; slots.push(s); added.push(s); return s; } return null; };
    const pos = {}, rec = (ids, cand, par, b, depth) => ids.forEach((id, j) => { let s = cand[j] != null && !slots[cand[j]].node ? slots[cand[j]] : null;   /* 37r BUG FIX: a place can be taken by a long chain further down an earlier sibling (the hop below) before this node is reached; two nodes then sat on one place */ if (!s && par) s = dyn(par, b); let hop = false; if (!s && !par) s = slots.find(q => q.b == b && !q.node) || null;   /* 28v: a bough with several trunk-grown nodes (the Crown) gives each the next free place along the bough */
        if (!s && par) { /* 28h: a long chain can run past the end of its twig. It then takes the nearest free place on the same bough (a bud), and its link is drawn from its real parent. */ let best = null, bd = 1e18; slots.forEach(q => { if (q.node || q.b != b) return; const d = (q.x - par.x)*(q.x - par.x) + (q.y - par.y)*(q.y - par.y); if (d < bd) { bd = d; best = q; } }); s = best; hop = !!s; }
        if (!s) return; s.node = id;
        const from = hop ? {x:par.fx, y:par.fy} : s.p >= 0 ? {x:slots[s.p].fx, y:slots[s.p].fy} : {x:s.ax, y:s.ay}; pos[id] = {x:s.fx, y:s.fy, a:Math.atan2(-(s.fy - from.y), s.fx - from.x), d:depth, from, slot:s.i};
        rec(kids[id] || [], [s.next, ...s.forks].filter(k => k >= 0 && !slots[k].node), s, b, depth + 1); });
    D.BOUGHS.forEach(b => rec(kids['~' + b.k] || [], slots.filter(s => s.b == b.k && s.p < 0 && s.i < n0).map(s => s.i), null, b.k, 0));
    widths(slots); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; slots.forEach(s => { x0 = Math.min(x0, s.fx); x1 = Math.max(x1, s.fx); y0 = Math.min(y0, s.fy); y1 = Math.max(y1, s.fy); });
    const names = D.BOUGHS.map(b => { const L = slots.filter(s => s.b == b.k && s.lvl == 0); const s = L[Math.min(L.length - 1, b.k == 'crown' ? 2 : 4)]; return s ? {k:b.k, n:b.n, x:s.fx, y:s.fy} : null; }).filter(Boolean);
    return {slots, pos, kids, names, bounds:{x0:x0 - 110, x1:x1 + 110, y0:y0 - 130, y1:y1 + 110}}; };
  // ---------- painting ----------
  let DEEP = null; const deepRoots = () => { if (DEEP) return DEEP; DEEP = []; let sd = 9173; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;   // fixed seed: the same roots every time
    [-168, -150, -128, -108, -90, -72, -52, -30, -12].forEach((deg, k) => { let x = (k - 4) * 30, y = 30, a = rad(-deg), w = k % 2 ? 46 : 58;   // 0 = right, angles go down into the soil
      for (let seg = 0; seg < 5; seg++) { const L = 200 + rr()*70, nx = x + Math.cos(a)*L*1.15, ny = y + Math.sin(a)*L*.8, w2 = Math.max(8, w*.68); DEEP.push([x, y, nx, ny, w, w2]);
        if (seg == 1 || seg == 3) { let fa = a + (rr() < .5 ? -1 : 1)*(.5 + rr()*.4), fx = nx, fy = ny, fw = w2*.6; for (let f = 0; f < 2; f++) { const FL = 150 + rr()*60, gx = fx + Math.cos(fa)*FL*1.1, gy = fy + Math.sin(fa)*FL*.8; DEEP.push([fx, fy, gx, gy, fw, Math.max(5, fw*.6)]); fx = gx; fy = gy; fw = Math.max(5, fw*.6); fa += (rr() - .5)*.5; } }
        x = nx; y = Math.min(1250, ny); w = w2; a += (rr() - .5)*.35 + (Math.sin(a) < .3 ? .12 : 0); } });
    return DEEP; };
  const limb = (c, pass, ax, ay, bx, by, w0, w1, fill, shade) => { const mx = (ax + bx)/2 + (by - ay)*.1, my = (ay + by)/2 - (bx - ax)*.1, n = w0 > 26 ? 8 : 5, q = u => [(1-u)*(1-u)*ax + 2*u*(1-u)*mx + u*u*bx, (1-u)*(1-u)*ay + 2*u*(1-u)*my + u*u*by];
    const seg = (dw, col, o) => { c.strokeStyle = col; for (let i = 0; i < n; i++) { const p0 = q(i/n), p1 = q((i + 1)/n); c.lineWidth = Math.max(1.5, w0 + (w1 - w0)*(i/n) + dw); c.beginPath(); c.moveTo(p0[0] + o, p0[1] + o); c.lineTo(p1[0] + o, p1[1] + o); c.stroke(); } };
    c.lineCap = 'round'; if (pass == 0) seg(6, INK, 0); else if (pass == 1) seg(0, shade, 0); else seg(-Math.max(2.5, w1*.42), fill, -Math.max(1.5, w1*.09)); };
  const leafBlob = (c, x, y, r, col, seed) => { for (let i = 0; i < 5; i++) { const a = seed + i*1.9, rx = r*(.55 + .25*Math.sin(seed*3 + i)); c.beginPath(); c.ellipse(x + Math.cos(a)*r*.6, y + Math.sin(a)*r*.45, rx, rx*.72, a*.3, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); } };
  const trunkPath = c => { c.beginPath(); for (let y = 64; y >= TOP; y -= 24) c.lineTo(TX(y) - THW(y), y); c.quadraticCurveTo(TX(TOP), TOP - 70, TX(TOP) + THW(TOP), TOP); for (let y = TOP; y <= 64; y += 24) c.lineTo(TX(y) + THW(y), y); c.closePath(); };
  const paint = (c, x0, y0, x1, y1, M, owns) => { c.lineJoin = 'round'; c.lineCap = 'round'; const R = rng(7), m = 140;
    // sky, sun, clouds, two lines of hills (sized to the tree, they frame it)
    if (y0 < 30) { c.fillStyle = '#dfeaea'; c.fillRect(x0, y0, x1 - x0, Math.min(y1, 30) - y0); c.beginPath(); c.arc(2500, -2380, 150, 0, TAU); c.fillStyle = '#f3f0dc'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      [[-3300, -2300, 2.2], [-1500, -2620, 1.5], [600, -2700, 1.2], [3300, -2150, 2], [-4600, -1500, 1.6], [4700, -1300, 1.8]].forEach(([x, y, k]) => { c.beginPath(); c.ellipse(x, y, 130*k, 36*k, 0, 0, TAU); c.ellipse(x + 76*k, y - 28*k, 76*k, 32*k, 0, 0, TAU); c.ellipse(x - 86*k, y - 15*k, 64*k, 26*k, 0, 0, TAU); c.fillStyle = '#f4f7f4'; c.fill(); });
      [['#c9d6c4', 620, .00072, 0], ['#b4c5ac', 430, .0012, 2]].forEach(([col, amp, f, ph]) => { c.beginPath(); c.moveTo(x0 - 40, 10); for (let x = Math.floor((x0 - 40)/60)*60; x <= x1 + 60; x += 60) c.lineTo(x, -40 - amp*(.5 + .5*Math.sin(x*f + ph))*(.6 + .4*Math.sin(x*f*2.7 + ph))); c.lineTo(x1 + 60, 10); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }); }
    // soil cutaway: a lighter band, a darker one, pebbles
    if (y1 > 0) { c.fillStyle = '#8a6446'; c.fillRect(x0, 0, x1 - x0, y1); if (y1 > 240) { c.fillStyle = '#6e4f37'; c.fillRect(x0, 240, x1 - x0, y1 - 240); }
      for (let gx = Math.floor(x0/230); gx <= Math.floor(x1/230); gx++) for (let gy = Math.max(0, Math.floor(y0/170)); gy <= Math.floor(y1/170); gy++) { const h = Math.abs(Math.imul(gx*73856093 ^ gy*19349663, 2654435761)) >>> 0; if (h % 3 == 0) continue; const x = gx*230 + h % 200, y = gy*170 + 40 + (h >>> 8) % 120, r = 6 + (h >>> 16) % 12; c.beginPath(); c.ellipse(x, y, r, r*.7, 0, 0, TAU); c.fillStyle = h % 2 ? '#b8a48a' : '#9a8a78'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); }
      c.fillStyle = '#9cad88'; c.fillRect(x0, -18, x1 - x0, 40); c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x0 - 30, -18); for (let x = Math.floor((x0 - 30)/30)*30; x <= x1 + 30; x += 30) c.lineTo(x + 15, -18 - 9*(Math.abs(x/30) % 2 ? 1 : .3)); c.stroke(); c.beginPath(); c.moveTo(x0, 22); c.lineTo(x1, 22); c.stroke(); }
    // 29q (Jonah: "are roots THAT short?"): long main roots spreading deep through the soil. Decoration only: no slots, no nodes; drawn under the Roots bough.
    if (y1 > 0) { const DR = deepRoots(); for (let pass = 0; pass < 3; pass++) DR.forEach(r => { if (Math.max(r[0], r[2]) > x0 - 80 && Math.min(r[0], r[2]) < x1 + 80 && Math.max(r[1], r[3]) > y0 - 80) limb(c, pass, r[0], r[1], r[2], r[3], r[4], r[5], ROOT, ROOTS); }); }
    // limbs
    const S = M.slots, E = S.map(s => { const a = s.p >= 0 ? S[s.p] : null, ax = a ? a.fx : s.ax, ay = a ? a.fy : s.ay, w0 = a ? Math.max(s.w + 2, Math.min(a.w, s.w*1.5)) : s.w*1.35; return {s, ax, ay, w0}; }).filter(e => Math.max(e.ax, e.s.fx) > x0 - m && Math.min(e.ax, e.s.fx) < x1 + m && Math.max(e.ay, e.s.fy) > y0 - m && Math.min(e.ay, e.s.fy) < y1 + m).sort((a, b) => a.s.w - b.s.w);
    // three passes over ALL limbs (ink, shade, light side), so the outlines run together and a limb is one smooth shape, not a row of links
    for (let pass = 0; pass < 3; pass++) E.forEach(e => { const r = e.s.b == 'roots'; limb(c, pass, e.ax, e.ay, e.s.fx, e.s.fy, e.w0, e.s.w, r ? ROOT : BARK, r ? ROOTS : BARKS); });
    // the trunk over the limb ends: one shade side, grain, knots, scuffs
    if (x1 > -420 && x0 < 420 && y0 < 90 && y1 > TOP - 90) { trunkPath(c); c.fillStyle = BARKS; c.fill(); c.save(); c.clip(); c.translate(-26, 0); trunkPath(c); c.fillStyle = BARK; c.fill(); c.restore(); trunkPath(c); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
      c.strokeStyle = BARKS; c.lineWidth = 3.5; for (let i = 0; i < 46; i++) { const y = 20 + (TOP + 60)*R(), hw = THW(y) - 34, x = TX(y) - 26 + (R()*2 - 1)*hw*.82, L = 70 + R()*150; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12*(R() - .5)*2, y - L/2, x + (TX(y - L) - TX(y)) - 4, y - L); c.stroke(); }
      for (let i = 0; i < 7; i++) { const y = -90 + (TOP + 200)*R(), x = TX(y) - 26 + (R()*2 - 1)*(THW(y) - 60)*.7, r = 14 + R()*14; c.beginPath(); c.ellipse(x, y, r, r*1.4, 0, 0, TAU); c.fillStyle = BARKS; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(x, y, r*.45, r*.7, 0, 0, TAU); c.stroke(); }
      c.strokeStyle = INK; c.lineWidth = 2.5; for (let i = 0; i < 30; i++) { const y = 30 + (TOP + 40)*R(), x = TX(y) + (R()*2 - 1)*(THW(y) - 30); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 12 - R()*10); c.stroke(); } }
    // full leaf where you own, closed buds where a node is still to come
    E.forEach(e => { const s = e.s, r = s.b == 'roots', q = BG[s.b]; if (s.node && owns(s.node)) { if (r) return; const dx = s.fx - e.ax, dy = s.fy - e.ay, L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, o = s.w/2 + 20;
        leafBlob(c, e.ax + dx*.4 + nx*o, e.ay + dy*.4 + ny*o, 40, q.leaf, s.i); leafBlob(c, e.ax + dx*.72 - nx*o, e.ay + dy*.72 - ny*o, 44, q.leaf, s.i + 3); leafBlob(c, s.fx + nx*(o + 22), s.fy + ny*(o + 22) - 20, 48, q.leaf, s.i + 7); leafBlob(c, s.fx - nx*(o + 18), s.fy - ny*(o + 18) - 8, 38, q.leaf, s.i + 11); }
      else if (!s.node) { const a = Math.atan2(s.fy - e.ay, s.fx - e.ax); c.save(); c.translate(s.fx, s.fy); c.rotate(a); c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -11, 13, 0); c.quadraticCurveTo(0, 11, -9, 0); c.closePath(); c.fillStyle = r ? '#b8a48a' : '#c9b78f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.moveTo(-3, 0); c.lineTo(7, 0); c.lineWidth = 1.6; c.stroke(); c.restore(); } });
    // a tuft of leaves on the very top of the trunk
    if (x1 > -300 && x0 < 300 && y0 < TOP + 80 && y1 > TOP - 200) { leafBlob(c, TX(TOP), TOP - 60, 70, '#9cad88', 2); leafBlob(c, TX(TOP) - 86, TOP - 20, 52, '#8f9f7c', 5); leafBlob(c, TX(TOP) + 90, TOP - 14, 54, '#a9b895', 8); } };
  window.WLTreeGrow = {model, paint, BG, TX, THW, TOP, _base:() => BASE || (BASE = grow())};
})();
