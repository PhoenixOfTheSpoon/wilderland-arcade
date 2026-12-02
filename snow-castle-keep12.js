/* Castle part 6: the outside of the keep at level 12, "Wilderland Winter Kingdom" (snow-castle-keep12.js).
   A.snowKeep12.draw(g, fx, fy, t, low) replaces the stretched level-12 look of the growing keep with its own drawing:
   a great central tower with a tiered roof and a star, four back spires, a windowed hall, two round gate towers and a lit gatehouse.
   It stays inside the old drawing's space (about 100 px either side of fx, 240 px up from fy, nothing below fy + 7), so the name tag,
   the guards and everyone who stands in front of the keep are exactly where they were and nothing is covered. Drawing only. */
(function () {
  const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
  const ICE = '#eaf7ff', ICE2 = '#cfe6f8', ICE3 = '#b4d2ee', LINE = '#5f9ccc', ROOF = '#ff5fd2', ROOF2 = '#d83fb0', GOLD = '#F9BF01', LIME = '#D5F367', SKY = '#64CDF5', WARM = '255,226,150';
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); };
  const cone = (g, x, y, w, h, c1, c2) => { g.fillStyle = c1; g.beginPath(); g.moveTo(x - w/2 - 3, y); g.lineTo(x, y - h); g.lineTo(x + w/2 + 3, y); g.closePath(); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w/2 + 3, y); g.lineTo(x + w*.12, y); g.closePath(); g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w/2 - 3, y); g.lineTo(x, y - h); g.lineTo(x + w/2 + 3, y); g.closePath(); g.stroke(); };
  const flag = (g, x, y, c, t, k) => { g.strokeStyle = '#8D5B1D'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 15); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 15); g.quadraticCurveTo(x + 7, y - 14 + Math.sin(t*4 + k)*2, x + 13 + Math.sin(t*4 + k)*2, y - 11); g.lineTo(x, y - 7); g.closePath(); g.fill(); };
  const win = (g, x, y, w, h, t, k) => { g.fillStyle = 'rgba(' + WARM + ',' + (.8 + .15*Math.sin(t*2.2 + k)).toFixed(3) + ')'; g.beginPath(); g.moveTo(x - w/2, y); g.lineTo(x - w/2, y - h + w/2); g.arc(x, y - h + w/2, w/2, Math.PI, 0); g.lineTo(x + w/2, y); g.closePath(); g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); };
  const tower = (g, x, base, w, h, roofH, t, k, low) => { g.fillStyle = ICE; rr(g, x - w/2, base - h, w, h, 3); g.fill(); g.fillStyle = ICE2; g.fillRect(x + w*.14, base - h + 2, w*.36 - 2, h - 4); g.strokeStyle = LINE; g.lineWidth = 1.5; rr(g, x - w/2, base - h, w, h, 3); g.stroke();
    g.fillStyle = ICE; g.strokeStyle = LINE; rr(g, x - w/2 - 3, base - h - 2, w + 6, 7, 2); g.fill(); g.stroke(); cone(g, x, base - h - 2, w, roofH, ROOF, ROOF2); win(g, x, base - h*.55, w*.34, w*.6, t, k); if (!low) { g.fillStyle = 'rgba(159,232,255,.95)'; g.beginPath(); g.arc(x, base - h - roofH - 20 + Math.sin(t*2 + k)*2, 3, 0, TAU); g.fill(); } };
  const draw = (g, fx, fy, t, low) => { g.save(); g.translate(fx, fy); g.lineJoin = 'round';
    if (!low) { g.fillStyle = 'rgba(200,170,255,' + (.14 + .08*Math.sin(t*2)).toFixed(3) + ')'; g.beginPath(); g.ellipse(0, -110, 112, 128, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,' + (.07 + .04*Math.sin(t*1.3)).toFixed(3) + ')'; for (const bx of [-46, 0, 46]) { g.beginPath(); g.moveTo(bx - 5, -150); g.lineTo(bx - 20, -350); g.lineTo(bx + 20, -350); g.lineTo(bx + 5, -150); g.fill(); } }
    g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(0, 6, 98, 13, 0, 0, TAU); g.fill();
    /* back row: four spires behind the hall */
    for (const [x, h, k] of [[-58, 132, 0], [58, 132, 1], [-32, 150, 2], [32, 150, 3]]) { tower(g, x, 0, 17, h, 26, t, k, low); flag(g, x, -h - 28, [SKY, LIME, GOLD, '#ffffff'][k], t, k); }
    /* the great tower */
    g.fillStyle = ICE; rr(g, -17, -176, 34, 176, 4); g.fill(); g.fillStyle = ICE2; g.fillRect(4, -174, 11, 172); g.strokeStyle = LINE; g.lineWidth = 1.8; rr(g, -17, -176, 34, 176, 4); g.stroke();
    g.fillStyle = ICE; rr(g, -22, -180, 44, 8, 2); g.fill(); g.stroke(); cone(g, 0, -180, 40, 22, ROOF, ROOF2); g.fillStyle = ICE; rr(g, -12, -206, 24, 8, 2); g.fill(); g.stroke(); cone(g, 0, -204, 22, 24, ROOF, ROOF2);
    win(g, 0, -138, 13, 26, t, 5); win(g, 0, -100, 11, 20, t, 6);
    g.fillStyle = GOLD; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI/2 + k*Math.PI/5 + (low ? 0 : Math.sin(t)*.15), r = k % 2 ? 3 : 7; g.lineTo(Math.cos(a)*r, -234 + Math.sin(a)*r); } g.closePath(); g.fill(); g.strokeStyle = '#b8860b'; g.lineWidth = 1; g.stroke();
    /* the hall */
    g.fillStyle = ICE; rr(g, -78, -72, 156, 76, 6); g.fill(); g.fillStyle = ICE2; g.fillRect(20, -70, 56, 72); g.strokeStyle = LINE; g.lineWidth = 2; rr(g, -78, -72, 156, 76, 6); g.stroke();
    for (let i = -78; i < 78; i += 13) { g.fillStyle = ICE; g.strokeStyle = LINE; g.lineWidth = 1.2; g.beginPath(); g.rect(i + 1, -81, 9, 10); g.fill(); g.stroke(); }
    g.strokeStyle = ROOF; g.lineWidth = 3; g.beginPath(); g.moveTo(-77, -68); g.lineTo(77, -68); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-77, -64); g.lineTo(77, -64); g.stroke();
    for (const [x, k] of [[-56, 0], [-36, 1], [36, 2], [56, 3]]) win(g, x, -26, 11, 24, t, k);
    for (const sx of [-1, 1]) { g.fillStyle = [ROOF, SKY][sx < 0 ? 0 : 1]; g.fillRect(sx*46 - 5, -58, 10, 22); g.beginPath(); g.moveTo(sx*46 - 5, -36); g.lineTo(sx*46, -41); g.lineTo(sx*46 + 5, -36); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.arc(sx*46, -50, 2.4, 0, TAU); g.fill(); }
    /* round gate towers */
    for (const sx of [-1, 1]) { tower(g, sx*88, 4, 22, 96, 30, t, sx + 7, low); flag(g, sx*88, -124, sx < 0 ? LIME : SKY, t, sx + 4); g.fillStyle = ICE3; g.beginPath(); g.moveTo(sx*77, 4); g.lineTo(sx*99, 4); g.lineTo(sx*99, -4); g.lineTo(sx*77, -4); g.closePath(); g.fill(); }
    /* gatehouse */
    g.fillStyle = ICE; rr(g, -26, -60, 52, 64, 4); g.fill(); g.strokeStyle = LINE; g.lineWidth = 2; rr(g, -26, -60, 52, 64, 4); g.stroke(); cone(g, 0, -60, 52, 20, ROOF, ROOF2);
    g.fillStyle = '#3d5a80'; g.beginPath(); g.moveTo(-15, 4); g.lineTo(-15, -22); g.arc(0, -22, 15, Math.PI, 0); g.lineTo(15, 4); g.closePath(); g.fill();
    g.fillStyle = 'rgba(' + WARM + ',' + (.82 + .12*Math.sin(t*3)).toFixed(3) + ')'; g.beginPath(); g.moveTo(-11, 4); g.lineTo(-11, -21); g.arc(0, -21, 11, Math.PI, 0); g.lineTo(11, 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(61,90,128,.55)'; g.lineWidth = 1.2; for (const bx of [-6, 0, 6]) { g.beginPath(); g.moveTo(bx, -30); g.lineTo(bx, -12); g.stroke(); } g.beginPath(); g.moveTo(-11, -12); g.lineTo(11, -12); g.stroke();
    g.fillStyle = GOLD; g.beginPath(); g.moveTo(0, -52); g.lineTo(6, -45); g.lineTo(0, -38); g.lineTo(-6, -45); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -45, 2, 0, TAU); g.fill();
    for (const sx of [-1, 1]) { g.fillStyle = '#3a3a4a'; g.fillRect(sx*21 - 1.5, -26, 3, 26); g.fillStyle = 'rgba(255,95,210,' + (.75 + .25*Math.sin(t*5 + sx)).toFixed(3) + ')'; rr(g, sx*21 - 4, -35, 8, 10, 2); g.fill(); }
    g.fillStyle = '#dbe9f6'; g.fillRect(-19, 2, 38, 3); g.fillStyle = '#c4d8ec'; g.fillRect(-23, 5, 46, 2);
    /* the three wandering lights of the top level */
    if (!low) for (let i = 0; i < 6; i++) { const a = t*.7 + i*TAU/6; g.fillStyle = [ROOF, LIME, SKY][i % 3]; g.beginPath(); g.arc(Math.cos(a)*104, -120 + Math.sin(a)*22, 3, 0, TAU); g.fill(); }
    g.restore(); return true; };
  A.snowKeep12 = {draw, BOX:{l:-112, r:112, top:-244, bottom:7}};
})();
