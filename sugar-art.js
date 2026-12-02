// Wilderland Arcade · SUGAR SIEGE tower art, part 1 (sugar-art.js, 23t). Loaded by sugar-siege.js before the game opens.
// Every upgrade changes how a building looks: lv2 gets a cookie-stone plinth and trim, lv3 gold trim, candy-cane posts and more barrels,
// and each level-4 branch has its own look with a little animation. part 2 (sugar-art2.js) draws the gingerbread house, gates and barracks.
// SS.art(g, b, type, theme, t, X) is called inside the building's transform (origin = its feet); it returns false to fall back to the old art.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const CANDY = ['#ff5f9e', '#5fc8ff', '#ffe066', '#8ae05a', '#c88aff'], GOLD = '#F9BF01';
const P = SS.artParts = {rr, circ, CANDY, GOLD};
// the plinth under every building: plain at lv1, cookie stone at lv2, gold-trimmed with candy-cane posts from lv3
P.base = (g, lv, w) => { w = w || 18; if (lv < 2) return; g.fillStyle = '#b97f4f'; g.beginPath(); g.ellipse(0, -1, w + 3, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#d9a26a'; g.beginPath(); g.ellipse(0, -3, w + 1, 5.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#8a5530'; for (let k = 0; k < 6; k++) { const a = k*TAU/6 + .3; g.fillRect(Math.cos(a)*(w - 3) - 1, -3 + Math.sin(a)*3.5 - 1, 2, 2); }
  if (lv >= 3) { g.strokeStyle = GOLD; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -2, w + 3, 7, 0, 0, Math.PI); g.stroke(); P.cane(g, -w - 2, -2, 16); P.cane(g, w + 2, -2, 16); } };
P.cane = (g, x, y, h) => { g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.arc(x + 3, y - h, 3, Math.PI, 0); g.stroke();
  g.strokeStyle = '#e8283c'; g.lineWidth = 3; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); g.setLineDash([]); g.lineCap = 'butt'; };
