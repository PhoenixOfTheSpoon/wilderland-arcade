// Wilderland Arcade · SUGAR SIEGE tower art, part 2 (sugar-art2.js, 23t): Gingerbread House, Taffy Gate, Melee and Ranged Barracks.
// Uses the shared parts from sugar-art.js (SS.artParts). Origin = the building's feet.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, F = SS.artFn = SS.artFn || {};
const P = () => SS.artParts;
// GINGERBREAD HOUSE: icing drips, a smoking chimney, gumdrops; Ginger Bank gets a gold coin pile and a spinning coin sign, Gingerbread Fortress two towers
F.ginger = (g, b, lv, th, t, X) => { const {rr, circ, GOLD, CANDY} = P(), w = 13 + lv, H = 16 + lv*3, fort = b.br == 1, bank = b.br == 0; P().base(g, lv, 17);
  if (fort) for (const s of [-1, 1]) { g.fillStyle = '#9a6030'; rr(g, s*(w + 4) - 5, -H - 10, 10, H + 10, 2); g.fill(); P().crenel(g, s*(w + 4) - 5, -H - 10, 10, '#9a6030'); circ(g, s*(w + 4), -H - 2, 1.8, '#ffe9a0'); }
  g.fillStyle = '#b8763a'; rr(g, -w, -H, w*2, H, 3); g.fill();
  if (lv >= 2) { g.fillStyle = '#6a3a1a'; g.fillRect(w - 8, -H - 14, 5, 10); if (!(X && X.lowFx())) for (let k = 0; k < 3; k++) { const p = (t*.6 + k/3) % 1; circ(g, w - 5.5 + Math.sin(p*6)*2, -H - 16 - p*14, 2 + p*2.5, 'rgba(255,255,255,' + (.6*(1 - p)) + ')'); } }
  g.fillStyle = th.roof; g.beginPath(); g.moveTo(-w - 3, -H); g.lineTo(0, -H - 14 - lv*2); g.lineTo(w + 3, -H); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w - 3, -H); for (let k = -w - 3; k <= w + 3; k += 4) g.quadraticCurveTo(k + 1, -H + (lv >= 2 ? 5 : 3), k + 4, -H); g.lineTo(0, -H - 3); g.fill();
  g.fillStyle = '#6a3a1a'; rr(g, -4, -10, 8, 10, 3); g.fill(); circ(g, 2, -5, 1, GOLD); g.fillStyle = '#ffe9a0'; g.fillRect(-w + 4, -H + 6, 5, 5); g.fillRect(w - 9, -H + 6, 5, 5);
  if (lv >= 3) for (let k = 0; k < 5; k++) circ(g, -w + 3 + k*(w*2 - 6)/4, -2, 2.4, CANDY[k]);
  if (bank) { for (let k = 0; k < 7; k++) circ(g, -w - 6 + (k % 4)*4, -2 - Math.floor(k/4)*3, 2.6, k % 2 ? '#ffd23a' : GOLD); const sx = Math.cos(t*3); g.fillStyle = GOLD; g.beginPath(); g.ellipse(0, -H - 26, Math.abs(sx)*6 + .6, 6, 0, 0, TAU); g.fill(); g.strokeStyle = '#c08a00'; g.lineWidth = 1; g.stroke(); P().glow(g, 0, -H - 26, 14, '255,210,60', t, X); }
  if (fort) P().flag(g, 0, -H - 14 - lv*2, 12, '#e8283c', t); };
// TAFFY GATE: a striped taffy wall; spikes from lv2, candy-cane posts at lv3; Jawbreaker Wall is made of jawbreakers, Thorny Taffy grows big thorns. Its health bar is part of it.
F.taffy = (g, b, lv, th, t, X) => { const {rr, circ, GOLD} = P(), hp = Math.max(0, Math.min(1, b.hp/X.bMaxHP(b))), w = 15 + Math.min(lv, 3);
  if (b.br == 0) { for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const x = -w + 5 + k*(w*2 - 10)/3 + (r ? 4 : 0), y = -7 - r*12; circ(g, x, y, 7, ['#ff8ab8', '#8ad8ff', '#ffe066', '#b08aff'][(k + r) % 4]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.stroke(); } }
  else { g.fillStyle = b.br == 1 ? '#ff6a9e' : '#ff8ab8'; rr(g, -w, -22 - lv, w*2, 22 + lv, 6); g.fill(); g.save(); g.beginPath(); rr(g, -w, -22 - lv, w*2, 22 + lv, 6); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let k = -w - 6; k < w + 6; k += 8) { g.beginPath(); g.moveTo(k, -22 - lv); g.lineTo(k + 8, 0); g.stroke(); } g.restore(); }
  if (b.br == 1 || lv >= 2) { const big = b.br == 1; g.fillStyle = big ? '#3a8a3a' : '#fff'; for (let k = -w + 2; k <= w - 2; k += big ? 6 : 7) { g.beginPath(); g.moveTo(k - 3, -22 - lv); g.lineTo(k, -30 - lv - (big ? 6 : 0)); g.lineTo(k + 3, -22 - lv); g.fill(); } if (big) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s*w, -14); g.lineTo(s*(w + 8), -11); g.lineTo(s*w, -8); g.fill(); } }
  if (lv >= 3) { P().cane(g, -w - 3, 0, 26); P().cane(g, w + 3, 0, 26); if (b.br == 0) { g.fillStyle = GOLD; g.fillRect(-w, -31, w*2, 2); } }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-14, 3, 28, 3); g.fillStyle = hp > .5 ? '#7fe08a' : hp > .25 ? '#ffd23a' : '#ff5a5a'; g.fillRect(-14, 3, 28*hp, 3); };
