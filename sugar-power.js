// Wilderland Arcade · SUGAR SIEGE power-ups (sugar-power.js, 29f). Jonah, Dec 9 (kids' suggestions, approved): "power-ups that drop from enemies".
// A defeated vegetable sometimes drops a candy power-up. Walk the hero over it to take it. It lies there for 12 seconds (it blinks for the last 3),
// and anything still lying there when the wave ends melts away. Six kinds, all good for you, none random after pick-up (no gambling feel):
//   Sugar Rush     run 60% faster for 10 s            Candy Shield   nothing can hurt the hero for 8 s
//   Coin Pile      Chocolate Coins (more each wave)   Freeze Pop     every enemy on the field freezes for 3 s (a boss for 1.5 s)
//   Heart Candy    one heart back (only drops when the hero is hurt)   Rock Candy Blast   hits every enemy near the hero
// Drop chance: 5% a kill (a boss drops 2). At most 4 lie on the field at once. Numbers are proposals (MORNING-REPORT question 193).
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2;
const CH = .05, MAXF = 4, LIFE = 12, GRAB = 24, RUSH = 10, SHIELD = 8, FREEZE = 3, BLAST_R = 110, BLAST_D = 60;
const KINDS = {rush:{n:'Sugar Rush', col:'#ff5f9e', say:'SUGAR RUSH! You run faster for 10 seconds'}, shield:{n:'Candy Shield', col:'#5fc8ff', say:'CANDY SHIELD! Nothing can hurt you for 8 seconds'},
  coins:{n:'Coin Pile', col:'#F9BF01'}, freeze:{n:'Freeze Pop', col:'#9fe8ff', say:'FREEZE POP! Every enemy is frozen'}, heart:{n:'Heart Candy', col:'#ff4a5f', say:'HEART CANDY! One heart back'},
  blast:{n:'Rock Candy Blast', col:'#c88aff', say:'ROCK CANDY BLAST!'}};
let drops = [], runR = null, rushT = 0, shieldT = 0;
const P = SS.pw = {KINDS, CH, MAXF, LIFE, get drops() { return drops; }, get rushT() { return rushT; }, get shieldT() { return shieldT; }};
const reset = () => { drops = []; rushT = 0; shieldT = 0; };
const pick = X => { const H = X.hero, hurt = H && H.hp < (SS.heroes && X.R ? SS.heroes.max(X.R.hero) : 2); const pool = ['rush', 'shield', 'coins', 'coins', 'freeze', 'blast']; if (hurt) pool.push('heart', 'heart'); return pool[Math.floor(Math.random()*pool.length)]; };
const put = (X, x, y, k) => { if (X.R !== runR) { runR = X.R; reset(); } if (drops.length >= MAXF) return; drops.push({k:k || pick(X), x, y, t:LIFE, a:Math.random()*TAU}); };
// called from killE: e = the defeated enemy (boss = true for a boss)
P.drop = (e, X, boss) => { try { if (!X.R || X.R.phase != 'wave') return; if (boss) { put(X, e.x - 14, e.y); put(X, e.x + 14, e.y); return; } if (Math.random() < CH) put(X, e.x, e.y); } catch (er) {} };
const take = (d, X) => { const K = KINDS[d.k], H = X.hero, R = X.R; X.fxBurst(d.x, d.y, 16, K.col); try { X.tone(880, .06, 'triangle', .03); X.tone(1320, .08, 'triangle', .025); } catch (er) {}
  if (d.k == 'rush') rushT = RUSH; else if (d.k == 'shield') shieldT = SHIELD;
  else if (d.k == 'coins') { const c = Math.round((10 + 2*(R.n | 0))*(X.coinMul ? X.coinMul() : 1)); R.coins += c; X.fxText(d.x, d.y - 16, '+' + c, '#b07a1a'); X.say(K.n + '! +' + c + ' Chocolate Coins', 1.6); return; }
  else if (d.k == 'freeze') X.enemies.forEach(e => { if (!e.dead) e.freeze = Math.max(e.freeze || 0, e === X.boss ? FREEZE/2 : FREEZE); });
  else if (d.k == 'heart') { const mx = SS.heroes && R ? SS.heroes.max(R.hero) : 2; H.hp = Math.min(mx, H.hp + 1); }
  else if (d.k == 'blast') { X.enemies.slice().forEach(e => { if (!e.dead && Math.hypot(e.x - H.x, e.y - H.y) < BLAST_R) X.hurtE(e, BLAST_D, true, 'hero'); }); P._ring = {x:H.x, y:H.y, t:.4}; }
  X.say(K.say, 1.8); };
P.tick = (dt, X) => { const R = X.R; if (R !== runR) { runR = R; reset(); } if (!R) return; rushT = Math.max(0, rushT - dt); shieldT = Math.max(0, shieldT - dt); if (P._ring) { P._ring.t -= dt; if (P._ring.t <= 0) P._ring = null; }
  if (R.phase != 'wave') { if (drops.length) { drops.forEach(d => X.fxBurst(d.x, d.y, 6, KINDS[d.k].col)); drops = []; } return; }
  const H = X.hero; for (const d of drops) { d.t -= dt; d.a += dt*3; if (H && !H.dead && Math.hypot(H.x - d.x, H.y - d.y) < GRAB) { d.t = -1; take(d, X); } } drops = drops.filter(d => d.t > 0); };
