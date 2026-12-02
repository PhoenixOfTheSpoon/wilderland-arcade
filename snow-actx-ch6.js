// Wilderland Arcade · Snow Kingdom · ACT X · CHAPTER 6 "Why Is He So Hungry?" (snow-actx-ch6.js) — A.snowActXCh6(api)
// Load BEFORE snow-actx.js. Chapter 5 done → Bau Bau at the Great Cauldron → ch 6. A story chapter (drive() is false: no cauldron feeding).
// s1 THE INVESTIGATION with Archivist Pell (the owl): three things to look into, any order (c6.f {0..2}): listen to Dumpling's belly (the echo), read the
//    feeding ledger at the Great Cauldron (he gets hungry faster every time), read the old record at Pell's desk (what the sealing left behind).
// s2 Pell's desk: the answer. His godlike power was sealed away at the end of the Gecko God saga (this file only refers to that; it changes nothing in
//    it). Where the power was there is now nothing, and the nothing is HUNGER, and it is growing: the target goes ×100 with nobody feeding him.
// s3 Loki throws a ball to distract him. Dumpling eats the ball. Loki is devastated (c6.ball = 1: the ball turns up again in the belly).
// s4 Little Mow, a small stray ghost with a name tag, sits with Dumpling. He only ever says "Mow." He is nobody's brother.
// s5 Pell's plan: it cannot be filled from outside. Somebody has to go in → s6 done (+4000 Frost Crystals); chapter 7 is "Into the Belly".
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const DESK = [38.5, 78.5], BELLY = [93, 94], LOKI = [86.5, 95], MOW = [85.4, 92.2], POT = [47.5, 88.6];
A.snowActXCh6 = api => { const {S, big, jump, P, X} = api; const x = () => X(), PELL = ['Archivist Pell', 'owl'], MAU = ['Royal Guard Mau Mau', 'mau'], DUMP = ['Dumpling', 'dump'], LK = ['Loki', 'loki'], LM = ['Little Mow', 'mowG'];
  const C6 = () => { const s = S(); s.c6 = s.c6 || {f:{}}; s.c6.f = s.c6.f || {}; return s.c6; }, on = () => S().ch == 6, nF = () => Object.keys(C6().f).length;
  const set = n => { S().s = n; x().C.save(); x().C.say('Act X: ' + goal(), 4); };
  const intro = () => x().scene([
    [...x().BAU, 'Five times we have filled him, and five times he has wanted a hundred times more. That is not an appetite. Appetites end. I want to know what this is.', ''],
    [...PELL, 'So do I, my lord. I have been keeping a ledger since the pantry door. The numbers are not behaving like numbers.', ''],
    [...x().NAR, 'CHAPTER 6: “Why Is He So Hungry?”. Archivist Pell wants three things looked into: the sound of his belly, the feeding ledger at the Great Cauldron, and an old record on Pell’s desk in the north-west of the camp.', '']],
    () => { const s = S(); s.ch = 6; s.s = 1; s.sat = 100; C6(); x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P(POT));
  const FIND = [
    ['Listen to his belly', BELLY, [[...x().NAR, 'Pell lands on Dumpling’s side, very carefully, puts one ear to it, and drops a pebble down the nearest nostril.', ''], [...PELL, '...Eleven seconds before it landed. Eleven. Everything we have fed him is in there, Keeper. I can hear it rolling about. And there is still that much room.', '']]],
    ['Read the feeding ledger', [POT[0] + 1.6, POT[1] + .2], [[...PELL, 'Here. The pantry: he was hungry again in an hour. The Heartland’s food: forty minutes. The eight realms: twenty. Nell’s contest: nine.', ''], [...PELL, 'We are not falling behind because he is big. We are falling behind because whatever we are filling is getting bigger while we fill it.', '']]],
    ['Read the old record', DESK, [[...x().NAR, 'On Pell’s desk lies the last page of the record of the Gecko God: the day a small king’s borrowed godhood was taken out of him and sealed away for good.', ''], [...PELL, 'Everyone wrote down where the power went. I wrote it down myself. Nobody wrote down what was left in the place where it used to be. Nobody thought to look.', '']]]];
  const look = i => x().scene(FIND[i][2], () => { C6().f[i] = 1; A.sfx && A.sfx('coin'); if (nF() >= 3) set(2); else { x().C.save(); x().C.say('Looked into: ' + nF() + ' / 3', 2.4); } }, P(FIND[i][1]));
  const answer = () => x().scene([
    [...PELL, 'A belly with room in it for mountains. A hunger that grows as it is fed. And a seal, with a hole where a god used to fit.', ''],
    [...PELL, 'He is not hungry for food, my lord. Food is only the nearest thing he knows how to ask for. Something was taken out of him and nothing was put back. He is EMPTY. And the emptiness is growing.', ''],
    [...x().BAU, '...Growing how fast.', ''],
    [...x().NAR, 'Outside the east wall, with nobody feeding him and nothing happening at all, Dumpling’s stomach makes a sound like a door closing in a very large house.', ''],
    [...PELL, 'That fast.', '']], () => { jump(100, 'Nobody fed him. The hunger grew by itself: now he needs '); const s = S(); s.sat = 60; s.s = 3; x().C.save(); x().C.say('The hunger grew by itself: he now needs ' + big(s.target) + '. Loki says he has an idea', 6); }, P(DESK));
  const ball = () => x().scene([
    [...LK, 'You are all overthinking it. He is BORED. Anyone can see he is bored. Observe: the finest ball in the kingdom. I have had it since I was a pup.', ''],
    [...x().NAR, 'Loki throws the ball. It is a wonderful throw. The ball goes up, and hangs, and comes down, and bounces once on Dumpling’s nose.', ''],
    [...x().NAR, 'Dumpling looks at the ball. Dumpling eats the ball.', ''],
    [...LK, '...', ''],
    [...LK, 'That was my ball.', 'sad'],
    [...x().NAR, 'Loki sits down in the snow. Nobody has ever seen a sorcerer look so much like a dog.', '']], () => { C6().ball = 1; set(4); }, P(LOKI));
  const mow = () => x().scene([
    [...x().NAR, 'When everyone else has gone in for the night, something very small comes out through the east wall without opening it, and sits down in front of the biggest mouth in the world.', ''],
    [...LM, 'Mow.', 'peaceful'],
    [...x().NAR, 'Dumpling looks at him for a long time. He does not lick his eyeball. He does not look at any mountains.', ''],
    [...DUMP, '…You too?', ''],
    [...LM, 'Mow.', 'sad'],
    [...x().NAR, 'Nobody fed Little Mow. Nobody knew there was anyone to feed. He knows exactly what this feels like from the inside, and he came out here so that somebody who knows would be sitting next to it.', ''],
    [...DUMP, '…It is not the food. Is it.', ''],
    [...LM, '...Mow.', 'sad'],
    [...x().NAR, 'It is the only thing he ever says. Tonight it means no. They sit there together until it gets light, the smallest thing in the kingdom and the largest, and for those few hours the hunger does not grow at all.', '']], () => { C6().mow = 1; set(5); }, P(MOW));
  const plan = () => x().scene([
    [...PELL, 'It cannot be filled from the outside. We have proved that five times over, at great expense. Whatever is wrong is on the inside, and it has to be met there.', ''],
    [...x().BAU, 'Inside. Inside what.', ''],
    [...PELL, 'Inside, my lord.', ''],
    [...MAU, 'SHIELD B... no. No, I do not think I shall, this time. I shall hold the rope.', ''],
    [...x().BAU, 'Keeper. You have walked off the edge of the map for me. I find I am about to ask for something worse.', ''],
    [...x().NAR, 'CHAPTER 6 is done. Chapter 7, Into the Belly, arrives in a coming update.', '']], () => { const s = S(); s.s = 6; x().C.give({frost:4000, xp:4000}); x().C.save(); A.sfx && A.sfx('win'); }, P(DESK));
  const goal = () => { const s = S(); return ['', 'THE INVESTIGATION: help Archivist Pell look into three things (' + nF() + '/3)', 'Pell has an answer. Go to his desk in the north-west of Camp Cocoa', 'Loki has an idea. He is waiting by Dumpling, outside the east wall', 'It is night. Somebody small is sitting with Dumpling', 'Pell has a plan. Nobody is going to like it: go to his desk', ''][s.s] || ''; };
  const things = L => { if (!on()) return; const s = S();
    if (s.s == 1) for (let i = 0; i < 3; i++) { if (C6().f[i]) continue; const a = P(FIND[i][1]); L.push({x:a.x, y:a.y + 24, n:FIND[i][0], f:() => look(i)}); }
    if (s.s == 2) { const a = P(DESK); L.push({x:a.x, y:a.y + 24, n:'❕ Archivist Pell', f:answer}); }
    if (s.s == 3) { const a = P(LOKI); L.push({x:a.x, y:a.y + 24, n:'❕ Loki', f:ball}); }
    if (s.s == 4) { const a = P(MOW); L.push({x:a.x, y:a.y + 24, n:'❕ Little Mow', f:mow}); }
    if (s.s == 5) { const a = P(DESK); L.push({x:a.x, y:a.y + 24, n:'❕ Archivist Pell', f:plan}); } };
  const target = () => { const s = S(), T = a => ({x:a.x, y:a.y, n:'📜'}); if (s.s == 1) { for (let i = 0; i < 3; i++) if (!C6().f[i]) return T(P(FIND[i][1])); } if (s.s == 2 || s.s == 5) return T(P(DESK)); if (s.s == 3) return T(P(LOKI)); if (s.s == 4) return T(P(MOW)); return null; };
  const dot = (g, px, py, r) => { g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); };
  const owl = (g, t) => { g.fillStyle = 'rgba(20,16,12,.18)'; g.beginPath(); g.ellipse(0, 12, 14, 4, 0, 0, TAU); g.fill(); g.fillStyle = '#8a6a4a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -4, 13, 16, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-11, -15); g.lineTo(-9, -24); g.lineTo(-3, -18); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(11, -15); g.lineTo(9, -24); g.lineTo(3, -18); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e8d8b8'; g.beginPath(); g.ellipse(0, 1, 8, 10, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; dot(g, -5, -9, 5); dot(g, 5, -9, 5); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.arc(-5, -9, 5, 0, TAU); g.stroke(); g.beginPath(); g.arc(5, -9, 5, 0, TAU); g.stroke(); g.fillStyle = '#3a2a1a'; const bl = Math.sin(t*.7) > .96 ? .4 : 2; dot(g, -5, -9, bl); dot(g, 5, -9, bl); g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(-2, -5); g.lineTo(2, -5); g.lineTo(0, -1); g.closePath(); g.fill(); };   /* a small owl in round spectacles */
  const desk = g => { g.fillStyle = 'rgba(20,16,12,.18)'; g.beginPath(); g.ellipse(0, 14, 34, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#8a6238'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.rect(-30, -8, 60, 10); g.fill(); g.stroke(); g.fillRect(-26, 2, 5, 14); g.fillRect(21, 2, 5, 14); g.fillStyle = '#fbf7ec'; g.beginPath(); g.rect(-20, -14, 18, 7); g.fill(); g.stroke(); g.fillStyle = '#7a3a3a'; g.beginPath(); g.rect(4, -16, 16, 9); g.fill(); g.stroke(); };
  const drawWorld = (g, t) => { if (!on()) return; const C = x().C, s = S(), d = P(DESK);
    if (s.s >= 1 && s.s <= 5 && C.onScreen(d.x, d.y, 100)) { g.save(); g.translate(d.x, d.y); desk(g); if (s.s == 2 || s.s == 5 || (s.s == 1 && !C6().f[2])) { g.translate(0, -22); owl(g, t); } g.restore(); }
    if (s.s == 1) for (let i = 0; i < 2; i++) { if (C6().f[i]) continue; const a = P(FIND[i][1]); if (!C.onScreen(a.x, a.y, 80)) continue; g.save(); g.translate(a.x, a.y); if (i == 0) owl(g, t); else { g.fillStyle = '#7a3a3a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.rect(-10, -8, 20, 14); g.fill(); g.stroke(); g.fillStyle = '#fbf7ec'; g.fillRect(-7, -5, 14, 8); } g.fillStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4 + i)) + ')'; dot(g, 0, -34, 4); g.restore(); }
    if (s.s == 3) { const a = P(LOKI); if (C.onScreen(a.x, a.y, 100)) { let ok = false; if (C.lokiDraw) { try { C.lokiDraw(a.x, a.y); ok = true; } catch (e) {} } if (!ok && C.kid) C.kid(a.x, a.y, '#e8c27a'); g.fillStyle = '#c0392b'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.arc(a.x + 26, a.y + 6 - Math.abs(Math.sin(t*3))*8, 6, 0, TAU); g.fill(); g.stroke(); } }
    if (s.s == 4) { const a = P(MOW); if (C.onScreen(a.x, a.y, 100)) { let ok = false; if (C.mowDraw) { try { C.mowDraw(a.x, a.y); ok = true; } catch (e) {} } if (!ok) { g.fillStyle = 'rgba(220,230,255,.7)'; dot(g, a.x, a.y - 8, 9); } g.fillStyle = 'rgba(10,14,40,.18)'; g.fillRect(a.x - 700, a.y - 500, 1400, 1000); } } };   /* it is night for this one scene */
  return {on, drive:() => false, need:() => 400, intro, full:() => {}, fed:() => {}, goal, potRows:() => [], things, target, tick:() => {}, drawWorld, live:() => on() && S().s < 6, done:() => on() && S().s >= 6, running:() => false,
    startName:'❕ Bau Bau: this is not an appetite', startGoal:'Five times fed, five times a hundred times hungrier. Bau Bau wants answers: talk to him at the Great Cauldron',
    row:() => { const s = S(); return {e:'▶', n:'ACT X · THE BIG BITE', d:s.s >= 6 ? 'Chapter 6 of 8 done · chapter 7 is still being cooked' : 'Chapter 6 of 8 · “Why Is He So Hungry?” · ' + ['', 'the investigation ' + nF() + ' / 3', 'the answer', 'Loki’s idea', 'a quiet night', 'the plan'][s.s]}; },
    adm:{state:() => ({f:{...C6().f}, n:nF(), ball:C6().ball || 0, mow:C6().mow || 0}), pts:() => ({desk:P(DESK), finds:FIND.map(f => P(f[1])), loki:P(LOKI), mow:P(MOW)})}}; };
})();