// a soft pulsing glow (skipped in Performance mode)
P.glow = (g, x, y, r, rgb, t, X, a0) => { if (X && X.lowFx()) return; const a = (a0 || .35) + .12*Math.sin(t*3); const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
P.flag = (g, x, y, h, col, t) => { g.strokeStyle = '#6a3a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); const w = Math.sin(t*5 + x)*2; g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + 6, y - h + 2 + w, x + 11, y - h + 3 + w); g.lineTo(x, y - h + 7); g.closePath(); g.fill(); circ(g, x, y - h - 1, 1.6, GOLD); };
P.sparkle = (g, n, r, y, t, cols, X) => { if (X && X.lowFx()) n = Math.min(n, 2); for (let k = 0; k < n; k++) { const a = t*1.3 + k*TAU/n, s = 1.5 + Math.sin(t*4 + k)*1; g.fillStyle = cols[k % cols.length]; g.save(); g.translate(Math.cos(a)*r, y + Math.sin(a)*r*.35); g.rotate(t*2 + k); g.fillRect(-s, -.6, s*2, 1.2); g.fillRect(-.6, -s, 1.2, s*2); g.restore(); } };
P.crenel = (g, x, y, w, col) => { g.fillStyle = col; for (let k = 0; k < 4; k++) g.fillRect(x + k*w/3.5, y - 4, w/7, 4); };
// a turret barrel group, turned by the tower's aim (n barrels side by side, or a spinning drum)
const barrels = (g, aim, n, len, wid, col, spin) => { g.save(); g.rotate(aim || 0); if (spin != null) { for (let k = 0; k < 5; k++) { const o = Math.sin(spin + k*TAU/5)*wid*1.1; g.fillStyle = CANDY[k]; g.fillRect(2, o - 1.6, len, 3.2); } g.fillStyle = '#555'; g.fillRect(len, -wid*1.3, 3, wid*2.6); }
  else for (let k = 0; k < n; k++) { const o = (k - (n - 1)/2)*(wid + 1.5); g.fillStyle = col; g.fillRect(0, o - wid/2, len, wid); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, o - wid/2, len, 1.2); g.fillStyle = '#222'; g.fillRect(len - 2, o - wid/2, 2, wid); } g.restore(); };

const F = SS.artFn = SS.artFn || {};
// SPRINKLE TOWER: a tall frosted tower; it grows, gains a window and gold battlements; Rainbow Gatling spins a rainbow drum, Sniper Sprinkler gets a long scoped barrel
F.sprinkle = (g, b, lv, th, t, X) => { const H = 24 + lv*6, w = 9 + lv; P.base(g, lv, 15); if (b.br == 0) P.glow(g, 0, -H, 26, '255,150,220', t, X);
  g.fillStyle = th.wall; rr(g, -w, -H, w*2, H, 4); g.fill(); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(w - 5, -H + 3, 4, H - 4);
  for (let k = 0; k < 4 + lv*2; k++) { g.fillStyle = CANDY[k % 4]; g.save(); g.translate(-w + 3 + (k*7) % (w*2 - 6), -H + 5 + (k*9) % (H - 9)); g.rotate(k); g.fillRect(-2, -.8, 4, 1.6); g.restore(); }
  if (lv >= 2) { g.fillStyle = th.trim; g.fillRect(-w, -H*.55, w*2, 3); g.fillStyle = '#5a2a3a'; g.beginPath(); g.arc(0, -H*.3, 3.5, Math.PI, 0); g.lineTo(3.5, -H*.3 + 5); g.lineTo(-3.5, -H*.3 + 5); g.fill(); circ(g, 0, -H*.3 + 1, 1.5, '#ffe9a0'); }
  if (lv >= 3) P.crenel(g, -w, -H, w*2, GOLD); g.fillStyle = th.roof; g.beginPath(); g.ellipse(0, -H, w + 2, 4, 0, 0, TAU); g.fill();
  g.save(); g.translate(0, -H - 4); circ(g, 0, 0, 6 + lv*.5, '#7a3a5a');
  if (b.br == 0) barrels(g, b.aim, 0, 16, 4, null, t*25); else if (b.br == 1) { barrels(g, b.aim, 1, 28, 4, '#3a3a4a'); g.save(); g.rotate(b.aim || 0); g.fillStyle = '#222'; g.fillRect(8, -7, 10, 3); circ(g, 18, -5.5, 2, 'rgba(255,60,60,' + (.6 + .4*Math.sin(t*6)) + ')'); g.restore(); }
  else barrels(g, b.aim, lv >= 3 ? 2 : 1, 12 + lv*2, lv >= 2 ? 4.5 : 4, '#4a4a55'); g.restore();
  if (b.br == 0) P.flag(g, w - 2, -H, 12, '#ff5f9e', t); if (b.br == 1) { g.strokeStyle = '#ccc'; g.lineWidth = 1; g.beginPath(); g.moveTo(-w + 2, -H); g.lineTo(-w + 2, -H - 16); g.stroke(); circ(g, -w + 2, -H - 17, 2, '#ff3a3a'); }
  if (lv >= 3) P.sparkle(g, b.br != null ? 5 : 3, 18, -H*.5, t, CANDY, X); };
// GUMBALL CANNON: a gumball machine whose glass globe fills up; gold bands and a crown later; Jawbreaker Mortar gets a huge swirl mortar, Gumball Gatling three barrels
F.gumball = (g, b, lv, th, t, X) => { const R = 11 + lv*1.6, cy = -16 - R; P.base(g, lv, 16); if (b.br == 0) P.glow(g, 0, cy, R + 14, '255,120,180', t, X);
  g.fillStyle = th.roof; rr(g, -11 - lv, -16, 22 + 2*lv, 16, 3); g.fill(); if (lv >= 2) { g.fillStyle = GOLD; g.fillRect(-11 - lv, -12, 22 + 2*lv, 2.5); } if (lv >= 3) { g.fillStyle = '#5a2a3a'; rr(g, -4, -10, 8, 7, 2); g.fill(); circ(g, 0, -6.5, 2, GOLD); }
  g.fillStyle = 'rgba(220,240,255,.75)'; g.beginPath(); g.arc(0, cy, R, 0, TAU); g.fill();
  for (let k = 0; k < 4 + lv*3; k++) { const a = k*2.4, rad = (k*37 % 10)/10*(R - 4); circ(g, Math.cos(a)*rad, cy + Math.abs(Math.sin(a))*rad*.7 + 2, 2.6, CANDY[k % 5]); }
  g.strokeStyle = lv >= 2 ? GOLD : th.trim; g.lineWidth = 2; g.beginPath(); g.arc(0, cy, R, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-R*.4, cy - R*.45, R*.25, R*.14, -.6, 0, TAU); g.fill();
  if (lv >= 3) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(-6, cy - R + 1); for (let k = 0; k <= 4; k++) g.lineTo(-6 + k*3, cy - R - (k % 2 ? 1 : 6)); g.lineTo(6, cy - R + 1); g.fill(); }
  g.save(); g.translate(0, cy);
  if (b.br == 0) { g.rotate(-.6); g.fillStyle = '#4a2030'; rr(g, -7, -R - 12, 14, 14, 3); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(-7, -R - 12, 14, 3); const jy = -R - 16 + Math.sin(t*3)*1.5; circ(g, 0, jy, 5, '#fff'); g.strokeStyle = '#ff5f9e'; g.lineWidth = 1.6; g.beginPath(); for (let a = 0; a < 9; a += .5) g.lineTo(Math.cos(a)*a*.5, jy + Math.sin(a)*a*.5); g.stroke(); }
  else barrels(g, b.aim, b.br == 1 ? 3 : lv >= 3 ? 2 : 1, R + 6 + lv, 5, '#7a3a5a'); g.restore(); if (lv >= 3) P.sparkle(g, b.br != null ? 5 : 3, R + 6, cy, t, CANDY, X); };
