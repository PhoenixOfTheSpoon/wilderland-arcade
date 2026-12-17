// Wilderland Arcade · COG HOLLOW · DEEP DEPOSITS, TIER 1 (cog-deep1.js, 35q). Stage D0a of specs/cog-roadmap.md (Jonah, Dec 16: "GO").
// Five new raw things that come ONLY from a bought deposit (Deposits panel, 300,000 to 600,000 coins, removable like the others):
//   cotton 300,000 · marble 350,000 · quartz 400,000 · graphite 500,000 · bauxite 600,000
// Each has a chain of 3 steps on EXISTING machines plus two NEW machines on a new "Deep" tab (the Loom and the Refinery):
//   cotton   > Wire Mill: thread     > Loom: cloth           > Loom: TAPESTRY (4 cloth + 1 silver bar)               750
//   marble   > Stonecutter: slab     > Lathe: column         > Builder's Yard: FOUNTAIN (4 columns + 2 slabs + water) 1,000
//   quartz   > Glassworks: fused     > Refinery: silicon     > Circuit Bench: MICROCHIP (silicon + 3 wire + silver)    650
//   graphite > Refinery: pure        > Lathe: carbon brushes > Grand Assembler: ELECTRIC MOTOR (4 brushes + 6 wire)   700
//   bauxite  > Refinery: alumina     > Furnace: aluminium    > Gear Press: ALUMINIUM FRAME (2 aluminium)              1,500
// EVERY NUMBER HERE IS A FIRST GUESS (Jonah set only the ranges); all of them are written down in specs/cog-deep.md.
// New recipes are ADDED at the end of the existing machines' lists, so a recipe picked on a card (b.rc) keeps its number.
// The Deep tab shows once 250,000 coins have been earned in all, or a Deep deposit stands on the map (builder's call, a first guess).
// Saves: nothing new. A deposit is one more [x, y, kind] in G.dep (per level, already in PM); the machines are ordinary buildings.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(); if (!k0 || !k0.BD || !k0.IT) return;
  const INK = '#121313', SHOW = 250000;
  const RAW = [['cotton', 300000], ['marble', 350000], ['quartz', 400000], ['graphite', 500000], ['bauxite', 600000]];
  const IT1 = {
    cotton:{n:'Cotton', v:8, c:'#f2ede0'}, marble:{n:'Marble', v:8, c:'#e9e3d6'}, quartz:{n:'Quartz', v:10, c:'#dbe7ee'}, graphite:{n:'Graphite', v:12, c:'#4c4f57'}, bauxite:{n:'Bauxite', v:14, c:'#b4603e'},
    thread:{n:'Thread', v:30, c:'#efe6cf'}, cloth:{n:'Cloth', v:120, c:'#e3d3ae'}, tapestry:{n:'Tapestry', v:750, c:'#a8443a'},
    marble_slab:{n:'Marble Slab', v:40, c:'#ece6da'}, marble_column:{n:'Marble Column', v:110, c:'#eee8dc'}, fountain:{n:'Marble Fountain', v:1000, c:'#e8e2d4'},
    fused_quartz:{n:'Fused Quartz', v:60, c:'#cfe2ec'}, silicon:{n:'Silicon Wafer', v:220, c:'#55627e'}, microchip:{n:'Microchip', v:650, c:'#2e3038'},
    pure_graphite:{n:'Pure Graphite', v:200, c:'#3a3c44'}, carbon_brush:{n:'Carbon Brush', v:110, c:'#5a5d66'}, motor:{n:'Electric Motor', v:700, c:'#4a6a8a'},
    alumina:{n:'Alumina', v:250, c:'#f0ebe2'}, aluminium:{n:'Aluminium', v:600, c:'#c9cdd4'}, alu_frame:{n:'Aluminium Frame', v:1500, c:'#bfc4cc'}};
  Object.assign(k0.IT, IT1);
  // ---------- the two new machines (Deep tab, no key) ----------
  const BD1 = {
    loom:{n:'Loom', cost:8000, grp:'deep', col:'#8a6a48', d:'Weaves 3 thread into 1 cloth, and 4 cloth with 1 silver bar into a tapestry.', rec:[{in:{thread:3}, out:{cloth:1}, t:3}, {in:{cloth:4, silver_bar:1}, out:{tapestry:1}, t:8}]},
    refinery:{n:'Refinery', cost:25000, grp:'deep', col:'#5a6a6e', d:'Cleans deep minerals: 3 fused quartz into silicon, 3 graphite and water into pure graphite, 3 bauxite and water into alumina. Uses a lot of power.',
      rec:[{in:{fused_quartz:3}, out:{silicon:1}, t:6}, {in:{graphite:3, water:1}, out:{pure_graphite:1}, t:5}, {in:{bauxite:3, water:1}, out:{alumina:1}, t:6}]}};
  Object.assign(k0.BD, BD1);
  { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, ...Object.keys(BD1).filter(t => !k0.TOOLS.includes(t))); }
  if (CX.PW) Object.assign(CX.PW, {loom:5, refinery:10});
  // ---------- new recipes on machines the player already has (added at the END of each list) ----------
  const ADD = {wire:{in:{cotton:1}, out:{thread:1}, t:1.5}, cutter:{in:{marble:2}, out:{marble_slab:1}, t:2}, glass:{in:{quartz:2, coal:1}, out:{fused_quartz:1}, t:2.5},
    lathe:[{in:{marble_slab:1}, out:{marble_column:1}, t:3}, {in:{pure_graphite:1}, out:{carbon_brush:2}, t:2}], furnace:{in:{alumina:2, coal:1}, out:{aluminium:1}, t:5},
    press:{in:{aluminium:2}, out:{alu_frame:1}, t:4}, circuit:{in:{silicon:1, wire:3, silver_bar:1}, out:{microchip:1}, t:6}, grand:{in:{carbon_brush:4, wire:6}, out:{motor:1}, t:8},
    yard:{in:{marble_column:4, marble_slab:2, water:1}, out:{fountain:1}, t:10}};
  for (const [t, r] of Object.entries(ADD)) { const b = k0.BD[t]; if (!b || !b.rec) continue; for (const x of [].concat(r)) if (!b.rec.some(q => Object.keys(q.out)[0] == Object.keys(x.out)[0])) b.rec.push(x); }
  if (CX.DEP) for (const d of RAW) if (!CX.DEP.some(e => e[0] == d[0])) CX.DEP.push(d.slice());
  CX.rawNote = CX.rawNote || {};
  for (const [q, p] of RAW) CX.rawNote[q] = 'Only from a ' + IT1[q].n.toLowerCase() + ' deposit: buy one in Deposits at the top (' + p.toLocaleString('en-US') + ' coins), place it on your land and put a Gatherer on it.';
  // the Deep tab: hidden until it can matter (lots of coins earned, or a Deep deposit placed)
  const isRaw = q => RAW.some(r => r[0] == q), open = () => { const G = K().G; return !!G && ((G.earned || 0) >= SHOW || (G.dep || []).some(d => isRaw(d[2]))); };
  const lk0 = CX.locked; CX.locked = t => { const w = lk0 ? lk0(t) : ''; if (w || !BD1[t]) return w; return CX.deep1.open() ? '' : 'The Deep machines come once you have earned 250,000 coins or placed a Deep deposit'; };
  // ---------- drawn art: bold even black outline with round ends, flat warm colours, light from the top left ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (!IT1[q]) return art0 ? art0(q, x, y, s, c) : false; const g = K().g, lw = Math.max(1, s*.17);
    const ink = (w) => { g.strokeStyle = INK; g.lineWidth = w || lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    const P = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.closePath(); };
    const F = (col, w) => { g.fillStyle = col; g.fill(); ink(w); }, O = (a, b, r) => { g.beginPath(); g.arc(x + a*s, y + b*s, r*s, 0, TAU); };
    const E = (a, b, rx, ry) => { g.beginPath(); g.ellipse(x + a*s, y + b*s, rx*s, ry*s, 0, 0, TAU); };
    const Ln = (pts, col, w) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.strokeStyle = col; g.lineWidth = Math.max(1, s*(w || .14)); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    const R = (a, b, w, h, col) => { P([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]); F(col); };
    switch (q) {
      case 'cotton': P([[-.35, .45], [0, .95], [.35, .45]]); F('#7a5a3a'); for (const [a, b, r] of [[-.45, .05, .42], [.45, .05, .42], [0, -.35, .45], [0, .2, .42]]) { O(a, b, r); F(c); } Ln([[-.15, -.5], [.05, -.55]], '#ffffff', .12); return true;
      case 'marble': P([[-1, .35], [-.55, -.7], [.45, -.75], [1, .25], [.15, .85]]); F(c); Ln([[-.6, -.2], [-.2, .05], [0, -.3], [.5, .1]], '#8f8f9c', .1); Ln([[-.4, .5], [.1, .3]], '#8f8f9c', .1); return true;
      case 'quartz': for (const [a, h, w] of [[-.45, .9, .32], [.42, .75, .3], [0, 1.25, .38]]) { P([[a - w, .8], [a - w, .8 - h + w], [a, .8 - h], [a + w, .8 - h + w], [a + w, .8]]); F(c); Ln([[a, .8 - h + .1], [a, .7]], '#ffffff', .1); } return true;
      case 'graphite': P([[-.95, .4], [-.6, -.6], [.3, -.8], [.95, -.1], [.6, .75], [-.3, .85]]); F(c); P([[-.6, -.6], [.3, -.8], [.2, -.15], [-.45, -.05]]); g.fillStyle = '#80848f'; g.fill(); Ln([[-.35, -.45], [0, -.55]], '#c8ccd6', .12); return true;
      case 'bauxite': for (const [a, b, r] of [[-.45, .25, .45], [.45, .3, .42], [0, -.3, .45]]) { O(a, b, r); F(c); g.fillStyle = '#d88a5e'; O(a - r*.35, b - r*.35, r*.28); g.fill(); } return true;
      case 'thread': R(-.75, -.85, 1.5, .28, '#b08050'); R(-.75, .57, 1.5, .28, '#b08050'); R(-.55, -.57, 1.1, 1.14, c); for (const b of [-.3, 0, .3]) Ln([[-.5, b], [.5, b + .1]], '#c8b898', .08); Ln([[.55, .3], [.95, .7]], INK, .14); return true;
      case 'cloth': P([[-.9, -.6], [.7, -.8], [.9, .5], [-.7, .75]]); F(c); P([[-.9, -.6], [-.5, -.15], [-.7, .75]]); g.fillStyle = '#c8b48a'; g.fill(); ink(); Ln([[-.3, -.5], [.6, -.62]], '#a8885a', .08); Ln([[-.15, .55], [.7, .38]], '#a8885a', .08); return true;
      case 'tapestry': Ln([[-1, -.8], [1, -.8]], INK, .3); Ln([[-1, -.8], [1, -.8]], '#c89a4a', .14); P([[-.75, -.75], [.75, -.75], [.75, .9], [-.75, .9]]); F(c);
        P([[0, -.45], [.4, .05], [0, .55], [-.4, .05]]); g.fillStyle = '#e8c060'; g.fill(); ink(Math.max(1, s*.1)); Ln([[-.55, .75], [.55, .75]], '#e8c060', .1); return true;
      case 'marble_slab': P([[-1, -.15], [-.35, -.6], [1, -.4], [.4, .1]]); F('#f6f2ea'); P([[-1, -.15], [.4, .1], [.4, .55], [-1, .3]]); F('#d8d0c2'); P([[.4, .1], [1, -.4], [1, .05], [.4, .55]]); F('#c4bcae'); Ln([[-.4, -.35], [.2, -.2]], '#9a9aa6', .08); return true;
      case 'marble_column': R(-.7, -.95, 1.4, .3, '#f4efe6'); R(-.7, .65, 1.4, .3, '#d8d0c2'); R(-.45, -.65, .9, 1.3, c); for (const a of [-.2, .05, .28]) Ln([[a, -.55], [a, .55]], '#bdb5a8', .08); return true;
      case 'fountain': E(0, .5, 1, .38); F('#d8d0c2'); E(0, .38, .8, .24); F('#7ab0c8'); R(-.15, -.45, .3, .8, c); E(0, -.5, .45, .16); F('#f4efe6');
        Ln([[-.05, -.62], [-.45, -.95], [-.7, -.3]], '#4a90b8', .12); Ln([[.05, -.62], [.45, -.95], [.7, -.3]], '#4a90b8', .12); return true;
      case 'fused_quartz': P([[-.9, .2], [-.55, -.5], [.6, -.6], [.95, .1], [.5, .7], [-.6, .65]]); g.globalAlpha = .95; F(c); g.globalAlpha = 1; Ln([[-.45, -.25], [.25, -.35]], '#ffffff', .16); O(.35, .25, .14); g.fillStyle = '#ffffff'; g.fill(); return true;
      case 'silicon': O(0, 0, .95); F(c); g.save(); O(0, 0, .8); g.clip(); for (let i = -3; i <= 3; i++) { Ln([[i*.25, -1], [i*.25, 1]], '#8c9cbc', .06); Ln([[-1, i*.25], [1, i*.25]], '#8c9cbc', .06); } g.restore(); Ln([[-.5, -.55], [-.15, -.72]], '#d8e0f0', .12); return true;
      case 'microchip': for (const b of [-.5, -.17, .17, .5]) { Ln([[-1, b], [1, b]], INK, .3); Ln([[-1, b], [1, b]], '#c8ccd4', .12); } R(-.68, -.75, 1.36, 1.5, c); O(-.38, -.45, .1); g.fillStyle = '#8a8e9a'; g.fill(); return true;
      case 'pure_graphite': P([[-.95, -.25], [.65, -.65], [.95, -.35], [-.65, .05]]); F('#6a6e78'); P([[-.95, -.25], [-.65, .05], [-.65, .6], [-.95, .3]]); F('#2a2c32'); P([[-.65, .05], [.95, -.35], [.95, .2], [-.65, .6]]); F(c); Ln([[-.4, -.15], [.4, -.4]], '#b8bcc8', .1); return true;
      case 'carbon_brush': Ln([[.25, -.2], [.55, -.55], [.3, -.75], [.7, -.95]], INK, .3); Ln([[.25, -.2], [.55, -.55], [.3, -.75], [.7, -.95]], '#d0884a', .12); R(-.6, -.25, 1, 1.05, c); R(-.6, -.25, 1, .28, '#8a8e98'); return true;
      case 'motor': R(-.85, -.65, 1.3, 1.3, c); R(-.85, -.65, .3, 1.3, '#c8803a'); Ln([[.45, 0], [1, 0]], INK, .34); Ln([[.45, 0], [1, 0]], '#c8ccd4', .14); R(-.45, .65, .8, .25, '#3a3c44'); for (const b of [-.35, 0, .35]) Ln([[-.4, b], [.3, b]], '#7a9aba', .08); return true;
      case 'alumina': P([[-1, .65], [-.45, -.15], [0, -.6], [.5, -.15], [1, .65]]); F(c); for (const [a, b] of [[-.3, .15], [.2, -.1], [.4, .35]]) { O(a, b, .08); g.fillStyle = '#c8c0b4'; g.fill(); } return true;
      case 'aluminium': P([[-1, .45], [-.65, -.4], [.65, -.4], [1, .45]]); F(c); P([[-.65, -.4], [.65, -.4], [.5, -.15], [-.5, -.15]]); g.fillStyle = '#eef0f4'; g.fill(); ink(Math.max(1, s*.1)); Ln([[-.5, .15], [.3, .15]], '#ffffff', .1); return true;
      default: /* alu_frame */ P([[-.85, -.85], [.85, -.85], [.85, .85], [-.85, .85]]); F(c); P([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]); g.fillStyle = '#f4e4c1'; g.fill(); ink();
        Ln([[-.5, -.5], [.5, .5]], INK, .28); Ln([[-.5, -.5], [.5, .5]], c, .12); for (const [a, b] of [[-.68, -.68], [.68, -.68], [.68, .68], [-.68, .68]]) { O(a, b, .07); g.fillStyle = INK; g.fill(); } return true;
    } };
  const mach0 = CX.machArt; CX.machArt = (b, cx, cy, busy, t) => { if (!BD1[b.t]) return mach0 ? mach0(b, cx, cy, busy, t) : false; const kk = K(), g = kk.g, ts = kk.ts, lw = Math.max(1.5, ts*.05);
    const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    if (b.t == 'loom') { const sh = busy ? Math.sin(t*5)*ts*.13 : 0;   /* a wooden frame, the warp threads, and a shuttle running across */
      g.beginPath(); g.rect(cx - ts*.27, cy - ts*.25, ts*.54, ts*.46); g.fillStyle = '#efe6cf'; g.fill(); ink();
      g.strokeStyle = '#b0a080'; g.lineWidth = Math.max(1, ts*.02); g.beginPath(); for (let i = 1; i < 6; i++) { const xx = cx - ts*.27 + i*ts*.09; g.moveTo(xx, cy - ts*.25); g.lineTo(xx, cy + ts*.21); } g.stroke();
      g.beginPath(); g.moveTo(cx - ts*.3, cy - ts*.25); g.lineTo(cx + ts*.3, cy - ts*.25); g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.09); g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#a8784a'; g.lineWidth = Math.max(1.5, ts*.045); g.stroke();
      g.beginPath(); g.ellipse(cx + sh, cy + ts*.02, ts*.09, ts*.045, 0, 0, TAU); g.fillStyle = '#c8803a'; g.fill(); ink(); return true; }
    { const bub = busy ? (t*1.6) % 1 : -1;   /* the Refinery: a tall tank with a window, a pipe out of the top, bubbles while it works */
      g.beginPath(); g.moveTo(cx + ts*.08, cy - ts*.22); g.lineTo(cx + ts*.08, cy - ts*.3); g.lineTo(cx + ts*.26, cy - ts*.3); g.lineTo(cx + ts*.26, cy - ts*.05); g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.09); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#9aa4a8'; g.lineWidth = Math.max(1.5, ts*.045); g.stroke();
      kk.rr(cx - ts*.2, cy - ts*.24, ts*.32, ts*.48, ts*.1); g.fillStyle = '#7a8a8e'; g.fill(); ink();
      kk.rr(cx - ts*.12, cy - ts*.12, ts*.16, ts*.26, ts*.05); g.fillStyle = busy ? '#8ac8d8' : '#4a5a60'; g.fill(); ink();
      if (bub >= 0) { g.fillStyle = '#ffffff'; for (const o of [0, .5]) { const u = (bub + o) % 1; g.beginPath(); g.arc(cx - ts*.04 + (o ? ts*.03 : 0), cy + ts*.1 - u*ts*.2, ts*.022, 0, TAU); g.fill(); } } return true; } };
  CX.deep1 = {RAW, IT:IT1, BD:BD1, ADD, SHOW, open,
    CHAINS:[['cotton', 'thread', 'cloth', 'tapestry'], ['marble', 'marble_slab', 'marble_column', 'fountain'], ['quartz', 'fused_quartz', 'silicon', 'microchip'], ['graphite', 'pure_graphite', 'carbon_brush', 'motor'], ['bauxite', 'alumina', 'aluminium', 'alu_frame']]};
})();
