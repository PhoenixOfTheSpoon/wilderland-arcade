// Wilderland Arcade · Snow Kingdom · ACT X · CHAPTER 5 "Mau Mau's Secret Stash" (snow-actx-ch5.js) — A.snowActXCh5(api)
// Load BEFORE snow-actx.js. Chapter 4 done → Bau Bau at the Great Cauldron → ch 5.
// s1 THE HUNT: snacks have been going missing since chapter 1. Four clues round Camp Cocoa (c5.cl {0..3}) lead to a loose flagstone in the
//    north-west corner (s2) → the stash, Mau Mau's confession, and THE CHOICE, saved for the epilogue: c5.ch = 'give' (he gives it up) | 'keep' (he keeps it).
// s3 THE WALK: go with Mau Mau to Dumpling, outside the east wall: 4 markers, no clock; raiders (Snow Goons) come for him at marker 2: your usual
//    hearts and knockout rule. At the end, MAU MAU'S BRAVE MOMENT, different for each choice, and in both the bar fills.
// → "Still need a hundred times more." → target ×100 → s4 done, +4000 Frost Crystals.
// Lore: Royal Guard Mau Mau is a chubby orange tabby who loves food ("SHIELD BELLY!"). Nothing here mentions Minccino. Nobody is eaten.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const CL = [[40.5, 84.3, 'Crumbs on a windowsill', 'Crumbs, on a windowsill nobody eats at. Cocoa-biscuit crumbs. They have been swept into a neat little pile and then, clearly, forgotten.'],
  [36.5, 96.5, 'A very clean plate', 'A plate behind a barrel. It has been licked so clean that you can see your face in it. Beside it: one orange hair.'],
  [57.5, 99.5, 'A guard’s rota', 'The guard rota, pinned to a post. Every single night for nine years, the north-west corner has been guarded by the same guard. In the “reason” column he has written: “important.”'],
  [33.5, 72.5, 'Paw prints', 'Paw prints in the snow, round and deep, heading north-west. Every few steps there are two prints side by side, where whoever it was stopped to look over his shoulder.']];
