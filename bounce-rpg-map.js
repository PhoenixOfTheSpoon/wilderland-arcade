// Wilderland Arcade · BOUNCE UP: SKYWARD · the Sky Map (bounce-rpg-map.js, build 25h).
// Jonah: "there should be a map with waystones and the nests let you teleport there ... and add an arrow so you can go places ... and make skills innate not just go somewhere".
// 1. Every nest you find becomes a waystone on the map (saved in S.nl; an old save starts with its last nest, and Puffton's inn if it has been there). Tap one, then Travel.
// 2. A gold arrow in play points at the Journal's next goal with the distance in metres.  3. The class picker for the Skills page (no walk to Puffton).
// Only adds to the save. Never touches Classic. Lazy-loaded by bounce-mode.js right before bounce-rpg.js.
(() => {
  const A = window.Arcade = window.Arcade || {}, M = A.bounceMap = {}, TAU = Math.PI*2, GOLD = '#e9b93a';
  const same = (a, b) => a && b && a.x == b.x && a.y == b.y;
  M.add = (S, n) => { if (!S || !n || !(n.y <= 0 || n.y > 0)) return false; S.nl = S.nl || []; if (S.nl.some(q => same(q, n))) return false; S.nl.push({x:Math.round(n.x), y:Math.round(n.y)}); S.nl.sort((a, b) => b.y - a.y); return true; };
  M.seed = (S, inn) => { S.nl = S.nl || []; if (S.nest && (S.nests | 0) > 0) M.add(S, S.nest); if (inn && S.seen && S.seen.puffton) M.add(S, inn); };
  // ---- the map page ----  info: {p, topY (px, negative), Z, WW, arena, town, beat}
  const R = (w, h) => ({x:86, y:58, w:w - 172, h:h - 210});
  const pos = (wx, wy, I, w, h) => { const r = R(w, h); return {x:r.x + Math.max(0, Math.min(1, wx/I.WW))*r.w, y:r.y + r.h - Math.max(0, Math.min(1, wy/I.topY))*r.h}; };
  M.goBox = (w, h) => ({x:w/2 - 170, y:h - 118, w:340, h:46}); M.backBox = (w, h) => ({x:w/2 - 90, y:h - 62, w:180, h:46});
  M.hit = (q, S, I, w, h) => { let best = -1, bd = 22; (S.nl || []).forEach((n, i) => { const o = pos(n.x, n.y, I, w, h), d = Math.hypot(o.x - q.x, o.y - q.y); if (d < bd) { bd = d; best = i; } }); return best; };
  const stone = (g, x, y, on, INK) => { g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = on ? GOLD : '#fbf6ea'; g.beginPath(); g.moveTo(x - 5, y + 6); g.lineTo(x - 5, y - 4); g.lineTo(x, y - 9); g.lineTo(x + 5, y - 4); g.lineTo(x + 5, y + 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(x - 1.5, y - 3, 3, 3); };
  M.draw = (g, S, I, w, h, ui) => { const INK = ui.INK, r = R(w, h), topM = -I.topY/10; g.fillStyle = '#e8dfcc'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 22px ' + ui.font; g.fillText('SKY MAP', w/2, 36);
    for (const z of I.Z) { if (z.y0 >= topM) continue; const y1 = r.y + r.h - Math.min(1, z.y1/topM)*r.h, y0 = r.y + r.h - z.y0/topM*r.h; g.fillStyle = z.sky[0]; g.fillRect(r.x, y1, r.w, y0 - y1); g.fillStyle = INK; g.textAlign = 'right'; g.font = '700 11px ' + ui.font; g.fillText(z.y0.toLocaleString('en-US') + ' m', r.x - 6, y0 + 4); g.textAlign = 'left'; g.font = '800 12px ' + ui.font; g.fillText(z.n, r.x + 6, y1 + 15); g.fillRect(r.x, y0 - 1, r.w, 1.5); }
    g.textAlign = 'right'; g.font = '700 11px ' + ui.font; g.fillText(topM.toLocaleString('en-US') + ' m', r.x - 6, r.y + 4); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(r.x, r.y, r.w, r.h);
    { const o = pos((I.town.cx0 + I.town.cx1 + 1)/2*480, I.town.y, I, w, h), ww = (I.town.cx1 - I.town.cx0 + 1)*480/I.WW*r.w; g.fillStyle = '#fbf6ea'; g.fillRect(o.x - ww/2, o.y - 3, ww, 6); g.lineWidth = 2; g.strokeRect(o.x - ww/2, o.y - 3, ww, 6); g.fillStyle = INK; g.textAlign = 'left'; g.font = '700 11px ' + ui.font; g.fillText('Puffton', o.x + ww/2 + 5, o.y + 4); }
    { const o = pos((I.arena.cx0 + I.arena.cx1 + 1)/2*480, I.arena.y, I, w, h); g.fillStyle = INK; g.beginPath(); g.moveTo(o.x - 8, o.y - 4); g.lineTo(o.x, o.y - 12); g.lineTo(o.x + 8, o.y - 4); g.lineTo(o.x + 14, o.y); g.lineTo(o.x + 6, o.y + 2); g.lineTo(o.x - 8, o.y + 2); g.closePath(); g.fill(); g.textAlign = 'left'; g.font = '700 11px ' + ui.font; g.fillText(I.beat ? 'Big Crow (beaten)' : 'The Big Crow', o.x + 18, o.y + 3); }
    (S.nl || []).forEach((n, i) => { const o = pos(n.x, n.y, I, w, h); stone(g, o.x, o.y, i == ui.sel, INK); });
    { const o = pos(I.p.x, I.p.y, I, w, h); g.fillStyle = '#d2452f'; g.beginPath(); g.arc(o.x, o.y, 5, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'right'; g.font = '800 11px ' + ui.font; g.fillText('You', o.x - 9, o.y + 4); }
    g.textAlign = 'center'; g.fillStyle = INK; g.font = '700 13px ' + ui.font; const n = (S.nl || []).length, s = ui.sel >= 0 && S.nl[ui.sel];
    if (!n) g.fillText('No waystones yet. Every nest you find becomes one.', w/2, h - 126);
    else if (!s) g.fillText(n + ' waystone' + (n == 1 ? '' : 's') + '. Tap one to travel to that nest.', w/2, h - 126);
    if (s) ui.button(M.goBox(w, h), 'Travel to the nest at ' + Math.round(-s.y/10).toLocaleString('en-US') + ' m', GOLD); ui.button(M.backBox(w, h), 'Back', '#fbf6ea'); };
  // ---- the arrow ----
  M.target = (S, I, next) => { const k = next && next.k, m = -I.p.y/10; if (k == 'crow') return {x:(I.arena.cx0 + I.arena.cx1 + 1)/2*480, y:I.arena.y + 40, n:'Big Crow'}; if (k == 'top') return null;
    if (m < 1500 && !(S.seen && S.seen.puffton)) return {x:I.town.inn.x, y:I.town.inn.y, n:'Puffton'}; if (m < 1500) return {x:I.p.x, y:-15000, n:'Windy Heights', up:1}; return {x:I.p.x, y:I.topY, n:'Top of the sky', up:1}; };
  M.arrow = (g, T, I, w, h, camX, camY, t, ui) => { if (!T) return; const dx = T.x - I.p.x, dy = T.y - I.p.y, d = Math.hypot(dx, dy); if (d < 160) return; const a = Math.atan2(dy, dx), cx = w/2, cy = h*.45, RR = T.r || 190;
    const x = Math.max(44, Math.min(w - 44, cx + Math.cos(a)*RR)), y = Math.max(96, Math.min(h - 160, cy + Math.sin(a)*RR)), bob = Math.sin(t*5)*3;
    g.save(); g.translate(x + Math.cos(a)*bob, y + Math.sin(a)*bob); g.rotate(a); g.fillStyle = T.col || GOLD; g.strokeStyle = ui.INK; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-8, -11); g.lineTo(-3, 0); g.lineTo(-8, 11); g.closePath(); g.fill(); g.stroke(); g.restore();
    const tx = T.n + ' ' + Math.round(d/10).toLocaleString('en-US') + ' m'; g.font = '800 12px ' + ui.font; g.textAlign = 'center'; const tw = g.measureText(tx).width + 12, ty = y + (Math.sin(a) < -.5 ? 30 : -22); g.fillStyle = 'rgba(251,246,234,.9)'; g.fillRect(Math.max(4, Math.min(w - tw - 4, x - tw/2)), ty - 12, tw, 17); g.fillStyle = ui.INK; g.fillText(tx, Math.max(4 + tw/2, Math.min(w - tw/2 - 4, x)), ty + 1); };
  // ---- the class picker on the Skills page ----
  M.clsBox = (i, w) => ({x:30, y:86 + i*92, w:w - 60, h:80});
  M.drawClasses = (g, S, CORE, w, h, ui) => { g.fillStyle = ui.INK; g.textAlign = 'center'; g.font = '700 14px ' + ui.font; g.fillText('Pick your class here. It is free and gives 3 skill points.', w/2, 66);
    Object.keys(CORE.CLASSES).forEach((id, i) => { const b = M.clsBox(i, w), c = CORE.CLASSES[id], on = ui.sel == id; g.fillStyle = on ? GOLD : '#fbf6ea'; ui.rr(g, b.x, b.y, b.w, b.h, 12); g.fill(); g.lineWidth = on ? 5 : 3; g.strokeStyle = ui.INK; g.stroke(); g.fillStyle = ui.INK; g.textAlign = 'left'; g.font = '900 18px ' + ui.font; g.fillText(c.n, b.x + 16, b.y + 30); g.font = '600 13px ' + ui.font; g.fillText(c.d, b.x + 16, b.y + 52, b.w - 32); if (on) { g.textAlign = 'right'; g.font = '800 13px ' + ui.font; g.fillText('Tap again to choose', b.x + b.w - 14, b.y + 72); } });
    g.textAlign = 'center'; g.font = '600 12px ' + ui.font; g.fillStyle = ui.INK; g.fillText('Changing class later costs coins at the Class Hall in Puffton.', w/2, 86 + 4*92 + 14); };
  M.clsAt = (q, CORE, w) => { const ids = Object.keys(CORE.CLASSES); for (let i = 0; i < ids.length; i++) { const b = M.clsBox(i, w); if (q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h) return ids[i]; } return null; };
})();
