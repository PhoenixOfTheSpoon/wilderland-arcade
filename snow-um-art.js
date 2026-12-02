/* THE UNMAPPED art pass, part 1: the Blank reads as torn map paper on snow.
   A.snowUmArt.blank(g, t, tx, ty, TS, isBlank) repaints one erased tile: warm parchment,
   pencil grid, a few fibres, and a torn inked edge with a shadow wherever the next tile is still world.
   isBlank(tx, ty) says whether a neighbour is erased too. Drawing only: nothing here changes where you can walk. */
(function () {
  const A = window.ARC = window.ARC || {};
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
  A.snowUmArt = {blank, PAPER, BLOB, rim};
})();
