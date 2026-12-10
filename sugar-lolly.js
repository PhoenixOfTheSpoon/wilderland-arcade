// Wilderland Arcade · SUGAR SIEGE lollipop helpers (sugar-lolly.js, 29m). Jonah, Dec 9 (kids' suggestions, approved): "lollipop helpers that do stuff for you".
// Three little lollipops you hire in the Keep panel (K) with Chocolate Coins, like Hero power. They follow the hero and help, and each goes to level 3:
//   Zappy Pop   zaps the nearest enemy near the hero (half, three quarters, then all of your wand's damage, about once a second)
//   Scoop Pop   brings power-up candies to you from further and further away
//   Mendy Pop   gives the hero a heart back every 25 / 18 / 12 s, even in a fight; at level 3 it also mends the Keep a little
// Like the other Keep-panel buys they belong to this level (saved with the run). Prices and numbers are proposals (MORNING-REPORT question 194).
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2;
const COST = [0, 150, 300, 600], MAXL = 3;
const HELP = {
  zap:{n:'Zappy Pop', col:'#ffd23a', d:'Zaps the nearest enemy near you, about once a second', lv:['', 'Half your wand damage', 'Three quarters of your wand damage', 'All of your wand damage']},
  scoop:{n:'Scoop Pop', col:'#ff7ab8', d:'Brings power-up candies to you', lv:['', 'From 160 away', 'From 240 away', 'From 340 away']},
  mend:{n:'Mendy Pop', col:'#6ee0a8', d:'Gives you a heart back, even in a fight', lv:['', 'Every 25 s', 'Every 18 s', 'Every 12 s, and mends the Keep a little']}};
const KS = Object.keys(HELP), ZAP = [0, .5, .75, 1], SCOOP = [0, 160, 240, 340], MEND = [0, 25, 18, 12];
let runR = null, st = {};   // per helper: {x, y, cd, flash}; beams
const L = SS.lolly = {HELP, COST, MAXL};
const lv = (R, k) => (R && R.lolly && R.lolly[k]) | 0;
const fresh = X => { if (X.R !== runR) { runR = X.R; st = {beams:[]}; } };
const maxH = X => SS.heroes && X.R ? SS.heroes.max(X.R.hero) : 2;
L.owned = R => KS.filter(k => lv(R, k));
L.buy = (k, X) => { const R = X.R, l = lv(R, k); if (!HELP[k] || l >= MAXL) return false; const c = COST[l + 1]; if (R.coins < c) return false; R.coins -= c; R.lolly = Object.assign({}, R.lolly || {}, {[k]:l + 1}); return true; };
// where each helper floats: in a little row behind the hero, bobbing
const spot = (X, i, n) => { const H = X.hero, a = (H.face || 0) + Math.PI, side = (i - (n - 1)/2)*18; return {x:H.x + Math.cos(a)*22 - Math.sin(a)*side, y:H.y - 6 + Math.sin(a)*14 + Math.cos(a)*side*.5}; };
L.tick = (dt, X) => { try { fresh(X); const R = X.R, H = X.hero; if (!R || !H) return; const own = L.owned(R); st.beams = st.beams.filter(b => (b.t -= dt) > 0);
  own.forEach((k, i) => { const s = st[k] = st[k] || {x:H.x, y:H.y, cd:1, mend:0}; const p = H.dead ? {x:H.x, y:H.y} : spot(X, i, own.length); s.x += (p.x - s.x)*Math.min(1, dt*6); s.y += (p.y - s.y)*Math.min(1, dt*6); s.flash = Math.max(0, (s.flash || 0) - dt); });
  if (H.dead || R.phase != 'wave') return; const l1 = lv(R, 'zap'), l2 = lv(R, 'scoop'), l3 = lv(R, 'mend');
  if (l1) { const s = st.zap; s.cd -= dt; if (s.cd <= 0) { let best = null, bd = 140; for (const e of X.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - H.x, e.y - H.y); if (d < bd) { bd = d; best = e; } }
      if (best) { s.cd = 1; s.flash = .15; X.hurtE(best, (X.wandStats ? X.wandStats().dmg : 8)*ZAP[l1], true, 'helper'); st.beams.push({x:s.x, y:s.y - 14, x2:best.x, y2:best.y - 8, t:.14}); try { X.tone(1200, .03, 'square', .012); } catch (e) {} } else s.cd = .2; } }
  if (l2 && SS.pw && SS.pw.drops) { const s = st.scoop; for (const d of SS.pw.drops) { const dx = H.x - d.x, dy = H.y - d.y, m = Math.hypot(dx, dy); if (m > 1 && m < SCOOP[l2]) { const sp = Math.min(m, 220*dt); d.x += dx/m*sp; d.y += dy/m*sp; s.flash = .1; } } }
  if (l3) { const s = st.mend, need = H.hp < maxH(X) || (l3 >= 3 && X.keepMax && R.keepHP < X.keepMax()); if (need) s.mend += dt;   /* counts only while there is something to mend */ if (s.mend >= MEND[l3]) { s.mend = 0; let did = false; if (H.hp < maxH(X)) { H.hp = Math.min(maxH(X), H.hp + 1); did = true; X.fxText(H.x, H.y - 34, '+1 heart', '#2aa86a'); }
      if (l3 >= 3 && X.keepMax && R.keepHP < X.keepMax()) { R.keepHP = Math.min(X.keepMax(), R.keepHP + Math.round(X.keepMax()*.03)); did = true; } if (did) { s.flash = .4; X.fxBurst(s.x, s.y - 12, 8, '#6ee0a8'); } } } } catch (e) {} };
