// Wilderland Arcade · SUGAR SIEGE power-ups (sugar-power.js, 29g; 17 kinds from 29j). Jonah, Dec 9 (kids' suggestions, approved): "power-ups that drop from enemies".
// Dec 9, 19:23 (question 193: "other kinds"), then he picked all eight offered and asked for MORE: Gumball Magnet, Taffy Trap, Sugar Boost, Keep Repair Cake,
// Double Coins, Sprinkle Storm, Mini Me, Big Hit Candy, plus three of mine: Cotton Candy Cloud, Peppermint Fire, Gingerbread Guard.
// A defeated vegetable sometimes drops a candy. Walk the hero over it to take it. It lies there 12 s (blinks the last 3) and melts when the wave ends.
// Every kind is good for you and does exactly what it says (no gambling feel). 5% a kill, a boss drops 2, at most 4 on the field. Numbers are proposals.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2;
const CH = .05, MAXF = 4, LIFE = 12, GRAB = 24, BLAST_R = 110, BLAST_D = 60, NEAR = 110;
// d = how long it lasts (s) when it is a timer
const KINDS = {
  rush:{n:'Sugar Rush', col:'#ff5f9e', d:10, say:'SUGAR RUSH! You run faster for 10 seconds'},
  shield:{n:'Candy Shield', col:'#5fc8ff', d:8, say:'CANDY SHIELD! Nothing can hurt you for 8 seconds'},
  coins:{n:'Coin Pile', col:'#F9BF01'},
  freeze:{n:'Freeze Pop', col:'#9fe8ff', say:'FREEZE POP! Every enemy is frozen'},
  heart:{n:'Heart Candy', col:'#ff4a5f', say:'HEART CANDY! One heart back'},
  blast:{n:'Rock Candy Blast', col:'#c88aff', say:'ROCK CANDY BLAST!'},
  magnet:{n:'Gumball Magnet', col:'#ff8a3a', d:10, say:'GUMBALL MAGNET! Every candy on the field comes to you'},
  taffy:{n:'Taffy Trap', col:'#ffb3d9', say:'TAFFY TRAP! Enemies get stuck crossing it for 8 seconds'},
  boost:{n:'Sugar Boost', col:'#ff4fd8', d:10, say:'SUGAR BOOST! Every tower (and your wand) fires 50% faster'},
  cake:{n:'Keep Repair Cake', col:'#f4c8a0', say:'KEEP REPAIR CAKE! The Keep is mended'},
  coins2:{n:'Double Coins', col:'#e8a000', d:15, say:'DOUBLE COINS! Every enemy pays twice for 15 seconds'},
  storm:{n:'Sprinkle Storm', col:'#8ae05a', d:5, say:'SPRINKLE STORM!'},
  mini:{n:'Mini Me', col:'#7a5cff', d:15, say:'MINI ME! A little you fights by your side'},
  big:{n:'Big Hit Candy', col:'#ff3030', d:8, say:'BIG HIT! Your attacks do triple damage for 8 seconds'},
  cloud:{n:'Cotton Candy Cloud', col:'#ffc8f0', d:6, say:'COTTON CANDY CLOUD! Every enemy is slowed'},
  fire:{n:'Peppermint Fire', col:'#ff2a2a', say:'PEPPERMINT FIRE! Enemies near you are burning'},
  guard:{n:'Gingerbread Guard', col:'#c87a3a', d:6, say:'GINGERBREAD GUARD! Nothing can hurt the Keep for 6 seconds'}};
const TIMED = Object.keys(KINDS).filter(k => KINDS[k].d);
let drops = [], runR = null, T = {}, zones = [], beams = [], stormCd = 0, miniCd = 0, miniA = 0;
const P = SS.pw = {KINDS, CH, MAXF, LIFE, get drops() { return drops; }, get T() { return T; }, get zones() { return zones; }, get rushT() { return T.rush | 0 ? T.rush : (T.rush || 0); }, get shieldT() { return T.shield || 0; }};
const reset = () => { drops = []; T = {}; zones = []; beams = []; stormCd = 0; miniCd = 0; };
const on = k => (T[k] || 0) > 0;
const maxH = X => SS.heroes && X.R ? SS.heroes.max(X.R.hero) : 2;
const pick = X => { const H = X.hero, R = X.R, pool = ['rush', 'shield', 'coins', 'coins', 'freeze', 'blast', 'magnet', 'taffy', 'boost', 'coins2', 'storm', 'mini', 'big', 'cloud', 'fire'];
  if (H && H.hp < maxH(X)) pool.push('heart', 'heart'); if (R && X.keepMax && R.keepHP < X.keepMax()*.9) pool.push('cake', 'guard'); else pool.push('guard'); return pool[Math.floor(Math.random()*pool.length)]; };
