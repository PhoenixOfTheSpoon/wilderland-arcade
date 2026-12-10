// THE WILDS · THE SUNKEN CROSSING and THE RUNNERS' SHAFTS (the-wilds-shafts.js, 30e). Jonah's brief Part 2, world 1 of 4: the PARKOUR world.
// Built overnight Dec 10 while he slept: every name, number, time and rule is a proposal (MORNING-REPORT question 210).
// The Crossing opens once the Tide Warden is beaten: a hall of four doors. Only the Runners' Shafts door opens in this build.
// The Shafts move differently (A.move replaces the engine's side-view step only in these areas): speed builds while you run,
// wall-jumps (Space against a wall in the air), ledge grabs (automatic, Up or Space climbs, Down lets go), slides (Down while running: under low beams),
// crumbling planks (shake, fall, come back after 3 s), and a fall costs no heart: you are back at the last fire you passed, with the clock still running.
// Each run has a start and a finish, a best time per walk, and a run board (talk to it) that shows the best of all three walks and Edda's time to beat.
// Boss: Edda the Bellrunner on the Bell Roof, three phases, each with its own way to make her stumble. Fires here do NOT count for "every fire" (noTier).
// No new keys and no new touch buttons: Space, Down, Up, left and right already exist everywhere.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, AREAS = W.AREAS, TAU = Math.PI*2; if (!AREAS || !AREAS.dstair) return;
  const PW = 6, PH = 24, PHS = 12, GRAV = 1100, JUMP = 430, COY = .1;
  // ---- numbers (proposals) ----
  const N = {sprintAfter:.6, sprintMul:1.45, accG:1100, decG:1600, accA:650, decA:260, wallSlide:90, wjX:230, wjY:400, wjLock:.18, slideT:.55, slideMin:110, hang:20, crumbleShake:.5, crumbleBack:3, firstRun:40, beatEdda:60};
  // ---- enemies (light: getting through is the challenge) ----
  W.FOES.gull = {n:'Gutter Gull', hp:8, dmg:1, xp:12, cin:3, sp:70, w:18, h:12, fly:1};
  W.FOES.slater = {n:'Slate Crawler', hp:14, dmg:1, xp:12, cin:4, sp:34, w:20, h:12};
  W.FOES.edda = {n:'Edda the Bellrunner', hp:1, dmg:0, xp:500, cin:250, sp:0, w:18, h:40};
  const seen = (S, a) => !!(S.pk && S.pk.seen && S.pk.seen[a]);
  // ---- the Sunken Crossing: four doors ----
  AREAS.crossing = {n:'The Sunken Crossing', view:'side', w:960, h:400, tune:'wilds_stair', sky:['#141c24', '#26323c'], noTier:1, mapIf:S => !!(S.seen && S.seen.warden),
    gates:[{id:'west', x:24, y:340, to:['dstair', 'east'], label:'The Drowned Stair'},
      {id:'shafts', x:260, y:340, door:1, to:['shaft1', 'west'], label:"The Runners' Shafts"},
      {id:'pit', x:420, y:340, door:1, to:null, label:'The Pit of Echoes', shut:'This door is still under water. It opens in a later update.'},
      {id:'fields', x:580, y:340, door:1, to:null, label:'The Lantern Fields', shut:'This door is still under water. It opens in a later update.'},
      {id:'court', x:740, y:340, door:1, to:null, label:'The Crooked Court', shut:'This door is still under water. It opens in a later update.'}],
    fires:[{id:'crossing1', x:120, y:340}], spawn:{x:60, y:340}, solids:[[0, 340, 960, 60]], planks:[], people:[], foes:[]};
  // the Stair's east gate leads here once the Warden is beaten
  const eg = AREAS.dstair.gates.find(q => q.id == 'east'), stairTick = AREAS.dstair.tick;
  AREAS.dstair.tick = (dt, C) => { if (eg) eg.to = C.S.seen && C.S.seen.warden ? ['crossing', 'west'] : null; stairTick && stairTick(dt, C); };
  // ---- the Runners' Shafts: three runs and the Bell Roof ----
  const shaft = (o) => Object.assign({view:'side', tune:'wilds_shafts', sky:['#1a2430', '#3a4656'], noTier:1, people:[], planks:[], pk:1}, o);
  AREAS.shaft1 = shaft({n:'The Rope Walk', w:2400, h:540, mapIf:S => seen(S, 'shaft1'),
    gates:[{id:'west', x:24, y:460, to:['crossing', 'shafts'], label:'The Sunken Crossing'}, {id:'east', x:2376, y:460, to:['shaft2', 'west'], label:'The Chimney'}],
    fires:[{id:'shaft1a', x:90, y:460}, {id:'shaft1b', x:1180, y:460}], spawn:{x:60, y:460},
    solids:[[0, 460, 500, 80], [590, 460, 420, 80], [700, 300, 110, 146], [1140, 460, 240, 80], [1240, 150, 40, 250], [1380, 150, 200, 390], [1920, 150, 100, 20], [1920, 460, 480, 80]],
    crumble:[[1620, 150, 60], [1720, 150, 60], [1820, 150, 60]],
    chim:[{x0:1280, x1:1380, y0:150, y1:460}],
    run:{start:{x:150, y:400, w:30, h:70}, end:{x:2250, y:400, w:30, h:70}, edda:20},
    people:[{id:'pkboard', look:'runboard', x:230, y:460}],
    foes:[['gull', 1000, 380], ['slater', 2100, 460]]});
  AREAS.shaft2 = shaft({n:'The Chimney', w:640, h:1800, mapIf:S => seen(S, 'shaft2'),
    gates:[{id:'west', x:24, y:1700, door:1, to:['shaft1', 'east'], label:'The Rope Walk'}, {id:'up', x:60, y:300, door:1, to:['shaft3', 'west'], label:'The Long Gutter'}],
    fires:[{id:'shaft2a', x:100, y:1700}, {id:'shaft2b', x:400, y:1000}], spawn:{x:60, y:1700},
    solids:[[0, 1700, 640, 100], [380, 1630, 140, 16], [200, 1560, 120, 16], [470, 1400, 170, 16], [100, 1000, 40, 330], [240, 1000, 40, 330], [280, 1000, 200, 16], [440, 300, 40, 380], [580, 300, 60, 500], [0, 300, 480, 16]],
    planks:[[100, 1400, 370], [300, 720, 280]],
    crumble:[[370, 1490, 80], [500, 930, 70], [380, 860, 70], [500, 790, 70]],
    chim:[{x0:140, x1:240, y0:1000, y1:1400}, {x0:480, x1:580, y0:300, y1:720}],
    run:{start:{x:160, y:1600, w:40, h:110}, end:{x:0, y:220, w:140, h:90}, edda:30},
    foes:[['gull', 300, 1200], ['gull', 520, 500]]});
  AREAS.shaft3 = shaft({n:'The Long Gutter', w:3000, h:600, mapIf:S => seen(S, 'shaft3'),
    gates:[{id:'west', x:24, y:520, to:['shaft2', 'up'], label:'The Chimney'}, {id:'east', x:2976, y:520, to:['shaft4', 'west'], label:'The Bell Roof'}],
    fires:[{id:'shaft3a', x:90, y:520}, {id:'shaft3b', x:1600, y:520}], spawn:{x:60, y:520},
    solids:[[0, 520, 600, 80], [970, 520, 460, 80], [1100, 380, 140, 126], [1560, 520, 280, 80], [1700, 200, 40, 240], [1840, 200, 60, 400], [1900, 200, 440, 30], [2580, 520, 420, 80]],
    crumble:[[640, 520, 70], [750, 520, 70], [860, 520, 70], [2380, 200, 60], [2480, 200, 60]],
    chim:[{x0:1740, x1:1840, y0:200, y1:520}],
    run:{start:{x:150, y:460, w:30, h:70}, end:{x:2850, y:460, w:30, h:70}, edda:26},
    foes:[['gull', 1200, 440], ['slater', 1650, 520], ['gull', 2100, 140], ['slater', 2700, 520]]});
  const ROOF = 380, BELLS = [{x:115, y:245}, {x:480, y:245}, {x:845, y:245}];
  AREAS.shaft4 = shaft({n:'The Bell Roof', w:960, h:440, mapIf:S => seen(S, 'shaft4'),
    gates:[{id:'west', x:24, y:ROOF, to:['shaft3', 'east'], label:'The Long Gutter'}, {id:'home', x:930, y:ROOF, door:1, to:['crossing', 'shafts'], label:'The Sunken Crossing'}],
    fires:[{id:'shaft4a', x:70, y:ROOF}], spawn:{x:60, y:ROOF},
    solids:[[0, ROOF, 960, 60], [60, 245, 110, 14], [790, 245, 110, 14]],
    planks:[[200, 310, 90], [440, 310, 80], [670, 310, 90], [430, 245, 100]], foes:[]});
  const SHAFTS = ['shaft1', 'shaft2', 'shaft3', 'shaft4'], RUNS = ['shaft1', 'shaft2', 'shaft3'];
  if (W.ROUTE) for (const a of ['crossing', ...SHAFTS]) if (!W.ROUTE.includes(a)) W.ROUTE.push(a);
  // ---- state for this visit ----
  let V = null;   // {p:P, a:area id, ck:{x,y}, cr:[crumbles], run:{on,t,done,show}}
  const visit = C => { const P = C.P, A = C.A; if (V && V.p === P) return V; const id = Object.keys(AREAS).find(k => AREAS[k] === A);
    V = {p:P, a:id, ck:{x:P.x, y:P.y}, cr:(A.crumble || []).map(c => ({x:c[0], y:c[1], w:c[2], st:'ok', t:0})), run:{on:false, t:0, show:0, msg:''}};
    P.run = 0; P.slide = 0; P.hang = null; P.lock = 0; P.wallT = 0; P.grabCd = 0; P.slideCd = 0; P.mvT = 0;
    const S = C.S; S.pk = S.pk || {}; S.pk.seen = S.pk.seen || {}; S.pk.best = S.pk.best || {}; S.pk.last = S.pk.last || {}; S.pk.edda = S.pk.edda || {}; S.pk.done = S.pk.done || {}; if (!S.pk.seen[id]) { S.pk.seen[id] = 1; W.sh.save(); }
    return V; };
  // ---- moving: the Shafts' own physics ----
  const hitAt = (A, x, y, h) => { for (const b of A.solids) if (x + PW > b[0] && x - PW < b[0] + b[2] && y > b[1] + 1 && y - h < b[1] + b[3]) return b; return null; };
  const toward = (v, t, a) => v < t ? Math.min(t, v + a) : Math.max(t, v - a);
  const move = (dt, mx, kb, C) => { const P = C.P, A = C.A, k = W.sh.keys, v = visit(C), base = C.speed();
    P.coy -= dt; P.buf -= dt; P.wallT -= dt; P.lock -= dt; P.grabCd -= dt; P.slideCd -= dt; P.mvT -= dt;
    // hanging on a ledge
    if (P.hang) { const b = P.hang, d = P.hangDir; P.vx = 0; P.vy = 0; P.on = null; P.y = b[1] + N.hang; P.x = d > 0 ? b[0] - PW : b[0] + b[2] + PW;
      if (P.buf > 0 && mx == -d) { P.hang = null; P.buf = 0; P.vy = -N.wjY; P.vx = -d*N.wjX; P.lock = N.wjLock; P.dir = -d; P.grabCd = .25; P.mv = 'wall'; P.mvT = .5; C.snd(460, .04); return; }
      if (P.buf > 0 || k.up) { P.hang = null; P.buf = 0; P.y = b[1]; P.x = d > 0 ? b[0] + 9 : b[0] + b[2] - 9; P.on = {solid:1, b}; P.coy = COY; P.mv = 'climb'; P.mvT = .3; C.puff(P.x, P.y, '#b9a88e', 4); return; }
      if (k.down) { P.hang = null; P.grabCd = .35; }
      return; }
    const onG = !!P.on, h = P.slide > 0 ? PHS : PH;
    // speed builds while you keep running one way on the ground
    if (onG) { if (mx && Math.sign(P.vx) == mx && Math.abs(P.vx) >= base*.9) P.run += dt; else if (!mx || Math.sign(P.vx) != mx) P.run = 0; }
    // sliding: Down while running on the ground; you keep sliding while something low is over your head
    if (onG && !P.slide && k.down && Math.abs(P.vx) > N.slideMin && P.slideCd <= 0) { P.slide = N.slideT; P.vx = Math.sign(P.vx)*Math.max(Math.abs(P.vx)*1.12, base*1.2); C.puff(P.x, P.y, '#b9a88e', 6); C.snd(300, .05); P.mv = 'slide'; P.mvT = .9; }
    if (P.slide > 0) { P.slide -= dt; P.vx *= Math.max(0, 1 - 1.2*dt); const low = hitAt(A, P.x, P.y, PH); if (low || !onG) { if (low) { P.slide = Math.max(P.slide, .05); if (Math.abs(P.vx) < N.slideMin) P.vx = (P.dir || 1)*N.slideMin; } }
      if (P.slide <= 0) { P.slide = 0; P.slideCd = .25; } P.mvT = Math.max(P.mvT, .3); }
    else if (kb) P.vx *= .9;
    else if (P.lock <= 0) { const top = base*(P.run > N.sprintAfter ? N.sprintMul : 1), t = mx*top; P.vx = toward(P.vx, t, (onG ? (mx ? N.accG : N.decG) : (mx ? N.accA : N.decA))*dt); }
    // jumping: from the ground (or just after), or off a wall
    if (P.buf > 0) { if (P.coy > 0 && !hitAt(A, P.x, P.y - 2, PH + 2)) { P.vy = -JUMP; P.buf = 0; P.coy = 0; P.on = null; if (P.slide > 0) { P.slide = 0; P.slideCd = .25; } C.puff(P.x, P.y, '#b9a88e', 4); C.snd(420, .04); if (P.mv != 'slide' || P.mvT <= 0) { P.mv = 'jump'; P.mvT = .6; } }
      else if (!onG && P.wallT > 0) { P.vy = -N.wjY; P.vx = -P.wallDir*N.wjX; P.lock = N.wjLock; P.dir = -P.wallDir; P.buf = 0; P.wallT = 0; P.run = Math.max(P.run, N.sprintAfter + .1); C.puff(P.x + P.wallDir*PW, P.y - 10, '#b9a88e', 5); C.snd(460, .04); P.mv = 'wall'; P.mvT = .6; } }
    if (P.vy < -160 && !k.jump && P.lock <= 0) P.vy = -160;   // let go early: a shorter jump
    P.vy = Math.min(620, P.vy + GRAV*dt);
    // sideways, against solid blocks
    let contact = 0, cb = null; const nx = P.x + P.vx*dt, hb = hitAt(A, nx, P.y, h);
    if (hb) { if (P.vx > 0) { P.x = hb[0] - PW; contact = 1; } else { P.x = hb[0] + hb[2] + PW; contact = -1; } cb = hb; if (P.slide <= 0) P.vx = 0; } else P.x = nx;
    if (!contact && mx) { const pb = hitAt(A, P.x + mx*1.5, P.y, h); if (pb) { contact = mx; cb = pb; } }
    if (P.slide > 0 && contact) P.vx = -P.vx*.3;
    P.x = Math.max(8, Math.min(A.w - 4, P.x));
    if (contact && !P.on) { P.wallDir = contact; P.wallT = .12; if (mx == contact && P.vy > N.wallSlide) P.vy = N.wallSlide; }   // a wall slide
    // up and down
    const y0 = P.y; P.y += P.vy*dt; let on = null;
    for (const b of A.solids) if (P.x + PW > b[0] && P.x - PW < b[0] + b[2]) { if (P.vy >= 0 && y0 <= b[1] + 1 && P.y >= b[1]) { P.y = b[1]; on = {solid:1, b}; } else if (P.vy < 0 && y0 - h >= b[1] + b[3] - 1 && P.y - h < b[1] + b[3]) { P.y = b[1] + b[3] + h; P.vy = 0; } }
    if (!on && P.vy >= 0 && P.drop <= 0) { for (const p of A.planks || []) if (P.x + PW > p[0] && P.x - PW < p[0] + p[2] && y0 <= p[1] + 1 && P.y >= p[1]) { P.y = p[1]; on = {plank:1}; }
      for (const c of v.cr) if (c.st != 'gone' && P.x + PW > c.x && P.x - PW < c.x + c.w && y0 <= c.y + 1 && P.y >= c.y) { P.y = c.y; on = {crumble:c}; if (c.st == 'ok') { c.st = 'shake'; c.t = N.crumbleShake; C.snd(160, .05); } } }
    if (on) { P.vy = 0; P.coy = COY; P.lock = 0; P.safe = {x:P.x, y:P.y}; }
    P.on = on;
    // grabbing a ledge: falling (or at the top of a jump) against a wall, hands at its top, holding toward it
    if (!on && contact && mx == contact && P.vy >= -40 && P.grabCd <= 0 && P.slide <= 0 && cb) { const hy = P.y - PH, tx = contact > 0 ? cb[0] + 8 : cb[0] + cb[2] - 8;
      if (hy >= cb[1] - 10 && hy <= cb[1] + 8 && !hitAt(A, tx, cb[1], PH)) { P.hang = cb; P.hangDir = contact; P.y = cb[1] + N.hang; P.vx = P.vy = 0; C.snd(500, .03); } }
    // a fall: no heart, back at the last fire you passed (or where you came in); the clock keeps running
    if (P.y > A.h + 50) { P.x = v.ck.x; P.y = v.ck.y; P.vx = P.vy = 0; P.inv = .8; P.hold = true; P.holdT = .35; P.slide = 0; P.run = 0; W.sh.say(v.run.on ? 'You fell. Back at the fire: the clock keeps running.' : 'You fell. Back at the fire. No heart lost here.', 2); } };
  // ---- each step: crumbles, checkpoints, the clock, the boss ----
  const fmt = t => Math.floor(t/60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
  const inR = (P, r) => P.x >= r.x && P.x <= r.x + r.w && P.y >= r.y && P.y <= r.y + r.h;
  const tick = (dt, C) => { const P = C.P, A = C.A, S = C.S, v = visit(C);
    for (const c of v.cr) { if (c.st == 'shake') { c.t -= dt; if (c.t <= 0) { c.st = 'gone'; c.t = N.crumbleBack; C.puff(c.x + c.w/2, c.y, '#8c857d', 8); if (P.on && P.on.crumble === c) P.on = null; } } else if (c.st == 'gone') { c.t -= dt; if (c.t <= 0) c.st = 'ok'; } }
    for (const f of A.fires || []) if (Math.abs(P.x - f.x) < 40 && Math.abs(P.y - f.y) < 30) v.ck = {x:f.x + 22, y:f.y};
    const R = A.run, r = v.run; if (R) { r.show -= dt;
      if (inR(P, R.start)) { if (!r.on || r.t > .5) { r.on = true; r.t = 0; } }
      else if (r.on) { r.t += dt; if (inR(P, R.end)) finish(C, v); } }
    if (A === AREAS.shaft4) roof(dt, C); };
  const finish = (C, v) => { const S = C.S, r = v.run, id = v.a, t = Math.round(r.t*100)/100, R = AREAS[id].run, pk = S.pk; r.on = false;
    const old = pk.best[id], nb = old == null || t < old; if (nb) pk.best[id] = t; pk.last[id] = [t].concat(pk.last[id] || []).slice(0, 3);
    let msg = 'FINISH ' + fmt(t) + (nb ? '  NEW BEST' : '  best ' + fmt(old));
    if (!pk.done[id]) { pk.done[id] = 1; S.cin += N.firstRun; C.fl(C.P.x, C.P.y - 50, '+' + N.firstRun + ' cinders: first run', '#f2c84b'); }
    if (t <= R.edda && !pk.edda[id]) { pk.edda[id] = 1; S.cin += N.beatEdda; msg += "  FASTER THAN EDDA"; C.fl(C.P.x, C.P.y - 62, '+' + N.beatEdda + " cinders: faster than Edda", '#f2c84b'); }
    r.msg = msg; r.show = 5; C.snd(700, .12); W.sh.save(); };
  // ---- the run board (talk to it): your walks' best times and Edda's ----
  const board = () => { const S = W.sh.S(); let SV = null; try { SV = W._dbg().SV; } catch (e) {} const slots = (SV && SV.slots) || [S];
    const lines = RUNS.map(id => { const R = AREAS[id].run, my = S.pk && S.pk.best[id], last = (S.pk && S.pk.last[id]) || []; let all = null, wi = 0; slots.forEach((s, i) => { const b = s && s.pk && s.pk.best && s.pk.best[id]; if (b != null && (all == null || b < all)) { all = b; wi = i + 1; } });
      return AREAS[id].n + '. This walk: ' + (my == null ? 'not run yet' : fmt(my)) + '. Best of your walks: ' + (all == null ? 'none yet' : fmt(all) + ' (walk ' + wi + ')') + ". Edda's time: " + fmt(R.edda) + '.' + (last.length ? ' Last: ' + last.map(fmt).join(', ') + '.' : ''); });
    W.sh.lines('Run board', ['Chalk marks on a slate, older than the water. The runners of Lowhaven raced these shafts every morning.'].concat(lines)); };
  const talk0 = W.story.talk; W.story.talk = id => id == 'pkboard' ? board() : talk0(id);
  // ---- Edda the Bellrunner (the Bell Roof) ----
  let B = null;
  const scale = S => W.stair ? W.stair.scale(S) : 1;
  const phaseOf = (hp, max) => hp > max*.66 ? 1 : hp > max*.33 ? 2 : 3;
  const spawnEdda = C => { const S = C.S, hp = Math.round(160*scale(S)), e = {i:901, k:'edda', x:845, y:ROOF, hx:845, hy:ROOF, dir:-1, hp, max:hp, mode:'idle', tm:0, hurt:0, ph:0, lo:0, hi:960, own:1, boss:1, edda:1};
    C.foes.push(e); B = {e, ph:1, st:'rest', t:1.5, bell:0, waves:[], slates:[], rung:{}, lastMv:'', atk:false, cyc:0, dz:0, ring:-1, ringT:0};
    W.sh.lines('Edda the Bellrunner', ['Out of the way. I have a bell to ring.', 'The gates are open. Someone has to warn the lower town.', 'I am the fastest runner in Lowhaven. I will get there this time.']); };
  const hittable = () => B.st == 'dazed' || (B.ph != 2 && (B.st == 'rest' || B.st == 'ringTell'));   // phase 2: only when the bells bring her down
  const mvKind = P => P.slide > 0 || (P.mv == 'slide' && P.mvT > 0) ? 'slide' : P.hang ? 'hang' : !P.on ? (P.mv == 'wall' && P.mvT > 0 ? 'wall' : 'air') : 'ground';
  const eddaHit = (e, d) => { if (!B || B.e !== e || e.dead) return; const C = W.play.dbg(), P = C.P;
    if (!hittable()) { flt(e, B.ph == 2 ? 'Too high' : 'Too quick', '#b9a88e'); return; }
    const mv = mvKind(P); let extra = 0; if (B.lastMv && mv != B.lastMv) { extra += .5; flt(e, 'New move!', '#f2c84b', 14); } B.lastMv = mv; if (B.st == 'dazed') extra += .5;
    const dd = Math.max(1, Math.round(d*(1 + extra))); e.hp -= dd; e.hurt = .15; flt(e, '' + dd, '#efe6d6', -10); try { window.Arcade && Arcade.tone && Arcade.tone(300, .05); } catch (x) {}
    if (B.ph == 1 && B.st == 'rest') { B.hitsIn = (B.hitsIn | 0) + 1; if (B.hitsIn >= 3) { B.st = 'dazed'; B.t = 3; B.hitsIn = 0; flt(e, 'She stumbles!', '#f2c84b', 26); } }
    if (e.hp <= 0) { e.hp = 0; e.dead = true; W.tiers && W.tiers.onKill(W.sh.S(), 'edda'); C.gain(W.FOES.edda.xp, W.FOES.edda.cin, e.x, e.y); } };
  const FL = []; const flt = (e, t, c, dy) => FL.push({x:e.x, y:e.y - 50 - (dy || 0), t, c, s:1});
  const hit0 = W.boss && W.boss.hit; if (W.boss) W.boss.hit = (e, d) => e.edda ? eddaHit(e, d) : hit0(e, d);
  const waveOut = x => { if (B.waves.length < 2) { B.waves.push({x, dir:-1, hit:0}, {x, dir:1, hit:0}); } };
  const nextCycle = () => { const e = B.e, P = W.play.dbg().P;
    if (B.ph == 1) { const far = BELLS.map((b, i) => i).filter(i => i != B.bell).sort((a, b) => Math.abs(BELLS[b].x - P.x) - Math.abs(BELLS[a].x - P.x)); B.bell = far[0]; B.st = 'run'; B.t = 4; }
    else if (B.ph == 2) { if (e.y > 300) { B.st = 'climb'; B.t = .8; return; } B.st = 'slatesTell'; B.t = .8; B.slates = []; const n = 3; for (let i = 0; i < n; i++) B.slates.push({x:Math.max(30, Math.min(930, P.x + (i - 1)*90 + (i ? (Math.random() - .5)*30 : 0)))}); }
    else { if (e.y < 300) { e.y = ROOF; } B.st = (B.cyc++ % 2) ? 'ringTell' : 'chargeTell'; B.t = .8; if (B.st == 'chargeTell') B.cdir = P.x < e.x ? -1 : 1; } };
  const roof = (dt, C) => { const P = C.P, S = C.S; S.seen = S.seen || {}; if (S.seen.edda) { B = null; return; }
    if (B && !C.foes.includes(B.e)) B = null;   /* resting at the fire calls the foes back: she starts again */
    if (!B || B.p !== P) { if (P.x > 220) { spawnEdda(C); B.p = P; } else { B = null; return; } }
    const e = B.e; if (e.dead) { beaten(C); return; }
    const np = phaseOf(e.hp, e.max); if (np != B.ph) { B.ph = np; B.waves = []; B.slates = []; if (B.st != 'dazed') { B.st = 'rest'; B.t = 1; } C.fl(e.x, e.y - 70, np == 2 ? 'She climbs to the middle bell' : 'She comes down to race you', '#f2c84b'); }
    for (const f of FL) { f.y -= 22*dt; f.s -= dt; } for (let i = FL.length - 1; i >= 0; i--) if (FL[i].s <= 0) FL.splice(i, 1);
    // ringing the side bells yourself (attack beside them)
    const atk = P.atk > 0; if (atk && !B.atk) BELLS.forEach((b, i) => { if (i != 1 && Math.abs(P.x - b.x) < 40 && Math.abs(P.y - b.y) < 30) { B.rung[i] = B.t0 = (B.clock || 0); B.ring = i; B.ringT = .6; C.snd(880, .15); C.fl(b.x, b.y - 40, 'DONG', '#f2c84b'); } }); B.atk = atk;
    B.clock = (B.clock || 0) + dt; B.ringT -= dt;
    if (B.ph == 2 && B.st != 'dazed' && B.rung[0] != null && B.rung[2] != null && Math.abs(B.rung[0] - B.rung[2]) <= 6) { B.rung = {}; B.st = 'dazed'; B.t = 3; B.slates = []; e.y = ROOF; e.x = 480; C.fl(e.x, e.y - 70, 'She falls! Hit her!', '#f2c84b'); }
    B.t -= dt; e.dir = P.x < e.x ? -1 : 1;
    // the waves roll along the roof: jump them or stand on a plank
    for (const w of B.waves) { w.x += w.dir*280*dt; if (!w.hit && Math.abs(P.x - w.x) < 16 && P.y > ROOF - 10) { w.hit = 1; C.hurt(2, w.x, ROOF); } } B.waves = B.waves.filter(w => w.x > -20 && w.x < 980);
    const st = B.st;
    if (st == 'rest') { if (B.t <= 0) { B.hitsIn = 0; nextCycle(); } }
    else if (st == 'dazed') { if (B.t <= 0) { B.st = 'rest'; B.t = 1; } }
    else if (st == 'run') { const tx = BELLS[B.bell].x, d = tx - e.x; e.dir = Math.sign(d) || e.dir; e.x += Math.sign(d)*Math.min(Math.abs(d), 240*dt); if (Math.abs(P.x - e.x) < 14 && Math.abs(P.y - e.y) < 30) C.hurt(1, e.x, e.y); if (Math.abs(d) < 2 || B.t <= 0) { B.st = 'ringTell'; B.t = .8; } }
    else if (st == 'ringTell') { if (B.t <= 0) { waveOut(e.x); B.ring = B.ph == 1 ? B.bell : -1; B.ringT = .6; C.snd(660, .2); B.st = 'rest'; B.t = 2; } }
    else if (st == 'climb') { if (B.t <= 0) { e.x = 480; e.y = 245; B.st = 'rest'; B.t = 1; } }
    else if (st == 'slatesTell') { if (B.t <= 0) { B.st = 'slates'; B.t = .3; for (const s of B.slates) if (Math.abs(P.x - s.x) < 16) { C.hurt(2, s.x, P.y - 40); break; } C.snd(140, .1); B.ring = 1; B.ringT = .5; } }
    else if (st == 'slates') { if (B.t <= 0) { B.slates = []; B.st = 'rest'; B.t = 2; } }
    else if (st == 'chargeTell') { if (B.t <= 0) { B.st = 'charge'; B.t = 1.6; B.hitP = 0; } }
    else if (st == 'charge') { e.x += B.cdir*330*dt; e.dir = B.cdir; const over = Math.abs(P.x - e.x) < 14 && P.y > ROOF - 30;
      if (over && P.slide > 0) { B.st = 'dazed'; B.t = 3; C.fl(e.x, e.y - 70, 'She trips over you!', '#f2c84b'); C.snd(200, .15); }
      else if (over && !B.hitP) { B.hitP = 1; C.hurt(2, e.x, e.y); }
      if (B.st == 'charge' && (B.t <= 0 || e.x < 40 || e.x > 920)) { e.x = Math.max(40, Math.min(920, e.x)); B.st = 'rest'; B.t = 2; } } };
  const beaten = C => { const S = C.S; S.seen = S.seen || {}; if (S.seen.edda) return; S.seen.edda = 1; B = null; W.sh.save();
    W.sh.lines('Edda the Bellrunner', ['You are fast. Faster than the water was.', 'I never reached the lower town. I have been running ever since.', 'Let me ring it once more. There. Somebody heard it this time.', 'Thank you. I can stop now.']);
    W.sh.say('Edda rests. The door on the right leads back to the Sunken Crossing.', 6); };
  // ---- drawing ----
  const art = W.art, box = (g, x, y, w, h, c) => art.box(g, x, y, w, h, c);
  const pose = (g, P, t) => { if (P.slide > 0) { g.rotate(-1.15); g.translate(-3, 2); } else if (P.hang) { g.translate(0, -2); } };
  const drawOver = (g, t, C) => { const A = C.A, v = visit(C), P = C.P;
    for (const c of v.cr) { if (c.st == 'gone') continue; const sx = c.st == 'shake' ? Math.sin(t*60)*1.5 : 0; art.plank(g, c.x + sx, c.y, c.w); g.strokeStyle = '#1d1a18'; g.lineWidth = 1; g.beginPath(); for (let x = c.x + 10; x < c.x + c.w - 4; x += 16) { g.moveTo(x + sx, c.y); g.lineTo(x + 4 + sx, c.y + 5); g.lineTo(x + 1 + sx, c.y + 8); } g.stroke(); }
    if (A.run) for (const r of [A.run.start, A.run.end]) { g.fillStyle = r === A.run.end ? 'rgba(242,200,75,.28)' : 'rgba(239,230,214,.18)'; g.fillRect(r.x, r.y, Math.min(r.w, 6), r.h); if (r.w > 10) g.fillRect(r.x, r.y + r.h - 4, r.w, 4); }
    if (P.run > N.sprintAfter && P.on && Math.abs(P.vx) > 150) { g.strokeStyle = 'rgba(239,230,214,.5)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const y = P.y - 6 - i*7; g.beginPath(); g.moveTo(P.x - Math.sign(P.vx)*(10 + i*3), y); g.lineTo(P.x - Math.sign(P.vx)*(22 + i*5), y); g.stroke(); } }
    if (A === AREAS.shaft4) drawRoof(g, t, C); };
  const bell = (g, x, y, t, ring) => { art.pen(g); box(g, x - 1.5, y - 34, 3, 34, '#5a4c40'); box(g, x - 9, y - 36, 18, 3, '#5a4c40'); const sw = ring > 0 ? Math.sin(t*30)*.4 : 0; g.save(); g.translate(x, y - 33); g.rotate(sw); g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(-7, 14); g.quadraticCurveTo(-7, 0, 0, 0); g.quadraticCurveTo(7, 0, 7, 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1d1a18'; g.beginPath(); g.arc(0, 15, 2, 0, TAU); g.fill(); g.restore(); };
  const drawRoof = (g, t, C) => { BELLS.forEach((b, i) => bell(g, b.x, b.y, t, B && B.ring == i ? B.ringT : 0)); if (!B) return; const e = B.e;
    if (B.st == 'ringTell') { g.globalAlpha = .45 + .4*Math.sin(t*20); g.fillStyle = '#f2c84b'; g.fillRect(0, ROOF - 3, 960, 3); g.globalAlpha = 1; }
    for (const w of B.waves) { g.fillStyle = 'rgba(200,160,80,.85)'; g.beginPath(); g.moveTo(w.x - 16, ROOF); g.quadraticCurveTo(w.x, ROOF - 30, w.x + 16, ROOF); g.fill(); g.strokeStyle = '#1d1a18'; g.lineWidth = 1.2; g.stroke(); }
    for (const s of B.slates) { if (B.st == 'slatesTell') { g.strokeStyle = 'rgba(242,200,75,' + (.5 + .4*Math.sin(t*18)) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(s.x, ROOF - 2, 16, 4, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(s.x, 0); g.lineTo(s.x, ROOF - 8); g.setLineDash([4, 6]); g.stroke(); g.setLineDash([]); } else { g.fillStyle = 'rgba(90,84,78,.9)'; g.fillRect(s.x - 10, 0, 20, ROOF); } }
    if (B.st == 'chargeTell') { g.globalAlpha = .4 + .4*Math.sin(t*20); g.fillStyle = '#c8553a'; const x0 = B.cdir > 0 ? e.x : 0, x1 = B.cdir > 0 ? 960 : e.x; g.fillRect(x0, ROOF - 3, x1 - x0, 3); g.globalAlpha = 1; }
    g.textAlign = 'center'; g.font = '700 9px ' + W.sh.FONT; for (const f of FL) { g.globalAlpha = Math.min(1, f.s*2); g.fillStyle = '#1d1a18'; g.fillText(f.t, f.x + .7, f.y + .7); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); } g.globalAlpha = 1; };
  const hud = (g, C) => { const v = visit(C), A = C.A, F2 = W.sh.FONT, r = v.run; g.textAlign = 'center';
    if (A.run && (r.on || r.show > 0)) { const S = C.S, best = S.pk.best[v.a], tx = r.on ? 'RUN ' + fmt(r.t) + (best != null ? '   best ' + fmt(best) : '') + "   Edda " + fmt(A.run.edda) : r.msg; g.font = '800 10px ' + F2; const w = g.measureText(tx).width + 14; g.fillStyle = 'rgba(29,26,24,.82)'; g.fillRect(240 - w/2, 60, w, 15); g.fillStyle = r.on ? '#efe6d6' : '#f2c84b'; g.fillText(tx, 240, 71); }
    if (A === AREAS.shaft4 && B && !B.e.dead) { const e = B.e, w = 260, x = 240 - w/2; g.fillStyle = 'rgba(29,26,24,.8)'; g.fillRect(x - 4, 236, w + 8, 22); g.fillStyle = '#3d3631'; g.fillRect(x, 248, w, 6); g.fillStyle = '#c8a050'; g.fillRect(x, 248, w*Math.max(0, e.hp/e.max), 6);
      g.font = '700 8px ' + F2; g.fillStyle = '#efe6d6'; g.fillText('EDDA THE BELLRUNNER · ' + (B.st == 'dazed' ? 'she is down: hit her!' : B.ph == 1 ? 'jump the waves, hit her while she rests' : B.ph == 2 ? 'ring both side bells to bring her down' : 'slide under her charge'), 240, 245); } };
  for (const id of SHAFTS) Object.assign(AREAS[id], {move, pose, tick, drawOver, hud});
  AREAS.shaft1.reset = AREAS.shaft2.reset = AREAS.shaft3.reset = AREAS.shaft4.reset = () => { V = null; B = null; };
  // ---- art: the foes, Edda, the run board ----
  art.FOE.gull = (g, t, e) => { art.pen(g); const f = Math.sin(t*12 + e.ph)*5; g.fillStyle = '#d8d4cc'; g.beginPath(); g.ellipse(0, -8, 8, 4, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-2, -9); g.lineTo(-9, -12 - f); g.lineTo(3, -9); g.moveTo(-1, -9); g.lineTo(5, -13 - f); g.stroke(); g.fillStyle = '#e0a040'; g.fillRect(7, -9, 4, 2); g.fillStyle = '#1d1a18'; g.fillRect(4, -10, 1.6, 1.6); };
  art.FOE.slater = (g, t, e) => { art.pen(g); const s = Math.sin(t*10 + e.ph); g.fillStyle = '#5a6068'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-8, -9); g.lineTo(8, -10); g.lineTo(10, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#1d1a18'; g.lineWidth = 1; g.beginPath(); for (let i = -1; i <= 1; i++) { g.moveTo(i*5, -9); g.lineTo(i*5 + 1, -1); } g.stroke(); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i*4, 0); g.lineTo(i*4 + s*1.5, 2); g.stroke(); } g.fillStyle = '#efe6d6'; g.fillRect(7, -7, 1.6, 1.6); };
  art.FOE.edda = (g, t, e) => { art.pen(g); const k = B && B.e === e ? B : null, run = k && (k.st == 'run' || k.st == 'charge'), down = k && k.st == 'dazed', tell = k && /Tell$/.test(k.st), sw = run ? Math.sin(t*18)*5 : 0, dy = down ? 16 : tell && k.st == 'chargeTell' ? 5 : 0;
    if (down) { g.rotate(.9); }
    box(g, -4 + sw*.4, -12 + dy, 3.4, 12 - dy*.4, '#3d3631'); box(g, 1 - sw*.4, -12 + dy, 3.4, 12 - dy*.4, '#3d3631');   // legs
    box(g, -6, -28 + dy, 12, 17, '#6a5a8a');   // coat
    g.strokeStyle = '#c8553a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-3, -27 + dy); g.quadraticCurveTo(-12 - (run ? 6 : 0), -26 + dy + Math.sin(t*9)*2, -16 - (run ? 8 : 0), -22 + dy); g.stroke();   // a scarf
    box(g, -5, -37 + dy, 10, 10, '#e0c8a8'); g.fillStyle = '#5a3a28'; g.fillRect(-5, -38 + dy, 10, 3.4); g.fillStyle = '#1d1a18'; g.fillRect(1.5, -34 + dy, 2, 2);   // head and hair
    g.save(); g.translate(5, -25 + dy); g.rotate(tell ? -2 : run ? .6 + Math.sin(t*18)*.5 : .2); box(g, -1.4, 0, 2.8, 9, '#6a5a8a'); g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(-4, 15); g.quadraticCurveTo(-4, 9, 0, 9); g.quadraticCurveTo(4, 9, 4, 15); g.closePath(); g.fill(); g.stroke(); g.restore(); };   // a handbell
  const person0 = art.person; art.person = (g, look, t, walk, atk) => { if (look != 'runboard') return person0(g, look, t, walk, atk); art.pen(g); box(g, -1.5, -22, 3, 22, '#5a4c40'); box(g, -14, -34, 28, 18, '#2e3a36'); g.strokeStyle = '#efe6d6'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-10, -29 + i*5); g.lineTo(-2 + (i*7) % 9, -29 + i*5); g.moveTo(3, -29 + i*5); g.lineTo(10, -29 + i*5); } g.stroke(); };
  // ---- music: an original tune for the Shafts (WLMusic) ----
  const M = window.WLMusic; if (M && M.addArea) M.addArea('wilds_shafts', {n:"The Runners' Shafts", bpm:132, lead:'square', arpW:'triangle', bassW:'triangle', arp:'arp', bass:'walk', drums:'k.hsk.hs', echo:.25, form:['A', 'A', 'B', 'A'],
    A:{ch:'Em C G D Em C B B', mel:'E5 . G5 . B5 . G5 . | C6 . B5 . G5 . E5 . | D5 . G5 . B5 . D6 . | F#5 . . . A5 . . . | E5 . G5 . B5 . E6 . | C6 . . B5 A5 . G5 . | F#5 . D#5 . F#5 . B5 . | A5 . . . F#5 . . .'},
    B:{ch:'Am Em C D Am Em B B', mel:'A5 . C6 . E6 . C6 . | B5 . G5 . E5 . . . | G5 . A5 . B5 . C6 . | D6 . . . A5 . . . | C6 . B5 . A5 . E5 . | G5 . F#5 . E5 . . . | D#5 . F#5 . A5 . B5 . | B5 . . . - - - -'}}, []);
  W.shafts = {N, B:() => B, V:() => V, fmt, board, BELLS, ROOF, _set:o => { if (B) Object.assign(B, o); }};
})();
