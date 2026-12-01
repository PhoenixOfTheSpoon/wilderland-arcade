// Wilderland Arcade · Snow Kingdom · FIRST STEPS (snow-tutorial.js)
// A short guided start for brand-new players, led by Old Pip at Camp Cocoa: one thing at a time, each step waits until you
// actually do it, and nothing can hurt you until it's over. Saves that already met Old Pip never see it (nothing changes for them).
// Save: W.tut = {i:step, done:1, skip:1}. Skip any time with the Skip button; replay from Snowball's "How to play" screen.
// snow-world calls A.snowTutorial(C) once per visit → {tick, drawWorld, drawScreen, down, safe, active, adm}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowTutorial = C => { const {W, p, TS} = C; if (!W.tut) W.tut = W.met ? {done:1} : {i:0};   // old saves: already done
  const T = W.tut; let mapSeen = false, targets = [], pup = null, m0 = null, tIn = 0, pulse = 0, skipR = null, doneT = 0, ammo0 = null;
  const touch = () => C.touch(), near = (dx, dy) => ({x:C.FIRE.x + dx, y:C.FIRE.y + dy});
  const mkTargets = big => { targets = (big ? [[0, -150]] : [[-150, -70], [0, -150], [150, -70]]).map(([dx, dy], i) => ({...near(dx, dy), r:big ? 30 : 22, big, hit:0, pop:0, k:i})); };
  // every step: text for keys / touch, when it's done, and what it sets up
  const STEPS = [
    {id:'move', k:'Move with W A S D or the arrow keys', t:'Drag on the LEFT side of the screen to walk', start:() => { m0 = {x:p.x, y:p.y, d:0}; }, done:() => m0 && m0.d > 160},
    {id:'throw', k:'Click anywhere to throw a snowball', t:'Tap the THROW button (it aims for you)', start:() => { ammo0 = null; }, done:() => C.balls().some(b => b.mine)},
    {id:'aim', k:'Hit the 3 practice snowmen: click on them', t:'Hit the 3 practice snowmen: walk close, then THROW', start:() => mkTargets(false), done:() => targets.length > 0 && targets.every(q => q.hit), n:() => targets.filter(q => q.hit).length + ' / 3'},
    {id:'charge', k:'HOLD the mouse button to pack a BIG snowball, then let go at the big snowman', t:'HOLD the THROW button to pack a BIG snowball, then let go', start:() => mkTargets(true), done:() => targets.length > 0 && targets.every(q => q.hit)},
    {id:'roll', k:'Press Shift to dodge-roll (you can’t be hit while rolling)', t:'Tap the ROLL button to dodge (you can’t be hit while rolling)', start:() => { targets = []; }, done:() => (p.rollCd || 0) > 0},
    {id:'fight', k:'A snow pup! Knock it out with snowballs (you can’t get hurt in practice)', t:'A snow pup! Knock it out with THROW (you can’t get hurt in practice)',
      start:() => { const q = near(0, 230); C.spawn('pup', q.x, q.y); const F = C.foes(); pup = F[F.length - 1] || null; if (pup) { pup.tut = 1; pup.el = ''; pup.hp = pup.max = Math.min(pup.hp, 3); } }, done:() => !pup || pup.dead || pup.hp <= 0 || !C.foes().includes(pup)},
    {id:'talk', k:'Walk to Old Pip (the penguin by the fire) and press E', t:'Walk to Old Pip (the penguin by the fire) and tap ✋', start:() => { pup = null; }, done:() => !!W.met && (!T.replay || Math.hypot(p.x - C.PIP.x, p.y - C.PIP.y) < 90), at:() => C.PIP},
    {id:'map', k:'Press M to open your map, then M again to close it', t:'Tap the little map in the corner to open it', start:() => { mapSeen = false; }, done:() => mapSeen}];   // (the world pauses while the map is open: drawScreen notices it)
  const active = () => !T.done && !C.offWorld();
  const begin = () => { const S = STEPS[T.i]; if (S) { S.start(); tIn = 0; } };
  const finish = skipped => { T.done = 1; if (skipped) T.skip = 1; targets = []; if (pup && !pup.dead) pup.dead = 1; pup = null; doneT = skipped ? 0 : 6; C.save();
    C.say(skipped ? 'Tutorial skipped. You can replay it from ❓ How to play' : '🎓 You’re ready! Follow the 🎯 goal at the top-left and the gold dot on your map', 5); if (!skipped) A.sfx && A.sfx('win'); };
  if (active()) begin();
  const tick = dt => { if (doneT > 0) doneT -= dt; if (!active()) return; pulse += dt; tIn += dt; const S = STEPS[T.i]; if (!S) return finish(false);
    if (m0) { m0.d += Math.hypot(p.x - m0.x, p.y - m0.y); m0.x = p.x; m0.y = p.y; }
    if (C.dlg()) return;   // wait while someone is talking
    for (const q of targets) { if (q.pop > 0) q.pop -= dt; if (q.hit) continue; for (const b of C.balls()) { if (!b.mine || b.life <= 0) continue; if (Math.hypot(b.x - q.x, b.y - (q.y - 14)) < q.r + (b.r || 8)) {
          if (q.big && !((b.chg || 0) > .45)) { b.life = 0; q.pop = .25; C.addNum(q.x, q.y - 50, 'Hold longer for a BIG one!', '#ffe9a0'); continue; }
          q.hit = 1; q.pop = .4; b.life = 0; C.splat(q.x, q.y - 14, 14, '#ffffff'); A.sfx && A.sfx('hit'); C.addNum(q.x, q.y - 50, 'Nice!', '#D5F367'); } } }
    if (S.done() && tIn > .4) { A.sfx && A.sfx('coin'); T.i++; C.save(); if (T.i >= STEPS.length) finish(false); else begin(); } };
  // practice snowmen (drawn in the world)
  const drawWorld = (g, t) => { if (!active()) return; for (const q of targets) { const s = q.big ? 1.45 : 1, k = q.hit ? Math.max(0, q.pop/.4) : 1 + (q.pop > 0 ? .12 : 0); if (q.hit && q.pop <= 0) continue;
      const draw = c => { c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(0, 6, 20*s, 6*s, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, -8*s, 15*s, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -29*s, 10*s, 0, TAU); c.fill();
        c.fillStyle = '#d8e6f4'; c.beginPath(); c.arc(5*s, -5*s, 11*s, -.6, 1.6); c.arc(2*s, -6*s, 12*s, 1.4, -.5, true); c.fill();
        c.fillStyle = '#221e1f'; c.beginPath(); c.arc(-3.5*s, -31*s, 1.5*s, 0, TAU); c.arc(3.5*s, -31*s, 1.5*s, 0, TAU); c.fill(); c.fillRect(-2.5*s, -26*s, 5*s, 1.2*s);
        c.fillStyle = q.big ? '#F9BF01' : '#FF4539'; c.fillRect(-10*s, -22*s, 20*s, 4*s); c.fillRect(5*s, -22*s, 4*s, 11*s); };
      g.save(); g.translate(q.x, q.y); g.scale(k, k); g.globalAlpha = q.hit ? k : 1;
      if (A.charAnim && !q.hit) A.charAnim(g, 0, 0, {seed:q.k*2 + 1, box:[-30*s, -46*s, 60*s, 58*s], feet:6}, t, c => draw(c)); else draw(g); g.restore();
      if (!q.hit) { g.strokeStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*5)) + ')'; g.lineWidth = 2.5; g.setLineDash([6, 6]); g.beginPath(); g.arc(q.x, q.y - 14*s, q.r + 12 + Math.sin(t*4)*2, 0, TAU); g.stroke(); g.setLineDash([]); } }
    const S = STEPS[T.i], at = S && S.at && S.at(); if (at) { const by = at.y - 62 + Math.sin(t*5)*6; g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(at.x - 11, by - 14); g.lineTo(at.x + 11, by - 14); g.lineTo(at.x, by + 4); g.closePath(); g.fill(); g.strokeStyle = 'rgba(34,30,31,.5)'; g.lineWidth = 1.2; g.stroke(); } };
  // the prompt card (screen space): step n of N, what to do, Skip
  const wrap = (g, txt, x, y, w, lh) => { let line = '', n = 0; for (const wd of txt.split(' ')) { if (g.measureText(line + wd).width > w && line) { g.fillText(line.trim(), x, y + n*lh); line = ''; n++; } line += wd + ' '; } g.fillText(line.trim(), x, y + n*lh); return n + 1; };
  const drawScreen = (g, t) => { skipR = null; if (active() && STEPS[T.i] && STEPS[T.i].id == 'map' && C.mapOpen()) mapSeen = true; if (!active() || C.mapOpen() && STEPS[T.i].id != 'map' || C.panel()) return; const S = STEPS[T.i]; if (!S || C.dlg()) return;
    const VW = C.VW(), w = Math.min(520, VW - 24), x = VW/2 - w/2, y = C.topY() + (VW < 700 ? 96 : 70), txt = touch() ? S.t : S.k; g.font = '800 15px ' + A.font; g.textAlign = 'left';
    const words = txt.split(' '); let lines = 1, line = ''; for (const wd of words) { if (g.measureText(line + wd).width > w - 120 && line) { lines++; line = ''; } line += wd + ' '; } const h = 40 + lines*19;
    const k = tIn < .25 ? 1 + .04*Math.sin(tIn/.25*Math.PI) : 1; g.save(); g.translate(VW/2, y + h/2); g.scale(k, k); g.translate(-VW/2, -(y + h/2));
    g.fillStyle = 'rgba(0,0,0,.22)'; C.rr(g, x + 2, y + 4, w, h, 14); g.fill(); g.fillStyle = 'rgba(20,32,74,.94)'; C.rr(g, x, y, w, h, 14); g.fill(); g.strokeStyle = '#D5F367'; g.lineWidth = 2; C.rr(g, x, y, w, h, 14); g.stroke();
    g.fillStyle = '#D5F367'; g.font = '800 11px ' + A.font; g.fillText('OLD PIP’S FIRST STEPS · ' + (T.i + 1) + ' / ' + STEPS.length + (S.n ? ' · ' + S.n() : ''), x + 16, y + 20);
    g.fillStyle = '#ffffff'; g.font = '800 15px ' + A.font; wrap(g, txt, x + 16, y + 42, w - 120, 19);
    const bw = 74, bx = x + w - bw - 12, by = y + h/2 - 15; g.fillStyle = 'rgba(255,255,255,.16)'; C.rr(g, bx, by, bw, 30, 15); g.fill(); g.fillStyle = '#cfe3f5'; g.font = '800 12px ' + A.font; g.textAlign = 'center'; g.fillText('Skip ▸', bx + bw/2, by + 20); g.restore();
    skipR = {x:bx - 6, y:by - 6, w:bw + 12, h:42}; };
  const down = q => { if (!active() || !skipR) return false; if (q.x >= skipR.x && q.y >= skipR.y && q.x <= skipR.x + skipR.w && q.y <= skipR.y + skipR.h) { finish(true); return true; } return false; };
  return {tick, drawWorld, drawScreen, down, active, safe:() => active() && !C.boss() && (Math.hypot(p.x - C.FIRE.x, p.y - C.FIRE.y) < 14*TS || (C.inCamp && C.inCamp())),   /* only at Camp Cocoa, never in a boss fight (no free wins by wandering off mid-tutorial) */ step:() => T.done ? 'done' : STEPS[T.i].id, steps:STEPS.map(S => S.id),
    adm:{restart:() => { T.done = 0; T.skip = 0; T.i = 0; begin(); C.save(); return true; }, skip:() => finish(true), next:() => { T.i = Math.min(STEPS.length, T.i + 1); if (T.i >= STEPS.length) finish(false); else begin(); return T.i; }, targets:() => targets, pup:() => pup}}; };
})();
