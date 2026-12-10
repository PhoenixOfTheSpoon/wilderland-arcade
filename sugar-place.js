// Wilderland Arcade · SUGAR SIEGE placement (sugar-place.js, 23t): more strategic tower placement.
// 1. More spots at good places: path corners and bridge ends get extra spots, added AFTER the level's old spots (saved runs keep every building where it was).
// 2. Build anywhere: stand on (or tap) open grass close to the path and press E: up to CUSTOM_MAX of your own spots per level (saved in R.custom).
// 3. Combo bonuses between buildings within NEAR px of each other (see COMBOS). 4. Range circles while you choose or look at a building.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, CUSTOM_MAX = 999, NEAR = 170;   /* 25f (Jonah: 'the combos aren't working'): was 100, and on the new maps almost no two spots were that close */ //   // 24v (Jonah: 'make sure you can build on EVERY tile'): no limit any more (was 6)
const PL = SS.place = {CUSTOM_MAX, NEAR};
const G = 0, BRG = 3;
PL.COMBOS = [
  {k:'cheer', n:'Cookie Cheer', d:'+12% damage (a Gingerbread House is close)', ok:(b, o) => o.t == 'ginger' && b.t != 'ginger', fx:s => { if (s.dmg) s.dmg *= 1.12; }},
  {k:'look', n:'Lookouts', d:'+12% range (a Barracks is close)', ok:(b, o, X) => !!X.BT[o.t].bar && !X.BT[b.t].bar, fx:s => { if (s.rng) s.rng *= 1.12; }},
  {k:'twin', n:'Twin Towers', d:'+10% attack speed (the same tower is close)', ok:(b, o, X) => o.t == b.t && !X.BT[b.t].bar && !X.BT[b.t].gate && b.t != 'ginger', fx:s => { if (s.rate) s.rate *= 1.1; }},
  {k:'crystal', n:'Crystal Sprinkles', d:'darts pierce armor (a Rock Candy Spire is close)', ok:(b, o) => b.t == 'sprinkle' && o.t == 'rock', fx:s => { s.magic = 1; }},
  {k:'sticky', n:'Sticky Splash', d:'splash makes enemies sticky and slow (a Syrup Spout is close)', ok:(b, o) => b.t == 'gumball' && o.t == 'syrup', fx:s => { s.sticky = 1; }}];
const near = (X, i) => { const L = X.L, R = X.R, s = L.spots[i], out = []; if (!s) return out; R.spots.forEach((o, j) => { if (!o || o.rub || j == i) return; const t2 = L.spots[j]; if (t2 && Math.hypot(t2.px - s.px, t2.py - s.py) <= NEAR) out.push(o); }); return out; };
// the combos a building gets right now (names), applying them to its stats s when given
PL.combo = (b, i, s, X) => { if (i < 0 || !X.R) return []; const nb = near(X, i), got = []; for (const C of PL.COMBOS) if (nb.some(o => C.ok(b, o, X))) { got.push(C); if (s) C.fx(s); } return got; };
const types = (L, X, x, y) => Object.keys(X.BT).filter(k => X.BT[k].from <= L.n && !X.BT[k].gate && (SS.forest ? SS.forest.allow(k, L, x, y) : k != 'ltree'));   /* 31p: the Lollipop Tree only on grove floor; a tower in a tree only the shooting kinds */
const mk = (L, x, y, opts, extra) => { const s = Object.assign({x, y, opts, i:L.spots.length, px:(x + .5)*32, py:(y + .5)*32}, extra); L.spots.push(s); return s; };
// 1. called by genLevel before the spots get their positions; extra spots go at the END of L.spots
PL.extraSpots = (L, at, GW, GH, X) => { const P = L.path, isP = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && P.has(y*GW + x), good = [];
  for (const i of P) { const x = i % GW, y = (i/GW) | 0; if (x < 8 || x > GW - 3) continue; const h = isP(x - 1, y) || isP(x + 1, y), v = isP(x, y - 1) || isP(x, y + 1); if ((h && v) || at(x, y) == BRG) good.push({x, y}); }
  good.sort((a, b) => ((a.x*31 + a.y*17 + L.n*7) % 23) - ((b.x*31 + b.y*17 + L.n*7) % 23));
  const ty = types(L, X).filter(k => k != 'ginger'), want = 3 + Math.min(3, Math.floor(L.n/6)); let added = 0;
  for (const c of good) { if (added >= want) break; for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0], [1, -1], [-1, 1], [1, 1], [-1, -1]]) { const x = c.x + dx, y = c.y + dy; if (x < 6 || at(x, y) != G || isP(x, y) || L.spots.some(o => Math.abs(o.x - x) + Math.abs(o.y - y) < 3)) continue;
    const k = added; mk(L, x, y, [ty[k % ty.length], ty[(k + 1) % ty.length], ty[(k + 2) % ty.length]].filter((v, j, a) => a.indexOf(v) == j), {good:1}); added++; break; } } };
// 2. build anywhere
PL.count = R => (R.custom || []).length;
PL.canPlace = (X, tx, ty) => { const L = X.L, R = X.R, GW = X.GW; if (!L || !R || PL.count(R) >= CUSTOM_MAX) return false; if (tx < 0 || ty < 0 || tx >= GW || ty >= X.GH || (L.T[ty*GW + tx] != G && !(L.T[ty*GW + tx] >= 8 && SS.terr && SS.terr.build(L.T[ty*GW + tx])) && !(L.T[ty*GW + tx] == 4 && SS.forest)) || L.path.has(ty*GW + tx)) return false;   /* sugar-terrain.js: grove floor, snow, hills and sand can be built on too */
  if ((L.sp || []).some(s => Math.abs(s.x - tx) <= 1 && Math.abs(s.y - ty) <= 1)) return false;   // not on a Broccoli Field
  return !L.spots.some(o => o.x == tx && o.y == ty); };   // 24v: every open grass tile that is not on the enemies' road (it used to need the road within 2 tiles and 3 tiles between spots)
