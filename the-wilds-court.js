// THE WILDS · THE CROOKED COURT (the-wilds-court.js, 30h). Jonah's brief Part 2, world 4 of 4: "REALLY BAD CHESS".
// Built overnight Dec 10 while he slept: every name, rule and number is a proposal (MORNING-REPORT question 213).
// Lowhaven's chess club met in the courthouse every evening. They are still at it, and the pieces have opinions.
// A 6x6 board in the shell's own-screen panel. You are white (bottom). Take their king to win (no check rules: a king that is taken is taken).
// Each board has rule cards for its nonsense. Everything is fixed and readable, nothing is random except the opponent's tie-breaks: you can plan around all of it.
// Boss: the Judge, three rulings (phases), each with its own goal. No new keys: arrows + E (or taps) pick and move, C goes back. Nothing here touches your hearts.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, AREAS = W.AREAS, TAU = Math.PI*2; if (!AREAS || !AREAS.crossing) return;
  const SZ = 6, CS = 32, BX = 40, BY = 36, VAL = {P:1, N:3, B:3, R:5, Q:9, K:100}, NAME = {P:'pawn', N:'knight', B:'bishop', R:'rook', Q:'queen', K:'king'};
  const N = {think:.7, reward:{pawns:40, king:60}, judge:{cin:200, xp:600, p2need:3, swapEvery:3}};
  const BOARDS = {
    pawns:{n:'The Stubborn Pawns', rules:{feud:1}, back:['R', 'N', 'Q', 'K', 'N', 'R'], gerald:2, doris:3,
      cards:['GERALD (your pawn, gold collar) thinks he is a queen. He moves one square, any way.', 'DORIS (their pawn, red scarf) thinks she is a horse. She jumps like a knight, but only forwards.', 'The rooks are not speaking. A rook will not move along a line its partner is on.', 'Take their king to win.']},
    king:{n:'The Runaway King', rules:{run:1, swap:1, tired:1}, back:['R', 'B', 'Q', 'K', 'B', 'R'], backB:['R', 'B', 'N', 'K', 'B', 'R'],
      cards:['Their king runs off. When he is threatened he runs up to two squares, and that is his whole move.', 'The bishops swap places every third turn. They prefer each other\'s squares. They glow the turn before.', 'Knights get tired. A knight that moved sits out its side\'s next turn.', 'Take their king to win.']},
    judge:{n:'The Judge\'s Bench', rules:{feud:1}, back:['R', 'N', 'Q', 'K', 'B', 'R'], gerald:1, boss:1,
      cards:['RULING ONE: Opening statements. Take their queen and the Judge moves on.', 'Gerald is back, and the rooks are still not speaking.', '', 'Take their king to win.']}};
  const PH = [null, {n:'Opening statements', rules:{feud:1}, goal:'Take their queen.'},
    {n:'Recess', rules:{feud:1, run:1, gavel:1}, goal:'Take 3 pieces. A different kind of piece than your last capture counts double.', cards:['RULING TWO: Recess. Their king runs off when threatened.', 'The Judge marks one square with the gavel (gold ring). After their next move, whoever stands there is removed from court. Kings are never marked.', 'Take 3 pieces. A capture by a different kind of piece than your last one counts double.', '']},
    {n:'Verdict', rules:{swap:1, tired:1}, goal:'Take their king.', cards:['RULING THREE: the Verdict. The bishops swap every third turn.', 'Knights get tired after they move.', 'The rooks have made up.', 'Take their king to win the case.']}];
  // ---- the places ----
  const seen = (S, a) => !!(S.cc && S.cc.seen && S.cc.seen[a]);
  const won = (S, b) => !!(S.cc && S.cc.won && S.cc.won[b]);
  AREAS.court1 = {n:'The Crooked Court', view:'top', w:900, h:500, tune:'wilds_court', sky:['#5a4a42', '#7a6a5a'], noTier:1, mapIf:S => seen(S, 'court1'),
    gates:[{id:'west', x:24, y:250, to:['crossing', 'court'], label:'The Sunken Crossing'}, {id:'east', x:876, y:250, to:null, label:"The Judge's Bench", shut:'The usher shakes his head. Win both tables first.'}],
    fires:[{id:'court1a', x:90, y:250}], spawn:{x:60, y:250}, solids:[[200, 80, 500, 24], [200, 396, 500, 24]],
    people:[{id:'ctable1', look:'chess', x:340, y:250}, {id:'ctable2', look:'chess', x:600, y:250}], foes:[]};
  AREAS.court2 = {n:"The Judge's Bench", view:'top', w:700, h:460, tune:'wilds_court', sky:['#4a3a34', '#6a5a4c'], noTier:1, mapIf:S => seen(S, 'court2'),
    gates:[{id:'west', x:24, y:230, to:['court1', 'east'], label:'The Crooked Court'}, {id:'home', x:650, y:60, door:1, to:['crossing', 'court'], label:'The Sunken Crossing'}],
    fires:[{id:'court2a', x:80, y:230}], spawn:{x:60, y:230}, solids:[[420, 140, 120, 30]], people:[{id:'bench', look:'judge', x:480, y:220}], foes:[]};
  const door = AREAS.crossing.gates.find(q => q.id == 'court'); if (door) { door.to = ['court1', 'west']; delete door.shut; }
  if (W.ROUTE) for (const a of ['court1', 'court2']) if (!W.ROUTE.includes(a)) W.ROUTE.push(a);
  AREAS.court1.tick = AREAS.court2.tick = (dt, C) => { const S = C.S, id = Object.keys(AREAS).find(k => AREAS[k] === C.A); S.cc = S.cc || {}; S.cc.seen = S.cc.seen || {}; S.cc.won = S.cc.won || {}; if (!S.cc.seen[id]) { S.cc.seen[id] = 1; W.sh.save(); }
    if (id == 'court1') AREAS.court1.gates[1].to = won(S, 'pawns') && won(S, 'king') ? ['court2', 'west'] : null; };
  // ---- the game ----
  let G = null;
  const inB = (r, c) => r >= 0 && r < SZ && c >= 0 && c < SZ;
  const fwd = s => s == 'w' ? -1 : 1;
  const opp = s => s == 'w' ? 'b' : 'w';
  const clone = b => b.map(row => row.map(p => p ? Object.assign({}, p) : null));
  const setup = def => { const b = []; for (let r = 0; r < SZ; r++) b.push(new Array(SZ).fill(null)); let id = 0;
    (def.backB || def.back).forEach((t, c) => b[0][c] = {s:'b', t, id:id++}); for (let c = 0; c < SZ; c++) b[1][c] = {s:'b', t:'P', id:id++};
    def.back.forEach((t, c) => b[5][c] = {s:'w', t, id:id++}); for (let c = 0; c < SZ; c++) b[4][c] = {s:'w', t:'P', id:id++};
    if (def.gerald != null) b[4][def.gerald].gerald = 1; if (def.doris != null) b[1][def.doris].doris = 1; return b; };
  const find = (b, s, t) => { for (let r = 0; r < SZ; r++) for (let c = 0; c < SZ; c++) { const p = b[r][c]; if (p && p.s == s && p.t == t) return [r, c]; } return null; };
  // every move a side can make, with the board's nonsense
  const moves = (b, s, st, why) => { const out = [], R = st.rules;
    for (let r = 0; r < SZ; r++) for (let c = 0; c < SZ; c++) { const p = b[r][c]; if (!p || p.s != s) continue;
      if (R.tired && p.t == 'N' && p.tiredUntil === st.turn) { if (why) why.push([r, c, 'tired']); continue; }
      const add = (r2, c2, mustCap, noCap) => { if (!inB(r2, c2)) return false; const q = b[r2][c2]; if (q && q.s == s) return false; if (mustCap && !q) return false; if (noCap && q) return false; out.push({fr:r, fc:c, tr:r2, tc:c2}); return !q; };
      const slide = dirs => { for (const [dr, dc] of dirs) { let r2 = r + dr, c2 = c + dc; while (add(r2, c2)) { r2 += dr; c2 += dc; } } };
      const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      if (p.t == 'K' || p.gerald) { for (const [dr, dc] of D8) add(r + dr, c + dc); continue; }
      if (p.t == 'Q') slide(D8);
      else if (p.t == 'B') slide(D8.slice(4));
      else if (p.t == 'R') { let dirs = D8.slice(0, 4); if (R.feud) { let other = null; for (let r2 = 0; r2 < SZ; r2++) for (let c2 = 0; c2 < SZ; c2++) { const q = b[r2][c2]; if (q && q.s == s && q.t == 'R' && q !== p) other = [r2, c2]; }
          if (other) { if (other[0] == r) dirs = dirs.filter(d => d[1] == 0); if (other[1] == c) dirs = dirs.filter(d => d[0] == 0); if (why && dirs.length < 4) why.push([r, c, 'feud']); } } slide(dirs); }
      else if (p.t == 'N' || p.doris) { for (const [dr, dc] of [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]]) { if (p.doris && Math.sign(dr) != fwd(s)) continue; add(r + dr, c + dc); } }
      else if (p.t == 'P') { add(r + fwd(s), c, false, true); add(r + fwd(s), c - 1, true); add(r + fwd(s), c + 1, true); } }
    return out; };
  const attacked = (b, r, c, bySide, st) => moves(b, bySide, Object.assign({}, st, {turn:-99}), null).some(m => m.tr == r && m.tc == c);
  // their king runs: when threatened, up to two squares (straight or diagonal), and only that
  const runs = (b, st) => { const k = find(b, 'b', 'K'); if (!k || !st.rules.run || !attacked(b, k[0], k[1], 'w', st)) return null; const out = [];
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let n = 1; n <= 2; n++) { const r2 = k[0] + dr*n, c2 = k[1] + dc*n; if (!inB(r2, c2)) break; const q = b[r2][c2]; if (q && q.s == 'b') break; out.push({fr:k[0], fc:k[1], tr:r2, tc:c2}); if (q) break; } return out; };
  const apply = (b, m, st) => { const p = b[m.fr][m.fc], cap = b[m.tr][m.tc]; b[m.tr][m.tc] = p; b[m.fr][m.fc] = null; if (p.t == 'N') p.tiredUntil = st.turn + 1;
    let promo = false; if (p.t == 'P' && !p.gerald && (m.tr == 0 || m.tr == SZ - 1)) { p.t = 'Q'; promo = true; } return {cap, promo}; };
  // the other side thinks one move ahead: take what is worth most, keep what it has, prefer the middle
  const pick = (b, st) => { let list = runs(b, st); const fleeing = !!list; if (!list) list = moves(b, 'b', st);
    if (!list.length) return null; let best = null, bs = -1e9;
    list.forEach((m, i) => { const b2 = clone(b), p = b2[m.fr][m.fc], cap = b2[m.tr][m.tc]; let s = cap ? VAL[cap.t]*10 : 0; if (cap && cap.t == 'K') s += 10000; b2[m.tr][m.tc] = p; b2[m.fr][m.fc] = null;
      if (attacked(b2, m.tr, m.tc, 'w', st)) s -= VAL[p.t]*8; const k = find(b2, 'b', 'K'); if (k && attacked(b2, k[0], k[1], 'w', st)) s -= fleeing ? 400 : 300;
      s += (2.5 - Math.abs(m.tc - 2.5))*.3 + (p.t == 'P' ? .4 : 0) + ((st.seed*31 + i*17) % 7)*.01; if (s > bs) { bs = s; best = m; } });
    return best; };
  // ---- a board's life ----
  const snap = () => JSON.stringify({b:G.b, st:G.st});
  const open = (id, C) => { const def = BOARDS[id]; G = {id, def, b:setup(def), st:{turn:0, rules:Object.assign({}, def.rules), seed:7}, sel:null, cur:{r:4, c:2}, wait:0, msg:'', msgT:0, over:'', last:null, ph:def.boss && !(C.S.seen && C.S.seen.judge) ? 1 : 0, caps:0, lastCap:'', gavel:null, gavelRest:0, swapGlow:false, judgeUp:0};
    if (G.ph) G.st.rules = Object.assign({}, PH[1].rules); G.save = snap(); W.sh.openP({k:'ext', tick, draw, press, tap}); };
  const say = (t, s) => { G.msg = t; G.msgT = s || 3; };
  const snd = (f, d) => { try { window.Arcade && Arcade.tone && Arcade.tone(f, d || .06); } catch (e) {} };
  const cards = () => G.ph ? (G.ph == 1 ? G.def.cards : PH[G.ph].cards) : G.def.cards;
  const quip = k => ({feud:'"Not along HIS line." The rook folds its arms.', tired:'"I have only just sat down," says the knight.'})[k];
  const choose = (r, c) => { if (G.over || G.wait > 0 || G.judgeUp > 0) return; const p = G.b[r][c];
    if (p && p.s == 'w') { const why = [], ms = moves(G.b, 'w', G.st, why).filter(m => m.fr == r && m.fc == c); G.sel = {r, c, ms}; if (!ms.length) { const w = why.find(q => q[0] == r && q[1] == c); say(w ? quip(w[2]) : 'That piece has nowhere to go.', 3); } else if (p.gerald) say('"Make way for the queen," says Gerald, moving one square.', 2); snd(500, .03); return; }
    if (!G.sel) return; const m = G.sel.ms.find(q => q.tr == r && q.tc == c); if (!m) { G.sel = null; return; } play(m); };
  const play = m => { const mover = G.b[m.fr][m.fc].t, res = apply(G.b, m, G.st); G.sel = null; G.last = m; snd(420, .05);
    if (res.promo) say('The pawn reaches the end and becomes a queen. She has always wanted this.', 3);
    if (res.cap) { if (res.cap.t == 'K') return finish('won'); onCapture(res.cap, mover); if (G.over || G.judgeUp > 0) return; }
    G.wait = N.think; };
  const onCapture = (cap, by) => { if (!G.ph) return;
    if (G.ph == 1 && cap.t == 'Q') return ruling(2);
    if (G.ph == 2) { const n = G.lastCap && by != G.lastCap ? 2 : 1; G.caps += n; G.lastCap = by; say(n == 2 ? 'A different piece! That counts double. (' + Math.min(G.caps, N.judge.p2need) + ' of ' + N.judge.p2need + ')' : 'Noted. (' + Math.min(G.caps, N.judge.p2need) + ' of ' + N.judge.p2need + ')', 2.5); if (G.caps >= N.judge.p2need) ruling(3); } };
  const ruling = n => { G.ph = n; G.st.rules = Object.assign({}, PH[n].rules); G.gavel = null; G.caps = 0; G.lastCap = ''; G.judgeUp = 2; G.wait = 0; snd(200, .3); say('The Judge raises the gavel: ' + PH[n].n.toUpperCase() + '. ' + PH[n].goal, 4); G.pendingSave = 1; };
  const aiMove = () => { const m = pick(G.b, G.st); if (!m) return finish('won', 'They have no move left. The club concedes.');
    const fleeing = !!runs(G.b, G.st), res = apply(G.b, m, G.st); G.last = m; snd(320, .05); if (fleeing) say('Their king runs off. ' + (Math.abs(m.tr - m.fr) == 2 || Math.abs(m.tc - m.fc) == 2 ? 'Two squares.' : 'One square, with dignity.'), 2.5);
    if (res.cap && res.cap.t == 'K') return finish('lost'); if (res.cap) say('They take your ' + (res.cap.gerald ? 'Gerald' : NAME[res.cap.t]) + '.', 2);
    G.st.turn++;
    // the bishops swap every third turn
    if (G.st.rules.swap && G.st.turn % N.judge.swapEvery == 0) { for (const s of ['w', 'b']) { const bs = []; for (let r = 0; r < SZ; r++) for (let c = 0; c < SZ; c++) { const p = G.b[r][c]; if (p && p.s == s && p.t == 'B') bs.push([r, c]); } if (bs.length == 2) { const [a, b2] = bs, t = G.b[a[0]][a[1]]; G.b[a[0]][a[1]] = G.b[b2[0]][b2[1]]; G.b[b2[0]][b2[1]] = t; } } say('The bishops swap places. They prefer each other\'s squares.', 2.5); }
    // the gavel: whoever stands on the marked square after their move is removed; then one turn's rest
    if (G.st.rules.gavel) { if (G.gavel) { const [r, c] = G.gavel, p = G.b[r][c]; if (p && p.t != 'K') { G.b[r][c] = null; say('BANG. The ' + (p.s == 'w' ? 'your ' : 'their ') + NAME[p.t] + ' is removed from court.', 3); snd(150, .2); } G.gavel = null; G.gavelRest = 1; }
      else if (G.gavelRest > 0) G.gavelRest--; else { const sq = []; for (let r = 0; r < SZ; r++) for (let c = 0; c < SZ; c++) { const p = G.b[r][c]; if (p && p.t != 'K') sq.push([r, c]); } if (sq.length) G.gavel = sq[(G.st.turn*7 + G.caps*3) % sq.length]; } }
    G.st.seed = (G.st.seed*48271) % 2147483647; };
  const finish = (how, text) => { G.over = how; G.wait = 0; const S = W.sh.S();
    if (how == 'lost') { say('They take your king. Nothing is lost: press E to set the board back and try again.', 99); snd(120, .3); return; }
    S.cc.won[G.id] = S.cc.won[G.id] || 0; const first = !S.cc.won[G.id]; S.cc.won[G.id] = 1;
    if (G.id == 'judge' && G.ph) { S.seen = S.seen || {}; const firstJ = !S.seen.judge; S.seen.judge = 1; if (firstJ) { try { const d = W.play.dbg(); d.gain(N.judge.xp, N.judge.cin, d.P.x, d.P.y); } catch (e) {} } W.sh.save(); G.judgeEnd = 1; say('The Judge bangs the gavel one last time.', 99); return; }
    if (first && N.reward[G.id]) S.cin += N.reward[G.id]; W.sh.save(); snd(700, .3); say((text || 'You take their king.') + (first && N.reward[G.id] ? ' +' + N.reward[G.id] + ' cinders.' : ''), 99); };
  const tick = dt => { if (!G) return; G.msgT -= dt;
    if (G.judgeUp > 0) { G.judgeUp -= dt; if (G.judgeUp <= 0) { G.judgeUp = 0; G.save = snap(); G.wait = N.think; } return; }   // the ruling is read out (2 s) before play goes on
    if (G.wait > 0 && !G.over) { G.wait -= dt; if (G.wait <= 0) aiMove(); } };
  const reset = () => { const o = JSON.parse(G.save); G.b = o.b; G.st = o.st; G.over = ''; G.sel = null; G.last = null; G.msgT = 0; G.gavel = null; G.gavelRest = 0; G.caps = 0; G.lastCap = ''; };
  const close = () => { const end = G && G.judgeEnd; G = null; W.sh.closeP(); if (end) setTimeout(() => W.sh.lines('The Judge', ['Order. Order.', 'This court has sat every evening since the water came. Nobody ever finished a game.', 'You have. The case is closed.', 'The club is dismissed. Go home, all of you. Mind the stairs.']), 0); };
  const press = c => { if (!G) return; const cur = G.cur;
    if (c == 'me' || c == 'map') return close();
    if (G.over) { if (c == 'use' || c == 'jump' || c == 'hit') { if (G.over == 'lost') reset(); else close(); } return; }
    if (c == 'left') cur.c = Math.max(0, cur.c - 1); if (c == 'right') cur.c = Math.min(SZ - 1, cur.c + 1); if (c == 'up') cur.r = Math.max(0, cur.r - 1); if (c == 'down') cur.r = Math.min(SZ - 1, cur.r + 1);
    if (c == 'use' || c == 'jump' || c == 'hit') choose(cur.r, cur.c); };
  const tap = (x, y) => { if (!G) return; const c = Math.floor((x - BX)/CS), r = Math.floor((y - BY)/CS); if (!inB(r, c)) return; G.cur = {r, c}; if (G.over) return; choose(r, c); };
  // ---- drawing ----
  const art = W.art, F = () => W.sh.FONT;
  const piece = (g, p, x, y, t, glow) => { const w = p.s == 'w', fill = w ? '#efe6d6' : '#2e2622', line = w ? '#1d1a18' : '#b9a88e'; g.save(); g.translate(x, y); g.lineWidth = 1.5; g.strokeStyle = line; g.fillStyle = fill;
    if (glow) { g.fillStyle = 'rgba(242,200,75,' + (.35 + .25*Math.sin(t*8)) + ')'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.fillStyle = fill; }
    g.beginPath(); g.ellipse(0, 10, 10, 3.5, 0, 0, TAU); g.fill(); g.stroke();   // the base
    const T = p.t; g.beginPath();
    if (T == 'P') { g.moveTo(-5, 9); g.lineTo(-3, 0); g.lineTo(3, 0); g.lineTo(5, 9); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -3, 4, 0, TAU); }
    else if (T == 'R') { g.rect(-6, -6, 12, 15); g.fill(); g.stroke(); g.beginPath(); for (let i = -6; i < 6; i += 4) g.rect(i, -10, 3, 4); }
    else if (T == 'B') { g.moveTo(-6, 9); g.quadraticCurveTo(-7, -4, 0, -11); g.quadraticCurveTo(7, -4, 6, 9); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-2, -5); g.lineTo(3, -1); }
    else if (T == 'N') { g.moveTo(-6, 9); g.lineTo(-5, -2); g.lineTo(-1, -10); g.lineTo(6, -5); g.lineTo(5, -1); g.lineTo(0, -1); g.lineTo(4, 9); g.closePath(); }
    else if (T == 'Q') { g.moveTo(-7, 9); g.lineTo(-8, -6); g.lineTo(-4, 0); g.lineTo(0, -9); g.lineTo(4, 0); g.lineTo(8, -6); g.lineTo(7, 9); g.closePath(); }
    else if (T == 'K') { g.moveTo(-7, 9); g.lineTo(-6, -4); g.lineTo(6, -4); g.lineTo(7, 9); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.rect(-1.5, -13, 3, 9); g.rect(-4.5, -10, 9, 3); }
    g.fill(); g.stroke();
    if (p.gerald) { g.fillStyle = '#f2c84b'; g.fillRect(-5, 1, 10, 3); }   // Gerald's collar
    if (p.doris) { g.fillStyle = '#c8553a'; g.fillRect(-5, 1, 10, 3); }   // Doris's scarf
    if (p.t == 'N' && G.st.rules.tired && p.tiredUntil === G.st.turn) { g.fillStyle = line; g.font = '700 7px ' + F(); g.textAlign = 'center'; g.fillText('z', 9, -9); }
    g.restore(); };
  const judge = (g, x, y, t, up) => { g.save(); g.translate(x, y); art.pen(g); art.box(g, -16, -6, 32, 24, '#5a3a2a'); g.fillStyle = '#1d1a18'; g.beginPath(); g.moveTo(-10, -6); g.lineTo(-8, -28); g.lineTo(8, -28); g.lineTo(10, -6); g.fill();
    art.box(g, -5, -38, 10, 10, '#e0c8a8'); g.fillStyle = '#efe6d6'; for (let i = -1; i <= 1; i += 2) { g.beginPath(); g.ellipse(i*6, -34, 3, 6, 0, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#1d1a18'; g.fillRect(-3, -35, 2, 2); g.fillRect(1.5, -35, 2, 2);
    g.save(); g.translate(8, -20); g.rotate(up ? -2.2 : -.3); art.box(g, -1, 0, 2, 12, '#5a4c40'); art.box(g, -4, 11, 8, 5, '#7a5a3a'); g.restore(); g.restore(); };
  const draw = (g, t) => { if (!G) return; const B = W.sh.B; g.fillStyle = '#241c18'; g.fillRect(0, 0, 480, 270);
    g.textAlign = 'left'; g.font = '800 11px ' + F(); g.fillStyle = '#f2c84b'; g.fillText(G.def.n.toUpperCase(), 10, 22); g.font = '700 8px ' + F(); g.fillStyle = '#efe6d6';
    g.fillText(G.over ? '' : G.judgeUp > 0 ? 'The Judge is speaking...' : G.wait > 0 ? 'They are thinking...' : 'Your move', 200, 22); if (G.ph) g.fillText('Ruling ' + G.ph + ' of 3: ' + PH[G.ph].n, 290, 22);
    const glowB = G.st.rules.swap && (G.st.turn + 1) % N.judge.swapEvery == 0;
    for (let r = 0; r < SZ; r++) for (let c = 0; c < SZ; c++) { const x = BX + c*CS, y = BY + r*CS; g.fillStyle = (r + c) % 2 ? '#6a5040' : '#c8b090'; g.fillRect(x, y, CS, CS); }
    if (G.last) { g.fillStyle = 'rgba(242,200,75,.25)'; for (const [r, c] of [[G.last.fr, G.last.fc], [G.last.tr, G.last.tc]]) g.fillRect(BX + c*CS, BY + r*CS, CS, CS); }
    if (G.gavel) { const [r, c] = G.gavel; g.strokeStyle = '#f2c84b'; g.lineWidth = 3; g.beginPath(); g.arc(BX + c*CS + CS/2, BY + r*CS + CS/2, 14 + Math.sin(t*6)*1.5, 0, TAU); g.stroke(); }
    if (G.sel) { g.strokeStyle = '#f2c84b'; g.lineWidth = 2; g.strokeRect(BX + G.sel.c*CS + 1, BY + G.sel.r*CS + 1, CS - 2, CS - 2); g.fillStyle = 'rgba(242,200,75,.6)'; for (const m of G.sel.ms) { g.beginPath(); g.arc(BX + m.tc*CS + CS/2, BY + m.tr*CS + CS/2, G.b[m.tr][m.tc] ? 13 : 4, 0, TAU); G.b[m.tr][m.tc] ? (g.strokeStyle = 'rgba(242,200,75,.9)', g.stroke()) : g.fill(); } }
    for (let r = 0; r < SZ; r++) for (let c = 0; c < SZ; c++) { const p = G.b[r][c]; if (p) piece(g, p, BX + c*CS + CS/2, BY + r*CS + CS/2 + 1, t, glowB && p.t == 'B'); }
    g.strokeStyle = '#efe6d6'; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(BX + G.cur.c*CS + 3, BY + G.cur.r*CS + 3, CS - 6, CS - 6); g.setLineDash([]);
    g.strokeStyle = '#1d1a18'; g.lineWidth = 2; g.strokeRect(BX, BY, SZ*CS, SZ*CS);
    // the rule cards
    const cx0 = BX + SZ*CS + 14; cards().forEach((txt, i) => { if (!txt) return; const y = 36 + i*46; g.fillStyle = '#e8dcc4'; g.fillRect(cx0, y, 230, 42); g.strokeStyle = '#1d1a18'; g.lineWidth = 1; g.strokeRect(cx0, y, 230, 42); g.fillStyle = '#1d1a18'; g.font = '700 8px ' + F(); wrap(g, txt, cx0 + 6, y + 12, 218); });
    if (glowB) { g.fillStyle = '#f2c84b'; g.font = '700 8px ' + F(); g.fillText('The bishops are glowing: they swap after their move.', cx0, 230); }
    if (G.ph) judge(g, 452, 258, t, G.judgeUp > 0 || !!G.gavel);
    B(10, 240, 90, 22, G.over == 'lost' ? 'Try again' : G.over ? 'Done' : 'Back (C)', () => { if (!G) return; if (G.over == 'lost') reset(); else close(); }, {f:'700 8px ', bg:G.over ? '#f2c84b' : undefined});
    if (G.msgT > 0) { g.font = '700 8px ' + F(); g.textAlign = 'center'; const w = Math.min(460, g.measureText(G.msg).width + 16); g.fillStyle = 'rgba(29,26,24,.92)'; g.fillRect(240 - w/2, 248, w, 16); g.fillStyle = '#f2c84b'; g.fillText(G.msg, 240, 259); g.textAlign = 'left'; } };
  const wrap = (g, txt, x, y, w) => { const ws = txt.split(' '); let line = '', yy = y; for (const q of ws) { const t2 = line ? line + ' ' + q : q; if (g.measureText(t2).width > w && line) { g.fillText(line, x, yy); line = q; yy += 9; } else line = t2; } g.fillText(line, x, yy); };
  // ---- the tables and the bench ----
  const tables = {ctable1:'pawns', ctable2:'king', bench:'judge'};
  const talk0 = W.story.talk; W.story.talk = id => { if (!tables[id]) return talk0(id); const S = W.sh.S(), b = tables[id], C = {S};
    const who = b == 'judge' ? 'The Judge' : b == 'pawns' ? 'Mr. Pell, club secretary' : 'Old Agnes, club champion';
    const text = b == 'judge' ? (S.seen && S.seen.judge ? 'The case is closed. You may play the board again, for the record.' : 'Order. You will play the club, under my rulings. They change as we go.') : b == 'pawns' ? 'Sit down. Gerald will want to play. He always does.' : 'You will want to take my king. Everyone does. He has other ideas.';
    W.sh.talk({who, text, choices:[{t:'Play', fn:() => setTimeout(() => open(b, C), 0)}, {t:'Not now', fn:() => {}}]}); };
  const person0 = art.person; art.person = (g, look, t, walk, a) => { if (look == 'chess') { art.pen(g); art.box(g, -14, -12, 28, 4, '#7a6248'); art.box(g, -12, -8, 3, 8, '#5a4c40'); art.box(g, 9, -8, 3, 8, '#5a4c40'); for (let i = 0; i < 4; i++) art.box(g, -12 + i*6, -15, 6, 3, i % 2 ? '#c8b090' : '#6a5040'); art.box(g, -2, -22, 4, 7, '#efe6d6'); return; }
    if (look == 'judge') { judge(g, 0, 0, t, false); return; } return person0(g, look, t, walk, a); };
  // ---- music: a crooked little waltz ----
  const M = window.WLMusic; if (M && M.addArea) M.addArea('wilds_court', {n:'The Crooked Court', bpm:108, lead:'square', arpW:'triangle', bassW:'triangle', arp:'waltz', bass:'waltz', drums:'', echo:.3, form:['A', 'B', 'A'],
    A:{ch:'Am E Am E Dm Am E Am', mel:'A4 . C5 E5 . . | G#4 . B4 E5 . . | A4 . C5 E5 . A5 | G#5 . . E5 . . | F5 . E5 D5 . . | C5 . B4 A4 . . | B4 . G#4 E4 . . | A4 . . - . .'},
    B:{ch:'C G Am E C G E E', mel:'E5 . G5 C6 . . | D5 . G5 B5 . . | C6 . B5 A5 . . | G#5 . . E5 . . | E5 . G5 C6 . . | D6 . C6 B5 . . | G#5 . B5 D6 . . | E6 . . - . .'}}, []);
  W.court = {BOARDS, PH, N, open:b => open(b, {S:W.sh.S()}), G:() => G, moves, runs, pick, attacked, setup, choose, tick, press, tap, BX, BY, CS, reset};
})();