P.speed = () => rushT > 0 ? 1.6 : 1;
P.shield = () => shieldT > 0;
// ---------- art: wrapped candies on the ground ----------
const icon = (g, k, x, y, X) => { const {circ, rr} = X; const K = KINDS[k];
  if (k == 'coins') { for (let i = 2; i >= 0; i--) { g.fillStyle = '#b07a1a'; g.beginPath(); g.ellipse(x, y - i*3 + 1, 7, 3, 0, 0, TAU); g.fill(); g.fillStyle = K.col; g.beginPath(); g.ellipse(x, y - i*3, 7, 3, 0, 0, TAU); g.fill(); } return; }
  if (k == 'heart') { g.fillStyle = K.col; g.beginPath(); g.moveTo(x, y + 6); g.bezierCurveTo(x - 10, y - 1, x - 5, y - 9, x, y - 4); g.bezierCurveTo(x + 5, y - 9, x + 10, y - 1, x, y + 6); g.fill(); circ(g, x - 3, y - 3, 1.6, 'rgba(255,255,255,.7)'); return; }
  if (k == 'freeze') { g.fillStyle = '#d9a26a'; g.fillRect(x - 1, y + 2, 2, 6); g.fillStyle = K.col; rr(g, x - 5, y - 9, 10, 12, 4); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 3, y - 6); g.lineTo(x + 3, y); g.moveTo(x + 3, y - 6); g.lineTo(x - 3, y); g.stroke(); return; }
  if (k == 'blast') { g.fillStyle = K.col; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y - 2); g.lineTo(x + 3, y + 6); g.lineTo(x - 3, y + 6); g.lineTo(x - 6, y - 2); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 2, y - 2); g.lineTo(x - 3, y - 2); g.closePath(); g.fill(); return; }
  // rush and shield: a wrapped candy with a mark on it
  g.fillStyle = K.col; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd*5, y); g.lineTo(x + sd*11, y - 5); g.lineTo(x + sd*11, y + 5); g.closePath(); g.fill(); } circ(g, x, y, 6.5, K.col);
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath();
  if (k == 'rush') { g.moveTo(x + 1.5, y - 4.5); g.lineTo(x - 2, y + .5); g.lineTo(x + 1.5, y + .5); g.lineTo(x - 1.5, y + 4.5); }
  else { g.moveTo(x, y - 4); g.lineTo(x + 3.5, y - 2.5); g.quadraticCurveTo(x + 3, y + 2.5, x, y + 4); g.quadraticCurveTo(x - 3, y + 2.5, x - 3.5, y - 2.5); g.closePath(); }
  g.stroke(); };
P.drawGround = (g, X) => { if (!drops.length) return; for (const d of drops) { if (d.t < 3 && Math.floor(d.t*6) % 2) continue; const bob = Math.sin(d.a)*2, K = KINDS[d.k];
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(d.x, d.y + 6, 9, 3, 0, 0, TAU); g.fill();
    if (!(X.lowFx && X.lowFx())) { g.strokeStyle = K.col; g.globalAlpha = .35 + .2*Math.sin(d.a*1.5); g.lineWidth = 2; g.beginPath(); g.arc(d.x, d.y - 6 + bob, 13, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    icon(g, d.k, d.x, d.y - 6 + bob, X); } };
// over everything: the hero's shield bubble, a speed trail, the blast ring, and small timers above the hero
P.drawTop = (g, X) => { const H = X.hero; if (!H) return; const t = X.t || 0;
  if (P._ring) { const r = BLAST_R*(1 - P._ring.t/.4); g.strokeStyle = 'rgba(200,138,255,' + (P._ring.t/.4) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(P._ring.x, P._ring.y - 8, r, 0, TAU); g.stroke(); }
  if (H.dead) return;
  if (shieldT > 0 && !(shieldT < 2 && Math.floor(shieldT*6) % 2)) { g.strokeStyle = 'rgba(95,200,255,.85)'; g.fillStyle = 'rgba(95,200,255,.16)'; g.lineWidth = 2.5; g.beginPath(); g.arc(H.x, H.y - 12, 20 + Math.sin(t*6), 0, TAU); g.fill(); g.stroke(); }
  if (rushT > 0) { g.strokeStyle = 'rgba(255,95,158,.6)'; g.lineWidth = 2; for (const o of [-6, 0, 6]) { const a = H.face || 0; g.beginPath(); g.moveTo(H.x - Math.cos(a)*10 - Math.sin(a)*o, H.y - 10 - Math.sin(a)*10 + Math.cos(a)*o); g.lineTo(H.x - Math.cos(a)*22 - Math.sin(a)*o, H.y - 10 - Math.sin(a)*22 + Math.cos(a)*o); g.stroke(); } }
  const on = [['rush', rushT, RUSH], ['shield', shieldT, SHIELD]].filter(v => v[1] > 0); on.forEach(([k, v, mx], i) => { const x = H.x - (on.length - 1)*9 + i*18, y = H.y - 52; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.strokeStyle = KINDS[k].col; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 8, -Math.PI/2, -Math.PI/2 + TAU*v/mx); g.stroke(); g.save(); g.translate(x, y); g.scale(.55, .55); icon(g, k, 0, 0, X); g.restore(); }); };
P._dbg = {put, take, reset};
})();