PL.why = (X, tx, ty) => 'You can build on any open grass that is not on the enemies’ road: stand on it and press E, or tap it';
PL.add = (X, tx, ty) => { const L = X.L, R = X.R; if (!PL.canPlace(X, tx, ty)) return -1; (R.custom = R.custom || []).push({x:tx, y:ty}); const s = mk(L, tx, ty, types(L, X, tx, ty), {custom:1}); R.spots[s.i] = null; return s.i; };
PL.remove = (X, i) => { const L = X.L, R = X.R, s = L.spots[i]; if (!s || !s.custom || R.spots[i] || i != L.spots.length - 1) return; L.spots.pop(); R.spots.length = L.spots.length; R.custom.pop(); };
// called by startLevel: put back your own spots, and give older saved runs a place for the new spots
PL.restore = (X) => { const L = X.L, R = X.R; for (const c of R.custom || []) mk(L, c.x, c.y, types(L, X, c.x, c.y), {custom:1}); while (R.spots.length < L.spots.length) R.spots.push(null); };
// 4. drawing (world coordinates): range circles for the open panel, gold dotted links to combo partners, and a hint square where you can build
PL.draw = (g, panel, X, bStats) => { const L = X.L, R = X.R, t = X.t; if (!L || !R) return; g.save();
  const ringAt = (x, y, r, col) => { g.strokeStyle = col; g.lineWidth = 2; g.setLineDash([6, 5]); g.lineDashOffset = -t*12; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = col.replace(/[\d.]+\)$/, '.07)'); g.fill(); g.setLineDash([]); };
  const cols = ['rgba(228,88,143,.85)', 'rgba(70,140,230,.85)', 'rgba(120,180,60,.85)'];
  if (panel && (panel.k == 'spot' || panel.k == 'place')) { const s = panel.k == 'spot' ? L.spots[panel.i] : {px:(panel.x + .5)*32, py:(panel.y + .5)*32, opts:types(L, X)}; const b = panel.k == 'spot' ? R.spots[panel.i] : null; if (s) {
    if (b && !b.rub) { const st = bStats(b); if (st.rng) ringAt(s.px, s.py, st.rng, cols[0]); const i = panel.i; R.spots.forEach((o, j) => { if (!o || o.rub || j == i) return; const t2 = L.spots[j]; if (Math.hypot(t2.px - s.px, t2.py - s.py) > NEAR) return; if (!PL.COMBOS.some(C => C.ok(b, o, X) || C.ok(o, b, X))) return; g.strokeStyle = '#F9BF01'; g.lineWidth = 2.5; g.setLineDash([2, 5]); g.beginPath(); g.moveTo(s.px, s.py - 10); g.lineTo(t2.px, t2.py - 10); g.stroke(); g.setLineDash([]); }); }
    else if (!b) { s.opts.filter(k => !X.BT[k].gate).slice(0, 3).forEach((k, n) => { const st = bStats({t:k, lv:1, br:null}); if (st.rng) ringAt(s.px, s.py, st.rng, cols[n % 3]); }); if (panel.k == 'place') { g.strokeStyle = '#F9BF01'; g.lineWidth = 2; g.strokeRect(panel.x*32 + 2, panel.y*32 + 2, 28, 28); } } } }
  // 23z+: show EVERY open-grass tile where you could make your own spot (faint gold squares), not only the one under the hero
  if (false && !panel && PL.count(R) < CUSTOM_MAX) { /* 24v: almost every tile is buildable now, so the gold squares are gone */ const key = L.n + ':' + L.spots.length + ':' + PL.count(R); if (PL._ck != key || PL._cL !== L) { PL._ck = key; PL._cL = L; PL._c = []; for (let ty = 0; ty < X.GH; ty++) for (let tx = 6; tx < X.GW; tx++) if (PL.canPlace(X, tx, ty)) PL._c.push([tx, ty]); }
    g.fillStyle = 'rgba(249,191,1,.13)'; g.strokeStyle = 'rgba(200,140,0,.45)'; g.lineWidth = 1.2; g.setLineDash([3, 3]); for (const [tx, ty] of PL._c) { g.fillRect(tx*32 + 4, ty*32 + 4, 24, 24); g.strokeRect(tx*32 + 4, ty*32 + 4, 24, 24); } g.setLineDash([]); }
  if (!panel && X.hero && !X.hero.dead) { const tx = Math.floor(X.hero.x/32), ty = Math.floor(X.hero.y/32); if (!L.spots.some(o => Math.hypot(o.px - X.hero.x, o.py - X.hero.y) < 70) && PL.canPlace(X, tx, ty)) { g.strokeStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4)) + ')'; g.lineWidth = 2; g.setLineDash([4, 4]); g.strokeRect(tx*32 + 3, ty*32 + 3, 26, 26); g.setLineDash([]); g.fillStyle = '#7a2a5a'; g.font = '800 9px ' + X.FONT; g.textAlign = 'center'; const A = window.Arcade; if (A && A.FT) A.FT(g, 'E: BUILD HERE', tx*32 + 16, ty*32 + 42); else g.fillText('E: BUILD HERE', tx*32 + 16, ty*32 + 42); } }
  g.restore(); };
})();
