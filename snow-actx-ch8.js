// Wilderland Arcade · Snow Kingdom · ACT X · CHAPTER 8 "The Big Nap" · THE FINALE (snow-actx-ch8.js) — A.snowActXCh8(api)
// Load BEFORE snow-actx.js. Chapter 7 done → Bau Bau at the Great Cauldron → ch 8. Uses chapter 7's belly (api.mod(7).adm: pts, drop, out).
// s1 climb in, go to the way down → s2 THE HUNGER (boss um_hunger, 5 phases) → CHECKPOINT (c8.cp = 1) → s3 THE HUNGER · BOTTOMLESS (boss um_hunger2,
//    5 more phases) → s4 it is full; you are hauled out → the FEAST AT THE END OF THE WORLD at the Great Cauldron → s5 THE ACT IS DONE.
// The boss is offered to the world through the Unmapped finale act (window.Arcade.snowUmGuest: snow-um-finale.js asks it for a boss while it is on()),
// so it gets the same engine as every Unmapped boss: snow-phases.js gives each of the 10 phases its own stagger; Threat, Fury, the boss rules and the
// knockout rule are the engine's. On top of that, from the spec:
//  - a LEGENDARY DISH (if you learned any recipe in chapter 4): thrown once per form, 3 s into phase 2: it stops to taste it (stun 3 s).
//  - the QUILL LID: phase 3 of form 1 and phase 2 of form 2 are Quill phases: draw a line beside it (a lid over the mouth) before it can be hurt.
//  - the SLURP (form 2): every 14 s it breathes IN for 2.5 s and you slide towards it (a pull, not a hit; a warning first). Mau Mau, on the end of the
//    rope, blocks every other one: "SHIELD BELLY!".
//  - LOKI'S BALL (if he ate it in chapter 6): comes bouncing back once, 3 s into phase 4 of form 2: you throw it and it stuns for 3 s.
// The feast: every bitten landmark comes back (ax2.bites → ax2.rest; nothing was ever removed, so nothing can be lost), Mau Mau's epilogue follows the
// chapter-5 choice (ax2.c5.ch), Dumpling's LAST LINE is exactly "…Snack later." and the closing caption is "Dumpling naps. For now."
// Rewards: title 'Dumpling’s Dinner Bell', ax2.nap = 1 (sleeping-Dumpling statue: a saved flag, no drawing yet), ax2.lunchbox = 1 (Bottomless Lunchbox
// trinket: a saved flag, no effect yet), +8000 Frost Crystals. Save: W.um.ax2.c8 {cp}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const POT = [47.5, 88.6], SLURP = 14, SLURP_T = 2.5, PULL = 70;
const LEGN = ['Glacier-Glazed Fish', 'Old Pip’s Expedition Stew', 'Nell’s Thousand-Layer Pie'];
const MAW = big => (g, B, t) => { const x0 = B.x, y0 = B.y - 10, R = (big ? 62 : 50) + Math.sin(t*2)*3, ph = B.ph | 0; g.save(); g.translate(x0, y0);
  g.fillStyle = 'rgba(40,6,18,.35)'; g.beginPath(); g.ellipse(0, R*.9, R*1.1, R*.28, 0, 0, TAU); g.fill();
  g.fillStyle = big ? '#7a1c3a' : '#5a1830'; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i/28*TAU, r = R + 9 + Math.sin(a*7 + t*3)*5 + (i % 2)*4; g.lineTo(Math.cos(a)*r, Math.sin(a)*r*.86); } g.closePath(); g.fill();   // the ragged rim
  g.fillStyle = '#08030a'; g.beginPath(); g.ellipse(0, 0, R, R*.86, 0, 0, TAU); g.fill();                                                                // the mouth: nothing in it
  g.strokeStyle = 'rgba(160,60,100,' + (.22 + .05*ph) + ')'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const rr = R*(1 - ((t*.25 + i/5) % 1)); g.beginPath(); g.ellipse(0, 0, rr, rr*.86, 0, t*.6 + i, t*.6 + i + 4.4); g.stroke(); }   // rings falling inward, for ever
  g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6 + ph; i++) { const a = i*2.4 + t*(.5 + i*.07), rr = R*(.95 - ((t*.3 + i*.17) % .9)); g.fillRect(Math.cos(a)*rr - 1.5, Math.sin(a)*rr*.86 - 1.5, 3, 3); }   // crumbs going in
  g.restore(); };
