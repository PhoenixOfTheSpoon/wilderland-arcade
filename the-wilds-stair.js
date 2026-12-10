// THE WILDS · THE DROWNED STAIR (the-wilds-stair.js, 30d). Jonah's brief Part 2, first place ("wilds-ascensions-and-drowned-stair.txt"); story in specs/the-wilds.md.
// Built overnight Dec 10 while he slept: every name, number and rule is a proposal (MORNING-REPORT).
// A climb seen from the side that goes DOWN, ledge by ledge, with the water coming down the stair after you. At the bottom: the Tide Warden (a figure, three phases).
// It opens from the Wreckers' Climb east gate. Its two fires do NOT count for "every fire" in the tier lists (A.noTier) until Jonah says.
// Hooks used (the-wilds-play.js): A.tick(dt, C), A.drawOver(g, t, C), A.hud(g, C); foes with own:1 run their own code here. C = play's context (P, S, foes, hurt, fl, puff, snd).
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, AREAS = W.AREAS, TAU = Math.PI*2; if (!AREAS || !AREAS.wreck) return;
  // ---- enemies of the Stair (they use the engine's walkers, chargers and fliers) ----
  W.FOES.drowned = {n:'Drowned One', hp:16, dmg:1, xp:14, cin:4, sp:28, w:16, h:26};
  W.FOES.eel = {n:'Stair Eel', hp:11, dmg:1, xp:13, cin:4, sp:180, w:30, h:10, charge:1, tele:.7};
  W.FOES.wisp = {n:'Bubble Wisp', hp:7, dmg:1, xp:10, cin:3, sp:44, w:16, h:16, fly:1};
  W.FOES.warden = {n:'The Tide Warden', hp:1, dmg:0, xp:400, cin:200, sp:0, w:26, h:56};
  // ---- the place ----
  const FLOOR = 2400, ARENA = 2260, L = [160, 420, 680, 940, 1200, 1460, 1720, 1980];
  const solids = []; L.forEach((y, i) => solids.push(i % 2 ? [300, y, 1100, 30] : [0, y, 1100, 30])); solids.push([0, FLOOR, 1400, 200]);
  AREAS.dstair = {n:'The Drowned Stair', view:'side', w:1400, h:2600, tune:'wilds_stair', sky:['#1c2a36', '#2f4a58'], noTier:1,
    gates:[{id:'west', x:24, y:160, to:['wreck', 'east'], label:"The Wreckers' Climb"}, {id:'east', x:1376, y:FLOOR, to:null, label:'The Sunken Crossing', shut:'The water still holds this gate shut.'}],
    fires:[{id:'dstair1', x:200, y:1200}, {id:'dstair2', x:1250, y:1980}], spawn:{x:60, y:160}, solids,
    planks:[[1180, 300, 70], [120, 560, 70], [1180, 820, 70], [120, 1080, 70], [1180, 1340, 70], [120, 1600, 70], [1180, 1860, 70], [120, 2200, 80]],
    people:[],
    foes:[['drowned', 600, 160], ['wisp', 900, 300], ['eel', 800, 420], ['drowned', 500, 680], ['wisp', 260, 820], ['eel', 700, 940], ['drowned', 1000, 940], ['wisp', 1100, 1080],
      ['drowned', 700, 1200], ['eel', 600, 1460], ['wisp', 900, 1600], ['drowned', 400, 1720], ['eel', 800, 1720], ['drowned', 900, 1980], ['wisp', 600, 2120]]};
  const gw = AREAS.wreck.gates.find(q => q.id == 'east'); if (gw) gw.to = ['dstair', 'west'];   // the buried gate opens
  if (W.ROUTE && !W.ROUTE.includes('dstair')) W.ROUTE.splice(W.ROUTE.indexOf('wreck') + 1, 0, 'dstair');   // on the map (M)
  // ---- the flood: comes down the stair after you; a fire pushes it back; the arena stays dry ----
  const FLOOD_V = 26, FLOOD_CAP = ARENA - 20;
  let F = null;   // {y, hurtT} for this visit
  const A = AREAS.dstair;   /* 30d: 'stair' is already Aurel's beacon stair */
  // ---- the Tide Warden ----
  let B = null;
  const scale = S => (1 + .2*(S.tier | 0) + .04*Math.max(0, (S.lvl | 0) - 1))*Math.pow(1.35, W.asc ? W.asc.lv(S) : 0);   // like Aurel, and x1.35 per ascension (MORNING-REPORT)
  const MAXD = 3;   // at most 3 drops of water at once
  const spawnWarden = C => { const S = C.S, hp = Math.round(140*scale(S)), e = {i:900, k:'warden', x:1000, y:FLOOR, hx:1000, hy:FLOOR, dir:-1, hp, mode:'idle', tm:0, hurt:0, ph:0, lo:900, hi:1100, own:1, max:hp};
    C.foes.push(e); B = {e, ph:1, st:'rest', t:1.5, last:hp, side:0, drops:[], wave:null, kneel:0, hitsIn:0, cyc:0, intro:0};
    W.sh.lines('The Tide Warden', ['Another lamp. They always come down with a lamp.', 'I let the sea in to put out one fire. I will not let another one burn down here.', 'Go back up. Or go under.']); };
  const phaseOf = e => e.hp > e.max*.66 ? 1 : e.hp > e.max*.33 ? 2 : 3;
  const next = () => { const p = B.ph, list = p == 1 ? ['sweep'] : p == 2 ? ['drops', 'sweep'] : ['undertow', 'drops', 'sweep']; const k = list[B.cyc++ % list.length]; B.st = k + 'Tell'; B.t = k == 'sweep' ? .8 : k == 'drops' ? .9 : 1; if (k == 'drops') { const n = Math.min(MAXD, p >= 3 ? 3 : 2); B.drops = []; for (let i = 0; i < n; i++) B.drops.push({x:Math.max(80, Math.min(1320, B.px + (i - (n - 1)/2)*110 + (Math.random() - .5)*40)), t:0}); } };
  const onGround = P => P.y >= FLOOR - 2 && P.on;
  const wardenTick = (dt, C) => { const e = B.e, P = C.P, S = C.S; if (e.dead) return;
    // damage she took since last frame: the shield, the variety bonus and the kneel
    if (e.hp < B.last) { const d = B.last - e.hp, side = P.x < e.x ? -1 : 1; B.ph = phaseOf({hp:B.last, max:e.max});   /* the phase she was in when the hit landed */
      if (B.ph == 2 && B.st != 'rest') { e.hp = B.last; C.fl(e.x, e.y - 70, 'Shielded', '#9fd0e8'); }
      else { let extra = 0; if (B.side && side != B.side) { extra += d*.5; C.fl(e.x, e.y - 84, 'Other side!', '#f2c84b'); } if (B.kneel > 0) extra += d*.5; e.hp = Math.max(1, e.hp - extra);   /* the next hit finishes her through the engine's own kill code */ B.side = side; if (B.ph == 3 && B.st == 'rest') { B.hitsIn++; if (B.hitsIn >= 5 && B.kneel <= 0) { B.kneel = 3; B.t = Math.max(B.t, 3); C.fl(e.x, e.y - 90, 'She kneels!', '#f2c84b'); } } } }
    B.last = e.hp; B.ph = phaseOf(e); B.kneel = Math.max(0, B.kneel - dt); B.px = P.x; e.dir = P.x < e.x ? -1 : 1;
    B.t -= dt;
    if (B.st == 'rest') { if (B.t <= 0) { B.hitsIn = 0; next(); } }
    else if (B.st == 'sweepTell') { if (B.t <= 0) { B.st = 'sweep'; B.wave = {x:e.x, dir:P.x < e.x ? -1 : 1, hit:0}; } }
    else if (B.st == 'sweep') { const w = B.wave; w.x += w.dir*260*dt; if (!w.hit && Math.abs(P.x - w.x) < 18 && P.y > FLOOR - 24) { w.hit = 1; C.hurt(2, w.x, FLOOR); } if (w.x < 0 || w.x > 1400) { B.wave = null; B.st = 'rest'; B.t = 2; } }
    else if (B.st == 'dropsTell') { if (B.t <= 0) { B.st = 'drops'; B.t = .35; for (const d of B.drops) if (Math.abs(P.x - d.x) < 24 && P.y > FLOOR - 70) { C.hurt(2, d.x, FLOOR - 60); break; } C.snd && C.snd(120, .1); } }
    else if (B.st == 'drops') { if (B.t <= 0) { B.drops = []; B.st = 'rest'; B.t = 2; } }
    else if (B.st == 'undertowTell') { if (B.t <= 0) { B.st = 'undertow'; B.t = 1.4; } }
    else if (B.st == 'undertow') { const dir = Math.sign(e.x - P.x); P.x += dir*70*dt; if (B.t <= 0) { if (Math.abs(P.x - e.x) < 50) C.hurt(2, e.x, e.y); C.puff(e.x, e.y - 10, '#9fd0e8', 14); B.st = 'rest'; B.t = 2; } } };
  const beaten = C => { const S = C.S; S.seen = S.seen || {}; if (S.seen.warden) return; S.seen.warden = 1; W.sh.save();
    W.sh.lines('The Tide Warden', ['Enough. You are stronger than the water.', 'The town was gone either way. I only wanted it to stop hurting.', 'Take the gate. Down there, the lights went out one by one. Maybe yours will not.']);
    W.sh.say('The Tide Warden is beaten. The gate to the Sunken Crossing is open.', 7); };
  A.tick = (dt, C) => { const P = C.P, S = C.S; S.seen = S.seen || {};
    if (!F || F.p !== P) { F = {p:P, y:Math.max(-400, P.y - 520), hurtT:0}; B = null; }   /* a new visit (or back at a fire after falling): play makes a new P */
    // the flood
    if (!S.seen.warden) { for (const f of A.fires) if (Math.abs(P.x - f.x) < 40 && Math.abs(P.y - f.y) < 30 && F.y > f.y - 420) F.y = f.y - 420;
      F.y = Math.min(FLOOD_CAP, F.y + FLOOD_V*dt); F.hurtT -= dt;
      if (P.y - 22 < F.y && F.hurtT <= 0) { F.hurtT = 1; C.hurt(1, P.x, P.y - 100); P.vy = 160; C.fl(P.x, P.y - 40, 'The water!', '#9fd0e8'); } }
    // the Warden
    if (B && !C.foes.includes(B.e)) B = null;   /* 30e: resting at a fire calls the foes back: she starts again */
    if (!S.seen.warden) { if (!B && P.y > ARENA - 40) spawnWarden(C); if (B) { if (B.e.dead) { beaten(C); B = null; } else wardenTick(dt, C); } } };
  A.reset = () => { F = null; B = null; };
  // ---- drawing ----
  A.drawOver = (g, t, C) => { const S = C.S;
    if (F && !S.seen.warden) { const y = F.y; g.fillStyle = 'rgba(60,120,150,.42)'; g.fillRect(-50, -1200, 1500, y + 1200); g.strokeStyle = 'rgba(190,230,240,.85)'; g.lineWidth = 2; g.beginPath(); for (let x = -40; x <= 1440; x += 20) { const yy = y + Math.sin(t*3 + x*.05)*4; x == -40 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
    if (!B) return; const e = B.e;
    if (B.st == 'sweepTell') { g.globalAlpha = .5 + .4*Math.sin(t*20); g.fillStyle = '#7fc8e8'; g.fillRect(0, FLOOR - 4, 1400, 4); g.globalAlpha = 1; }
    if (B.wave) { g.fillStyle = 'rgba(120,190,220,.85)'; g.beginPath(); g.moveTo(B.wave.x - 26, FLOOR); g.quadraticCurveTo(B.wave.x, FLOOR - 40, B.wave.x + 26, FLOOR); g.fill(); g.strokeStyle = '#efe6d6'; g.lineWidth = 1.5; g.stroke(); }
    for (const d of B.drops) { if (B.st == 'dropsTell') { g.strokeStyle = 'rgba(127,200,232,' + (.5 + .4*Math.sin(t*18)) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(d.x, FLOOR - 2, 24, 6, 0, 0, TAU); g.stroke(); } else { g.fillStyle = 'rgba(120,190,220,.8)'; g.fillRect(d.x - 12, FLOOR - 200, 24, 200); } }
    if (B.st == 'undertowTell' || B.st == 'undertow') { g.fillStyle = 'rgba(127,200,232,.75)'; const dir = Math.sign(e.x - C.P.x) || 1; for (let k = 0; k < 4; k++) { const x = C.P.x - dir*30 + dir*k*22 + (B.st == 'undertow' ? (t*80) % 22 : 0); g.beginPath(); g.moveTo(x, FLOOR - 14); g.lineTo(x + dir*10, FLOOR - 9); g.lineTo(x, FLOOR - 4); g.fill(); } }
    if (B.ph == 2 && B.st != 'rest') { g.strokeStyle = 'rgba(159,208,232,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(e.x, e.y - 30, 40, 0, TAU); g.stroke(); } };
  A.hud = (g, C) => { if (!B || B.e.dead) return; const e = B.e, F2 = W.sh.FONT, w = 260, x = 240 - w/2; g.fillStyle = 'rgba(29,26,24,.8)'; g.fillRect(x - 4, 236, w + 8, 22); g.fillStyle = '#3d3631'; g.fillRect(x, 248, w, 6); g.fillStyle = '#7fc8e8'; g.fillRect(x, 248, w*Math.max(0, e.hp/e.max), 6);
    g.textAlign = 'center'; g.font = '700 8px ' + F2; g.fillStyle = '#efe6d6'; g.fillText('THE TIDE WARDEN · ' + (B.kneel > 0 ? 'she kneels: hit her!' : B.ph == 1 ? 'jump the wave' : B.ph == 2 ? 'hit her when the water has fallen' : 'five hits in a breather and she kneels'), 240, 245); };
  // ---- art ----
  const art = W.art, box = (g, x, y, w, h, c) => art.box(g, x, y, w, h, c);
  art.FOE.drowned = (g, t, e) => { art.pen(g); const s = Math.sin(t*5 + e.ph)*1.5; box(g, -4, -7, 3.4, 7, '#3d4a4a'); box(g, 1, -7, 3.4, 7, '#3d4a4a'); box(g, -7, -21, 14, 15, '#7a9a96'); box(g, -5, -29, 10, 9, '#b8c8c0'); g.fillStyle = '#1d1a18'; g.fillRect(-3, -26, 2, 2); g.fillRect(1.5, -26, 2, 2); g.strokeStyle = '#3f6a4a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -20); g.quadraticCurveTo(-9 + s, -12, -6, -6); g.moveTo(5, -21); g.quadraticCurveTo(8 - s, -14, 5, -8); g.stroke(); };
  art.FOE.eel = (g, t, e) => { art.pen(g); const glow = e.mode == 'tele' || e.mode == 'aim'; g.fillStyle = '#2a3a44'; g.beginPath(); g.moveTo(-15, -4); for (let k = 0; k <= 6; k++) g.lineTo(-15 + k*5, -6 + Math.sin(t*8 + k)*2); g.lineTo(15, -3); g.lineTo(-15, -1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = glow ? '#f2c84b' : '#9fd0e8'; g.beginPath(); g.arc(11, -5, 1.8, 0, TAU); g.fill(); };
  art.FOE.wisp = (g, t, e) => { g.strokeStyle = 'rgba(200,235,245,.9)'; g.lineWidth = 1.5; g.fillStyle = 'rgba(159,208,232,.35)'; g.beginPath(); g.arc(0, -8, 7 + Math.sin(t*4 + e.ph), 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#efe6d6'; g.beginPath(); g.arc(-2, -10, 1.6, 0, TAU); g.fill(); };
  art.FOE.warden = (g, t, e) => { art.pen(g); const k = B && B.e === e ? B : null, kneel = k && k.kneel > 0, up = k && /Tell$/.test(k.st), dy = kneel ? 14 : 0;
    g.fillStyle = '#2f4a58'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(-9, -44 + dy); g.lineTo(9, -44 + dy); g.lineTo(14, 0); g.closePath(); g.fill(); g.stroke();   // robe
    g.strokeStyle = '#1d1a18'; g.lineWidth = 1; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i*5, -40 + dy); g.lineTo(i*7, -2); g.stroke(); }
    box(g, -5, -54 + dy, 10, 11, '#c8d4d0'); g.fillStyle = '#1d1a18'; g.fillRect(-3, -50 + dy, 2, 2); g.fillRect(1.5, -50 + dy, 2, 2);   // face
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#e8d8c0' : '#d8b8a0'; g.beginPath(); g.arc(-6 + i*3, -56 + dy, 2, Math.PI, 0); g.fill(); g.stroke(); }   // a crown of shells
    // the arm and the lantern full of water (raised when she warns)
    g.save(); g.translate(8, -38 + dy); g.rotate(up ? -2.2 : -.4); box(g, -1.5, 0, 3, 14, '#2f4a58'); g.translate(0, 16); box(g, -4, 0, 8, 10, '#5a4c40'); g.fillStyle = 'rgba(127,200,232,' + (.6 + .3*Math.sin(t*6)) + ')'; g.fillRect(-2.8, 1.5, 5.6, 7); g.restore(); };
  // ---- music: an original tune for the Stair (WLMusic) ----
  const M = window.WLMusic; if (M && M.addArea) M.addArea('wilds_stair', {n:'The Drowned Stair', bpm:72, lead:'sine', arpW:'triangle', bassW:'sine', arp:'pad', bass:'whole', drums:'', echo:.5, form:['I', 'A', 'A', 'B', 'A'],
    I:{ch:'Dm Bb Gm A', mel:'A4 . . . D5 . . . | F5 . . . D5 . . . | G4 . . . A#4 . D5 . | E5 . . . C#5 . . .'},
    A:{ch:'Dm Dm Bb Bb Gm Gm A A', mel:'D5 . . E5 F5 . . . | A5 . . G5 F5 . E5 . | D5 . . . F5 . . . | E5 . D5 . C5 . . . | A#4 . . D5 G5 . . . | F5 . . E5 D5 . . . | E5 . . . A4 . . . | C#5 . . . - - - -'},
    B:{ch:'F C Dm Bb F C A A', mel:'A5 . . . C6 . A5 . | G5 . . . E5 . . . | F5 . . . A5 . . . | D5 . . . F5 . . . | C6 . . A5 F5 . . . | G5 . . . E5 . C5 . | C#5 . . . E5 . . . | A4 . . . - - - -'}}, []);
  W.stair = {A, scale, state:() => ({F, B:B && {ph:B.ph, st:B.st, t:B.t, hp:B.e.hp, max:B.e.max, kneel:B.kneel, drops:B.drops.length, wave:!!B.wave}}), _set:o => { if (F) Object.assign(F, o); }, _boss:() => B};
})();
