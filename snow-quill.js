// Wilderland Arcade · Snow Kingdom · THE UNMAPPED, part 1: THE CARTOGRAPHER'S QUILL (snow-quill.js)
// Draw on the world in real time with ink. Press 9 (or the ✒ chip) to hold the Quill, then drag (mouse, trackpad or finger) from A to B.
//  · a stroke across a GAP (water, an ice hole, or ground the Blank erased) becomes a BRIDGE you can walk on;
//  · a stroke on open ground becomes a WALL that blocks enemies (and you).
// Drawings fade after a while. Ink: refills near any Guild camp (Guild Master Quilla, every cartographer) and +10 for each map bought.
// A last drop always trickles back (up to one short bridge), so a faded bridge can never strand you.
// Save: W.um.q {has, ink, lv}. snow-world: QL = A.snowQuill(C) → {has, on, toggle, down, move, up, tick, drawWorld, drawScreen, at, give, addInk}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
A.snowQuill = C => { const {W, TS, p} = C, U = W.um = W.um || {v:1, s:0}; const Q = U.q = Object.assign({has:0, ink:100, lv:0}, U.q || {});
  const SB = (A.SB || {}).quill || {perTile:6, life:20, maxLen:5, refill:10, drop:12, base:100, perLv:25};
  const max = () => SB.base + SB.perLv*(Q.lv | 0), has = () => !!Q.has; let on = false, drag = null, strokes = [], cells = new Map(), flash = 0;
  const key = (x, y) => x + ',' + y, rebuild = () => { cells = new Map(); for (const s of strokes) for (const c of s.cells) cells.set(key(c[0], c[1]), s.kind == 'bridge' ? 1 : 2); };
  const at = (tx, ty) => cells.size ? (cells.get(key(tx, ty)) | 0) : 0;
  const clamp = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = SB.maxLen*TS; return d > m ? {x:a.x + dx/d*m, y:a.y + dy/d*m} : b; };
  const plan = (a, b0) => { const b = clamp(a, b0), d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d/(TS/3))), seen = {}, list = []; let gap = false;
    for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x)*i/n, y = a.y + (b.y - a.y)*i/n, tx = Math.floor(x/TS), ty = Math.floor(y/TS), k = key(tx, ty); if (seen[k]) continue; seen[k] = 1; const g = C.gap(tx, ty); if (g) gap = true; list.push([tx, ty, g]); }
    const ptx = Math.floor(p.x/TS), pty = Math.floor(p.y/TS), cellsL = gap ? list.filter(c => c[2]) : list.filter(c => C.open(c[0], c[1]) && !(c[0] == ptx && c[1] == pty));
    const per = SB.perTile - (U.relics && U.relics.a2 ? 1 : 0);   /* the Kestrel's Ink-Horn (Act II relic) */
    return {a, b, kind:gap ? 'bridge' : 'wall', cells:cellsL, cost:Math.max(per, cellsL.length*per)}; };
  const commit = pl => { if (!pl.cells.length) { C.say('✒ Nothing to draw there', 1.4); return false; } if (Q.ink < pl.cost) { C.say('✒ Not enough ink (' + Math.floor(Q.ink) + ' / ' + pl.cost + '). Refill at any Guild camp', 2.4); A.sfx && A.sfx('bad'); flash = .6; return false; }
    Q.ink -= pl.cost; { const lf = SB.life + (U.relics && U.relics.a3 ? 10 : 0); strokes.push({...pl, t:lf, t0:lf}); }   /* the Ember Nib (Act III relic): drawings last 10 s longer */ if (strokes.length > 8) strokes.shift(); rebuild(); A.sfx && A.sfx('blip'); if (C.onDraw) C.onDraw(pl); return true; };
  const toggle = v => { if (!has()) return false; on = v == null ? !on : !!v; drag = null; C.say(on ? '✒ Quill out: drag to draw a bridge over a gap, or a wall on open ground (9 puts it away)' : '✒ Quill away', on ? 3 : 1.2); return on; };
  const down = (q, e) => { if (!on || !has()) return false; if (q.y > C.barY()) return false; drag = {id:e && e.pointerId, a:C.toWorld(q), b:C.toWorld(q)}; return true; };
  const move = (q, e) => { if (!drag || (e && drag.id != null && e.pointerId != drag.id)) return false; drag.b = C.toWorld(q); return true; };
  const up = e => { if (!drag || (e && drag.id != null && e.pointerId != drag.id)) return false; const d = drag; drag = null; if (Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) > 14) commit(plan(d.a, d.b)); return true; };
  let saveT = 0; const tick = dt => { if (!has()) return; flash = Math.max(0, flash - dt); let ch = false; for (const s of strokes) s.t -= dt; if (strokes.some(s => s.t <= 0)) { strokes = strokes.filter(s => s.t > 0); rebuild(); ch = true; }
    const m = max(); if (C.guild() && Q.ink < m) Q.ink = Math.min(m, Q.ink + SB.refill*dt); else if (Q.ink < SB.drop) Q.ink = Math.min(SB.drop, Q.ink + 1.5*dt);
    saveT += dt; if (saveT > 6 || ch) { saveT = 0; } };
  const ink = (g, s, t, col) => { const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, d = Math.hypot(dx, dy) || 1, nx = -dy/d, ny = dx/d, fade = s.t0 ? Math.min(1, s.t/3) : .7; g.save(); g.globalAlpha = fade; g.lineCap = 'round';
    if (s.kind == 'bridge') { g.strokeStyle = '#f7f1e3'; g.lineWidth = 30; g.beginPath(); g.moveTo(s.a.x, s.a.y); g.lineTo(s.b.x, s.b.y); g.stroke(); g.strokeStyle = col; g.lineWidth = 2.2; for (const k of [-15, 15]) { g.beginPath(); g.moveTo(s.a.x + nx*k, s.a.y + ny*k); g.lineTo(s.b.x + nx*k + Math.sin(t*9 + k)*.8, s.b.y + ny*k); g.stroke(); }
      g.lineWidth = 1.4; for (let i = 14; i < d; i += 16) { const x = s.a.x + dx*i/d, y = s.a.y + dy*i/d; g.beginPath(); g.moveTo(x + nx*13, y + ny*13); g.lineTo(x - nx*13, y - ny*13); g.stroke(); } }
    else { g.strokeStyle = '#f7f1e3'; g.lineWidth = 16; g.beginPath(); g.moveTo(s.a.x, s.a.y - 10); g.lineTo(s.b.x, s.b.y - 10); g.stroke(); g.strokeStyle = col; g.lineWidth = 2.4; for (const k of [0, -20]) { g.beginPath(); g.moveTo(s.a.x, s.a.y + k); g.lineTo(s.b.x, s.b.y + k + Math.sin(t*8)*.8); g.stroke(); }
      g.lineWidth = 1.4; for (let i = 0; i <= d; i += 18) { const x = s.a.x + dx*i/d, y = s.a.y + dy*i/d; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 20); g.stroke(); } }
    g.restore(); };
  const drawWorld = (g, t) => { const kc = (A.snowUmAfter && A.snowUmAfter.ink()) || '#3a2a1a'; for (const s of strokes) ink(g, s, t, kc);   /* the Keeper's Quill (after The Unmapped) leaves its own colour */ if (drag) { const pl = plan(drag.a, drag.b), okk = pl.cells.length && Q.ink >= pl.cost; ink(g, pl, t, okk ? '#2f8ad8' : '#FF4539'); g.font = '800 12px ' + A.font; g.textAlign = 'center'; g.fillStyle = okk ? '#14204a' : '#FF4539'; g.fillText((pl.kind == 'bridge' ? 'Bridge' : 'Wall') + ' · ' + pl.cost + ' ink', pl.b.x, pl.b.y - 30); } };
  const hudY = VW => VW < 700 ? 168 : 78;   /* 18z: on narrow (phone) screens the ink bar sits below the quest box instead of on top of it */
  const drawScreen = (g, t, VW) => { if (!has() || (!on && Q.ink >= max() - .5 && !strokes.length)) return; const w = 150, x = VW/2 - w/2, y = hudY(VW), m = max(); g.fillStyle = 'rgba(20,32,74,.78)'; C.rr(g, x - 8, y - 6, w + 16, 26, 13); g.fill(); g.fillStyle = '#f7f1e3'; C.rr(g, x + 22, y + 3, w - 26, 8, 4); g.fill();
    g.fillStyle = flash > 0 ? '#FF4539' : '#3a2a1a'; C.rr(g, x + 22, y + 3, Math.max(2, (w - 26)*Math.min(1, Q.ink/m)), 8, 4); g.fill(); g.font = '14px ' + A.font; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('✒', x, y + 13); if (on) { g.font = '700 10px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.fillText('QUILL OUT · ' + Math.floor(Q.ink) + ' / ' + m + ' ink', VW/2, y + 32); } };
  return {hudY, has, on:() => on, toggle, down, move, up, tick, drawWorld, drawScreen, at, max, give:() => { if (!Q.has) { Q.has = 1; Q.ink = max(); } }, addInk:n => { Q.ink = Math.min(max(), Q.ink + n); }, ink:() => Q.ink,
    adm:{state:() => ({...Q, max:max(), on, strokes:strokes.map(s => ({kind:s.kind, n:s.cells.length, t:s.t}))}), give:() => { Q.has = 1; Q.ink = max(); return true; }, ink:n => { Q.ink = n == null ? max() : n; return Q.ink; }, draw:(ax, ay, bx, by) => commit(plan({x:ax, y:ay}, {x:bx, y:by})), plan:(ax, ay, bx, by) => { const pl = plan({x:ax, y:ay}, {x:bx, y:by}); return {kind:pl.kind, n:pl.cells.length, cost:pl.cost}; }, age:s => { strokes.forEach(q => q.t -= s); return strokes.length; }}}; };
})();
