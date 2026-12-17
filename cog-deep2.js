// Wilderland Arcade · COG HOLLOW · DEEP DEPOSITS, TIER 2 (cog-deep2.js, 35r). Stage D0b of specs/cog-roadmap.md (Jonah, Dec 16: "GO").
// Five more raw things that come ONLY from a bought deposit (Deposits panel, 700,000 to 1,200,000 coins, removable like the others):
//   rubber latex 700,000 · gold ore 800,000 · lithium 900,000 · titanium ore 1,000,000 · gemstone 1,200,000
// Two new machines on the Deep tab (the Arc Furnace and the Gem Cutter); each chain has 3 steps and some lean on tier 1 parts:
//   latex    > Furnace: rubber          > Gear Press: tyre       > Grand Assembler: BICYCLE (2 tyres + 1 aluminium frame)               3,000
//   gold ore > Smelter: gold bar        > Wire Mill: gold wire   > Circuit Bench: PROCESSOR (1 microchip + 4 gold wire)                  2,400
//   lithium  > Refinery: lithium salt   > Blender: battery cell  > Grand Assembler: BATTERY PACK (6 cells + 1 microchip)                 4,400
//   titanium > Arc Furnace: ingot       > Lathe: titanium rods   > Assembler: TURBINE (6 rods + 1 electric motor)                        4,000
//   gemstone > Gem Cutter: cut gem      > Gem Cutter: crystal    > Assembler: LASER (1 laser crystal + 1 battery cell + 2 titanium rods)  5,200
// EVERY NUMBER HERE IS A FIRST GUESS (Jonah set only the ranges); all of them are written down in specs/cog-deep.md.
// New recipes are ADDED at the end of the machines' lists (b.rc keeps its number). The Deep tab lock is cog-deep1.js's (CX.deep1.open).
// Saves: nothing new. A deposit is one more [x, y, kind] in G.dep (per level, already in PM); the machines are ordinary buildings.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(); if (!k0 || !k0.BD || !k0.IT || !CX.deep1) return;
  const INK = '#121313';
  const RAW = [['rubber_latex', 700000], ['gold_ore', 800000], ['lithium', 900000], ['titanium_ore', 1000000], ['gemstone', 1200000]];
  const IT2 = {
    rubber_latex:{n:'Rubber Latex', v:16, c:'#f1ead2'}, gold_ore:{n:'Gold Ore', v:20, c:'#e0b030'}, lithium:{n:'Lithium', v:22, c:'#d8dce8'}, titanium_ore:{n:'Titanium Ore', v:25, c:'#8a8e9c'}, gemstone:{n:'Gemstone', v:30, c:'#3aa08a'},
    rubber:{n:'Rubber', v:300, c:'#3a3a3e'}, tyre:{n:'Tyre', v:650, c:'#2e2e32'}, bicycle:{n:'Bicycle', v:3000, c:'#c8503a'},
    gold_bar:{n:'Gold Bar', v:400, c:'#f0c040'}, gold_wire:{n:'Gold Wire', v:230, c:'#f2c84a'}, processor:{n:'Processor', v:2400, c:'#2e5a46'},
    lithium_salt:{n:'Lithium Salt', v:420, c:'#eef0f6'}, battery_cell:{n:'Battery Cell', v:600, c:'#5a8a4a'}, battery_pack:{n:'Battery Pack', v:4400, c:'#4a7a3e'},
    ti_ingot:{n:'Titanium Ingot', v:900, c:'#a8acb8'}, ti_rod:{n:'Titanium Rod', v:480, c:'#b4b8c4'}, turbine:{n:'Turbine', v:4000, c:'#9aa0ae'},
    cut_gem:{n:'Cut Gem', v:800, c:'#3ab89a'}, laser_crystal:{n:'Laser Crystal', v:3000, c:'#d84a5a'}, laser:{n:'Laser', v:5200, c:'#5a5e6a'}};
  Object.assign(k0.IT, IT2);
  const BD2 = {
    arcf:{n:'Arc Furnace', cost:60000, grp:'deep', col:'#4a4e5a', d:'A very hot electric furnace: 4 titanium ore and 1 coal into 1 titanium ingot. Uses a great deal of power.', rec:[{in:{titanium_ore:4, coal:1}, out:{ti_ingot:1}, t:8}]},
    gemcut:{n:'Gem Cutter', cost:40000, grp:'deep', col:'#5a7a72', d:'Cuts 3 gemstones into 1 cut gem, and grows 4 cut gems into 1 laser crystal.', rec:[{in:{gemstone:3}, out:{cut_gem:1}, t:6}, {in:{cut_gem:4}, out:{laser_crystal:1}, t:10}]}};
  Object.assign(k0.BD, BD2);
  { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, ...Object.keys(BD2).filter(t => !k0.TOOLS.includes(t))); }
  if (CX.PW) Object.assign(CX.PW, {arcf:25, gemcut:8});
  const ADD = {furnace:{in:{rubber_latex:2, coal:1}, out:{rubber:1}, t:4}, press:{in:{rubber:2}, out:{tyre:1}, t:3}, smelt:{in:{gold_ore:2}, out:{gold_bar:1}, t:3},
    wire:{in:{gold_bar:1}, out:{gold_wire:2}, t:2}, refinery:{in:{lithium:2, water:1}, out:{lithium_salt:1}, t:4}, blend:{in:{lithium_salt:1, carbon_brush:1}, out:{battery_cell:1}, t:3},
    lathe:{in:{ti_ingot:1}, out:{ti_rod:2}, t:3}, circuit:{in:{microchip:1, gold_wire:4}, out:{processor:1}, t:8},
    grand:[{in:{tyre:2, alu_frame:1}, out:{bicycle:1}, t:8}, {in:{battery_cell:6, microchip:1}, out:{battery_pack:1}, t:10}],
    asm:[{in:{ti_rod:6, motor:1}, out:{turbine:1}, t:10}, {in:{laser_crystal:1, battery_cell:1, ti_rod:2}, out:{laser:1}, t:10}]};
  for (const [t, r] of Object.entries(ADD)) { const b = k0.BD[t]; if (!b || !b.rec) continue; for (const x of [].concat(r)) if (!b.rec.some(q => Object.keys(q.out)[0] == Object.keys(x.out)[0])) b.rec.push(x); }
  if (CX.DEP) for (const d of RAW) if (!CX.DEP.some(e => e[0] == d[0])) CX.DEP.push(d.slice());
  CX.rawNote = CX.rawNote || {};
  for (const [q, p] of RAW) CX.rawNote[q] = 'Only from a ' + IT2[q].n.toLowerCase() + ' deposit: buy one in Deposits at the top (' + p.toLocaleString('en-US') + ' coins), place it on your land and put a Gatherer on it.';
  // the Deep tab (cog-deep1.js): a tier 2 deposit on the map opens it too, and these two machines follow the same lock
  { const o1 = CX.deep1.open; CX.deep1.open = () => o1() || ((K().G || {}).dep || []).some(d => RAW.some(r => r[0] == d[2])); }
  const lk0 = CX.locked; CX.locked = t => { const w = lk0 ? lk0(t) : ''; if (w || !BD2[t]) return w; return CX.deep1.open() ? '' : 'The Deep machines come once you have earned 250,000 coins or placed a Deep deposit'; };
  // ---------- drawn art: bold even black outline with round ends, flat warm colours, light from the top left ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (!IT2[q]) return art0 ? art0(q, x, y, s, c) : false; const g = K().g, lw = Math.max(1, s*.17);
    const ink = (w) => { g.strokeStyle = INK; g.lineWidth = w || lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    const P = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.closePath(); };
    const F = (col, w) => { g.fillStyle = col; g.fill(); ink(w); }, O = (a, b, r) => { g.beginPath(); g.arc(x + a*s, y + b*s, r*s, 0, TAU); };
    const Ln = (pts, col, w) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.strokeStyle = col; g.lineWidth = Math.max(1, s*(w || .14)); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    const R = (a, b, w, h, col) => { P([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]); F(col); };
    const rock = (col) => { P([[-1, .35], [-.5, -.75], [.5, -.65], [1, .3], [.1, .85]]); F(col); };
    const ingot = (col, hi) => { P([[-1, .45], [-.65, -.4], [.65, -.4], [1, .45]]); F(col); P([[-.65, -.4], [.65, -.4], [.5, -.15], [-.5, -.15]]); g.fillStyle = hi; g.fill(); ink(Math.max(1, s*.1)); };
    const gem = (a, b, r, col) => { P([[a - r, b - r*.3], [a - r*.5, b - r], [a + r*.5, b - r], [a + r, b - r*.3], [a, b + r]]); F(col); Ln([[a - r, b - r*.3], [a + r, b - r*.3]], INK, .08); Ln([[a - r*.3, b - r*.75], [a, b - r*.5]], '#ffffff', .1); };
    const wheel = (a, b, r) => { O(a, b, r); F('#2e2e32'); O(a, b, r*.55); F('#c8ccd4'); O(a, b, r*.15); g.fillStyle = INK; g.fill(); };
    switch (q) {
      case 'rubber_latex': g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s*.9, y - s*.1, x + s*.8, y + s*.8, x, y + s*.8); g.bezierCurveTo(x - s*.8, y + s*.8, x - s*.9, y - s*.1, x, y - s); F(c); O(-.25, .15, .18); g.fillStyle = '#ffffff'; g.fill(); return true;
      case 'gold_ore': rock('#6a5a4a'); for (const [a, b] of [[-.35, -.1], [.3, .15], [0, .45], [.25, -.35]]) { O(a, b, .16); F(c, Math.max(1, s*.08)); } return true;
      case 'lithium': for (const [a, b] of [[-.4, .25], [.35, .3], [0, -.3]]) { P([[a - .4, b], [a - .2, b - .38], [a + .2, b - .38], [a + .4, b], [a + .2, b + .38], [a - .2, b + .38]]); F(c); Ln([[a - .15, b - .2], [a + .1, b - .25]], '#ffffff', .1); } return true;
      case 'titanium_ore': rock(c); Ln([[-.5, -.2], [-.1, .1], [.3, -.15]], '#d8dce6', .14); Ln([[-.2, .5], [.35, .35]], '#d8dce6', .12); return true;
      case 'gemstone': rock('#7a6a5e'); gem(-.15, -.05, .45, c); O(.5, .35, .14); g.fillStyle = '#5ad0b0'; g.fill(); return true;
      case 'rubber': R(-.85, -.5, 1.7, 1, c); Ln([[-.6, -.25], [.3, -.25]], '#6a6a70', .1); return true;
      case 'tyre': O(0, 0, .95); F(c); O(0, 0, .5); F('#f4e4c1'); for (let i = 0; i < 8; i++) { const a = i*TAU/8; Ln([[Math.cos(a)*.62, Math.sin(a)*.62], [Math.cos(a)*.85, Math.sin(a)*.85]], '#6a6a70', .1); } return true;
      case 'bicycle': wheel(-.55, .35, .42); wheel(.55, .35, .42); Ln([[-.55, .35], [-.1, -.3], [.4, -.3], [.55, .35]], INK, .28); Ln([[-.55, .35], [-.1, -.3], [.4, -.3], [.55, .35]], c, .13); Ln([[-.55, .35], [.1, .35], [.4, -.3]], INK, .28); Ln([[-.55, .35], [.1, .35], [.4, -.3]], c, .13);
        Ln([[-.2, -.55], [.05, -.55]], INK, .2); Ln([[.4, -.3], [.35, -.6], [.55, -.62]], INK, .16); return true;
      case 'gold_bar': ingot(c, '#fff0a8'); return true;
      case 'gold_wire': g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, s*.75, s*.55, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = Math.max(3, s*.42); g.stroke(); g.strokeStyle = c; g.lineWidth = Math.max(1.5, s*.2); g.stroke(); Ln([[.6, .3], [1, .7]], INK, .3); Ln([[.6, .3], [1, .7]], c, .14); return true;
      case 'processor': for (const a of [-.55, -.2, .2, .55]) { Ln([[a, -1], [a, 1]], INK, .26); Ln([[a, -1], [a, 1]], '#f2c84a', .12); Ln([[-1, a], [1, a]], INK, .26); Ln([[-1, a], [1, a]], '#f2c84a', .12); } R(-.72, -.72, 1.44, 1.44, c); R(-.38, -.38, .76, .76, '#c8ccd4'); return true;
      case 'lithium_salt': P([[-1, .6], [-.4, -.2], [0, -.6], [.45, -.2], [1, .6]]); F(c); for (const [a, b] of [[-.35, .2], [.15, -.15], [.45, .3]]) { P([[a - .1, b], [a, b - .1], [a + .1, b], [a, b + .1]]); g.fillStyle = '#a8b4d0'; g.fill(); } return true;
      case 'battery_cell': R(-.45, -.75, .9, 1.6, c); R(-.2, -.95, .4, .2, '#c8ccd4'); R(-.45, -.2, .9, .3, '#e8e0c8'); Ln([[-.1, -.5], [.1, -.5]], '#ffffff', .1); return true;
      case 'battery_pack': R(-.95, -.6, 1.9, 1.3, c); for (const a of [-.55, 0, .55]) { R(a - .22, -.85, .44, .25, '#c8ccd4'); } R(-.7, -.2, 1.4, .5, '#e8e0c8'); Ln([[-.4, .05], [-.1, .05]], '#5a8a4a', .14); Ln([[.15, .05], [.45, .05]], '#5a8a4a', .14); Ln([[.3, -.08], [.3, .18]], '#5a8a4a', .14); return true;
      case 'ti_ingot': ingot(c, '#e4e8f0'); return true;
      case 'ti_rod': for (const b of [-.35, .05, .45]) { Ln([[-.9, b], [.9, b - .3]], INK, .34); Ln([[-.9, b], [.9, b - .3]], c, .18); } return true;
      case 'turbine': O(0, 0, .95); F(c); for (let i = 0; i < 7; i++) { const a = i*TAU/7; P([[Math.cos(a)*.25, Math.sin(a)*.25], [Math.cos(a + .5)*.8, Math.sin(a + .5)*.8], [Math.cos(a + .9)*.75, Math.sin(a + .9)*.75]]); F('#d8dce6', Math.max(1, s*.08)); } O(0, 0, .22); F('#5a5e6a'); return true;
      case 'cut_gem': gem(0, .05, .9, c); return true;
      case 'laser_crystal': P([[0, -1], [.45, -.35], [.3, .95], [-.3, .95], [-.45, -.35]]); F(c); Ln([[-.45, -.35], [.45, -.35]], INK, .08); Ln([[-.15, -.6], [-.2, .5]], '#ffb0b8', .12); return true;
      default: /* laser */ R(-.95, -.35, 1.3, .7, c); R(-.6, .35, .4, .5, '#3a3c44'); R(.35, -.22, .3, .44, '#c8ccd4'); Ln([[.7, 0], [1, 0]], '#e83a4a', .2); O(-.55, -.05, .12); g.fillStyle = '#d84a5a'; g.fill(); return true;
    } };
  const mach0 = CX.machArt; CX.machArt = (b, cx, cy, busy, t) => { if (!BD2[b.t]) return mach0 ? mach0(b, cx, cy, busy, t) : false; const kk = K(), g = kk.g, ts = kk.ts, lw = Math.max(1.5, ts*.05);
    const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    if (b.t == 'arcf') {   /* a squat furnace with two electrodes; a spark jumps between them while it works */
      kk.rr(cx - ts*.26, cy - ts*.08, ts*.52, ts*.3, ts*.06); g.fillStyle = '#3a3c46'; g.fill(); ink();
      kk.rr(cx - ts*.14, cy + ts*.0, ts*.28, ts*.12, ts*.03); g.fillStyle = busy ? '#ffb04a' : '#6a4a3a'; g.fill(); ink();
      for (const dx of [-.12, .12]) { g.beginPath(); g.moveTo(cx + dx*ts, cy - ts*.08); g.lineTo(cx + dx*ts, cy - ts*.3); g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.08); g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#c8ccd4'; g.lineWidth = Math.max(1.5, ts*.035); g.stroke(); }
      if (busy && Math.sin(t*20) > -.3) { g.beginPath(); g.moveTo(cx - ts*.12, cy - ts*.28); g.lineTo(cx - ts*.03, cy - ts*.22); g.lineTo(cx + ts*.02, cy - ts*.3); g.lineTo(cx + ts*.12, cy - ts*.25); g.strokeStyle = '#a8e0ff'; g.lineWidth = Math.max(1.5, ts*.03); g.stroke(); } return true; }
    { const a = busy ? t*6 : 0;   /* the Gem Cutter: a grinding wheel with a gem held against it */
      g.beginPath(); g.arc(cx - ts*.06, cy + ts*.02, ts*.2, 0, TAU); g.fillStyle = '#b8b0a4'; g.fill(); ink();
      g.beginPath(); for (let i = 0; i < 4; i++) { const an = a + i*TAU/4; g.moveTo(cx - ts*.06, cy + ts*.02); g.lineTo(cx - ts*.06 + Math.cos(an)*ts*.15, cy + ts*.02 + Math.sin(an)*ts*.15); } g.strokeStyle = '#7a7268'; g.lineWidth = Math.max(1, ts*.025); g.stroke();
      g.beginPath(); g.moveTo(cx + ts*.14, cy - ts*.12); g.lineTo(cx + ts*.26, cy - ts*.2); g.lineTo(cx + ts*.3, cy - ts*.06); g.lineTo(cx + ts*.18, cy + ts*.02); g.closePath(); g.fillStyle = '#3ab89a'; g.fill(); ink();
      if (busy) { g.fillStyle = '#fff0a8'; for (let i = 0; i < 3; i++) { const u = (t*3 + i/3) % 1; g.beginPath(); g.arc(cx + ts*.12 + u*ts*.12, cy + ts*.06 + u*ts*.1, ts*.018, 0, TAU); g.fill(); } } return true; } };
  CX.deep2 = {RAW, IT:IT2, BD:BD2, ADD,
    CHAINS:[['rubber_latex', 'rubber', 'tyre', 'bicycle'], ['gold_ore', 'gold_bar', 'gold_wire', 'processor'], ['lithium', 'lithium_salt', 'battery_cell', 'battery_pack'], ['titanium_ore', 'ti_ingot', 'ti_rod', 'turbine'], ['gemstone', 'cut_gem', 'laser_crystal', 'laser']]};
})();
