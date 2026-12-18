// Wilderland Arcade · SUGAR SIEGE Bouncy Houses (sugar-bounce.js, 29o). Jonah, Dec 9 (kids: "bouncy houses meaning the keep like multiple keeps").
// Dec 9 ~20:05 he chose: only the big Keep matters for losing; Bouncy Houses are built like towers (up to 3 a level); they do ALL of it, and "EPIC":
//   PULL    enemies that pass near one are drawn to it and stop to bounce on it (each enemy at most 6 s in all, so they cannot be held forever)
//   BOUNCE  every couple of seconds it boings the enemies on it back the way they came
//   SHOOT   it throws candy at enemies in range, like a small keep
//   HEAL    the hero standing inside gets a heart back every 6 s (Party Castle: 3.5 s)
// Branches at level 4: Mega Bouncer (pulls from further, bounces harder and more often) and Party Castle (throws twice as fast, heals faster).
// It can be knocked flat like any building and is back next wave. The building type itself (cost, health) is in BT in sugar-siege.js.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, MAX = 3, PULL_MAX = 6;
const B = SS.bounce = {MAX, PULL_MAX};
const houses = X => { const out = []; X.R.spots.forEach((b, i) => { if (b && b.t == 'bounce' && !b.rub && X.L.spots[i]) out.push({i, b, x:X.L.spots[i].px, y:X.L.spots[i].py}); }); return out; };
B.houses = houses;
B.txt = (b, st) => 'Pulls enemies from ' + Math.round(pullR(b)) + ' away · BOING every ' + (mega(b) ? 1.5 : 2.2) + ' s · candy ' + Math.round(st.dmg) + ' damage · heals your hero every ' + (party(b) ? 3.5 : 6) + ' s';
B.full = R => R.spots.filter(b => b && b.t == 'bounce').length >= MAX;
const mega = b => b.br == 0, party = b => b.br == 1;
const pullR = b => (90 + 10*(b.lv - 1))*(mega(b) ? 1.45 : 1)*(b.l5 ? 1.2 : 1);
const maxH = X => SS.heroes && X.R ? SS.heroes.max(X.R.hero) : 2;
// enemyAI calls this before an enemy takes its walking step. true = the house has this enemy this frame.
B.pull = (e, dt, X, tier) => { if (e.bounceT > 0) { e.bounceT -= dt; e.onT = 0; return false; } if ((e.pullT || 0) >= PULL_MAX) return false; const E = X.EN[e.k]; if (E && (E.heal || E.drill)) return false;
  let best = null, bd = 1e9; for (const h of houses(X)) { const d = Math.hypot(h.x - e.x, h.y - e.y); if (d < pullR(h.b) && d < bd) { bd = d; best = h; } } if (!best) return false;
  e.pullT = (e.pullT || 0) + dt;
  if (bd > 28) { const a = Math.atan2(best.y - e.y, best.x - e.x), sp = e.sp*.9*dt*Math.max(.2, 1 - .22*(e.stacks || 0)), nx = e.x + Math.cos(a)*sp, ny = e.y + Math.sin(a)*sp; if (!X.walkable(nx, ny)) { e.pullT = PULL_MAX; return false; } e.x = nx; e.y = ny; e.walk += dt*2; return true; }
  if (!(e.onT > 0)) e.cd = Math.min(e.cd || 0, .3); e.onT = (e.onT || 0) + dt; e.cd = (e.cd || 0) - dt; if (e.cd <= 0) { e.cd = 1; X.hurtB(best.i, X.DMG.bld[tier]*(e.dmgX || 1)*.8); best.b.sq = Math.max(best.b.sq || 0, .18); } e.walk += dt*6; return true; };