const put = (X, x, y, k) => { if (X.R !== runR) { runR = X.R; reset(); } if (drops.length >= MAXF) return; drops.push({k:k || pick(X), x, y, t:LIFE, a:Math.random()*TAU}); };
// called from killE: e = the defeated enemy (boss = true for a boss)
P.drop = (e, X, boss) => { try { if (!X.R || X.R.phase != 'wave') return; if (boss) { put(X, e.x - 14, e.y); put(X, e.x + 14, e.y); return; } if (Math.random() < (P.chance == null ? CH : P.chance)) put(X, e.x, e.y);   /* P.chance: tests set 0 so random drops never change other tests */ } catch (er) {} };
const alive = X => X.enemies.filter(e => !e.dead);
const take = (d, X) => { const K = KINDS[d.k], H = X.hero, R = X.R; X.fxBurst(d.x, d.y, 16, K.col); try { X.tone(880, .06, 'triangle', .03); X.tone(1320, .08, 'triangle', .025); } catch (er) {}
  if (K.d) T[d.k] = K.d;
  if (d.k == 'coins') { const c = Math.round((10 + 2*(R.n | 0))*(X.coinMul ? X.coinMul() : 1)); R.coins += c; X.fxText(d.x, d.y - 16, '+' + c, '#b07a1a'); X.say(K.n + '! +' + c + ' Chocolate Coins', 1.6); return; }
  else if (d.k == 'freeze') alive(X).forEach(e => { e.freeze = Math.max(e.freeze || 0, e === X.boss || e.k == 'BOSS' ? 1.5 : 3); });
  else if (d.k == 'heart') H.hp = Math.min(maxH(X), H.hp + 1);
  else if (d.k == 'blast') { alive(X).forEach(e => { if (Math.hypot(e.x - H.x, e.y - H.y) < BLAST_R) X.hurtE(e, BLAST_D, true, 'power'); }); P._ring = {x:H.x, y:H.y, t:.4, col:'200,138,255'}; }
  else if (d.k == 'taffy') zones.push({x:H.x, y:H.y, r:52, t:8});
  else if (d.k == 'cake') { if (X.keepMax) { const mx = X.keepMax(), add = Math.round(mx*.1); R.keepHP = Math.min(mx, R.keepHP + add); X.fxText(H.x, H.y - 30, 'KEEP +' + add, '#c87a3a'); } }
  else if (d.k == 'fire') { alive(X).forEach(e => { if (Math.hypot(e.x - H.x, e.y - H.y) < NEAR) { X.hurtE(e, 15, true, 'power'); if (!e.dead) e.burn = Math.max(e.burn || 0, 5); } }); P._ring = {x:H.x, y:H.y, t:.4, col:'255,60,60'}; }
  X.say(K.say, 1.8); };
