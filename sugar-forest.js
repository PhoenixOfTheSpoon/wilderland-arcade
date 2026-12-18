// Wilderland Arcade · SUGAR SIEGE · THE LOLLIPOP FOREST (sugar-forest.js, 31p, stage 3 of specs/sugar-terrain.md; Jonah said "go" Dec 10).
// A level is a FOREST level when it has lollipop grove floor (tile 8). Nothing here changes today's 24 levels: they have no grove floor until stage 4.
//   GROVES  SS.forest.grove(ctx, x0, y0, x1, y1, seed) fills a box with grove floor and lollipop trees (tile 4), with winding paths and clearings
//           (stage 4's levels and the secret level 23.5 use it).
//   STUMPS  a tank (or the Pumpkin) that chews a forest tree leaves a STUMP (tile 16), saved in R.stump. The Potato Drill still leaves rubble that
//           grows back at once, as before.
//   REGROWTH after each wave, 1 stump in 4 grows back (seeded by level and wave, so a reload gives the same result), but never one that would close
//           the last way in from any Broccoli Field, and never under your hero, a troop or an enemy.
//   CANOPY  the lollipop tops are drawn over everything, swaying, with sprinkles; thin over your hero and over your towers so you always see them.
//   TREE TOWERS (a) any lollipop tree can hold a tower (the shooting kinds): hidden in the canopy, it reaches 25% further, and no tank will chew that tree.
//           (b) the LOLLIPOP TREE tower (BT.ltree in sugar-siege.js), built only on grove floor: its swirl top swats every enemy close by, and its sticky
//           wrappers slow them (one slow stack each swat). Giant Swirl: swats further and harder. Taffy Wrappers: two stacks and a short hold.
(function () {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, F = SS.forest = {};
  const G = 0, RIV = 2, BRG = 3, TREE = 4, RUB = 6, KEEPT = 7, GROVE = 8, STUMP = 16;
  const SHOOT = ['sprinkle', 'gumball', 'rock', 'syrup'];   // what can sit in a tree
  const D = () => SS._dbg && SS._dbg();
  const isForest = L => { if (!L) return false; if (L._forest == null) { L._forest = false; for (let i = 0; i < L.T.length; i++) if (L.T[i] == GROVE || L.T[i] == STUMP) { L._forest = true; break; } } return L._forest; };
  F.isForest = isForest;
  const rng = seed => { let s = (Math.abs(seed | 0) % 2147483646) + 1; return () => (s = (s*16807) % 2147483647)/2147483647; };
  // ---------- groves ----------
  // ctx = {set(x, y, v), at(x, y)}; never touches river, bridges or the keep. Returns the list of tree tiles.
  F.grove = (ctx, x0, y0, x1, y1, seed, o) => { const R = rng(seed || 1), dens = (o && o.dens) || .42, trees = [], open = new Set(), W = x1 - x0 + 1, H = y1 - y0 + 1;
    const can = (x, y) => { const v = ctx.at(x, y); return v != RIV && v != BRG && v != KEEPT && v != -1 && x >= x0 && y >= y0 && x <= x1 && y <= y1; };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (can(x, y)) ctx.set(x, y, GROVE);
    // winding paths, left to right and top to bottom, kept open
    const paths = (o && o.paths) || 2; for (let p = 0; p < paths; p++) { if (p % 2 == 0) { let y = y0 + 1 + Math.floor(R()*(H - 2)); for (let x = x0; x <= x1; x++) { open.add(y*1e4 + x); if (y + 1 <= y1) open.add((y + 1)*1e4 + x); if (R() < .35) y = Math.max(y0, Math.min(y1 - 1, y + (R() < .5 ? -1 : 1))); } }
      else { let x = x0 + 1 + Math.floor(R()*(W - 2)); for (let y = y0; y <= y1; y++) { open.add(y*1e4 + x); if (x + 1 <= x1) open.add(y*1e4 + x + 1); if (R() < .35) x = Math.max(x0, Math.min(x1 - 1, x + (R() < .5 ? -1 : 1))); } } }
    // clearings
    const nc = (o && o.clear) != null ? o.clear : 1 + Math.floor(R()*2); for (let c = 0; c < nc; c++) { const cx = x0 + 1 + Math.floor(R()*(W - 2)), cy = y0 + 1 + Math.floor(R()*(H - 2)), r = 1 + Math.floor(R()*2); for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx)*(x - cx) + (y - cy)*(y - cy) <= r*r + 1) open.add(y*1e4 + x); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (can(x, y) && !open.has(y*1e4 + x) && R() < dens) { ctx.set(x, y, TREE); trees.push([x, y]); }
    return trees; };
  // ---------- stumps and regrowth ----------
  F.chewed = (ti, tv, drill, X) => { if (tv == TREE && !drill && isForest(X.L)) { const R = X.R; (R.stump = R.stump || []).includes(ti) || R.stump.push(ti); return STUMP; } return RUB; };
  F.restore = X => { const L = X.L, R = X.R; L._forest = null; if (!R) return; for (const i of R.stump || []) if (L.T[i] == RUB) L.T[i] = STUMP; };
  const standing = (X, i) => { const TS = X.TS, GW = X.GW, x = i % GW, y = Math.floor(i/GW), on = o => o && !o.dead && Math.floor(o.x/TS) == x && Math.floor(o.y/TS) == y; return on(X.hero) || X.troops.some(on) || X.enemies.some(on) || (X.boss && on(X.boss)); };
  // would putting a tree back at i close the way in from any Broccoli Field? (walkers; swimmers can always walk too)
  const blocks = (X, i) => { const d = D(), L = X.L, old = L.T[i]; L.T[i] = TREE; const Fd = d.field(L, false), GW = X.GW; const bad = L.sp.some(s => Fd[s.y*GW + s.x] >= 1e8); L.T[i] = old; return bad; };
  F.waveEnd = X => { const L = X.L, R = X.R; if (!L || !R || !isForest(L) || !(R.stump && R.stump.length)) return; const rnd = rng(L.n*7907 + (R.wave + 1)*131 + R.stump.length*17), grew = [];
    for (const i of R.stump.slice()) { const roll = rnd(); if (roll >= .25 || L.T[i] != STUMP || standing(X, i) || blocks(X, i)) continue; L.T[i] = TREE; grew.push(i); }
    if (grew.length) { R.stump = R.stump.filter(i => !grew.includes(i)); R.rub = (R.rub || []).filter(i => !grew.includes(i)); const d = D(); if (d) d.dirty(); X.say(grew.length == 1 ? 'A lollipop tree grew back' : grew.length + ' lollipop trees grew back', 2); }
    R.regrown = (R.regrown || 0) + grew.length; return grew; };
  // ---------- towers in trees ----------
  const tileOf = (L, x, y) => (x == null || y == null) ? -1 : L.T[y*L.w + x];
  F.allow = (k, L, x, y) => { const v = tileOf(L, x, y); if (k == 'ltree') return v == GROVE; if (v == TREE) return SHOOT.includes(k); return true; };
  F.grove1 = (L, x, y) => tileOf(L, x, y) == GROVE;
  const spotTile = (X, i) => { const s = X.L && X.L.spots[i]; return s ? X.L.T[s.y*X.GW + s.x] : -1; };
  F.inTree = (X, i) => spotTile(X, i) == TREE;
  F.held = (L, i) => { const X = SS.X; if (!X || X.L !== L || !X.R) return false; return L.spots.some((s, j) => s.y*X.GW + s.x == i && X.R.spots[j]); };
  F.sig = X => { const L = X.L, R = X.R; if (!L || !R) return ''; let s = ''; L.spots.forEach((p, j) => { if (R.spots[j] && L.T[p.y*X.GW + p.x] == TREE) s += ';t' + j; }); return s; };
  F.tower = (b, i, s2, X) => { if (i < 0) return; if (F.inTree(X, i) && s2.rng) { s2.rng *= 1.25; s2.tree = 1; } if (b.t == 'ltree' && b.br == 0) { s2.rng *= 1.4; s2.dmg *= 1.6; } };
  // the Lollipop Tree tower: swat everything close, stick on wrappers
  F.tick = (i, b, s2, st, dt, X) => { b.cd = (b.cd || 0) - dt*(X.rateMul ? 1 : 1); if (b.cd > 0) return; const near = X.enemies.filter(e => !e.dead && Math.hypot(e.x - s2.px, e.y - s2.py) <= st.rng); if (X.boss && !X.boss.dead && Math.hypot(X.boss.x - s2.px, X.boss.y - s2.py) <= st.rng) near.push(X.boss);
    if (!near.length) { b.cd = .15; return; } b.cd = 1/st.rate; b.swat = .35; b.aim = Math.atan2(near[0].y - s2.py, near[0].x - s2.px);
    for (const e of near) { X.hurtE(e, st.dmg, false, 'tower'); if (e.dead) continue; const add = b.br == 1 ? 2 : 1; e.stacks = Math.min(3, (e.stacks || 0) + add); e.stackT = 1.6; if (b.br == 1 && e !== X.boss && e.k != 'BOSS') e.root = Math.max(e.root || 0, .5); }
    X.fxBurst(s2.px, s2.py - 20, 10, '#ff8ad8'); X.sfx('hit'); };
  // ---------- drawing ----------
  const COLS = ['#ff5f9e', '#5fc8ff', '#ffb84a', '#8ae05a', '#c08aff'], SPR = ['#ffffff', '#ffe066', '#7ad8ff', '#ff9a3c', '#9fe07a'];
  let crowns = null;
  const mkCrowns = () => { crowns = COLS.map((c, n) => { const cv = document.createElement('canvas'), S = 64; cv.width = cv.height = S; const g = cv.getContext('2d'); if (!g) return null; const r = 26;
    g.fillStyle = 'rgba(60,20,40,.25)'; g.beginPath(); g.arc(S/2 + 2, S/2 + 3, r, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(S/2, S/2, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 11; a += .25) { const rr = a*2.2; g.lineTo(S/2 + Math.cos(a)*rr, S/2 + Math.sin(a)*rr); } g.stroke();
    g.strokeStyle = 'rgba(60,20,40,.55)'; g.lineWidth = 2.5; g.beginPath(); g.arc(S/2, S/2, r, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(S/2 - 9, S/2 - 11, 8, 4, -.6, 0, TAU); g.fill();
    for (let k = 0; k < 7; k++) { const a = k*2.1 + n, rr = 8 + (k*5) % 15; g.fillStyle = SPR[(k + n) % SPR.length]; g.save(); g.translate(S/2 + Math.cos(a)*rr, S/2 + Math.sin(a)*rr); g.rotate(a); g.fillRect(-2.5, -1, 5, 2); g.restore(); } return cv; }); };
  F.canopy = (g, X) => { const L = X.L, R = X.R; if (!L || !isForest(L)) return; if (!crowns) mkCrowns(); const TS = X.TS, GW = X.GW, t = X.t, low = X.lowFx(), H = X.hero, towers = [];
    L.spots.forEach((s, j) => towers.push({px:s.px, py:s.py, a:R.spots[j] && !R.spots[j].rub ? .28 : .5}));   /* built towers show clearly; empty spots too (a little less) */
    for (let i = 0; i < L.T.length; i++) { if (L.T[i] != TREE) continue; const x = i % GW, y = Math.floor(i/GW), cx = (x + .5)*TS, cy = (y + .5)*TS - 12, h = ((x*73856093) ^ (y*19349663)) >>> 0;
      let a = .94; if (H && !H.dead) { const d = Math.hypot(H.x - cx, H.y - cy - 6); if (d < 70) a = Math.min(a, .25 + .69*d/70); }
      for (const s of towers) { const d = Math.hypot(s.px - cx, s.py - cy); if (d < 40) a = Math.min(a, s.a); }
      const sway = low ? 0 : Math.sin(t*1.3 + (h % 628)/100)*2.2, img = crowns[h % crowns.length]; g.globalAlpha = a;
      if (img) g.drawImage(img, cx - 32 + sway, cy - 32, 64, 64); else { g.fillStyle = COLS[h % COLS.length]; g.beginPath(); g.arc(cx + sway, cy, 24, 0, TAU); g.fill(); } }
    g.globalAlpha = 1; };
  // the Lollipop Tree tower's picture (and a tower sitting in a tree gets a ring of leaves... of wrappers)
  const art0 = SS.art; SS.art = (g, b, type, th, t, X) => { if (type != 'ltree') return art0 ? art0(g, b, type, th, t, X) : false; const lv = b.lv + (b.br != null ? 1 : 0), sw = b.swat > 0 ? (b.swat -= 1/60, Math.sin(b.swat*18)*.5) : Math.sin(t*1.4)*.08;
    g.save(); g.fillStyle = '#fff'; g.fillRect(-3, -34, 6, 34); g.strokeStyle = '#c8b8c8'; g.lineWidth = 1; g.strokeRect(-3, -34, 6, 34); g.translate(0, -40); g.rotate(sw);
    const r = 15 + lv*1.5 + (b.br == 0 ? 5 : 0); g.fillStyle = b.br == 1 ? '#ffb84a' : '#ff5f9e'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 10; a += .25) { const q = a*r/10; g.lineTo(Math.cos(a)*q, Math.sin(a)*q); } g.stroke();
    g.strokeStyle = 'rgba(60,20,40,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore();
    for (let k = 0; k < 3 + (b.br == 1 ? 2 : 0); k++) { const a = k*2.1 + t*.4; g.save(); g.translate(Math.cos(a)*13, -10 + Math.sin(a)*4); g.rotate(a); g.fillStyle = ['#7ad8ff', '#ffe066', '#9fe07a', '#c08aff', '#ff9a3c'][k]; g.fillRect(-5, -3, 10, 6); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-5, -3, 3, 6); g.restore(); }
    return true; };
  // 31w: the secret level 23.5 (n = 25) ends with the Swiss Chard Champion again, a little tougher, deep in the forest
  if (SS.MINI && SS.MINI[23] && !SS.MINI_SECRET) SS.MINI_SECRET = Object.assign({}, SS.MINI[23], {hp:Math.round((SS.MINI[23].hp || 4200)*1.15)});   /* kept out of SS.MINI (the 16 level mini-bosses) */
  if (SS._addon) SS._addon('forest');
})();
