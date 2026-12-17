// Wilderland Arcade · COG HOLLOW · THE SUNKEN WORKS, stage C1 (cog-lv-sunken.js, 33w). specs/cog-levels.md, level `sunk`:
//   "Tide floods low tiles every few minutes, 30 s warning; Pumps and Sea Walls; flooded belts pause. New: salt, kelp, rope. Project: The Lighthouse.
//    Bonus everywhere: docks pay 5% more." It opens, free, when Coldiron Pass's Great Hearth is finished (Jonah's choice 2).
// THE TIDE: the LOW tiles are the sand round the water. The tide is out for 3 minutes (the last 30 seconds are the warning), then in for 45 seconds.
//   While it is in, a BELT on a flooded tile stops; nothing else does, and nothing is ever lost or broken. A SEA WALL keeps its own tile and the 8 round
//   it dry; a TIDE PUMP (the spec's "Pump"; named apart from the pipe Pump of 33v) keeps everything within 3 tiles dry and uses 6 power.
//   The tide only moves while you are IN the level with the game open: it starts "out" every time you arrive or load, and it is not saved.
// NEW THINGS: salt and kelp patches (Gatherer), ROPE = 2 kelp in a Wire Mill. Six quests from Nerys Tidewell, the harbour keeper (original).
// SAVED (only added fields): G.lv.q.sunk (quest index); the project uses cog-project.js (G.lv.pj.sunk, G.lv.done.sunk); G.lv.open.sunk.
// Every number here (tide times, prices, reach, power, worths, quest pay, the Lighthouse's four stages) is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(), LVX = CX.lv; if (!k0 || !LVX || !LVX.LV.sunk) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', SAND = 5, OUT = 180, WARN = 30, IN = 45, WALL_R = 1, PUMP_R = 3, PUMP_PW = 6;
  const here = () => LVX.cur() == 'sunk' && !(CX.sub && CX.sub.inside && CX.sub.inside());
  const pjDone = id => !!(CX.proj && CX.proj.done(id));
  // ---------- the level: land, patches, plots ----------
  const EL = [[12, 10.5, 3.2, 1.7], [9, 20, 6, 3], [34, 4.5, 5, 1.7], [43.5, 25.5, 9, 6], [30, 17, 2.5, 1.5]];   // tide pools, the lagoon, the creek and the sea: [x, y, rx, ry]
  const dEl = (x, y) => { let m = 9; for (const [cx, cy, rx, ry] of EL) { const d = Math.hypot((x - cx)/rx, (y - cy)/ry); if (d < m) m = d; } return m; };
  const L = LVX.LV.sunk;
  Object.assign(L, {say:'An old works at the edge of the tide. Salt pans, kelp beds, and sand that goes under water.', rule:'The tide: every few minutes the low sand floods for 45 seconds, and belts on it stop until it goes out. You get a 30 second warning. Sea Walls and Tide Pumps (Move tab) keep the sand near them dry.',
    plots:[['Tide Yard', 0, 'Firm ground round a tide pool: iron, coal, copper, stone, wood, water, salt and kelp.'], ['Creek Bank', 25000, 'A long creek with sand on both sides; iron, coal, tin, salt and kelp.'], ['The Lagoon', 75000, 'A wide lagoon ringed with low sand; kelp, salt, copper, sand, wood and water.'], ['Breakwater', 200000, 'The open sea at the corner; stone, coal, oil, silver, iron, salt and kelp.']],
    nodes:[[3, 2, 'iron_ore'], [4, 2, 'iron_ore'], [3, 3, 'iron_ore'], [9, 1, 'coal'], [10, 1, 'coal'], [2, 8, 'copper_ore'], [3, 8, 'copper_ore'], [16, 2, 'stone'], [17, 2, 'stone'], [0, 5, 'wood'], [0, 6, 'wood'], [6, 6, 'water'], [7, 6, 'water'], [8, 10, 'salt'], [8, 11, 'salt'], [16, 9, 'kelp'], [16, 10, 'kelp'],
      [25, 10, 'iron_ore'], [26, 10, 'iron_ore'], [40, 10, 'coal'], [41, 10, 'coal'], [24, 1, 'tin_ore'], [25, 1, 'tin_ore'], [33, 7, 'kelp'], [34, 7, 'kelp'], [40, 4, 'salt'], [40, 5, 'salt'],
      [2, 20, 'kelp'], [2, 21, 'kelp'], [16, 20, 'kelp'], [16, 21, 'kelp'], [9, 16, 'salt'], [10, 16, 'salt'], [19, 24, 'copper_ore'], [20, 24, 'copper_ore'], [1, 14, 'sand'], [2, 14, 'sand'], [20, 17, 'wood'], [21, 17, 'wood'], [0, 24, 'water'], [1, 24, 'water'],
      [24, 15, 'stone'], [25, 15, 'stone'], [40, 14, 'coal'], [41, 14, 'coal'], [23, 23, 'oil'], [24, 23, 'oil'], [27, 22, 'silver_ore'], [28, 22, 'silver_ore'], [36, 15, 'iron_ore'], [37, 15, 'iron_ore'], [33, 22, 'salt'], [33, 23, 'salt'], [38, 19, 'kelp'], [39, 19, 'kelp']],
    ter:(x, y, r, r2) => { const d = dEl(x, y); return d < 1 ? 3 : d < 1.6 ? SAND : r < .07 ? 1 : r2 < .08 ? 2 : 0; }});
  // it opens by itself, free, the moment the Great Hearth is finished (until then the Hollow Map says so)
  try { Object.defineProperty(L, 'soon', {configurable:true, enumerable:true, get:() => pjDone('cold') ? 0 : 2}); } catch (e) {}
  const openUp = G => { if (!G || !G.lv || !pjDone('cold')) return false; G.lv.open = G.lv.open || {}; if (G.lv.open.sunk) return false; G.lv.open.sunk = 1; return true; };
  Object.assign(k0.IT, {salt:{n:'Salt', v:3, c:'#e9e4d6'}, kelp:{n:'Kelp', v:3, c:'#5f8f6a'}, rope:{n:'Rope', v:14, c:'#c9a36a'}});
  if (k0.BD.wire && k0.BD.wire.rec && !k0.BD.wire.rec.some(r => r.out.rope)) k0.BD.wire.rec.push({in:{kelp:2}, out:{rope:1}, t:2});
  k0.BD.seawall = {n:'Sea Wall', cost:40, grp:'move', col:'#8f8779', d:'Keeps the tide off its own tile and the 8 tiles round it, so belts there keep running at high tide.'};
  k0.BD.tpump = {n:'Tide Pump', cost:300, grp:'move', col:'#8a5a32', d:'Keeps every tile within 3 tiles dry at high tide. Uses 6 power.'};
  for (const t of ['seawall', 'tpump']) if (!k0.TOOLS.includes(t)) { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, t); }
  const lk0 = CX.locked; CX.locked = t => (t == 'seawall' || t == 'tpump') && LVX.cur() != 'sunk' ? 'Only needed in The Sunken Works' : lk0 ? lk0(t) : '';
  const ac0 = CX.accept; CX.accept = (b, k, from) => b.t == 'seawall' || b.t == 'tpump' ? false : ac0 ? ac0(b, k, from) : null;
  // ---------- the tide ----------
  let T = 0, was = '', dry = null, dryN = 0, lowN = 0, cnt = 0, lastLv = '';
  const sync = () => { const id = LVX.cur(); if (id != lastLv) { lastLv = id; T = 0; was = ''; return true; } return false; };   /* arriving (or leaving): the tide is out again */
  const phase = () => { sync(); return T < OUT - WARN ? 'out' : T < OUT ? 'warn' : 'in'; };
  const left = () => { const p = phase(); return p == 'out' ? OUT - WARN - T : p == 'warn' ? OUT - T : OUT + IN - T; };
  const low = (x, y) => CX.ground && CX.ground(x, y) == SAND;
  const isDry = (x, y) => !!(dry && dry[y*K().GW + x]);
  const flooded = (x, y) => here() && phase() == 'in' && low(x, y) && !isDry(x, y);
  const mark = (b, R) => { const k = K(), W = k.GW, H = k.GH; for (let y = Math.max(0, b.y - R); y <= Math.min(H - 1, b.y + R); y++) for (let x = Math.max(0, b.x - R); x <= Math.min(W - 1, b.x + R); x++) dry[y*W + x] = 1; };
  const pre0 = CX.pre; CX.pre = (dt, list) => { if (pre0) pre0(dt, list); if (sync()) { cnt = 0; try { paint(); } catch (e) {} } if (!here()) return; const k = K(), G = k.G, W = k.GW, H = k.GH;
    if (!dry) dry = new Uint8Array(W*H); dry.fill(0); let pumps = 0; for (const b of list) { if (b.t == 'seawall') mark(b, WALL_R); else if (b.t == 'tpump') { mark(b, PUMP_R); pumps++; } }
    if (pumps && G.pw) { const d = G.pw.d + pumps*PUMP_PW; G.pw = {s:G.pw.s, d, f:d <= G.pw.s ? 1 : Math.max(.25, G.pw.s/d)}; }
    cnt -= dt; if (cnt <= 0) { cnt = 1; dryN = 0; lowN = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (low(x, y)) { lowN++; if (dry[y*W + x]) dryN++; } }
    T += dt; if (T >= OUT + IN) T -= OUT + IN; const p = phase(); if (p != was) { if (was) k.say(p == 'warn' ? 'The tide is coming in: 30 seconds. Belts on wet sand will stop.' : p == 'in' ? 'High tide. Belts on flooded sand wait for 45 seconds.' : 'The tide is out. Everything runs again.', 4); was = p; } };
  // 36k TIDEFORGED ENGINES (research 'tide2', 20 levels; Jonah Dec 17: "a research task that makes you work faster in sunken hollow": machines, belts,
  // less slowing from the tide): in this level every level of it adds 20% to machine and belt speed, and a flooded belt keeps 5% of its speed per level.
  const tl = () => Math.max(0, Math.min(20, (CX.rl ? CX.rl('tide2') : 0) | 0));
  const bs0 = CX.beltSp; CX.beltSp = b => (bs0 ? bs0(b) : 1)*(flooded(b.x, b.y) ? .05*tl() : 1)*(here() ? 1 + .2*tl() : 1);
  const sp0 = CX.spd; CX.spd = b => (sp0 ? sp0(b) : 1)*(here() && b && b.t != 'belt' ? 1 + .2*tl() : 1);
  const ld0 = CX.loaded; CX.loaded = G => { if (ld0) ld0(G); T = 0; was = ''; lastLv = ''; try { openUp(G); } catch (e) {} };
  // the Lighthouse's bonus: docks pay 5% more in every level
  const se0 = CX.sell; CX.sell = k => (se0 ? se0(k) : 1)*(pjDone('sunk') ? 1.05 : 1);
  if (CX.proj) CX.proj.PROJ.sunk = {n:'The Lighthouse', who:'Nerys Tidewell', bonus:'Docks pay 5% more in every level, for good.', say:'A light on the old works, so the boats can find the harbour again.',
    stages:[['The Rock Footing', {brick:200, salt:150}], ['The Tower', {steel:200, rope:100}], ['The Lamp Room', {glass:150, gear:200, rope:200}], ['Lighting the Lamp', {blue_steel:100, clock:150, rope:300}]],
    draw:(g, t, f) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 8; const P = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
      const a = t*1.2; g.save(); g.globalAlpha = .5*f; g.fillStyle = '#f2d98a'; g.beginPath(); g.moveTo(240, 120); g.lineTo(240 + Math.cos(a - .16)*420, 120 + Math.sin(a - .16)*130); g.lineTo(240 + Math.cos(a + .16)*420, 120 + Math.sin(a + .16)*130); g.closePath(); g.fill(); g.restore();   // the beam, sweeping
      g.fillStyle = '#4f8f98'; g.fillRect(0, 400, 480, 80); g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = -20; x <= 500; x += 40) { const y = 418 + i*22 + Math.sin(t*2 + i)*3; g.moveTo(x + i*13, y); g.quadraticCurveTo(x + 10 + i*13, y - 8, x + 20 + i*13, y); } g.strokeStyle = '#bfe0e0'; g.stroke(); } g.strokeStyle = INK; g.lineWidth = 8;
      P([[120, 420], [150, 360], [215, 340], [300, 345], [352, 372], [372, 420]], '#6f6a78');                                    // the rock
      P([[196, 350], [212, 160], [268, 160], [284, 350]], '#EDE9D8'); P([[202, 290], [207, 240], [273, 240], [278, 290]], '#b5532f');   // the tower and its red band
      P([[188, 160], [292, 160], [292, 146], [188, 146]], '#3a3038'); P([[212, 146], [268, 146], [268, 96], [212, 96]], f > .3 ? '#f2d98a' : '#5f6a70');   // the gallery and the lamp room
      g.beginPath(); g.moveTo(240, 96); g.lineTo(240, 146); g.stroke(); P([[204, 96], [240, 60], [276, 96]], '#b5532f'); g.fillStyle = '#3a3038'; g.fillRect(228, 310, 24, 40); g.strokeRect(228, 310, 24, 40); }};
  // ---------- drawn art ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (q != 'salt' && q != 'kelp' && q != 'rope') return art0 ? art0(q, x, y, s, c) : false; const g = K().g; g.strokeStyle = INK; g.lineWidth = Math.max(1, s*.16); g.lineJoin = 'round'; g.lineCap = 'round';
    if (q == 'salt') { for (const [dx, dy, r] of [[-.45, .3, .5], [.45, .32, .46], [0, -.3, .52]]) { g.fillStyle = c; g.beginPath(); g.rect(x + (dx - r/2)*s*1.3, y + (dy - r/2)*s*1.3, r*s*1.3, r*s*1.3); g.fill(); g.stroke(); } }
    else if (q == 'kelp') { g.beginPath(); g.moveTo(x - s*.2, y + s); g.bezierCurveTo(x - s*1.1, y + s*.2, x + s*.9, y - s*.1, x, y - s); g.bezierCurveTo(x + s*1.3, y - s*.2, x - s*.3, y + s*.3, x + s*.35, y + s); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); }
    else { for (const dy of [.5, 0, -.5]) { g.beginPath(); g.ellipse(x, y + dy*s, s*.85, s*.42, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = s*.52; g.stroke(); g.strokeStyle = c; g.lineWidth = s*.3; g.stroke(); } }   // a coil of rope: three turns, one on the other
    return true; };
  const SPR = new Map();
  const sprite = (type, s) => { const dpr = window.devicePixelRatio || 1, key = type + '|' + s + '|' + dpr; let c = SPR.get(key); if (c) return c; if (SPR.size > 40) SPR.clear();
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s*dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = 'round'; g.lineCap = 'round'; const lw = Math.max(1.2, s*.03);
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const seg = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0*s, y0*s); g.lineTo(x1*s, y1*s); g.strokeStyle = INK; g.lineWidth = w || lw; g.stroke(); };
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s*.5, s*.88, s*.42, s*.08, 0, 0, TAU); g.fill();
    if (type == 'seawall') { poly([[.08, .4], [.2, .26], [.92, .26], [.8, .4]], '#b9b0a0'); poly([[.8, .4], [.92, .26], [.92, .72], [.8, .86]], '#6f685d'); poly([[.08, .4], [.8, .4], [.8, .86], [.08, .86]], '#8f8779');   // a block of dressed stone: lit top, shaded side, front
      seg(.08, .63, .8, .63); seg(.32, .4, .32, .63); seg(.58, .4, .58, .63); seg(.2, .63, .2, .86); seg(.46, .63, .46, .86); seg(.68, .63, .68, .86);                                                                       // the courses
      poly([[.08, .78], [.8, .78], [.8, .86], [.08, .86]], '#5f9aa0');                                                                                                                                                       // the tide mark
      g.beginPath(); g.moveTo(.62*s, .4*s); g.quadraticCurveTo(.66*s, .5*s, .6*s, .56*s); g.quadraticCurveTo(.7*s, .52*s, .7*s, .4*s); g.closePath(); g.fillStyle = '#5f8f6a'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw*.8; g.stroke(); }   // a rag of kelp
    else { g.beginPath(); g.ellipse(s*.44, s*.74, s*.3, s*.12, 0, 0, TAU); g.fillStyle = '#6e4526'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
      poly([[.14, .36], [.74, .36], [.74, .74], [.14, .74]], '#8a5a32'); g.beginPath(); g.ellipse(s*.44, s*.74, s*.3, s*.12, 0, 0, Math.PI); g.fillStyle = '#8a5a32'; g.fill(); g.stroke();                              // a squat barrel
      g.beginPath(); g.ellipse(s*.44, s*.36, s*.3, s*.12, 0, 0, TAU); g.fillStyle = '#c08a52'; g.fill(); g.stroke(); poly([[.14, .5], [.74, .5], [.74, .57], [.14, .57]], '#E8C25A');                                 // its lit lid and a brass band
      poly([[.74, .44], [.92, .44], [.92, .66], [.84, .66], [.84, .53], [.74, .53]], '#6b8087');                                                                                                                         // the spout
      g.beginPath(); g.moveTo(.88*s, .7*s); g.quadraticCurveTo(.93*s, .79*s, .88*s, .82*s); g.quadraticCurveTo(.83*s, .79*s, .88*s, .7*s); g.fillStyle = '#5f9aa0'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw*.8; g.stroke();
      seg(.44, .36, .44, .16, lw*1.6); seg(.44, .16, .6, .16, lw*1.6); g.beginPath(); g.arc(.62*s, .16*s, .05*s, 0, TAU); g.fillStyle = '#E8C25A'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); }   // the crank
    SPR.set(key, c); return c; };
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (b.t != 'seawall' && b.t != 'tpump') return dr0 ? dr0(b, x, y, t) : false; const k = K(), s = Math.round(k.ts); k.g.drawImage(sprite(b.t, s), x, y, s, s); return true; };
  // the water over the low sand, the warning, and what a wall or a pump covers while you hold one
  const ov0 = CX.over2; CX.over2 = () => { if (here()) { const k = K(), g = k.g, ts = k.ts, W = k.GW, H = k.GH, p = phase(), t = k.now(), tool = k.tool, show = tool == 'seawall' || tool == 'tpump';
      if (p != 'out' || show) { const cw = k.cv.clientWidth, ch = k.cv.clientHeight, x0 = Math.max(0, Math.floor(-k.ox/ts)), y0 = Math.max(0, Math.floor(-k.oy/ts)), x1 = Math.min(W - 1, Math.ceil((cw - k.ox)/ts)), y1 = Math.min(H - 1, Math.ceil((ch - k.oy)/ts));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!low(x, y)) continue; const px = k.ox + x*ts, py = k.oy + y*ts, safe = isDry(x, y);
          if (safe) { if (show || p != 'out') { g.strokeStyle = 'rgba(213,243,103,.7)'; g.lineWidth = 1.5; g.strokeRect(px + 2.5, py + 2.5, ts - 5, ts - 5); } continue; }
          if (p == 'in') { g.fillStyle = 'rgba(70,140,170,.6)'; g.fillRect(px, py, ts, ts); g.strokeStyle = 'rgba(210,235,235,.8)'; g.lineWidth = Math.max(1, ts*.05); g.beginPath(); const o = Math.sin(t*2 + x + y)*ts*.06; g.moveTo(px + ts*.15, py + ts*.4 + o); g.quadraticCurveTo(px + ts*.32, py + ts*.28 + o, px + ts*.5, py + ts*.4 + o); g.quadraticCurveTo(px + ts*.68, py + ts*.52 + o, px + ts*.85, py + ts*.4 + o); g.stroke(); }
          else if (p == 'warn') { g.fillStyle = 'rgba(70,140,170,' + (.18 + .14*Math.sin(t*5)) + ')'; g.fillRect(px, py, ts, ts); }
          else { g.strokeStyle = 'rgba(95,154,160,.55)'; g.lineWidth = 1; g.strokeRect(px + 2.5, py + 2.5, ts - 5, ts - 5); } } } }
    if (ov0) ov0(); };
  // ---------- the tide clock at the top (only in this level) ----------
  let chip = null; const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); };
  const paint = () => { if (!chip) return; const on = here(); chip.style.display = on ? '' : 'none'; if (!on) return; const p = phase(); chip.dataset.tide = p; chip.textContent = p == 'out' ? 'Tide out ' + mmss(left() + WARN) : p == 'warn' ? 'Tide comes in ' + mmss(left()) : 'High tide ' + mmss(left()); chip.style.background = p == 'out' ? '#bfe0e0' : p == 'warn' ? '#F9BF01' : '#5f9aa0'; chip.style.color = p == 'in' ? '#fff' : INK; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), bar = CX.btnBar; if (!bar) return; chip = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#bfe0e0', color:INK, cursor:'pointer'}, 'Tide'); chip.dataset.b = 'tide';
    chip.onclick = () => { k.say(dryN + ' of ' + lowN + ' low tiles are kept dry. Belts on the rest stop at high tide (45 seconds).', 4.5); chip.blur(); }; chip.title = 'The tide: low sand floods for 45 seconds every few minutes'; bar.prepend(chip); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 500); k.layout(); };
  // ---------- cards ----------
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); const k = K(); if (b.t != 'seawall' && b.t != 'tpump' && !(b.t == 'belt' && here() && low(b.x, b.y))) return; const el = k.el, sec = el('div', {borderTop:'2px solid ' + INK, marginTop:'8px', paddingTop:'8px', font:'700 13px ' + FONT}); sec.dataset.tideCard = b.t;
    if (b.t == 'belt') sec.textContent = isDry(b.x, b.y) ? 'On low sand, kept dry by a Sea Wall or a Tide Pump.' : 'On low sand: this belt stops at high tide. A Sea Wall next to it or a Tide Pump within 3 tiles keeps it running.';
    else { const R = b.t == 'seawall' ? WALL_R : PUMP_R; let n = 0; for (let y = b.y - R; y <= b.y + R; y++) for (let x = b.x - R; x <= b.x + R; x++) if (x >= 0 && y >= 0 && x < k.GW && y < k.GH && low(x, y)) n++; sec.dataset.tideCovers = n; sec.textContent = 'Keeps ' + n + ' low tile' + (n == 1 ? '' : 's') + ' dry' + (b.t == 'tpump' ? ' (uses ' + PUMP_PW + ' power).' : '.') + (n ? '' : ' There is no low sand in its reach: move it nearer the water.'); }
    card.append(sec); };
  // ---------- Nerys Tidewell's quests ----------
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const Q = [
    ['The pale sand by the water is LOW: at high tide it floods and belts on it stop. Build a SEA WALL (Move tab) where it keeps some low sand dry.', () => dryN >= 1, 500],
    ['Keep 8 low tiles dry at once. A TIDE PUMP covers much more than a wall, but it uses power.', () => dryN >= 8, 1000],
    ['The white pans are salt. Sell 30 salt at the dock.', G => (G.sold.salt || 0) >= 30, 2500],
    ['Kelp grows by the water. A Wire Mill twists 2 kelp into ROPE. Make 20 rope.', G => (G.made.rope || 0) >= 20, 5000],
    ['Make The Sunken Works earn 1,000 coins a minute.', () => K().rateNow()*60 >= 1000, 10000],
    ['Sell 150 rope at the dock.', G => (G.sold.rope || 0) >= 150, 20000]];
  const qi = G => { const lv = G.lv; lv.q = lv.q || {}; return lv.q.sunk | 0; };
  const ln0 = CX.quest && CX.quest.line; if (CX.quest) CX.quest.line = G => { if (LVX.cur() != 'sunk' || !G.lv) return ln0 ? ln0(G) : ''; const i = qi(G); return i < Q.length ? 'NERYS TIDEWELL ' + (i + 1) + ' of ' + Q.length + ': ' + Q[i][0] + '  (+' + fmt(Q[i][2]) + ')' : pjDone('sunk') ? 'The Sunken Works: every quest done and the Lighthouse is lit.' : 'The Sunken Works: every quest done. Now build the Lighthouse: tap Project at the top.'; };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); const k = K(), G = k.G; if (!G || !G.lv) return; if (openUp(G)) { k.say('The Sunken Works is open! Tap Levels to travel there.', 5); k.save(); } if (!here()) return; const i = qi(G); if (i < Q.length && Q[i][1](G)) { G.coins += Q[i][2]; G.lv.q.sunk = i + 1; k.say('Nerys Tidewell: well done! +' + fmt(Q[i][2]) + ' coins', 3.5); k.save(); } };
  CX.sunk = {Q, OUT, WARN, IN, WALL_R, PUMP_R, PUMP_PW, low, isDry, flooded, state:() => ({t:T, phase:phase(), left:left(), dryN, lowN, q:K().G && K().G.lv ? qi(K().G) : 0}), _set:t => { sync(); T = t; }, picture:(type, s) => sprite(type, s)};
})();
