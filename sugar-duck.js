// Wilderland Arcade · SUGAR SIEGE yellow duck troops and the Gold Candy Palace (sugar-duck.js, 29w). Jonah, Dec 9 (kids, approved): "yellow duck troops and a gold candy palace".
// Duck Pond: a barracks (from level 2) whose yellow ducks waddle out and fight: Duckling, Puddle Duck, Mallard Marcher, then
//   Golden Duck Knights (tough, knock enemies back) or the Bath Duck Brigade (very fast pecks).
// Gold Candy Palace (from level 3, 1 a level): the duck army's home. While it stands every duck is golden and 30% stronger (Duck Throne: 60%),
//   and it pays Chocolate Coins after every wave (Royal Treasury: twice as much). Jonah was asleep: numbers are my calls (MORNING-REPORT question 202).
// The building types and the duck troop list live in sugar-siege.js (BT.duck, BT.palace, TROOPS.d); this file has the rules and all the art.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2;
const D = SS.duck = {};
const palace = X => { let best = null; X.R.spots.forEach(b => { if (b && b.t == 'palace' && !b.rub && (!best || b.br == 1)) best = b; }); return best; };
D.palace = palace;
D.full = R => R.spots.some(b => b && b.t == 'palace');
D.boostX = X => { const p = palace(X); return p ? (p.br == 1 ? 1.6 : 1.3)*(p.l5 ? 1.25 : 1) : 1; };
// troopType hands every duck troop through here: stronger and golden while a palace stands
D.boost = (ty, X) => { const k = D.boostX(X); return k > 1 ? {...ty, hp:ty.hp*k, dmg:ty.dmg*k, gold:1} : ty; };
D.pay = b => Math.round([0, 40, 70, 110][Math.min(3, b.lv)]*(b.br == 0 ? 2 : 1)*(b.l5 ? 2.5 : 1));
D.txt = b => 'Ducks ' + (b.br == 1 ? 60 : 30) + '% stronger and golden · pays ' + D.pay(b) + ' coins after each wave (before bonuses) · health ' + Math.ceil(b.hp);
// endWave: the palace pays
D.waveEnd = X => { X.R.spots.forEach((b, i) => { if (!b || b.t != 'palace' || b.rub) return; const c = Math.round(D.pay(b)*(X.coinMul ? X.coinMul() : 1)); X.R.coins += c; const s = X.L.spots[i]; X.fxText(s.px, s.py - 40, '+' + c, '#b07a1a'); }); };
// when a palace goes up or comes down, the ducks march out again so the change shows at once
let had = null, runR = null;
D.tick = (dt, X) => { if (X.R !== runR) { runR = X.R; had = null; } const k = D.boostX(X); if (had !== null && k !== had) X.R.spots.forEach((b, i) => { if (b && b.t == 'duck' && !b.rub) X.respawn(i); }); had = k; };
// ---------- art: a duck troop ----------
D.drawTroop = (g, q, x, y, bob, t, X) => { const ty = q.ty, n = ty.n, gold = ty.gold, body = gold ? '#F9BF01' : '#ffd93a', wing = gold ? '#e0a000' : '#f0c020', sc = n.startsWith('Duckling') ? .75 : n.startsWith('Golden') ? 1.2 : 1;
  const w = Math.sin(q.walk*1.5)*.18, by = y - 7*sc + bob; g.save(); g.translate(x, by); g.rotate(w); g.scale(sc, sc);
  g.fillStyle = '#ff8a2a'; g.fillRect(-4, 5, 3, 3); g.fillRect(1, 5, 3, 3);   // feet
  g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 8, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-8, -1); g.lineTo(-11, -5); g.lineTo(-6, -3); g.fill();   // body and tail
  g.fillStyle = wing; g.beginPath(); g.ellipse(-1, 0, 4.5, 3, -.3 + Math.sin(t*8 + q.slot)*.2, 0, TAU); g.fill();
  g.fillStyle = body; g.beginPath(); g.arc(4, -6, 4.5, 0, TAU); g.fill();   // head
  g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(7.5, -6.5); g.lineTo(12, -5); g.lineTo(7.5, -4); g.closePath(); g.fill();   // beak
  g.fillStyle = '#14204a'; g.beginPath(); g.arc(5.2, -7, .9, 0, TAU); g.fill();
  if (n.startsWith('Golden')) { g.fillStyle = '#c8ccd4'; g.beginPath(); g.arc(4, -8, 4.8, Math.PI, 0); g.fill(); g.fillStyle = '#ff5f9e'; g.fillRect(3, -15, 2, 4); }   // helmet and plume
  else if (n.startsWith('Bath')) { g.fillStyle = '#5fc8ff'; g.beginPath(); g.arc(4, -8, 4.6, Math.PI, 0); g.fill(); for (let k = 0; k < 3; k++) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(1 + k*3, -12, 1.2, 0, TAU); g.fill(); } }   // bath cap
  else if (n.startsWith('Mallard')) { g.fillStyle = '#3a9a4a'; g.beginPath(); g.arc(4, -6, 4.5, Math.PI*1.05, Math.PI*1.9); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(1, -3, 6, 1.2); }
  if (gold && !(X.lowFx && X.lowFx())) { const a = t*4 + q.slot; g.fillStyle = 'rgba(255,246,160,.9)'; g.beginPath(); g.arc(Math.cos(a)*9, -8 + Math.sin(a)*3, 1.2, 0, TAU); g.fill(); }
  g.restore(); };
