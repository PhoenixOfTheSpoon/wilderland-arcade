// Wilderland Arcade · SUGAR SIEGE safe zones (sugar-safe.js, 29s). Jonah, Dec 9 (kids: "safe zones like place where your character is safe").
// Dec 9, 20:24 he chose (then went to bed): BOTH a ring at the Keep and one you can build (the Safe Gazebo, 1 a level); inside it nothing can hurt the hero,
// enemies cannot walk in, the hero can still attack, and the hero heals; it works for 8 s, then needs a 20 s rest (so it cannot be camped all wave).
// One timer for all rings: stepping into a ready ring starts its 8 s. Enemies already inside when it starts are pushed to the edge.
// The ring at the Keep is where the hero starts. Gazebo: higher levels and the branches make its ring bigger and heal faster.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, ON = 8, REST = 20, KEEP_R = 34, HEAL = 2;
let runR = null, on = 0, rest = 0, healT = 0, wasIn = true;
const Z = SS.safe = {ON, REST, get on() { return on; }, get rest() { return rest; }};
const fresh = X => { if (X.R !== runR) { runR = X.R; on = 0; rest = 0; healT = 0; wasIn = true; } };
const gR = b => (34 + 4*(b.lv - 1))*(b.br == 0 ? 1.4 : 1)*(b.l5 ? 1.2 : 1);
Z.zones = X => { const out = [], k = X.KEEP(); out.push({x:k.x + 2*X.TS, y:k.y, r:KEEP_R, keep:1});
  X.R.spots.forEach((b, i) => { if (b && b.t == 'gazebo' && !b.rub && X.L.spots[i]) out.push({x:X.L.spots[i].px, y:X.L.spots[i].py - 4, r:gR(b), b}); }); return out; };
const inZ = (z, x, y) => Math.hypot(x - z.x, y - z.y) < z.r;
const heroZone = X => { const H = X.hero; if (!H || H.dead) return null; return Z.zones(X).find(z => inZ(z, H.x, H.y)) || null; };
Z.full = R => R.spots.filter(b => b && b.t == 'gazebo').length >= 1;
// hurtHero asks this: true = the hero is inside a working ring
Z.protect = X => { fresh(X); return on > 0 && !!heroZone(X); };
// eStep and the walk ask this: true = an enemy may not step to (x, y)
Z.blocks = (X, x, y) => { if (!(on > 0)) return false; for (const z of Z.zones(X)) if (inZ(z, x, y)) return true; return false; };
Z.tick = (dt, X) => { fresh(X); const R = X.R; if (!R) return; if (on > 0) { on -= dt; if (on <= 0) { on = 0; rest = REST; X.say('The safe ring needs a rest (20 s)', 1.6); } } else if (rest > 0) rest = Math.max(0, rest - dt);
  const hz = heroZone(X);
  const stepIn = hz && !wasIn; wasIn = !!hz;   /* it starts when the hero steps IN, so standing at the start point (or coming back there) does not use it up */
  if (!on && !rest && stepIn && R.phase == 'wave') { on = ON; healT = 0; X.say('SAFE! Nothing can hurt you here for 8 seconds', 1.8); try { X.tone(660, .08, 'sine', .03); X.tone(990, .12, 'sine', .03); } catch (e) {}
    for (const z of Z.zones(X)) for (const e of X.enemies) { if (e.dead || !inZ(z, e.x, e.y)) continue; const a = Math.atan2(e.y - z.y, e.x - z.x) || 0; for (let k = 0; k <= 12; k++) { const r = z.r + 2 + k*3, nx = z.x + Math.cos(a + k*.3)*r, ny = z.y + Math.sin(a + k*.3)*r; if (X.walkable(nx, ny)) { e.x = nx; e.y = ny; break; } } } }
  if (on > 0 && hz) { const H = X.hero, mx = SS.heroes && R ? SS.heroes.max(R.hero) : 2, need = hz.b && hz.b.br == 1 ? HEAL/2 : HEAL; healT += dt; if (healT >= need) { healT = 0; if (H.hp < mx) { H.hp = Math.min(mx, H.hp + 1); X.fxText(H.x, H.y - 34, '+1 heart', '#2aa86a'); } } } };