const STASH = [30.5, 64.6], WALK = [[98, 83], [95, 84], [92, 85], [89, 84], [87, 86]];
A.snowActXCh5 = api => { const {S, big, jump, P, X} = api; const x = () => X(), MAU = ['Royal Guard Mau Mau', 'mau'], DUMP = ['Dumpling', 'dump'];
  const C5 = () => { const s = S(); s.c5 = s.c5 || {cl:{}}; s.c5.cl = s.c5.cl || {}; return s.c5; };
  const on = () => S().ch == 5, nCl = () => Object.keys(C5().cl).length; let R = null; const pc = {};
  const good = (tx, ty) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!x().C.open(tx + a, ty + b)) return false; return true; };
  const spot = (tx, ty) => { const k = tx + ',' + ty; if (pc[k]) return pc[k]; const TS = x().TS; for (let r = 0; r <= 10; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(tx + a, ty + b)) return pc[k] = {x:(tx + a + .5)*TS, y:(ty + b + .5)*TS}; } return pc[k] = {x:(tx + .5)*TS, y:(ty + .5)*TS}; };
  const wk = i => spot(WALK[i][0], WALK[i][1]);
  const intro = () => x().scene([
    [...x().BAU, 'Something does not add up. Every caravan since the first has arrived a little lighter than it left. Not much. A crate of biscuits here. A wheel of cheese there.', ''],
    [...x().BAU, 'Somebody inside these walls has been helping themselves. Keeper, find out who. Quietly.', ''],
    [...MAU, 'A thief! In MY camp! I shall help you look. I shall look over there. Away from the north-west corner. There is nothing in the north-west corner.', ''],
    [...x().NAR, 'CHAPTER 5: “Mau Mau’s Secret Stash”. Four clues are somewhere round Camp Cocoa.', '']],
    () => { const s = S(); s.ch = 5; s.s = 1; s.sat = Math.max(s.sat, 80); C5(); x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P([47.5, 88.6]));
  const take = i => x().scene([[...x().NAR, CL[i][3], '']], () => { C5().cl[i] = 1; A.sfx && A.sfx('coin'); if (nCl() >= 4) { S().s = 2; x().C.say('Every clue points the same way: the north-west corner of the camp', 4); } else x().C.say('Clues: ' + nCl() + ' / 4', 2.4); x().C.save(); }, P(CL[i]));
  const found = () => x().scene([
    [...x().NAR, 'Under the loose flagstone there are steps. At the bottom of the steps there is a cellar. The cellar is full to the ceiling.', ''],
    [...x().NAR, 'Biscuits in tins. Cheeses in wax. Jars of honey with the dates written on in a careful paw. Nine years of it, sorted by kind, and not one thing opened.', ''],
    [...MAU, '...I can explain. No. I cannot explain. I can only stand here.', ''],
    [...MAU, 'It is not for me. I know how that sounds, coming from me. I have never eaten one crumb of it.', ''],
    [...MAU, 'It is for AFTER. For the day everybody has given everything and there is nothing left, and somebody small is still hungry. Somebody has to have something left. I decided it would be me.', ''],
    [...x().NAR, 'He looks at the cellar, and then east, towards the wall, and the very large shape lying beyond it.', '']], () => choose(), P(STASH));
  const choose = () => x().C.openPanel(() => ({title:'Mau Mau’s secret stash', sub:'Nine years of snacks, saved for the day there is nothing left. A choice. It will be remembered at the end of the act.',
    rows:[{e:'·', n:'“Today is that day. Give it to him.”', d:'Convince Mau Mau to give the stash to Dumpling', btn:'Choose', ok:true, fn:() => pick('give')}, {e:'·', n:'“Keep it. We will find another way.”', d:'Let Mau Mau keep the stash for after', btn:'Choose', ok:true, fn:() => pick('keep')}]}));
  const pick = k => { x().C.closePanel(); C5().ch = k; x().scene(k == 'give' ? [
      [...MAU, '...Yes. I think I knew. I think that is why I let you find the crumbs.', ''],
      [...MAU, 'But nobody else carries it. I saved it. I shall be the one to hand it over. Come with me as far as the wall, Keeper. Not past it.', '']] : [
      [...MAU, 'You... are not going to make me? Everyone always thinks I would not. That is why I never told anyone.', ''],
      [...MAU, 'Then he does not get the stash. But he will not go hungry on my watch either. I am going out there. Come with me as far as the wall, Keeper. Not past it.', '']],
    () => { S().s = 3; x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P(STASH)); };
  const go = () => { const a = wk(0); R = {i:1, r:0}; x().p.x = a.x; x().p.y = a.y + 30; A.sfx && A.sfx('coin'); x().C.say('THE WALK: stay with Mau Mau. 4 markers to where Dumpling is lying', 4); };
  const brave = () => { R = null; const k = C5().ch, s = S(); x().scene(k == 'give' ? [
      [...x().NAR, 'At the last marker Mau Mau puts a paw up. You stop. He goes on alone, pulling nine years behind him on forty sleds, right up to a mouth the size of the castle gate.', ''],
      [...x().NAR, 'Dumpling’s tongue comes out, curious. Mau Mau does not step back. He plants all four feet.', ''],
      [...MAU, 'SHIELD BELLY! ...You will WAIT. This was saved properly and it will be SERVED properly. One tin at a time. I shall tell you what each one is.', ''],
      [...x().NAR, 'And, for the length of one whole cellar, the biggest thing in the world waits to be served by a small round guard.', ''],
      [...DUMP, '…That one was hidden. Hidden ones taste better.', ''], [...DUMP, 'Still need a hundred times more.', ''],
      [...MAU, 'I know. But you said it politely.', '']] : [
      [...x().NAR, 'At the last marker Mau Mau puts a paw up. You stop. He goes on alone, with nothing in his paws at all, and sits down between Dumpling’s nose and the kingdom.', ''],
      [...x().NAR, 'Every time the great eye drifts to a watchtower, a bridge, a hill, a small voice says:', ''],
      [...MAU, 'SHIELD BELLY! ...Not that one. Look at me instead. I am much rounder than a watchtower.', ''],
      [...x().NAR, 'He does it all night. Behind him every oven in the kingdom burns until morning, and by morning there is enough. He never once looks back at the north-west corner.', ''],
      [...DUMP, '…You are the same shape as me.', ''], [...DUMP, 'Still need a hundred times more.', ''],
      [...MAU, 'I know. I shall be here.', '']],
    () => { s.fed = s.target; jump(100); s.s = 4; s.sat = 100; x().C.give({frost:4000, xp:4000}); x().C.save(); A.sfx && A.sfx('win'); x().C.say('CHAPTER 5 is done. Chapter 6, Why Is He So Hungry?, arrives in a coming update', 6); }, wk(4)); };
  const goal = () => { const s = S(); return s.s == 1 ? 'THE MISSING SNACKS: find 4 clues round Camp Cocoa (' + nCl() + '/4)' : s.s == 2 ? 'Every clue points to the north-west corner of Camp Cocoa. Look for a loose flagstone' : s.s == 3 ? (R ? 'THE WALK: marker ' + R.i + ' of 4. Stay with Mau Mau' : 'Mau Mau is waiting outside the east wall, north of where Dumpling lies') : ''; };
  const things = L => { if (!on()) return; const s = S();
    if (s.s == 1) for (let i = 0; i < 4; i++) { if (C5().cl[i]) continue; const a = P(CL[i]); L.push({x:a.x, y:a.y + 22, n:CL[i][2], f:() => take(i)}); }
    if (s.s == 2) { const a = P(STASH); L.push({x:a.x, y:a.y + 22, n:'❕ A loose flagstone', f:found}); }
    if (s.s == 3 && !R) { const a = wk(0); L.push({x:a.x, y:a.y, n:'❕ Royal Guard Mau Mau', f:go}); } };
  const target = () => { const s = S(), T = a => ({x:a.x, y:a.y, n:'📜'}); if (s.s == 1) { for (let i = 0; i < 4; i++) if (!C5().cl[i]) return T(P(CL[i])); } if (s.s == 2) return T(P(STASH)); if (s.s == 3) return T(R ? wk(R.i) : wk(0)); return null; };
  const tick = () => { if (!on() || !R) return; const q = wk(R.i), p = x().p; if (Math.hypot(p.x - q.x, p.y - q.y) < 58) { R.i++; A.sfx && A.sfx('coin'); if (R.i >= WALK.length) { brave(); return; } if (R.i == 3 && !R.r) { R.r = 1; const n = wk(3); for (let k = 0; k < 3; k++) x().C.spawn('goon', n.x - 40 + k*40, n.y - 90); A.sfx && A.sfx('bad'); x().C.say('Raiders! They have heard there is a guard out here carrying something worth having', 4); } else x().C.say('Marker ' + (R.i - 1) + ' of 4', 1.4); } };
  const dot = (g, px, py, r) => { g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); };
  const mau = (g, t) => { g.fillStyle = 'rgba(20,16,12,.18)'; g.beginPath(); g.ellipse(0, 14, 20, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#e8943a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 17, 15, 0, 0, TAU); g.fill(); g.stroke(); dot(g, 0, -20, 11); g.stroke(); g.beginPath(); g.moveTo(-10, -26); g.lineTo(-8, -34); g.lineTo(-3, -28); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(10, -26); g.lineTo(8, -34); g.lineTo(3, -28); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fbe6c8'; g.beginPath(); g.ellipse(0, 3, 10, 9, 0, 0, TAU); g.fill(); g.strokeStyle = '#c4601a'; g.lineWidth = 1.5; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(s2*5, -29); g.lineTo(s2*4, -25); g.stroke(); } g.fillStyle = '#3a2a1a'; dot(g, -4, -21, 1.6); dot(g, 4, -21, 1.6); g.fillStyle = '#8fb8d8'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -30, 9, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); };   /* a small round orange tabby in a guard's helmet */
  const mauAt = (g, mx, my, t, st) => { if (x().C.mauDraw) { try { x().C.mauDraw(mx, my + 14, st); return; } catch (e) {} } g.save(); g.translate(mx, my); mau(g, t); g.restore(); };   /* the game's own Mau Mau drawing; the little one above is only a fallback */
  const drawWorld = (g, t) => { if (!on()) return; const C = x().C, s = S();
    if (s.s == 1) for (let i = 0; i < 4; i++) { if (C5().cl[i]) continue; const a = P(CL[i]); if (!C.onScreen(a.x, a.y, 60)) continue; g.save(); g.translate(a.x, a.y);
      if (i == 0) { g.fillStyle = '#8a6a3a'; for (const [cx, cy, r] of [[-6, 2, 3], [2, -2, 2.5], [7, 3, 2], [-1, 5, 2]]) dot(g, cx, cy, r); } else if (i == 1) { g.fillStyle = '#f2f2f6'; g.strokeStyle = '#9a9aa8'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 2, 13, 6, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#e8943a'; g.beginPath(); g.moveTo(14, 6); g.quadraticCurveTo(19, 2, 22, 7); g.stroke(); }
      else if (i == 2) { g.fillStyle = '#6b4a2a'; g.fillRect(-2, -22, 4, 30); g.fillStyle = '#fbf7ec'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.rect(-10, -24, 20, 18); g.fill(); g.stroke(); g.fillStyle = '#3a2a1a'; for (let l = 0; l < 3; l++) g.fillRect(-7, -20 + l*5, 14, 1.2); } else { g.fillStyle = 'rgba(58,42,26,.35)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(-18 + k*11, 4 - k*7, 5, 4, 0, 0, TAU); g.fill(); } }
      g.fillStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4 + i)) + ')'; dot(g, 0, -34, 4); g.restore(); }
    if (s.s == 2) { const a = P(STASH); if (C.onScreen(a.x, a.y, 80)) { g.save(); g.translate(a.x, a.y); g.fillStyle = '#9a8f80'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, -8); g.lineTo(16, -11); g.lineTo(19, 8); g.lineTo(-15, 11); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2a2018'; g.fillRect(-17, 9, 34, 3); g.fillStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4)) + ')'; dot(g, 0, -24, 4); g.restore(); } }
    if (s.s == 3) { const a = R ? null : wk(0); if (a && C.onScreen(a.x, a.y, 80)) mauAt(g, a.x + 34, a.y - 6, t, 'stand');
      if (R) { for (let i = 1; i < WALK.length; i++) { const q = wk(i); if (!C.onScreen(q.x, q.y, 80)) continue; g.fillStyle = '#6b4a2a'; g.fillRect(q.x - 3, q.y - 34, 6, 38); g.fillStyle = R.i == i ? '#F9BF01' : i == WALK.length - 1 ? '#7fe08a' : '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x + 3, q.y - 34); g.lineTo(q.x + 30, q.y - 26); g.lineTo(q.x + 3, q.y - 18); g.closePath(); g.fill(); g.stroke(); } const p = x().p; mauAt(g, p.x + 38, p.y + 4, t, 'stand'); } } };
  return {on, drive:() => false, need:() => 400, intro, full:() => {}, fed:() => {}, goal, potRows:() => [], things, target, tick, drawWorld, live:() => on() && S().s < 4, done:() => on() && S().s >= 4, running:() => !!R,
    startName:'❕ Bau Bau: something is missing', startGoal:'The caravans keep arriving a little light. Bau Bau wants a word at the Great Cauldron',
    row:() => { const s = S(); return {e:'▶', n:'ACT X · THE BIG BITE', d:s.s >= 4 ? 'Chapter 5 of 8 done · chapter 6 is still being cooked' : 'Chapter 5 of 8 · “Mau Mau’s Secret Stash” · ' + ['', 'clues ' + nCl() + ' / 4', 'the north-west corner', 'the walk'][s.s]}; },
    adm:{state:() => ({cl:{...C5().cl}, n:nCl(), ch:C5().ch || null, run:R && {i:R.i, r:R.r}}), pts:() => ({clues:CL.map(c => P(c)), stash:P(STASH), walk:WALK.map((w, i) => wk(i))}), choose:k => { pick(k ? 'keep' : 'give'); return C5().ch; }, go:() => { go(); return true; }}}; };
})();
