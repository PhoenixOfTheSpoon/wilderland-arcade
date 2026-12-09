// PRESTIGE-TREE-ART (27q, stage 2): the Giant Prestige Tree screen. Full window canvas you pan and zoom; nodes are medallions on boughs.
// Logic and data: prestige-tree.js / prestige-tree-data.js (specs/prestige-tree.md). This file only draws, lays out and buys through WLTree.buy.
//   WLTreeArt.open(api) / close()     api = the Prize Counter's eapi: {P(), setP(patch), toast, sfx, admin(), games(), rerender()}
//   WLTreeArt.auto = true             the next time the Prestige tab draws, the tree opens (the Diamond pop-up sets this)
// It wraps WLE.ptPanel: the tab shows the old summary, a big "Open the Tree" button, and the old list behind "Show the list instead".
// LAYOUT (world units, ground at y = 0, up is negative): a curved trunk; each bough has an anchor on the trunk and a direction; a node sits
// one step out from the node it needs, siblings fan out (forks). Roots go down into the soil. Positions come only from the data, so new
// nodes find their own place.
// DRAWING: the still parts (sky, hills, soil, trunk, boughs, leaves, buds) are painted once into one canvas (redone only when what you own
// changes); each frame is that picture + the medallions on screen + the small things that move. No emoji anywhere.
// KEYS (checked against the page: Y M R U P T ? F8 F9 are not taken here): arrows move between joined nodes, Enter buys, + - zoom,
// 0 fits, Escape closes. R U P T ? F8 F9 close the tree and then do their usual thing; Y and M work with the tree open.
(function () { const E = window.WLE, T = window.WLTree, D = window.WLTreeData, A = window.Arcade = window.Arcade || {}; if (!E || !T || !D) return;
  const INK = '#221E1F', TAU = Math.PI*2, RC = {common:'#9aa5a1', uncommon:'#00B451', rare:'#2fa8e0', epic:'#a64be0', legendary:'#f2a900', mythic:'#ff4539', cosmic:'#4a5cff', wild:'#ff5fd2'},
    RN = {common:'Common', uncommon:'Uncommon', rare:'Rare', epic:'Epic', legendary:'Legendary', mythic:'Mythic', cosmic:'Cosmic', wild:'Wilderland'}, RS = {common:17, uncommon:19, rare:21, epic:24, legendary:27, mythic:30, cosmic:34, wild:38};
  // bough: where it leaves the trunk (y), its direction in degrees (0 = right, 90 = up, 270 = down) and its leaf colour
  const BG = {roots:{y:30, a:262, leaf:'#b08a5a'}, auto:{y:-170, a:12, leaf:'#8fa08a'}, mach:{y:-250, a:166, leaf:'#9cad88'}, luck:{y:-340, a:24, leaf:'#a9b57a'}, stars:{y:-450, a:152, leaf:'#c9b46a'},
    learn:{y:-530, a:36, leaf:'#86a7a0'}, combo:{y:-640, a:140, leaf:'#b79a86'}, prize:{y:-700, a:48, leaf:'#c59aa6'}, pets:{y:-800, a:124, leaf:'#8fa9b8'}, crown:{y:-900, a:90, leaf:'#d9c4a2'}};
  const trunkX = y => 34*Math.sin(y/260), rad = d => d*Math.PI/180;
  let ov = null, cv = null, g = null, api = null, cam = {x:0, y:-420, z:.6}, pos = {}, kids = {}, still = null, stillKey = '', SB = {x:-1500, y:-1250, w:3000, h:1750, s:.75}, sel = null, card = null, raf = 0, fCan = false, fB = '', preview = false, anim = null, mini = null, t0 = 0;
  const P = () => api.P(), owns = id => preview || E.ptHas(P(), id);
  // ---------- layout ----------
  const layout = () => { pos = {}; kids = {}; const N = T.nodes(); N.forEach(n => { const k = n.req && T.node(n.req) && T.node(n.req).b == n.b ? n.req : '~' + n.b; (kids[k] = kids[k] || []).push(n.id); });
    const place = (id, from, ang, depth) => { const L = 150*Math.pow(.94, depth), p = {x:from.x + Math.cos(ang)*L, y:from.y - Math.sin(ang)*L, a:ang, d:depth, from}; pos[id] = p; const K = kids[id] || [], b = BG[T.node(id).b], up = b.a > 180 ? -1 : 1;
      K.forEach((c, i) => place(c, p, ang + (i - (K.length - 1)/2)*.85 + up*(Math.cos(ang) > 0 ? .07 : -.07), depth + 1)); };
    D.BOUGHS.forEach(b => { const q = BG[b.k], K = kids['~' + b.k] || [], an = {x:trunkX(q.y), y:q.y}; K.forEach((c, i) => place(c, an, rad(q.a) + (i - (K.length - 1)/2)*.5, 0)); }); };
  // ---------- the still picture ----------
  const limb = (c, a, b, w0, w1, fill, shade) => { const mx = (a.x + b.x)/2 + (b.y - a.y)*.12, my = (a.y + b.y)/2 - (b.x - a.x)*.12, seg = (w, col, ox, oy) => { c.strokeStyle = col; c.lineCap = 'round';
      for (let i = 0; i < 10; i++) { const u0 = i/10, u1 = (i + 1)/10, q = u => ({x:(1-u)*(1-u)*a.x + 2*u*(1-u)*mx + u*u*b.x + ox, y:(1-u)*(1-u)*a.y + 2*u*(1-u)*my + u*u*b.y + oy}), p0 = q(u0), p1 = q(u1); c.lineWidth = Math.max(1, (w0 + (w1 - w0)*u0) + w); c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); } };
    seg(5, INK, 0, 0); seg(0, shade, 0, 0); seg(-Math.max(2, w1*.45), fill, -1.5, -1.5); return {x:mx, y:my}; };
  const leafBlob = (c, x, y, r, col, seed) => { for (let i = 0; i < 5; i++) { const a = seed + i*1.9, rx = r*(.55 + .25*Math.sin(seed*3 + i)), px = x + Math.cos(a)*r*.6, py = y + Math.sin(a)*r*.45; c.beginPath(); c.ellipse(px, py, rx, rx*.72, a*.3, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); } };
  const paintStill = () => { const s = SB.s, c2 = document.createElement('canvas'); c2.width = Math.round(SB.w*s); c2.height = Math.round(SB.h*s); const c = c2.getContext('2d'); c.scale(s, s); c.translate(-SB.x, -SB.y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#dfeaea'; c.fillRect(SB.x, SB.y, SB.w, -SB.y); c.fillStyle = '#eef3ee'; c.beginPath(); c.arc(900, -1000, 70, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    [['#c9d6c4', -90, 380, .0021], ['#b4c5ac', -40, 300, .0034]].forEach(([col, base, amp, f], i) => { c.beginPath(); c.moveTo(SB.x, 0); for (let x = SB.x; x <= SB.x + SB.w; x += 40) c.lineTo(x, base - amp*(.5 + .5*Math.sin(x*f + i*2))*(.6 + .4*Math.sin(x*f*2.7 + i))); c.lineTo(SB.x + SB.w, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); });
    c.fillStyle = '#8a6446'; c.fillRect(SB.x, 0, SB.w, SB.h + SB.y); c.fillStyle = '#6e4f37'; c.fillRect(SB.x, 150, SB.w, SB.h + SB.y - 150);   // soil cutaway, one darker band
    for (let i = 0; i < 70; i++) { const x = SB.x + ((i*397) % SB.w), y = 26 + ((i*211) % 440), r = 5 + (i % 4)*3; c.beginPath(); c.ellipse(x, y, r, r*.7, 0, 0, TAU); c.fillStyle = i % 3 ? '#b8a48a' : '#9a8a78'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = '#9cad88'; c.fillRect(SB.x, -14, SB.w, 30); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(SB.x, -14); for (let x = SB.x; x <= SB.x + SB.w; x += 26) c.lineTo(x + 13, -14 - 7*((x/26) % 2 ? 1 : .3)); c.stroke(); c.beginPath(); c.moveTo(SB.x, 16); c.lineTo(SB.x + SB.w, 16); c.stroke();
    // limbs first (far ones under near ones), then the trunk over their ends
    const bark = '#a07a55', barkS = '#7d5c40', N = T.nodes();
    D.BOUGHS.forEach(b => { const q = BG[b.k], an = {x:trunkX(q.y), y:q.y}, K = kids['~' + b.k] || []; if (!K.length) { const L = 330, e = {x:an.x + Math.cos(rad(q.a))*L, y:an.y - Math.sin(rad(q.a))*L}; limb(c, an, e, 22, 5, bark, barkS);
        [-.5, .1, .6].forEach((o, i) => { const u = .45 + i*.22, px = an.x + (e.x - an.x)*u, py = an.y + (e.y - an.y)*u, a2 = rad(q.a) + o, t2 = {x:px + Math.cos(a2)*60, y:py - Math.sin(a2)*60}; limb(c, {x:px, y:py}, t2, 6, 2, bark, barkS); c.beginPath(); c.arc(t2.x, t2.y, 5, 0, TAU); c.fillStyle = '#c9b78f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }); } });
    N.slice().sort((a, b) => pos[b.id].d - pos[a.id].d).forEach(n => { const p = pos[n.id], w = Math.max(6, 24 - p.d*5); limb(c, p.from, p, w + 4, w, n.b == 'roots' ? '#b08a5a' : bark, n.b == 'roots' ? '#8a6946' : barkS); });
    c.beginPath(); for (let y = 70; y >= -920; y -= 20) c.lineTo(trunkX(y) - (30 + 34*(y + 920)/990), y); for (let y = -920; y <= 70; y += 20) c.lineTo(trunkX(y) + (30 + 34*(y + 920)/990), y); c.closePath(); c.fillStyle = barkS; c.fill();
    c.save(); c.clip(); c.translate(-9, 0); c.beginPath(); for (let y = 70; y >= -920; y -= 20) c.lineTo(trunkX(y) - (30 + 34*(y + 920)/990), y); for (let y = -920; y <= 70; y += 20) c.lineTo(trunkX(y) + (30 + 34*(y + 920)/990), y); c.closePath(); c.fillStyle = bark; c.fill(); c.restore();
    c.beginPath(); for (let y = 70; y >= -920; y -= 20) c.lineTo(trunkX(y) - (30 + 34*(y + 920)/990), y); for (let y = -920; y <= 70; y += 20) c.lineTo(trunkX(y) + (30 + 34*(y + 920)/990), y); c.closePath(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    c.strokeStyle = barkS; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const y0 = -60 - i*95, x0 = trunkX(y0) - 18 + (i*23) % 40; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 6, y0 - 30, x0 - 2, y0 - 62); c.stroke(); }
    [[-12, -300], [16, -610]].forEach(([x, y]) => { c.beginPath(); c.ellipse(trunkX(y) + x, y, 9, 12, 0, 0, TAU); c.fillStyle = barkS; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); });
    // leaves where you own, buds where you do not
    N.forEach((n, i) => { const p = pos[n.id]; if (n.b == 'roots') return; if (owns(n.id)) { const m = {x:(p.from.x + p.x)/2, y:(p.from.y + p.y)/2}; leafBlob(c, m.x, m.y - 22, 34, BG[n.b].leaf, i); leafBlob(c, p.x + 20, p.y - 30, 40, BG[n.b].leaf, i + 3); leafBlob(c, p.x - 26, p.y + 18, 30, BG[n.b].leaf, i + 7); }
      else { [[26, -22], [-24, 20]].forEach(([dx, dy]) => { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + dx, p.y + dy); c.stroke(); c.beginPath(); c.arc(p.x + dx, p.y + dy, 5, 0, TAU); c.fillStyle = '#c9b78f'; c.fill(); c.lineWidth = 2; c.stroke(); }); } });
    leafBlob(c, trunkX(-930), -960, 60, '#9cad88', 2); leafBlob(c, trunkX(-930) - 70, -930, 44, '#8f9f7c', 5); leafBlob(c, trunkX(-930) + 74, -925, 46, '#a9b895', 8);
    still = c2; };
  // ---------- small drawn icons, one per bough (flat fill + ink line) ----------
  const glyph = (c, b, r) => { c.lineWidth = Math.max(1.5, r*.11); c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; const f = (col) => { c.fillStyle = col; c.fill(); c.stroke(); }, s = r*.5; c.beginPath();
    if (b == 'stars') { c.moveTo(0, -s); c.lineTo(s*.8, 0); c.lineTo(0, s); c.lineTo(-s*.8, 0); c.closePath(); f('#9fe8ff'); }
    else if (b == 'mach') { c.rect(-s*.9, -s*.4, s*1.8, s*1.1); f('#d9c4a2'); c.beginPath(); c.moveTo(0, -s*.4); c.lineTo(0, -s); c.stroke(); c.beginPath(); c.arc(0, -s, s*.22, 0, TAU); f('#c8432f'); }
    else if (b == 'learn') { c.rect(-s, -s*.7, s*2, s*1.4); f('#eef0ee'); c.beginPath(); c.moveTo(0, -s*.7); c.lineTo(0, s*.7); c.stroke(); }
    else if (b == 'luck') { c.rect(-s*.75, -s*.75, s*1.5, s*1.5); f('#eef0ee'); [[-.35, -.35], [.35, .35], [0, 0]].forEach(([x, y]) => { c.beginPath(); c.arc(x*s, y*s, s*.12, 0, TAU); c.fillStyle = INK; c.fill(); }); }
    else if (b == 'roots') { c.moveTo(-s*.8, s*.7); c.lineTo(0, -s*.8); c.lineTo(s*.8, s*.7); c.closePath(); f('#e0b13a'); }
    else if (b == 'auto') { for (let i = 0; i < 8; i++) { const a = i*TAU/8; c.lineTo(Math.cos(a)*s, Math.sin(a)*s); c.lineTo(Math.cos(a + .39)*s*.7, Math.sin(a + .39)*s*.7); } c.closePath(); f('#9aa5a1'); c.beginPath(); c.arc(0, 0, s*.28, 0, TAU); f('#eef0ee'); }
    else { c.arc(0, 0, s*.7, 0, TAU); f('#d9c4a2'); } };
  // ---------- one frame ----------
  const W2S = p => ({x:(p.x - cam.x)*cam.z + cv.clientWidth/2, y:(p.y - cam.y)*cam.z + cv.clientHeight/2});
  const shown = n => !fB || n.b == fB, buyable = n => !E.ptHas(P(), n.id) && T.can(P(), n.id).ok;
  const frame = tn => { raf = 0; if (!ov) return; const r = Math.min(1.5, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width != Math.round(W*r) || cv.height != Math.round(H*r)) { cv.width = Math.round(W*r); cv.height = Math.round(H*r); }
    const key = (preview ? 'all|' : '') + Object.keys(P().ptree || {}).sort().join(); if (!still || key != stillKey) { stillKey = key; paintStill(); mini = null; }
    g.setTransform(r, 0, 0, r, 0, 0); const gy = W2S({x:0, y:0}).y; g.fillStyle = '#dfeaea'; g.fillRect(0, 0, W, H); g.fillStyle = '#9cad88'; g.fillRect(0, gy - 14*cam.z, W, 30*cam.z); g.fillStyle = '#8a6446'; g.fillRect(0, gy + 16*cam.z, W, 134*cam.z); g.fillStyle = '#6e4f37'; g.fillRect(0, gy + 150*cam.z, W, H); const o = W2S({x:SB.x, y:SB.y});   /* sky and soil carry on past the picture's edges */ g.imageSmoothingEnabled = true; g.drawImage(still, o.x, o.y, SB.w*cam.z, SB.h*cam.z);
    const t = tn/1000, low = (function () { try { return localStorage.getItem('wl-arcade-lowfx') === '1'; } catch (e) { return false; } })(); let moving = !!anim;
    // the path from the trunk to the picked node
    if (sel) { g.strokeStyle = '#F9BF01'; g.lineWidth = Math.max(3, 7*cam.z); g.lineCap = 'round'; g.setLineDash([2, 12*cam.z + 4]); let id = sel; g.beginPath(); while (id) { const p = pos[id], a = W2S(p), b2 = W2S(p.from); g.moveTo(a.x, a.y); g.lineTo(b2.x, b2.y); const rq = T.node(id).req; id = rq && pos[rq] && T.node(rq).b == T.node(id).b ? rq : null; } g.stroke(); g.setLineDash([]); }
    if (anim) { const u = Math.min(1, (tn - anim.t)/700), p = pos[anim.id], a = W2S(p.from), b2 = W2S(p); g.strokeStyle = '#f2c84b'; g.lineWidth = Math.max(3, 9*cam.z); g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(a.x + (b2.x - a.x)*u, a.y + (b2.y - a.y)*u); g.stroke(); if (tn - anim.t > 1500) anim = null; }
    T.nodes().forEach(n => { const p = W2S(pos[n.id]); let R = RS[n.r]*cam.z*1.5; if (p.x < -R - 40 || p.y < -R - 40 || p.x > W + R + 40 || p.y > H + R + 40) return; const own = owns(n.id), can = !own && buyable(n), dim = !shown(n) || (fCan && !can);
      if (anim && anim.id == n.id) { const u = (tn - anim.t)/1000; R *= u < .7 ? .35 : u < .95 ? 1.25 : 1; }   // pose to pose: bud, pop, settle
      g.globalAlpha = dim ? .28 : 1; if (own && (n.r == 'cosmic' || n.r == 'wild') && !low) { moving = true; g.beginPath(); g.arc(p.x, p.y, R*(1.35 + .12*Math.sin(t*2)), 0, TAU); g.fillStyle = RC[n.r] + '44'; g.fill(); }
      g.beginPath(); g.arc(p.x, p.y, R, 0, TAU); g.fillStyle = own ? '#f6efdc' : '#b9b3a4'; g.fill(); g.lineWidth = Math.max(2, R*.2); g.strokeStyle = own || can ? RC[n.r] : '#8a8578'; g.stroke(); g.lineWidth = Math.max(1.5, R*.07); g.strokeStyle = INK; g.beginPath(); g.arc(p.x, p.y, R*1.1, 0, TAU); g.stroke();
      if (R > 7) { g.save(); g.translate(p.x, p.y); if (!own) g.globalAlpha *= .55; glyph(g, n.b, R); g.restore(); }
      if (can && !dim) { g.beginPath(); g.arc(p.x + R*.8, p.y - R*.8, Math.max(4, R*.28), 0, TAU); g.fillStyle = '#F9BF01'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke(); }
      if (sel == n.id) { g.beginPath(); g.arc(p.x, p.y, R*1.32, 0, TAU); g.lineWidth = 3; g.strokeStyle = '#F9BF01'; g.stroke(); }
      if (cam.z > .75 && !dim) { g.font = '800 ' + Math.round(11*Math.min(1.3, cam.z)) + 'px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#f6efdc'; g.strokeText(n.n, p.x, p.y + R*1.32 + 12); g.fillStyle = INK; g.fillText(n.n, p.x, p.y + R*1.32 + 12); } g.globalAlpha = 1; });
    // the one who lives here: a round bird on a bare bough (it moves when that bough gets nodes). Dot eyes, flat beak, blinks. (Original; not a Wilderland character.)
    { const q = W2S({x:trunkX(-640) - 150, y:-787}), s = 16*cam.z, bl = (t % 4.2) > 4.05; if (s > 4) { g.beginPath(); g.ellipse(q.x, q.y, s, s*.9, 0, 0, TAU); g.fillStyle = '#c8432f'; g.fill(); g.lineWidth = Math.max(1.5, s*.12); g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; if (bl) { g.fillRect(q.x - s*.45, q.y - s*.2, s*.3, 1.5); g.fillRect(q.x + s*.15, q.y - s*.2, s*.3, 1.5); } else { g.beginPath(); g.arc(q.x - s*.3, q.y - s*.2, s*.09, 0, TAU); g.arc(q.x + s*.3, q.y - s*.2, s*.09, 0, TAU); g.fill(); } g.fillStyle = '#e0b13a'; g.fillRect(q.x - s*.15, q.y + s*.05, s*.3, s*.12); g.strokeRect(q.x - s*.15, q.y + s*.05, s*.3, s*.12); if (!low) moving = true; } }
    // minimap
    const mw = 120, mh = mw*SB.h/SB.w, mx = W - mw - 10, my = H - mh - 10; if (!mini) { mini = document.createElement('canvas'); mini.width = mw*2; mini.height = Math.round(mh*2); mini.getContext('2d').drawImage(still, 0, 0, mini.width, mini.height); }
    g.drawImage(mini, mx, my, mw, mh); g.lineWidth = 2; g.strokeStyle = INK; g.strokeRect(mx, my, mw, mh); const k = mw/SB.w, vx = mx + (cam.x - W/2/cam.z - SB.x)*k, vy = my + (cam.y - H/2/cam.z - SB.y)*k; g.strokeStyle = '#F9BF01'; g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip(); g.strokeRect(vx, vy, W/cam.z*k, H/cam.z*k); g.restore();
    if (moving) raf = requestAnimationFrame(frame); };
  const draw = () => { if (!raf && ov) raf = requestAnimationFrame(frame); };
  const clampCam = () => { cam.z = Math.max(.22, Math.min(2.4, cam.z)); cam.x = Math.max(SB.x, Math.min(SB.x + SB.w, cam.x)); cam.y = Math.max(SB.y, Math.min(SB.y + SB.h, cam.y)); };
  const fit = () => { let x0 = -300, x1 = 300, y0 = -1090, y1 = 120; Object.values(pos).forEach(p => { x0 = Math.min(x0, p.x - 80); x1 = Math.max(x1, p.x + 80); y0 = Math.min(y0, p.y - 80); y1 = Math.max(y1, p.y + 90); }); cam.x = (x0 + x1)/2; cam.y = (y0 + y1)/2; cam.z = Math.min(cv.clientWidth/(x1 - x0), cv.clientHeight/(y1 - y0)); clampCam(); draw(); };
  const hit = (sx, sy) => { let best = null, bd = 1e9; T.nodes().forEach(n => { const p = W2S(pos[n.id]), d = Math.hypot(p.x - sx, p.y - sy), R = Math.max(22, RS[n.r]*cam.z*1.5 + 8); if (d < R && d < bd) { bd = d; best = n.id; } }); return best; };
  // ---------- the detail card ----------
  const el = (t, a, ...k) => { const e = document.createElement(t); Object.entries(a || {}).forEach(([n, v]) => { if (n == 'cls') e.className = v; else if (n == 'style') Object.assign(e.style, v); else if (n.slice(0, 2) == 'on') e[n] = v; else if (v != null && v !== false) e.setAttribute(n, v); }); k.flat().forEach(c => c != null && e.append(c)); return e; };
  const star = n => '◆ ' + Number(n).toLocaleString('en-US');
  const head = () => { const h = ov.querySelector('.wlt-stars'); if (h) h.textContent = star(E.diaFree(P())) + ' Diamond Star' + (E.diaFree(P()) == 1 ? '' : 's') + ' to spend' + (preview ? ' · PREVIEW: EVERYTHING SHOWN AS OWNED (NOT SAVED)' : ''); };
  const buy = id => { if (api.admin && api.admin()) return api.toast('ADMIN MODE · SHOPPING DISABLED'); const pp = P(), patch = T.buy(pp, id), nd = T.node(id); if (!patch) { api.sfx && api.sfx('bad'); return; }
    if (nd.fx && nd.fx.fav && !pp.ptFav) { const pl = pp.played || {}, gs = (api.games ? api.games() : []).filter(x => x.id !== '2048'); patch.ptFav = (gs.slice().sort((a, c) => (pl[c.id] || 0) - (pl[a.id] || 0))[0] || {}).id || 'snake'; }   // same rule as the old panel
    api.setP(patch); if (window.WLP && window.WLP.applyHead) { const hd = window.WLP.applyHead(P()); if (hd) api.setP(hd); }
    api.sfx && api.sfx('win'); api.toast('PRESTIGE TREE · ' + nd.n.toUpperCase() + ' · ' + nd.d.toUpperCase()); anim = {id, t:performance.now()}; head(); pick(id); draw(); };
  const pick = id => { sel = id; if (card) { card.remove(); card = null; } if (!id) { draw(); return; } const n = T.node(id), own = E.ptHas(P(), id), c = T.can(P(), id), rq = n.req ? T.node(n.req) : null;
    const why = own ? 'Owned. It never resets.' : c.ok ? '' : c.why == 'need' ? 'Grow "' + rq.n + '" first.' : c.why == 'stars' ? 'You need ' + star(c.short) + ' more.' : '';
    card = el('div', {cls:'wlt-card', role:'dialog', 'aria-label':n.n}, el('div', {cls:'wlt-rar', style:{background:RC[n.r]}}, RN[n.r] + ' · ' + (D.BOUGHS.find(b => b.k == n.b) || {}).n), el('b', {}, n.n), el('div', {cls:'wlt-d'}, n.d),
      el('div', {cls:'wlt-d'}, 'Cost: ' + star(n.cost) + (rq ? ' · grows from ' + rq.n : ' · grows from the trunk')), why ? el('div', {cls:'wlt-why'}, why) : null,
      el('div', {cls:'wlt-row'}, own ? null : el('button', {cls:'wlt-buy', disabled:c.ok ? null : '', onclick:() => buy(id)}, 'Buy for ' + star(n.cost)), el('button', {cls:'wlt-x', onclick:() => pick(null)}, 'Close')));
    if (own && n.fx && n.fx.fav && api.games) { const s = el('select', {'aria-label':'Favorite machine', onchange:e => { api.setP({ptFav:e.target.value}); api.toast('FAVORITE MACHINE · ' + e.target.selectedOptions[0].textContent.toUpperCase()); }}); api.games().filter(x => x.id !== '2048').forEach(x => { const o = el('option', {value:x.id}, x.title); if (x.id === P().ptFav) o.selected = true; s.appendChild(o); }); card.insertBefore(el('div', {cls:'wlt-d'}, 'Favorite machine: ', s), card.lastChild); }
    if (own && window.WLTreeFx && window.WLTreeFx.info && window.WLTreeFx.info[id]) card.insertBefore(el('div', {cls:'wlt-d wlt-info'}, window.WLTreeFx.info[id](P(), api.games ? api.games() : [])), card.lastChild);
    if (own && n.pick) { const s = el('select', {cls:'wlt-pick', 'aria-label':n.pick.label, onchange:e => { api.setP({[n.pick.k]:n.pick.opts == 'games' ? e.target.value : +e.target.value}); api.toast(n.n.toUpperCase() + ' · ' + e.target.selectedOptions[0].textContent.toUpperCase()); }}), opts = n.pick.opts == 'games' ? [['', 'None yet'], ...(api.games ? api.games() : []).filter(x => x.id !== '2048' && x.id !== P().ptFav).map(x => [x.id, x.title])] : n.pick.opts; opts.forEach(([v, t]) => { const o = el('option', {value:v}, t); if ((P()[n.pick.k] || opts[0][0]) == v) o.selected = true; s.appendChild(o); }); card.insertBefore(el('div', {cls:'wlt-d'}, n.pick.label + ': ', s), card.lastChild); }   /* 27s: a node with a choice */
    ov.appendChild(card); draw(); };
  const step = dir => { const N = T.nodes(); if (!sel) return pick(N[0].id); const p = pos[sel], n = T.node(sel); let to = null;
    const K = kids[sel] || [], par = n.req && pos[n.req] && T.node(n.req).b == n.b ? n.req : null, out = Math.cos(p.a) >= 0 ? 'ArrowRight' : 'ArrowLeft', inn = out == 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    if (dir == out || (dir == (n.b == 'roots' ? 'ArrowDown' : 'ArrowUp') && K.length)) to = K[0]; else if (dir == inn && par) to = par;
    if (!to) { let bd = 1e9; N.forEach(m => { if (m.id == sel) return; const q = pos[m.id], dx = q.x - p.x, dy = q.y - p.y, ok = dir == 'ArrowUp' ? dy < -30 : dir == 'ArrowDown' ? dy > 30 : dir == 'ArrowLeft' ? dx < -30 : dx > 30; if (!ok) return; const d = Math.hypot(dx, dy)*(1 + (dir == 'ArrowUp' || dir == 'ArrowDown' ? Math.abs(dx) : Math.abs(dy))/200); if (d < bd) { bd = d; to = m.id; } }); }
    if (to) { pick(to); const q = pos[to]; cam.x = q.x; cam.y = q.y; clampCam(); draw(); } };
  const CLOSERS = ['r', 'u', 'p', 't', '?', 'F8', 'F9'];
  const onKey = e => { if (!ov) return; const k = e.key; if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (CLOSERS.includes(k) || CLOSERS.includes(k.toLowerCase())) { close(); return; }   // close, then the arcade does its usual thing with the key
    if (k == 'Escape') { if (sel) pick(null); else close(); } else if (k.indexOf('Arrow') == 0) step(k); else if (k == 'Enter') { if (sel && !E.ptHas(P(), sel)) buy(sel); } else if (k == '+' || k == '=') { cam.z *= 1.25; clampCam(); draw(); } else if (k == '-' || k == '_') { cam.z /= 1.25; clampCam(); draw(); } else if (k == '0') fit(); else return;
    e.preventDefault(); e.stopPropagation(); };
  const css = () => { if (document.getElementById('wlt-css')) return; const s = el('style', {id:'wlt-css'});
    s.textContent = '.wlt{position:fixed;inset:0;z-index:9600;background:#6e4f37;font-family:"Uncut Sans","Inter",system-ui,sans-serif;color:#121313;touch-action:none;user-select:none;-webkit-user-select:none}.wlt canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '.wlt-top{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;pointer-events:none}.wlt-top>*{pointer-events:auto}' +
      '.wlt button,.wlt select{font-family:inherit;font-weight:800;font-size:13px;min-height:44px;padding:4px 12px;border:3px solid #221E1F;border-radius:999px;background:#f6efdc;color:#121313;cursor:pointer}.wlt button.on{background:#015640;color:#fff}.wlt button:disabled{opacity:.5;cursor:default}' +
      '.wlt-stars{background:#121313;color:#9fe8ff;border-radius:999px;padding:10px 14px;font-weight:800;font-size:14px;margin-right:auto}' +
      '.wlt-card{position:absolute;left:10px;bottom:10px;width:min(340px,calc(100% - 150px));background:#f6efdc;border:3px solid #221E1F;border-radius:16px;padding:12px;box-sizing:border-box}.wlt-card b{display:block;font-size:18px;margin:6px 0 2px}.wlt-d{font-size:13px;margin-top:3px}.wlt-why{font-size:13px;font-weight:800;color:#8a2c1f;margin-top:6px}' +
      '.wlt-rar{display:inline-block;color:#121313;font-weight:800;font-size:11px;letter-spacing:.08em;padding:2px 10px;border-radius:999px;border:2px solid #221E1F}.wlt-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.wlt-buy{background:#F9BF01!important;flex:1}' +
      '.wlt-adm{position:absolute;right:10px;top:64px;max-height:60vh;overflow:auto;background:#f6efdc;border:3px solid #221E1F;border-radius:12px;padding:8px;font-size:12px}.wlt-adm td{padding:1px 6px}';
    document.head.appendChild(s); };
  const costTable = () => { const b = ov.querySelector('.wlt-adm'); if (b) return b.remove(); const rows = D.RAR.map(r => { const n = T.nodes().filter(x => !x.old && x.r == r.id).length; return '<tr><td>' + RN[r.id] + '</td><td>' + r.cost.toLocaleString('en-US') + '</td><td>' + n + ' of ' + r.plan + ' built</td></tr>'; }).join('');
    const d = el('div', {cls:'wlt-adm'}); d.innerHTML = '<b>COST CHECK (admin)</b><table>' + rows + '<tr><td>Old nodes</td><td>1 to 5</td><td>22</td></tr></table>Built now: ' + T.total().toLocaleString('en-US') + ' · Plan: ' + T.planTotal().toLocaleString('en-US'); ov.appendChild(d); };
  function close() { if (!ov) return; document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', draw); if (raf) cancelAnimationFrame(raf); raf = 0; ov.remove(); ov = cv = g = card = null; sel = null; preview = false; anim = null; try { api.rerender && api.rerender(); } catch (e) {} }
  const open = a => { if (ov) return; api = a; css(); layout(); still = null; fCan = false; fB = '';
    cv = el('canvas', {'aria-label':'The Prestige Tree. Arrow keys move between nodes, Enter buys.'}); g = cv.getContext('2d');
    const bCan = el('button', {cls:'wlt-fcan', onclick:() => { fCan = !fCan; bCan.classList.toggle('on', fCan); draw(); }}, 'Can buy now'), bSel = el('select', {cls:'wlt-fb', 'aria-label':'Show one bough', onchange:e => { fB = e.target.value; draw(); }}, el('option', {value:''}, 'Every bough'), D.BOUGHS.map(b => el('option', {value:b.k}, b.n)));
    const adm = api.admin && api.admin() ? [el('button', {cls:'wlt-prev', onclick:e => { preview = !preview; e.target.classList.toggle('on', preview); head(); draw(); }}, 'Preview all owned'), el('button', {cls:'wlt-cost', onclick:costTable}, 'Cost check')] : [];
    ov = el('div', {cls:'wlt'}, cv, el('div', {cls:'wlt-top'}, el('div', {cls:'wlt-stars'}), bCan, bSel, el('button', {cls:'wlt-fit', onclick:fit}, 'Fit'), el('button', {cls:'wlt-zi', 'aria-label':'Zoom in', onclick:() => { cam.z *= 1.25; clampCam(); draw(); }}, '+'), el('button', {cls:'wlt-zo', 'aria-label':'Zoom out', onclick:() => { cam.z /= 1.25; clampCam(); draw(); }}, '−'), adm, el('button', {cls:'wlt-close', onclick:close}, 'Close · Esc')));
    document.body.appendChild(ov); head();
    // drag to pan, pinch or wheel to zoom, tap a node, double tap to fit
    const pts = new Map(); let moved = 0, pd = 0, lastTap = 0;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); moved = 0; if (pts.size == 2) { const [a2, b2] = [...pts.values()]; pd = Math.hypot(a2.x - b2.x, a2.y - b2.y); } });
    cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (pts.size == 1) { cam.x -= dx/cam.z; cam.y -= dy/cam.z; moved += Math.abs(dx) + Math.abs(dy); } else if (pts.size == 2) { const [a2, b2] = [...pts.values()], d = Math.hypot(a2.x - b2.x, a2.y - b2.y); if (pd) cam.z *= d/pd; pd = d; moved += 9; } clampCam(); draw(); });
    const up = e => { const had = pts.delete(e.pointerId); if (!had) return; if (pts.size < 2) pd = 0; if (moved < 8 && e.type == 'pointerup') { const rc = cv.getBoundingClientRect(), id = hit(e.clientX - rc.left, e.clientY - rc.top), now = performance.now(); if (id) pick(id); else { if (now - lastTap < 320) fit(); else if (sel) pick(null); lastTap = now; } } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); const rc = cv.getBoundingClientRect(), sx = e.clientX - rc.left - rc.width/2, sy = e.clientY - rc.top - rc.height/2, z0 = cam.z; cam.z *= e.deltaY < 0 ? 1.15 : 1/1.15; clampCam(); cam.x += sx/z0 - sx/cam.z; cam.y += sy/z0 - sy/cam.z; clampCam(); draw(); }, {passive:false});
    document.addEventListener('keydown', onKey, true); window.addEventListener('resize', draw); fit(); };
  window.WLTreeArt = {open, close, auto:false, _dbg:() => ({cam:{...cam}, sel, pos, open:!!ov, preview, W2S:id => W2S(pos[id]), still:still ? [still.width, still.height] : null})};
  // ---------- the Prestige tab: summary + Open the Tree; the old list stays one tap away ----------
  const old = E.ptPanel; let listOpen = false;
  E.ptPanel = a => { const box = old(a); try { const grid = [...box.children].find(c => c.style && c.style.display == 'grid'); if (grid) { if (!listOpen) grid.style.display = 'none';
        const bar = el('div', {style:{display:'flex', gap:'10px', flexWrap:'wrap', alignItems:'center', margin:'0 0 10px'}}, el('button', {cls:'wlt-openbtn', style:{flex:'1 1 220px', minHeight:'64px', border:'3px solid #221E1F', borderRadius:'16px', background:'#F9BF01', color:'#121313', fontFamily:'inherit', fontWeight:'800', fontSize:'18px', cursor:'pointer'}, onclick:() => open(a)}, 'Open the Tree'),
          el('button', {cls:'wlt-listbtn', style:{minHeight:'44px', border:'2px solid #221E1F', borderRadius:'999px', background:'#fff', fontFamily:'inherit', fontWeight:'700', fontSize:'13px', padding:'4px 14px', cursor:'pointer'}, onclick:() => { listOpen = !listOpen; a.rerender(); }}, listOpen ? 'Hide the list' : 'Show the list instead'));
        box.insertBefore(bar, grid); } } catch (e) {}
    if (window.WLTreeArt.auto) { window.WLTreeArt.auto = false; setTimeout(() => open(a), 60); } return box; };
})();
