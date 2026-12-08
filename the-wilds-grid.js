// THE WILDS · the STEP view (the-wilds-grid.js, build 25o). Jonah: "make it so all levels are different (top down or updownleftright or platformer or etc)".
// In a 'grid' area you move one square at a time (up, down, left, right) and the world takes its turn after you: nothing moves until you do.
// Walk into an enemy to hit it. F hits the nearest enemy in reach, in any direction (a bow or lamp-fire reaches 5 squares). Space waits one turn. Step onto a sign to leave; E next to a fire rests.
// The area is a list of strings: # wall, . floor. Gates, fires and enemies are listed with their squares (gx, gy). All numbers are proposals.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, TS = 30, VW = 480, VH = 270;
  let A = null, api = null, G = null;
  const wall = (x, y) => y < 0 || y >= A.map.length || x < 0 || x >= A.map[0].length || A.map[y][x] == '#';
  const foeAt = (x, y) => G.foes.find(e => e.x == x && e.y == y);
  const free = (x, y) => !wall(x, y) && !foeAt(x, y) && !(G.x == x && G.y == y) && !A.fires.some(f => f.gx == x && f.gy == y);
  const enter = (area, at, a) => { A = area; api = a; let sx = A.start[0], sy = A.start[1]; const gt = at && at.k == 'gate' && A.gates.find(q => q.id == at.id), f = at && at.k == 'fire' && A.fires.find(q => q.id == at.id);
    if (gt) { sx = gt.gx + (gt.ax || 0); sy = gt.gy + (gt.ay || 0); } if (f) { sx = f.gx + 1; sy = f.gy; }
    G = {x:sx, y:sy, dx:sx, dy:sy, fx:1, fy:0, turn:0, hop:0, swing:0, shot:null, msg:0, foes:A.foes.map((q, i) => ({i, k:q[0], x:q[1], y:q[2], dx:q[1], dy:q[2], hp:W.FOES[q[0]].hp, mode:'', ux:0, uy:0, hurt:0, dir:1}))}; };
  const hit = (e, d) => { const S = api.S(); d = Math.max(1, Math.round(d*W.statMul(S.st.edge, .1)*(W.tiers ? W.tiers.dmg(S) : 1))); e.hp -= d; e.hurt = .2; api.snd(300, .05); if (e.hp <= 0) { G.foes = G.foes.filter(q => q !== e); const D = W.FOES[e.k]; api.gain(D.xp, D.cin, e.k); } };
  const clear = (x0, y0, x1, y1) => { const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0); let x = x0 + sx, y = y0 + sy; while (x != x1 || y != y1) { if (wall(x, y) || foeAt(x, y)) return false; x += sx; y += sy; } return true; };
  // the world's turn: every enemy does one thing
  const world = () => { G.turn++; for (const e of G.foes.slice()) { const D = W.FOES[e.k], dx = G.x - e.x, dy = G.y - e.y, man = Math.abs(dx) + Math.abs(dy); if (dx) e.dir = dx > 0 ? 1 : -1;
      const step = (ux, uy) => { if (free(e.x + ux, e.y + uy)) { e.x += ux; e.y += uy; return true; } return false; }, toward = () => { const ax = [Math.sign(dx), 0], ay = [0, Math.sign(dy)], first = Math.abs(dx) >= Math.abs(dy) ? [ax, ay] : [ay, ax]; for (const u of first) if ((u[0] || u[1]) && step(u[0], u[1])) return; };
      if (D.charge) { if (e.mode == 'tele') { e.mode = ''; for (let n = 0; n < 4; n++) { if (e.x + e.ux == G.x && e.y + e.uy == G.y) { api.hurt(1); break; } if (!step(e.ux, e.uy)) break; } }
        else if ((dx == 0 || dy == 0) && man <= 6 && man > 0 && clear(e.x, e.y, G.x, G.y)) { e.mode = 'tele'; e.ux = Math.sign(dx); e.uy = Math.sign(dy); } else if (G.turn % 2 == 0 && man < 9) toward(); }
      else if (man == 1) { if (D.fly ? G.turn % 2 == 0 : true) api.hurt(1); }
      else if (man < 9 && (D.fly || G.turn % 2 == 0)) toward(); } };
  const act = () => { for (const gt of A.gates) if (gt.gx == G.x && gt.gy == G.y) return api.travel(gt); world(); };
  const press = c => { if (!G) return; const S = api.S(), C = {atk:W.tiers ? W.tiers.atk(S) : (W.CLASSES[S.cls] || W.CLASSES.none).atk}, dir = {left:[-1, 0], right:[1, 0], up:[0, -1], down:[0, 1]}[c];
    if (dir) { G.fx = dir[0]; G.fy = dir[1]; const nx = G.x + dir[0], ny = G.y + dir[1], e = foeAt(nx, ny); if (e) { G.swing = .16; hit(e, C.atk.dmg); return act(); } if (wall(nx, ny) || A.fires.some(f => f.gx == nx && f.gy == ny)) return; const shut = A.gates.find(q => q.gx == nx && q.gy == ny && !q.to); if (shut) return api.say('The way to ' + shut.label + ' is still buried. More of the Wilds is on its way.', 4); G.x = nx; G.y = ny; api.snd(200, .02); return act(); }
    if (c == 'jump') { G.hop = .3; return act(); }
    if (c == 'hit') { G.swing = .16; const reach = C.atk.kind == 'shot' ? 5 : 1;
      // ANY-DIR (26l, Jonah: "shoot in any direction instead of have to go back then forward to turn"): F picks the nearest enemy you can reach, whichever way you face. A blade reaches the 8 squares around you; a bow or lamp-fire reaches 5 squares in any direction with a clear line.
      { let best = null, bd = 99; for (const e of G.foes) { const dx = e.x - G.x, dy = e.y - G.y, dd = Math.max(Math.abs(dx), Math.abs(dy)); if (dd > reach || dd >= bd) continue; let clear = true; for (let i = 1; i < dd && clear; i++) if (wall(Math.round(G.x + dx*i/dd), Math.round(G.y + dy*i/dd))) clear = false; if (clear) { best = e; bd = dd; } }
        if (best) { const dx = best.x - G.x, dy = best.y - G.y; if (Math.abs(dx) >= Math.abs(dy)) { G.fx = Math.sign(dx); G.fy = 0; } else { G.fx = 0; G.fy = Math.sign(dy); } hit(best, C.atk.dmg); if (reach > 1) G.shot = {x0:G.x, y0:G.y, x1:best.x, y1:best.y, t:.15}; return act(); } } let x = G.x, y = G.y, n = 0, left = C.atk.pierce ? 2 : 1; for (; n < reach; n++) { x += G.fx; y += G.fy; if (wall(x, y)) break; const e = foeAt(x, y); if (e) { hit(e, C.atk.dmg); if (--left <= 0) break; } } if (reach > 1) G.shot = {x0:G.x, y0:G.y, x1:x, y1:y, t:.15}; return act(); }
    if (c == 'use') { const f = A.fires.find(q => Math.abs(q.gx - G.x) + Math.abs(q.gy - G.y) == 1); if (f) { const t0 = W.tiers && W.tiers.state(); api.rest(f); if (W.tiers && W.tiers.state() && !t0) return; G.foes = A.foes.map((q, i) => ({i, k:q[0], x:q[1], y:q[2], dx:q[1], dy:q[2], hp:W.FOES[q[0]].hp, mode:'', ux:0, uy:0, hurt:0, dir:1})); } } };
  const tick = dt => { if (!G) return; const k = Math.min(1, dt*16); G.dx += (G.x - G.dx)*k; G.dy += (G.y - G.dy)*k; G.hop -= dt; G.swing -= dt; if (G.shot && (G.shot.t -= dt) <= 0) G.shot = null; for (const e of G.foes) { e.dx += (e.x - e.dx)*k; e.dy += (e.y - e.dy)*k; e.hurt -= dt; } };
  const draw = (g, t, paused) => { if (!G) return; const art = W.art, S = api.S(), mw = A.map[0].length*TS, mh = A.map.length*TS, cx = Math.round(Math.max(0, Math.min(mw - VW, G.dx*TS + 15 - VW/2))), cy = Math.round(Math.max(0, Math.min(mh - VH, G.dy*TS + 15 - VH/2)));
    g.fillStyle = '#3d3631'; g.fillRect(0, 0, VW, VH); g.save(); g.translate(-cx, -cy); const x0 = Math.floor(cx/TS), y0 = Math.floor(cy/TS);
    for (let y = y0; y <= y0 + 9 && y < A.map.length; y++) for (let x = x0; x <= x0 + 16 && x < A.map[0].length; x++) { if (A.map[y][x] == '#') continue; g.fillStyle = (x + y) % 2 ? '#8a7a66' : '#857560'; g.fillRect(x*TS, y*TS, TS, TS); g.strokeStyle = 'rgba(29,26,24,.18)'; g.lineWidth = 1; g.strokeRect(x*TS + .5, y*TS + .5, TS - 1, TS - 1); }
    for (const e of G.foes) if (e.mode == 'tele') { g.fillStyle = 'rgba(200,85,58,.3)'; for (let n = 1; n <= 4; n++) { const tx = e.x + e.ux*n, ty = e.y + e.uy*n; if (wall(tx, ty)) break; g.fillRect(tx*TS + 2, ty*TS + 2, TS - 4, TS - 4); } }
    const list = []; for (let y = y0; y <= y0 + 9 && y < A.map.length; y++) for (let x = x0; x <= x0 + 16 && x < A.map[0].length; x++) if (A.map[y][x] == '#') list.push({y:y*TS + TS, f:() => art.rock(g, x*TS, y*TS + 8, TS, TS - 8)});
    for (const f of A.fires) list.push({y:f.gy*TS + 26, f:() => { g.save(); g.translate(f.gx*TS + 15, f.gy*TS + 26); art.fire(g, t, true); g.restore(); }});
    for (const q of A.gates) list.push({y:q.gy*TS + 27, f:() => { g.save(); g.translate(q.gx*TS + 15, q.gy*TS + 27); g.scale(.8, .8); art.gate(g, q.label); g.restore(); }});
    for (const e of G.foes) list.push({y:e.dy*TS + 26, f:() => { g.save(); g.translate(e.dx*TS + 15, e.dy*TS + 26); g.scale(e.dir, 1); if (e.hurt > 0) g.globalAlpha = .5; art.FOE[e.k](g, t, {ph:e.i, mode:e.mode == 'tele' ? 'tele' : ''}); g.restore(); }});
    list.push({y:G.dy*TS + 26.5, f:() => { g.save(); g.translate(G.dx*TS + 15, G.dy*TS + 26 - (G.hop > 0 ? Math.sin(Math.PI*(1 - G.hop/.3))*8 : 0)); g.scale(G.fx < 0 ? -1 : 1, 1); art.lamp(g, t); art.person(g, S.cls, t, false, G.swing > 0 ? G.swing/.16 : 0); g.restore(); }});
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    g.strokeStyle = art.LAMP; g.lineWidth = 1.5; g.strokeRect((G.x + G.fx)*TS + 4.5, (G.y + G.fy)*TS + 4.5, TS - 9, TS - 9);   // the square you face
    if (G.shot) { g.strokeStyle = art.LAMP; g.lineWidth = 2; g.beginPath(); g.moveTo(G.shot.x0*TS + 15, G.shot.y0*TS + 12); g.lineTo(G.shot.x1*TS + 15, G.shot.y1*TS + 12); g.stroke(); }
    const f = !paused && A.fires.find(q => Math.abs(q.gx - G.x) + Math.abs(q.gy - G.y) == 1); if (f) { g.font = '700 8px ' + W.sh.FONT; g.textAlign = 'center'; g.fillStyle = 'rgba(29,26,24,.85)'; g.fillRect(f.gx*TS - 3, f.gy*TS - 12, 36, 12); g.fillStyle = art.LAMP; g.fillText('E: rest', f.gx*TS + 15, f.gy*TS - 3); }
    g.restore(); g.font = '700 8px ' + W.sh.FONT; g.textAlign = 'center'; g.fillStyle = 'rgba(29,26,24,.7)'; g.fillRect(VW/2 - 150, VH - 16, 300, 13); g.fillStyle = '#efe6d6'; g.fillText('One step at a time. Walk into an enemy to hit it. Space waits a turn.', VW/2, VH - 6.5); };
  W.grid = {enter, press, tick, draw, state:() => G, TS, wall:(x, y) => wall(x, y)};
})();
