// Wilderland Arcade · COG HOLLOW power, wear and the jam finder (cog-power.js, 31n, Stage 3 of Jonah's Dec 10 brief).
// POWER: the hollow's old steam pipe gives a free supply. Working machines use power (more at higher Mk); Boilers (O, coal and water in, 30 power while
//   lit) and Water Wheels (W, on water, 10 power always) add more. If machines want more than there is, they ALL slow down to the share there is
//   (never below a quarter, never stopping). The meter at the top says why ("Power 52/40: machines at 77%").
//   Nothing slows when this update arrives: the free supply is set, once, to at least 110% of what your factory could use at full speed (G.pwBase).
// WEAR: a machine wears after about 45 minutes of work and then runs at 75% with a spanner over it. Tap it to fix it (free). Nothing is ever destroyed.
// JAM FINDER (J or the Jams button): every stuck line and machine, and why ("Assembler waiting for wire", "belt ends here", "full: nothing takes its gear").
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K;
  const NEW = {boiler:{n:'Boiler', cost:150, key:'o', grp:'adv', col:'#6a4030', d:'Burns coal with water: 30 power while it has both (1 of each every 5 s).'},
    wheel:{n:'Water Wheel', cost:100, key:'w', grp:'adv', col:'#3a6a8a', d:'Goes on water: 10 power, always.'}};
  const PW = {gath:1, smelt:3, press:3, wire:2, asm:4, furnace:6, blend:4, lathe:4, glass:5, circuit:6, grand:10}, BASE_MIN = 60, BOIL = 30, WHEEL = 10, BURN_T = 5, WEAR_T = 45*60;
  let done = false; const init = () => { const k = K(); if (!k || done) return; done = true; Object.assign(k.BD, NEW); const at = k.TOOLS.indexOf('split'); k.TOOLS.splice(at < 0 ? k.TOOLS.indexOf('del') : at, 0, 'boiler', 'wheel'); };
  const isM = b => b.t == 'gath' || !!(K().BD[b.t] && K().BD[b.t].rec);
  CX.pwMk = b => 1 + .6*((b.mk || 1) - 1);   /* 32b: Boiler / Water Wheel upgrades */
  const use = b => (PW[b.t] || 3)*(1 + .2*((b.mk || 1) - 1));
  const working = b => b.t == 'gath' ? !!K().nodeAt(b.x, b.y) && b.out.length < 2 + (CX.buf ? CX.buf(b) : 0) : b.cur != null;
  CX.PW = PW; CX.pwUse = use; CX.pwC = {BOIL, WHEEL};   /* 33t: the overview (cog-overview.js) shows what each machine uses */
  CX.fullUse = G => Object.values(G.b).filter(isM).reduce((a, b) => a + use(b), 0);
  // ---------- each step, before the machines ----------
  CX.pre = (dt, list) => { const G = K().G; let s = (G.pwBase || BASE_MIN) + (CX.pwAdd ? CX.pwAdd() : 0), d = 0;
    for (const b of list) {
      // 32b (Jonah: "make it so I can upgrade water wheels and boilers cause I have so much water and coal"): each Mk adds 60%: a Boiler burns its coal and water that much faster for that much more power; a Wheel just gives more.
      if (b.t == 'boiler') { const f = CX.pwMk(b); b.inb = b.inb || {}; if (!(b.fuel > 0) && (b.inb.coal || 0) >= 1 && (b.inb.water || 0) >= 1) { b.inb.coal--; b.inb.water--; b.fuel = BURN_T/f; } if (b.fuel > 0) { b.fuel -= dt; s += BOIL*f*(CX.rs && CX.rs('turbine') ? 1.5 : 1); b.on = 1; } else b.on = 0; }
      else if (b.t == 'wheel') { if (CX.ground && CX.ground(b.x, b.y) == CX.G_.WATER) s += WHEEL*CX.pwMk(b); }
      else if (isM(b) && working(b)) { d += use(b); b.wr = (b.wr || 0) + dt/WEAR_T/(CX.wearMul ? CX.wearMul() : 1); if (b.wr >= 1 && !b.wornSaid) { b.wornSaid = 1; K().say('A ' + K().BD[b.t].n + ' is worn: tap it to fix it', 3); } }
      if ((b.wr || 0) >= 1 && CX.rs && CX.rs('bots')) { b.botT = (b.botT || 0) + dt; if (b.botT >= 20) { b.wr = 0; b.botT = 0; b.wornSaid = 0; G.botFix = (G.botFix || 0) + 1; } }   /* research Repair Bots: a worn machine fixes itself after 20 s (busy or not) */
      if (b.t == 'belt') b.stk = b.items.length && b.items.reduce((m, it) => Math.max(m, it.p), 0) >= 1 ? (b.stk || 0) + dt : 0; }
    G.pw = {s, d, f:d <= s ? 1 : Math.max(.25, s/d)}; };
  const sp0 = CX.spd; CX.spd = b => (sp0 ? sp0(b) : 1)*(isM(b) ? ((K().G.pw && K().G.pw.f) || 1)*((b.wr || 0) >= 1 ? .75 : 1) : 1);
  // the Boiler takes coal and water (from belts, arms, Move tiles; and from machines next to it)
  const ac0 = CX.accept; CX.accept = (b, k, from) => { if (b.t == 'boiler') { if (k != 'coal' && k != 'water') return false; b.inb = b.inb || {}; if ((b.inb[k] || 0) >= 6 + 4*((b.mk || 1) - 1)) return false; b.inb[k] = (b.inb[k] || 0) + 1; return true; } if (b.t == 'wheel') return false; return ac0 ? ac0(b, k, from) : null; };
  const il0 = CX.isLog; CX.isLog = n => n.t == 'boiler' || (il0 ? il0(n) : false);
  // tap a worn machine: fixed
  CX.tapB = b => { if (!((b.wr || 0) >= 1)) return false; b.wr = 0; b.wornSaid = 0; const G = K().G; G.fixed = (G.fixed || 0) + 1; K().say('Fixed! The ' + K().BD[b.t].n + ' runs at full speed again', 2); K().save(); return true; };
  // ---------- the jam finder ----------
  const nm = k => K().IT[k] ? K().IT[k].n.toLowerCase() : k;
  const jams = () => { const k = K(), G = k.G, out = [];
    if (G.pw && G.pw.f < 1) out.push({x:-1, y:-1, why:'Not enough power: machines at ' + Math.round(G.pw.f*100) + '%. Build a Boiler or a Water Wheel.'});
    for (const b of Object.values(G.b)) { const BD = k.BD[b.t];
      if ((b.wr || 0) >= 1) { out.push({x:b.x, y:b.y, why:BD.n + ' is worn: tap it to fix it'}); continue; }
      if (b.t == 'gath' && b.out.length >= 2 + (CX.buf ? CX.buf(b) : 0)) out.push({x:b.x, y:b.y, why:'Gatherer full: nothing takes its ' + nm(b.out[0])});
      else if (BD && BD.rec && b.cur == null) { if (b.out.length >= k.bufOf(b)) out.push({x:b.x, y:b.y, why:BD.n + ' full: nothing takes its ' + nm(b.out[0])});
        else { const R = BD.rec.map((r, i) => ({r, i})).filter(o => b.rc == null || b.rc == o.i), has = q => (b.inb[q] || 0); const part = R.find(o => Object.keys(o.r.in).some(has));
          if (part) { const miss = Object.entries(part.r.in).filter(([q, n]) => has(q) < n).map(([q]) => nm(q)); if (miss.length) out.push({x:b.x, y:b.y, why:BD.n + ' waiting for ' + miss.join(' and ')}); } } }
      else if (b.t == 'boiler' && !(b.fuel > 0)) out.push({x:b.x, y:b.y, why:'Boiler out of ' + (!(b.inb && b.inb.coal) ? 'coal' : 'water')});
      else if (b.t == 'belt' && (b.stk || 0) > 2) { const [dx, dy] = k.DIRS[b.d], n = G.b[k.key(b.x + dx, b.y + dy)];
        if (n && n.t == 'belt' && (n.stk || 0) > 2) continue;   // only the head of a backed-up line
        out.push({x:b.x, y:b.y, why:!n ? 'Belt ends here: nothing to take the ' + nm(b.items[0].k) : n.t == 'belt' && n.x + k.DIRS[n.d][0] == b.x && n.y + k.DIRS[n.d][1] == b.y ? 'Two belts point at each other' : (k.BD[n.t] ? k.BD[n.t].n : 'The next thing') + ' will not take ' + nm(b.items[0].k)}); }
      else if (b.why && k.now() - (b.whyT || 0) < 1.5) out.push({x:b.x, y:b.y, why:b.why}); }
    return out; };
  CX.jams = jams;
  let jamOn = false, jamList = [], jamT = 0;
  CX.jamToggle = () => { jamOn = !jamOn; const G = K().G; if (jamOn) { G.jamSeen = 1; jamList = jams(); showList(); } else if (CX.cardOpen && CX.cardOpen() && document.querySelector('[data-card=jams]')) CX.cardClose(); };
  const showList = () => { if (!CX.panel) return; CX.panel('Jam finder', 'jams', (c, el) => { const L = jamList.slice(0, 8); if (!L.length) c.append(el('p', {margin:'6px 0'}, 'Nothing is stuck. Everything is running.'));
    for (const j of L) c.append(el('div', {padding:'6px 0', borderBottom:'1px solid #c8c0b0'}, (j.x >= 0 ? '(' + j.x + ', ' + j.y + ') ' : '') + j.why)); if (jamList.length > 8) c.append(el('div', {fontSize:'12px'}, '... and ' + (jamList.length - 8) + ' more'));
    c.append(el('div', {fontSize:'12px', marginTop:'6px'}, 'Stuck things have a red ring on the map while this is open. J closes it.')); }); };
  const kd = e => { const k = K(); if (!k || !k.ov || (e.key != 'j' && e.key != 'J')) return; if (CX.cardOpen && CX.cardOpen() && !document.querySelector('[data-card=jams]')) return; CX.jamToggle(); };
  let kdOn = false;
  // ---------- drawing ----------
  const ov0 = CX.over2; CX.over2 = () => { if (ov0) ov0(); const k = K(), g = k.g, ts = k.ts, G = k.G, t = k.now();
    for (const b of Object.values(G.b)) { const x = k.ox + b.x*ts, y = k.oy + b.y*ts;
      if ((b.wr || 0) >= 1) { k.circ(x + ts*.8, y + ts*.2, ts*.18, '#F9BF01'); g.strokeStyle = '#121313'; g.lineWidth = Math.max(2, ts*.07); g.lineCap = 'round'; g.beginPath(); g.moveTo(x + ts*.72, y + ts*.28); g.lineTo(x + ts*.88, y + ts*.12); g.stroke(); g.beginPath(); g.arc(x + ts*.9, y + ts*.1, ts*.05, 0, TAU); g.stroke(); }
      const art = window.WLArt && window.WLArt.ready('cog');   /* 39r: the painted boiler and wheel replace these; the steam stays */
      if (b.t == 'wheel' && !art) { const a = CX.ground && CX.ground(b.x, b.y) == CX.G_.WATER ? t*1.5 : 0; for (let i = 0; i < 6; i++) { const q = a + i*TAU/6; g.strokeStyle = '#d8c8a8'; g.lineWidth = Math.max(2, ts*.06); g.beginPath(); g.moveTo(x + ts/2, y + ts/2); g.lineTo(x + ts/2 + Math.cos(q)*ts*.3, y + ts/2 + Math.sin(q)*ts*.3); g.stroke(); } k.circ(x + ts/2, y + ts/2, ts*.08, '#8a6a4a'); }
      if (b.t == 'boiler') { if (!art) { g.fillStyle = '#3a2a24'; g.fillRect(x + ts*.3, y + ts*.25, ts*.4, ts*.45); g.fillStyle = b.on ? '#ff9a3c' : '#5a3a2a'; g.fillRect(x + ts*.36, y + ts*.5, ts*.28, ts*.14); } if (b.on) { const a = (t*.9) % 1; g.fillStyle = 'rgba(235,235,230,' + (.5*(1 - a)) + ')'; g.beginPath(); g.arc(x + ts*.5 + a*5, y + ts*.18 - a*ts*.4, ts*(.06 + a*.08), 0, TAU); g.fill(); } } }
    if (jamOn) { jamT -= 1/60; if (jamT <= 0) { jamT = .5; jamList = jams(); } g.strokeStyle = '#ff4539'; g.lineWidth = 3; for (const j of jamList) if (j.x >= 0) { g.beginPath(); g.arc(k.ox + (j.x + .5)*ts, k.oy + (j.y + .5)*ts, ts*.56 + Math.sin(t*6)*2, 0, TAU); g.stroke(); } } };
  // the power meter and the jam count, on the top band
  CX.hud = W => { const k = K(), g = k.g, G = k.G, p = G.pw; if (!p) return; const wide = W >= 640, x = wide ? 360 : W - 10; g.textAlign = wide ? 'left' : 'right'; g.font = '800 ' + (wide ? 14 : 12) + 'px "Uncut Sans",system-ui,sans-serif'; const low = p.f < 1;   /* next to the coins a minute (the arcade's own label sits top right) */
    g.fillStyle = low ? '#ff6a5a' : '#9fd8f0'; g.fillText('Power ' + Math.round(p.d) + ' / ' + Math.round(p.s) + (low ? ' · machines at ' + Math.round(p.f*100) + '%' : ''), x, 24);
    const n = jamOn ? jamList.length : 0; if (jamOn) { g.fillStyle = n ? '#ff6a5a' : '#D5F367'; const jt = n ? n + ' stuck (J)' : 'Nothing stuck (J)'; if (wide) { g.font = '800 14px "Uncut Sans",system-ui,sans-serif'; g.fillText(jt, x + g.measureText('Power ' + Math.round(p.d) + ' / ' + Math.round(p.s) + (low ? ' · machines at ' + Math.round(p.f*100) + '%' : '')).width + 20, 24); } } g.textAlign = 'left'; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); if (!kdOn) { kdOn = true; document.addEventListener('keydown', kd); } jamOn = false; };
  const ld = CX.loaded; CX.loaded = G => { init(); if (ld) ld(G); if (G.pwBase == null) G.pwBase = Math.max(BASE_MIN, Math.ceil(CX.fullUse(G)*1.1)); };
  init();
})();