Z.txt = b => 'Its own safe ring (' + Math.round(gR(b)) + ' across): the hero cannot be hurt there, enemies cannot walk in, and the hero heals every ' + (b.br == 1 ? 1 : 2) + ' s. Works 8 s, rests 20 s';
// ---------- art ----------
Z.draw = (g, X) => { fresh(X); const t = X.t || 0, H = X.hero, hz = heroZone(X);
  for (const z of Z.zones(X)) { const act = on > 0, rdy = !on && !rest;
    if (act) { g.fillStyle = 'rgba(120,220,255,' + (.18 + .06*Math.sin(t*6)) + ')'; g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.fill(); }
    for (let i = 0; i < 16; i++) { const a = i/16*TAU + t*(act ? 1.5 : .4); g.strokeStyle = act ? (i % 2 ? '#5fc8ff' : '#ffffff') : rdy ? (i % 2 ? '#ff7ab8' : '#ffffff') : 'rgba(150,130,150,.6)'; g.lineWidth = act ? 4 : 3; g.beginPath(); g.arc(z.x, z.y, z.r, a, a + TAU/16); g.stroke(); }
    if (z.keep || !z.b) { g.fillStyle = act ? 'rgba(20,80,140,.9)' : 'rgba(122,40,80,.8)'; g.font = '900 7px ' + (X.FONT || 'sans-serif'); g.textAlign = 'center'; const msg = act ? 'SAFE ' + Math.ceil(on) : rest ? 'REST ' + Math.ceil(rest) : 'SAFE'; g.fillText(msg, z.x, z.y + z.r + 9); } }
  if (on > 0 && hz && H) { g.strokeStyle = 'rgba(95,200,255,.9)'; g.fillStyle = 'rgba(95,200,255,.15)'; g.lineWidth = 2; g.beginPath(); g.arc(H.x, H.y - 12, 22, Math.PI, 0); g.lineTo(H.x + 22, H.y); g.lineTo(H.x - 22, H.y); g.closePath(); g.fill(); g.stroke(); } };
// the Safe Gazebo: white posts, a pink candy roof, a bell
const F = SS.artFn = SS.artFn || {};
F.gazebo = (g, b, lv, th, t, X) => { const {rr, circ} = X || SS.X, w = 13 + lv, h = 16 + lv*2, roof = b.br == 1 ? '#6ee0a8' : b.br == 0 ? '#5fc8ff' : '#ff7ab8';
  g.fillStyle = '#e8d8c8'; g.beginPath(); g.ellipse(0, -2, w + 4, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff4ea'; g.beginPath(); g.ellipse(0, -3.5, w + 2, 4, 0, 0, TAU); g.fill();
  for (const px of [-w, -w/3, w/3, w]) { g.fillStyle = '#ffffff'; rr(g, px - 1.6, -h, 3.2, h - 2, 1.5); g.fill(); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = .8; g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-w, -h*.45, w*2, 1.6);
  g.fillStyle = roof; g.beginPath(); g.moveTo(-w - 6, -h); g.quadraticCurveTo(0, -h - 20 - lv*2, w + 6, -h); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i*w/3 - 2, -h); g.lineTo(i*w/6, -h - 14 - lv*2); g.lineTo(i*w/3 + 2, -h); g.closePath(); g.fill(); }
  for (let i = 0; i < 7; i++) circ(g, -w - 4 + i*(w*2 + 8)/6, -h + 1.5, 2.4, '#ffffff');
  circ(g, 0, -h - 21 - lv*2, 3, '#F9BF01'); const sw = Math.sin(t*3)*.25; g.save(); g.translate(0, -h - 1); g.rotate(sw); g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(-3, 6); g.quadraticCurveTo(0, -1, 3, 6); g.closePath(); g.fill(); g.restore();
  if (b.l5) { g.fillStyle = '#F9BF01'; g.beginPath(); const cy = -h - 30 - lv*2; g.moveTo(-7, cy + 7); g.lineTo(-7, cy); g.lineTo(-3.5, cy + 3.5); g.lineTo(0, cy - 2); g.lineTo(3.5, cy + 3.5); g.lineTo(7, cy); g.lineTo(7, cy + 7); g.closePath(); g.fill(); } };
Z._dbg = {reset:() => { on = 0; rest = 0; healT = 0; wasIn = true; }};
})();