// ---------- art: a round swirl lollipop on a stick with a friendly face ----------
const pop = (g, X, k, x, y, t, flash) => { const C = HELP[k].col, bob = Math.sin(t*4 + KS.indexOf(k))*1.5; y += bob;
  g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x, y + 1 - bob, 6, 2, 0, 0, TAU); g.fill();
  g.strokeStyle = '#fff8ee'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 9); g.stroke();
  const cy = y - 15; X.circ(g, x, cy, 8, C); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.beginPath(); for (let a = 0; a < TAU*2; a += .3) { const r = 1 + a*.55; a ? g.lineTo(x + Math.cos(a + t*2)*r, cy + Math.sin(a + t*2)*r) : g.moveTo(x + Math.cos(a + t*2)*r, cy + Math.sin(a + t*2)*r); } g.stroke();
  if (flash) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x, cy, 10, 0, TAU); g.stroke(); }
  X.circ(g, x - 2.6, cy + 1, 1.5, '#ffffff'); X.circ(g, x + 2.6, cy + 1, 1.5, '#ffffff'); X.circ(g, x - 2.4, cy + 1.3, .8, '#14204a'); X.circ(g, x + 2.8, cy + 1.3, .8, '#14204a');
  g.strokeStyle = '#14204a'; g.lineWidth = .9; g.beginPath(); g.arc(x, cy + 3, 2, .2, Math.PI - .2); g.stroke();
  if (k == 'zap') { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + 9, cy - 9); g.lineTo(x + 6, cy - 4); g.lineTo(x + 8.5, cy - 4); g.lineTo(x + 6, cy + 1); g.lineTo(x + 11, cy - 5.5); g.lineTo(x + 8.5, cy - 5.5); g.closePath(); g.fill(); }
  else if (k == 'mend') { g.fillStyle = '#ffffff'; g.fillRect(x + 7, cy - 9, 2, 6); g.fillRect(x + 5, cy - 7, 6, 2); }
  else { g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.arc(x + 8, cy - 6, 3, 0, Math.PI); g.stroke(); } };
L.pop = pop;
L.draw = (g, X) => { const R = X.R, H = X.hero; if (!R || !H) return; fresh(X); const t = X.t || 0;
  for (const b of st.beams || []) { g.strokeStyle = 'rgba(255,210,58,.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x, b.y); const mx = (b.x + b.x2)/2 + (Math.random() - .5)*10, my = (b.y + b.y2)/2 + (Math.random() - .5)*10; g.lineTo(mx, my); g.lineTo(b.x2, b.y2); g.stroke(); }
  L.owned(R).forEach(k => { const s = st[k]; if (s) pop(g, X, k, s.x, s.y, t, s.flash > 0); }); };
// rows for the Keep panel (K). ui = {row, B, sfx, save, renderUI}
L.rows = (c, X, ui) => { const R = X.R; const hh = document.createElement('div'); hh.textContent = 'Lollipop helpers'; hh.style.cssText = 'font-weight:900;font-size:15px;margin:12px 0 2px'; c.append(hh);
  KS.forEach(k => { const h = HELP[k], l = lv(R, k), nx = l + 1, cst = COST[nx];
    c.append(ui.row(h.n + (l ? ' · level ' + l : ''), h.d + '. ' + (l >= MAXL ? h.lv[l] + ' (max)' : (l ? 'Now: ' + h.lv[l] + '. Next: ' : '') + h.lv[nx]), l >= MAXL ? [] : [ui.B((l ? 'Upgrade · ' : 'Hire · ') + cst + ' ◉', () => { if (!L.buy(k, X)) { ui.sfx('bad'); X.say('Not enough Chocolate Coins'); return; } ui.sfx('coin'); X.say(h.n + (l ? ' is now level ' + nx : ' joins you!'), 1.6); ui.save(); ui.renderUI(); }, {background:R.coins >= cst ? '#e4588f' : '#c8a0b0'})])); }); };
L._dbg = {st:() => st, spot};
})();