P.tick = (dt, X) => { const R = X.R; if (R !== runR) { runR = R; reset(); } if (!R) return; for (const k of TIMED) if (T[k] > 0) T[k] = Math.max(0, T[k] - dt);
  if (P._ring) { P._ring.t -= dt; if (P._ring.t <= 0) P._ring = null; } beams.forEach(b => b.t -= dt); beams = beams.filter(b => b.t > 0);
  if (R.phase != 'wave') { if (drops.length) { drops.forEach(d => X.fxBurst(d.x, d.y, 6, KINDS[d.k].col)); drops = []; } zones = []; return; }
  const H = X.hero, ok = H && !H.dead;
  // slows: the taffy pools and the cloud hold the same sticky slow as the Syrup tower (3 stacks in taffy, 2 everywhere under the cloud)
  zones.forEach(z => z.t -= dt); zones = zones.filter(z => z.t > 0);
  for (const e of alive(X)) { let s = 0; if (on('cloud')) s = 2; for (const z of zones) if (Math.hypot(e.x - z.x, e.y - z.y) < z.r) s = 3; if (s) { e.stacks = Math.max(e.stacks || 0, s); e.stackT = 1; } }
  if (on('storm')) { stormCd -= dt; while (stormCd <= 0) { stormCd += .25; const a = alive(X); if (!a.length) break; const e = a[Math.floor(Math.random()*a.length)]; X.hurtE(e, 12 + 2*(R.n | 0), true, 'power'); X.fxBurst(e.x, e.y - 6, 5, ['#ff5f9e', '#5fc8ff', '#ffe066', '#8ae05a'][Math.floor(Math.random()*4)]); } }
  if (on('mini') && ok) { miniA += dt*2; miniCd -= dt; const m = P.miniPos(X); if (miniCd <= 0) { let best = null, bd = 150; for (const e of alive(X)) { const dd = Math.hypot(e.x - m.x, e.y - m.y); if (dd < bd) { bd = dd; best = e; } } if (best) { miniCd = .6; X.hurtE(best, (X.wandStats ? X.wandStats().dmg : 8)*.6, true, 'power'); beams.push({x:m.x, y:m.y - 10, x2:best.x, y2:best.y - 8, t:.12}); } else miniCd = .15; } }
  for (const d of drops) { d.t -= dt; d.a += dt*3; if (on('magnet') && ok) { const dx = H.x - d.x, dy = H.y - d.y, m = Math.hypot(dx, dy) || 1, sp = Math.min(m, 260*dt); d.x += dx/m*sp; d.y += dy/m*sp; }
    if (ok && Math.hypot(H.x - d.x, H.y - d.y) < GRAB) { d.t = -1; take(d, X); } } drops = drops.filter(d => d.t > 0); };
