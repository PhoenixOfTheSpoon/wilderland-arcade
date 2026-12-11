// Wilderland Arcade · SUGAR SIEGE the bigger castle (sugar-castle.js, 29u). Jonah, Dec 9 (kids' suggestions, approved): "a bigger, upgradable castle".
// The Keep used to stop at level 5. Castle levels 6 to 10 come after it, bought in the Keep panel (K) like the others. Each one:
//   more Keep health, a stronger wand and stronger troops (the game's own Keep-level numbers carry on: +25% health, +10% wand a level),
//   a bigger, grander castle to look at, and from level 6 candy cannons on the walls that fire at enemies near the Keep.
//   6 cannons · 7 further and faster · 8 gold roofs and two cannons at once · 9 faster still · 10 the Grand Candy Castle: three cannons and a crown.
// Old saves are untouched (keepLv is just a number; nobody is past 5). Prices are proposals (MORNING-REPORT question 200). Jonah was asleep: my calls.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, TOP = 10;
const COST = [0, 0, 450, 1000, 2000, 3800, 6000, 8500, 12000, 16000, 22000];
const PERK = {6:'Candy cannons on the castle walls fire at enemies near the Keep', 7:'The cannons reach further and fire faster', 8:'Gold roofs, and two cannons fire at once', 9:'The cannons fire faster still', 10:'The Grand Candy Castle: three cannons and a crown'};
const C = SS.castle = {TOP, COST, PERK};
const can = lv => lv < 6 ? null : {rate:1/(2 - .25*Math.min(4, lv - 6)), rng:200 + (lv >= 7 ? 40 : 0) + 15*(lv - 6), dmg:22 + 9*(lv - 6), n:lv >= 10 ? 3 : lv >= 8 ? 2 : 1};
C.can = can;
let cd = 0, runR = null;
C.tick = (dt, X) => { const R = X.R; if (R !== runR) { runR = R; cd = 0; } if (!R || R.phase != 'wave') return; const c = can(R.keepLv | 0); if (!c) return; cd -= dt*(X.rateMul ? X.rateMul() : 1); if (cd > 0) return;
  const k = X.KEEP(), list = X.enemies.filter(e => !e.dead && Math.hypot(e.x - k.x, e.y - k.y) < c.rng).sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y));
  if (!list.length) { cd = .2; return; } cd = 1/c.rate;
  for (let i = 0; i < c.n; i++) { const tg = list[i % list.length], sx = k.x + (i - (c.n - 1)/2)*30; X.shoot({x:sx, y:k.y - 60, tg, sp:330, dmg:c.dmg, splash:26, kind:'castle', from:'tower', life:2}); }
  try { X.tone(180, .06, 'triangle', .03); } catch (e) {} };
// a row in the Keep panel once the Keep is level 5. ui = {row, B, fmt, sfx, save, renderUI, keepMax}
// 31y (Jonah, question 200: "paid with a NEW currency earned from a bounty list"): castle levels 6-10 cost Sugar Cubes (sugar-cake.js), not coins
C.row = (c, X, ui) => { const R = X.R, lv = R.keepLv | 0; if (lv < 5 || lv >= TOP) return; const nx = lv + 1, cubes = !!SS.cake, cst = cubes ? SS.cake.CASTLE[nx] : COST[nx], have = cubes ? SS.cake.cubes() : R.coins;
  c.append(ui.row('Grow into castle level ' + nx, PERK[nx] + '. Also more Keep health and a stronger wand and troops.' + (cubes ? ' Paid with Sugar Cubes (you have ' + have + ').' : ''), [ui.B('Grow · ' + (cubes ? cst + ' Sugar Cubes' : ui.fmt(cst) + ' ◉'), () => { if (have < cst) { ui.sfx('bad'); X.say(cubes ? 'Not enough Sugar Cubes: finish the bounty list (Keep panel) to earn more' : 'Not enough Chocolate Coins', 2.6); return; }
    if (cubes) SS.cake.spend(cst); else R.coins -= cst; const old = ui.keepMax(); R.keepLv = nx; R.keepHP += ui.keepMax() - old; ui.sfx('win'); const k = X.KEEP(); X.fxBurst(k.x, k.y - 40, 50, '#F9BF01'); X.say(nx == TOP ? 'THE GRAND CANDY CASTLE!' : 'Castle level ' + nx + '!', 2.2); ui.save(); ui.renderUI(); }, {background:have >= cst ? '#e4588f' : '#c8a0b0'})])); };