// ---------- art: the Duck Pond ----------
const F = SS.artFn = SS.artFn || {};
F.duck = (g, b, lv, th, t, X) => { const {rr, circ} = X || SS.X, w = 16 + lv*1.5;
  g.fillStyle = '#7ac8f0'; g.beginPath(); g.ellipse(0, -4, w + 4, 9, 0, 0, TAU); g.fill(); g.strokeStyle = '#c8a070'; g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { const r = ((t*8 + k*6) % 18); g.beginPath(); g.ellipse(-6, -4, r, r*.4, 0, 0, TAU); g.stroke(); }
  for (const [ox, oy] of [[-w + 4, -3], [w - 6, -6]]) { g.fillStyle = '#5fb04a'; g.beginPath(); g.arc(ox, oy, 3.5, .5, TAU - .2); g.lineTo(ox, oy); g.fill(); }
  // the duck house on the bank
  const hx = 6, hh = 12 + lv*2, roof = b.br == 0 ? '#c8ccd4' : b.br == 1 ? '#5fc8ff' : '#ff7ab8'; g.fillStyle = '#ffe9b0'; rr(g, hx - 8, -hh - 6, 16, hh, 2); g.fill(); g.fillStyle = '#7a3a2a'; g.beginPath(); g.arc(hx, -6, 4, Math.PI, 0); g.fill();
  g.fillStyle = roof; g.beginPath(); g.moveTo(hx - 11, -hh - 5); g.lineTo(hx, -hh - 16 - lv); g.lineTo(hx + 11, -hh - 5); g.closePath(); g.fill();
  // a floating duck that bobs
  g.save(); g.translate(-8, -6 + Math.sin(t*3)*1.2); g.fillStyle = '#ffd93a'; g.beginPath(); g.ellipse(0, 0, 5, 3.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(3, -3.5, 2.8, 0, TAU); g.fill(); g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(5.4, -4); g.lineTo(8, -3.2); g.lineTo(5.4, -2.5); g.fill(); circ(g, 3.6, -4.3, .6, '#14204a'); g.restore(); };
// ---------- art: the Gold Candy Palace ----------
F.palace = (g, b, lv, th, t, X) => { const {rr, circ} = X || SS.X, gold = '#F9BF01', dk = '#c89000', w = 18 + lv*2, h = 22 + lv*3;
  g.fillStyle = '#fff4ea'; g.beginPath(); g.ellipse(0, -2, w + 6, 6, 0, 0, TAU); g.fill();
  g.fillStyle = gold; rr(g, -w, -h, w*2, h, 4); g.fill(); g.strokeStyle = dk; g.lineWidth = 2; g.stroke();
  for (let i = -w + 4; i < w - 2; i += 8) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i, -h + 4, 2, h - 8); }
  // three onion domes of gold with candy-coloured tips
  const domes = [[-w + 3, .75], [0, 1.15], [w - 3, .75]]; domes.forEach(([dx, s], k) => { const dh = h + (k == 1 ? 8 + lv*2 : 2); g.fillStyle = gold; rr(g, dx - 7*s, -dh - 6*s, 14*s, dh*0 + 10*s, 3); g.fill(); g.strokeStyle = dk; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = gold; g.beginPath(); g.moveTo(dx - 9*s, -dh - 6*s); g.quadraticCurveTo(dx - 11*s, -dh - 18*s, dx, -dh - 26*s); g.quadraticCurveTo(dx + 11*s, -dh - 18*s, dx + 9*s, -dh - 6*s); g.closePath(); g.fill(); g.stroke();
    circ(g, dx, -dh - 28*s, 2.5*s, ['#ff5f9e', '#5fc8ff', '#8ae05a'][k]); });
  // the door with a duck crest, windows, and a sparkle
  g.fillStyle = '#7a3a2a'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-6, -10); g.arc(0, -10, 6, Math.PI, 0); g.lineTo(6, 0); g.closePath(); g.fill();
  circ(g, 0, -h + 7, 4.5, '#ffffff'); g.fillStyle = '#ffd93a'; g.beginPath(); g.arc(-.5, -h + 7.5, 2.4, 0, TAU); g.fill(); g.beginPath(); g.arc(1.2, -h + 5.6, 1.5, 0, TAU); g.fill(); g.fillStyle = '#ff8a2a'; g.fillRect(2.4, -h + 5.4, 1.8, .9);
  for (const sx of [-1, 1]) { g.fillStyle = '#5fc8ff'; rr(g, sx*(w - 8) - 3, -h + 12, 6, 8, 3); g.fill(); }
  if (b.br == 0) { for (let k = 0; k < 4; k++) circ(g, -w + 3 + k*5, -2, 2.4, gold); }
  if (b.br == 1) { g.fillStyle = '#ff5f9e'; rr(g, -4, -h - 2, 8, 5, 2); g.fill(); }
  if (!(X && X.lowFx && X.lowFx())) { const a = t*2; circ(g, Math.cos(a)*(w + 4), -h/2 + Math.sin(a*1.3)*h/2, 1.6, 'rgba(255,255,255,.95)'); } };
})();
