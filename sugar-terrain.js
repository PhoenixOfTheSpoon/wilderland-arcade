// Wilderland Arcade · SUGAR SIEGE TERRAIN (sugar-terrain.js, stage 1 of the terrain + Lollipop Forest brief, Dec 10). Rules: specs/sugar-terrain.md.
// Nine new tile kinds after the old eight (G 0 .. KEEPT 7). sugar-siege.js asks this file through a few one-line hooks:
//   field cost (route finding), walkable (who can stand there), eStep (swimmers in the chocolate river), nextStep (swimmers' own route),
//   the enemy speed (slowM), the hero's and troops' speed, brambles and hard toffee each step, tower stats (hills, snow), and the reach check in genLevel.
// Nothing here changes a level by itself: tiles appear only on new layouts (stage 4), in Creative maps (stage 5) and in tests.
(function () {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {};
  const T = {GROVE:8, BOG:9, SNOW:10, HILL:11, CHOC:12, SAND:13, BRAM:14, CRYS:15, STUMP:16};
  // n: name · walk: anyone can stand there · cost: route cost (-1 never), costT for tanks, costS for swimmers · e: enemy speed · build: spots allowed
  // floods: a Fudge Flood can cover it · safe: a safe ring may cover it · bouncy: Bouncy Houses may stand on it · tip: the line shown on the field and in help
  const RULE = {
    8:{n:'Lollipop grove floor', walk:1, cost:2, e:.8, build:1, floods:1, safe:1, bouncy:1, tip:'Sticky wrappers: enemies walk at 80% speed.'},
    9:{n:'Caramel bog', walk:1, cost:3, e:.6, hero:.6, build:0, floods:0, safe:1, bouncy:0, tip:'Everyone wades at 60% speed, your hero and troops too. Fire hardens it into toffee for 20 s (full speed).'},
    10:{n:'Frosting snow', walk:1, cost:1, small:.75, build:1, floods:1, safe:1, bouncy:1, tip:'Small enemies slow to 75% and leave tracks. A Syrup Spout next to snow makes a 25% bigger puddle.'},
    11:{n:'Gumdrop hill', walk:1, cost:2, e:.75, build:1, floods:0, safe:1, bouncy:1, tip:'Enemies climb at 75% speed. Towers on a hill reach 20% further.'},
    12:{n:'Chocolate river', walk:0, cost:-1, costS:6, swim:.4, build:0, floods:1, safe:0, bouncy:0, tip:'Only small, light enemies swim it (at 40% speed). Bridges still work.'},
    13:{n:'Sprinkle sand', walk:1, cost:1, e:1.4, build:1, floods:1, safe:1, bouncy:1, tip:'Slippery: enemies run 40% faster. Wall it off or build round it.'},
    14:{n:'Licorice brambles', walk:1, cost:2, build:0, floods:1, safe:1, bouncy:0, hurt:3, tip:'Enemies lose 3 health a second pushing through. No building here.'},
    15:{n:'Candy crystal', walk:0, cost:-1, costT:-1, build:0, floods:0, safe:0, bouncy:0, tip:'A wall nothing can chew, not even tanks or the Potato Drill.'},
    16:{n:'Lollipop stump', walk:1, cost:1, build:0, floods:1, safe:1, bouncy:1, tip:'A tank chewed this tree. It may grow back between waves.'}};
  const isNew = v => v >= 8 && !!RULE[v];
  const EN = () => (SS._dbg && SS._dbg().EN) || (SS.X && SS.X.EN) || {};
  // small, light enemies: the Broccoli Footsoldier, the Celery Spearman and the Brussels Sprout Bomber (radius 9 or less, not a tank, drill or boss)
  const small = (e, X) => { if (!e || e.B || (X && X.boss === e)) return false; const d = (X && X.EN || EN())[e.k]; return !!d && d.r <= 9 && !d.tank && !d.drill; };
  const tileAt = (X, x, y) => { const L = X.L, TS = X.TS, GW = X.GW, GH = X.GH, tx = Math.max(0, Math.min(GW - 1, Math.floor(x/TS))), ty = Math.max(0, Math.min(GH - 1, Math.floor(y/TS))); return {i:ty*GW + tx, v:L.T[ty*GW + tx]}; };
  const hardAt = (X, i) => !!(X.L.hard && X.L.hard[i] > X.t);
  const R0 = {
    T, RULE, isNew, small,
    // route cost of tile v: tank === true for tanks / the Pumpkin, 'swim' for the swimmers' own route
    cost:(v, tank) => { const r = RULE[v]; if (!r) return 1; if (tank === 'swim' && r.costS != null) return r.costS; if (tank === true && r.costT != null) return r.costT; return r.cost; },
    floods:v => !RULE[v] || !!RULE[v].floods,
    walk:v => !!(RULE[v] && RULE[v].walk),
    build:v => !RULE[v] || !!RULE[v].build,
    swims:(e, X) => small(e, X),
    swimOk:(e, x, y, X) => { const t = tileAt(X, x, y); return t.v == T.CHOC && small(e, X); },
    hasSwim:L => { for (let i = 0; i < L.T.length; i++) if (L.T[i] == T.CHOC) return true; return false; },
    // enemy speed on the tile under it
    mulE:(e, X) => { const t = tileAt(X, e.x, e.y), r = RULE[t.v]; if (!r) return 1; if (t.v == T.BOG && hardAt(X, t.i)) return 1; if (t.v == T.CHOC) return r.swim; if (r.small) return small(e, X) ? r.small : 1; return r.e || 1; },
    // the hero (and troops) on bog: 60% unless it is hard toffee
    mulAt:(X, x, y) => { const t = tileAt(X, x, y), r = RULE[t.v]; if (!r || !r.hero) return 1; return hardAt(X, t.i) ? 1 : r.hero; },
    mulHero:X => X.hero ? R0.mulAt(X, X.hero.x, X.hero.y) : 1,
    // each step for each enemy: brambles hurt; a burning enemy on bog hardens it into toffee for 20 s; snow keeps a few tracks (look only)
    onE:(e, dt, X) => { const t = tileAt(X, e.x, e.y), r = RULE[t.v]; if (!r) return;
      if (r.hurt) X.hurtE(e, r.hurt*dt, true);
      if (t.v == T.BOG && e.burn > 0) { const L = X.L; L.hard = L.hard || {}; L.hard[t.i] = X.t + 20; }
      if (t.v == T.SNOW && (e.trk = (e.trk || 0) - dt) <= 0) { e.trk = .35; const L = X.L; (L.tracks = L.tracks || []).push({x:e.x, y:e.y, t:X.t}); if (L.tracks.length > 160) L.tracks.splice(0, L.tracks.length - 160); } },
    // tower stats: on a hill +20% range; a Syrup Spout touching snow makes a 25% bigger puddle
    tower:(b, i, s2, X) => { const sp = X.L && X.L.spots && X.L.spots[i]; if (!sp || !s2.rng) return; const GW = X.GW, T2 = X.L.T, at = (x, y) => (x < 0 || y < 0 || x >= GW || y >= X.GH) ? -1 : T2[y*GW + x];
      if (at(sp.x, sp.y) == T.HILL) { s2.rng *= 1.2; s2.hill = 1; }
      if (b.t == 'syrup') { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) if (at(sp.x + dx, sp.y + dy) == T.SNOW) { s2.rng *= 1.25; s2.snow = 1; break; } } },
    // the reach check in genLevel carves a way through blockers: candy crystal becomes grass, chocolate river becomes a bridge
    carve:v => v == T.CRYS ? 0 : v == T.CHOC ? 3 : null,
    tip:v => RULE[v] ? RULE[v].n + ': ' + RULE[v].tip : '',
    help:() => Object.keys(RULE).map(k => RULE[k].n + ': ' + RULE[k].tip)};
  SS.terr = R0;
})();
