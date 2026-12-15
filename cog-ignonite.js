// Wilderland Arcade · COG HOLLOW · IGNONITE (cog-ignonite.js, 33n). Stage 0 of specs/cog-roadmap.md (Jonah, Dec 14 15:18).
// A super expensive DEPOSIT (Deposits panel, 2,500,000 coins, removable like the others) is the only place IGNONITE ORE comes from.
// Four machines on the Factory tab take NOTHING but Ignonite things (anything else is refused, it does not pass through):
//   Ignonite Crusher      2 ore            = 1 dust
//   Ignonite Crucible     3 dust           = 1 ingot      (slow, power hungry)
//   Ignonite Drawing Mill 1 ingot          = 2 filament
//   Ignonite Core Forge   4 ingots + 8 filament = 1 IGNONITE CORE, worth 20,000 coins at the dock.
// One core = 8 ingots = 24 dust = 48 ore. Jonah picked the deposit price, the four machines and the core's worth; every other number here
// (machine prices, seconds, power, what ore / dust / ingot / filament sell for) is a FIRST GUESS.
// Saves: nothing new. The deposit is one more [x, y, 'ignonite_ore'] in G.dep (per level, already in PM); the machines are ordinary buildings.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(); if (!k0 || !k0.BD || !k0.IT) return;
  const PRICE = 2500000, ORE = 'ignonite_ore', INK = '#121313', HOT = '#f0642a', GLOW = '#ffd46a', ROCK = '#4a3b3f';
  Object.assign(k0.IT, {
    ignonite_ore:{n:'Ignonite Ore', v:40, c:HOT}, ignonite_dust:{n:'Ignonite Dust', v:100, c:'#f28a3c'}, ignonite_ingot:{n:'Ignonite Ingot', v:400, c:'#e8552a'},
    ignonite_filament:{n:'Ignonite Filament', v:250, c:'#ffb04a'}, ignonite_core:{n:'Ignonite Core', v:20000, c:'#ff7a2a'}});
  const BD3 = {
    ign_crush:{n:'Ignonite Crusher', cost:5000, grp:'adv', col:'#5a4a52', d:'Takes only Ignonite. Crushes 2 Ignonite ore into 1 Ignonite dust.', rec:[{in:{ignonite_ore:2}, out:{ignonite_dust:1}, t:3}]},
    ign_cruc:{n:'Ignonite Crucible', cost:20000, grp:'adv', col:'#6a3a30', d:'Takes only Ignonite. Melts 3 Ignonite dust into 1 Ignonite ingot. Slow, and it uses a lot of power.', rec:[{in:{ignonite_dust:3}, out:{ignonite_ingot:1}, t:12}]},
    ign_draw:{n:'Ignonite Drawing Mill', cost:15000, grp:'adv', col:'#7a5a3a', d:'Takes only Ignonite. Draws 1 Ignonite ingot into 2 Ignonite filament.', rec:[{in:{ignonite_ingot:1}, out:{ignonite_filament:2}, t:4}]},
    ign_core:{n:'Ignonite Core Forge', cost:100000, grp:'adv', col:'#3f3a52', d:'Takes only Ignonite. Forges 4 Ignonite ingots and 8 Ignonite filament into 1 Ignonite Core, worth 20,000 coins.', rec:[{in:{ignonite_ingot:4, ignonite_filament:8}, out:{ignonite_core:1}, t:30}]}};
  Object.assign(k0.BD, BD3);
  { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, ...Object.keys(BD3).filter(t => !k0.TOOLS.includes(t))); }
  if (CX.PW) Object.assign(CX.PW, {ign_crush:8, ign_cruc:20, ign_draw:8, ign_core:30});
  if (CX.DEP && !CX.DEP.some(d => d[0] == ORE)) CX.DEP.push([ORE, PRICE]);
  // the Recipe Book (cog-crafts.js reads CX.rawNote): the ore has no patch until a deposit is bought
  CX.rawNote = CX.rawNote || {}; CX.rawNote[ORE] = 'Only from an Ignonite deposit: buy one in Deposits at the top (2,500,000 coins), place it on your land and put a Gatherer on it.';
  // nothing but Ignonite goes in. A machine holds enough for two rounds (the Core Forge needs 8 filament, more than the usual 6).
  const ac0 = CX.accept; CX.accept = (b, k, from) => { const D = BD3[b.t]; if (!D) return ac0 ? ac0(b, k, from) : null; const r = D.rec[0], need = r.in[k]; if (!need) return false;
    b.inb = b.inb || {}; if ((b.inb[k] || 0) >= 2*need + (CX.buf ? CX.buf(b) : 0)) return false; b.inb[k] = (b.inb[k] || 0) + 1; return true; };
  // ---------- drawn art (bold even black outline with round ends, flat warm colours, ember orange + pale gold as the two accents) ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (q.slice(0, 9) != 'ignonite_') return art0 ? art0(q, x, y, s, c) : false; const g = K().g, lw = Math.max(1, s*.17);
    const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    const poly = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.closePath(); };
    if (q == ORE) { poly([[-1, .35], [-.5, -.75], [.5, -.65], [1, .3], [.1, .85]]); g.fillStyle = ROCK; g.fill(); ink();
      g.strokeStyle = HOT; g.lineWidth = Math.max(1, s*.2); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s*.45, y + s*.2); g.lineTo(x - s*.1, y - s*.2); g.lineTo(x + s*.2, y + s*.15); g.lineTo(x + s*.5, y - s*.2); g.stroke();
      g.fillStyle = GLOW; g.beginPath(); g.arc(x - s*.1, y - s*.2, s*.12, 0, TAU); g.fill(); return true; }
    if (q == 'ignonite_dust') { g.beginPath(); g.moveTo(x - s, y + s*.6); g.quadraticCurveTo(x - s*.3, y - s*.9, x + s*.1, y - s*.55); g.quadraticCurveTo(x + s*.7, y - s*.2, x + s, y + s*.6); g.closePath(); g.fillStyle = c; g.fill(); ink();
      g.fillStyle = GLOW; for (const [a, b] of [[-.35, .1], [.2, -.15], [.4, .25]]) { g.beginPath(); g.arc(x + a*s, y + b*s, s*.11, 0, TAU); g.fill(); } return true; }
    if (q == 'ignonite_ingot') { poly([[-1, .5], [-.65, -.5], [.65, -.5], [1, .5]]); g.fillStyle = c; g.fill(); ink(); g.fillStyle = '#b83a1e'; poly([[-.82, .5], [-.72, .15], [.72, .15], [.82, .5]]); g.fill();
      g.strokeStyle = GLOW; g.lineWidth = Math.max(1, s*.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s*.4, y - s*.2); g.lineTo(x + s*.2, y - s*.2); g.stroke(); return true; }
    if (q == 'ignonite_filament') { const coil = () => { g.beginPath(); for (let i = 0; i <= 24; i++) { const u = i/24, a = u*TAU*2.5; const px = x - s*.8 + u*s*1.6, py = y + Math.sin(a)*s*.55; i ? g.lineTo(px, py) : g.moveTo(px, py); } };
      g.lineCap = 'round'; g.lineJoin = 'round'; coil(); g.strokeStyle = INK; g.lineWidth = Math.max(2.5, s*.5); g.stroke(); coil(); g.strokeStyle = c; g.lineWidth = Math.max(1, s*.22); g.stroke(); return true; }
    // the core: a dark six-sided casing, an ember ring and a pale gold heart
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = i*TAU/6 + TAU/12; g.lineTo(x + Math.cos(a)*s*1.05, y + Math.sin(a)*s*1.05); } g.closePath(); g.fillStyle = '#3a3340'; g.fill(); ink();
    g.fillStyle = c; g.beginPath(); g.arc(x, y, s*.62, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1, s*.12); g.stroke(); g.fillStyle = GLOW; g.beginPath(); g.arc(x - s*.08, y - s*.08, s*.28, 0, TAU); g.fill(); return true; };
  const mach0 = CX.machArt; CX.machArt = (b, cx, cy, busy, t) => { if (!BD3[b.t]) return mach0 ? mach0(b, cx, cy, busy, t) : false; const kk = K(), g = kk.g, ts = kk.ts, lw = Math.max(1.5, ts*.05);
    const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    if (b.t == 'ign_crush') { const a = busy ? t*4 : 0;   /* two toothed rollers turning against each other, ore glow between them */
      for (const [dx, dir] of [[-.13, 1], [.13, -1]]) { g.beginPath(); for (let i = 0; i < 12; i++) { const an = dir*a + i*TAU/12, r = ts*(i % 2 ? .11 : .15); g.lineTo(cx + dx*ts + Math.cos(an)*r, cy + ts*.02 + Math.sin(an)*r); } g.closePath(); g.fillStyle = '#b8b0a8'; g.fill(); ink(); }
      g.fillStyle = busy ? GLOW : HOT; g.beginPath(); g.arc(cx, cy - ts*.2, ts*.05, 0, TAU); g.fill(); ink(); return true; }
    if (b.t == 'ign_cruc') { const f = busy ? Math.sin(t*7)*ts*.012 : 0;   /* a squat pot with a molten top */
      g.beginPath(); g.moveTo(cx - ts*.26, cy - ts*.1); g.lineTo(cx + ts*.26, cy - ts*.1); g.lineTo(cx + ts*.18, cy + ts*.22); g.lineTo(cx - ts*.18, cy + ts*.22); g.closePath(); g.fillStyle = '#3a3036'; g.fill(); ink();
      g.beginPath(); g.ellipse(cx, cy - ts*.1, ts*.26, ts*.09 + f, 0, 0, TAU); g.fillStyle = busy ? HOT : '#8a4a32'; g.fill(); ink(); if (busy) { g.fillStyle = GLOW; g.beginPath(); g.ellipse(cx - ts*.06, cy - ts*.11, ts*.09, ts*.03, 0, 0, TAU); g.fill(); } return true; }
    if (b.t == 'ign_draw') { const a = busy ? t*5 : 0;   /* two spools and the filament drawn between them */
      g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.09); g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - ts*.16, cy - ts*.1); g.lineTo(cx + ts*.16, cy - ts*.1); g.stroke(); g.strokeStyle = '#ffb04a'; g.lineWidth = Math.max(1.5, ts*.04); g.stroke();
      for (const dx of [-.16, .16]) { g.beginPath(); g.arc(cx + dx*ts, cy + ts*.02, ts*.12, 0, TAU); g.fillStyle = '#c8a070'; g.fill(); ink(); g.beginPath(); g.moveTo(cx + dx*ts, cy + ts*.02); g.lineTo(cx + dx*ts + Math.cos(a)*ts*.09, cy + ts*.02 + Math.sin(a)*ts*.09); ink(); } return true; }
    { const p = busy ? .5 + .5*Math.sin(t*5) : 0;   /* the Core Forge: four dark prongs around a ring, the heart pulses while it works */
      g.strokeStyle = INK; g.lineWidth = Math.max(3, ts*.1); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i*TAU/4 + TAU/8; g.moveTo(cx + Math.cos(a)*ts*.16, cy + Math.sin(a)*ts*.16); g.lineTo(cx + Math.cos(a)*ts*.3, cy + Math.sin(a)*ts*.3); } g.stroke();
      g.beginPath(); g.arc(cx, cy, ts*.18, 0, TAU); g.fillStyle = '#2a2630'; g.fill(); ink(); g.beginPath(); g.arc(cx, cy, ts*(.09 + .03*p), 0, TAU); g.fillStyle = busy ? GLOW : HOT; g.fill(); ink(); return true; } };
  CX.ign = {PRICE, ORE, BD:BD3, CHAIN:['ignonite_ore', 'ignonite_dust', 'ignonite_ingot', 'ignonite_filament', 'ignonite_core']};
})();