P.miniPos = X => { const H = X.hero; return {x:H.x + Math.cos(miniA)*26, y:H.y + 10 + Math.sin(miniA)*10}; };
P.speed = () => on('rush') ? 1.6 : 1;
P.shield = () => on('shield');
P.rateX = () => on('boost') ? 1.5 : 1;
P.coinX = () => on('coins2') ? 2 : 1;
P.dmgX = src => on('big') && src == 'hero' ? 3 : 1;
P.guard = () => on('guard');
// ---------- art ----------
const wrap = (g, x, y, col, X) => { g.fillStyle = col; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd*5, y); g.lineTo(x + sd*11, y - 5); g.lineTo(x + sd*11, y + 5); g.closePath(); g.fill(); } X.circ(g, x, y, 6.5, col); g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); };
const icon = (g, k, x, y, X) => { const {circ, rr} = X; const K = KINDS[k];
  if (k == 'coins' || k == 'coins2') { for (let i = 2; i >= 0; i--) { g.fillStyle = '#b07a1a'; g.beginPath(); g.ellipse(x, y - i*3 + 1, 7, 3, 0, 0, TAU); g.fill(); g.fillStyle = K.col; g.beginPath(); g.ellipse(x, y - i*3, 7, 3, 0, 0, TAU); g.fill(); }
    if (k == 'coins2') { g.fillStyle = '#ffffff'; g.strokeStyle = '#7a4a00'; g.lineWidth = 2.5; g.font = '900 8px ' + (X.FONT || 'sans-serif'); g.textAlign = 'center'; g.strokeText('x2', x + 7, y - 6); g.fillText('x2', x + 7, y - 6); } return; }
  if (k == 'heart') { g.fillStyle = K.col; g.beginPath(); g.moveTo(x, y + 6); g.bezierCurveTo(x - 10, y - 1, x - 5, y - 9, x, y - 4); g.bezierCurveTo(x + 5, y - 9, x + 10, y - 1, x, y + 6); g.fill(); circ(g, x - 3, y - 3, 1.6, 'rgba(255,255,255,.7)'); return; }
  if (k == 'freeze') { g.fillStyle = '#d9a26a'; g.fillRect(x - 1, y + 2, 2, 6); g.fillStyle = K.col; rr(g, x - 5, y - 9, 10, 12, 4); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 3, y - 6); g.lineTo(x + 3, y); g.moveTo(x + 3, y - 6); g.lineTo(x - 3, y); g.stroke(); return; }
  if (k == 'blast') { g.fillStyle = K.col; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y - 2); g.lineTo(x + 3, y + 6); g.lineTo(x - 3, y + 6); g.lineTo(x - 6, y - 2); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 2, y - 2); g.lineTo(x - 3, y - 2); g.closePath(); g.fill(); return; }
  if (k == 'cake') { g.fillStyle = '#c8865a'; rr(g, x - 8, y - 4, 16, 9, 2); g.fill(); g.fillStyle = '#fff4f8'; rr(g, x - 8, y - 6, 16, 4, 2); g.fill(); g.fillStyle = '#ff5f9e'; g.fillRect(x - 1, y - 11, 2, 5); circ(g, x, y - 12, 1.6, '#ffe066'); return; }
  if (k == 'cloud') { for (const [ox, oy, r] of [[-5, 0, 5], [0, -3, 6], [5, 0, 5], [0, 2, 5]]) circ(g, x + ox, y + oy, r, K.col); circ(g, x - 2, y - 4, 2, 'rgba(255,255,255,.8)'); return; }
  if (k == 'fire') { circ(g, x, y, 7.5, '#ffffff'); g.fillStyle = '#ff2a2a'; for (let i = 0; i < 4; i++) { const a = i*TAU/4; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 7.5, a, a + TAU/8); g.closePath(); g.fill(); } circ(g, x, y, 2, '#ffffff'); return; }
  if (k == 'guard') { g.fillStyle = K.col; circ(g, x, y - 6, 3.5, K.col); rr(g, x - 3.5, y - 3, 7, 9, 2); g.fill(); g.fillRect(x - 7, y - 2, 14, 3); g.fillRect(x - 4, y + 4, 2.5, 4); g.fillRect(x + 1.5, y + 4, 2.5, 4); circ(g, x, y, 1, '#ffffff'); circ(g, x, y + 3, 1, '#ffffff'); return; }
  wrap(g, x, y, K.col, X);
  if (k == 'rush') { g.moveTo(x + 1.5, y - 4.5); g.lineTo(x - 2, y + .5); g.lineTo(x + 1.5, y + .5); g.lineTo(x - 1.5, y + 4.5); }
  else if (k == 'shield') { g.moveTo(x, y - 4); g.lineTo(x + 3.5, y - 2.5); g.quadraticCurveTo(x + 3, y + 2.5, x, y + 4); g.quadraticCurveTo(x - 3, y + 2.5, x - 3.5, y - 2.5); g.closePath(); }
  else if (k == 'magnet') { g.moveTo(x - 3, y - 4); g.lineTo(x - 3, y); g.arc(x, y, 3, Math.PI, 0, true); g.lineTo(x + 3, y - 4); }
  else if (k == 'taffy') { g.moveTo(x - 4, y); for (let i = 1; i <= 8; i++) g.lineTo(x - 4 + i, y + Math.sin(i*1.6)*2.5); }
  else if (k == 'boost') { g.moveTo(x, y + 4); g.lineTo(x, y - 4); g.moveTo(x - 3, y - 1); g.lineTo(x, y - 4); g.lineTo(x + 3, y - 1); }
  else if (k == 'storm') { g.stroke(); for (const [ox, oy, c] of [[-2.5, -2, '#ff5f9e'], [2.5, -1, '#5fc8ff'], [0, 2.5, '#ffe066']]) { g.fillStyle = c; g.fillRect(x + ox - 1.5, y + oy - .7, 3, 1.4); } return; }
  else if (k == 'mini') { g.moveTo(x - 3.5, y + 3); g.lineTo(x, y - 4.5); g.lineTo(x + 3.5, y + 3); g.closePath(); }
  else if (k == 'big') { for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*TAU/10, r = i % 2 ? 1.8 : 4.5; i ? g.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r) : g.moveTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } g.closePath(); g.fillStyle = '#ffffff'; g.fill(); return; }
  g.stroke(); };
