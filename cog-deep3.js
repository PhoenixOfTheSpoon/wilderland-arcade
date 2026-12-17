// Wilderland Arcade · COG HOLLOW · DEEP DEPOSITS, TIER 3 (cog-deep3.js, 35s). Stage D0c of specs/cog-roadmap.md (Jonah, Dec 16: "GO").
// Five more raw things that come ONLY from a bought deposit (Deposits panel, 1,300,000 to 2,000,000 coins, removable like the others):
//   platinum ore 1,300,000 · tungsten ore 1,450,000 · amber 1,600,000 · pearl 1,800,000 · meteorite 2,000,000
// Two new machines on the Deep tab (the Induction Forge and the Fine Bench). Chains of 3 to 4 steps that also need tier 1 and 2 parts:
//   platinum > Induction Forge: ingot > Wire Mill: platinum wire > Fine Bench: sensor (+ processor) > Fine Bench: WEATHER STATION (+ turbine)  15,000
//   tungsten > Induction Forge: ingot > Lathe: drill bit         > Grand Assembler: MINING DRILL (4 bits + electric motor + battery pack)      13,000
//   amber    > Gem Cutter: polished   > Fine Bench: pendant (+ gold wire) > Fine Bench: ROYAL NECKLACE (3 pendants + 2 cut gems)                9,500
//   pearl    > Gem Cutter: polished   > Fine Bench: strand (+ gold wire)  > Loom: PEARL GOWN (3 strands + 1 tapestry)                          10,000
//   meteorite> Arc Furnace: star iron > Induction Forge: star steel (+ tungsten ingot) > Fine Bench: GREAT TELESCOPE (+ laser + telescope)     16,000
// Every end product stays below the Ignonite Core's 20,000. EVERY NUMBER HERE IS A FIRST GUESS; all are in specs/cog-deep.md.
// New recipes are ADDED at the end of the machines' lists (b.rc keeps its number). The Deep tab lock is cog-deep1.js's (CX.deep1.open).
// Saves: nothing new. A deposit is one more [x, y, kind] in G.dep (per level, already in PM); the machines are ordinary buildings.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(); if (!k0 || !k0.BD || !k0.IT || !CX.deep1 || !CX.deep2) return;
  const INK = '#121313';
  const RAW = [['platinum_ore', 1300000], ['tungsten_ore', 1450000], ['amber', 1600000], ['pearl', 1800000], ['meteorite', 2000000]];
  const IT3 = {
    platinum_ore:{n:'Platinum Ore', v:35, c:'#c8ccd8'}, tungsten_ore:{n:'Tungsten Ore', v:40, c:'#5a5e66'}, amber:{n:'Amber', v:45, c:'#e8962a'}, pearl:{n:'Pearl', v:50, c:'#f4eee4'}, meteorite:{n:'Meteorite', v:60, c:'#4a4248'},
    plat_ingot:{n:'Platinum Ingot', v:1000, c:'#dfe2ea'}, plat_wire:{n:'Platinum Wire', v:550, c:'#e4e8f0'}, sensor:{n:'Sensor', v:5000, c:'#3a6a8a'}, weather_station:{n:'Weather Station', v:15000, c:'#c8a060'},
    tung_ingot:{n:'Tungsten Ingot', v:1200, c:'#6a6e78'}, drill_bit:{n:'Drill Bit', v:1500, c:'#8a8e98'}, mining_drill:{n:'Mining Drill', v:13000, c:'#d8a030'},
    polished_amber:{n:'Polished Amber', v:700, c:'#f0a030'}, amber_pendant:{n:'Amber Pendant', v:2400, c:'#e8962a'}, necklace:{n:'Royal Necklace', v:9500, c:'#f0c040'},
    polished_pearl:{n:'Polished Pearl', v:550, c:'#fbf6ee'}, pearl_strand:{n:'Pearl Strand', v:2600, c:'#f4eee4'}, pearl_gown:{n:'Pearl Gown', v:10000, c:'#7a5a9a'},
    star_iron:{n:'Star Iron', v:900, c:'#5a5260'}, star_steel:{n:'Star Steel', v:3600, c:'#6a6aa0'}, great_telescope:{n:'Great Telescope', v:16000, c:'#6a4a8a'}};
  Object.assign(k0.IT, IT3);
  const BD3 = {
    indf:{n:'Induction Forge', cost:150000, grp:'deep', col:'#5a3a4a', d:'Melts hard metals with magnets: 3 platinum ore into a platinum ingot, 3 tungsten ore and coal into a tungsten ingot, 2 star iron and a tungsten ingot into star steel. Uses a great deal of power.',
      rec:[{in:{platinum_ore:3}, out:{plat_ingot:1}, t:6}, {in:{tungsten_ore:3, coal:1}, out:{tung_ingot:1}, t:8}, {in:{star_iron:2, tung_ingot:1}, out:{star_steel:1}, t:10}]},
    fineb:{n:'Fine Bench', cost:100000, grp:'deep', col:'#7a6a50', d:'Careful small work: sensors, weather stations, amber pendants, pearl strands, royal necklaces and the great telescope.',
      rec:[{in:{plat_wire:3, processor:1}, out:{sensor:1}, t:8}, {in:{sensor:2, turbine:1}, out:{weather_station:1}, t:15}, {in:{polished_amber:2, gold_wire:2}, out:{amber_pendant:1}, t:6},
        {in:{polished_pearl:4, gold_wire:1}, out:{pearl_strand:1}, t:6}, {in:{amber_pendant:3, cut_gem:2}, out:{necklace:1}, t:12}, {in:{star_steel:2, laser:1, telescope:1}, out:{great_telescope:1}, t:16}]}};
  Object.assign(k0.BD, BD3);
  { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, ...Object.keys(BD3).filter(t => !k0.TOOLS.includes(t))); }
  if (CX.PW) Object.assign(CX.PW, {indf:30, fineb:12});
  const ADD = {wire:{in:{plat_ingot:1}, out:{plat_wire:2}, t:2}, lathe:{in:{tung_ingot:1}, out:{drill_bit:1}, t:4}, grand:{in:{drill_bit:4, motor:1, battery_pack:1}, out:{mining_drill:1}, t:14},
    gemcut:[{in:{amber:2}, out:{polished_amber:1}, t:4}, {in:{pearl:2}, out:{polished_pearl:1}, t:4}], loom:{in:{pearl_strand:3, tapestry:1}, out:{pearl_gown:1}, t:12},
    arcf:{in:{meteorite:2}, out:{star_iron:1}, t:6}};
  for (const [t, r] of Object.entries(ADD)) { const b = k0.BD[t]; if (!b || !b.rec) continue; for (const x of [].concat(r)) if (!b.rec.some(q => Object.keys(q.out)[0] == Object.keys(x.out)[0])) b.rec.push(x); }
  if (CX.DEP) for (const d of RAW) if (!CX.DEP.some(e => e[0] == d[0])) CX.DEP.push(d.slice());
  CX.rawNote = CX.rawNote || {};
  for (const [q, p] of RAW) CX.rawNote[q] = 'Only from a ' + IT3[q].n.toLowerCase() + ' deposit: buy one in Deposits at the top (' + p.toLocaleString('en-US') + ' coins), place it on your land and put a Gatherer on it.';
  { const o1 = CX.deep1.open; CX.deep1.open = () => o1() || ((K().G || {}).dep || []).some(d => RAW.some(r => r[0] == d[2])); }
  const lk0 = CX.locked; CX.locked = t => { const w = lk0 ? lk0(t) : ''; if (w || !BD3[t]) return w; return CX.deep1.open() ? '' : 'The Deep machines come once you have earned 250,000 coins or placed a Deep deposit'; };
  // ---------- drawn art: bold even black outline with round ends, flat warm colours, light from the top left ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (!IT3[q]) return art0 ? art0(q, x, y, s, c) : false; const g = K().g, lw = Math.max(1, s*.17);
    const ink = (w) => { g.strokeStyle = INK; g.lineWidth = w || lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    const P = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.closePath(); };
    const F = (col, w) => { g.fillStyle = col; g.fill(); ink(w); }, O = (a, b, r) => { g.beginPath(); g.arc(x + a*s, y + b*s, r*s, 0, TAU); };
    const Ln = (pts, col, w) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.strokeStyle = col; g.lineWidth = Math.max(1, s*(w || .14)); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    const R = (a, b, w, h, col) => { P([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]); F(col); };
    const rock = (col) => { P([[-1, .35], [-.5, -.75], [.5, -.65], [1, .3], [.1, .85]]); F(col); };
    const ingot = (col, hi) => { P([[-1, .45], [-.65, -.4], [.65, -.4], [1, .45]]); F(col); P([[-.65, -.4], [.65, -.4], [.5, -.15], [-.5, -.15]]); g.fillStyle = hi; g.fill(); ink(Math.max(1, s*.1)); };
    const bead = (a, b, r, col) => { O(a, b, r); F(col, Math.max(1, s*.1)); O(a - r*.35, b - r*.35, r*.3); g.fillStyle = '#ffffff'; g.fill(); };
    switch (q) {
      case 'platinum_ore': rock('#7a7e88'); for (const [a, b] of [[-.4, -.1], [.25, .2], [.2, -.35]]) { P([[a - .18, b], [a, b - .18], [a + .18, b], [a, b + .18]]); F(c, Math.max(1, s*.08)); } return true;
      case 'tungsten_ore': rock(c); Ln([[-.6, .1], [.6, -.1]], '#a8acb8', .18); Ln([[-.3, .45], [.4, .3]], '#a8acb8', .14); return true;
      case 'amber': P([[-.85, .1], [-.4, -.75], [.5, -.6], [.9, .2], [.2, .85]]); F(c); O(-.1, .05, .2); g.fillStyle = '#7a4a1a'; g.fill(); Ln([[-.45, -.4], [-.1, -.5]], '#ffe0a0', .14); return true;
      case 'pearl': P([[-1, .4], [-.3, -.4], [.6, -.5], [1, .3], [0, .7]]); F('#9a8a9a'); P([[-.7, .3], [0, -.15], [.7, .25], [0, .5]]); g.fillStyle = '#d8c8d8'; g.fill(); bead(0, .05, .32, c); return true;
      case 'meteorite': P([[-.95, .2], [-.6, -.6], [.1, -.85], [.8, -.4], [.95, .3], [.3, .85], [-.5, .75]]); F(c); for (const [a, b, r] of [[-.35, -.2, .18], [.3, .1, .22], [-.1, .45, .12]]) { O(a, b, r); g.fillStyle = '#2e282e'; g.fill(); } Ln([[.4, -.5], [.6, -.3]], '#b8a8c8', .12); return true;
      case 'plat_ingot': ingot(c, '#ffffff'); return true;
      case 'tung_ingot': ingot(c, '#9a9eaa'); return true;
      case 'star_iron': ingot(c, '#8a7a9a'); for (const [a, b] of [[-.3, .15], [.3, .2]]) { O(a, b, .07); g.fillStyle = '#e8d8ff'; g.fill(); } return true;
      case 'plat_wire': g.beginPath(); g.ellipse(x, y, s*.75, s*.55, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = Math.max(3, s*.42); g.stroke(); g.strokeStyle = c; g.lineWidth = Math.max(1.5, s*.2); g.stroke(); Ln([[.6, .3], [1, .7]], INK, .3); Ln([[.6, .3], [1, .7]], c, .14); return true;
      case 'sensor': R(-.7, -.4, 1.4, 1.1, c); O(0, .15, .3); F('#a8e0f0'); Ln([[0, -.4], [0, -.85]], INK, .14); O(0, -.9, .12); F('#e83a4a', Math.max(1, s*.08)); return true;
      case 'weather_station': Ln([[0, .95], [0, -.4]], INK, .3); Ln([[0, .95], [0, -.4]], '#8a8e98', .14); for (const a of [0, TAU/3, 2*TAU/3]) { const ex = Math.cos(a)*.6, ey = -.55 + Math.sin(a)*.22; Ln([[0, -.55], [ex, ey]], INK, .12); O(ex, ey, .17); F(c, Math.max(1, s*.08)); }
        R(-.45, .1, .9, .5, '#e8e0c8'); Ln([[-.25, .35], [.25, .35]], '#3a6a8a', .12); return true;
      case 'drill_bit': P([[-.25, -.9], [.25, -.9], [.25, .3], [0, .95], [-.25, .3]]); F(c); for (const b of [-.55, -.2, .15]) Ln([[-.22, b + .15], [.22, b - .05]], '#c8ccd4', .1); return true;
      case 'mining_drill': R(-.9, -.65, 1, .9, c); R(-.75, -.45, .7, .5, '#3a3c44'); P([[.1, -.35], [.55, -.35], [1, -.1], [.55, .15], [.1, .15]]); F('#8a8e98'); for (const a of [-.7, -.15]) { const r = .2; O(a, .5, r); F('#2e2e32'); } Ln([[-.95, .3], [.15, .3]], INK, .14); return true;
      case 'polished_amber': g.beginPath(); g.ellipse(x, y, s*.85, s*.65, 0, 0, TAU); F(c); O(.1, .1, .18); g.fillStyle = '#8a5a1a'; g.fill(); Ln([[-.5, -.25], [-.15, -.45]], '#ffe8b8', .16); return true;
      case 'amber_pendant': Ln([[-.8, -.95], [0, -.2], [.8, -.95]], INK, .22); Ln([[-.8, -.95], [0, -.2], [.8, -.95]], '#f2c84a', .1); g.beginPath(); g.ellipse(x, y + s*.3, s*.45, s*.55, 0, 0, TAU); F(c); Ln([[-.18, .05], [.0, -.05]], '#ffe8b8', .14); return true;
      case 'necklace': g.beginPath(); g.arc(x, y - s*.35, s*.75, .15*Math.PI, .85*Math.PI); g.strokeStyle = INK; g.lineWidth = Math.max(3, s*.3); g.stroke(); g.strokeStyle = c; g.lineWidth = Math.max(1.5, s*.14); g.stroke();
        for (const a of [.3, .7]) { const px = Math.cos(a*Math.PI)*.75, py = -.35 + Math.sin(a*Math.PI)*.75; bead(px, py, .17, '#e8962a'); } P([[-.25, .35], [0, .1], [.25, .35], [0, .75]]); F('#3ab89a'); return true;
      case 'polished_pearl': bead(0, 0, .8, c); return true;
      case 'pearl_strand': for (let i = 0; i < 5; i++) { const a = Math.PI*(.1 + i*.2); bead(Math.cos(a)*.75, -.3 + Math.sin(a)*.75, .2, c); } return true;
      case 'pearl_gown': P([[-.3, -.9], [.3, -.9], [.4, -.3], [.95, .9], [-.95, .9], [-.4, -.3]]); F(c); Ln([[-.4, -.3], [.4, -.3]], INK, .1); for (const [a, b] of [[-.4, .4], [0, .55], [.4, .4], [-.15, .1], [.2, .1]]) { O(a, b, .08); g.fillStyle = '#fbf6ee'; g.fill(); } return true;
      case 'star_steel': R(-.95, -.3, 1.9, .6, c); P([[0, -.2], [.06, -.06], [.2, 0], [.06, .06], [0, .2], [-.06, .06], [-.2, 0], [-.06, -.06]]); g.fillStyle = '#f0e8ff'; g.fill(); Ln([[-.7, -.15], [-.35, -.15]], '#b8b8e8', .1); return true;
      default: /* great telescope */ Ln([[-.4, .95], [0, .2], [.4, .95]], INK, .16); { const pts = [[-.9, .25], [.7, -.65]]; Ln(pts, INK, .62); Ln(pts, c, .44); } Ln([[.45, -.48], [.8, -.72]], INK, .7); Ln([[.45, -.48], [.8, -.72]], '#c8a060', .5); O(-.15, -.18, .1); g.fillStyle = '#f0e8ff'; g.fill(); return true;
    } };
  const mach0 = CX.machArt; CX.machArt = (b, cx, cy, busy, t) => { if (!BD3[b.t]) return mach0 ? mach0(b, cx, cy, busy, t) : false; const kk = K(), g = kk.g, ts = kk.ts, lw = Math.max(1.5, ts*.05);
    const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    if (b.t == 'indf') { const p = busy ? .5 + .5*Math.sin(t*6) : 0;   /* a pot inside a copper coil; the pot glows while it works */
      kk.rr(cx - ts*.14, cy - ts*.2, ts*.28, ts*.4, ts*.06); g.fillStyle = busy ? 'rgb(' + Math.round(200 + 55*p) + ',' + Math.round(90 + 60*p) + ',40)' : '#6a4a3a'; g.fill(); ink();
      for (let i = 0; i < 4; i++) { const yy = cy - ts*.15 + i*ts*.1; g.beginPath(); g.ellipse(cx, yy, ts*.22, ts*.04, 0, 0, Math.PI); g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.07); g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#d0884a'; g.lineWidth = Math.max(1.5, ts*.035); g.stroke(); } return true; }
    { const a = busy ? Math.sin(t*4)*.3 : 0;   /* the Fine Bench: a small table, a lamp on an arm and a magnifying glass */
      kk.rr(cx - ts*.26, cy + ts*.02, ts*.52, ts*.1, ts*.03); g.fillStyle = '#c8a070'; g.fill(); ink();
      g.beginPath(); g.moveTo(cx - ts*.18, cy + ts*.02); g.lineTo(cx - ts*.18, cy - ts*.2); g.lineTo(cx + ts*.02, cy - ts*.28); g.strokeStyle = INK; g.lineWidth = Math.max(2.5, ts*.06); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
      g.beginPath(); g.arc(cx + ts*.06, cy - ts*.24, ts*.06, 0, TAU); g.fillStyle = busy ? '#ffe08a' : '#d8c8a0'; g.fill(); ink();
      const mx = cx + ts*.12 + Math.cos(a)*ts*.04, my = cy - ts*.06; g.beginPath(); g.arc(mx, my, ts*.08, 0, TAU); g.fillStyle = '#cfe2ec'; g.fill(); ink(); g.beginPath(); g.moveTo(mx + ts*.06, my + ts*.06); g.lineTo(mx + ts*.13, my + ts*.12); g.strokeStyle = INK; g.lineWidth = Math.max(2.5, ts*.06); g.stroke(); return true; } };
  CX.deep3 = {RAW, IT:IT3, BD:BD3, ADD,
    CHAINS:[['platinum_ore', 'plat_ingot', 'plat_wire', 'sensor', 'weather_station'], ['tungsten_ore', 'tung_ingot', 'drill_bit', 'mining_drill'], ['amber', 'polished_amber', 'amber_pendant', 'necklace'], ['pearl', 'polished_pearl', 'pearl_strand', 'pearl_gown'], ['meteorite', 'star_iron', 'star_steel', 'great_telescope']]};
})();