// SYRUP SPOUT: a syrup jar that drips; hoops, a second spout and a gold lid later; Frozen Syrup turns icy, Hot Caramel burns
F.syrup = (g, b, lv, th, t, X) => { const H = 20 + lv*5, w = 9 + lv, fr = b.br == 0, hot = b.br == 1, body = fr ? '#8fd8f0' : hot ? '#d8641e' : '#c87a2a'; P.base(g, lv, 15);
  if (fr) P.glow(g, 0, -H*.6, 30, '150,230,255', t, X); if (hot) P.glow(g, 0, -H*.6, 30, '255,140,40', t, X);
  g.fillStyle = body; rr(g, -w, -H, w*2, H, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; rr(g, -w + 2, -H + 3, 4, H - 7, 2); g.fill();
  if (lv >= 2) { g.fillStyle = '#6a4a3a'; g.fillRect(-w, -H*.3, w*2, 2.5); g.fillRect(-w, -H*.75, w*2, 2.5); }
  g.fillStyle = lv >= 3 ? GOLD : th.roof; rr(g, -w - 2, -H - 5, w*2 + 4, 6, 3); g.fill();
  const spout = (sx, dir) => { g.fillStyle = fr ? '#bff0ff' : '#e8a040'; g.beginPath(); g.moveTo(sx, -H*.6); g.quadraticCurveTo(sx + dir*10, -H*.6, sx + dir*10, -H*.6 + 9); g.lineTo(sx + dir*7, -H*.6 + 9); g.quadraticCurveTo(sx + dir*7, -H*.6 + 4, sx, -H*.6 + 4); g.fill();
    const d = (t*1.2 + (dir > 0 ? 0 : .5)) % 1; circ(g, sx + dir*8.5, -H*.6 + 11 + d*10, 1.8 + (1 - d), fr ? '#dff8ff' : hot ? '#ff9a3a' : '#ffd080'); };
  spout(w, 1); if (lv >= 3) spout(-w, -1);
  if (fr) { g.fillStyle = '#eaffff'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k*5 - 2.5, -H - 5); g.lineTo(k*5, -H - 13 - (k % 2 ? 0 : 5)); g.lineTo(k*5 + 2.5, -H - 5); g.fill(); } P.sparkle(g, 4, 20, -H*.6, t, ['#fff', '#bff0ff'], X); }
  if (hot) for (let k = -1; k <= 1; k++) { const f = Math.sin(t*9 + k*2)*2; g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(k*6 - 4, -H - 5); g.quadraticCurveTo(k*6, -H - 16 - f, k*6 + 4, -H - 5); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(k*6 - 2, -H - 5); g.quadraticCurveTo(k*6, -H - 10 - f, k*6 + 2, -H - 5); g.fill(); }
  if (!fr && !hot) for (let k = 0; k < lv; k++) circ(g, -4 + k*4, -H*.4 + Math.sin(t*2 + k)*2, 1.6, '#ffd080'); };