// towerTick calls this for every Bouncy House
B.tick = (i, b, s2, st, dt, X) => { const x = s2.px, y = s2.py, H = X.hero; b.sq = Math.max(0, (b.sq || 0) - dt); b.glow = Math.max(0, (b.glow || 0) - dt);
  // throw candy
  b.cd = (b.cd || 0) - dt*(party(b) ? 2 : 1); if (b.cd <= 0) { let tg = null, bd = st.rng; for (const e of X.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; tg = e; } }
    if (tg) { b.cd = 1/st.rate; X.shoot({x, y:y - 30, tg, sp:300, dmg:st.dmg, kind:'bounce', from:'tower', life:2, splash:mega(b) ? 0 : 0}); } else b.cd = .2; }
  // boing: enemies on it fly back
  b.bcd = (b.bcd || 0) - dt; if (b.bcd <= 0) { let n = 0; const push = (mega(b) ? 70 : 48)*(b.l5 ? 1.3 : 1);
    for (const e of X.enemies) { if (e.dead || e === X.boss || e.k == 'BOSS' || !(e.onT >= .9)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d > 32) continue; e.onT = 0; const a = d > 1 ? Math.atan2(e.y - y, e.x - x) : Math.random()*TAU; let moved = 0;
      for (let k = 8; k >= 1; k--) { const nx = e.x + Math.cos(a)*push*k/8, ny = e.y + Math.sin(a)*push*k/8; if (X.walkable(nx, ny)) { e.x = nx; e.y = ny; moved = 1; break; } }
      e.bounceT = 1.6; e.hop = .45; n++; if (!moved) e.pullT = PULL_MAX; }
    if (n) { b.bcd = mega(b) ? 1.5 : 2.2; b.sq = .4; X.fxBurst(x, y - 24, 10, '#ffe066'); X.fxText(x, y - 44, 'BOING!', '#ff5f9e'); try { X.tone(220, .08, 'sine', .04); X.tone(440, .1, 'sine', .03); } catch (er) {} } else b.bcd = .2; }
  // heal the hero inside
  if (H && !H.dead && Math.hypot(H.x - x, H.y - (y - 4)) < 34) { b.glow = .2; b.heal = (b.heal || 0) + dt; const need = party(b) ? 3.5 : 6; if (b.heal >= need) { b.heal = 0; if (H.hp < maxH(X)) { H.hp = Math.min(maxH(X), H.hp + 1); X.fxText(H.x, H.y - 34, '+1 heart', '#2aa86a'); X.fxBurst(H.x, H.y - 16, 8, '#ff9ad0'); } } } else b.heal = 0; };