// extra castle drawing, inside drawKeep's transform (origin = the Keep's feet). th = the map theme colours
C.draw = (g, lv, th, t, X) => { if (lv < 6) return; const {rr, circ} = X, gold = '#F9BF01', roof = lv >= 8 ? gold : th.roof;
  // two great side towers
  for (const sx of [-1, 1]) { const tx = sx*56, h = 86 + (lv - 6)*6; g.fillStyle = th.wall; rr(g, tx - 13, -h, 26, h - 2, 5); g.fill(); g.strokeStyle = lv >= 8 ? gold : th.trim; g.lineWidth = 2.5; g.stroke();
    for (let k = 0; k < 3; k++) { g.fillStyle = th.wall; g.fillRect(tx - 13 + k*9, -h - 6, 7, 7); }
    g.fillStyle = roof; g.beginPath(); g.moveTo(tx - 16, -h - 4); g.lineTo(tx, -h - 34 - (lv - 6)*3); g.lineTo(tx + 16, -h - 4); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx - 8, -h - 10); g.lineTo(tx + 5, -h - 22); g.stroke();
    g.fillStyle = '#7a3a2a'; rr(g, tx - 4, -h + 20, 8, 12, 4); g.fill();
    // a banner
    const by = -h - 34 - (lv - 6)*3, wv = Math.sin(t*5 + sx)*3; g.strokeStyle = '#7a2a5a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx, by); g.lineTo(tx, by - 14); g.stroke(); g.fillStyle = sx < 0 ? '#ff5f9e' : '#5fc8ff'; g.beginPath(); g.moveTo(tx, by - 14); g.lineTo(tx + 14*sx, by - 11 + wv); g.lineTo(tx, by - 7); g.closePath(); g.fill();
    // a cannon on each tower
    g.save(); g.translate(tx, -h + 6); g.rotate(sx < 0 ? -.35 : .35 - Math.PI); g.fillStyle = '#4a2a3a'; rr(g, -2, -4, 14, 8, 3); g.fill(); g.restore(); circ(g, tx, -h + 6, 5, '#6a3a4a'); }
  // the low outer wall in front, with a gatehouse gap in the middle
  const wy = 2; g.fillStyle = th.wall; for (const sx of [-1, 1]) { rr(g, sx < 0 ? -70 : 18, wy - 14, 52, 14, 3); g.fill(); g.strokeStyle = lv >= 8 ? gold : th.trim; g.lineWidth = 2; g.stroke(); for (let k = 0; k < 5; k++) { g.fillStyle = th.wall; g.fillRect((sx < 0 ? -70 : 18) + 2 + k*10.5, wy - 19, 7, 6); } }
  // candy-cane gate posts
  for (const sx of [-1, 1]) { g.fillStyle = '#ffffff'; rr(g, sx*18 - 3, wy - 26, 6, 26, 3); g.fill(); g.strokeStyle = '#ff4a5f'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sx*18 - 3, wy - 22 + k*6); g.lineTo(sx*18 + 3, wy - 26 + k*6); g.stroke(); } circ(g, sx*18, wy - 28, 3.5, lv >= 8 ? gold : '#ff8ab8'); }
  // level 9+: a sparkle ring; level 10: a great crown over the middle tower
  if (lv >= 9 && !(X.lowFx && X.lowFx())) for (let k = 0; k < 8; k++) { const a = t*1.5 + k*TAU/8; circ(g, Math.cos(a)*78, -70 + Math.sin(a)*14, 2, 'rgba(255,246,160,.9)'); }
  if (lv >= 10) { const cy = -150 + Math.sin(t*2)*2; g.fillStyle = gold; g.beginPath(); g.moveTo(-20, cy + 14); g.lineTo(-20, cy); g.lineTo(-10, cy + 8); g.lineTo(0, cy - 8); g.lineTo(10, cy + 8); g.lineTo(20, cy); g.lineTo(20, cy + 14); g.closePath(); g.fill(); g.strokeStyle = '#7a4a00'; g.lineWidth = 2; g.stroke(); circ(g, 0, cy - 10, 3.5, '#ff5f9e'); circ(g, -20, cy - 2, 2.5, '#5fc8ff'); circ(g, 20, cy - 2, 2.5, '#8ae05a'); } };
// the Keep grows bigger to look at, but slower past 5 so it does not swallow the map
C.scale = lv => 1 + .08*(Math.min(lv, 5) - 1) + .035*Math.max(0, lv - 5);
})();
