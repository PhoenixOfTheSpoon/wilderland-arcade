// Wilderland Arcade · COG HOLLOW · DEEP DEPOSITS, TIER 4 (cog-deep4.js, 35t). Stage D0d of specs/cog-roadmap.md (Jonah, Dec 16: "GO").
// Jonah: "if they cost more than ignonite they have to sell for more than ignonite and be part of processes that make it worth SO MUCH and complicated stuff".
// Five raw things that come ONLY from a bought deposit (Deposits panel, 3,000,000 to 10,000,000 coins, all MORE than Ignonite's 2,500,000):
//   aurorite 3,000,000 · sunstone 4,000,000 · stormquartz 5,500,000 · frostcore 7,500,000 · celestium 10,000,000
// Two new machines on the Deep tab (the Aether Crucible and the Master Assembler). Chains of 4 to 5 steps that need parts from tiers 1 to 3 and Ignonite:
//   aurorite    > Aether Crucible: aurora ingot > Wire Mill: aurora wire > Fine Bench: light core (+ sensor) > Master: AURORA LIGHTHOUSE (+ Ignonite Core + weather station)  80,000
//   sunstone    > Gem Cutter: cut sunstone > Aether Crucible: sun crystal (+ Ignonite ingot) > Glassworks: solar lens (+ lenses) > Fine Bench: solar panel (+ processor)
//                 > Master: SUN GLIDER (3 panels + 2 battery packs + aluminium frame)                                                                                   150,000
//   stormquartz > Aether Crucible: charged quartz > Circuit Bench: storm chip (+ microchip + platinum wire) > Fine Bench: storm brain (+ processor)
//                 > Master: CLOCKWORK GUARDIAN (2 brains + automaton + 2 battery packs)                                                                                   75,000
//   frostcore   > Induction Forge: frost crystal > Lathe: frost rods > Arc Furnace: cryo coil (+ star steel) > Assembler: cryo engine (+ turbine + sensor)
//                 > Master: ICE BREAKER (3 engines + Ignonite Core + 2 processors)                                                                                       180,000
//   celestium   > Aether Crucible: celestial ingot (+ Ignonite filament) > Induction Forge: celestial alloy (+ star steel) > Gear Press: celestial gears
//                 > Grand Assembler: star engine (+ Ignonite Core) > Master: CELESTIAL ORRERY (2 engines + great telescope + weather station)                           250,000
// EVERY NUMBER HERE IS A FIRST GUESS (Jonah set only the ranges); all of them are written down in specs/cog-deep.md.
// New recipes are ADDED at the end of the machines' lists (b.rc keeps its number). The Deep tab lock is cog-deep1.js's (CX.deep1.open).
// Saves: nothing new. A deposit is one more [x, y, kind] in G.dep (per level, already in PM); the machines are ordinary buildings.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(); if (!k0 || !k0.BD || !k0.IT || !CX.deep1 || !CX.deep3 || !CX.ign) return;
  const INK = '#121313';
  const RAW = [['aurorite', 3000000], ['sunstone', 4000000], ['stormquartz', 5500000], ['frostcore', 7500000], ['celestium', 10000000]];
  const IT4 = {
    aurorite:{n:'Aurorite', v:80, c:'#5ac8a0'}, sunstone:{n:'Sunstone', v:100, c:'#f0a030'}, stormquartz:{n:'Stormquartz', v:130, c:'#7a8ad8'}, frostcore:{n:'Frostcore', v:170, c:'#a8e0f0'}, celestium:{n:'Celestium', v:220, c:'#b08ae0'},
    aurora_ingot:{n:'Aurora Ingot', v:4000, c:'#6ad0a8'}, aurora_wire:{n:'Aurora Wire', v:2200, c:'#7ad8b0'}, light_core:{n:'Light Core', v:16000, c:'#8ae8c0'}, lighthouse:{n:'Aurora Lighthouse', v:80000, c:'#e8e0c8'},
    cut_sunstone:{n:'Cut Sunstone', v:2500, c:'#f4b040'}, sun_crystal:{n:'Sun Crystal', v:7500, c:'#ffc84a'}, solar_lens:{n:'Solar Lens', v:9000, c:'#ffe08a'}, solar_panel:{n:'Solar Panel', v:42000, c:'#3a5a8a'}, sun_glider:{n:'Sun Glider', v:150000, c:'#e8c060'},
    charged_quartz:{n:'Charged Quartz', v:6000, c:'#8a9ae8'}, storm_chip:{n:'Storm Chip', v:9500, c:'#2e3048'}, storm_brain:{n:'Storm Brain', v:24000, c:'#6a7ad0'}, guardian:{n:'Clockwork Guardian', v:75000, c:'#c8903a'},
    frost_crystal:{n:'Frost Crystal', v:7000, c:'#b8ecf8'}, frost_rod:{n:'Frost Rod', v:4000, c:'#c8f0fa'}, cryo_coil:{n:'Cryo Coil', v:13000, c:'#5ab0d8'}, cryo_engine:{n:'Cryo Engine', v:40000, c:'#4a8ab8'}, ice_breaker:{n:'Ice Breaker', v:180000, c:'#c8503a'},
    cel_ingot:{n:'Celestial Ingot', v:12000, c:'#c09aec'}, cel_alloy:{n:'Celestial Alloy', v:30000, c:'#9a7ad0'}, cel_gear:{n:'Celestial Gear', v:8500, c:'#b896e8'}, star_engine:{n:'Star Engine', v:80000, c:'#5a4a8a'}, orrery:{n:'Celestial Orrery', v:250000, c:'#e0b84a'}};
  Object.assign(k0.IT, IT4);
  const BD4 = {
    aethc:{n:'Aether Crucible', cost:400000, grp:'deep', col:'#4a3a6a', d:'Melts the deepest stones: aurorite, cut sunstone with an Ignonite ingot, stormquartz, and celestium with Ignonite filament. Uses a huge amount of power.',
      rec:[{in:{aurorite:3}, out:{aurora_ingot:1}, t:8}, {in:{cut_sunstone:2, ignonite_ingot:1}, out:{sun_crystal:1}, t:10}, {in:{stormquartz:4}, out:{charged_quartz:1}, t:8}, {in:{celestium:3, ignonite_filament:1}, out:{cel_ingot:1}, t:10}]},
    master:{n:'Master Assembler', cost:750000, grp:'deep', col:'#6a5a3a', d:'Builds the greatest things in the Hollow: the Aurora Lighthouse, the Sun Glider, the Clockwork Guardian, the Ice Breaker and the Celestial Orrery.',
      rec:[{in:{light_core:2, ignonite_core:1, weather_station:1}, out:{lighthouse:1}, t:20}, {in:{solar_panel:3, battery_pack:2, alu_frame:1}, out:{sun_glider:1}, t:24}, {in:{storm_brain:2, automaton:1, battery_pack:2}, out:{guardian:1}, t:20},
        {in:{cryo_engine:3, ignonite_core:1, processor:2}, out:{ice_breaker:1}, t:28}, {in:{star_engine:2, great_telescope:1, weather_station:1}, out:{orrery:1}, t:30}]}};
  Object.assign(k0.BD, BD4);
  { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, ...Object.keys(BD4).filter(t => !k0.TOOLS.includes(t))); }
  if (CX.PW) Object.assign(CX.PW, {aethc:40, master:50});
  const ADD = {gemcut:{in:{sunstone:2}, out:{cut_sunstone:1}, t:6}, wire:{in:{aurora_ingot:1}, out:{aurora_wire:2}, t:3},
    fineb:[{in:{aurora_wire:4, sensor:1}, out:{light_core:1}, t:12}, {in:{solar_lens:4, processor:1}, out:{solar_panel:1}, t:14}, {in:{storm_chip:2, processor:1}, out:{storm_brain:1}, t:12}],
    glass:{in:{sun_crystal:1, lens:2}, out:{solar_lens:1}, t:6}, circuit:{in:{charged_quartz:1, microchip:1, plat_wire:2}, out:{storm_chip:1}, t:8},
    indf:[{in:{frostcore:3, water:1}, out:{frost_crystal:1}, t:8}, {in:{cel_ingot:2, star_steel:1}, out:{cel_alloy:1}, t:14}], lathe:{in:{frost_crystal:1}, out:{frost_rod:2}, t:4},
    arcf:{in:{frost_rod:2, star_steel:1}, out:{cryo_coil:1}, t:10}, asm:{in:{cryo_coil:2, turbine:1, sensor:1}, out:{cryo_engine:1}, t:14},
    press:{in:{cel_alloy:1}, out:{cel_gear:4}, t:6}, grand:{in:{cel_gear:6, ignonite_core:1}, out:{star_engine:1}, t:16}};
  for (const [t, r] of Object.entries(ADD)) { const b = k0.BD[t]; if (!b || !b.rec) continue; for (const x of [].concat(r)) if (!b.rec.some(q => Object.keys(q.out)[0] == Object.keys(x.out)[0])) b.rec.push(x); }
  if (CX.DEP) for (const d of RAW) if (!CX.DEP.some(e => e[0] == d[0])) CX.DEP.push(d.slice());
  CX.rawNote = CX.rawNote || {};
  for (const [q, p] of RAW) CX.rawNote[q] = 'Only from a ' + IT4[q].n.toLowerCase() + ' deposit: buy one in Deposits at the top (' + p.toLocaleString('en-US') + ' coins), place it on your land and put a Gatherer on it.';
  { const o1 = CX.deep1.open; CX.deep1.open = () => o1() || ((K().G || {}).dep || []).some(d => RAW.some(r => r[0] == d[2])); }
  const lk0 = CX.locked; CX.locked = t => { const w = lk0 ? lk0(t) : ''; if (w || !BD4[t]) return w; return CX.deep1.open() ? '' : 'The Deep machines come once you have earned 250,000 coins or placed a Deep deposit'; };
  // ---------- drawn art: bold even black outline with round ends, flat warm colours, light from the top left ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (!IT4[q]) return art0 ? art0(q, x, y, s, c) : false; const g = K().g, lw = Math.max(1, s*.17);
    const ink = (w) => { g.strokeStyle = INK; g.lineWidth = w || lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    const P = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.closePath(); };
    const F = (col, w) => { g.fillStyle = col; g.fill(); ink(w); }, O = (a, b, r) => { g.beginPath(); g.arc(x + a*s, y + b*s, r*s, 0, TAU); };
    const Ln = (pts, col, w) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.strokeStyle = col; g.lineWidth = Math.max(1, s*(w || .14)); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    const L2 = (pts, col, w) => { Ln(pts, INK, w + .16); Ln(pts, col, w); };
    const R = (a, b, w, h, col) => { P([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]); F(col); };
    const rock = (col) => { P([[-1, .35], [-.5, -.75], [.5, -.65], [1, .3], [.1, .85]]); F(col); };
    const ingot = (col, hi) => { P([[-1, .45], [-.65, -.4], [.65, -.4], [1, .45]]); F(col); P([[-.65, -.4], [.65, -.4], [.5, -.15], [-.5, -.15]]); g.fillStyle = hi; g.fill(); ink(Math.max(1, s*.1)); };
    const crystal = (a, b, h, w, col) => { P([[a - w, b], [a - w, b - h + w], [a, b - h], [a + w, b - h + w], [a + w, b]]); F(col); Ln([[a, b - h + .12], [a, b - .1]], '#ffffff', .09); };
    const star = (a, b, r, col) => { g.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI/2 + i*Math.PI/5, rr = i % 2 ? r*.45 : r; g.lineTo(x + (a + Math.cos(an)*rr)*s, y + (b + Math.sin(an)*rr)*s); } g.closePath(); F(col, Math.max(1, s*.09)); };
    const gear = (a, b, r, col) => { g.beginPath(); for (let i = 0; i < 16; i++) { const an = i*TAU/16, rr = i % 2 ? r*.78 : r; g.lineTo(x + (a + Math.cos(an)*rr)*s, y + (b + Math.sin(an)*rr)*s); } g.closePath(); F(col); O(a, b, r*.3); F('#f4e4c1', Math.max(1, s*.08)); };
    switch (q) {
      case 'aurorite': rock('#3a4a52'); Ln([[-.6, .1], [-.2, -.25], [.2, .05], [.6, -.3]], c, .2); Ln([[-.4, .45], [.3, .3]], '#8ae8ff', .14); return true;
      case 'sunstone': rock('#8a5a3a'); star(0, 0, .45, c); return true;
      case 'stormquartz': crystal(-.4, .8, .95, .3, c); crystal(.4, .8, .8, .3, c); crystal(0, .85, 1.35, .36, '#9aa8f0'); Ln([[-.1, -.2], [.12, .05], [-.05, .15], [.15, .45]], '#fff08a', .12); return true;
      case 'frostcore': g.beginPath(); for (let i = 0; i < 6; i++) { const an = i*TAU/6 + TAU/12; g.lineTo(x + Math.cos(an)*s*.95, y + Math.sin(an)*s*.95); } g.closePath(); F(c); for (let i = 0; i < 3; i++) { const an = i*Math.PI/3; Ln([[Math.cos(an)*-.55, Math.sin(an)*-.55], [Math.cos(an)*.55, Math.sin(an)*.55]], '#ffffff', .12); } return true;
      case 'celestium': O(0, 0, .9); F('#2e2848'); for (const [a, b, r] of [[-.3, -.25, .22], [.35, .1, .16], [-.05, .4, .12], [.3, -.45, .1]]) star(a, b, r, c); return true;
      case 'aurora_ingot': ingot(c, '#c8fff0'); return true;
      case 'cel_ingot': ingot(c, '#f0e4ff'); return true;
      case 'aurora_wire': g.beginPath(); g.ellipse(x, y, s*.75, s*.55, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = Math.max(3, s*.42); g.stroke(); g.strokeStyle = c; g.lineWidth = Math.max(1.5, s*.2); g.stroke(); L2([[.6, .3], [1, .7]], c, .14); return true;
      case 'light_core': O(0, 0, .85); F('#2e3a3a'); O(0, 0, .55); F(c); O(-.12, -.12, .22); g.fillStyle = '#ffffff'; g.fill(); for (let i = 0; i < 4; i++) { const an = i*TAU/4 + TAU/8; Ln([[Math.cos(an)*.62, Math.sin(an)*.62], [Math.cos(an)*.8, Math.sin(an)*.8]], '#8ae8c0', .1); } return true;
      case 'lighthouse': P([[-.4, .95], [-.25, -.45], [.25, -.45], [.4, .95]]); F(c); P([[-.36, .5], [-.32, .25], [.32, .25], [.36, .5]]); g.fillStyle = '#c8503a'; g.fill(); ink(Math.max(1, s*.08)); R(-.3, -.75, .6, .3, '#8ae8c0'); P([[-.38, -.75], [0, -1], [.38, -.75]]); F('#c8503a');
        Ln([[.35, -.6], [.95, -.85]], '#8ae8c0', .12); Ln([[-.35, -.6], [-.95, -.85]], '#8ae8c0', .12); return true;
      case 'cut_sunstone': P([[-.9, -.25], [-.45, -.85], [.45, -.85], [.9, -.25], [0, .9]]); F(c); Ln([[-.9, -.25], [.9, -.25]], INK, .08); Ln([[-.45, -.85], [-.2, -.25], [0, .9]], INK, .06); Ln([[.45, -.85], [.2, -.25], [0, .9]], INK, .06); return true;
      case 'sun_crystal': crystal(0, .9, 1.85, .45, c); star(0, .1, .25, '#fff4c8'); return true;
      case 'solar_lens': O(0, 0, .85); F(c); O(0, 0, .55); g.fillStyle = '#fff4c8'; g.fill(); ink(Math.max(1, s*.08)); Ln([[-.3, -.2], [-.05, -.4]], '#ffffff', .14); return true;
      case 'solar_panel': P([[-.95, .55], [-.6, -.65], [.95, -.65], [.6, .55]]); F(c); for (const a of [-.25, .2]) Ln([[a - .2, .5], [a + .15, -.6]], '#8ab0e0', .08); Ln([[-.78, -.05], [.78, -.05]], '#8ab0e0', .08); Ln([[0, .55], [0, .95]], INK, .18); return true;
      case 'sun_glider': P([[-1, .1], [0, -.45], [1, .1], [0, -.1]]); F('#3a5a8a'); P([[-.25, -.05], [.35, -.05], [.45, .3], [-.35, .3]]); F(c); O(.1, .1, .1); g.fillStyle = '#8ab0e0'; g.fill(); Ln([[-.35, .3], [-.55, .6]], INK, .12); Ln([[.45, .3], [.6, .6]], INK, .12); star(0, -.75, .2, '#ffc84a'); return true;
      case 'charged_quartz': crystal(0, .9, 1.8, .45, c); Ln([[-.15, -.5], [.1, -.15], [-.1, 0], [.15, .4]], '#fff08a', .14); return true;
      case 'storm_chip': for (const b of [-.5, -.17, .17, .5]) { L2([[-1, b], [1, b]], '#e4e8f0', .12); } R(-.68, -.75, 1.36, 1.5, c); Ln([[-.1, -.45], [.15, -.05], [-.1, .05], [.12, .45]], '#fff08a', .14); return true;
      case 'storm_brain': g.beginPath(); g.ellipse(x, y, s*.9, s*.7, 0, 0, TAU); F(c); Ln([[0, -.7], [0, .7]], INK, .1); for (const a of [-.5, .5]) { Ln([[a - .2, -.3], [a + .15, -.1], [a - .15, .15], [a + .2, .35]], '#c8d0ff', .1); } O(0, -.8, .12); F('#fff08a', Math.max(1, s*.08)); return true;
      case 'guardian': R(-.45, -.25, .9, .9, c); R(-.35, -.85, .7, .55, '#d8a85a'); for (const a of [-.15, .15]) { O(a, -.6, .08); g.fillStyle = '#5ac8a0'; g.fill(); } L2([[-.45, -.1], [-.85, .35]], '#a8783a', .14); L2([[.45, -.1], [.85, .35]], '#a8783a', .14); L2([[-.25, .65], [-.25, .95]], '#a8783a', .14); L2([[.25, .65], [.25, .95]], '#a8783a', .14); gear(0, .2, .25, '#e8c060'); return true;
      case 'frost_crystal': crystal(-.35, .85, 1.2, .3, c); crystal(.35, .85, 1.0, .3, c); crystal(0, .9, 1.7, .36, '#d8f6ff'); return true;
      case 'frost_rod': for (const b of [-.35, .05, .45]) L2([[-.9, b], [.9, b - .3]], c, .18); return true;
      case 'cryo_coil': R(-.25, -.95, .5, 1.9, '#3a4a5a'); for (let i = 0; i < 5; i++) { const b = -.7 + i*.35; g.beginPath(); g.ellipse(x, y + b*s, s*.6, s*.14, 0, 0, Math.PI); g.strokeStyle = INK; g.lineWidth = Math.max(3, s*.3); g.stroke(); g.strokeStyle = c; g.lineWidth = Math.max(1.5, s*.14); g.stroke(); } return true;
      case 'cryo_engine': R(-.85, -.55, 1.4, 1.1, c); for (const a of [-.55, -.2, .15]) Ln([[a, -.4], [a, .4]], '#a8e0f0', .1); L2([[.55, 0], [1, 0]], '#c8ccd4', .16); R(-.6, .55, 1, .3, '#3a3c44'); return true;
      case 'ice_breaker': P([[-1, -.05], [.75, -.05], [1, -.4], [.85, .55], [-.85, .55]]); F(c); R(-.55, -.55, .7, .5, '#e8e0c8'); R(.0, -.85, .2, .32, '#3a3c44'); Ln([[-.85, .3], [.85, .3]], '#e8e0c8', .1); P([[.75, -.05], [1, -.4], [.95, .1]]); F('#c8ccd4'); return true;
      case 'cel_alloy': R(-.95, -.35, 1.9, .7, c); for (const a of [-.5, 0, .5]) star(a, 0, .14, '#f0e4ff'); return true;
      case 'cel_gear': gear(0, 0, .9, c); return true;
      case 'star_engine': O(0, 0, .9); F(c); gear(0, 0, .55, '#b896e8'); star(0, 0, .22, '#ffe08a'); return true;
      default: /* orrery */ R(-.6, .7, 1.2, .25, '#8a6a3a'); L2([[0, .7], [0, .1]], '#c8a060', .14); g.beginPath(); g.ellipse(x, y, s*.9, s*.32, -.25, 0, TAU); g.strokeStyle = INK; g.lineWidth = Math.max(2, s*.2); g.stroke(); g.strokeStyle = c; g.lineWidth = Math.max(1, s*.09); g.stroke();
        O(0, 0, .3); F('#ffc84a'); O(.82, -.25, .14); F('#5ac8a0', Math.max(1, s*.08)); O(-.75, .22, .12); F('#7a8ad8', Math.max(1, s*.08)); return true;
    } };
  const mach0 = CX.machArt; CX.machArt = (b, cx, cy, busy, t) => { if (!BD4[b.t]) return mach0 ? mach0(b, cx, cy, busy, t) : false; const kk = K(), g = kk.g, ts = kk.ts, lw = Math.max(1.5, ts*.05);
    const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    if (b.t == 'aethc') { const a = busy ? t*2 : 0;   /* a deep bowl with a swirl of pale light over it */
      g.beginPath(); g.moveTo(cx - ts*.27, cy - ts*.05); g.quadraticCurveTo(cx, cy + ts*.42, cx + ts*.27, cy - ts*.05); g.closePath(); g.fillStyle = '#3a2e52'; g.fill(); ink();
      g.beginPath(); g.ellipse(cx, cy - ts*.05, ts*.27, ts*.07, 0, 0, TAU); g.fillStyle = busy ? '#b08ae0' : '#5a4a7a'; g.fill(); ink();
      if (busy) { g.strokeStyle = '#f0e4ff'; g.lineWidth = Math.max(1.5, ts*.035); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i/20, an = a + u*TAU*1.2, r = ts*(.04 + u*.12); const px = cx + Math.cos(an)*r, py = cy - ts*.12 - u*ts*.14 + Math.sin(an)*r*.35; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } return true; }
    { const a = busy ? t*1.5 : 0;   /* the Master Assembler: a big brass frame, two arms and a turning gear */
      kk.rr(cx - ts*.28, cy - ts*.26, ts*.56, ts*.5, ts*.06); g.fillStyle = '#c8a060'; g.fill(); ink();
      g.beginPath(); for (let i = 0; i < 16; i++) { const an = a + i*TAU/16, r = ts*(i % 2 ? .1 : .13); g.lineTo(cx + Math.cos(an)*r, cy + Math.sin(an)*r); } g.closePath(); g.fillStyle = '#e8c060'; g.fill(); ink();
      g.beginPath(); g.arc(cx, cy, ts*.04, 0, TAU); g.fillStyle = INK; g.fill();
      for (const d of [-1, 1]) { const sw = busy ? Math.sin(t*4 + d)*ts*.04 : 0; g.beginPath(); g.moveTo(cx + d*ts*.28, cy - ts*.2); g.lineTo(cx + d*ts*.2 + sw, cy - ts*.3); g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.07); g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#8a8e98'; g.lineWidth = Math.max(1.5, ts*.03); g.stroke(); } return true; } };
  CX.deep4 = {RAW, IT:IT4, BD:BD4, ADD,
    CHAINS:[['aurorite', 'aurora_ingot', 'aurora_wire', 'light_core', 'lighthouse'], ['sunstone', 'cut_sunstone', 'sun_crystal', 'solar_lens', 'solar_panel', 'sun_glider'], ['stormquartz', 'charged_quartz', 'storm_chip', 'storm_brain', 'guardian'],
      ['frostcore', 'frost_crystal', 'frost_rod', 'cryo_coil', 'cryo_engine', 'ice_breaker'], ['celestium', 'cel_ingot', 'cel_alloy', 'cel_gear', 'star_engine', 'orrery']]};
})();
