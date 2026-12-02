// Wilderland Arcade · Snow Kingdom · THE UNMAPPED · the act kit (snow-um-kit.js)
// Acts V to VIII share one shape (the same one acts III and IV were written out by hand in): Old Pip → a guide in the realm → THREE THINGS to reach
// (optionally each inside a ring of erased ground: draw a way in) → report → THE RUN (the act's set piece: marker to marker with something behind you;
// some markers cut off by the Blank) → a CHOICE that is remembered → the realm boss. A.snowUmKit(cfg) turns one config (all the words, the art, the
// numbers) into an act and registers it. Load this file before the act files that use it, and those before snow-unmapped.js.
// cfg: id 'a5', n, realm 'reaches', marks {guide, objs, report, lair} (sub-region numbers), who [name, pic], col (guide's coat), elder [name, pic],
//   goal[8], hudBits {pip, find, objs, report, board, run, choice, boss}, s0/s1/s3 (lines: ['P'|'G'|'N'|'M'|'E', text, mood?]), OBJ[3], objName, objCount,
//   objClue, guard [foe kinds], ring (bool), goName, goSay, won (lines), wonClue, choice {title, sub, a:[key, name, what], b:[…]}, after {a:lines, b:lines},
//   afterClue, bossEnd(ch) → lines, endClue, clues {…}, run {NP, ISL, SPEED, HEAD, BOOST, caught, mark, cut, ahead (bool: every marker is cut off as you ride for it), chaser {speed, hold} (something follows you instead of a front; art.chaser draws it), loop {order, hour, wrong, late} (touch the markers in a hidden order; mistakes restart the hour and teach one more; S.lk = how many you are sure of)}, art {obj, post, ride(g, x, y, f, t), front(g, a, fr, t),
//   scene?(g, t, s, pts)}, boss {k, quillPhase, draw, def}, mood, reward {frost, xp, lv, title, stat, relic, extra?(W, U)}, recap {mid, end(ch)}, chapters
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowUmKit = cfg => (A.snowUmActs = A.snowUmActs || []).push(api => { const {U, C, TS, p, scene, clue, CLUES, NAR, PIP, W} = api; const S = U[cfg.id] = U[cfg.id] || {s:0, ob:{}}; S.ob = S.ob || {}; U.ch = U.ch || {};
  const WHO = {P:PIP, N:NAR, G:cfg.who, M:['Royal Guard Mau Mau', 'mau'], E:cfg.elder || cfg.who}, LN = L => L.map(q => [...WHO[q[0]], q[1], q[2] || '']), RG = 'f_' + cfg.realm, MK = cfg.marks;
  Object.assign(CLUES, cfg.clues);
  const mk = id => C.FR.MARKS.find(m => m.id == id), pc = {};
  const rect = (id, dx, dy) => { const k = id + dx + ',' + dy; if (pc[k]) return pc[k]; const m = mk(id), x0 = m.x + dx, y0 = m.y + dy, good = (x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!C.open(x + a, y + b)) return false; return true; };
    for (let r = 0; r <= 16; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(x0 + a, y0 + b)) return pc[k] = {x:(x0 + a + .5)*TS, y:(y0 + b + .5)*TS, tx:x0 + a, ty:y0 + b}; }
    const s = C.snap(x0, y0); return pc[k] = {x:(s.x + .5)*TS, y:(s.y + .5)*TS, tx:s.x, ty:s.y}; };
  const guide = () => rect(RG + MK.guide, -5, 4), obj = i => rect(RG + MK.objs, [-10, 1, 10][i], [5, -8, 6][i]), camp = () => rect(RG + MK.report, -6, 5), start = () => rect(RG + MK.report, 4, 6), town = () => post(NP - 1), lair = () => rect(RG + MK.lair, 6, -6);
  const RN = cfg.run, NP = RN.NP, GAP = 8, ISL = RN.ISL, SPEED = RN.SPEED, HEAD = RN.HEAD, BOOST = RN.BOOST; let R = null;   // {t, i}
  let PO = null;   /* a marker about every 8 tiles, east along the canyon: each one on firm ground you can WALK to from the sled (flood fill, once) */
  const posts = () => { if (PO) return PO; const a = start(), GW = 120, GH = 120, ox = a.tx - 60, oy = a.ty - 60, seen = new Uint8Array(GW*GH), q = [[60, 60]]; seen[60*GW + 60] = 1;
    for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || seen[ny*GW + nx] || !C.open(nx + ox, ny + oy)) continue; seen[ny*GW + nx] = 1; q.push([nx, ny]); } }
    const firm = (x, y) => { for (let b2 = -2; b2 <= 2; b2++) for (let a2 = -2; a2 <= 2; a2++) { const X = x + a2, Y = y + b2; if (X < 0 || Y < 0 || X >= GW || Y >= GH || !seen[Y*GW + X]) return false; } return true; };
    let bestS = 1e9; for (const [ux, uy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { const L = []; let sc = 0; for (let i = 0; i < NP; i++) { const w = [2, -2, 1, -1, 2, 0, 1, -2, 1][i], gx = 60 + ux*(i + 1)*GAP + uy*w, gy = 60 + uy*(i + 1)*GAP + ux*w; let best = null, bd = 1e9;
        for (const [x, y] of q) { const d = Math.hypot(x - gx, y - gy); if (d < bd && firm(x, y) && L.every(o => Math.hypot(o.tx - x - ox, o.ty - y - oy) >= 6) && Math.hypot(x - 60, y - 60) >= 6) { bd = d; best = [x, y]; } }
        const t = best || [Math.round(gx), Math.round(gy)]; sc += best ? bd : 99; L.push({x:(t[0] + ox + .5)*TS, y:(t[1] + oy + .5)*TS, tx:t[0] + ox, ty:t[1] + oy}); }
      if (sc < bestS) { bestS = sc; PO = L; } } return PO; };   /* tries east, south, north, west and keeps the straightest course */
  const post = i => posts()[i];
  const front = () => R ? Math.max(0, (R.t - HEAD)*SPEED) : 0, nOb = () => Object.keys(S.ob).length, ringAt = (q, tx, ty) => Math.max(Math.abs(tx - q.tx), Math.abs(ty - q.ty)) == 2;
  const erased = (tx, ty) => { if (S.s == 2) { if (!cfg.ring) return false; for (let i = 0; i < 3; i++) if (!S.ob[i] && ringAt(obj(i), tx, ty)) return true; return false; } if (S.s != 4 && S.s != 5) return false; if (RN.ahead) return !!R && R.i < NP && ringAt(post(R.i), tx, ty);   /* run.ahead: the ground is erased AHEAD of you: the marker you are riding for is always cut off */ for (const i of ISL) if (ringAt(post(i), tx, ty)) return true; return false; };
  const set = n => { S.s = n; api.save(); C.say('The Unmapped: ' + goal(), 3.6); };
  const goal = () => cfg.goal[S.s] || '', HB = cfg.hudBits;
  const hud = () => [HB.pip, HB.find, HB.objs + ' (' + nOb() + '/3)', HB.report, HB.board, R ? HB.run + ' ' + (R.i + 1) + '/' + NP + (RN.loop ? ' · ' + Math.max(0, Math.ceil(RN.loop.hour - R.t)) + ' s' : '') : HB.board, HB.choice, HB.boss][S.s] || '';
  const s0 = () => scene(LN(cfg.s0), () => set(1), C.pipAt()), s1 = () => scene(LN(cfg.s1), () => set(2), guide());
  const take = i => scene([[...NAR, cfg.OBJ[i], '']], () => { S.ob[i] = 1; A.sfx && A.sfx('coin'); if (cfg.objSound) cfg.objSound(); if (i == 1) clue(cfg.objClue); if (nOb() >= 3) set(3); else { api.save(); C.say(cfg.objCount + ': ' + nOb() + ' / 3', 2.6); } }, obj(i));
  const s3 = () => scene(LN(cfg.s3), () => set(4), camp());
  const go = () => { const a = start(); R = {t:0, i:0}; S.s = 5; p.x = a.x; p.y = a.y + 30; C.say(cfg.goSay, 6); A.sfx && A.sfx('bad'); };
  const won = () => { R = null; S.s = 6; api.save(); A.sfx && A.sfx('win'); scene(LN(cfg.won), () => { if (cfg.wonClue) clue(cfg.wonClue); choose(); }, town()); };
  const CH = cfg.choice, pick = k => { C.closePanel(); U.ch[cfg.id] = k; scene(LN(cfg.after[k == CH.a[0] ? 'a' : 'b']), () => { clue(cfg.afterClue); set(7); }, town()); };
  const choose = () => C.openPanel(() => ({title:CH.title, sub:CH.sub + ' A choice. It will be remembered.', rows:[CH.a, CH.b].map(o => ({e:'·', n:o[1], d:o[2], btn:'Choose', ok:true, fn:() => pick(o[0])}))}));
  const RW = cfg.reward;
  const bossEnd = () => scene(LN(cfg.bossEnd(U.ch[cfg.id])), () => { if (cfg.endClue) clue(cfg.endClue); C.give({frost:RW.frost, xp:RW.xp}); U.relics = U.relics || {}; U.relics[RW.relic] = 1; U.q.lv = Math.max(U.q.lv | 0, RW.lv); C.quill().addInk(999); W.titles = W.titles || {}; W.titles[RW.title] = 1; if (RW.extra) RW.extra(W, U); C.stat('snowUnmapped', RW.stat, 'max'); S.s = 8; api.save(); A.sfx && A.sfx('win'); }, lair());
  const pip = () => { if (S.s == 0) { s0(); return true; } return false; };
  const things = L => { const s = S.s;
    if (s == 1) { const a = guide(); L.push({x:a.x, y:a.y, n:'❕ ' + cfg.who[0], f:s1}); }
    if (s == 2) for (let i = 0; i < 3; i++) { if (S.ob[i]) continue; const a = obj(i); L.push({x:a.x, y:a.y, n:cfg.objName, f:() => take(i)}); }
    if (s == 3) { const a = camp(); L.push({x:a.x, y:a.y, n:'❕ ' + cfg.who[0], f:s3}); }
    if (s == 4) { const a = start(); L.push({x:a.x, y:a.y, n:'❕ ' + cfg.goName, f:go}); }
    if (s == 6) { const a = town(); L.push({x:a.x, y:a.y, n:'❕ Decide', f:choose}); } };
  const woke = {};
  const tick = dt => { const s = S.s; if (s == 5 && !R) S.s = 4;   // a reload mid-run puts you back at the start
    if (s == 2) for (let i = 0; i < 3; i++) { if (S.ob[i] || woke[i]) continue; const a = obj(i); if (Math.hypot(p.x - a.x, p.y - a.y) < 7*TS) { woke[i] = 1; for (let k = 0; k < 2 + i; k++) C.spawn(cfg.guard[k % cfg.guard.length], a.x + Math.cos(k*2.2)*6*TS, a.y + Math.sin(k*2.2)*6*TS); C.say(cfg.guardSay, 2.4); } }
    if (S.s != 5 || !R) return; R.t += dt;
    { const nx = p.x + p.vx*BOOST*dt, ny = p.y + p.vy*BOOST*dt, tx = Math.floor(nx/TS), ty = Math.floor(ny/TS); if (C.open(tx, ty) && !erased(tx, ty)) { p.x = nx; p.y = ny; } }   // the ride: faster than on foot, on clear ground
    if (RN.loop) { const LP = RN.loop, s0q = start(), again = learn => { if (learn) S.lk = Math.max(S.lk | 0, Math.min(NP, R.i + 1)); R = {t:0, i:0}; p.x = s0q.x; p.y = s0q.y + 40; api.save(); A.sfx && A.sfx('bad'); C.say((learn ? LP.wrong : LP.late) + ' ' + ((S.lk | 0) ? 'You are sure of the first ' + S.lk + ' now: they are numbered.' : ''), 5.5); };
      if (R.t > LP.hour) { again(false); return; }
      for (let j = 0; j < NP; j++) { const q = post(j), at = LP.order.indexOf(j); if (at < R.i || Math.hypot(p.x - q.x, p.y - q.y) >= 58) continue; if (at == R.i) { R.i++; S.lk = Math.max(S.lk | 0, R.i); A.sfx && A.sfx('coin'); if (R.i >= NP) { won(); return; } C.say(RN.mark + ' ' + R.i + ' of ' + NP, 1.6); } else again(true); break; }
      return; }   /* run.loop: the markers must be touched in a hidden ORDER; a wrong one (or the hour running out) starts the hour again, and each mistake teaches you one more */
    const s0p = start(), a = post(R.i); if (Math.hypot(p.x - a.x, p.y - a.y) < 58) { R.i++; A.sfx && A.sfx('coin'); if (R.i >= NP) { won(); return; } if (RN.chaser) R.hold = RN.chaser.hold || 1.5; C.say(RN.mark + ' ' + R.i + ' of ' + NP + (RN.ahead || ISL.includes(R.i) ? ' · ' + RN.cut : ''), 1.6); }
    if (RN.chaser) { if (R.cx == null) { R.cx = s0p.x; R.cy = s0p.y - 7*TS; R.hold = 0; } R.hold = Math.max(0, R.hold - dt); if (R.t > HEAD && R.hold <= 0) { const dx = p.x - R.cx, dy = p.y - R.cy, d = Math.hypot(dx, dy) || 1, v = RN.chaser.speed*dt; R.cx += dx/d*v; R.cy += dy/d*v; }   /* run.chaser: something follows YOU (it passes through walls); a marker holds it still for a moment */
      if (R.t > HEAD && Math.hypot(p.x - R.cx, p.y - R.cy) < 34) { R = null; S.s = 4; p.x = s0p.x; p.y = s0p.y + 40; C.say(RN.caught, 5); A.sfx && A.sfx('bad'); return; } }
    if (Math.hypot(p.x - s0p.x, p.y - s0p.y) < front() - 24) { R = null; S.s = 4; p.x = s0p.x; p.y = s0p.y + 40; C.say(RN.caught, 5); A.sfx && A.sfx('bad'); } };
  const target = () => { const s = S.s, T = a => ({x:a.x, y:a.y, n:'📜'}); if (s == 0) return T(C.pipAt()); if (s == 1) return T(guide()); if (s == 2) { for (let i = 0; i < 3; i++) if (!S.ob[i]) return T(obj(i)); } if (s == 3) return T(camp()); if (s == 4) return T(start()); if (s == 5 && R) { if (RN.loop) return R.i < (S.lk | 0) ? T(post(RN.loop.order[R.i])) : null; return T(post(R.i)); } if (s == 6) return T(town()); if (s == 7) return T(lair()); return null; };
  const prop = (g, k, box, x, y, d) => { if (A.HS && A.HS.prop) A.HS.prop(g, k, box, x, y, d); else { g.save(); g.translate(x, y); d(g); g.restore(); } };
  const ringArt = (g, q, t) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) == 2) { g.fillStyle = '#fbf7ec'; g.fillRect((q.tx + dx)*TS - .5, (q.ty + dy)*TS - .5, TS + 1, TS + 1); if (window.Arcade.snowUmArt) window.Arcade.snowUmArt.blank(g, t, q.tx + dx, q.ty + dy, TS, (ax, ay) => Math.max(Math.abs(ax - q.tx), Math.abs(ay - q.ty)) == 2); } g.strokeStyle = 'rgba(58,42,26,' + (.4 + .2*Math.sin(t*5)) + ')'; g.lineWidth = 1.5; g.setLineDash([7, 5, 2, 5]); g.strokeRect((q.tx - 2)*TS, (q.ty - 2)*TS, 5*TS, 5*TS); g.strokeRect((q.tx - 1)*TS, (q.ty - 1)*TS, 3*TS, 3*TS); g.setLineDash([]); };
  const AR = cfg.art, drawWorld = (g, t) => { const s = S.s;
    if (s == 1) { const a = guide(); if (C.onScreen(a.x, a.y, 160)) { AR.ride(g, a.x + 60, a.y + 4, 1, 0); C.kid(a.x, a.y, cfg.col); } }
    if (s == 3) { const a = camp(); if (C.onScreen(a.x, a.y, 80)) C.kid(a.x, a.y, cfg.col); }
    if (s == 6) { const a = town(); if (C.onScreen(a.x, a.y, 160)) { AR.ride(g, a.x + 64, a.y + 6, 1, 0); C.kid(a.x - 34, a.y, cfg.col); C.kid(a.x + 26, a.y - 22, cfg.col2 || '#8a7a5a'); } }
    if (s == 2) for (let i = 0; i < 3; i++) { const q = obj(i); if (!C.onScreen(q.x, q.y, 4*TS)) continue; if (cfg.ring && !S.ob[i]) ringArt(g, q, t); prop(g, 'um' + cfg.id + ':obj', AR.objBox, q.x, q.y, AR.obj); if (!S.ob[i]) { g.fillStyle = 'rgba(159,232,255,' + (.3 + .25*Math.sin(t*4 + i)) + ')'; g.beginPath(); g.arc(q.x, q.y - 16, 8, 0, TAU); g.fill(); } }
    if (s == 4 || s == 5) { const a = start(); if (s == 4 && C.onScreen(a.x, a.y, 160)) { AR.ride(g, a.x, a.y + 4, 1, 0); C.kid(a.x - 44, a.y - 6, cfg.col); }
      for (let i = 0; i < NP; i++) { const q = post(i); if (!C.onScreen(q.x, q.y, 4*TS)) continue; if (ISL.includes(i) || (RN.ahead && R && R.i == i)) ringArt(g, q, t); prop(g, 'um' + cfg.id + ':post', AR.postBox, q.x, q.y, AR.post); if (RN.loop) { const at = RN.loop.order.indexOf(i), known = at < (S.lk | 0), done = R && at < R.i; if (known) { g.font = '800 15px ' + (A.font || 'sans-serif'); g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#221E1F'; g.strokeText(String(at + 1), q.x, q.y - 46); g.fillStyle = done ? '#7fe08a' : '#F9BF01'; g.fillText(String(at + 1), q.x, q.y - 46); g.textAlign = 'left'; } if (R && at == R.i && known) { g.strokeStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*6)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, 30 + Math.sin(t*5)*3, 0, TAU); g.stroke(); } } else if (R && R.i == i) { g.strokeStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*6)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, 30 + Math.sin(t*5)*3, 0, TAU); g.stroke(); } }
      if (R) { const fr = front(); if (fr > 0) AR.front(g, a, fr, t); if (AR.dark) { const gr = g.createRadialGradient(p.x, p.y, 110, p.x, p.y, 340); gr.addColorStop(0, 'rgba(8,8,14,0)'); gr.addColorStop(1, 'rgba(8,8,14,.9)'); g.fillStyle = gr; g.fillRect(p.x - 1300, p.y - 900, 2600, 1800); }   /* art.dark: the run happens by lamplight */ if (RN.chaser && R.cx != null && AR.chaser) AR.chaser(g, R.cx, R.cy, t, R.t > HEAD && R.hold <= 0); AR.ride(g, p.x, p.y - 2, p.vx < -10 ? -1 : 1, t); } } };
  const CP = cfg.chapters || 6;
  return {id:cfg.id, n:cfg.n, boss:{k:cfg.boss.k, quillPhase:cfg.boss.quillPhase, at:() => lair(), draw:cfg.boss.draw, def:cfg.boss.def},
    bossReady:() => S.s == 7, bossDown:() => bossEnd(), done:() => S.s >= 8, busy:() => !!R, goal, hud, target, things, tick, drawWorld, erased, pip, wantsPip:() => S.s == 0, mood:() => (S.s == 2 || S.s == 5) ? cfg.mood : null,
    progress:() => S.s >= 8 ? 'Done' : 'In progress · chapter ' + [1, 2, 3, 3, 4, 4, 5, 6][S.s] + ' of ' + CP, recap:() => S.s >= 7 ? cfg.recap.end(U.ch[cfg.id]) : S.s >= 1 ? cfg.recap.mid : '',
    adm:{order:() => RN.loop ? RN.loop.order.slice() : null, chase:(dx, dy) => { if (R) { R.cx = p.x + (dx || 0); R.cy = p.y + (dy || 0); R.hold = 0; } return R && [R.cx, R.cy]; }, state:() => ({...S, run:R && {t:R.t, i:R.i, front:front(), cx:R.cx, cy:R.cy, hold:R.hold}, goal:goal(), hud:hud()}), step:n => { S.s = n | 0; R = null; return S.s; }, lair:() => lair(), pts:() => ({guide:guide(), objs:[0, 1, 2].map(obj), camp:camp(), start:start(), town:town(), posts:[...Array(NP).keys()].map(post)}), erased:(x, y) => erased(x, y), go:() => { go(); return R; }, time:n => { if (R) R.t = n; return R; }}}; });
})();
