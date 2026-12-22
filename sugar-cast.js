// Wilderland Arcade · SUGAR SIEGE the painted cast (sugar-cast.js, 39t): the four heroes and the barracks troops, from Jonah's Wilderland-Giant-V2 pack.
// LOOK ONLY: no health, damage, speed or path changes. One webp per character in art/sugar/ (hero-*, troop-*): 96 px cells, 8 across,
//   idle 0-3, walk 4-11, attack 12-19, hurt 20-23, defeat 24-29. A picture is fetched the first time its character is asked for; until then (or if it
//   fails) every function here returns false and the old code-drawn figure is used.
// The figures look at the player, so they flip left / right and never turn. R = the picture swings to the right (it is mirrored to swing left).
(function () {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}, C = 96, N = {idle:[0, 4, 5], walk:[4, 8, 10], attack:[12, 8, 14], hurt:[20, 4, 12], defeat:[24, 6, 8], special:[30, 8, 12]};   // special: only hero-mau has it (Jonah's own Mau Mau, 40j): while his belly flop shield is up
  // key:[figure height / cell, feet / cell (both measured when packed), swings right?]
  const K = {'hero-sorc':[.742, .992, 0], 'hero-donut':[.725, .979, 1], 'hero-knight':[.716, .992, 0], 'hero-mau':[.898, .902, 1], 'troop-butter':[.706, .982, 1], 'troop-cannoneer':[.788, .991, 0], 'troop-duck':[.774, .983, 1], 'troop-duckknight':[.833, .991, 1],
    'troop-golem':[.698, .973, 1], 'troop-juggler':[.772, .983, 1], 'troop-melee':[.706, .971, 0], 'troop-paladin':[.713, .991, 0], 'troop-ranged':[.636, .966, 0], 'troop-sorcerer':[.938, .984, 0]};
  // a troop's name starts with this: [picture, height in map pixels, wash of colour (so barracks levels 1 to 3 do not look the same)]
  const T = {Brown:['troop-melee', 25, '#dcae82'], Gummy:['troop-melee', 28, '#ff9cc2'], Donut:['troop-melee', 30, ''], Deep:['troop-butter', 37, ''], Caramel:['troop-golem', 34, ''], Peppermint:['troop-paladin', 33, ''],
    Sprinkle:['troop-ranged', 25, ''], Candy:['troop-ranged', 27, '#ffd27a'], Soda:['troop-ranged', 29, '#9fdcff'], Cotton:['troop-sorcerer', 34, ''], Triple:['troop-cannoneer', 34, ''], Jellybean:['troop-juggler', 32, ''],
    Duckling:['troop-duck', 20, ''], Puddle:['troop-duck', 24, ''], Mallard:['troop-duck', 27, ''], Golden:['troop-duckknight', 32, ''], Bath:['troop-duck', 25, '#c4ecff']};
  const HT = {sorc:46, donut:44, knight:44, mau:48}, im = {}, wash = {}, cbs = {}; let st = new WeakMap(), live = new Set(), falls = [];
  const ask = k => { const q = im[k]; if (q) return q.ok ? q.i : null; const o = im[k] = {i:new Image(), ok:0}; o.i.onload = () => { o.ok = 1; (cbs[k] || []).splice(0).forEach(f => { try { f(o.i); } catch (e) {} }); }; o.i.onerror = () => { o.bad = 1; }; o.i.src = 'art/sugar/' + k + '.webp?v=' + (window.WL_BUILD || ''); return null; };
  const get = (k, w) => { const i = ask(k); if (!i || !w) return i; const q = k + w; if (wash[q]) return wash[q]; const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = w; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); return wash[q] = c; };   /* made once per colour */
  const put = (g, pic, k, a, n, x, foot, h, left) => { const M = K[k], A = N[a], i = A[0] + Math.max(0, Math.min(A[1] - 1, n)), d = h/M[0], flip = M[2] ? left : !left; g.save(); g.translate(x, foot); if (flip) g.scale(-1, 1); g.drawImage(pic, i % 8*C, (i >> 3)*C, C, C, -d/2, -d*M[1], d, d); g.restore(); };
  // which frame: a new blow (its cooldown jumped up) plays attack, lost health plays hurt, moving plays walk, else idle
  const pose = (o, x, y, t, cd) => { let s = st.get(o); if (!s || t < s.t) st.set(o, s = {x, y, t, hp:o.hp, cd, still:1, left:0, atk:-9, hurt:-9});
    const dt = Math.min(.1, t - s.t), dx = x - s.x; s.still = Math.abs(dx) + Math.abs(y - s.y) > .01 ? 0 : s.still + dt; if (Math.abs(dx) > .05) s.left = dx < 0 ? 1 : 0; if (cd > s.cd + .05) s.atk = t; if (o.hp < s.hp - .01 && t > s.hurt + 1.5) s.hurt = t; s.x = x; s.y = y; s.t = t; s.hp = o.hp; s.cd = cd;
    const f = (a, t0) => [a, Math.floor((t - t0)*N[a][2])]; if (t - s.atk < N.attack[1]/N.attack[2]) s.p = f('attack', s.atk); else if (t - s.hurt < N.hurt[1]/N.hurt[2]) s.p = f('hurt', s.hurt); else { const a = s.still < .12 ? 'walk' : 'idle'; s.p = [a, Math.floor(t*N[a][2]) % N[a][1]]; } return s; };
  const kindOf = ty => T[String(ty.n).split(/[ -]/)[0]] || null;
  const troop = (g, q, x, y, t) => { const D = kindOf(q.ty); if (!D) return false; const pic = get(D[0], D[2]); if (!pic) return false; const s = pose(q, x, y, t, q.cd || 0); if (s.t - s.atk < .6) { if (q.foe) s.left = q.foe.x < x ? 1 : 0; else if (q.face != null) s.left = Math.cos(q.face) < 0 ? 1 : 0; } put(g, pic, D[0], s.p[0], s.p[1], x, y + 9, D[1], s.left); s.D = D; live.add(q); C2.last = {k:D[0], a:s.p[0], n:s.p[1]}; return true; };
  // a troop that fell plays its defeat frames where it stood (drawn under everybody; at most 14 at once, none in low-detail mode)
  const fallen = (g, t, low) => { for (const q of live) { if (!q.dead) continue; live.delete(q); const s = st.get(q); if (s && s.D && !low && falls.length < 14 && t - s.t < 1) falls.push({x:s.x, y:s.y, left:s.left, D:s.D, t0:t}); } if (live.size > 200) live.clear();
    if (falls.length) { falls = falls.filter(f => t >= f.t0 && t - f.t0 < 1.3); for (const f of falls) { const pic = get(f.D[0], f.D[2]); if (!pic) continue; g.save(); g.globalAlpha = Math.min(1, (1.3 - (t - f.t0))*2.5); put(g, pic, f.D[0], 'defeat', Math.floor((t - f.t0)*N.defeat[2]), f.x, f.y + 9, f.D[1], f.left); g.restore(); } } };
  const hero = (g, H, x, y, t, id) => { const k = 'hero-' + id; if (!K[k]) return false; const pic = get(k); if (!pic) return false; const s = pose(H, x, y, t, H.cd || 0); if (t - s.atk < .5) { const a = id == 'knight' || id == 'mau' ? H.face : H.aim; if (a != null) s.left = Math.cos(a) < 0 ? 1 : 0; }
    if (id == 'mau' && (H.bellyT || 0) > 0 && s.p[0] != 'attack') s.p = ['special', Math.floor(t*12) % 8];
    put(g, pic, k, s.p[0], s.p[1], x, y + 12, HT[id], s.left);
    if (H.shield) { g.strokeStyle = 'rgba(95,200,255,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 8, 24, 0, Math.PI*2); g.stroke(); }   /* the knight's raised shield still has to be seen */
    if (id == 'mau' && (H.bellyT || 0) > 0) { g.strokeStyle = '#F9BF01'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 8, 25, 0, Math.PI*2); g.stroke(); } C2.lastH = {k, a:s.p[0], n:s.p[1]}; return true; };
  // the picture on the hero card: painted now, or as soon as it has loaded
  const portrait = (c, id) => { const k = 'hero-' + id, go = pic => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); put(g, pic, k, 'idle', 0, c.width/2, c.height - 6, c.height - 16, K[k][2] ? 0 : 1); }; if (!K[k]) return; const p = ask(k); if (p) go(p); else if (!im[k].bad) (cbs[k] = cbs[k] || []).push(go); };
  const reset = () => { live.clear(); falls = []; st = new WeakMap(); };
  const C2 = SS.cast = {troop, hero, fallen, portrait, reset, ask, K, T, kindOf, ready:k => !!(im[k] && im[k].ok), get falls() { return falls; }};
})();
