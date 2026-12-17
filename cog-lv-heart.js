// Wilderland Arcade · COG HOLLOW · THE CLOCKWORK HEART, stage C4 (cog-lv-heart.js, 33z). specs/cog-levels.md, level `heart`:
//   "Its project needs goods from every level. New things: none. Project: The Heart, then endless tiers. Bonus everywhere: 1% sell price a tier."
// It opens, free, when Cloudshelf Mesa's Airship is finished (Jonah's choice 2). There is no hazard, no clock, no new building and no new item here:
// the land has only the usual ores, so blue steel, rope, obsidian, propellers and sailcloth have to be SENT here (Teleport Pads; Home supply).
// THE HEART (cog-project.js, PROJ.heart): four stages, each from two or more levels. Finishing it is TIER 1: everything sells for 1% more, everywhere.
// ENDLESS TIERS: after that the Project panel asks for one more load from every level, a bit bigger each time; each load is one more tier (+1%).
// Six quests from Lorna Brasswick, the winder (original).
// SAVED (only added fields): G.lv.open.heart, G.lv.q.heart, G.lv.pj.heart / G.lv.done.heart (cog-project.js) and G.lv.heart = {t, got} for the tiers
// after the first (made the first time something is delivered to a tier). Every number here is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(), LVX = CX.lv; if (!k0 || !LVX || !LVX.LV.heart) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', PCT = 1, GW = k0.GW, GH = k0.GH;
  const TIER = {clock:20, blue_steel:20, rope:40, obsidian:30, propeller:20};   // one thing from each of the five levels; tier n (n >= 2) asks for (n - 1) times this
  const inLv = () => LVX.cur() == 'heart', here = () => inLv() && !(CX.sub && CX.sub.inside && CX.sub.inside());
  const pjDone = id => !!(CX.proj && CX.proj.done(id));
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  // brass rings set into the ground round the middle of the map: only a picture, you can build on them
  const RING = new Uint8Array(GW*GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const d = Math.hypot(x - 21.5, (y - 12.5)*1.25); RING[y*GW + x] = Math.abs(d - 5) < .55 || Math.abs(d - 10) < .55 || Math.abs(d - 15.5) < .55 ? 1 : 0; }
  const L = LVX.LV.heart;
  Object.assign(L, {say:'The middle of the Hollow, where old brass rings lie in the ground. It needs something from everywhere.', rule:'Nothing new is dug here. The Heart is built from things made in EVERY level: send them here with Teleport Pads (on the Hollow Map, pick The Clockwork Heart as where a level\'s pads send things), then tap Project at the top. When the Heart is built, every further tier makes everything sell for 1% more, in every level.',
    plots:[['The Winding Yard', 0, 'The first ring: iron, coal, copper, stone, sand, wood and water.'], ['Spring Row', 25000, 'Open ground along the second ring; copper, iron, coal and tin.'], ['The Escapement', 75000, 'A wooded corner; tin, copper, sand, wood and water.'], ['Pendulum Deep', 200000, 'The far side of the rings; stone, coal, silver, oil and iron.']],
    nodes:[[8, 2, 'iron_ore'], [9, 2, 'iron_ore'], [3, 8, 'iron_ore'], [4, 8, 'iron_ore'], [12, 8, 'coal'], [13, 8, 'coal'], [2, 11, 'copper_ore'], [3, 11, 'copper_ore'], [17, 9, 'stone'], [18, 9, 'stone'], [0, 9, 'wood'], [0, 10, 'wood'], [10, 11, 'water'], [11, 11, 'water'], [15, 7, 'sand'], [16, 7, 'sand'],
      [33, 5, 'copper_ore'], [34, 5, 'copper_ore'], [35, 5, 'copper_ore'], [24, 11, 'iron_ore'], [25, 11, 'iron_ore'], [42, 11, 'coal'], [43, 11, 'coal'], [23, 1, 'tin_ore'], [24, 1, 'tin_ore'],
      [6, 21, 'tin_ore'], [7, 21, 'tin_ore'], [14, 16, 'copper_ore'], [15, 16, 'copper_ore'], [1, 14, 'wood'], [2, 14, 'wood'], [18, 23, 'water'], [19, 23, 'water'], [12, 24, 'sand'], [13, 24, 'sand'],
      [36, 20, 'stone'], [37, 20, 'stone'], [25, 15, 'coal'], [26, 15, 'coal'], [42, 15, 'silver_ore'], [43, 15, 'silver_ore'], [28, 23, 'stone'], [29, 23, 'stone'], [24, 20, 'oil'], [25, 20, 'oil'], [40, 24, 'iron_ore'], [41, 24, 'iron_ore']],
    ter:(x, y, r, r2) => RING[y*GW + x] ? 0 : r < .05 ? 1 : r2 < (x < 22 && y >= 13 ? .16 : .05) ? 2 : 0});
  try { Object.defineProperty(L, 'soon', {configurable:true, enumerable:true, get:() => pjDone('mesa') ? 0 : 2}); } catch (e) {}
  const openUp = G => { if (!G || !G.lv || !pjDone('mesa')) return false; G.lv.open = G.lv.open || {}; if (G.lv.open.heart) return false; G.lv.open.heart = 1; return true; };
  // ---------- tiers ----------
  const extra = G => { const h = G && G.lv && G.lv.heart; return h && typeof h == 'object' ? Math.max(0, Math.floor(Number(h.t) || 0)) : 0; };
  const tiers = () => { const k = K(), G = k && k.G; return pjDone('heart') ? 1 + extra(G) : 0; };
  const se0 = CX.sell; CX.sell = q => (se0 ? se0(q) : 1)*(1 + PCT/100*tiers());
  const ht = G => { const lv = G.lv; if (!lv.heart || typeof lv.heart != 'object') lv.heart = {t:0, got:{}}; lv.heart.got = lv.heart.got || {}; return lv.heart; };
  const need = () => { const m = tiers(), o = {}; for (const q in TIER) o[q] = TIER[q]*Math.max(1, m); return o; };   // the tier being built is number tiers() + 1
  const left = () => { const G = K().G, got = (G.lv.heart && G.lv.heart.got) || {}, N = need(), o = {}; for (const q in N) { const n = N[q] - (got[q] || 0); if (n > 0) o[q] = n; } return o; };
  const deliver = () => { if (!here() || !pjDone('heart')) return 0; const k = K(), G = k.G, Lf = left(); let moved = 0; G.store = G.store || {};
    for (const q in Lf) { const n = CX.takeAll ? CX.takeAll(G, q, Math.min(Lf[q], CX.haveAll(G, q))) : Math.min(Lf[q], Math.floor(G.store[q] || 0)); if (n > 0) { const H = ht(G); if (!CX.takeAll) G.store[q] -= n; H.got[q] = (H.got[q] || 0) + n; moved += n; } }
    if (moved && !Object.keys(left()).length) { const H = ht(G); H.t = extra(G) + 1; H.got = {}; k.say('The Heart is wound to tier ' + fmt(tiers()) + '! Everything now sells for ' + fmt(tiers()*PCT) + '% more, in every level.', 5); if (window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} }
    if (moved) k.save(); return moved; };
  const keepAll = () => { const G = K().G, Lf = left(); G.keep = G.keep || {}; G.store = G.store || {}; for (const q in Lf) G.keep[q] = Math.max(G.keep[q] || 0, (G.store[q] || 0) + Lf[q]); K().save(); };
  // ---------- the Heart ----------
  const gear = (g, x, y, r, n, a, fill) => { g.beginPath(); for (let i = 0; i < n*2; i++) { const rr = i % 2 ? r : r*.78, a0 = a + i*Math.PI/n, a1 = a + (i + 1)*Math.PI/n; g.lineTo(x + Math.cos(a0)*rr, y + Math.sin(a0)*rr); g.lineTo(x + Math.cos(a1 - .08)*rr, y + Math.sin(a1 - .08)*rr); } g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, r*.26, 0, TAU); g.fillStyle = INK; g.fill(); };
  const heartPath = g => { g.beginPath(); g.moveTo(240, 420); g.bezierCurveTo(40, 300, 60, 70, 240, 170); g.bezierCurveTo(420, 70, 440, 300, 240, 420); g.closePath(); };
  if (CX.proj) CX.proj.PROJ.heart = {n:'The Heart', who:'Lorna Brasswick', bonus:'Everything sells for 1% more in every level, for good, and every tier you wind after this adds 1% more.', say:'Every level has given the Hollow something. Wound together they will make it tick again.',
    stages:[['The Mainspring', {gear:300, blue_steel:200}], ['The Escapement', {rope:200, clock:150}], ['The Casing', {obsidian:250, cobalt_plate:200}], ['Winding the Heart', {propeller:150, sailcloth:150, clock:200, obsidian:200}]],
    doneLabel:() => 'Heart: tier ' + fmt(tiers()),
    after:(c, el) => { const k = K(), G = k.G, N = need(), got = (G.lv.heart && G.lv.heart.got) || {}, sec = el('div', {marginTop:'8px'}); sec.dataset.htPanel = '1';
      sec.append(el('div', {font:'900 15px ' + FONT}, 'The Heart is at tier ' + fmt(tiers()) + ': everything sells for ' + fmt(tiers()*PCT) + '% more.'), el('div', {fontSize:'13px', margin:'4px 0 6px'}, 'Tier ' + fmt(tiers() + 1) + ' needs one more load from every level. There is no last tier.'));
      for (const q in N) { const row = el('div', {display:'flex', alignItems:'center', gap:'8px', padding:'5px 0', borderBottom:'1px solid #c8c0b0', fontSize:'13px'}); if (CX.icon) row.append(CX.icon(q, 24)); row.append(el('b', {flex:'1'}, k.IT[q].n + ': ' + fmt(got[q] || 0) + ' of ' + fmt(N[q])), el('span', null, 'dock store has ' + fmt((G.store || {})[q] || 0))); sec.append(row); }
      if (!here()) { sec.append(el('div', {fontSize:'12px', color:'#5a4a2a', margin:'6px 0'}, 'Go to The Clockwork Heart to deliver.')); c.append(sec); return; }
      sec.append(el('div', {fontSize:'12px', color:'#5a4a2a', margin:'6px 0'}, 'Things are delivered from this level’s dock store. Teleport Pads in the other levels send them here.'));
      const b1 = CX.btn('Deliver what the dock store has', () => { const n = deliver(); if (!n) k.say('The dock store has none of these yet', 3); if (here()) CX.openProject(); }, {background:'#D5F367'}); b1.dataset.htGive = '1';
      const b2 = CX.btn('Make the dock save these', () => { keepAll(); k.say('The dock now saves what the next tier needs instead of selling it', 3.5); CX.openProject(); }, {background:'#fff'}); b2.dataset.htKeep = '1'; sec.append(b1, el('span', null, ' '), b2); c.append(sec); },
    draw:(g, t, f) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 8; const beat = 1 + .035*f*Math.max(0, Math.sin(t*4.2));
      g.fillStyle = 'rgba(242,180,65,' + (.22*f) + ')'; g.beginPath(); g.arc(240, 270, 150 + 70*f + Math.sin(t*4.2)*6, 0, TAU); g.fill();
      g.save(); g.translate(240, 280); g.scale(beat, beat); g.translate(-240, -280);
      g.lineWidth = 9; g.beginPath(); g.moveTo(392, 250); g.lineTo(440, 250); g.stroke(); g.beginPath(); g.ellipse(456, 250, 8 + 14*Math.abs(Math.cos(t*2.5*f)), 26, 0, 0, TAU); g.fillStyle = '#b5532f'; g.fill(); g.lineWidth = 7; g.stroke(); g.lineWidth = 8;   // the winding key, turning
      heartPath(g); g.fillStyle = '#d9a441'; g.fill(); g.save(); heartPath(g); g.clip(); g.fillStyle = 'rgba(18,19,19,.16)'; g.fillRect(270, 60, 220, 400); g.fillStyle = 'rgba(255,246,214,.3)'; g.fillRect(96, 130, 26, 110); g.restore(); heartPath(g); g.stroke();                // brass, lit from the left
      g.beginPath(); g.arc(240, 262, 78, 0, TAU); g.fillStyle = '#2a2630'; g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(240, 262, 74, 0, TAU); g.clip(); g.lineWidth = 5;                                                                                                  // the round window
      gear(g, 216, 250, 44, 9, t*1.4*f, '#E8C25A'); gear(g, 278, 290, 30, 7, -t*1.4*f*9/7 + .2, '#b5532f'); gear(g, 274, 222, 20, 6, t*2*f, '#c8c2ae'); g.restore(); g.lineWidth = 8; g.beginPath(); g.arc(240, 262, 78, 0, TAU); g.stroke();
      g.fillStyle = INK; for (const [x, y] of [[130, 200], [350, 200], [160, 300], [320, 300], [240, 380]]) { g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); } g.restore(); }};
  const fl0 = CX.floor; CX.floor = (x, y, px, py) => { const r = fl0 ? fl0(x, y, px, py) : false; if (!inLv() || !RING[y*GW + x]) return r; const k = K(), g = k.g, ts = k.ts;
    if (!r) { g.fillStyle = (x + y) % 2 ? '#3a3540' : '#36313c'; g.fillRect(px, py, ts, ts); } g.fillStyle = 'rgba(217,164,65,.3)'; g.fillRect(px, py, ts, ts); g.fillStyle = 'rgba(18,19,19,.3)'; const e = Math.max(1, ts*.08); g.fillRect(px, py + ts - e, ts, e); g.fillStyle = 'rgba(255,246,214,.28)'; g.fillRect(px, py, ts, e); return true; };
  const ld0 = CX.loaded; CX.loaded = G => { if (ld0) ld0(G); try { openUp(G); } catch (e) {} };
  // ---------- Lorna Brasswick's quests ----------
  const sto = (G, q) => Math.floor((G.store || {})[q] || 0), pst = G => (G.lv.pj && G.lv.pj.heart && G.lv.pj.heart.st) | 0;
  const Q = [
    ['Nothing new is dug here, but the usual ores are. Make The Clockwork Heart earn 200 coins a minute.', () => K().rateNow()*60 >= 200, 500],
    ['The Heart needs things from every level. In Coldiron Pass build a Teleport Pad, and on the Hollow Map send its things here. Have 20 blue steel in this level\'s dock store.', G => sto(G, 'blue_steel') >= 20, 1000],
    ['Now the other three: have 20 rope, 20 obsidian and 20 propellers in this level\'s dock store at the same time.', G => sto(G, 'rope') >= 20 && sto(G, 'obsidian') >= 20 && sto(G, 'propeller') >= 20, 2500],
    ['Tap Project at the top and build the first stage of the Heart: the Mainspring.', G => pst(G) >= 1 || pjDone('heart'), 5000],
    ['Make The Clockwork Heart earn 1,000 coins a minute.', () => K().rateNow()*60 >= 1000, 10000],
    ['Finish the Heart.', () => pjDone('heart'), 20000]];
  const qi = G => { const lv = G.lv; lv.q = lv.q || {}; return lv.q.heart | 0; };
  const ln0 = CX.quest && CX.quest.line; if (CX.quest) CX.quest.line = G => { if (!inLv() || !G.lv) return ln0 ? ln0(G) : ''; const i = qi(G); return i < Q.length ? 'LORNA BRASSWICK ' + (i + 1) + ' of ' + Q.length + ': ' + Q[i][0] + '  (+' + fmt(Q[i][2]) + ')' : 'The Clockwork Heart: every quest done. The Heart is at tier ' + fmt(tiers()) + '; tap Project at the top to wind it further.'; };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); const k = K(), G = k.G; if (!G || !G.lv) return; if (openUp(G)) { k.say('The Clockwork Heart is open! Tap Levels to travel there.', 5); k.save(); } if (!here()) return; const i = qi(G); if (i < Q.length && Q[i][1](G)) { G.coins += Q[i][2]; G.lv.q.heart = i + 1; k.say('Lorna Brasswick: well done! +' + fmt(Q[i][2]) + ' coins', 3.5); k.save(); } };
  CX.heart = {Q, TIER, PCT, RING:(x, y) => x >= 0 && y >= 0 && x < GW && y < GH && RING[y*GW + x] == 1, tiers, need, left, deliver, keepAll, state:() => ({tiers:tiers(), q:K().G && K().G.lv ? qi(K().G) : 0})};
})();