A.snowActXCh8 = api => { const {S, big, P, X} = api; const x = () => X(), MAU = ['Royal Guard Mau Mau', 'mau'], DUMP = ['Dumpling', 'dump'], LK = ['Loki', 'loki'], PELL = ['Archivist Pell', 'owl'];
  const C8 = () => { const s = S(); s.c8 = s.c8 || {}; return s.c8; }, on = () => S().ch == 8, B7 = () => api.mod(7), pts = () => B7().adm.pts();
  let reg = false, F = {B:null, ph:0, t:0, did:{}, sl:0, slN:0}, clock = 0;
  const down = () => pts().down;
  const B1 = {k:'um_hunger', quillPhase:3, at:() => down(), draw:MAW(false), def:{n:'THE HUNGER', hp:1600, r:44, phases:5, intro:'It has no eyes and no teeth and no bottom. It is the place where a god used to be, and it has been waiting a long time for something to reach it. You are the first thing that ever has.', ai:{walk:58, ring:5, spread:3, dash:1.2, summon:'wisp', summonT:8}}};
  const B2 = {k:'um_hunger2', quillPhase:2, at:() => down(), draw:MAW(true), def:{n:'THE HUNGER · BOTTOMLESS', hp:2200, r:50, phases:5, intro:'It opens wider. There was more of it. There is always more of it: that is the whole trouble.', ai:{walk:74, ring:6, spread:4, dash:1.7, summon:'wisp', summonT:7}}};
  const ensure = () => { if (reg || !on()) return; const C = x().C; if (!C.addBoss) return; try { C.addBoss(B1.k, B1.def, B1.at()); C.addBoss(B2.k, B2.def, B2.at()); reg = true; } catch (e) { console.error('[act x] the Hunger', e); } };
  const fighting = () => on() && (S().s == 2 || S().s == 3), inside = () => { const g = pts(), p = x().p; return Math.hypot(p.x - g.c.x, p.y - g.c.y) < 23*x().TS; };
  A.snowUmGuest = {on:() => { if (!fighting()) return false; ensure(); return reg; }, boss:() => (S().s == 3 ? B2 : B1), down:() => (S().s == 3 ? end2() : end1())};
  const intro = () => x().scene([
    [...PELL, 'It is at the bottom. A mouth with no bottom, inside the mouth we know about. I have no book for this, my lord. Nobody has.', ''],
    [...x().BAU, 'Keeper. Everything he ate is tagged and waiting. All that is left down there is the thing that made him eat it. Go and meet it. Then come home.', ''],
    [...MAU, 'I am coming as far as the rope goes. Further, if it stretches.', ''],
    [...x().NAR, 'CHAPTER 8: “The Big Nap”. Climb back into the belly and take the way down.', '']],
    () => { const s = S(); s.ch = 8; s.s = 1; s.sat = 100; C8(); x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P(POT));
  const face = () => x().scene([
    [...x().NAR, 'You go down. The rope pays out behind you, and somewhere far above a small round guard is counting every yard of it aloud.', ''],
    [...x().NAR, 'THE HUNGER turns to you. It does not roar. It has nothing to roar with. It only opens.', '']], () => { ensure(); S().s = 2; x().C.save(); x().C.say('THE HUNGER. In its Quill phase, draw a lid over its mouth: a stroke right beside it', 6); }, down());
  const end1 = () => x().scene([
    [...x().NAR, 'The Hunger closes, the way a hand closes. For a moment there is a floor.', ''],
    [...MAU, 'KEEPER! IS IT DEAD? ...Pell says it cannot be dead, it was never alive. IS IT WHATEVER IT IS INSTEAD?', ''],
    [...x().NAR, 'Then the floor opens again, twice as wide. CHECKPOINT: the first half is done and saved.', '']], () => { C8().cp = 1; S().s = 3; F = {B:null, ph:0, t:0, did:{}, sl:0, slN:0}; x().C.give({frost:2000, xp:2000}); x().C.save(); A.sfx && A.sfx('win'); x().C.say('THE HUNGER · BOTTOMLESS. When it breathes in, you slide: Mau Mau can block every other one', 6); }, down());
  const end2 = () => x().scene([
    [...x().NAR, 'It does not break. It was never a thing that could break. It simply, slowly, for the first time since it was made, stops pulling.', ''],
    [...x().NAR, 'Something reached the bottom. It was you. You did not fill it: nothing could. But it is not empty of everything any more. It has been MET.', ''],
    [...x().NAR, 'All round you the tagged things begin to lift: the door, the mountain, the tower, the bridge, drifting upward like bubbles.', ''],
    [...MAU, 'PULL! EVERYBODY PULL! ...I mean ME! I AM EVERYBODY! PULLING!', '']], () => { S().s = 4; x().C.give({frost:3000, xp:3000}); x().C.save(); A.sfx && A.sfx('win'); try { B7().adm.out(); } catch (e) {} x().C.say('Act X: ' + goal(), 5); }, down());
  const feast = () => { const s = S(), k = (s.c5 || {}).ch == 'keep' ? 'keep' : 'give', ball = !!(s.c6 || {}).ball, n = (s.bites || []).length;
    x().scene([
      [...x().NAR, 'They hold the Feast at the End of the World at Camp Cocoa, on every table in the kingdom pushed end to end. Nobody is feeding him. For the first time since the pantry door, they are just eating.', ''],
      [...x().NAR, 'Outside the east wall Dumpling sits up. He looks puzzled. He puts a claw on his belly. Then he burps.', ''],
      [...x().NAR, 'Out comes the pantry door. Out comes the mountain, and lands where it used to stand. A watchtower. A whole bridge' + (n ? ', and ' + n + ' bitten landmark' + (n == 1 ? '' : 's') : '') + '. Every one of them pops back into its place on the map, slightly damp.', ''],
      ...(ball ? [[...LK, 'MY BALL! ...It is wet. It is the best it has ever been.', '']] : []),
      ...(k == 'give' ? [[...MAU, 'The cellar is empty now. I went and looked. ...I have put one biscuit in it. For after. One has to start somewhere.', '']] : [[...MAU, 'I opened the cellar myself. Nine years of it, on every table. I said to them: it is AFTER. Eat. ...I kept one biscuit back. A guard must be ready.', '']]),
      [...x().BAU, 'He is not sorry. He is not good. He is FULL. I find I will take it.', ''],
      [...x().NAR, 'Dumpling turns round three times, the way a very small gecko does on a warm rock, and curls up across the hills with his tail over his nose. A very small ghost is already asleep on the end of it.', ''],
      [...DUMP, '…Snack later.', '']],
      () => { s.rest = (s.rest || []).concat(s.bites || []); s.bites = []; s.s = 5; s.nap = 1; s.lunchbox = 1; s.sat = 100; x().W.titles = x().W.titles || {}; x().W.titles['Dumpling’s Dinner Bell'] = 1; x().C.give({frost:8000, xp:8000}); x().C.save(); A.sfx && A.sfx('win'); x().C.say('Dumpling naps. For now.', 8); }, P(POT)); };
  const goal = () => { const s = S(); return ['', inside() ? 'Take the way down, at the north end of the belly' : 'Climb back into Dumpling and take the way down', 'THE HUNGER' + (inside() ? '' : ' is waiting at the bottom of the belly: climb in'), 'THE HUNGER · BOTTOMLESS' + (inside() ? '' : ' is waiting at the bottom of the belly: climb in'), 'He is full. Come to the Feast at the End of the World, at the Great Cauldron', ''][s.s] || ''; };
  const things = L => { if (!on()) return; ensure(); const s = S(), g = pts();
    if (s.s >= 1 && s.s <= 3) { if (!inside()) L.push({x:g.mouth.x, y:g.mouth.y + 24, n:'❕ Climb back in', f:() => { B7().adm.drop(); x().C.say('Gulp.', 2); }}); else { L.push({x:g.c.x, y:g.c.y, n:'Climb out (the rope)', f:() => B7().adm.out()}); if (s.s == 1) L.push({x:g.down.x, y:g.down.y + 20, n:'❕ Go down to the Hunger', f:face}); } }
    if (s.s == 4) { const a = P(POT); L.push({x:a.x - 50, y:a.y + 30, n:'❕ The Feast at the End of the World', f:feast}); } };
  const target = () => { const s = S(), T = a => ({x:a.x, y:a.y, n:'📜'}); if (s.s >= 1 && s.s <= 3) { const g = pts(); return inside() ? T(g.down) : T(g.mouth); } if (s.s == 4) return T(P(POT)); return null; };
  const stun = (B, sec, msg) => { B.stunT = Math.max(B.stunT || 0, sec); A.sfx && A.sfx('coin'); x().C.say(msg, 3.4); };
  const tick = (dt, busy) => { if (!fighting() || busy) return; ensure(); const B = x().C.boss && x().C.boss(), two = S().s == 3; if (!B || B.k != (two ? 'um_hunger2' : 'um_hunger')) { if (F.B) F = {B:null, ph:0, t:0, did:{}, sl:0, slN:F.slN}; return; }
    if (F.B !== B) F = {B, ph:0, t:0, did:F.did || {}, sl:0, slN:F.slN | 0}; const d = Math.min(dt, .1), ph = B.ph | 0; if (ph != F.ph) { F.ph = ph; F.t = 0; } F.t += d;
    const rec = Object.keys((S().c4 || {}).rec || {}), kf = (two ? 'b' : 'a');
    if (ph == 2 && F.t > 3 && !F.did[kf + 'dish'] && rec.length && !(B.stunT > 0)) { F.did[kf + 'dish'] = 1; stun(B, 3, 'You throw it a ' + (LEGN[+rec[two ? rec.length - 1 : 0]] || 'legendary dish') + '. It has never been given anything GOOD before. It stops to taste it'); }
    if (two && ph == 4 && F.t > 3 && !F.did.ball && (S().c6 || {}).ball && !(B.stunT > 0)) { F.did.ball = 1; stun(B, 3, 'A red ball comes bouncing back up out of the dark. You catch it and throw it straight down the middle. Loki would be proud'); }
    if (two && !(B.stunT > 0)) { F.sl += d; const u = F.sl % SLURP; if (u - d < SLURP - SLURP_T - 1.5 && u >= SLURP - SLURP_T - 1.5) { x().C.say('It is about to breathe IN...', 1.6); A.sfx && A.sfx('bad'); }
      if (u >= SLURP - SLURP_T) { if (u - d < SLURP - SLURP_T) { F.slN++; F.block = F.slN % 2 == 1; if (F.block) x().C.say('Mau Mau swings in on the rope: “SHIELD BELLY!” The slurp hits him and bounces', 3); else x().C.say('SLURP! You are sliding towards it. Run the other way', 2.4); }
        if (!F.block) { const p = x().p, dx = B.x - p.x, dy = B.y - p.y, dd = Math.hypot(dx, dy) || 1; if (dd > B.r + 40) { const nx = p.x + dx/dd*PULL*d, ny = p.y + dy/dd*PULL*d; if (x().C.open(Math.floor(nx/x().TS), Math.floor(ny/x().TS))) { p.x = nx; p.y = ny; } } } } } };
  const drawWorld = (g, t) => { if (!on()) return; clock = t; const s = S(); if (!(s.s == 3 && inside())) return; const B = x().C.boss && x().C.boss(); if (!B || B.k != 'um_hunger2') return; const u = F.sl % SLURP;
    if (u >= SLURP - SLURP_T - 1.5 && !(B.stunT > 0)) { const pull = u >= SLURP - SLURP_T; g.strokeStyle = pull ? (F.block ? 'rgba(232,148,58,.8)' : 'rgba(255,255,255,.7)') : 'rgba(255,255,255,.3)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const rr = 300 - ((t*220 + i*100) % 300); g.setLineDash([14, 10]); g.beginPath(); g.arc(B.x, B.y - 10, pull ? rr + 50 : 320 - i*30, 0, TAU); g.stroke(); } g.setLineDash([]);
      if (pull && F.block && x().C.mauDraw) { const p = x().p, mx = (p.x + B.x)/2, my = (p.y + B.y)/2; try { x().C.mauDraw(mx, my, 'salute'); } catch (e) {} g.strokeStyle = '#c9a36a'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx, my - 40); g.lineTo(mx + 10, my - 300); g.stroke(); } } };
  return {on, drive:() => false, need:() => 400, intro, full:() => {}, fed:() => {}, goal, potRows:() => [], things, target, tick, drawWorld, live:() => on() && S().s < 5, done:() => on() && S().s >= 5, running:() => fighting(), cave:() => on() && S().s >= 1 && S().s <= 3,
    startName:'❕ Bau Bau: go and meet it', startGoal:'Everything is tagged. Only the Hunger is left. Bau Bau is at the Great Cauldron',
    row:() => { const s = S(); return {e:s.s >= 5 ? '■' : '▶', n:'ACT X · THE BIG BITE', d:s.s >= 5 ? 'Done · all 8 chapters · Dumpling naps. For now.' : 'Chapter 8 of 8 · “The Big Nap” · ' + ['', 'the way down', 'THE HUNGER', 'THE HUNGER · BOTTOMLESS', 'the feast'][s.s]}; },
    adm:{state:() => ({cp:C8().cp || 0, reg, fight:{ph:F.ph, t:F.t, did:{...F.did}, sl:F.sl, slN:F.slN, block:!!F.block}, inside:on() ? inside() : false, nap:S().nap || 0, lunchbox:S().lunchbox || 0, rest:(S().rest || []).slice()}), slurp:n => { F.sl = +n; return F.sl; }, ft:n => { F.t = +n; return F.t; }, keys:() => [B1.k, B2.k]}}; };
})();