// ---------- art: an inflatable castle that breathes, squashes when it boings, with pennants and stripes ----------
const PAL = {base:['#ff7ab8', '#ffe066', '#5fc8ff'], mega:['#3f8fff', '#8ae05a', '#ffe066'], party:['#c88aff', '#ff7ab8', '#9fe8ff']};
const F = SS.artFn = SS.artFn || {};
F.bounce = (g, b, lv, th, t, X) => { const {rr, circ} = X || SS.X; const P = b.br == 0 ? PAL.mega : b.br == 1 ? PAL.party : PAL.base, sq = b.sq || 0;
  const k = sq > 0 ? Math.sin((1 - sq/.4)*Math.PI*2)*Math.min(1, sq/.15)*.18 : 0, br2 = Math.sin(t*3 + (b.x || 0))*.025;
  const sx = 1 + k*.8 + br2, sy = 1 - k + br2, w = 15 + lv*1.5, h = 16 + lv*2.2, cols = Math.min(4, 1 + lv), towerH = h + 8 + lv;
  // the bouncy floor
  g.fillStyle = '#2f7fd0'; g.beginPath(); g.ellipse(0, -1, w + 7, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#5fb0ff'; g.beginPath(); g.ellipse(0, -3, w + 5, 4.5, 0, 0, TAU); g.fill();
  g.save(); g.scale(sx, sy);
  // back wall with stripes
  g.save(); rr(g, -w, -h, w*2, h, 5); g.clip(); for (let i = -6; i < 6; i++) { g.fillStyle = P[(i + 12) % 2]; g.fillRect(i*6, -h - 2, 6, h + 4); } g.restore();
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; rr(g, -w, -h, w*2, h, 5); g.stroke();
  // puffy battlements
  for (let i = 0; i < 5; i++) { const bx = -w + 3 + i*(w*2 - 6)/4; circ(g, bx, -h, 3.6, P[2]); circ(g, bx - .8, -h - .9, 1.2, 'rgba(255,255,255,.6)'); }
  // the doorway
  g.fillStyle = '#7a2a5a'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-6, -9); g.arc(0, -9, 6, Math.PI, 0); g.lineTo(6, 0); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .8; for (let i = -4; i <= 4; i += 2.5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, -12); g.stroke(); }
  if (b.glow > 0) { g.fillStyle = 'rgba(255,154,208,' + (.45 + .2*Math.sin(t*10)) + ')'; g.beginPath(); g.arc(0, -8, 9, 0, TAU); g.fill(); }
  // puffy columns with domed tops and pennants
  const xs = cols == 1 ? [0] : Array.from({length:cols}, (_, i) => -w - 2 + i*(w*2 + 4)/(cols - 1)); if (cols == 1) xs.splice(0, 1, -w - 2, w + 2);
  xs.forEach((cx, j) => { const ch = towerH + (j % 2 ? 0 : 3); g.fillStyle = P[j % 2 ? 1 : 0]; rr(g, cx - 4.5, -ch, 9, ch, 4.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(cx - 2.5, -ch + 3, 1.6, ch - 6);
    g.fillStyle = P[2]; g.beginPath(); g.moveTo(cx - 6, -ch + 1); g.quadraticCurveTo(cx, -ch - 11, cx + 6, -ch + 1); g.closePath(); g.fill();
    g.strokeStyle = '#7a2a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, -ch - 7); g.lineTo(cx, -ch - 15); g.stroke(); const wv = Math.sin(t*6 + j)*2; g.fillStyle = j % 2 ? P[0] : '#ffffff'; g.beginPath(); g.moveTo(cx, -ch - 15); g.lineTo(cx + 8, -ch - 13 + wv); g.lineTo(cx, -ch - 11); g.closePath(); g.fill(); });
  // a big smiley sun badge on the front, and a gold crown at level 5
  circ(g, 0, -h + 5, 4.5, '#ffffff'); circ(g, -1.5, -h + 4.5, .8, '#14204a'); circ(g, 1.5, -h + 4.5, .8, '#14204a'); g.strokeStyle = '#14204a'; g.lineWidth = .8; g.beginPath(); g.arc(0, -h + 5.5, 2, .2, Math.PI - .2); g.stroke();
  if (b.br == 1 && !(X && X.lowFx && X.lowFx())) for (let i = 0; i < 6; i++) { const p = (t*.5 + i/6) % 1; g.fillStyle = ['#ff5f9e', '#ffe066', '#5fc8ff', '#8ae05a'][i % 4]; g.fillRect(-w + ((i*37) % (w*2)), -towerH - 18 + p*30, 2, 2); }
  if (b.l5) { g.fillStyle = '#F9BF01'; const cy = -towerH - 24; g.beginPath(); g.moveTo(-8, cy + 8); g.lineTo(-8, cy); g.lineTo(-4, cy + 4); g.lineTo(0, cy - 3); g.lineTo(4, cy + 4); g.lineTo(8, cy); g.lineTo(8, cy + 8); g.closePath(); g.fill(); }
  g.restore();
  if (sq > .25) { g.fillStyle = '#ffe066'; for (let i = 0; i < 4; i++) { const a = t*4 + i*TAU/4; circ(g, Math.cos(a)*(w + 8), -h*.6 + Math.sin(a)*6, 1.6, '#ffe066'); } } };
})();
