// Wilderland Arcade · Snow Kingdom · ACT X · CHAPTER 7 "Into the Belly" (snow-actx-ch7.js) — A.snowActXCh7(api)
// Load BEFORE snow-actx.js. Chapter 6 done → Bau Bau at the Great Cauldron → ch 7. A story chapter (drive() false).
// s1 go to Dumpling's mouth, outside the east wall, and climb in ON PURPOSE (comedy; the only time anyone is swallowed, and you walk in yourself).
// s2 THE BELLY: a round cave about 19 tiles across, set up on open ground a long way south of the Heartland (the first of four candidate centres with
//    enough walkable ground). Everything he ate is in there: the pantry door, a mountain, a watchtower, a whole bridge, Loki's ball (if he ate it in
//    chapter 6) and every landmark he has bitten (W.um.ax2.bites). TAG each one with the Cartographer's Quill (c7.tag {i:1}) so it can be put back.
//      · STOMACH-ACID TIDE (24 s cycle): low 12 s → RISING 3 s (a dashed line shows how far it will come) → high 9 s: the southern part of the cave
//        (6 tiles south of the middle and beyond) is under acid. It cannot be walked into; if it rises round you, you are lifted north out of it. No damage.
//      · RUMBLES: every 15 s the belly rolls for 3 s and everything slides one way (east, south, west, north in turn). A push, never a hit.
//      · FOOD-BLOBS: tagging the 2nd and 4th things wakes three of them (existing Snow Goons under another name). Usual hearts, usual knockout rule.
//    A rope hangs in the middle: climb out and back in whenever you like. Tags are saved.
// s2 → everything tagged → a way down opens at the north end → the scene at the edge of THE HUNGER → s3 done: title 'Belly Explorer', +5000 FC.
// Chapter 8 (the fight and the finale) is not in this file.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const MOUTH = [85.6, 92.6], POT = [47.5, 88.6], CEN = [[100, 420], [140, 460], [60, 440], [100, 480]], RAD = 19, ACID = 6, T_LOW = 12, T_WARN = 3, T_HIGH = 9, RUM = 15, RUM_T = 3, PUSH = 55;
const BASE = [['door', 'The pantry door', 'The royal pantry door, hinges and all, leaning against the wall of the stomach as if somebody might still knock.'], ['mount', 'A mountain', 'The mountain from the cliff. It is on its side. There is a bite out of it, and then, lower down, the rest of the bites.'], ['tower', 'A watchtower', 'A whole watchtower, upright, with the lamp still lit. Nobody is in it. Somebody left a mug.'], ['bridge', 'A whole bridge', 'A bridge, complete, spanning nothing. You walk across it anyway. It seems polite.']];
const LANDN = ['the old watchtower from the north road', 'the little bridge from the mill pond', 'a stand of pines', 'the shepherd’s hut', 'the milestone from outside Camp Cocoa'];
A.snowActXCh7 = api => { const {S, big, P, X} = api; const x = () => X(), PELL = ['Archivist Pell', 'owl'], MAU = ['Royal Guard Mau Mau', 'mau'], DUMP = ['Dumpling', 'dump'];
  const C7 = () => { const s = S(); s.c7 = s.c7 || {tag:{}}; s.c7.tag = s.c7.tag || {}; return s.c7; }, on = () => S().ch == 7;
  let G = null, clock = 0, tide = 0, rum = 0, woke = {};   // G = the cave, worked out once: {c, list:[{k, n, text, x, y, tx, ty}]}
  const items = () => { const L = BASE.map(b => ({k:b[0], n:b[1], text:b[2]})); if ((S().c6 || {}).ball) L.push({k:'ball', n:'Loki’s ball', text:'A red ball, a little chewed, sitting by itself in a puddle. It is the finest ball in the kingdom. Somebody will want to know it is all right.'}); (S().bites || []).forEach(b => L.push({k:'land', n:'A bitten landmark', text:'It is ' + (LANDN[b] || 'something he bit') + ', a bit damp, otherwise fine.'})); return L; };
  const cave = () => { if (G) return G; const C = x().C, TS = x().TS, GW = 2*RAD + 5, H = RAD + 2; let pick = null;
    for (const c0 of CEN) { let c = null; for (let r = 0; r <= 12 && !c; r++) for (let b = -r; b <= r && !c; b++) for (let a = -r; a <= r && !c; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; let ok = true; for (let yy = -1; yy <= 1 && ok; yy++) for (let xx = -1; xx <= 1; xx++) if (!C.open(c0[0] + a + xx, c0[1] + b + yy)) { ok = false; break; } if (ok) c = [c0[0] + a, c0[1] + b]; }
      if (!c) continue; const ox = c[0] - H, oy = c[1] - H, seen = new Uint8Array(GW*GW), q = [[H, H]]; seen[H*GW + H] = 1;
      for (let h = 0; h < q.length; h++) { const [qx, qy] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GW || seen[ny*GW + nx] || Math.hypot(nx - H, ny - H) > RAD - 2 || !C.open(nx + ox, ny + oy)) continue; seen[ny*GW + nx] = 1; q.push([nx, ny]); } }
      if (q.length >= 450 || !pick) { pick = {c, ox, oy, seen, q, n:q.length}; if (q.length >= 450) break; } }
    const {c, ox, oy, seen, q} = pick, firm = (fx, fy) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const xx = fx + a, yy = fy + b; if (xx < 0 || yy < 0 || xx >= GW || yy >= GW || !seen[yy*GW + xx]) return false; } return true; };
    const IT = items(), L = [], N = IT.length; for (let i = 0; i < N; i++) { const an = i/N*TAU - Math.PI/2 + .35, r = 9 + (i % 3)*2.2, gx = H + Math.cos(an)*r, gy = H + Math.sin(an)*r; let best = null, bd = 1e9; for (const [qx, qy] of q) { const d = Math.hypot(qx - gx, qy - gy); if (d < bd && firm(qx, qy) && Math.hypot(qx - H, qy - H) >= 5 && L.every(o => Math.hypot(o.tx - qx - ox, o.ty - qy - oy) >= 4)) { bd = d; best = [qx, qy]; } }
      const t = best || [Math.round(gx), Math.round(gy)]; L.push({...IT[i], x:(t[0] + ox + .5)*TS, y:(t[1] + oy + .5)*TS, tx:t[0] + ox, ty:t[1] + oy}); }
    let dn = null, bd2 = 1e9; for (const [qx, qy] of q) { const d = Math.hypot(qx - H, qy - (H - 13)); if (d < bd2 && firm(qx, qy) && L.every(o => Math.hypot(o.tx - qx - ox, o.ty - qy - oy) >= 3)) { bd2 = d; dn = [qx, qy]; } } dn = dn || [H, H - 6];
    return G = {c:{x:(c[0] + .5)*TS, y:(c[1] + .5)*TS, tx:c[0], ty:c[1]}, list:L, down:{x:(dn[0] + ox + .5)*TS, y:(dn[1] + oy + .5)*TS}, n:pick.n, grid:{ox, oy, seen, GW}}; };
  const K8 = () => S().ch == 8;   /* (and the rematch after the act, which is still chapter 8) */   /* chapter 8 borrows this cave */
  const inside = () => { if (K8()) { const g = cave(), p = x().p; return Math.hypot(p.x - g.c.x, p.y - g.c.y) < (RAD + 4)*x().TS; } if (!on() || S().s < 2) return false; const g = cave(), p = x().p; return Math.hypot(p.x - g.c.x, p.y - g.c.y) < (RAD + 4)*x().TS; };
  const phase = () => { const u = tide % (T_LOW + T_WARN + T_HIGH); return u < T_LOW ? 'low' : u < T_LOW + T_WARN ? 'rising' : 'high'; };
  const erased = (tx, ty) => { if (!on() || S().s != 2 || !G) return false; const d = Math.hypot(tx - G.c.tx, ty - G.c.ty); if (d >= RAD && d < RAD + 2) return true; return phase() == 'high' && d < RAD && ty >= G.c.ty + ACID; };   /* the stomach wall, and the acid at high tide */
  const nTag = () => K8() ? 99 : Object.keys(C7().tag).length, total = () => (G ? G.list.length : items().length);
  const set = n => { S().s = n; x().C.save(); x().C.say('Act X: ' + goal(), 4); };
  const intro = () => x().scene([
    [...PELL, 'I have drawn up the plan, my lord. It has one step. The step is: go in.', ''],
    [...x().BAU, 'Keeper. You may refuse. I would. I am a cat; I refuse most things.', ''],
    [...MAU, 'I have the rope. It is a very long rope. I have tied it to the castle.', ''],
    [...x().NAR, 'CHAPTER 7: “Into the Belly”. Dumpling is waiting outside the east wall. So is Mau Mau, with the rope.', '']],
    () => { const s = S(); s.ch = 7; s.s = 1; s.sat = 100; C7(); x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P(POT));
  const drop = () => { const g = cave(); x().p.x = g.c.x; x().p.y = g.c.y + 40; tide = 0; rum = 0; };
  const swallow = () => x().scene([
    [...x().NAR, 'You walk up to the biggest mouth in the world and clear your throat.', ''],
    [...DUMP, '…You want to go IN?', ''],
    [...DUMP, '…Nobody ever wants to go in.', ''],
    [...x().NAR, 'He opens his mouth as wide as it goes, which takes a while, and holds very still, the way you do for a dentist. You tie the rope round your middle. You step onto his tongue. It is like stepping onto a warm, wet road.', ''],
    [...MAU, 'I HAVE THE ROPE! I HAVE THE... he has swallowed. He has swallowed the Keeper. That was the plan. That was the plan. I am fine.', ''],
    [...x().NAR, 'Gulp.', '']], () => { drop(); set(2); x().C.say('THE BELLY. Tag everything he ate with the Quill so it can be put back. Mind the acid tide and the rumbles. The rope is the way out', 7); }, P(MOUTH));
  const tag = i => { const g = cave(), it = g.list[i]; x().scene([[...x().NAR, it.text, ''], [...x().NAR, 'You tag it with the Quill: a small neat mark that means THIS GOES BACK.', '']], () => { C7().tag[i] = 1; A.sfx && A.sfx('coin'); const n = nTag();
      if ((n == 2 || n == 4) && !woke[n]) { woke[n] = 1; for (let k = 0; k < 3; k++) x().C.spawn('goon', it.x + Math.cos(k*2.1)*150, it.y + Math.sin(k*2.1)*150); A.sfx && A.sfx('bad'); x().C.say('FOOD-BLOBS! Something he ate a while ago has woken up and it is not friendly', 4); }
      else x().C.say(n >= g.list.length ? 'Everything is tagged. At the north end of the belly a way DOWN has opened' : 'Tagged: ' + n + ' / ' + g.list.length, 3.4); x().C.save(); }, {x:it.x, y:it.y}); };
  const edge = () => x().scene([
    [...x().NAR, 'The way down is not long. At the bottom the belly simply stops. There is no floor after it, and no wall, and no dark either: only a place where things are not.', ''],
    [...x().NAR, 'Everything he ever ate is behind you, tagged and waiting. None of it ever got this far. Nothing does. Things fall towards this, and it stays exactly as empty as before.', ''],
    [...x().NAR, 'It is a mouth with no bottom. It is inside him, and it is hungrier than he is. It turns, very slowly, to look at you. It has just noticed that you are something it has not had yet.', ''],
    [...x().NAR, 'CHAPTER 7 is done. New title: Belly Explorer. Chapter 8, The Big Nap, arrives in a coming update. The rope is still there. Mau Mau is still holding it.', '']],
    () => { const s = S(); s.s = 3; x().W.titles = x().W.titles || {}; x().W.titles['Belly Explorer'] = 1; x().C.give({frost:5000, xp:5000}); x().C.save(); A.sfx && A.sfx('win'); }, cave().down);
  const out = () => { const a = P(MOUTH); x().p.x = a.x - 60; x().p.y = a.y + 60; x().C.say('Mau Mau hauls you up, hand over hand. “I never let go. Not once. I would like that written down.”', 5); };
  const goal = () => { const s = S(); if (s.s == 1) return 'Dumpling is waiting outside the east wall. Climb in. On purpose'; if (s.s == 2) return inside() ? 'INTO THE BELLY: tag everything he ate (' + nTag() + ' / ' + total() + ') · acid tide: ' + (phase() == 'high' ? 'HIGH' : phase() == 'rising' ? 'RISING' : 'low') : 'Go back to Dumpling’s mouth and climb in again (' + nTag() + ' / ' + total() + ' tagged)'; return ''; };
  const things = L => { if (!on()) return; const s = S(), m = P(MOUTH);
    if (s.s == 1) L.push({x:m.x, y:m.y + 24, n:'❕ Climb into his mouth', f:swallow});
    if (s.s == 2 || s.s == 3) { const g = cave(); if (!inside()) L.push({x:m.x, y:m.y + 24, n:s.s == 2 ? '❕ Climb back in' : 'Visit the belly', f:() => { drop(); x().C.say('Gulp.', 2); }}); else { L.push({x:g.c.x, y:g.c.y, n:'Climb out (the rope)', f:out});
        if (s.s == 2) { g.list.forEach((it, i) => { if (!C7().tag[i]) L.push({x:it.x, y:it.y + 26, n:'Tag: ' + it.n, f:() => tag(i)}); }); if (nTag() >= g.list.length) L.push({x:g.down.x, y:g.down.y + 20, n:'❕ The way down', f:edge}); } } } };
  const target = () => { const s = S(), T = a => ({x:a.x, y:a.y, n:'📜'}); if (s.s == 1) return T(P(MOUTH)); if (s.s == 2) { if (!inside()) return T(P(MOUTH)); const g = cave(); for (let i = 0; i < g.list.length; i++) if (!C7().tag[i]) return T(g.list[i]); return T(g.down); } return null; };
  const tick = (dt, busy) => { if (!on() || S().s != 2 || busy || !inside()) return; const d = Math.min(dt, .1), g = cave(), p = x().p, TS = x().TS, ph0 = phase(); tide += d; rum += d; const ph = phase();
    if (ph != ph0) { if (ph == 'rising') { x().C.say('The acid is RISING: get north of the dashed line', 3); A.sfx && A.sfx('bad'); } else if (ph == 'low') x().C.say('The tide goes out', 1.8); }
    if (ph == 'high' && p.y > (g.c.ty + ACID)*TS - 8 && Math.hypot(p.x - g.c.x, p.y - g.c.y) < RAD*TS) { p.y = (g.c.ty + ACID)*TS - 14; if (!tick.told || clock - tick.told > 4) { tick.told = clock; x().C.say('The acid lifts you north, fizzing. Your boots will never be the same', 3); } }   /* never left standing in it */
    const u = rum % RUM; if (u < RUM_T) { const k = Math.floor(rum/RUM) % 4, v = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], nx = p.x + v[0]*PUSH*d, ny = p.y + v[1]*PUSH*d, tx = Math.floor(nx/TS), ty = Math.floor(ny/TS); if (u - d <= 0) x().C.say('RUMBLE! Everything slides ' + ['east', 'south', 'west', 'north'][k], 2.4); if (x().C.open(tx, ty) && !erased(tx, ty)) { p.x = nx; p.y = ny; } } };
  const dot = (g, px, py, r) => { g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); };
  const art = (g, k, t) => { g.lineJoin = 'round'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.5; g.fillStyle = 'rgba(60,10,20,.25)'; g.beginPath(); g.ellipse(0, 14, 34, 8, 0, 0, TAU); g.fill();
    if (k == 'door') { g.save(); g.rotate(-.18); g.fillStyle = '#8a6238'; g.beginPath(); g.rect(-16, -44, 32, 56); g.fill(); g.stroke(); g.fillStyle = '#6b4a2a'; g.fillRect(-11, -38, 22, 18); g.fillRect(-11, -14, 22, 20); g.fillStyle = '#F9BF01'; dot(g, 10, -12, 3); g.restore(); }
    else if (k == 'mount') { g.fillStyle = '#8f8a9a'; g.beginPath(); g.moveTo(-44, 12); g.lineTo(-30, -26); g.lineTo(30, -40); g.lineTo(46, 12); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b05a6a'; for (let i = 0; i < 4; i++) dot(g, -18 + i*13, -32 + i*2, 8); }
    else if (k == 'tower') { g.fillStyle = '#9a9488'; g.beginPath(); g.rect(-13, -46, 26, 58); g.fill(); g.stroke(); g.fillStyle = '#6b4a2a'; g.beginPath(); g.moveTo(-19, -46); g.lineTo(0, -64); g.lineTo(19, -46); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,220,120,' + (.7 + .3*Math.sin(t*5)) + ')'; g.fillRect(-5, -38, 10, 10); }
    else if (k == 'bridge') { g.fillStyle = '#8a6238'; g.beginPath(); g.moveTo(-50, 4); g.quadraticCurveTo(0, -30, 50, 4); g.lineTo(50, 12); g.quadraticCurveTo(0, -20, -50, 12); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i*18, -8 - (4 - Math.abs(i)*2)*3); g.lineTo(i*18, -26 - (4 - Math.abs(i)*2)*3); g.stroke(); } }
    else if (k == 'ball') { g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 8, -.6, .9); g.stroke(); }
    else { g.fillStyle = '#9a9488'; g.beginPath(); g.rect(-20, -22, 40, 34); g.fill(); g.stroke(); g.fillStyle = '#3f7a3a'; dot(g, -8, -30, 10); dot(g, 10, -28, 8); } };
  const drawWorld = (g, t, guest) => { if (!on() && !guest) return; clock = t; const C = x().C, s = guest ? {s:9} : S(), TS = x().TS, m = P(MOUTH);
    if (s.s == 1 && C.onScreen(m.x, m.y, 100) && C.mauDraw) { try { C.mauDraw(m.x - 50, m.y + 30, 'stand'); } catch (e) {} g.strokeStyle = '#c9a36a'; g.lineWidth = 3; g.beginPath(); g.moveTo(m.x - 44, m.y + 20); g.quadraticCurveTo(m.x - 20, m.y + 40, m.x, m.y + 16); g.stroke(); }
    if (s.s < 2 || !G && !inside()) return; const cv = cave(); if (!C.onScreen(cv.c.x, cv.c.y, (RAD + 6)*TS)) return;
    const BL = window.Arcade.snowActXBelly; if (!(BL && BL.draw(g, t, cv, RAD, TS, C.onScreen))) {const gr = g.createRadialGradient(cv.c.x, cv.c.y, 2*TS, cv.c.x, cv.c.y, (RAD + 2)*TS); gr.addColorStop(0, 'rgba(214,112,128,.62)'); gr.addColorStop(.8, 'rgba(176,70,92,.72)'); gr.addColorStop(1, 'rgba(110,30,52,.95)'); g.fillStyle = gr; g.beginPath(); g.arc(cv.c.x, cv.c.y, (RAD + 2)*TS, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(110,30,52,.5)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(cv.c.x, cv.c.y, (3 + i*2.6)*TS + Math.sin(t*1.3 + i)*5, i, i + 1.6); g.stroke(); }
    const ph = phase(), ay = (cv.c.ty + ACID)*TS; if (s.s == 2 && ph != 'low') { g.save(); g.beginPath(); g.arc(cv.c.x, cv.c.y, RAD*TS, 0, TAU); g.clip(); if (ph == 'high') { g.fillStyle = 'rgba(150,220,90,.55)'; g.fillRect(cv.c.x - RAD*TS, ay, 2*RAD*TS, RAD*TS); g.fillStyle = 'rgba(230,255,170,.7)'; for (let i = 0; i < 14; i++) dot(g, cv.c.x - RAD*TS + ((i*137 + t*40) % (2*RAD*TS)), ay + 20 + ((i*71) % (RAD*TS - 40)), 4 + (i % 3)); }
      g.strokeStyle = 'rgba(120,200,60,' + (.6 + .3*Math.sin(t*9)) + ')'; g.lineWidth = 4; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(cv.c.x - RAD*TS, ay); g.lineTo(cv.c.x + RAD*TS, ay); g.stroke(); g.setLineDash([]); g.restore(); }
    cv.list.forEach((it, i) => { if (!C.onScreen(it.x, it.y, 100)) return; g.save(); g.translate(it.x, it.y); art(g, it.k, t); if (C7().tag[i]) { g.fillStyle = '#6b4a2a'; g.fillRect(24, -34, 3, 30); g.fillStyle = '#fbf7ec'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.rect(27, -34, 18, 12); g.fill(); g.stroke(); g.fillStyle = '#2f8ad8'; g.fillRect(30, -30, 12, 2); g.fillRect(30, -26, 8, 2); } else { g.fillStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4 + i)) + ')'; dot(g, 0, -70, 5); } g.restore(); });
    g.strokeStyle = '#c9a36a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cv.c.x, cv.c.y - 8); g.lineTo(cv.c.x + Math.sin(t*1.2)*4, cv.c.y - 160); g.stroke(); g.fillStyle = '#c9a36a'; dot(g, cv.c.x, cv.c.y - 6, 6);
    if (s.s >= 2 && nTag() >= cv.list.length) { g.fillStyle = '#1a0810'; g.beginPath(); g.ellipse(cv.down.x, cv.down.y, 34, 18, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(110,30,52,.9)'; g.lineWidth = 4; g.stroke(); } };
  return {drawCave:(g, t) => drawWorld(g, t, true), on, drive:() => false, need:() => 400, intro, full:() => {}, fed:() => {}, goal, potRows:() => [], things, target, tick, drawWorld, erased, live:() => on() && S().s < 3, done:() => on() && S().s >= 3, running:() => on() && S().s == 2 && inside(),
    startName:'❕ Bau Bau: the plan nobody likes', startGoal:'Pell’s plan has one step. Bau Bau will tell you what it is at the Great Cauldron',
    row:() => { const s = S(); return {e:'▶', n:'ACT X · THE BIG BITE', d:s.s >= 3 ? 'Chapter 7 of 8 done · chapter 8 is still being cooked' : 'Chapter 7 of 8 · “Into the Belly” · ' + (s.s == 1 ? 'climb in' : 'tagged ' + nTag() + ' / ' + total())}; },
    adm:{state:() => ({tag:{...C7().tag}, n:nTag(), total:total(), inside:inside(), phase:phase(), tide, rum, walk:G && G.n}), pts:() => { const g = cave(); return {c:g.c, list:g.list.map(i => ({k:i.k, n:i.n, x:i.x, y:i.y, tx:i.tx, ty:i.ty})), down:g.down, mouth:P(MOUTH), walk:g.n}; }, drop:() => { drop(); return true; }, out:() => { out(); return true; }, tide:n => { tide = +n; return phase(); }, rum:n => { rum = +n; return rum; }, erased:(a, b) => erased(a, b), tagAll:() => { cave().list.forEach((it, i) => { C7().tag[i] = 1; }); return nTag(); }}}; };
})();
