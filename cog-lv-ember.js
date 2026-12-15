// Wilderland Arcade · COG HOLLOW · THE EMBER VENTS, stage C2 (cog-lv-ember.js, 33x). specs/cog-levels.md, level `ember`:
//   "Vents give big free power but surge; a Pressure Valve stops wear. New: sulfur, obsidian. Project: The Forge Crown. Bonus everywhere: 25% more
//    free power." It opens, free, when The Sunken Works' Lighthouse is finished (Jonah's choice 2).
// STEAM VENTS: twelve fixed spots (three a plot). A VENT CAP on one gives 40 power for nothing. Every 2.5 minutes, after a 20 second warning, the
//   vents SURGE for 30 seconds: while they do, if any capped vent has no PRESSURE VALVE next to it (the 8 tiles round it), every working machine in
//   the level wears 20 times as fast. Wear is the game's old rule: a worn machine runs at 75% until you tap it. Nothing breaks, nothing is lost.
//   With a valve by every cap a surge does nothing. The surges only run while you are IN the level with the game open; they are not saved.
// NEW THINGS: sulfur patches (Gatherer); OBSIDIAN = 1 sand + 1 sulfur in a Glassworks. Six quests from Maren Ashdown, the vent warden (original).
// SAVED (only added fields): G.lv.q.ember, and through cog-project.js G.lv.pj.ember / G.lv.done.ember; G.lv.open.ember.
// Every number here is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(), LVX = CX.lv; if (!k0 || !LVX || !LVX.LV.ember) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', CALM = 150, WARN = 20, SURGE = 30, SURGE_WEAR = 20, VENT_PW = 40, BONUS = .25;
  const here = () => LVX.cur() == 'ember' && !(CX.sub && CX.sub.inside && CX.sub.inside());
  const pjDone = id => !!(CX.proj && CX.proj.done(id));
  const VENTS = [[6, 4], [12, 9], [17, 2], [28, 6], [35, 8], [41, 4], [5, 16], [12, 21], [18, 19], [28, 19], [34, 17], [40, 23]], VSET = new Set(VENTS.map(([x, y]) => y*k0.GW + x));
  const ventAt = (x, y) => VSET.has(y*k0.GW + x), nearVent = (x, y) => VENTS.some(([vx, vy]) => Math.abs(vx - x) <= 1 && Math.abs(vy - y) <= 1);
  const L = LVX.LV.ember;
  Object.assign(L, {say:'Hot black ground and roaring steam vents. Free power, if you can hold it.', rule:'Steam vents: a Vent Cap on a vent gives 40 power for nothing. Every few minutes the vents surge for 30 seconds (20 second warning): unless every capped vent has a Pressure Valve next to it, machines wear 20 times as fast while it lasts. Both are in the Factory tab.',
    plots:[['Cinder Flat', 0, 'Open black ground with three vents; iron, coal, copper, stone, sand, wood, water and sulfur.'], ['Sulfur Terraces', 25000, 'Yellow terraces among the rocks; sulfur, iron, coal and tin.'], ['Glass Field', 75000, 'A plain of dark sand; sand, sulfur, copper, wood and water.'], ['The Caldera', 200000, 'The old crater; sulfur, coal, silver, stone, oil and iron.']],
    nodes:[[3, 2, 'iron_ore'], [4, 2, 'iron_ore'], [9, 1, 'coal'], [10, 1, 'coal'], [2, 9, 'copper_ore'], [3, 9, 'copper_ore'], [15, 11, 'stone'], [16, 11, 'stone'], [8, 6, 'sand'], [9, 6, 'sand'], [0, 5, 'water'], [0, 6, 'water'], [12, 4, 'sulfur'], [13, 4, 'sulfur'], [1, 11, 'wood'], [2, 11, 'wood'],
      [30, 3, 'sulfur'], [31, 3, 'sulfur'], [32, 3, 'sulfur'], [25, 10, 'iron_ore'], [26, 10, 'iron_ore'], [40, 9, 'coal'], [41, 9, 'coal'], [37, 2, 'tin_ore'], [38, 2, 'tin_ore'],
      [4, 20, 'sand'], [5, 20, 'sand'], [6, 20, 'sand'], [15, 16, 'sulfur'], [16, 16, 'sulfur'], [19, 23, 'copper_ore'], [20, 23, 'copper_ore'], [1, 15, 'water'], [2, 15, 'water'], [10, 24, 'wood'], [11, 24, 'wood'],
      [30, 21, 'sulfur'], [31, 21, 'sulfur'], [26, 15, 'coal'], [27, 15, 'coal'], [38, 15, 'silver_ore'], [39, 15, 'silver_ore'], [41, 20, 'stone'], [42, 20, 'stone'], [24, 23, 'oil'], [25, 23, 'oil'], [35, 23, 'iron_ore'], [36, 23, 'iron_ore']],
    ter:(x, y, r, r2) => nearVent(x, y) ? 0 : x < 22 && y < 13 ? (r < .06 ? 1 : 0) : r < .16 ? 1 : r2 < .2 ? 4 : 0});
  try { Object.defineProperty(L, 'soon', {configurable:true, enumerable:true, get:() => pjDone('sunk') ? 0 : 2}); } catch (e) {}
  const openUp = G => { if (!G || !G.lv || !pjDone('sunk')) return false; G.lv.open = G.lv.open || {}; if (G.lv.open.ember) return false; G.lv.open.ember = 1; return true; };
  Object.assign(k0.IT, {sulfur:{n:'Sulfur', v:3, c:'#d9c04a'}, obsidian:{n:'Obsidian', v:16, c:'#3a3038'}});
  if (k0.BD.glass && k0.BD.glass.rec && !k0.BD.glass.rec.some(r => r.out.obsidian)) k0.BD.glass.rec.push({in:{sand:1, sulfur:1}, out:{obsidian:1}, t:3});
  k0.BD.vcap = {n:'Vent Cap', cost:250, grp:'adv', col:'#5a5560', d:'Goes on a steam vent: 40 power for nothing. Put a Pressure Valve next to it, or surges wear your machines.'};
  k0.BD.pvalve = {n:'Pressure Valve', cost:400, grp:'adv', col:'#b5532f', d:'Next to a Vent Cap (any of the 8 tiles round it) it holds the surges, so that vent wears nothing.'};
  for (const t of ['vcap', 'pvalve']) if (!k0.TOOLS.includes(t)) { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, t); }
  const lk0 = CX.locked; CX.locked = t => (t == 'vcap' || t == 'pvalve') && LVX.cur() != 'ember' ? 'Only needed in The Ember Vents' : lk0 ? lk0(t) : '';
  const lw0 = CX.landWhy; CX.landWhy = (t, x, y, b) => { const w = lw0 ? lw0(t, x, y, b) : ''; if (w || LVX.cur() != 'ember') return w; const v = ventAt(x, y); return t == 'vcap' && !v ? 'A Vent Cap goes on a steam vent' : t != 'vcap' && v ? 'Only a Vent Cap can go on a steam vent' : ''; };
  const ac0 = CX.accept; CX.accept = (b, k, from) => b.t == 'vcap' || b.t == 'pvalve' ? false : ac0 ? ac0(b, k, from) : null;
  // ---------- vents, power and the surge ----------
  let T = 0, was = '', lastLv = '', caps = 0, bare = 0;
  const sync = () => { const id = LVX.cur(); if (id != lastLv) { lastLv = id; T = 0; was = ''; return true; } return false; };
  const phase = () => { sync(); return T < CALM - WARN ? 'calm' : T < CALM ? 'warn' : 'surge'; };
  const left = () => { const p = phase(); return p == 'calm' ? CALM - T : p == 'warn' ? CALM - T : CALM + SURGE - T; };
  const valved = b => { const k = K(); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = b.x + dx, y = b.y + dy; if ((dx || dy) && x >= 0 && y >= 0 && x < k.GW && y < k.GH) { const n = k.G.b[k.key(x, y)]; if (n && n.t == 'pvalve') return true; } } return false; };
  const hot = () => here() && phase() == 'surge' && bare > 0;   /* a surge that is wearing machines */
  const pre0 = CX.pre; CX.pre = (dt, list) => { const on = here(); caps = 0; bare = 0; if (on) for (const b of list) if (b.t == 'vcap' && ventAt(b.x, b.y)) { caps++; if (!valved(b)) bare++; }
    if (sync()) { try { paint(); } catch (e) {} } if (pre0) pre0(dt, list); if (!on) return; const k = K();
    T += dt; if (T >= CALM + SURGE) T -= CALM + SURGE; const p = phase(); if (p != was) { if (was) k.say(p == 'warn' ? 'The vents are building up: a surge in 20 seconds.' : p == 'surge' ? (bare ? 'Surge! ' + bare + ' capped vent' + (bare == 1 ? ' has' : 's have') + ' no Pressure Valve: machines wear fast for 30 seconds.' : caps ? 'Surge! Your Pressure Valves hold it.' : 'Surge! No vent is capped, so nothing happens.') : 'The vents are calm again.', 4.5); was = p; } };
  const pa0 = CX.pwAdd; CX.pwAdd = () => { let a = pa0 ? pa0() : 0; try { if (here()) a += caps*VENT_PW; if (pjDone('ember')) a += BONUS*((K().G && K().G.pwBase) || 60); } catch (e) {} return a; };
  const wm0 = CX.wearMul; CX.wearMul = () => (wm0 ? wm0() : 1)/(hot() ? SURGE_WEAR : 1);
  const ld0 = CX.loaded; CX.loaded = G => { if (ld0) ld0(G); T = 0; was = ''; lastLv = ''; try { openUp(G); } catch (e) {} };
  if (CX.proj) CX.proj.PROJ.ember = {n:'The Forge Crown', who:'Maren Ashdown', bonus:'25% more free power in every level, for good.', say:'A crown of black glass over the biggest vent, to turn its roar into work.',
    stages:[['The Anvil Ring', {steel:250, obsidian:100}], ['The Bellows', {rope:150, sulfur:200}], ['The Crown Frame', {blue_steel:150, obsidian:200}], ['Firing the Crown', {obsidian:300, clock:150, sulfur:300}]],
    draw:(g, t, f) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 8; const P = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
      g.fillStyle = 'rgba(242,160,70,' + (.3*f) + ')'; g.beginPath(); g.arc(240, 250, 130 + 70*f + Math.sin(t*5)*6, 0, TAU); g.fill();                                     // the glow
      const h = 90*f*(1 + Math.sin(t*9)*.08); g.fillStyle = '#f2b441'; g.beginPath(); g.moveTo(240, 250 - h); g.quadraticCurveTo(300, 260, 275, 300); g.lineTo(205, 300); g.quadraticCurveTo(180, 260, 240, 250 - h); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 8;   // the vent's fire
      P([[120, 430], [150, 300], [330, 300], [360, 430]], '#5a5560'); P([[150, 300], [330, 300], [318, 270], [162, 270]], '#8a8590');                                         // the anvil ring: front and lit top
      P([[150, 190], [150, 110], [195, 150], [240, 90], [285, 150], [330, 110], [330, 190]], '#3a3038'); P([[150, 190], [330, 190], [330, 214], [150, 214]], '#E8C25A');      // the crown of black glass on a brass band
      g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(166, 176); g.lineTo(166, 136); g.moveTo(226, 150); g.lineTo(240, 116); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8;   // a glint on the glass
      for (const x of [180, 240, 300]) { g.beginPath(); g.arc(x, 202, 7, 0, TAU); g.fillStyle = '#b5532f'; g.fill(); g.lineWidth = 4; g.stroke(); g.lineWidth = 8; } }};
  // ---------- drawn art ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (q != 'sulfur' && q != 'obsidian') return art0 ? art0(q, x, y, s, c) : false; const g = K().g; g.strokeStyle = INK; g.lineWidth = Math.max(1, s*.16); g.lineJoin = 'round';
    if (q == 'sulfur') { for (const [dx, dy, r] of [[-.4, .35, .55], [.45, .3, .5], [0, -.3, .6]]) { g.beginPath(); g.moveTo(x + dx*s, y + (dy - r)*s); g.lineTo(x + (dx + r*.8)*s, y + dy*s); g.lineTo(x + dx*s, y + (dy + r*.75)*s); g.lineTo(x + (dx - r*.8)*s, y + dy*s); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); } }   // three yellow crystals
    else { g.beginPath(); g.moveTo(x - s*.9, y + s*.5); g.lineTo(x - s*.5, y - s*.7); g.lineTo(x + s*.35, y - s*.9); g.lineTo(x + s*.95, y - s*.1); g.lineTo(x + s*.55, y + s*.8); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - s*.35, y - s*.4); g.lineTo(x + s*.25, y - s*.6); g.lineTo(x - s*.05, y + s*.1); g.closePath(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); }   // a shard of black glass with one glint
    return true; };
  const SPR = new Map();
  const sprite = (type, s) => { const dpr = window.devicePixelRatio || 1, key = type + '|' + s + '|' + dpr; let c = SPR.get(key); if (c) return c; if (SPR.size > 40) SPR.clear();
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s*dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = 'round'; g.lineCap = 'round'; const lw = Math.max(1.2, s*.03);
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const seg = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0*s, y0*s); g.lineTo(x1*s, y1*s); g.strokeStyle = INK; g.lineWidth = w || lw; g.stroke(); };
    const disc = (x, y, r, fill) => { g.beginPath(); g.arc(x*s, y*s, r*s, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s*.5, s*.88, s*.42, s*.08, 0, 0, TAU); g.fill();
    if (type == 'vcap') { g.beginPath(); g.ellipse(s*.5, s*.72, s*.4, s*.14, 0, 0, TAU); g.fillStyle = '#3a3038'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();                         // the iron collar on the ground
      g.beginPath(); g.moveTo(s*.16, s*.7); g.quadraticCurveTo(s*.16, s*.24, s*.5, s*.24); g.quadraticCurveTo(s*.84, s*.24, s*.84, s*.7); g.quadraticCurveTo(s*.5, s*.84, s*.16, s*.7); g.closePath(); g.fillStyle = '#5a5560'; g.fill(); g.stroke();   // the dome
      g.beginPath(); g.moveTo(s*.27, s*.56); g.quadraticCurveTo(s*.28, s*.34, s*.46, s*.31); g.strokeStyle = '#8a8590'; g.lineWidth = lw*2.2; g.stroke();                                         // lit from the top left
      for (const [x, y] of [[.24, .68], [.4, .745], [.6, .745], [.76, .68]]) disc(x, y, .03, '#E8C25A');                                                                                           // brass rivets
      seg(.5, .24, .5, .12, lw*3); poly([[.42, .06], [.58, .06], [.58, .14], [.42, .14]], '#E8C25A'); disc(.66, .5, .095, '#EDE9D8'); seg(.66, .5, .71, .45, lw); }                              // the outlet and a gauge
    else { poly([[.3, .86], [.34, .56], [.66, .56], [.7, .86]], '#8a5a32'); poly([[.26, .56], [.74, .56], [.74, .47], [.26, .47]], '#E8C25A'); poly([[.4, .47], [.6, .47], [.56, .3], [.44, .3]], '#c08a52');   // a brass valve body on a foot
      seg(.5, .3, .5, .2, lw*2); g.beginPath(); g.ellipse(s*.5, s*.18, s*.24, s*.09, 0, 0, TAU); g.fillStyle = '#b5532f'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();                // the red hand wheel
      seg(.28, .18, .72, .18, lw); seg(.5, .1, .5, .26, lw); disc(.5, .7, .05, '#E8C25A'); }
    SPR.set(key, c); return c; };
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (b.t != 'vcap' && b.t != 'pvalve') return dr0 ? dr0(b, x, y, t) : false; const k = K(), s = Math.round(k.ts); k.g.drawImage(sprite(b.t, s), x, y, s, s); return true; };
  // open vents, steam, and which caps are safe
  const ov0 = CX.over2; CX.over2 = () => { if (here()) { const k = K(), g = k.g, ts = k.ts, t = k.now(), p = phase(); g.lineJoin = 'round';
      for (const [vx, vy] of VENTS) { const px = k.ox + vx*ts, py = k.oy + vy*ts, cx = px + ts/2, cy = py + ts/2, b = k.G.b[k.key(vx, vy)];
        if (!b) { g.beginPath(); g.ellipse(cx, cy + ts*.1, ts*.36, ts*.2, 0, 0, TAU); g.fillStyle = '#1e1b22'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1.2, ts*.04); g.stroke(); g.beginPath(); g.ellipse(cx, cy + ts*.12, ts*.2, ts*.09, 0, 0, TAU); g.fillStyle = '#f2a046'; g.fill(); }   // a crack with fire far down
        const puffs = b && b.t == 'vcap' ? (p == 'surge' && !valved(b) ? 3 : 0) : b ? 0 : p == 'surge' ? 3 : 2;
        for (let i = 0; i < puffs; i++) { const u = (t*(p == 'surge' ? .9 : .45) + i/puffs + vx*.37) % 1; g.globalAlpha = .5*(1 - u); g.fillStyle = '#EDE9D8'; g.beginPath(); g.arc(cx + Math.sin(u*5 + i)*ts*.12, cy - u*ts*.9, ts*(.1 + .12*u), 0, TAU); g.fill(); } g.globalAlpha = 1;
        if (b && b.t == 'vcap' && ts >= 14) { const safe = valved(b); if (p != 'calm' || !safe) { g.strokeStyle = safe ? 'rgba(213,243,103,.85)' : p == 'calm' ? 'rgba(249,191,1,.7)' : 'rgba(255,90,60,' + (.6 + .3*Math.sin(t*8)) + ')'; g.lineWidth = 2; g.strokeRect(px + 2, py + 2, ts - 4, ts - 4); } } } }
    if (ov0) ov0(); };
  // ---------- the clock at the top (only in this level) ----------
  let chip = null; const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); };
  const paint = () => { if (!chip) return; const on = here(); chip.style.display = on ? '' : 'none'; if (!on) return; const p = phase(); chip.dataset.surge = p; chip.textContent = p == 'calm' ? 'Vents calm ' + mmss(left()) : p == 'warn' ? 'Surge in ' + mmss(left()) : 'Surge! ' + mmss(left()); chip.style.background = p == 'calm' ? '#e8c9a0' : p == 'warn' ? '#F9BF01' : '#c9694a'; chip.style.color = p == 'surge' ? '#fff' : INK; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), bar = CX.btnBar; if (!bar) return; chip = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#e8c9a0', color:INK, cursor:'pointer'}, 'Vents'); chip.dataset.b = 'surge';
    chip.onclick = () => { k.say(caps ? caps + ' vent' + (caps == 1 ? '' : 's') + ' capped (+' + caps*VENT_PW + ' power). ' + (bare ? bare + ' with no Pressure Valve: a surge will wear your machines.' : 'Every one has a Pressure Valve: surges do nothing.') : 'No vent is capped yet. A Vent Cap (Factory tab) on a vent gives ' + VENT_PW + ' power.', 5); chip.blur(); }; chip.title = 'Steam vents surge for 30 seconds every few minutes'; bar.prepend(chip); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 500); k.layout(); };
  // ---------- cards ----------
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (b.t != 'vcap' && b.t != 'pvalve') return; const k = K(), el = k.el, sec = el('div', {borderTop:'2px solid ' + INK, marginTop:'8px', paddingTop:'8px', font:'700 13px ' + FONT}); sec.dataset.ventCard = b.t;
    if (b.t == 'vcap') { const safe = valved(b); sec.dataset.ventSafe = safe ? 1 : 0; sec.textContent = !ventAt(b.x, b.y) || !here() ? 'Not on a steam vent: it gives no power here.' : 'Gives ' + VENT_PW + ' power. ' + (safe ? 'A Pressure Valve is next to it: its surges wear nothing.' : 'No Pressure Valve next to it: while the vents surge, every working machine wears ' + SURGE_WEAR + ' times as fast.'); }
    else { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = (dx || dy) && k.G.b[k.key(b.x + dx, b.y + dy)]; if (q && q.t == 'vcap' && Math.abs(q.x - b.x) <= 1) n++; } sec.dataset.ventHolds = n; sec.textContent = n ? 'Holds the surges of ' + n + ' Vent Cap' + (n == 1 ? '' : 's') + ' next to it.' : 'There is no Vent Cap next to it, so it does nothing here.'; }
    card.append(sec); };
  // ---------- Maren Ashdown's quests ----------
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const Q = [
    ['The cracks with fire in them are steam vents. Build a VENT CAP (Factory tab) on one: 40 power for nothing.', () => caps >= 1, 500],
    ['The vents surge every few minutes and wear your machines. Put a PRESSURE VALVE next to every Vent Cap you have.', () => caps >= 1 && bare == 0, 1000],
    ['The yellow rock is sulfur. Sell 30 sulfur at the dock.', G => (G.sold.sulfur || 0) >= 30, 2500],
    ['A Glassworks melts 1 sand and 1 sulfur into OBSIDIAN. Make 20.', G => (G.made.obsidian || 0) >= 20, 5000],
    ['Make The Ember Vents earn 1,000 coins a minute.', () => K().rateNow()*60 >= 1000, 10000],
    ['Sell 100 obsidian at the dock.', G => (G.sold.obsidian || 0) >= 100, 20000]];
  const qi = G => { const lv = G.lv; lv.q = lv.q || {}; return lv.q.ember | 0; };
  const ln0 = CX.quest && CX.quest.line; if (CX.quest) CX.quest.line = G => { if (LVX.cur() != 'ember' || !G.lv) return ln0 ? ln0(G) : ''; const i = qi(G); return i < Q.length ? 'MAREN ASHDOWN ' + (i + 1) + ' of ' + Q.length + ': ' + Q[i][0] + '  (+' + fmt(Q[i][2]) + ')' : pjDone('ember') ? 'The Ember Vents: every quest done and the Forge Crown is fired.' : 'The Ember Vents: every quest done. Now build the Forge Crown: tap Project at the top.'; };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); const k = K(), G = k.G; if (!G || !G.lv) return; if (openUp(G)) { k.say('The Ember Vents are open! Tap Levels to travel there.', 5); k.save(); } if (!here()) return; const i = qi(G); if (i < Q.length && Q[i][1](G)) { G.coins += Q[i][2]; G.lv.q.ember = i + 1; k.say('Maren Ashdown: well done! +' + fmt(Q[i][2]) + ' coins', 3.5); k.save(); } };
  CX.ember = {Q, VENTS, CALM, WARN, SURGE, SURGE_WEAR, VENT_PW, BONUS, ventAt, valved, hot, state:() => ({t:T, phase:phase(), left:left(), caps, bare, q:K().G && K().G.lv ? qi(K().G) : 0}), _set:t => { sync(); T = t; }, picture:(type, s) => sprite(type, s)};
})();
