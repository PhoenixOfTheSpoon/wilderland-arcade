// THE WILDS · tiers (the-wilds-tiers.js, builds 25p + 25r). Jonah's 13 tiers, in his order (W.TIERS).
// His rules: "every 3 milestones your class upgrades execpt for the 13th you upgrade there too" (the trade grows at tiers 3, 6, 9, 12, 13), and, after 25p:
// "getting higher is still SO DANG EASY make it SO DANG IMPOSSIBLE I want complaints of I can't get higher this isn't fair (not just a single hard task but so much to do)".
// So a tier is now a LIST. For tier t (1 to 13) ALL of this, counted from your last tier:
//   glow            25x (Jonah: 'the ammount of glow needed is rediculous'): 100 x 1.6^(t-1): 100, 160, 256, 410 ... about 28,000 for the last (was 300 x 3^(t-1), 159 million)
//   each kind       10 x t Husks, 10 x t Ash Moths and 10 x t Rail Hounds put down
//   untouched       5 + 3t enemies in a row without being hit once
//   every fire      rest at every fire in the Wilds (all of them, again, each tier)
//   the Yard        cross the Greywater Yard t times without a cart touching you
//   level           3 x t
//   cinders         40 x t x t, paid when the tier is yours
//   the flame       25u (Jonah: 'I want tedious not some insanely hard catch the flame I want TEDIOUS'): now only a small ritual. 3 easy catches, the same at every tier; a miss costs NOTHING, you just go again.
//                   The climb is hard because the LIST is long, not because of a reflex test.
// Nothing else is ever taken: not a tier, not a level, not a kill count. Every tier still gives +5% damage; the trade grows at 3, 6, 9, 12, 13.
// (Inspired by progression stories in general, as he asked; no name, term or line comes from any book.) EVERY number is a proposal (MORNING-REPORT 143).
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, UP = [3, 6, 9, 12, 13], MAX = 13, KINDS = ['husk', 'moth', 'hound'];
  const need = t => Math.round(100*Math.pow(1.6, t - 1));
  const name = t => t > 0 ? W.TIERS[t - 1] : 'No tier';
  const ups = S => UP.filter(t => (S.tier | 0) >= t).length;
  const fires = () => { const out = []; for (const a in W.AREAS) { if (W.AREAS[a].noTier) continue; for (const f of W.AREAS[a].fires || []) out.push(a + ':' + f.id); } return out; };   /* 30d: new worlds' fires (noTier) do not count until Jonah says */
  const T0 = S => { S.tq = S.tq || {}; const q = S.tq; q.k = q.k || {}; q.f = q.f || []; q.run = q.run | 0; q.best = q.best | 0; q.yard = q.yard | 0; return q; };
  // TIER-LISTS (26v, Jonah: "this is just a more annoying repeat"): every tier now has its OWN short list instead of the same nine rows with bigger numbers.
  // On every tier: glow, your level, the cinder price. Then two or three things that belong to that tier only. Counts already made carry over (same counters as before).
  // Row kinds: ['k', enemy, n] put down n of one enemy · ['run', n] n enemies in a row without being hit · ['fires', n] rest at n different fires (0 = every fire) · ['yard', n] cross Greywater Yard untouched n times · ['boss', n] beat Aurel n times. All numbers are proposals.
  // 27d (Jonah, on "Greywater Yard crossed untouched 0 / 4": "dumb"): no tier asks for Yard crossings any more.
  const LISTS = {1:[['k', 'husk', 10], ['fires', 3]], 2:[['k', 'moth', 15], ['run', 8]], 3:[['k', 'hound', 20], ['run', 10]], 4:[['k', 'crab', 12], ['fires', 0]], 5:[['k', 'thief', 10], ['run', 15]], 6:[['k', 'crow', 15], ['boss', 1]],
    7:[['k', 'husk', 40], ['k', 'moth', 40], ['k', 'crab', 15]], 8:[['k', 'crab', 30], ['k', 'hound', 40], ['boss', 2]], 9:[['run', 30], ['fires', 0], ['k', 'thief', 25]], 10:[['k', 'husk', 30], ['k', 'moth', 30], ['k', 'hound', 30], ['k', 'crab', 30]],
    11:[['boss', 3], ['k', 'thief', 30], ['k', 'crow', 40]], 12:[['run', 45], ['k', 'crab', 60], ['k', 'crow', 60]], 13:[['fires', 0], ['boss', 5], ['k', 'thief', 50], ['run', 60]]};
  const bossN = (S, q) => { const n = (S.boss && S.boss.n) | 0; if (q.b0 == null) q.b0 = n; return Math.max(0, n - q.b0); };   /* wins since this tier's list began */
  const tasks = S => { const t = (S.tier | 0) + 1, q = T0(S), F = fires(), out = []; if (t > MAX) return out; const add = (text, have, want) => out.push({text, have:Math.min(have, want), want, ok:have >= want});
    add('Glow in your lamp', S.glow | 0, need(t));
    for (const r of LISTS[t] || []) { if (r[0] == 'k') add(((W.FOES[r[1]] || {}).n || r[1]) + 's put down', q.k[r[1]] | 0, r[2]); else if (r[0] == 'run') add('Enemies in a row without being hit', q.best, r[1]); else if (r[0] == 'fires') { const all = F.filter(f => q.f.includes(f)).length; if (r[1]) add('Different fires rested at', Math.max(all, q.f.length), r[1]); else add('Fires rested at (every fire in the Wilds)', all, F.length); } else if (r[0] == 'yard') add('Greywater Yard crossed untouched', q.yard, r[1]); else if (r[0] == 'boss') add('Aurel beaten (light the altar to call him back)', bossN(S, q), r[1]); }
    add('Your level', S.lvl | 0, 3*t); add('Cinders to pay for the tier', S.cin | 0, 40*t*t); return out; };
  const left = S => tasks(S).filter(o => !o.ok).length;
  const full = S => (S.tier | 0) < MAX && left(S) == 0;
  const glowFull = S => (S.tier | 0) < MAX && (S.glow | 0) >= need((S.tier | 0) + 1);
  const add = (S, n) => { if ((S.tier | 0) >= MAX) return false; const was = glowFull(S); S.glow = Math.min(need((S.tier | 0) + 1), (S.glow | 0) + Math.max(0, Math.round(n))); return !was && glowFull(S); };
  const onKill = (S, k) => { const q = T0(S); q.k[k] = (q.k[k] | 0) + 1; q.run++; if (q.run > q.best) q.best = q.run; };
  const onHurt = S => { T0(S).run = 0; };
  const onFire = (S, key) => { const A2 = W.AREAS[String(key).split(':')[0]]; if (A2 && A2.noTier) return; const q = T0(S); if (!q.f.includes(key)) q.f.push(key); };
  const onYard = S => { T0(S).yard++; };
  const dmg = S => Math.pow(1.08, S.tier | 0);   /* 30c (brief Part 1: 'tier damage also grows faster than +5% per tier'): x1.08 a tier (Diamond x1.85, Electric x2.72; was 1.4 / 1.65) */
  const atk = S => { const a = Object.assign({}, (W.CLASSES[S.cls] || W.CLASSES.none).atk), u = ups(S); a.dmg += u; if (S.cls == 'warrior') a.reach += 4*u; if (S.cls == 'archer') a.range += 30*u; if (S.cls == 'mage') a.pierce = (a.pierce || 0) + u; return W.asc ? W.asc.mod(a, S) : a; };   /* 30c: trade ascensions (the-wilds-ascend.js) */
  const hearts = S => (S.cls == 'tank' ? ups(S) : 0) + (W.asc ? W.asc.hearts(S) : 0);
  // ---- steadying the flame ----
  let T = null;
  const rules = t => ({rounds:3, speed:1.5, width:.3, time:12});
  const zone = () => { T.zc = .15 + Math.random()*.7; T.left = T.R.time; };
  const start = () => { const sh = W.sh, S = sh.S(); if (!full(S)) { const n = left(S); if ((S.tier | 0) < MAX) sh.say('Not yet. ' + n + ' thing' + (n == 1 ? '' : 's') + ' left before the flame. Press G to see them.', 5); return false; } const t = (S.tier | 0) + 1; T = {t, R:rules(t), n:0, ph:Math.random()*6, m:0, zc:.5, left:5}; zone(); sh.openP({k:'trial'}); return true; };
  const fail = (why, quit) => { const sh = W.sh; if (quit) { T = null; sh.closeP(); return sh.say('You step back from the fire. Nothing is lost. Come back when you like.', 4); } T.n = 0; zone(); sh.say(why + ' Nothing is lost. Go again.', 3); };
  const win = () => { const sh = W.sh, S = sh.S(); S.cin = Math.max(0, (S.cin | 0) - 40*T.t*T.t); S.tier = T.t; S.glow = 0; S.tq = {}; S.hp = sh.maxHp(S); sh.save(); const grew = UP.includes(T.t); T = null; sh.closeP(); W.play.fx && W.play.fx(); sh.say('You are ' + name(S.tier) + '.' + (grew && S.cls != 'none' ? ' Your trade ascends.' : '') + ' The next list is a different one.', 7); if (grew && W.asc) W.asc.ascend(S); };   /* 30c: the ascension scene */
  const press = c => { if (!T) return; if (c == 'me') return fail('', true); if (c != 'use' && c != 'jump' && c != 'hit') return; if (Math.abs(T.m - T.zc) <= T.R.width/2) { T.n++; if (T.n >= T.R.rounds) win(); else zone(); } else fail('The flame slipped.'); };
  const tick = dt => { if (!T) return; T.ph += dt*T.R.speed; T.m = (Math.sin(T.ph) + 1)/2; T.left -= dt; if (T.left <= 0) fail('You waited too long.'); };
  const draw = (g, t) => { if (!T) return; const sh = W.sh, F = sh.FONT, x0 = 70, w = 340, y = 132; g.fillStyle = 'rgba(29,26,24,.93)'; g.fillRect(40, 44, 400, 180); g.strokeStyle = '#f2c84b'; g.lineWidth = 1.5; g.strokeRect(40, 44, 400, 180);
    g.textAlign = 'center'; g.fillStyle = '#f2c84b'; g.font = '800 13px ' + F; g.fillText('STEADY THE FLAME: ' + name(T.t).toUpperCase(), 240, 66); g.fillStyle = '#efe6d6'; g.font = '10px ' + F; g.fillText('Press E (or tap) when the spark is inside the gold mark.', 240, 84); g.fillText('Catch ' + T.n + ' of ' + T.R.rounds + '.   A miss costs nothing: you go again.', 240, 98);
    g.fillStyle = '#3d3631'; g.fillRect(x0, y, w, 16); g.fillStyle = '#f2c84b'; g.fillRect(x0 + (T.zc - T.R.width/2)*w, y, T.R.width*w, 16); g.strokeStyle = '#efe6d6'; g.strokeRect(x0, y, w, 16); g.fillStyle = '#fff'; g.fillRect(x0 + T.m*w - 2, y - 5, 4, 26); g.strokeStyle = '#1d1a18'; g.strokeRect(x0 + T.m*w - 2, y - 5, 4, 26);
    g.fillStyle = '#3d3631'; g.fillRect(x0, 162, w, 4); g.fillStyle = '#c8553a'; g.fillRect(x0, 162, w*Math.max(0, T.left/T.R.time), 4); const pw = Math.min(14, 300/T.R.rounds); for (let i = 0; i < T.R.rounds; i++) { g.fillStyle = i < T.n ? '#f2c84b' : '#5a4c40'; g.fillRect(240 - T.R.rounds*pw/2 + i*pw, 178, pw - 3, 10); }
    sh.B(190, 198, 100, 20, 'Now (E)', () => press('use')); sh.B(350, 198, 80, 20, 'Later (C)', () => press('me')); };
  // ---- the list (G) ----
  const fmt = n => n >= 1e6 ? (n/1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : Math.round(n).toLocaleString('en-US');
  const drawList = (g, S) => { const sh = W.sh, F = sh.FONT, t = (S.tier | 0) + 1, L = tasks(S); g.fillStyle = 'rgba(29,26,24,.94)'; g.fillRect(30, 10, 420, 250); g.strokeStyle = '#f2c84b'; g.lineWidth = 1.5; g.strokeRect(30, 10, 420, 250); g.textAlign = 'center'; g.fillStyle = '#f2c84b'; g.font = '800 12px ' + F;
    if (t > MAX) { g.fillText('ELECTRIC. There is nothing above you.', 240, 120); sh.B(190, 232, 100, 20, 'Back (G)', sh.closeP); return; }
    g.fillText('TO BECOME ' + name(t).toUpperCase() + ' (tier ' + t + ' of 13)', 240, 28); g.font = '8px ' + F; g.fillStyle = '#b9a88e'; g.fillText('All of it, counted since your last tier. Then rest at a fire and press E again.', 240, 40);
    L.forEach((o, i) => { const y = 54 + i*18; g.textAlign = 'left'; g.font = '700 9px ' + F; g.fillStyle = o.ok ? '#7fbf6a' : '#efe6d6'; g.fillText((o.ok ? 'DONE  ' : '          ') + o.text, 44, y + 9); g.textAlign = 'right'; g.fillText(fmt(o.have) + ' / ' + fmt(o.want), 436, y + 9); g.fillStyle = '#3d3631'; g.fillRect(44, y + 12, 392, 2.5); g.fillStyle = o.ok ? '#7fbf6a' : '#f2c84b'; g.fillRect(44, y + 12, 392*Math.min(1, o.have/o.want), 2.5); });
    const R = rules(t); g.textAlign = 'center'; g.font = '8px ' + F; g.fillStyle = '#b9a88e'; g.fillText('Then steady the flame at a fire: ' + R.rounds + ' easy catches. A miss costs nothing.', 240, 224); sh.B(190, 234, 100, 20, 'Back (G)', sh.closeP); };
  // the glow meter in the top bar
  const meter = (g, S, x, y) => { const t = (S.tier | 0), F = W.sh.FONT; g.textAlign = 'left'; g.font = '700 8px ' + F; const tx = t >= MAX ? 'ELECTRIC' : name(t) + ' · glow ' + fmt(S.glow | 0) + ' / ' + fmt(need(t + 1)) + ' · G: ' + left(S) + ' to do'; g.fillStyle = '#1d1a18'; g.fillText(tx, x + .6, y + .6); g.fillStyle = '#f2c84b'; g.fillText(tx, x, y); g.fillStyle = 'rgba(29,26,24,.5)'; g.fillRect(x, y + 3, 130, 4); g.fillStyle = '#f2c84b'; g.fillRect(x, y + 3, 130*(t >= MAX ? 1 : Math.min(1, (S.glow | 0)/need(t + 1))), 4); g.strokeStyle = '#1d1a18'; g.lineWidth = 1; g.strokeRect(x + .5, y + 3.5, 129, 3); };
  W.tiers = {LISTS, UP, MAX, KINDS, need, name, ups, tasks, left, full, glowFull, add, onKill, onHurt, onFire, onYard, fires, dmg, atk, hearts, rules, start, press, tick, draw, drawList, meter, state:() => T};
})();