P.icon = icon;
P.drawGround = (g, X) => { const t = X.t || 0;
  for (const z of zones) { g.globalAlpha = Math.min(1, z.t/.6)*.55; g.fillStyle = '#ffb3d9'; g.beginPath(); g.ellipse(z.x, z.y + 4, z.r, z.r*.6, 0, 0, TAU); g.fill(); g.strokeStyle = '#ff7ab8'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(z.x + Math.sin(t*2 + i)*6, z.y + 4, z.r*(.3 + i*.2), z.r*(.18 + i*.12), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
  for (const d of drops) { if (d.t < 3 && Math.floor(d.t*6) % 2) continue; const bob = Math.sin(d.a)*2, K = KINDS[d.k];
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(d.x, d.y + 6, 9, 3, 0, 0, TAU); g.fill();
    if (!(X.lowFx && X.lowFx())) { g.strokeStyle = K.col; g.globalAlpha = .35 + .2*Math.sin(d.a*1.5); g.lineWidth = 2; g.beginPath(); g.arc(d.x, d.y - 6 + bob, 13, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    icon(g, d.k, d.x, d.y - 6 + bob, X); } };
// over everything: the shield bubble, speed lines, Mini Me, rings, and the timers above the hero
P.drawTop = (g, X) => { const H = X.hero; if (!H) return; const t = X.t || 0;
  if (P._ring) { const r = BLAST_R*(1 - P._ring.t/.4); g.strokeStyle = 'rgba(' + P._ring.col + ',' + (P._ring.t/.4) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(P._ring.x, P._ring.y - 8, r, 0, TAU); g.stroke(); }
  for (const b of beams) { g.strokeStyle = 'rgba(122,92,255,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x2, b.y2); g.stroke(); }
  if (on('cloud')) { g.fillStyle = 'rgba(255,200,240,.12)'; for (const e of alive(X)) { g.beginPath(); g.arc(e.x, e.y - 14, 9, 0, TAU); g.fill(); } }
  if (on('guard') && X.KEEP) { const k = X.KEEP(); g.strokeStyle = 'rgba(200,122,58,' + (.5 + .3*Math.sin(t*6)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(k.x, k.y, 46, 0, TAU); g.stroke(); }
  if (H.dead) return;
  if (on('shield') && !(T.shield < 2 && Math.floor(T.shield*6) % 2)) { g.strokeStyle = 'rgba(95,200,255,.85)'; g.fillStyle = 'rgba(95,200,255,.16)'; g.lineWidth = 2.5; g.beginPath(); g.arc(H.x, H.y - 12, 20 + Math.sin(t*6), 0, TAU); g.fill(); g.stroke(); }
  if (on('big')) { g.strokeStyle = 'rgba(255,48,48,' + (.4 + .3*Math.sin(t*10)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(H.x, H.y - 12, 16, 0, TAU); g.stroke(); }
  if (on('rush')) { g.strokeStyle = 'rgba(255,95,158,.6)'; g.lineWidth = 2; for (const o of [-6, 0, 6]) { const a = H.face || 0; g.beginPath(); g.moveTo(H.x - Math.cos(a)*10 - Math.sin(a)*o, H.y - 10 - Math.sin(a)*10 + Math.cos(a)*o); g.lineTo(H.x - Math.cos(a)*22 - Math.sin(a)*o, H.y - 10 - Math.sin(a)*22 + Math.cos(a)*o); g.stroke(); } }
  if (on('mini')) { const m = P.miniPos(X); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(m.x, m.y + 2, 6, 2, 0, 0, TAU); g.fill(); g.fillStyle = '#7a5cff'; g.beginPath(); g.moveTo(m.x - 6, m.y); g.lineTo(m.x + 6, m.y); g.lineTo(m.x + 4, m.y - 10); g.lineTo(m.x - 4, m.y - 10); g.fill(); X.circ(g, m.x, m.y - 13, 4, '#ffe8d6'); g.fillStyle = '#3a2a8a'; g.beginPath(); g.moveTo(m.x - 5, m.y - 15); g.lineTo(m.x, m.y - 25); g.lineTo(m.x + 5, m.y - 15); g.fill(); X.circ(g, m.x - 1.5, m.y - 13, .9, '#14204a'); X.circ(g, m.x + 1.5, m.y - 13, .9, '#14204a'); }
  const list = TIMED.filter(k => on(k)); list.forEach((k, i) => { const x = H.x - (list.length - 1)*9 + i*18, y = H.y - 52; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.strokeStyle = KINDS[k].col; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 8, -Math.PI/2, -Math.PI/2 + TAU*T[k]/KINDS[k].d); g.stroke(); g.save(); g.translate(x, y); g.scale(.55, .55); icon(g, k, 0, 0, X); g.restore(); }); };
P._dbg = {put, take, reset, on};
})();
