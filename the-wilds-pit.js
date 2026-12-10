// THE WILDS · THE PIT OF ECHOES (the-wilds-pit.js, 30f). Jonah's brief Part 2, world 2 of 4: the COMBAT world.
// Built overnight Dec 10 while he slept: every name, number and rule is a proposal (MORNING-REPORT question 211).
// Seen from above. Arenas fill with waves of echoes (the Watch of Lowhaven, still drilling). Two new moves, only here:
//   GUARD (K, or the Guard button): a 0.25 s parry. Catch a strike inside it and the attacker staggers (hits on it count half again); an arrow flies back.
//   DODGE (Shift or L, or the Dodge button): a quick dash with no damage taken. Dodging through a strike is a "Close!" and feeds the combo.
// The COMBO meter grows with every hit, parry and close dodge (+5% damage each, up to +100%), fades after 3 s without one and breaks when you are hit.
// Every enemy strike is warned at least 0.6 s (a red arc or an aim line) and at most two enemies wind up at once.
// Elite: the Echo Sergeant (3-strike combos, guards from the front). Boss: Captain Hesk of the Watch, a gauntlet in three phases.
// Fires here do NOT count for "every fire" (noTier). Enemies grow with you like the Warden.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, AREAS = W.AREAS, TAU = Math.PI*2; if (!AREAS || !AREAS.crossing) return;
  const N = {parry:.25, parryCd:.75, dash:.22, dashSp:500, dashCd:.6, comboT:3, comboStep:.05, comboMax:20, stag:1.4, maxTell:2, arrowCap:4, spearCap:3, firstClear:{pit1:40, pit2:80}};
  // ---- the echoes ----
  const DEF = {pr:{n:'Echo Recruit', hp:18, sp:62, reach:30, combo:[.6], dmg:1, xp:14, cin:4, look:'warrior'},
    psp:{n:'Echo Spearman', hp:22, sp:56, reach:40, combo:[.7, .6], dmg:1, xp:16, cin:5, look:'warrior', spear:1},
    parc:{n:'Echo Archer', hp:14, sp:52, reach:0, ranged:1, combo:[.7], dmg:1, xp:14, cin:4, look:'archer'},
    psgt:{n:'Echo Sergeant', hp:70, sp:50, reach:34, combo:[.7, .6, .8], dmg:2, xp:60, cin:25, look:'tank', elite:1},
    pecho:{n:"Hesk's Echo", hp:1, sp:70, reach:32, combo:[.7], dmg:1, xp:0, cin:0, look:'warrior', echo:1},
    hesk:{n:'Captain Hesk', hp:1, sp:0, reach:0, combo:[], dmg:2, xp:600, cin:300, look:'warrior'}};
  for (const k in DEF) W.FOES[k] = {n:DEF[k].n, hp:1, dmg:0, xp:DEF[k].xp, cin:DEF[k].cin, sp:0, w:k == 'hesk' ? 22 : 16, h:k == 'hesk' ? 34 : 26};
  const scale = S => W.stair ? W.stair.scale(S) : 1;
  const seen = (S, a) => !!(S.pit && S.pit.seen && S.pit.seen[a]);
  // ---- the places ----
  const pit = o => Object.assign({view:'top', tune:'wilds_pit', sky:['#4a4440', '#6a625a'], noTier:1, combat:1, people:[], foes:[]}, o);
  AREAS.pit1 = pit({n:'The Echo Steps', w:900, h:480, mapIf:S => seen(S, 'pit1'), arena:{x:250, y:20, w:640, h:440},
    gates:[{id:'west', x:24, y:240, to:['crossing', 'pit'], label:'The Sunken Crossing'}, {id:'east', x:876, y:240, to:null, label:'The Ring of Echoes', shut:'The way on stays shut until the Steps are quiet.'}],
    fires:[{id:'pit1a', x:90, y:240}], spawn:{x:60, y:240}, solids:[[400, 120, 40, 40], [400, 320, 40, 40], [700, 200, 30, 80]],
    waves:[['pr'], ['parc'], ['pr', 'pr', 'psp']], hints:['An echo of the Watch. Watch for the red arc, then press Guard (K) just before it strikes.', 'An archer. When the line lights up, Dodge (Shift or L) out of it, or Guard to send the arrow back.', 'Three at once. Keep your combo going.']});
  AREAS.pit2 = pit({n:'The Ring of Echoes', w:760, h:560, mapIf:S => seen(S, 'pit2'), arena:{x:170, y:20, w:570, h:520},
    gates:[{id:'west', x:24, y:280, to:['pit1', 'east'], label:'The Echo Steps'}, {id:'east', x:736, y:280, to:null, label:"The Captain's Floor", shut:'The way on stays shut until the Ring is quiet.'}],
    fires:[{id:'pit2a', x:80, y:280}], spawn:{x:60, y:280}, solids:[[300, 150, 36, 36], [560, 150, 36, 36], [300, 380, 36, 36], [560, 380, 36, 36]],
    waves:[['pr', 'pr', 'pr'], ['pr', 'pr', 'parc'], ['psp', 'psp', 'parc'], ['psgt'], ['pr', 'pr', 'psp', 'psp', 'parc'], ['psgt', 'parc', 'parc', 'psp']], hints:['', '', '', 'An Echo Sergeant. He guards from the front: get behind him, or Guard his third strike.', '', 'The last wave.']});
  AREAS.pit3 = pit({n:"The Captain's Floor", w:760, h:560, mapIf:S => seen(S, 'pit3'),
    gates:[{id:'west', x:24, y:280, to:['pit2', 'east'], label:'The Ring of Echoes'}, {id:'home', x:700, y:60, door:1, to:['crossing', 'pit'], label:'The Sunken Crossing'}],
    fires:[{id:'pit3a', x:70, y:280}], spawn:{x:60, y:280}, solids:[[250, 100, 30, 30], [250, 430, 30, 30], [600, 470, 30, 30]]});
  const PITS = ['pit1', 'pit2', 'pit3'];
  const door = AREAS.crossing.gates.find(q => q.id == 'pit'); if (door) { door.to = ['pit1', 'west']; delete door.shut; }
  if (W.ROUTE) for (const a of PITS) if (!W.ROUTE.includes(a)) W.ROUTE.push(a);
  // ---- state for this visit ----
  let V = null, B = null; const FL = [];
  const idOf = A => Object.keys(AREAS).find(k => AREAS[k] === A);
  const visit = C => { const P = C.P; if (V && V.p === P) return V; const S = C.S, id = idOf(C.A);
    V = {p:P, a:id, active:false, wave:-1, waveT:0, list:[], arrows:[], combo:0, comboT:0, parry:0, parryCd:0, dash:0, dashCd:0, dx:0, dy:0, act:'plain', actT:0, n:0};
    S.pit = S.pit || {}; S.pit.seen = S.pit.seen || {}; S.pit.clr = S.pit.clr || {}; S.pit.won = S.pit.won || {}; if (!S.pit.seen[id]) { S.pit.seen[id] = 1; W.sh.save(); }
    B = null; return V; };
  const flt = (x, y, t, c) => FL.push({x, y, t, c:c || '#efe6d6', s:1});
  const nag = (e, t) => { const now = performance.now(); if (now - (e.nagT || 0) < 900) return; e.nagT = now; flt(e.x, e.y - 48, t, '#b9a88e'); };   // a refusal, at most about once a second
  const snd = (f, d) => { try { window.Arcade && Arcade.tone && Arcade.tone(f, d || .06); } catch (e) {} };
  const rock = (A, x, y) => (A.solids || []).some(b => x + 6 > b[0] && x - 6 < b[0] + b[2] && y > b[1] - 6 && y - 6 < b[1] + b[3]);
  // ---- Guard and Dodge ----
  const press = (c, C) => { const v = visit(C), P = C.P;
    if (c == 'guard') { if (v.parryCd <= 0) { v.parry = N.parry; v.parryCd = N.parryCd; snd(560, .04); } return true; }
    if (c == 'dodge') { if (v.dashCd <= 0) { const k = W.sh.keys, mx = (k.right ? 1 : 0) - (k.left ? 1 : 0), my = (k.down ? 1 : 0) - (k.up ? 1 : 0), l = Math.hypot(mx, my); v.dx = l ? mx/l : P.fx; v.dy = l ? my/l : P.fy; v.dash = N.dash; v.dashCd = N.dashCd; P.inv = Math.max(P.inv, N.dash + .03); C.puff(P.x, P.y, '#b9a88e', 5); snd(380, .04); } return true; }
    return false; };
  // ---- combo ----
  const comboMul = () => 1 + N.comboStep*Math.min(V ? V.combo : 0, N.comboMax);
  const addCombo = n => { if (!V) return; V.combo += n; V.comboT = N.comboT; };
  // a strike reaching you: parried, dodged ("Close!") or it lands
  const strike = (C, e, dmg, gold) => { const v = V, P = C.P;
    if (v.parry > 0) { addCombo(2); v.act = 'parry'; v.actT = 1.2; flt(P.x, P.y - 40, 'Parry!', '#f2c84b'); snd(900, .08); C.puff(P.x + (e.x - P.x)*.5, P.y - 14 + (e.y - P.y)*.5, '#f2c84b', 10); return 'parry'; }
    if (v.dash > 0) { addCombo(1); v.act = 'dodge'; v.actT = .8; flt(P.x, P.y - 40, 'Close!', '#9fd0e8'); return 'dodge'; }
    if (P.inv > 0) return 'inv';
    C.hurt(dmg, e.x, e.y); v.combo = 0; return 'hit'; };
  // ---- hitting echoes: everything in the Pit goes through here (e.boss + this wrapper, like Edda) ----
  const kill = (e, D) => { const d = W.play.dbg(), S = W.sh.S(); e.dead = true; e.hp = 0; if (!D.echo) W.tiers && W.tiers.onKill(S, e.k); if (D.xp) d.gain(D.xp, D.cin, e.x, e.y); };
  const pitHit = (e, dd) => { if (e.dead || !V) return; const d = W.play.dbg(), P = d.P, D = DEF[e.k];
    if (e.k == 'hesk') return heskHit(e, dd);
    if (D.echo) { nag(e, 'Only an echo: Guard its strike'); return; }
    let m = comboMul(); if (e.stag > 0) m *= 1.5;
    if (D.elite && e.stag <= 0) { const tx = P.x - e.x, ty = P.y - e.y, l = Math.hypot(tx, ty) || 1; if ((tx*e.fx + ty*e.fy)/l > .3) { m *= .25; flt(e.x, e.y - 48, 'Guarded', '#b9a88e'); } }
    const n = Math.max(1, Math.round(dd*m)); e.hp -= n; e.hurt = .15; flt(e.x, e.y - 34, '' + n); addCombo(1); snd(300, .05);
    if (e.hp <= 0) { kill(e, D); C0 && C0.puff(e.x, e.y - 10, '#9fd0e8', 12); } };
  let C0 = null;
  const hit0 = W.boss && W.boss.hit; if (W.boss) W.boss.hit = (e, d) => e.pit ? pitHit(e, d) : hit0(e, d);
  // ---- spawning ----
  const spawn = (C, k, x, y) => { const D = DEF[k], hp = Math.round(D.hp*scale(C.S)), e = {i:2000 + (V.n++), k, x, y, hx:x, hy:y, dir:-1, hp, max:hp, mode:'idle', tm:0, hurt:0, ph:Math.random()*6, lo:0, hi:99999, own:1, boss:1, pit:1, st:'move', t:0, cd:.8 + Math.random()*.8, ci:0, fx:-1, fy:0, stag:0, atkT:0, echo:D.echo ? 1 : 0};
    C.foes.push(e); V.list.push(e); return e; };
  const spawnWave = (C, A) => { const ks = A.waves[V.wave], R = A.arena, P = C.P;
    ks.forEach((k, i) => { let x, y, n = 0; do { x = R.x + 40 + Math.random()*(R.w - 80); y = R.y + 40 + Math.random()*(R.h - 80); } while (n++ < 30 && (Math.hypot(x - P.x, y - P.y) < 200 || rock(A, x, y))); spawn(C, k, x, y); C.puff(x, y - 10, '#9fd0e8', 10); });
    const h = A.hints && A.hints[V.wave]; W.sh.say('Wave ' + (V.wave + 1) + ' of ' + A.waves.length + (h ? '. ' + h : ''), h ? 6 : 2.5); snd(220, .2); };
  // ---- the echoes' minds ----
  const tells = C => C.foes.filter(e => e.pit && !e.dead && (e.st == 'tell')).length;
  const think = (dt, C, e) => { const D = DEF[e.k], P = C.P, A = C.A, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, ux = dx/dist, uy = dy/dist;
    e.atkT -= dt; if (e.stag > 0) { e.stag -= dt; return; } e.t -= dt; e.cd -= dt;
    const go = (vx, vy, sp) => { const ox = e.x, oy = e.y; e.x += vx*sp*dt; if (rock(A, e.x, e.y)) e.x = ox; e.y += vy*sp*dt; if (rock(A, e.x, e.y)) e.y = oy; e.x = Math.max(20, Math.min(A.w - 20, e.x)); e.y = Math.max(30, Math.min(A.h - 10, e.y)); };
    for (const o of C.foes) if (o !== e && o.pit && !o.dead) { const ox = e.x - o.x, oy = e.y - o.y, l = Math.hypot(ox, oy); if (l < 22 && l > 0) { e.x += ox/l*30*dt; e.y += oy/l*30*dt; } }
    if (e.st == 'move') { e.fx = ux; e.fy = uy; e.dir = ux >= 0 ? 1 : -1;
      if (D.ranged) { if (dist < 150) go(-ux, -uy, D.sp); else if (dist > 230) go(ux, uy, D.sp); if (dist < 280 && e.cd <= 0 && tells(C) < N.maxTell) { e.st = 'tell'; e.t = D.combo[0]; e.ci = 0; } }
      else { if (dist > D.reach - 4) go(ux, uy, D.sp); if (dist <= D.reach + 6 && e.cd <= 0 && tells(C) < N.maxTell) { e.st = 'tell'; e.t = D.combo[0]; e.ci = 0; } } }
    else if (e.st == 'tell') { if (e.t <= 0) { e.atkT = .16;
        if (D.ranged) { if (V.arrows.length < N.arrowCap) V.arrows.push({x:e.x + e.fx*10, y:e.y - 14 + e.fy*10, vx:e.fx*230, vy:e.fy*230, t:2.2, own:e}); snd(500, .04); e.st = 'recover'; e.t = 1.2; return; }
        const inArc = Math.hypot(P.x - e.x, P.y - e.y) <= D.reach + 10 && ((P.x - e.x)*e.fx + (P.y - e.y)*e.fy) > -4;
        if (inArc) { const r = strike(C, e, D.dmg); if (r == 'parry') { if (D.echo) { kill(e, D); C.puff(e.x, e.y - 12, '#9fd0e8', 16); flt(e.x, e.y - 40, 'Shattered!', '#9fd0e8'); return; } e.stag = N.stag; e.st = 'move'; e.cd = 1; return; } }
        e.x += e.fx*8; e.y += e.fy*8; e.ci++; if (e.ci < D.combo.length) { e.st = 'tell'; e.t = D.combo[e.ci]; } else { e.st = 'recover'; e.t = 1; } } }
    else if (e.st == 'recover') { if (e.t <= 0) { e.st = 'move'; e.cd = .8 + Math.random()*.8; } } };
  // ---- each step ----
  const tick = (dt, C) => { C0 = C; const P = C.P, A = C.A, S = C.S, v = visit(C), id = v.a;
    v.parry -= dt; v.parryCd -= dt; v.dashCd -= dt; v.actT -= dt; if (v.comboT > 0) { v.comboT -= dt; if (v.comboT <= 0) v.combo = 0; }
    if (v.dash > 0) { v.dash -= dt; const ox = P.x, oy = P.y; P.x += v.dx*N.dashSp*dt; if (rock(A, P.x, P.y)) P.x = ox; P.y += v.dy*N.dashSp*dt; if (rock(A, P.x, P.y)) P.y = oy; P.x = Math.max(8, Math.min(A.w - 6, P.x)); P.y = Math.max(30, Math.min(A.h - 6, P.y)); }
    for (const f of FL) { f.y -= 22*dt; f.s -= dt; } for (let i = FL.length - 1; i >= 0; i--) if (FL[i].s <= 0) FL.splice(i, 1);
    // resting at the fire calls the foes back: a wave or a fight in progress starts again
    if (v.list.some(e => !e.dead && !C.foes.includes(e))) { v.list = []; v.active = false; v.wave = -1; v.arrows = []; B = null; }
    // waves
    if (A.waves) { const clr = !!S.pit.clr[id], gE = A.gates.find(q => q.id == 'east'); gE.to = S.pit.won[id] ? (id == 'pit1' ? ['pit2', 'west'] : ['pit3', 'west']) : null;
      A.people = clr && !v.active ? [{id:'gong', look:'gong', x:A.arena.x + A.arena.w/2, y:A.arena.y + A.arena.h/2}] : [];
      const R = A.arena, inside = P.x > R.x && P.x < R.x + R.w && P.y > R.y && P.y < R.y + R.h;
      if (!v.active && !clr && inside) { v.active = true; v.wave = 0; v.list = []; spawnWave(C, A); }
      if (v.active && !v.list.some(e => !e.dead)) { v.waveT += dt; if (v.waveT > 1.6) { v.waveT = 0; v.wave++; v.list = []; if (v.wave < A.waves.length) spawnWave(C, A); else cleared(C, A, id); } } }
    for (const e of C.foes) if (e.pit && !e.dead && e.k != 'hesk') think(dt, C, e);
    // arrows (and the Captain's spears)
    for (const a of v.arrows) { a.x += a.vx*dt; a.y += a.vy*dt; a.t -= dt; if (rock(A, a.x, a.y + 14)) a.t = 0;
      if (a.back) { for (const e of C.foes) if (e.pit && !e.dead && !e.echo && e.k != 'hesk' && Math.hypot(e.x - a.x, e.y - 14 - a.y) < 14) { pitHit(e, Math.max(1, Math.round(e.max*.25))); a.t = 0; break; } continue; }
      if (Math.hypot(P.x - a.x, P.y - 14 - a.y) < 11) { const r = strike(C, a.own || {x:a.x, y:a.y}, a.dmg || 1); if (r == 'parry') { a.vx *= -1.2; a.vy *= -1.2; a.back = 1; a.t = 1.5; } else if (r == 'hit' || r == 'inv') a.t = 0; else a.pass = 1; } }
    v.arrows = v.arrows.filter(a => a.t > 0 && a.x > -20 && a.x < A.w + 20 && a.y > -20 && a.y < A.h + 20);
    if (id == 'pit3') captain(dt, C); };
  const cleared = (C, A, id) => { const S = C.S; V.active = false; const first = !S.pit.won[id]; S.pit.clr[id] = 1; S.pit.won[id] = 1; if (first && N.firstClear[id]) { S.cin += N.firstClear[id]; flt(C.P.x, C.P.y - 50, '+' + N.firstClear[id] + ' cinders', '#f2c84b'); }
    W.sh.say(A.n + ' is quiet. The way on is open.', 4); W.sh.save(); snd(700, .2); };
  const gong = () => { const C = C0; W.sh.talk({who:'The gong', text:'Ring it, and the echoes come back to fight again.', choices:[{t:'Ring it', fn:() => { const S = W.sh.S(), id = V && V.a; if (!id || !AREAS[id].waves) return; S.pit.clr[id] = 0; V.active = false; V.wave = -1; snd(180, .4); W.sh.say('The gong sounds. They are coming back. The way on stays open after.', 3); S.pit.again = S.pit.again || {}; S.pit.again[id] = 1; }}, {t:'Not now', fn:() => {}}]}); };
  const talk0 = W.story.talk; W.story.talk = id => id == 'gong' ? gong() : talk0(id);
  // ---- Captain Hesk of the Watch: a gauntlet in three phases ----
  const phaseOf = e => e.hp > e.max*.66 ? 1 : e.hp > e.max*.33 ? 2 : 3;
  const spawnHesk = C => { const e = spawn(C, 'hesk', 560, 280); e.hp = e.max = Math.round(200*scale(C.S)); B = {e, ph:1, st:'move', t:1, ci:0, echoes:[], dodges:0, ring:null, lastAct:'', aim:null};
    W.sh.lines('Captain Hesk', ['Fall in, recruit. You are late.', 'The water is at the stairs. We hold the Pit until the last of them is out.', 'Show me you can hold it too.']); };
  const exposed = () => B.st == 'stag' || (B.ph == 1 && B.st == 'rest') || (B.ph == 3 && B.st == 'rest');
  const heskHit = (e, dd) => { if (!B || B.e !== e) return; const P = W.play.dbg().P, v = V;
    if (!exposed()) { if (B.ph == 1) { const tx = P.x - e.x, ty = P.y - e.y, l = Math.hypot(tx, ty) || 1; if ((tx*e.fx + ty*e.fy)/l > .2) { nag(e, 'Blocked'); return; } } else { nag(e, B.ph == 2 ? 'Behind her echoes' : 'Too quick'); return; } }
    const act = v.actT > 0 ? v.act : 'plain'; let m = comboMul(); if (B.lastAct && act != B.lastAct) { m *= 1.5; flt(e.x, e.y - 60, 'Fresh!', '#f2c84b'); } B.lastAct = act; if (B.st == 'stag') m *= 1.5;
    const n = Math.max(1, Math.round(dd*m)); e.hp -= n; e.hurt = .15; flt(e.x, e.y - 40, '' + n); addCombo(1); snd(300, .05); if (e.hp <= 0) kill(e, DEF.hesk); };
  const callEchoes = C => { B.echoes = [spawn(C, 'pecho', B.e.x - 70, B.e.y - 60), spawn(C, 'pecho', B.e.x - 70, B.e.y + 60)]; flt(B.e.x, B.e.y - 60, 'To me, Watch!', '#9fd0e8'); };
  const captain = (dt, C) => { const P = C.P, S = C.S; S.seen = S.seen || {}; if (S.seen.hesk) { B = null; return; }
    if (B && !C.foes.includes(B.e) && !B.e.dead) B = null;
    if (!B) { if (P.x > 200) spawnHesk(C); else return; }
    const e = B.e; if (e.dead) return beaten(C);
    const dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1;
    const np = phaseOf(e); if (np != B.ph) { B.ph = np; for (const q of B.echoes) if (!q.dead) { q.dead = true; } B.echoes = []; V.arrows = V.arrows.filter(a => !a.spear); B.st = 'rest'; B.t = 1.5; B.dodges = 0; flt(e.x, e.y - 70, np == 2 ? 'Watch! To me!' : 'Then the chain.', '#f2c84b'); }
    B.t -= dt; const st = B.st;
    if (st != 'tell') { e.fx = dx/dist; e.fy = dy/dist; } e.dir = e.fx >= 0 ? 1 : -1;
    const step = (ux, uy, sp) => { const ox = e.x, oy = e.y; e.x += ux*sp*dt; if (rock(C.A, e.x, e.y)) e.x = ox; e.y += uy*sp*dt; if (rock(C.A, e.x, e.y)) e.y = oy; };
    if (B.ph == 2 && st != 'stag' && B.echoes.length && !B.echoes.some(q => !q.dead)) { B.echoes = []; B.st = 'stag'; B.t = 3; flt(e.x, e.y - 70, 'Her echoes are gone! Hit her!', '#f2c84b'); return; }
    if (st == 'stag') { if (B.t <= 0) { B.st = 'rest'; B.t = 1; } return; }
    if (st == 'rest') { if (B.t <= 0) { B.dodgedThis = 0;
        if (B.ph == 1) { B.st = 'move'; B.t = 3; }
        else if (B.ph == 2) { if (!B.echoes.some(q => !q.dead)) callEchoes(C); B.st = 'spearTell'; B.t = .8; B.aim = {x:dx/dist, y:dy/dist}; }
        else { B.st = 'ringTell'; B.t = .8; } } return; }
    if (B.ph == 1) {
      if (st == 'move') { if (dist > 34) step(dx/dist, dy/dist, 70); if (dist <= 40 || B.t <= 0) { B.st = 'tell'; B.ci = 0; B.t = [.7, .6, .8][0]; } }
      else if (st == 'tell') { if (B.t <= 0) { const gold = B.ci == 2, inArc = dist <= 46 && (dx*e.fx + dy*e.fy) > -4; let r = 'miss'; if (inArc) r = strike(C, e, 2, gold); e.x += e.fx*10; e.y += e.fy*10;
          if (r == 'parry' && gold) { B.st = 'stag'; B.t = 3; flt(e.x, e.y - 70, 'She staggers!', '#f2c84b'); return; }
          B.ci++; if (B.ci < 3) { B.t = [.7, .6, .8][B.ci]; e.fx = dx/dist; e.fy = dy/dist; } else { B.st = 'rest'; B.t = 2; } } } }
    else if (B.ph == 2) {
      if (dist < 140) step(-dx/dist, -dy/dist, 50);
      if (st == 'spearTell') { if (B.t <= 0) { if (V.arrows.filter(a => a.spear).length < N.spearCap) V.arrows.push({x:e.x, y:e.y - 18, vx:B.aim.x*260, vy:B.aim.y*260, t:2.5, own:e, dmg:2, spear:1}); snd(420, .06); B.st = 'rest'; B.t = 2; } else B.aim = {x:dx/dist, y:dy/dist}; } }
    else {
      if (st == 'ringTell') { if (B.t <= 0) { B.st = 'ring'; B.ring = {r:16, hit:0, ok:0}; } }
      else if (st == 'ring') { const R = B.ring; R.r += 220*dt; if (!R.hit && !R.ok && Math.abs(dist - R.r) < 12) { if (V.dash > 0) { R.ok = 1; B.dodges++; addCombo(1); V.act = 'dodge'; V.actT = .8; flt(P.x, P.y - 40, 'Close! ' + B.dodges + ' of 3', '#9fd0e8'); } else if (P.inv <= 0) { R.hit = 1; C.hurt(2, e.x, e.y); B.dodges = 0; V.combo = 0; } else R.ok = 1; }
        if (R.r > 320) { B.ring = null; if (B.dodges >= 3) { B.dodges = 0; B.st = 'stag'; B.t = 3; flt(e.x, e.y - 70, 'She is winded! Hit her!', '#f2c84b'); } else { B.st = 'rest'; B.t = 2; } } } } };
  const beaten = C => { const S = C.S; S.seen.hesk = 1; for (const q of (B && B.echoes) || []) q.dead = true; B = null; V.arrows = []; W.sh.save();
    W.sh.lines('Captain Hesk', ['Good. That is how you hold a line.', 'The last of them got out, you know. We held the stairs until the end.', 'Dismissed. All of you. Go home.']);
    W.sh.say('The echoes of the Watch are gone. The door at the top right leads back to the Sunken Crossing.', 6); };
  // ---- drawing ----
  const art = W.art, box = (g, x, y, w, h, c) => art.box(g, x, y, w, h, c);
  const drawOver = (g, t, C) => { const v = visit(C), P = C.P;
    if (C.A.arena && v.active) { const R = C.A.arena; g.strokeStyle = 'rgba(159,208,232,.35)'; g.lineWidth = 2; g.setLineDash([6, 6]); g.strokeRect(R.x, R.y, R.w, R.h); g.setLineDash([]); }
    for (const e of C.foes) { if (!e.pit || e.dead) continue; const D = DEF[e.k];
      if (e.st == 'tell' && !D.ranged) { const a = Math.atan2(e.fy, e.fx), r = D.reach + 10, last = e.ci == D.combo.length - 1 && D.combo.length == 3; g.fillStyle = last ? 'rgba(242,200,75,.4)' : 'rgba(200,85,58,.35)'; g.beginPath(); g.moveTo(e.x, e.y - 8); g.arc(e.x, e.y - 8, r*(1 - Math.max(0, Math.min(1, e.t/D.combo[e.ci]))*.5), a - .9, a + .9); g.closePath(); g.fill(); g.strokeStyle = last ? '#f2c84b' : '#c8553a'; g.lineWidth = 1.5; g.beginPath(); g.arc(e.x, e.y - 8, r, a - .9, a + .9); g.stroke(); }
      if (e.st == 'tell' && D.ranged) { g.strokeStyle = 'rgba(200,85,58,' + (.4 + .4*Math.sin(t*20)) + ')'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(e.x, e.y - 14); g.lineTo(e.x + e.fx*300, e.y - 14 + e.fy*300); g.stroke(); g.setLineDash([]); }
      if (e.stag > 0) { g.fillStyle = '#f2c84b'; for (let i = 0; i < 3; i++) { const an = t*5 + i*TAU/3; g.fillRect(e.x + Math.cos(an)*9 - 1.5, e.y - 34 + Math.sin(an)*3 - 1.5, 3, 3); } } }
    if (B && !B.e.dead) { const e = B.e;
      if (B.st == 'tell') { const a = Math.atan2(e.fy, e.fx), gold = B.ci == 2; g.fillStyle = gold ? 'rgba(242,200,75,.45)' : 'rgba(200,85,58,.38)'; g.beginPath(); g.moveTo(e.x, e.y - 10); g.arc(e.x, e.y - 10, 50, a - 1, a + 1); g.closePath(); g.fill(); }
      if (B.st == 'spearTell' && B.aim) { g.strokeStyle = 'rgba(200,85,58,' + (.5 + .4*Math.sin(t*20)) + ')'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(e.x, e.y - 18); g.lineTo(e.x + B.aim.x*400, e.y - 18 + B.aim.y*400); g.stroke(); g.setLineDash([]); }
      if (B.st == 'ringTell') { g.strokeStyle = 'rgba(242,200,75,' + (.4 + .5*Math.sin(t*20)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(e.x, e.y - 6, 24, 0, TAU); g.stroke(); }
      if (B.ring) { g.strokeStyle = 'rgba(120,110,100,.95)'; g.lineWidth = 6; g.beginPath(); g.arc(e.x, e.y - 6, B.ring.r, 0, TAU); g.stroke(); g.strokeStyle = '#1d1a18'; g.lineWidth = 1; g.stroke(); }
      if (B.st == 'stag') { g.fillStyle = '#f2c84b'; for (let i = 0; i < 3; i++) { const an = t*5 + i*TAU/3; g.fillRect(e.x + Math.cos(an)*12 - 1.5, e.y - 46 + Math.sin(an)*3 - 1.5, 3, 3); } } }
    for (const a of v.arrows) { const l = Math.hypot(a.vx, a.vy) || 1, ux = a.vx/l, uy = a.vy/l; art.pen(g); g.strokeStyle = a.back ? '#f2c84b' : a.spear ? '#5a4c40' : '#1d1a18'; g.lineWidth = a.spear ? 2.5 : 1.5; g.beginPath(); g.moveTo(a.x - ux*(a.spear ? 14 : 8), a.y - uy*(a.spear ? 14 : 8)); g.lineTo(a.x + ux*4, a.y + uy*4); g.stroke(); }
    if (v.parry > 0) { const a = Math.atan2(P.fy, P.fx); g.strokeStyle = '#f2c84b'; g.lineWidth = 3; g.beginPath(); g.arc(P.x, P.y - 12, 16, a - 1.2, a + 1.2); g.stroke(); }
    if (v.dash > 0) { g.fillStyle = 'rgba(239,230,214,.35)'; for (let i = 1; i <= 3; i++) g.fillRect(P.x - v.dx*i*10 - 4, P.y - 22 - v.dy*i*10, 8, 20); }
    g.textAlign = 'center'; g.font = '700 9px ' + W.sh.FONT; for (const f of FL) { g.globalAlpha = Math.min(1, f.s*2); g.fillStyle = '#1d1a18'; g.fillText(f.t, f.x + .7, f.y + .7); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); } g.globalAlpha = 1; };
  const hud = (g, C) => { const v = visit(C), F2 = W.sh.FONT, A = C.A; g.textAlign = 'center';
    if (v.combo > 0) { const tx = 'COMBO x' + v.combo + '   +' + Math.round((comboMul() - 1)*100) + '%'; g.font = '800 10px ' + F2; const w = Math.max(90, g.measureText(tx).width + 14); g.fillStyle = 'rgba(29,26,24,.82)'; g.fillRect(240 - w/2, 58, w, 19); g.fillStyle = '#f2c84b'; g.fillText(tx, 240, 69); g.fillStyle = '#3d3631'; g.fillRect(240 - w/2 + 4, 72, w - 8, 3); g.fillStyle = '#f2c84b'; g.fillRect(240 - w/2 + 4, 72, (w - 8)*Math.max(0, v.comboT/N.comboT), 3); }
    if (A.waves && v.active) { g.font = '700 8px ' + F2; g.fillStyle = '#efe6d6'; g.fillText('WAVE ' + (v.wave + 1) + ' / ' + A.waves.length, 240, 88); }
    g.textAlign = 'left'; g.font = '700 7px ' + F2; const gt = 'K: Guard ' + (v.parryCd > 0 ? '...' : 'ready') + '   Shift/L: Dodge ' + (v.dashCd > 0 ? '...' : 'ready'); g.fillStyle = '#1d1a18'; g.fillText(gt, 8.6, 262.6); g.fillStyle = '#b9a88e'; g.fillText(gt, 8, 262);
    if (B && !B.e.dead) { const e = B.e, w = 260, x = 240 - w/2; g.fillStyle = 'rgba(29,26,24,.8)'; g.fillRect(x - 4, 226, w + 8, 22); g.fillStyle = '#3d3631'; g.fillRect(x, 238, w, 6); g.fillStyle = '#c8553a'; g.fillRect(x, 238, w*Math.max(0, e.hp/e.max), 6);
      g.textAlign = 'center'; g.font = '700 8px ' + F2; g.fillStyle = '#efe6d6'; g.fillText('CAPTAIN HESK · ' + (B.st == 'stag' ? 'she is open: hit her!' : B.ph == 1 ? 'Guard the gold third strike, or hit her from behind' : B.ph == 2 ? 'Guard each echo\'s strike to shatter it' : 'Dodge through the chain three times'), 240, 235); } };
  for (const id of PITS) Object.assign(AREAS[id], {tick, drawOver, hud, press});
  // ---- art: echoes of the Watch (people drawn pale and see-through), the Captain, the gong ----
  const echo = look => (g, t, e) => { const D = DEF[e.k]; g.save(); g.fillStyle = D.elite ? 'rgba(242,200,75,.5)' : 'rgba(159,208,232,.45)'; g.beginPath(); g.ellipse(0, 0, D.elite ? 12 : 9, 3, 0, 0, TAU); g.fill(); g.fillStyle = D.elite ? 'rgba(242,200,75,.22)' : 'rgba(159,208,232,.3)'; g.beginPath(); g.ellipse(0, -13, 12, 17, 0, 0, TAU); g.fill(); g.globalAlpha *= e.stag > 0 ? .4 : .58; if (e.stag > 0) g.rotate(.25); art.person(g, look, t, e.st == 'move', e.atkT > 0 ? e.atkT/.16 : 0); g.restore();
    if (D.spear) { art.pen(g); g.strokeStyle = '#5a4c40'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, -16); g.lineTo(e.st == 'tell' ? 14 : 22, -18); g.stroke(); } if (D.elite) { box(g, -6, -31, 12, 3, '#c8a050'); } };
  art.FOE.pr = echo('warrior'); art.FOE.psp = echo('warrior'); art.FOE.parc = echo('archer'); art.FOE.psgt = echo('tank'); art.FOE.pecho = echo('warrior');
  art.FOE.hesk = (g, t, e) => { g.save(); g.fillStyle = 'rgba(200,85,58,.35)'; g.beginPath(); g.ellipse(0, 0, 14, 4, 0, 0, TAU); g.fill(); g.scale(1.3, 1.3); if (B && B.st == 'stag') g.rotate(.2); art.person(g, 'warrior', t, B && B.st == 'move', B && B.st == 'tell' && B.t < .1 ? .8 : 0); box(g, -2, -34, 4, 6, '#c8553a'); box(g, -1, -38, 7, 4, '#c8553a'); g.restore(); };
  const person0 = art.person; art.person = (g, look, t, walk, atk) => { if (look != 'gong') return person0(g, look, t, walk, atk); art.pen(g); box(g, -12, -30, 3, 30, '#5a4c40'); box(g, 9, -30, 3, 30, '#5a4c40'); box(g, -12, -32, 24, 3, '#5a4c40'); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(0, -18, 8, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#e0c070'; g.beginPath(); g.arc(-2, -20, 2.5, 0, TAU); g.fill(); };
  // ---- music: an original tune for the Pit (WLMusic) ----
  const M = window.WLMusic; if (M && M.addArea) M.addArea('wilds_pit', {n:'The Pit of Echoes', bpm:120, lead:'sawtooth', arpW:'square', bassW:'triangle', arp:'stab', bass:'walk', drums:'k..sk.s.', echo:.35, form:['A', 'A', 'B', 'A'],
    A:{ch:'Dm Dm Bb C Dm Dm A A', mel:'D5 . . D5 F5 . E5 . | D5 . A4 . D5 . . . | F5 . . F5 A#5 . A5 . | G5 . E5 . C5 . . . | D5 . . D5 F5 . A5 . | D6 . C6 . A5 . . . | C#5 . E5 . A5 . G5 . | E5 . . . C#5 . . .'},
    B:{ch:'Gm Gm Dm Dm Bb C A A', mel:'G5 . A#5 . D6 . A#5 . | A5 . G5 . D5 . . . | F5 . A5 . D6 . A5 . | F5 . E5 . D5 . . . | A#5 . . A5 G5 . F5 . | E5 . G5 . C6 . . . | A5 . . . C#6 . . . | A5 . . . - - - -'}}, []);
  W.pit = {N, DEF, V:() => V, B:() => B, press, spawn:(k, x, y) => C0 && spawn(C0, k, x, y), _set:o => { if (B) Object.assign(B, o); }};
})();