// ROCK CANDY SPIRE: a crystal spire that grows more crystals and glows; Prism Spire has orbiting rainbow prisms, Crystal Lance one huge crackling crystal
F.rock = (g, b, lv, th, t, X) => { P.base(g, lv, 15); const pr = b.br == 0, la = b.br == 1, col = la ? '#ff9ad5' : '#c9a0ff', H = la ? 62 : 22 + lv*9;
  P.glow(g, 0, -H*.6, 18 + lv*5, la ? '255,150,220' : '200,160,255', t, X, .2 + .06*lv);
  g.fillStyle = th.wall; rr(g, -10, -10, 20, 10, 3); g.fill();
  const xtal = (x, y, h, w2, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w2, y - h*.35); g.lineTo(x, y); g.lineTo(x - w2, y - h*.35); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - w2, y - h*.35); g.lineTo(x, y - h*.3); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w2, y - h*.35); g.lineTo(x, y); g.lineTo(x - w2, y - h*.35); g.closePath(); g.stroke(); };
  if (!la) for (let k = 0; k < Math.min(lv, 3); k++) { const s = k % 2 ? 1 : -1; xtal(s*(8 + k*2), -6, 12 + k*4, 4, k % 2 ? '#a6d8ff' : '#e0b0ff'); }
  xtal(0, -8, H, la ? 12 : 8 + lv, col);
  if (la && !(X && X.lowFx())) { g.strokeStyle = 'rgba(255,255,255,' + (.5 + .5*Math.sin(t*11)) + ')'; g.lineWidth = 1.2; g.beginPath(); let y = -H; g.moveTo(0, y); for (let k = 0; k < 5; k++) { y += H/6; g.lineTo((k % 2 ? 1 : -1)*(3 + Math.sin(t*13 + k)*2), y); } g.stroke(); }
  if (pr) for (let k = 0; k < 3; k++) { const a = t*1.6 + k*TAU/3, px = Math.cos(a)*18, py = -H*.6 + Math.sin(a)*6; g.fillStyle = ['#ff7ab8', '#7ad8ff', '#ffe066'][k]; g.beginPath(); g.moveTo(px, py - 6); g.lineTo(px + 5, py + 3); g.lineTo(px - 5, py + 3); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); }
  if (lv >= 3 && !pr) P.sparkle(g, 4, 16, -H*.55, t, ['#fff', col], X); };
SS.art = (g, b, type, th, t, X) => { const f = F[type]; if (!f) return false; try { g.save(); f(g, b, b.lv + (b.br != null ? 1 : 0), th, t, X); g.restore(); return true; } catch (e) { g.restore(); return false; } };
})();
