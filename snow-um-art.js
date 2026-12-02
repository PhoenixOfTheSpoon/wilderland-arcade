/* THE UNMAPPED art pass, part 1: the Blank reads as torn map paper on snow.
   A.snowUmArt.blank(g, t, tx, ty, TS, isBlank) repaints one erased tile: warm parchment,
   pencil grid, a few fibres, and a torn inked edge with a shadow wherever the next tile is still world.
   isBlank(tx, ty) says whether a neighbour is erased too. Drawing only: nothing here changes where you can walk. */
(function () {
  const A = window.Arcade = window.Arcade || {};
  const PAPER = ['#ecdcb4', '#e8d6aa', '#f0e2bd'], INK = '#3a2a1a';
  const h = (x, y, k) => { let n = (x*73856093) ^ (y*19349663) ^ ((k || 0)*83492791); n = (n ^ (n >>> 13))*1274126177; return ((n ^ (n >>> 16)) >>> 0)/4294967295; };
  const edge = (g, x0, y0, x1, y1, nx, ny, tx, ty, k) => { const N = 6; 
    g.fillStyle = 'rgba(40,28,16,.28)'; g.beginPath(); g.moveTo(x0, y0); for (let i = 0; i <= N; i++) { const f = i/N, j = (i == 0 || i == N) ? 0 : 3 + h(tx, ty, k*10 + i)*5; g.lineTo(x0 + (x1 - x0)*f + nx*j, y0 + (y1 - y0)*f + ny*j); } g.lineTo(x1 - nx*7, y1 - ny*7); g.lineTo(x0 - nx*7, y0 - ny*7); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= N; i++) { const f = i/N, j = (i == 0 || i == N) ? 0 : 3 + h(tx, ty, k*10 + i)*5; const px = x0 + (x1 - x0)*f + nx*j, py = y0 + (y1 - y0)*f + ny*j; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke();
    g.strokeStyle = 'rgba(255,252,240,.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + nx*9, y0 + ny*9); g.lineTo(x1 + nx*9, y1 + ny*9); g.stroke(); };
  const blank = (g, t, tx, ty, TS, isBlank) => { const x = tx*TS, y = ty*TS, r = h(tx, ty, 0); g.save();
    g.fillStyle = PAPER[(r*3) | 0]; g.fillRect(x - .5, y - .5, TS + 1, TS + 1);
    g.strokeStyle = 'rgba(90,110,150,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + TS/2); g.lineTo(x + TS, y + TS/2); g.moveTo(x + TS/2, y); g.lineTo(x + TS/2, y + TS); g.stroke();
    g.strokeStyle = 'rgba(122,90,52,.35)'; g.beginPath(); for (let i = 0; i < 3; i++) { const fx = x + 5 + h(tx, ty, 20 + i)*(TS - 14), fy = y + 5 + h(tx, ty, 30 + i)*(TS - 10); g.moveTo(fx, fy); g.lineTo(fx + 5 + h(tx, ty, 40 + i)*5, fy + (h(tx, ty, 50 + i) - .5)*4); } g.stroke();
    if (r > .82) { g.strokeStyle = 'rgba(58,42,26,' + (.3 + .12*Math.sin(t*2 + tx + ty)) + ')'; g.lineWidth = 1.5; g.setLineDash([3, 4]); g.beginPath(); g.arc(x + TS/2, y + TS/2, TS*.22, 0, Math.PI*2); g.stroke(); g.setLineDash([]); }
    if (isBlank) { if (!isBlank(tx, ty - 1)) edge(g, x, y, x + TS, y, 0, 1, tx, ty, 1); if (!isBlank(tx, ty + 1)) edge(g, x, y + TS, x + TS, y + TS, 0, -1, tx, ty, 2); if (!isBlank(tx - 1, ty)) edge(g, x, y, x, y + TS, 1, 0, tx, ty, 3); if (!isBlank(tx + 1, ty)) edge(g, x + TS, y, x + TS, y + TS, -1, 0, tx, ty, 4); }
    g.restore(); };
  /* the roaming Blank (snow-blank.js): a warmer sheet and an inked, shadowed rim. The current path must be the blob outline. */
  const BLOB = 'rgba(240,228,196,.93)';
  const rim = (g, t) => { g.save(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(58,42,26,.16)'; g.lineWidth = 14; g.stroke(); g.strokeStyle = 'rgba(58,42,26,.8)'; g.lineWidth = 2.5; g.stroke(); g.restore(); };
  /* THE UNDRAWN, three forms (A7d2). B = {x, y, ph}; form 1 The Undrawn (a hooded sheet with a rubber), form 2 The Second Page (unfolded: map-sheet wings, a compass where a face would be), form 3 The Last Draft (redrawn too many times: ghost outlines, scribble, red corrections). No face, no hands: it is blank paper. */
  const TAU = Math.PI*2, SH = '#f6efdc', SH2 = '#e6d8b2', RED = '#c8402f', BLUE = '#2f8ad8';
  const robe = (g, w) => { g.beginPath(); g.moveTo(-28*w, 40); g.lineTo(-33*w, 0); g.quadraticCurveTo(-36*w, -32, -17, -42); g.quadraticCurveTo(-24, -70, 0, -82); g.quadraticCurveTo(24, -70, 17, -42); g.quadraticCurveTo(36*w, -32, 33*w, 0); g.lineTo(28*w, 40); g.lineTo(18*w, 31); g.lineTo(9*w, 41); g.lineTo(0, 32); g.lineTo(-9*w, 41); g.lineTo(-18*w, 31); g.closePath(); };
  const hood = (g, t, ph) => { g.fillStyle = '#2a2018'; g.beginPath(); g.ellipse(0, -58, 12, 15, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(246,239,220,' + (.35 + .1*ph + .15*Math.sin(t*3)) + ')'; g.lineWidth = 1.5; g.setLineDash([2, 3]); g.beginPath(); g.arc(-5, -60, 3, 0, TAU); g.moveTo(8, -60); g.arc(5, -60, 3, 0, TAU); g.stroke(); g.setLineDash([]); };
  const hatch = (g, t, ph, w) => { g.save(); robe(g, w); g.clip(); g.strokeStyle = 'rgba(58,42,26,' + Math.min(.5, .16 + .06*ph) + ')'; g.lineWidth = 1.3; const n = 6 + ph*3; for (let i = 0; i < n; i++) { const yy = -84 + i*(128/n) + Math.sin(t*3 + i)*2; g.beginPath(); g.moveTo(-44, yy); g.lineTo(44, yy + 14 + Math.sin(i*2.1)*8); g.stroke(); } g.fillStyle = 'rgba(58,42,26,.12)'; g.fillRect(8, -84, 40, 130); g.restore(); };
  const sleeve = (g, s, t, hold) => { g.save(); g.translate(s*30, -18); g.rotate(s*(.45 + Math.sin(t*2 + s)*.22)); g.fillStyle = SH; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-s*7, -2); g.lineTo(s*12, 30); g.lineTo(s*3, 40); g.lineTo(-s*9, 8); g.closePath(); g.fill(); g.stroke(); if (hold) { g.translate(s*8, 40); g.rotate(-.3*s); g.fillStyle = '#e88aa0'; g.beginPath(); g.rect(-9, -5, 18, 12); g.fill(); g.stroke(); g.fillStyle = '#5a7fd0'; g.fillRect(-9, -5, 6, 12); g.strokeRect(-9, -5, 18, 12); } g.restore(); };
  const wing = (g, s, t) => { g.save(); g.translate(s*26, -30); g.rotate(s*(-.25 + Math.sin(t*1.6)*.12)); for (let i = 0; i < 3; i++) { const x0 = s*i*24, x1 = s*(i + 1)*24, up = i % 2 ? -8 : 0; g.fillStyle = i % 2 ? SH2 : SH; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, -26 + (i % 2 ? 0 : -8)); g.lineTo(x1, -26 + up); g.lineTo(x1, 30 + up - i*7); g.lineTo(x0, 30 + (i % 2 ? 0 : -8) - (i - 1)*7 - 7); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(47,138,216,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 + s*5, -6 + i*4); g.quadraticCurveTo(x0 + s*12, 6, x1 - s*4, -2 + i*5); g.stroke(); g.strokeStyle = 'rgba(200,64,47,.6)'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x0 + s*4, 14 - i*3); g.lineTo(x1 - s*5, 8 - i*2); g.stroke(); g.setLineDash([]); } g.restore(); };
  const rose = (g, t) => { g.save(); g.translate(0, -58); g.fillStyle = SH; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.stroke(); g.rotate(t*.8); for (let i = 0; i < 4; i++) { g.rotate(TAU/4); g.fillStyle = i == 0 ? RED : INK; g.beginPath(); g.moveTo(0, -12); g.lineTo(3.5, 0); g.lineTo(-3.5, 0); g.closePath(); g.fill(); } g.restore(); };
  const undrawn = (g, B, t, form) => { const ph = B.ph | 0, f = form || 1, bob = Math.sin(t*2.2)*3, sc = f == 1 ? 1 : 1.28; g.save(); g.translate(B.x, B.y);
    g.fillStyle = 'rgba(20,16,12,.2)'; g.beginPath(); g.ellipse(0, 42*sc, 42*sc, 10*sc, 0, 0, TAU); g.fill();
    if (f >= 2) { g.strokeStyle = 'rgba(58,42,26,.35)'; g.lineWidth = 1.5; g.setLineDash([4, 7]); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, -10, 78 + i*15 + Math.sin(t*2 + i)*4, t*.6 + i, t*.6 + i + 2.2); g.stroke(); } g.setLineDash([]); }
    g.translate(0, bob); g.scale(sc, sc); g.rotate(Math.sin(t*1.4)*.05);
    if (f == 3) { for (let i = 3; i >= 1; i--) { g.save(); g.translate(Math.sin(t*1.7 + i*2)*5*i, Math.cos(t*1.3 + i)*3*i); g.strokeStyle = 'rgba(58,42,26,' + (.34 - i*.08) + ')'; g.lineWidth = 1.6; g.setLineDash([5, 6]); robe(g, 1.1); g.stroke(); g.setLineDash([]); g.restore(); } }
    if (f == 2) { wing(g, -1, t); wing(g, 1, t); }
    g.fillStyle = f == 3 ? '#efe6cf' : SH; robe(g, f == 1 ? 1 : 1.1); g.fill(); hatch(g, t, ph + (f - 1)*2, f == 1 ? 1 : 1.1);
    if (f == 3) { g.save(); robe(g, 1.1); g.clip(); g.strokeStyle = 'rgba(42,32,24,.55)'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 46; i++) { const a = i*.9 + t*.5, r = 6 + (i % 7)*3.2, cx = Math.sin(i*1.3)*14, cy = -10 + Math.cos(i*.7)*30; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a)*r, cy + Math.sin(a)*r); } g.stroke(); g.fillStyle = 'rgba(42,32,24,.75)'; [[-14, 12, 7], [12, -16, 5], [4, 24, 4]].forEach(q => { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill(); }); g.restore();
      g.strokeStyle = RED; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, -30); g.lineTo(20, 14); g.moveTo(22, -28); g.lineTo(-18, 16); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 26); g.lineTo(24, 22); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; if (f != 2) { g.setLineDash(f == 3 ? [4, 5] : [9, 6]); g.lineDashOffset = -t*14; } robe(g, f == 1 ? 1 : 1.1); g.stroke(); g.setLineDash([]);
    if (f != 2) { sleeve(g, -1, t, false); sleeve(g, 1, t, f == 1); }
    if (f == 2) rose(g, t); else hood(g, t, ph);
    if (f == 3) { g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.arc(0, -58, 19, .4, TAU - .5); g.stroke(); }
    if (ph >= 3) { g.strokeStyle = 'rgba(47,138,216,' + (.5 + .3*Math.sin(t*6)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(0, -58, 24 + Math.sin(t*4)*2, 0, TAU); g.stroke(); }
    g.fillStyle = 'rgba(58,42,26,.5)'; for (let i = 0; i < 4 + ph; i++) { const a = t*.9 + i*1.7, r = 52 + (i % 3)*9; g.fillRect(Math.cos(a)*r - 2, -14 + Math.sin(a*1.3)*46 - 2, 4, 4); }
    g.restore(); return true; };
  /* The eight old friends of The Unmapped (A7d3). friend(g, x, y, i, t, s) draws a bust: head, hair or hat, coat, one thing they carry.
     Registered as dialogue portraits umf0..umf7 (same order as VIS in snow-um-after.js). Drawn people, house outline, no emojis. */
  const FR = [
    {n:'Ilsa Marrow', coat:'#6a8ab0', skin:'#f0c9a4', hair:'#7a4a2a', hat:'hood', prop:'rope'},
    {n:'Bridge-keeper', coat:'#7a6ab0', skin:'#c98e62', hair:'#2a2018', hat:'cap', prop:'lantern'},
    {n:'Tamsin', coat:'#b06a4a', skin:'#f0c9a4', hair:'#c8502a', hat:'scarf', prop:'none'},
    {n:'Skipper Odalys Venn', coat:'#4a6a8a', skin:'#a8704a', hair:'#e8e4da', hat:'skipper', prop:'needle'},
    {n:'Root-Warden Bryn Alder', coat:'#5a8a4a', skin:'#e2b48c', hair:'#5a3a1e', hat:'leaf', prop:'none'},
    {n:'Herd-Mother Sunniva Orr', coat:'#9a8a5a', skin:'#d9a880', hair:'#d8c890', hat:'fur', prop:'crook'},
    {n:'Archivist Ilse Corvane', coat:'#8a8a9a', skin:'#f0c9a4', hair:'#9a9aa6', hat:'bun', prop:'book'},
    {n:'Stargazer Odile Marrow', coat:'#4a4a7a', skin:'#c98e62', hair:'#2a2018', hat:'star', prop:'scope'}];
  const friend = (g, x, y, i, t, sc) => { const F = FR[i]; if (!F) return false; const s = sc || 1, bl = (Math.sin(t*.7 + i*2) > .96) ? 1 : 0; g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.2;
    g.fillStyle = F.coat; g.beginPath(); g.moveTo(-24, 34); g.quadraticCurveTo(-26, 8, -10, 4); g.lineTo(10, 4); g.quadraticCurveTo(26, 8, 24, 34); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(-8, 5); g.lineTo(0, 16); g.lineTo(8, 5); g.closePath(); g.fill(); g.stroke();
    if (F.hat == 'scarf') { g.fillStyle = '#f9bf01'; g.beginPath(); g.rect(-13, 1, 26, 8); g.fill(); g.stroke(); g.beginPath(); g.rect(6, 8, 7, 14); g.fill(); g.stroke(); }
    if (F.hat == 'hood') { g.fillStyle = F.coat; g.beginPath(); g.arc(0, -12, 19, 0, TAU); g.fill(); g.stroke(); }
    if (F.hat == 'fur') { g.fillStyle = '#f3ead6'; g.beginPath(); g.arc(0, -12, 19, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = F.hair; if (F.hat != 'hood' && F.hat != 'fur') { g.beginPath(); g.arc(0, -13, 16, 0, TAU); g.fill(); g.stroke(); }
    if (F.hat == 'bun') { g.beginPath(); g.arc(0, -31, 6, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = F.skin; g.beginPath(); g.arc(0, -10, 13.5, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = F.hair; g.beginPath(); g.moveTo(-13.5, -12); g.quadraticCurveTo(-4, -26, 13.5, -12); g.quadraticCurveTo(4, -19, -13.5, -12); g.fill();
    g.fillStyle = INK; if (bl) { g.fillRect(-7, -10, 5, 1.6); g.fillRect(2, -10, 5, 1.6); } else { g.beginPath(); g.arc(-4.5, -9.5, 1.9, 0, TAU); g.arc(4.5, -9.5, 1.9, 0, TAU); g.fill(); }
    g.lineWidth = 1.6; g.beginPath(); g.arc(0, -5.5, 4.5, .25, Math.PI - .25); g.stroke(); g.fillStyle = 'rgba(232,120,110,.35)'; g.beginPath(); g.arc(-8.5, -5, 2.6, 0, TAU); g.arc(8.5, -5, 2.6, 0, TAU); g.fill(); g.lineWidth = 2.2;
    if (F.hat == 'cap') { g.fillStyle = '#3a3a5a'; g.beginPath(); g.moveTo(-15, -17); g.quadraticCurveTo(0, -36, 15, -17); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.rect(-17, -19, 34, 4); g.fill(); g.stroke(); }
    if (F.hat == 'skipper') { g.fillStyle = '#f3ead6'; g.beginPath(); g.moveTo(-14, -19); g.lineTo(-11, -30); g.lineTo(11, -30); g.lineTo(14, -19); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#24344a'; g.beginPath(); g.moveTo(-16, -18); g.lineTo(18, -18); g.lineTo(22, -14); g.lineTo(-16, -15); g.closePath(); g.fill(); g.stroke(); }
    if (F.hat == 'leaf') { g.fillStyle = '#7ab04a'; for (const q of [[-9, -24, -.6], [0, -27, 0], [9, -24, .6]]) { g.save(); g.translate(q[0], q[1]); g.rotate(q[2]); g.beginPath(); g.ellipse(0, 0, 3.5, 7, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } }
    if (F.hat == 'star') { g.fillStyle = '#4a4a7a'; g.beginPath(); g.moveTo(-15, -18); g.lineTo(2, -44); g.lineTo(15, -18); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f9bf01'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k*TAU/10 - Math.PI/2, r = k % 2 ? 2 : 4.6; g[k ? 'lineTo' : 'moveTo'](1 + Math.cos(a)*r, -28 + Math.sin(a)*r); } g.closePath(); g.fill(); }
    if (F.hat == 'fur') { g.fillStyle = '#f3ead6'; g.beginPath(); g.ellipse(0, -22, 15, 6, 0, 0, TAU); g.fill(); g.stroke(); }
    if (F.prop == 'rope') { g.strokeStyle = '#c9a36a'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(17, 20 + k*3, 8, 5, 0, 0, TAU); g.stroke(); } }
    if (F.prop == 'lantern') { g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(19, 4); g.lineTo(19, 12); g.stroke(); g.fillStyle = 'rgba(249,191,1,' + (.75 + .2*Math.sin(t*5)) + ')'; g.lineWidth = 2; g.beginPath(); g.rect(13, 12, 12, 14); g.fill(); g.stroke(); }
    if (F.prop == 'needle') { g.strokeStyle = '#dfe6ee'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, 26); g.lineTo(24, 10); g.stroke(); g.strokeStyle = '#f3ead6'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(24, 10); g.quadraticCurveTo(30, 20, 20, 30); g.stroke(); }
    if (F.prop == 'crook') { g.strokeStyle = '#7a5a34'; g.lineWidth = 3; g.beginPath(); g.moveTo(21, 34); g.lineTo(21, -16); g.arc(15, -16, 6, 0, Math.PI, true); g.stroke(); }
    if (F.prop == 'book') { g.fillStyle = '#7a3a3a'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.rect(-9, 16, 18, 14); g.fill(); g.stroke(); g.fillStyle = '#fbf7ec'; g.fillRect(-6, 19, 12, 2); }
    if (F.prop == 'scope') { g.save(); g.translate(16, 16); g.rotate(-.6); g.fillStyle = '#c9a36a'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.rect(-12, -3, 16, 6); g.fill(); g.stroke(); g.beginPath(); g.rect(4, -4.5, 9, 9); g.fill(); g.stroke(); g.restore(); }
    g.restore(); return true; };
  const P = A.snowPortraits = A.snowPortraits || {}; FR.forEach((F, i) => { P['umf' + i] = (g, x, y, t) => friend(g, x, y + 6, i, t || 0, 1.25); });
  A.snowUmArt = {blank, PAPER, BLOB, rim, undrawn, friend, FRIENDS:FR};
})();
