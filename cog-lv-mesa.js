// Wilderland Arcade · COG HOLLOW · CLOUDSHELF MESA, stage C3 (cog-lv-mesa.js, 33y). specs/cog-levels.md, level `mesa`:
//   "Two heights; Lifts; wind turbines. New: skymetal, propellers, sailcloth. Project: The Airship. Bonus everywhere: machines 10% faster."
// It opens, free, when The Ember Vents' Forge Crown is finished (Jonah's choice 2).
// TWO HEIGHTS: four shelves of HIGH ground (drawn paler, with a cliff edge) stand over the low plain. Nothing passes straight between the heights: a
//   belt, a machine or a Move piece on one height cannot hand a thing to a tile on the other. Things wait at the cliff; nothing is lost.
//   A LIFT (Move tab) is the way up and down: it takes things from either height and hands them on to either height.
//   (Pipes, Teleport Pads and the Storage Network do not care about heights.)
// WIND TURBINE (Factory tab): only on high ground; 15 power, always. SKYMETAL patches are only on the shelves.
// NEW THINGS: skymetal (Gatherer); PROPELLER = 2 skymetal + 1 gear in an Assembler; SAILCLOTH = 2 rope in a Wire Mill (rope comes from The Sunken
//   Works). Six quests from Isolde Farthing, the airwright (original). There is no hazard and no clock in this level.
// SAVED (only added fields): G.lv.q.mesa, and through cog-project.js G.lv.pj.mesa / G.lv.done.mesa; G.lv.open.mesa. Heights are part of the map, not the save.
// Every number here is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(), LVX = CX.lv; if (!k0 || !LVX || !LVX.LV.mesa) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TURB_PW = 15, LIFT_HOLD = 4, FAST = 1.1, GW = k0.GW, GH = k0.GH;
  const inLv = () => LVX.cur() == 'mesa', here = () => inLv() && !(CX.sub && CX.sub.inside && CX.sub.inside());
  const pjDone = id => !!(CX.proj && CX.proj.done(id));
  const SHELF = [[8, 3, 7, 3.2], [33, 6, 9, 4.5], [6, 21, 5, 3.5], [36, 20, 7, 4]], HI = new Uint8Array(GW*GH);   // the four shelves: [x, y, rx, ry]
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) HI[y*GW + x] = SHELF.some(([cx, cy, rx, ry]) => Math.hypot((x - cx)/rx, (y - cy)/ry) < 1) ? 1 : 0;
  const hi = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && HI[y*GW + x] == 1, hb = b => HI[b.y*GW + b.x];
  const L = LVX.LV.mesa;
  Object.assign(L, {say:'A plain under four high shelves of rock, and wind that never stops.', rule:'Two heights: the pale ground is HIGH. Belts and machines cannot hand things between the heights; only a Lift (Move tab) carries them up or down. Wind Turbines (Factory tab) stand on the high ground and give 15 power. Skymetal lies only up there.',
    plots:[['Landing Field', 0, 'The plain under the first shelf: iron, coal, copper, stone, sand, wood and water below, skymetal above.'], ['The Long Shelf', 25000, 'The biggest shelf, with skymetal on top; iron, coal and tin below.'], ['Windy Hollow', 75000, 'A small shelf over a wooded hollow; skymetal, copper, sand, wood and water.'], ['Kite Rock', 200000, 'A shelf at the far corner; skymetal, coal, silver, stone, oil and iron.']],
    nodes:[[8, 2, 'skymetal'], [9, 2, 'skymetal'], [3, 8, 'iron_ore'], [4, 8, 'iron_ore'], [12, 8, 'coal'], [13, 8, 'coal'], [2, 11, 'copper_ore'], [3, 11, 'copper_ore'], [17, 9, 'stone'], [18, 9, 'stone'], [0, 9, 'wood'], [0, 10, 'wood'], [10, 11, 'water'], [11, 11, 'water'], [15, 7, 'sand'], [16, 7, 'sand'],
      [33, 5, 'skymetal'], [34, 5, 'skymetal'], [35, 5, 'skymetal'], [24, 11, 'iron_ore'], [25, 11, 'iron_ore'], [42, 11, 'coal'], [43, 11, 'coal'], [23, 1, 'tin_ore'], [24, 1, 'tin_ore'],
      [6, 21, 'skymetal'], [7, 21, 'skymetal'], [14, 16, 'copper_ore'], [15, 16, 'copper_ore'], [1, 14, 'wood'], [2, 14, 'wood'], [18, 23, 'water'], [19, 23, 'water'], [12, 24, 'sand'], [13, 24, 'sand'],
      [36, 20, 'skymetal'], [37, 20, 'skymetal'], [25, 15, 'coal'], [26, 15, 'coal'], [42, 15, 'silver_ore'], [43, 15, 'silver_ore'], [28, 23, 'stone'], [29, 23, 'stone'], [24, 20, 'oil'], [25, 20, 'oil'], [40, 24, 'iron_ore'], [41, 24, 'iron_ore']],
    ter:(x, y, r, r2) => hi(x, y) ? (r < .05 ? 1 : 0) : r < .06 ? 1 : r2 < .08 ? 2 : 0});
  try { Object.defineProperty(L, 'soon', {configurable:true, enumerable:true, get:() => pjDone('ember') ? 0 : 2}); } catch (e) {}
  const openUp = G => { if (!G || !G.lv || !pjDone('ember')) return false; G.lv.open = G.lv.open || {}; if (G.lv.open.mesa) return false; G.lv.open.mesa = 1; return true; };
  Object.assign(k0.IT, {skymetal:{n:'Skymetal', v:4, c:'#9fc4d8'}, propeller:{n:'Propeller', v:40, c:'#c9a36a'}, sailcloth:{n:'Sailcloth', v:36, c:'#EDE9D8'}});
  if (k0.BD.asm && k0.BD.asm.rec && !k0.BD.asm.rec.some(r => r.out.propeller)) k0.BD.asm.rec.push({in:{skymetal:2, gear:1}, out:{propeller:1}, t:3});
  if (k0.BD.wire && k0.BD.wire.rec && !k0.BD.wire.rec.some(r => r.out.sailcloth)) k0.BD.wire.rec.push({in:{rope:2}, out:{sailcloth:1}, t:2.5});
  k0.BD.lift = {n:'Lift', cost:120, grp:'move', col:'#8a5a32', d:'Carries things between the high ground and the low ground: it takes them from belts on either height and hands them to belts on either height.'};
  k0.BD.wturb = {n:'Wind Turbine', cost:300, grp:'adv', col:'#EDE9D8', d:'Only on high ground: 15 power, always.'};
  for (const t of ['lift', 'wturb']) if (!k0.TOOLS.includes(t)) { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, t); }
  const lk0 = CX.locked; CX.locked = t => (t == 'lift' || t == 'wturb') && LVX.cur() != 'mesa' ? 'Only needed on Cloudshelf Mesa' : lk0 ? lk0(t) : '';
  const lw0 = CX.landWhy; CX.landWhy = (t, x, y, b) => { const w = lw0 ? lw0(t, x, y, b) : ''; if (w || !inLv()) return w; if (t == 'tunnel') { const k = K(), h = HI[y*GW + x]; for (const [dx, dy] of k.DIRS) for (let i = 1; i <= 8; i++) { const xx = x + dx*i, yy = y + dy*i; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) break; const n = k.G.b[k.key(xx, yy)]; if (n && n.t == 'tunnel' && HI[yy*GW + xx] != h) return 'A Tunnel cannot run under the cliff: use a Lift'; } }   /* a tunnel pair moves things itself, so it must not join the two heights */
    return t == 'wturb' && !hi(x, y) ? 'A Wind Turbine needs the high ground (the pale shelves)' : ''; };
  // ---------- the heights rule and the Lift ----------
  let lifted = 0, turbs = 0, blocked = 0;
  const ac0 = CX.accept; CX.accept = (b, k, from) => { if (b.t == 'wturb') return false;
    if (b.t == 'lift') { if (!K().IT[k]) return false; b.out = b.out || []; if (b.out.length >= LIFT_HOLD) return false; b.out.push(k); if (from && from.x != null && here() && hb(from) != hb(b)) lifted++; return true; }   /* lifted: things that changed height through a Lift (coming in or going out) */
    if (from && from.t != 'lift' && from.x != null && here() && hb(from) != hb(b)) { blocked++; return false; }   /* the cliff: only a Lift hands things up or down */
    return ac0 ? ac0(b, k, from) : null; };
  const il0 = CX.isLog; CX.isLog = n => n.t == 'lift' || (il0 ? il0(n) : false);   /* a machine next to a Lift puts its products straight in */
  const push = b => { const k = K(), q = b.out[0], r0 = (b.rr == null ? b.d : b.rr) | 0;
    for (let i = 0; i < 4; i++) { const d = (r0 + i) % 4, [dx, dy] = k.DIRS[d], x = b.x + dx, y = b.y + dy; if (x < 0 || y < 0 || x >= GW || y >= GH) continue; const n = k.G.b[k.key(x, y)]; if (!n || n === b || n.t == 'lift') continue;
      if (n.t == 'belt') { const [ex, ey] = k.DIRS[n.d]; if (n.x + ex == b.x && n.y + ey == b.y) continue; } else if (n.t != 'dock' && n.t != 'dock2' && !(CX.isLog && CX.isLog(n)) && !(k.BD[n.t] && k.BD[n.t].rec)) continue;
      if (k.accept(n, q, b)) { b.out.shift(); b.rr = (d + 1) % 4; if (here() && hb(n) != hb(b)) lifted++; return true; } } return false; };
  const st0 = CX.step; CX.step = (dt, list) => { if (st0) st0(dt, list); for (const b of list) if (b.t == 'lift' && b.out && b.out.length) { if (push(b) && b.out.length) push(b); } };
  const pre0 = CX.pre; CX.pre = (dt, list) => { turbs = 0; if (here()) for (const b of list) if (b.t == 'wturb' && hb(b)) turbs++; if (pre0) pre0(dt, list); };
  const pa0 = CX.pwAdd; CX.pwAdd = () => (pa0 ? pa0() : 0) + (here() ? turbs*TURB_PW : 0);
  // the Airship's bonus: machines 10% faster in every level
  const isM = b => b.t == 'gath' || !!(K().BD[b.t] && K().BD[b.t].rec);
  const sp0 = CX.spd; CX.spd = b => (sp0 ? sp0(b) : 1)*(pjDone('mesa') && isM(b) ? FAST : 1);
  const ld0 = CX.loaded; CX.loaded = G => { if (ld0) ld0(G); lifted = 0; try { openUp(G); } catch (e) {} };
  if (CX.proj) CX.proj.PROJ.mesa = {n:'The Airship', who:'Isolde Farthing', bonus:'Machines work 10% faster in every level, for good.', say:'A ship for the wind, to see the whole Hollow from above.',
    stages:[['The Keel', {plank:300, skymetal:200}], ['The Envelope', {sailcloth:150, rope:150}], ['The Engines', {propeller:100, steel:200}], ['Casting Off', {propeller:150, sailcloth:200, obsidian:100}]],
    draw:(g, t, f) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 8; const P = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
      const cloud = (x, y, s) => { g.fillStyle = 'rgba(237,233,216,.85)'; g.beginPath(); g.arc(x, y, 26*s, 0, TAU); g.arc(x + 30*s, y - 12*s, 32*s, 0, TAU); g.arc(x + 66*s, y, 24*s, 0, TAU); g.fill(); };
      cloud(40 + (t*12) % 120, 400, 1); cloud(300 - (t*8) % 90, 440, .8); const up = 60*f + Math.sin(t*1.6)*6, y0 = 250 - up;                                    // it rises off the shelf
      g.beginPath(); g.ellipse(240, y0 - 40, 170, 78, 0, 0, TAU); g.fillStyle = '#EDE9D8'; g.fill(); g.stroke();                                                   // the envelope
      g.save(); g.beginPath(); g.ellipse(240, y0 - 40, 170, 78, 0, 0, TAU); g.clip(); g.fillStyle = '#b5532f'; g.fillRect(150, y0 - 130, 36, 180); g.fillRect(294, y0 - 130, 36, 180); g.fillStyle = 'rgba(18,19,19,.14)'; g.fillRect(60, y0 - 10, 360, 60); g.restore();   // two rust bands and the shade underneath
      g.beginPath(); g.ellipse(240, y0 - 40, 170, 78, 0, 0, TAU); g.stroke(); P([[396, y0 - 62], [440, y0 - 92], [440, y0 + 12], [396, y0 - 18]], '#b5532f');     // the tail fin
      g.lineWidth = 5; for (const x of [180, 240, 300]) { g.beginPath(); g.moveTo(x, y0 + 34); g.lineTo(x + (240 - x)*.25, y0 + 78); g.stroke(); } g.lineWidth = 8;   // the ropes
      P([[170, y0 + 78], [310, y0 + 78], [290, y0 + 124], [190, y0 + 124]], '#8a5a32'); g.fillStyle = '#f2d98a'; for (const x of [200, 232, 264]) { g.fillRect(x, y0 + 90, 16, 14); g.lineWidth = 4; g.strokeRect(x, y0 + 90, 16, 14); } g.lineWidth = 8;   // the gondola and its windows
      const a = t*9; g.lineWidth = 9; g.beginPath(); g.moveTo(150 - Math.cos(a)*6, y0 + 100 - Math.sin(a)*30); g.lineTo(150 + Math.cos(a)*6, y0 + 100 + Math.sin(a)*30); g.stroke(); g.beginPath(); g.arc(160, y0 + 100, 8, 0, TAU); g.fillStyle = '#E8C25A'; g.fill(); g.lineWidth = 5; g.stroke(); }};
  // ---------- drawn art ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (q != 'skymetal' && q != 'propeller' && q != 'sailcloth') return art0 ? art0(q, x, y, s, c) : false; const g = K().g; g.strokeStyle = INK; g.lineWidth = Math.max(1, s*.16); g.lineJoin = 'round'; g.lineCap = 'round';
    if (q == 'skymetal') { g.beginPath(); g.moveTo(x - s*.95, y + s*.35); g.lineTo(x - s*.45, y - s*.75); g.lineTo(x + s*.5, y - s*.6); g.lineTo(x + s*.95, y + s*.3); g.lineTo(x + s*.1, y + s*.8); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - s*.4, y - s*.3); g.lineTo(x + s*.3, y - s*.2); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, s*.2); g.stroke(); }   // a pale blue lump with a white streak
    else if (q == 'propeller') { for (let i = 0; i < 3; i++) { const a = -Math.PI/2 + i*TAU/3; g.beginPath(); g.ellipse(x + Math.cos(a)*s*.55, y + Math.sin(a)*s*.55, s*.55, s*.24, a, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.stroke(); } g.beginPath(); g.arc(x, y, s*.24, 0, TAU); g.fillStyle = '#E8C25A'; g.fill(); g.stroke(); }   // three wooden blades on a brass hub
    else { g.beginPath(); g.moveTo(x - s*.85, y - s*.8); g.lineTo(x + s*.8, y - s*.6); g.quadraticCurveTo(x + s*.45, y, x + s*.85, y + s*.75); g.lineTo(x - s*.8, y + s*.8); g.quadraticCurveTo(x - s*.5, y, x - s*.85, y - s*.8); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - s*.55, y - s*.25); g.lineTo(x + s*.5, y - s*.12); g.moveTo(x - s*.55, y + s*.3); g.lineTo(x + s*.5, y + s*.32); g.strokeStyle = '#b5532f'; g.lineWidth = Math.max(1, s*.14); g.stroke(); }   // a billowing sheet with two rust stitches
    return true; };
  const SPR = new Map();
  const sprite = (type, s) => { const dpr = window.devicePixelRatio || 1, key = type + '|' + s + '|' + dpr; let c = SPR.get(key); if (c) return c; if (SPR.size > 40) SPR.clear();
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s*dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = 'round'; g.lineCap = 'round'; const lw = Math.max(1.2, s*.03);
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const seg = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0*s, y0*s); g.lineTo(x1*s, y1*s); g.strokeStyle = INK; g.lineWidth = w || lw; g.stroke(); };
    const disc = (x, y, r, fill) => { g.beginPath(); g.arc(x*s, y*s, r*s, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s*.5, s*.9, s*.4, s*.07, 0, 0, TAU); g.fill();
    if (type == 'lift') { poly([[.14, .2], [.24, .2], [.24, .88], [.14, .88]], '#6e4526'); poly([[.76, .2], [.86, .2], [.86, .88], [.76, .88]], '#6e4526'); poly([[.1, .12], [.9, .12], [.9, .22], [.1, .22]], '#8a5a32');   // two posts and the head beam
      disc(.5, .17, .07, '#E8C25A'); seg(.36, .2, .36, .56, lw*.9); seg(.64, .2, .64, .56, lw*.9);                                                                                                                         // the pulley and its ropes
      poly([[.26, .56], [.34, .48], [.74, .48], [.74, .62], [.66, .7], [.26, .7]], '#c08a52'); poly([[.26, .56], [.66, .56], [.66, .7], [.26, .7]], '#8a5a32'); seg(.66, .56, .74, .48);                                    // the cage: lit top, front
      poly([[.46, .8], [.38, .8], [.5, .72]], '#E8C25A'); poly([[.54, .8], [.62, .8], [.5, .88]], '#E8C25A'); }                                                                                                              // up and down
    else { poly([[.44, .9], [.47, .34], [.53, .34], [.56, .9]], '#EDE9D8'); poly([[.5, .9], [.5, .34], [.53, .34], [.56, .9]], '#c8c2ae'); poly([[.36, .9], [.64, .9], [.6, .82], [.4, .82]], '#6f6a78'); }                // the mast (lit on the left) on a stone foot
    SPR.set(key, c); return c; };
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (b.t != 'lift' && b.t != 'wturb') return dr0 ? dr0(b, x, y, t) : false; const k = K(), g = k.g, s = Math.round(k.ts); g.drawImage(sprite(b.t, s), x, y, s, s);
    if (b.t == 'wturb') { const cx = x + s*.5, cy = y + s*.34, on = here() && hb(b), a0 = on ? t*3 + b.x : .4; g.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) { g.strokeStyle = pass ? '#EDE9D8' : INK; g.lineWidth = pass ? Math.max(1.5, s*.07) : Math.max(3, s*.13); g.beginPath(); for (let i = 0; i < 3; i++) { const a = a0 + i*TAU/3; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a)*s*.3, cy + Math.sin(a)*s*.3); } g.stroke(); } k.circ(cx, cy, Math.max(1.5, s*.055), '#b5532f'); }
    else if (b.out && b.out.length && s >= 14) k.item(b.out[0], x + s*.48, y + s*.56, s*.12);
    return true; };
  // the high ground: paler, with a cliff edge where it meets the plain
  const fl0 = CX.floor; CX.floor = (x, y, px, py) => { const r = fl0 ? fl0(x, y, px, py) : false; if (!inLv() || !HI[y*GW + x]) return r; const k = K(), g = k.g, ts = k.ts;
    if (!r) { g.fillStyle = (x + y) % 2 ? '#3a3540' : '#36313c'; g.fillRect(px, py, ts, ts); } g.fillStyle = 'rgba(200,185,138,.3)'; g.fillRect(px, py, ts, ts); const e = Math.max(2, ts*.14);
    if (!hi(x, y + 1)) { g.fillStyle = 'rgba(18,19,19,.6)'; g.fillRect(px, py + ts - e, ts, e); } if (!hi(x + 1, y)) { g.fillStyle = 'rgba(18,19,19,.45)'; g.fillRect(px + ts - e*.7, py, e*.7, ts); }
    if (!hi(x, y - 1)) { g.fillStyle = 'rgba(255,250,225,.45)'; g.fillRect(px, py, ts, Math.max(1, e*.4)); } if (!hi(x - 1, y)) { g.fillStyle = 'rgba(255,250,225,.35)'; g.fillRect(px, py, Math.max(1, e*.4), ts); } return true; };
  // a mark on every belt that points over the cliff with no Lift there
  const cliff = b => { if (b.t != 'belt') return false; const k = K(), [dx, dy] = k.DIRS[b.d], x = b.x + dx, y = b.y + dy; if (x < 0 || y < 0 || x >= GW || y >= GH) return false; const n = k.G.b[k.key(x, y)]; return !!n && n.t != 'lift' && HI[y*GW + x] != hb(b); };
  const ov0 = CX.over2; CX.over2 = () => { if (here()) { const k = K(), g = k.g, ts = k.ts; if (ts >= 12) for (const b of Object.values(k.G.b)) if (cliff(b)) { const [dx, dy] = k.DIRS[b.d], cx = k.ox + (b.x + .5 + dx*.42)*ts, cy = k.oy + (b.y + .5 + dy*.42)*ts; g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - dy*ts*.3, cy - dx*ts*.3); g.lineTo(cx + dy*ts*.3, cy + dx*ts*.3); g.stroke(); g.strokeStyle = '#F9BF01'; g.lineWidth = Math.max(1.5, ts*.08); g.stroke(); } }
    if (ov0) ov0(); };
  // ---------- cards ----------
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (!here()) return; const isBelt = b.t == 'belt' && cliff(b); if (b.t != 'lift' && b.t != 'wturb' && !isBelt) return; const k = K(), el = k.el, sec = el('div', {borderTop:'2px solid ' + INK, marginTop:'8px', paddingTop:'8px', font:'700 13px ' + FONT}); sec.dataset.mesaCard = b.t;
    sec.textContent = isBelt ? 'This belt points over the cliff: things cannot go up or down without a Lift. Put a Lift where the heights meet.' : b.t == 'lift' ? 'Stands on ' + (hb(b) ? 'high' : 'low') + ' ground. It takes things from belts on either height and hands them to belts that lead away from it, on either height. Holds ' + LIFT_HOLD + '.' : hb(b) ? 'On high ground: gives ' + TURB_PW + ' power, always.' : 'Not on high ground: it gives no power here.';
    card.append(sec); };
  // ---------- Isolde Farthing's quests ----------
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const Q = [
    ['The pale ground is HIGH. Nothing rides a belt up or down the cliff: build a LIFT (Move tab) where the heights meet and send something through it.', () => lifted >= 1, 500],
    ['The wind never stops up there. Build a WIND TURBINE (Factory tab) on the high ground.', () => turbs >= 1, 1000],
    ['The pale blue rock on the shelves is skymetal. Sell 30 skymetal at the dock.', G => (G.sold.skymetal || 0) >= 30, 2500],
    ['An Assembler makes a PROPELLER from 2 skymetal and a gear. Make 20.', G => (G.made.propeller || 0) >= 20, 5000],
    ['Make Cloudshelf Mesa earn 1,000 coins a minute.', () => K().rateNow()*60 >= 1000, 10000],
    ['A Wire Mill weaves 2 rope into SAILCLOTH. Bring rope from The Sunken Works (a Teleport Pad there) and make 30 sailcloth.', G => (G.made.sailcloth || 0) >= 30, 20000]];
  const qi = G => { const lv = G.lv; lv.q = lv.q || {}; return lv.q.mesa | 0; };
  const ln0 = CX.quest && CX.quest.line; if (CX.quest) CX.quest.line = G => { if (!inLv() || !G.lv) return ln0 ? ln0(G) : ''; const i = qi(G); return i < Q.length ? 'ISOLDE FARTHING ' + (i + 1) + ' of ' + Q.length + ': ' + Q[i][0] + '  (+' + fmt(Q[i][2]) + ')' : pjDone('mesa') ? 'Cloudshelf Mesa: every quest done and the Airship has cast off.' : 'Cloudshelf Mesa: every quest done. Now build the Airship: tap Project at the top.'; };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); const k = K(), G = k.G; if (!G || !G.lv) return; if (openUp(G)) { k.say('Cloudshelf Mesa is open! Tap Levels to travel there.', 5); k.save(); } if (!here()) return; const i = qi(G); if (i < Q.length && Q[i][1](G)) { G.coins += Q[i][2]; G.lv.q.mesa = i + 1; k.say('Isolde Farthing: well done! +' + fmt(Q[i][2]) + ' coins', 3.5); k.save(); } };
  CX.mesa = {Q, SHELF, TURB_PW, LIFT_HOLD, FAST, hi, cliff, state:() => ({lifted, turbs, blocked, q:K().G && K().G.lv ? qi(K().G) : 0}), picture:(type, s) => sprite(type, s)};
})();