// BARRACKS: a striped army tent at lv1, a stone hall with shields at lv2, banners and a gold roof edge at lv3; each branch puts its own champion's mark on it
const barracks = (g, b, lv, th, t, X, isM) => { const {rr, circ, GOLD} = P(), w = 14 + lv*1.5, H = 16 + lv*3, col = isM ? '#c8102e' : '#2f5fd0', acc = isM ? '#ff5f9e' : '#5fc8ff'; P().base(g, lv, 18);
  if (lv < 2) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, -H - 12); g.lineTo(w, 0); g.fill(); g.save(); g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, -H - 12); g.lineTo(w, 0); g.clip(); g.fillStyle = col; for (let k = -w; k < w; k += 8) g.fillRect(k, -H - 12, 4, H + 12); g.restore(); g.fillStyle = '#5a2a14'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(0, -10); g.lineTo(4, 0); g.fill(); }
  else { g.fillStyle = th.wall; rr(g, -w, -H, w*2, H, 3); g.fill(); g.fillStyle = 'rgba(0,0,0,.08)'; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g.fillRect(-w + 2 + k*w/2 + (r % 2)*w/4, -H + 3 + r*H/3, w/2 - 3, 1); P().crenel(g, -w, -H, w*2, th.wall);
    g.fillStyle = col; g.beginPath(); g.moveTo(-w - 3, -H); g.lineTo(0, -H - 12 - lv*2); g.lineTo(w + 3, -H); g.fill(); if (lv >= 3) { g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.moveTo(-w - 3, -H); g.lineTo(0, -H - 12 - lv*2); g.lineTo(w + 3, -H); g.stroke(); }
    g.fillStyle = '#5a2a14'; rr(g, -5, -12, 10, 12, 4); g.fill();
    for (const s of [-1, 1]) { const sx = s*(w - 6), sy = -H*.55; if (isM) { g.fillStyle = acc; g.beginPath(); g.moveTo(sx - 4, sy - 4); g.lineTo(sx + 4, sy - 4); g.lineTo(sx + 4, sy + 1); g.lineTo(sx, sy + 5); g.lineTo(sx - 4, sy + 1); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); } else { circ(g, sx, sy, 4, '#fff'); circ(g, sx, sy, 2.6, acc); circ(g, sx, sy, 1, '#e8283c'); } } }
  P().flag(g, w - 1, lv < 2 ? 0 : -H, 16 + lv*2, acc, t); if (lv >= 3) P().flag(g, -w + 1, -H, 14, col, t + 1);
  // the branch marks
  const top = -H - 12 - lv*2;
  if (isM && b.br == 0) { P().glow(g, 0, top - 6, 18, '255,220,80', t, X); g.fillStyle = GOLD; g.beginPath(); g.arc(0, top - 6, 6, Math.PI, 0); g.lineTo(6, top - 2); g.lineTo(-6, top - 2); g.fill(); g.fillStyle = '#fff4b0'; g.fillRect(-1, top - 14, 2, 6); }
  if (isM && b.br == 1) { g.fillStyle = '#c87a2a'; g.beginPath(); g.ellipse(0, -H, w + 2, 4, 0, 0, Math.PI); g.fill(); for (let k = 0; k < 5; k++) { const d = ((t*.5 + k*.37) % 1)*8; g.beginPath(); g.ellipse(-w + 4 + k*(w*2 - 8)/4, -H + 2 + d, 2, 2 + d*.4, 0, 0, TAU); g.fill(); } circ(g, 0, top - 4, 5, '#c87a2a'); circ(g, -2, top - 5, 1.2, '#fff'); circ(g, 2, top - 5, 1.2, '#fff'); }
  if (!isM && b.br == 0) { P().glow(g, 0, top - 6, 22, '255,170,230', t, X); for (let k = 0; k < 4; k++) { const a = t*1.4 + k*TAU/4; circ(g, Math.cos(a)*9, top - 6 + Math.sin(a)*3, 5, k % 2 ? '#ffb3e0' : '#c8b0ff'); } }
  if (!isM && b.br == 1) { g.save(); g.translate(0, top + 2); g.rotate(-.5 + .15*Math.sin(t)); g.fillStyle = '#3a2418'; rr(g, -3, -5, 18, 10, 3); g.fill(); g.fillStyle = GOLD; g.fillRect(12, -5, 2, 10); g.restore(); circ(g, 0, top + 3, 5, '#5a3a24'); }
  if (lv >= 3) P().sparkle(g, b.br != null ? 4 : 2, w + 4, -H*.6, t, [acc, '#fff'], X); };
F.melee = (g, b, lv, th, t, X) => barracks(g, b, lv, th, t, X, true);
F.ranged = (g, b, lv, th, t, X) => barracks(g, b, lv, th, t, X, false);
})();
