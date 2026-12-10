// THE WILDS · THE LANTERN FIELDS (the-wilds-fields.js, 30g). Jonah's brief Part 2, world 3 of 4: the STRATEGY world.
// Built overnight Dec 10 while he slept: every name, number and rule is a proposal (MORNING-REPORT question 212).
// You walk the fields like anywhere else; at a Field Table a board opens (the shell's 'ext' panel: its own tick, draw, press and tap).
// The board: a hearth on the left, the dark coming from the right. PLAN: spend oil on Lamps (light slows the dark and burns it), Barriers (the dark walks
// round them; you can never wall the hearth in) and Lamplighters (up to 3: they throw sparks). Then WATCH the round play, and adjust between rounds.
// Three rounds a board. If the hearth goes dark you simply try that round again, with what you had at its start. Nothing here touches your hearts.
// Boss: the Hush, a tall figure of smoke, three phases with three ways to stagger it (two lamps' light at once / sparks from three lamplighters / the hearth's Flare).
// No new keys: arrows move the cursor, F changes the tool, E places (or Flares while watching), Space starts the round, C goes back. Taps work on every cell and button.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, AREAS = W.AREAS, TAU = Math.PI*2; if (!AREAS || !AREAS.crossing) return;
  const COLS = 12, ROWS = 7, CS = 28, BX = 64, BY = 34, HEARTH = {c:0, r:3};
  const N = {cost:{lamp:3, wall:1, ally:4}, maxAlly:3, lampR:1.6, burn:2, slow:.5, spark:{every:1.2, range:2.6, dmg:3, sp:7, cap:6}, light:10, every:1.1,
    flare:{dmg:15, near:2.5, recharge:10}, hush:{hp:150, sp:.45, walk:3, tell:.8, breathe:2, hearth:3, orbCap:3, out:6, allyOut:5, stun:3}, reward:{rows:40, ford:60, hush:200}};
  const KIND = {shade:{hp:6, sp:.9, dmg:1, n:'Shade'}, gloom:{hp:16, sp:.55, dmg:2, n:'Gloom'}, flit:{hp:4, sp:1.5, dmg:1, fly:1, n:'Flit'}};
  const BOARDS = {
    rows:{n:'The Near Rows', water:[], oil:[12, 8, 8], waves:[['shade', 6], ['shade', 6, 'gloom', 2], ['shade', 8, 'gloom', 3, 'flit', 3]],
      rules:['The dark walks to the hearth.', 'Lamps slow it and burn it.', 'Barriers make it walk round.', 'Lamplighters throw sparks.']},
    ford:{n:'The Old Ford', water:[[5, 0], [6, 0], [5, 1], [6, 1], [5, 5], [6, 5], [5, 6], [6, 6]], oil:[12, 10, 10], waves:[['shade', 5, 'flit', 2], ['shade', 6, 'gloom', 3], ['shade', 8, 'gloom', 3, 'flit', 4]],
      rules:['Nothing walks or builds on water.', 'Flits fly over everything.', 'The ford in the middle', 'is where the walkers cross.']},
    hush:{n:'The Hearth Hill', water:[], oil:[16, 8, 8], waves:[['shade', 3], ['shade', 4, 'flit', 2], ['shade', 4, 'gloom', 2]], boss:1,
      rules:['The Hush walks to the hearth.', 'Light it with two lamps,', 'spark it from three sides,', 'Flare (E) when it comes close.']}};
  // ---- the places ----
  const seen = (S, a) => !!(S.lf && S.lf.seen && S.lf.seen[a]);
  const won = (S, b) => !!(S.lf && S.lf.won && S.lf.won[b]);
  AREAS.fields1 = {n:'The Lantern Fields', view:'top', w:900, h:500, tune:'wilds_fields', sky:['#5a6a4a', '#7a8a5a'], noTier:1, mapIf:S => seen(S, 'fields1'),
    gates:[{id:'west', x:24, y:250, to:['crossing', 'fields'], label:'The Sunken Crossing'}, {id:'east', x:876, y:250, to:null, label:'The Hearth Hill', shut:'The hill stays dark until both Field Tables are won.'}],
    fires:[{id:'fields1a', x:90, y:250}], spawn:{x:60, y:250}, solids:[[300, 120, 60, 30], [520, 330, 60, 30], [700, 120, 30, 60]],
    people:[{id:'table1', look:'table', x:330, y:260}, {id:'table2', look:'table', x:620, y:220}], foes:[]};
  AREAS.fields2 = {n:'The Hearth Hill', view:'top', w:700, h:460, tune:'wilds_fields', sky:['#4a5a3a', '#6a7a4a'], noTier:1, mapIf:S => seen(S, 'fields2'),
    gates:[{id:'west', x:24, y:230, to:['fields1', 'east'], label:'The Lantern Fields'}, {id:'home', x:650, y:60, door:1, to:['crossing', 'fields'], label:'The Sunken Crossing'}],
    fires:[{id:'fields2a', x:80, y:230}], spawn:{x:60, y:230}, solids:[[400, 80, 40, 40]], people:[{id:'table3', look:'table', x:360, y:240}], foes:[]};
  const door = AREAS.crossing.gates.find(q => q.id == 'fields'); if (door) { door.to = ['fields1', 'west']; delete door.shut; }
  if (W.ROUTE) for (const a of ['fields1', 'fields2']) if (!W.ROUTE.includes(a)) W.ROUTE.push(a);
  const mark = (C) => { const S = C.S, id = Object.keys(AREAS).find(k => AREAS[k] === C.A); S.lf = S.lf || {}; S.lf.seen = S.lf.seen || {}; S.lf.won = S.lf.won || {}; if (!S.lf.seen[id]) { S.lf.seen[id] = 1; W.sh.save(); }
    if (id == 'fields1') { const g = C.A.gates.find(q => q.id == 'east'); g.to = won(S, 'rows') && won(S, 'ford') ? ['fields2', 'west'] : null; } };
  AREAS.fields1.tick = AREAS.fields2.tick = (dt, C) => mark(C);
  // ---- the board ----
  let G = null;   // the board being played
  const rnd = s => () => (s = (s*16807) % 2147483647) / 2147483647;
  const key = (c, r) => c + ',' + r;
  const inB = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;
  const isWater = (c, r) => G.water.has(key(c, r));
  const blocks = (c, r, cells) => { const o = (cells || G.cells)[key(c, r)]; return isWater(c, r) || (o && !(o.t == 'wall' && o.broken)); };
  // distance to the hearth for walkers (water and anything you built blocks them)
  const field = cells => { const D = {}, q = [[HEARTH.c, HEARTH.r]]; D[key(HEARTH.c, HEARTH.r)] = 0; while (q.length) { const [c, r] = q.shift(), d = D[key(c, r)]; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c2 = c + dc, r2 = r + dr, k = key(c2, r2); if (!inB(c2, r2) || D[k] != null || blocks(c2, r2, cells)) continue; D[k] = d + 1; q.push([c2, r2]); } } return D; };
  const spawnRows = () => { const out = []; for (let r = 0; r < ROWS; r++) if (!isWater(COLS - 1, r)) out.push(r); return out; };
  const openFor = cells => { const D = field(cells); return spawnRows().every(r => D[key(COLS - 1, r)] != null); };
  const snap = () => JSON.stringify({cells:G.cells, oil:G.oil, hp:G.H ? G.H.hp : 0});
  const restore = s => { const o = JSON.parse(s); G.cells = o.cells; G.oil = o.oil; if (G.H) G.H.hp = o.hp; };
  const open = (id, C) => { const def = BOARDS[id]; G = {id, def, water:new Set(def.water.map(w => key(w[0], w[1]))), cells:{}, oil:0, round:0, phase:'plan', light:N.light, cr:[], sparks:[], orbs:[], q:[], qt:0, cur:{c:3, r:3}, tool:'lamp', msg:'', msgT:0, flare:0, H:null, t:0, rules:true};
    if (def.boss && !(C.S.seen && C.S.seen.hush)) G.H = {hp:N.hush.hp, max:N.hush.hp, ph:1, st:'wait', t:0, x:COLS - 1, y:3, last:'', hits:[], stun:0};
    startPlan(); W.sh.openP({k:'ext', tick, draw, press, tap}); };
  const startPlan = () => { G.phase = 'plan'; G.oil += G.def.oil[Math.min(G.round, G.def.oil.length - 1)]; G.light = N.light; G.cr = []; G.sparks = []; G.orbs = []; G.flare = 0;
    for (const k in G.cells) { const o = G.cells[k]; o.out = 0; o.broken = 0; }
    if (G.H) { G.H.x = COLS - 1; G.H.y = 3; G.H.st = 'walk'; G.H.t = N.hush.walk; G.H.stun = 0; G.H.hits = []; } G.save = snap(); };
  const say = (t, s) => { G.msg = t; G.msgT = s || 3; };
  const place = (c, r) => { if (G.phase != 'plan' || !inB(c, r)) return; const k = key(c, r), o = G.cells[k];
    if (G.tool == 'remove') { if (o) { G.oil += N.cost[o.t]; delete G.cells[k]; } return; }
    if (o) { if (o.t == G.tool) { G.oil += N.cost[o.t]; delete G.cells[k]; } return say('Something is already there.'); }   // tapping the same thing again takes it back
    if (c == HEARTH.c && r == HEARTH.r) return say('That is the hearth.'); if (c == COLS - 1) return say('The dark comes in on that edge: keep it clear.'); if (isWater(c, r)) return say('Nothing stands on water.');
    if (G.tool == 'ally' && Object.values(G.cells).filter(q => q.t == 'ally').length >= N.maxAlly) return say('Three lamplighters is all the fields have.');
    if (G.oil < N.cost[G.tool]) return say('Not enough oil.');
    const t = {}; t[k] = {t:G.tool}; const next = Object.assign({}, G.cells, t); if (!openFor(next)) return say('That would wall the hearth in. The dark always needs a way.');
    G.cells[k] = {t:G.tool, cd:0}; G.oil -= N.cost[G.tool]; snd(500, .04); };
  const startWatch = () => { if (G.phase != 'plan') return; G.phase = 'watch'; G.rules = false; const w = G.def.waves[Math.min(G.round, G.def.waves.length - 1)], R = rnd(17 + G.round*101 + G.id.length*7), rows = spawnRows();
    G.q = []; for (let i = 0; i < w.length; i += 2) for (let n = 0; n < w[i + 1]; n++) G.q.push(w[i]); for (let i = G.q.length - 1; i > 0; i--) { const j = Math.floor(R()*(i + 1)); [G.q[i], G.q[j]] = [G.q[j], G.q[i]]; }
    G.q = G.q.map(k => ({k, r:rows[Math.floor(R()*rows.length)]})); G.qt = .5; snd(300, .15); };
  // ---- one step of the board ----
  const snd = (f, d) => { try { window.Arcade && Arcade.tone && Arcade.tone(f, d || .06); } catch (e) {} };
  const lampsAt = (x, y) => Object.entries(G.cells).filter(([k, o]) => o.t == 'lamp' && !(o.out > 0)).map(([k]) => k.split(',').map(Number)).filter(([c, r]) => Math.hypot(c - x, r - y) <= N.lampR).length;
  const step = (o, D, sp, dt) => { const c = Math.round(o.x), r = Math.round(o.y); let best = null, bd = D[key(c, r)] == null ? 1e9 : D[key(c, r)];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = D[key(c + dc, r + dr)]; if (d != null && d < bd) { bd = d; best = [c + dc, r + dr]; } }
    const tx = best ? best[0] : c, ty = best ? best[1] : r, dx = tx - o.x, dy = ty - o.y, l = Math.hypot(dx, dy);
    if (!best && l < .02) { const hx = HEARTH.c - o.x, hy = HEARTH.r - o.y, hl = Math.hypot(hx, hy) || 1; o.x += hx/hl*sp*dt; o.y += hy/hl*sp*dt; return; }
    if (l > 0) { const m = Math.min(l, sp*dt); o.x += dx/l*m; o.y += dy/l*m; } };
  const tick = dt => { if (!G) return; G.t += dt; G.msgT -= dt; if (G.phase != 'watch') return; const D = field(G.cells); G.flare -= dt;
    for (const k in G.cells) { const o = G.cells[k]; if (o.out > 0) o.out -= dt; }
    // spawning
    if (G.q.length) { G.qt -= dt; if (G.qt <= 0) { const s = G.q.shift(), K = KIND[s.k]; G.cr.push({k:s.k, x:COLS - 1, y:s.r, hp:K.hp, max:K.hp}); G.qt = N.every; } }
    // the dark walks; light slows and burns
    for (const o of G.cr) { const K = KIND[o.k], lit = lampsAt(o.x, o.y), sp = K.sp*(lit ? N.slow : 1); o.lit = lit; if (lit) o.hp -= N.burn*Math.min(2, lit)*dt;
      if (K.fly) { const hx = HEARTH.c - o.x, hy = HEARTH.r - o.y, hl = Math.hypot(hx, hy) || 1; o.x += hx/hl*sp*dt; o.y += hy/hl*sp*dt; } else step(o, D, sp, dt);
      if (Math.hypot(o.x - HEARTH.c, o.y - HEARTH.r) < .45) { o.hp = 0; o.reached = 1; G.light -= K.dmg; snd(140, .1); } }
    // lamplighters throw sparks
    for (const k in G.cells) { const o = G.cells[k]; if (o.t != 'ally' || o.out > 0) continue; o.cd -= dt; if (o.cd > 0) continue; const [c, r] = k.split(',').map(Number);
      let best = null, bd = N.spark.range; for (const e of G.cr.concat(G.H && G.H.st != 'gone' ? [G.H] : [])) { const d = Math.hypot(e.x - c, e.y - r); if (d <= bd && (e.hp > 0)) { bd = d; best = e; } }
      if (best && G.sparks.length < N.spark.cap) { G.sparks.push({x:c, y:r, e:best, from:k}); o.cd = N.spark.every; } }
    for (const s of G.sparks) { const dx = s.e.x - s.x, dy = s.e.y - s.y, l = Math.hypot(dx, dy); if (l < .2 || s.e.hp <= 0) { s.done = 1; if (s.e.hp > 0) { if (s.e === G.H) hushHit(N.spark.dmg, 'spark', s.from); else s.e.hp -= N.spark.dmg; } continue; } const m = Math.min(l, N.spark.sp*dt); s.x += dx/l*m; s.y += dy/l*m; }
    G.sparks = G.sparks.filter(s => !s.done); G.cr = G.cr.filter(o => o.hp > 0);
    if (G.H) hushTick(dt, D);
    // the end of the round
    if (G.light <= 0) { G.phase = 'lost'; G.light = 0; snd(120, .3); say('The hearth went dark. Nothing is lost: try this round again with what you had.', 99); return; }
    if (!G.H && !G.q.length && !G.cr.length) endRound(); };
  const endRound = () => { G.round++; if (G.round >= G.def.waves.length) return win(); say('Round ' + G.round + ' held. Adjust your field, then Start.', 4); startPlan(); };
  const win = () => { const S = W.sh.S(), first = !won(S, G.id); G.phase = 'won'; S.lf.won[G.id] = 1; if (first && G.id != 'hush') { S.cin += N.reward[G.id]; } W.sh.save(); snd(700, .3); say(first ? 'The field holds. +' + N.reward[G.id] + ' cinders.' : 'The field holds.', 99); };
  // ---- the Hush ----
  const phaseOf = H => H.hp > H.max*.66 ? 1 : H.hp > H.max*.33 ? 2 : 3;
  const hushHit = (d, src, from) => { const H = G.H; if (!H || H.hp <= 0) return; let m = 1; if (H.last && src != H.last && src != 'burn') m *= 1.5; if (src != 'burn') H.last = src; if (H.stun > 0) m *= 1.5;
    H.hp -= d*m; if (src == 'spark') { H.hits.push({t:G.t, from}); H.hits = H.hits.filter(q => G.t - q.t <= 2); if (H.ph == 2 && H.stun <= 0 && new Set(H.hits.map(q => q.from)).size >= 3) stun('Sparks from three sides! It reels.'); }
    if (H.hp <= 0) { H.hp = 0; hushBeaten(); } };
  const stun = t => { const H = G.H; H.stun = N.hush.stun; H.st = 'stun'; H.t = N.hush.stun; H.orbT = null; say(t, 3); snd(820, .15); };
  const next = () => { const H = G.H; H.st = 'tell'; H.t = N.hush.tell;
    if (H.ph == 1) { let best = null, bd = 1e9; for (const [k, o] of Object.entries(G.cells)) if (o.t == 'lamp' && !(o.out > 0)) { const [c, r] = k.split(',').map(Number), d = Math.hypot(c - H.x, r - H.y); if (d < bd) { bd = d; best = k; } } H.act = 'snuff'; H.tgt = best; if (!best) { H.st = 'walk'; H.t = N.hush.walk; } }
    else if (H.ph == 2) { const al = Object.keys(G.cells).filter(k => G.cells[k].t == 'ally' && !(G.cells[k].out > 0)).slice(0, N.hush.orbCap); H.act = 'cast'; H.tgts = al; if (!al.length) { H.st = 'walk'; H.t = N.hush.walk; } }
    else { const cnt = r => Object.keys(G.cells).filter(k => +k.split(',')[1] == r && !G.cells[k].broken && !(G.cells[k].out > 0)).length; let br = 0, bn = -1; for (let r = 0; r < ROWS; r++) { const n = cnt(r); if (n > bn) { bn = n; br = r; } } H.act = 'sweep'; H.row = br; } };
  const hushTick = (dt, D) => { const H = G.H; if (H.st == 'gone' || H.hp <= 0) return;
    const ph = phaseOf(H); if (ph != H.ph) { H.ph = ph; G.cr = []; G.q = []; G.orbs = []; G.round++; say(ph == 2 ? 'The Hush falls back into the dark. It will come for your lamplighters next: adjust your field.' : 'It falls back again. Next it sweeps whole rows: keep a Flare ready (E) for when it nears the hearth.', 6); startPlan(); return; }
    const lit = lampsAt(H.x, H.y); if (lit) hushHit(N.burn*Math.min(2, lit)*dt, 'burn');
    if (H.ph == 1 && lit >= 2 && H.stun <= 0 && !(H.noDaz > 0)) { stun('Caught in two lamps at once! It is dazzled.'); H.noDaz = 6; } H.noDaz = (H.noDaz || 0) - dt;
    H.t -= dt; if (H.stun > 0) { H.stun -= dt; if (H.stun <= 0) { H.st = 'breathe'; H.t = N.hush.breathe; } return; }
    if (H.st == 'walk') { step(H, D, N.hush.sp*(lit ? N.slow : 1), dt); if (H.t <= 0) next(); }
    else if (H.st == 'tell') { if (H.t <= 0) { act(); H.st = 'breathe'; H.t = N.hush.breathe; } }
    else if (H.st == 'breathe') { if (H.t <= 0) { H.st = 'walk'; H.t = N.hush.walk; } }
    for (const o of G.orbs) { const [c, r] = o.k.split(',').map(Number), dx = c - o.x, dy = r - o.y, l = Math.hypot(dx, dy); if (l < .15) { o.done = 1; const a = G.cells[o.k]; if (a) { a.out = N.hush.allyOut; say('A lamplighter is knocked down for a moment.', 2); } continue; } const m = Math.min(l, 5*dt); o.x += dx/l*m; o.y += dy/l*m; } G.orbs = G.orbs.filter(o => !o.done);
    if (Math.hypot(H.x - HEARTH.c, H.y - HEARTH.r) < .5) { G.light -= Math.min(N.hush.hearth, Math.floor(N.light*.4)); H.x = COLS - 1; H.y = 3; H.st = 'breathe'; H.t = N.hush.breathe; say('The Hush touches the hearth and is thrown back.', 2.5); snd(130, .25); } };
  const act = () => { const H = G.H;
    if (H.act == 'snuff' && H.tgt && G.cells[H.tgt]) { G.cells[H.tgt].out = N.hush.out; snd(160, .15); }
    if (H.act == 'cast') for (const k of H.tgts || []) if (G.orbs.length < N.hush.orbCap) G.orbs.push({x:H.x, y:H.y, k});
    if (H.act == 'sweep') { for (const [k, o] of Object.entries(G.cells)) if (+k.split(',')[1] == H.row) { if (o.t == 'wall') o.broken = 1; else o.out = N.hush.out; } snd(110, .2); } };
  const flare = () => { if (G.phase != 'watch') return; if (G.flare > 0) return say('The hearth is gathering itself: ' + Math.ceil(G.flare) + ' s.', 1.5); G.flare = N.flare.recharge; snd(900, .2);
    for (const o of G.cr) if (Math.hypot(o.x - HEARTH.c, o.y - HEARTH.r) <= N.flare.near) o.hp -= N.flare.dmg;
    const H = G.H; if (H && H.hp > 0 && Math.hypot(H.x - HEARTH.c, H.y - HEARTH.r) <= N.flare.near) { hushHit(N.flare.dmg, 'flare'); if (H.ph == 3 && H.hp > 0 && H.stun <= 0) stun('The hearth flares in its face! It is blinded.'); } G.flash = .4; };
  const hushBeaten = () => { const S = W.sh.S(), H = G.H; H.st = 'gone'; S.seen = S.seen || {}; S.seen.hush = 1; G.phase = 'won'; S.lf.won.hush = 1; try { W.play.dbg().gain(600, 200, W.play.dbg().P.x, W.play.dbg().P.y); } catch (e) {} W.sh.save();
    setTimeout(() => W.sh.lines('Tamsin the lamplighter', ['There. You see it? Every lamp on the hill is lit.', 'I lit these fields every night for forty years. The night the water came, I could not get up the hill in time.', 'The dark sat on Lowhaven like a lid. And I stood here with an empty lamp.', 'It is lit now. I can go home.']), 0); };
  // ---- input ----
  const press = c => { if (!G) return; const cur = G.cur;
    if (c == 'me' || c == 'map') return close(); if (G.phase == 'won' || G.phase == 'lost') { if (c == 'use' || c == 'jump' || c == 'hit') { if (G.phase == 'won') return close(); restore(G.save); G.light = N.light; G.phase = 'plan'; G.msgT = 0; startPlan2(); } return; }
    if (c == 'left') cur.c = Math.max(0, cur.c - 1); if (c == 'right') cur.c = Math.min(COLS - 1, cur.c + 1); if (c == 'up') cur.r = Math.max(0, cur.r - 1); if (c == 'down') cur.r = Math.min(ROWS - 1, cur.r + 1);
    if (c == 'hit' && G.phase == 'plan') { const T = ['lamp', 'wall', 'ally', 'remove']; G.tool = T[(T.indexOf(G.tool) + 1) % T.length]; }
    if (c == 'use') { if (G.phase == 'plan') place(cur.c, cur.r); else flare(); }
    if (c == 'jump') startWatch(); };
  const startPlan2 = () => { const s = G.save; G.oil = JSON.parse(s).oil; G.cr = []; G.q = []; G.sparks = []; G.orbs = []; for (const k in G.cells) { G.cells[k].out = 0; G.cells[k].broken = 0; } if (G.H) { G.H.x = COLS - 1; G.H.y = 3; G.H.st = 'walk'; G.H.t = N.hush.walk; G.H.stun = 0; G.H.hits = []; } };
  const close = () => { G = null; W.sh.closeP(); };
  const tap = (x, y) => { if (!G) return; const c = Math.floor((x - BX)/CS), r = Math.floor((y - BY)/CS); if (!inB(c, r)) return; G.cur = {c, r}; if (G.phase == 'plan') place(c, r); };
  // ---- drawing the board ----
  const art = W.art, F = () => W.sh.FONT, cx = c => BX + c*CS + CS/2, cy = r => BY + r*CS + CS/2;
  const draw = (g, t) => { if (!G) return; const B = W.sh.B; g.fillStyle = '#1e2418'; g.fillRect(0, 0, 480, 270);
    g.textAlign = 'left'; g.font = '800 11px ' + F(); g.fillStyle = '#f2c84b'; g.fillText(G.def.n.toUpperCase(), 10, 20); g.font = '700 8px ' + F(); g.fillStyle = '#efe6d6';
    g.fillText(G.H && G.H.st != 'gone' ? 'Phase ' + G.H.ph + ' of 3' : 'Round ' + Math.min(G.round + 1, 3) + ' of 3', 150, 20); g.fillText('Oil ' + G.oil, 230, 20); g.fillText(G.phase == 'plan' ? 'PLAN: place, then Start (Space)' : G.phase == 'watch' ? 'WATCH' + (G.flare > 0 ? '   Flare in ' + Math.ceil(G.flare) + ' s' : '   E: Flare') : '', 280, 20);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = BX + c*CS, y = BY + r*CS; g.fillStyle = isWater(c, r) ? '#2e4a5a' : (c + r) % 2 ? '#3a4a2e' : '#34442a'; g.fillRect(x, y, CS, CS); }
    g.strokeStyle = 'rgba(29,26,24,.6)'; g.lineWidth = 1; g.strokeRect(BX, BY, COLS*CS, ROWS*CS);
    // light
    for (const [k, o] of Object.entries(G.cells)) if (o.t == 'lamp' && !(o.out > 0)) { const [c, r] = k.split(',').map(Number); const gr = g.createRadialGradient(cx(c), cy(r), 2, cx(c), cy(r), N.lampR*CS); gr.addColorStop(0, 'rgba(242,200,75,.45)'); gr.addColorStop(1, 'rgba(242,200,75,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx(c), cy(r), N.lampR*CS, 0, TAU); g.fill(); }
    // the Hush's warnings
    const H = G.H; if (H && H.st == 'tell') { g.globalAlpha = .5 + .4*Math.sin(t*20);
      if (H.act == 'snuff' && H.tgt) { const [c, r] = H.tgt.split(',').map(Number); g.strokeStyle = '#c8553a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(BX + H.x*CS + CS/2, BY + H.y*CS + CS/2); g.lineTo(cx(c), cy(r)); g.stroke(); g.setLineDash([]); }
      if (H.act == 'cast') for (const k of H.tgts || []) { const [c, r] = k.split(',').map(Number); g.strokeStyle = '#c8553a'; g.lineWidth = 2; g.beginPath(); g.arc(cx(c), cy(r), 12, 0, TAU); g.stroke(); }
      if (H.act == 'sweep') { g.fillStyle = 'rgba(200,85,58,.4)'; g.fillRect(BX, BY + H.row*CS, COLS*CS, CS); } g.globalAlpha = 1; }
    // the hearth and what you built
    hearth(g, cx(HEARTH.c), cy(HEARTH.r), t);
    for (const [k, o] of Object.entries(G.cells)) { const [c, r] = k.split(',').map(Number), x = cx(c), y = cy(r);
      if (o.t == 'wall') { if (o.broken) { g.fillStyle = 'rgba(120,100,80,.5)'; g.fillRect(x - 9, y + 4, 18, 5); } else { art.box(g, x - 11, y - 8, 22, 16, '#8a7a62'); g.strokeStyle = '#1d1a18'; g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.moveTo(x, y - 8); g.lineTo(x, y); g.stroke(); } }
      if (o.t == 'lamp') { art.box(g, x - 1.5, y - 4, 3, 14, '#5a4c40'); art.box(g, x - 5, y - 13, 10, 10, o.out > 0 ? '#3d3631' : '#f2c84b'); }
      if (o.t == 'ally') { g.save(); g.translate(x, y + 11); g.scale(.62, .62); if (o.out > 0) { g.rotate(1.3); g.globalAlpha = .6; } art.person(g, 'mage', t, false, o.cd > N.spark.every - .15 ? .8 : 0); g.restore(); } }
    // the dark
    for (const o of G.cr) { const x = BX + o.x*CS + CS/2, y = BY + o.y*CS + CS/2; darkOne(g, o.k, x, y, t, o.lit); if (o.hp < o.max) { g.fillStyle = '#1d1a18'; g.fillRect(x - 8, y - 16, 16, 2.5); g.fillStyle = '#efe6d6'; g.fillRect(x - 8, y - 16, 16*o.hp/o.max, 2.5); } }
    if (H && H.st != 'gone') hush(g, BX + H.x*CS + CS/2, BY + H.y*CS + CS/2, t, H);
    for (const s of G.sparks) { g.fillStyle = '#f2c84b'; g.beginPath(); g.arc(BX + s.x*CS + CS/2, BY + s.y*CS + CS/2, 2.5, 0, TAU); g.fill(); }
    for (const o of G.orbs) { g.fillStyle = '#1d1a18'; g.beginPath(); g.arc(BX + o.x*CS + CS/2, BY + o.y*CS + CS/2, 4, 0, TAU); g.fill(); g.strokeStyle = '#7a5aa0'; g.stroke(); }
    if (G.flash > 0) { G.flash -= 1/60; g.fillStyle = 'rgba(242,200,75,' + Math.min(.4, G.flash) + ')'; g.beginPath(); g.arc(cx(HEARTH.c), cy(HEARTH.r), N.flare.near*CS, 0, TAU); g.fill(); }
    // cursor
    if (G.phase == 'plan') { g.strokeStyle = '#f2c84b'; g.lineWidth = 2; g.strokeRect(BX + G.cur.c*CS + 1, BY + G.cur.r*CS + 1, CS - 2, CS - 2); }
    // the side: the hearth's light, the rules
    const sx = BX + COLS*CS + 8; g.font = '700 8px ' + F(); g.fillStyle = '#efe6d6'; g.fillText('Hearth light', sx, BY + 8); for (let i = 0; i < N.light; i++) { g.fillStyle = i < G.light ? '#f2c84b' : '#3d3631'; g.fillRect(sx + (i % 5)*11, BY + 14 + Math.floor(i/5)*11, 9, 9); }
    if (H && H.st != 'gone') { g.fillStyle = '#efe6d6'; g.fillText('THE HUSH', sx, BY + 50); g.fillStyle = '#3d3631'; g.fillRect(sx, BY + 54, 54, 5); g.fillStyle = '#7a5aa0'; g.fillRect(sx, BY + 54, 54*H.hp/H.max, 5); }
    g.fillStyle = '#b9a88e'; g.font = '700 7px ' + F(); (G.def.rules).forEach((l, i) => wrap(g, l, sx, BY + 72 + i*20, 62));
    // the tools and buttons
    const T = [['lamp', 'Lamp 3'], ['wall', 'Barrier 1'], ['ally', 'Lighter 4'], ['remove', 'Take back']]; T.forEach(([k, l], i) => B(10 + i*72, 238, 68, 22, l, () => { if (G && G.phase == 'plan') G.tool = k; }, {sel:G.tool == k, f:'700 8px ', off:G.phase != 'plan'}));
    B(304, 238, 70, 22, G.phase == 'watch' ? 'Flare (E)' : G.phase == 'lost' ? 'Try again' : G.phase == 'won' ? 'Done' : 'Start', () => { if (!G) return; if (G.phase == 'plan') startWatch(); else if (G.phase == 'watch') flare(); else press('use'); }, {f:'800 9px ', bg:'#f2c84b'});
    B(380, 238, 90, 22, 'Back (C)', () => close(), {f:'700 8px '});
    if (G.msgT > 0) { g.font = '700 8px ' + F(); g.textAlign = 'center'; const w = Math.min(460, g.measureText(G.msg).width + 16); g.fillStyle = 'rgba(29,26,24,.9)'; g.fillRect(240 - w/2, BY + ROWS*CS/2 - 10, w, 18); g.fillStyle = '#f2c84b'; g.fillText(G.msg, 240, BY + ROWS*CS/2 + 3); } };
  const wrap = (g, txt, x, y, w) => { const ws = txt.split(' '); let line = '', yy = y; for (const q of ws) { const t = line ? line + ' ' + q : q; if (g.measureText(t).width > w && line) { g.fillText(line, x, yy); line = q; yy += 9; } else line = t; } g.fillText(line, x, yy); };
  const hearth = (g, x, y, t) => { art.box(g, x - 11, y - 2, 22, 12, '#6a5a4a'); g.fillStyle = '#f2c84b'; g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x, y - 18 - Math.sin(t*8)*3, x + 7, y); g.fill(); g.fillStyle = '#e8743a'; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x, y - 10 - Math.sin(t*9)*2, x + 4, y); g.fill(); };
  const darkOne = (g, k, x, y, t, lit) => { g.save(); g.translate(x, y); if (lit) g.translate(Math.sin(t*40)*.8, 0);
    if (k == 'gloom') { g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(0, 0, 11, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#c8553a'; g.fillRect(-5, -3, 3, 2); g.fillRect(2, -3, 3, 2); }
    else if (k == 'flit') { const f = Math.sin(t*20)*4; g.fillStyle = '#221a26'; g.beginPath(); g.moveTo(-9, -f); g.lineTo(0, 2); g.lineTo(9, -f); g.lineTo(0, -3); g.closePath(); g.fill(); g.fillStyle = '#efe6d6'; g.fillRect(-1, -2, 2, 1.5); }
    else { g.fillStyle = 'rgba(22,18,26,.9)'; g.beginPath(); g.moveTo(-6, 6); g.quadraticCurveTo(-7, -9, 0, -9); g.quadraticCurveTo(7, -9, 6, 6); g.quadraticCurveTo(3, 3, 0, 6); g.quadraticCurveTo(-3, 3, -6, 6); g.fill(); g.fillStyle = '#efe6d6'; g.fillRect(-3, -4, 2, 2); g.fillRect(1.5, -4, 2, 2); }
    g.restore(); };
  const hush = (g, x, y, t, H) => { g.save(); g.translate(x, y + 10); if (H.stun > 0) g.rotate(Math.sin(t*10)*.15); const up = H.st == 'tell';
    g.fillStyle = 'rgba(22,18,26,.92)'; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-12, -24, -6, -36); g.lineTo(6, -36); g.quadraticCurveTo(12, -24, 10, 0); g.quadraticCurveTo(5, -4, 0, 0); g.quadraticCurveTo(-5, -4, -10, 0); g.fill();   // a long smoke coat
    g.beginPath(); g.arc(0, -40, 7, 0, TAU); g.fill(); g.fillStyle = '#9a7ac0'; g.fillRect(-4, -42, 2.5, 2); g.fillRect(1.5, -42, 2.5, 2);   // a hood, two pale eyes
    g.strokeStyle = 'rgba(22,18,26,.92)'; g.lineWidth = 3; g.beginPath(); g.moveTo(5, -28); g.lineTo(up ? 14 : 10, up ? -44 : -14); g.stroke();   // a long arm, raised when it warns
    if (H.stun > 0) { g.fillStyle = '#f2c84b'; for (let i = 0; i < 3; i++) { const a = t*5 + i*TAU/3; g.fillRect(Math.cos(a)*9 - 1.5, -50 + Math.sin(a)*3, 3, 3); } } g.restore(); };
  // ---- the tables (people you talk to) ----
  const tables = {table1:'rows', table2:'ford', table3:'hush'};
  const talk0 = W.story.talk; W.story.talk = id => { if (!tables[id]) return talk0(id); const S = W.sh.S(), b = tables[id], C = {S}; if (b == 'hush' && S.seen && S.seen.hush) return W.sh.lines('The Field Table', ['Every lamp on the hill is lit. Nothing walks here now.']);
    W.sh.talk({who:'The Field Table', text:'A map of the ' + BOARDS[b].n.replace('The ', '') + ' under a cracked lantern. ' + (won(S, b) ? 'You have held this field. Play it again?' : 'Hold the field: three rounds.'), choices:[{t:'Open the map', fn:() => setTimeout(() => open(b, C), 0)}, {t:'Not now', fn:() => {}}]}); };
  const person0 = art.person; art.person = (g, look, t, walk, a) => { if (look != 'table') return person0(g, look, t, walk, a); art.pen(g); art.box(g, -16, -14, 32, 5, '#7a6248'); art.box(g, -14, -9, 3, 9, '#5a4c40'); art.box(g, 11, -9, 3, 9, '#5a4c40'); g.fillStyle = '#d8c9b0'; g.fillRect(-12, -17, 18, 4); art.box(g, 8, -24, 6, 8, '#f2c84b'); };
  // ---- music ----
  const M = window.WLMusic; if (M && M.addArea) M.addArea('wilds_fields', {n:'The Lantern Fields', bpm:84, lead:'triangle', arpW:'sine', bassW:'sine', arp:'arp', bass:'whole', drums:'', echo:.45, form:['A', 'B', 'A'],
    A:{ch:'G Em C D G Em C D', mel:'B4 . D5 . G5 . . . | E5 . . D5 B4 . . . | C5 . E5 . G5 . E5 . | D5 . . . - - - - | B4 . D5 . G5 . A5 . | B5 . . A5 G5 . E5 . | C5 . . E5 D5 . C5 . | B4 . . . - - - -'},
    B:{ch:'C G Am Em C G D D', mel:'E5 . G5 . C6 . . . | B5 . . A5 G5 . . . | A5 . C6 . E5 . . . | G5 . . . E5 . . . | E5 . G5 . C6 . B5 . | A5 . G5 . D5 . . . | F#5 . A5 . D6 . C6 . | A5 . . . - - - -'}}, []);
  W.fields = {N, BOARDS, open:(b) => open(b, {S:W.sh.S()}), G:() => G, tick, press, tap, place, startWatch, flare, field, BX, BY, CS};
})();
