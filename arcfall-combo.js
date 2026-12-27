// Wilderland Arcade · ARCFALL KINGDOM part 15 (arcfall-combo.js): Jonah's own combo pictures (his zip of Dec 27: 20 combos in k/<weapon>-<1, 2, 3, finish>.webp, 9 bursts in k/burst-<power>.webp). List and sizes: specs/arcfall-combo-art.md.
// The combos are white and silver; the game colours them with the power of his sword or bow. Frames: 6 boxes of 384, he stands in the middle, everything goes to the right. The plain charged sweep (sw.n = 0) keeps its old ring.
(function () {
'use strict';
const D = window.WLArcData; if (!D) return;
const COL = {steel:'#dfe9f5', fire:'#ff8a3a', ice:'#7fd4ff', water:'#3fc3ea', storm:'#7a9bff', thorn:'#7be05a', shadow:'#b06bff', light:'#ffd55a', star:'#d59bff'}, CLSC = {necro:'#8fdcff', mage:'#9fc4ff', rogue:'#dfe9f5', ranger:'#cfeedd', fighter:'#dfe9f5'};
D.parts.push(X => { const {P} = X, S = X.S, TC = new Map(); let cur = null, warmT = 0, warmK = '', bow = null, shotN = 0, shotT = 0, bursts = [];
  const name = (w, n) => 'k/' + w + '-' + (n == 4 ? 'finish' : n);
  // coloured once and kept for a few seconds: the colour in the glow, white in the heart of it
  const tint = (im, k, col) => { const id = k + col; let c = TC.get(id); if (c) return c; if (TC.size > 7) { const o = TC.keys().next().value; TC.get(o).width = 0; TC.delete(o); } c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .78; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); q.globalAlpha = .5; q.globalCompositeOperation = 'lighter'; q.drawImage(im, 0, 0); TC.set(id, c); return c; };
  const F = [0, .1, .24, .5, .7, .86], frame = u => { let i = 5; while (i && u < F[i]) i--; return i; };
  // one combo picture: middle at 0, 0 of the pen, size = the width of a box
  const paint = (g, w, n, col, u, size, flip) => { const k = name(w, n), im = X.img(k); if (!im) return false; const t = tint(im, k, col), i = frame(u); g.save(); if (flip) g.scale(1, -1); g.globalAlpha *= u > .8 ? Math.max(0, (1 - u)/.2) : 1; g.drawImage(t, i*384, 0, 384, 384, -size/2, -size/2, size, size); g.restore(); return true; };
  D.comboPaint = paint; D.comboCol = COL;
  const wep = () => { const w = D.weapon ? D.weapon() : 'sword'; return ['sword', 'daggers', 'scythe', 'staff'].includes(w) ? w : 'sword'; }, pow = b => { const q = D.gearPw && D.gearPw(b); return q || 'steel'; }, colour = b => { const p = pow(b); return p == 'steel' ? CLSC[D.cls && D.cls()] || COL.steel : COL[p]; };
  const warm = () => { const w = wep(); for (const n of [1, 2, 3, 4]) { X.img(name(w, n)); if (D.cls && D.cls() == 'ranger') X.img(name('bow', n)); } X.img('k/burst-' + pow()); if (D.cls && D.cls() == 'ranger') X.img('k/burst-' + pow(1)); };
  // the old trail stays away while a combo picture is there
  D.comboOn = sw => !!(sw && sw.n && X.img(name(wep(), sw.n))); const g0 = D.gearTrail; D.gearTrail = (g, sw) => D.comboOn(sw) ? true : g0 ? g0(g, sw) : false;
  const burst = (e, k) => { if (bursts.length < 14 && !bursts.some(b => b.e === e)) bursts.push({e, x:e.x, y:e.y, k, t:0, s:Math.min(300, 130 + e.r*3)}); };
  D.comboDbg = {get cur() { return cur; }, get bow() { return bow; }, get bursts() { return bursts; }, TC};
  return { start() { cur = bow = null; bursts = []; warm(); },
    swing(sw) { if (!sw.n) { cur = null; return; } const w = wep(); cur = {w, n:sw.n, a:sw.ang, t:0, d:Math.max(.3, sw.dur + (sw.n == 4 ? .24 : .13)), s:Math.max(w == 'staff' ? 230 : 180, sw.rad*2.35)*(sw.n == 4 ? 1.12 : 1), f:w == 'sword' && sw.n == 2 ? 0 : 0, c:colour()}; if (sw.n >= 3) { sw.cb = pow(); for (const s of X.shots) if (s.mine && s.t == 0) s.cb = sw.cb; } },
    // three shots after each other look different; a bow that was pulled all the way after two of them (or alone) shows the big one
    shoot(s, k) { shotN = shotT > 0 ? shotN % 3 + 1 : 1; shotT = 1.3; const n = k >= 1 ? 4 : shotN; if (k >= 1) shotN = 0; bow = {n, a:Math.atan2(s.vy, s.vx), t:0, d:n == 4 ? .42 : .3, s:n == 4 ? 250 : 190, c:colour(1)}; if (n >= 3) s.cb = pow(1); },
    swordHit(e, sw) { if (sw.cb) burst(e, sw.cb); }, arrowHit(e, s) { if (s.cb && s.mine) burst(e, s.cb); }, fell() { cur = bow = null; bursts = []; },
    tick(dt) { if (shotT > 0) shotT -= dt; if ((warmT -= dt) <= 0) { warmT = 20; warm(); } const wk = wep() + pow() + (D.cls && D.cls()); if (wk != warmK) { warmK = wk; warm(); } if (cur && (cur.t += dt) > cur.d) cur = null; if (bow && (bow.t += dt) > bow.d) bow = null; if (bursts.length) { for (const b of bursts) { b.t += dt; if (b.e.hp > 0) { b.x = b.e.x; b.y = b.e.y; } } bursts = bursts.filter(b => b.t < .42); } },
    drawOver() { const g = X.g; for (const b of bursts) { const im = X.img('k/burst-' + b.k); if (!im) continue; const i = Math.min(5, Math.floor(b.t/.42*6)); g.drawImage(im, i*256, 0, 256, 256, b.x - b.s/2, b.y - b.s/2, b.s, b.s); }
      if (P.gone > 0) return; for (const q of [cur, bow]) if (q) { g.save(); g.translate(P.x, P.y); g.rotate(q.a); paint(g, q.w || 'bow', q.n, q.c, q.t/q.d, q.s); g.restore(); } }}; });
})();
