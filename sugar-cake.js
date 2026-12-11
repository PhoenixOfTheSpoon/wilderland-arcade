// Wilderland Arcade · SUGAR SIEGE · SUGAR CUBES, THE BOUNTY LIST and THE CAKE TANK (sugar-cake.js, 31y, stage 7 of specs/sugar-terrain.md).
// SUGAR CUBES: a new currency, NOT coins. You earn them by finishing the BOUNTY LIST: three kinds of enemy to defeat ("30 Broccoli Footsoldiers,
//   10 Kale Shieldbearers, 3 Avocado Tanks"). Kills count across all your levels (not Creative maps, not watching). A finished list pays its cubes
//   and a new list comes. Everyone starts with 3 cubes. Saved with your Sugar Siege progress (SV.cubes, SV.bounty) and merged across devices.
// What cubes buy: THE CAKE TANK (8 cubes, one per run) and castle levels 6-10 (Jonah's answer to question 200: "paid with a new currency earned from
//   a bounty list"; sugar-castle.js asks SS.cake for the price and the payment).
// THE CAKE TANK: one of a kind. It rolls out of the keep along the road to wherever the Broccoli Army is thickest, fires a HUGE FROSTING CANNON
//   (long range, big splash), rattles a SPRINKLE MACHINE GUN at anything close, and every 5 seconds of battle serves the keep a slice (repairs 2%).
//   It cannot be knocked out. It stays with you for the whole level once built.
(function () {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, CK = SS.cake = {};
  const TANK_COST = 8, CASTLE = {6:2, 7:3, 8:4, 9:5, 10:6}, START = 3;
  const D = () => SS._dbg && SS._dbg(), SV = () => D() && D().SV;
  CK.TANK_COST = TANK_COST; CK.CASTLE = CASTLE;
  // ---------- cubes ----------
  const init = sv => { if (!sv) return; if (sv.cubes == null) { sv.cubes = START; sv.cubesT = Date.now(); } if (!sv.bounty) sv.bounty = newList(sv); };
  CK.cubes = () => { const sv = SV(); init(sv); return sv ? sv.cubes : 0; };
  CK.spend = n => { const sv = SV(); init(sv); if (!sv || sv.cubes < n) return false; sv.cubes -= n; sv.cubesT = Date.now(); D().save(); return true; };
  CK.give = n => { const sv = SV(); init(sv); sv.cubes += n; sv.cubesAll = (sv.cubesAll || 0) + n; sv.cubesT = Date.now(); D().save(); };
  CK.merge = (sv, c) => { if (c && c.cubes != null && (c.cubesT || 0) > (sv.cubesT || 0)) { sv.cubes = c.cubes; sv.cubesT = c.cubesT; sv.cubesAll = Math.max(sv.cubesAll || 0, c.cubesAll || 0); if (c.bounty) sv.bounty = c.bounty; } };
  // ---------- the bounty list ----------
  const SIZE = {foot:30, celery:25, kale:10, spinach:6, lettuce:8, bomber:10, drill:4, avocado:3, carrot:5, shroom:5};
  const maxLv = sv => { let m = 1; for (let n = 2; n <= 24; n++) if (sv.done && sv.done[n - 1]) m = n; return m; };   /* the highest level you have opened */
  const newList = sv => { const EN = SS.X ? SS.X.EN : {}, lv = maxLv(sv), pool = Object.keys(SIZE).filter(k => EN[k] && EN[k].from <= Math.max(1, lv)), pick = [];
    const R = Math.random; while (pick.length < 3 && pool.length) { const i = Math.floor(R()*pool.length); pick.push(pool.splice(i, 1)[0]); } if (!pick.length) pick.push('foot');
    const list = pick.map(k => ({k, n:SIZE[k] + Math.floor(lv/4)*Math.ceil(SIZE[k]/5), got:0})); const tough = pick.some(k => ['avocado', 'drill', 'spinach'].includes(k));
    return {list, pay:3 + (tough ? 1 : 0), n:((sv.bounty && sv.bounty.n) || 0) + 1}; };
  CK.newList = () => { const sv = SV(); sv.bounty = newList(sv); D().save(); return sv.bounty; };
  CK.onKill = (e, X) => { const R = X.R; if (!R || R.cm || X.watching || !e || !e.k) return; const sv = SV(); init(sv); const it = sv.bounty.list.find(q => q.k == e.k && q.got < q.n); if (!it) return; it.got++;
    if (sv.bounty.list.every(q => q.got >= q.n)) { const pay = sv.bounty.pay; CK.give(pay); X.say('Bounty list done! +' + pay + ' Sugar Cubes', 3.4); X.sfx('win'); sv.bounty = newList(sv); sv.bountiesDone = (sv.bountiesDone || 0) + 1; D().save(); } };
  // ---------- the Cake Tank ----------
  let T = null;   // where it is now (not saved: it rolls out of the keep again when you come back)
  const st = X => ({cannon:{rng:320, cd:2.4, dmg:90*(1 + .06*X.R.n), splash:80}, gun:{rng:180, cd:.12, dmg:3.2*(1 + .06*X.R.n)}});
  CK.has = X => !!(X.R && X.R.cake);
  CK.build = X => { const R = X.R; if (!R || R.cake) return 'You already have the Cake Tank on this level'; if (R.cm) return 'The Cake Tank is not for Creative maps'; if (!CK.spend(TANK_COST)) return 'It costs ' + TANK_COST + ' Sugar Cubes (finish the bounty list to earn them)';
    R.cake = {at:Date.now()}; T = null; const k = X.KEEP(); X.fxBurst(k.x + 40, k.y, 60, '#ff8ad8'); X.say('THE CAKE TANK rolls out!', 3); X.sfx('win'); D().save(); return ''; };
  const keepSpot = X => { const k = X.KEEP(); return {x:k.x + 70, y:k.y + 8}; };
  CK.tick = (dt, X) => { const R = X.R, L = X.L; if (!R || !R.cake || !L) { T = null; return; } if (!T || T.L !== L) { const s = keepSpot(X); T = {L, x:s.x, y:s.y, cd:1, gcd:0, heal:5, aim:0, gaim:0, roll:0}; }
    const E = X.enemies.filter(e => !e.dead).concat(X.boss && !X.boss.dead ? [X.boss] : []), S = st(X), k = X.KEEP();
    // where to go: the enemy closest to the keep (the front of the army); stop when it is in cannon range
    let goal = null; if (E.length) { let best = 1e9; for (const e of E) { const d = Math.hypot(e.x - k.x, e.y - k.y); if (d < best) { best = d; goal = e; } } }
    const dest = goal ? (Math.hypot(goal.x - T.x, goal.y - T.y) > S.cannon.rng*.7 ? goal : null) : keepSpot(X);
    // it rolls along the road: a route to the goal from the game's own route finder (refreshed twice a second), one tile at a time
    if (dest && (R.phase == 'wave' || !goal) && Math.hypot(dest.x - T.x, dest.y - T.y) > 14) { const TS = X.TS, GW = X.GW, GH = X.GH, gi = Math.floor(dest.y/TS)*GW + Math.floor(dest.x/TS);
      T.ft = (T.ft || 0) - dt; if (T.ft <= 0 || T.gi != gi) { T.ft = .5; T.gi = gi; try { T.F = D().field(L, false, gi); } catch (e) { T.F = null; } }
      const F = T.F, cx = Math.floor(T.x/TS), cy = Math.floor(T.y/TS); let nx = dest.x, ny = dest.y;
      if (F && F[cy*GW + cx] < 1e8) { let best = F[cy*GW + cx], bx = cx, by = cy; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x2 = cx + dx, y2 = cy + dy; if ((!dx && !dy) || x2 < 0 || y2 < 0 || x2 >= GW || y2 >= GH) continue; const v = F[y2*GW + x2]; if (v < best) { best = v; bx = x2; by = y2; } } if (bx != cx || by != cy) { nx = (bx + .5)*TS; ny = (by + .5)*TS; } }
      const d = Math.hypot(nx - T.x, ny - T.y); if (d > 1) { const sp = Math.min(d, 60*dt); T.x += (nx - T.x)/d*sp; T.y += (ny - T.y)/d*sp; T.roll += sp; } }
    if (R.phase != 'wave') return;
    // the frosting cannon: aim where the most enemies stand together
    T.cd -= dt; if (T.cd <= 0) { let tg = null, most = 0; for (const e of E) { if (Math.hypot(e.x - T.x, e.y - T.y) > S.cannon.rng) continue; const n = E.reduce((a, o) => a + (Math.hypot(o.x - e.x, o.y - e.y) < S.cannon.splash ? 1 : 0), 0); if (n > most) { most = n; tg = e; } }
      if (tg) { T.cd = S.cannon.cd; T.aim = Math.atan2(tg.y - T.y, tg.x - T.x); X.shoot({x:T.x + Math.cos(T.aim)*26, y:T.y - 22 + Math.sin(T.aim)*26, tg, sp:330, dmg:S.cannon.dmg, splash:S.cannon.splash, kind:'cake', from:'tower', life:3, sticky:1}); X.sfx('hit'); X.fxBurst(T.x, T.y - 26, 8, '#ffffff'); } else T.cd = .2; }
    // the sprinkle machine gun: the nearest enemy close by
    T.gcd -= dt; if (T.gcd <= 0) { let tg = null, bd = S.gun.rng; for (const e of E) { const d = Math.hypot(e.x - T.x, e.y - T.y); if (d < bd) { bd = d; tg = e; } } if (tg) { T.gcd = S.gun.cd; T.gaim = Math.atan2(tg.y - T.y, tg.x - T.x); X.shoot({x:T.x + Math.cos(T.gaim)*16, y:T.y - 8, tg, sp:520, dmg:S.gun.dmg, kind:'sprinkle', from:'tower', life:1.2}); } else T.gcd = .15; }
    // a slice for the keep
    T.heal -= dt; if (T.heal <= 0) { T.heal = 5; const D2 = D(), max = D2.keepMax(); if (R.keepHP < max) { R.keepHP = Math.min(max, R.keepHP + max*.02); X.fxText(k.x, k.y - 50, '+slice', '#ff5f9e'); } } };
  CK.pos = () => T && {x:T.x, y:T.y};
  CK.draw = (g, X) => { if (!X.R || !X.R.cake || !T) return; const x = T.x, y = T.y, t = X.t;
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(60,20,40,.22)'; g.beginPath(); g.ellipse(0, 14, 34, 9, 0, 0, TAU); g.fill();
    // treads
    g.fillStyle = '#4a3040'; X.rr(g, -32, 2, 64, 14, 7); g.fill(); g.fillStyle = '#7a5a6a'; for (let i = 0; i < 6; i++) { const ox = ((i*11 + T.roll) % 66) - 31; X.circ(g, ox, 9, 3.4, '#7a5a6a'); }
    // two tiers of cake with frosting drips
    g.fillStyle = '#f7d9a8'; X.rr(g, -27, -16, 54, 20, 5); g.fill(); g.fillStyle = '#ff8ad8'; X.rr(g, -27, -18, 54, 8, 4); g.fill(); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-22 + i*9, -10, 3, 0, Math.PI); g.fill(); }
    g.fillStyle = '#fff3e0'; X.rr(g, -18, -34, 36, 18, 5); g.fill(); g.fillStyle = '#ffffff'; X.rr(g, -18, -36, 36, 7, 4); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-13 + i*9, -29, 2.6, 0, Math.PI); g.fill(); }
    for (let i = 0; i < 10; i++) { g.fillStyle = ['#ff5f9e', '#5fc8ff', '#ffe066', '#8ae05a', '#c88aff'][i % 5]; g.fillRect(-24 + (i*13) % 48, -6 + (i*7) % 8, 3, 1.5); }
    // the frosting cannon (a big piping bag) and the cherry
    g.save(); g.translate(0, -36); g.rotate(T.aim); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(30, -4); g.lineTo(30, 4); g.lineTo(-6, 8); g.closePath(); g.fill(); g.strokeStyle = '#e0c8d8'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#c8c8d8'; g.fillRect(28, -5, 6, 10); g.restore();
    X.circ(g, 0, -42, 5, '#e8304a'); g.strokeStyle = '#3a8a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(4, -54, 8, -52); g.stroke();
    // the sprinkle machine gun
    g.save(); g.translate(16, -6); g.rotate(T.gaim); g.fillStyle = '#7a4a2a'; g.fillRect(0, -2.5, 16, 5); g.fillStyle = '#ffe066'; g.fillRect(14, -1.5, 4 + Math.sin(t*40)*1.5, 3); g.restore();
    g.restore();
    g.fillStyle = 'rgba(122,40,80,.9)'; g.font = '900 9px ' + X.FONT; g.textAlign = 'center'; if (window.Arcade && window.Arcade.FT) window.Arcade.FT(g, 'CAKE TANK', x, y + 28); else g.fillText('CAKE TANK', x, y + 28); };
  // ---------- the Keep panel rows ----------
  CK.rows = (c, X, ui) => { const sv = SV(); init(sv); const R = X.R, b = sv.bounty;
    c.append(ui.row('Sugar Cubes: ' + sv.cubes, 'A special currency (not coins). Finish the bounty list to earn more.', []));
    c.append(ui.row('Bounty list (pays ' + b.pay + ' Sugar Cubes)', b.list.map(q => (q.got >= q.n ? '✔ ' : '') + Math.min(q.got, q.n) + '/' + q.n + ' ' + (X.EN[q.k] ? X.EN[q.k].n : q.k)).join(' · ') + ' · kills on any level count', []));
    if (!R.cm) { const has = !!R.cake, can = sv.cubes >= TANK_COST;
      c.append(ui.row('THE CAKE TANK · REALLY worth it!', has ? 'It is out there fighting for you on this level.' : 'Your one-of-a-kind super weapon: it rolls along the road to the thick of the battle, fires a HUGE frosting cannon (long range, big splash, sticky), rattles a sprinkle machine gun, and serves the keep a slice every 5 seconds (repairs it). It cannot be knocked out and stays the whole level. One per level.',
        has ? [] : [ui.B('Build · ' + TANK_COST + ' Sugar Cubes', () => { const w = CK.build(X); if (w) { ui.sfx('bad'); X.say(w, 2.6); } ui.save(); ui.renderUI(); }, {background:can ? '#ff5f9e' : '#c8a0b0'})])); } };
  CK.mapRow = (c, E) => { const sv = SV(); if (!sv) return; init(sv); c.append(E('div', {fontSize:'12px', fontWeight:700, marginTop:'8px'}, 'Sugar Cubes: ' + sv.cubes + ' · bounty list: ' + sv.bounty.list.map(q => Math.min(q.got, q.n) + '/' + q.n + ' ' + (SS.X && SS.X.EN[q.k] ? SS.X.EN[q.k].n : q.k)).join(', '))); };
})();
